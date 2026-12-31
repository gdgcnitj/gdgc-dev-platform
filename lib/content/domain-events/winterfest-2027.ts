import { defineDomainEventProgram } from "@/lib/domain-registration/schema";

export const winterfest2027Program = defineDomainEventProgram({
  eventId: "winterfest-2027",
  domains: [
    {
      id: "web",
      title: "Web Development",
      summary:
        "A 3-day offline Innovation League at NIT Jalandhar: a kick-off workshop, then two daily team build sessions. Top performers earn direct entry to HackMOL 8.0.",
      dateLabel: "27-29 January 2027",
      registrationClosesAt: "2027-01-30T00:00:00+05:30",
      venue: "NIT Jalandhar (room to be announced)",
      format: "3-day workshop & league",
      sections: [
        {
          id: "overview",
          type: "story",
          title: "About the Innovation League",
          navLabel: "Overview",
          paragraphs: [
            "WinterFest Web Development runs as an offline, 3-day Innovation League at NIT Jalandhar. You kick off with a hands-on workshop on Day 1, form mixed-skill teams, and ship a real project each day across two build sessions.",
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
                "Consistent performance across the two build sessions earns top performers direct entry to NIT Jalandhar's flagship hackathon, HackMOL 8.0.",
            },
          ],
        },
        {
          id: "schedule",
          type: "schedule",
          title: "3-day format",
          navLabel: "Schedule",
          items: [
            {
              time: "Day 1",
              title: "Workshop kick-off & team formation",
              description:
                "Interactive mentor-led session covering tools, architecture, and problem-solving workflow, followed by forming balanced teams.",
            },
            {
              time: "Days 2-3",
              title: "Two daily build sessions",
              description:
                "One fresh project brief revealed each day. Teams build, test, and submit daily for evaluation, leaderboard points, and occasional wildcard bonus tasks, wrapping up with final scores on Day 3.",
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
      dateLabel: "3-7 January 2027",
      registrationClosesAt: "2027-01-08T00:00:00+05:30",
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
      id: "cp",
      title: "Competitive Programming",
      summary:
        "A 2-day interactive track covering Codeforces IDE setup, interactive problems, dynamic programming fundamentals, and a Dynamic Programming masterclass.",
      dateLabel: "8-9 January 2027",
      registrationClosesAt: "2027-01-10T00:00:00+05:30",
      venue: "Online",
      format: "2-day workshop & masterclass",
      sections: [
        {
          id: "overview",
          type: "story",
          title: "About WinterFest CP",
          navLabel: "Overview",
          paragraphs: [
            "A focused 2-day track led by the Competitive Programming team to help you get set up for contests and build strong Dynamic Programming fundamentals.",
            "Day 1 covers practical Codeforces workflow, interactive problems, and introductory DP concepts, leading into a full Dynamic Programming masterclass on Day 2.",
          ],
          cards: [
            {
              title: "Setup & interactive problems",
              description:
                "Get your IDE ready for Codeforces, learn how interactive problems work, and build the base concepts for Dynamic Programming.",
            },
            {
              title: "Dynamic Programming masterclass",
              description:
                "Dedicated Day 2 deep-dive covering core DP patterns, state formulation, transitions, and problem-solving techniques.",
            },
          ],
        },
        {
          id: "schedule",
          type: "schedule",
          title: "2-day workshop plan",
          navLabel: "Schedule",
          items: [
            {
              time: "Day 1",
              title: "IDE setup, interactive problems & DP preliminaries",
              description:
                "Interactive session covering basic IDE setup for Codeforces, approaching interactive problems, and preliminary concepts for Dynamic Programming.",
            },
            {
              time: "Day 2",
              title: "Masterclass on Dynamic Programming",
              description:
                "A focused masterclass exploring Dynamic Programming patterns, state design, transitions, and contest problem-solving strategies.",
            },
          ],
        },
      ],
    },
    {
      id: "mobile",
      title: "App Development",
      summary:
        "A 3-day hands-on workshop on mobile fundamentals, state management, Git & MVC, and AI-assisted development, followed by a 3-5 day build project.",
      dateLabel: "13-15 January 2027",
      registrationClosesAt: "2027-01-16T00:00:00+05:30",
      venue: "Online",
      format: "3-day workshop & build project",
      sections: [
        {
          id: "overview",
          type: "story",
          title: "About WinterFest App Dev",
          navLabel: "Overview",
          paragraphs: [
            "A structured, 3-day hands-on workshop led by the App Development team covering mobile fundamentals, state management, Git/GitHub, MVC architecture, and responsible AI-assisted development.",
            "Participants also help shape Day 3: at the end of Day 2, everyone can submit an app idea via a 2-3 hour Google Form, the top three go to a poll, and the winning idea is built live on Day 3.",
          ],
          cards: [
            {
              title: "Foundations & AI-assisted workflow",
              description:
                "Learn mobile UI, state management, Git, and MVC first, then see how to turn ideas into architecture plans and work responsibly with AI agents.",
            },
            {
              title: "Final project & recognition",
              description:
                "Take 3-5 days (to be finalised) to build an original mobile app. Participation certificates go to all valid submissions, with special recognition proposed for the best project.",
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
              title: "Fundamentals of Mobile Application Development",
              description:
                "Native and cross-platform approaches, development environment and project structure, UI building blocks (components, layouts, and navigation), and state management (definition, importance, common approaches, local state, and shared app-wide state).",
            },
            {
              time: "Day 2",
              title: "Version Control, Application Architecture & Idea Poll",
              description:
                "Version control essentials, Git (repositories, commits, branches, merging), GitHub (remotes, push/pull, pull requests, README files), and structuring mobile apps with Model-View-Controller (MVC). Activity: submit app ideas via a 2-3 hour Google Form; the top three go to a poll and the winning idea is built live on Day 3.",
            },
            {
              time: "Day 3",
              title: "AI-Assisted Mobile Application Development",
              description:
                "AI as a development tool (capabilities, limitations, and responsible use), turning an idea into requirements, features, and an architecture plan, effective prompting with AI agents, live step-by-step development of the poll-winning app, and reviewing, testing, and debugging AI-generated code.",
            },
          ],
        },
        {
          id: "challenge",
          type: "story",
          title: "Final project & recognition",
          navLabel: "Final project",
          paragraphs: [
            "Duration: 3-5 days (to be finalised). Design and build an original mobile application applying the architecture and workflow covered during the workshop.",
            "Participation certificates are awarded to all participants who submit the required items, with special recognition proposed for the best project.",
          ],
        },
        {
          id: "submission",
          type: "list",
          title: "What to submit",
          navLabel: "Submission",
          style: "bullets",
          items: [
            "App idea and a brief overview of what it solves.",
            "GitHub repository containing your application source code.",
            "A short demo video showcasing your working mobile application.",
          ],
        },
      ],
    },
    {
      id: "devsecops",
      title: "DevSecOps",
      summary:
        "A 3-day hands-on track on reverse engineering, binary exploitation with a live game-hacking leaderboard, and practical DevOps engineering.",
      dateLabel: "10-12 January 2027",
      registrationClosesAt: "2027-01-13T00:00:00+05:30",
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
  ],
});
