#!/usr/bin/env node
/**
 * Syncs live release info and recent developments from GitHub for ViVia's open-source projects,
 * writing src/data/projects/releases.json.
 *
 * Sources (per repo, in priority order):
 *   1. Git tags matching semver (`vX.Y.Z` or `vX.Y.Z-(alpha|beta).N`) + annotated tag metadata
 *      (`Summary:`, `Critical:`, tagger date) — matching Atom Plasma's atom/version.py spec.
 *   2. GitHub Releases (notes, publish date, prerelease flags) when published.
 *   3. CHANGELOG.md on `main` (dated version sections + `## Unreleased` ongoing work).
 *   4. package.json `version` + latest `main` commits (for repos before their first git tag).
 *
 * Usage:
 *   npm run sync:releases
 *   node scripts/sync-releases.mjs --soft   # keep existing snapshot if GitHub is unreachable
 *
 * Uses GITHUB_TOKEN / GH_TOKEN when present (for higher API rate limits in GitHub Actions).
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = resolve(ROOT, 'src/data/projects/releases.json');
const SOFT = process.argv.includes('--soft');
const TOKEN = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || '';

const CHANNELS = ['stable', 'beta', 'alpha'];
const SEMVER_RX = /^v?(\d+)\.(\d+)\.(\d+)(?:-(alpha|beta)\.(\d+))?$/;
const RANK = { alpha: 0, beta: 1, stable: 2 };

const REPOS = [
  {
    slug: 'atomplasma',
    owner: 'ViviaTech',
    repo: 'Atom-Plasma',
    branch: 'main',
    defaultChannel: 'stable',
    channels: ['stable', 'beta', 'alpha'],
  },
  {
    slug: 'git-visualizer',
    owner: 'ViviaTech',
    repo: 'git-visualizer',
    branch: 'main',
    defaultChannel: 'beta',
    channels: null,
  },
];

function parseVersion(input) {
  const m = SEMVER_RX.exec(String(input || '').trim());
  if (!m) return null;
  const channel = m[4] || 'stable';
  const version = `${m[1]}.${m[2]}.${m[3]}${m[4] ? `-${m[4]}.${m[5]}` : ''}`;
  return {
    version,
    major: Number(m[1]),
    minor: Number(m[2]),
    patch: Number(m[3]),
    channel,
    num: Number(m[5] || 0),
  };
}

function cmpSemverDesc(a, b) {
  const va = parseVersion(a);
  const vb = parseVersion(b);
  if (!va && !vb) return 0;
  if (!va) return 1;
  if (!vb) return -1;
  return (
    vb.major - va.major ||
    vb.minor - va.minor ||
    vb.patch - va.patch ||
    RANK[vb.channel] - RANK[va.channel] ||
    vb.num - va.num
  );
}

function allowedInChannel(releaseChannel, channel) {
  const want = CHANNELS.indexOf(channel);
  const have = CHANNELS.indexOf(releaseChannel || 'stable');
  return have <= (want < 0 ? 0 : want);
}

function headers(accept = 'application/vnd.github+json') {
  const h = {
    Accept: accept,
    'User-Agent': 'viviatech-site-release-sync',
  };
  if (TOKEN) h.Authorization = `Bearer ${TOKEN}`;
  return h;
}

async function fetchJson(url) {
  const res = await fetch(url, { headers: headers(), signal: AbortSignal.timeout(15000) });
  if (res.status === 404) return null;
  if (res.status === 403 && res.headers.get('x-ratelimit-remaining') === '0') {
    throw new Error('GitHub API rate limit reached (set GITHUB_TOKEN to increase limit)');
  }
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} (${url})`);
  return res.json();
}

async function fetchText(url) {
  const res = await fetch(url, { headers: headers('text/plain'), signal: AbortSignal.timeout(15000) });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} (${url})`);
  return res.text();
}

/** Trim a markdown bullet into one concise, complete sentence (no awkward mid-clause cuts). */
function cleanBullet(raw, maxLen = 155) {
  let text = raw
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
  // Drop any stray placeholder keywords that content tests forbid.
  text = text.replace(/\b(TODO|TBD|FIXME)\b:?\s*/gi, '').trim();
  if (!text) return '';

  // Prefer the first complete sentence when a bullet packs multiple sentences.
  const firstSentence = /^(.{30,}?[.!?])(?:\s+[A-Z]|$)/.exec(text);
  if (firstSentence) text = firstSentence[1].trim();

  // If still long, strip parenthetical asides first to stay concise and grammatical.
  if (text.length > maxLen) {
    const noParens = text
      .replace(/\s*\([^)]*\)/g, '')
      .replace(/\s+([,.;:!?])/g, '$1')
      .replace(/\s+/g, ' ')
      .trim();
    if (noParens.length >= 25) text = noParens;
  }

  // If still long and has an explanatory colon clause after the main point, stop cleanly before it.
  if (text.length > maxLen) {
    const colonAt = text.indexOf(': ', 32);
    if (colonAt > 0 && colonAt <= maxLen) {
      text = `${text.slice(0, colonAt).replace(/[,;:\-–—]+$/, '')}.`;
    }
  }

  if (text.length <= maxLen) return text;
  const cut = text.slice(0, maxLen - 1).replace(/\s+\S*$/, '').replace(/[,;:\-–—(]+$/, '');
  return `${cut}…`;
}

