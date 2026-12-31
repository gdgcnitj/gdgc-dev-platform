import { getAdminAuth } from "@/lib/admin/auth";
import { changeAccess, changeSchema } from "@/lib/admin/grants";
import { withAdmin } from "@/lib/admin/guard";

export function POST(request: Request) {
  return withAdmin(async (person) => {
    // Another website cannot send this request with the person's session.
    const origin = request.headers.get("origin");
    if (origin !== new URL(getAdminAuth()!.config.url).origin)
      return Response.json({ error: "Reload the page and try again." }, { status: 403 });
    const parsed = changeSchema.safeParse(await request.json().catch(() => undefined));
    if (!parsed.success)
      return Response.json({ error: "Check the form and try again." }, { status: 400 });
    const result = await changeAccess(person, parsed.data);
    return result.ok
      ? Response.json({ ok: true })
      : Response.json({ error: result.error }, { status: result.status });
  });
}
