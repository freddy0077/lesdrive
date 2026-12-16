# LESDRIVE

Pre-launch site for event transport in Greater Accra. Built with Next.js App Router, TypeScript, Tailwind CSS and Supabase Postgres. The [original plan](IMPLEMENTATION_PLAN.md) covers the launch scope. The updated design uses two signup dialogs, an illustrated itinerary and an FAQ. Link directly to `/#waitlist` for customers or `/#partner-signup` for drivers and vehicle owners. Both dialogs use the same signup API.

## Run locally

Use Node 24 and npm. Run `npm ci` and `npm run dev`, then open [localhost:3000](http://localhost:3000). The public pages work without credentials. Without storage the signup endpoint returns 503 and the form keeps the visitor’s answers for retry.

For a local demo with disposable storage, start `node tests/rpc.mjs` in a separate terminal and use the following command. Use synthetic contacts only. Records disappear when the RPC process exits.

```sh
SUPABASE_URL=http://127.0.0.1:3179 SUPABASE_SERVICE_ROLE_KEY=local-test npm run dev
```

## Configure live signups

1. Create separate Supabase projects for preview and production. Run [the migration](supabase/migrations/202612160001_interest.sql) once per project through the SQL editor or migrations workflow. It creates two restricted tables and an RPC callable by the service role.
2. Copy `.env.example` to `.env.local` for local integration testing. In Vercel, set variables separately for Preview and Production. Keep all keys server-side. Never commit the populated file.
3. Set `SUPABASE_URL` to the project URL without a trailing slash and `SUPABASE_SERVICE_ROLE_KEY` to a Supabase secret key or legacy service-role JWT. Use only the matching project's credentials.
4. Set a monitored `CONTACT_EMAIL` and optionally `WHATSAPP_NUMBER` with international digits only. Unset channels are hidden. Review the privacy notice and confirm who handles deletion requests before collecting real contacts.
5. Set `SITE_URL` to the final HTTPS origin only for production. This enables canonical URLs, the share image, sitemap and indexing. Preview deployments remain marked noindex. Protect previews with hosting access controls.
6. Import this repo as a Next.js project, build and redeploy after configuration changes. Use the Node runtime for the signup route. Outside Vercel, configure a trusted reverse proxy to overwrite X-Real-IP and block direct traffic. Otherwise visitors can share or evade the IP rate limit.

The server normalises email and phone numbers and calls the database function through the Supabase REST API. Each audience has independent unique contact indexes. Repeated submissions return the same acknowledgement without replacing existing data. Ten valid attempts per network address are allowed per ten-minute window. Expired limit entries are cleared on the next signup.

## Verify

```sh
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chrome webkit  # skip browsers already installed
npm run test:e2e
```

Database tests apply the actual migration to in-memory Postgres using PGlite. Browser tests run a local production build with a test-only RPC adapter on ports 3180 and 3179. They use desktop Chrome and mobile WebKit emulation. They do not verify hosted Supabase permissions or a real phone.

Before launch, submit controlled customer and partner entries on the configured domain. Verify both in the Supabase table editor, retry one to check deduplication and remove only the test rows. Confirm both contact channels, keyboard navigation, the social share preview and real-device behaviour.

## Operations

- Restrict project access to authorised staff. In Table Editor, open `public.interest_signups`, filter by `audience` (customer or partner) and sort by `created_at`. Follow-up is manual. No marketing emails or WhatsApp messages are sent automatically.
- For weekly signup counts, filter by creation date and audience. No third-party analytics or tracking cookies are configured.
- Verify removal requests through the supplied contact channel. Check both lists and delete the requested rows and any team exports. Remove contacts after the relevant follow-up ends. Update the notice version in the page and a new RPC migration when the purpose changes.
- For failed saves, check the route status, hosting logs, configured project URL and RPC permissions. Avoid logging request bodies, keys or contact details. Restore the previous known-good deployment for a rollback and retain the database.
- Update event types, sample journeys, FAQs, vehicle categories and roles in `content/site.ts`. The logo comes from the supplied LESDRIVE artwork. The Accra street scene and driver portrait are AI-generated illustrations. Routes and group sizes are examples. Review the illustrations and examples before launch.
