/**
 * Checks the built site in dist/ (run after `astro build`). These are the rules a reviewer would
 * otherwise check by hand: every page can reach home and booking, nothing points at the old host,
 * the content security policy covers every inline script and style, links and anchors resolve, and
 * pages stay inside their JavaScript budget.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { test } from 'node:test';
import { gzipSync } from 'node:zlib';

const DIST = new URL('../dist/', import.meta.url).pathname;

const walk = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });

const files = walk(DIST);
const html = files.filter((f) => f.endsWith('.html'));
const read = (f: string) => readFileSync(f, 'utf8');
/** Redirect stubs (legacy URLs and retired posts) are tiny pages with a meta refresh. */
const isStub = (page: string) => /http-equiv="refresh"/i.test(page);
const pages = html.filter((f) => !isStub(read(f)));
const route = (f: string) => `/${relative(DIST, f).replace(/index\.html$/, '')}`;

const csp = (page: string) => /<meta http-equiv="content-security-policy" content="([^"]+)"/i.exec(page)?.[1] ?? '';
const sha = (text: string) => `'sha256-${createHash('sha256').update(text).digest('base64')}'`;

test('the build produced the pages the briefs ask for', () => {
  for (const path of ['/', '/atomplasma/', '/git-visualizer/', '/journal/', '/contact/', '/book/', '/privacy/']) {
    assert.ok(existsSync(join(DIST, path, 'index.html')), `${path} exists`);
  }
});

test('nothing points at the old github.io host', () => {
  for (const f of files.filter((f) => /\.(html|xml|txt|json)$/.test(f))) {
    // The repository is still called viviatech.github.io; links to its source are fine.
    const text = read(f).replaceAll('github.com/ViviaTech/viviatech.github.io', '');
    assert.ok(!text.includes('viviatech.github.io'), `${relative(DIST, f)} mentions viviatech.github.io`);
  }
});

test('every page can reach home, the main navigation and booking', () => {
  for (const f of pages) {
    const page = read(f);
    assert.match(page, /<nav[^>]*aria-label="Main"/, `${route(f)}: main navigation`);
    assert.match(page, /href="\/"/, `${route(f)}: a link home`);
    assert.match(page, /href="\/book\/"/, `${route(f)}: a Book a Meeting link`);
  }
});

test('the content security policy covers every inline script and style', () => {
  for (const f of pages) {
    const page = read(f);
    const policy = csp(page);
    assert.ok(policy, `${route(f)}: has a CSP`);
    assert.ok(!policy.includes('unsafe-inline'), `${route(f)}: no unsafe-inline`);
    assert.ok(policy.includes("form-action 'none'"), `${route(f)}: forms can't post anywhere`);
    assert.doesNotMatch(page, /\sstyle="/, `${route(f)}: no inline style attributes`);
    for (const [, attrs, body] of page.matchAll(/<script(?![^>]*\ssrc=)([^>]*)>([\s\S]*?)<\/script>/g)) {
      if (attrs.includes('application/ld+json')) continue;
      assert.ok(policy.includes(sha(body)), `${route(f)}: inline script is hashed (${body.slice(0, 40)}…)`);
    }
    for (const [, body] of page.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)) {
      assert.ok(policy.includes(sha(body)), `${route(f)}: inline style is hashed (${body.slice(0, 40)}…)`);
    }
    const framed = policy.includes('frame-src');
    if (framed) assert.equal(route(f), '/book/', `${route(f)}: only the booking page may frame anything`);
  }
});

test('internal links and anchors resolve', () => {
  const ids = new Map(pages.map((f) => [route(f), new Set([...read(f).matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))]));
  for (const f of pages) {
    for (const [, href] of read(f).matchAll(/\shref="(\/[^"]*|#[^"]*)"/g)) {
      const [path, hash] = href.split('#');
      const target = path === '' ? route(f) : path.split('?')[0];
      if (!target.endsWith('/')) {
        assert.ok(existsSync(join(DIST, target)), `${route(f)}: ${href} (file)`);
        continue;
      }
      assert.ok(existsSync(join(DIST, target, 'index.html')), `${route(f)}: ${href}`);
      if (hash && ids.has(target)) assert.ok(ids.get(target)!.has(hash), `${route(f)}: ${href} (anchor)`);
    }
  }
});

test('images are described and sized', () => {
  for (const f of pages) {
    for (const [tag] of read(f).matchAll(/<img\b[^>]*>/g)) {
      // `alt` with no value is an empty alt (decorative), which compressHTML writes that way.
      assert.match(tag, /\salt(="|[\s>])/, `${route(f)}: ${tag.slice(0, 80)} has alt`);
      assert.match(tag, /\swidth="\d+"/, `${route(f)}: ${tag.slice(0, 80)} has width`);
      assert.match(tag, /\sheight="\d+"/, `${route(f)}: ${tag.slice(0, 80)} has height`);
    }
  }
});

test('structured data parses', () => {
  for (const f of pages) {
    for (const [, json] of read(f).matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
      assert.doesNotThrow(() => JSON.parse(json), `${route(f)}: JSON-LD`);
    }
  }
});

test('one h1 per page', () => {
  for (const f of pages) assert.equal((read(f).match(/<h1[\s>]/g) ?? []).length, 1, `${route(f)}: one h1`);
});

/** A bundled script and every chunk it imports, gzipped. */
function scriptBytes(src: string, seen = new Set<string>()): number {
  if (seen.has(src)) return 0;
  seen.add(src);
  const code = readFileSync(join(DIST, src), 'utf8');
  let bytes = gzipSync(code).length;
  for (const [, chunk] of code.matchAll(/(?:from|import)\s*["']\.\/([^"']+\.js)["']/g)) {
    bytes += scriptBytes(join(src, '..', chunk), seen);
  }
  return bytes;
}

test('pages stay inside their JavaScript budget', () => {
  // Gzipped JS per page: the homepage and product/lab pages carry the circuit and exhibits.
  const heavy = ['/', '/atomplasma/', '/journal/how-our-homepage-routes-its-own-circuit/', '/404.html'];
  for (const f of pages) {
    const page = read(f);
    let bytes = 0;
    const seen = new Set<string>();
    for (const [, src] of page.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)) bytes += scriptBytes(src, seen);
    for (const [, attrs, body] of page.matchAll(/<script(?![^>]*\ssrc=)([^>]*)>([\s\S]*?)<\/script>/g)) {
      if (!attrs.includes('ld+json')) bytes += gzipSync(body).length;
    }
    const budget = heavy.includes(route(f)) ? 18_000 : 6_000;
    assert.ok(bytes <= budget, `${route(f)}: ${bytes} B of JS (budget ${budget})`);
  }
});
