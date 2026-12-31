import { desc } from "drizzle-orm";
import { adminHistory, db } from "@/lib/database";

export type HistoryAction =
  | "signed in"
  | "downloaded"
  | "gave access"
  | "removed access";

export async function recordHistory(
  actor: { githubId: string; login: string },
  action: HistoryAction,
  detail: string,
) {
  await db.insert(adminHistory).values({
    actorId: actor.githubId,
    actorLogin: actor.login,
    action,
    detail,
  });
}

export function readHistory(limit = 200) {
  return db.select().from(adminHistory).orderBy(desc(adminHistory.id)).limit(limit);
}