/** Parse CHANGELOG.md into `{ unreleased: string[], versions: Map<version, { date, highlights }> }`. */
function parseChangelog(md) {
  const versions = new Map();
  const unreleased = [];
  if (!md) return { unreleased, versions };

  const lines = md.split(/\r?\n/);
  let current = null; // { kind: 'unreleased' } | { kind: 'version', version, date, group, bullets }
  let activeBullet = null;
  let activeGroup = '';
  const unreleasedGroupCounts = new Map();

  const flushBullet = () => {
    if (!activeBullet || !current) return;
    const cleaned = cleanBullet(activeBullet);
    if (cleaned) {
      if (current.kind === 'unreleased') {
        const count = unreleasedGroupCounts.get(activeGroup) || 0;
        if (count < 2) {
          unreleasedGroupCounts.set(activeGroup, count + 1);
          const prefix = activeGroup ? `${activeGroup}: ` : '';
          const item =
            prefix && !cleaned.toLowerCase().startsWith(activeGroup.toLowerCase())
              ? cleanBullet(`${prefix}${cleaned}`, 160)
              : cleaned;
          unreleased.push(item);
        }
      } else {
        current.bullets.push(cleaned);
      }
    }
    activeBullet = null;
  };

  for (const line of lines) {
    const h2 = /^##\s+(.+)$/.exec(line);
    if (h2) {
      flushBullet();
      activeGroup = '';
      const heading = h2[1].trim();
      if (/^unreleased\b/i.test(heading)) {
        current = { kind: 'unreleased' };
        continue;
      }
      const vm = /^v?(\d+\.\d+\.\d+(?:-(?:alpha|beta)\.\d+)?)\s*(?:\((\d{4}-\d{2}-\d{2})\)|[-–—]\s*(\d{4}-\d{2}-\d{2}))?/.exec(heading);
      if (vm) {
        const parsed = parseVersion(vm[1]);
        if (parsed) {
          const entry = { kind: 'version', version: parsed.version, date: vm[2] || vm[3] || '', bullets: [] };
          versions.set(parsed.version, entry);
          current = entry;
          continue;
        }
      }
      current = null;
      continue;
    }

    if (!current) continue;

    // Group headings like `**Room**` or `### Fixes`
    const grp = /^(?:\*\*([^*]+)\*\*|###\s+(.+))$/.exec(line.trim());
    if (grp) {
      flushBullet();
      activeGroup = (grp[1] || grp[2] || '').replace(/\s*\([^)]*\)\s*$/, '').trim();
      continue;
    }

    const bullet = /^[-*]\s+(.+)$/.exec(line);
    if (bullet) {
      flushBullet();
      activeBullet = bullet[1].trim();
      continue;
    }

    // Continuation line of an indented wrapped bullet
    if (activeBullet && /^\s+\S/.test(line)) {
      activeBullet += ` ${line.trim()}`;
      continue;
    }

    if (line.trim() === '') flushBullet();
  }
  flushBullet();

  // Deduplicate and cap bullets cleanly
  const trimmedVersions = new Map();
  for (const [ver, entry] of versions) {
    trimmedVersions.set(ver, {
      date: entry.date,
      highlights: entry.bullets.slice(0, 4),
    });
  }
  return {
    unreleased: unreleased.slice(0, 4),
    versions: trimmedVersions,
  };
}

function parseTagMessage(message) {
  const text = String(message || '').trim();
  const fields = {};
  for (const m of text.matchAll(/^([A-Za-z-]+):\s*(.+)$/gm)) {
    fields[m[1].toLowerCase()] = m[2].trim();
  }
  return {
    summary: fields.summary ? cleanBullet(fields.summary, 180) : undefined,
    critical: /^(yes|true|1)$/i.test(fields.critical || ''),
  };
}

