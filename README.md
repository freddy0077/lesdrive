# LESDRIVE

Pre-launch site for event transport in Greater Accra. Built with Next.js App Router, TypeScript, Tailwind CSS and SQLite. Supabase Postgres is optional. The [original plan](IMPLEMENTATION_PLAN.md) covers the launch scope. The updated design uses two signup dialogs, an illustrated itinerary and an FAQ. Link directly to `/#waitlist` for customers or `/#partner-signup` for drivers and vehicle owners. Both dialogs use the same signup API.

## Run locally

Use Node 24 and npm. Run `npm ci` and `npm run dev`, then open [localhost:3000](http://localhost:3000). Both signup forms work without credentials. Node's built-in SQLite module may print an experimental feature warning.

## Admin dashboard

Open [the local dashboard](http://localhost:3000/admin) or visit `/admin` on the running site. Use the server's `ADMIN_PASSWORD` from the ignored `.env.local` file. Access is disabled if the value is missing or shorter than 16 characters. On a new installation, generate a unique random password, store it in that environment’s server settings and restart the app. Use HTTPS outside localhost. Never commit or share the settings file.

This is a single shared admin login for the pilot. Sessions expire after eight hours. Sign out when finished. Changing the password and restarting the server invalidates existing sessions. Five failed attempts temporarily block that network address on the current server process for up to five minutes.

The dashboard is read-only. It loads the registration list after authentication and searches it in the browser, with 20 entries per page. Switch between Waitlist and Partners, search by contact or name, and use Refresh for new signups. Partner searches include role, area and vehicle. Registration times use Accra time. For a much larger list, move search and pagination to the database.

## SQLite storage

The first valid signup creates `.local/lesdrive.sqlite`. This private file is ignored by Git and persists across restarts. To see signup counts with the SQLite CLI, run

```sh
sqlite3 -readonly .local/lesdrive.sqlite "SELECT audience, count(*) FROM interest_signups GROUP BY audience;"
```

For a single server with persistent disk, optionally set `SQLITE_PATH` to an absolute path such as `/var/lib/lesdrive/lesdrive.sqlite`. Use a directory accessible only to the app and authorised staff, outside the public web root. Back up the file using SQLite’s backup command. Keep it outside the deployment directory when replacing application files. Local signups stay on the machine that received them.

## Supabase and hosted deployments

On Vercel, use Supabase. The app disables file storage there. On any host, setting either Supabase variable selects the remote backend and both are required. Failed remote saves return 503 without writing a local copy. Switching storage does not migrate existing signups. For other hosts with ephemeral disks or multiple instances, configure remote storage before launch.

1. Create separate Supabase projects for preview and production. Apply the [signup migration](supabase/migrations/202612160001_interest.sql) followed by the [admin read permission](supabase/migrations/202612160002_admin.sql) once per project. For existing signup databases, apply only the second migration.
2. Copy `.env.example` to `.env.local` for local integration testing. In Vercel, set variables separately for Preview and Production. Keep all keys server-side. Never commit the populated file.
3. Set `SUPABASE_URL` to the project URL without a trailing slash and `SUPABASE_SERVICE_ROLE_KEY` to a Supabase secret key or legacy service-role JWT. Use only the matching project's credentials.
4. Set a monitored `CONTACT_EMAIL` and optionally `WHATSAPP_NUMBER` with international digits only. Unset channels are hidden. Review the privacy notice and confirm who handles deletion requests before collecting real contacts.
5. Set `SITE_URL` to the final HTTPS origin only for production. This enables canonical URLs, the share image, sitemap and indexing. Preview deployments remain marked noindex. Protect previews with hosting access controls.
6. Import this repo as a Next.js project, build and redeploy after configuration changes. Use the Node runtime for the signup route. Outside Vercel, configure a trusted reverse proxy to overwrite X-Real-IP and block direct traffic. Otherwise visitors can share or evade the IP rate limit.

The server normalises email and phone numbers before saving to the configured database. Each audience has independent unique contact indexes. Repeated submissions return the same acknowledgement without replacing existing data. Ten valid attempts per network address are allowed per ten-minute window. Expired limit entries are cleared on the next signup.

## Verify

```sh
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chrome webkit  # skip browsers already installed
npm run test:e2e
TEST_SUPABASE=1 npm run test:e2e
```

Database tests use temporary SQLite files and in-memory Postgres via PGlite. Browser tests run a local production build on port 3180 with a disposable SQLite file under `test-results/`. Set `TEST_SUPABASE=1` to exercise the local Supabase RPC adapter on port 3179 instead. They use desktop Chrome and mobile WebKit emulation. They do not verify hosted Supabase permissions or a real phone.

Before launch, submit controlled customer and partner entries on the configured domain. Verify both in the configured database, retry one to check deduplication and remove only the test rows. Confirm both contact channels, keyboard navigation, the social share preview and real-device behaviour.

## Operations

- Restrict project access to authorised staff. Use the dashboard to review registrations. For direct database access, open `interest_signups`, filter by `audience` (customer or partner) and sort by `created_at`. Follow-up is manual. No marketing emails or WhatsApp messages are sent automatically.
- For weekly signup counts, filter by creation date and audience. No third-party analytics or tracking cookies are configured.
- Verify removal requests through the supplied contact channel. Check both lists and delete the requested rows and any team exports. Remove contacts after the relevant follow-up ends. Update the notice version in the page and storage code for both backends when the purpose changes.
- For failed saves, check the route status, hosting logs and either SQLite file permissions or the Supabase URL and RPC permissions. Avoid logging request bodies, keys or contact details. Restore the previous known-good deployment for a rollback and retain the database.
- Update event types, sample journeys, FAQs, vehicle categories and roles in `content/site.ts`. The logo comes from the supplied LESDRIVE artwork. The Accra street scene and driver portrait are AI-generated illustrations. Routes and group sizes are examples. Review the illustrations and examples before launch.
