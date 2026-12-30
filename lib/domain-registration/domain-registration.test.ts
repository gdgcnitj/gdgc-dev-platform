import assert from "node:assert/strict";
import { test } from "node:test";
import {
  getEventDomainProgram,
  getEventDomainSession,
} from "@/lib/content/domain-events";
import { getEvent, getRelatedEvents } from "@/lib/content/events";
import { winterfest2027Program } from "@/lib/content/domain-events/winterfest-2027";
import { domainRegistrationsCsv } from "./csv";
import { prepareDomainRegistration } from "./submission";

const winterfest = getEvent("winterfest-2027")!;
assert.ok(winterfest, "winterfest-2027 event must be published");

const validInput = () => ({
  name: " Test Student ",
  rollNumber: "24103045",
  email: " STUDENT@NITJ.AC.IN ",
  branch: "Computer Science and Engineering",
  year: "2nd year",
  domains: ["web", "ai"],
  leaveBlank: "",
});

test("winterfest-2027 program has all 7 domains excluding Women in Tech and no cap", () => {
  const program = getEventDomainProgram(winterfest);
  assert.ok(program);
  assert.equal(program.domains.length, 7);
  assert.equal(program.maxDomains, undefined);
  assert.equal(getEventDomainSession(winterfest, "wit"), undefined);
  assert.ok(getEventDomainSession(winterfest, "web"));
  assert.ok(getEventDomainSession(winterfest, "creatives"));
  assert.ok(
    getRelatedEvents(winterfest).some((other) => other.id === "winterfest"),
  );
});

test("prepareDomainRegistration normalizes valid input and allows all 7 domains", () => {
  const allDomains = winterfest2027Program.domains.map((d) => d.id);
  const result = prepareDomainRegistration(winterfest, winterfest2027Program, {
    ...validInput(),
    domains: [...allDomains].reverse(),
  });
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.data.name, "Test Student");
    assert.equal(result.data.email, "student@nitj.ac.in");
    assert.equal(result.data.rollNumber, "24103045");
    assert.deepEqual(result.data.domains, allDomains);
  }
});

test("roll number must be strictly 8 digits", () => {
  for (const badRoll of ["1234567", "123456789", "2410304A", "24 10304", ""]) {
    const result = prepareDomainRegistration(winterfest, winterfest2027Program, {
      ...validInput(),
      rollNumber: badRoll,
    });
    assert.equal(result.ok, false, `Expected "${badRoll}" to be rejected`);
  }
});

test("email must be an @nitj.ac.in institute address", () => {
  const result = prepareDomainRegistration(winterfest, winterfest2027Program, {
    ...validInput(),
    email: "student@gmail.com",
  });
  assert.equal(result.ok, false);
  if (!result.ok) assert.equal(result.code, "invalid");
});

test("rejects excluded domains, empty domains, extra fields, and honeypot", () => {
  const withWit = prepareDomainRegistration(winterfest, winterfest2027Program, {
    ...validInput(),
    domains: ["wit"],
  });
  assert.equal(withWit.ok, false);

  const emptyDomains = prepareDomainRegistration(
    winterfest,
    winterfest2027Program,
    { ...validInput(), domains: [] },
  );
  assert.equal(emptyDomains.ok, false);

  const extraField = prepareDomainRegistration(
    winterfest,
    winterfest2027Program,
    { ...validInput(), role: "admin" },
  );
  assert.equal(extraField.ok, false);

  const bot = prepareDomainRegistration(winterfest, winterfest2027Program, {
    ...validInput(),
    leaveBlank: "spam",
  });
  assert.equal(bot.ok, false);
});

test("rejects submissions when registration is closed or deadline passed", () => {
  const closedEvent = {
    ...structuredClone(winterfest),
    registration: {
      ...winterfest.registration,
      mode: "internal" as const,
      form: "domain-event" as const,
      state: "closed" as const,
    },
  };
  const result = prepareDomainRegistration(
    closedEvent,
    winterfest2027Program,
    validInput(),
  );
  assert.equal(result.ok, false);
  if (!result.ok) assert.equal(result.code, "closed");
});

test("domainRegistrationsCsv neutralizes spreadsheet formula prefixes", () => {
  const csv = domainRegistrationsCsv([
    {
      id: "reg-1",
      eventId: "winterfest-2027",
      domainId: "web",
      name: "=HYPERLINK(\"http://evil\")",
      email: "student@nitj.ac.in",
      rollNumber: "24103045",
      branch: "Computer Science and Engineering",
      year: "2nd year",
      createdAt: "2026-12-30T18:00:00Z",
    },
  ]);
  assert.match(csv, /"'=HYPERLINK/);
});
