/**
 * Git Visualizer (published in VS Code as "Git Graph Map"). Facts come from
 * github.com/ViviaTech/git-visualizer (release metadata is refreshed automatically by
 * `scripts/sync-releases.mjs` into `releases.json`). Screenshots are real captures of the
 * extension's webview running against its 45-branch sample repository.
 */
import compareDark from '../../assets/projects/git-visualizer/compare-dark.jpg';
import compareLight from '../../assets/projects/git-visualizer/compare-light.jpg';
import detailsDark from '../../assets/projects/git-visualizer/details-dark.jpg';
import detailsLight from '../../assets/projects/git-visualizer/details-light.jpg';
import focusShot from '../../assets/projects/git-visualizer/focus.jpg';
import helpShot from '../../assets/projects/git-visualizer/help.jpg';
import listDark from '../../assets/projects/git-visualizer/list-dark.jpg';
import listLight from '../../assets/projects/git-visualizer/list-light.jpg';
import mapDark from '../../assets/projects/git-visualizer/map-dark.jpg';
import mapLight from '../../assets/projects/git-visualizer/map-light.jpg';
import menuShot from '../../assets/projects/git-visualizer/menu.jpg';
import peopleShot from '../../assets/projects/git-visualizer/people.jpg';
import searchShot from '../../assets/projects/git-visualizer/search.jpg';
import themeDark from '../../assets/projects/git-visualizer/theme-dark.jpg';
import themeLight from '../../assets/projects/git-visualizer/theme-light.jpg';
import type { ImageMetadata } from 'astro';
import { merge, type Locale } from '../../i18n/index';
import type { Project } from '../../lib/projects';
import { STAGE_VIEWS_PT } from './git-visualizer-pt';

export const REPO = 'https://github.com/ViviaTech/git-visualizer';
const issue = (title: string) => `${REPO}/issues/new?title=${encodeURIComponent(title)}`;

export interface GitStageView {
  id: 'map' | 'list' | 'details' | 'compare';
  label: string;
  dark: ImageMetadata;
  light: ImageMetadata;
  altDark: string;
  altLight: string;
}

export const STAGE_VIEWS: GitStageView[] = [
  {
    id: 'map',
    label: 'Map',
    dark: mapDark,
    light: mapLight,
    altDark: 'Git Visualizer map view in dark mode showing colorful branching commit lanes, a date timeline, the branch sidebar and the minimap',
    altLight: 'Git Visualizer map view in light mode showing colorful branching commit lanes, a date timeline, the branch sidebar and the minimap',
  },
  {
    id: 'list',
    label: 'List',
    dark: listDark,
    light: listLight,
    altDark: 'Git Visualizer list view in dark mode showing one commit per row with branch labels, author-initial dots, commit messages, diff bars and dates',
    altLight: 'Git Visualizer list view in light mode showing one commit per row with branch labels, author-initial dots, commit messages, diff bars and dates',
  },
  {
    id: 'details',
    label: 'Details',
    dark: detailsDark,
    light: detailsLight,
    altDark: 'Git Visualizer commit inspector open on the right in dark mode with full message, author, branch and HEAD chips, copyable hash, parent link and changed files',
    altLight: 'Git Visualizer commit inspector open on the right in light mode with full message, author, branch and HEAD chips, copyable hash, parent link and changed files',
  },
  {
    id: 'compare',
    label: 'Compare',
    dark: compareDark,
    light: compareLight,
    altDark: 'Git Visualizer comparing two commits in dark mode with the Compare panel listing From and To commits, time span and 28 changed files with addition and deletion bars',
    altLight: 'Git Visualizer comparing two commits in light mode with the Compare panel listing From and To commits, time span and 28 changed files with addition and deletion bars',
  },
];

const MERGED_STAGE_VIEWS_PT = merge(STAGE_VIEWS, STAGE_VIEWS_PT);
export const getStageViews = (locale: Locale = 'en'): GitStageView[] => (locale === 'pt' ? MERGED_STAGE_VIEWS_PT : STAGE_VIEWS);

