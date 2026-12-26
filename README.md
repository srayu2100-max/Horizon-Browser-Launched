# Horizon Browser

The app launcher and browser for the Talio Enterprise Suite. This page is the web version; the Mac app is in `mac`. It is a single HTML page with an app list, the Aegis page, a built-in browser view and a settings screen.

## Run it

Open `index.html` in a web browser. There is nothing to install or build. An internet connection is needed because the page loads Tailwind CSS and the Inter font from the web.

## Mac app

The source for the Mac version is in [`mac`](mac), with build steps in its [README](mac/README.md).

## What works

- Searching apps
- Opening the Aegis page: 7 apps, with search, an online look and an offline (night) look
- Opening the real apps (see below)
- Signing in on Talio Enterprise's own page. The Mac app asks for this before it opens; the web version cannot check it, so it opens without signing in
- Opening websites in the built-in browser view, with tabs, favorites and history (some sites block being shown inside another page)
- Choosing whether web apps open in the built-in browser or in a new browser tab
- Saving setup notes, favorites, history and preferences in this browser's local storage

## The apps

| Card | Opens |
| --- | --- |
| Enterprise Suite | Talio Enterprise |
| Mesh | LinkCore (was NetConfig): the Mac app if it is installed, or its download page |
| Nova | The T-Assistance console |
| Aegis | Talio Secure Office. The Mac app goes straight to the chosen app after sign-in; the web version opens Talio Enterprise. Without internet, the Mac app opens WordCraft, GridCraft, DeckCraft and PdfCraft if they were saved with **Use offline** |
| Pulse | T-Play: the Mac app if it is installed, or its download page |
| Chrono | Talio Time Interface, on the computer where it runs (port 8765) |

## What is simulated

This is a prototype. These parts change what is on screen but do nothing behind it:

- **Company VPN (labelled "Demo" in the app):** no tunnel is created and traffic is not encrypted or rerouted. The IP address shown is a sample.
- **Launcher updates and update checks**
- **In the web version only:** downloads, clearing cookies and cache, and most options in the browser settings. The [Mac app](mac) has a full browser where these work.

## Passwords and secrets

The launcher does not store passwords. Do not put API keys, passwords or other secrets in the setup notes, because local storage is not encrypted.

## License

MIT. See [LICENSE](LICENSE).
