# KEM Engineering website

The public website, client tools, client portal and admin dashboard for KEM Engineering (MEP engineering consultants, Beirut).

## Stack

- Next.js (App Router), TypeScript, Tailwind CSS
- `next-intl`: English (main), Arabic (right-to-left) and French
- Payload CMS (admin at `/admin`) on Supabase Postgres
- Supabase: client portal authentication and file storage
- React Three Fiber, GSAP ScrollTrigger and Lenis for the 3D homepage
- Resend, Cloudflare Turnstile, GA4, Vercel Analytics, Sentry, `@react-pdf/renderer`
- Anthropic TypeScript SDK for the "Ask KEM AI" assistant (server only)

## Environments

| | Development | Production |
|---|---|---|
| Git branch | `dev` and every preview branch | `main` only |
| Vercel | developer's test project | KEM's Vercel Pro account |
| Supabase | developer's test project | KEM's Supabase Pro account |
| Keys | test keys | KEM's live keys |

Never copy keys or data from one environment to the other.

## Local setup

1. Install Node.js 20.9 or newer.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Copy the environment template and fill in your development values:

   ```bash
   cp .env.example .env.local
   ```

   For local work you only need `PAYLOAD_SECRET` (any long random string) and `DATABASE_URI` (a local Postgres database or the development Supabase database). Every other service switches itself off when its key is empty.

4. Start the site:

   ```bash
   npm run dev
   ```

   - Website: http://localhost:3000
   - Admin: http://localhost:3000/admin (create the first admin user on first visit)

   In development, Payload creates and updates the database tables automatically.

## Preparing KEM's Supabase project

```bash
npm run supabase:setup
```

The first run creates `.env.supabase` (never committed); fill in its values and run the command again. It creates the tables, closes them to the public web API, creates the storage buckets, checks the sign-in settings, copies the built-in projects with their pictures, the articles, the questions and the legal pages into the admin, and asks for the first administrator. It says what is left to fix and is safe to run again.

`npm run supabase:start` runs the website and the admin locally on that same database. It is the live data: changes made there are kept. `npm run dev` never uses `.env.supabase`.

Once projects, articles or questions are in the admin, the website shows the admin's list and no longer uses the built-in one in `src/content`. Each list is copied only while the admin has none, so later edits and deletions are kept. Legal pages are copied as drafts: the website keeps the built-in text, marked for review, until KEM approves and publishes each page.

## File storage (Supabase)

Each environment's Supabase project needs two Storage buckets:

| Bucket | Access | Used for |
| --- | --- | --- |
| `uploads` (or the name in `SUPABASE_UPLOADS_BUCKET`) | **Private** | CVs, project briefs and client drawings. Browsers upload directly with signed URLs; KEM gets time-limited download links. |
| `media` (or the name in `S3_BUCKET`) | Public | Images managed in the admin (projects, pages). |

Set the private bucket's file size limit to at least **500 MB** (Storage › Bucket settings, and the project-wide upload limit under Storage settings), since design review uploads accept files up to that size.
The S3 keys are created under Storage › S3 › Access keys.

## Client portal (Supabase Auth)

Clients sign in at `/portal` with the Supabase Auth of the same environment. In each Supabase project:

1. **Authentication › Sign In / Providers**: keep Email enabled and turn **off** "Allow new users to sign up" (KEM creates every account).
2. **Authentication › URL Configuration**: set the Site URL to the site address and add `https://<site>/**` to the redirect URLs (for Development, also the Vercel preview domain, e.g. `https://*-<team>.vercel.app/**`).
3. **Authentication › Emails › SMTP Settings**: connect Resend. Without it Supabase only sends a few emails an hour, and only to members of the Supabase team, so client invitations do not arrive.
4. To give a client access: in the admin, add the person's email under **Client portal › Clients › Portal users**, save, then press **Send invitation**. The email opens `/portal/auth`, where they choose a password.

## Database migrations