const project: Project = {
  slug: 'git-visualizer',
  name: 'Git Visualizer',
  kind: 'Visual Studio Code extension',
  shortKind: 'VS Code extension',
  tagline: 'Less command-line navigation. More visual understanding.',
  question: 'Read your Git history like a timeline.',
  highlight: 'a timeline.',
  summary: 'Pan-and-zoom map and commit list inside VS Code — diffs, comparisons, and Git actions in one view.',
  description:
    'Git Visualizer (Git Graph Map) is a Visual Studio Code extension by ViVia Technologies: explore repository history as a pan-and-zoom map or commit list, inspect native diffs, compare commits and manage branches inside the editor.',
  card: 'A Visual Studio Code extension that turns repository history into a pan-and-zoom map and commit list right inside the editor.',
  statement: [
    'Skip the git log, git show, and git blame loop.',
    'Explore every branch, native diff, commit comparison, and GitHub PR in one pan-and-zoom canvas inside VS Code.',
  ],
  status: 'beta',
  statusLabel: 'Beta',
  version: '0.4.0',
  released: '2026-11-27',
  channel: 'GitHub source (.vsix · Marketplace soon)',
  compatibility: 'VS Code 1.93+',
  cover: {
    image: mapDark,
    alt: 'Git Visualizer map view in dark mode showing branching commit lanes, a date timeline, the branch sidebar and the minimap',
  },
  spotlights: [
    {
      title: 'Branch sidebar & focus',
      text: 'Group local, remote, merged, and tagged branches. Click one to isolate its path or hide whole groups.',
      images: [
        {
          image: focusShot,
          alt: 'Git Visualizer focusing a single branch (chore/dark-mode) highlighted in gold across the dimmed repository graph with the branch sidebar open',
        },
      ],
      span: 7,
      focus: '36% 48%',
    },
    {
      title: 'Instant search',
      text: 'Press / or Ctrl+F to jump straight to any branch, commit message, author, or hash.',
      images: [
        {
          image: searchShot,
          alt: 'Git Visualizer search dropdown listing matching branches and commits with hashes, authors and relative dates',
        },
      ],
      span: 5,
      focus: '56% 16%',
      zoom: 1.1,
    },
    {
      title: 'Dark & light VS Code themes',
      text: 'Follows your VS Code theme live with contrast-checked branch palettes in both modes.',
      images: [
        { image: themeDark, alt: 'Git Visualizer map view rendered in VS Code dark theme with bright branch tracks', label: 'Dark theme' },
        { image: themeLight, alt: 'The same Git Visualizer map view rendered in VS Code light theme with rebalanced branch colors', label: 'Light theme' },
      ],
      span: 5,
    },
    {
      title: 'Filter by author',
      text: 'Press A to rank contributors by commits, isolate one author, or toggle “Only my commits”.',
      images: [
        {
          image: peopleShot,
          alt: 'Git Visualizer author filter popover showing contributors ranked by commit count with proportional bars and a search field',
        },
      ],
      span: 7,
      focus: '76% 28%',
      zoom: 1.14,
    },
    {
      title: 'Right-click Git actions',
      text: 'Check out, create branches or tags, merge into HEAD, and delete local branches with safety prompts.',
      images: [
        {
          image: menuShot,
          alt: 'Git Visualizer right-click context menu on a branch offering Focus, Copy name, Hide, Check out, Merge, Create branch and Delete branch',
        },
      ],
      span: 6,
      focus: '6% 48%',
      zoom: 1.1,
    },
    {
      title: 'Built-in guide & shortcuts',
      text: 'Press ? for the legend and shortcuts — stretch time ([ / ]), switch views (V), sidebar (B), or jump to HEAD (H).',
      images: [
        {
          image: helpShot,
          alt: 'Git Visualizer help modal explaining how to read the map and listing keyboard shortcuts for navigation, zoom, search and comparison',
        },
      ],
      span: 6,
      focus: '50% 44%',
      zoom: 1.02,
    },
  ],
  features: [
    {
      title: 'Interactive 2D map view',
      text: 'Pan and zoom an HTML5 canvas with newest commits on the left and a live minimap.',
      status: 'implemented',
      shownIn: 'hero',
    },
    {
      title: 'Virtualized commit list view',
      text: 'Switch to a compact commit list (V) with branch labels, author avatars, and +/− diff bars.',
      status: 'implemented',
      shownIn: 'hero',
    },
    {
      title: 'Commit inspector & native diffs',
      text: 'Inspect commit metadata, copyable hashes, and changed files in VS Code’s side-by-side diff.',
      status: 'implemented',
      shownIn: 'hero',
    },
    {
      title: 'Compare any two commits',
      text: 'Ctrl+click a second commit (or Compare with HEAD) to browse every changed file between them.',
      status: 'implemented',
      shownIn: 'hero',
    },
    {
      title: 'Branch sidebar & focus',
      text: 'Group local, remote, merged, and tagged branches; click to focus or hide groups.',
      status: 'implemented',
      shownIn: 'spotlight',
    },
    {
      title: 'Instant search',
      text: 'Search branches, messages, authors, and hashes from the toolbar (/ or Ctrl+F).',
      status: 'implemented',
      shownIn: 'spotlight',
    },
    {
      title: 'Dark & light VS Code themes',
      text: 'Tracks VS Code’s active theme with contrast-checked dark and light branch palettes.',
      status: 'implemented',
      shownIn: 'spotlight',
    },
    {
      title: 'Author filter',
      text: 'Isolate one contributor or toggle “Only my commits” from your git config.',
      status: 'implemented',
      shownIn: 'spotlight',
    },
    {
      title: 'Right-click Git actions',
      text: 'Check out, branch, tag, merge, and delete with confirmation guards.',
      status: 'implemented',
      shownIn: 'spotlight',
    },
    {
      title: 'Semantic zoom & time axis',
      text: 'Zoom out for branch overview or in for commit messages; scroll the date header to stretch time independently.',
      status: 'implemented',
    },
    {
      title: 'Compact lanes & jump stubs',
      text: 'Reuses rows once branches merge. Long fork/merge lines shorten into clickable jump stubs.',
      status: 'implemented',
    },
    {
      title: 'GitHub PRs & avatars',
      text: 'Shows open GitHub PR badges on matching branches and loads contributor avatars (with initial fallbacks).',
      status: 'implemented',
    },
    {
      title: 'Uncommitted changes marker',
      text: 'A dashed dot beside HEAD flags working-tree edits and opens VS Code’s Source Control on click.',
      status: 'implemented',
    },
    {
      title: 'Auto-refresh & multi-repo',
      text: 'Updates live on commits, checkouts, and pulls; lets you pick a repository in multi-repo workspaces.',
      status: 'implemented',
    },
    {
      title: 'Fast canvas & settings',
      text: 'Preact + HTML5 Canvas over local Git. Configure max commits (100–50,000), remotes, status bar, and PRs.',
      status: 'implemented',
    },
  ],
  releases: [
    {
      version: '0.4.0',
      date: '2026-11-27',
      highlights: [
        'First public source release on GitHub (manifest name: Git Graph Map, VS Code 1.93+).',
        'Interactive 2D map with semantic zoom, independent time axis, minimap, lane reuse, and jump stubs.',
        'Virtualized commit list, native VS Code diffs, two-commit compare, search, author filter, GitHub PR badges, and context actions.',
      ],
    },
  ],
  install: [
    {
      id: 'vsix',
      label: 'Build & install .vsix',
      intro: 'Build the `.vsix` from GitHub and install it into VS Code while Marketplace publishing is finalized.',
      steps: [
        {
          title: 'Clone and install dependencies',
          commands: [`git clone ${REPO}.git`, 'cd git-visualizer', 'npm install'],
        },
        {
          title: 'Build and package the .vsix',
          commands: ['npm run package', 'npm run vsix'],
        },
        {
          title: 'Install into VS Code',
          text: 'Run below, or use Extensions → `…` → Install from VSIX… and pick `git-graph-map-0.4.0.vsix`.',
          commands: ['code --install-extension git-graph-map-0.4.0.vsix'],
        },
        {
          title: 'Launch on any Git repo',
          text: 'Click `Graph` in the status bar, the Source Control graph icon, or `Git Graph: Open` (`Ctrl+Shift+P`).',
        },
      ],
    },
    {
      id: 'preview',
      label: 'Try in your browser',
      intro: 'Run the standalone preview server against any local repo or a generated 45-branch sample.',
      steps: [
        {
          title: 'Clone and install dependencies',
          commands: [`git clone ${REPO}.git`, 'cd git-visualizer', 'npm install'],
        },
        {
          title: 'Generate the sample repo (optional)',
          commands: ['node dev/make-test-repo.mjs'],
        },
        {
          title: 'Start the preview server',
          text: 'Open `http://localhost:5178`, or pass a path with `node dev/serve.mjs /path/to/repo`.',
          commands: ['npm run preview'],
        },
      ],
    },
  ],
  requirements: [
    {
      label: 'Editor',
      items: ['VS Code 1.93+', 'Built-in Git extension enabled (`git.enabled`: `true`)'],
    },
    {
      label: 'System',
      items: ['Git CLI available to VS Code'],
    },
    {
      label: 'Build from source',
      items: ['Node.js 20+ and npm'],
    },
    {
      label: 'Optional',
      items: ['GitHub remote for PR badges and avatars (private repos use VS Code’s GitHub auth)'],
    },
  ],
  tested: [
    '27 Vitest unit tests covering git parsing, 2D map layout, list layout, and GitHub PR matching.',
    'Verified against a 1,105-commit, 45-branch sample repo in VS Code dark and light themes.',
  ],
  limitations: [
    'Not yet on VS Code Marketplace or Open VSX — build the `.vsix` from GitHub.',
    'PR badges and commit avatars support GitHub remotes only; other hosts show full history with colored initials.',
    'Default cap of 3,000 commits — raise `gitGraphMap.maxCommits` (up to `50000`) in Settings.',
    'Manifest currently sets `license: UNLICENSED` while licensing and Marketplace metadata are finalized.',
  ],
  troubleshooting: [
    {
      q: '“Git Graph needs the built-in Git extension”',
      a: 'Set `git.enabled` to `true` in VS Code Settings, reload the window, and run `Git Graph: Open`.',
    },
    {
      q: '“No git repository is open”',
      a: 'Open a folder containing `.git` (or run `git init`). Multi-repo workspaces open the active repo or prompt you to choose.',
    },
    {
      q: 'Older commits are missing',
      a: 'History defaults to the newest 3,000 commits. Raise `gitGraphMap.maxCommits` (up to `50000`) in Settings and click Refresh.',
    },
    {
      q: 'Pull requests missing on a private GitHub repo',
      a: 'Click the PR icon in the toolbar → Sign in with GitHub, and verify `gitGraphMap.showPullRequests` is enabled.',
    },
    {
      q: 'Status bar button isn’t visible',
      a: 'Requires an open Git repo and `gitGraphMap.showStatusBar`: `true`. You can also open it via Source Control or `Git Graph: Open`.',
    },
  ],
  links: [
    { label: 'Source on GitHub', href: REPO, track: 'outbound_github' },
    { label: 'Extension manifest (package.json)', href: `${REPO}/blob/main/package.json`, track: 'outbound_github' },
    { label: 'Keyboard shortcuts & help', href: `${REPO}/blob/main/src/webview/ui/Help.tsx`, track: 'outbound_github' },
    { label: 'Open issues', href: `${REPO}/issues`, track: 'outbound_github' },
  ],
  feedback: [
    { label: 'Report a bug', text: 'Layout glitch, broken action, or compatibility issue.', href: issue('Bug: '), track: 'outbound_github' },
    { label: 'Suggest a feature', text: 'An idea for the map, list, or Git workflow.', href: issue('Idea: '), track: 'outbound_github' },
    { label: 'Ask a question', text: 'Building from source, settings, or usage.', href: issue('Question: '), track: 'outbound_github' },
    { label: 'View open issues', text: 'See what is known and in progress.', href: `${REPO}/issues`, track: 'outbound_github' },
  ],
  cta: {
    title: 'See your repository clearly.',
    text: 'Build from source on GitHub, or talk to the ViVia team.',
  },
  schema: {
    applicationCategory: 'DeveloperApplication',
    operatingSystem: 'Windows, macOS, Linux (Visual Studio Code 1.93+)',
    codeRepository: REPO,
  },
};

export default project;
