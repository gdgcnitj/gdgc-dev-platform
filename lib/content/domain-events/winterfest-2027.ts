import { defineDomainEventProgram } from "@/lib/domain-registration/schema";

export const winterfest2027Program = defineDomainEventProgram({
  eventId: "winterfest-2027",
  domains: [
    {
      id: "web",
      title: "Web Development",
      summary:
        "A 4-day offline Innovation League at NIT Jalandhar: a hands-on kick-off workshop, then three daily team builds. Top performers earn direct entry to HackMOL 8.0.",
      dateLabel: "20–24 January 2027 onwards (tentative)",
      registrationClosesAt: "2027-01-25T00:00:00+05:30",
      venue: "NIT Jalandhar (room to be announced)",
      format: "4-day workshop & league",
      sections: [
        {
          id: "overview",
          type: "story",
          title: "About the Innovation League",
          navLabel: "Overview",
          paragraphs: [
            "WinterFest Web Development runs as an offline, 4-day Innovation League at NIT Jalandhar. You kick off with a hands-on workshop on Day 1, form mixed-skill teams, and ship a real project each day across three build days.",
            "Every daily submission is evaluated on a consistent scorecard to update the league leaderboard, and top performers earn direct entry to HackMOL 8.0.",
          ],
          cards: [
            {
              title: "Daily mystery briefs",
              description:
                "A fresh project brief is revealed at the start of each build day so every team begins on equal footing.",
            },
            {
              title: "Direct entry to HackMOL 8.0",
              description:
                "Consistent performance across the three build days earns top performers direct entry to NIT Jalandhar's flagship hackathon, HackMOL 8.0.",
            },
          ],
        },
        {
          id: "schedule",
          type: "schedule",
          title: "4-day format",
          navLabel: "Schedule",
          items: [
            {
              time: "Day 1",
              title: "Workshop kick-off & team formation",
              description:
                "Interactive mentor-led session covering tools, architecture, and problem-solving workflow, followed by forming balanced teams.",
            },
            {
              time: "Days 2–4",
              title: "Three daily build challenges",
              description:
                "One fresh project brief revealed each day. Teams build, test, and submit daily for evaluation, leaderboard points, and occasional wildcard bonus tasks, wrapping up with final scores on Day 4.",
            },
          ],
        },
        {
          id: "scoring",
          type: "list",
          title: "Daily scoring criteria",
          navLabel: "Scoring",
          style: "bullets",
          items: [
            "Creativity (25%): Original thinking and fresh approaches to the daily brief.",
            "Problem-solving (25%): How clearly and effectively the solution addresses the core problem.",
            "Execution (25%): Working output, polish, and engineering effort.",
            "Teamwork & presentation (25%): Collaboration across the team and clarity of explanation.",
          ],
        },
        {
          id: "reward",
          type: "notice",
          title: "Top performer reward",
          navLabel: "Reward",
          label: "HackMOL 8.0",
          body: "Top performers on the Innovation League leaderboard earn direct entry to HackMOL 8.0, NIT Jalandhar's flagship hackathon.",
        },
      ],
    },
    {
      id: "ai",
      title: "AI / ML",
      summary:
        "A 3-day hands-on workshop on LLM internals, memory, tool calling, and retrieval, ending with a contest to build the best multi-hop retrieval harness.",
      dateLabel: "3–8 January 2027 (tentative)",
      registrationClosesAt: "2027-01-09T00:00:00+05:30",
      venue: "Online",
      format: "3-day workshop & contest",
      sections: [
        {
          id: "overview",
          type: "story",
          title: "About WinterFest AI",
          navLabel: "Overview",
          paragraphs: [
            "A practical 3-day workshop led by the AI/ML team. We start with application-focused LLM internals, move into memory, context management, tool calling, retrieval, and reasoning, and finish by inspecting real harnesses and building a custom harness from scratch.",
            "After the sessions, participants compete in a hands-on assignment contest to build the best harness for a multi-hop retrieval benchmark.",
          ],
          cards: [
            {
              title: "3-day hands-on workshop",
              description:
                "Practical internals on Day 1, agentic building blocks on Day 2, and custom harness engineering on Day 3.",
            },
            {
              title: "MuSiQue harness contest",
              description:
                "Put your custom harness to the test on the MuSiQue multi-hop retrieval benchmark.",
            },
          ],
        },
        {
          id: "schedule",
          type: "schedule",
          title: "3-day workshop plan",
          navLabel: "Schedule",
          items: [
            {
              time: "Day 1",
              title: "Basics of LLMs",
              description:
                "Application-based ideas of LLM internals: clear, practical foundations with nothing too fancy.",
            },
            {
              time: "Day 2",
              title: "Memory, context, tool calling & retrieval",
              description:
                "Memory and context management, tool calling, retrieval mechanisms, and reasoning.",
            },
            {
              time: "Day 3",
              title: "Real harnesses & building your own",
              description:
                "A guided tour of real-world harnesses, followed by building a custom harness from scratch.",
            },
          ],
        },
        {
          id: "assignment",
          type: "story",
          title: "Assignment & contest",
          navLabel: "Assignment",
          paragraphs: [
            "Contest for the best custom harness on the MuSiQue multi-hop retrieval benchmark.",
            "Use the retrieval, memory, context management, and tool-calling ideas from the workshop to design and evaluate your own harness. Submission guidelines and evaluation details will be shared during the workshop.",
          ],
        },
        {
          id: "documentation",
          type: "notice",
          title: "Session notes & documentation",
          navLabel: "Documentation",
          label: "Workshop handbook",
          body: "Session-wise notes and complete workshop documentation for all three days will be published here as the sessions roll out.",
        },
      ],
    },
    {
      id: "ui",
      title: "UI / UX",
      summary:
        "Design workshops and critique rounds focused on visual hierarchy, interaction design, and prototyping clean interfaces.",
      dateLabel: "To be announced",
      venue: "Online",
      format: "Workshop & design challenge",
      sections: [
        {
          id: "overview",
          type: "story",
          title: "About this track",
          navLabel: "Overview",
          paragraphs: [
            "Learn practical interface and product design workflows with the UI/UX team, from wireframing to interactive prototypes.",
            "Exact session topics and timings will be announced soon.",
          ],
        },
        {
          id: "schedule",
          type: "schedule",
          hidden: true, // Show this section once it has real sessions.
          title: "Schedule & sessions",
          navLabel: "Schedule",
          items: [
            {
              time: "To be announced",
              title: "Session details coming soon",
              description:
                "Dates, timings, and session breakdown will be published here once finalized.",
            },
          ],
        },
      ],
    },
    {
      id: "cp",
      title: "Competitive Programming",
      summary:
        "Algorithmic problem-solving sessions and a timed coding contest to sharpen data structures, math, and implementation speed.",
      dateLabel: "9–11 January 2027 (tentative)",
      registrationClosesAt: "2027-01-12T00:00:00+05:30",
      venue: "Online",
      format: "Session & coding contest",
      sections: [
        {
          id: "overview",
          type: "story",
          title: "About this track",
          navLabel: "Overview",
          paragraphs: [
            "Build stronger algorithmic thinking with the Competitive Programming team through guided problem discussions and a live contest.",
            "Exact session topics and timings will be announced soon.",
          ],
        },
        {
          id: "schedule",
          type: "schedule",
          hidden: true, // Show this section once it has real sessions.
          title: "Schedule & sessions",
          navLabel: "Schedule",
          items: [
            {
              time: "To be announced",
              title: "Session details coming soon",
              description:
                "Dates, timings, and session breakdown will be published here once finalized.",
            },
          ],
        },
      ],
    },
    {
      id: "mobile",
      title: "App Development",
      summary:
        "A 3-day hands-on workshop on mobile fundamentals, state management, Git, MVC, and building with AI agents, followed by a 3–5 day app build challenge.",
      dateLabel: "12–16 January 2027 (tentative)",
      registrationClosesAt: "2027-01-17T00:00:00+05:30",
      venue: "Online",
      format: "3-day workshop & build challenge",
      sections: [
        {
          id: "overview",
          type: "story",
          title: "About WinterFest App Dev",
          navLabel: "Overview",
          paragraphs: [
            "A practical 3-day workshop led by the App Development team. We cover mobile fundamentals, state management, Git/GitHub workflows, and MVC architecture before showing how to leverage AI agents as an engineering tool, not a crutch, to ship clean mobile apps.",
            "Participants also shape the live Day 3 build: at the end of Day 2, everyone can pitch an app idea, and the community votes on the concept we build together the next day.",
          ],
          cards: [
            {
              title: "AI as a tool, not a shortcut",
              description:
                "Build solid foundations first, then learn a structured, architecture-first workflow for working with AI agents without losing code quality.",
            },
            {
              title: "Ship your own app",
              description:
                "Take 3–5 days after the workshop to build your own mobile app, earn a participation certificate, and compete for a featured spotlight.",
            },
          ],
        },
        {
          id: "schedule",
          type: "schedule",
          title: "3-day workshop plan",
          navLabel: "Schedule",
          items: [
            {
              time: "Day 1",
              title: "App dev fundamentals & state management",
              description:
                "Core building blocks of mobile development, what state management is, why it matters, and how to organize UI state cleanly.",
            },
            {
              time: "Day 2",
              title: "Git, GitHub, MVC & idea poll",
              description:
                "Version control essentials with Git and GitHub, structuring apps with MVC, followed by a 2–3 hour idea submission window and a participant poll to pick the top app idea for Day 3.",
            },
            {
              time: "Day 3",
              title: "Building the winning idea with AI agents",
              description:
                "Live walkthrough of building the poll-winning mobile app using AI agents, focusing on disciplined engineering practices rather than unguided code generation.",
            },
          ],
        },
        {
          id: "challenge",
          type: "story",
          title: "Build challenge & recognition",
          navLabel: "Challenge",
          paragraphs: [
            "After Day 3, you have 3–5 days to build and submit your own mobile application applying the architecture and workflow from the workshop.",
            "All participants with a complete submission receive a participation certificate, and the standout project will be recognized and featured by GDGC NITJ.",
          ],
        },
        {
          id: "submission",
          type: "list",
          title: "What to submit",
          navLabel: "Submission",
          style: "bullets",
          items: [
            "Your app idea and a short overview of what it does.",
            "A GitHub repository link with your application source code.",
            "A short demo video showcasing your working mobile app.",
          ],
        },
      ],
    },
    {
      id: "devsecops",
      title: "DevSecOps",
      summary:
        "A 3-day hands-on track on reverse engineering, binary exploitation with a live game-hacking leaderboard, and practical DevOps engineering.",
      dateLabel: "To be announced",
      venue: "Online",
      format: "3-day workshop & challenge",
      sections: [
        {
          id: "overview",
          type: "story",
          title: "About WinterFest DevSecOps",
          navLabel: "Overview",
          paragraphs: [
            "A 3-day hands-on track led by the DevSecOps team, combining low-level security fundamentals with practical DevOps workflows.",
            "You start by learning how programs behave in memory and how binaries are analyzed and exploited, put those skills into practice in a live leaderboard challenge on Day 2, and wrap up with a practical DevOps session on Day 3.",
          ],
          cards: [
            {
              title: "Reverse engineering & binary exploitation",
              description:
                "Explore memory layouts, registers, debuggers, and static and dynamic analysis, backed by a live game exploitation demo.",
            },
            {
              title: "Live challenge & DevOps session",
              description:
                "Exploit a custom game binary on a live leaderboard on Day 2, followed by a hands-on DevOps engineering session on Day 3.",
            },
          ],
        },
        {
          id: "schedule",
          type: "schedule",
          title: "3-day workshop plan",
          navLabel: "Schedule",
          items: [
            {
              time: "Day 1",
              title: "Reverse engineering & binary exploitation basics",
              description:
                "Walkthrough of memory, registers, debuggers, and static and dynamic analysis, ending with a live demonstration of exploiting a classic arcade-style game.",
            },
            {
              time: "Day 2",
              title: "Hands-on game exploitation challenge",
              description:
                "Apply Day 1 techniques to analyze and exploit a custom game binary in a competitive challenge tracked on a live leaderboard.",
            },
            {
              time: "Day 3",
              title: "DevOps hands-on session (topic to be announced)",
              description:
                "Practical DevOps session covering either Git internals and building a lightweight version control system, or Docker, CI/CD, and a live deployment walkthrough.",
            },
          ],
        },
      ],
    },
    {
      id: "creatives",
      title: "Creatives",
      summary:
        "Sessions and creative sprints exploring visual storytelling, brand design, motion graphics, and digital content creation.",
      dateLabel: "To be announced",
      venue: "Online",
      format: "Workshop & creative sprint",
      sections: [
        {
          id: "overview",
          type: "story",
          title: "About this track",
          navLabel: "Overview",
          paragraphs: [
            "Explore visual storytelling and creative direction with the Creatives team through practical demonstrations and hands-on prompts.",
            "Exact session topics and timings will be announced soon.",
          ],
        },
        {
          id: "schedule",
          type: "schedule",
          hidden: true, // Show this section once it has real sessions.
          title: "Schedule & sessions",
          navLabel: "Schedule",
          items: [
            {
              time: "To be announced",
              title: "Session details coming soon",
              description:
                "Dates, timings, and session breakdown will be published here once finalized.",
            },
          ],
        },
      ],
    },
  ],
});
