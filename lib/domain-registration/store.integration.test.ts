import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { and, eq } from "drizzle-orm";
import type { PreparedDomainRegistration } from "./submission";

test(
  "PostgreSQL keeps one registration per student and domain, and enforces limits and deadlines",
  {
    skip:
      !process.env.DOMAIN_TEST_DATABASE_URL &&
      "Set DOMAIN_TEST_DATABASE_URL to an isolated test database",
  },
  async () => {
    const url = process.env.DOMAIN_TEST_DATABASE_URL!;
    assert.match(
      new URL(url).pathname,
      /(?:_test|_ci)$/u,
      "Use an explicitly named test/CI database",
    );
    process.env.DATABASE_URL = url;
    const { db, domainEventRegistration, registrationAttempt } =
      await import("@/lib/database");
    const { storeDomainRegistration: store } = await import("./store");
    const eventId = `test-${randomUUID()}`;
    const scope = `domain-event:${eventId}`;
    const hashes = () => ({
      address: randomUUID(),
      email: randomUUID(),
      roll: randomUUID(),
    });
    const student = (
      changes: Partial<PreparedDomainRegistration> = {},
    ): PreparedDomainRegistration => ({
      eventId,
      domains: ["web"],
      maxDomains: undefined,
      name: "Test Student",
      email: "first@nitj.ac.in",
      rollNumber: "24103001",
      branch: "Other",
      year: "1st year",
      ...changes,
    });
    const savedDomains = async (email: string) =>
      (
        await db
          .select()
          .from(domainEventRegistration)
          .where(
            and(
              eq(domainEventRegistration.eventId, eventId),
              eq(domainEventRegistration.email, email),
            ),
          )
      )
        .map((row) => row.domainId)
        .sort();
    const deadlineIn = async (milliseconds: number) => {
      const result = await db.$client.query(
        "select clock_timestamp() + ($1 * interval '1 millisecond') as deadline",
        [milliseconds],
      );
      return (result.rows[0].deadline as Date).toISOString();
    };
    try {
      // Pressing the button several times saves one registration.
      const first = hashes();
      const repeated = await Promise.all(
        Array.from({ length: 4 }, () => store(student(), first)),
      );
      assert.deepEqual(
        repeated.map((result) => result.ok && result.status).sort(),
        ["created", "duplicate", "duplicate", "duplicate"],
      );

      // A later form adds domains and keeps the earlier ones.
      assert.deepEqual(
        await store(student({ domains: ["web", "ai", "cp"] }), hashes()),
        {
          ok: true,
          status: "created",
          domains: ["ai", "cp"],
          alreadyRegistered: ["web"],
        },
      );
      assert.deepEqual(await savedDomains("first@nitj.ac.in"), ["ai", "cp", "web"]);

      // The roll number identifies a student who switches to another email.
      const otherEmail = await store(
        student({ email: "second@nitj.ac.in" }),
        hashes(),
      );
      assert.ok(otherEmail.ok && otherEmail.status === "duplicate");
      assert.deepEqual(await savedDomains("second@nitj.ac.in"), []);

      // Concurrent forms cannot pass a program's domain limit.
      const capped = hashes();
      const race = await Promise.all(
        (["web", "ai", "cp", "ui"] as const).map((domain) =>
          store(
            student({
              domains: [domain],
              maxDomains: 2,
              email: "capped@nitj.ac.in",
              rollNumber: "24103002",
            }),
            capped,
          ),
        ),
      );
      assert.equal(race.filter((result) => result.ok).length, 2);
      assert.equal((await savedDomains("capped@nitj.ac.in")).length, 2);

      const limited = hashes();
      await db.insert(registrationAttempt).values(
        Array.from({ length: 24 }, () => ({
          eventId: scope,
          clientHash: limited.email,
        })),
      );
      const blocked = await store(
        student({ email: "limited@nitj.ac.in", rollNumber: "24103003" }),
        limited,
      );
      assert.ok(!blocked.ok && blocked.code === "limited");

      // A slow application-server clock cannot extend the deadline.
      const late = await store(
        student({
          email: "late@nitj.ac.in",
          rollNumber: "24103004",
          closesAt: await deadlineIn(-1000),
        }),
        hashes(),
        new Date(Date.now() - 86400000),
      );
      assert.ok(!late.ok && late.code === "closed");
      assert.deepEqual(await savedDomains("late@nitj.ac.in"), []);

      // Students on campus share one address, so a burst from it must all be saved.
      const address = randomUUID();
      const burst = await Promise.all(
        Array.from({ length: 60 }, (_, index) =>
          store(
            student({
              domains: ["web", "ai"],
              email: `student${index}@nitj.ac.in`,
              rollNumber: String(25000000 + index),
            }),
            { ...hashes(), address },
          ),
        ),
      );
      assert.ok(burst.every((result) => result.ok && result.status === "created"));
    } finally {
      await db
        .delete(domainEventRegistration)
        .where(eq(domainEventRegistration.eventId, eventId));
      await db
        .delete(registrationAttempt)
        .where(eq(registrationAttempt.eventId, scope));
      await db.$client.end();
    }
  },
);
