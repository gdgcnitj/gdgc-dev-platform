import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import {
  allEvents,
  eventPages,
  getEvent,
  getEventById,
  getFeaturedEvents,
} from "@/lib/content/events";
import sitemap from "@/app/sitemap";
import { commonQuestions } from "@/lib/content/home";
import { getProblemStatements } from "@/lib/content/problem-statements";
import { eventStructuredData } from "@/lib/seo";
import { siteUrl } from "@/lib/site";
import {
  canRegister,
  eventCover,
  eventDate,
  eventProblems,
  eventSummary,
  eventTime,
  isCurrentItem,
  registrationStatus,
  visibleSections,
} from "./helpers";
import { defineEvent, eventSchema } from "./schema";

function workshop() {
  return defineEvent({
    id: "learning-session",
    slug: "learning-session",
    title: "Learning session",
    kind: "workshop",
    summary: "A hands-on learning session.",
    status: "scheduled",
    visibility: "published",
    color: "blue",
    date: {
      startsAt: "2027-01-10T10:00:00+05:30",
      endsAt: "2027-01-10T12:00:00+05:30",
    },
    media: [
      {
        id: "poster",
        src: "/images/events/bootcamp.webp",
        alt: "Session poster",
      },
    ],
    registration: {
      mode: "internal",
      form: "campus",
      state: "open",
      opensAt: "2027-01-01T00:00:00+05:30",
      closesAt: "2027-01-09T23:59:00+05:30",
    },
    sections: [
      {
        id: "learn",
        type: "list",
        title: "What you'll learn",
        items: ["Build a small app"],
      },
      {
        id: "resources",
        type: "resources",
        title: "Resources",
        links: [{ title: "Slides", url: "https://example.com/slides" }],
      },
    ],
  });
}

test("a workshop publishes without prizes, results, tracks, or problem statements", () => {
  const event = workshop();
  assert.equal(eventProblems(event), undefined);
  assert.deepEqual(
    visibleSections(event).map((section) => section.id),
    ["learn", "resources"],
  );
  assert.equal(event.media.length, 1);
});

test("sections remain ordered and optional, independent of event kind", () => {
  const event = workshop();
  event.sections.reverse();
  event.sections[0].hidden = true;
  event.sections.push({
    id: "prizes",
    type: "prizes",
    title: "Contest prizes",
    items: [{ title: "Winner", description: "A book" }],
  });
  assert.equal(eventSchema.safeParse(event).success, true);
  assert.deepEqual(
    visibleSections(event).map((section) => section.id),
    ["learn", "prizes"],
  );
});

test("registration enforces both time boundaries on the server", () => {
  const event = workshop();
  assert.equal(
    canRegister(event, Date.parse("2026-12-31T23:59:59+05:30")),
    false,
  );
  assert.equal(
    canRegister(event, Date.parse("2027-01-01T00:00:00+05:30")),
    true,
  );
  assert.equal(
    canRegister(event, Date.parse("2027-01-09T23:59:00+05:30")),
    false,
  );
});

test("registration displays upcoming before opening and closes at the end of a local calendar day", () => {
  const event = workshop();
  assert.equal(
    registrationStatus(event, Date.parse("2026-12-31T23:59:59+05:30")),
    "upcoming",
  );
  event.date = { startsOn: "2027-01-10", timezone: "Asia/Kolkata" };
  event.registration = { mode: "internal", form: "campus", state: "open" };
  assert.equal(
    canRegister(event, Date.parse("2027-01-10T23:59:59+05:30")),
    true,
  );
  assert.equal(
    canRegister(event, Date.parse("2027-01-11T00:00:00+05:30")),
    false,
  );
});

test("workshop resources can link to local materials but cannot use executable URLs", () => {
  const event = workshop();
  const resources = event.sections.find(
    (section) => section.type === "resources",
  )!;
  resources.links[0].url = "/resources/workshop-slides.pdf";
  assert.equal(eventSchema.safeParse(event).success, true);
  resources.links[0].url = "javascript:alert(1)";
  assert.equal(eventSchema.safeParse(event).success, false);
});

test("past, cancelled, postponed, closed and waitlisted events cannot accept registrations", () => {
  const now = Date.parse("2027-01-05T00:00:00+05:30");
  for (const status of ["completed", "cancelled", "postponed"] as const)
    assert.equal(canRegister({ ...workshop(), status }, now), false);
  for (const state of ["closed", "waitlist", "upcoming"] as const) {
    const event = workshop();
    if (event.registration.mode === "internal")
      event.registration.state = state;
    assert.equal(canRegister(event, now), false);
  }
  const event = workshop();
  if (event.registration.mode === "internal")
    delete event.registration.closesAt;
  assert.equal(
    canRegister(event, Date.parse("2027-01-10T12:00:00+05:30")),
    false,
  );
});

