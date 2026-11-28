# ViVia redesign plan (approved)

<!-- Approved by the owner on 2026-11-28. Owner's answers are in "0. Approved with these decisions"; they override anything below. -->

## 0. Approved with these decisions (owner, 2026-11-28)

1. The pending Git Visualizer v0.4.0 work is the base (committed as f5b210a).
2. The live Git Visualizer demo is approved: the extension is ViVia's own code (a coworker's).
3. The local-presence services are **live: "Now taking projects"** (not "in preparation").
4. Group naming: my call (may debate with Gemini).
5. **Translate the whole site: English and Portuguese.** The last milestone (M9); implementation is my call.
6. Unsure items from the services docs: my call (may debate with Gemini).
7. Atom's Light mood: showcase it **without turning the page white**. The page base stays dark (serious
   applied-tech look); islands, sheets, launcher and windows may go light.
8. **Do not publish the current wallpapers** (and no anime/illustration). Use copyright-free photographic
   wallpapers suitable for a business; recapture Atom with them so captures and the live backdrop match.
9. Atom's showcase tool (nested session) may be used, the desktop too, with **no shortcuts/icons visible
   and nothing personal** (messages, names, notifications).
10. The Aperture direction: my call.
11. Pushing to `main` is explicitly allowed.


Repo `~/Projects/vivia/viviatech.github.io` (Astro 7, static, GitHub Pages; push to `main` deploys).
Live: https://viviatechnologies.com. Draft v1: `PLAN-DRAFT.md`. Services copy: `SERVICES-COPY-DRAFT.md`.
On approval this file becomes `REDESIGN_PLAN.md` in the repo, next to a running `REDESIGN_LOG.md`.

---

## 1. Codebase findings and constraints

**Stack.** Astro 7 static output, no UI framework; client code is plain TS in `src/scripts`, and every
page works without JS. Geist + Geist Mono, self-hosted. Tokens in `src/styles/tokens.css` (dark only,
`--bg #05070d`, logo hues cyan `#00f5eb` → azure `#2a8cff` → violet `#8a6cf0` → pink `#f56edb`, ink
variants for text, motion tokens: expo-out ease, 180/260/650 ms).

**Already there, and kept:**
- Hero: a real two-layer PCB autorouter routing traces into the gaps of the SVG logo ring, with a calm
  3.5 s draw-in and a remembered pause control. It pauses off-screen, in hidden tabs, under reduced motion.
- Per-section logo hues (`data-tint`), headings that ink one word on scroll, cursor spotlights,
  "Why ViVia" following the reader, statements that read themselves in.
- **View transitions already partly exist:** `@view-transition { navigation: auto }` with a 320 ms
  cross-fade, the header named `site-header` so it stays put, and `animation-timeline: scroll()` on
  the reading-progress bar. New work builds on these rules instead of adding parallel ones.
- Atom Plasma: 5 real captures (wallpaper × desktop/launcher) that glide the page accent to Atom's
  own computed palette (`src/lib/palette.ts` ports Atom's `analyse`, `mood_of` and `_accent_hues` at
  build time, but not `build_v2`, which produces the full scheme).
- Git Visualizer: an **uncommitted** v0.4.0 rework sits on `main` (from a Gemini session on 27 Nov,
  23:20: real webview captures, Map/List/Details/Compare stage, `.vsix` install). The live site still
  shows the older "in development" page.

**Constraints that shape the plan:**
- **CSP is a `<meta>` tag.** No inline `style=""`; inline scripts and styles need hashes. `tests/dist.test.ts`
  also forbids `frame-src` anywhere but `/book/` and requires the site header, main nav and one h1 on
  every page. A live-demo page needs explicit, narrow exemptions.
- **No SPA router:** Astro's `<ClientRouter />` doesn't work with Astro's CSP. Transitions stay native
  cross-document View Transitions (Chrome, Edge, Safari). Firefox (Zen 1.24 = Firefox 160) supports only
  same-document transitions, so it gets an entrance-only fallback.
- **JS budget test:** ≤ 18 KB gzip on heavy pages, ≤ 6 KB elsewhere; today it only follows static
  imports. I'll extend it to walk dynamic `import()` chunks and give deferred chunks their own budgets.
- **Reduced motion is a hard cut today** (`transition-duration: 0.01ms !important` site-wide), so the
  reduced-motion fallbacks are static stills, not slow fades.
