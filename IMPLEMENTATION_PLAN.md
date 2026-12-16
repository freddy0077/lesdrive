# LESDRIVE pre-launch website

**Proposed release 1 · Greater Accra, Ghana · 2–4 developer days**

Launch a single mobile-first page that explains LESDRIVE’s planned event transport service and collects interest while the apps are in development. A visitor should be able to join the customer waitlist or express interest as a vehicle owner or driver without creating an account.

**Release criterion.** On a phone, a visitor can identify the service area and launch status, choose the right signup path and submit a contact method. The team can find the entry in the correct list and follow up. A signup never implies a confirmed trip or an approved partnership.

## 1. Scope

| Build now | Defer to the operating platform |
| --- | --- |
| Public landing page and a short privacy page | Customer and driver accounts |
| Customer waitlist and partner interest form | Trip requests, quotes, bookings and payments |
| WhatsApp contact link for general enquiries | Automated messaging, matching and tracking |
| Restricted access to signups through Supabase | Custom admin dashboard and document verification |
| Search metadata, social previews and basic conversion measurement | Mobile app downloads and deep links |

The business plan informs the service categories and pilot area. Keep internal targets, fees, estimated prices and operational commitments off the public site. Use future tense for planned features. Publish a launch date, testimonials, partner counts or verification claims only when confirmed.

## 2. Page layout and content

Use one scrolling homepage with anchor links. Keep the two audience paths distinct, with one reusable signup form at the end.

| Section | What visitors see | Action |
| --- | --- | --- |
| Header | LESDRIVE logo, About, Services, How it works, Partners and Contact. Collapse navigation on small screens. | **Join the waitlist** selects Customer and moves to the form. |
| Hero | “Coming soon to Greater Accra” above “Every event. Every guest. One smooth journey.” Pair a local transport photograph with a plain description of planned group travel for events. | **Join the waitlist** or **Explore services** |
| About | Explain how one coordinator will help organisers arrange vehicles and drivers for their group. | Read on to services. |
| Services | Show weddings, funerals, corporate events, church programmes, school trips, concerts, graduations and guest pickups. Use a compact grid with respectful imagery. | Browse event types. |
| How it will work | Plan your trip → Receive a quote → Confirm your booking → Travel. Label this as the upcoming experience. | No live booking controls. |
| Vehicle options | Illustrate saloon cars, SUVs, passenger vans, buses and coaches as planned options. | No inventory or availability claims. |
| Partners | Explain who can register interest and that the team will contact prospective partners about onboarding. | **Register your interest** selects Partner and moves to the form. |
| Mobile apps | Announce Android and iOS. Use an approved screen or a branded phone illustration if the app design is still in progress. | **Get launch updates** selects Customer. |
| Signup | Show the selected audience, allow switching and explain what happens after submission. | Submit without leaving the page. |
| Footer | Contact email, WhatsApp, approved social profiles and privacy link. | Open a contact channel or read the privacy notice. |

**Suggested hero copy**

> LESDRIVE will help you arrange cars, vans and buses for weddings, school trips, corporate events and other group journeys across Greater Accra.

### Visual direction

- Use the supplied logo as the brand reference. Prepare a horizontal header lockup and a square icon from an approved source. Keep clear space and preserve the mark’s proportions.
- Start with navy `#002B52`, teal `#006379`, orange `#F47A20`, white and light grey `#F5F8FA`. Check contrast on the rendered page. Use navy text on orange buttons.
- Use Plus Jakarta Sans, generous spacing and Ghanaian photography with permission for web use. Keep the heading and primary action visible before the hero image on small screens.
- Reserve space for images to prevent layout shifts. Use subtle motion only where it helps guide attention. Respect reduced-motion preferences.

## 3. Signup experience

Use one form with a visible **Customer / Partner** selector. Default to Customer on direct visits. When a visitor follows a signup link, scroll to the form, focus its heading and announce the selected audience. Preserve shared fields when switching. Exclude hidden partner fields from customer submissions.

| Field | Customer | Partner |
| --- | --- | --- |
| Name | Required | Required |
| Email and phone | At least one required | At least one required |
| Partner role | Hidden | Required. Vehicle owner, driver or both |
| Vehicle category and operating area | Hidden | Optional. Allow drivers without a vehicle to skip |
| Permission to follow up | Required, unchecked by default | Required, unchecked by default |

Allow local Ghanaian phone numbers and international formats. Explain the purpose of contact beside the checkbox and link to the privacy notice. Keep the form short. Do not request licences, ID documents, vehicle registration numbers or payment information.

**Response behaviour**

- **Customer success** — “Thanks for joining the LESDRIVE waitlist. We’ll contact you when the service launches in Greater Accra.”
- **Partner success** — “Thanks for your interest in partnering with LESDRIVE. Our team will contact you about the next steps.”
- **Duplicate** — Return the same success message for that audience. Keep the original record unchanged. A person may join both lists.
- **Invalid input** — Explain the issue beside the field and focus the first error. Keep the other answers.
- **Saving or unavailable** — Prevent repeated taps while saving. On failure, keep the form filled, offer retry and show a contact alternative. Show success only after storage confirms the result.

## 4. Technical implementation

Start with Next.js App Router, TypeScript and Tailwind CSS. Render the marketing content as static HTML. Use client-side code for the menu and signup interactions. Add Motion only if CSS transitions are insufficient. Deploy on Vercel and store signups in Supabase Postgres.

### Suggested project structure