test("registration modes cannot mix internal forms and external providers", () => {
  const event = workshop();
  assert.equal(
    eventSchema.safeParse({
      ...event,
      registration: { mode: "external", state: "open" },
    }).success,
    false,
  );
  assert.equal(
    eventSchema.safeParse({
      ...event,
      registration: {
        mode: "external",
        state: "open",
        provider: "Community platform",
        url: "javascript:alert(1)",
      },
    }).success,
    false,
  );
  assert.equal(
    eventSchema.safeParse({
      ...event,
      registration: {
        mode: "external",
        state: "open",
        provider: "Community platform",
        url: "https://example.com/register",
      },
    }).success,
    true,
  );
});

test("published content rejects missing media, duplicate IDs and invalid cover references", () => {
  const event = workshop();
  assert.equal(eventSchema.safeParse({ ...event, media: [] }).success, false);
  assert.equal(
    eventSchema.safeParse({ ...event, visibility: "draft", media: [] }).success,
    true,
  );
  assert.equal(
    eventSchema.safeParse({ ...event, coverId: "missing" }).success,
    false,
  );
  assert.equal(
    eventSchema.safeParse({ ...event, media: [...event.media, event.media[0]] })
      .success,
    false,
  );
  assert.equal(
    eventSchema.safeParse({
      ...event,
      sections: [...event.sections, event.sections[0]],
    }).success,
    false,
  );
});

test("invalid dates and registration windows fail validation", () => {
  const event = workshop();
  assert.equal(
    eventSchema.safeParse({
      ...event,
      date: {
        startsAt: "2027-01-10T12:00:00Z",
        endsAt: "2027-01-10T10:00:00Z",
      },
    }).success,
    false,
  );
  assert.equal(
    eventSchema.safeParse({ ...event, date: { timezone: "invalid/timezone" } })
      .success,
    false,
  );
  assert.equal(
    eventSchema.safeParse({
      ...event,
      registration: {
        mode: "internal",
        form: "campus",
        state: "open",
        opensAt: "2027-01-10T00:00:00Z",
        closesAt: "2027-01-09T00:00:00Z",
      },
    }).success,
    false,
  );
});

test("unknown tracks and duplicate statements cannot publish", () => {
  const event = structuredClone(getEvent("minimol")!);
  const challenges = event.sections.find(
    (section) => section.type === "challenges",
  )!;
  challenges.statements[0].trackId = "missing";
  assert.equal(eventSchema.safeParse(event).success, false);
  challenges.statements[0].trackId = challenges.tracks[0].id;
  challenges.statements.push(challenges.statements[0]);
  assert.equal(eventSchema.safeParse(event).success, false);
});

test("custom tracks work before winners exist, with derived challenge counts", () => {
  const event = workshop();
  event.sections.push({
    id: "challenge",
    title: "Practice challenge",
    type: "challenges",
    tracks: [{ id: "beginners", title: "Beginners" }],
    statements: [
      {
        id: "practice",
        trackId: "beginners",
        title: "Build a thing",
        tagline: "Practice",
        objective: "Build an app",
        highlights: [],
        hardRequirements: [],
        strictlyProhibited: [],
      },
    ],
  });
  assert.equal(eventSchema.safeParse(event).success, true);
  assert.equal(eventProblems(event)?.tracks[0].count, 1);
  assert.equal(eventProblems(event)?.statements[0].trackId, "beginners");
  event.sections[event.sections.length - 1].hidden = true;
  assert.equal(eventProblems(event), undefined);
});

test("the archive preserves event IDs, routes, assets, winners and MiniMol challenge links", () => {
  assert.deepEqual(
    allEvents.map((event) => event.id),
    [
      "winterfest-2027",
      "inductions-2026",
      "minimol",
      "orientation-2026",
      "hackmol",
      "winterfest-2026",
      "winterfest",
      "bootcamp",
    ],
  );
  for (const event of allEvents) {
    assert.equal(getEvent(event.slug), getEventById(event.id));
    for (const slide of event.media)
      assert.equal(existsSync(`public${slide.src}`), true, slide.src);
    assert.ok(eventCover(event));
  }
  const minimol = getEvent("minimol")!;
  assert.equal(minimol.status, "completed");
  assert.equal(
    getFeaturedEvents().some((event) => event.id === minimol.id),
    false,
  );
  assert.equal(
    minimol.sections.find((section) => section.type === "results")?.items
      .length,
    4,
  );
  assert.deepEqual(
    getProblemStatements("minimol")?.tracks.map((track) => [
      track.id,
      track.count,
    ]),
    [
      ["main", 3],
      ["freshers", 1],
    ],
  );
  assert.equal(getProblemStatements("bootcamp"), undefined);
  assert.equal(getEvent("missing"), undefined);
});

test("historical unknown times stay absent and calendar dates respect their precision", () => {
  assert.equal(eventTime(getEvent("winterfest")!), undefined);
  assert.equal(eventDate(getEvent("bootcamp")!), undefined);
  assert.equal(
    eventDate({
      date: {
        startsOn: "2027-01-10",
        endsOn: "2027-01-11",
        timezone: "America/Los_Angeles",
      },
    }),
    "10 January 2027 – 11 January 2027",
  );
  assert.match(eventTime(workshop())!, /10:00.*12:00/);
});

