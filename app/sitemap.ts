import type { MetadataRoute } from "next";
import { allEvents } from "@/lib/content/events";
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
  ]);
  return ["", "/events", "/alumni", ...events].map((path) => ({
    url: `${siteUrl}${path}`,
  }));
}
