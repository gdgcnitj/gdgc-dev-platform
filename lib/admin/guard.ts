import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { checkAdminAccess, type AdminPerson } from "./access";

export async function getAdminAccess() {
  return checkAdminAccess(new Headers(await headers()));
}

/**
 * Every admin page must call this, and every admin request handler must use withAdmin.
 * Layouts do not run again on each navigation, so a check there is not enough.
 * Both say only who is asking. The page still has to check what that person may see.
 */
export async function requireAdminPage() {
  const access = await getAdminAccess();
  if (!access.ok)
    redirect(
      access.reason === "github-unavailable"
        ? "/admin/sign-in?error=github"
        : "/admin/sign-in",
    );
  return access;
}

const privateHeaders = {
  "Cache-Control": "private, no-store",
  "Cross-Origin-Resource-Policy": "same-origin",
  "X-Content-Type-Options": "nosniff",
};

/** Runs a request handler for a signed-in member, and never lets the answer be stored. */
export async function withAdmin(handler: (person: AdminPerson) => Promise<Response>) {
  const access = await getAdminAccess();
  const response = access.ok
    ? await handler(access)
    : Response.json(
        { error: access.reason },
        { status: access.reason === "signed-out" ? 401 : 503 },
      );
  for (const [name, value] of Object.entries(privateHeaders))
    response.headers.set(name, value);
  return response;
}

export const notFoundResponse = () =>
  Response.json({ error: "not-found" }, { status: 404 });
