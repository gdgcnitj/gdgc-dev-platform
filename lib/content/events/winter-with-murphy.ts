import { defineEvent } from "@/lib/events/schema";

const bookUrl = "https://probml.github.io/pml-book/book1.html";

export const winterWithMurphy = defineEvent({
  id: "winter-with-murphy",
  slug: "winter-with-murphy",
  title: "Winter with Murphy",
  kind: "meetup",
  categoryLabel: "Internal · AI team",
  summary:
    "The AI team is spending three weeks with Kevin Murphy's machine learning textbook. Read at your own pace, swap a problem every day, and defend a solution every Saturday.",
  status: "scheduled",
  visibility: "unlisted",
  color: "blue",
  date: {
    startsOn: "2026-12-27",
    endsOn: "2027-01-16",
    timeLabel: "Read any time, meet on Saturdays",
  },
  media: [
    {
      id: "cover",
      src: "/images/events/winter-with-murphy.svg",
      alt: "An open book surrounded by a bell curve, a matrix, a contour plot, a question sheet, and snowflakes",
      caption: "Three weeks: probability, linear algebra, and optimization.",
      kind: "illustration",
    },
  ],
  coverId: "cover",
  registration: { mode: "none" },
  website: { label: "Open the book", url: bookUrl },
  sections: [
    {
      id: "how-it-works",
      type: "story",
      title: "No lectures, just problems",
      navLabel: "How it works",
      paragraphs: [
        "Everyone reads on their own schedule. The daily swap keeps the group moving: you write one problem, and you solve one that a teammate wrote.",
        "This group is for the AI team, so there is no sign-up form.",
      ],
      cards: [
        {
          title: "Read and ask",
          description:
            "Work through the week's topic in your own time. If a derivation or definition feels shaky, post it in the AI team group so others can help.",
        },
        {
          title: "Write one problem a day",
          description:
            "Base it on what you read that day. Test whether someone understood the idea, not whether they remember a detail.",
        },
        {
          title: "Solve one problem a day",
          description:
            "The day's problems are shuffled, and you get one written by a teammate. That makes seven a week.",
        },
        {
          title: "Defend one on Saturday",
          description:
            "Each week ends with a live meet. You present your solution to a teammate's mega-problem and answer questions about it.",
        },
      ],
    },
    {
      id: "schedule",
      type: "schedule",
      title: "Three weeks, one topic each",
      navLabel: "Schedule",
      items: [
        {
          time: "27 December – 2 January",
          startsOn: "2026-12-27",
          endsOn: "2027-01-02",
          title: "Week 1: Probability",
          description:
            "Random variables, distributions, Bayes' rule, expectation, variance, and the basics of information theory. Find it in chapters 2, 3, and 6. Meet on Saturday, 2 January.",
        },
        {
          time: "3 – 9 January",
          startsOn: "2027-01-03",
          endsOn: "2027-01-09",
          title: "Week 2: Linear algebra",
          description:
            "Vectors, matrices, norms, orthogonality, positive definiteness, eigendecomposition, SVD, and the matrix identities that keep coming back in machine learning. Find it in chapter 7. Meet on Saturday, 9 January.",
        },
        {
          time: "10 – 16 January",
          startsOn: "2027-01-10",
          endsOn: "2027-01-16",
          title: "Week 3: Optimization",
          description:
            "Gradients, Hessians, convexity, optimality conditions, constrained optimization, and the iterative methods used to fit models. Find it in chapter 8. Meet on Saturday, 16 January.",
        },
      ],
    },
    {
      id: "saturday-meet",
      type: "schedule",
      title: "How Saturday works",
      navLabel: "Saturday meet",
      items: [
        {
          time: "8 hours before",
          title: "Get your mega-problem",
          description:
            "Everyone submits one substantial problem they wrote. The problems are matched at random, and nobody gets their own.",
        },
        {
          time: "Until the meet",
          title: "Work out the full solution",
          description:
            "Check every step. Think about the edge cases and the questions your teammates might raise.",
        },
        {
          time: "About 20 minutes each",
          title: "Present and defend it",
          description:
            "Take the team through your solution from start to finish. Expect questions and follow-ups along the way.",
        },
      ],
    },
    {
      id: "mega-problems",
      type: "list",
      title: "What makes a good mega-problem",
      navLabel: "Mega-problems",
      items: [
        "It is self-contained, so it makes sense without extra notes.",
        "It has enough depth for a 20-minute walkthrough. A one-line answer is too short.",
        "It needs a derivation and the intuition behind it.",
        "It leaves room for the team to question the reasoning.",
      ],
    },
    {
      id: "people",
      type: "speakers",
      title: "Who's taking part",
      navLabel: "People",
      people: [
        {
          name: "Kartik Sirohi",
          role: "AI domain lead",
          image: "/images/leads/kartik-sirohi.jpeg",
          url: "https://sirohikartik.github.io/",
        },
        { name: "Nawdeep Bijarnia", role: "Core member" },
        { name: "Simran Rawat", role: "Core member" },
        { name: "Sehaj Modi", role: "Core member" },
        { name: "Riya Goyal", role: "Core member" },
        { name: "Atul Singh", role: "Core member" },
      ],
    },
    {
      id: "book",
      type: "resources",
      title: "The book",
      links: [
        {
          title: "Probabilistic Machine Learning: An Introduction",
          url: bookUrl,
          description:
            "Kevin Murphy, MIT Press, 2022. The author shares the full PDF for free. It is a 92 MB download, so use Wi-Fi.",
        },
        {
          title: "Exercise solutions",
          url: "https://probml.github.io/pml-book/solns-public.pdf",
          description:
            "The author's solutions to selected exercises. Use them to check your work or to get ideas for your own problems.",
        },
        {
          title: "Code for the figures",
          url: "https://github.com/probml/pyprobml/tree/master/notebooks/book1",
          description:
            "Notebooks that recreate the book's plots, sorted by chapter.",
        },
      ],
    },
  ],
});
