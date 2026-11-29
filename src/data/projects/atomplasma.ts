/**
 * Atom Plasma. Facts come from github.com/ViviaTech/Atom-Plasma (release metadata is refreshed
 * automatically by `scripts/sync-releases.mjs` into `releases.json`). Screenshots are clean
 * captures of the real shell on copyright-free wallpapers (see atomplasma-looks.ts).
 */
import deskClock from '../../assets/projects/atomplasma/desk-clock.jpg';
import aurora from '../../assets/projects/atomplasma/desks/aurora.jpg';
import milkyway from '../../assets/projects/atomplasma/desks/milkyway.jpg';
import summit from '../../assets/projects/atomplasma/desks/summit.jpg';
import islandsDark from '../../assets/projects/atomplasma/islands-dark.jpg';
import islandsLight from '../../assets/projects/atomplasma/islands-light.jpg';
import launcherAurora from '../../assets/projects/atomplasma/launcher/aurora.jpg';
import launcherForest from '../../assets/projects/atomplasma/launcher/forest.jpg';
import type { Project } from '../../lib/projects';

const REPO = 'https://github.com/ViviaTech/Atom-Plasma';
const INSTALL_URL = 'https://raw.githubusercontent.com/ViviaTech/Atom-Plasma/main/install.sh';

const issue = (title: string) => `${REPO}/issues/new?title=${encodeURIComponent(title)}`;

