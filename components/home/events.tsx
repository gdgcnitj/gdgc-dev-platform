import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { EventCard } from "@/components/events/event-card";
import { SectionHeading } from "@/components/home/section-heading";
import { listedEvents, getFeaturedEvents } from "@/lib/content/events";
import { socialLinks } from "@/lib/content/home";
import { eventStart, eventSummary } from "@/lib/events/helpers";
import type { ClubEvent } from "@/lib/events/schema";

function EventGroup({
  title,
  events,
  lead = false,
}: {
  title: string;
  events: ClubEvent[];
  lead?: boolean;
}) {
  if (!events.length) return null;
  // Two events are both large, so the second never sits alone in a row of three.
  const largeCount = lead ? (events.length === 2 ? 2 : 1) : 0;
  const large = events.slice(0, largeCount);
  const rest = events.slice(largeCount);
  return (
    <div className="club-event-group">
      <h3 className="club-subsection-title">{title}</h3>
      {large.map((event) => (
        <EventCard
          event={eventSummary(event)}
          headingLevel={4}
          key={event.id}
          featured
        />
      ))}
      {rest.length > 0 && (
        <div className="club-event-grid">
          {rest.map((event) => (
            <EventCard
              event={eventSummary(event)}
              headingLevel={4}
              key={event.id}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function HomeEvents() {
  const featured = getFeaturedEvents();
  const others = listedEvents.filter((event) => !featured.includes(event));
  const upcoming = others
    .filter((event) => event.status === "scheduled" || event.status === "live")
    .sort((a, b) => (eventStart(a) || Infinity) - (eventStart(b) || Infinity));
  const recent = others.filter((event) => event.status === "completed");
  const hasUpcoming = listedEvents.some(
    (event) => event.status === "scheduled" || event.status === "live",
  );
  // The first card on the page is large, so its group holds one more: 1 + 3.
  const leadWithUpcoming = !featured.length && upcoming.length > 0;
  const leadWithRecent = !featured.length && !upcoming.length;

  return (
    <section
      id="events"
      className="club-field club-field-blue"
      aria-labelledby="events-title"
    >
      <div className="club-section club-container">
        <SectionHeading id="events-title" title="Our events.">
          <Link className="club-field-action" href="/events">
            All events
            <ArrowRight className="club-action-arrow" size={17} aria-hidden="true" />
          </Link>
        </SectionHeading>
        {featured.length > 0 && (
          <div className="club-event-group">
            <h3 className="club-subsection-title">In the spotlight</h3>
            <div className="club-upcoming-grid">
              {featured.map((event) => (
                <EventCard
                  key={event.id}
                  event={eventSummary(event)}
                  headingLevel={4}
                  featured
                />
              ))}
            </div>
          </div>
        )}
        <EventGroup title="Coming up" events={upcoming.slice(0, leadWithUpcoming ? 4 : 3)} lead={leadWithUpcoming} />
        <EventGroup
          title="Recent events"
          events={recent.slice(0, leadWithRecent ? 4 : 3)}
          lead={leadWithRecent}
        />
        {!hasUpcoming && (
          <p className="club-events-note">
            <span>Nothing scheduled right now.</span>
            <a
              className="club-text-link"
              href={socialLinks.instagram}
              target="_blank"
              rel="noreferrer"
            >
              Get event updates on Instagram
              <ArrowUpRight className="club-action-arrow" size={16} aria-hidden="true" />
            </a>
          </p>
        )}
      </div>
    </section>
  );
}
