import type { Metadata } from "next";
import { socialLinks } from "@/lib/content/home";
import { eventCover, eventPath } from "@/lib/events/helpers";
import type { ClubEvent } from "@/lib/events/schema";
import { siteUrl } from "@/lib/site";

const siteName = "GDGC NITJ";
const campusAddress = {
  "@type": "PostalAddress",
  streetAddress: "NIT Jalandhar",
  addressLocality: "Jalandhar",
  addressRegion: "Punjab",
  addressCountry: "IN",
};
const organizationId = `${siteUrl}/#organization`;

export const siteOpenGraph = {
  type: "website",
  siteName,
  locale: "en_IN",
} as const;

/** Title, description, and one canonical address for a page. The layout adds the site name to the title. */
export function pageMetadata({
  title,
  description,
  path,
}: {
  title?: string;
  description?: string;
  path: string;
}): Metadata {
  return {
    ...(title && { title }),
    ...(description && { description }),
    alternates: { canonical: path },
    openGraph: { ...siteOpenGraph, url: path },
  };
}

export function siteStructuredData() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": organizationId,
        name: siteName,
        alternateName: [
          "GDG on Campus NIT Jalandhar",
          "Google Developer Groups on Campus NIT Jalandhar",
        ],
        url: siteUrl,
        logo: `${siteUrl}/icon.png`,
        email: socialLinks.email.replace("mailto:", ""),
        location: {
          "@type": "Place",
          name: "Dr. B. R. Ambedkar National Institute of Technology Jalandhar",
          address: campusAddress,
        },
        sameAs: [
          socialLinks.chapter,
          socialLinks.instagram,
          socialLinks.linkedin,
          socialLinks.youtube,
          socialLinks.github,
        ],
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        name: siteName,
        url: siteUrl,
        publisher: { "@id": organizationId },
      },
    ],
  };
}

const eventStates: Partial<Record<ClubEvent["status"], string>> = {
  cancelled: "https://schema.org/EventCancelled",
  postponed: "https://schema.org/EventPostponed",
};

function eventLocation(event: ClubEvent) {
  const { location } = event;
  if (!location) return undefined;
  const place = {
    "@type": "Place",
    name: location.name ?? "NIT Jalandhar",
    address: location.address ?? campusAddress,
  };
  const online = {
    "@type": "VirtualLocation",
    url: location.url ?? `${siteUrl}${eventPath(event)}`,
  };
  if (location.mode === "online") return online;
  return location.mode === "hybrid" ? [place, online] : place;
}

const attendanceModes = {
  "in-person": "https://schema.org/OfflineEventAttendanceMode",
  online: "https://schema.org/OnlineEventAttendanceMode",
  hybrid: "https://schema.org/MixedEventAttendanceMode",
};

/** Search engines need a real start date and place, so leave the event out when either is vague. */
function eventNode(event: ClubEvent) {
  const { date } = event;
  const exactDay = date?.startsOn && (!date.label || date.endsOn);
  const startDate = date?.startsAt ?? (exactDay ? date.startsOn : undefined);
  const location = eventLocation(event);
  if (!startDate || !location || !event.location) return undefined;
  const cover = eventCover(event);
  return {
    "@type": "Event",
    name: event.title,
    description: event.summary,
    url: `${siteUrl}${eventPath(event)}`,
    startDate,
    endDate: date?.endsAt ?? date?.endsOn,
    eventStatus:
      eventStates[event.status] ?? "https://schema.org/EventScheduled",
    eventAttendanceMode: attendanceModes[event.location.mode],
    location,
    image: cover && `${siteUrl}${cover.src}`,
    organizer: {
      "@type": "Organization",
      "@id": organizationId,
      name: siteName,
      url: siteUrl,
    },
  };
}

export function eventStructuredData(event: ClubEvent) {
  const trail = [
    { name: "Home", path: "" },
    { name: "Events", path: "/events" },
    { name: event.title, path: eventPath(event) },
  ];
  const details = eventNode(event);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: trail.map(({ name, path }, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name,
          item: `${siteUrl}${path}`,
        })),
      },
      ...(details ? [details] : []),
    ],
  };
}
