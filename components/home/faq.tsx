import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Minus, Plus } from "lucide-react";
import { commonQuestions, socialLinks } from "@/lib/content/home";
import { FaqAccordion } from "@/components/home/faq-accordion";

function AnswerLink({ label, href }: { label: string; href: string }) {
  const external = href.startsWith("http");
  const Arrow = external ? ArrowUpRight : ArrowRight;
  return (
    <Link
      className="club-text-link"
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noreferrer" : undefined}
    >
      {label} <Arrow className="club-action-arrow" size={16} aria-hidden="true" />
    </Link>
  );
}

export function HomeFaq() {
  return (
    <section
      id="questions"
      className="club-field club-field-soft"
      aria-labelledby="questions-title"
    >
      <div className="club-section club-container club-questions">
        <div className="club-questions-heading" data-reveal>
          <h2 id="questions-title">Common questions.</h2>
          <p>Joining the chapter, choosing a domain, and taking part.</p>
          <a
            className="club-text-link"
            href={socialLinks.instagram}
            target="_blank"
            rel="noreferrer"
          >
            Ask something else <ArrowUpRight className="club-action-arrow" size={16} aria-hidden="true" />
          </a>
          <Image
            src="/images/illustrations/faq.webp"
            alt=""
            width={1400}
            height={1050}
            sizes="(max-width: 900px) 320px, 420px"
            className="club-questions-art"
          />
        </div>
        <FaqAccordion>
          {commonQuestions.map((item, index) => (
            <details key={item.question} name="club-questions" open={index === 0}>
              <summary>
                {item.question}
                <span className="club-faq-toggle" aria-hidden="true">
                  <Plus className="club-faq-plus" size={18} />
                  <Minus className="club-faq-minus" size={18} />
                </span>
              </summary>
              <div className="club-faq-answer">
                <p>{item.answer}</p>
                {item.link && <AnswerLink {...item.link} />}
              </div>
            </details>
          ))}
        </FaqAccordion>
      </div>
    </section>
  );
}
