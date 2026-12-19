/**
 * Project data model. Each project is one typed file in src/data/projects/, and that file feeds the
 * homepage card, the product page, the footer, structured data and the tests. The page adapts to the
 * project's status: a project without releases shows a release-readiness ledger instead of empty
 * version, changelog and install sections.
 */
import type { ImageMetadata } from 'astro';
import atom from '../data/projects/atom';
import atomPt from '../data/projects/atom-pt';
import gitVisualizer from '../data/projects/git-visualizer';
import gitVisualizerPt from '../data/projects/git-visualizer-pt';
import releasesSnapshot from '../data/projects/releases.json' with { type: 'json' };
import { merge, type DeepPartial, type Locale } from '../i18n/index';

export type ProjectStatus = 'stable' | 'beta' | 'alpha' | 'in-development';
export type ReleaseChannel = 'stable' | 'beta' | 'alpha';

export interface Feature {
  title: string;
  text: string;
  /** Only `implemented` may be presented as available. */
  status: 'implemented' | 'planned';
  /** Where the page shows it: the hero's live stage, a bento spotlight, or the list. Default: list. */
  shownIn?: 'hero' | 'spotlight' | 'list';
}

/** A screenshot that shows an implemented feature, for the bento. */
export interface Spotlight {
  title: string;
  text: string;
  /** One image, or two stacked (e.g. the same detail on a dark and a light wallpaper). */
  images: { image: ImageMetadata; alt: string; label?: string }[];
  /** Columns out of 12 on wide screens. */
  span: 4 | 5 | 6 | 7;
  /** CSS object-position for the tile's crop; the lightbox always shows the whole image. */
  focus?: string;
  /** Scale the tile's image toward `focus`, to show a detail up close. */
  zoom?: number;
}

export interface Release {
  version: string;
  /** ISO date */
  date: string;
  /** Channel from semver pre-release suffix (`stable`, `beta`, `alpha`). */
  channel?: ReleaseChannel;
  /** Full git tag on GitHub (e.g. `v1.1.4`). */
  tag?: string;
  /** Optional one-line summary from an annotated tag (`Summary:`). */
  summary?: string;
  /** Security / critical update marker from an annotated tag (`Critical: yes`). */
  critical?: boolean;
  highlights: string[];
}

export interface UpcomingWork {
  /** ISO date of the latest commit on main */
  updated: string;
  /** Short commit SHA */
  commit?: string;
  items: string[];
}

export interface InstallStep {
  title: string;
  text?: string;
  /** Copyable commands, one per line. */
  commands?: string[];
}

export interface InstallMethod {
  id: string;
  label: string;
  intro: string;
  steps: InstallStep[];
}

export interface Trouble {
  q: string;
  a: string;
  command?: string;
}

export interface RequirementGroup {
  label: string;
  items: string[];
}

export interface Link {
  label: string;
  href: string;
  /** Analytics event name for this outbound link. */
  track?: string;
}

export interface Project {
  slug: string;
  name: string;
  /** Short product category, e.g. "KDE Plasma desktop". */
  kind: string;
  /** A shorter `kind` for the homepage tile, when `kind` runs past one line there. */
  shortKind?: string;
  tagline: string;
  question: string;
  /** The words of the question that carry the page's highlight (must appear in it verbatim). */
  highlight?: string;
  /** The hero's answer to the question: one or two lines. */
  summary: string;
  /** Search engines and link previews; may restate what the hero shows visually. */
  description: string;
  /** Overview: one statement, shown as a lead clause and a quieter continuation. */
  statement: [string, string];
  /** One or two sentences for the homepage card. */
  card: string;
  status: ProjectStatus;
  statusLabel: string;
  version?: string;
  released?: string;
  channel?: string;
  /** Default active release channel when `channels` has multiple tracks (default: `'stable'`). */
  defaultChannel?: ReleaseChannel;
  /** Multi-channel tracks for projects with per-channel releases (e.g. Atom). */
  channels?: ReleaseChannel[];
  license?: string;
  compatibility: string;
  /** Card and Open Graph image. */
  cover?: { image: ImageMetadata; alt: string };
  /** Real screenshots of implemented features. */
  spotlights: Spotlight[];
  /** A real demo video, when one exists. Adding it adds a "Demo video" tab to the tour. */
  video?: { src: string; poster: ImageMetadata; captions?: string; title: string };
  features: Feature[];
  /** Default-track releases (newest first; `releases[0]` matches `version` and `released`). */
  releases: Release[];
  /** All releases across every channel (populated from GitHub sync when available). */
  allReleases?: Release[];
  /** Newest eligible release per channel (`stable`, `beta`, `alpha`). */
  latestByChannel?: Partial<Record<ReleaseChannel, Release>>;
  /** Ongoing unreleased work on `main` (populated from CHANGELOG / recent commits). */
  unreleased?: UpcomingWork;
  /** ISO timestamp from `scripts/sync-releases.mjs`. */
  releasesSyncedAt?: string;
  install: InstallMethod[];
  requirements: RequirementGroup[];
  tested: string[];
  limitations: string[];
  troubleshooting: Trouble[];
  links: Link[];
  feedback: { label: string; text: string; href: string; track?: string }[];
  /** For a project without releases: one row per brief item it can't show yet. */
  readiness?: { item: string; state: string }[];
  cta: { title: string; text: string };
  /** schema.org SoftwareApplication fields */
  schema: { applicationCategory: string; operatingSystem: string; license?: string; codeRepository?: string };
}

