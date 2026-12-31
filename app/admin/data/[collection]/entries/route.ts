import { getCollection } from "@/lib/admin/collections";
import { entryList } from "@/lib/admin/entries";
import { notFoundResponse, withAdmin } from "@/lib/admin/guard";
import { canOpen } from "@/lib/admin/permissions";

type Context = { params: Promise<{ collection: string }> };

export function GET(_request: Request, { params }: Context) {
  return withAdmin(async ({ permissions }) => {
    const collection = await getCollection((await params).collection);
    if (!collection || !canOpen(permissions, collection)) return notFoundResponse();
    return Response.json(await entryList(permissions, collection));
  });
}
