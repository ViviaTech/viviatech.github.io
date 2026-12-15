/**
 * Atom. Facts come from github.com/ViviaTech/atom-desktop (release metadata is refreshed
 * automatically by `scripts/sync-releases.mjs` into `releases.json`). Screenshots are clean,
 * unretouched 1.2.0 captures of the real shell on copyright-free wallpapers (see atom-looks.ts).
 */
import aurora from '../../assets/projects/atom/desks/aurora.jpg';
import islandsDark from '../../assets/projects/atom/islands-dark.jpg';
import islandsLight from '../../assets/projects/atom/islands-light.jpg';
import launcherAurora from '../../assets/projects/atom/launcher/aurora.jpg';
import calendarShot from '../../assets/projects/atom/showcase/calendar.jpg';
import finderShot from '../../assets/projects/atom/showcase/finder.jpg';
import managerUpdatesShot from '../../assets/projects/atom/showcase/manager-updates.jpg';
import notifyShot from '../../assets/projects/atom/showcase/notify.jpg';
import oskShot from '../../assets/projects/atom/showcase/osk.jpg';
import settingsDisplaysShot from '../../assets/projects/atom/showcase/settings-displays.jpg';
import settingsFeaturesShot from '../../assets/projects/atom/showcase/settings-features.jpg';
import simplifiedLauncherShot from '../../assets/projects/atom/showcase/simplified-launcher.jpg';
import themeLauncherShot from '../../assets/projects/atom/showcase/theme-launcher.jpg';
import themeModulesShot from '../../assets/projects/atom/showcase/theme-modules.jpg';
import themeWallsShot from '../../assets/projects/atom/showcase/theme-walls.jpg';
import workspaceTiledShot from '../../assets/projects/atom/showcase/workspace-tiled.jpg';
import type { Project } from '../../lib/projects';

const REPO = 'https://github.com/ViviaTech/atom-desktop';
const INSTALL_URL = 'https://raw.githubusercontent.com/ViviaTech/atom-desktop/main/install.sh';

const issue = (title: string) => `${REPO}/issues/new?title=${encodeURIComponent(title)}`;

