/**
 * Content invariants: the rules the briefs set for what the site may claim, checked on every build.
 * Run with the loader in tests/support (see package.json).
 */
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { EXAMPLE, layout } from '../src/lib/dag.ts';
import { COLS, NETS, PRESETS } from '../src/lib/lab.ts';
import { CLIENTS, WALL_MIN } from '../src/data/clients.ts';
import { LOOKS } from '../src/data/projects/atom-looks.ts';
import { contrast, liftForDark, paletteOf } from '../src/lib/palette.ts';
import { PROJECTS } from '../src/lib/projects.ts';
import { ANALYTICS, BOOKING, CONTACT, EMBED_PREFIX, NAV, NAV_PT, BOOK_HREF, SITE } from '../src/lib/site.ts';
import { SHOWCASE } from '../src/data/showcase.ts';
import { REELS } from '../src/data/reels.ts';
import { localize, counterpart } from '../src/i18n/index.ts';

const ROOT = new URL('..', import.meta.url).pathname;

test('projects only claim features that ship', () => {
  for (const p of PROJECTS) {
    if (p.status === 'in-development') {
      assert.equal(p.version, undefined, `${p.slug}: no version before release`);
      assert.equal(p.releases.length, 0, `${p.slug}: no releases before release`);
      for (const f of p.features) assert.equal(f.status, 'planned', `${p.slug}: "${f.title}" can't be implemented yet`);
      for (const f of p.features) assert.ok(!f.shownIn || f.shownIn === 'list', `${p.slug}: planned features are only listed`);
      assert.ok(p.readiness?.length, `${p.slug}: an unreleased project explains what is missing`);
    } else {
      assert.ok(p.version && /^\d+\.\d+\.\d+/.test(p.version), `${p.slug}: has a version`);
      assert.ok(p.released && /^\d{4}-\d{2}-\d{2}$/.test(p.released), `${p.slug}: has a release date`);
      assert.equal(p.releases[0]?.version, p.version, `${p.slug}: latest changelog entry is the current version`);
      assert.equal(p.releases[0]?.date, p.released, `${p.slug}: latest changelog entry has the release date`);
      assert.ok(p.install.length > 0 && p.requirements.length > 0, `${p.slug}: install guide and requirements`);
      assert.ok(p.tested.length > 0, `${p.slug}: states what has been tested`);
    }
  }
});

test('changelogs run newest first', () => {
  for (const p of PROJECTS) {
    const dates = p.releases.map((r) => r.date);
    assert.deepEqual(dates, [...dates].sort().reverse(), `${p.slug}: releases newest first`);
  }
});

test('project links are absolute and secure', () => {
  for (const p of PROJECTS) {
    for (const l of [...p.links, ...p.feedback]) {
      assert.ok(l.href.startsWith('https://') || l.href.startsWith('/'), `${p.slug}: ${l.href}`);
    }
  }
});

test('every spotlight is a real, described screenshot', () => {
  for (const p of PROJECTS) {
    for (const spot of p.spotlights) {
      for (const { image, alt } of spot.images) {
        assert.ok(existsSync((image as unknown as { fsPath: string }).fsPath), `${p.slug}: ${spot.title} image exists`);
        assert.ok(alt.length > 20, `${p.slug}: ${spot.title} has a real description`);
      }
    }
    // An unreleased project can't show screenshots of features that don't exist yet.
    if (p.status === 'in-development') assert.equal(p.spotlights.length, 0, `${p.slug}: no spotlights before release`);
  }
});

test('the wallpaper looks are complete and readable', () => {
  assert.ok(LOOKS.length >= 3, 'at least three looks');
  for (const look of LOOKS) {
    for (const img of [look.desk, look.launcher]) assert.ok(existsSync((img as unknown as { fsPath: string }).fsPath), `${look.id} image`);
    for (const hex of look.accents) {
      assert.match(hex, /^#[0-9a-f]{6}$/, `${look.id}: ${hex}`);
      assert.ok(contrast(liftForDark(hex).hex, '#05070d') >= 7, `${look.id}: lifted ${hex} reads on the page`);
    }
  }
});

test('palette accents read on the dark surfaces', async () => {
  const dir = join(ROOT, 'src/assets/projects/atom/desks');
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.jpg'))) {
    const palette = await paletteOf(join(dir, file));
    for (const accent of palette.accents) {
      assert.ok(contrast(accent.hex, '#05070d') >= 7, `${file}: ${accent.hex} on the page background`);
      assert.ok(contrast(accent.hex, '#10141f') >= 5.5, `${file}: ${accent.hex} on raised surfaces`);
    }
  }
});

