import { defineEvent } from "@/lib/events/schema";

export const winterfest = defineEvent({
  id: "winterfest",
  slug: "winterfest",
  seriesId: "winterfest",
  title: "WinterFest",
  kind: "festival",
  categoryLabel: "Annual workshop series",
  summary:
    "GDGC NITJ's flagship annual workshop series featuring hands-on sessions, learning tracks, and competitions led by our domains every winter.",
  status: "completed",
  visibility: "published",
  color: "green",
  date: {
    label: "Every winter",
  },
  location: {
    mode: "hybrid",
    name: "NIT Jalandhar & Online",
  },
  media: [
    {
      id: "cover",
      src: "/images/events/winterfest.webp",
      alt: "Students gathered in a lecture hall during GDGC NITJ WinterFest",
      kind: "photo",
    },
  ],
  coverId: "cover",
  registration: {
    mode: "none",
  },
  sections: [
    {
      id: "about",
      type: "story",
      title: "About WinterFest",
      navLabel: "About",
      paragraphs: [
        "WinterFest is GDGC NITJ's flagship annual workshop series. Every winter, our domains come together to run hands-on sessions, guided builds, and friendly competitions for students across campus.",
        "Explore the editions below to see what is coming up in WinterFest 2027 or revisit WinterFest 2026.",
      ],
      cards: [
        {
          title: "Hands-on learning",
          description:
            "Practical, code-along workshops and guided sessions designed to help students build real projects.",
        },
        {
          title: "Domain-led every winter",
          description:
            "Each club domain hosts its own focused track, from AI/ML and web development to UI/UX, CP, mobile, DevSecOps, and creatives.",
        },
      ],
    },
  ],
});
