import { and, asc, count, eq, max, sql, type SQL } from "drizzle-orm";
import { appDevPrompt } from "@/lib/content/app-dev";
import { departmentCatalog, getDepartment } from "@/lib/content/departments";
import { domainEventPrograms } from "@/lib/content/domain-events";
import { getEventById } from "@/lib/content/events";
import { inductionCycles } from "@/lib/content/inductions";
import {
  appDevResponse,
  db,
  domainEventRegistration,
  eventRegistration,
  inductionSubmission,
} from "@/lib/database";
import { formatDepartmentAnswer } from "@/lib/inductions/schema";
import type { Column, Entry } from "./permissions";

export type Collection = {
  id: string;
  title: string;
  kind: string;
  sections: { id: string; title: string }[];
  columns: Column[];
  /** Joins entries of one student that differ only in their sections. */
  groupBy?: string;
  /** Leaves out long answers unless `full` is set. */
  load(options?: { full?: boolean; entryId?: string }): Promise<Entry[]>;
};
export type CollectionTotal = { entries: number; lastAt: string | null };

const departments = departmentCatalog.map(({ id, title }) => ({ id, title }));
const student: Column[] = [
  { id: "name", label: "Name", list: true },
  { id: "email", label: "Email", kind: "email", list: true },
  { id: "rollNumber", label: "Roll number", list: true },
  { id: "branch", label: "Branch", list: true },
  { id: "year", label: "Year", list: true },
];
const phone: Column = { id: "phone", label: "Phone", sensitive: true };
const eventTitle = (id: string) => getEventById(id)?.title ?? id;
const iso = (value: string) => new Date(value).toISOString();

function domainEventCollection(
  program: (typeof domainEventPrograms)[number],
): Collection {
  const table = domainEventRegistration;
  return {
    id: program.eventId,
    title: eventTitle(program.eventId),
    kind: "Workshop registrations",
    sections: program.domains.map(({ id, title }) => ({ id, title })),
    columns: student,
    groupBy: "rollNumber",
    async load({ entryId } = {}) {
      const rows = await db
        .select()
        .from(table)
        .where(
          and(
            eq(table.eventId, program.eventId),
            entryId ? eq(table.id, entryId) : undefined,
          ),
        )
        .orderBy(asc(table.createdAt), asc(table.id));
      return rows.map(({ id, domainId, createdAt, name, email, rollNumber, branch, year }) => ({
        id,
        sections: [domainId],
        submittedAt: iso(createdAt),
        values: { name, email, rollNumber, branch, year },
      }));
    },
  };
}

function inductionCollection(cycle: (typeof inductionCycles)[number]): Collection {
  const table = inductionSubmission;
  return {
    id: cycle.id,
    title: eventTitle(cycle.eventId),
    kind: "Induction applications",
    sections: cycle.departments.map(({ id }) => ({
      id,
      title: getDepartment(id)?.inductionTitle ?? id,
    })),
    columns: [
      ...student,
      { id: "preference", label: "Choice", list: true },
      phone,
      { id: "gender", label: "Gender", sensitive: true },
      { id: "linkedinUrl", label: "LinkedIn", kind: "link" },
      { id: "githubUrl", label: "GitHub", kind: "link" },
      { id: "orcidUrl", label: "ORCID", kind: "link" },
      { id: "portfolioUrl", label: "Portfolio", kind: "link" },
      { id: "otherClubs", label: "Other clubs", kind: "long" },
      { id: "whyGdgc", label: "Why GDGC", kind: "long" },
      { id: "answers", label: "Domain answers", kind: "long" },
    ],
    async load({ full, entryId } = {}) {
      const rows = await db
        .select({
          id: table.id,
          departmentId: table.departmentId,
          createdAt: table.createdAt,
          name: table.name,
          email: table.email,
          rollNumber: table.rollNumber,
          branch: table.branch,
          year: table.year,
          preference: table.preference,
          ...(full && {
            phone: table.phone,
            gender: table.gender,
            linkedinUrl: table.linkedinUrl,
            githubUrl: table.githubUrl,
            orcidUrl: table.orcidUrl,
            portfolioUrl: table.portfolioUrl,
            otherClubs: table.otherClubs,
            whyGdgc: table.whyGdgc,
            answers: table.answers,
            questionSnapshot: table.questionSnapshot,
          }),
        })
        .from(table)
        .where(
          and(eq(table.cycleId, cycle.id), entryId ? eq(table.id, entryId) : undefined),
        )
        .orderBy(asc(table.createdAt), asc(table.id));
      return rows.map((row) => ({
        id: row.id,
        sections: [row.departmentId],
        submittedAt: iso(row.createdAt),
        values: {
          name: row.name,
          email: row.email,
          rollNumber: row.rollNumber,
          branch: row.branch,
          year: row.year ?? "",
          preference: String(row.preference),
          phone: row.phone ?? "",
          gender: row.gender ?? "",
          linkedinUrl: row.linkedinUrl ?? "",
          githubUrl: row.githubUrl ?? "",
          orcidUrl: row.orcidUrl ?? "",
          portfolioUrl: row.portfolioUrl ?? "",
          otherClubs: row.otherClubs ?? "",
          whyGdgc: row.whyGdgc ?? "",
          answers: (row.questionSnapshot ?? [])
            .filter((question) => question.type !== "common")
            .map(
              (question) =>
                `${question.label}\n${formatDepartmentAnswer(row.answers?.[question.id], question)}`,
            )
            .join("\n\n"),
        },
      }));
    },
  };
}

