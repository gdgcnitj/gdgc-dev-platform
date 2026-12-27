import Link from "next/link";
import { ArrowRight, CalendarDays, MapPin, Palette } from "lucide-react";
import { MediaFrame } from "@/components/home/media-frame";
import { SectionHeading } from "@/components/home/section-heading";
import {
  hackmolEditions,
  hackmolHeroPhoto,
  hackmolListingPhoto,
  hackmolNumber,
  hackmolPath,
  type HackmolEdition,
} from "@/lib/content/hackmol";

function EditionPhoto({
  edition,
  priority = false,
}: {
  edition: HackmolEdition;
  priority?: boolean;
}) {
  const photo = hackmolListingPhoto(edition);
  return (
    <MediaFrame
      src={photo?.src}
      alt={photo?.alt ?? edition.title}
      label="Cover"
      initials={hackmolNumber(edition)}
      showLabel={false}
      className="club-event-photo club-hackmol-photo"
      imagePosition={photo?.position}
      sizes="(max-width: 700px) 100vw, 45vw"
      priority={priority}
    />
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

/** A visual cue only. The title link covers the whole card. */
function EditionCue() {
  return (
    <div className="club-event-actions" aria-hidden="true">
      <span className="club-event-cue">
        View edition
        <ArrowRight className="club-action-arrow" size={16} />
      </span>
    </div>
  );
}

function FeaturedEdition({ edition }: { edition: HackmolEdition }) {
  return (
    <article
      className="club-event-card club-event-upcoming"
      data-tone={edition.color}
      data-reveal="card"
    >
      <EditionPhoto edition={edition} priority />
      <div className="club-event-copy">
        <h4>
          <Link href={hackmolPath(edition)}>{edition.title}</Link>
        </h4>
        <EditionFacts edition={edition} />
        <p className="club-event-description">{edition.summary}</p>
        <EditionCue />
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
        <h4>
          <Link href={hackmolPath(edition)}>{edition.title}</Link>
        </h4>
        <EditionFacts edition={edition} />
        <p>{edition.summary}</p>
        <EditionCue />
      </div>
    </article>
  );
}

export function HackmolArchive() {
  const [latest, ...earlier] = hackmolEditions;

  return (
    <>
      <section className="club-hero-field" aria-labelledby="hackmol-title">
        <div className="club-container club-alumni-hero club-hackmol-hero">
          <div className="club-alumni-copy">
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
                    {hackmolNumber(edition)}
                  </Link>
                ))}
              </nav>
            </div>
          </div>
          <MediaFrame
            src={hackmolHeroPhoto.src}
            alt={hackmolHeroPhoto.alt}
            label="HackMOL"
            className="club-hackmol-photo club-hackmol-hero-photo"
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
          <SectionHeading id="hackmol-editions-title" title="Every edition." />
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
