import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SignInButton } from "@/components/admin/session-buttons";
import { getAdminAccess } from "@/lib/admin/guard";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Member sign-in" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function AdminSignInPage({ searchParams }: Props) {
  const access = await getAdminAccess();
  if (access.ok) redirect("/admin");
  const { error } = await searchParams;
  const unavailable =
    access.reason === "github-unavailable" || error === "github";

  return (
    <section className="club-container admin-sign-in" aria-labelledby="sign-in-title">
      <h1 id="sign-in-title">Member sign-in</h1>
      {access.reason === "not-set-up" ? (
        <p>Sign-in is not available yet.</p>
      ) : (
        <>
          <p>
            For GDGC NITJ members. Use the GitHub account that is in the gdgcnitj
            organization.
          </p>
          {unavailable ? (
            <p className="admin-notice" role="alert">
              GitHub did not answer, so we could not confirm your membership. Try again in a
              minute.
            </p>
          ) : (
            error && (
              <p className="admin-notice" role="alert">
                You were not signed in. Check that you accepted your invitation to the gdgcnitj
                organization on GitHub, or ask a chapter lead to add you.
              </p>
            )
          )}
          <SignInButton />
        </>
      )}
    </section>
  );
}
