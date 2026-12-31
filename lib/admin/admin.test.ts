import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { readAdminConfig } from "./config";
import { accessNotes } from "./access-notes";
import { entriesCsv, groupEntries } from "./entries";
import { getGithubProfile, getMembership, getOwnTeams, listMembers } from "./github";
import {
  can,
  canChangeGrant,
  canOpen,
  limitEntry,
  type Column,
  type Entry,
  type Grant,
  type HeldGrant,
} from "./permissions";
import { selectEntries } from "./select-entries";

const env = {
  DATABASE_URL: "postgresql://localhost/test",
  ADMIN_AUTH_SECRET: "s".repeat(32),
  ADMIN_GITHUB_CLIENT_ID: "id",
  ADMIN_GITHUB_CLIENT_SECRET: "secret",
  ADMIN_OWNER_GITHUB_IDS: "11, 22",
};
const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});
const answer = (status: number, body: unknown = {}) => {
  globalThis.fetch = async () => Response.json(body, { status });
};

test("the panel stays closed unless every setting is present and valid", () => {
  assert.deepEqual([...readAdminConfig(env)!.ownerIds], ["11", "22"]);
  for (const name of Object.keys(env))
    assert.equal(readAdminConfig({ ...env, [name]: undefined }), undefined, name);
  assert.equal(readAdminConfig({ ...env, ADMIN_AUTH_SECRET: "short" }), undefined);
  for (const ids of [",", "RishiAhuja", "11,name", "0", "1 2"])
    assert.equal(readAdminConfig({ ...env, ADMIN_OWNER_GITHUB_IDS: ids }), undefined, ids);
});

test("only an active membership counts, and an unclear answer is never a yes", async () => {
  answer(200, { state: "active" });
  assert.equal(await getMembership("t"), "member");
  answer(200, { state: "pending" });
  assert.equal(await getMembership("t"), "not-member");
  answer(200, {});
  assert.equal(await getMembership("t"), "not-member");
  for (const status of [401, 404]) {
    answer(status);
    assert.equal(await getMembership("t"), "not-member");
  }
  answer(403, { state: "active" });
  assert.equal(await getMembership("t"), "not-installed");
  globalThis.fetch = async () =>
    new Response(null, { status: 403, headers: { "x-ratelimit-remaining": "0" } });
  assert.equal(await getMembership("t"), "unknown");
  for (const status of [429, 500]) {
    answer(status, { state: "active" });
    assert.equal(await getMembership("t"), "unknown");
  }
  globalThis.fetch = async () => {
    throw new Error("offline");
  };
  assert.equal(await getMembership("t"), "unknown");
  assert.equal(await getGithubProfile("t"), undefined);
});

test("a profile needs a real account number", async () => {
  answer(200, { id: 11, login: "one" });
  assert.deepEqual(await getGithubProfile("t"), { id: "11", login: "one" });
  for (const body of [{ id: "11", login: "one" }, { login: "one" }, { id: 11 }]) {
    answer(200, body);
    assert.equal(await getGithubProfile("t"), undefined);
  }
});

test("only this organization's teams count, and a partial list is not used", async () => {
  answer(200, [
    { id: 1, slug: "ai-ml", name: "AI/ML", organization: { login: "gdgcnitj" } },
    { id: 2, slug: "ai-ml", name: "AI/ML", organization: { login: "elsewhere" } },
    { id: 3, slug: "ai-ml", name: "AI/ML" },
  ]);
  assert.deepEqual(await getOwnTeams("t"), [{ id: "1", slug: "ai-ml", name: "AI/ML" }]);
  const page = Array.from({ length: 100 }, (_, id) => ({ id, login: `m${id}` }));
  let last = Response.json([{ id: 100, login: "m100" }]);
  globalThis.fetch = async (url) => (String(url).endsWith("&page=1") ? Response.json(page) : last);
  assert.equal((await listMembers("t"))?.length, 101);
  last = new Response(null, { status: 500 });
  assert.equal(await listMembers("t"), undefined);
});

