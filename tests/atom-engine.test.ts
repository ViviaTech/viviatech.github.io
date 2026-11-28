/**
 * The browser port of Atom Plasma's theme engine (src/lib/atom-engine.ts) must agree with Atom itself.
 * tests/fixtures/atom-golden.json is Atom's own Python (atom/palette.py: analyse + build_v2, light_ui on)
 * run on the page's six wallpapers, with the exact thumbnail pixels it analysed.
 *
 * 1. Same pixels in, same colours out: every role, in Atom's pick of mood and in each forced mood.
 * 2. From the image files (sharp resizes instead of Pillow): the same mood and primary. Busy wallpapers
 *    can sit on one of Atom's own decision boundaries (which cluster becomes the secondary), so only
 *    the robust parts are compared there.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { analysePixels, buildScheme, lin, oklab, type Mood } from '../src/lib/atom-engine.ts';
import { analyse } from '../src/lib/palette.ts';

const golden = JSON.parse(readFileSync(new URL('./fixtures/atom-golden.json', import.meta.url), 'utf8'));
const dir = new URL('../src/assets/projects/atomplasma/wallpapers/', import.meta.url).pathname;
const key = (s: string) => s.replace(/_(\w)/g, (_, c) => c.toUpperCase()) as 'primary';

function dE(a: string, b: string) {
  const lab = (hex: string) => oklab(...([1, 3, 5].map((i) => lin(parseInt(hex.slice(i, i + 2), 16) / 255)) as [number, number, number]));
  const [p, q] = [lab(a), lab(b)];
  return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
}

for (const [name, want] of Object.entries<any>(golden)) {
  test(`Atom's engine, ported, on Atom's own pixels: ${name}`, () => {
    const a = analysePixels(Buffer.from(want.pixels, 'base64'), 3);
    const s = buildScheme(a);
    assert.equal(s.mood, want.mood, `${name}: mood`);
    for (const role of ['primary', 'secondary', 'tertiary', 'surface', 'background', 'surface_high', 'outline', 'on_surface', 'muted']) {
      assert.ok(dE(s[key(role)], want[role]) < 0.004, `${name}: ${role} ${s[key(role)]} vs Atom's ${want[role]}`);
    }
    for (const mood of ['neon', 'soft', 'light', 'void', 'graphite'] as Mood[]) {
      const o = buildScheme(a, mood);
      for (const role of ['primary', 'secondary', 'tertiary', 'surface', 'on_surface']) {
        assert.ok(dE(o[key(role)], want[mood][role]) < 0.004, `${name} as ${mood}: ${role} ${o[key(role)]} vs ${want[mood][role]}`);
      }
    }
  });

  test(`Atom's engine, ported, from the image file: ${name}`, async () => {
    const a = await analyse(`${dir}${name}.jpg`);
    const s = buildScheme(a);
    assert.equal(s.mood, want.mood, `${name}: mood`);
    assert.ok(dE(s.primary, want.primary) < 0.035, `${name}: primary ${s.primary} vs Atom's ${want.primary}`);
  });
}
