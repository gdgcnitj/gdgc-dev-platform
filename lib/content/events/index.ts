import { inductions } from "./inductions-2026";
import { getEventDomainProgram } from "@/lib/content/domain-events";
import { getEventInduction } from "@/lib/content/inductions";
import { bootcamp } from "./bootcamp";
import { hackmol } from "./hackmol";
import { minimol } from "./minimol";
import { orientation } from "./orientation-2026";
import { winterfest } from "./winterfest";
import { winterfest2026 } from "./winterfest-2026";
import { winterfest2027 } from "./winterfest-2027";
import { winterWithMurphy } from "./winter-with-murphy";
import type { ClubEvent } from "@/lib/events/schema";
import { compareEventListing } from "@/lib/events/helpers";

const events: ClubEvent[] = [
  winterfest2027,
  winterWithMurphy,
  inductions,
  minimol,
  orientation,
  hackmol,
  winterfest2026,
  winterfest,
  bootcamp,
];

// Validate the registry, including drafts, so a future publication cannot shadow a URL.
for (const key of ["id", "slug"] as const) {
  if (new Set(events.map((event) => event[key])).size !== events.length)
    throw new Error(`Event ${key}s must be unique`);
}
for (const event of events) {
  if (
    event.parentEventId &&
    !events.some((parent) => parent.id === event.parentEventId)
  )
    throw new Error(`Unknown parent for ${event.id}`);
  if (
    event.registration.mode === "internal" &&
    event.registration.form === "department-interest" &&
    !getEventInduction(event)
  )
    throw new Error(`Unknown or mismatched induction cycle for ${event.id}`);
  if (
    event.registration.mode === "internal" &&
    event.registration.form === "domain-event" &&
    !getEventDomainProgram(event)
  )
    throw new Error(`Unknown or mismatched domain program for ${event.id}`);
  const seen = new Set([event.id]);
  let parentId = event.parentEventId;
  while (parentId) {
    if (seen.has(parentId))
      throw new Error(`Event parent cycle at ${event.id}`);
    seen.add(parentId);
    parentId = events.find((parent) => parent.id === parentId)?.parentEventId;
  }
}

export const allEvents = events
  .filter((event) => event.visibility === "published")
  .sort(compareEventListing);

// Every event with a page, including unlisted ones that only open by link.
export const eventPages = events.filter(
  (event) => event.visibility !== "draft",
);

export function getEvent(slug: string) {
  return eventPages.find((event) => event.slug === slug);
}

export function getEventById(id: string) {
  return eventPages.find((event) => event.id === id);
}

export function getFeaturedEvents(now = Date.now()) {
  return allEvents.filter(
    (event) =>
      event.homepage?.featured &&
      event.status !== "cancelled" &&
      (!event.homepage.featuredUntil ||
        now < Date.parse(event.homepage.featuredUntil)),
  );
}

/** The editions a series page such as WinterFest introduces, newest first. */
export function getSeriesEditions(event: ClubEvent) {
  return event.seriesId === event.id
    ? allEvents.filter((other) => other.parentEventId === event.id)
    : [];
}

// Listings show each edition, so the series page would only repeat them.
export const listedEvents = allEvents.filter(
  (event) => !getSeriesEditions(event).length,
);

export function getRelatedEvents(event: ClubEvent) {
  return allEvents.filter(
    (other) =>
      other.id !== event.id &&
      (other.parentEventId === event.id ||
        event.parentEventId === other.id ||
        (event.seriesId && event.seriesId === other.seriesId)),
  );
}
