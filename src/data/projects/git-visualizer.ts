/**
 * Git Visualizer (published in VS Code as "Git Graph Map"). Every fact here comes from the live
 * public repository at v0.4.0 (github.com/ViviaTech/git-visualizer). Screenshots are real captures
 * of the extension's webview running against its 45-branch sample repository.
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
  question: 'What if understanding your Git history was as simple as looking at a timeline?',
  highlight: 'a timeline?',
  summary:
    'See your repository as a pan-and-zoom map or a commit list inside Visual Studio Code—search branches, compare commits, inspect diffs and run Git actions without leaving the editor.',
  description:
    'Git Visualizer (Git Graph Map) is a Visual Studio Code extension by ViVia Technologies: explore repository history as a pan-and-zoom map or commit list, inspect native diffs, compare commits and manage branches inside the editor.',
  card: 'A Visual Studio Code extension that turns repository history into a pan-and-zoom map and commit list right inside the editor.',
  statement: [
    'Understanding a repository shouldn’t take a round of git log, git show and git blame.',
    'Git Visualizer lays your branches out on a pan-and-zoom map—or a compact commit list—inside Visual Studio Code, with native side-by-side diffs, two-commit comparisons, author filters, GitHub pull requests and right-click Git actions.',
  ],
  status: 'beta',
  statusLabel: 'Beta',
  version: '0.4.0',
  released: '2026-11-27',
  channel: 'Source preview on GitHub (.vsix build; Marketplace publishing pending)',
  compatibility: 'VS Code 1.93+',
  cover: {
    image: mapDark,
    alt: 'Git Visualizer map view in dark mode showing branching commit lanes, a date timeline, the branch sidebar and the minimap',
  },
  spotlights: [
    {
      title: 'Branch sidebar & focus',
      text: 'Groups local, remote, merged and tagged branches on the left. Click any branch to dim the rest of the graph and trace it from fork to merge, or hide whole groups from view.',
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
      text: 'Press / or Ctrl+F to search across branch names, commit messages, authors and commit hashes, and jump straight to the match.',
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
      title: 'Dark and light VS Code themes',
      text: 'Follows your active VS Code theme live and recalculates branch colors for clear contrast in both dark and light modes.',
      images: [
        { image: themeDark, alt: 'Git Visualizer map view rendered in VS Code dark theme with bright branch tracks', label: 'Dark theme' },
        { image: themeLight, alt: 'The same Git Visualizer map view rendered in VS Code light theme with rebalanced branch colors', label: 'Light theme' },
      ],
      span: 5,
    },
    {
      title: 'Filter by author',
      text: 'Press A to see every contributor ranked by commit count, isolate one person’s commits across the graph, or switch to “Only my commits” from your git config.',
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
      text: 'Check out branches, remote tracking branches, tags or commits, create branches and tags, merge into HEAD, or delete local branches with confirmation guards.',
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
      title: 'Built-in guide & keyboard shortcuts',
      text: 'Press ? anytime for the map legend and full keyboard reference—stretch time ([ / ]), switch views (V), toggle the sidebar (B) or jump to HEAD (H).',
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
      text: 'Pan and zoom the repository on an HTML5 canvas where newest commits sit on the left and time runs right, with a live minimap to jump anywhere.',
      status: 'implemented',
      shownIn: 'hero',
    },
    {
      title: 'Virtualized commit list view',
      text: 'Toggle to a compact one-commit-per-row list (V) with branch labels wired to their tips, author avatars or initials, per-commit +/− bars and dates.',
      status: 'implemented',
      shownIn: 'hero',
    },
    {
      title: 'Commit inspector & native VS Code diffs',
      text: 'Select any commit for its full message, author, branch/tag/HEAD chips, copyable hash, parent links and changed files that open VS Code’s side-by-side diff.',
      status: 'implemented',
      shownIn: 'hero',
    },
    {
      title: 'Compare any two commits',
      text: 'Ctrl+click a second commit (or right-click → Compare with HEAD) to inspect every changed file between them, open diffs and copy the commit range.',
      status: 'implemented',
      shownIn: 'hero',
    },
    {
      title: 'Branch sidebar & focus',
      text: 'Group local, remote, merged and tagged branches; click to focus and fly to a branch, or hide branches and sections from the map.',
      status: 'implemented',
      shownIn: 'spotlight',
    },
    {
      title: 'Instant search',
      text: 'Find branches, commit messages, authors and commit hashes from the toolbar (/ or Ctrl+F).',
      status: 'implemented',
      shownIn: 'spotlight',
    },
    {
      title: 'Dark and light VS Code themes',
      text: 'Follows VS Code’s theme automatically with contrast-checked branch palettes for dark and light editors.',
      status: 'implemented',
      shownIn: 'spotlight',
    },
    {
      title: 'Author filter',
      text: 'Filter the map or list to one contributor—or “Only my commits” using your local git config.',
      status: 'implemented',
      shownIn: 'spotlight',
    },
    {
      title: 'Right-click Git actions',
      text: 'Check out, create branches and tags, merge into HEAD and delete local branches with modal confirmations and unmerged-branch safety prompts.',
      status: 'implemented',
      shownIn: 'spotlight',
    },
    {
      title: 'Semantic zoom & independent time axis',
      text: 'Zoom out for branch lines, zoom in for commits and messages, or drag and scroll directly on the date header to stretch or squeeze time without changing row height.',
      status: 'implemented',
    },
    {
      title: 'Compact lane reuse & line shortening',
      text: 'Branch rows are reused once work finishes so dozens of branches stay compact. Long cross-map fork and merge lines shorten into clickable jump stubs, and merged branches can be faded.',
      status: 'implemented',
    },
    {
      title: 'GitHub pull requests & avatars',
      text: 'Matches open GitHub pull requests to their branches on the map, sidebar and commit details, and loads GitHub author avatars (falling back to colored initials).',
      status: 'implemented',
    },
    {
      title: 'Uncommitted changes & Source Control',
      text: 'A dashed dot beside the glowing HEAD marker shows when you have uncommitted changes; click it to open VS Code’s Source Control view.',
      status: 'implemented',
    },
    {
      title: 'Auto-refresh & multi-repo workspaces',
      text: 'Watches repository state so commits, checkouts and pulls update the graph automatically, and lets you pick which repository to open in multi-repo workspaces.',
      status: 'implemented',
    },
    {
      title: 'Fast canvas engine & configurable settings',
      text: 'Built with Preact and HTML5 Canvas over your local git CLI. Configure max commits (100–50,000), remote branches, status bar button and pull requests in VS Code settings.',
      status: 'implemented',
    },
  ],
  releases: [
    {
      version: '0.4.0',
      date: '2026-11-27',
      highlights: [
        'First public source release on GitHub (manifest name: Git Graph Map, VS Code 1.93+).',
        'Interactive 2D map view with semantic zoom, independent time-axis scaling, minimap, lane reuse, shortened-line jump stubs and faded merged branches.',
        'Virtualized commit list view with branch labels, GitHub author avatars/initials and per-commit +/− change bars.',
        'Commit details with native VS Code diffs, two-commit compare (Ctrl+click), branch sidebar, search, author filter, GitHub PR badges and right-click Git actions.',
      ],
    },
  ],
  install: [
    {
      id: 'vsix',
      label: 'Build & install .vsix',
      intro:
        'Git Visualizer is available directly from GitHub while Visual Studio Code Marketplace publishing is being prepared. Build the `.vsix` package and install it into VS Code in a few commands.',
      steps: [
        {
          title: 'Clone the repository and install dependencies',
          commands: [`git clone ${REPO}.git`, 'cd git-visualizer', 'npm install'],
        },
        {
          title: 'Build and package the .vsix extension',
          commands: ['npm run package', 'npm run vsix'],
        },
        {
          title: 'Install into Visual Studio Code',
          text: 'Install from the terminal, or open Extensions in VS Code → `…` menu → Install from VSIX… and select `git-graph-map-0.4.0.vsix`.',
          commands: ['code --install-extension git-graph-map-0.4.0.vsix'],
        },
        {
          title: 'Open a Git repository and launch',
          text: 'Click the Graph button in the status bar, click the graph icon in the Source Control title bar, or run `Git Graph: Open` from the Command Palette (`Ctrl+Shift+P`).',
        },
      ],
    },
    {
      id: 'preview',
      label: 'Try in your browser',
      intro:
        'Want to explore the interface before installing into VS Code? The repository includes a standalone preview server that runs the real webview against any local Git repository—or a generated 45-branch sample repo.',
      steps: [
        {
          title: 'Clone and install dependencies',
          commands: [`git clone ${REPO}.git`, 'cd git-visualizer', 'npm install'],
        },
        {
          title: 'Generate the 45-branch sample repository (optional)',
          commands: ['node dev/make-test-repo.mjs'],
        },
        {
          title: 'Start the preview server',
          text: 'Open `http://localhost:5178` in your browser. Pass any local repository path (`node dev/serve.mjs /path/to/repo`) to inspect your own project.',
          commands: ['npm run preview'],
        },
      ],
    },
  ],
  requirements: [
    {
      label: 'Editor',
      items: ['Visual Studio Code 1.93 or newer', 'VS Code’s built-in Git extension enabled (`git.enabled`: `true`)'],
    },
    {
      label: 'System',
      items: ['Git CLI installed and available to VS Code'],
    },
    {
      label: 'To build from source',
      items: ['Node.js 20 or newer and npm'],
    },
    {
      label: 'Optional',
      items: [
        'A GitHub remote for open pull request badges and author avatars (public repositories work without sign-in; private repositories use VS Code’s GitHub authentication)',
      ],
    },
  ],
  tested: [
    '27 automated Vitest unit tests across 4 suites covering git log, ref and numstat parsing, 2D map lane layout, list view layout and GitHub remote/PR matching.',
    'Verified in the standalone webview preview against a 1,105-commit, 45-branch repository in both VS Code dark and light themes.',
  ],
  limitations: [
    'Not yet published on the Visual Studio Code Marketplace or Open VSX; install by building the `.vsix` from GitHub.',
    'Pull request badges and commit-based author avatars currently support GitHub remotes only; other Git hosts still show full history and colored author initials.',
    'History is capped at 3,000 commits by default for responsiveness—raise `gitGraphMap.maxCommits` (up to `50000`) in VS Code settings for deeper repositories.',
    'The package manifest currently sets `license: UNLICENSED` while licensing and Marketplace metadata are being finalized.',
  ],
  troubleshooting: [
    {
      q: '“Git Graph needs the built-in Git extension”',
      a: 'Enable VS Code’s built-in Git extension by setting `git.enabled` to `true` in Settings, reload the window, and run `Git Graph: Open` again.',
    },
    {
      q: '“No git repository is open”',
      a: 'Open a folder that contains a `.git` directory (or run `git init`). When several repositories are open in one workspace, Git Graph opens the active editor’s repo or asks you to pick one.',
    },
    {
      q: 'Older commits are missing from the graph',
      a: 'By default the extension loads the newest 3,000 commits (the toolbar shows “newest only” when truncated). Raise `gitGraphMap.maxCommits` in VS Code Settings up to `50000`, then click Refresh.',
    },
    {
      q: 'Pull requests don’t appear on a private GitHub repository',
      a: 'Click the pull-request icon in the toolbar and choose Sign in with GitHub so VS Code can provide a GitHub session. Make sure `gitGraphMap.showPullRequests` is enabled.',
    },
    {
      q: 'The status bar button isn’t visible',
      a: 'The `Graph` button appears once a Git repository is detected and `gitGraphMap.showStatusBar` is `true`. You can also open the panel from the Source Control title bar or Command Palette (`Git Graph: Open`).',
    },
  ],
  links: [
    { label: 'Source on GitHub', href: REPO, track: 'outbound_github' },
    { label: 'Extension manifest (package.json)', href: `${REPO}/blob/main/package.json`, track: 'outbound_github' },
    { label: 'Keyboard shortcuts & help', href: `${REPO}/blob/main/src/webview/ui/Help.tsx`, track: 'outbound_github' },
    { label: 'Open issues', href: `${REPO}/issues`, track: 'outbound_github' },
  ],
  feedback: [
    { label: 'Report a bug', text: 'Layout glitch, broken action or compatibility issue.', href: issue('Bug: '), track: 'outbound_github' },
    { label: 'Suggest a feature', text: 'An idea for the map, list view or Git workflow.', href: issue('Idea: '), track: 'outbound_github' },
    { label: 'Ask a question', text: 'Building from source, settings or usage.', href: issue('Question: '), track: 'outbound_github' },
    { label: 'View open issues', text: 'See what is known and being worked on.', href: `${REPO}/issues`, track: 'outbound_github' },
  ],
  cta: {
    title: 'Understand Your Code. Visualize Your Progress.',
    text: 'Install Git Visualizer from source, explore the repository on GitHub, or talk to the ViVia team.',
  },
  schema: {
    applicationCategory: 'DeveloperApplication',
    operatingSystem: 'Windows, macOS, Linux (Visual Studio Code 1.93+)',
    codeRepository: REPO,
  },
};

export default project;
