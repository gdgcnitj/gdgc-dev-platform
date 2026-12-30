import { defineEvent } from "@/lib/events/schema";

export const winterfest2026 = defineEvent({
  id: "winterfest-2026",
  slug: "winterfest-2026",
  seriesId: "winterfest",
  parentEventId: "winterfest",
  title: "WinterFest 2026",
  kind: "festival",
  summary:
    "Seminars in AI, UI/UX, full-stack development, and cybersecurity. Contest winners got direct entry to HackMOL 7.0.",
  status: "completed",
  visibility: "published",
  color: "green",
  categoryLabel: "Workshops & contests",
  date: {
    label: "January–February 2026",
  },
  location: {
    mode: "in-person",
    name: "WE-1, NIT Jalandhar",
  },
  media: [
    {
      id: "cover",
      src: "/images/events/winterfest.webp",
      alt: "Students cheer and pose for a group photo in a lecture hall",
      kind: "photo",
    },
  ],
  coverId: "cover",
  registration: {
    mode: "none",
  },
  sections: [
    {
      id: "archive",
      type: "notice",
      hidden: true, // Show this section once it has real content.
      title: "We're Working on Bringing This Content",
      label: "Archiving in Progress",
      body: "We are currently compiling the session slide decks, workshop resources, competition recaps, and project demos from WinterFest 2026. The complete archive covering our AI, UI/UX, full-stack web, and cybersecurity tracks will be published here shortly.",
    },
  ],
});
