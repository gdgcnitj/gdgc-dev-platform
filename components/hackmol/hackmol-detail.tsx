import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Globe,
  Linkedin,
  MapPin,
  Palette,
} from "lucide-react";
import { MediaFrame } from "@/components/home/media-frame";
import { Button } from "@/components/ui/button";
import {
  hackmolEditions,
  hackmolPath,
  type HackmolEdition,
  type HackmolPerson,
  type HackmolPhoto,
} from "@/lib/content/hackmol";

function XIcon({
  size = 16,
  ...props
}: {
  size?: number;
  "aria-hidden"?: boolean | "true" | "false";
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      {...props}
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.727-8.835L1.254 2.25H8.08l4.253 5.622L18.244 2.25zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function initials(name: string) {
  const words = name.split(/\s+/).filter(Boolean);
  return [words[0], words.length > 1 ? words.at(-1) : undefined]
    .map((word) => word?.[0]?.toUpperCase() ?? "")
    .join("");
}

function EditionPhoto({
  photo,
  label,
}: {
  photo?: HackmolPhoto;
  label: string;
}) {
  return (
    <figure
      className={`club-hackmol-shot${photo?.kind === "poster" ? " club-hackmol-media-poster" : ""}${label === "Cover" ? " club-hackmol-shot-cover" : ""}`}
    >
      <MediaFrame
        src={photo?.src}
        alt={photo?.alt ?? label}
        label={`${label} coming soon`}
        className="club-hackmol-photo"
        imagePosition={photo?.position}
        sizes="(max-width: 900px) 100vw, 560px"
        priority
      />
      <figcaption>{label}</figcaption>
    </figure>
  );
}

function TeamLinks({ person }: { person: HackmolPerson }) {
  const links = [
    { href: person.twitter, label: "X", icon: XIcon },
    { href: person.linkedin, label: "LinkedIn", icon: Linkedin },
    { href: person.portfolio, label: "Portfolio", icon: Globe },
  ].filter((link): link is { href: string; label: string; icon: typeof XIcon } =>
    Boolean(link.href),
  );

  if (!links.length) return null;

  return (
    <ul className="club-lead-links" aria-label={`${person.name} online`}>
      {links.map(({ href, label, icon: Icon }) => (
        <li key={label}>
          <a
            href={href}
            target="_blank"
            rel="noreferrer"
            aria-label={`${person.name}'s ${label}`}
          >
            <Icon size={16} aria-hidden="true" />
          </a>
        </li>
      ))}
    </ul>
  );
}

function TeamMember({ person }: { person: HackmolPerson }) {
  return (
    <article className="club-department-card club-hackmol-person" data-reveal="card">
      <MediaFrame
        src={person.image}
        alt={person.name}
        label="Portrait coming soon"
        initials={initials(person.name)}
        showLabel={false}
        className="club-lead-photo"
        sizes="(max-width: 700px) 50vw, 33vw"
      />
      <div className="club-lead-copy">
        <h3>{person.name}</h3>
        {person.role && <p>{person.role}</p>}
        <TeamLinks person={person} />
      </div>
    </article>
  );
}

export function HackmolDetail({ edition }: { edition: HackmolEdition }) {
  const others = hackmolEditions.filter((item) => item.id !== edition.id);
  const facts = [
    { icon: CalendarDays, label: "Date", value: edition.date ?? String(edition.year) },
    { icon: MapPin, label: "Place", value: edition.place },
    { icon: Palette, label: "Theme", value: edition.theme },
  ].filter((fact) => fact.value);

  return (
    <div className="club-hackmol-detail" data-tone={edition.color}>
      <section className="club-hero-field" aria-labelledby="hackmol-edition-title">
        <div className="club-container event-header">
          <Link href="/hackmol" className="club-back-link">
            <ArrowLeft size={16} aria-hidden="true" />
            All HackMOL editions
          </Link>
          <div className="event-header-grid">
            <div>
              <p className="club-eyebrow">
                <span className="club-tone-dot" />
                {edition.title}
              </p>
              <h1 id="hackmol-edition-title">{edition.title}</h1>
              <p className="club-hero-description">{edition.summary}</p>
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
              <div className="club-actions">
                {edition.website && (
                  <Button asChild className="club-button">
                    <a href={edition.website.url} target="_blank" rel="noreferrer">
                      Visit {edition.website.label}
                      <ArrowUpRight size={17} aria-hidden="true" />
                    </a>
                  </Button>
                )}
                {edition.devfolio && (
                  <Button
                    asChild
                    variant={edition.website ? "outline" : "default"}
                    className={`club-button${edition.website ? " club-button-secondary" : ""}`}
                  >
                    <a href={edition.devfolio.url} target="_blank" rel="noreferrer">
                      Open Devfolio
                      <ArrowUpRight size={17} aria-hidden="true" />
                    </a>
                  </Button>
                )}
                {edition.eventHref && (
                  <Button asChild variant="outline" className="club-button club-button-secondary">
                    <Link href={edition.eventHref}>
                      See the event recap
                      <ArrowRight size={17} aria-hidden="true" />
                    </Link>
                  </Button>
                )}
              </div>
            </div>
          </div>
          <div className="club-hackmol-photos">
            <EditionPhoto photo={edition.cover} label="Cover" />
            <EditionPhoto photo={edition.group} label="Group photo" />
          </div>
        </div>
      </section>
      <section className="club-field club-field-soft" aria-labelledby="hackmol-team-title">
        <div className="club-container club-section">
          <div className="club-section-head" data-reveal>
            <h2 id="hackmol-team-title">The team behind it.</h2>
          </div>
          {edition.team.length ? (
            <div className="club-department-grid club-hackmol-team">
              {edition.team.map((person) => (
                <TeamMember person={person} key={person.name} />
              ))}
            </div>
          ) : (
            <p className="club-title-card club-hackmol-empty">
              The organizing team for this edition is not in the public archive.
            </p>
          )}
        </div>
      </section>
      <section className="club-container club-section" aria-labelledby="hackmol-other-title">
        <div className="club-section-head" data-reveal>
          <h2 id="hackmol-other-title">Other editions.</h2>
        </div>
        <div className="club-hackmol-list">
          {others.map((item) => (
            <Link className="club-hackmol-other" href={hackmolPath(item)} key={item.id}>
              <span>
                <strong>{item.title}</strong>
                <span>{item.date ?? item.year}</span>
              </span>
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
