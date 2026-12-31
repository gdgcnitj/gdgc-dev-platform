export const adminRoles = ["view", "download", "manager", "owner"] as const;
export type AdminRole = (typeof adminRoles)[number];

export const roleLabels: Record<AdminRole, string> = {
  view: "View",
  download: "View and download",
  manager: "Manager",
  owner: "Owner",
};

/** An empty collection or section means all of them, including ones added later. */
export type Scope = { collectionId: string | null; sectionId: string | null };
export type Grant = Scope & { role: AdminRole; sensitive: boolean };
export type Permissions = { owner: boolean; grants: Grant[] };
/** A grant that reaches a person directly, through a team, or as a member. */
export type HeldGrant = Grant & {
  id: string;
  subjectType: "person" | "team" | "everyone";
  subjectName: string;
  createdBy: string;
  expiresAt: Date | null;
};

const rank = (role: AdminRole) => adminRoles.indexOf(role);

/** One grant must cover the whole request. Parts of two grants never add up to more. */
export function can(
  { owner, grants }: Permissions,
  request: Scope & { role: AdminRole; sensitive?: boolean },
) {
  if (owner) return true;
  return grants.some(
    (grant) =>
      rank(grant.role) >= rank(request.role) &&
      (grant.collectionId === null || grant.collectionId === request.collectionId) &&
      (grant.sectionId === null || grant.sectionId === request.sectionId) &&
      (grant.sensitive || !request.sensitive),
  );
}

/** Owners change anything. Managers pass on viewing and downloading inside their own scope. */
export function canChangeGrant(
  permissions: Permissions,
  grant: Grant & { subjectType: "person" | "team" | "everyone" },
) {
  if (permissions.owner) return true;
  if (grant.subjectType === "everyone") return false;
  if (grant.role !== "view" && grant.role !== "download") return false;
  return can(permissions, { ...grant, role: "manager" });
}

export function canManageAccess({ owner, grants }: Permissions) {
  return owner || grants.some((grant) => grant.role === "manager");
}

export type Entry = {
  id: string;
  sections: string[];
  submittedAt: string;
  values: Record<string, string>;
};
export type Column = {
  id: string;
  label: string;
  kind?: "email" | "link" | "long";
  sensitive?: boolean;
  /** Shown in the table. Other columns appear when an entry is opened, and in downloads. */
  list?: boolean;
};

/** Returns the parts of an entry this person may see, or nothing. */
export function limitEntry(
  permissions: Permissions,
  collectionId: string,
  columns: Column[],
  entry: Entry,
  role: "view" | "download",
): Entry | undefined {
  const allowed = (sectionId: string | null, sensitive = false) =>
    can(permissions, { collectionId, sectionId, role, sensitive });
  const whole = allowed(null);
  const sections = whole ? entry.sections : entry.sections.filter((id) => allowed(id));
  if (!whole && !sections.length) return undefined;
  const sensitive =
    allowed(null, true) || sections.some((id) => allowed(id, true));
  const values: Record<string, string> = {};
  for (const column of columns)
    if (sensitive || !column.sensitive) values[column.id] = entry.values[column.id] ?? "";
  return { ...entry, sections, values };
}

/** Whether any part of a collection is visible, even while it has no entries. */
export function canOpen(
  permissions: Permissions,
  collection: { id: string; sections: { id: string }[] },
  role: AdminRole = "view",
) {
  return [null, ...collection.sections.map(({ id }) => id)].some((sectionId) =>
    can(permissions, { collectionId: collection.id, sectionId, role }),
  );
}
