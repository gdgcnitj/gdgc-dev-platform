import Link from "next/link";
import type { AdminPerson } from "@/lib/admin/access";
import { canManageAccess } from "@/lib/admin/permissions";
import { SignOutButton } from "./session-buttons";

export function AdminHeader({
  person,
  current,
}: {
  person: AdminPerson;
  current?: "overview" | "access" | "history";
}) {
  const links = [
    { id: "overview", href: "/admin", label: "Overview", show: true },
    {
      id: "access",
      href: "/admin/access",
      label: "People and access",
      show: canManageAccess(person.permissions),
    },
    {
      id: "history",
      href: "/admin/history",
      label: "History",
      show: person.permissions.owner,
    },
  ].filter(({ show }) => show);

  return (
    <div className="admin-bar">
      <nav aria-label="Admin">
        {links.map(({ id, href, label }) => (
          <Link
            key={id}
            href={href}
            prefetch={false}
            aria-current={current === id ? "page" : undefined}
          >
            {label}
          </Link>
        ))}
      </nav>
      <div className="admin-account">
        <span>Signed in as {person.login}</span>
        <SignOutButton />
      </div>
    </div>
  );
}
