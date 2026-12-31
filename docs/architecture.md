# Code map

The app uses the Next.js App Router.
Pages use server components unless they declare `"use client"`.

| Path                                           | Purpose                                                                                                    |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `app/page.tsx`                                 | Club home page                                                                                             |
| `app/layout.tsx`                               | Shared page layout, fonts, navigation, and theme                                                           |
| `app/template.tsx`                             | Short fade when moving between pages. The header stays still.                                              |
| `app/alumni/`                                  | Alumni page, with the 2019 founding story and teams grouped by graduating batch                            |
| `app/hackmol/`                                 | HackMOL archive and a detail page for each edition                                                         |
| `app/events/`                                  | Searchable archive, shared event page, challenge archive, scoped styles, and registration server action    |
| `app/events/[id]/apply/`                       | Single induction application, legacy department redirects, and submission server action                    |
| `app/events/[id]/register/`                    | Domain-wise event registration form and transactional submission server action                             |
| `app/events/[id]/[domain]/`                    | Static domain workshop/track subpages for domain-wise events (such as WinterFest 2027)                     |
| `app/forms/mobile26/`                          | Unlisted app-dev response form. It is not linked from navigation or events.                                |
| `app/admin/`, `lib/admin/`, `components/admin/` | Private admin panel with GitHub sign-in. See [admin panel](admin-panel.md)                                 |
| `components/`                                  | Website components                                                                                         |
| `components/ui/`                               | Shared UI components                                                                                       |
| `components/home-hero.tsx`, `components/home/` | Home-page sections, artwork, and photo frames                                                              |
| `lib/content/home.ts`                          | Faculty coordinators, department leads, gallery items, common questions, and community links               |
| `lib/content/departments.ts`                   | Serializable department identities shared by content and validation                                        |
| `lib/content/inductions/`, `lib/inductions/`   | Versioned induction questions/expectations, validation, transactional submission storage, and tests        |
| `components/inductions/`                       | Department cards, expectations sheet, and the four-step application flow                                   |
| `scripts/export-inductions.ts`                 | Operator-only read-only CSV export of induction responses                                                  |
| `lib/content/domain-events/`, `lib/domain-registration/` | Domain-wise event programs, shared Zod validation, transactional storage, CSV formatter, and tests |
| `scripts/export-domain-registrations.ts`       | Operator-only read-only CSV export of domain event registrations                                           |
| `lib/content/events/`                          | Validated event registry and one content file per event                                                    |
| `lib/events/`                                  | Event schema and types, authoring presets, display helpers, registration availability checks, and tests    |
| `components/events/`                           | Shared carousel, event cards, directory filters, content sections, registration form, and challenge viewer |
| `lib/content/problem-statements.ts`            | Challenge archive lookup derived from event sections                                                       |
| `lib/content/alumni.ts`                        | Alumni roster, founding story, employment links, and batch grouping                                        |
| `lib/content/companies.ts`                     | Employer names, websites, LinkedIn pages, and logos used by the alumni directory                           |
| `lib/content/hackmol.ts`                       | HackMOL editions, covers, group photos, links, and teams                                                   |
| `lib/share/`, `opengraph-image.tsx` files      | Link preview images, drawn at build time from page and event content                                       |
| `lib/site.ts`                                  | Public origin used for absolute links in page metadata                                                     |
| `lib/seo.ts`, `components/structured-data.tsx` | Page titles, descriptions, canonical addresses, and facts for search engines                               |
| `app/sitemap.ts`, `app/robots.ts`              | Published pages for search engines, built from the event registry                                          |
| `app/icon.png`, `favicon.ico`, `apple-icon.png` | Site icons at fixed addresses                                                                              |
| `lib/form-hash-secret.ts`                      | Secret that keys the hashes in form attempt limits                                                         |
| `app/home.css`                                 | Home-page and navigation styles                                                                            |
| `app/fonts/google-sans/`                       | Local home-page font and its license                                                                       |
| `lib/database/`                                | Database connection, schema, and relations                                                                 |
| `drizzle/`                                     | Database migrations and metadata                                                                           |

## Search engines

Give each public page its title, description, and path with `pageMetadata`. The
layout adds "· GDGC NITJ" to the title. Do not set a canonical address in the
layout, because error pages and forms would inherit it.

Published events enter the sitemap on their own. Drafts, unlisted events, and forms
stay out, and unlisted events and forms also set `noindex`. An event gets `Event`
structured data only when it has a place and an exact date. Text that visitors read
must be in the first response, not only after scripts run.

Cloudflare adds its own lines above `robots.txt` on the live site.

## Data flow

Event content is stored in typed files, validated with Zod on import. Published
records supply the homepage, archive, event pages, and challenge pages. Drafts do
not appear in public lookups or static route parameters. Section types determine
rendering; no route contains special cases for event slugs. The client archive
receives only card summaries rather than full challenge specifications.

The homepage, event archive, and event pages revalidate every 60 seconds so timed
featuring and registration actions refresh. The registration server action checks
availability again on every submission, including the opening/closing window,
explicit event state, and known event end time. Event registration uses the same
database and stores one row per sign-up. Event IDs stay stable independently of
URL slugs; the migration preserves all existing IDs and URLs.
Induction applications use a separate table with one complete snapshot per cycle,
department, and normalized email, at most two departments per email or roll number.
The shared application layout keeps the draft in client memory and tab session
storage; applicants have no sign-in, public lookup, or editing of saved responses.
Server submissions validate the current version and availability, and PostgreSQL
enforces duplicates, the department cap, and transactional attempt budgets. See [induction content](induction-content.md).

The app reads `DATABASE_URL` when it creates the database connection pool.
A remote database also uses the CA certificate at `DATABASE_CA_PATH`.

Keep database code in server components, server actions, or request handlers.
Use named `GET` and `POST` exports for App Router request handlers.

Only the [admin panel](admin-panel.md) has sign-in, with its own `admin_*` tables. The
`user`, `account`, `session`, and `verification` tables remain in the schema from an
earlier version, so no migration drops them. Nothing reads them.

## Setup files

| Path                           | Purpose                                              |
| ------------------------------ | ---------------------------------------------------- |
| `.nvmrc`                       | Development Node.js version                          |
| `.env.example`                 | Local environment settings                           |
| `compose.dev.yaml`             | Local PostgreSQL service                             |
| `mprocs.yaml`                  | Development process list                             |
| `Makefile`                     | Optional command shortcuts                           |
| `drizzle.config.ts`            | Migration generator and Studio settings              |
| `.github/workflows/ci.yml`     | PR and branch checks                                 |
| `.github/workflows/deploy.yml` | Production deploy after a merge to `main`            |
| `deploy/`                      | Instance bootstrap and the restricted deploy command |
