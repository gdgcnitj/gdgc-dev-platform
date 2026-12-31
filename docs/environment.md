# Environment settings

Use `.env` for local settings.
Next.js and the Drizzle configuration read this file.
Git ignores `.env` and keeps `.env.example` as the shared example.

| Variable | Purpose | Local example |
| --- | --- | --- |
| `POSTGRES_DB` | Docker database name | `gdgc_dev` |
| `POSTGRES_USER` | Docker database user | `gdgc` |
| `POSTGRES_PASSWORD` | Docker database password | `gdgc_dev` |
| `POSTGRES_PORT` | Host port for Docker PostgreSQL | `5433` |
| `DATABASE_URL` | App and Drizzle database connection | See `.env.example` |
| `DATABASE_CA_PATH` | CA certificate for a remote Postgres connection | `/etc/gdgc/rds-ca.pem` on the server |
| `FORM_HASH_SECRET` | Keys the hashes used for form attempt limits | Generate at least 32 characters |
| `ADMIN_URL` | Origin of the admin panel. Production can leave it out | `http://localhost:3000` |
| `ADMIN_AUTH_SECRET` | Signs admin sessions and encrypts stored GitHub tokens | Generate at least 32 characters |
| `ADMIN_GITHUB_CLIENT_ID` | Client ID of the panel's GitHub App | From the app's settings page |
| `ADMIN_GITHUB_CLIENT_SECRET` | Client secret of the same app | From the app's settings page |
| `ADMIN_OWNER_GITHUB_IDS` | GitHub account numbers of the panel's first owners | `123,456` |

The example database password applies only to local development.
Production reads `/etc/gdgc/env` on the `gdgc-web` instance. That file stays on
the server. See [deployment](deployment.md).

## Change the database port

1. Stop the local database with `npm run db:down`.
2. Set `POSTGRES_PORT` to the new host port.
3. Set the same port in `DATABASE_URL`.
4. Start the database with `npm run db:up`.
5. Restart the app.

Docker credentials initialize a new volume.
Changing these values does not change users or passwords in an existing volume.

## Form hash secret

The public forms store a keyed hash of the client address to limit repeated attempts.
Without `FORM_HASH_SECRET`, the forms report that they are unavailable.
Hosts set up before member sign-in was removed use the name `BETTER_AUTH_SECRET`.
The app still reads that name when `FORM_HASH_SECRET` is absent.