test('booking and contact links are usable when set', () => {
  if (BOOKING.embedUrl) assert.ok(BOOKING.embedUrl.startsWith(EMBED_PREFIX), 'embedUrl must be the iframe src, not a short link');
  if (BOOKING.url) assert.ok(BOOKING.url.startsWith('https://'), 'url must be https');
  if (BOOKING.api) {
    assert.ok(/^https:\/\/[^/]+$/.test(BOOKING.api), 'booking api must be the Worker origin: https, no path or trailing slash');
    assert.ok(BOOKING.turnstileSiteKey, 'the booking flow needs a Turnstile site key too');
  }
  if (CONTACT.api) {
    assert.ok(/^https:\/\/[^/]+$/.test(CONTACT.api), 'contact api must be the Worker origin: https, no path or trailing slash');
    assert.ok(CONTACT.turnstileSiteKey, 'the contact form needs a Turnstile site key too');
  }
  if (ANALYTICS.websiteId) assert.ok(ANALYTICS.host.startsWith('https://'), 'analytics host must be https');
});

test('navigation follows the brief', () => {
  assert.deepEqual(
    NAV.map((n) => n.label),
    ['Home', 'About Us', 'Work & Services', 'Contact', 'Journal'],
  );
  assert.equal(BOOK_HREF, '/contact/#book');
  // Portuguese: the commercial homepage's brief (2026-12-12).
  assert.deepEqual(
    NAV_PT.map((n) => n.pt),
    ['Início', 'Os nossos sites', 'Presença online', 'Sobre nós', 'Contacto'],
  );
});

test('the Portuguese company page takes the homepage sections', () => {
  // A Portuguese link to a section of the company page goes to /pt/sobre/; the commercial homepage's own stay.
  assert.equal(localize('/#work', 'pt'), '/pt/sobre/#work');
  assert.equal(localize('/#journal', 'pt'), '/pt/sobre/#journal');
  assert.equal(localize('/#sites', 'pt'), '/pt/#sites');
  assert.equal(localize('/#work', 'en'), '/#work');
  // Its language switch goes to the English homepage, which is the same page.
  assert.equal(counterpart('/pt/sobre/', 'pt'), '/');
  assert.equal(counterpart('/pt/atom/', 'pt'), '/atom/');
  assert.equal(SITE.whatsapp, `https://wa.me/${SITE.phone.replace(/\D/g, '')}`, 'WhatsApp opens a chat with the site\'s number');
});