In development (`npm run dev`), Payload updates the local database tables automatically. Deployed sites never change the schema on their own: they apply the committed migrations in `src/migrations` when the server starts. After changing a Payload collection, create a migration and commit it with the change:

```bash
npm run payload migrate:create
```

To apply migrations by hand (for example before a large deployment), run `npm run payload migrate` with `DATABASE_URI` pointing at the target database.

## Release branches

Work happens on `dev`. Each finished release unit is marked with a `release/NN-<name>` branch. Release branches are merged into `main` in order with "Squash and merge". Never push to `main` directly and never rewrite a release branch.

## Preview build (stage)

The `stage` branch is a preview of the website for review. It opens every page of the website except the client tools and the client portal, which show a short "coming soon" page. The admin and API routes are closed, so forms explain that they are not sending yet.

- Deploy the `stage` branch on Vercel with one variable: `STAGE_PREVIEW=1`. No database, keys or other services are needed.
- The `full-site` branch deploys the whole website for internal review; it ignores `STAGE_PREVIEW` and shows every page.
- `vercel.json` lets Vercel build only the `stage` and `full-site` branches. Before going live, change it so `main` builds (for example `"main": true`) or remove the rule.
- The preview is kept out of search results.

## Going live on kem-eng.com

Every production account is opened in KEM's name with KEM's work email, and the developer is added as an administrator. Production keys go only into KEM's Vercel project.

1. **Supabase** (KEM, Pro plan): create the production project in a region close to KEM's clients (for example Frankfurt). Run `npm run supabase:setup` (see above) and make the Auth settings described above, with `https://kem-eng.com` as the Site URL. On Vercel, use the Transaction pooler address for `DATABASE_URI` and choose the function region nearest to the database (Dublin for `eu-west-1`).
2. **Vercel** (KEM, Pro plan): import the repository with `main` as the production branch (allow `main` in `vercel.json`, see Preview build), add every variable from `.env.example` with production values (`NEXT_PUBLIC_SITE_URL=https://kem-eng.com`), and switch on Analytics and Speed Insights.
3. **Domain**: in Vercel › Settings › Domains, add `kem-eng.com` and `www.kem-eng.com` (redirect `www` to the main domain), then create the DNS records Vercel shows at the domain registrar. HTTPS certificates are issued automatically.
4. **Resend**: add and verify the `kem-eng.com` domain (DNS records shown by Resend), then set `EMAIL_FROM` and `KEM_INBOX_EMAIL`.
5. **Cloudflare Turnstile**: create a widget for `kem-eng.com` and `www.kem-eng.com` and set its two keys.
6. **Anthropic Console** (KEM organisation): create the API key for `ANTHROPIC_API_KEY` and set a monthly spend limit under Billing. The assistant's own monthly limit is set in the admin under AI assistant.
7. **Google Analytics 4**: create a web property for `kem-eng.com`, set `NEXT_PUBLIC_GA_MEASUREMENT_ID`, and mark `generate_lead` as a key event.
8. **Sentry**: create a Next.js project, set the DSN (and the optional source map variables), and turn on "Prevent Storing of IP Addresses".
9. **Deploy**: merge the release branches into `main` in order. The first production start creates the database tables from the migrations.
10. **Admin**: open `https://kem-eng.com/admin`, sign in with the administrator made during the Supabase setup, then add staff accounts. Fill in Site settings, review and confirm the calculator rates, and set the assistant's monthly limit.
11. **Content**: replace the sample projects, articles, FAQ and academy topics, and publish KEM's reviewed wording of the legal pages.
12. **Checks**: send each form once, invite a test client to the portal, download a calculator PDF, ask the assistant a question and accept and refuse cookies.
13. **Search**: verify the domain in Google Search Console and submit `https://kem-eng.com/sitemap.xml`.

## Content

Where KEM's final content has not arrived, the site shows sample content marked as such. Replace it from the admin dashboard.

