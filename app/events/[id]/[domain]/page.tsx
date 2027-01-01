import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Layers,
  MapPin,
  Tag,
} from "lucide-react";
import { EventSectionNav } from "@/components/events/event-section-nav";
import { EventSections } from "@/components/events/event-sections";
import { HomeFooter } from "@/components/home/footer";
import { HomeMotion } from "@/components/home/home-motion";
import { Button } from "@/components/ui/button";
import { getDepartment } from "@/lib/content/departments";
import {
  getEventDomainProgram,
  getEventDomainSession,
} from "@/lib/content/domain-events";
import { eventPages, getEvent } from "@/lib/content/events";
import { departments } from "@/lib/content/home";
import { domainOpen } from "@/lib/domain-registration/schema";
import {
  canRegister,
  eventPath,
  registrationStatus,
} from "@/lib/events/helpers";
import type { EventSection } from "@/lib/events/schema";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ id: string; domain: string }> };

export const revalidate = 60;

export function generateStaticParams() {
  return eventPages.flatMap((event) => {
    const program = getEventDomainProgram(event);
    if (!program) return [];
    return program.domains.map((session) => ({
      id: event.slug,
      domain: session.id,
    }));
  });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id, domain } = await params;
  const event = getEvent(id);
  const session = event && getEventDomainSession(event, domain);
  if (!event || !session) return {};
  return {
    ...pageMetadata({
      title: `${session.title} · ${event.title}`,
      description: session.summary,
      path: `${eventPath(event)}/${session.id}`,
    }),
    ...(event.visibility === "unlisted" && {
      robots: { index: false, follow: false },
    }),
  };
}

export default async function DomainSessionPage({ params }: Props) {
  const { id, domain } = await params;
  const event = getEvent(id);
  const program = event && getEventDomainProgram(event);
  const session = event && getEventDomainSession(event, domain);
  if (!event || !program || !session) notFound();

  const identity = getDepartment(session.id)!;
  const leadIds = [
    session.id,
    ...(session.coHostId && session.coHostId !== session.id
      ? [session.coHostId]
      : []),
  ];
  const leads = leadIds
    .map((leadId) => departments.find((item) => item.id === leadId))
    .filter((item) => item !== undefined);
  const registrationOpen = canRegister(event) && domainOpen(session);
  const registrationNote = registrationOpen
    ? undefined
    : registrationStatus(event) === "upcoming" && domainOpen(session)
      ? "Registration opens soon."
      : "Registration is closed.";
  const otherDomains = program.domains.filter((item) => item.id !== session.id);

  const sections: EventSection[] = [
    ...session.sections.filter((section) => !section.hidden),
    ...(leads.length > 0
      ? [
          {
            id: "lead",
            type: "speakers" as const,
            title: leads.length > 1 ? "Domain leads" : "Domain lead",
            navLabel: leads.length > 1 ? "Leads" : "Lead",
            people: leads.map((lead) => ({
              name: lead.lead,
              role: `${getDepartment(lead.id)?.inductionTitle ?? lead.title} lead`,
              ...(lead.image ? { image: lead.image } : {}),
            })),
          },
        ]
      : []),
  ];

  const facts = [
    { icon: CalendarDays, label: "Date", value: session.dateLabel },
    { icon: MapPin, label: "Venue", value: session.venue },
    { icon: Tag, label: "Format", value: session.format },
    { icon: Layers, label: "Series", value: event.title },
  ];

  return (
    <HomeMotion>
      <div
        className="event-page"
        data-tone={identity.color}
        data-event-kind={event.kind}
      >
        <section className="club-hero-field" aria-labelledby="domain-title">
          <div className="club-container event-header">
            <Link href={eventPath(event)} className="club-back-link">
              <ArrowLeft size={16} aria-hidden="true" />
              Back to {event.title}
            </Link>
            <div className="event-header-grid">
              <div>
                <h1 id="domain-title">{session.title}</h1>
                <p className="club-hero-description">{session.summary}</p>
              </div>
              <div className="event-essential-details">
                <dl className="event-facts">
                  {facts.map(({ icon: Icon, label, value }) => (
                    <div key={label}>
                      <dt>
                        <Icon size={17} aria-hidden="true" />
                        {label}
                      </dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
                {registrationNote && (
                  <p className="event-registration-note">{registrationNote}</p>
                )}
                <div className="club-actions">
                  {registrationOpen && (
                    <Button asChild className="club-button">
                      <Link
                        href={`${eventPath(event)}/register?domain=${session.id}`}
                      >
                        Register for {session.title}
                        <ArrowRight size={17} aria-hidden="true" />
                      </Link>
                    </Button>
                  )}
                  <Button
                    asChild
                    variant={registrationOpen ? "outline" : "default"}
                    className={`club-button${registrationOpen ? " club-button-secondary" : ""}`}
                  >
                    <Link href={`${eventPath(event)}#section-domains`}>
                      All domains
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {sections.length > 1 && (
          <EventSectionNav
            items={sections.map((section) => ({
              id: `section-${section.id}`,
              label: section.navLabel ?? section.title,
            }))}
          />
        )}

        <div className="club-container event-content">
          <EventSections event={event} sections={sections} />

          {otherDomains.length > 0 && (
            <section
              className="event-content-section"
              aria-labelledby="other-domains-heading"
            >
              <h2 id="other-domains-heading">Other {event.title} domains</h2>
              <div className="event-detail-grid">
                {otherDomains.map((other) => (
                  <Link
                    className="event-detail-card event-resource-link"
                    href={`${eventPath(event)}/${other.id}`}
                    key={other.id}
                  >
                    <div>
                      <h3>{other.title}</h3>
                      <p>{other.summary}</p>
                    </div>
                    <ArrowRight size={20} aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
      <HomeFooter />
    </HomeMotion>
  );
}
