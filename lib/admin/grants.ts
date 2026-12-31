import { randomUUID } from "node:crypto";
import { and, asc, eq, isNull } from "drizzle-orm";
import { z } from "zod";
import { departmentIds, getDepartment } from "@/lib/content/departments";
import { adminGrant, db } from "@/lib/database";
import type { AdminPerson } from "./access";
import { listCollections } from "./collections";
import { indianDay } from "./entries";
import { listMembers, listTeams } from "./github";
import { recordHistory } from "./history";
import { adminRoles, canChangeGrant, roleLabels } from "./permissions";

const optionalId = z.string().max(100).nullable();
export const changeSchema = z.discriminatedUnion("action", [
  z.strictObject({
    action: z.literal("give"),
    subjectType: z.enum(["person", "team", "everyone"]),
    /** A GitHub username or a team's short name. */
    subject: z.string().trim().max(100),
    role: z.enum(adminRoles),
    collectionId: optionalId,
    sectionId: z.enum(departmentIds).nullable(),
    sensitive: z.boolean(),
    /** The last day of access, in Indian time. */
    lastDay: z.iso.date().nullable(),
  }),
  z.strictObject({ action: z.literal("remove"), id: z.string().max(100) }),
]);

export type ChangeResult = { ok: true } | { ok: false; status: number; error: string };
const refuse = (status: number, error: string): ChangeResult => ({
  ok: false,
  status,
  error,
});
const notAllowed = refuse(403, "You cannot change this access.");

type GrantRow = typeof adminGrant.$inferSelect;

async function collectionTitles() {
  return new Map(
    (await listCollections()).map(({ collection }) => [collection.id, collection.title]),
  );
}

function describe(
  grant: Pick<GrantRow, "role" | "collectionId" | "sectionId" | "sensitive" | "expiresAt">,
  titles: Map<string, string>,
) {
  return [
    roleLabels[grant.role],
    grant.role !== "owner" &&
      (grant.collectionId
        ? (titles.get(grant.collectionId) ?? grant.collectionId)
        : "all forms"),
    grant.role !== "owner" &&
      (grant.sectionId
        ? (getDepartment(grant.sectionId)?.title ?? grant.sectionId)
        : "all domains"),
    grant.role !== "owner" && grant.sensitive && "with phone and gender",
    grant.expiresAt && `until ${indianDay(grant.expiresAt)}`,
  ]
    .filter(Boolean)
    .join(", ");
}

async function findSubject(
  person: AdminPerson,
  type: "person" | "team" | "everyone",
  subject: string,
): Promise<{ id: string; name: string } | "unavailable" | undefined> {
  if (type === "everyone") return { id: "everyone", name: "All members" };
  const token = await person.githubToken();
  const wanted = subject.replace(/^@/, "").toLowerCase();
  if (type === "person") {
    const members = token && (await listMembers(token));
    if (!members) return "unavailable";
    const found = members.find(({ login }) => login.toLowerCase() === wanted);
    return found && { id: found.id, name: found.login };
  }
  const teams = token && (await listTeams(token));
  if (!teams) return "unavailable";
  const found = teams.find(({ slug }) => slug.toLowerCase() === wanted);
  return found && { id: found.id, name: found.name };
}

export async function changeAccess(
  person: AdminPerson,
  change: z.infer<typeof changeSchema>,
  now = new Date(),
): Promise<ChangeResult> {
  if (change.action === "remove") {
    const [grant] = await db
      .select()
      .from(adminGrant)
      .where(eq(adminGrant.id, change.id));
    if (!grant) return refuse(404, "This access was already removed.");
    if (!canChangeGrant(person.permissions, grant)) return notAllowed;
    const detail = `${grant.subjectName}: ${describe(grant, await collectionTitles())}`;
    await db.delete(adminGrant).where(eq(adminGrant.id, grant.id));
    await recordHistory(person, "removed access", detail);
    return { ok: true };
  }

  const { subjectType, role, lastDay } = change;
  const owner = role === "owner";
  if (owner && subjectType !== "person")
    return refuse(400, "Only a person can be an owner.");
  if (subjectType === "everyone" && (role === "manager" || change.sensitive))
    return refuse(
      400,
      "All members can only view or download, without phone and gender.",
    );
  const grant = {
    subjectType,
    role,
    collectionId: owner ? null : change.collectionId,
    sectionId: owner ? null : change.sectionId,
    sensitive: owner || change.sensitive,
    expiresAt: lastDay ? new Date(`${lastDay}T23:59:59+05:30`) : null,
  };
  if (!canChangeGrant(person.permissions, grant)) return notAllowed;
  if (grant.expiresAt && grant.expiresAt <= now)
    return refuse(400, "Choose an end date that has not passed.");
  if (grant.collectionId) {
    const found = (await listCollections()).find(
      ({ collection }) => collection.id === grant.collectionId,
    )?.collection;
    if (!found) return refuse(400, "Choose a form from the list.");
    if (grant.sectionId && !found.sections.some(({ id }) => id === grant.sectionId))
      return refuse(400, `${found.title} does not have this domain.`);
  }
  const subject = await findSubject(person, subjectType, change.subject);
  if (subject === "unavailable")
    return refuse(503, "GitHub did not answer. Try again in a minute.");
  if (!subject)
    return refuse(
      400,
      subjectType === "team"
        ? "Choose a team from the list."
        : "This person is not in the gdgcnitj organization on GitHub.",
    );

  const saved = await db.transaction(async (tx) => {
    const same = <T extends typeof adminGrant.collectionId | typeof adminGrant.sectionId>(
      column: T,
      value: string | null,
    ) => (value === null ? isNull(column) : eq(column, value));
    const [existing] = await tx
      .select()
      .from(adminGrant)
      .where(
        and(
          eq(adminGrant.subjectType, subjectType),
          eq(adminGrant.subjectId, subject.id),
          same(adminGrant.collectionId, grant.collectionId),
          same(adminGrant.sectionId, grant.sectionId),
        ),
      )
      .for("update");
    // A manager must not lower access that an owner gave.
    if (existing && !canChangeGrant(person.permissions, existing)) return false;
    if (existing)
      await tx
        .update(adminGrant)
        .set({ ...grant, subjectName: subject.name, createdBy: person.login, createdAt: now })
        .where(eq(adminGrant.id, existing.id));
    else
      await tx.insert(adminGrant).values({
        ...grant,
        id: randomUUID(),
        subjectId: subject.id,
        subjectName: subject.name,
        createdBy: person.login,
      });
    return true;
  });
  if (!saved) return notAllowed;
  await recordHistory(
    person,
    "gave access",
    `${subject.name}: ${describe(grant, await collectionTitles())}`,
  );
  return { ok: true };
}

/** Owners see all access. Managers see only what they can change. */
export async function readGrants(person: AdminPerson, now = new Date()) {
  const rows = await db.select().from(adminGrant).orderBy(asc(adminGrant.createdAt));
  const titles = await collectionTitles();
  return rows
    .filter((grant) => canChangeGrant(person.permissions, grant))
    .map((grant) => ({
      id: grant.id,
      subjectType: grant.subjectType,
      subjectName: grant.subjectName,
      detail: describe(grant, titles),
      createdBy: grant.createdBy,
      ended: Boolean(grant.expiresAt && grant.expiresAt <= now),
    }));
}