function eventCollection(eventId: string): Collection {
  const table = eventRegistration;
  return {
    id: eventId,
    title: eventTitle(eventId),
    kind: "Event registrations",
    sections: departments,
    columns: [...student, { id: "course", label: "Course" }, phone],
    async load({ entryId } = {}) {
      const rows = await db
        .select()
        .from(table)
        .where(
          and(eq(table.eventId, eventId), entryId ? eq(table.id, entryId) : undefined),
        )
        .orderBy(asc(table.createdAt), asc(table.id));
      return rows.map((row) => ({
        id: row.id,
        sections: row.interests,
        submittedAt: iso(row.createdAt),
        values: {
          name: row.name,
          email: row.email,
          rollNumber: row.rollNumber,
          branch: row.branch,
          year: row.year,
          course: row.course,
          phone: row.phone,
        },
      }));
    },
  };
}

const appDevCollection: Collection = {
  id: "mobile26",
  title: "App development ideas",
  kind: "Form responses",
  sections: departments.filter(({ id }) => id === "mobile"),
  columns: [
    { id: "name", label: "Name", list: true },
    { id: "branch", label: "Branch", list: true },
    { id: "answer", label: appDevPrompt, kind: "long" },
  ],
  async load({ entryId } = {}) {
    const rows = await db
      .select()
      .from(appDevResponse)
      .where(entryId ? eq(appDevResponse.id, entryId) : undefined)
      .orderBy(asc(appDevResponse.createdAt), asc(appDevResponse.id));
    return rows.map(({ id, name, branch, answer, createdAt }) => ({
      id,
      sections: ["mobile"],
      submittedAt: iso(createdAt),
      values: { name, branch, answer },
    }));
  },
};

/**
 * Every form the site stores. Workshop events and induction cycles come from their content
 * files. Event registrations come from the database, so an event that is later edited or
 * removed keeps its list.
 */
export async function listCollections() {
  const totals = new Map<string, CollectionTotal>();
  const add = (rows: { id: string; entries: number; lastAt: string | null }[]) => {
    for (const { id, entries, lastAt } of rows)
      totals.set(id, { entries, lastAt: lastAt && iso(lastAt) });
  };
  const [events, workshops, inductions, appDev] = await Promise.all([
    db
      .select({
        id: eventRegistration.eventId,
        entries: count(),
        lastAt: max(eventRegistration.createdAt),
      })
      .from(eventRegistration)
      .groupBy(eventRegistration.eventId),
    db
      .select({
        id: domainEventRegistration.eventId,
        entries: sql<number>`count(distinct ${domainEventRegistration.rollNumber})::int`,
        lastAt: max(domainEventRegistration.createdAt),
      })
      .from(domainEventRegistration)
      .groupBy(domainEventRegistration.eventId),
    db
      .select({
        id: inductionSubmission.cycleId,
        entries: count(),
        lastAt: max(inductionSubmission.createdAt),
      })
      .from(inductionSubmission)
      .groupBy(inductionSubmission.cycleId),
    db
      .select({
        id: sql<string>`${appDevCollection.id}` as SQL<string>,
        entries: count(),
        lastAt: max(appDevResponse.createdAt),
      })
      .from(appDevResponse),
  ]);
  const collections = [
    ...domainEventPrograms.map(domainEventCollection),
    ...inductionCycles.map(inductionCollection),
    appDevCollection,
  ];
  const known = new Set(collections.map(({ id }) => id));
  for (const { id } of events)
    if (!known.has(id)) collections.push(eventCollection(id));
  add(events.filter(({ id }) => !known.has(id)));
  add(workshops);
  add(inductions);
  add(appDev);
  return collections
    .map((collection) => ({
      collection,
      total: totals.get(collection.id) ?? { entries: 0, lastAt: null },
    }))
    .sort((a, b) => (b.total.lastAt ?? "").localeCompare(a.total.lastAt ?? ""));
}

export async function getCollection(id: string) {
  return (await listCollections()).find(({ collection }) => collection.id === id)
    ?.collection;
}
