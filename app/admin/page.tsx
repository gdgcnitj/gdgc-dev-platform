import type { Metadata } from "next";
import Link from "next/link";
import { AdminHeader } from "@/components/admin/admin-header";
import { listCollections } from "@/lib/admin/collections";
import { formatDateTime, indianDay } from "@/lib/admin/entries";
import { requireAdminPage } from "@/lib/admin/guard";
import { canOpen } from "@/lib/admin/permissions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin" };

export default async function AdminPage() {
  const person = await requireAdminPage();
  const collections = await listCollections();
  const years = Map.groupBy(collections, ({ total }) =>
    total.lastAt ? indianDay(new Date(total.lastAt)).slice(0, 4) : "No entries yet",
  );

  return (
    <div className="club-container admin-page">
      <AdminHeader person={person} current="overview" />
      <h1>Forms and registrations</h1>
      {[...years].map(([year, items]) => (
        <section key={year} aria-labelledby={`year-${year.replaceAll(" ", "-")}`}>
          <h2 id={`year-${year.replaceAll(" ", "-")}`}>{year}</h2>
          <ul className="admin-cards">
            {items.map(({ collection, total }) => {
              const open = canOpen(person.permissions, collection);
              return (
                <li key={collection.id}>
                  <h3>
                    {open ? (
                      <Link href={`/admin/data/${collection.id}`} prefetch={false}>
                        {collection.title}
                      </Link>
                    ) : (
                      collection.title
                    )}
                  </h3>
                  <p>{collection.kind}</p>
                  <p className="admin-count">{total.entries.toLocaleString("en-IN")}</p>
                  <p>
                    {total.lastAt
                      ? `Latest on ${formatDateTime(total.lastAt)}`
                      : "Nothing submitted yet"}
                    {!open && ". You can see totals only."}
                  </p>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
