"use client";

import Image from "next/image";
import { useState } from "react";
import { Search, Users } from "lucide-react";
import { MediaFrame } from "@/components/home/media-frame";
import { ProfileLinks } from "@/components/home/profile-links";
import { SectionHeading } from "@/components/home/section-heading";
import { alumniByBatch, alumniStory, type Alumnus } from "@/lib/content/alumni";
import { companies, companyById, type Company } from "@/lib/content/companies";
import { departments } from "@/lib/content/home";

const fields = ["blue", "green", "yellow"] as const;
const groups = alumniByBatch();

function departmentOf(person: Alumnus) {
  return departments.find((item) => item.id === person.department);
}

function companyIds(person: Alumnus) {
  return [person.current?.companyId, ...(person.previous ?? []).map((item) => item.companyId)].filter(
    (id): id is string => Boolean(id),
  );
}

function matches(person: Alumnus, query: string) {
  const department = departmentOf(person);
  const companyNames = companyIds(person).map((id) => companyById(id)?.name);
  return [person.name, person.role, person.session, department?.title, person.nowAt, person.current?.title, String(person.batch), ...companyNames]
    .some((value) => value?.toLowerCase().includes(query));
}

function CompanyMark({
  company,
  size = 28,
  fill = false,
}: {
  company: Company;
  size?: number;
  fill?: boolean;
}) {
  if (company.logo) {
    return fill ? (
      <Image src={company.logo} alt="" fill sizes={`${size}px`} />
    ) : (
      <Image src={company.logo} alt="" width={size} height={size} />
    );
  }
  return <span aria-hidden="true">{company.name.slice(0, 1)}</span>;
}

function employmentTip(kind: "current" | "previous", company: Company, title?: string) {
  const place = kind === "current" ? `Now at ${company.name}` : `Previously at ${company.name}`;
  return title ? `${place} · ${title}` : place;
}

function CompanyBadge({
  company,
  title,
  kind,
}: {
  company: Company;
  title?: string;
  kind: "current" | "previous";
}) {
  const tip = employmentTip(kind, company, title);
  return (
    <span
      className="club-alumni-work-icon"
      data-kind={kind}
      data-tip={tip}
      title={tip}
      tabIndex={0}
      aria-label={tip}
    >
      <span className="club-alumni-work-logo">
        <CompanyMark company={company} size={40} fill />
      </span>
    </span>
  );
}

function AlumniCard({ person, companyId }: { person: Alumnus; companyId?: string }) {
  const department = departmentOf(person);
  const Icon = department?.icon ?? Users;
  const role = person.role ?? department?.title;
  const current = person.current ? companyById(person.current.companyId) : undefined;
  const previous = (person.previous ?? []).flatMap((item) => {
    const company = companyById(item.companyId);
    return company ? [{ company, title: item.title }] : [];
  });
  const selected = companyId ? companyById(companyId) : undefined;
  const atSelected = selected
    ? person.current?.companyId === selected.id
      ? "Currently here"
      : person.previous?.some((item) => item.companyId === selected.id)
        ? "Previously here"
        : undefined
    : undefined;

  return (
    <article
      className="club-department-card club-alumni-card"
      data-tone={department?.color ?? "blue"}
      data-reveal="card"
    >
      <MediaFrame
        src={person.image}
        alt={person.name}
        label="Portrait coming soon"
        initials={person.initials}
        showLabel={false}
        className={`club-lead-photo club-alumni-photo${person.imageFit === "contain" ? " club-alumni-slide" : ""}`}
        sizes="(max-width: 1024px) 50vw, 33vw"
      />
      <div className="club-lead-copy">
        <h3 className={person.pending ? "club-alumni-pending" : undefined}>{person.name}</h3>
        <p className={`club-department-label${role ? "" : " club-alumni-pending"}`}>
          <Icon size={17} aria-hidden="true" />
          <span>
            {role ?? "Role coming soon"}
            {person.session && <span className="club-alumni-session">, {person.session}</span>}
          </span>
        </p>
        {(current || previous.length > 0) && (
          <div className="club-alumni-work" aria-label={`${person.name} companies`}>
            {current && <CompanyBadge company={current} title={person.current?.title} kind="current" />}
            {previous.map((item) => (
              <CompanyBadge
                key={`${person.id}-${item.company.id}`}
                company={item.company}
                title={item.title}
                kind="previous"
              />
            ))}
          </div>
        )}
        {atSelected && <p className="club-alumni-company-status">{atSelected}</p>}
        <ProfileLinks name={person.name} links={person.links} />
      </div>
    </article>
  );
}

