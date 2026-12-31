import assert from "node:assert/strict";
import { test } from "node:test";
import { eq, like } from "drizzle-orm";

test(
  "members sign in with GitHub and see only what they were given",
  {
    skip:
      !process.env.ADMIN_TEST_DATABASE_URL &&
      "Set ADMIN_TEST_DATABASE_URL to an isolated test database",
  },
  async (t) => {
    const url = process.env.ADMIN_TEST_DATABASE_URL!;
    assert.match(new URL(url).pathname, /(?:_test|_ci)$/u, "Use a test/CI database");
    const site = "http://localhost:3000";
    Object.assign(process.env, {
      DATABASE_URL: url,
      ADMIN_URL: site,
      ADMIN_AUTH_SECRET: "test-only-secret-".repeat(3),
      ADMIN_GITHUB_CLIENT_ID: "test-client",
      ADMIN_GITHUB_CLIENT_SECRET: "test-secret",
      ADMIN_OWNER_GITHUB_IDS: "11",
    });

    // Stands in for GitHub. The code from the callback becomes the token.
    const people: Record<string, { id: number; login: string }> = {
      owner: { id: 11, login: "owner" },
      // The same username on another account must not become an owner.
      namesake: { id: 99, login: "owner" },
      lead: { id: 22, login: "lead" },
      junior: { id: 33, login: "junior" },
    };
    const organization = { login: "gdgcnitj" };
    const aiTeam = { id: 501, slug: "ai-ml", name: "AI/ML", organization };
    const webTeam = { id: 502, slug: "webdev", name: "WebDev", organization };
    let juniorTeams = [aiTeam];
    let membership: () => Response = () => Response.json({ state: "active" });
    let membershipChecks = 0;
    t.mock.method(globalThis, "fetch", async (input: RequestInfo | URL, init?: RequestInit) => {
      const request = new Request(input, init);
      const { host, pathname } = new URL(request.url);
      if (host === "github.com" && pathname === "/login/oauth/access_token") {
        const code = new URLSearchParams(await request.text()).get("code");
        return Response.json({ access_token: `token-${code}`, token_type: "bearer" });
      }
      const person = people[(request.headers.get("authorization") ?? "").split("token-")[1]];
      if (host === "api.github.com" && pathname === "/user") return Response.json(person);
      if (host === "api.github.com" && pathname === "/user/memberships/orgs/gdgcnitj") {
        membershipChecks++;
        return membership();
      }
      if (host === "api.github.com" && pathname === "/user/teams")
        return Response.json(person.id === 33 ? juniorTeams : person.id === 99 ? [webTeam] : []);
      if (host === "api.github.com" && pathname === "/orgs/gdgcnitj/members")
        return Response.json(Object.values(people));
      if (host === "api.github.com" && pathname === "/orgs/gdgcnitj/teams")
        return Response.json([aiTeam, webTeam]);
      throw new Error(`Unexpected request to ${host}${pathname}`);
    });

    const {
      db,
      adminAccount,
      adminGrant,
      adminHistory,
      adminSession,
      adminUser,
      domainEventRegistration,
      eventRegistration,
      inductionSubmission,
    } = await import("@/lib/database");
    const { getAdminAuth } = await import("./auth");
    const { checkAdminAccess } = await import("./access");
    const { handle } = await import("./handler");
    const { changeAccess, changeSchema, readGrants } = await import("./grants");
    const { getCollection, listCollections } = await import("./collections");
    const { entryList, readEntries } = await import("./entries");
    const clear = async () => {
      await db.delete(adminUser);
      await db.delete(adminGrant);
      await db.delete(adminHistory);
      await db.delete(domainEventRegistration).where(like(domainEventRegistration.id, "admin-test-%"));
      await db.delete(eventRegistration).where(like(eventRegistration.id, "admin-test-%"));
      await db.delete(inductionSubmission).where(like(inductionSubmission.id, "admin-test-%"));
    };

    const cookiesFrom = (response: Response) =>
      response.headers
        .getSetCookie()
        .filter((cookie) => !/max-age=0/i.test(cookie))
        .map((cookie) => cookie.split(";")[0])
        .join("; ");
    const signIn = async (code: string) => {
      const start = await handle(
        new Request(`${site}/admin/auth/sign-in/social`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Origin: site },
          body: JSON.stringify({
            provider: "github",
            callbackURL: "/admin",
            errorCallbackURL: "/admin/sign-in",
          }),
        }),
      );
      assert.equal(start.status, 200);
      const authorize = new URL(((await start.json()) as { url: string }).url);
      assert.equal(authorize.host, "github.com");
      assert.equal(
        authorize.searchParams.get("redirect_uri"),
        `${site}/admin/auth/callback/github`,
      );
      const callback = `${site}/admin/auth/callback/github?code=${code}&state=${authorize.searchParams.get("state")}`;
      const cookie = cookiesFrom(start);
      return {
        callback,
        response: await handle(new Request(callback, { headers: { cookie } })),
      };
    };
    const access = (cookie: string) => checkAdminAccess(new Headers({ cookie }));

    try {
      await clear();
      assert.ok(getAdminAuth());
      assert.deepEqual(await access(""), { ok: false, reason: "signed-out" });

      // Anyone who is not confirmed as a member is told why, and nothing is stored.
      for (const [reason, answer] of [
        ["not-member", () => Response.json({ state: "pending" })],
        ["not-member", () => new Response(null, { status: 404 })],
        ["not-installed", () => new Response(null, { status: 403 })],
        ["github", () => new Response(null, { status: 503 })],
      ] as const) {
        membership = answer;
        const { response } = await signIn("owner");
        assert.equal(response.status, 302);
        assert.equal(response.headers.get("location"), `/admin/sign-in?error=${reason}`);
        assert.ok(!cookiesFrom(response).includes("session_token"));
        assert.equal((await db.select().from(adminUser)).length, 0);
        assert.equal((await db.select().from(adminAccount)).length, 0);
      }

      membership = () => Response.json({ state: "active" });
      const owner = await signIn("owner");
      assert.equal(new URL(owner.response.headers.get("location")!, site).pathname, "/admin");
      const setCookie = owner.response.headers
        .getSetCookie()
        .find((cookie) => cookie.includes("session_token"))!;
      assert.match(setCookie, /HttpOnly/i);
      assert.match(setCookie, /SameSite=Lax/i);
      assert.match(setCookie, /Path=\/admin(;|$)/i);
      const cookie = cookiesFrom(owner.response);
      const signedIn = await access(cookie);
      assert.ok(signedIn.ok && signedIn.permissions.owner && signedIn.githubId === "11");

      // The callback cannot be used twice, or without the browser that started it.
      const replay = await handle(new Request(owner.callback, { headers: { cookie } }));
      assert.ok(!cookiesFrom(replay).includes("session_token"));

      // The stored token is encrypted, and a changed cookie is refused.
      const [account] = await db.select().from(adminAccount);
      assert.equal(account.accountId, "11");
      assert.ok(account.accessToken && !account.accessToken.includes("token-owner"));
      const forged = cookie.replace(/(session_token=)./, "$1_");
      assert.equal((await access(forged)).ok, false);

      // Membership is confirmed once, then again after five minutes.
      const before = membershipChecks;
      await access(cookie);
      assert.equal(membershipChecks, before);
      t.mock.timers.enable({ apis: ["Date"], now: Date.now() + 6 * 60 * 1000 });
      membership = () => new Response(null, { status: 503 });
      assert.deepEqual(await access(cookie), { ok: false, reason: "github-unavailable" });
      membership = () => Response.json({ state: "active" });
      assert.equal((await access(cookie)).ok, true);
      t.mock.timers.tick(6 * 60 * 1000);
      membership = () => new Response(null, { status: 404 });
      assert.deepEqual(await access(cookie), { ok: false, reason: "signed-out" });
      assert.equal((await db.select().from(adminSession)).length, 0);
      membership = () => Response.json({ state: "active" });
      assert.equal((await access(cookie)).ok, false, "a removed session does not come back");
      t.mock.timers.reset();

      // Signing out ends the session on the server too.
      const again = cookiesFrom((await signIn("owner")).response);
      assert.equal((await access(again)).ok, true);
      t.mock.timers.enable({ apis: ["Date"], now: Date.now() + 9 * 60 * 60 * 1000 });
      assert.equal((await access(again)).ok, false, "sessions end after eight hours");
      t.mock.timers.reset();
      const last = cookiesFrom((await signIn("owner")).response);
      const post = (path: string, headers: Record<string, string>) =>
        handle(
          new Request(`${site}/admin/auth/${path}`, {
            method: "POST",
            headers: { "Content-Type": "application/json", cookie: last, ...headers },
            body: "{}",
          }),
        );
      assert.equal((await post("sign-out", { Origin: "https://evil.example" })).status, 403);
      assert.equal((await access(last)).ok, true);
      assert.equal((await post("sign-out", { Origin: site })).status, 200);
      assert.equal((await access(last)).ok, false);

      // Nothing else in the sign-in library is reachable.
      for (const path of ["get-access-token", "update-user", "delete-user", "sign-up/email"])
        assert.equal((await post(path, { Origin: site })).status, 404, path);

      // Roles. Each person signs in with their own GitHub account.
      const enter = async (code: string) => {
        const cookie = cookiesFrom((await signIn(code)).response);
        return async () => {
          const person = await access(cookie);
          assert.ok(person.ok);
          return person;
        };
      };
      const boss = await enter("owner");
      const lead = await enter("lead");
      const junior = await enter("junior");
      const namesake = await enter("namesake");
      for (const who of [lead, junior, namesake])
        assert.deepEqual((await who()).permissions, { owner: false, grants: [] });

      const student = {
        name: "Test Student",
        email: "admin-test@nitj.ac.in",
        rollNumber: "ADMINTEST1",
        branch: "Other",
        year: "1st year",
      };
      await db.insert(domainEventRegistration).values(
        ["ai", "web"].map((domainId) => ({
          ...student,
          id: `admin-test-${domainId}`,
          eventId: "winterfest-2027",
          domainId,
        })),
      );
      await db.insert(inductionSubmission).values(
        ["ai", "web"].map((departmentId, index) => ({
          ...student,
          id: `admin-test-${departmentId}`,
          eventId: "inductions-2026",
          cycleId: "inductions-2026",
          departmentId,
          phone: "9999999999",
          gender: "Female",
          linkedinUrl: "https://linkedin.com/in/test",
          githubUrl: "https://github.com/test",
          otherClubs: "None",
          whyGdgc: "To learn",
          preference: index + 1,
          answers: { why: "Because" },
          formVersion: 1,
          questionSnapshot: [{ id: "why", label: "Why AI?", type: "textarea" }],
        })),
      );
      // An event that has no content file keeps its list.
      await db.insert(eventRegistration).values({
        ...student,
        id: "admin-test-event",
        eventId: "admin-test-old-event",
        course: "B.Tech",
        phone: "9999999999",
        interests: ["ai"],
      });
      const totals = await listCollections();
      const winterfest = totals.find(({ collection }) => collection.id === "winterfest-2027")!;
      assert.equal(winterfest.total.entries, 1, "one student, not two sign-ups");
      const inductions = (await getCollection("inductions-2026"))!;
      const read = async (
        who: typeof lead,
        collection = inductions,
        role: "view" | "download" = "view",
      ) => readEntries((await who()).permissions, collection, { role, full: true });
      assert.equal((await read(lead)).length, 0);
      assert.equal((await read(boss)).length, 2);

      const change = async (who: typeof lead, body: object) =>
        changeAccess(await who(), changeSchema.parse(body));
      const give = (who: typeof lead, body: object) =>
        change(who, {
          action: "give",
          subjectType: "person",
          subject: "lead",
          role: "view",
          collectionId: null,
          sectionId: null,
          sensitive: false,
          lastDay: null,
          ...body,
        });
      const refused = async (result: ReturnType<typeof give>, status: number) => {
        const outcome = await result;
        assert.ok(!outcome.ok && outcome.status === status, JSON.stringify(outcome));
      };

      // Nobody without a role can give access, even to themselves.
      await refused(give(lead, { role: "owner" }), 403);
      await refused(give(junior, { subject: "junior" }), 403);
      assert.equal((await db.select().from(adminGrant)).length, 0);

      // The lead manages AI everywhere. Phone and gender stay hidden.
      assert.deepEqual(await give(boss, { subject: "@Lead", role: "manager", sectionId: "ai" }), { ok: true });
      const [held] = (await lead()).permissions.grants;
      assert.equal(held.createdBy, "owner");
      assert.equal(held.subjectType, "person");
      const seen = await read(lead);
      assert.deepEqual(seen.map(({ sections }) => sections), [["ai"]]);
      assert.match(seen[0].values.answers, /Why AI\?\nBecause/);
      assert.ok(!("phone" in seen[0].values) && !("gender" in seen[0].values));
      assert.deepEqual((await read(lead, winterfest.collection)).map(({ sections }) => sections), [["ai"]]);
      const [otherDomain] = await readEntries((await lead()).permissions, inductions, {
        role: "view",
        full: true,
        entryId: "admin-test-web",
      });
      assert.equal(otherDomain, undefined, "an entry's address is not enough to open it");
      const oldEvent = (await getCollection("admin-test-old-event"))!;
      assert.equal((await read(boss, oldEvent))[0].values.phone, "9999999999");
      for (const collection of [inductions, oldEvent]) {
        const sent = JSON.stringify(await entryList((await boss()).permissions, collection));
        assert.match(sent, /Test Student/);
        assert.doesNotMatch(sent, /9999999999|Because/, "the table does not get hidden columns");
      }

      // A manager's own limits.
      await refused(give(lead, { subject: "junior", sectionId: "web" }), 403);
      await refused(give(lead, { subject: "junior", sectionId: "ai", sensitive: true }), 403);
      await refused(give(lead, { subject: "junior", sectionId: "ai", role: "manager" }), 403);
      await refused(give(lead, { subjectType: "everyone", subject: "", sectionId: "ai" }), 403);
      await refused(give(lead, { subject: "nobody", sectionId: "ai" }), 400);
      await refused(give(boss, { lastDay: "2020-01-01" }), 400);
      await refused(give(boss, { collectionId: "unknown" }), 400);
      await refused(give(boss, { subjectType: "team", subject: "ai-ml", role: "owner" }), 400);
      await refused(give(boss, { subjectType: "everyone", subject: "", sensitive: true }), 400);

      // Access through a team ends when the person leaves the team.
      assert.deepEqual(
        await give(lead, { subjectType: "team", subject: "ai-ml", sectionId: "ai", role: "download" }),
        { ok: true },
      );
      assert.equal((await read(junior, inductions, "download")).length, 1);
      assert.equal((await read(namesake)).length, 0);
      // People see only their own access, and who gave it.
      assert.deepEqual(
        (await junior()).permissions.grants.map(({ subjectName, createdBy }) => [subjectName, createdBy]),
        [["AI/ML", "lead"]],
      );
      assert.deepEqual((await namesake()).permissions.grants, []);
      juniorTeams = [];
      t.mock.timers.enable({ apis: ["Date"], now: Date.now() + 6 * 60 * 1000 });
      assert.equal((await read(junior)).length, 0);
      t.mock.timers.reset();

      // Access ends by itself after its last day.
      const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
      assert.deepEqual(await give(boss, { subject: "junior", lastDay: tomorrow }), { ok: true });
      const soon = await junior();
      assert.equal(soon.permissions.grants.length, 1);
      await db.update(adminGrant).set({ expiresAt: new Date(Date.now() - 1000) }).where(eq(adminGrant.subjectId, "33"));
      assert.equal((await junior()).permissions.grants.length, 0);

      // A manager cannot see, lower, or remove access outside their scope.
      const leadGrant = (await db.select().from(adminGrant)).find(({ role }) => role === "manager")!;
      await refused(give(lead, { subject: "lead", sectionId: "ai" }), 403);
      await refused(change(lead, { action: "remove", id: leadGrant.id }), 403);
      assert.deepEqual((await readGrants(await lead())).map(({ subjectName }) => subjectName), ["AI/ML"]);
      assert.equal((await readGrants(await boss())).length, 3);

      // Handover: a new owner can do everything, and removal takes effect at once.
      assert.deepEqual(await give(boss, { subject: "lead", role: "owner" }), { ok: true });
      assert.equal((await lead()).permissions.owner, true);
      assert.equal((await read(lead)).length, 2);
      const ownerGrant = (await db.select().from(adminGrant)).find(({ role }) => role === "owner")!;
      assert.deepEqual(await change(boss, { action: "remove", id: ownerGrant.id }), { ok: true });
      assert.equal((await lead()).permissions.owner, false);
      assert.equal((await boss()).permissions.owner, true, "the first owners stay");

      const actions = (await db.select().from(adminHistory)).map(({ action }) => action);
      assert.ok(actions.includes("signed in"));
      assert.equal(actions.filter((action) => action === "gave access").length, 4);
      assert.equal(actions.filter((action) => action === "removed access").length, 1);
    } finally {
      t.mock.timers.reset();
      await clear();
      await db.$client.end();
    }
  },
);
