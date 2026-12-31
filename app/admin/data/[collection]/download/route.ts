import { getCollection } from "@/lib/admin/collections";
import { entriesCsv, indianDay, readEntries } from "@/lib/admin/entries";
import { notFoundResponse, withAdmin } from "@/lib/admin/guard";
import { recordHistory } from "@/lib/admin/history";
import { canOpen } from "@/lib/admin/permissions";

type Context = { params: Promise<{ collection: string }> };

// The address has no .csv ending because Cloudflare stores files with that ending by default.
export function GET(request: Request, { params }: Context) {
  return withAdmin(async (person) => {
    const { permissions } = person;
    const collection = await getCollection((await params).collection);
    if (!collection || !canOpen(permissions, collection, "download"))
      return notFoundResponse();
    const sectionId =
      new URL(request.url).searchParams.get("domain") ?? undefined;
    const section = collection.sections.find(({ id }) => id === sectionId);
    if (sectionId && !section) return notFoundResponse();
    const entries = await readEntries(permissions, collection, {
      role: "download",
      full: true,
      sectionId,
    });
    // Recorded first, so a file never leaves without a line in the history.
    await recordHistory(
      person,
      "downloaded",
      `${collection.title}, ${section?.title ?? "all domains they can see"}, ${entries.length} ${entries.length === 1 ? "entry" : "entries"}`,
    );
    const name = [collection.id, sectionId, indianDay(new Date())]
      .filter(Boolean)
      .join("-")
      .replace(/[^\w-]/g, "_");
    return new Response(entriesCsv(collection, entries), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${name}.csv"`,
      },
    });
  });
}