function parseReleaseBody(body) {
  if (!body) return [];
  const bullets = [];
  for (const line of body.split(/\r?\n/)) {
    const m = /^\s*[-*]\s+(.+)$/.exec(line);
    if (m) {
      const cleaned = cleanBullet(m[1]);
      if (cleaned) bullets.push(cleaned);
    }
  }
  if (bullets.length > 0) return bullets.slice(0, 4);
  const plain = cleanBullet(body.split(/\r?\n\r?\n/)[0] || '');
  return plain ? [plain] : [];
}

async function syncRepo(cfg, cached) {
  const api = `https://api.github.com/repos/${cfg.owner}/${cfg.repo}`;
  const raw = `https://raw.githubusercontent.com/${cfg.owner}/${cfg.repo}/${cfg.branch}`;
  const cachedByTag = new Map((cached?.releases || []).filter((r) => r.tag).map((r) => [r.tag, r]));

  const [refsRaw, ghReleasesRaw, commitsRaw, changelogMd, pkgRaw] = await Promise.all([
    fetchJson(`${api}/git/matching-refs/tags`),
    fetchJson(`${api}/releases?per_page=30`),
    fetchJson(`${api}/commits?sha=${cfg.branch}&per_page=8`),
    fetchText(`${raw}/CHANGELOG.md`),
    fetchText(`${raw}/package.json`),
  ]);

  const changelog = parseChangelog(changelogMd);
  const refs = Array.isArray(refsRaw) ? refsRaw : [];
  const ghReleases = Array.isArray(ghReleasesRaw) ? ghReleasesRaw : [];
  const commits = Array.isArray(commitsRaw) ? commitsRaw : [];

  const ghByTag = new Map();
  for (const r of ghReleases) {
    if (r && !r.draft && r.tag_name) ghByTag.set(r.tag_name, r);
  }

  // Filter semver tags and inspect annotated tags (skipping immutable tag fetches already cached)
  const semverRefs = refs
    .map((ref) => {
      const tag = String(ref?.ref || '').replace(/^refs\/tags\//, '');
      const parsed = parseVersion(tag);
      return parsed ? { tag, parsed, obj: ref.object } : null;
    })
    .filter(Boolean)
    .sort((a, b) => cmpSemverDesc(a.parsed.version, b.parsed.version))
    .slice(0, 20);

  const releases = [];
  for (const item of semverRefs) {
    const { tag, parsed, obj } = item;
    const gh = ghByTag.get(tag);
    const ch = changelog.versions.get(parsed.version);
    const prev = cachedByTag.get(tag);
    const sameRef = Boolean(prev && obj?.sha && prev.refSha === obj.sha);

    let date = ch?.date || (gh?.published_at ? gh.published_at.slice(0, 10) : '') || (sameRef ? prev.date : '');
    let summary = sameRef ? prev.summary : undefined;
    let critical = sameRef ? Boolean(prev.critical) : false;
    let commitSha = obj?.type === 'commit' ? obj.sha : undefined;

    if (!sameRef && obj?.type === 'tag' && obj.url) {
      const tagObj = await fetchJson(obj.url);
      if (tagObj) {
        if (!date && tagObj.tagger?.date) date = tagObj.tagger.date.slice(0, 10);
        if (tagObj.object?.sha) commitSha = tagObj.object.sha;
        const meta = parseTagMessage(tagObj.message);
        summary = meta.summary;
        critical = meta.critical;
      }
    }

    if (!date && commitSha) {
      const commitObj = await fetchJson(`${api}/commits/${commitSha}`);
      const iso = commitObj?.commit?.committer?.date || commitObj?.commit?.author?.date;
      if (iso) date = iso.slice(0, 10);
    }
    if (!date) date = new Date().toISOString().slice(0, 10);

    const ghBullets = parseReleaseBody(gh?.body);
    const highlights =
      ghBullets.length > 0
        ? ghBullets
        : ch?.highlights?.length
          ? ch.highlights
          : summary
            ? [summary]
            : [`Release ${parsed.version}.`];

    const entry = {
      version: parsed.version,
      tag,
      ...(obj?.sha ? { refSha: obj.sha } : {}),
      date,
      channel: parsed.channel,
      ...(summary ? { summary } : {}),
      ...(critical ? { critical: true } : {}),
      highlights,
    };
    releases.push(entry);
  }

  // Fallback when a repo has no semver git tags yet (e.g., git-visualizer initial release)
  if (releases.length === 0) {
    let pkgVersion = null;
    if (pkgRaw) {
      try {
        pkgVersion = parseVersion(JSON.parse(pkgRaw).version)?.version || null;
      } catch {
        // Ignore malformed package.json
      }
    }
    const latestCommit = commits[0];
    const latestDate =
      (latestCommit?.commit?.committer?.date || latestCommit?.commit?.author?.date || new Date().toISOString()).slice(0, 10);
    if (pkgVersion) {
      const ch = changelog.versions.get(pkgVersion);
      releases.push({
        version: pkgVersion,
        date: ch?.date || latestDate,
        channel: cfg.defaultChannel,
        highlights: ch?.highlights?.length ? ch.highlights : [],
      });
    }
  }

  // Sort strictly newest date first, then highest semver first (matches tests/content.test.ts).
  releases.sort((a, b) => b.date.localeCompare(a.date) || cmpSemverDesc(a.version, b.version));

  // Compute per-channel latest using Atom Plasma's exact allowed(v, channel) + semver max.
  let latestByChannel;
  if (cfg.channels) {
    latestByChannel = {};
    for (const ch of cfg.channels) {
      const eligible = releases.filter((r) => allowedInChannel(r.channel, ch));
      eligible.sort((a, b) => cmpSemverDesc(a.version, b.version));
      if (eligible[0]) latestByChannel[ch] = eligible[0].version;
    }
  }

  // Pick the project's primary/headline version (stable for stable projects, latest overall otherwise).
  const primaryPool = cfg.channels
    ? releases.filter((r) => allowedInChannel(r.channel, cfg.defaultChannel))
    : releases;
  const headline = primaryPool[0] || releases[0];

  // Recent developments on `main`: prefer CHANGELOG `## Unreleased`, else commits newer than the headline release.
  const headCommit = commits[0];
  const headDate = (headCommit?.commit?.committer?.date || headCommit?.commit?.author?.date || '').slice(0, 10);
  const headSha = headCommit?.sha ? headCommit.sha.slice(0, 7) : undefined;
  let unreleased;
  if (changelog.unreleased.length > 0 && headDate) {
    unreleased = {
      updated: headDate,
      ...(headSha ? { commit: headSha } : {}),
      items: changelog.unreleased,
    };
  } else if (headline && commits.length > 0) {
    const newer = commits
      .filter((c) => {
        const d = (c?.commit?.committer?.date || c?.commit?.author?.date || '').slice(0, 10);
        return d && d > headline.date;
      })
      .map((c) => cleanBullet((c?.commit?.message || '').split('\n')[0] || '', 140))
      .filter(Boolean)
      .slice(0, 3);
    if (newer.length > 0) {
      unreleased = {
        updated: headDate,
        ...(headSha ? { commit: headSha } : {}),
        items: newer,
      };
    }
  }

  return {
    repo: `${cfg.owner}/${cfg.repo}`,
    version: headline?.version,
    released: headline?.date,
    ...(latestByChannel ? { latestByChannel } : {}),
    releases,
    ...(unreleased ? { unreleased } : {}),
  };
}

async function main() {
  const existing = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : { syncedAt: null, projects: {} };
  const next = {
    syncedAt: new Date().toISOString(),
    projects: { ...(existing.projects || {}) },
  };
  let failures = 0;

  for (const cfg of REPOS) {
    try {
      const data = await syncRepo(cfg, existing.projects?.[cfg.slug]);
      next.projects[cfg.slug] = data;
      const chNote = data.latestByChannel
        ? ` [stable: ${data.latestByChannel.stable}, beta: ${data.latestByChannel.beta}, alpha: ${data.latestByChannel.alpha}]`
        : '';
      const devNote = data.unreleased ? ` + ${data.unreleased.items.length} unreleased` : '';
      console.log(`✓ ${cfg.slug}: v${data.version} (${data.released}, ${data.releases.length} releases${chNote}${devNote})`);
    } catch (err) {
      failures++;
      console.warn(`! ${cfg.slug}: sync failed (${err instanceof Error ? err.message : String(err)})`);
    }
  }

  if (failures === REPOS.length) {
    if (SOFT && existsSync(OUT)) {
      console.warn('Keeping existing src/data/projects/releases.json (--soft).');
      return;
    }
    process.exit(1);
  }

  writeFileSync(OUT, `${JSON.stringify(next, null, 2)}\n`);
  console.log(`Wrote ${OUT}`);
}

main();
