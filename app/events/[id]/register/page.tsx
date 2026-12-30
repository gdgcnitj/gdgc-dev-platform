import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { DomainRegistrationForm } from "@/components/events/domain-registration-form";
import { HomeFooter } from "@/components/home/footer";
import { HomeMotion } from "@/components/home/home-motion";
import { getEvent } from "@/lib/content/events";
import { getEventDomainProgram } from "@/lib/content/domain-events";
import { canRegister, registrationStatus } from "@/lib/events/helpers";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Register",
  robots: { index: false, follow: true },
};

export default async function DomainRegistrationPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ domain?: string | string[] }>;
}) {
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
            program={program}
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
