# GDGC Dev Platform

Read [AGENTS.md](../AGENTS.md) for the Git workflow and project conventions, and
[the code map](../docs/architecture.md) for where things live.

- Next.js App Router app with TypeScript, Tailwind CSS, Drizzle, and PostgreSQL. There is no member sign-in.
- Files in `app/` are server components unless they declare `"use client"`. Keep database code on the server.
- Reuse the components in `components/ui/` and the `@/` import alias.
- Keep secrets in environment variables. See [environment settings](../docs/environment.md).
- Generate migrations with `npm run db:generate`. Do not edit an applied migration.
- Run `npm run check` and `npm run build` before opening a pull request.
