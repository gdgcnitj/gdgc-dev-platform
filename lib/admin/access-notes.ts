import { getDepartment } from "@/lib/content/departments";
import { formatDay } from "./entries";
import type { AdminRole, HeldGrant } from "./permissions";

/** Reads as: "{who} {thing} by {by}. {detail}" */
export type AccessNote = {
  id: string;
  who: string;
  thing: string;
  by: string;
  detail: string;
};

const abilities: Record<AdminRole, string> = {
  view: "view entries",
  download: "view and download entries",
  manager: "view and download entries, and give others access to them",
  owner: "see and change everything here",
};

/** Says in plain words what a person was given, and by whom. */
export function accessNotes(
  { owner, grants }: { owner: boolean; grants: HeldGrant[] },
  titles: Map<string, string>,
): AccessNote[] {
  return grants
    // Smaller grants add nothing for an owner.
    .filter(({ role }) => !owner || role === "owner")
    .map((grant) => {
      const form = grant.collectionId
        ? (titles.get(grant.collectionId) ?? grant.collectionId)
        : "all forms";
      const domain =
        grant.sectionId && (getDepartment(grant.sectionId)?.title ?? grant.sectionId);
      const isOwner = grant.role === "owner";
      return {
        id: grant.id,
        who: isOwner
          ? "You've been made"
          : {
              person: "You've been granted access to",
              team: `Your ${grant.subjectName} team has been granted access to`,
              everyone: "All members have been granted access to",
            }[grant.subjectType],
        thing: isOwner ? "an owner" : domain ? `${domain} entries in ${form}` : form,
        by: grant.createdBy,
        detail: [
          `You can ${abilities[grant.role]}.`,
          !isOwner && grant.sensitive && "This includes phone numbers and gender.",
          grant.expiresAt && `This access ends after ${formatDay(grant.expiresAt)}.`,
        ]
          .filter(Boolean)
          .join(" "),
      };
    });
}