const grant = (changes: Partial<Grant> = {}): Grant => ({
  role: "view",
  collectionId: null,
  sectionId: null,
  sensitive: false,
  ...changes,
});
const person = (...grants: Grant[]) => ({ owner: false, grants });

test("a grant covers its own scope and role, and nothing wider", () => {
  const request = { collectionId: "winterfest-2027", sectionId: "ai", role: "view" } as const;
  assert.equal(can(person(), request), false);
  assert.equal(can({ owner: true, grants: [] }, { ...request, role: "owner" }), true);

  // One domain in every form, including forms that do not exist yet.
  const aiLead = person(grant({ sectionId: "ai", role: "download" }));
  assert.equal(can(aiLead, request), true);
  assert.equal(can(aiLead, { ...request, collectionId: "inductions-2028" }), true);
  assert.equal(can(aiLead, { ...request, sectionId: "web" }), false);
  assert.equal(can(aiLead, { ...request, sectionId: null }), false);
  assert.equal(can(aiLead, { ...request, role: "manager" }), false);

  const oneForm = person(grant({ collectionId: "winterfest-2027" }));
  assert.equal(can(oneForm, { ...request, sectionId: null }), true);
  assert.equal(can(oneForm, { ...request, collectionId: "inductions-2026" }), false);
  assert.equal(can(oneForm, { ...request, collectionId: null, sectionId: null }), false);

  // Two grants do not combine into a download that includes phone numbers.
  const split = person(grant({ sensitive: true }), grant({ role: "download" }));
  assert.equal(can(split, { ...request, sensitive: true }), true);
  assert.equal(can(split, { ...request, role: "download" }), true);
  assert.equal(can(split, { ...request, role: "download", sensitive: true }), false);
});

test("people are told what they were given, and by whom", () => {
  const titles = new Map([["winterfest-2027", "WinterFest 2027"]]);
  const say = (changes: Partial<HeldGrant>, owner = false) =>
    accessNotes(
      {
        owner,
        grants: [
          {
            ...grant(),
            id: "1",
            subjectType: "person",
            subjectName: "junior",
            createdBy: "RishiAhuja",
            expiresAt: null,
            ...changes,
          },
        ],
      },
      titles,
    ).map(({ who, thing, by, detail }) => `${who} ${thing} by ${by}. ${detail}`)[0];

  assert.equal(
    say({ collectionId: "winterfest-2027", sectionId: "ai" }),
    "You've been granted access to AI entries in WinterFest 2027 by RishiAhuja. You can view entries.",
  );
  assert.equal(
    say({
      role: "download",
      sensitive: true,
      collectionId: "winterfest-2027",
      expiresAt: new Date("2027-01-30T23:59:59+05:30"),
    }),
    "You've been granted access to WinterFest 2027 by RishiAhuja. You can view and download entries. This includes phone numbers and gender. This access ends after 30 Jan 2027.",
  );
  assert.equal(
    say({ role: "manager", subjectType: "team", subjectName: "AI/ML", sectionId: "ai" }),
    "Your AI/ML team has been granted access to AI entries in all forms by RishiAhuja. You can view and download entries, and give others access to them.",
  );
  assert.match(say({ subjectType: "everyone" }), /^All members have been granted access to all forms by /);
  // A form that was removed later still has a line.
  assert.match(say({ collectionId: "gone" }), /access to gone by /);
  assert.equal(
    say({ role: "owner" }, true),
    "You've been made an owner by RishiAhuja. You can see and change everything here.",
  );
  assert.equal(say({}, true), undefined);
});

test("managers pass on only viewing and downloading, inside their scope", () => {
  const manager = person(grant({ role: "manager", sectionId: "ai" }));
  const give = (changes: Partial<Parameters<typeof canChangeGrant>[1]>) =>
    canChangeGrant(manager, {
      ...grant({ sectionId: "ai" }),
      subjectType: "person",
      ...changes,
    });
  assert.equal(give({}), true);
  assert.equal(give({ role: "download", collectionId: "winterfest-2027", subjectType: "team" }), true);
  assert.equal(give({ role: "manager" }), false);
  assert.equal(give({ role: "owner" }), false);
  assert.equal(give({ sensitive: true }), false);
  assert.equal(give({ sectionId: null }), false);
  assert.equal(give({ sectionId: "web" }), false);
  assert.equal(give({ subjectType: "everyone" }), false);
  assert.equal(
    canChangeGrant(person(grant({ role: "download" })), { ...grant(), subjectType: "person" }),
    false,
  );
});

