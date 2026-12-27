import { defineEvent } from "@/lib/events/schema";

export const hackmol = defineEvent({
  id: "hackmol",
  slug: "hackmol",
  title: "HackMOL 7.0",
  kind: "hackathon",
  summary:
    "NIT Jalandhar's flagship 30-hour onsite hackathon. Teams from across India build real-world solutions.",
  status: "completed",
  visibility: "published",
  color: "blue",
  date: {
    label: "28–29 March 2026",
    startsOn: "2026-03-28",
    endsOn: "2026-03-29",
  },
  location: {
    mode: "in-person",
    name: "NIT Jalandhar",
  },
  media: [
    {
      id: "cover",
      src: "/images/events/hackmol7.webp",
      alt: "The HackMOL 7.0 group together at the front of a classroom",
      position: "center 25%",
      kind: "photo",
    },
    {
      id: "discussion",
      src: "/images/events/hackmol7/hackmol1.webp",
      alt: "Students gather around laptops at a round table",
      kind: "photo",
    },
    {
      id: "workspace",
      src: "/images/events/hackmol7/hackmol3.webp",
      alt: "Students work together at a round table beside a row of desks",
      kind: "photo",
    },
    {
      id: "audience",
      src: "/images/events/hackmol7/hackmol2.webp",
      alt: "Students seated in an auditorium",
      kind: "photo",
    },
  ],
  coverId: "cover",
  registration: {
    mode: "none",
  },
  website: {
    label: "Visit HackMOL.com",
    url: "https://hackmol.com",
  },
  sections: [],
});
