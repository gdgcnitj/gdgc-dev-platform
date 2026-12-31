import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { APIError } from "better-auth/api";
import type { GithubProfile } from "better-auth/social-providers";
import { eq } from "drizzle-orm";
import {
  adminAccount,
  adminSession,
  adminUser,
  adminVerification,
  db,
} from "@/lib/database";
import { readAdminConfig, type AdminConfig } from "./config";
import { getGithubProfile, getMembership } from "./github";
import { recordHistory } from "./history";

/** Ends a sign-in before anything about the person is stored, and says why. */
function refuse(error: "github" | "not-installed" | "not-member"): never {
  throw new APIError("FOUND", undefined, { location: `/admin/sign-in?error=${error}` });
}

function createAuth(config: AdminConfig) {
  return betterAuth({
    baseURL: config.url,
    basePath: "/admin/auth",
    secret: config.secret,
    trustedOrigins: [config.url],
    telemetry: { enabled: false },
    database: drizzleAdapter(db, {
      provider: "pg",
      // Separate from the tables of the earlier sign-in, so its accounts cannot open the panel.
      schema: {
        user: adminUser,
        session: adminSession,
        account: adminAccount,
        verification: adminVerification,
      },
    }),
    socialProviders: {
      github: {
        clientId: config.clientId,
        clientSecret: config.clientSecret,
        // A GitHub App has fixed permissions and ignores scopes.
        disableDefaultScope: true,
        overrideUserInfoOnSignIn: true,
        async getUserInfo({ accessToken }) {
          if (!accessToken) return null;
          const profile = await getGithubProfile(accessToken);
          if (!profile) return refuse("github");
          const membership = await getMembership(accessToken);
          if (membership !== "member")
            return refuse(membership === "unknown" ? "github" : membership);
          return {
            user: {
              name: profile.login,
              // The library needs an address. The panel does not ask GitHub for the real one.
              email: `${profile.id}@github.invalid`,
              emailVerified: false,
            },
            data: profile as unknown as GithubProfile,
          };
        },
      },
    },
    account: {
      encryptOAuthTokens: true,
      accountLinking: { enabled: false },
    },
    session: {
      expiresIn: 8 * 60 * 60,
      disableSessionRefresh: true,
    },
    rateLimit: {
      // Visitors share Cloudflare's address, so the default of three sign-ins is too low.
      customRules: { "/sign-in/social": { window: 60, max: 20 } },
    },
    databaseHooks: {
      session: {
        create: {
          async after({ userId }) {
            const [person] = await db
              .select({ githubId: adminAccount.accountId, login: adminUser.name })
              .from(adminUser)
              .innerJoin(adminAccount, eq(adminAccount.userId, adminUser.id))
              .where(eq(adminUser.id, userId));
            if (person) await recordHistory(person, "signed in", "");
          },
        },
      },
    },
    onAPIError: { errorURL: "/admin/sign-in" },
    advanced: {
      cookiePrefix: "gdgc-admin",
      defaultCookieAttributes: { path: "/admin" },
      ipAddress: { ipAddressHeaders: ["x-real-ip"] },
    },
  });
}

let current: { config: AdminConfig; auth: ReturnType<typeof createAuth> } | undefined;

export function getAdminAuth() {
  if (!current) {
    const config = readAdminConfig();
    if (config) current = { config, auth: createAuth(config) };
  }
  return current;
}
