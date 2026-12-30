import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BracketMark } from "@/components/inductions/bracket-mark";
import { DepartmentIcon } from "@/components/inductions/department-icon";
import { getDepartment } from "@/lib/content/departments";
import { departments } from "@/lib/content/home";
import type { DomainEventProgram } from "@/lib/domain-registration/schema";

export function DomainSessions({
  program,
  eventSlug,
  eventTitle,
  open,
  status,
}: {
  program: DomainEventProgram;
  eventSlug: string;
  eventTitle: string;
  open: boolean;
  status?: string;
}) {
  return (
    <>
      <p className="event-section-intro">
        Each club domain hosts its own workshop or competition track during{" "}
        {eventTitle}. Explore any domain below for details, or register for as
        many domains as you like in one go.
      </p>
      <div className="induction-apply-banner" data-reveal="card">
        <BracketMark className="induction-apply-mark" />
        <div>
          <h3>
            {program.maxDomains
              ? `Register for up to ${program.maxDomains} domains`
              : "Register for one or multiple domains"}
          </h3>
          <p>
            {open
              ? "Pick every domain workshop you want to attend. There is no cap on how many you can join."
              : status === "upcoming"
                ? "Registration opens soon."
                : status === "waitlist"
                  ? "Registration is on a waitlist."
                  : "Registration is closed."}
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
          const profile = departments.find((item) => item.id === session.id);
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
              <p className="induction-lead">
                {profile &&
                  (profile.image ? (
                    <Image
                      src={profile.image}
                      alt=""
                      width={28}
                      height={28}
                      className="induction-lead-photo"
                    />
                  ) : (
                    <span className="induction-lead-photo" aria-hidden="true">
                      {profile.initials}
                    </span>
                  ))}
                <span>
                  {profile ? (
                    <>
                      Led by <strong>{profile.lead}</strong> · {session.venue} ·{" "}
                      {session.dateLabel}
                    </>
                  ) : (
                    <>
                      {session.venue} · {session.dateLabel}
                    </>
                  )}
                </span>
              </p>
              <div className="induction-department-action">
                <Link
                  className="club-text-link"
                  href={`/events/${eventSlug}/${session.id}`}
                >
                  Workshop details
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
                {open && (
                  <Link
                    className="club-text-link"
                    href={`/events/${eventSlug}/register?domain=${session.id}`}
                  >
                    Register
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
