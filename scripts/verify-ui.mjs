/**
 * Browser sweep of the built site: every page at five widths by day, and on a phone and a laptop by
 * night, with axe (WCAG 2.2 AA), and a hard failure on any console error, uncaught exception or Content
 * Security Policy violation, plus horizontal overflow. Screenshots land in .verify/ for a look.
 *
 *   npm run build && npm run verify:ui
 *
 * Needs Playwright's Chromium once: `npx playwright install chromium`.
 */
import AxeBuilder from '@axe-core/playwright';
import { mkdirSync } from 'node:fs';
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { chromium } from 'playwright';

const DIST = new URL('../dist/', import.meta.url).pathname;
const OUT = new URL('../.verify/', import.meta.url).pathname;
const PAGES = [
  '/', '/atom/', '/git-visualizer/', '/services/', '/journal/', '/journal/introducing-atom-plasma/',
  '/journal/how-our-homepage-routes-its-own-circuit/', '/contact/', '/privacy/', '/does-not-exist/',
  '/pt/', '/pt/sobre/', '/pt/atom/', '/pt/git-visualizer/', '/pt/services/', '/pt/journal/', '/pt/contact/', '/pt/privacy/',
];
const WIDTHS = [375, 768, 1024, 1440, 2560];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.woff2': 'font/woff2',
  '.xml': 'application/xml', '.txt': 'text/plain' };

// A static server that behaves like GitHub Pages: folders serve index.html, misses serve 404.html.
const server = createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  let file = join(DIST, path);
  try {
    if ((await stat(file)).isDirectory()) file = join(file, 'index.html');
    res.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream' });
    res.end(await readFile(file));
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/html' });
    res.end(await readFile(join(DIST, '404.html')));
  }
}).listen(0);
const base = `http://localhost:${server.address().port}`;

mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
const problems = [];

const RUNS = [...WIDTHS.map((width) => ({ width, night: false })), { width: 375, night: true }, { width: 1440, night: true }];
for (const { width, night } of RUNS) {
  const context = await browser.newContext({ viewport: { width, height: width < 600 ? 820 : 900 }, colorScheme: night ? 'dark' : 'light' });
  for (const path of PAGES) {
    const page = await context.newPage();
    const where = `${path} @${width}${night ? ' night' : ''}`;
    page.on('pageerror', (e) => problems.push(`${where}: ${e.message}`));
    page.on('console', (m) => {
      if (m.type() === 'error' && !(path === '/does-not-exist/' && m.text().includes('404'))) problems.push(`${where}: ${m.text()}`);
    });
    await page.addInitScript(() => {
      document.addEventListener('securitypolicyviolation', (e) => console.error(`CSP blocked ${e.blockedURI || 'inline'} (${e.violatedDirective})`));
    });
    await page.goto(`${base}${path}?seed=1`, { waitUntil: 'networkidle' });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (overflow > 0) problems.push(`${where}: scrolls sideways by ${overflow}px`);
    if (width === 375 || width === 1440) {
      const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
      for (const v of axe.violations) problems.push(`${where}: axe ${v.id} (${v.nodes.length}) ${v.help}`);
    }
    await page.screenshot({ path: join(OUT, `${path.replace(/\W+/g, '_').replace(/^_|_$/g, '') || 'home'}-${width}${night ? '-night' : ''}.png`) });
    await page.close();
  }
  await context.close();
}

await browser.close();
server.close();
console.log(problems.length ? problems.join('\n') : `Clean: ${PAGES.length} pages, ${RUNS.length} runs.`);
process.exit(problems.length ? 1 : 0);
