import { type BrandColor } from "@/lib/design/theme";

export type HackmolLink = {
  label: string;
  url: string;
};

export type HackmolPhoto = {
  src: string;
  alt: string;
  position?: string;
};

export type HackmolPerson = {
  name: string;
  role?: string;
  image?: string;
  linkedin?: string;
  twitter?: string;
  portfolio?: string;
};

export type HackmolEdition = {
  id: string;
  slug: string;
  title: string;
  year: number;
  /** Readable date, such as "28–29 March 2026". Omit when only the year is known. */
  date?: string;
  /** Edition theme or tagline from the official site. Omit when it was not recorded. */
  theme?: string;
  summary: string;
  place?: string;
  /** Devfolio cover, when that edition has a Devfolio page. */
  cover?: HackmolPhoto;
  /** Group photo from the edition, when one is in the public archive. */
  group?: HackmolPhoto;
  website?: HackmolLink;
  devfolio?: HackmolLink;
  /** Local event recap, when one exists. */
  eventHref?: string;
  team: HackmolPerson[];
  color: BrandColor;
};

export function hackmolPath(edition: Pick<HackmolEdition, "slug">) {
  return `/hackmol/${edition.slug}`;
}

export function getHackmolEdition(slug: string) {
  return hackmolEditions.find((edition) => edition.slug === slug);
}

/** The edition number, such as "7.0". */
export function hackmolNumber(edition: Pick<HackmolEdition, "title">) {
  return edition.title.replace("HackMOL ", "");
}

export function hackmolListingPhoto(edition: HackmolEdition) {
  return edition.cover ?? edition.group;
}

/** Shown beside the main heading on the HackMOL page. */
export const hackmolHeroPhoto: HackmolPhoto = {
  src: "/images/hackmol/6/group.webp",
  alt: "HackMOL 6.0 participants gathered outside a campus building with GDSC NITJ letters",
};