const project: Project = {
  slug: 'atomplasma',
  name: 'Atom Plasma',
  kind: 'KDE Plasma desktop customization',
  shortKind: 'KDE Plasma customization',
  tagline: 'Your computer. Your style. Your rules.',
  question: 'A desktop shaped by your wallpaper.',
  highlight: 'your wallpaper.',
  summary: 'Glass islands, launcher, apps, and keyboard lighting — themed per screen from your wallpaper.',
  description:
    'Atom Plasma themes KDE Plasma 6 from your wallpaper, on every screen: glass islands, an orbital launcher, apps, terminals and lighting. Free and open source.',
  card: 'A Linux desktop customization project designed to give users more control over the look and feel of their desktop environment.',
  statement: [
    'Every screen gets its own wallpaper.',
    'Atom extracts a perceptual palette from each one, and Plasma, apps, terminals, login, and lighting all follow.',
  ],
  status: 'stable',
  statusLabel: 'Stable',
  version: '1.1.4',
  released: '2026-11-29',
  channel: 'Stable, beta, alpha',
  channels: ['stable', 'beta', 'alpha'],
  license: 'GPL-3.0-or-later',
  compatibility: 'KDE Plasma 6.8 on Wayland',
  cover: { image: aurora, alt: 'An Atom Plasma desktop on the northern lights over a mountain range, with glass islands along the bottom edge' },
  spotlights: [
    {
      title: 'Orbital launcher',
      text: 'Apps arranged on orbital rings around a glass core in the wallpaper’s accents.',
      images: [{ image: launcherAurora, alt: 'Atom’s launcher over the aurora wallpaper: app icons on a ring around a glass core, green accents' }],
      span: 7,
      focus: '50% 50%',
    },
    {
      title: 'Light wallpaper, light UI',
      text: 'Bright wallpapers switch the entire shell and glass to light mode automatically.',
      images: [{ image: launcherForest, alt: 'Atom’s launcher in light mode over a misty forest: a pale glass ring and core' }],
      span: 5,
      focus: '66% 50%',
      zoom: 1.3,
    },
    {
      title: 'Glass islands',
      text: 'Adaptive edge islands that follow the wallpaper and dock under maximized windows.',
      images: [
        { image: islandsDark, alt: 'The meters, status and clock islands in dark glass over the aurora wallpaper', label: 'Aurora · dark glass' },
        { image: islandsLight, alt: 'The same islands in light glass over the misty forest', label: 'Forest · light glass' },
      ],
      span: 5,
    },
    {
      title: 'Matching desk widgets',
      text: 'Clock, date, and weather in the active palette, with Clawd alongside Claude Code.',
      images: [{ image: deskClock, alt: 'The desk clock, date and weather over a snowy summit, with a small pixel-art creature on top' }],
      span: 7,
      focus: '70% 40%',
    },
    {
      title: 'Void, for night skies',
      text: 'Near-black wallpapers pick Void: silver accents and quiet glass.',
      images: [{ image: milkyway, alt: 'Atom Plasma on the Milky Way over rock arches, with silver-grey islands' }],
      span: 6,
      focus: '50% 80%',
    },
    {
      title: 'Soft, for pale skies',
      text: 'Periwinkle tones pulled from a snowy summit, carried across every island.',
      images: [{ image: summit, alt: 'Atom Plasma on a snowy summit above the clouds, with periwinkle accents' }],
      span: 6,
      focus: '50% 70%',
    },
  ],
  features: [
    {
      title: 'Themed from your wallpaper',
      text: 'Per-screen OKLab palettes with five moods across KDE, window borders, terminals, VS Code, Zen, login, and keyboard lighting.',
      status: 'implemented',
      shownIn: 'hero',
    },
    { title: 'Glass islands & morphing sheet', text: 'Active-screen islands that dock under maximized windows, with every popup on one sheet.', status: 'implemented', shownIn: 'spotlight' },
    { title: 'Seven surface materials', text: 'Solid, Satin, Aurora, Sanded glass, Blur, Clear, and Liquid glass (0% idle GPU shader).', status: 'implemented', shownIn: 'spotlight' },
    { title: 'Two launchers', text: 'Orbital rings or Simplified rows, sharing one Theme page.', status: 'implemented', shownIn: 'spotlight' },
    { title: 'Optional modules', text: 'Claude and Gemini usage meters, plus custom user modules.', status: 'implemented', shownIn: 'spotlight' },
    {
      title: 'Every screen, any layout',
      text: 'Monitors are matched by EDID on plug-in; UI scale adapts to each screen’s DPI and viewing distance.',
      status: 'implemented',
    },
    { title: 'Finder', text: 'Replaces KRunner with a frosted search plate over your windows.', status: 'implemented' },
    {
      title: 'Safe updates',
      text: 'Stable, beta, or alpha channels with automatic backup branches and rollback if the shell fails.',
      status: 'implemented',
    },
    { title: 'Controller & on-screen keyboard', text: 'Navigate the whole desktop from a game controller, with a themed on-screen keyboard.', status: 'implemented' },
  ],
  releases: [
    {
      version: '1.1.4',
      date: '2026-11-29',
      highlights: [
        'Fixed the status island tiling button.',
        'Liquid and Aurora bars now match their docked floor glass under maximized windows.',
        'Clawd stays anchored to the docked island roof as the bar morphs.',
      ],
    },
    {
      version: '1.1.3',
      date: '2026-11-29',
      highlights: ['Scrolling over the launcher pill no longer changes the wallpaper by accident.'],
    },
    {
      version: '1.1.2',
      date: '2026-11-25',
      highlights: [
        'Unified 7-material library across launcher backdrop, islands, and popups.',
        'Standalone Misc Modules: independent Claude and Gemini meters, plus custom modules.',
        'Faster launcher and login; Theme page and maximized docking fixes.',
      ],
    },
    {
      version: '1.1.1',
      date: '2026-11-23',
      highlights: [
        'Continuous orbital rings across every launcher page.',
        'Device-matched input hints and launcher focus race fix.',
        'Safer updater backups, rollback, and persisted channel selection.',
      ],
    },
    {
      version: '1.1.0',
      date: '2026-11-23',
      highlights: [
        'Atom Manager: version, updates, health checks, and machine info in one view.',
        'Release channels with auto-rollback and the one-line installer.',
        'Redesigned Theme page and two launcher styles.',
      ],
    },
    {
      version: '1.0.0',
      date: '2026-11-15',
      highlights: ['Initial release: wallpaper-driven theming across every screen with a custom shell.'],
    },
  ],
  install: [
    {
      id: 'quick',
      label: 'One-line install',
      intro: 'Checks Plasma on Wayland, installs missing packages with one prompt, and pulls the latest build on your channel.',
      steps: [
        { title: 'Run the installer', commands: [`curl -fsSL ${INSTALL_URL} | sh`] },
        { title: 'Log out and back in', text: 'Plasma loads the new shell on your next login.' },
        {
          title: 'Finish setup and apply a wallpaper',
          commands: ['~/.config/plasma-rice/rice.py setup', '~/.config/plasma-rice/rice.py random'],
        },
      ],
    },
    {
      id: 'manual',
      label: 'Inspect first',
      intro: 'Clone, preview every change with a dry run, then install. Safe to re-run; root commands are printed for you.',
      steps: [
        { title: 'Clone the repository', commands: [`git clone ${REPO}.git`, 'cd Atom-Plasma'] },
        { title: 'Preview, then install', commands: ['./rice.py install --dry-run', './rice.py install'] },
        { title: 'Log out and back in, then finish', commands: ['./rice.py setup', './rice.py random', './rice.py doctor'] },
        {
          title: 'Developer clones',
          text: 'Any branch other than `atom-release` is left untouched by auto-updates. Run `rice.py update` to see update commands.',
        },
      ],
    },
  ],
  requirements: [
    { label: 'Desktop', items: ['KDE Plasma 6.8', 'Wayland session'] },
    {
      label: 'Required packages',
      items: ['Python 3 (Pillow, numpy, dbus-python, PyGObject)', 'ImageMagick', 'Panel Colorizer'],
    },
    {
      label: 'Native module build',
      items: ['CMake & Ninja', 'C++20 compiler', 'qt6-declarative', 'libdbusmenu-lxqt'],
    },
    {
      label: 'Optional',
      items: [
        'Krohnkite (auto-tiling)',
        'Darkly, Klassy & KWin better-blur-dx',
        'Limine, Plymouth & Plasma Login Manager (boot & login theming)',
        'python-icalendar (Google Calendar popup)',
        'Claude Code or Gemini CLI (usage modules)',
      ],
    },
  ],
  tested: [
    'Daily-driven on CachyOS (Arch) with KDE Plasma 6.8 on Wayland across a laptop + two external displays.',
    'Display layout logic verified by automated tests across 20+ simulated monitor rigs.',
  ],
  limitations: [
    'Each release targets a specific Plasma range — the installer checks compatibility before touching files.',
    'Wayland only (no X11 support).',
    'Keyboard lighting requires an ASUS laptop (`asusd`) or Razer keyboard.',
    'Non-Arch distros are untested: the installer prints packages to install manually.',
  ],
  troubleshooting: [
    {
      q: 'Something looks off after install or update',
      a: 'Run `rice.py doctor` (shown beside this list) or check Health inside Atom Manager — it reports what to fix first.',
    },
    {
      q: 'Desktop didn’t return after an update',
      a: 'The updater detects failed startups and rolls back automatically to the backup branch saved before the update.',
    },
    {
      q: 'Screens overlap or scale incorrectly',
      a: 'Run the display fixer to re-detect monitors and repair the layout.',
      command: '~/.config/plasma-rice/rice.py displays --fix',
    },
    {
      q: 'A feature isn’t showing up',
      a: 'Optional features enable automatically once their dependencies are present. Run `rice.py doctor` to see what is missing.',
    },
    {
      q: 'Filing a bug report',
      a: 'Open Atom Manager → This machine → Copy for a bug report, and paste it into a GitHub issue.',
    },
  ],
  links: [
    { label: 'Source on GitHub', href: REPO, track: 'outbound_github' },
    { label: 'Full changelog', href: `${REPO}/blob/main/CHANGELOG.md`, track: 'outbound_github' },
    { label: 'Release tags', href: `${REPO}/tags`, track: 'outbound_github' },
    { label: 'Architecture notes', href: `${REPO}/blob/main/docs/ARCHITECTURE.md`, track: 'outbound_github' },
    { label: 'License (GPL-3.0)', href: `${REPO}/blob/main/LICENSE`, track: 'outbound_github' },
  ],
  feedback: [
    { label: 'Report a bug', text: 'Something broken or behaving oddly.', href: issue('Bug: '), track: 'outbound_github' },
    { label: 'Suggest a feature', text: 'An idea that would make Atom better.', href: issue('Idea: '), track: 'outbound_github' },
    { label: 'Ask a question', text: 'Setup, compatibility, or usage.', href: issue('Question: '), track: 'outbound_github' },
    { label: 'View open issues', text: 'See what is known and in progress.', href: `${REPO}/issues`, track: 'outbound_github' },
  ],
  cta: {
    title: 'Make your desktop yours.',
    text: 'Install in a minute, or talk to the ViVia team.',
  },
  schema: {
    applicationCategory: 'DesktopEnhancementApplication',
    operatingSystem: 'Linux (KDE Plasma 6.8, Wayland)',
    license: 'https://www.gnu.org/licenses/gpl-3.0.html',
    codeRepository: REPO,
  },
};

export default project;
