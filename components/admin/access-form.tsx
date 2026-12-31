"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { adminRoles, roleLabels, type AdminRole } from "@/lib/admin/permissions";

type Scope = {
  id: string | null;
  title: string;
  /** Whether this person can give access to every domain of the form. */
  whole: boolean;
  sections: { id: string; title: string }[];
};
type Props = {
  owner: boolean;
  /** Whether this person can pass on phone numbers and gender. */
  sensitive: boolean;
  members: string[];
  teams: { slug: string; name: string }[];
  scopes: Scope[];
  today: string;
};

const roleHelp: Record<AdminRole, string> = {
  view: "Can read the entries.",
  download: "Can read the entries and save them as a spreadsheet.",
  manager: "Can also give other people view or download access to the same entries.",
  owner: "Can do everything, including adding and removing owners.",
};

async function change(body: object) {
  try {
    const response = await fetch("/admin/access/change", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (response.ok) return undefined;
    if (response.status === 401) return "You are signed out. Reload the page.";
    const { error } = (await response.json()) as { error?: string };
    return error ?? "This could not be saved. Try again.";
  } catch {
    return "This could not be saved. Check your connection and try again.";
  }
}

export function AccessForm({ owner, sensitive, members, teams, scopes, today }: Props) {
  const router = useRouter();
  const [subjectType, setSubjectType] = useState("person");
  const [role, setRole] = useState<AdminRole>("view");
  const [scopeIndex, setScopeIndex] = useState(0);
  const [message, setMessage] = useState<{ error: boolean; text: string }>();
  const [busy, setBusy] = useState(false);
  const scope = scopes[scopeIndex];
  const everyone = subjectType === "everyone";
  const roles = adminRoles.filter((value) => {
    if (value === "owner") return owner && subjectType === "person";
    if (value === "manager") return owner && !everyone;
    return true;
  });

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const text = (name: string) => String(data.get(name) ?? "").trim();
    setBusy(true);
    setMessage(undefined);
    const error = await change({
      action: "give",
      subjectType,
      subject: text("subject"),
      role,
      collectionId: role === "owner" ? null : scope.id,
      sectionId: text("section") || null,
      sensitive: data.has("sensitive"),
      lastDay: text("lastDay") || null,
    });
    setBusy(false);
    setMessage(error ? { error: true, text: error } : { error: false, text: "Access saved." });
    if (error) return;
    form.reset();
    setSubjectType("person");
    setRole("view");
    setScopeIndex(0);
    router.refresh();
  }

  return (
    <form className="admin-form" onSubmit={submit}>
      <label>
        Give access to
        <select
          value={subjectType}
          onChange={(event) => {
            setSubjectType(event.target.value);
            setRole("view");
          }}
        >
          <option value="person">One person</option>
          <option value="team">A GitHub team</option>
          {owner && <option value="everyone">All members</option>}
        </select>
      </label>
      {subjectType === "person" && (
        <label>
          GitHub username
          <input name="subject" list="admin-members" required autoComplete="off" spellCheck={false} />
          <datalist id="admin-members">
            {members.map((login) => (
              <option key={login} value={login} />
            ))}
          </datalist>
        </label>
      )}
      {subjectType === "team" && (
        <label>
          Team
          <select name="subject" required>
            {teams.map(({ slug, name }) => (
              <option key={slug} value={slug}>
                {name}
              </option>
            ))}
          </select>
        </label>
      )}
      <label>
        Role
        <select value={role} onChange={(event) => setRole(event.target.value as AdminRole)}>
          {roles.map((value) => (
            <option key={value} value={value}>
              {roleLabels[value]}
            </option>
          ))}
        </select>
        <span>{roleHelp[role]}</span>
      </label>
      {role !== "owner" && (
        <>
          <label>
            Form
            <select
              value={scopeIndex}
              onChange={(event) => setScopeIndex(Number(event.target.value))}
            >
              {scopes.map(({ id, title }, index) => (
                <option key={id ?? "all"} value={index}>
                  {title}
                </option>
              ))}
            </select>
            {scope.id === null && <span>Includes forms added later.</span>}
          </label>
          <label>
            Domain
            <select name="section" key={scopeIndex}>
              {scope.whole && <option value="">All domains</option>}
              {scope.sections.map(({ id, title }) => (
                <option key={id} value={id}>
                  {title}
                </option>
              ))}
            </select>
          </label>
        </>
      )}
      <label>
        Last day of access
        <input type="date" name="lastDay" min={today} />
        <span>Leave empty for no end date.</span>
      </label>
      {sensitive && role !== "owner" && !everyone && (
        <label className="admin-check">
          <input type="checkbox" name="sensitive" />
          Include phone numbers and gender
        </label>
      )}
      <Button className="club-button" disabled={busy}>
        {busy ? "Saving…" : "Give access"}
      </Button>
      <p className="admin-form-message" role="status" data-error={message?.error || undefined}>
        {message?.text}
      </p>
    </form>
  );
}

export function RemoveAccessButton({ id, name }: { id: string; name: string }) {
  const router = useRouter();
  const [state, setState] = useState<"idle" | "confirm" | "busy">("idle");
  const [error, setError] = useState<string>();

  async function remove() {
    setState("busy");
    const failure = await change({ action: "remove", id });
    setState("idle");
    setError(failure);
    if (!failure) router.refresh();
  }

  return (
    <div className="admin-remove">
      {state === "confirm" ? (
        <>
          <button type="button" className="admin-link" onClick={remove}>
            Yes, remove {name}
          </button>
          <button type="button" className="admin-link" onClick={() => setState("idle")}>
            Keep
          </button>
        </>
      ) : (
        <button
          type="button"
          className="admin-link"
          aria-label={`Remove access for ${name}`}
          disabled={state === "busy"}
          onClick={() => setState("confirm")}
        >
          {state === "busy" ? "Removing…" : "Remove"}
        </button>
      )}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
