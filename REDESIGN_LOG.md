# Redesign log

Running log of the "living app" redesign (plan: `REDESIGN_PLAN.md`). Newest entries at the bottom of
each section. If context resets: read "Resume here" first, then the latest milestone entry.

## Resume here

- **Branch:** `redesign` (from `main` at f5b210a). Each finished milestone merges into `main` and is
  pushed (owner allowed direct pushes). Git identity: `-c user.name=zinoxx -c user.email=zinoxx0@gmail.com`.
- **Workspace outside the repo:** `~/Projects/vivia/redesign/`
  - `PLAN.md`, `PLAN-DRAFT.md`, `SERVICES-COPY-DRAFT.md`
  - `shots/before/` (live site, 2026-11-28, 375/768/1440/2560, fold + full), `shots/refs/`, `shots/<milestone>/`
  - `metrics/before/` Lighthouse JSON
  - `tools/bin/npm|npx` (npm 12 shim: `export PATH=~/Projects/vivia/redesign/tools/bin:$PATH`),
    `tools/pw/` (Playwright Chromium: `PLAYWRIGHT_BROWSERS_PATH=~/Projects/vivia/redesign/tools/pw`),
    `tools/shoot.mjs <base> <out> [widths] [paths]`, `tools/lh.sh <base> <out> mobile|desktop [paths]`
  - `wallpapers/candidates/` (copyright-free wallpapers found by Gemini, with LICENSES.md)
- **Keep-awake:** user unit `claude-keepawake` (`kde-inhibit --power --screenSaver sleep infinity`).
  No settings were changed (kscreenlocker Autolock was already false; PowerDevil turns the display off
  after 30 min on AC, which the inhibitor holds). **When finished: `systemctl --user stop claude-keepawake`.**
- **Preview server:** run as a user unit (dies with the session otherwise):
  `systemd-run --user --unit=vivia-preview --working-directory=$HOME/Projects/vivia/viviatech.github.io /usr/bin/node node_modules/astro/bin/astro.mjs preview --port 4321 --ignore-lock`
- **Gemini:** T3 `delegate_task`, provider `antigravity`, model `gemini-4-neon`, `thought_level: xhigh`.

## Baseline (live site, 2026-11-28)

Lighthouse mobile: home 100/100/100/100 (LCP 1.2 s, CLS 0.008, TBT 0, 259 KB) · atomplasma 100/99/100/100
(LCP 1.5 s, 231 KB) · git-visualizer 100/100/100/100 (78 KB, old page) · journal 100s (113 KB) ·
contact 100s (69 KB). Desktop: home 100s (LCP 0.3 s, 193 KB), atomplasma 100/99/100/100.

## Decisions

- 2026-11-28 · Owner answers recorded in REDESIGN_PLAN.md §0.
- 2026-11-28 · The wallpapers in the current Atom captures must not stay published (owner, answer 8).
  They appear in the Atom hero stage, spotlights, the homepage project card and the "Introducing Atom
  Plasma" Journal cover. All get replaced with captures on copyright-free wallpapers (M6, captures early).

## Milestones

### M0 · Setup (2026-11-28)
- Keep-awake unit started; npm shim + Playwright Chromium + Lighthouse in `~/Projects/vivia/redesign/tools`.
- Committed the pending Git Visualizer v0.4.0 work on `main` (f5b210a, build green); branched `redesign`.
- Before screenshots: 80 files in `shots/before/`. Baseline Lighthouse above.
- Gemini is searching for copyright-free wallpapers (→ `wallpapers/candidates/`).

### M1 · Foundations (2026-11-28)
- `scripts/motion.ts`: one motion preference (system default, visitor's choice wins, remembered,
  synced across tabs); `html[data-motion]`; Motion switches in the hero and the footer. The circuit
  uses it. The prepaint script applies the choice before first paint.
- Transitions: old page leaves in 180 ms, new arrives in 550 ms with a 10 px rise; the header keeps
  its own name. Card → hero morph (`data-morph` on the link, `data-morph-source`, `data-morph-target`
  on the next page; name set only for that navigation in `pageswap`/`pagereveal`). Firefox: an
  entrance (`html.enter main`) only when arriving from another page of the site.
- Speculation rules: prefetch, moderate (hashed inline JSON). Firefox: hover/focus prefetch in `enhance.ts`.
- Tokens: `--sunk`, `--veil`, `--ink*`, `--on-ink`, `--dur-exit/enter/glide`.
- Micro-interactions: primary button signal sweep (22% of the section hue), press 0.98, drawn
  underlines (`.draw`, footer), card tilt ≤ 2.4° (`data-tilt`), copy confirmation colour, focus
  rings easing in, gliding nav underline (one `.nav__ink` per nav).
