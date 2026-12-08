/**
 * Builds the air-conditioning demo site (github.com/Migalhassss/ViviaSite, a React + Vite app) into
 * public/demo/climatizacao/, served at /demo/climatizacao/:
 *
 *   git clone https://github.com/Migalhassss/ViviaSite.git && (cd ViviaSite && npm ci --ignore-scripts)
 *   node scripts/climatizacao-demo/build.mjs ./ViviaSite
 *
 * It's a demonstration of the Websites service, not a real business: the HVAC company, its projects and
 * its testimonials are made up. So the page gets a bar saying so, and stays out of search engines
 * (noindex here, and /demo/ is left out of the sitemap in astro.config.mjs).
 * The checkout is left as it was. The privacy page promises nothing loads from other companies, so the
 * Google Fonts the app asks for are downloaded and served from the demo's own folder.
 */
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join, resolve } from 'node:path';
import sharp from 'sharp';

const src = resolve(process.argv[2] ?? '');
const BASE = '/demo/climatizacao/';
const OUT = new URL('../../public/demo/climatizacao/', import.meta.url).pathname;
const vite = join(src, 'node_modules/vite/bin/vite.js');
if (!existsSync(join(src, 'src/data/templateData.ts')) || !existsSync(vite)) {
  console.error('Usage: node scripts/climatizacao-demo/build.mjs <ViviaSite checkout, after npm ci>');
  process.exit(1);
}

// 1. Image paths in the data are root-absolute ('/images/…'), which would miss under BASE: make them
//    relative to the page for the build, then put the file back.
const data = join(src, 'src/data/templateData.ts');
const original = readFileSync(data, 'utf8');
const tmp = mkdtempSync(join(tmpdir(), 'climatizacao-'));
try {
  writeFileSync(data, original.replaceAll("'/images/", "'images/"));
  execFileSync(process.execPath, [vite, 'build', '--base', BASE, '--outDir', tmp, '--emptyOutDir', '--logLevel', 'warn'], { cwd: src, stdio: 'inherit' });
} finally {
  writeFileSync(data, original);
}

// 2. The photos ship barely compressed (up to ~900 KB at 1264 px): re-encode them, same size and names.
for (const file of readdirSync(join(tmp, 'images')).filter((f) => /\.jpe?g$/i.test(f))) {
  const path = join(tmp, 'images', file);
  writeFileSync(path, await sharp(readFileSync(path)).jpeg({ quality: 80, progressive: true, mozjpeg: true }).toBuffer());
}

// 3. Self-host the Google Fonts (woff2, every subset, with its unicode-range so browsers fetch only what a page uses).
let html = readFileSync(join(tmp, 'index.html'), 'utf8');
const sheet = html.match(/href="(https:\/\/fonts\.googleapis\.com\/css2[^"]+)"/)?.[1]?.replaceAll('&amp;', '&');
if (sheet) {
  const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36';
  let css = await (await fetch(sheet, { headers: { 'User-Agent': UA } })).text();
  mkdirSync(join(tmp, 'fonts'), { recursive: true });
  for (const url of new Set(css.match(/https:\/\/fonts\.gstatic\.com\/[^)\s]+\.woff2/g) ?? [])) {
    const file = basename(new URL(url).pathname);
    writeFileSync(join(tmp, 'fonts', file), Buffer.from(await (await fetch(url)).arrayBuffer()));
    css = css.replaceAll(url, `./${file}`);
  }
  writeFileSync(join(tmp, 'fonts/fonts.css'), css);
  html = html
    .replace(/\s*<link rel="preconnect" href="https:\/\/fonts\.(googleapis|gstatic)\.com"[^>]*>/g, '')
    .replace(/<link\s+href="https:\/\/fonts\.googleapis\.com\/css2[^"]+"\s+rel="stylesheet"\s*\/?>/, `<link rel="stylesheet" href="${BASE}fonts/fonts.css" />`);
  if (/fonts\.googleapis|fonts\.gstatic/.test(html)) throw new Error('index.html still loads Google Fonts');
}

// 4. Say it's a demo: tab title, noindex, and a bar above the site. The bar steps aside while the phone
//    menu is open (the menu is drawn from 5rem down, assuming the header sits at the very top).
const bar = `
    <style>
      .vivia-demo{display:flex;flex-wrap:wrap;gap:.25rem 1rem;justify-content:center;align-items:center;padding:.6rem 1rem;background:#05070e;color:#c9d1de;font:500 13px/1.45 'Plus Jakarta Sans',system-ui,sans-serif;text-align:center}
      .vivia-demo strong{color:#fff;font-weight:600}
      .vivia-demo a{color:#fff;text-decoration:underline;text-underline-offset:3px;white-space:nowrap}
      .vivia-demo a:focus-visible{outline:2px solid #7cd4dc;outline-offset:2px}
      body:has(#mobile-nav-drawer.pointer-events-auto) .vivia-demo{display:none}
    </style>
    <div class="vivia-demo" role="note">
      <span><strong>Site de demonstração feito pela ViVia.</strong> A empresa de climatização, os projetos e os testemunhos são fictícios.</span>
      <a href="/pt/services/#websites">Ver o serviço de sites →</a>
    </div>`;
html = html
  .replace(/<title>/, '<title>Demonstração · ')
  .replace(/<meta charset="UTF-8" \/>/, '$&\n    <meta name="robots" content="noindex" />')
  .replace(/<body([^>]*)>/, `<body$1>${bar}`);
for (const needle of ['noindex', 'vivia-demo', 'Demonstração · ']) if (!html.includes(needle)) throw new Error(`could not add ${needle}`);
writeFileSync(join(tmp, 'index.html'), html);

rmSync(OUT, { recursive: true, force: true });
cpSync(tmp, OUT, { recursive: true });
rmSync(tmp, { recursive: true, force: true });
console.log(`Built ${BASE} into ${OUT}`);
