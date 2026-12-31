import { csvCell } from "@/lib/inductions/csv";
import type { Collection } from "./collections";
import {
  limitEntry,
  type Column,
  type Entry,
  type Permissions,
} from "./permissions";

const zone = { timeZone: "Asia/Kolkata", hourCycle: "h23" } as const;
const minutes = { hour: "2-digit", minute: "2-digit" } as const;
const dateTime = new Intl.DateTimeFormat("en-GB", {
  ...zone,
  ...minutes,
  day: "numeric",
  month: "short",
  year: "numeric",
});
const date = new Intl.DateTimeFormat("en-GB", {
  ...zone,
  day: "numeric",
  month: "short",
  year: "numeric",
});
const time = new Intl.DateTimeFormat("en-GB", { ...zone, ...minutes, second: "2-digit" });
const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" });

export const formatDateTime = (value: string | Date) => dateTime.format(new Date(value));
export const formatDay = (value: Date) => date.format(value);
export const formatTime = (value: Date) => time.format(value);
export const indianDay = (value: Date) => day.format(value);

/** Entries must be oldest first. The newest one supplies the shared details. */
export function groupEntries(entries: Entry[], groupBy: string | undefined) {
  if (!groupBy) return entries;
  const groups = new Map<string, Entry>();
  for (const entry of entries) {
    const key = entry.values[groupBy];
    const earlier = groups.get(key);
    groups.set(key, {
      ...entry,
      sections: [...new Set([...(earlier?.sections ?? []), ...entry.sections])],
    });
  }
  return [...groups.values()];
}

/** The only way entries leave the database for the panel. It applies the person's access. */
export async function readEntries(
  permissions: Permissions,
  collection: Collection,
  options: {
    role: "view" | "download";
    full?: boolean;
    entryId?: string;
    sectionId?: string;
  },
) {
  const entries: Entry[] = [];
  for (const entry of await collection.load(options)) {
    const limited = limitEntry(
      permissions,
      collection.id,
      collection.columns,
      entry,
      options.role,
    );
    if (limited && (!options.sectionId || limited.sections.includes(options.sectionId)))
      entries.push(limited);
  }
  return groupEntries(entries, collection.groupBy);
}

export type EntryList = {
  entries: (Entry & { submittedLabel: string })[];
  checkedLabel: string;
};

/** Sends the browser only the columns that its table shows. */
export async function entryList(
  permissions: Permissions,
  collection: Collection,
  now = new Date(),
): Promise<EntryList> {
  const columns = collection.columns.filter(({ list }) => list);
  const entries = await readEntries(permissions, collection, { role: "view" });
  return {
    entries: entries.map((entry) => ({
      ...entry,
      values: Object.fromEntries(columns.map(({ id }) => [id, entry.values[id] ?? ""])),
      submittedLabel: formatDateTime(entry.submittedAt),
    })),
    checkedLabel: formatTime(now),
  };
}

export function entriesCsv(
  collection: { columns: Column[]; sections: { id: string; title: string }[] },
  entries: Entry[],
) {
  // A column nobody in this file may see is left out instead of appearing empty.
  const columns = collection.columns.filter(({ id }) =>
    entries.some((entry) => id in entry.values),
  );
  const titles = new Map(collection.sections.map(({ id, title }) => [id, title]));
  const lines = [
    [...columns.map(({ label }) => label), "Domains", "Submitted (IST)"],
    ...entries.map((entry) => [
      ...columns.map(({ id }) => entry.values[id] ?? ""),
      entry.sections.map((id) => titles.get(id) ?? id).join(", "),
      formatDateTime(entry.submittedAt),
    ]),
  ].map((cells) => cells.map(csvCell).join(","));
  // The leading mark makes Excel read names with accents correctly.
  return `\uFEFF${lines.join("\r\n")}\r\n`;
}
