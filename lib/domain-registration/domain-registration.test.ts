import assert from "node:assert/strict";
import { test } from "node:test";
import {
  getEventDomainProgram,
  getEventDomainSession,
} from "@/lib/content/domain-events";
import {
  allEvents,
  getEvent,
  getRelatedEvents,
  getSeriesEditions,
  listedEvents,
} from "@/lib/content/events";
import { winterfest2027Program } from "@/lib/content/domain-events/winterfest-2027";
import type { ClubEvent } from "@/lib/events/schema";
import { domainRegistrationsCsv } from "./csv";
import { domainOpen } from "./schema";
import { prepareDomainRegistration as prepare } from "./submission";

const published = getEvent("winterfest-2027")!;
assert.ok(published, "winterfest-2027 event must be published");

// The rules are tested on an open copy at a fixed time, whatever the live page says today.
function withState(state: "upcoming" | "open" | "closed"): ClubEvent {
  const event = structuredClone(published);
  assert.equal(event.registration.mode, "internal");
  if (event.registration.mode === "internal") event.registration.state = state;
  return event;
}
const winterfest = withState("open");
const beforeEvent = Date.parse("2027-01-01T12:00:00+05:30");

function prepareDomainRegistration(
  event: ClubEvent,
  program: typeof winterfest2027Program,
  input: unknown,
  now = beforeEvent,
) {
  return prepare(event, program, input, now);
}

const validInput = () => ({
  name: " Test Student ",
  rollNumber: "24103045",
  email: " STUDENT@NITJ.AC.IN ",
  branch: "Computer Science and Engineering",
  year: "2nd year",
  domains: ["web", "ai"],
  leaveBlank: "",
});

test("winterfest-2027 program has all 6 participating tracks and no cap", () => {
  const program = getEventDomainProgram(winterfest);
  assert.ok(program);
  assert.equal(program.domains.length, 6);
  assert.equal(program.maxDomains, undefined);
  assert.equal(getEventDomainSession(winterfest, "wit"), undefined);
  assert.equal(getEventDomainSession(winterfest, "creatives"), undefined);
  assert.equal(getEventDomainSession(winterfest, "ui")?.coHostId, "creatives");
  assert.ok(getEventDomainSession(winterfest, "web"));
  assert.ok(getEventDomainSession(winterfest, "devsecops"));
  assert.ok(
    getRelatedEvents(winterfest).some((other) => other.id === "winterfest"),
  );
});

test("prepareDomainRegistration normalizes valid input and allows all 6 tracks", () => {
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

test("roll numbers follow the same rule as the other forms", () => {
  const roll = (rollNumber: string) => {
    const result = prepareDomainRegistration(winterfest, winterfest2027Program, {
      ...validInput(),
      rollNumber,
    });
    return result.ok ? result.data.rollNumber : undefined;
  };
  assert.equal(roll(" 24103045 "), "24103045");
  assert.equal(roll("24m103045"), "24M103045");
  for (const bad of ["12345", "1234567890123", "24 10304", "24-103045", ""])
    assert.equal(roll(bad), undefined, `Expected "${bad}" to be rejected`);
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
  for (const excluded of ["wit", "creatives"]) {
    const result = prepareDomainRegistration(winterfest, winterfest2027Program, {
      ...validInput(),
      domains: [excluded],
    });
    assert.equal(result.ok, false, `Expected "${excluded}" to be rejected`);
  }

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

test("rejects submissions before opening, after closing, and past the deadline", () => {
  const attempt = (event: ClubEvent, now?: number) => {
    const result = prepareDomainRegistration(
      event,
      winterfest2027Program,
      { ...validInput(), domains: ["web"] },
      now,
    );
    return result.ok ? "ok" : result.code;
  };
  assert.equal(attempt(withState("open")), "ok");
  assert.equal(attempt(withState("upcoming")), "closed");
  assert.equal(attempt(withState("closed")), "closed");
  const last = Date.parse("2027-01-29T23:59:59+05:30");
  assert.equal(attempt(winterfest, last), "ok");
  assert.equal(attempt(winterfest, last + 1000), "closed");
});

test("a finished workshop closes while the others stay open", () => {
  const afterAi = Date.parse("2027-01-09T09:00:00+05:30");
  const attempt = (domains: string[]) =>
    prepareDomainRegistration(
      winterfest,
      winterfest2027Program,
      { ...validInput(), domains },
      afterAi,
    );
  assert.equal(attempt(["web", "devsecops"]).ok, true);
  const closed = attempt(["web", "ai"]);
  assert.ok(!closed.ok);
  assert.equal(closed.code, "invalid");
  assert.match(closed.error, /closed for AI \/ ML\. Remove it/);
  assert.equal(domainOpen({}, afterAi), true);
});

test("each workshop page has a summary that fits in a search result and a visible section", () => {
  for (const domain of winterfest2027Program.domains) {
    assert.ok(domain.summary.length <= 160, `${domain.id}: ${domain.summary.length}`);
    assert.ok(domain.sections.some((section) => !section.hidden), domain.id);
  }
});

test("listings show the WinterFest editions and leave out the series page", () => {
  const series = getEvent("winterfest")!;
  assert.deepEqual(
    getSeriesEditions(series).map((event) => event.id),
    ["winterfest-2027", "winterfest-2026"],
  );
  assert.ok(allEvents.includes(series));
  assert.deepEqual(
    allEvents.filter((event) => !listedEvents.includes(event)),
    [series],
  );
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
