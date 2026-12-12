/**
 * Captures for the Portuguese homepage's website showcase (src/data/showcase.ts).
 *
 *   node scripts/showcase-capture.mjs <url> <id>          # fold: the slide's picture before it's tried
 *   node scripts/showcase-capture.mjs <url> <id> full     # full page: a client's site, scrolled in the slide
 *
 * Fold: desktop.jpg (1280×800 at 1.5x) and phone.jpg (390×844 at 2x).
 * Full: page-desktop.jpg (1280 wide at 1x) and page-phone.jpg (390 wide at 1.4x, so a long page stays
 * under WebP's 16 383 px).
 * Both land in src/assets/showcase/<id>/. Cookie banners are refused (else accepted) before the shot.
 * For a demo in public/demo/, capture it from the preview server (npm run preview): http://localhost:4321/demo/<id>/.
 * Needs Playwright's Chromium once: `npx playwright install chromium`.
 */
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';

const [url, id, mode = 'fold'] = process.argv.slice(2);
if (!url || !id) {
  console.error('usage: node scripts/showcase-capture.mjs <url> <id> [full]');
  process.exit(1);
}
const full = mode === 'full';
const out = new URL(`../src/assets/showcase/${id}/`, import.meta.url).pathname;
mkdirSync(out, { recursive: true });

async function dismissCookies(page) {
  for (const name of [/rejeitar|recusar|reject|decline/i, /aceitar|accept|concordo|^ok$/i]) {
    const button = page.getByRole('button', { name }).first();
    if (await button.isVisible().catch(() => false)) {
      await button.click().catch(() => {});
      await page.waitForTimeout(800);
      return;
    }
  }
}

const browser = await chromium.launch();
for (const [label, viewport, scale] of [
  ['desktop', { width: 1280, height: 800 }, full ? 1 : 1.5],
  ['phone', { width: 390, height: 844 }, full ? 1.4 : 2],
]) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: scale, isMobile: label === 'phone', hasTouch: label === 'phone', locale: 'pt-PT' });
  const page = await context.newPage();
  await page.goto(url, { waitUntil: 'networkidle', timeout: 60_000 }).catch(() => {});
  await page.waitForTimeout(2500);
  await dismissCookies(page);
  if (full) {
    // Scroll through once, so lazy images and entrances are in.
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < height; y += viewport.height * 0.6) {
      await page.evaluate((top) => scrollTo(0, top), y);
      await page.waitForTimeout(250);
    }
    await page.evaluate(() => scrollTo(0, 0));
    await page.waitForTimeout(1500);
  }
  const file = `${out}${full ? 'page-' : ''}${label}.jpg`;
  await page.screenshot({ path: file, fullPage: full, type: 'jpeg', quality: full ? 88 : 90 });
  console.log(file);
  await context.close();
}
await browser.close();