test('the website showcase is complete', () => {
  const ids = new Set<string>();
  const fsPath = (img: unknown) => (img as { fsPath: string }).fsPath;
  for (const site of SHOWCASE) {
    assert.ok(!ids.has(site.id), `${site.id}: unique id`);
    ids.add(site.id);
    assert.ok(site.name.trim() && site.category.trim() && site.summary.trim(), `${site.id}: named, with a category and a line`);
    for (const hex of site.accent) assert.ok(/^#[0-9a-f]{6}$/i.test(hex), `${site.id}: accent ${hex} is #rrggbb`);
    // Nothing ViVia builds is a template: our own concepts are "demos".
    const words = [site.name, site.category, site.summary, site.kind === 'soon' ? '' : site.shots.alt].join(' ');
    assert.doesNotMatch(words, /template/i, `${site.id}: says "demo", never "template"`);
    if (site.kind === 'soon') continue;
    assert.ok(existsSync(fsPath(site.shots.desktop)) && existsSync(fsPath(site.shots.phone)), `${site.id}: captures exist`);
    assert.ok(site.shots.alt.length > 30, `${site.id}: the capture is described`);
    if (site.kind === 'demo') {
      assert.match(site.live, /^\/demo\/[a-z0-9-]+\/$/, `${site.id}: the demo is served from /demo/<id>/`);
      assert.ok(existsSync(join(ROOT, 'public', site.live, 'index.html')), `${site.id}: public${site.live}index.html exists`);
    } else {
      assert.ok(/^https:\/\/[^/]+\//.test(site.href), `${site.id}: links to their site over https`);
      // (The build fails on a capture with a side over 16 383 px, which WebP can't encode.)
      for (const page of [site.pages.desktop, site.pages.phone]) assert.ok(existsSync(fsPath(page)), `${site.id}: full-page capture exists`);
    }
  }
  // Clients' real sites lead, then our demos, then the "Em breve" slots.
  const rank = { client: 0, demo: 1, soon: 2 } as const;
  const ranks = SHOWCASE.map((site) => rank[site.kind]);
  assert.deepEqual(ranks, [...ranks].sort((a, b) => a - b), 'clients first, then demos, then "Em breve"');
});

test('online presence videos are served from this site', () => {
  for (const reel of REELS) {
    if (!reel.video) continue;
    assert.match(reel.video, /^\/videos\/[^/]+\.mp4$/, `${reel.id}: an MP4 in public/videos/`);
    assert.ok(existsSync(join(ROOT, 'public', reel.video)), `${reel.id}: public${reel.video} exists`);
    assert.ok(reel.poster, `${reel.id}: has a still to show before it plays`);
  }
});

test('the concept graph only turns at 45°', () => {
  const graph = layout(EXAMPLE);
  for (const edge of graph.edges) {
    const points = [...edge.d.matchAll(/[MLH](-?[\d.]+)(?: (-?[\d.]+))?/g)];
    let [x, y] = [Number(points[0][1]), Number(points[0][2])];
    for (const [, a, b] of points.slice(1)) {
      const nx = Number(a);
      const ny = b === undefined ? y : Number(b);
      const dx = Math.abs(nx - x);
      const dy = Math.abs(ny - y);
      assert.ok(dx === 0 || dy === 0 || Math.abs(dx - dy) < 1e-6, `${edge.d}`);
      [x, y] = [nx, ny];
    }
  }
});

test('lab presets never cover a net’s pads', () => {
  const pads = new Set(NETS.flatMap(({ from, to }) => [from.y * COLS + from.x, to.y * COLS + to.x]));
  for (const [id, preset] of Object.entries(PRESETS)) {
    for (const cell of preset.cells) assert.ok(!pads.has(cell), `${id} blocks a pad at ${cell}`);
  }
});

test('clients are real, linked, described and in both languages', () => {
  const ids = new Set<string>();
  const fsPath = (img: unknown) => (img as { fsPath: string }).fsPath;
  for (const c of CLIENTS) {
    assert.ok(!ids.has(c.id), `${c.id}: unique id`);
    ids.add(c.id);
    assert.ok(/^https:\/\/[^/]+\//.test(c.href), `${c.id}: links to their site over https`);
    assert.ok(existsSync(fsPath(c.logo)), `${c.id}: logo exists`);
    assert.ok(existsSync(fsPath(c.shots.desktop)), `${c.id}: desktop capture exists`);
    if (c.shots.phone) assert.ok(existsSync(fsPath(c.shots.phone)) && c.shots.phoneAlt, `${c.id}: phone capture exists and is described`);
    for (const w of [c.who, c.work, c.shots.alt, ...(c.shots.phoneAlt ? [c.shots.phoneAlt] : [])]) {
      assert.ok(w.en.trim() && w.pt.trim() && w.en !== w.pt, `${c.id}: "${w.en}" has its Portuguese`);
    }
    assert.ok(c.shots.alt.en.length > 20, `${c.id}: the capture has a real description`);
    for (const hex of c.accent) assert.ok(/^#[0-9a-f]{6}$/i.test(hex), `${c.id}: accent ${hex} is #rrggbb`);
  }
  assert.ok(WALL_MIN >= 3, 'the logo wall waits for enough clients to read as a wall');
});

test('no placeholders in published content', () => {
  const files = [
    ...readdirSync(join(ROOT, 'src/content/journal')).map((f) => join(ROOT, 'src/content/journal', f)),
    ...readdirSync(join(ROOT, 'src/data/projects')).map((f) => join(ROOT, 'src/data/projects', f)),
    join(ROOT, 'src/data/clients.ts'),
  ];
  for (const file of files) {
    const text = readFileSync(file, 'utf8');
    for (const marker of ['TODO', 'TBD', 'Lorem', 'Position to be confirmed', 'FIXME']) {
      assert.ok(!text.includes(marker), `${file} contains "${marker}"`);
    }
  }
});
