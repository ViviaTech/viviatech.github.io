/**
 * Atom Plasma. Every fact here comes from the project's README and CHANGELOG at v1.1.2
 * (github.com/ViviaTech/Atom-Plasma). Screenshots are clean captures of the real shell on copyright-free
 * wallpapers (see atomplasma-looks.ts).
 * Update this file when a release ships; the page, homepage card and tests follow.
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
  question: 'Why settle for a desktop that looks like everyone else’s?',
  highlight: 'everyone else’s?',
  summary:
    'Atom themes your whole desktop from the wallpaper: glass islands, launcher, apps, even keyboard lighting, on every screen you plug in.',
  description:
    'Atom Plasma themes KDE Plasma 6 from your wallpaper, on every screen: glass islands, an orbital launcher, apps, terminals and lighting. Free and open source.',
  card: 'A Linux desktop customization project designed to give users more control over the look and feel of their desktop environment.',
  statement: [
    'Every screen gets its own wallpaper.',
    'Atom builds a palette from each one with the same perceptual color analysis, and the whole desk follows: Plasma’s colors and glass, window borders, terminals, VS Code, the Zen browser, the login screen and keyboard lights.',
  ],
  status: 'stable',
  statusLabel: 'Stable',
  version: '1.1.2',
  released: '2026-11-25',
  channel: 'Stable (beta and alpha channels available)',
  license: 'GPL-3.0-or-later',
  compatibility: 'KDE Plasma 6.8 on Wayland',
  cover: { image: aurora, alt: 'An Atom Plasma desktop on the northern lights over a mountain range, with glass islands along the bottom edge' },
  spotlights: [
    {
      title: 'Atom’s launcher',
      text: 'Apps on orbital rings around a glass core, in the wallpaper’s colours.',
      images: [{ image: launcherAurora, alt: 'Atom’s launcher over the aurora wallpaper: app icons on a ring around a glass core, green accents' }],
      span: 7,
      focus: '50% 50%',
    },
    {
      title: 'Light wallpaper, light interface',
      text: 'On a bright wallpaper the whole launcher turns light, glass and all.',
      images: [{ image: launcherForest, alt: 'Atom’s launcher in light mode over a misty forest: a pale glass ring and core' }],
      span: 5,
      focus: '66% 50%',
      zoom: 1.3,
    },
    {
      title: 'Glass islands',
      text: 'Notches on the screen’s edge that follow the wallpaper, dark or light, and dock under a maximized window.',
      images: [
        { image: islandsDark, alt: 'The meters, status and clock islands in dark glass over the aurora wallpaper', label: 'Aurora · dark glass' },
        { image: islandsLight, alt: 'The same islands in light glass over the misty forest', label: 'Forest · light glass' },
      ],
      span: 5,
    },
    {
      title: 'A desk that matches',
      text: 'The desk clock, date and weather in the wallpaper’s palette, with Clawd keeping Claude Code company.',
      images: [{ image: deskClock, alt: 'The desk clock, date and weather over a snowy summit, with a small pixel-art creature on top' }],
      span: 7,
      focus: '70% 40%',
    },
    {
      title: 'Void, for night skies',
      text: 'On a near-black wallpaper Atom picks Void: silver accents and quiet glass.',
      images: [{ image: milkyway, alt: 'Atom Plasma on the Milky Way over rock arches, with silver-grey islands' }],
      span: 6,
      focus: '50% 80%',
    },
    {
      title: 'Soft, for pale skies',
      text: 'A periwinkle palette from a snowy summit, carried into every island and the desk.',
      images: [{ image: summit, alt: 'Atom Plasma on a snowy summit above the clouds, with periwinkle accents' }],
      span: 6,
      focus: '50% 70%',
    },
  ],
  features: [
    {
      title: 'Themed from your wallpaper',
      text: 'A palette per wallpaper from an OKLab analysis with five moods, applied to KDE, the Plasma Style, window borders, terminals, VS Code, Zen, the login screen and keyboard lighting.',
      status: 'implemented',
      shownIn: 'hero',
    },
    { title: 'Glass islands and a morphing sheet', text: 'Islands on the screen you are using, docking under a maximized window; every popup on one sheet.', status: 'implemented', shownIn: 'spotlight' },
    { title: 'Seven surface materials', text: 'Solid, Satin, Aurora, Sanded glass, Blur, Clear and Liquid glass, a GPU shader that is free while idle.', status: 'implemented', shownIn: 'spotlight' },
    { title: 'Two launchers', text: 'Atom’s orbital rings or Simplified rows, with one shared Theme page.', status: 'implemented', shownIn: 'spotlight' },
    { title: 'Optional modules', text: 'Claude and Gemini usage meters, or your own.', status: 'implemented', shownIn: 'spotlight' },
    {
      title: 'Every screen, any layout',
      text: 'Monitors are recognized by their EDID and set up as they are plugged in; interface size follows each screen’s pixel density and viewing distance.',
      status: 'implemented',
    },
    { title: 'Finder', text: 'A search that replaces KRunner, on a frosted plate over your windows.', status: 'implemented' },
    {
      title: 'Safe updates',
      text: 'Stable, beta or alpha channels. Your build is kept as a backup, and an update rolls itself back if the desktop does not return.',
      status: 'implemented',
    },
    { title: 'Controller and on-screen keyboard', text: 'Drive the whole desktop from a game controller, with a themed keyboard in your layout.', status: 'implemented' },
  ],
  releases: [
    {
      version: '1.1.2',
      date: '2026-11-25',
      highlights: [
        'One library of seven materials shared by the launcher backdrop, the islands and the popups.',
        'Optional modules: Claude and Gemini usage meters, toggled independently, plus your own modules.',
        'Faster launcher and login; fixes to the Theme page and to docking under maximized windows.',
      ],
    },
    {
      version: '1.1.1',
      date: '2026-11-23',
      highlights: [
        'Atom’s launcher rings run continuously across every page.',
        'Input hints match the device in use; fixed an intermittent focus race when opening the launcher.',
        'Updater: safer backups and rollback, and the chosen release channel is remembered.',
      ],
    },
    {
      version: '1.1.0',
      date: '2026-11-23',
      highlights: [
        'Atom Manager: version, updates, health checks and machine details in one place.',
        'Release channels with automatic backup and rollback, and a one-line installer.',
        'A redesigned Theme page, and two launcher styles.',
      ],
    },
    {
      version: '1.0.0',
      date: '2026-11-15',
      highlights: ['First release: wallpaper-driven theming across every screen, with its own shell.'],
    },
  ],
  install: [
    {
      id: 'quick',
      label: 'One-line install',
      intro:
        'The installer checks your system first (Plasma on Wayland, a supported Plasma version), installs what is missing with one password prompt and takes the newest release on your channel.',
      steps: [
        { title: 'Run the installer', commands: [`curl -fsSL ${INSTALL_URL} | sh`] },
        { title: 'Log out and back in', text: 'Plasma picks up the new shell on the next login.' },
        {
          title: 'Finish the setup and pick a first wallpaper',
          commands: ['~/.config/plasma-rice/rice.py setup', '~/.config/plasma-rice/rice.py random'],
        },
        {
          title: 'Optional: a newer channel',
          text: 'To start on beta (or alpha) builds instead of stable, set the channel before the installer runs.',
          commands: [`curl -fsSL ${INSTALL_URL} | ATOM_CHANNEL=beta sh`],
        },
      ],
    },
    {
      id: 'manual',
      label: 'Inspect first',
      intro:
        'Prefer to read before you run? Clone the repository, preview every change with a dry run, then install. `install` is safe to re-run and never overwrites files it did not create; anything that needs root is printed for you to run yourself.',
      steps: [
        { title: 'Clone the repository', commands: [`git clone ${REPO}.git`, 'cd Atom-Plasma'] },
        { title: 'Preview, then install', commands: ['./rice.py install --dry-run', './rice.py install'] },
        { title: 'Log out and back in, then finish', commands: ['./rice.py setup', './rice.py random', './rice.py doctor'] },
        {
          title: 'Updates on a clone',
          text: 'A clone on any branch other than atom-release counts as a developer copy: Atom Manager reports new releases but never changes it. `rice.py update` lists the commands.',
        },
      ],
    },
  ],
  requirements: [
    { label: 'Desktop', items: ['KDE Plasma 6.8', 'A Wayland session'] },
    {
      label: 'Required packages',
      items: ['Python 3 with Pillow, numpy, dbus-python and PyGObject', 'ImageMagick', 'Panel Colorizer'],
    },
    {
      label: 'To build the native module',
      items: ['CMake and Ninja', 'A C++20 compiler', 'qt6-declarative', 'libdbusmenu-lxqt'],
    },
    {
      label: 'Optional',
      items: [
        'Krohnkite for auto-tiling',
        'Darkly, Klassy and KWin better-blur-dx',
        'Limine and Plymouth for boot theming; Plasma Login Manager for the login screen',
        'python-icalendar for Google Calendar in the calendar popup',
        'Claude Code or Gemini CLI for their usage modules',
      ],
    },
  ],
  tested: [
    'Developed and used daily on CachyOS (Arch-based) with KDE Plasma 6.8 on Wayland, on a laptop with two external monitors.',
    'Display handling is covered by automated tests across more than twenty simulated monitor layouts.',
  ],
  limitations: [
    'Each release supports a specific Plasma range: 1.1.2 targets Plasma 6.8, and the installer checks your version before it changes anything.',
    'X11 sessions are not supported.',
    'Keyboard lighting needs an ASUS laptop (asusd) or a Razer keyboard.',
    'Other distributions are untested: the installer lists the packages for you to install by hand.',
  ],
  troubleshooting: [
    {
      q: 'Something looks wrong after install or an update',
      a: 'Run the health check. It tests every part of the setup and says what to fix first. Atom Manager shows the same checks under Health.',
      command: '~/.config/plasma-rice/rice.py doctor',
    },
    {
      q: 'The desktop did not come back after an update',
      a: 'The updater notices and rolls back to your previous build by itself. Your build is also kept as a backup branch before every update.',
    },
    {
      q: 'Screens are the wrong size or overlap',
      a: 'List the monitors Atom knows about and let it fix the arrangement.',
      command: '~/.config/plasma-rice/rice.py displays --fix',
    },
    {
      q: 'A feature is missing',
      a: 'Features switch on when the machine has what they need. The health check lists each feature and what it is waiting for.',
    },
    {
      q: 'Reporting a bug',
      a: 'In Atom Manager, open This machine and choose Copy for a bug report, then paste it into a new GitHub issue.',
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
    { label: 'Ask a question', text: 'Setup, compatibility or anything else.', href: issue('Question: '), track: 'outbound_github' },
    { label: 'View open issues', text: 'See what is known and being worked on.', href: `${REPO}/issues`, track: 'outbound_github' },
  ],
  cta: {
    title: 'Ready to personalize your desktop?',
    text: 'Explore Atom Plasma, view the latest release, or get in touch with ViVia.',
  },
  schema: {
    applicationCategory: 'DesktopEnhancementApplication',
    operatingSystem: 'Linux (KDE Plasma 6.8, Wayland)',
    license: 'https://www.gnu.org/licenses/gpl-3.0.html',
    codeRepository: REPO,
  },
};

export default project;
