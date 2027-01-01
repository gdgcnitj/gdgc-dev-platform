import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BracketMark } from "@/components/inductions/bracket-mark";
import { DepartmentIcon } from "@/components/inductions/department-icon";
import { getDepartment } from "@/lib/content/departments";
import { departments } from "@/lib/content/home";
import {
  domainOpen,
  type DomainEventProgram,
} from "@/lib/domain-registration/schema";
import { inductionDeadlineLabel } from "@/lib/inductions/deadline";

export function DomainSessions({
  program,
  eventSlug,
  eventTitle,
  open,
  status,
  closesAt,
}: {
  program: DomainEventProgram;
  eventSlug: string;
  eventTitle: string;
  open: boolean;
  status?: string;
  closesAt?: string;
}) {
  return (
    <>
      <p className="event-section-intro">
        Each club domain hosts its own workshop or competition track during{" "}
        {eventTitle}. Open a domain below to see its plan.
      </p>
      <div className="induction-apply-banner" data-reveal="card">
        <BracketMark className="induction-apply-mark" />
        <div>
          <h3>
            {program.maxDomains
              ? `Register for up to ${program.maxDomains} domains`
              : "Register for one or more domains"}
          </h3>
          <p>
            {open
              ? "One form covers every domain you pick."
              : status === "upcoming"
                ? "Registration opens soon."
                : status === "waitlist"
                  ? "Registration is on a waitlist."
                  : "Registration is closed."}
            {open && closesAt && (
              <>
                <br />
                Registration closes: {inductionDeadlineLabel(closesAt)}
              </>
            )}
          </p>
        </div>
        {open && (
          <Button asChild className="club-button">
            <Link href={`/events/${eventSlug}/register`}>
              Register now <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </Button>
        )}
      </div>
      <div className="induction-department-grid">
        {program.domains.map((session, index) => {
          const identity = getDepartment(session.id)!;
          const leadIds = [
            session.id,
            ...(session.coHostId && session.coHostId !== session.id
              ? [session.coHostId]
              : []),
          ];
          const profiles = leadIds
            .map((id) => departments.find((item) => item.id === id))
            .filter((item) => item !== undefined);
          return (
            <article
              className="induction-department"
              data-tone={identity.color}
              data-reveal="card"
              data-reveal-order={index % 2}
              key={session.id}
            >
              <div className="induction-department-heading">
                <span className="induction-department-icon">
                  <DepartmentIcon id={session.id} />
                </span>
                <h3>{session.title}</h3>
              </div>
              <p>{session.summary}</p>
              <div className="club-event-meta">
                <span>
                  <CalendarDays size={16} aria-hidden="true" />
                  {session.dateLabel}
                </span>
                <span>
                  <MapPin size={16} aria-hidden="true" />
                  {session.venue}
                </span>
              </div>
              {profiles.length > 0 && (
                <p className="induction-lead">
                  {profiles.map((profile) =>
                    profile.image ? (
                      <Image
                        key={profile.id}
                        src={profile.image}
                        alt=""
                        width={28}
                        height={28}
                        className="induction-lead-photo"
                      />
                    ) : (
                      <span
                        key={profile.id}
                        className="induction-lead-photo"
                        aria-hidden="true"
                      >
                        {profile.initials}
                      </span>
                    ),
                  )}
                  <span>
                    Led by{" "}
                    <strong>
                      {profiles.map((profile) => profile.lead).join(" & ")}
                    </strong>
                  </span>
                </p>
              )}
              <div className="induction-department-action">
                <Link
                  className="club-text-link"
                  href={`/events/${eventSlug}/${session.id}`}
                >
                  Workshop details
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
                {open &&
                  (domainOpen(session) ? (
                    <Link
                      className="club-text-link"
                      href={`/events/${eventSlug}/register?domain=${session.id}`}
                    >
                      Register
                      <ArrowRight size={15} aria-hidden="true" />
                    </Link>
                  ) : (
                    <span className="event-registration-note">
                      Registration closed
                    </span>
                  ))}
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