- **Site settings** (Website group): contact person, email, phone, WhatsApp number, address, map search, social links, headline figures and partners. Empty fields keep the built-in values.
- **Company details** in `src/lib/site.ts`: head office in Bir Hasan, Beirut (+961 3 814 078), the Ghana office at The Urban, Osu, Accra (+233 55 990 4770), info@kem-eng.com, and the headline figures (18+ years, 32 projects, 8 countries, founded 2018). Site settings can override each of them, including the second office.
- **Portfolio**: KEM's projects are listed in `src/content/kemProjects.ts` with their place, year and KEM's role, and appear on the Projects page until projects are entered in the admin (Content › Portfolio). Projects from before 2018 carry an "Earlier experience" label, as the earlier experience of KEM's engineers. The three projects with interactive 3D case studies stay marked as samples.
- **About page**: mission, vision, values and the team list (`src/content/team.ts`).
- **Calculator rates** (Website group): cost per m², discipline shares, location, specification and scope factors, design fee range and minimums. Tick "These rates are confirmed by KEM" to remove the "sample rates" badge from the calculators.

Pages refresh straight away after either is saved.

- **Academy** (Content group): paste the public link of a KEM Instagram reel or post (Share → Copy link), give it a title, discipline and topic, and publish. Videos play through Instagram's public embed only when a visitor presses play; no Instagram login or token is used. Until the first reel is published, the Academy shows sample topics marked as samples.

## Project pictures

KEM's project pictures live in `public/projects/<project>/`, one folder per building, named `01.webp`, `02.webp` and so on; `01` is the cover. The list of projects, their names and building types is in `src/content/showcase.ts`. The home page shows a selection under "Our work", and the Projects page lists the projects first (those with pictures lead, and projects in Lebanon and abroad take turns), then a row of pictures with the Iris drone video. A picture leads to its project page; sets without a page open full screen. Below "Our work", the home page plays the full tour of the Kama project (`src/components/home/FilmStage.tsx`). The loading page downloads the whole film (`src/lib/filmFile.ts`), so every part opens at once. Each size, desktop and phone (`-small`), has three files: AV1 and HEVC, which are light, and a plain one for older browsers; the list of its parts and their start times is in that file. The link between a folder and its project is the `pictures` list in `src/content/kemProjects.ts`. A project without pictures in the admin shows the ones stored here.

To add a project: save its pictures as WebP (about 2000 px on the long side) in a new folder, then add an entry to `showcase.ts` with the folder name and the number of pictures. Projects entered in the admin portfolio (Content › Portfolio) keep their own cover and gallery uploads.

## Languages

The site is built in English, Arabic (right to left) and French. Interface text lives in `messages/<language>.json`; a missing key falls back to English. Site content in `src/content` (disciplines, systems, sample projects, case studies, samples) is translated in `src/content/i18n/<language>.ts`, keyed by the English text: when an English sentence changes, update its entry there, otherwise the English is shown. Content written in the admin is translated in the admin itself, with the language switcher at the top of each entry. A language appears in the site's language switcher once it is listed in `publishedLocales` in `src/i18n/routing.ts`. Calculator PDFs use IBM Plex Sans Arabic (SIL Open Font License) for Arabic.

## Search, analytics and monitoring

**Search engines.** `/sitemap.xml` lists every public page in each published language, with language alternates; sample projects and articles are left out and marked `noindex`. Only the live site is indexed: a production deployment on KEM's own domain. Preview deployments and test projects on `*.vercel.app` send `noindex` and a `robots.txt` that blocks crawling. After go-live, add the domain in Google Search Console and submit the sitemap.

**Analytics.** Vercel Analytics and Speed Insights count visits and measure page speed without cookies; switch both on in the Vercel project (Analytics and Speed Insights tabs). Google Analytics 4 loads only after a visitor accepts analytics cookies, and only when `NEXT_PUBLIC_GA_MEASUREMENT_ID` is set. Key actions are sent as events to both: `generate_lead` (a request reached the thank-you page, with the form type), `contact_click` (WhatsApp, phone or email) and `calculator_pdf`. In GA4, mark `generate_lead` as a key event.

