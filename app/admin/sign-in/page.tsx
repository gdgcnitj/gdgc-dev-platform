import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SignInButton } from "@/components/admin/session-buttons";
import { getAdminAccess } from "@/lib/admin/guard";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Member sign-in" };

const messages = new Map([
  [
    "github",
    "GitHub did not answer, so we could not confirm your membership. Try again in a minute.",
  ],
  [
    "not-installed",
    "The panel cannot see who is in the gdgcnitj organization. An organization owner has to install its GitHub App on gdgcnitj and allow it to read members.",
  ],
  [
    "not-member",
    "This GitHub account is not in the gdgcnitj organization. Accept your invitation on GitHub, or ask a chapter lead to add you.",
  ],
]);

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function AdminSignInPage({ searchParams }: Props) {
  const access = await getAdminAccess();
  if (access.ok) redirect("/admin");
  const { error } = await searchParams;
  const problem = access.reason === "github-unavailable" ? "github" : error;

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
          {problem && (
            <p className="admin-notice" role="alert">
              {messages.get(String(problem)) ?? "Sign-in did not finish. Try again."}
            </p>
          )}
          <SignInButton />
        </>
      )}
    </section>
  );
}
