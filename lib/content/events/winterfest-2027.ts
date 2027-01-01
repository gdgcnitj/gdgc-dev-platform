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
    "GDGC NITJ's domain-led winter series of hands-on workshops and competitions across six tracks led by seven club domains.",
  status: "scheduled",
  visibility: "published",
  color: "green",
  date: {
    label: "3-29 January 2027",
    timeLabel: "Varies by domain",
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
    state: "open",
    closesAt: "2027-01-30T00:00:00+05:30",
    eligibility: "Open to NIT Jalandhar students across all branches and years.",
  },
  homepage: {
    featured: true,
    featuredUntil: "2027-01-30T00:00:00+05:30",
  },
  sections: [
    {
      id: "about",
      type: "story",
      title: "About WinterFest",
      navLabel: "About",
      paragraphs: [
        "WinterFest brings GDGC NITJ's technical domains together for a focused run of practical workshops and competitions.",
        "Pick the domains you want to explore. Each one runs its own sessions, schedule, and challenges.",
      ],
      cards: [
        {
          title: "Six workshop tracks",
          description:
            "Hands-on workshops and competitions across Web Development, AI/ML, Competitive Programming, App Development, DevSecOps, and a combined UI/UX & Creatives track.",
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
      title: "Schedule",
      navLabel: "Schedule",
      items: [
        {
          time: "3-7 January 2027",
          startsOn: "2027-01-03",
          endsOn: "2027-01-07",
          title: "AI / ML",
          description:
            "Online · 3-day hands-on workshop on LLM internals, memory, tool calling, retrieval, custom harnesses, and the MuSiQue benchmark contest.",
        },
        {
          time: "8-9 January 2027",
          startsOn: "2027-01-08",
          endsOn: "2027-01-09",
          title: "Competitive Programming",
          description:
            "Online · 2-day interactive track covering Codeforces IDE setup, interactive problems, and a Dynamic Programming masterclass.",
        },
        {
          time: "10-12 January 2027",
          startsOn: "2027-01-10",
          endsOn: "2027-01-12",
          title: "DevSecOps",
          description:
            "Online · 3-day hands-on track on reverse engineering, a live 2D game-hacking contest, Git internals, Docker basics, and an AI-assisted VCS build.",
        },
        {
          time: "13-15 January 2027",
          startsOn: "2027-01-13",
          endsOn: "2027-01-15",
          title: "App Development",
          description:
            "Online · 3-day workshop on mobile fundamentals, state management, Git & MVC, and AI-assisted development, followed by a 3-5 day build project.",
        },
        {
          time: "25-26 January 2027",
          startsOn: "2027-01-25",
          endsOn: "2027-01-26",
          title: "UI / UX & Creatives",
          description:
            "Online · Combined 2-day workshop covering Basics of Design and Advanced Figma workflows.",
        },
        {
          time: "27-29 January 2027",
          startsOn: "2027-01-27",
          endsOn: "2027-01-29",
          title: "Web Development",
          description:
            "NIT Jalandhar · 3-day Innovation League: a one-day workshop, then two daily build sessions. Top performers earn direct entry to HackMOL 8.0.",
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