// Dates, themes, photos, links, and teams come from the chapter GitHub archive,
// the edition sites, Devfolio, and named organizer posts. Unknown facts stay absent.
export const hackmolEditions: HackmolEdition[] = [
  {
    id: "hackmol-7",
    slug: "7",
    title: "HackMOL 7.0",
    year: 2026,
    date: "28–29 March 2026",
    theme: "Into the Hollow of Innovation",
    summary:
      "A 30-hour onsite hackathon at NIT Jalandhar, themed around Hollow Knight.",
    place: "NIT Jalandhar",
    cover: {
      src: "/images/hackmol/7/cover.webp",
      alt: "HackMOL 7.0 Devfolio cover with the dates 28–29 March 2026",
    },
    group: {
      src: "/images/hackmol/7/group.webp",
      alt: "The HackMOL 7.0 group together at the front of a classroom",
      position: "center 25%",
    },
    website: { label: "hackmol.com", url: "https://hackmol.com" },
    devfolio: { label: "Devfolio", url: "https://hackmol-7.devfolio.co/" },
    eventHref: "/events/hackmol",
    team: [
      {
        name: "Adesh Anurag",
        role: "Lead Organizer",
        image: "/images/hackmol/7/team/adesh.webp",
        linkedin: "https://www.linkedin.com/in/adesh-anurag-176a44254/",
        twitter: "https://x.com/adexxhhh",
      },
      {
        name: "Chahat Kesharwani",
        role: "Event Coordinator",
        image: "/images/hackmol/7/team/chahat.webp",
        linkedin: "https://www.linkedin.com/in/chahatkesharwani/",
        twitter: "https://x.com/chahatkesh",
        portfolio: "https://chahatkesh.me",
      },
      {
        name: "Rishi Ahuja",
        role: "Technical Lead",
        image: "/images/hackmol/7/team/rishi.webp",
        linkedin: "https://www.linkedin.com/in/rishi-ahuja-b1a224310/",
        twitter: "https://x.com/Rishi2220",
        portfolio: "https://rishia.in/",
      },
      {
        name: "Vivek Dhiman",
        role: "Logistics Lead",
        image: "/images/hackmol/7/team/vivek.webp",
        linkedin: "https://www.linkedin.com/in/vivek-dhiman-159a48254/",
        twitter: "https://x.com/VivekDh8882",
      },
      {
        name: "Jayant Joshi",
        role: "Operations Lead",
        image: "/images/hackmol/7/team/jayant.webp",
        linkedin: "https://www.linkedin.com/in/jayant-joshi-642a79305/",
        twitter: "https://x.com/JayantJoshi_",
        portfolio: "https://jayantjoshi.netlify.app/",
      },
      {
        name: "Ayush Soni",
        role: "Marketing Lead",
        image: "/images/hackmol/7/team/ayush.webp",
        linkedin: "https://www.linkedin.com/in/ayush-soni04/",
        twitter: "https://x.com/zoomba3421",
        portfolio: "https://ayushdesign.in/",
      },
    ],
    color: "blue",
  },
  {
    id: "hackmol-6",
    slug: "6",
    title: "HackMOL 6.0",
    year: 2025,
    date: "10–11 April 2025",
    theme: "Hack the Realms",
    summary:
      "An onsite hackathon at NIT Jalandhar, organised with IOTA, the campus media cell.",
    place: "NIT Jalandhar",
    cover: {
      src: "/images/hackmol/6/cover.webp",
      alt: "HackMOL 6.0 Devfolio cover with the dates 10–11 April 2025",
    },
    group: {
      src: "/images/hackmol/6/group.webp",
      alt: "HackMOL 6.0 participants gathered outside a campus building with GDSC NITJ letters",
    },
    website: { label: "v6.hackmol.com", url: "https://v6.hackmol.com" },
    devfolio: { label: "Devfolio", url: "https://hackmol-6.devfolio.co/" },
    team: [
      {
        name: "Gaurav Upadhyay",
        role: "Organizer",
        image: "/images/alumni/2026/gaurav.webp",
        linkedin: "https://www.linkedin.com/in/igauravupadhyay/",
        twitter: "https://x.com/itzzgaurav7",
        portfolio: "https://gauravupadhyay.space/",
      },
      {
        name: "Saurabh Sahu",
        role: "Organizer",
        image: "/images/alumni/2026/saurabh.webp",
        linkedin: "https://www.linkedin.com/in/saurabh-sahu-010223246/",
      },
      {
        name: "Karandeep Singh",
        role: "Organizing team",
        image: "/images/alumni/2026/karandeep.webp",
        linkedin: "https://www.linkedin.com/in/karandeep-singh-710719253/",
      },
      {
        name: "Joyjeet Banerjee",
        role: "Organizing team",
        image: "/images/alumni/2026/joyjeet.webp",
        linkedin: "https://www.linkedin.com/in/joyjeet-banerjee-075420253/",
      },
      {
        name: "Himanshu Dania",
        role: "Organizing team",
        image: "/images/alumni/2026/himanshu.webp",
        linkedin: "https://www.linkedin.com/in/himanshu-dania-aa4643236/",
      },
      {
        name: "Deepak Kumar",
        role: "Organizing team",
        image: "/images/alumni/2026/deepak.webp",
        linkedin: "https://www.linkedin.com/in/deepakkumar-dev/",
        twitter: "https://x.com/what_deepak_",
        portfolio: "https://whatdeepak.vercel.app/",
      },
      {
        name: "Jitesh Bansal",
        role: "Organizing team",
        linkedin: "https://www.linkedin.com/in/jitesh-bansal-65484a25b/",
      },
      {
        name: "Arnav Anand",
        role: "Organizing team",
        image: "/images/alumni/2026/arnav.webp",
        linkedin: "https://www.linkedin.com/in/arnav-anand2/",
        twitter: "https://x.com/thisis_arnav",
        portfolio: "https://capy-on-caffeine.vercel.app/",
      },
    ],
    color: "red",
  },
  {
    id: "hackmol-5",
    slug: "5",
    title: "HackMOL 5.0",
    year: 2024,
    date: "24–25 February 2024",
    theme: "Think outside the box, hack inside it",
    summary:
      "A hybrid edition. Teams submitted ideas online, then the finale ran on campus.",
    place: "NIT Jalandhar",
    cover: {
      src: "/images/hackmol/5/cover.webp",
      alt: "HackMOL 5.0 Devfolio cover",
    },
    group: {
      src: "/images/hackmol/5/group.webp",
      alt: "HackMOL 5.0 participants standing on stage in front of a GDSC NITJ sign",
    },
    website: { label: "v5.hackmol.com", url: "https://v5.hackmol.com" },
    devfolio: { label: "Devfolio", url: "https://hackmol-5.devfolio.co/" },
    team: [
      {
        name: "Abhishek Bharti",
        role: "GDSC Lead",
        linkedin: "https://www.linkedin.com/in/abhishek-bharti09/",
      },
    ],
    color: "green",
  },
  {
    id: "hackmol-4",
    slug: "4",
    title: "HackMOL 4.0",
    year: 2023,
    date: "25–26 February 2023",
    theme: "Open innovation",
    summary:
      "The first onsite finale, held as the opening event of Techniti at NIT Jalandhar.",
    place: "NIT Jalandhar",
    cover: {
      src: "/images/hackmol/4/cover.webp",
      alt: "HackMOL 4.0 Devfolio cover with the dates 25–26 February 2023",
    },
    group: {
      src: "/images/hackmol/4/group.webp",
      alt: "HackMOL 4.0 participants gathered outside a campus building beside the event banner",
      position: "center 60%",
    },
    website: { label: "v4.hackmol.com", url: "https://v4.hackmol.com" },
    devfolio: { label: "Devfolio", url: "https://hackmol-4.devfolio.co/" },
    team: [{ name: "Chirag Garg", role: "Organizer" }],
    color: "yellow",
  },
  {
    id: "hackmol-3",
    slug: "3",
    title: "HackMOL 3.0",
    year: 2022,
    date: "25–28 February 2022",
    theme: "Open innovation",
    summary:
      "A 36-hour virtual hackathon. Teams picked their own tracks and problem statements.",
    place: "Online",
    cover: {
      src: "/images/hackmol/3/cover.webp",
      alt: "HackMOL 3.0 Devfolio cover with code brackets on a dark background",
    },
    website: { label: "v3.hackmol.com", url: "https://v3.hackmol.com" },
    devfolio: { label: "Devfolio", url: "https://hackmol3.devfolio.co/" },
    team: [
      {
        name: "Anubhav Gupta",
        role: "Lead Organizer",
        image: "/images/hackmol/3/team/anubhav.webp",
        linkedin: "https://www.linkedin.com/in/anubhav-gupta-6b87711b0/",
        twitter: "https://x.com/GuptaAnubhav12",
      },
      {
        name: "Amritpal Singh",
        role: "Co-Organizer",
        image: "/images/hackmol/3/team/amritpal.webp",
        linkedin: "https://www.linkedin.com/in/amritpal-singh-a80431191/",
      },
      {
        name: "Naaz",
        role: "Co-Organizer",
        image: "/images/hackmol/3/team/naaz.webp",
        linkedin: "https://www.linkedin.com/in/naazk3/",
      },
      {
        name: "Anmol Virdi",
        role: "Co-Organizer",
        image: "/images/hackmol/3/team/anmol.webp",
        linkedin: "https://www.linkedin.com/in/anmolvirdi/",
        twitter: "https://x.com/paracetanmol",
        portfolio: "https://anmolvirdi.github.io/",
      },
      {
        name: "Shikhar Srivastava",
        role: "Co-Organizer",
        image: "/images/hackmol/3/team/shikhar.webp",
        linkedin: "https://www.linkedin.com/in/shikhar236/",
      },
      {
        name: "Akshat Joshi",
        role: "Co-Organizer",
        image: "/images/hackmol/3/team/akshat.webp",
        linkedin: "https://www.linkedin.com/in/akshat-joshi-6502871aa/",
        twitter: "https://x.com/AkshatJ48472617",
      },
      {
        name: "Nandini Jaryal",
        role: "Organizing team",
        image: "/images/hackmol/3/team/nandini.webp",
        linkedin: "https://www.linkedin.com/in/nandinijaryal/",
        twitter: "https://x.com/enjaexoxo",
        portfolio: "https://enjae.netlify.app/",
      },
      {
        name: "Chirag Gupta",
        role: "Organizer",
        linkedin: "https://www.linkedin.com/in/chirag-gupta-2101/",
      },
    ],
    color: "blue",
  },
  {
    id: "hackmol-2",
    slug: "2",
    title: "HackMOL 2.0",
    year: 2021,
    date: "29–31 January 2021",
    theme: "Open innovation",
    summary: "A 36-hour virtual hackathon, run online during the pandemic.",
    place: "Online",
    cover: {
      src: "/images/hackmol/2/cover.webp",
      alt: "HackMOL 2.0 Devfolio cover with the dates 29th–31st January 2021",
    },
    group: {
      src: "/images/hackmol/2/group.webp",
      alt: "The HackMOL 2.0 organizing team seated together on campus",
    },
    devfolio: { label: "Devfolio", url: "https://hackmol.devfolio.co/" },
    team: [
      {
        name: "Arsh Goyal",
        role: "Lead Organizer",
        image: "/images/hackmol/2/team/arsh.webp",
        linkedin: "https://www.linkedin.com/in/arshgoyal/",
        twitter: "https://x.com/arsh_goyal",
      },
      {
        name: "Harsh Badhai",
        role: "Co-Organizer",
        image: "/images/hackmol/2/team/harsh.webp",
        linkedin: "https://www.linkedin.com/in/harshbadhai",
        twitter: "https://x.com/harshbadhai28",
      },
      {
        name: "Lakshay Singhal",
        role: "Co-Organizer",
        image: "/images/hackmol/2/team/lakshay.webp",
        linkedin: "https://www.linkedin.com/in/lakshaysinghal08/",
        twitter: "https://x.com/lakshay_08",
      },
      {
        name: "Pawan Kholiya",
        role: "Co-Organizer",
        image: "/images/hackmol/2/team/pawan.webp",
        linkedin: "https://www.linkedin.com/in/pawan-kholiya/",
        twitter: "https://x.com/PKholiy",
      },
      {
        name: "Pradyumn Gupta",
        role: "Co-Organizer",
        image: "/images/hackmol/2/team/pradyumn.webp",
        linkedin: "https://www.linkedin.com/in/pradyumngupta/",
        twitter: "https://x.com/mr_pradyumn",
      },
      {
        name: "Adamya Mishra",
        role: "Organizing team",
        linkedin: "https://www.linkedin.com/in/adamya-mishra-810508194/",
        twitter: "https://x.com/AdamyaMishra",
      },
    ],
    color: "green",
  },
  {
    id: "hackmol-1",
    slug: "1",
    title: "HackMOL 1.0",
    year: 2020,
    summary: "The first HackMOL, held in 2020.",
    team: [],
    color: "yellow",
  },
];
