# ViVia Technologies website

The site at [viviatechnologies.com](https://viviatechnologies.com), built with [Astro](https://astro.build) and deployed to GitHub Pages. It ships as static HTML with no framework JavaScript; the only client code is in `src/scripts`, and every page works without it.

## Run it

Needs Node 22.23 or newer.

```sh
npm install
npm run dev         # live-reloading dev server
npm run build       # tests, type check, production build in dist/, then checks on dist/
npm run preview     # serve dist/ locally
npm test            # unit and content tests only
npm run verify:ui   # browser sweep of dist/ (see Quality checks)
```

## Publish

Push to `main`. The [Deploy workflow](.github/workflows/deploy.yml) runs `npm run build` and publishes `dist/`. If any test, the type check or a dist check fails, nothing is deployed and the current site stays up.

## Configure

Everything repeated across the site lives in `src/lib/site.ts`.

### Book a Meeting

`/book/` uses the first option that is set in `BOOKING` (`src/lib/site.ts`):

1. **ViVia's own booking flow** (`api` + `turnstileSiteKey`): free times in the site's design, shown in the visitor's time zone. A small Cloudflare Worker (`worker/`) holds the Google credentials, so they never reach a browser. It reads free/busy from Google Calendar, creates the event with a Google Meet link, and has Google email the invitation. It guards against double bookings, needs a Cloudflare Turnstile pass, and caps each email at two upcoming meetings. Opening hours, meeting length, buffer, notice and horizon are in `worker/src/config.ts`.
2. **A Google Calendar appointment schedule** (`embedUrl` / `url`): Google's own booking page, embedded on click or linked.
3. **Neither**: email. Every "Book a Meeting" button works in all states.

#### Setting up the booking Worker (one time)

See [book_setup.md](book_setup.md) for the complete step-by-step guide (Google Cloud, Google Meet / Calendar API, OAuth refresh token, Cloudflare Turnstile, Worker deployment, customization, and troubleshooting). Summary:

You need the Google account whose calendar takes the bookings, the Cloudflare account that has the domain, and npm (`sudo pacman -S npm`).

1. **Google Cloud** ([console.cloud.google.com](https://console.cloud.google.com)): create a project, then *APIs & Services → Library → Google Calendar API → Enable*.
2. **Google Auth Platform → Branding**: an app name (e.g. "ViVia Booking") and support email. **Audience**: *External*, then **Publish app** so it is *In production*. In *Testing*, Google expires the token after 7 days. The app stays unverified, which is fine for your own account.
3. **Clients → Create client → Desktop app**, then copy its client ID and secret.
4. Get the refresh token: `cd worker && GOOGLE_CLIENT_ID=… GOOGLE_CLIENT_SECRET=… npm run token`. Open the link, sign in with the calendar's account, then choose *Advanced → Go to … (unsafe)* on the unverified-app screen (it's your own app) and allow both permissions. The terminal prints the token.
5. **Cloudflare → Turnstile → Add widget**, for hostnames `viviatechnologies.com` and `localhost`, in *Managed* mode. Keep the site key and the secret key.
6. Deploy from `worker/`: `npm install`, `npx wrangler login`, `npx wrangler deploy`. Then set each secret with `npx wrangler secret put NAME`: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REFRESH_TOKEN`, `TURNSTILE_SECRET`. Wrangler prints the Worker's address (`https://vivia-booking.<account>.workers.dev`). `curl <address>/slots` should list times.
7. In `src/lib/site.ts`, set `BOOKING.api` to that address (no trailing slash) and `BOOKING.turnstileSiteKey` to the site key, then push. The page's security policy then allows exactly the Worker and Turnstile.

Optional: serve the Worker from `booking.viviatechnologies.com` (the commented `routes` in `worker/wrangler.jsonc`). Block slots with other calendars' busy times by setting `BUSY_CALENDARS`. Keep a Google appointment `url` too, as the fallback link if the Worker is ever unreachable.

**Try it without Google:** `npm run booking:mock` runs the real Worker code against a fake calendar on port 8787. Then build or preview the site with `PUBLIC_BOOKING_API=http://localhost:8787 PUBLIC_TURNSTILE_SITE_KEY=1x00000000000000000000AA` (Cloudflare's always-pass test key). `npm test` covers the Worker: time zones and DST, buffers, the double-booking race, Turnstile, limits and validation.

### Analytics (Umami)

Off until configured. Create a website in [Umami Cloud](https://cloud.umami.is) (or your own Umami), then set `ANALYTICS.websiteId` and, if needed, `ANALYTICS.host`. The site posts page views and events to Umami's collection endpoint itself (`src/scripts/track.ts`): no third-party script, no cookies, nothing sent for visitors with Global Privacy Control or Do Not Track. The page's security policy allows the host only once an id is set.

After enabling it, open the site with DevTools → Network: you should see a `POST …/api/send` answered with 200, and the visit in Umami's Realtime view.

Events: `book_click` (with where), `booking_time` and `booking_done` (topic) in the own flow, `booking_open`, `booking_external`, `booking_email`, `contact_action` (channel, type), `outbound_github`, `install_copy`, `showcase_step` and `showcase_view` (Atom's wallpaper and Desktop/Launcher picks), `lab_search`, `lab_paint`. With Google's page instead, completed bookings happen there, so count those in Google Calendar.

## Projects

Each project is one typed file in `src/data/projects/`. That file feeds the homepage card, the project page (`/atom/`, `/git-visualizer/`), the footer, the structured data and the tests. The pages themselves (`src/pages/atom.astro`, `git-visualizer.astro`) compose sections from `src/components/project/` inside `src/layouts/ProjectPage.astro`, which adds the header's section links, the closing call to action and a full-size image viewer.

- Only features marked `implemented` are shown as available; the tests fail if a project without a release claims one or shows screenshots.
- **Atom Desktop** (`/atom/`) is a live recreation: the hero is a desktop (`components/project/AtomDesk.astro`, `scripts/atom-live.ts`, `styles/atom-desk.css`) themed by a TypeScript port of Atom's own engine (`src/lib/atom-engine.ts`, from `atom/palette.py`; `tests/atom-engine.test.ts` compares it with Atom's Python output in `tests/fixtures/atom-golden.json`). Liquid glass and Aurora on the desk are Atom's shader ported to WebGL2 (`scripts/atom-glass.ts`). The real captures follow in "Real desktop" (`AtomStage`).
- **Git Visualizer** (`/git-visualizer/`, `v0.4.0`, beta): "Try it live" frames the extension's real webview from `public/demo/git-visualizer/` (see below), and the page reads as a repository (`GitSpine.astro`, `scripts/git-spine.ts`: sections are commits, `data-branch` blocks are side topics, `/` opens the log).
- Every project page ends with the next project (`components/project/NextProject.astro`); the header's breadcrumb opens a project switcher.

### Git Visualizer's live demo

`public/demo/git-visualizer/` is generated, and committed (the deploy has no copy of the extension):

```sh
git clone https://github.com/ViviaTech/git-visualizer && (cd git-visualizer && npm install)
node scripts/gv-demo/build.mjs ./git-visualizer
```

It bundles the extension's webview from its source, copies its CSS, and stores its fictional sample repository (`dev/make-test-repo.mjs`) as `data.json`. `demo.js` stands in for VS Code and computes commit details, line stats and two-commit comparisons in the browser. The page has its own strict CSP and is the only thing `/git-visualizer/` may frame.

### The air-conditioning demo site

`/demo/climatizacao/` is a demo of the Websites service: a made-up air-conditioning company's site, built by Miguel in [Migalhassss/ViviaSite](https://github.com/Migalhassss/ViviaSite) (React + Vite). It's generated and committed, like the Git Visualizer demo:

```sh
git clone https://github.com/Migalhassss/ViviaSite.git && (cd ViviaSite && npm ci --ignore-scripts)
node scripts/climatizacao-demo/build.mjs ./ViviaSite
```

The script builds it under that path, recompresses the photos and self-hosts its Google Fonts (the privacy page promises nothing loads from other companies). It also adds `noindex` and a bar saying the company, projects and testimonials are fictional. It leaves the checkout as it was. `/demo/` is kept out of the sitemap and the page tests.

### The restaurant demo site

`/demo/restaurante/` is a second demo of the Websites service: a made-up restaurant under the ViVia name (contemporary Portuguese cooking in Lisbon), in European Portuguese. It's plain HTML, CSS and JavaScript with no build step, so the folder is its own source; edit it in place. The dishes, prices and gallery live in `js/data.js`.

Like the air-conditioning demo, it's `noindex`, its fonts (Geist, Geist Mono, Instrument Serif) are served from `fonts/` rather than Google Fonts, and it says throughout that it's a demonstration: a bar at the top, demo tags on the address, phone, email and map, testimonials marked as fictional, and a booking form that only simulates the request (nothing leaves the browser). The real ViVia contacts are kept in a separate, labelled card. The photos are from Unsplash (free licence), recompressed to WebP at 800 and 1600 px.

### The dental clinic demo site

`/demo/clinica-dentaria/` is a third demo of the Websites service: a made-up dental clinic under the ViVia name, in European Portuguese. Like the restaurant, it's plain HTML, CSS and JavaScript with no build step, so the folder is its own source; edit it in place. The treatment details shown in the "Saber Mais" dialogs and the legal texts live in `assets/js/main.js` (`TREATMENTS`, `LEGAL`). The animations (rotating word in the hero, scroll effects, testimonial autoplay with a pause button) all switch off under `prefers-reduced-motion`.

It follows the same rules as the other demos: `noindex`, fonts served from `assets/fonts/` (Bricolage Grotesque for headings and Figtree for text, so it doesn't look like the other two demos), and it says throughout that it's a demonstration: a bar at the top, "Perfil demonstrativo" badges and "(exemplo)" credentials on the team, testimonials marked as fictional, placeholder address, phone (`+351 210 000 000`) and email (`.example`), an illustrative map, and an appointment form that validates everything but only simulates the request (nothing leaves the browser, and the confirmation says no appointment was booked). The photos are from Unsplash (free licence), as WebP.

### The barbershop demo site

`/demo/barbearia/` is a fourth demo of the Websites service: a made-up four-chair barbershop in Príncipe Real, Lisbon, under the ViVia name (ViVia Barbearia). It's plain HTML, CSS and JavaScript with no build step, so the folder is its own source; edit it in place.

- **Content:** services, prices, barbers, gallery, reviews, opening hours and every translated string live in `assets/js/data.js`.
- **Code:** `assets/js/main.js` holds the interactions.
- **Language:** English and European Portuguese. The page picks the language from the browser and has an EN/PT switch.
- **Palette:** its own, charcoal, bone and oxidised copper, not ViVia's. Only the logo is ViVia's.

It follows the same rules as the other demos:
- **No search indexing:** it's `noindex`.
- **Fonts:** Bodoni Moda and Hanken Grotesk, served from `assets/fonts/`.
- **Marked as a demo throughout:**
  - a bar at the top;
  - an address tagged as fictional;
  - a placeholder phone (`+351 210 000 000`) and email (`.example`);
  - reviews marked as illustrative.
- **Booking is simulated:** it's a four-step flow (service, barber, day and time, details). It computes free slots in Lisbon time and ends with a reference and a calendar (`.ics`) download. Nothing leaves the browser.
- **External links are inert:** the phone, WhatsApp and social buttons show a note instead of leaving the site.
- **Map:** the drawn map only loads Google Maps when clicked.
- **Animations:** all of them switch off under `prefers-reduced-motion`, and from a toggle in the footer.
- **Photos:** from Unsplash (free licence), as WebP.

### Client draft: Magnificente e Apelativo

`/demo/magnificente/` is not a demo but a **draft for a real client**: the redesign of Magnificente e Apelativo's site (air conditioning, plumbing and drain unblocking, "Climatiza e qualifica"), served here so the client can review it before it goes on their own domain. It's plain HTML, CSS and JavaScript with no build step; edit the folder in place. Its contacts, photos and copy are the client's real ones, so it has no demo bar; the quote form only composes a message and opens WhatsApp or email, nothing is sent from the site.

Keep it off the homepage and the `/pt/` showcase (no entry in `src/data/showcase.ts` or `src/data/clients.ts`) until the client approves it. It's `noindex`, and `/demo/` is already out of the sitemap. Five photo slots still say "Fotografia a adicionar" (search `FOTO A ADICIONAR` in its `index.html`): services panels 04–06 and gallery figures 07–08. To fill one, export the photo as `assets/img/<name>-900` and `-560` in WebP and JPEG, swap the `.ph` block for a `<picture>` like its neighbours, and in the gallery wrap it in a `<button class="gallery__btn" data-lightbox="6">` (or `7`) so the lightbox picks it up. When it moves to the client's domain, drop the `noindex` line.

`/demo/magnificente2/` is a second, more corporate take on the same client draft, kept side by side with the first so the client can compare. Same content, contacts and rules (no demo bar, `noindex`, off the homepage and showcase, self-contained folder you edit in place). It's light-only on purpose: white base with navy colour panels, Geist for text and Geist Mono for labels, and the thermostat in the hero (default 21 °C) sets the accent colour of the whole page. "Por onde começar" uses a dropdown instead of chips. Two gallery slots still say "Fotografia a adicionar" (search `FOTO A ADICIONAR` in its `index.html`): plumbing and drain unblocking; fill them the same way as above.

### The Feng Shui client draft

`/demo/feng/` is a **draft for a real person**: a proposal for Carla Carrelo's site (Feng Shui and Astrologia do Ki consultations, e-books and workshops), in European Portuguese, served here so she can review it. It's one self-contained `index.html` with no build step (fonts and photos are embedded at the end of the file); edit it in place. Prices, dates, products and contacts are in `CONTEUDO` at the top, colours in `:root`.

Anything tagged `[EXEMPLO]` is a placeholder she hasn't confirmed, and the booking, purchase and newsletter forms only simulate the request (nothing leaves the browser). The photos come from her Instagram and need her approval and the originals before a real launch. It's `noindex`; keep it off the homepage and the `/pt/` showcase until she approves it.

### Atom's captures

The stage shows the same desk on six copyright-free photographs (credits in `src/data/projects/atom-looks.ts`), and the launcher over each. Make them with a **sanitized** run of Atom's own showcase tool, so nothing personal shows: an empty desktop folder, only neutral system apps (no games, game art or launcher history). The script lives outside this repo, in the redesign tools (`atom-showcase-clean.sh`); it copies `tools/nested/showcase.sh` with those changes and never touches the rice repo:

```sh
atom-showcase-clean.sh wallpaper.jpg out/   # → out/desk.png, out/home.png (2560×1440)
```

Crop the 16 px band off the top. Never capture the calendar or control centre (calendar events, Wi-Fi and Bluetooth names). Add the look to `atom-looks.ts` with the accents Atom printed, and a 1920×1080 copy of the wallpaper to `src/assets/projects/atom/wallpapers/` (the live desk); then regenerate `tests/fixtures/atom-golden.json` with Atom's Python (see the test's header).

## Add a Journal article

Add a Markdown file to `src/content/journal/` (MDX when the article needs a component between paragraphs). The filename becomes the URL: `my-post.md` is published at `/journal/my-post/`.

```md
---
title: The article title
description: One or two sentences, used as the introduction and on cards.
category: updates     # projects, updates, engineering, community, milestones or research
date: 2026-12-01
featured: false       # the newest featured article leads the Journal and the homepage
stage: experimental   # optional: finished, experimental or planned
projects: [atom]
resources:
  - label: Something worth reading
    href: https://example.com/
cover: ../../assets/journal/my-photo.jpg
coverAlt: What the image shows, for people who can't see it.
---

The article, in Markdown.
```

The Journal page, homepage, related articles, RSS feed and sitemap update themselves. Topic filters appear once there are 6 articles across 3 topics, and pages of 9 once there are more than 10. Without a `cover`, an article gets a circuit board generated from its filename.

## Clients

Clients live in `src/data/clients.ts`, only with their OK. Each one has a light logo, captures of their live site and a line on what we actually did, in English and Portuguese. One entry feeds:

- **The homepage**, at the end of Why ViVia (`components/ClientWork.astro`). A `featured` client gets a case card with their logo; the captures of their site are on `/services/`. Hovering it lights the 3D logo in the client's `accent` colours.
- **The logo wall** above the case cards. It turns on by itself once there are `WALL_MIN` (4) clients, because one or two logos look thinner than none.
- **`/services/`**, as "Client work" under the service the work belongs to (`service`).

To add one, put the assets in `src/assets/clients/<id>/`: `logo.png` (white or pale, transparent), `desktop.jpg` (the 1440×900 fold) and optionally `phone.jpg` (390×844). Then add the entry. `tests/content.test.ts` checks the link, the files and both languages.

## The Portuguese homepage (commercial)

`/pt/` is a commercial page of its own, in Portuguese only (`src/pages/pt/index.astro`): a short intro, **Os nossos sites**, **Presença online**, the strategy call to action, then contact (WhatsApp, email) and about side by side. The company homepage (the English `/`) is `/pt/sobre/` in Portuguese. Portuguese links to its sections go there by themselves (`localize('/#work', 'pt')` → `/pt/sobre/#work`, `src/i18n/`), and its language switch goes to `/`. The Portuguese menu is `NAV_PT` in `src/lib/site.ts`; the WhatsApp number is `SITE.whatsapp`.

### Website showcase

A carousel of websites that visitors try in the slide (`components/sales/SiteShowcase.astro`, `scripts/sales/`). Each slide is an entry in `src/data/showcase.ts`; a `soon` entry is a placeholder ("Em breve"). To add a site, add an entry (or replace a `soon` one):

- **A demo we built** (a concept for a made-up business; the site never calls it a template, since nothing ViVia makes is one): put its build in `public/demo/<id>/` (like the air-conditioning demo above), then capture its fold from the preview server and add a `kind: 'demo'` entry with `live: '/demo/<id>/'`. It runs framed in the slide, at computer or phone width; links that leave it open in a new tab.
- **A client's site** (with their OK): capture its fold and its full page, and add a `kind: 'client'` entry with `href` and `pages`. It is never framed (it would load their scripts and cookies): visitors scroll the full-page capture, and "Visitar o site" opens the real one.

```sh
node scripts/showcase-capture.mjs http://localhost:4321/demo/<id>/ <id>       # fold: desktop.jpg, phone.jpg
node scripts/showcase-capture.mjs https://their-site.pt/ <id> full            # full page: page-desktop.jpg, page-phone.jpg
```

Captures land in `src/assets/showcase/<id>/`. `tests/content.test.ts` checks the files, the demo's path and the link.

### Online presence videos

The 9:16 shelf (`components/sales/ReelShelf.astro`) reads `src/data/reels.ts`; an entry without `video` is a placeholder card. To publish a video, put the file in `public/videos/` and a still of it in `src/assets/reels/`, then fill in the entry's `video`, `poster` (imported at the top of the file) and `alt`. Videos are served from this site, never another platform's player, and only load when someone presses play. Make them small:

```sh
ffmpeg -i in.mov -vf "scale=720:1280:force_original_aspect_ratio=increase,crop=720:1280" -c:v libx264 -crf 26 -preset slow -c:a aac -b:a 128k -movflags +faststart public/videos/<name>.mp4
ffmpeg -ss 1 -i public/videos/<name>.mp4 -frames:v 1 -q:v 3 src/assets/reels/<name>.jpg
```

## Where things live

| To change | Edit |
| --- | --- |
| Email, phone, WhatsApp, nav (`NAV`, Portuguese `NAV_PT`), booking, analytics | `src/lib/site.ts` |
| The Portuguese homepage's websites and videos | `src/data/showcase.ts`, `src/data/reels.ts` |
| A project's facts, versions, install steps | `src/data/projects/*.ts` |
| Clients (case cards, logo wall, client work on /services/) | `src/data/clients.ts` and `src/assets/clients/` |
| Team names, roles, bios, photos | `src/components/Team.astro` and `src/assets/team/` |
| Colors, type, spacing, motion | `src/styles/tokens.css` |
| A section's hue, a heading's highlighted word, card spotlights | `data-tint="cyan\|azure\|violet\|pink"`, `<span class="hl">`, `data-spot` (styles in `src/styles/base.css`, behaviour in `src/scripts/main.ts`) |
| Homepage sections | `src/components/` and `src/pages/index.astro` |
| Product page layout | `src/layouts/ProjectPage.astro` |
| Retired URLs | `redirects` in `astro.config.mjs`, stubs in `public/` |

## Motion, transitions and the logo flight

- **One motion switch** (`scripts/motion.ts`): the system's reduced-motion setting is the default, the visitor's choice (footer, hero) wins and is remembered. The circuit, the logo flight and the service drawings follow it.
- **Page transitions**: cross-document view transitions (Chrome, Edge, Safari) with a card → hero morph (`data-morph`, `data-morph-source`, `data-morph-target`); Firefox gets a short entrance (`html.enter`). Links prefetch on hover (speculation rules, or `enhance.ts`).
- **The logo flight** (`scripts/aperture/`, `components/Aperture.astro`, spec in `LOGO_FLIGHT.md`): the ViVia logo itself, raw WebGL2. It takes over from the hero's SVG mark on the first scroll and frames each section (the V around the team, the ring around the projects and turning toward the hovered one, an exploded view around the services, the ring around the invitation). The Portuguese homepage has its own choreography (`<Aperture flight="sales" />`: around the website being shown, apart around the videos, around the call to action, an arch over contact and about); the stages are `FLIGHTS` in `Aperture.astro`. Poses are in screen space in `scene.ts` (`poseFor`); `?aperture=now` skips the wait, `?aperture=off` disables it, `?perf` shows frame times, `__aperture.state()` and `__aperture.pose({...})` help tuning. Phones, reduced motion and software renderers get two still layers (`src/assets/aperture/`: ring, V), re-rendered with `?aperture=now,force,still` and the redesign tools' `logostills.mjs`.
- **Services** come from `src/data/services.ts` (homepage section and `/services/`).

## The circuit

The animated board on the homepage is a working two-layer PCB autorouter. The Journal article [How our homepage routes its own circuit](https://viviatechnologies.com/journal/how-our-homepage-routes-its-own-circuit/) explains it, with a live lab.

- **`src/scripts/circuit/router.ts`**: A* over a grid where the search state is (cell, heading, layer). It has no DOM dependency, so it also runs at build time for Journal covers (`src/lib/cover.ts`) and the lab's fallback.
- **`src/scripts/circuit/board.ts`**: measures the page, routes around elements marked `data-keepout` into `data-circuit-target`, animates the signals. `?seed=N` in the address pins the layout.
- **`src/scripts/circuit/index.ts`**: one animation loop for every board; pauses off screen, in hidden tabs, and under reduced motion (the hero's play button overrides that, and the browser remembers).

## Quality checks

- `npm test`: the router, and content rules (what projects may claim, palette contrast, booking URLs, the brief's navigation, no placeholders).
- `npm run test:dist` (part of `build`): every page links home, to the main navigation and to booking; nothing mentions the old github.io host; every inline script and style is covered by the Content Security Policy; internal links and anchors resolve; images have alt text and sizes; structured data parses; one h1 per page; JavaScript stays inside its budget.
- `npm run verify:ui`: every page at 375, 768, 1024, 1440 and 2560 px in Chromium, with axe (WCAG 2.2 AA) and a failure on any console error or CSP violation, or sideways scrolling. Screenshots go to `.verify/`. Run `npx playwright install chromium` once first.

The security policy ships as a `<meta>` tag (GitHub Pages can't send headers), so inline `style=""` attributes are blocked: style generated at build time goes through `InlineStyle.astro`, which adds its hash.
