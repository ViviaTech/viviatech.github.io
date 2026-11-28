/**
 * Builds the live Git Visualizer demo (public/demo/git-visualizer/): the extension's real webview,
 * bundled from its own source, running on a static copy of its fictional sample repository.
 *
 *   node scripts/gv-demo/build.mjs /path/to/git-visualizer
 *
 * The checkout needs `npm install` once. Its own dev/make-test-repo.mjs makes the sample repository
 * (45 branches, ~1,100 commits, fictional authors). We store the history the extension reads, every
 * commit's file changes against its first parent and the (tiny) file contents, so the demo can answer
 * commit details, line stats and two-commit comparisons in the browser, exactly as git would.
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const gv = resolve(process.argv[2] ?? '');
if (!existsSync(join(gv, 'src/webview/main.tsx'))) throw new Error('Pass the path to a git-visualizer checkout');
const here = fileURLToPath(new URL('.', import.meta.url));
const out = resolve(here, '../../public/demo/git-visualizer');
mkdirSync(out, { recursive: true });
const require = createRequire(join(gv, 'package.json'));
const esbuild = require('esbuild');

// 1. The sample repository, made by the extension's own script.
const repo = join(gv, 'dev/test-repo');
if (!existsSync(repo)) execFileSync('node', [join(gv, 'dev/make-test-repo.mjs')], { stdio: 'inherit' });
const git = (...args) => execFileSync('git', args, { cwd: repo, encoding: 'utf8', maxBuffer: 1 << 28 });

// 2. The webview, bundled exactly as the extension's preview does, minified.
await esbuild.build({
  entryPoints: [join(gv, 'src/webview/main.tsx')],
  jsx: 'automatic',
  jsxImportSource: 'preact',
  bundle: true,
  format: 'iife',
  platform: 'browser',
  minify: true,
  outfile: join(out, 'webview.js'),
  logLevel: 'warning',
});
copyFileSync(join(gv, 'media/style.css'), join(out, 'style.css'));

// 3. The history, read by the extension's own reader.
const core = join(here, '.cache-core.cjs');
await esbuild.build({
  stdin: { contents: `export { readSnapshot } from './src/git/repoReader';`, resolveDir: gv, loader: 'ts' },
  bundle: true,
  platform: 'node',
  format: 'cjs',
  outfile: core,
  logLevel: 'warning',
});
const { readSnapshot } = createRequire(import.meta.url)(core);
const gitPath = spawnSync('which', ['git'], { encoding: 'utf8' }).stdout.trim() || 'git';
const snapshot = await readSnapshot(gitPath, repo, { maxCommits: 3000, includeRemotes: true });

// 4. Every commit's changes against its first parent, and the file contents they point at.
const trees = {};
const blobIds = new Set();
const msgs = {};
for (const line of git('log', '--all', '--format=%H %P').trim().split('\n')) {
  const [hash, parent] = line.split(' ');
  const raw = parent ? git('diff-tree', '-r', '--no-renames', parent, hash) : git('diff-tree', '-r', '--root', '--no-renames', hash);
  const changes = [];
  for (const row of raw.trim().split('\n')) {
    const m = /^:\d+ \d+ ([0-9a-f]+) ([0-9a-f]+) (\w)\d*\t(.+)$/.exec(row);
    if (!m) continue;
    const [, , to, status, path] = m;
    if (status === 'D') changes.push([path, 0]);
    else {
      changes.push([path, to]);
      blobIds.add(to);
    }
  }
  trees[hash] = changes;
}
for (const block of git('log', '--all', '--format=%H%x00%B%x1e').split('\x1e')) {
  const [hash, body] = block.trim().split('\x00');
  if (hash && body && body.trim().includes('\n')) msgs[hash] = body.trim();
}
// Short ids for blobs: the data stays small.
const ids = [...blobIds];
const index = Object.fromEntries(ids.map((id, i) => [id, i + 1]));
const contents = ids.map((id) => git('cat-file', 'blob', id));
// Changes in the snapshot's own commit order (the demo finds parents there).
const changes = snapshot.commits.map((c) => (trees[c.hash] ?? []).map(([path, id]) => [path, id ? index[id] : 0]));

// "You" is one of the sample's fictional authors, never the git identity of whoever runs this script.
const payload = { repoName: 'test-repo', snapshot, uncommitted: 0, me: { name: 'Marta Reis', email: 'marta@example.com' } };
writeFileSync(join(out, 'data.json'), JSON.stringify({ payload, changes, blobs: contents, msgs }));
for (const f of ['index.html', 'demo.js', 'demo.css']) copyFileSync(join(here, f), join(out, f));
console.log(`demo: ${snapshot.commits.length} commits, ${contents.length} blobs → ${out}`);
