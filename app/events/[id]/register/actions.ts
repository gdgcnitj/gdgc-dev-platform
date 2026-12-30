"use server";

import { createHmac } from "node:crypto";
import { headers } from "next/headers";
import { getEventById } from "@/lib/content/events";
import { getEventDomainProgram } from "@/lib/content/domain-events";
import { formHashSecret } from "@/lib/form-hash-secret";
import { prepareDomainRegistration } from "@/lib/domain-registration/submission";
import { storeDomainRegistration } from "@/lib/domain-registration/store";
import type { DomainRegistrationResult } from "@/lib/domain-registration/schema";

export async function submitDomainRegistration(
  eventId: string,
  input: unknown,
): Promise<DomainRegistrationResult> {
  const event = getEventById(eventId);
  const program = event && getEventDomainProgram(event);
  if (!event || !program) {
    return {
      ok: false,
      code: "closed",
      error: "Registration is not open for this event.",
    };
  }

  const prepared = prepareDomainRegistration(event, program, input);
  if (!prepared.ok) return prepared;

  const secret = formHashSecret();
  if (!secret || !process.env.DATABASE_URL) {
    return {
      ok: false,
      error:
        "Registration is unavailable right now. Your details are still here; please try again later.",
    };
  }

  const headerStore = await headers();
  const hash = (value: string) =>
    createHmac("sha256", secret).update(value).digest("hex");

  try {
    return await storeDomainRegistration(prepared.data, {
      address: hash(`address:${headerStore.get("x-real-ip") ?? "unknown"}`),
      email: hash(`email:${prepared.data.email}`),
      roll: hash(`roll:${prepared.data.rollNumber}`),
    });
  } catch {
    // Never log contact details or form inputs in application logs.
    console.error("domain registration failed");
    return {
      ok: false,
      error:
        "We couldn’t save your registration. Your details are still here; please try again.",
    };
  }
}
