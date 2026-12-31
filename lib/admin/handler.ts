import { getAdminAuth } from "./auth";

// The library answers many more addresses. The panel needs only these three.
const allowed = new Set([
  "POST /admin/auth/sign-in/social",
  "GET /admin/auth/callback/github",
  "POST /admin/auth/sign-out",
]);

export async function handle(request: Request) {
  const { pathname } = new URL(request.url);
  const admin = getAdminAuth();
  if (!admin || !allowed.has(`${request.method} ${pathname}`))
    return new Response("Not found", { status: 404 });
  return admin.auth.handler(request);
}
