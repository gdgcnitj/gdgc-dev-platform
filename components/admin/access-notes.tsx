import type { AccessNote } from "@/lib/admin/access-notes";

export function AccessNotes({ notes }: { notes: AccessNote[] }) {
  if (!notes.length) return null;
  return (
    <ul className="admin-notes" aria-label="Your access">
      {notes.map(({ id, who, thing, by, detail }) => (
        <li key={id}>
          {who} <strong>{thing}</strong> by <strong>{by}</strong>. <span>{detail}</span>
        </li>
      ))}
    </ul>
  );
}
