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

Each project is one typed file in `src/data/projects/`. That file feeds the homepage card, the project page (`/atomplasma/`, `/git-visualizer/`), the footer, the structured data and the tests. The pages themselves (`src/pages/atomplasma.astro`, `git-visualizer.astro`) compose sections from `src/components/project/` inside `src/layouts/ProjectPage.astro`, which adds the header's section links, the closing call to action and a full-size image viewer.

- Only features marked `implemented` are shown as available; the tests fail if a project without a release claims one or shows screenshots.
- Git Visualizer (`v0.4.0`, beta) pulls its facts and real webview captures from [`ViviaTech/git-visualizer`](https://github.com/ViviaTech/git-visualizer), showing its interactive Map/List/Details/Compare stage, feature spotlights, `.vsix` build guide and browser preview instructions.
- A demo video can be added later as a stage view or a spotlight.

### Atom Plasma's captures

The hero shows the same desk on five wallpapers, each themed by Atom itself, plus its launcher over each. They were made with Atom's own nested-session tool, which renders the real shell on a virtual screen without touching the live desktop:

```sh
cd ~/.config/plasma-rice && tools/nested/showcase.sh ~/Pictures/Wallpapers/<file> <outdir>
```

It writes `desk.png`, `home.png` (the launcher), `game.png` and `look.png` at 2560×1440 and prints the palette Atom computed. Before publishing: the desk shows the capture machine's `~/Desktop` icons top left, so paint that corner back from the wallpaper (it lines up pixel for pixel); crop the 16 px black band off the top; never publish `game.png` (a private game library) or `look.png` (the wallpaper collection). Then add the look to `src/data/projects/atomplasma-looks.ts` with Atom's printed accents. The bento's islands close-ups are crops of two desks.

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
projects: [atomplasma]
resources:
  - label: Something worth reading
    href: https://example.com/
cover: ../../assets/journal/my-photo.jpg
coverAlt: What the image shows, for people who can't see it.
---

The article, in Markdown.
```

The Journal page, homepage, related articles, RSS feed and sitemap update themselves. Topic filters appear once there are 6 articles across 3 topics, and pages of 9 once there are more than 10. Without a `cover`, an article gets a circuit board generated from its filename.

## Where things live

| To change | Edit |
| --- | --- |
| Email, phone, nav, booking, analytics | `src/lib/site.ts` |
| A project's facts, versions, install steps | `src/data/projects/*.ts` |
| Team names, roles, bios, photos | `src/components/Team.astro` and `src/assets/team/` |
| Colors, type, spacing, motion | `src/styles/tokens.css` |
| A section's hue, a heading's highlighted word, card spotlights | `data-tint="cyan\|azure\|violet\|pink"`, `<span class="hl">`, `data-spot` (styles in `src/styles/base.css`, behaviour in `src/scripts/main.ts`) |
| Homepage sections | `src/components/` and `src/pages/index.astro` |
| Product page layout | `src/layouts/ProjectPage.astro` |
| Retired URLs | `redirects` in `astro.config.mjs`, stubs in `public/` |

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
