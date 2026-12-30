import { csvCell } from "@/lib/inductions/csv";

export function domainRegistrationsCsv(
  rows: {
    id: string;
    eventId: string;
    domainId: string;
    name: string;
    email: string;
    rollNumber: string;
    branch: string;
    year: string;
    createdAt: string;
  }[],
) {
  const headers = [
    "Registration ID",
    "Event",
    "Domain",
    "Submitted at",
    "Name",
    "Institute email",
    "Roll number",
    "Branch",
    "Year",
  ];
  const lines = [
    headers.map(csvCell).join(","),
    ...rows.map((row) =>
      [
        row.id,
        row.eventId,
        row.domainId,
        row.createdAt,
        row.name,
        row.email,
        row.rollNumber,
        row.branch,
        row.year,
      ]
        .map(csvCell)
        .join(","),
    ),
  ];
  return `${lines.join("\r\n")}\r\n`;
}
