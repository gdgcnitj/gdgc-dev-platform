import type { EntryList } from "./entries";

export type EntrySort = "newest" | "oldest" | "name" | "roll";

export function selectEntries(
  entries: EntryList["entries"],
  { section, query, sort }: { section: string; query: string; sort: EntrySort },
) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const compare = (id: string) =>
    (a: EntryList["entries"][number], b: EntryList["entries"][number]) =>
      (a.values[id] ?? "").localeCompare(b.values[id] ?? "", "en", { numeric: true });
  const byTime = (a: { submittedAt: string }, b: { submittedAt: string }) =>
    a.submittedAt.localeCompare(b.submittedAt);
  return entries
    .filter((entry) => {
      if (section !== "all" && !entry.sections.includes(section)) return false;
      const text = Object.values(entry.values).join(" ").toLowerCase();
      return words.every((word) => text.includes(word));
    })
    .sort(
      {
        name: compare("name"),
        roll: compare("rollNumber"),
        oldest: byTime,
        newest: (a: { submittedAt: string }, b: { submittedAt: string }) => byTime(b, a),
      }[sort],
    );
}