**Errors.** Sentry reports errors from the browser and the server when `NEXT_PUBLIC_SENTRY_DSN` is set. Reports contain the error and the page only: no cookies, headers, request bodies, query strings, user details or assistant conversations. With `SENTRY_AUTH_TOKEN`, `SENTRY_ORG` and `SENTRY_PROJECT` set, readable stack traces are uploaded at build time. In the Sentry project settings, turn on "Prevent Storing of IP Addresses".

**Security.** Every page is served with a Content Security Policy that lists the outside services the site uses (Turnstile, Google Analytics, Sentry, Supabase and the click-to-play Instagram, YouTube, Vimeo and Google Maps embeds), plus HSTS, frame and content-type protection. A new outside service (a new embed or script) must be added to the policy in `next.config.ts`, otherwise the browser blocks it.

**Speed.** The 3D scenes load only on the pages that show them, so the rest of the site stays light, and the homepage falls back to a static hero on devices without WebGL or with reduced motion.

## Logo and colours

The KEM logo is drawn as a vector in `src/lib/brand.ts` (the monogram) and `src/components/layout/Logo.tsx` (the menu bar and footer versions), so it stays sharp at every size. The same drawing is used in the admin, the estimate PDFs and the site icon. Ready-made files are in `public/brand/`: `kem-logo.svg` / `.png` for light backgrounds and `kem-logo-white.svg` / `.png` for dark ones (the emails use the white one). The site's teal, `#177e8d`, is the logo's own colour.

## Colours

The site has one dark colour scheme. The 3D city on the home page shows the city at dusk turning to night; in its "Inside" chapter the building's 8 systems appear one at a time, each with a short plain-language note on what it does.

Colours are set in `src/app/(frontend)/globals.css`, in the `[data-theme='dark']` block. Text on solid teal uses `text-on-teal`, and text on bright discipline colours uses `text-on-color`.

## Interface components (React Bits)