```text
app/
  layout.tsx                 Global styles, fonts and metadata
  page.tsx                   Homepage sections in display order
  privacy/page.tsx           Public privacy notice
  api/interest/route.ts      POST handler for both audiences
components/
  site-header.tsx            Responsive navigation
  sections/                  Hero, services, vehicles and other sections
  interest-form.tsx          Shared accessible form and response states
  site-footer.tsx            Contact and social links
content/site.ts              Copy, event types, vehicle categories and links
lib/
  interest.ts                Validation and contact normalisation
  supabase.server.ts         Server-only database access
public/                      Approved logo, photography and share image
supabase/migrations/         Table, constraints and access policies
tests/                       Form, endpoint and browser tests
```

### Data flow

1. Submit to `POST /api/interest` on the same domain. Validate the audience, field lengths, allowed options, contact details and consent on the server. Reject unexpected fields.
2. Trim and lowercase email addresses. Convert valid phone numbers to international format, defaulting local numbers to Ghana. Store absent optional fields as null.
3. Apply a hidden spam-trap field and rate limits that work across server instances. Avoid logging request bodies or contact details.
4. Insert into `interest_signups` using a server-only credential. Use separate unique indexes on audience plus normalised email and audience plus normalised phone for non-null values. Handle conflicts atomically without updating the original contact.
5. Return a generic success response for a new or duplicate entry. Return field errors for invalid data, a retry message for rate limits and a temporary error for storage failures. Never return a signup record to the browser.

| Stored fields | Purpose |
| --- | --- |
| `id`, `created_at` | Database-generated identifier and timestamp |
| `audience`, `name`, `email`, `phone` | Separate lists, with at least one contact method enforced |
| `partner_role`, `vehicle_category`, `operating_area` | Partner follow-up only |
| `consented_at`, `notice_version` | Record when permission was given and which notice was shown |

Enable row-level security and deny direct public reads and writes. Restrict dashboard access to designated team members. Use separate preview and production data. Keep credentials out of the repository and browser bundle. Document environment variable names in `.env.example` and setup steps in the README.

### Discoverability and measurement

- Set a descriptive page title, description, canonical URL, favicon, social share image, sitemap and robots rules. Keep preview deployments out of search results.
- Use a prefilled WhatsApp enquiry with no personal data from the form. Hide any unconfirmed contact or social links.
- Count unique customer and partner signups from stored rows. If analytics is enabled, record page visits, signup button clicks, form starts and WhatsApp clicks by audience or placement only. Never pass contact fields to analytics.
- Review weekly signup totals and form completion rates separately for each audience. Use stored rows for new signup counts so duplicate submissions do not inflate results.

## 5. Build sequence

The estimate assumes one developer, approved content and access to hosting and database accounts. Domain setup and external approvals may extend the calendar timeline.

| Phase | Estimate | Work and completion check |
| --- | --- | --- |
| 1. Foundation | 0.5 day | Scaffold the project, configure linting and type checks, define brand styles and prepare assets. Review the hero, navigation and both signup paths at phone and desktop widths. |
| 2. Public pages | 0.5–1 day | Build the remaining sections, responsive menu, privacy page, contact links and metadata. Verify every anchor and the selected form audience. |
| 3. Signup storage | 0.5–1.5 days | Apply the migration, implement validation, spam protection, form states and endpoint tests. Confirm both lists can be filtered in the restricted dashboard. |
| 4. QA and launch | 0.5–1 day | Deploy a private preview, run the checks below, obtain content sign-off, configure the domain and verify the live site. |

**First review milestone.** Share a mobile and desktop preview showing the hero, service categories and both signup flows before finalising the rest of the page. Use test data and clearly label any simulated submissions in the preview.

## 6. Release checklist

### Inputs from the team

- [ ] Brand lead approves logo variants, photographs, launch wording and app illustration.
- [ ] Operations confirms the monitored email, WhatsApp number and who follows up with each audience.
- [ ] Founders approve the privacy notice, contact purposes, retention period and process for removing a signup.
- [ ] Technical lead confirms domain ownership, hosting access, production database and authorised dashboard users.

### Verification on preview

- [ ] Run lint, type checks, automated tests and a production build.
- [ ] Check widths of 360, 390, 768 and 1440 pixels, including mobile Safari and Chrome. Confirm no horizontal scrolling, cropped headings or obscured form fields.
- [ ] Complete each flow with a keyboard. Check visible focus, labels, error announcements, colour contrast, image descriptions and reduced motion.
- [ ] Test email only, phone only, both, missing contact, invalid input, unchecked consent, duplicate submissions, both audiences with the same contact and switching audiences.
- [ ] Simulate a network failure and retry. Verify only one row is stored. Check that equivalent local and international phone formats deduplicate.
- [ ] Verify public database access is denied, server credentials stay private, spam controls work and preview signups never enter production.
- [ ] Check metadata and WhatsApp on a phone. Target a mobile Lighthouse performance score of at least 90 on the production build.

### Launch and handover

- [ ] Configure production variables, apply the reviewed migration and verify HTTPS on the chosen domain.
- [ ] Submit one controlled customer signup and one partner signup on the live site. Confirm the operations lead can find both, then remove only those test records.
- [ ] Confirm the production site is indexable and the social preview uses the approved brand assets.
- [ ] Document how to filter signups, handle removal requests, check failed submissions and restore the previous deployment. Keep stored signups intact during rollback.
- [ ] Review errors and form submissions after 24 hours. Review both audiences with the team after the first week.

When bookings become available, replace the primary waitlist action with the approved booking flow. Keep the public service pages and partner recruitment path. Treat existing signups as expressions of interest and invite people to create accounts when the platform is ready.
