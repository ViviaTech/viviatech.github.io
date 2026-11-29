/**
 * Project data model. Each project is one typed file in src/data/projects/, and that file feeds the
 * homepage card, the product page, the footer, structured data and the tests. The page adapts to the
 * project's status: a project without releases shows a release-readiness ledger instead of empty
 * version, changelog and install sections.
 */
import type { ImageMetadata } from 'astro';
import atomplasma from '../data/projects/atomplasma';
import atomplasmaPt from '../data/projects/atomplasma-pt';
import gitVisualizer from '../data/projects/git-visualizer';
import gitVisualizerPt from '../data/projects/git-visualizer-pt';
import { merge, type DeepPartial, type Locale } from '../i18n/index';

export type ProjectStatus = 'stable' | 'beta' | 'in-development';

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
  span: 5 | 6 | 7;
  /** CSS object-position for the tile's crop; the lightbox always shows the whole image. */
  focus?: string;
  /** Scale the tile's image toward `focus`, to show a detail up close. */
  zoom?: number;
}

export interface Release {
  version: string;
  /** ISO date */
  date: string;
  highlights: string[];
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
  license?: string;
  compatibility: string;
  /** Card and Open Graph image. */
  cover?: { image: ImageMetadata; alt: string };
  /** Real screenshots of implemented features. */
  spotlights: Spotlight[];
  /** A real demo video, when one exists. Adding it adds a "Demo video" tab to the tour. */
  video?: { src: string; poster: ImageMetadata; captions?: string; title: string };
  features: Feature[];
  releases: Release[];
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

export const PROJECTS: Project[] = [atomplasma, gitVisualizer];

const PROJECT_PT: Record<string, DeepPartial<Project>> = {
  atomplasma: atomplasmaPt,
  'git-visualizer': gitVisualizerPt,
};

const PROJECTS_PT: Project[] = PROJECTS.map((p) => merge(p, PROJECT_PT[p.slug]));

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
