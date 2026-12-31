import { getEventDomainProgram } from "@/lib/content/domain-events";
import { eventPages } from "@/lib/content/events";

// The page sets its own link preview text, so it does not inherit the event's image.
export { alt, contentType, default, size } from "../opengraph-image";

export function generateStaticParams() {
  return eventPages
    .filter((event) => getEventDomainProgram(event))
    .map((event) => ({ id: event.slug }));
}
