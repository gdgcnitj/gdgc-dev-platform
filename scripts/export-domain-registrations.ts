import "dotenv/config";
import { parseArgs } from "node:util";
import { and, asc, eq } from "drizzle-orm";
import { getDomainEventProgram } from "@/lib/content/domain-events";
import { db, domainEventRegistration } from "@/lib/database";
import { domainRegistrationsCsv } from "@/lib/domain-registration/csv";

async function main() {
  try {
    const { values } = parseArgs({
      options: { event: { type: "string" }, domain: { type: "string" } },
      strict: true,
    });
    const program = values.event && getDomainEventProgram(values.event);
    if (!program)
      throw new Error(
        "Choose a known domain event with --event, for example --event winterfest-2027.",
      );
    if (
      values.domain &&
      !program.domains.some((domain) => domain.id === values.domain)
    )
      throw new Error("Choose a domain configured for this event.");
    if (!process.env.DATABASE_URL)
      throw new Error("Set DATABASE_URL before exporting registrations.");
    const rows = await db
      .select()
      .from(domainEventRegistration)
      .where(
        and(
          eq(domainEventRegistration.eventId, program.eventId),
          values.domain
            ? eq(domainEventRegistration.domainId, values.domain)
            : undefined,
        ),
      )
      .orderBy(asc(domainEventRegistration.createdAt));
    process.stdout.write(domainRegistrationsCsv(rows));
  } catch (error) {
    // Deliberately avoid printing database errors, which may contain response data.
    console.error(
      error instanceof Error && !("code" in error) && !("query" in error)
        ? error.message
        : "The registration export failed. Check database access and migrations.",
    );
    process.exitCode = 1;
  } finally {
    await db.$client.end();
  }
}

void main();