- **Hard-coded dark colours** (`#05070d`, `#070a11`, `#eef1f7`) in base.css, Header and AtomStage must
  become tokens before anything can turn light (Atom's Light mood).
- **Scroll-driven CSS is now cross-browser** (Chrome, Safari, Firefox 159+), so CSS drives scroll
  effects, with the existing IntersectionObserver code as the fallback.
- Gates: `npm run build` (tests, `astro check`, build, dist checks) and `npm run verify:ui` (Playwright
  + axe at 375–2560 px, fails on console errors, CSP violations and sideways scroll).

**What the screenshots show** (`shots/live-2026-11-28/`): a strong hero, then six sections in a row
with the same split heading on flat `#05070d`, ~150 px of empty dark between them, and nothing tying
the page together spatially. Services lists only tech. The project pages are good product pages that
read like documentation: you look at the product and never touch it.

---

## 2. References, and what I take from each

| Site | Taking | Not taking |
| --- | --- | --- |
| **Igloo Inc** · [igloo.inc](https://www.igloo.inc) · Awwwards Site of the Year 2024 (abeto) | One monumental object as the protagonist; scroll moves the *camera*; slow, cold, grand pacing; chapters as camera positions. | The scroll-jacking, the full-screen-only layout. |
| **Raycast** · [raycast.com](https://www.raycast.com) | A few huge, lit 3D forms on black, cropped by the viewport, as the whole hero; plus keyboard-first UI with visible shortcuts. | Their red beams, the 3D keycap art. |
| **Lusion / Oryzo** · [lusion.co](https://lusion.co), [oryzo.ai](https://oryzo.ai) · Site of the Month, Apr 2026 | One physically lit object with *weight*: input through damped springs, light sliding over surfaces; the site as the capability demo. | Their playfulness and warm palette. |
| **Linear** · [linear.app](https://linear.app) | Restraint in dark UI: hairlines, type rhythm, app-grade micro-interactions. | Layout, gradient glow. |
| **Stripe** · [stripe.com](https://stripe.com) | A few-KB hand-written WebGL canvas that pauses off-screen: WebGL doesn't need Three.js. | The gradient look (owner dislikes cheap gradients). |
| **GitHub homepage, 2020–21** · [narrative](https://github.blog/news-insights/company-news/how-we-designed-and-wrote-the-narrative-for-our-homepage/), [performance](https://github.blog/engineering/user-experience/making-githubs-new-homepage-fast-and-performant/) | The git line that runs down the page and lights as you scroll; transform/opacity only; IntersectionObserver over scroll listeners. | The illustrations and the globe. |
| **Material Theme Builder** · [m3.material.io/theme-builder](https://m3.material.io/theme-builder) | Drop an image and the whole interface re-themes: Atom's interaction model, running Atom's *own* algorithm. | Material's look. |
| **Ableton Learning Synths** · [learningsynths.ableton.com](https://learningsynths.ableton.com) | The page is the instrument: every explanation sits beside the control that demonstrates it; play first, read second. | Its bright, playful styling. |
| **Codrops**, "Infinite Liquid Glass Grid" · [Sep 2026](https://tympanus.net/codrops/2026/09/08/building-an-infinite-liquid-glass-grid-with-three-js-webgpu-and-tsl/) | Bevel refraction faked on flat planes over a known texture: the same trick Atom's Liquid glass uses on cached screen textures. | WebGPU/TSL. |

Techniques and feel only, never layouts. What you see stays ViVia: the ring, the four logo hues, the
circuit, Geist, near-white ink buttons, mono metadata.

---

## 3. Concepts

### 3.1 Home: "Aperture" (fill the void)

**One object.** Below the hero lives a single colossal ring: dark, machined, optical glass, like a
precision instrument in a dark room. Its bezel is cut into **five segments at the logo's own gap
angles** (18°, 90°, 162°, 234°, 306°), so it echoes the ViVia mark without being a 3D logo: no V, no
lettering, no particles. Only its bevel catches light: a thin Fresnel edge in the current section's
hue, plus a few fine engraved ticks along the rim. No haze, no bloom, no colour spill.

**The journey:**
1. **Hero (unchanged):** the circuit routes into the flat SVG ring exactly as today. Nothing new
   moves during the 3.5 s intro.
2. **Horizon:** once the intro has finished, the top of the giant ring's rim fades in at the hero's
   bottom edge over 2 s, as a thin arc of light below the fold: the small ring above, the colossal one
   rising beneath. It is a single still frame while the circuit is still running, so the two canvases
   never animate together.
3. **Scrolling:** the canvas sits fixed behind the homepage and the camera flies a path keyed to
   sections (critically damped springs, no bounce, native scroll left alone):
   - *About:* the ring rises and fills the upper right as a vast arc seen almost edge-on, mostly out of frame.
   - *Projects → Why ViVia → Services:* the ring turns slowly on its axis; its lit edge travels
     cyan → azure → violet → pink with each section's `data-tint`. Scrolling already travels the
     gradient in the headings; now the light does too.
   - *Contact:* the camera aligns with the ring's axis and you look straight *through* the aperture,
     which frames "Let's make something happen." (On the homepage, that band drops its own circuit
     canvas so there's one background, not two.)
   - *Footer:* the edge light dims to an ember.
4. **Cursor:** the ring tilts at most 3° toward the pointer through a damped spring, and the specular
   glint slides along the bevel with it, as if you were holding the light.

**Readability:** the shader caps brightness inside the content column; light only lives in the gutters
and between sections. Text stays ≥ 4.5:1 against the worst frame, which the verify script checks by
sampling screenshots.

**Tiers, chosen at load:**
- *Desktop with real WebGL2:* the live scene, after the intro and idle. Software renderers
  (SwiftShader, llvmpipe, which is what Lighthouse uses) are detected and get the still.
- *Phones, Save-Data, software GL, or a slow first-frames probe:* a pre-rendered still in two layers
  (the ring and its edge light), rendered from the real scene by a script, drifting at slightly
  different rates via CSS `animation-timeline: scroll()` for real depth at almost no cost.
- *Reduced motion:* one calm still, no drift, no tilt (the site's reduced-motion rule is a hard cut,
  so no fades either).
- *Everyone:* the hero's "Circuit" pause control becomes a site-wide motion switch (circuit, Aperture,
  tours), remembered.

**Also on the homepage: a rhythm pass.** Six identical split headings in a row is part of the
monotony.
Without changing the content, I vary the cadence: Projects gets one wide visual anchor, section gaps
tighten, and the Aperture's quiet stretches line up with the breaks between sections.

### 3.2 Atom Plasma: "This page is a screen too"

**Framing:** Atom themes every screen you plug in from its wallpaper. On this page, *the website is
one more screen*. From the first second the page is a desktop: the chosen wallpaper is the page's
backdrop (dimmed by Atom's mood veil), content sections are windows in the chosen material, and a bar
of Atom islands sits at the bottom of the viewport. The real captures stay the proof inside their frame.

**The island bar (visible from second 0, replacing the stage's current dock):**
`[launcher jewel] [wallpaper pins: Lake · Night · Sunset · Dusk · Clouds · + yours] [meters] [status ▸ Theme] [clock]`
- **Wallpaper pins** switch the look. "+" lets you **drop, paste or pick your own image**: it's
  analysed in the browser (Atom's analysis runs on a 96 px thumbnail, so a few milliseconds, with no
  worker and no upload) and the whole page re-themes over 1.2 s.
- **Meters** show Atom's live analysis of the current wallpaper as three thin rings, the way Atom's
  meters island shows CPU, RAM and GPU: lightness, chroma, vividness, with the mood it chose
  ("Neon"). Real numbers from the real algorithm, in Geist Mono.
- **Status ▸ Theme** grows the Theme sheet out of the island, the way Atom's popups morph out of the
  island you click (one sheet, shape-morph, 260 ms):
  - **Mood:** Auto (Atom's pick) · Neon · Soft · **Light** · Void · Graphite. Light turns the whole
    page light: the standout moment, one click away (Clouds is light by itself).
  - **Material:** Solid · Satin · Aurora · Sanded glass · Blur · Clear · Liquid glass. All seven real
    names, each tile a live preview. Windows, islands and the sheet take the material.
  - **Launcher:** Atom (orbital rings) · Simplified (rows).
- **Launcher jewel** opens the page's own launcher: this page's sections, the other ViVia projects and
  home, on orbital rings around a glass core (or as rows). Fully keyboard-driven.
- **Clock:** the real time.
- **Docking:** when a full-bleed "maximized window" (the stage, the spotlight images) reaches the bar,
  the islands fuse into one docked bar over 260 ms and separate after. Real Atom behaviour,
  demonstrated by the page's own layout.
- **Shuffle** (`rice.py random`): `R` or a small button. Choices live in the URL hash (shareable) and
  are remembered; "Reset to Atom's pick" undoes everything.
- **Phones:** the bar collapses to one pill (jewel + theme); the sheet becomes a bottom sheet.
- Header unchanged: "one header everywhere" stands.

**Materials:** six in CSS (tonal gradient; satin sheen + grain; aurora mesh from the three accents;
backdrop blur + grain; plain blur; contrast veil). **Liquid glass** is a port of Atom's
`liquid_glass.frag` (Snell refraction, Cauchy dispersion, Fresnel) to a tiny raw-WebGL2 quad behind
the islands, sheet and launcher only, sampling the crisp wallpaper backdrop, redrawn only on change
(0% idle GPU, like Atom). Fallback: a CSS approximation, labelled the same.

**Engine:** one isomorphic `src/lib/atom-engine.ts` (`analyse`, `mood_of`, `_accent_hues`, `build_v2`)
used both at build time and in the browser, with golden tests against Atom's Python output for the 5
wallpapers and synthetic images. Surfaces and swatches use `build_v2` verbatim; link text is lifted to
WCAG AA where Atom's neon accents would fail as small text.

**Honesty:** a label by the controls reads "Live on this page: a web recreation built on Atom's own
palette engine. Everything in a frame is a real capture." With your own image, the stage caption says
*Web recreation*.

**Cut from v1:** the intensity slider, the Web Worker, the separate "desk preview" box.

### 3.3 Git Visualizer: "Run it here; you are HEAD"

**Centrepiece: the real extension, live.** The hero stage loads the real map capture first (instant,
works without JS), with **"Launch the interactive map"**. That swaps in the extension's actual webview
(Preact + canvas, from its own browser-preview harness and fake VS Code API) in a sandboxed iframe,
running on a curated static snapshot of its *fictional* sample repo (~150 commits, ~15 branches,
fictional authors). Pan, zoom, search, focus a branch, filter by author, open commit details, switch
dark/light. Details and stats are pre-baked; compare runs in the browser from a compact object store;
anything that needs VS Code shows the extension's own "(VS Code would …)" toast. On phones it launches
too, with a note that it's best on desktop. The current Map/List/Details/Compare capture switcher
stays as the poster and the no-JS fallback. *(Needs your OK; see Questions.)*

**Around it: the page as a repository.**
- A restrained commit spine runs down the left gutter (on phones, a 3 px rail and a HEAD chip). Each
  section is a commit on `main`, with real git semantics only: `HEAD → main`, `tag: v0.4.0` on the
  release. No fake hashes.
- Side topics (light theme, comparing commits, building the `.vsix`, the browser preview) branch off
  as compact callouts beside the spine and merge back. Sections themselves stay on the grid.
- HEAD travels the graph as you scroll; edges behind it carry a soft signal, the homepage circuit's
  signal language.
- `/` opens a **log jumper**: the page as `git log --graph --oneline`, filterable, `j`/`k`/Enter to
  check out (scroll to) a section; `?` lists shortcuts, like the extension's help overlay. It's not
  called Map/List, so it can't be confused with the extension's own modes.
- **The ending:** the spine forks a last branch that curves right into the next-project panel: the
  line leads you to Atom Plasma.

### 3.4 Moving between projects

1. **Header project switcher:** the breadcrumb `ViVia / Atom Plasma ⌄` opens a sheet of every project
   (icon, name, status, one line, thumbnail), current one marked. It stays reachable after the header
   swaps to section links. On phones it lives in the menu dialog.
2. **"Next project" finale** before the closing call to action: a full-width panel, "Also by ViVia ·
   2 of 2", with the next project's cover and question headline. In Chrome, Edge and Safari the cover
   morphs into the next page's hero stage. The shared-element name is set only on the clicked element
   at `pageswap`, so other navigations never morph from off-screen.
3. **Rejected: a persistent side rail.** It would fight the Git Visualizer spine and Atom's island bar,
   costs a column on phones, and with two projects it's mostly empty.

### 3.5 Site-wide

- **Transitions:** extend the existing cross-document setup: header and logo persist; content leaves
  fast (≈180 ms) and enters calmly (≈550 ms, 8–12 px rise); colour glides take ≈1.1 s. Shared-element
  morphs as in 3.4, plus post cover → article cover. The Aperture canvas is excluded from the snapshot
  (the page background shows through) so it never flashes black.
  **Firefox/Zen:** a subtle entrance only (8 px, 0.4 → 1 opacity, 300 ms), no exit delay, skipped on
  back/forward cache restores.
  **Speculation rules: `prefetch` on hover**, not prerender (prerender would run WebGL and analytics in
  hidden pages), with the inline JSON hashed.
- **Scroll-driven:** CSS `animation-timeline: view()/scroll()` first, the IntersectionObserver code as
  fallback. Section entrances, the `.hl` ink, media parallax ≤ 24 px, section-edge signals, progress.
  Transform and opacity only.
- **Micro-interactions:** buttons press to 0.98 and their arrow travels; a light sweep crosses the
  primary ink button on hover; underlines draw from the left; cards get the existing spotlight plus
  ≤ 2° tilt and a 1.03 image ease on fine pointers; the nav's active indicator *glides* between items
  (one element); copy buttons morph to a check; toggles slide; focus rings ease their offset. Fast
  exits, calm entrances, no bounce, and the hero text, circuit and WebGL never all animate at once.
- **Small extras:** in `@media (color-gamut: p3)`, signal hairlines and Atom's swatches step into P3
  `oklch()` for richer colour on good screens, with no added glow.
- **Not doing:** custom cursor, smooth-scroll/scroll-jacking libraries.

---

## 4. Services: new structure

Section **"What we do"**, two groups, both visible and equal in weight. The planned arm must not
outshine the live one.

**Technology · Available now:** software development · hardware development and prototyping ·
technology consultancy · custom technology solutions · technical research and proof of concept.
The existing "starts from the problem" rows, refreshed, with links to real work.

**Local presence · In preparation, early enquiries open** (for small and local businesses):
three cards, each with a restrained animated line diagram in the section's tint (no bright mock-ups):
1. **Websites that bring contact:** a phone outline whose taps flow to Call / WhatsApp / Quote.
2. **Short-form video:** a 9:16 frame, a cut timeline scrubbing, captions appearing word by word.
3. **Google Business Profile:** a listing outline whose fields tick complete.

Under them: **"Works together"** (one presence: site, profile and video) and **"What we promise, and
what we won't"** (no promised rankings, views or leads; scope in writing; you keep your accounts,
domain and files; manager access, never your password; no fake or incentivised reviews).
CTA: **Start an early conversation** → Contact, with a new enquiry type "Local presence". Phone and
email stay prominent for visitors on phones.

**New `/services/` page:** a section per service: who it's for · what you get · what it isn't
(e.g. video ≠ account management, ads or comment replies) · how it works (a flow for *each* service:
the website build, the video brief → permissions → capture → edit, the profile audit → eligibility →
manager access → approval → Google's verification) · what we need from you · our rules (licensed
music, consent on camera, eligibility for Google profiles, Google controls verification). Shareable
anchors (`/services/#websites`). Full draft copy: `SERVICES-COPY-DRAFT.md`.

**Status flag:** one value in `site.ts` switches the group between *In preparation · early enquiries
open* and *Now taking first projects*, so the copy is never ahead of reality.

**Left out on purpose:** prices, package tiers, per-package deliverable counts, economics, launch
plans, prospect lists, outreach scripts, the starting area, payment terms, success criteria, and
(unsure, so out unless you say otherwise) how third-party costs are billed.

---

## 5. Technical approach, budget, measurement

- **Stack stays:** Astro 7 static, CSP meta, no UI framework. **No new runtime dependency:** the
  Aperture and Liquid glass are raw WebGL2 (a single shader each, no bloom passes, no particles), which
  makes OGL or Three.js unnecessary. Mesh or SDF raymarch for the ring is decided by GPU time in the spike.
- **Aperture loading:** nothing 3D before the intro ends. Then, only with WebGL2 on a hardware
  renderer, not reduced motion, not Save-Data: dynamic import, `KHR_parallel_shader_compile` where
  available, a frame-time probe; the still otherwise. Backing buffer capped near 1080p on
  integrated GPUs. Paused when hidden, when the motion switch is off, or when the footer is in view.
  Section positions are measured on resize.
- **Atom:** `atom-engine.ts`; `createImageBitmap(file)` for your own wallpaper (no `blob:` CSP needed),
  bitmaps closed and textures freed on replace; the Light mood rides on the tokenized surfaces.
- **Git Visualizer demo:** built from its repo by a script into `public/` (its own HTML with inline
  JS/CSS moved out, its own CSP), a curated snapshot generator, and narrow `dist.test.ts` exemptions
  for the demo route (frame-src on `/git-visualizer/` only, no site chrome required inside the frame).

**Budget (pass/fail, measured per milestone, logged):**
| Metric | Budget |
| --- | --- |
| Scrolling the homepage | 60 fps: p95 frame ≤ 16.7 ms on the Radeon 680M iGPU at 1440p; no long task > 50 ms after load (one-time shader compile tracked separately) |
| Aperture GPU time | ≤ 3 ms/frame at 1440p on the 680M (timer query if the browser exposes it, else frame pacing) |
| Lighthouse, mobile, default throttling | Performance ≥ 90 home, ≥ 95 other pages; Accessibility, Best Practices, SEO 100 |
| Lab vitals | LCP ≤ 2.0 s desktop / ≤ 2.5 s mobile; CLS ≤ 0.02; TBT ≤ 150 ms |
| Interaction latency | ≤ 100 ms for: theme/mood/material switch, dropping a 4K image, opening sheets and switcher, demo launch click (at 4× CPU throttle) |
| Critical JS, gzip | home/Atom ≤ 18 KB, others ≤ 6 KB (unchanged) |
| Deferred JS, gzip | Aperture ≤ 12 KB; Atom engine + materials + glass ≤ 15 KB; GV spine + log jumper ≤ 6 KB; GV demo (on click, in its frame) ≤ 60 KB + data ≤ 80 KB |
| Page weight | home ≤ 700 KB initial, ≤ 900 KB with deferred; project pages ≤ today + 15% (demo excluded until launched) |

**How it's measured:** a baseline of today's live site first. Lighthouse CLI against the local preview;
a Playwright harness that scrolls each page at a fixed speed for 10 s recording frame intervals and
long tasks, run headed on the real display on both GPUs (RTX 4060 and the 680M via `DRI_PRIME=0`) and
at 4× CPU throttle; paint-flashing and overdraw checks on `backdrop-filter` and large blurs; a `?perf`
HUD for quick checks in Zen; interaction-latency probes; a leak check (5 dropped wallpapers in a row,
memory and textures back to baseline); `dist.test.ts` walking dynamic imports; `verify:ui` on every
milestone; Playwright's Firefox engine as well as Chromium.

**Accessibility:** reduced motion → stills, no tours, no drift; the motion switch for everyone; native
buttons, links and dialogs with visible focus; Atom's launcher, the GV log jumper and the switcher fully
keyboard-driven; text contrast checked against the worst Aperture frame and in every Atom mood
(including Light) by axe at every width.

---

## 6. Order of work, milestones, risks

Working branch `redesign`; each milestone merges to `main` and is pushed once the build and the UI
sweep are green, so the live site only ever gets finished pieces.

| # | Milestone | Contents |
| --- | --- | --- |
| M0 | Setup | Keep the PC awake (inhibitor, no settings changed); commit the pending GV v0.4.0 work; "before" screenshots of every page at 375/768/1440/2560; baselines; `REDESIGN_PLAN.md` + `REDESIGN_LOG.md`; mobile layouts sketched for Atom's bar and the GV spine |
| M1 | Foundations | colour tokenization (Light-ready), motion timings, view-transition extensions, prefetch, Firefox entrance, motion switch, micro-interactions, budget tests (dynamic imports), perf harness + HUD |
| M2 | Aperture spike (time-boxed) | the ring, one camera path, both GPUs measured, screenshots → **Gemini review** → go, adjust, or fall back to the abstract arc |
| M3 | Services | `/services/`, homepage section, three diagrams, contact enquiry type, homepage rhythm pass |
| M4 | Project navigation | switcher, next-project finale, shared-element morphs |
| M5 | Aperture complete | full choreography, the CTA framing, stills and tiers, readability checks → **Gemini review** |
| M6 | Atom Plasma live | engine + golden tests, island bar, Theme sheet, moods incl. Light, CSS materials, launcher, docking, your own wallpaper, URL state, then Liquid glass → **Gemini review** |
| M7 | Git Visualizer | live demo first, then spine, callouts, log jumper, the ending → **Gemini review** |
| M8 | Hardening | every sweep, Lighthouse, frame budgets on both GPUs and throttled, Firefox, final **Gemini review** |
| M9 | Portuguese | EN + PT for the whole site (owner's last TODO), then the final report |

**Each milestone loop:** build → run → screenshot at desktop and phone sizes → critique against the
references → fix → repeat → log → merge → push.

**Risks and fallbacks:**
- *The Aperture reads as a 3D logo or a sci-fi cliché* → the spike exists to find out early; fallback:
  a single abstract arc of edge light (one shader), or the stills everywhere.
- *Frame budget missed* → backing-buffer cap, then the still for that tier.
- *Atom Light mood breaks contrast* → tokenization first (M1), axe in every mood.
- *Liquid glass too heavy or ugly* → the CSS approximation.
- *GV demo harder than expected* (static data for details/compare) → ship the demo without compare
  (toast), or keep the capture switcher only.
- *CSP surprises* → every new inline hashed; violations fail the sweep, so they can't ship.
- *Copy* → public copy, flagged in the log for review; real gaps marked `<SOMETHING SHOULD BE HERE>`
  (the placeholder test will allow exactly that marker and print each one).

**If time runs short, cut in this order:** GV branch callouts → the Liquid glass shader (CSS version
instead) → the Aperture's full camera path (a single scroll-driven arc instead) → compare in the GV demo.

---

## 7. Gemini's review: what changed and what I rejected

Gemini 4 Neon (Extra High) reviewed v1 with the screenshots, references and code. Its code claims were
checked and hold up (existing view-transition rules, the reduced-motion hard cut, the frame-src test,
Atom's 96 px analysis).

**Adopted:**
- **No 3D logo, no SVG→WebGL swap.** v1 extruded the V and swapped the hero ring for WebGL at 2.5 s:
  it cut into the 3.5 s intro, needed fragile pixel matching and leaned "corporate 3D logo reel". Now
  the hero stays as it is and the Aperture rises below it, starting after the intro.
- **No bloom pass, no particles.** Edge light only, from one shader: better for the owner's dislike of
  colour spill and much cheaper. That also removed the need for OGL.
- **Phones get the two-layer still,** and software renderers (Lighthouse's included) get it too, so
  WebGL can't sink the score.
- **Reduced motion = stills,** because the site's reduced-motion CSS hard-cuts every fade.
- **Brightness capped in the shader inside the content column,** instead of relying on scrims.
- **One background on the homepage CTA** (it drops its own circuit there).
- **Atom: the island bar from second 0,** replacing the stage's dock; **meters show Atom's live
  analysis**; Light one click away; intensity slider, worker and desk-preview box cut; Liquid glass
  raw WebGL2 over the *crisp* wallpaper, islands/sheet/launcher only; AA-safe link colours.
- **GV: the live demo becomes the centrepiece**, with a curated ~150-commit snapshot and pre-baked
  details; **no fake hashes**; side topics as callouts instead of shifting whole sections; the overlay
  named "log jumper" so it can't be confused with the extension's Map/List.
- **Transitions:** build on the existing rules; shared-element names set at `pageswap`; canvas kept out
  of snapshots; **prefetch instead of prerender**; Firefox entrance skipped on back/forward restores.
- **Services:** the planned group no heavier than the live one; restrained diagrams; per-service flows;
  "what it isn't", eligibility and verification notes; status wording changed from "Opening soon" to
  *In preparation · early enquiries open*.
- **Budgets and measuring:** tighter deferred budgets, interaction-latency, overdraw and leak checks,
  the dynamic-import walker, a note that GPU timer queries are often unavailable on Linux browsers.
- **Order:** a time-boxed Aperture spike early, the full version later; the GV demo before the spine;
  colour tokenization in M1; work on a branch, merging only finished milestones.
- **Additions:** the homepage rhythm pass; P3 colour on capable screens; asymmetric timing rules.

**Changed rather than adopted:**
- Gemini proposed a *plain* torus. A plain ring is every sci-fi portal; cutting the bezel into five
  segments at the logo's gap angles keeps it unmistakably ViVia without becoming the logo.

**Rejected:**
- *Hiding the header's section links on the Atom page:* "one header everywhere" was your decision on
  27 Nov. The island bar avoids duplicating it instead: it holds wallpapers, analysis, theme and the
  launcher, not a second copy of the section links.
- *Cutting the material choice to four:* all seven are real and named in Atom; the sheet shows all
  seven as live tiles, and the first-run hint points at three.
- *Mentioning that third-party costs are passed through:* it's a billing term, so it stays out unless
  you say otherwise.
