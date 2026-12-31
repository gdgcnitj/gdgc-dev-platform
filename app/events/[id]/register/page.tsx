import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { DomainRegistrationForm } from "@/components/events/domain-registration-form";
import { HomeFooter } from "@/components/home/footer";
import { HomeMotion } from "@/components/home/home-motion";
import { getEvent } from "@/lib/content/events";
import { getEventDomainProgram } from "@/lib/content/domain-events";
import { domainOpen } from "@/lib/domain-registration/schema";
import {
  canRegister,
  eventPath,
  registrationStatus,
} from "@/lib/events/helpers";
import { pageMetadata } from "@/lib/seo";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ domain?: string | string[] }>;
};

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const event = getEvent((await params).id);
  if (!event || !getEventDomainProgram(event)) return {};
  return {
    ...pageMetadata({
      title: `Register for ${event.title}`,
      description: `Choose your ${event.title} workshops and register with your NITJ email.`,
      path: `${eventPath(event)}/register`,
    }),
    robots: { index: false, follow: true },
  };
}

export default async function DomainRegistrationPage({
  params,
  searchParams,
}: Props) {
  const event = getEvent((await params).id);
  const program = event && getEventDomainProgram(event);
  if (!event || !program) notFound();

  const { domain } = await searchParams;

  return (
    <HomeMotion>
      <div className="induction-application domain-registration club-hero-field">
        <div className="club-container">
          <div className="induction-flow">
            <Link href={`/events/${event.slug}`} className="club-back-link">
              <ArrowLeft size={16} aria-hidden="true" /> Back to {event.title}
            </Link>
          </div>
          <DomainRegistrationForm
            eventId={event.id}
            eventSlug={event.slug}
            eventTitle={event.title}
            domains={program.domains.map((session) => ({
              id: session.id,
              title: session.title,
              detail: `${session.venue} · ${session.dateLabel}`,
              open: domainOpen(session),
            }))}
            maxDomains={program.maxDomains}
            open={canRegister(event)}
            status={registrationStatus(event)}
            closesAt={
              event.registration.mode === "internal"
                ? event.registration.closesAt
                : undefined
            }
            initialDomain={typeof domain === "string" ? domain : undefined}
          />
        </div>
      </div>
      <HomeFooter />
    </HomeMotion>
  );
}
