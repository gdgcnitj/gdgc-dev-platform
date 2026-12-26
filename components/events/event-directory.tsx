"use client";

import Image from "next/image";
import { useState } from "react";
import { Search } from "lucide-react";
import { EventCard } from "./event-card";
import { eventKindLabels } from "@/lib/events/labels";
import type { EventSummary } from "@/lib/events/schema";

function isUpcoming(event: EventSummary) {
  return event.status === "scheduled" || event.status === "live";
}

export function EventDirectory({ events }: { events: EventSummary[] }) {
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("all");
  const kinds = [
    { value: "all", label: "All" },
    ...[...new Set(events.map((event) => event.kind))].map((value) => ({
      value,
      label: eventKindLabels[value],
    })),
  ];
  const search = query.trim().toLowerCase();
  const results = events.filter(
    (event) =>
      (kind === "all" || event.kind === kind) &&
      `${event.title} ${event.summary} ${event.categoryLabel ?? eventKindLabels[event.kind]}`
        .toLowerCase()
        .includes(search),
  );
  const upcoming = results.filter(isUpcoming);
  const groups = [
    { title: "Coming up", events: upcoming },
    {
      title: upcoming.length ? "More events" : "Past events",
      events: results.filter((event) => !isUpcoming(event)),
    },
  ].filter((group) => group.events.length);

  return (
    <>
      <section className="club-hero-field" aria-labelledby="events-page-title">
        <div className="club-container event-directory-hero">
          <div>
            <h1 id="events-page-title">
              A place to <span>get involved.</span>
            </h1>
            <p className="club-hero-description">
              Workshops, hackathons, bootcamps, and everything we build
              together.
            </p>
            <div className="event-directory-tools">
              <label className="club-alumni-search event-search">
                <Search size={18} aria-hidden="true" />
                <input
                  type="search"
                  aria-label="Search events"
                  placeholder="Search events"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
              </label>
              <div
                className="event-kinds"
                role="group"
                aria-label="Filter by type"
              >
                {kinds.map(({ value, label }) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={kind === value}
                    onClick={() => setKind(value)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <Image
            src="/images/illustrations/events-empty.webp"
            alt=""
            width={1400}
            height={467}
            sizes="(max-width: 900px) 1px, 480px"
            className="event-directory-art"
            priority
          />
        </div>
      </section>
      <section
        className="club-field club-field-blue"
        aria-label="Browse events"
      >
        <div className="club-container club-section">
          <p className="sr-only" role="status">
            {results.length} {results.length === 1 ? "event" : "events"}
          </p>
          {groups.map((group) => (
            <div className="club-event-group" key={group.title}>
              <h2 className="club-subsection-title">{group.title}</h2>
              <div className="club-event-grid">
                {group.events.map((event) => (
                  <EventCard event={event} key={event.id} />
                ))}
              </div>
            </div>
          ))}
          {!results.length && (
            <div className="event-empty">
              <h2>No events found.</h2>
              <p>Try another search or clear your filters.</p>
              <button
                className="club-text-link"
                type="button"
                onClick={() => {
                  setQuery("");
                  setKind("all");
                }}
              >
                Clear filters
              </button>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
