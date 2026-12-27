import Link from "next/link";
import { ArrowRight, CalendarDays, MapPin, Palette } from "lucide-react";
import { MediaFrame } from "@/components/home/media-frame";
import { SectionHeading } from "@/components/home/section-heading";
import {
  hackmolEditions,
  hackmolListingPhoto,
  hackmolPath,
  type HackmolEdition,
} from "@/lib/content/hackmol";

function EditionPhoto({
  edition,
  featured = false,
}: {
  edition: HackmolEdition;
  featured?: boolean;
}) {
  const photo = hackmolListingPhoto(edition);
  return (
    <div
      className={`club-hackmol-media${photo?.kind === "poster" ? " club-hackmol-media-poster" : ""}`}
    >
      <MediaFrame
        src={photo?.src}
        alt={photo?.alt ?? edition.title}
        label="Cover coming soon"
        className="club-event-photo club-hackmol-photo"
        imagePosition={photo?.position}
        sizes={
          featured
            ? "(max-width: 700px) 100vw, 45vw"
            : "(max-width: 700px) 100vw, 45vw"
        }
        priority={featured}
      />
    </div>
  );
}

function EditionFacts({ edition }: { edition: HackmolEdition }) {
  return (
    <div className="club-event-meta">
      <span>
        <CalendarDays size={16} aria-hidden="true" />
        {edition.date ?? String(edition.year)}
      </span>
      {edition.place && (
        <span>
          <MapPin size={16} aria-hidden="true" />
          {edition.place}
        </span>
      )}
      {edition.theme && (
        <span>
          <Palette size={16} aria-hidden="true" />
          {edition.theme}
        </span>
      )}
    </div>
  );
}

function EditionLinks({ edition }: { edition: HackmolEdition }) {
  const links = [edition.website, edition.devfolio].filter(
    (link): link is NonNullable<typeof link> => Boolean(link),
  );
  if (!links.length) return null;
  return (
    <p className="club-hackmol-links">
      {links.map((link) => (
        <a key={link.url} href={link.url} target="_blank" rel="noreferrer">
          {link.label}
        </a>
      ))}
    </p>
  );
}

function FeaturedEdition({ edition }: { edition: HackmolEdition }) {
  return (
    <article
      className="club-event-card club-event-upcoming club-hackmol-featured"
      data-tone={edition.color}
      data-reveal="card"
    >
      <EditionPhoto edition={edition} featured />
      <div className="club-event-copy">
        <p className="club-event-category">
          <span className="club-tone-dot" />
          {edition.year}
        </p>
        <h3>{edition.title}</h3>
        <EditionFacts edition={edition} />
        <p className="club-event-description">{edition.summary}</p>
        <EditionLinks edition={edition} />
        <div className="club-event-actions">
          <Link className="club-text-link" href={hackmolPath(edition)}>
            Open this edition
            <ArrowRight className="club-action-arrow" size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}

function EditionCard({ edition }: { edition: HackmolEdition }) {
  return (
    <article
      className="club-hackmol-card"
      data-tone={edition.color}
      data-reveal="card"
    >
      <EditionPhoto edition={edition} />
      <div className="club-hackmol-card-copy">
        <p className="club-event-category">
          <span className="club-tone-dot" />
          {edition.year}
        </p>
        <h3>{edition.title}</h3>
        <EditionFacts edition={edition} />
        <p>{edition.summary}</p>
        <EditionLinks edition={edition} />
        <Link className="club-text-link" href={hackmolPath(edition)}>
          View edition
          <ArrowRight className="club-action-arrow" size={16} aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}

export function HackmolArchive() {
  const [latest, ...earlier] = hackmolEditions;
  const hero = hackmolListingPhoto(latest);

  return (
    <>
      <section className="club-hero-field" aria-labelledby="hackmol-title">
        <div className="club-container club-alumni-hero club-hackmol-hero">
          <div className="club-alumni-copy">
            <p className="club-eyebrow">
              <span className="club-brand-dot" />
              GDGC NITJ HackMOL
            </p>
            <h1 id="hackmol-title">
              Seven editions. <span>One hackathon.</span>
            </h1>
            <p className="club-hero-description">
              The flagship hackathon of GDG on Campus NIT Jalandhar. Open an
              edition to see the date, the theme, the team, and the original
              website.
            </p>
            <div className="club-alumni-tools">
              <nav className="club-alumni-batches" aria-label="Editions">
                {hackmolEditions.map((edition) => (
                  <Link key={edition.id} href={hackmolPath(edition)}>
                    {edition.title.replace("HackMOL ", "")}
                  </Link>
                ))}
              </nav>
            </div>
          </div>
          <MediaFrame
            src={hero?.src}
            alt={hero?.alt ?? latest.title}
            label="Cover coming soon"
            className="club-hero-photo club-hackmol-hero-photo club-hackmol-cover"
            imagePosition={hero?.position}
            sizes="(max-width: 900px) 80vw, 480px"
            priority
          />
        </div>
      </section>
      <section
        className="club-field club-field-blue"
        aria-labelledby="hackmol-editions-title"
      >
        <div className="club-container club-section">
          <SectionHeading id="hackmol-editions-title" title="Every edition.">
            <p className="club-field-note">{hackmolEditions.length} editions</p>
          </SectionHeading>
          <div className="club-event-group">
            <h3 className="club-subsection-title">Latest edition</h3>
            <FeaturedEdition edition={latest} />
          </div>
          <div className="club-event-group">
            <h3 className="club-subsection-title">Earlier editions</h3>
            <div className="club-hackmol-grid">
              {earlier.map((edition) => (
                <EditionCard edition={edition} key={edition.id} />
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
