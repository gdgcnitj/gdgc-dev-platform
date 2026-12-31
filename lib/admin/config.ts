import { siteUrl } from "@/lib/site";

export const adminOrganization = "gdgcnitj";

export type AdminConfig = {
  url: string;
  secret: string;
  clientId: string;
  clientSecret: string;
  /**
   * The first owners, by GitHub account number. The panel cannot remove them, so nobody can
   * lock everyone out. A username can be renamed and claimed by someone else.
   */
  ownerIds: ReadonlySet<string>;
};

/** Returns nothing unless every setting is present, so a half-configured panel stays closed. */
export function readAdminConfig(
  env: Record<string, string | undefined> = process.env,
): AdminConfig | undefined {
  const secret = env.ADMIN_AUTH_SECRET ?? "";
  const clientId = env.ADMIN_GITHUB_CLIENT_ID;
  const clientSecret = env.ADMIN_GITHUB_CLIENT_SECRET;
  const ownerIds = (env.ADMIN_OWNER_GITHUB_IDS ?? "")
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean);
  if (
    secret.length < 32 ||
    !clientId ||
    !clientSecret ||
    !env.DATABASE_URL ||
    !ownerIds.length ||
    !ownerIds.every((id) => /^[1-9]\d*$/.test(id))
  )
    return undefined;
  return {
    url: env.ADMIN_URL || siteUrl,
    secret,
    clientId,
    clientSecret,
    ownerIds: new Set(ownerIds),
  };
}
