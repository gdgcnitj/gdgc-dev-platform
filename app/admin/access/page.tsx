import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AccessForm, RemoveAccessButton } from "@/components/admin/access-form";
import { AdminHeader } from "@/components/admin/admin-header";
import { getAdminAuth } from "@/lib/admin/auth";
import { listCollections } from "@/lib/admin/collections";
import { indianDay } from "@/lib/admin/entries";
import { listMembers, listTeams } from "@/lib/admin/github";
import { readGrants } from "@/lib/admin/grants";
import { requireAdminPage } from "@/lib/admin/guard";
import { can, canManageAccess } from "@/lib/admin/permissions";
import { departmentCatalog } from "@/lib/content/departments";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "People and access" };

export default async function AdminAccessPage() {
  const person = await requireAdminPage();
  const { permissions } = person;
  if (!canManageAccess(permissions)) notFound();
  const token = await person.githubToken();
  const [members, teams, grants, collections] = await Promise.all([
    token ? listMembers(token) : undefined,
    token ? listTeams(token) : undefined,
    readGrants(person),
    listCollections(),
  ]);
  // Offer a manager only the choices that the server would accept.
  const manages = (collectionId: string | null, sectionId: string | null) =>
    can(permissions, { collectionId, sectionId, role: "manager" });
  const scopes = [
    { id: null, title: "All forms, including future ones", sections: departmentCatalog },
    ...collections.map(({ collection }) => collection),
  ]
    .map(({ id, title, sections }) => ({
      id,
      title,
      whole: manages(id, null),
      sections: sections
        .filter((section) => manages(id, section.id))
        .map(({ id, title }) => ({ id, title })),
    }))
    .filter(({ whole, sections }) => whole || sections.length);
  const firstOwners = [...getAdminAuth()!.config.ownerIds].map(
    (id) => members?.find((member) => member.id === id)?.login ?? `GitHub account ${id}`,
  );

  return (
    <div className="club-container admin-page">
      <AdminHeader person={person} current="access" />
      <h1>People and access</h1>
      <section aria-labelledby="give-title">
        <h2 id="give-title">Give access</h2>
        {members && teams ? (
          <AccessForm
            owner={permissions.owner}
            sensitive={
              permissions.owner ||
              permissions.grants.some((grant) => grant.role === "manager" && grant.sensitive)
            }
            members={members.map(({ login }) => login)}
            teams={teams.map(({ slug, name }) => ({ slug, name }))}
            scopes={scopes}
            today={indianDay(new Date())}
          />
        ) : (
          <p className="admin-empty">
            GitHub did not answer, so members and teams could not be loaded. Reload the page in
            a minute.
          </p>
        )}
      </section>
      <section aria-labelledby="current-title">
        <h2 id="current-title">Who has access</h2>
        <ul className="admin-grants">
          {permissions.owner &&
            firstOwners.map((login) => (
              <li key={login}>
                <div>
                  <h3>{login}</h3>
                  <p>Owner. Set on the server, so it cannot be removed here.</p>
                </div>
              </li>
            ))}
          {grants.map((grant) => (
            <li key={grant.id}>
              <div>
                <h3>
                  {grant.subjectName}
                  {grant.subjectType === "team" && " team"}
                </h3>
                <p>
                  {grant.detail}. {grant.ended ? "Ended. " : ""}Given by {grant.createdBy}.
                </p>
              </div>
              <RemoveAccessButton id={grant.id} name={grant.subjectName} />
            </li>
          ))}
        </ul>
        {!grants.length && !permissions.owner && (
          <p className="admin-empty">You have not given anyone access yet.</p>
        )}
      </section>
    </div>
  );
}
