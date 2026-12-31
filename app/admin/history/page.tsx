import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminHeader } from "@/components/admin/admin-header";
import { formatDateTime } from "@/lib/admin/entries";
import { requireAdminPage } from "@/lib/admin/guard";
import { readHistory } from "@/lib/admin/history";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "History" };

export default async function AdminHistoryPage() {
  const person = await requireAdminPage();
  if (!person.permissions.owner) notFound();
  const rows = await readHistory();

  return (
    <div className="club-container admin-page">
      <AdminHeader person={person} current="history" />
      <h1>History</h1>
      <p className="admin-lead">
        Sign-ins, downloads, and access changes. This page shows the latest 200.
      </p>
      {rows.length > 0 && (
        <div className="admin-table-frame">
          <table className="admin-table">
            <caption className="sr-only">What members did in the admin panel</caption>
            <thead>
              <tr>
                <th scope="col">Member</th>
                <th scope="col">Action</th>
                <th scope="col">Details</th>
                <th scope="col">When</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <th scope="row">{row.actorLogin}</th>
                  <td data-label="Action">{row.action}</td>
                  <td data-label="Details">{row.detail}</td>
                  <td data-label="When">{formatDateTime(row.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
