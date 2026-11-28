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

## Copy to review (for the owner)

## Unfinished / open
