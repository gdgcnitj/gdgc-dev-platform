import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  CalendarDays,
  Github,
  Instagram,
  Linkedin,
  Youtube,
} from "lucide-react";
import logo from "@/app/assets/navbarLogo.svg";
import { socialLinks } from "@/lib/content/home";

const footerGroups = [
  {
    title: "Explore",
    links: [
      { label: "Events", href: "/events" },
      { label: "Domains & leads", href: "/#departments" },
      { label: "Faculty coordinators", href: "/#faculty" },
      { label: "Gallery", href: "/#gallery" },
      { label: "Common questions", href: "/#questions" },
    ],
  },
  {
    title: "Community",
    links: [
      { label: "Alumni", href: "/alumni" },
      { label: "GDG chapter page", href: socialLinks.chapter },
      { label: "dsc@nitj.ac.in", href: socialLinks.email },
    ],
  },
];

const joinRoutes = [
  {
    title: "Come to an event",
    description: "See what we have run so far and what is coming up.",
    action: "Browse events",
    href: "/events",
    icon: CalendarDays,
    tone: "blue",
  },
  {
    title: "Build with us",
    description: "Read our code and suggest changes, including to this website.",
    action: "Open GitHub",
    href: socialLinks.github,
    icon: Github,
    tone: "green",
  },
  {
    title: "Message the team",
    description: "Ask about domains, inductions, or anything else.",
    action: "Open Instagram",
    href: socialLinks.instagram,
    icon: Instagram,
    tone: "yellow",
  },
];

function JoinInvitation() {
  return (
    <section
      id="join"
      className="club-footer-invitation"
      aria-labelledby="join-title"
      data-reveal
    >
      <h2 id="join-title">Join the community.</h2>
      <ul className="club-join-routes">
        {joinRoutes.map(({ title, description, action, href, icon: Icon, tone }) => {
          const external = href.startsWith("http");
          const Arrow = external ? ArrowUpRight : ArrowRight;
          return (
            <li key={title}>
              <Link
                href={href}
                className="club-join-route"
                data-tone={tone}
                target={external ? "_blank" : undefined}
                rel={external ? "noreferrer" : undefined}
              >
                <span className="club-join-icon">
                  <Icon size={22} aria-hidden="true" />
                </span>
                <span className="club-join-copy">
                  <strong>{title}</strong>
                  <span>{description}</span>
                </span>
                <span className="club-join-action">
                  {action}
                  <Arrow className="club-action-arrow" size={16} aria-hidden="true" />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** The homepage adds the invitation. Other pages use the short footer. */
export function HomeFooter({ invitation = false }: { invitation?: boolean }) {
  return (
    <div className="club-footer-shell">
      <footer className="club-footer">
        <div className="club-container">
          {invitation && <JoinInvitation />}
          <div className="club-footer-content">
            <div className="club-footer-identity">
              <Link href="/" className="club-brand">
                <Image src={logo} alt="" width={38} height={30} />
                <span>GDGC NITJ</span>
              </Link>
              <p>The student developer community at NIT Jalandhar.</p>
              <div className="club-footer-socials" aria-label="Community channels">
                <a href={socialLinks.instagram} aria-label="Instagram" target="_blank" rel="noreferrer">
                  <Instagram size={20} aria-hidden="true" />
                </a>
                <a href={socialLinks.linkedin} aria-label="LinkedIn" target="_blank" rel="noreferrer">
                  <Linkedin size={20} aria-hidden="true" />
                </a>
                <a href={socialLinks.youtube} aria-label="YouTube" target="_blank" rel="noreferrer">
                  <Youtube size={20} aria-hidden="true" />
                </a>
                <a href={socialLinks.github} aria-label="GitHub" target="_blank" rel="noreferrer">
                  <Github size={20} aria-hidden="true" />
                </a>
              </div>
            </div>
            <nav className="club-footer-links" aria-label="Footer">
              {footerGroups.map((group) => (
                <div key={group.title}>
                  <h3>{group.title}</h3>
                  <ul>
                    {group.links.map((link) => (
                      <li key={link.href}>
                        {link.href.startsWith("/") || link.href.startsWith("#") ? (
                          <Link href={link.href}>{link.label}</Link>
                        ) : (
                          <a href={link.href} target={link.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer">
                            {link.label}
                          </a>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
          </div>
          <div className="club-footer-bottom">
            <p>© {new Date().getFullYear()} GDG on Campus · NIT Jalandhar</p>
            <Link href="#main-content">
              Back to top <ArrowUp className="club-action-arrow club-arrow-up" size={14} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
