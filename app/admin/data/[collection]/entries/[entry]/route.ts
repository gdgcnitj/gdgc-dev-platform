import { getCollection } from "@/lib/admin/collections";
import { readEntries } from "@/lib/admin/entries";
import { notFoundResponse, withAdmin } from "@/lib/admin/guard";

type Context = { params: Promise<{ collection: string; entry: string }> };

export function GET(_request: Request, { params }: Context) {
  return withAdmin(async ({ permissions }) => {
    const { collection: id, entry: entryId } = await params;
    const collection = await getCollection(id);
    if (!collection) return notFoundResponse();
    const [entry] = await readEntries(permissions, collection, {
      role: "view",
      full: true,
      entryId,
    });
    if (!entry) return notFoundResponse();
    return Response.json({
      fields: collection.columns
        // The name is already the heading.
        .filter(({ id }) => id !== "name" && entry.values[id])
        .map(({ id, label, kind }) => ({ label, kind, value: entry.values[id] })),
    });
  });
}