interface SyncedProject {
  version?: string;
  released?: string;
  latestByChannel?: Partial<Record<ReleaseChannel, string>>;
  releases?: Release[];
  unreleased?: UpcomingWork;
}

const CHANNEL_ORDER: ReleaseChannel[] = ['stable', 'beta', 'alpha'];

export function allowedInChannel(releaseChannel: ReleaseChannel | undefined, channel: ReleaseChannel): boolean {
  const want = CHANNEL_ORDER.indexOf(channel);
  const have = CHANNEL_ORDER.indexOf(releaseChannel ?? 'stable');
  return have <= (want < 0 ? 0 : want);
}

export function releasesForChannel(project: Project, channel: ReleaseChannel): Release[] {
  const pool = project.allReleases?.length ? project.allReleases : project.releases;
  const eligible = pool.filter((r) => allowedInChannel(r.channel, channel));
  const latest = project.latestByChannel?.[channel];
  if (!latest) return eligible;
  return [latest, ...eligible.filter((r) => r.version !== latest.version)];
}

function applySyncedReleases(project: Project): Project {
  const syncedMap = (releasesSnapshot as { syncedAt?: string | null; projects?: Record<string, SyncedProject> }).projects ?? {};
  const synced = syncedMap[project.slug];
  if (!synced?.releases?.length) return project;

  const curatedByVersion = new Map(project.releases.map((r) => [r.version, r]));
  const allReleases: Release[] = synced.releases.map((raw) => {
    const curated = curatedByVersion.get(raw.version);
    return {
      ...raw,
      // Prefer curated (and localized) concise highlights when available for this exact version.
      highlights: curated?.highlights?.length ? curated.highlights : raw.highlights,
    };
  });

  const byVersion = new Map(allReleases.map((r) => [r.version, r]));
  const latestByChannel: Partial<Record<ReleaseChannel, Release>> | undefined = synced.latestByChannel
    ? Object.fromEntries(
        Object.entries(synced.latestByChannel)
          .map(([ch, ver]) => [ch, ver ? byVersion.get(ver) : undefined])
          .filter((entry): entry is [ReleaseChannel, Release] => Boolean(entry[1])),
      )
    : undefined;

  const defaultCh = project.defaultChannel ?? 'stable';
  const primaryReleases = project.channels?.length
    ? allReleases.filter((r) => allowedInChannel(r.channel, defaultCh))
    : allReleases;
  const headline = (synced.version ? byVersion.get(synced.version) : undefined) ?? primaryReleases[0] ?? allReleases[0];

  return {
    ...project,
    version: headline?.version ?? project.version,
    released: headline?.date ?? project.released,
    releases: primaryReleases.length ? primaryReleases : allReleases,
    allReleases,
    ...(latestByChannel ? { latestByChannel } : {}),
    ...(synced.unreleased ? { unreleased: synced.unreleased } : {}),
    ...(releasesSnapshot.syncedAt ? { releasesSyncedAt: releasesSnapshot.syncedAt } : {}),
  };
}

const RAW_PROJECTS: Project[] = [atom, gitVisualizer];

const PROJECT_PT: Record<string, DeepPartial<Project>> = {
  atom: atomPt,
  'git-visualizer': gitVisualizerPt,
};

export const PROJECTS: Project[] = RAW_PROJECTS.map((p) => applySyncedReleases(p));
const PROJECTS_PT: Project[] = RAW_PROJECTS.map((p) => applySyncedReleases(merge(p, PROJECT_PT[p.slug])));

export const getProjects = (locale: Locale = 'en'): Project[] => (locale === 'pt' ? PROJECTS_PT : PROJECTS);

export const projectUrl = (project: Project) => `/${project.slug}/`;

export const getProject = (slug: string, locale: Locale = 'en') => {
  const project = getProjects(locale).find((p) => p.slug === slug);
  if (!project) throw new Error(`Unknown project: ${slug}`);
  return project;
};

const dateFormats: Record<Locale, Intl.DateTimeFormat> = {
  en: new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }),
  pt: new Intl.DateTimeFormat('pt-PT', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }),
};
export const formatDay = (iso: string, locale: Locale = 'en') => dateFormats[locale].format(new Date(`${iso}T00:00:00Z`));

const escape = (text: string) => text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

/** Plain text with `backticks` as inline code, safe to render with set:html. */
export const withCode = (text: string) => escape(text).replace(/`([^`]+)`/g, '<code>$1</code>');
