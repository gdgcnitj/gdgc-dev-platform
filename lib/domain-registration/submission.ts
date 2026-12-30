import type { ClubEvent } from "@/lib/events/schema";
import { canRegister } from "@/lib/events/helpers";
import {
  domainOpen,
  domainRegistrationSchema,
  type DomainEventProgram,
} from "./schema";

export function prepareDomainRegistration(
  event: ClubEvent,
  program: DomainEventProgram,
  input: unknown,
  now = Date.now(),
) {
  const registration = event.registration;
  if (
    event.visibility !== "published" ||
    registration.mode !== "internal" ||
    registration.form !== "domain-event" ||
    program.eventId !== event.id ||
    !canRegister(event, now)
  ) {
    return {
      ok: false as const,
      code: "closed" as const,
      error: "Registration is not open for this event.",
    };
  }

  const parsed = domainRegistrationSchema(
    program.domains.map((domain) => domain.id),
    program.maxDomains,
  ).safeParse(input);

  if (!parsed.success || parsed.data.leaveBlank?.trim()) {
    return {
      ok: false as const,
      code: "invalid" as const,
      error: "Check the highlighted fields and try again.",
    };
  }

  const { name, email, rollNumber, branch, year, domains } = parsed.data;
  const closed = program.domains.filter(
    (domain) => domains.includes(domain.id) && !domainOpen(domain, now),
  );
  if (closed.length) {
    return {
      ok: false as const,
      code: "invalid" as const,
      error: `Registration has closed for ${closed.map((domain) => domain.title).join(", ")}. Remove ${closed.length === 1 ? "it" : "them"} and try again.`,
    };
  }

  return {
    ok: true as const,
    data: {
      eventId: event.id,
      domains,
      maxDomains: program.maxDomains,
      ...(registration.closesAt ? { closesAt: registration.closesAt } : {}),
      name,
      email,
      rollNumber,
      branch,
      year,
    },
  };
}

export type PreparedDomainRegistration = Extract<
  ReturnType<typeof prepareDomainRegistration>,
  { ok: true }
>["data"];
