import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { EventCard } from "@/components/events/event-card";
import { listedEvents, getRelatedEvents } from "@/lib/content/events";
import { eventSummary } from "@/lib/events/helpers";
import type { ClubEvent } from "@/lib/events/schema";

/** Up to three other events, starting after this one so each page suggests a different set. */
export function MoreEvents({ event }: { event: ClubEvent }) {
  const position = listedEvents.indexOf(event) + 1;
  const related = getRelatedEvents(event);
  const events = [...listedEvents.slice(position), ...listedEvents.slice(0, position)]
    .filter((other) => other !== event && !related.includes(other))
    .slice(0, 3);
  if (!events.length) return null;
  return (
    <section
      className="club-field club-field-soft"
      aria-labelledby="more-events-heading"
    >
      <div className="club-container event-more">
        <div className="event-more-heading">
          <h2 id="more-events-heading">More events</h2>
          <Link className="club-text-link" href="/events">
            All events
            <ArrowRight className="club-action-arrow" size={16} aria-hidden="true" />
          </Link>
        </div>
        <div className="club-event-grid">
          {events.map((other) => (
            <EventCard event={eventSummary(other)} key={other.id} />
          ))}
        </div>
      </div>
    </section>
  );
}
