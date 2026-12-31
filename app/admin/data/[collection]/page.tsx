import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AccessNotes } from "@/components/admin/access-notes";
import { AdminHeader } from "@/components/admin/admin-header";
import { EntriesView } from "@/components/admin/entries-view";
import { accessNotes } from "@/lib/admin/access-notes";
import { getCollection } from "@/lib/admin/collections";
import { entryList } from "@/lib/admin/entries";
import { requireAdminPage } from "@/lib/admin/guard";
import { can, canOpen } from "@/lib/admin/permissions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Entries" };

type Props = { params: Promise<{ collection: string }> };

export default async function AdminCollectionPage({ params }: Props) {
  const person = await requireAdminPage();
  const { permissions } = person;
  const collection = await getCollection((await params).collection);
  if (!collection || !canOpen(permissions, collection)) notFound();
  const reach = (role: "view" | "download") => {
    const allowed = (sectionId: string | null) =>
      can(permissions, { collectionId: collection.id, sectionId, role });
    return collection.sections.filter(({ id }) => allowed(null) || allowed(id));
  };

  // Only what applies to this form.
  const notes = accessNotes(
    {
      owner: permissions.owner,
      grants: permissions.grants.filter(
        ({ collectionId, sectionId }) =>
          (collectionId === null || collectionId === collection.id) &&
          (sectionId === null || collection.sections.some(({ id }) => id === sectionId)),
      ),
    },
    new Map([[collection.id, collection.title]]),
  );

  return (
    <div className="club-container admin-page">
      <AdminHeader person={person} />
      <EntriesView
        collectionId={collection.id}
        title={collection.title}
        kind={collection.kind}
        sections={reach("view")}
        downloads={reach("download").map(({ id }) => id)}
        columns={collection.columns.filter(({ list }) => list)}
        hasDetails={collection.columns.some(({ list }) => !list)}
        initial={await entryList(permissions, collection)}
      >
        <AccessNotes notes={notes} />
      </EntriesView>
    </div>
  );
}
