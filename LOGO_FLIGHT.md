# Logo flight: the homepage's backdrop is the ViVia logo itself

Replaces the Aperture's machined ring (owner, 2026-11-28: "doesn't vibe"; the logo idea is the owner's).
The engine, loader, tiers and tools of the Aperture stay; the object, material and choreography change.
Internal names (`Aperture.astro`, `scripts/aperture/`, `data-aperture`, `?aperture=` flags) are kept to
limit churn.

## Decisions (final, taken before building)

1. **It is the same logo, not a 3D logo reel.** The band, the five outer arcs and the V's two strokes, as
   thin slabs (the SVG's proportions: `Logo.astro`), front faces painted with the SVG's own gradients
   (emissive, so at rest it looks exactly like the flat mark), sides darker, a cool rim at grazing angles.
   No chrome, no bevel highlights, no bloom, no particles. Depth comes from the parts separating.
2. **Handoff in the hero.** At scroll 0 the hero's SVG mark shows, as today (intro untouched). The GL logo is
   posed exactly over it (from the mark's rect). On the first scroll the SVG ring hides at once and the GL
   logo takes over in the same place; it returns to the SVG when you're back at the top and it has settled.
   The mark's glow fades out over 0.8 s. The hero's bottom fade (`.hero::after`) goes while flying, and the
   circuit fades with scroll (gone at 60 % of the hero), since its traces point at where the logo was.
3. **Poses are written in screen space** (centre x/y and band radius in CSS px, from the viewport or a
   measured rect at that section's anchor), converted to camera depth per frame. Framing poses are
   **pinned**: while a section is read, the logo moves with the page (`pin` 0..1), so a frame stays a frame.
4. **Choreography** (anchors in `scripts/aperture/index.ts`):

   | Anchor | Pose |
   |---|---|
   | top (hero) | exactly the SVG mark, pinned to the page |
   | deep (half-way out of the hero) | centred, big (r = 0.42 H), tilted back 18°, dimmer, parts a little apart in depth |
   | about | the V frames the team photos: its mouth 1.2× the photo row's width, its top just above the photos; the ring mostly off-screen |
   | projects | the ring encircles the two cards (r = half the grid width), face-on, slightly tilted; **hover**: the ring turns 40° and the logo leans 10° toward the hovered card, and its light takes that project's accent |
   | why | the ring turns edge-on into a horizon under the list |
   | services | exploded view: parts fly apart horizontally, the left half behind/around Technology, the right half around Online presence |
   | journal | far away, small, upper right, dim |
   | contact | whole again, face-on: the ring frames "Let's Make Something Happen" (copy in the ring's dark centre), the V pushed back in depth and dim: the page ends where it began |
   | end (footer) | as contact, dimmer |

5. **Spin turns only the ring** (band + arcs, arcs on a lagging "iris" spring as before). The V stays upright.
6. **Readability**: unchanged mechanism (brightness cap behind text blocks, fog with distance); background
   poses run at exposure 0.45–0.85.
7. **Tiers unchanged**: phones, Save-Data, reduced motion, paused motion and software GL get still layers
   rendered from the scene (`tools/stills.mjs`, `?aperture=now,force,still`), now layer 1 = ring, layer 2 = V,
   at the "deep" pose. Motion switch, pause off-screen/hidden, 2.6 MP cap all stay.
8. **Budget**: ≤ 3 ms/frame at 1440p on the 680M; deferred JS ≤ 12 KB gzip.

## Round 2 (owner feedback, 2026-11-28, supersedes the above where they differ)

- **No handoff.** Where the live logo runs, `html.logo-gl` hides the hero's SVG ring from the start and the
  GL logo fades in in its place (1.8 s); no 3.6 s wait any more. The first layout snaps the logo into place
  (it used to fly in from a default pose when the scene started mid-scroll). Phones, reduced motion and
  paused motion keep the SVG mark with its intro.
- **Material:** dark, glossy, chamfered slabs. The gradient lights the chamfers (thin lit edges) and glows
  faintly through the faces; a dark studio environment and a pointer-following key light give reflections
  and glints. Hero exposure 1.2, sections 0.55–0.9.
- **The V never comes apart** (one mesh) and never opens with the ring. In About it leaves the ring and lands
  on the first V of "ViVia" in the heading (`#team-title .logo-v`, both languages), drawn as the flat mark
  (`uFlat`), while the letter fades out under it.
- **Framing, less zoomed:** About = the ring tilted back (−64°) into an orbit around the photos; Projects = a
  tilted (−52°) ring around the cards; Why's horizon smaller; Services opens the ring only.

## Round 3 (owner feedback, 2026-11-28)

- **At rest in the hero the logo is the flat mark in full light** (pose `flat: 1`); the cinematic material
  and lower exposure come in as the page starts to move (springs blend `flat` → 0).
- **Reloads:** the logo jumps to its place on the first progress after layout (no fly-in mid-page), jumps on
  layout changes while in the hero, re-measures once web fonts are in, and CSS hides the SVG ring before
  any module runs for visitors who'll get the live logo (same conditions as the loader; a 4 s failsafe
  brings it back if the loader never runs).


## Round 4 (owner feedback, 2026-11-28)

- **Dark machined metallic finish on scroll:** as soon as the logo leaves its hero slot (`progress` 0.03→0.37),
  it darkens promptly from the flat full-light mark into the original Aperture ring's lathe-brushed obsidian
  gunmetal (rounded bevels, recessed front-face gradient light channel, engraved 2°/10° ticks and gap-aligned
  registration marks, stealth outer arcs, and matching dark brushed metal V with subtle bevel glints). The
  hero's left-side backdrop gradient (`.hero::before`) now fades alongside the circuit so no horizontal seam
  cuts across the ring mid-scroll.
- **About Us alignment & docked V:** the About ring sits dead-center and level (`cx = W/2`, `yaw = 0`,
  `spin = -72°` for symmetric outer arcs, with damped pointer yaw on wide close-ups), and depth is cleared
  before drawing the V while lifting out so the background ring never occludes the docked heading letter.

## Round 5 (owner feedback, 2026-11-28)

- **Projects:** larger, rounder ring (`tilt = -30°`, wider radius) encircling both project cards cleanly.
- **Why Choose ViVia:** colossal ring framing the left heading with its right rim sweeping down the gutter
  beside the list; mild section rework in `WhyVivia.astro` + `main.ts` with higher-contrast reason cards
  (no dimmed inactive copy) and an in-view auto-cycling spotlight + clickable indicator pills that pause on
  hover, focus or when Motion is paused (replacing the narrow scroll-sliver observer).
- **Services:** ring pieces scatter around the outer left/right sides and corners of the two banners with
  a weightless floating animation (`scatter` + per-part phase, sleeping outside Services and when Motion is
  paused), and the V floats in the open upper-right.
- **Journal:** reassembled into the lying-down metallic horizon (`tilt = -82°`).
- **Contact / end:** three-quarters of the ring frame "Let's Make Something Happen." from the lower-left
  (tucked behind the left viewport edge and opaque footer), while the V rests independently in the empty
  space on the right.

## Round 6 (owner feedback, 2026-11-28)

- **Cinematic megastructure lighting:** replaced the bright point-light glare and flat ambient fill with
  a deep obsidian shadow floor (`vec3(.003, .004, .008)`), local-to-object perspective light bending
  (`L = normalize(Ldir * 28. - rel)`) with a planetary terminator (`term`), smooth GGX dark-titanium bevel
  sheen, and aerial perspective (`uFog = 0.044`), so the ring emerges dramatically from shadow with a
  monumental sense of scale.
- **Contact / end alignment & glowing V:** expanded the closing ring to span from just past the left
  viewport edge (`-1.5% W`) all the way around the entire `.cta__copy` block (bottom tucked cleanly into
  the footer across 1440×900, 1080p, and 1440p), with the solo right-hand V glowing in ViVia's gradient
  (`vGlow: 1`).

## Round 7 (owner feedback, 2026-11-28)

- **High-craft optical channel glow & 3D additive bloom:** upgraded the band's recessed light channel
  (`GROOVE_TOP = 0.068`, `GROOVE_BOT = 0.044`, `GROOVE_D = 0.082`) with a derivative-filtered incandescent
  core (`fwidth(dr)` anti-aliasing so steep tilts never alias or shimmer), luminous internal groove walls,
  lathe-brushed metallic face/bevel reflections, and colored bounce illumination onto the inner-facing
  walls and bevels of the five outer arcs. Added paired radial + axial additive optical bloom ribbons
  (`kind: 2`, `ONE, ONE`, `depthMask(false)`, 4-scale Gaussian PSF with triangular-PDF dithering, view-angle
  handoff for steep tilts like Journal, severed-tip taper in Services, and tightened behind-text dimming
  including `.section-head--split > p`). Draw order keeps docked V (`vf > 0.2`) crisp on top after
  restoring `depthMask(true)` before `DEPTH_BUFFER_BIT` clear.

## Round 8 (owner feedback, 2026-11-28)

- **Subpage → home navigation fix:** moved `<Aperture />` out of `<main>` via a `<slot name="backdrop" />`
  in `Base.astro` and switched `html.enter main` in `base.css` from `both` to `backwards` so Firefox/Zen
  same-origin entrance animations (`translate: 0 8px`) can never turn `<main>` into a containing block
  that stretches the `position: fixed` canvas to full document height (~7400 px), crushes `dpr`, and
  scrolls the logo off-screen with the hero. Also added `window` `resize` + `canvas` `ResizeObserver`,
  BFCache `pageshow` re-sync, and `webglcontextlost`/`webglcontextrestored` recovery in `scene.ts`/`index.ts`.
- **Backlit dark-metallic V:** kept the V's front face pure dark brushed obsidian-titanium at all times
  (once lifted off the hero and when not docked as the heading letter), lit its extruded side walls and
  back perimeter with an incandescent ViVia gradient core matching the ring's glowing line, and backed it
  with an exact 2D convex-quad SDF additive optical bloom quad (`kind: 3`).

## Round 9 (owner feedback, 2026-11-29)

- **Between the hero and About:** the `deep` pose is now a wide, nearly face-on ring (r = 0.44 W, capped at
  0.86 H; tilt −14°, yaw 3°), centred, its top arc in the gap above the About heading (`FRAMES.deep =
  '#about .section-head'`, top arc ≈ min(0.23 H, 330 px) above it) and pinned to the page.
- **The V leaving the heading is animated:** how far it is out on its letter (`vOut`) runs on its own
  critically damped spring (ω = 9, ~0.4 s, eased at both ends) toward the scroll's goal (`vGoal`), with
  live endpoints, so a fast scroll past the heading no longer snaps it back into the ring. `state().vOut`.
- **Projects:** ring ~12 % bigger (`0.74 ×` grid width / `0.62 ×` diagonal) so it clears the cards.
- **Services:** pieces ~12 % bigger (r = min(0.27 w, 0.36 H)), pushed out (`ex` from 0.56 of the banners'
  width, right band half at 0.92) and spread a little further apart.

## Round 10 (owner feedback, 2026-12-01)

- **More things move it.** Hovering (or focusing) any of the three project cards (Motion Capture too), any
  of the three Online presence services, or a teammate. Projects and services lean and turn it toward
  them (services also nod toward their row); a teammate only changes its light, so About stays level.
  The light is now two colours (`setFocus(side, a, { accent2, lift, mix })`): the channel's gradient runs
  from one to the other, and it glides from one target's colours to the next. Colours live in CSS as
  `--ring-a` / `--ring-b` on the element (Rodrigo white→grey, Miguel deep→light blue, Samir mulberry→
  lavender; projects from `--pcard-accent(-2)`; services pink→violet / peach / azure). The wiring is
  `scripts/aperture/focus.ts`, loaded with the scene (the page's own JS stays inside its budget).
- **Idle motion (desktop), so a held frame never reads as a picture:** the five outer arcs turn slowly
  clockwise (2.4°/s), the light breathes (7.5 s) while the arcs ease out 1.2 % and back, a soft glint
  circles the channel clockwise (one lap in 22 s) and the ring nods ±0.9° (19 s). Off in the hero (the
  circuit's traces meet the arcs' gaps) and in Services (the pieces float there); it fades in and out
  with them (`idleK()`). The arcs take the colour of the band beside them while they turn (`uArcRot`),
  so a whole 72° step looks the same and the turn wraps there. Draws every frame while idle (the scene
  still stops when the tab is hidden or Motion is paused).

- `src/scripts/aperture/scene.ts`: geometry (parts), shader, screen-space poses, springs, hover focus, idle motion.
- `src/scripts/aperture/focus.ts`: what the logo reacts to (projects, services, team) and their colours.
- `src/scripts/aperture/index.ts`: anchors (`deep` added), layout rects per anchor, hover wiring, handoff
  class `html.logo-flight`, circuit fade (`--hero-fade`).
- `src/components/Aperture.astro`: CSS for the handoff (hide `.mark .ring`, fade glow, hero bottom fade,
  circuit fade); still layers.
- Stills: `src/assets/aperture/{landscape,portrait}-{band,arcs}.png` (band = ring, arcs = V), from
  `redesign/tools/logostills.mjs`. Screenshots per anchor: `redesign/tools/logoshots.mjs <out> [w] [h] [ids]`
  (`STATE=1` prints `__aperture.state()`).

## The Portuguese homepage's flight (2026-12-12)

`/pt/` became a commercial page (websites, videos, call to action, contact); the company homepage moved to
`/pt/sobre/` and keeps the choreography above. The new page has its own (`<Aperture flight="sales" />`; stages,
sections and frames in `FLIGHTS`, `Aperture.astro`, written on the canvas as JSON so a page carries only its own):

| Anchor | Section | Pose (`scene.ts`) |
|---|---|---|
| top | hero (short intro) | the hero's mark, as on the homepage |
| sites | `#sites` | the ring tipped back (−66°) into an orbit around the carousel's middle window; V resting behind it |
| reels | `#presenca` | the Services pose on the row of videos (the logo apart, pieces floating); V higher, clear of the heading's button |
| strategy | `#estrategia` | the Contact pose on the call to action (ring around the copy, glowing V beside it) |
| reach | `#contacto` | the Journal pose on the two cards (an arch lying back over them); a small V behind the About card |

Hovering a website's window or a video card lights the logo in its colours (`focus.ts`). Phones use float mode,
as everywhere. A stage is measured at the element with its name, else its section (`anchorEl`, `index.ts`).

## Status

- [x] Decisions
- [x] scene.ts: parts, shader, poses, focus
- [x] index.ts: anchors/rects, hover, handoff, circuit fade
- [x] Aperture.astro CSS for the handoff
- [x] Tune poses from screenshots at 1440×900 (first pass; shots in `redesign/shots/logo/`)
- [ ] Tune at 2560×1440, 1024×768 and in a real browser (owner's eye)
- [x] Stills regenerated
- [x] `npm run build`, `npm run verify:ui`, GPU bench (680M 0.66–0.85 ms at 1440p)
- [ ] Lighthouse home
- [x] Docs: REDESIGN_LOG.md entry, README "Aperture" wording
- [ ] Commit (owner pushes)

## How to check (workspace `~/Projects/vivia/redesign/tools/`)

- Preview: user unit `vivia-preview` (README / notes). Force the scene in headless Chromium with
  `?aperture=now,force` (SwiftShader), e.g. `node apscroll.mjs <outdir> 1440 900 16`.
- `window.__aperture.pose({...})` renders one exact pose; `bench.mjs` measures GPU time.

## Phones: float mode (owner, 2026-11-29)

Phones and touch screens no longer only get the stills. Those that can run it get a calm live logo:
it lifts off the hero and grows into the stills' pose (big, off to the right), then stays there,
drifting, swaying and turning slowly (band −1.5°/s, outer arcs +4°/s). No section choreography.

- **Who gets it: measured, not guessed** (2026-11-29, owner; replaces the memory/cores, GPU-name,
  benchmark and watchdog checks: the benchmark turned away a flagship, and Firefox reports every
  phone GPU as "Mali-G51, or similar"). A phone's first visit to the homepage opens on a loading
  screen (dark, the V tracing itself, Aperture.astro) while the scene runs behind it at full rate for
  3 s. An average of ≥ 40 fps (`PHONE_FPS`) keeps the live logo, below that the stills. The verdict is
  saved in localStorage `vivia-logo` (`live` / `static`), so later visits skip the test. Not tested:
  Save-Data, reduced motion or a paused motion switch (stills, nothing saved). The prepaint script in
  Base.astro sets `html.logo-test` before first paint (failsafe: lifts after 8 s); if the scene can't
  load in 6 s the loader lifts with no verdict. `?aperture=test` reruns it (on desktop too).
- **Phones that passed the test (2026-12-01, owner: the 2D mark and the 3D logo showed together)**: only
  the live logo, as on desktop. The prepaint script sets `html.logo-live` (verdict `live`), CSS hides the
  hero's SVG ring from the first paint (failsafe: back after 6 s if the loader never runs), and the scene
  loads at once and fades in where the mark sits; no stills, no 2D intro. A phone with no verdict
  (storage blocked, test skipped) keeps the old handoff: the stills and the SVG mark with its intro, then
  after 3.8 s or the first scroll the scene loads on idle and fades in over both.
- **Cost**: ≤ 0.9 MP backing store; ~30 fps once settled, full rate while the logo moves.
- **Mobile bars**: the canvas and stills are `100lvh` tall, so the browser's bars showing or hiding
  never resizes them (no jump, no redraw); size-unchanged resizes don't reallocate the canvas.
- Real phones: `?aperture=debug` prints what the loader decided and why (gates, renderer, shader
  link errors, bench, fps) on screen.
- Test on desktop: `?aperture=float` (phone mode; add `force` to skip the gates). Headless Chromium
  gets the real GPU with `channel: 'chromium'` + `--enable-gpu --use-angle=gl`.
- **Mali drivers** reject array constructors like `vec2[4](a,b,c,d)` ("no default precision"):
  fill arrays element by element. Desktop emulation never catches driver bugs: use `?aperture=debug`
  on the real phone.
