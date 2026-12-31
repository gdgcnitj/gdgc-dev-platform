import { and, eq, gt, inArray, isNull, or } from "drizzle-orm";
import { adminAccount, adminGrant, adminSession, db } from "@/lib/database";
import { getAdminAuth } from "./auth";
import { getMembership, getOwnTeams } from "./github";
import type { HeldGrant } from "./permissions";

export type AdminPerson = {
  ok: true;
  login: string;
  githubId: string;
  permissions: { owner: boolean; grants: HeldGrant[] };
  /** Reads the organization's members and teams on the person's behalf. */
  githubToken(): Promise<string | undefined>;
};
export type AdminAccess =
  | AdminPerson
  | { ok: false; reason: "not-set-up" | "signed-out" | "github-unavailable" };

const membershipLifetime = 5 * 60 * 1000;
const confirmed = new Map<string, { at: number; teamIds: string[] }>();

/** Finds out who sent these headers and what they may do. Anything unclear means no. */
export async function checkAdminAccess(requestHeaders: Headers): Promise<AdminAccess> {
  const admin = getAdminAuth();
  if (!admin) return { ok: false, reason: "not-set-up" };
  const signedOut = { ok: false, reason: "signed-out" } as const;

  const session = await admin.auth.api.getSession({ headers: requestHeaders });
  if (!session) return signedOut;
  const userId = session.user.id;

  const [account] = await db
    .select({ id: adminAccount.id, githubId: adminAccount.accountId })
    .from(adminAccount)
    .where(
      and(eq(adminAccount.userId, userId), eq(adminAccount.providerId, "github")),
    );
  if (!account) return signedOut;

  async function githubToken() {
    try {
      const { accessToken } = await admin!.auth.api.getAccessToken({
        body: { accountId: account.id, userId },
      });
      return accessToken;
    } catch {
      // GitHub refused to renew the token. Signing in again gets a new one.
      return undefined;
    }
  }

  let known = confirmed.get(userId);
  if (!known || Date.now() - known.at > membershipLifetime) {
    confirmed.delete(userId);
    const token = await githubToken();
    const membership = token ? await getMembership(token) : "not-member";
    if (membership === "not-member") {
      await db.delete(adminSession).where(eq(adminSession.userId, userId));
      return signedOut;
    }
    const teams = membership === "member" && token ? await getOwnTeams(token) : undefined;
    if (!teams) return { ok: false, reason: "github-unavailable" };
    known = { at: Date.now(), teamIds: teams.map(({ id }) => id) };
    confirmed.set(userId, known);
  }

  // Read on every request, so removed access ends at once.
  const grants = await db
    .select({
      id: adminGrant.id,
      subjectType: adminGrant.subjectType,
      subjectName: adminGrant.subjectName,
      createdBy: adminGrant.createdBy,
      expiresAt: adminGrant.expiresAt,
      role: adminGrant.role,
      collectionId: adminGrant.collectionId,
      sectionId: adminGrant.sectionId,
      sensitive: adminGrant.sensitive,
    })
    .from(adminGrant)
    .where(
      and(
        or(isNull(adminGrant.expiresAt), gt(adminGrant.expiresAt, new Date())),
        or(
          and(
            eq(adminGrant.subjectType, "person"),
            eq(adminGrant.subjectId, account.githubId),
          ),
          known.teamIds.length
            ? and(
                eq(adminGrant.subjectType, "team"),
                inArray(adminGrant.subjectId, known.teamIds),
              )
            : undefined,
          eq(adminGrant.subjectType, "everyone"),
        ),
      ),
    )
    .orderBy(adminGrant.createdAt);
  return {
    ok: true,
    login: session.user.name,
    githubId: account.githubId,
    permissions: {
      owner:
        admin.config.ownerIds.has(account.githubId) ||
        grants.some(({ role }) => role === "owner"),
      grants,
    },
    githubToken,
  };
}
