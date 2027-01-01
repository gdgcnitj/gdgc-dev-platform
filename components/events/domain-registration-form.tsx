"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRight, Check, LoaderCircle } from "lucide-react";
import { submitDomainRegistration } from "@/app/events/[id]/register/actions";
import { DepartmentIcon } from "@/components/inductions/department-icon";
import { SuccessMark } from "@/components/inductions/bracket-mark";
import { useInductionDeadline } from "@/components/inductions/deadline";
import { Button } from "@/components/ui/button";
import { getDepartment, type DepartmentId } from "@/lib/content/departments";
import { branches, years } from "@/lib/content/registration";
import {
  inductionDeadlineLabel,
  inductionDeadlinePassed,
} from "@/lib/inductions/deadline";
import {
  domainRegistrationSchema,
  emptyDomainRegistrationDraft,
  type DomainRegistrationDraft,
} from "@/lib/domain-registration/schema";

export type DomainChoice = {
  id: DepartmentId;
  title: string;
  detail: string;
  open: boolean;
};

function Field({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="club-form-field" data-invalid={error ? "" : undefined}>
      <label htmlFor={id}>{label}</label>
      {children}
      {(hint || error) && (
        <p
          id={`${id}-message`}
          className={error ? "club-form-error" : "club-form-hint"}
        >
          {error ?? hint}
        </p>
      )}
    </div>
  );
}

