# Horizon Browser

The app launcher and browser for the Talio Enterprise Suite. This page is the web version; the app for Mac and Windows is in `mac`. It is a single HTML page with an app list, the Aegis page, a built-in browser view and a settings screen.

## Run it

Open `index.html` in a web browser. There is nothing to install or build. Without internet only the Inter font is missing.

The page runs no code from other servers. Its Tailwind styles are inside it, so after changing classes run `npm ci && npm run web` in the `mac` folder.

## Mac and Windows app

Both are made from the source in [`mac`](mac), with build steps in its [README](mac/README.md). Each [release](https://github.com/srayu2100-max/Horizon-Browser-Launched/releases) has two installers:

- **Mac:** `Horizon-Browser-Mac.dmg`, one app for Apple Silicon and Intel, macOS 13 or later
- **Windows:** `Horizon-Browser-Windows-Setup.exe`, Windows 10 or 11, 64-bit

## What works

- Searching apps
- Opening the Aegis page: 7 apps, with search, a day look and a night look without internet
- Opening the real apps (see below)
- Signing in on Talio Enterprise's own page. The Mac app asks for this before it opens; the web version cannot check it, so it opens without signing in
- Opening websites in the built-in browser view, with tabs, favorites and history (some sites block being shown inside another page)
- Choosing whether web apps open in the built-in browser or in a new browser tab
- Saving setup notes, favorites, history and preferences in this browser's local storage

## The apps

| Card | Opens |
| --- | --- |
| Enterprise Suite | Talio Enterprise |
| LinkCore | Was NetConfig: the Mac app if it is installed, or its download page |
| Nova | The T-Assistance console |
| Aegis | Talio Secure Office. The Mac app installs and updates its seven apps, which then open without internet |
| Pulse | Was T-Play: the Mac app if it is installed, or its download page |
| Chrono | Talio Time Interface, on the computer where it runs (port 8765) |

## Where the apps' code is

| Repository | Apps |
| --- | --- |
| [Essentials-Space](https://github.com/srayu2100-max/Essentials-Space) | LinkCore, Nova, Pulse, Chrono |
| [DeskSpace](https://github.com/srayu2100-max/DeskSpace) | Aegis: Quill, Sumbook, Stage, PDF, Blueprint, Netprint, Courier |
| [APP-Space](https://github.com/srayu2100-max/APP-Space) | Phone apps: Talio HR Secure, Talio eKYC |

Essentials-Space and APP-Space are private. The installers of LinkCore, Pulse and Chrono are on [this repository's releases](https://github.com/srayu2100-max/Horizon-Browser-Launched/releases), with tags like `pulse-v0.7.0`; those of Horizon itself have tags like `v2.12.2`. The Aegis apps come from the releases of DeskSpace.

## What is simulated

This is a prototype. These parts change what is on screen but do nothing behind it:

- **Launcher updates and update checks** (in the web version)
- **In the web version only:** downloads, clearing cookies and cache, and most options in the browser settings. The [Mac app](mac) has a full browser where these work.

## Secure tunnel (VPN)

The Mac app turns Cloudflare's own tunnel on and off: see [its README](mac/README.md#secure-tunnel-cloudflare). A web page cannot do that, so the web version only says so.

## Passwords and secrets

The launcher does not store passwords. Do not put API keys, passwords or other secrets in the setup notes, because local storage is not encrypted.

## License

© 2026 Talio Enterprise Suite. All rights reserved. See [LICENSE](LICENSE).
