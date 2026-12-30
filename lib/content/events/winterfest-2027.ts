import { defineEvent } from "@/lib/events/schema";

export const winterfest2027 = defineEvent({
  id: "winterfest-2027",
  slug: "winterfest-2027",
  seriesId: "winterfest",
  parentEventId: "winterfest",
  title: "WinterFest 2027",
  kind: "festival",
  categoryLabel: "Workshops & contests",
  summary:
    "GDGC NITJ's domain-led winter series of hands-on workshops, learning tracks, and friendly competitions across seven club domains.",
  status: "scheduled",
  visibility: "published",
  color: "green",
  date: {
    label: "January 2027 (tentative)",
  },
  location: {
    mode: "hybrid",
    name: "Online & NIT Jalandhar",
  },
  media: [
    {
      id: "cover",
      src: "/images/events/winterfest.webp",
      alt: "Students gathered in a lecture hall during GDGC NITJ WinterFest",
      caption: "Domain-led workshops, hands-on sessions, and competitions.",
      kind: "photo",
    },
  ],
  coverId: "cover",
  registration: {
    mode: "internal",
    form: "domain-event",
    // Open this once the server accepts the form. See docs/event-content.md.
    state: "upcoming",
    closesAt: "2027-02-01T00:00:00+05:30",
    eligibility: "Open to NIT Jalandhar students across all branches and years.",
  },
  homepage: {
    featured: true,
    featuredUntil: "2027-02-01T00:00:00+05:30",
  },
  sections: [
    {
      id: "about",
      type: "story",
      title: "About WinterFest",
      navLabel: "About",
      paragraphs: [
        "WinterFest brings every technical and creative domain of GDGC NITJ together for a focused run of practical workshops and competitions.",
        "Pick the domains you want to explore. Each one runs its own sessions, schedule, and challenges.",
      ],
      cards: [
        {
          title: "Seven domain tracks",
          description:
            "Hands-on workshops and competitions led by Web Development, AI/ML, UI/UX, Competitive Programming, App Development, DevSecOps, and Creatives.",
        },
        {
          title: "Register across domains",
          description:
            "Join a single workshop or as many as you like. One quick form covers them all.",
        },
      ],
    },
    {
      id: "schedule",
      type: "schedule",
      title: "Tentative schedule",
      navLabel: "Schedule",
      items: [
        {
          time: "3–8 January 2027",
          startsOn: "2027-01-03",
          endsOn: "2027-01-08",
          title: "AI / ML",
          description:
            "Online · 3-day hands-on workshop on LLM internals, memory, tool calling, retrieval, custom harnesses, and the MuSiQue benchmark contest.",
        },
        {
          time: "9–11 January 2027",
          startsOn: "2027-01-09",
          endsOn: "2027-01-11",
          title: "Competitive Programming",
          description:
            "Online · Algorithmic problem-solving sessions and a timed coding contest.",
        },
        {
          time: "12–16 January 2027",
          startsOn: "2027-01-12",
          endsOn: "2027-01-16",
          title: "App Development",
          description:
            "Online · 3-day workshop on mobile fundamentals, state management, Git & MVC, and building apps with AI agents, followed by a build challenge.",
        },
        {
          time: "20–24 January 2027 onwards",
          startsOn: "2027-01-20",
          endsOn: "2027-01-24",
          title: "Web Development",
          description:
            "NIT Jalandhar · 4-day Innovation League: a one-day workshop, then three daily build challenges. Top performers earn direct entry to HackMOL 8.0.",
        },
        {
          time: "Dates to be announced",
          title: "UI / UX, DevSecOps & Creatives",
          description:
            "Online · Dates and session plans will be added here soon.",
        },
      ],
    },
    {
      id: "domains",
      type: "domain-sessions",
      title: "Domain workshops & events",
      navLabel: "Domains",
    },
  ],
});