export function DomainRegistrationForm({
  eventId,
  eventSlug,
  eventTitle,
  domains,
  maxDomains,
  open,
  status,
  closesAt,
  initialDomain,
}: {
  eventId: string;
  eventSlug: string;
  eventTitle: string;
  domains: DomainChoice[];
  maxDomains?: number;
  open: boolean;
  status: string;
  closesAt?: string;
  initialDomain?: string;
}) {
  const validInitial = domains.find(
    (domain) => domain.id === initialDomain && domain.open,
  )?.id;
  const [selected, setSelected] = useState<DepartmentId[]>(
    validInitial ? [validInitial] : [],
  );
  const [draft, setDraft] = useState<DomainRegistrationDraft>({
    ...emptyDomainRegistrationDraft,
  });
  const [leaveBlank, setLeaveBlank] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [alert, setAlert] = useState("");
  const [busy, setBusy] = useState(false);
  const [closedByServer, setClosedByServer] = useState(false);
  const [receipt, setReceipt] = useState<{
    status: "created" | "duplicate";
    domains: DepartmentId[];
    alreadyRegistered: DepartmentId[];
  }>();
  const heading = useRef<HTMLHeadingElement>(null);

  // The confirmation replaces a much longer form, so go straight to it once it
  // is on the page. Otherwise phones can stay at the footer.
  useEffect(() => {
    if (!receipt) return;
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: "center", behavior: "instant" });
  }, [receipt]);

  const remaining = useInductionDeadline(closesAt);
  const expired = closedByServer || remaining?.totalSeconds === 0;
  const allowedIds = domains
    .filter((domain) => domain.open)
    .map((domain) => domain.id);

  function toggleDomain(domainId: DepartmentId) {
    setErrors((current) => {
      if (!current.domains) return current;
      const next = { ...current };
      delete next.domains;
      return next;
    });
    setSelected((current) => {
      if (current.includes(domainId)) {
        return current.filter((item) => item !== domainId);
      }
      if (maxDomains && current.length >= maxDomains) {
        return current;
      }
      return [...current, domainId];
    });
  }

  function updateField<K extends keyof DomainRegistrationDraft>(
    key: K,
    value: string,
  ) {
    setDraft((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    if (closedByServer || (closesAt && inductionDeadlinePassed(closesAt))) {
      setAlert("Registration is closed. The deadline has passed.");
      return;
    }

    const payload = { ...draft, domains: selected, leaveBlank };
    const parsed = domainRegistrationSchema(allowedIds, maxDomains).safeParse(
      payload,
    );

    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "");
        if (key && !nextErrors[key]) nextErrors[key] = issue.message;
      }
      setErrors(nextErrors);
      const firstKey = Object.keys(nextErrors)[0];
      requestAnimationFrame(() =>
        document.getElementById(`reg-${firstKey}`)?.focus(),
      );
      return;
    }

    setBusy(true);
    setAlert("");
    const result = await submitDomainRegistration(eventId, {
      ...parsed.data,
      leaveBlank,
    }).catch(() => ({
      ok: false as const,
      error:
        "We couldn’t save your registration. Your details are still here; please try again.",
    }));
    setBusy(false);

    if (!result.ok) {
      if ("code" in result && result.code === "closed") setClosedByServer(true);
      setAlert(result.error);
      return;
    }

    setReceipt({
      status: result.status,
      domains: result.domains,
      alreadyRegistered: result.alreadyRegistered,
    });
  }

  function formatDomainNames(ids: readonly DepartmentId[]) {
    return ids
      .map(
        (id) =>
          domains.find((item) => item.id === id)?.title ??
          getDepartment(id)?.inductionTitle ??
          id,
      )
      .join(", ");
  }

  if (!open) {
    return (
      <div className="induction-flow">
        <div className="induction-form-surface induction-form-receipt">
          <h1>
            {status === "upcoming"
              ? "Registration opens soon"
              : status === "waitlist"
                ? "Registration is on a waitlist"
                : "Registration is closed"}
          </h1>
          <p>Check the {eventTitle} page for the latest updates.</p>
          <Button asChild className="club-button">
            <Link href={`/events/${eventSlug}`}>
              Back to {eventTitle} <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  if (receipt) {
    return (
      <div className="induction-flow">
        <div
          className="induction-form-surface induction-form-receipt"
          role="status"
        >
          <SuccessMark />
          <h1 ref={heading} tabIndex={-1}>
            {receipt.status === "created"
              ? "You’re registered."
              : "Already registered."}
          </h1>
          <p>
            {receipt.status === "created"
              ? `Your registration for ${formatDomainNames(receipt.domains)} in ${eventTitle} is confirmed.`
              : `This institute email or roll number is already registered for ${formatDomainNames(receipt.domains)}.`}
          </p>
          {receipt.status === "created" &&
            receipt.alreadyRegistered.length > 0 && (
              <p>
                You were already registered for{" "}
                {formatDomainNames(receipt.alreadyRegistered)}.
              </p>
            )}
          <div className="induction-receipt-actions">
            <Button
              type="button"
              className="club-button-secondary"
              onClick={() => {
                setReceipt(undefined);
                setSelected([]);
                setErrors({});
                setAlert("");
              }}
            >
              Register for another domain
            </Button>
            <Button asChild className="club-button">
              <Link href={`/events/${eventSlug}`}>Back to {eventTitle}</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="induction-flow">
      <div className="induction-application-heading">
        <h1>Register for {eventTitle}</h1>
      </div>
      <div className="induction-form-surface">
        <form noValidate onSubmit={onSubmit}>
          <div className="induction-form-intro">
            <h2>Choose your domains and enter your details</h2>
            <p>
              {maxDomains
                ? `Choose up to ${maxDomains} domains.`
                : "Choose as many domains as you like."}
              {closesAt && (
                <>
                  <br />
                  Registration closes: {inductionDeadlineLabel(closesAt)}
                </>
              )}
            </p>
          </div>

          <fieldset disabled={busy} className="induction-form-fields">
            <legend className="sr-only">
              {eventTitle} domain registration
            </legend>
            <input
              type="hidden"
              name="leaveBlank"
              value={leaveBlank}
              onChange={(event) => setLeaveBlank(event.target.value)}
            />

            <div
              id="reg-domains"
              tabIndex={-1}
              role="group"
              aria-labelledby="domains-count"
              aria-describedby={errors.domains ? "domains-message" : undefined}
            >
              <p
                id="domains-count"
                className="induction-choice-count"
                aria-live="polite"
              >
                {selected.length} of {allowedIds.length} selected
              </p>
              <ul className="induction-pick-grid">
                {domains.map((session) => {
                  const identity = getDepartment(session.id)!;
                  const checked = selected.includes(session.id);
                  const unavailable =
                    !session.open ||
                    (!checked &&
                      Boolean(maxDomains && selected.length >= maxDomains));
                  return (
                    <li
                      key={session.id}
                      className="induction-pick"
                      data-tone={identity.color}
                      data-selected={checked ? "" : undefined}
                      data-disabled={unavailable ? "" : undefined}
                    >
                      <label>
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={unavailable}
                          onChange={() => toggleDomain(session.id)}
                        />
                        <span className="induction-department-icon">
                          <DepartmentIcon id={session.id} />
                        </span>
                        <span className="induction-pick-text">
                          <strong>{session.title}</strong>
                          <span>
                            {session.open
                              ? session.detail
                              : "Registration closed"}
                          </span>
                        </span>
                        <span className="induction-pick-mark" aria-hidden="true">
                          {checked && <Check size={14} />}
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
              {errors.domains && (
                <p id="domains-message" className="club-form-error">
                  {errors.domains}
                </p>
              )}
            </div>

            <div className="club-form-row">
              <Field id="reg-name" label="Full name" error={errors.name}>
                <input
                  id="reg-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  autoCapitalize="words"
                  maxLength={80}
                  required
                  value={draft.name}
                  aria-invalid={errors.name ? true : undefined}
                  aria-describedby={errors.name ? "reg-name-message" : undefined}
                  onChange={(event) => updateField("name", event.target.value)}
                />
              </Field>

              <Field
                id="reg-rollNumber"
                label="Roll number"
                hint="As printed on your NITJ ID card."
                error={errors.rollNumber}
              >
                <input
                  id="reg-rollNumber"
                  name="rollNumber"
                  type="text"
                  autoCapitalize="characters"
                  spellCheck={false}
                  autoComplete="off"
                  maxLength={12}
                  required
                  value={draft.rollNumber}
                  aria-invalid={errors.rollNumber ? true : undefined}
                  aria-describedby="reg-rollNumber-message"
                  onChange={(event) =>
                    updateField("rollNumber", event.target.value)
                  }
                />
              </Field>
            </div>

            <Field
              id="reg-email"
              label="Institute email"
              hint="Use your @nitj.ac.in address."
              error={errors.email}
            >
              <input
                id="reg-email"
                name="email"
                type="email"
                autoComplete="email"
                maxLength={254}
                required
                value={draft.email}
                aria-invalid={errors.email ? true : undefined}
                aria-describedby="reg-email-message"
                onChange={(event) => updateField("email", event.target.value)}
              />
            </Field>

            <div className="club-form-row">
              <Field id="reg-branch" label="Branch" error={errors.branch}>
                <select
                  id="reg-branch"
                  name="branch"
                  required
                  value={draft.branch}
                  aria-invalid={errors.branch ? true : undefined}
                  aria-describedby={
                    errors.branch ? "reg-branch-message" : undefined
                  }
                  onChange={(event) =>
                    updateField("branch", event.target.value)
                  }
                >
                  <option value="" disabled>
                    Select your branch
                  </option>
                  {branches.map((branch) => (
                    <option key={branch}>{branch}</option>
                  ))}
                </select>
              </Field>

              <Field id="reg-year" label="Year of study" error={errors.year}>
                <select
                  id="reg-year"
                  name="year"
                  required
                  value={draft.year}
                  aria-invalid={errors.year ? true : undefined}
                  aria-describedby={
                    errors.year ? "reg-year-message" : undefined
                  }
                  onChange={(event) => updateField("year", event.target.value)}
                >
                  <option value="" disabled>
                    Select your year
                  </option>
                  {years.map((year) => (
                    <option key={year}>{year}</option>
                  ))}
                </select>
              </Field>
            </div>
          </fieldset>

          {(alert || expired) && (
            <p className="club-form-alert" role="alert">
              {alert || "Registration is closed. The deadline has passed."}
            </p>
          )}

          <div className="induction-form-actions">
            <Button
              type="submit"
              className="club-button"
              disabled={busy || expired}
            >
              {busy ? (
                <>
                  <LoaderCircle
                    size={16}
                    className="club-form-spinner"
                    aria-hidden="true"
                  />
                  Submitting
                </>
              ) : (
                <>
                  Complete registration
                  <ArrowRight size={16} aria-hidden="true" />
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