- `enhance.ts` loads on idle (nav ink, tilt, prefetch fallback, copy colour) so non-heavy pages stay
  under 6 KB critical. `?perf` loads a frame-time HUD.
- `dist.test.ts` now walks dynamic imports and budgets deferred JS (home 14 KB, Atom 18 KB, GV 8 KB,
  others 4 KB). Decision: `/git-visualizer/` joins the "heavy" 18 KB pages (it's a product page with
  an interactive stage, like Atom's; it was at 6.18 KB).
- Checks: build green, verify:ui clean (10 pages × 5 widths), Chromium behaviour script and Firefox
  (entrance class, no errors) fine.

### M2 · Aperture spike (2026-11-28)
- Raw WebGL2, no library: `src/scripts/aperture/{index,scene}.ts`, `components/Aperture.astro`.
  Pose-tuning tools: `tools/appose.mjs` (force poses per section), `tools/apscroll.mjs` (scroll path),
  `tools/bench.mjs` (GPU ms/frame, headless, `VK_ICD_FILENAMES=…radeon_icd.json` + ANGLE Vulkan for the
  680M), `tools/perf.mjs` (headed real scroll; the AMD GPU can't drive a window here, so iGPU numbers
  come from bench.mjs).
- Spike GPU: 0.9 ms/frame at 2560×1440 on the 680M; 144 fps on the RTX. Verdict: go.
- Gemini's spike review (thread "Gemini review: Aperture spike"): neon over metal, aliasing, fixed
  fog, early anchors, mask overflow, "slide-prop" choreography. All adopted (M5 below).

### M3 · Services (2026-11-28)
- `src/data/services.ts` feeds the homepage section and the new `/services/` page. Groups:
  **Technology** (available now) and **Online presence** (taking projects, per the owner), named by me.
- Included after weighing (owner left it to me): optional ongoing care, platform names (WhatsApp,
  Instagram, TikTok, YouTube Shorts, Google Business Profile), kinds of businesses served. Left out:
  prices/tiers/counts, billing of third-party costs, any location or rollout, outreach, economics.
- `ServiceVisual.astro`: three line drawings (website → contact, 9:16 captions + timeline, listing
  checklist), labelled "Demonstration, not a client." / "Illustration.", animated only while on screen
  with motion on; reduced motion rests complete.
- New enquiry type "Online presence" (`presence`) in `site.ts` and the Worker's TOPICS.
- `/services/`: per-service hue, sticky summary + detail (who, what, isn't, steps, needs, rules), promise list.

### M5 · Aperture complete (2026-11-28, done before M4)
- Geometry: band with a real recessed groove (light in its floor, lighting its walls); five bezel
  arcs on a slower spring that settle back into register with five marks on the band (iris).
- Material: lifted base, broad softbox + turned-metal (circumferential) streak, cool fill, slate
  Fresnel with a hint of hue; derivative-filtered ticks and specular (no shimmer).
- Fog relative to the ring's distance; poses anchored near section centres with a dwell curve;
  springs ω 2.4 (arcs 1.6); coarse text masks (≤ 16), feather 130 px, cap 0.16.
- Choreography: camera fixed, the ring opens monotonically from a horizon (About) to facing you
  around the invitation (Contact), spinning one way; hero untouched (ring out of sight below).
- Homepage CTA: no second circuit there now; the closing word keeps the brand gradient (`gradient` prop).
- Tiers: phones/Save-Data, reduced motion or paused motion, no hardware WebGL2 → two still layers
  (band, arcs) rendered from the scene (`tools/stills.mjs`, `?aperture=now,force,still`), AVIF 1–10 KB,
  screen-blended, drifting apart with scroll (CSS scroll timeline), static under reduced motion;
  fetched only for those visitors (lazy + display:none).
- Measured: 680M 0.83–1.0 ms/frame at 2560×1440; RTX 144 fps scrolling, also at 4× CPU throttle;
  Lighthouse home mobile 99/100/100/100 (LCP 2.0 s, 307 KB), desktop 100s; /services/ 100s.

### M4 · Project navigation (2026-11-28)
- Header breadcrumb → project switcher (native `popover`, light dismiss/Esc, `@starting-style` entry);
  phone menu gets a Projects group. `components/project/NextProject.astro` before each project page's
  closing CTA ("Also by ViVia · n of N"), its cover morphs into the next hero.

### M6 · Atom Plasma, part 1: clean captures (2026-11-28)
- Wallpapers (Gemini found 15; I verified licences via the Commons API): aurora (C. Adams, NPS, PD),
  summit (lumoplank, CC0), dunes (Patrick Myers, NPS, PD), night sky (Chris Wonderly, NPS, PD), forest
  (Jacob W. Frank, NPS, PD), sunset/Joshua tree (Alessandra Puig-Santana, NPS, PD). Originals +
  LICENSES.md: `~/Projects/vivia/redesign/wallpapers/`; 16:9 crops in `wallpapers/final/`.
- Captures: `tools/atom-showcase-clean.sh` (a copy of the rice's showcase.sh, rice repo untouched):
  empty desktop folder (no ~/Desktop icons), curated `XDG_DATA_DIRS` (all of /usr/share but only
  neutral apps: no games, game art or anime launcher icons), no copied activity history, only desk +
  launcher Home. Calendar and control centre were NOT captured (they'd show personal calendar events,
  Wi-Fi and Bluetooth names). Top 16 px band cropped.
- Atom chose Soft for aurora, summit, dunes and sunset, Void for the night sky, Light for the forest.
- All old captures and the repo-doc spotlight images (which showed the old wallpapers) are removed
  from the site: stage, spotlights, homepage card, Journal cover.

### M6 · Atom Plasma, part 2: the page is a screen too (2026-11-28)
- `src/lib/atom-engine.ts`: Atom's analyse / mood_of / _accent_hues / build_v2 ported (pure TS, shared
  by build time and browser). `tests/atom-engine.test.ts` + `tests/fixtures/atom-golden.json` (Atom's
  own Python output with its exact thumbnail pixels): every role in every mood within ΔE 0.004. File-
  based check (sharp vs Pillow resizing) compares mood + primary only: the Joshua-tree sunset sits on
  one of Atom's own decision boundaries (which cluster becomes the secondary flips between the 3840 px
  and 1920 px copies in Atom itself).
- `AtomDesk.astro` + `atom-live.ts` + `atom-desk.css`: hero = the wallpaper as a desktop with the intro on
  it; a bar of islands fixed to the screen's bottom edge (jewel → launcher, wallpaper pins + your own,
  meters = Atom's live L/C/vivid + mood, Theme → sheet, clock). Flush notches over the desk, floating
  after it, fused full-width ("docked") while a full-width image (`[data-window]`: the real stage) is
  under it. Theme sheet (popover) morphs out of the status island: Mood (Auto + 5), Material (7),
  Launcher (Atom's rings / Simplified), your own image, Shuffle (R), Atom's pick. Light mood lights
  Atom's surfaces only; the page base stays dark (owner). State in localStorage + `?look=&mood=&material=&launcher=`.
- Your own image: createImageBitmap → 96 px thumbnail → analysePixels in the browser; painted on a
  canvas (no `blob:` needed in the CSP). Drop, paste or pick.
- `atom-glass.ts`: Atom's `liquid_glass.frag` ported to WebGL2 (Liquid glass + Aurora silk), drawn behind
  the islands on the desk only, cover-fit sampling of the same wallpaper; CSS approximations elsewhere.
- Bug found and fixed: the bar inside the desk's isolated stacking context was painted under later
  sections; the bar, sheet, launcher and drop overlay now sit outside the desk element.
- The real captures moved to a "Real desktop" section right under the desk; the stage mirrors the
  desk's wallpaper (`atom:look` event), no tour or chips any more.
- Fixed while here: install steps were h4 under h2 (heading order); the motion switch's accessible
  name now starts with its visible text. Privacy page updated (two local preferences; your own image
  never leaves the browser).
- Lighthouse /atomplasma/: mobile 100/100/100/100 (LCP 1.2 s, 210 KB), desktop 100/100/100/100.

### M7 · Git Visualizer: run it here, you are HEAD (2026-11-28)
- Live demo: `public/demo/git-visualizer/` = the extension's real webview (bundled from its source with
  its own esbuild), its CSS, a static copy of its fictional sample repo (1,105 commits, 45 branches;
  fictional authors at example.com) and `demo.js`, a stand-in for the VS Code API that answers details,
  line stats and two-commit compare in the browser from per-commit tree changes + file contents (LCS
  line diff), and shows "In VS Code this would…" for editor actions. Own strict CSP (no inline anything).
  Opens on the Map view. Sizes (gzip): webview 33 KB, data 55 KB, CSS 5 KB; fetched only on click.
- Rebuild: `node scripts/gv-demo/build.mjs <git-visualizer checkout>` (needs `npm install` there). The
  generated files are committed (GitHub Actions has no checkout of the extension).
- **Upstream bug (owner: tell the coworker):** `ViviaTech/git-visualizer` at 4a4416a doesn't compile:
  `src/core/layout.ts` line 36 has four stray copies of `const raw = [...snap.commits].reverse();`
  inside `findMainRef`. Deleting them fixes it (type check + the repo's 27 tests pass). I patched only
  my local clone (`~/Projects/vivia/redesign/gv`), never pushed there.
- Page: the stage's dock has "Try it live" (desktop: swaps in the real webview in a sandboxed same-
  origin frame; phones: opens the demo page), "← Screenshots", Dark/Light (forwarded to the frame),
  "Open full screen". CSP: `frame-src 'self'` on /git-visualizer/ only; dist tests exempt `demo/` pages
  and allow framing only on /book/ and /git-visualizer/.
- Spine (`GitSpine.astro`, `git-spine.ts`): sections = commits on main (`data-commit`), two side
  topics as branches (`data-branch`: feat/also-0.4.0, fix/troubleshoot), `tag: v0.4.0` on Release, HEAD
  follows the reader (lit line + ring), last branch dashes into the next-project panel. Wide screens
  only; the HEAD chip (bottom-left) and the `/` log jumper (j/k/Enter, filter) work everywhere.
- Gotcha: a TS file without imports is a global script; `interface Node` there merged into the DOM's
  Node and broke typing site-wide. git-spine.ts is a module now (`export {}`).
- Lighthouse /git-visualizer/: mobile 99/100/100/100 (LCP 2.0 s, 252 KB), desktop 100s.

### M6 follow-up · Gemini's review of the Atom page (2026-11-28)
- Fixed: meters never filled (CSS beat the SVG attribute → `--v` custom property); Light mood with
  Clear/Liquid/Blur unreadable when floating; floating bar over the footer (padding) and over the stage
  controls (moved onto the frame's corner); phones: launcher forced to rows < 640 px, desk note in flow,
  pins scroll instead of hiding, 44 px touch targets; dangling aria-labelledby; R only while the sheet
  is open; dead `atom-still`; stage caption honest for your own image, its swatches stay Atom's own;
  glass waits for the first wallpaper, updates for a second own image, clamps huge images to 2560 px,
  canvas blur fallback without `ctx.filter`, context-loss fallback to CSS, cached uniforms; same file
  can be re-picked; drag overlay can't stick; resizes throttled; sheet follows its island on scroll;
  launcher order follows the page, Home/End keys; "Reset style"; a close button and Atom's reasoning
  (accent dots + lightness/chroma/vivid) in the sheet; desk note now invites: pick, drop, open Theme.
- Not done: glass cross-fade between wallpapers (nice-to-have); Firefox can't animate the popover's
  close (it snaps shut there).

### M7 follow-up + M8 + M9 start (2026-11-28)
- Gemini's GV review: **the demo's data.json carried my git identity** (build read the global git
  config for "Only my commits"): fixed (fictional "Marta Reis"), pushed straight to main as cc18b75.
  Note for the owner: that address is the commit author email anyway, so nothing new was exposed.
  Harness hardened (fetch errors, copy result, origin, Light Modern tokens, standalone bar).
- M8: `npm audit fix` (astro, fast-xml-parser) → 0 vulnerabilities; outgoing morph half moved to
  enhance.ts (JS budget); README updated (Projects, demo, captures, motion/Aperture).
- M9 (Portuguese): architecture by me (astro i18n, `src/i18n/{index,client}.ts`, Header with language
  switch, hreflang in Seo, `<html lang>`, NAV `pt` labels, `src/pages/pt/privacy.astro` wrapper). The
  bulk (wrappers, every string, data getters, client strings, tests) is delegated to Gemini (thread
  "Translate ViVia site to European Portuguese"), uncommitted in the working tree. **Resume: when it
  reports, review `git diff --stat`, build, verify:ui, screenshot /pt/ pages, then commit + push.**
- GV fixes, done after M9 (were pending): hero CTA "See Inside"
  → "Try it live" (scroll + launch); a Try-it-live pill on the stage's corner (dock is below the
  fold); spine labels only when x ≥ 132; HEAD should follow branches and the next panel; HEAD chip
  only after #top; spine contrast 40% / 11 px; log jumper: reopen must unhide all, ArrowUp from the
  filter, Enter follows the first match; remove the useless same-origin sandbox, add
  allow="clipboard-write"; double divider in live mode; git-stage tour should follow the motion switch;
  clear the pre-decode timer.

### M9 · Portuguese (2026-11-28)
- Gemini did the bulk on my architecture (thread "Translate ViVia site to European Portuguese"):
  wrappers under `src/pages/pt/`, every string via `t({ en, pt })`, data via `getSite/getProjects/
  getProject/getLooks/getStageViews/getServices(locale)` deep-merging `*-pt.ts` overrides
  (`merge()` in `src/i18n/index.ts`), client strings via `src/i18n/client.ts`, contact composer split
  into `contact-composer.ts` (budget). Journal articles stay English (PT chrome + "Este artigo está
  disponível apenas em inglês.", `lang="en"` on the article). I verified: build green (50 + 9 tests,
  0 errors), verify:ui clean on 19 pages × 5 widths, no Portuguese on English pages, PT pages only
  keep English in article summaries and quoted tool UI.
- Found while checking: **every scroll-linked CSS animation was dead** (header and Journal reading
  progress, the Aperture stills): the minifier folds `animation` + `animation-timeline` into one
  shorthand that browsers reject. Written as longhands now (comment in place). The stills now fade in
  past the hero as designed.

### GV follow-up (2026-11-28)
- Hero CTA "See Inside" → "Try it live" (scrolls to the stage and launches; phones: the demo page);
  a "Try it live" pill on the stage's corner; HEAD follows side-topic branches and the branch to the
  next project (ring + label move there); HEAD chip hidden while the hero is on screen; spine contrast
  40 %, labels 11 px and only when there's room (x ≥ 132); log jumper reopens unfiltered, ArrowUp from
  the filter goes to the last entry, Enter follows the first match (Esc first clears the search, a
  second Esc closes: native search-field behaviour); no pointless same-origin sandbox, the frame gets
  `allow="clipboard-write"`; the stage tour follows the site's motion switch; the pre-decode timer is
  cleared; no double divider in live mode.

## Copy to review (for the owner)
- Atom Plasma: the desk note ("A web recreation running Atom's own palette engine…"), the "Real
  desktop" section intro, the new spotlight titles/texts in `src/data/projects/atomplasma.ts`, the
  Theme sheet note, the privacy page's new paragraph.
- Portuguese: all of it deserves a native read, especially Gemini's flagged choices: "Mood" →
  "Estilo", "Real desktop" → "Ambiente real" (nav), "Est. 2026" → "Desde 2026", Git terms kept in
  English (branches, commits, merge), "Research" → "Investigação"; overrides in `src/data/*-pt.ts`.
- Services: `src/data/services.ts` (all Online presence copy, promises, steps, rules) and the
  homepage/`/services/` intros. Draft rationale: `~/Projects/vivia/redesign/SERVICES-COPY-DRAFT.md`.

## Unfinished / open
- GitHub Dependabot reports 3 vulnerabilities (1 moderate, 2 low) on main: check `npm audit` in M8.

### Logo flight replaces the Aperture ring (2026-11-28)
- Owner didn't like the machined ring; a contour-field / thread lab (`redesign/tools/bglab/`) was "not bad"
  but too passive. Owner's idea, built as specified in `LOGO_FLIGHT.md`: the logo itself lifts off the hero
  and frames each section. Same engine, loader, tiers and tools; new parts (band halves, five arcs, the V's
  two strokes as thin slabs with the SVG's gradients), screen-space poses pinned to their sections,
  project hover (lean, turn, accent), seamless SVG→GL handoff (`html.logo-flight`), circuit fades with scroll.
- Measured: 680M 0.66–0.85 ms/frame at 2560×1440. Stills re-rendered (`tools/logostills.mjs`).
- Homepage services: two side-by-side panels with display-size titles (−45 % height). Their foot is a
  `div`: a `<footer>` there was picked up as the page footer by `querySelector('footer')`.

### Project cards, ring reactions, idle motion, phone logo (2026-12-01)
- Owner: visitors didn't see that the project cards open. Live cards are now raised and end on a
  "● Stable · View project →" line (white text, tinted arrow: the page's "Details →" language; "View →"
  on tight tiles); the Motion Capture teaser sits flat in the tray. Hover: 2 px lift, edge in the
  project's accent.
- The homepage logo also reacts to the Motion Capture card, the Online presence services and the team
  (two-colour light per person), and moves on its own while a section is read (LOGO_FLIGHT.md Round 10).
- Phones that passed the logo test show only the live logo (no 2D mark or stills beside it).
