import {
  BrainCircuit,
  Braces,
  CloudCog,
  Code2,
  HeartHandshake,
  PanelsTopLeft,
  PenTool,
  Smartphone,
  type LucideIcon,
} from "lucide-react";
import {
  departmentCatalog,
  type DepartmentId,
} from "@/lib/content/departments";
import { type BrandColor } from "@/lib/design/theme";

export type ProfileLinks = {
  linkedin?: string;
  instagram?: string;
  website?: string;
};
export type Department = {
  id: string;
  title: string;
  description: string;
  lead: string;
  initials: string;
  image?: string;
  imagePosition?: string;
  icon: LucideIcon;
  href?: string;
  links?: ProfileLinks;
  color: BrandColor;
};
export type GalleryMoment = { id: string; alt: string; caption?: string; image?: string };

export const socialLinks = {
  instagram: "https://www.instagram.com/gdgcnitj/",
  linkedin: "https://www.linkedin.com/company/dscnitj/",
  github: "https://github.com/gdgcnitj",
  youtube: "https://www.youtube.com/@DSCNITJ",
  chapter:
    "https://gdg.community.dev/gdg-on-campus-dr-b-r-ambedkar-national-institute-of-technology-jalandhar-india/",
  email: "mailto:dsc@nitj.ac.in",
} as const;

export type ChapterLead = {
  id: string;
  name: string;
  initials: string;
  image?: string;
  imagePosition?: string;
  links?: ProfileLinks;
  color: BrandColor;
};

export type FacultyCoordinator = {
  id: string;
  name: string;
  initials: string;
  image: string;
  title: string;
  email: string;
  profile: string;
  color: BrandColor;
};

// Names, titles, photos, emails, and profile links come from the CSE faculty directory:
// https://departments.nitj.ac.in/dept/cse/Faculty
// The directory lists Dr. Gopendra Vikram Singh as "Dr Gopendra". His publications there use the full name.
export const facultyCoordinators: FacultyCoordinator[] = [
  {
    id: "gopendra-vikram-singh",
    name: "Dr. Gopendra Vikram Singh",
    initials: "GS",
    image: "/images/faculty/gopendra-vikram-singh.webp",
    title: "Assistant Professor",
    email: "gopendra@nitj.ac.in",
    profile:
      "https://departments.nitj.ac.in/dept/cse/Faculty/68cb9882f82446e66598e762",
    color: "blue",
  },
  {
    id: "prashant-shukla",
    name: "Dr. Prashant Shukla",
    initials: "PS",
    image: "/images/faculty/prashant-shukla.webp",
    title: "Assistant Professor",
    email: "shuklap@nitj.ac.in",
    profile:
      "https://departments.nitj.ac.in/dept/cse/Faculty/68be8541f6d5734224e60b0a",
    color: "green",
  },
];

export const chapterLeads: ChapterLead[] = [
  {
    id: "anshuman",
    name: "Anshuman Bhardwaj",
    initials: "AB",
    image: "/images/leads/anshuman.webp",
    links: {
      linkedin: "https://www.linkedin.com/in/anshuman-bhardwaj-89476b23b/",
      instagram: "https://www.instagram.com/ansh_who_man/",
      website: "https://anshuport.netlify.app/",
    },
    color: "blue",
  },
  {
    id: "ayush",
    name: "Ayush Poddar",
    initials: "AP",
    image: "/images/leads/ayush.webp",
    links: {
      linkedin: "https://www.linkedin.com/in/ayush-poddar-159041310/",
      instagram: "https://www.instagram.com/ayush__5026/",
    },
    color: "green",
  },
  {
    id: "prachi",
    name: "Prachi Goyal",
    initials: "PG",
    image: "/images/leads/prachi-goyal.webp",
    imagePosition: "center 25%",
    links: {
      linkedin: "https://www.linkedin.com/in/prachi-goyal-226313325/",
      instagram: "https://www.instagram.com/prachigoyal_.26/",
    },
    color: "red",
  },
];

// Role and lead names reproduce the list supplied by the project owner.
const departmentProfiles: Record<
  DepartmentId,
  Omit<Department, "id" | "title" | "description" | "color">