const columns: Column[] = [
  { id: "name", label: "Name", list: true },
  { id: "rollNumber", label: "Roll number", list: true },
  { id: "phone", label: "Phone", sensitive: true },
];
const entry = (id: string, sections: string[], values = {}, submittedAt = `2026-12-31T1${id}:00:00.000Z`): Entry => ({
  id,
  sections,
  submittedAt,
  values: { name: `Student ${id}`, rollNumber: id, phone: "9999999999", ...values },
});

test("an entry shows only the domains and columns a person may see", () => {
  const see = (grants: Grant[], sections = ["ai", "web"], role: "view" | "download" = "view") =>
    limitEntry(person(...grants), "form", columns, entry("1", sections), role);
  assert.equal(see([]), undefined);
  assert.equal(see([grant({ sectionId: "cp" })]), undefined);
  assert.equal(see([grant({ sectionId: "ai" })], []), undefined);
  assert.deepEqual(see([grant({ sectionId: "ai" })]), {
    ...entry("1", ["ai"]),
    values: { name: "Student 1", rollNumber: "1" },
  });
  assert.equal(see([grant({ sectionId: "ai" })], ["ai"], "download"), undefined);
  assert.ok("phone" in see([grant({ sensitive: true })])!.values);
  // Phone access in one domain does not reach a student who is only in another.
  const mixed = [grant({ sectionId: "ai", sensitive: true }), grant({ sectionId: "web" })];
  assert.ok("phone" in see(mixed, ["ai"])!.values);
  assert.ok(!("phone" in see(mixed, ["web"])!.values));

  const form = { id: "form", sections: [{ id: "ai" }] };
  assert.equal(canOpen(person(grant({ sectionId: "ai" })), form), true);
  assert.equal(canOpen(person(grant({ sectionId: "web" })), form), false);
  assert.equal(canOpen(person(grant()), { id: "other", sections: [] }), true);
});

test("lists group, filter, and export safely", () => {
  const grouped = groupEntries(
    [entry("1", ["web"]), entry("2", ["ai"]), entry("3", ["ai"], { rollNumber: "1", name: "Renamed" })],
    "rollNumber",
  );
  assert.deepEqual(grouped.map(({ values, sections }) => [values.name, sections]), [
    ["Renamed", ["web", "ai"]],
    ["Student 2", ["ai"]],
  ]);
  const listed = grouped.map((item) => ({ ...item, submittedLabel: "" }));
  const pick = (options: Partial<Parameters<typeof selectEntries>[1]>) =>
    selectEntries(listed, { section: "all", query: "", sort: "newest", ...options }).map(
      ({ values }) => values.name,
    );
  assert.deepEqual(pick({}), ["Renamed", "Student 2"]);
  assert.deepEqual(pick({ sort: "oldest" }), ["Student 2", "Renamed"]);
  assert.deepEqual(pick({ section: "web" }), ["Renamed"]);
  assert.deepEqual(pick({ query: " 2 STUDENT" }), ["Student 2"]);

  const collection = { columns, sections: [{ id: "ai", title: "AI" }] };
  const open = entriesCsv(collection, [entry("1", ["ai"], { name: '=cmd("x")' }, "2026-12-31T18:40:00.000Z")]);
  assert.match(open, /^\uFEFF"Name","Roll number","Phone","Domains","Submitted \(IST\)"\r\n/);
  assert.match(open, /"'=cmd\(""x""\)","1","9999999999","AI","1 Jan 2027, 00:10"/);
  const limited = limitEntry(person(grant({ role: "download" })), "form", columns, entry("1", ["ai"]), "download")!;
  assert.doesNotMatch(entriesCsv(collection, [limited]), /Phone|9999999999/);
});
