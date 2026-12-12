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
// The live demo (public/demo/) is the extension's own page, framed by /git-visualizer/: not a site page.
const pages = html.filter((f) => !isStub(read(f)) && !relative(DIST, f).startsWith('demo/'));
const route = (f: string) => `/${relative(DIST, f).replace(/index\.html$/, '')}`;

const csp = (page: string) => /<meta http-equiv="content-security-policy" content="([^"]+)"/i.exec(page)?.[1] ?? '';
const sha = (text: string) => `'sha256-${createHash('sha256').update(text).digest('base64')}'`;

const baseRoute = (r: string) => r.replace(/^\/pt(?=\/)/, '');

test('the build produced the pages the briefs ask for', () => {
  for (const path of [
    '/',
    '/atom/',
    '/git-visualizer/',
    '/services/',
    '/journal/',
    '/contact/',
    '/book/',
    '/privacy/',
    '/pt/',
    '/pt/sobre/',
    '/pt/atom/',
    '/pt/git-visualizer/',
    '/pt/services/',
    '/pt/journal/',
    '/pt/contact/',
    '/pt/book/',
    '/pt/privacy/',
  ]) {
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
    const pt = route(f).startsWith('/pt/');
    assert.match(page, pt ? /<nav[^>]*aria-label="Principal"/ : /<nav[^>]*aria-label="Main"/, `${route(f)}: main navigation`);
    assert.match(page, pt ? /href="\/pt\/"/ : /href="\/"/, `${route(f)}: a link home`);
    assert.match(page, pt ? /href="\/pt\/contact\/#book"/ : /href="\/contact\/#book"/, `${route(f)}: a Book a Meeting link`);
  }
});

test('localized email addresses appear in the right language, with info in the footer', () => {
  for (const f of pages) {
    const page = read(f);
    const pt = route(f).startsWith('/pt/');
    const primary = pt ? 'geral@viviatechnologies.com' : 'general@viviatechnologies.com';
    const other = pt ? 'general@viviatechnologies.com' : 'geral@viviatechnologies.com';
    assert.ok(page.includes(`mailto:${primary}`), `${route(f)}: links to ${primary}`);
    assert.ok(!page.includes(other), `${route(f)}: does not leak ${other}`);
    const footer = /<footer\b[\s\S]*?<\/footer>/.exec(page)?.[0] ?? '';
    assert.ok(footer.includes(`mailto:${primary}`), `${route(f)}: footer has ${primary}`);
    assert.ok(footer.includes('mailto:info@viviatechnologies.com'), `${route(f)}: footer has info@viviatechnologies.com`);
    // info@ only belongs in the footer, not elsewhere on the page.
    assert.ok(!page.replace(footer, '').includes('info@viviatechnologies.com'), `${route(f)}: info@ only appears in the footer`);
  }
});

test('the content security policy covers every inline script and style', () => {
  for (const f of pages) {
    const page = read(f);
    const policy = csp(page);
    const base = baseRoute(route(f));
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
    if (framed) assert.ok(['/contact/', '/git-visualizer/'].includes(base), `${route(f)}: only contact (Turnstile) and the Git Visualizer demo may frame anything`);
    if (base === '/contact/' && framed) assert.match(policy, /frame-src https:\/\/challenges\.cloudflare\.com(;|\s*$)/, 'contact may only frame Cloudflare Turnstile');
    if (base === '/git-visualizer/') assert.match(policy, /frame-src 'self'(;|\s*$)/, 'the demo frame is limited to this site');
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

/**
 * A bundled script and every chunk it imports, gzipped: static imports count as critical (they load
 * with the page), dynamic `import()` chunks as deferred (they load later, on idle or on demand).
 */
function scriptBytes(src: string, seen: Set<string>, out = { critical: 0, deferred: 0 }, deferred = false) {
  if (seen.has(src)) return out;
  seen.add(src);
  const code = readFileSync(join(DIST, src), 'utf8');
  out[deferred ? 'deferred' : 'critical'] += gzipSync(code).length;
  for (const [, chunk] of code.matchAll(/(?:from|import)\s*["']\.\/([^"']+\.js)["']/g)) {
    scriptBytes(join(src, '..', chunk), seen, out, deferred);
  }
  for (const [, chunk] of code.matchAll(/import\(\s*["']\.\/([^"']+\.js)["']\s*\)/g)) {
    scriptBytes(join(src, '..', chunk), seen, out, true);
  }
  return out;
}

test('pages stay inside their JavaScript budget', () => {
  // Gzipped JS per page. Critical: what loads with the page; the homepage and product/lab pages
  // carry the circuit and exhibits. Deferred: what a page may load later (the Aperture, Atom's
  // theme engine, Git Visualizer's log); budgets in REDESIGN_PLAN.md.
  // /pt/sobre/ is the English homepage in Portuguese (the company page).
  const heavy = ['/', '/sobre/', '/atom/', '/git-visualizer/', '/journal/how-our-homepage-routes-its-own-circuit/', '/404.html'];
  // /contact/ shares the Aperture scene chunk with / (cached from the homepage) plus the contact composer.
  const deferredBudget: Record<string, number> = { '/': 14_000, '/sobre/': 14_000, '/contact/': 17_000, '/atom/': 18_000, '/git-visualizer/': 8_000 };
  for (const f of pages) {
    const page = read(f);
    const seen = new Set<string>();
    const out = { critical: 0, deferred: 0 };
    for (const [, src] of page.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)) scriptBytes(src, seen, out);
    for (const [, attrs, body] of page.matchAll(/<script(?![^>]*\ssrc=)([^>]*)>([\s\S]*?)<\/script>/g)) {
      if (!attrs.includes('ld+json')) out.critical += gzipSync(body).length;
    }
    const base = baseRoute(route(f));
    const budget = heavy.includes(base) ? 18_000 : 6_000;
    assert.ok(out.critical <= budget, `${route(f)}: ${out.critical} B of JS (budget ${budget})`);
    const later = deferredBudget[base] ?? 4_000;
    assert.ok(out.deferred <= later, `${route(f)}: ${out.deferred} B of deferred JS (budget ${later})`);
  }
});
