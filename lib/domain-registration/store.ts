import { randomUUID } from "node:crypto";
import { and, eq, gt, lt, or, sql } from "drizzle-orm";
import {
  db,
  domainEventRegistration,
  registrationAttempt,
} from "@/lib/database";
import type { DepartmentId } from "@/lib/content/departments";
import type { DomainRegistrationResult } from "./schema";
import type { PreparedDomainRegistration } from "./submission";

// A shared campus address can legitimately submit many students' registrations.
const hourlyLimits = { address: 8000, email: 24 };

class RegistrationDeadlinePassed extends Error {}

export async function storeDomainRegistration(
  data: PreparedDomainRegistration,
  hashes: { address: string; email: string; roll: string },
  now = new Date(),
): Promise<DomainRegistrationResult> {
  const { domains, maxDomains, closesAt, ...common } = data;
  const scope = `domain-event:${data.eventId}`;
  const windowStart = new Date(now.getTime() - 60 * 60 * 1000).toISOString();
  const dayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString();

  return db
    .transaction(async (tx): Promise<DomainRegistrationResult> => {
      const requireBeforeDeadline = async () => {
        if (!closesAt) return;
        const result = await tx.execute<{ open: boolean }>(
          sql`select clock_timestamp() < ${closesAt}::timestamptz as open`,
        );
        if (!result.rows[0]?.open) throw new RegistrationDeadlinePassed();
      };

      // Advisory locks make rate limits and duplicate checks atomic under concurrency.
      for (const kind of ["address", "email", "roll"] as const) {
        await tx.execute(
          sql`select pg_advisory_xact_lock(hashtextextended(${`${scope}:${kind}:${hashes[kind]}`}, 0))`,
        );
      }

      await requireBeforeDeadline();

      for (const kind of ["address", "email"] as const) {
        const [{ count }] = await tx
          .select({ count: sql<number>`count(*)::int` })
          .from(registrationAttempt)
          .where(
            and(
              eq(registrationAttempt.eventId, scope),
              eq(registrationAttempt.clientHash, hashes[kind]),
              gt(registrationAttempt.createdAt, windowStart),
            ),
          );
        if (count >= hourlyLimits[kind]) {
          await requireBeforeDeadline();
          return {
            ok: false,
            code: "limited",
            error: "Too many attempts. Please try again in a little while.",
          };
        }
      }

      await tx
        .delete(registrationAttempt)
        .where(
          and(
            eq(registrationAttempt.eventId, scope),
            lt(registrationAttempt.createdAt, dayAgo),
          ),
        );
      await tx.insert(registrationAttempt).values([
        { eventId: scope, clientHash: hashes.address },
        { eventId: scope, clientHash: hashes.email },
      ]);

      // Match the same student by either institute email or roll number.
      const existing = new Set<string>(
        (
          await tx
            .selectDistinct({ domainId: domainEventRegistration.domainId })
            .from(domainEventRegistration)
            .where(
              and(
                eq(domainEventRegistration.eventId, data.eventId),
                or(
                  eq(domainEventRegistration.email, data.email),
                  eq(domainEventRegistration.rollNumber, data.rollNumber),
                ),
              ),
            )
        ).map((row) => row.domainId),
      );

      const alreadyRegistered = domains.filter((domainId) =>
        existing.has(domainId),
      ) as DepartmentId[];
      const fresh = domains.filter(
        (domainId) => !existing.has(domainId),
      ) as DepartmentId[];

      if (!fresh.length) {
        await requireBeforeDeadline();
        return {
          ok: true,
          status: "duplicate",
          domains,
          alreadyRegistered,
        };
      }

      if (maxDomains && existing.size + fresh.length > maxDomains) {
        await requireBeforeDeadline();
        const remaining = Math.max(0, maxDomains - existing.size);
        return {
          ok: false,
          code: "full",
          error:
            remaining === 0
              ? `This email or roll number is already registered for ${maxDomains} domains, the maximum allowed.`
              : `This email or roll number already has registrations on file. You can add ${remaining} more domain${remaining === 1 ? "" : "s"}.`,
        };
      }

      await tx.insert(domainEventRegistration).values(
        fresh.map((domainId) => ({
          id: randomUUID(),
          ...common,
          domainId,
          createdAt: sql`clock_timestamp()`,
        })),
      );

      // Roll back if the cutoff passed while validating or inserting.
      await requireBeforeDeadline();

      return {
        ok: true,
        status: "created",
        domains: fresh,
        alreadyRegistered,
      };
    })
    .catch((error: unknown) => {
      if (error instanceof RegistrationDeadlinePassed) {
        return {
          ok: false as const,
          code: "closed" as const,
          error:
            "Registration is closed. We can’t accept submissions after the deadline.",
        };
      }
      throw error;
    });
}
