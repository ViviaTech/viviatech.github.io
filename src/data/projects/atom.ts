/**
 * Atom Desktop. Facts come from github.com/ViviaTech/atom-desktop (release metadata is refreshed
 * automatically by `scripts/sync-releases.mjs` into `releases.json`). Screenshots are clean,
 * unretouched 2.0.0-alpha.2 captures of the real shell (`com.viviatech.bar` + KWin `atom_glass`)
 * on copyright-free wallpapers (see atom-looks.ts).
 */
import aurora from '../../assets/projects/atom/desks/aurora.jpg';
import islandsDark from '../../assets/projects/atom/islands-dark.jpg';
import islandsLight from '../../assets/projects/atom/islands-light.jpg';
import launcherAurora from '../../assets/projects/atom/launcher/aurora.jpg';
import calendarShot from '../../assets/projects/atom/showcase/calendar.jpg';
import controlCenterShot from '../../assets/projects/atom/showcase/control-center.jpg';
import finderShot from '../../assets/projects/atom/showcase/finder.jpg';
import gamekeeperMenuShot from '../../assets/projects/atom/showcase/gamekeeper-menu.jpg';
import managerUpdatesShot from '../../assets/projects/atom/showcase/manager-updates.jpg';
import notifyShot from '../../assets/projects/atom/showcase/notify.jpg';
import oskShot from '../../assets/projects/atom/showcase/osk.jpg';
import settingsDisplaysShot from '../../assets/projects/atom/showcase/settings-displays.jpg';
import settingsFeaturesShot from '../../assets/projects/atom/showcase/settings-features.jpg';
import simplifiedLauncherShot from '../../assets/projects/atom/showcase/simplified-launcher.jpg';
import taskbarEditorShot from '../../assets/projects/atom/showcase/taskbar-editor.jpg';
import themeMaterialsShot from '../../assets/projects/atom/showcase/theme-materials.jpg';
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
  tagline: 'Custom taskbar, live glass materials, and wallpaper-driven theming for KDE Plasma.',
  question: 'A desktop shaped by your wallpaper.',
  highlight: 'your wallpaper.',
  summary:
    'Atom’s own taskbar with a live editor, per-screen materials and shader plugins, dual launchers, Control Center, Game Keeper, and Atom Settings on KDE Plasma — all themed from each screen’s wallpaper.',
  description:
    'Atom Desktop is a desktop shell built on KDE Plasma: its own panel container and live Taskbar Editor (no Panel Colorizer), live KWin Liquid Glass and custom GLSL shader materials per screen, orbital and simplified launchers, redesigned Control Center, Game Keeper, and Atom Settings. Free and open source.',
  card: 'A desktop shell built on KDE Plasma: Atom’s own taskbar and live editor, per-screen glass and shader materials, dual launchers, and settings — all themed from your wallpaper.',
  statement: [
    'Every screen gets its own wallpaper and materials.',
    'Atom draws its own taskbar, extracts an OKLab palette per screen, and bends live KWin glass across bars, launchers, windows, login, and lighting.',
  ],
  status: 'alpha',
  statusLabel: 'Alpha',
  defaultChannel: 'alpha',
  version: '2.0.0-alpha.2',
  released: '2026-12-19',
  channel: 'Alpha (Beta & Stable empty for now)',
  channels: ['alpha', 'beta', 'stable'],
  license: 'GPL-3.0-or-later',
  compatibility: 'KDE Plasma 6.8 on Wayland',
  cover: {
    image: aurora,
    alt: 'Atom Desktop 2.0 on the northern lights over a mountain range, with Atom’s own Liquid Glass taskbar islands along the bottom edge and the smart desk clock above',
  },
  spotlights: [
    {
      title: 'Atom’s own taskbar & live editor',
      text: 'Replaces KDE’s panel and Panel Colorizer with Atom’s own panel container and a full-screen Taskbar Editor showroom: drag widgets and islands, stash extras, pick plugin bar styles and materials, undo/redo, or drive it with keys and a controller.',
      images: [
        {
          image: taskbarEditorShot,
          alt: 'Atom Desktop Taskbar Editor showroom over the northern lights wallpaper showing the Widgets shelf on the left, glowing dock-edge screen preview in the centre, Style and Material deck including the custom Ember shader on the right, and the live five-island taskbar below',
        },
      ],
      span: 7,
      focus: '50% 56%',
    },
    {
      title: 'Per-screen materials & shader plugins',
      text: 'Choose independent materials for each screen’s taskbar, launcher, and windows — seven built-ins plus custom GLSL shader plugins (`atom material add`, like Ember) with live parameter sliders.',
      images: [
        {
          image: themeMaterialsShot,
          alt: 'Atom Theme page Materials studio showing per-screen Everything, Taskbar, Launcher, and Windows selectors above live-rendered preview cards for Solid, Satin, Aurora, Sanded glass, Blur, Liquid glass, Clear, and the custom Ember shader plugin marked Yours',
        },
      ],
      span: 5,
      focus: '54% 48%',
    },
    {
      title: 'Orbital launcher',
      text: 'Pinned apps, games, and recents arranged on continuous orbital rings around a glowing glass core, with Fade, Glide, or custom focus selectors.',
      images: [
        {
          image: launcherAurora,
          alt: 'Atom Desktop orbital launcher over the northern lights wallpaper: concentric rings of Pinned, Play, and Recent apps around a glowing green glass core',
        },
      ],
      span: 4,
      focus: '58% 50%',
    },
    {
      title: 'Simplified launcher & games',
      text: 'Switch live to a row-based launcher with a hero watermark, Steam portrait covers, and launchers in one keyboard- and controller-ready view.',
      images: [
        {
          image: simplifiedLauncherShot,
          alt: 'Atom Desktop Simplified launcher showing a row of pinned applications above a library row of Steam game portrait covers and launchers over a frosted backdrop',
        },
      ],
      span: 4,
      focus: '0% 35%',
    },
    {
      title: 'Wallpaper studio by accent hue',
      text: 'Your wallpaper library sorted by OKLab hue with mood filters, live light/dark hover preview, a mini desk map, and built-in online browsing.',
      images: [
        {
          image: themeWallsShot,
          alt: 'Atom Theme page Wallpapers studio showing a hue-sorted grid of twelve photographs with accent dots, mood filter chips, and live light-mode hover preview on Snowfield',
        },
      ],
      span: 4,
      focus: '52% 38%',
    },
    {
      title: 'Live Liquid Glass & window materials',
      text: 'Atom’s KWin `atom_glass` effect renders live optical glass and calm wallpaper cross-fades directly behind translucent terminals, Dolphin, and rounded gradient borders.',
      images: [
        {
          image: workspaceTiledShot,
          alt: 'Side-by-side tiled translucent Konsole running atom bar, atom material, and atom modules list alongside Dolphin with live Liquid Glass window panes and rounded green-to-rose gradient borders over the aurora wallpaper',
        },
      ],
      span: 4,
      focus: '50% 42%',
    },
    {
      title: 'Adaptive islands & AI meters',
      text: 'Active-screen edge islands in dark or automatic light Liquid Glass with Clawd on the roof, Gemini gravity waves, multi-GPU battery-friendly rings, and tiling toggle.',
      images: [
        {
          image: islandsDark,
          alt: 'Atom Bar Liquid Glass meters, status, and clock islands in dark mode over the aurora wallpaper showing Clawd on the roof, Claude usage ring, Gemini gravity waves, CPU/RAM/GPU rings, and tiling toggle',
          label: 'Aurora · dark Liquid glass',
        },
        {
          image: islandsLight,
          alt: 'The same Atom Bar Liquid Glass islands switched automatically to crisp light mode over a sunlit snowfield wallpaper with dark icons and refracting glass rims',
          label: 'Snowfield · light Liquid glass',
        },
      ],
      span: 4,
    },
    {
      title: 'Redesigned Control Center & TV Focus',
      text: 'Calm grouped cards for quick toggles, multi-display brightness, Now Playing, per-app multi-stream Sound mixer, Voice Agent toggle, and a one-tap TV Focus tile.',
      images: [
        {
          image: controlCenterShot,
          alt: 'Redesigned Atom Control Center over the sunrise dunes wallpaper showing grouped Wi-Fi, Bluetooth, Voice Agent, multi-monitor Screens brightness sliders, Now Playing, and per-app multi-stream Sound mixer cards',
        },
      ],
      span: 4,
      focus: '88% 88%',
      zoom: 1.45,
    },
    {
      title: 'Morphing Liquid Glass sheets',
      text: 'Bright wallpapers flip the entire shell to light mode; one morphing sheet grows from any island with live Snell’s-law optical refraction and smart desk clock placement.',
      images: [
        {
          image: calendarShot,
          alt: 'Light-mode Atom Desktop over a sunlit snowfield with the Calendar and Agenda morphing sheet open in live Liquid Glass and crisp dark desk clock typography above',
        },
      ],
      span: 4,
      focus: '96% 96%',
      zoom: 1.45,
    },
    {
      title: 'Floating frosted Finder',
      text: 'Replaces KRunner with a floating glass search plate directly over open windows for apps, settings, files, clipboard search, and calculations.',
      images: [
        {
          image: finderShot,
          alt: 'Atom floating frosted glass Finder search plate hovering over open tiled Konsole and Dolphin windows with instant application and settings results',
        },
      ],
      span: 4,
      focus: '50% 38%',
      zoom: 1.25,
    },
    {
      title: 'Toast notifications & status beads',
      text: 'Notification cards rise directly from the status island wearing your screen’s window material and leave quiet app beads on the bar until read.',
      images: [
        {
          image: notifyShot,
          alt: 'Two frosted Atom Desktop toast notification cards stacked cleanly above the status island over the aurora wallpaper, with matching notification beads on the bar',
        },
      ],
      span: 4,
      focus: '94% 96%',
      zoom: 1.75,
    },
    {
      title: 'Atom Settings & Displays desk map',
      text: 'Every KDE settings entry routes into Atom Settings in your window glass, with a drag-and-drop multi-monitor desk map and 15-second safe revert.',
      images: [
        {
          image: settingsDisplaysShot,
          alt: 'Atom Settings window floating in translucent glass over the aurora wallpaper, showing two live monitors side-by-side on the Display Configuration desk map',
        },
      ],
      span: 4,
      focus: '52% 46%',
    },
    {
      title: 'Three-tier native features',
      text: 'Toggle auto-tiling, keyboard RGB, battery saver, boot/login theming, Game Keeper, TV Focus, Depth effect, and Room lighting as Auto, On, or Off — no Panel Colorizer needed.',
      images: [
        {
          image: settingsFeaturesShot,
          alt: 'Atom Settings Features page listing all nine native desktop modules including Tiling, Keyboard lights, Battery saver, Boot and Login themes, Game Keeper, TV Focus, Depth effect, and Room with Auto, On, and Off controls',
        },
      ],
      span: 4,
      focus: '56% 48%',
    },
    {
      title: 'Game Keeper overlay & Steam tuning',
      text: 'Hold Guide or press Meta+Esc over any game for live GPU/VRAM telemetry, pointer mode, game tools, force-quit, plus Steam/Proton shader-cache watching and a Control Center side panel.',
      images: [
        {
          image: gamekeeperMenuShot,
          alt: 'Atom Game Keeper in-game overlay menu centered over a dimmed game showing game artwork, GPU temperature and VRAM chips, and eight controller-ready action tiles from Resume to Force quit',
        },
      ],
      span: 4,
      focus: '50% 50%',
      zoom: 1.18,
    },
    {
      title: 'Full laptop on-screen keyboard',
      text: 'Drive the whole desktop from a game controller or pointer with a full XKB laptop layout (Esc, F1–F12, nav keys, arrows), sticky/locked modifiers, and live controller hints.',
      images: [
        {
          image: oskShot,
          alt: 'Atom Desktop full laptop QWERTY on-screen keyboard over a snowy summit wallpaper featuring Esc, F1 to F12, Home/End/PgUp/PgDn, arrow keys, sticky modifiers, and controller button hints',
        },
      ],
      span: 4,
      focus: '50% 80%',
      zoom: 1.18,
    },
    {
      title: 'Optional modules: Claude, Gemini & Voice',
      text: 'Enable Claude + Clawd, Gemini, local Voice Agent (Parakeet ASR, voice verification, Kokoro & Supertonic voices), and Update Check independently, or drop in your own modules.',
      images: [
        {
          image: themeModulesShot,
          alt: 'Atom Theme page Misc Modules over an Aurora silk mesh backdrop showing configuration cards for Claude + Clawd, Gemini star styles, and local Voice Agent voices and languages',
        },
      ],
      span: 4,
      focus: '54% 48%',
    },
    {
      title: 'Atom Manager & Alpha channel',
      text: 'Built-in version and channel manager (Alpha-only while Atom evolves daily, with Beta and Stable honestly marked empty), health checks, and automatic rollback if startup fails.',
      images: [
        {
          image: managerUpdatesShot,
          alt: 'Atom Manager Updates view over a warm Sanded glass dunes backdrop showing Atom Desktop 2.0.0-alpha.2, Alpha selected with Beta and Stable marked empty, and 2.0 release highlights',
        },
      ],
      span: 4,
      focus: '50% 42%',
    },
  ],
  features: [
    {
      title: 'Themed from your wallpaper',
      text: 'Per-screen OKLab palettes with five moods across KDE, window borders, terminals, VS Code, Zen, login, and lighting.',
      status: 'implemented',
      shownIn: 'hero',
    },
    {
      title: 'Atom’s own taskbar & editor',
      text: 'First-party Plasma panel container (`com.viviatech.bar`) with live showroom editor and plugin bar styles — zero Panel Colorizer.',
      status: 'implemented',
      shownIn: 'spotlight',
    },
    {
      title: 'Per-screen materials & shader plugins',
      text: 'Independent taskbar, launcher, and window materials per screen, seven built-ins, live KWin `atom_glass`, plus custom GLSL plugins.',
      status: 'implemented',
      shownIn: 'spotlight',
    },
    {
      title: 'Two launchers',
      text: 'Orbital rings or Simplified rows sharing one Theme studio.',
      status: 'implemented',
      shownIn: 'spotlight',
    },
    {
      title: 'Redesigned Control Center',
      text: 'Grouped Sound (multi-stream per app), multi-screen brightness, media, toggles, TV Focus, and narrow sub-pages.',
      status: 'implemented',
      shownIn: 'spotlight',
    },
    {
      title: 'Atom Settings',
      text: 'Every KDE settings door routes into Atom Settings in your window glass, with a live Displays desk map.',
      status: 'implemented',
      shownIn: 'spotlight',
    },
    {
      title: 'Game Keeper & full laptop OSK',
      text: 'In-game overlay menu, Steam/Proton shader-cache tuning, Control Center game panel, controller desktop navigation, and full laptop OSK.',
      status: 'implemented',
      shownIn: 'spotlight',
    },
    {
      title: 'Optional modules',
      text: 'Claude + Clawd, Gemini, Voice Agent, Update Check, plus drop-in user modules.',
      status: 'implemented',
      shownIn: 'spotlight',
    },
    {
      title: 'Finder & safe updates',
      text: 'Floating glass Finder over windows, plus Atom Manager with automatic rollback on failed startup.',
      status: 'implemented',
      shownIn: 'spotlight',
    },
    {
      title: 'Pluggable bar styles, shaders & selectors',
      text: 'Extend Atom without touching Core: drop custom bar styles into `~/.config/atom-plasma/bar-styles/`, compile custom GLSL materials with `atom material add`, write custom focus selectors (`Fade`, `Glide`, or your own `Motion.qml`), or add standalone modules.',
      status: 'implemented',
    },
    {
      title: 'Every screen, any layout & overflow folders',
      text: 'Monitors are matched by EDID on plug-in, UI scale adapts automatically to DPI and viewing distance, user-created KDE panels stay untouched (`atom bar convert` is opt-in), and pins fold into an overflow folder on narrow screens.',
      status: 'implemented',
    },
    {
      title: 'Smart desk clock & opt-in Depth effect',
      text: 'Reads wallpaper texture, subjects, and glare to choose a calm spot, adds a soft edge-free frost backing only where needed, and optionally places foreground scenery in front of the digits via local Depth Anything V2 Small (~78 MB).',
      status: 'implemented',
    },
    {
      title: 'Multi-GPU, battery-friendly hardware rings',
      text: 'Auto-detects NVIDIA, AMD, and Intel GPUs, lets sleeping discrete GPUs stay asleep on laptops, and offers one busiest-GPU ring or a ring per GPU.',
      status: 'implemented',
    },
    {
      title: 'Every KDE settings entry, one window',
      text: 'Control Center links, widget “Configure…” buttons, launcher search, and window rules all open in one Atom Settings window; theming KCMs route straight to Atom’s Theme page.',
      status: 'implemented',
    },
    {
      title: 'Local Voice Agent & Horizon filament',
      text: 'CPU-only Parakeet TDT 0.6B v3 speech recognition (25 languages), PipeWire WebRTC echo cancellation, custom wake words, 3D-Speaker voice verification (“Stick to your voice”), follow-ups, quiet abort, Kokoro/Supertonic voices, T3 Code tasks, and a Horizon light even over fullscreen apps.',
      status: 'implemented',
    },
    {
      title: 'Boot, login, keyboard & generic Room lighting',
      text: 'Carry each screen’s palette into Limine, Plymouth, Plasma Login Manager, supported ASUS or Razer keyboards, and device-agnostic smart room lights (`room.json`).',
      status: 'implemented',
    },
  ],
  releases: [
    {
      version: '2.0.0-alpha.2',
      date: '2026-12-19',
      channel: 'alpha',
      highlights: [
        'Housekeeping release: dead code and legacy screenshot helpers removed after the 2.0 taskbar cutover, and updater CI tests fixed.',
      ],
    },
    {
      version: '2.0.0-alpha.1',
      date: '2026-12-19',
      channel: 'alpha',
      highlights: [
        'Atom’s own taskbar (`com.viviatech.bar`) replaces KDE’s panel + Panel Colorizer (`plasma6-applets-panel-colorizer` can be uninstalled), with a live full-screen Taskbar Editor showroom (`Edit Taskbar…` / `atom bar edit`), plugin bar styles, and `atom bar convert --undo`.',
        'Per-screen 3-part Materials (`taskbar`, `launcher`, `windows`), custom GLSL shader plugins (`atom material add`, e.g. `Ember`) with live sliders, KWin live Liquid Glass (`pkg/atom-glass`), window material underlays, and calm wallpaper/material cross-fades.',
        'Redesigned Control Center (grouped Sound with multi-stream app rows, multi-monitor Screens brightness, Room card, TV Focus tile, narrow sub-pages) and every KDE settings door routed into one Atom Settings window.',
        'Game Keeper integrated with Steam/Proton tuning, controller-driven in-game overlay menu, side panel, and full laptop On-Screen Keyboard (Esc, F1–F12, nav column, arrows, sticky/locked modifiers).',
        'Smart desk clock with calm placement, soft edge-free frost backing, and opt-in Depth effect; battery-friendly multi-GPU rings; pluggable Fade/Glide focus selectors; and Voice Agent follow-ups, voice verification, quiet abort, and fullscreen Horizon.',
        'Alpha-only release track for now: Atom evolves daily, so Beta and Stable stay empty until polish (earlier pre-2.0 tags were withdrawn on 2026-12-19).',
      ],
    },
  ],
  install: [
    {
      id: 'quick',
      label: 'One-line install',
      intro:
        'Checks KDE Plasma 6.8 on Wayland, installs missing packages with one prompt, builds Atom’s native modules (`atom-native`, `atom-glass`, `atom-settings`, `atom-pad-im`), and tracks Alpha by default.',
      steps: [
        { title: 'Run the installer', commands: [`curl -fsSL ${INSTALL_URL} | sh`] },
        { title: 'Log out and back in', text: 'Plasma loads Atom’s taskbar container, live `atom_glass` KWin effect, and shell on your next login.' },
        {
          title: 'Finish setup and apply a wallpaper',
          commands: ['atom setup', 'atom random'],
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
        { title: 'Log out and back in, then finish', commands: ['atom setup', 'atom random', 'atom doctor'] },
        {
          title: 'Developer clones & taskbar CLI',
          text: 'Any branch other than `atom-release` is left untouched by auto-updates. Run `atom bar edit` to open the live Taskbar Editor or `atom update` to see update commands.',
        },
      ],
    },
  ],
  requirements: [
    { label: 'Desktop', items: ['KDE Plasma 6.8', 'Wayland session'] },
    {
      label: 'Required packages',
      items: ['Python 3 (Pillow, numpy, dbus-python, PyGObject, evdev)', 'ImageMagick'],
    },
    {
      label: 'Native builds (no root)',
      items: [
        'CMake, Ninja & C++20/23 compiler',
        'qt6-declarative & libdbusmenu-lxqt',
        'KWin 6 & KF6 kcmutils dev headers (for `atom-glass` & `atom-settings`)',
      ],
    },
    {
      label: 'Optional',
      items: [
        'Krohnkite (auto-tiling)',
        'Darkly & Klassy (translucent app chrome and rounded gradient borders)',
        'Steam & `/dev/uinput` (Game Keeper tuning, in-game menu & controller OSK)',
        'Limine, Plymouth & Plasma Login Manager (boot & login theming)',
        'python-icalendar (Google Calendar in the clock sheet)',
        'Claude Code, Gemini CLI or T3 Code (AI usage & local Voice Agent modules)',
      ],
    },
  ],
  tested: [
    'Daily-driven on CachyOS (Arch) with KDE Plasma 6.8 on Wayland across a laptop, external desktop monitors, and a living-room TV.',
    'Verified by 548+ automated Python, QML, and nested-KWin tests plus 20+ simulated multi-monitor rigs.',
  ],
  limitations: [
    'Alpha-only for now: Atom Desktop changes daily while 2.0 matures, so Beta and Stable channels stay empty until it is polished.',
    'Each release targets a specific Plasma range, and the installer checks compatibility before touching files.',
    'Wayland only (no X11 support).',
    'Keyboard lighting requires an ASUS laptop (`asusd`) or Razer keyboard.',
    'Non-Arch distros are untested: the installer prints packages to install manually.',
  ],
  troubleshooting: [
    {
      q: 'Something looks off after install or update',
      a: 'Run `atom doctor` (shown beside this list) or open Health inside Atom Manager to check KWin `atom_glass`, bar containers, and dependencies.',
    },
    {
      q: 'Upgrading from pre-2.0 or converting a KDE panel',
      a: 'Pre-2.0 Atom bars migrate automatically to `com.viviatech.bar` and Panel Colorizer (`plasma6-applets-panel-colorizer`) can be uninstalled. Your own KDE panels stay untouched unless you opt in with `atom bar convert` (or revert via `--undo`).',
      command: 'atom bar convert --undo',
    },
    {
      q: 'Atom Manager says my channel is empty',
      a: 'Atom 2.0 currently ships on Alpha only while evolving daily. Switch your channel to Alpha to receive updates.',
      command: 'atom update channel alpha',
    },
    {
      q: 'Desktop didn’t return after an update',
      a: 'The updater detects failed startups and rolls back automatically to the backup branch saved before the update.',
    },
    {
      q: 'Screens overlap or scale incorrectly',
      a: 'Run the display fixer to re-detect monitors by EDID and repair the layout.',
      command: 'atom displays --fix',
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
    text: 'Try the 2.0 alpha on KDE Plasma 6.8 in a minute, or reach out to the ViVia team.',
  },
  schema: {
    applicationCategory: 'DesktopEnhancementApplication',
    operatingSystem: 'Linux (KDE Plasma 6.8, Wayland)',
    license: 'https://www.gnu.org/licenses/gpl-3.0.html',
    codeRepository: REPO,
  },
};

export default project;