test("archive summaries do not serialize full challenge specifications", () => {
  const summary = eventSummary(getEvent("minimol")!);
  assert.equal("sections" in summary, false);
  assert.equal(summary.media.length, 1);
  assert.equal("website" in eventSummary(getEvent("hackmol")!), false);
});

test("unlisted events open by link but stay out of every listing", () => {
  const event = getEvent("winter-with-murphy")!;
  assert.equal(event.visibility, "unlisted");
  assert.equal(getEventById(event.id), event);
  assert.ok(eventPages.includes(event));
  assert.equal(allEvents.includes(event), false);
  assert.equal(getFeaturedEvents().includes(event), false);
  assert.equal(canRegister(event), false);
  for (const slide of event.media)
    assert.equal(existsSync(`public${slide.src}`), true, slide.src);
  assert.equal(
    eventSchema.safeParse({ ...event, media: [], coverId: undefined }).success,
    false,
  );
});

test("the schedule marks one current week, using the event's timezone", () => {
  const event = getEvent("winter-with-murphy")!;
  const weeks = event.sections.find((section) => section.id === "schedule");
  assert.ok(weeks?.type === "schedule");
  const current = (time: string) =>
    weeks.items.flatMap((item, index) =>
      isCurrentItem(event, item, Date.parse(time)) ? [index + 1] : [],
    );
  assert.deepEqual(current("2026-12-26T23:59:59+05:30"), []);
  assert.deepEqual(current("2026-12-27T00:00:00+05:30"), [1]);
  assert.deepEqual(current("2027-01-02T23:59:59+05:30"), [1]);
  assert.deepEqual(current("2027-01-03T00:00:00+05:30"), [2]);
  assert.deepEqual(current("2027-01-16T23:59:59+05:30"), [3]);
  assert.deepEqual(current("2027-01-17T00:00:00+05:30"), []);
  const week = weeks.items[0];
  const now = Date.parse("2026-12-28T12:00:00+05:30");
  assert.equal(isCurrentItem({ ...event, status: "cancelled" }, week, now), false);
  assert.equal(isCurrentItem(event, { endsOn: "2027-01-02" }, now), false);
});

test("schedule items reject an end date without a valid start date", () => {
  const event = workshop();
  const parse = (dates: object) =>
    eventSchema.safeParse({
      ...event,
      sections: [
        {
          id: "plan",
          type: "schedule",
          title: "Plan",
          items: [{ time: "Week 1", title: "Start", ...dates }],
        },
      ],
    }).success;
  assert.equal(parse({}), true);
  assert.equal(parse({ startsOn: "2027-01-10" }), true);
  assert.equal(parse({ endsOn: "2027-01-10" }), false);
  assert.equal(parse({ startsOn: "2027-01-10", endsOn: "2027-01-09" }), false);
});

test("common questions link to pages and sections that exist", () => {
  for (const { question, link } of commonQuestions) {
    if (!link || !link.href.startsWith("/")) continue;
    const [path, anchor] = link.href.split("#");
    if (path === "/events") continue;
    const event = getEvent(path.replace("/events/", ""));
    assert.ok(event && allEvents.includes(event), question);
    if (anchor)
      assert.ok(
        event.sections.some(
          (section) => !section.hidden && `section-${section.id}` === anchor,
        ),
        question,
      );
  }
});

test("event cards keep the status and photo position they need", () => {
  const event = getEvent("hackmol")!;
  const summary = eventSummary(event);
  assert.equal(summary.status, event.status);
  assert.equal(eventCover(summary)?.position, eventCover(event)?.position);
});

test("the sitemap lists every published event and no unlisted one", () => {
  const urls = sitemap().map(({ url }) => url);
  assert.equal(new Set(urls).size, urls.length);
  for (const event of eventPages)
    assert.equal(
      urls.includes(`${siteUrl}/events/${event.slug}`),
      event.visibility === "published",
      event.slug,
    );
});

test("published summaries fit in a search result", () => {
  for (const event of allEvents)
    assert.ok(event.summary.length <= 160, `${event.slug}: ${event.summary.length}`);
});

test("structured data leaves out events without an exact date", () => {
  const types = (slug: string) =>
    eventStructuredData(getEvent(slug)!)["@graph"].map((node) => node["@type"]);
  assert.deepEqual(types("hackmol"), ["BreadcrumbList", "Event"]);
  assert.deepEqual(types("minimol"), ["BreadcrumbList", "Event"]);
  // Inductions and WinterFest only name a month. Bootcamp has no date.
  for (const slug of ["inductions-2026", "winterfest", "bootcamp"])
    assert.deepEqual(types(slug), ["BreadcrumbList"], slug);
});