const project: Project = {
  slug: 'atom',
  name: 'Atom Desktop',
  kind: 'Desktop shell built on KDE Plasma',
  shortKind: 'KDE Plasma desktop shell',
  tagline: 'Custom shell and wallpaper-driven theming for KDE Plasma.',
  question: 'A desktop shaped by your wallpaper.',
  highlight: 'your wallpaper.',
  summary: 'A new bar, launcher, notifications and settings on KDE Plasma, themed per screen from your wallpaper.',
  description:
    'Atom Desktop is a desktop shell built on KDE Plasma: a new bar, launcher, notifications and settings, with apps, terminals and lighting themed from each screen’s wallpaper. Free and open source.',
  card: 'A desktop shell built on KDE Plasma: everything you touch, redrawn and themed from your wallpaper, with KWin and KDE Frameworks underneath.',
  statement: [
    'Every screen gets its own wallpaper.',
    'Atom extracts a perceptual palette from each one, and the shell, apps, terminals, login, and lighting all follow.',
  ],
  status: 'stable',
  statusLabel: 'Stable',
  version: '1.2.0',
  released: '2026-12-07',
  channel: 'Stable, beta, alpha',
  channels: ['stable', 'beta', 'alpha'],
  license: 'GPL-3.0-or-later',
  compatibility: 'KDE Plasma 6.8 on Wayland',
  cover: { image: aurora, alt: 'Atom Desktop on the northern lights over a mountain range, with Liquid Glass islands along the bottom edge' },
  spotlights: [
    {
      title: 'Orbital launcher',
      text: 'Pinned apps, games, and recents arranged on three continuous orbital rings around a glowing glass core.',
      images: [
        {
          image: launcherAurora,
          alt: 'Atom Desktop orbital launcher over the northern lights wallpaper: three concentric rings of Pinned, Play, and Recent apps around a glowing green glass core',
        },
      ],
      span: 7,
      focus: '58% 50%',
    },
    {
      title: 'Simplified launcher & games',
      text: 'Switch live to a row-based launcher with a hero banner, Steam game covers, and launchers in one view.',
      images: [
        {
          image: simplifiedLauncherShot,
          alt: 'Atom Desktop Simplified launcher showing a row of pinned applications above a library row of Steam game portrait covers over a frosted backdrop',
        },
      ],
      span: 5,
      focus: '0% 35%',
    },
    {
      title: 'Wallpaper studio by accent hue',
      text: 'Your wallpaper collection sorted automatically by extracted OKLab hue, with mood filters, a live desk map, and built-in online browsing.',
      images: [
        {
          image: themeWallsShot,
          alt: 'Atom Theme page Wallpapers view showing a hue-sorted grid of photographs tagged with accent dots, mood filter chips, and a live mini desk map on the left',
        },
      ],
      span: 5,
      focus: '12% 40%',
    },
    {
      title: 'Seven surface materials',
      text: 'Mix and match Solid, Satin, Aurora silk mesh, Sanded glass, Blur, Clear, and 0%-idle GPU Liquid glass across launcher and islands.',
      images: [
        {
          image: themeLauncherShot,
          alt: 'Atom Theme page Launcher settings showing the Simplified and Atom style selector, size slider, and a 4-by-2 live preview gallery of all seven surface materials',
        },
      ],
      span: 7,
      focus: '52% 56%',
    },
    {
      title: 'Atom Settings & Displays desk map',
      text: 'KDE’s own System Settings hosted in Atom’s glass, with a drag-and-drop multi-monitor desk map and 15-second safe revert.',
      images: [
        {
          image: settingsDisplaysShot,
          alt: 'Atom Settings window floating in translucent glass over the aurora wallpaper, showing two live monitors side-by-side on the Display Configuration desk map',
        },
      ],
      span: 7,
      focus: '52% 46%',
    },
    {
      title: 'Three-tier native features',
      text: 'Toggle auto-tiling, glass islands, keyboard RGB, battery saver, boot/login theming, controller, and TV focus as Auto, On, or Off.',
      images: [
        {
          image: settingsFeaturesShot,
          alt: 'Atom Settings Features page listing all nine native desktop capabilities with live hardware detection status and Auto, On, and Off pill controls',
        },
      ],
      span: 5,
      focus: '56% 48%',
    },
    {
      title: 'Floating glass Finder',
      text: 'Replaces KRunner with a frosted search plate directly over open windows to launch apps, settings, and calculations.',
      images: [
        {
          image: finderShot,
          alt: 'Atom floating frosted glass Finder search plate hovering over open tiled Konsole and Dolphin windows with instant application and settings results',
        },
      ],
      span: 5,
      focus: '50% 42%',
      zoom: 1.15,
    },
    {
      title: 'Themed apps, tiling & docked bar',
      text: 'Terminals, Dolphin, frosted blur, and rounded gradient borders follow your wallpaper’s accents; maximized windows fuse the islands into a docked bar.',
      images: [
        {
          image: workspaceTiledShot,
          alt: 'Side-by-side tiled translucent Konsole and Dolphin windows with rounded green-to-rose gradient borders over the aurora wallpaper and Liquid Glass islands below',
        },
      ],
      span: 7,
      focus: '50% 42%',
    },
    {
      title: 'Adaptive glass islands & AI meters',
      text: 'Active-screen edge islands in dark or automatic light glass, with Clawd on the roof, Gemini’s Antigravity gravity waves, hardware rings, and tiling toggle.',
      images: [
        {
          image: islandsDark,
          alt: 'Atom Liquid Glass meters, status, and clock islands in dark mode over the aurora wallpaper showing Clawd on the roof, Claude usage ring, Gemini gravity waves, hardware meters, and tiling toggle',
          label: 'Aurora · dark Liquid glass',
        },
        {
          image: islandsLight,
          alt: 'The same Liquid Glass islands switched automatically to crisp light mode over a sunlit snowfield wallpaper with dark icons and specular glass bevels',
          label: 'Snowfield · light Liquid glass',
        },
      ],
      span: 7,
    },
    {
      title: 'Morphing Liquid Glass sheets',
      text: 'Bright wallpapers switch the entire shell to light mode; one morphing sheet grows out of any island with Snell’s-law optical refraction.',
      images: [
        {
          image: calendarShot,
          alt: 'Light-mode Atom Desktop over a sunlit snowfield with the Calendar and Agenda morphing sheet open in Liquid Glass, refracting the treeline through its top bevel',
        },
      ],
      span: 5,
      focus: '99% 98%',
      zoom: 1.5,
    },
    {
      title: 'Optional modules: Claude, Gemini & Voice',
      text: 'Enable Claude + Clawd, Gemini, local Voice Agent (Kokoro & Supertonic voices), and Update Check independently, or add your own.',
      images: [
        {
          image: themeModulesShot,
          alt: 'Atom Theme page Misc Modules over an Aurora silk mesh backdrop showing configuration cards for Claude + Clawd, Gemini star styles, and local Voice Agent voices',
        },
      ],
      span: 7,
      focus: '54% 48%',
    },
    {
      title: 'Toast notifications & status beads',
      text: 'Frosted notification cards grow directly out of the status island and leave quiet app beads on the bar until read.',
      images: [
        {
          image: notifyShot,
          alt: 'Two frosted Atom Desktop toast notification cards stacked cleanly above the status island over the aurora wallpaper, with a matching notification bead on the bar',
        },
      ],
      span: 5,
      focus: '94% 98%',
      zoom: 1.85,
    },
    {
      title: 'Controller & on-screen keyboard',
      text: 'Drive the entire desktop from a game controller with live input hints and a palette-matched QWERTY on-screen keyboard.',
      images: [
        {
          image: oskShot,
          alt: 'Atom Desktop themed QWERTY on-screen keyboard floating over a snowy mountain peak with periwinkle accent focus and game controller button hints along the bottom',
        },
      ],
      span: 5,
      focus: '50% 80%',
      zoom: 1.12,
    },
    {
      title: 'Atom Manager & safe updates',
      text: 'Track Stable, Beta, or Alpha channels, read release notes, run health checks, and roll back automatically if an update fails.',
      images: [
        {
          image: managerUpdatesShot,
          alt: 'Atom Manager Updates view over a warm Sanded glass dunes backdrop showing Atom Desktop 1.2.0, Stable/Beta/Alpha channel buttons, and full release highlights',
        },
      ],
      span: 7,
      focus: '50% 42%',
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
    { title: 'Atom Settings', text: 'KDE System Settings hosted in Atom’s glass with a drag-and-drop Displays desk map.', status: 'implemented', shownIn: 'spotlight' },
    { title: 'Optional modules', text: 'Claude + Clawd, Gemini, Voice Agent, Update Check, plus custom user drop-ins.', status: 'implemented', shownIn: 'spotlight' },
    { title: 'Finder', text: 'Replaces KRunner with a frosted search plate over your windows.', status: 'implemented', shownIn: 'spotlight' },
    { title: 'Controller & on-screen keyboard', text: 'Navigate the whole desktop from a game controller, with a themed on-screen keyboard.', status: 'implemented', shownIn: 'spotlight' },
    { title: 'Safe updates', text: 'Stable, beta, or alpha channels with automatic backup branches and rollback if the shell fails.', status: 'implemented', shownIn: 'spotlight' },
    {
      title: 'Every screen, any layout',
      text: 'Monitors are matched by EDID on plug-in; UI scale adapts automatically to each screen’s DPI and viewing distance.',
      status: 'implemented',
    },
    {
      title: 'TV focus mode',
      text: 'Keep only the TV lit while tucking desk windows away; toggling off or unplugging restores every window and layout.',
      status: 'implemented',
    },
    {
      title: 'Local Voice Agent & Horizon',
      text: 'Wake by voice from anywhere with CPU-only speech recognition, Claude Code tools, and a subtle top-strip Horizon filament.',
      status: 'implemented',
    },
    {
      title: 'Boot, login & keyboard lighting',
      text: 'Carry each screen’s palette into Limine, Plymouth, Plasma Login Manager, and supported ASUS or Razer keyboards.',
      status: 'implemented',
    },
  ],
  releases: [
    {
      version: '1.2.0',
      date: '2026-12-07',
      highlights: [
        'Atom Plasma is now Atom Desktop, with the `atom` CLI and a three-tier module system (Core, Native, Optional).',
        'New Atom Settings host for KDE KCMs in Atom’s glass, with a drag-and-drop Displays desk map and 15-second safe revert.',
        'New TV focus mode (`tv-focus on|off`) that saves and restores multi-monitor layouts and windows.',
        'New optional local Voice Agent with CPU speech recognition, Kokoro/Supertonic voices, and the Horizon top-strip light.',
      ],
    },
    {
      version: '1.1.5',
      date: '2026-12-02',
      highlights: [
        'Per-screen taskbar size toggle (`This screen`) on Theme → Desktop.',
        'KRunner opens a standalone floating glass Finder directly over open windows.',
        'Tighter search cursor alignment and crisp full-size search icons.',
      ],
    },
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
        { title: 'Clone the repository', commands: [`git clone ${REPO}.git`, 'cd atom-desktop'] },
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
        'Claude Code or Gemini CLI (usage & voice modules)',
      ],
    },
  ],
  tested: [
    'Daily-driven on CachyOS (Arch) with KDE Plasma 6.8 on Wayland across a laptop + two external displays.',
    'Display layout logic verified by automated tests across 20+ simulated monitor rigs.',
  ],
  limitations: [
    'Each release targets a specific Plasma range, and the installer checks compatibility before touching files.',
    'Wayland only (no X11 support).',
    'Keyboard lighting requires an ASUS laptop (`asusd`) or Razer keyboard.',
    'Non-Arch distros are untested: the installer prints packages to install manually.',
  ],
  troubleshooting: [
    {
      q: 'Something looks off after install or update',
      a: 'Run `rice.py doctor` (shown beside this list) or open Health inside Atom Manager to see what to fix first.',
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
    title: 'Install Atom Desktop',
    text: 'Get started in a minute on KDE Plasma 6.8, or reach out to the ViVia team.',
  },
  schema: {
    applicationCategory: 'DesktopEnhancementApplication',
    operatingSystem: 'Linux (KDE Plasma 6.8, Wayland)',
    license: 'https://www.gnu.org/licenses/gpl-3.0.html',
    codeRepository: REPO,
  },
};

export default project;
