---
title: Introducing Atom Plasma
description: A KDE Plasma 6 desktop that themes itself from your wallpaper, on every screen you plug in. What it does today, how it ships, and what it needs.
category: projects
date: 2026-11-27
featured: true
projects: [atom]
resources:
  - label: Atom Desktop on GitHub
    href: https://github.com/ViviaTech/atom-desktop
  - label: Full changelog
    href: https://github.com/ViviaTech/atom-desktop/blob/main/CHANGELOG.md
  - label: Architecture notes
    href: https://github.com/ViviaTech/atom-desktop/blob/main/docs/ARCHITECTURE.md
cover: ../../assets/projects/atom/desks/dunes.jpg
coverAlt: Atom Desktop on sand dunes at sunrise, with glass islands along the bottom edge
---

*Update, December 2026: Atom Plasma is now [Atom Desktop](/atom/), a desktop shell built on KDE Plasma. It outgrew the customization layer this post introduces: today it also replaces the bar, launcher, notifications and System Settings.*

A Linux desktop can look like anything. Getting it to look like *one thing* is the hard part. Colors, panels, window borders, the terminal, the editor, the browser and the login screen are all themed in different places, and the result tends to come apart the moment you change the wallpaper or plug in another monitor.

Atom Plasma is our answer to that. It is a complete customization layer for KDE Plasma 6 (in Linux circles, a *rice*) where the wallpaper is the starting point and everything else follows it.

## The wallpaper decides

Every screen gets its own wallpaper, and Atom builds a palette from each one. The analysis runs in OKLab, a color space designed around how people perceive color, and offers five moods per picture. That palette is then applied across the desktop: the color scheme, the Plasma Style, window borders, terminals, VS Code, the Zen browser, the login screen and, on supported ASUS and Razer laptops, the keyboard lighting.

Change the wallpaper and the whole desk changes with it. Save a combination you like as a look and bring it back later.

## Built for whatever is plugged in

Most themes assume one screen. Atom assumes nothing. A small service sleeps until KWin or the kernel reports a display change, then gives each new screen the main screen's wallpaper, a desk clock and a bar. Monitors are recognized by their EDID (maker, model and serial), not by the port they happen to be plugged into, so a monitor keeps its colors and size when it moves.

Interface size is worked out per screen from pixel density and viewing distance, so text looks the same size whether it sits on a laptop panel or a 4K monitor. Odd arrangements, like overlapping screens, are flagged with a one-click fix.

## Its own shell

Atom replaces several parts of Plasma with its own:

- **Glass islands** instead of a traditional panel. They show on the screen you are using and fuse into a docked bar when a window is maximized.
- **One morphing sheet** per screen that grows out of whichever island you clicked and glides between them.
- **Two launchers**: *Atom's*, which arranges apps as rings around a glass core, and *Simplified*, a row-based layout. Both share a Theme page where wallpapers, colors, saved looks and sizes live on one screen.
- **Finder**, a search that replaces KRunner, and **Atom Manager**, which handles updates, health checks and bug-report details.
- **Controller support** with an on-screen keyboard, so the desktop can be used from the couch.

## Seven materials, one of them physics

The islands, popups and launcher backdrop share seven surface materials. Most are carefully tuned gradients, grain and blur. One, *Liquid glass*, is a single-pass GPU shader that refracts the screen behind it using Snell's law, splits color slightly the way real glass does (Cauchy dispersion) and adds Fresnel highlights. Because it works from cached screen textures, it costs nothing while the desktop is idle.

## How it ships

Releases are versioned git tags on three channels: stable, beta and alpha. Updates come through Atom Manager. Before updating it keeps your current build as a backup branch, installs what the new version needs, rebuilds the compiled parts and restarts the shell. If the desktop does not come back, it rolls itself back.

Under the hood, the theme engine is Python, the shell is QML with a small C++ module, and window behavior is handled by KWin scripts and effects. The engine is covered by golden-output tests and more than twenty simulated display layouts, and shell changes are tested in nested KWin sessions before they reach a real desktop.

## What it needs, honestly

Atom Plasma targets **KDE Plasma 6.8 on Wayland**. It is developed and used daily on CachyOS, an Arch-based distribution, and that is the configuration we have tested. On other distributions the installer lists the packages you need instead of installing them. X11 sessions are not supported, and a few features depend on specific hardware, such as keyboard lighting on ASUS and Razer laptops.

The current release is 1.1.2, published on 25 November 2026. It is free and open source under the GPL-3.0 license.
