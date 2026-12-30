import type { MetadataRoute } from "next";
import { getEventDomainProgram } from "@/lib/content/domain-events";
import { allEvents } from "@/lib/content/events";
import { hackmolEditions, hackmolPath } from "@/lib/content/hackmol";
import { getProblemStatements } from "@/lib/content/problem-statements";
import { eventPath } from "@/lib/events/helpers";
import { siteUrl } from "@/lib/site";

// Published pages only. Drafts, unlisted events, and forms stay out.
export default function sitemap(): MetadataRoute.Sitemap {
  const events = allEvents.flatMap((event) => [
    eventPath(event),
    ...(getProblemStatements(event.id)
      ? [`${eventPath(event)}/problem-statements`]
      : []),
    ...(getEventDomainProgram(event)?.domains.map(
      (session) => `${eventPath(event)}/${session.id}`,
    ) ?? []),
  ]);
  return [
    "",
    "/events",
    "/hackmol",
    ...hackmolEditions.map(hackmolPath),
    "/alumni",
    ...events,
  ].map((path) => ({
    url: `${siteUrl}${path}`,
  }));
}
