import { eventPages } from "@/lib/content/events";
import { getProblemStatements } from "@/lib/content/problem-statements";

// The page sets its own link preview text, so it does not inherit the event's image.
export { alt, contentType, default, size } from "../opengraph-image";

export function generateStaticParams() {
  return eventPages
    .filter((event) => getProblemStatements(event.id))
    .map((event) => ({ id: event.slug }));
}
