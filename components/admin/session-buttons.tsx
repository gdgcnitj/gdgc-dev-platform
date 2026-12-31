"use client";

import { useState } from "react";
import { Github } from "lucide-react";
import { Button } from "@/components/ui/button";

function post(path: string, body: object) {
  return fetch(`/admin/auth/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

export function SignInButton() {
  const [state, setState] = useState<"idle" | "busy" | "failed">("idle");

  async function signIn() {
    setState("busy");
    try {
      const response = await post("sign-in/social", {
        provider: "github",
        callbackURL: "/admin",
        errorCallbackURL: "/admin/sign-in",
      });
      const { url } = (await response.json()) as { url?: string };
      if (!response.ok || !url) throw new Error("sign-in did not start");
      window.location.assign(url);
    } catch {
      setState("failed");
    }
  }

  return (
    <>
      <Button className="club-button" disabled={state === "busy"} onClick={signIn}>
        <Github aria-hidden="true" /> Continue with GitHub
      </Button>
      {state === "failed" && (
        <p className="admin-notice" role="alert">
          Sign-in could not start. Try again in a minute.
        </p>
      )}
    </>
  );
}

export function SignOutButton() {
  const [failed, setFailed] = useState(false);

  async function signOut() {
    setFailed(false);
    try {
      const response = await post("sign-out", {});
      if (!response.ok) throw new Error("sign-out failed");
      // A full page load drops the student details held in memory.
      window.location.replace("/admin/sign-in");
    } catch {
      setFailed(true);
    }
  }

  return (
    <button type="button" className="admin-link" onClick={signOut}>
      {failed ? "Could not sign out. Try again" : "Sign out"}
    </button>
  );
}
