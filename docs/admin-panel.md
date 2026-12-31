# Admin panel

`/admin` lets GDGC NITJ members see what people submit on the site. The footer links to it
as "Member sign-in". It covers every form: workshop registrations, induction applications,
event registrations, and app development responses.

The panel only reads submissions. It cannot change or delete them.

## Who gets in

GitHub is the only way to sign in, and only active members of the `gdgcnitj` organization
can. Anyone else is turned away before anything about them is stored. The panel checks
membership and teams again every five minutes. If GitHub does not answer, it stays closed.
A session lasts eight hours.

A new member sees totals only. Everything else is given on **People and access**. The
overview and each form tell people what they were given, and by whom.

## Roles

| Role | What it allows |
| --- | --- |
| View | Read the entries |
| View and download | Also save them as a spreadsheet |
| Manager | Also give others view or download access to the same entries |
| Owner | Everything, including history and adding or removing owners |

Each role except owner has a scope:

- **Who:** one person, a GitHub team, or all members.
- **Form:** one form, or all forms including future ones.
- **Domain:** one domain, or all of them. For example, a lead with "all forms, AI" sees AI
  entries this year and next year.
- **Phone numbers and gender:** hidden unless the access includes them.
- **Last day:** optional. Access ends by itself after it.

One grant has to cover a request on its own. A grant with phone numbers and another with
downloads do not add up to a download with phone numbers.

**History** lists sign-ins, downloads, and access changes. Only owners see it.

## Handing over to a new team

1. An owner gives the new leads the owner role on **People and access**.
2. The new owners remove the old ones.
3. Put a new lead's number in `ADMIN_OWNER_GITHUB_IDS` on the server, and restart the site.
   The people in that setting are always owners, so nobody can lock everyone out.
4. Remove people who left from the GitHub organization. That ends their access too.

Give each year's team access with a last day, so that old access does not pile up.

## Register the GitHub App

An organization owner does this once. Open the
[new app page](https://github.com/organizations/gdgcnitj/settings/apps/new) and set:

| Setting | Value |
| --- | --- |
| Name | GDGC NITJ Admin |
| Homepage URL | `https://gdgc.hackmol.com` |
| Callback URL, also shown as Redirect URI | `https://gdgc.hackmol.com/admin/auth/callback/github` |
| Expire user authorization tokens | On |
| Webhook, Active | Off |
| Organization permissions, Members | Read-only |
| Every other permission | No access |
| Where can this app be installed | Only on this account |

Then finish these two steps in the left menu of the app's page:

1. Choose **Install App** and install it on `gdgcnitj`. Creating the app does not install it.
   Without this step, nobody can sign in, and the sign-in page says so.
2. Choose **Credentials** and create a client secret. GitHub shows it once. The panel does
   not use a private key, which is the `.pem` file that GitHub downloads.

For local work, register a second app with the callback
`http://localhost:3000/admin/auth/callback/github`. Do not use the live secret on a laptop.

## Turn it on

1. Add `ADMIN_AUTH_SECRET`, `ADMIN_GITHUB_CLIENT_ID`, `ADMIN_GITHUB_CLIENT_SECRET`, and
   `ADMIN_OWNER_GITHUB_IDS` to `/etc/gdgc/env`. Make the first with `openssl rand -hex 32`.
2. Apply the database migrations.
3. Install the [web server rules](deployment.md#web-server-rules), which allow signing in,
   signing out, and changing access.
4. Release, or restart the site if the release is already live.

Until every setting is present, `/admin` says that sign-in is not available yet.

## Add a form

- A new workshop event or induction cycle appears by itself from its content file. A new
  event registration appears with its first sign-up.
- A form with its own table needs a collection in `lib/admin/collections.ts`: its domains,
  its columns, and how to load its entries. Mark private columns with `sensitive`, and the
  columns to show in the table with `list`.

## Change it

- Every new page calls `requireAdminPage`, and every request handler uses `withAdmin`, both
  from `lib/admin/guard.ts`. A check in the layout is not enough.
- Read entries only through `readEntries` or `entryList` in `lib/admin/entries.ts`. They
  remove what the person may not see.
- `lib/admin/permissions.ts` holds the rules, and its tests run in CI.
- A page that sends something needs its own block in the web server rules.
- Do not give a download an address that ends in `.csv`. Cloudflare stores those by default.