A few components come from [React Bits](https://reactbits.dev) (MIT + Commons Clause licence) and live in `src/components/reactbits/`:

- **CountUp**: the headline figures (years, projects, disciplines, systems) roll up like a counter when they scroll into view.
- **SpotlightCard**: service, discipline and process cards light up softly under the cursor or keyboard focus, in the discipline's colour.
- **BlurText**: section headings on the home and About pages come into focus word by word (whole words, so Arabic stays joined).
- **LogoLoop**: the technology partners and standards scroll slowly in two full-width rows; the strips pause on hover.

They were adapted to use the site's theme colours and to add as little weight as possible. Everything respects the visitor's "reduce motion" setting: counters show the final number, headings appear at once and the strips stand still.

## Header and client tools

The header is a floating frosted-glass bar. Its **Tools** button opens a panel listing everything a client can use on their own: the design fee and construction cost calculators, Check My Design, tender evaluation, the independent engineering report, submittals and approval, and the client portal. The list lives in `src/lib/toolsNav.ts`, and the one-line descriptions in the `toolsMenu` section of the language files. On tablets and phones the same tools appear in the menu.

## Legal pages and cookies

The Terms of Use, Privacy Policy, Cookie Policy, Calculator and AI Disclaimer and Upload Confidentiality Terms live at `/legal/<page>` and are linked at the bottom of every page and from the forms. The site ships with template text in English, Arabic and French, marked "Template text, to be reviewed by KEM". KEM should have it reviewed by its legal adviser, then publish its own wording in the admin under Content › Legal pages (one entry per page, translated with the language switcher at the top of the entry); a published entry replaces the template. The contact email in the templates comes from the site settings.

Visitors choose which cookies they allow in the cookie banner, and can change their choice at any time with "Cookie settings" in the footer. The choice is kept in the `kem_consent` cookie for six months. Necessary cookies are always on; analytics cookies and Instagram videos in the academy load only with consent.

## Insights and FAQ

Articles are written in the admin under Content › Articles (rich text, cover image, category and disciplines) and questions under Content › FAQ. Both have drafts: only published entries appear on `/insights` and `/faq`. Until the first article or question is published, the site shows clearly marked sample content. Managers and editors can write both.

## Home 3D scene models

Everything in `public/experience/` is made in Blender:

- `scripts/blender/kem_assets.py`: the KEM tower and the night lighting. The tower follows KEM's "Tower with
  curved balconies" project: wavy white balconies with planters, a rounded glass nose, a perforated podium
  screen (`screen.webp`, `screen-glow.webp`) and a roof garden with a pavilion.
- `scripts/blender/kem_city.py`: the twelve city building types (with rooftop water tanks, solar water
  heaters, dishes and wall AC units), cars and buses, pavements and road markings, street lights, traffic
  signals, street trees (shade tree, olive, date palm), and the asphalt and paving textures.
- `scripts/blender/foliage.py`: the leaf texture (`leaves.webp`) and the leaf-card plants used by both
  scripts: every tree crown and planter is built from small cards showing clusters of leaves.

To change them, edit a script and run it with Blender's Python module:

```bash
python3.13 -m venv .blender && .blender/bin/pip install bpy
.blender/bin/python scripts/blender/kem_assets.py -- public/experience
.blender/bin/python scripts/blender/kem_city.py -- public/experience
```

Building windows are not modelled one by one: each façade face carries its window layout in its UV
coordinates (bays across, façade type), and the site draws and lights the windows from that, with
sills, floor bands, curtains, blinds and a room behind each lit window.

The files are plain glTF and HDR, so the site needs no extra decoders.

## Interactive 3D case studies

Up to three projects can carry an interactive 3D case study (`/projects/<slug>/3d`). In the admin, pick the case study in the project's sidebar ("Case study"). Each case study is an illustrative model defined in `src/content/caseStudies/`, with a guided tour of its systems, layer toggles per discipline, an x-ray slider and a section cut. Case studies are switched on in `liveCaseStudies` in `src/lib/nav.ts`. Three are included: a high-rise tower (`tower`), a hospital extension built beside a working hospital (`hospital`) and a beach resort with its own utility plants (`resort`).

## AI assistant ("Ask KEM")

The assistant button appears on every page once `ANTHROPIC_API_KEY` is set (server only; the key never reaches the browser). It uses Claude Sonnet by default (`ANTHROPIC_MODEL` overrides it) and streams answers.

- **Admin → Website → AI assistant**: switch it on or off, set the monthly spend limit, messages per visitor per day and extra facts it may share. The page shows this month's usage.
- When the monthly limit is reached, or the assistant is off or busy, visitors are pointed to WhatsApp and the contact form.
- Conversations are not stored. Only token totals per month are kept (Assistant usage).
- Every answer carries a disclaimer: general guidance, not engineering advice.
- Also set a spend limit on KEM's Anthropic Console account as a second safeguard.

## Admin look

The admin uses KEM's colours (teal accents on slate greys) in both its light and dark modes; each person picks the mode under their account settings. The home screen greets the signed-in person and shows what needs attention: new requests, overdue submittals, active client projects, the latest requests and quick links. Content editors see shortcuts to the website content instead. The styling lives in `src/app/(payload)/custom.scss` and the home screen in `src/payload/admin/Dashboard.tsx`.

## Staff roles

| Role | Can do |
| --- | --- |
| Administrator | Everything, including staff accounts and roles |
| Manager | Requests, clients, client projects, submittals, documents, projects gallery, media, site settings and calculator rates; converts requests and sends portal invitations |
| Engineer | Client projects, submittals and documents; reads requests and clients |
| Content editor | Projects gallery, media and site settings |

Only administrators create staff accounts and change roles. Everyone can change their own name and password.