> = {
  web: {
    lead: "Anup",
    initials: "A",
    image: "/images/leads/anup.webp",
    links: {
      linkedin: "https://www.linkedin.com/in/-anuptiwari",
      instagram: "https://www.instagram.com/anup_tiwari17",
      website: "https://anuptiwari.me",
    },
    icon: Code2,
  },
  ai: {
    lead: "Kartik Sirohi",
    initials: "KS",
    image: "/images/leads/kartik-sirohi.webp",
    imagePosition: "center 22%",
    links: {
      linkedin: "https://www.linkedin.com/in/kartik-sirohi-b81625325/",
      instagram: "https://www.instagram.com/kartiksirohi12/",
      website: "https://sirohikartik.github.io/",
    },
    icon: BrainCircuit,
  },
  ui: {
    lead: "Kaushik",
    initials: "K",
    image: "/images/leads/kaushik.webp",
    links: {
      linkedin: "https://www.linkedin.com/in/kaushik-kumar-527584399/",
      instagram: "https://www.instagram.com/_kaushik_1701_/",
      website: "https://tryx.framer.website/",
    },
    icon: PanelsTopLeft,
  },
  cp: {
    lead: "Kavish",
    initials: "K",
    image: "/images/leads/kavish.webp",
    links: {
      linkedin: "https://www.linkedin.com/in/kavish0024/",
      instagram: "https://www.instagram.com/kavish_0024/",
    },
    icon: Braces,
  },
  mobile: {
    lead: "Rishi",
    initials: "R",
    image: "/images/leads/rishi.webp",
    links: {
      linkedin: "https://www.linkedin.com/in/rishi2220/",
      instagram: "https://www.instagram.com/rishia2220/",
      website: "https://rishia.in/",
    },
    icon: Smartphone,
  },
  wit: {
    lead: "Rydham",
    initials: "R",
    image: "/images/leads/rydham.webp",
    links: {
      linkedin: "https://www.linkedin.com/in/rydham-rydham-932094376/",
      instagram: "https://www.instagram.com/rydham._.77/",
    },
    icon: HeartHandshake,
  },
  devsecops: {
    lead: "Sushobhit",
    initials: "S",
    image: "/images/leads/sushobhit.webp",
    links: {
      linkedin: "https://www.linkedin.com/in/sushobhit-goyal-xdxd/",
      instagram: "https://www.instagram.com/sushobhitxd/",
    },
    icon: CloudCog,
  },
  creatives: {
    lead: "Vanshish",
    initials: "V",
    image: "/images/leads/vanshish.webp",
    links: {
      linkedin: "https://www.linkedin.com/in/vanshishchaturvedi/",
      instagram: "https://www.instagram.com/vanshish_chaturvedi/",
    },
    icon: PenTool,
  },
};

export const departments: Department[] = departmentCatalog.map(
  (department) => ({
    ...department,
    ...departmentProfiles[department.id],
  }),
);

export const galleryMoments: GalleryMoment[] = [
  { id: "life1", alt: "A presenter speaks to students seated at wooden desks in a lecture hall", image: "/images/life/life1.webp" },
  { id: "life2", alt: "A presentation at the front of a lecture theatre, seen from the back", image: "/images/life/life2.webp" },
  { id: "life3", alt: "Students gather around laptops at a round table", image: "/images/life/life3.webp" },
  { id: "life4", alt: "Students listen from long desks in a lecture hall", image: "/images/life/life4.webp" },
  { id: "life5", alt: "Students talk in a circle beside desks with laptops", image: "/images/life/life5.webp" },
];

// These answers give next steps. Confirm membership and event policies before adding them.
export type CommonQuestion = {
  question: string;
  answer: string;
  /** The page or channel the answer points to. */
  link?: { label: string; href: string };
};

export const commonQuestions: CommonQuestion[] = [
  {
    question: "How do I join GDGC NITJ?",
    answer:
      "We take in new members through inductions. The 2026 round has finished, and Instagram is where we announce the next one.",
    link: { label: "See how Inductions 2026 worked", href: "/events/inductions-2026" },
  },
  {
    question: "Who can join the chapter?",
    answer:
      "Message the team to check the current membership requirements. For an event, check the eligibility details on its page.",
    link: { label: "Message us on Instagram", href: socialLinks.instagram },
  },
  {
    question: "What if I’m new to a domain?",
    answer:
      "Start with that domain’s expectations guide. It lists the topics to learn, and you don’t need to know all of them to get in. The domain’s lead is a good person to ask next.",
    link: { label: "Read the domain guides", href: "/events/inductions-2026#section-departments" },
  },
  {
    question: "How do I register for an event?",
    answer:
      "Open the event’s page. If it takes registrations, the form or link is there while they are open.",
    link: { label: "Browse events", href: "/events" },
  },
  {
    question: "How can I contribute to a club project?",
    answer:
      "Pick a repository on our GitHub and follow the setup steps in its README.",
    link: { label: "Open our GitHub", href: socialLinks.github },
  },
];
export const communityPhoto: string | undefined = undefined;