const companyChoices = companies
  .map((company) => ({
    company,
    count: groups.reduce(
      (total, group) => total + group.people.filter((person) => companyIds(person).includes(company.id)).length,
      0,
    ),
  }))
  .filter((item) => item.count)
  .sort((a, b) => b.count - a.count || a.company.name.localeCompare(b.company.name));

export function AlumniDirectory() {
  const [query, setQuery] = useState("");
  const [companyId, setCompanyId] = useState("all");
  const search = query.trim().toLowerCase();
  const filtering = Boolean(search) || companyId !== "all";
  const results = groups
    .map((group) => ({
      ...group,
      people: group.people.filter((person) => {
        if (person.pending) return false;
        if (search && !matches(person, search)) return false;
        if (companyId !== "all" && !companyIds(person).includes(companyId)) return false;
        return true;
      }),
    }))
    .filter((group) => group.people.length);

  return (
    <>
      <section className="club-hero-field" aria-labelledby="alumni-title">
        <div className="club-container club-alumni-hero">
          <div className="club-alumni-copy">
            <h1 id="alumni-title">
              The people who <span>built this.</span>
            </h1>
            <p className="club-hero-description">
              Past teams of the chapter: what they built here, from the first DSC batch onward.
            </p>
            <div className="club-alumni-tools">
              <label className="club-alumni-search">
                <Search size={18} aria-hidden="true" />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search by name, domain, or company"
                  aria-label="Search alumni"
                />
              </label>
              <div className="club-alumni-companies">
                <div className="club-alumni-company-list" role="group" aria-label="Filter by company">
                  <button
                    type="button"
                    aria-pressed={companyId === "all"}
                    onClick={() => setCompanyId("all")}
                  >
                    All companies
                  </button>
                  {companyChoices.map(({ company, count }) => (
                    <button
                      key={company.id}
                      type="button"
                      aria-pressed={companyId === company.id}
                      onClick={() => setCompanyId(company.id)}
                    >
                      <CompanyMark company={company} />
                      <span>{company.name}</span>
                      <span className="club-alumni-company-count">{count}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <Image
            src="/images/illustrations/alumni-hero.webp"
            alt=""
            width={1400}
            height={1050}
            sizes="(max-width: 900px) 80vw, 480px"
            className="club-alumni-art"
            priority
          />
        </div>
      </section>
      {!filtering && (
        <section className="club-field club-field-soft club-field-slant" aria-labelledby="alumni-story-title">
          <div className="club-container club-section">
            <SectionHeading id="alumni-story-title" title={alumniStory.title} />
            <div className="club-title-card club-alumni-story">
              {alumniStory.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              <p>
                <a href={alumniStory.source.href} rel="noreferrer" target="_blank">
                  {alumniStory.source.label}
                </a>
              </p>
            </div>
          </div>
        </section>
      )}
      {results.length ? (
        results.map(({ batch, people }, index) => (
          <section
            key={batch}
            id={`class-of-${batch}`}
            className={`club-field club-field-${fields[index % fields.length]}${index || !filtering ? " club-field-slant" : ""}`}
            aria-labelledby={`class-of-${batch}-title`}
          >
            <div className="club-container club-section">
              <SectionHeading id={`class-of-${batch}-title`} title={`Class of ${batch}.`}>
                <p className="club-field-note">
                  {people.length} {people.length === 1 ? "person" : "people"}
                </p>
              </SectionHeading>
              <div className="club-department-grid club-alumni-grid">
                {people.map((person) => (
                  <AlumniCard key={person.id} person={person} companyId={companyId === "all" ? undefined : companyId} />
                ))}
              </div>
            </div>
          </section>
        ))
      ) : (
        <section className="club-field club-field-soft">
          <div className="club-container club-section">
            <p className="club-title-card club-alumni-empty" role="status">
              No alumni match
              {query.trim() ? ` “${query.trim()}”` : ""}
              {companyId !== "all" ? ` at ${companyById(companyId)?.name ?? "that company"}` : ""}
              .
            </p>
          </div>
        </section>
      )}
    </>
  );
}
