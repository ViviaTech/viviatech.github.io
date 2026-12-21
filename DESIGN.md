# Design

The site is a wall of Lisbon tiles with circuit boards behind the glaze. ViVia builds software in Lisbon; azulejos are the city's own modular system (one square, repeated and rotated, until it covers anything), and a circuit is what you find when you turn one of ours over.

Everything follows from that one idea, so a new section should need no new ones.

## The rules

1. **The page is laid in tiles.** `--u` is one tile. There are 6 across on a phone, 10 on a tablet, 16 on a computer (`--cols`), and `--container` is always a whole number of them. Sections, panels and headline lines are sized in `--u`, so their edges fall on the joints. Space *inside* a component uses `--s-*`.
2. **Two materials.** `data-ground` says what a section is made of, and every component reads the same variables on any of them:
   - `glaze`: tin-white ceramic. The company: who we are, services, the Journal.
   - `circuit`: the back of the tile. Technology: the projects, project pages, the footer.
   - `cobalt`: solid glaze. One thing to do: the invitation, the booking card, the menu.
3. **Day and night.** `html[data-light]` turns the room's lights off: ceramic goes blue, the circuit hardly changes. It follows the system until the visitor uses the switch.
4. **One motion: tiles turn over.** It always means "here is what is behind this": the pointer, a button's back, one project's capture giving way to the next, ceramic becoming circuit. It takes about a second and starts from the place that caused it. Nothing fades up on scroll.
5. **Colour is glaze.** Cobalt does the work; the logo's cyan, violet and pink are the second and third firings, or signals on a trace. No gradients as decoration (the logo is the only one), no glows, no glass.
6. **Corners are almost square** (3 to 5 px), shadows are rare, and text always stands on plain tiles.

## Type

- **Anybody** for headlines. It has a width axis, so `data-fit` lines (`scripts/fit.ts`) are stretched until they end exactly on a joint, one line to a course of tiles.
- **Instrument Sans** for everything that is read.
- **Geist Mono** for code, commands and hashes only.

## The visitor's tile

A name becomes a tile (`lib/tile/motif.ts`): a seeded painting with four-fold symmetry in three parts (the middle, the corners and the connectors), so any two tiles meet cleanly. It is pure geometry with no DOM, used three ways: SVG at build time (static walls, covers, `/tiles/<name>.svg`), a texture for the WebGL walls, and the file people download.

The name typed in the hero is kept in `localStorage` (`vivia-tile`) and paints every wall on the site. Teams, projects and articles have tiles of their own from their names.

## The walls (`src/scripts/wall/`)

Raw WebGL2, no library. Each wall is one instanced slab with two painted faces, projected so that a tile lying flat covers exactly its own CSS pixels and lines up with the page.

| `data-wall` | What it is | Code |
| --- | --- | --- |
| `hero`, `head`, `close` | A wall in the visitor's tile, laid around the page's content | `pattern-wall.ts` |
| `project` | The same, with a screen in it (`data-wall-screen`) that turns over to each capture; on Atom, glazed in the wallpaper's colours | `pattern-wall.ts`, `scripts/screen.ts` |
| `frieze` | The team painted in cobalt; tiles turn over to the photographs | `frieze.ts` |
| `turn` | The band where ceramic turns to circuit as you scroll | `turn.ts` |
| `stage` | The projects' shared screen on the homepage | `stage.ts` |
| `lost` | The 404 | `lost.ts` |

The back of the tiles is a real board: `board.ts` plans parts, `scripts/circuit/router.ts` routes them with A* around the page's content, and the shader runs pulses down the traces.

Attributes a wall understands: `data-keepout` (tiles behind this stay plain), `data-solid` (clicks here don't turn tiles), `data-tile="<name>"` (paint with this name instead of the visitor's). `?seed=N` pins the layout, `?perf` shows frame times.

**Nothing is drawn while nothing moves.** Walls stop when off screen, in hidden tabs, and under reduced motion (the footer switch or the system's). Without WebGL or JavaScript, the same tile is a plain CSS background and all content is there.

## Before adding something

- Is it on the grid? Turn on the browser's ruler: edges should land on joints.
- Does it need motion at all? If it does, can it be a tile turning over?
- Does it read at 375 px, at night, with the keyboard, and with motion off? `npm run verify:ui` checks the first two and accessibility.
