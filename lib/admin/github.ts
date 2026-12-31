import { adminOrganization } from "./config";

export type Membership = "member" | "not-member" | "not-installed" | "unknown";

function githubGet(path: string, token: string) {
  return fetch(`https://api.github.com${path}`, {
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "User-Agent": "website-admin",
      "X-GitHub-Api-Version": "2022-11-28",
    },
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(8000),
  });
}

export async function getGithubProfile(token: string) {
  try {
    const response = await githubGet("/user", token);
    if (!response.ok) return undefined;
    const profile = (await response.json()) as { id?: unknown; login?: unknown };
    if (!Number.isSafeInteger(profile.id) || typeof profile.login !== "string")
      return undefined;
    return { id: String(profile.id), login: profile.login };
  } catch {
    return undefined;
  }
}

/** An invitation that was not accepted has the state "pending" and does not count. */
export async function getMembership(token: string): Promise<Membership> {
  try {
    const response = await githubGet(
      `/user/memberships/orgs/${adminOrganization}`,
      token,
    );
    if (response.status === 401 || response.status === 404) return "not-member";
    // GitHub refuses with 403 when the app is not installed on the organization or lacks
    // the Members permission. It also uses 403 for its rate limit.
    if (response.status === 403 && response.headers.get("x-ratelimit-remaining") !== "0")
      return "not-installed";
    if (!response.ok) return "unknown";
    const { state } = (await response.json()) as { state?: unknown };
    return state === "active" ? "member" : "not-member";
  } catch {
    return "unknown";
  }
}

export type Team = { id: string; slug: string; name: string };
export type Member = { id: string; login: string };

/** Reads every page of a list, or returns nothing if any page fails. */
async function githubList(path: string, token: string) {
  const items: Record<string, unknown>[] = [];
  try {
    for (let page = 1; page <= 20; page++) {
      const response = await githubGet(`${path}?per_page=100&page=${page}`, token);
      if (!response.ok) return undefined;
      const batch: unknown = await response.json();
      if (!Array.isArray(batch)) return undefined;
      items.push(...batch);
      if (batch.length < 100) return items;
    }
  } catch {
    // The caller treats a missing list as "GitHub did not answer".
  }
  return undefined;
}

const toTeam = (team: Record<string, unknown>): Team => ({
  id: String(team.id),
  slug: String(team.slug),
  name: String(team.name),
});

/** The person's own teams in this organization. */
export async function getOwnTeams(token: string) {
  return (await githubList("/user/teams", token))
    ?.filter(
      ({ organization }) =>
        (organization as { login?: string } | undefined)?.login?.toLowerCase() ===
        adminOrganization,
    )
    .map(toTeam);
}

export async function listTeams(token: string) {
  return (await githubList(`/orgs/${adminOrganization}/teams`, token))?.map(toTeam);
}

export async function listMembers(token: string): Promise<Member[] | undefined> {
  return (await githubList(`/orgs/${adminOrganization}/members`, token))?.map(
    ({ id, login }) => ({ id: String(id), login: String(login) }),
  );
}
