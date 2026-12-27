/**
 * Atom Desktop. Facts come from github.com/ViviaTech/atom-desktop (release metadata is refreshed
 * automatically by `scripts/sync-releases.mjs` into `releases.json`). Screenshots are clean,
 * unretouched 2.0.0-alpha.4 captures of the real shell (`com.viviatech.bar`, `atom customize`,
 * `com.viviatech.lock`, and KWin `atom_glass`) on copyright-free wallpapers (see atom-looks.ts).
 */
import aurora from '../../assets/projects/atom/desks/aurora.jpg';
import islandsDark from '../../assets/projects/atom/islands-dark.jpg';
import islandsLight from '../../assets/projects/atom/islands-light.jpg';
import launcherAurora from '../../assets/projects/atom/launcher/aurora.jpg';
import alttabCardsShot from '../../assets/projects/atom/showcase/alttab-cards.jpg';
import calendarShot from '../../assets/projects/atom/showcase/calendar.jpg';
import controlCenterShot from '../../assets/projects/atom/showcase/control-center.jpg';
import customizeAddonsShot from '../../assets/projects/atom/showcase/customize-addons.jpg';
import customizeDesktopShot from '../../assets/projects/atom/showcase/customize-desktop.jpg';
import customizeLayersShot from '../../assets/projects/atom/showcase/customize-layers.jpg';
import customizeLookShot from '../../assets/projects/atom/showcase/customize-look.jpg';
import customizeMaterialsShot from '../../assets/projects/atom/showcase/customize-materials.jpg';
import customizeTaskbarShot from '../../assets/projects/atom/showcase/customize-taskbar.jpg';
import desktopBubblesShot from '../../assets/projects/atom/showcase/desktop-bubbles-monument.jpg';
import desktopVerticalShot from '../../assets/projects/atom/showcase/desktop-vertical-orbit.jpg';
import finderShot from '../../assets/projects/atom/showcase/finder.jpg';
import gamekeeperMenuShot from '../../assets/projects/atom/showcase/gamekeeper-menu.jpg';
import lockOrbitShot from '../../assets/projects/atom/showcase/lock-orbit.jpg';
import managerUpdatesShot from '../../assets/projects/atom/showcase/manager-updates.jpg';
import notifyShot from '../../assets/projects/atom/showcase/notify.jpg';
import oskShot from '../../assets/projects/atom/showcase/osk.jpg';
import settingsHomeShot from '../../assets/projects/atom/showcase/settings-home.jpg';
import settingsKeysShot from '../../assets/projects/atom/showcase/settings-keys.jpg';
import simplifiedLauncherShot from '../../assets/projects/atom/showcase/simplified-launcher.jpg';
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
  tagline: 'Live Customize layers, four taskbar styles, lock screen faces, 5-place optical glass, and wallpaper-driven theming for KDE Plasma.',
  question: 'A desktop shaped by your wallpaper.',
  highlight: 'your wallpaper.',
  summary:
    'A live layered Customize studio, four taskbar styles on any edge, lock screen faces with depth, 5-place optical glass with mixes, redesigned Control Center, and unified add-ons on KDE Plasma — all themed from each screen’s wallpaper.',
  description:
    'Atom Desktop is a desktop shell built on KDE Plasma: a live layered Customize studio with per-step undo, four taskbar styles on any edge (Islands, Bubbles, Full, Drawer), Monument/Still/Orbit lock and desk clocks with depth, 5-place KWin Liquid Glass materials and mixes, desktop and KDE widgets, redesigned Control Center, live Alt+Tab and OSD, Game Keeper, unified add-ons, and signed releases. Free and open source.',
  card: 'A desktop shell built on KDE Plasma: live Customize layers, four taskbar styles on any edge, lock screen faces with depth, 5-place optical glass, redesigned Control Center, and unified add-ons — all themed from your wallpaper.',
  statement: [
    'Every screen gets its own wallpaper, widgets, taskbar, and materials.',
    'Atom lifts your whole desktop apart in Customize, extracts a WCAG-checked OKLab palette per screen, and bends 4× faster HDR-accurate KWin glass across bars, launchers, panels, windows, lock screen, and lighting.',
  ],
  status: 'alpha',
  statusLabel: 'Alpha',
  defaultChannel: 'alpha',
  version: '2.0.0-alpha.4',
  released: '2026-12-27',
  channel: 'Alpha (Beta & Stable empty for now)',
  channels: ['alpha', 'beta', 'stable'],
  license: 'GPL-3.0-or-later',
  compatibility: 'KDE Plasma 6.8 on Wayland',
  cover: {
    image: aurora,
    alt: 'Atom Desktop 2.0.0-alpha.4 on the northern lights over a mountain range, with Atom’s own Liquid Glass taskbar islands along the bottom edge and the smart desk clock above',
  },
  spotlights: [
    {
      title: 'Customize: your desktop, taken apart',
      text: '`atom customize` lifts your desktop apart into live interactive layers — Pointer, Panels, Launcher, Windows, Taskbar, Desktop, and Wallpaper — alongside Whole look, Colours, Icons, Fonts, Sounds, Motion, Lock & login, Screens, and Add-ons, with Find by typing and selective per-step Undo (`Ctrl+Z`).',
      images: [
        {
          image: customizeLayersShot,
          alt: 'Atom Desktop Customize page over the aurora wallpaper showing the live desktop exploded into tilted 3D layers in the centre, layer controls from Pointer to Wallpaper on the left, and Whole look, Colours, Icons, Fonts, Sounds, Motion, Lighting, Lock and login, Apps, Screens, and Add-ons on the right',
        },
      ],
      span: 7,
      focus: '52% 48%',
    },
    {
      title: 'Taskbar styles, edges & live layout',
      text: 'Switch between Islands, Bubbles, Full, and Drawer styles, place bars on any edge (even a second bar per screen), drag widgets or buttons on and off, and configure every widget — KDE’s own included — natively in one sheet.',
      images: [
        {
          image: customizeTaskbarShot,
          alt: 'Customize Taskbar view showing live aurora previews for Islands, Bubbles, Full, and Drawer styles, corner and spacing controls, screen edge selector, thickness slider, Liquid glass material, live island editor, and the shelf of Atom, add-on, button, and KDE widgets below',
        },
      ],
      span: 5,
      focus: '54% 52%',
    },
    {
      title: 'Six ready looks & saved looks',
      text: 'Walk through six built-in looks — Solid ground, Clear water, Frosted glass, Northern light, Soft silk, and Bare desk — save your own whole desktop looks with live-rendered cards, or apply KDE global themes safely.',
      images: [
        {
          image: customizeLookShot,
          alt: 'Customize Whole look view displaying the exploded 3D desktop layers beside six built-in Atom looks with live wallpaper previews and KDE global theme cards below',
        },
      ],
      span: 4,
      focus: '62% 46%',
    },
    {
      title: '5-place materials, mixes & shaders',
      text: 'Pick independent materials per screen for taskbar, launcher, panels, windows, and keyboard — seven built-ins with live colour, frost, and readability controls, named mixes (`atom material mix`), plus custom shader add-ons.',
      images: [
        {
          image: customizeMaterialsShot,
          alt: 'Customize Taskbar Material sheet showing seven live material cards (Solid, Satin, Aurora, Sanded glass, Blur, Liquid glass, Clear) with Liquid glass selected above live colour swatches, colour strength, frost slider, Keep text readable toggle, and Use it everywhere button',
        },
      ],
      span: 4,
      focus: '66% 44%',
    },
    {
      title: 'Bubbles bar, Monument clock & Depth',
      text: 'Float rounded Bubbles along the screen edge and set the full-width Monument clock behind foreground mountain peaks via local Depth Anything V2, with Clawd perched right on the digits.',
      images: [
        {
          image: desktopBubblesShot,
          alt: 'Atom Desktop over a sunlit snowy peak with the floating Liquid Glass Bubbles taskbar at the bottom, Clawd fishing on top of the oversized Monument clock digits, and the snow-capped peak rising cleanly in front of the time through the Depth effect',
        },
      ],
      span: 4,
      focus: '52% 48%',
    },
    {
      title: 'Vertical edge bars, Orbit clock & widgets',
      text: 'Taskbars adapt cleanly to left and right edges with stacked clocks and ring meters; pair them with the Orbit ring-of-light clock, Weather, Agenda, System rings, and KDE desktop widgets.',
      images: [
        {
          image: desktopVerticalShot,
          alt: 'Atom Desktop over sunrise dunes with a vertical left-edge Liquid Glass taskbar showing stacked icons, ring meters, and two-line clock alongside the glowing Orbit ring clock, hourly Weather widget, and CPU/RAM/GPU System rings on the wallpaper',
        },
      ],
      span: 4,
      focus: '50% 54%',
    },
    {
      title: 'Atom’s lock screen faces',
      text: 'Monument, Still, and Orbit faces run inside Plasma’s own lock greeter with Depth behind scenery, custom add-on faces, automatic safety fallback, and controller unlock via the on-screen keyboard.',
      images: [
        {
          image: lockOrbitShot,
          alt: 'Atom Desktop Orbit lock screen face over a starry Milky Way night sky and rock silhouettes, displaying a luminous circular minute arc around clean white time, date, and weather typography',
        },
      ],
      span: 4,
      focus: '42% 48%',
    },
    {
      title: 'Desktop widgets & KDE widgets',
      text: 'Drag Atom’s clocks, weather, agenda, music, and system rings — or any KDE widget like sticky notes or a calculator — straight onto the wallpaper with automatic calm-spot placement, optional glass backing, and Undo.',
      images: [
        {
          image: customizeDesktopShot,
          alt: 'Customize Desktop sheet showing the live Summit preview with Monument clock occluded behind the snowy mountain peak, Widgets and Files settings on the right, and Atom plus KDE desktop widgets in the drag-and-drop shelf below',
        },
      ],
      span: 4,
      focus: '50% 48%',
    },
    {
      title: 'Redesigned Control Center',
      text: 'Tall vertical Brightness and Volume sliders beside in-panel Wi-Fi password join and Bluetooth pairing, Now Playing, timed Do Not Disturb, HDR, VPN, Airplane mode, Clipboard shortcut, and arrangeable round toggles.',
      images: [
        {
          image: controlCenterShot,
          alt: 'Redesigned Atom Desktop Control Center in Liquid Glass over sunrise dunes showing Now Playing, Wi-Fi and Bluetooth pills, tall vertical Brightness and Volume sliders, round switches for Do Not Disturb, Night light, VPN, and Voice Agent, and top action buttons',
        },
      ],
      span: 4,
      focus: '94% 94%',
      zoom: 1.72,
    },
    {
      title: 'Adaptive islands & AI meters',
      text: 'Active-screen edge islands in dark or crisp dark-on-pale light Liquid Glass with Clawd on the roof, Gemini gravity waves, Network and Storage meters, and classic open-windows or movable App Drawer mode.',
      images: [
        {
          image: islandsDark,
          alt: 'Atom Bar Liquid Glass meters, status, and clock islands in dark mode over the aurora wallpaper showing Clawd on the roof, Claude usage ring, Gemini gravity waves, CPU/RAM/GPU rings, and tiling toggle',
          label: 'Aurora · dark Liquid glass',
        },
        {
          image: islandsLight,
          alt: 'The same Atom Bar Liquid Glass islands switched automatically to crisp light mode over a sunlit snowfield wallpaper with dark-on-pale rings, icons, and refracting glass rims',
          label: 'Snowfield · light Liquid glass',
        },
      ],
      span: 4,
    },
    {
      title: 'Rich notifications, file jobs & clipboard',
      text: 'Live file-copy progress cards with Pause and Stop, inline message Reply right on the card, true Do Not Disturb silencing, plus `Meta+V` Clipboard history with pinned items, image previews, and Undo.',
      images: [
        {
          image: notifyShot,
          alt: 'Atom Desktop Liquid Glass notification cards above the aurora status island showing a live Dolphin file copy progress bar with Pause and Stop buttons and a Matrix chat card with inline Reply and Mark as read actions',
        },
      ],
      span: 4,
      focus: '92% 94%',
      zoom: 1.72,
    },
    {
      title: 'Live Alt+Tab cards & Atom OSD',
      text: 'Atom’s own live-preview `Alt+Tab` window switcher (cards or list in your wallpaper’s palette) paired with sleek floating panel-material Volume, Brightness, and Touchpad OSD plates.',
      images: [
        {
          image: alttabCardsShot,
          alt: 'Atom Desktop live Alt+Tab window switcher centered over Dolphin on the aurora wallpaper, displaying live preview cards for Kate, Dolphin, and Konsole framed in the wallpaper’s green accent border',
        },
      ],
      span: 4,
      focus: '50% 48%',
      zoom: 1.38,
    },
    {
      title: 'Redesigned Atom Settings start page',
      text: 'Opens directly on live status cards for Wi-Fi, Bluetooth, Display, Sound, Customize, Notifications, Power, and Updates, with full keyboard and game-controller navigation across every KDE module.',
      images: [
        {
          image: settingsHomeShot,
          alt: 'Redesigned Atom Settings start page floating in aurora-tinted Liquid Glass with quick search at the top and live status cards for Wi-Fi, Bluetooth, Display, Sound, Customize, Notifications, Power, and Updates',
        },
      ],
      span: 4,
      focus: '50% 44%',
    },
    {
      title: 'Atom’s keys, Weather & Calendar',
      text: 'Every desktop, panel, and add-on shortcut on one page with conflict detection and try buttons, alongside zero-CLI Weather & Calendar settings supporting Google, Outlook, iCloud, Proton, and Nextcloud calendars.',
      images: [
        {
          image: settingsKeysShot,
          alt: 'Atom Settings Atom’s keys page in aurora-tinted glass showing the Atom sidebar (Customize, Manager, Features, Keys, Battery saver, Game Keeper, Weather & calendar, Claude, Gemini, Voice, Update Check) beside configurable desktop and panel shortcuts',
        },
      ],
      span: 4,
      focus: '48% 46%',
    },
    {
      title: 'Orbital launcher',
      text: 'Pinned apps, games, and recents on continuous orbital rings around a glass core, with live neighbor app lists, instant search of Atom’s panels and Customize places, and controller left-stick pointer support.',
      images: [
        {
          image: launcherAurora,
          alt: 'Atom Desktop orbital launcher over the northern lights wallpaper showing concentric rings of pinned apps around a glowing green glass core with search and Customize controls at the top right',
        },
      ],
      span: 4,
      focus: '56% 50%',
    },
    {
      title: 'Simplified launcher & games',
      text: 'Switch live to a row-based launcher with a hero watermark, Steam portrait covers, store filters with counts, and full keyboard and controller navigation.',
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
      title: 'Morphing Liquid Glass sheets',
      text: 'Bright wallpapers flip the entire shell to crisp light mode; one morphing sheet grows from any island with Agenda, Weather, regional holidays, and live optical glass refraction.',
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
      title: 'Live Liquid Glass & window materials',
      text: 'Atom’s KWin `atom_glass` effect renders 4× faster frosted glass, HDR-accurate highlights, and calm wallpaper cross-fades directly behind translucent terminals, Dolphin, and rounded gradient borders.',
      images: [
        {
          image: workspaceTiledShot,
          alt: 'Side-by-side tiled translucent Konsole alongside Dolphin with live Liquid Glass window panes and rounded green-to-rose gradient borders over the aurora wallpaper',
        },
      ],
      span: 4,
      focus: '50% 42%',
    },
    {
      title: 'Game Keeper overlay & one-switch tuning',
      text: 'Hold Guide or press `Meta+Esc` over any game for live GPU/VRAM telemetry, pointer mode, and force-quit; toggle per-game Steam/Proton tuning, automatic shader-cache fixes, and Proton rollback with zero commands.',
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
      title: 'Resizable OSK on desktop, lock & login',
      text: 'Drag a corner or tap `-/+` to resize the full laptop XKB on-screen keyboard with its own material and key styling — works in Wayland, XWayland/Steam, on the lock screen, and on Plasma’s login screen with a controller.',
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
      title: 'Unified add-ons: Claude, Gemini & Voice',
      text: 'Install clock faces, materials, bar styles, desktop widgets, buttons, panels, and modules from a folder, `.zip`, or GitHub URL (`atom addon add`), with pre-install capability review, file-integrity checks, and crash auto-disable.',
      images: [
        {
          image: customizeAddonsShot,
          alt: 'Customize Add-ons page over the aurora wallpaper featuring a drag-and-drop dropzone for folders or zip archives, Make one scaffold button, and toggles for Claude + Clawd, Gemini, Voice Agent, and Update Check',
        },
      ],
      span: 4,
      focus: '54% 48%',
    },
    {
      title: 'Floating frosted Finder',
      text: 'Replaces KRunner with a floating glass search plate directly over open windows for apps, Atom’s Customize places, panels, clipboard history, files, and calculations.',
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
      title: 'Signed releases & 30-day rollback',
      text: 'Atom Manager verifies OpenSSH release signatures before anything runs, tracks the daily Alpha channel (with Beta and Stable honestly marked empty), and restores both code and desktop settings/layout on rollback.',
      images: [
        {
          image: managerUpdatesShot,
          alt: 'Atom Manager Updates view over a warm dunes backdrop showing Atom Desktop 2.0.0-alpha.4, Alpha selected, and 2.0.0-alpha.4 release highlights for Customize, KDE settings integration, and the App Drawer',
        },
      ],
      span: 4,
      focus: '50% 42%',
    },
  ],
  features: [
    {
      title: 'Themed from your wallpaper',
      text: 'Per-screen WCAG-checked OKLab palettes with five moods across KDE, window borders, terminals, VS Code, Zen, lock screen, login, and lighting.',
      status: 'implemented',
      shownIn: 'hero',
    },
    {
      title: 'Live Customize layers & per-step undo',
      text: 'Every part of the desktop lifted apart live, with Find by typing and selective Undo for any single step.',
      status: 'implemented',
      shownIn: 'spotlight',
    },
    {
      title: 'Four taskbar styles on any edge',
      text: 'Islands, Bubbles, Full, and Drawer styles on top, bottom, left, or right edges, plus second bars and native KDE widget settings.',
      status: 'implemented',
      shownIn: 'spotlight',
    },
    {
      title: '5-place materials, mixes & HDR glass',
      text: 'Independent materials per screen for taskbar, launcher, panels, windows, and keyboard, named mixes, and 4× faster HDR-accurate Liquid Glass.',
      status: 'implemented',
      shownIn: 'spotlight',
    },
    {
      title: 'Lock screen faces, desktop widgets & Depth',
      text: 'Monument, Still, and Orbit faces, drag-and-drop Atom and KDE widgets, and foreground Depth occlusion.',
      status: 'implemented',
      shownIn: 'spotlight',
    },
    {
      title: 'Redesigned Control Center & notifications',
      text: 'Tall Volume and Brightness sliders, in-panel Wi-Fi and Bluetooth pairing, file-copy progress cards, inline Reply, and Clipboard history.',
      status: 'implemented',
      shownIn: 'spotlight',
    },
    {
      title: 'Atom Settings, live Alt+Tab & OSD',
      text: 'Status-card start page, Atom’s keys, Weather & Calendar iCal setup, live Alt+Tab cards, and floating panel-material OSD.',
      status: 'implemented',
      shownIn: 'spotlight',
    },
    {
      title: 'Game Keeper, resizable OSK & unified add-ons',
      text: 'In-game menu, one-switch Steam tuning, resizable OSK on desktop/lock/login, and `atom addon` extensibility.',
      status: 'implemented',
      shownIn: 'spotlight',
    },
    {
      title: 'Fonts, sounds, pointer, motion & video wallpapers',
      text: 'Everything KDE kept in separate windows lives inside Customize too: drag-to-install fonts, event sounds with preview, live pointer gallery, window buttons and shadows, motion speed, silent video wallpapers (`ffmpeg`), auto-rotating wallpapers, and automatic Day/Night looks with night light.',
      status: 'implemented',
    },
    {
      title: 'Movable App Drawer or classic taskbar',
      text: 'Place the App Drawer on any free screen edge (`atom drawer edge=left`, stacked vertically with previews and media on side edges), or put open windows directly on the taskbar after pinned apps — or in both places.',
      status: 'implemented',
    },
    {
      title: 'Selective Undo, Redo & unified CLI',
      text: 'Every look change has a 10-second Undo toast, `Ctrl+Z` / `Ctrl+Shift+Z`, and a Changes timeline where any single past change can be reversed alone. Lock hand-picked accents across wallpaper changes, or read and change every option cleanly with `atom get` and `atom set`.',
      status: 'implemented',
    },
    {
      title: 'Screen reader, font scaling & regional formats',
      text: 'System font scaling grows the taskbar, panels, launcher, and Atom Settings up to 1.5× automatically; every interactive control announces itself to screen readers (`Atom.Reader`); dates, 12/24-hour clocks, week start, and °C/°F follow your locale.',
      status: 'implemented',
    },
    {
      title: 'One-line live setup, First Steps & clean uninstall',
      text: 'The installer transitions your running session into Atom right away, asks once for your city and holidays, greets you with an interactive First Steps card (`atom welcome`), supports Fedora and openSUSE package instructions, and reverts cleanly to stock KDE with `atom uninstall`.',
      status: 'implemented',
    },
    {
      title: 'Quick Settings, Network/Storage meters & bar buttons',
      text: 'Add live Network throughput and Disk Storage meters, compact Quick Settings panels, or one-click Bar Buttons (Clipboard, Customize, Settings, Overview, Room, TV Focus, Game Keeper, Voice) with automatic overflow folders on narrow screens and EDID monitor tracking.',
      status: 'implemented',
    },
    {
      title: 'Local Voice Agent & Horizon filament',
      text: 'CPU-only Parakeet TDT 0.6B v3 speech recognition (25 languages), PipeWire WebRTC echo cancellation, custom wake words, 3D-Speaker voice verification (“Stick to your voice”), follow-ups, safe per-app typing guards, Kokoro/Supertonic voices, T3 Code delegation, and fullscreen Horizon.',
      status: 'implemented',
    },
    {
      title: 'Boot, login, keyboard & generic Room lighting',
      text: 'Carry each screen’s palette into Limine, Plymouth, Plasma Login Manager (with optional controller login keyboard via `bin/boot.py login-keyboard`), supported ASUS or Razer keyboards (with one-click Razer setup), and device-agnostic smart room lights (`room.json`).',
      status: 'implemented',
    },
  ],
  releases: [
    {
      version: '2.0.0-alpha.4',
      date: '2026-12-27',
      channel: 'alpha',
      highlights: [
        'Customize (`atom customize`) replaces the Theme page and Taskbar Editor: your desktop lifts apart into live 3D layers with native settings for Atom and KDE widgets, Fonts, Sounds, Pointer, Windows, Motion, video and auto-rotating wallpapers, Day/Night looks, Find by typing, and selective per-step Undo (`Ctrl+Z`).',
        'Desktop widgets (`atom desk`) & clock faces: place multiple clocks (Quiet, Monument, Still, Orbit), Weather, Agenda, Music, System rings, and KDE widgets on the wallpaper with calm-spot placement, optional backing, and Depth behind scenery; vertical left/right taskbars, movable App Drawer, or classic open-windows taskbar.',
        'Redesigned Control Center (tall Volume and Brightness sliders, in-panel Wi-Fi password join and Bluetooth pairing, timed Do Not Disturb, HDR, VPN, Airplane mode, arrangeable switches), rich notifications (file-copy progress with Pause/Stop, inline Reply), Clipboard pins/images, Atom’s own live `Alt+Tab` cards, and floating OSD.',
        'Unified add-on ecosystem (`atom addon add` from folder, `.zip`, or GitHub URL; `atom addon new`), six built-in ready looks, wallpaper-tinted icon sets, redesigned Atom Settings start page, Atom’s keys, zero-CLI Weather & Calendar iCal setup, one-switch Game Keeper tuning, controller login/lock-screen unlock, system font scaling, screen reader support, and regional formats.',
      ],
    },
    {
      version: '2.0.0-alpha.3',
      date: '2026-12-22',
      channel: 'alpha',
      highlights: [
        'Atom’s own lock screen (`atom lockscreen monument|still|orbit`) inside Plasma’s greeter with Depth behind scenery, safety testing, and custom faces.',
        '5-place per-screen Materials (`taskbar`, `launcher`, `panels`, `windows`, `keyboard`) with live colour/frost/readability sliders, named Mixes (`atom material mix`), 4× faster frosted Liquid Glass, HDR-accurate glass, true Clear, and live Sanded Glass.',
        'Three new taskbar styles beside Islands (`Bubbles`, `Full`, `Drawer`), bar Buttons, Quick Settings, Network and Storage meters, bar layout presets, and resizable on-screen keyboard with XWayland/Steam support.',
        'OpenSSH-signed releases, 30-day rollback restoring settings and desktop layout, automatic KWin glass rebuilds after system updates, one-line live desktop install, multi-distro package instructions, and clean `atom uninstall`.',
      ],
    },
    {
      version: '2.0.0-alpha.2',
      date: '2026-12-19',
      channel: 'alpha',
      highlights: [
        'Housekeeping release: unused code and legacy screenshot helpers removed after the 2.0 taskbar cutover, and updater CI tests fixed.',
      ],
    },
    {
      version: '2.0.0-alpha.1',
      date: '2026-12-19',
      channel: 'alpha',
      highlights: [
        'Atom’s own taskbar (`com.viviatech.bar`) replaces KDE’s panel + Panel Colorizer (`plasma6-applets-panel-colorizer` can be uninstalled), with plugin bar styles and `atom bar convert --undo`.',
        'Live KWin Liquid Glass (`pkg/atom-glass`), window material underlays, calm wallpaper/material cross-fades, Game Keeper integration, and Alpha-only release track while 2.0 matures.',
      ],
    },
  ],
  install: [
    {
      id: 'quick',
      label: 'One-line install',
      intro:
        'Verifies the OpenSSH release signature before running, checks KDE Plasma 6.8 on Wayland, installs missing packages with one prompt, builds native modules (`atom-native`, `atom-glass`, `atom-settings`, `atom-pad-im`), and switches your live session into Atom right away.',
      steps: [
        { title: 'Run the installer', commands: [`curl -fsSL ${INSTALL_URL} | sh`] },
        {
          title: 'Confirm weather & holidays',
          text: 'Press Enter to accept your timezone’s city and country (changeable any time in Atom Settings › Weather & calendar). Your desktop switches to Atom immediately with a First Steps card.',
        },
        {
          title: 'Log out and back in',
          text: 'Completes the live `atom_glass` KWin effect, window borders, and optional login/boot theming. Run `atom customize` anytime to make the desktop yours, or `atom uninstall` to restore stock KDE.',
        },
      ],
    },
    {
      id: 'manual',
      label: 'Inspect first',
      intro: 'Clone, preview every change with a dry run, then install. Safe to re-run and resumes where it left off; root commands are printed for you.',
      steps: [
        { title: 'Clone the repository', commands: [`git clone ${REPO}.git`, 'cd atom-desktop'] },
        { title: 'Preview, then install', commands: ['./rice.py install --dry-run', './rice.py install'] },
        { title: 'Apply to the running session & verify', commands: ['./rice.py first-run', 'atom doctor'] },
        {
          title: 'Developer clones & Customize CLI',
          text: 'Any branch other than `atom-release` is left untouched by auto-updates. Run `atom customize` to open the layered studio, `atom addon` to manage add-ons, or `atom uninstall --dry-run` to preview full removal.',
        },
      ],
    },
  ],
  requirements: [
    { label: 'Desktop', items: ['KDE Plasma 6.8', 'Wayland session'] },
    {
      label: 'Required packages',
      items: ['Python 3 (Pillow, numpy, dbus-python, PyGObject)', 'ImageMagick, git & OpenSSH (verifies release signatures)'],
    },
    {
      label: 'Native builds (no root)',
      items: [
        'CMake, Ninja, extra-cmake-modules & C++20/23 compiler',
        'qt6-declarative, vulkan-headers, libdbusmenu-lxqt, libpipewire & libplasma',
        'KWin 6 & KF6 kcmutils dev headers (for `atom-glass` & `atom-settings`)',
      ],
    },
    {
      label: 'Optional',
      items: [
        'Krohnkite (auto-tiling), Darkly & Klassy (translucent app chrome & rounded gradient borders)',
        'ffmpeg (silent video wallpapers)',
        'Steam & `/dev/uinput` (Game Keeper tuning, in-game menu & controller OSK on desktop/lock/login)',
        'Limine, Plymouth & Plasma Login Manager (boot & login theming)',
        'python-icalendar & python-recurring-ical-events (Google/Outlook/iCloud/Proton/Nextcloud calendars)',
        'Claude Code, Gemini CLI or T3 Code (AI usage & local Voice Agent add-ons)',
      ],
    },
  ],
  tested: [
    'Daily-driven on CachyOS (Arch) with KDE Plasma 6.8 on Wayland across a laptop, external desktop monitors, and a living-room TV.',
    'Verified by 1,260+ automated tests (1,195+ Python & QML unit tests plus 67 isolated nested-KWin shell suites) and 20+ simulated multi-monitor rigs.',
  ],
  limitations: [
    'Alpha-only for now: Atom Desktop changes daily while 2.0 matures, so Beta and Stable channels stay empty until it is polished.',
    'Wayland only (no X11 support), targeting KDE Plasma 6.8.',
    'Arch family (Arch, CachyOS, EndeavourOS, Manjaro) installs packages automatically; Fedora and openSUSE Tumbleweed print exact package commands (without Klassy/Darkly/better-blur); Debian and Ubuntu await Plasma 6.8.',
    'Keyboard lighting requires an ASUS laptop (`asusd`) or supported Razer keyboard.',
  ],
  troubleshooting: [
    {
      q: 'Something looks off after install or update',
      a: 'Run `atom doctor` (shown beside this list) or open Health inside Atom Manager to verify KWin `atom_glass`, bar containers, signed releases, and dependencies.',
    },
    {
      q: 'Undo a customization or a broken add-on',
      a: 'Press `Ctrl+Z` (or run `atom undo`) to reverse any look or widget change, or open Customize › Changes to undo a single step alone. If a third-party add-on misbehaves, Atom disables it automatically — or turn them all off from a terminal.',
      command: 'atom addon off --all',
    },
    {
      q: 'Return to stock KDE Plasma',
      a: 'Atom records every external change it makes. Run `atom uninstall --dry-run` to inspect every step, then `atom uninstall` to restore KDE’s panels, shortcuts, theme, and effects (your wallpapers are never touched; add `--purge` to delete saved Atom settings).',
      command: 'atom uninstall --dry-run',
    },
    {
      q: 'Desktop didn’t return after an update, or I want the previous version back',
      a: 'Failed startups roll back automatically; within 30 days you can also click “Go back…” in Atom Manager or run `atom update rollback` to restore both code and your previous settings and desktop layout.',
      command: 'atom update rollback',
    },
    {
      q: 'Atom Manager says my channel is empty',
      a: 'Atom 2.0 currently ships on Alpha only while evolving daily. Switch your channel to Alpha to receive signed updates.',
      command: 'atom update channel alpha',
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
    { label: 'Add-ons guide', href: `${REPO}/blob/main/docs/ADDONS.md`, track: 'outbound_github' },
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
    text: 'Try 2.0.0-alpha.4 on KDE Plasma 6.8 in a minute, or reach out to the ViVia team.',
  },
  schema: {
    applicationCategory: 'DesktopEnhancementApplication',
    operatingSystem: 'Linux (KDE Plasma 6.8, Wayland)',
    license: 'https://www.gnu.org/licenses/gpl-3.0.html',
    codeRepository: REPO,
  },
};

export default project;
