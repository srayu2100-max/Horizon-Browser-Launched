# Talio App Launcher

A browser-based launcher for the Talio Enterprise Suite. It is a single HTML page with an app grid, the Aegis app folder, a built-in browser view and a settings screen.

## Run it

Open `index.html` in a web browser. There is nothing to install or build. An internet connection is needed because the page loads Tailwind CSS and the Inter font from the web.

## Mac app

The source for the Mac version is in [`mac`](mac), with build steps in its [README](mac/README.md).

## What works

- Searching and filtering apps, and locking the launcher controls
- Opening the Aegis folder and seeing the 10 apps in it
- Opening websites in the built-in browser view, with tabs, favorites and history (some sites block being shown inside another page)
- Choosing whether web apps open in the built-in browser or in a new browser tab
- Saving setup notes, favorites, history and preferences in this browser's local storage

## What is simulated

This is a prototype. These parts change what is on screen but do nothing behind it:

- **Company VPN (labelled "Demo" in the app):** no tunnel is created and traffic is not encrypted or rerouted. The IP address shown is a sample.
- **App installs and updates**, including launcher updates and update checks
- **"Open" buttons** for every app except Enterprise Suite, including the apps in the Aegis folder
- **Sign-in:** the login screen is turned off, and its code does not check passwords. Do not use it to protect anything.
- **In the web version only:** downloads, clearing cookies and cache, and most options in the browser settings. The [Mac app](mac) has a full browser where these work.

## Passwords and secrets

The launcher does not store passwords. Do not put API keys, passwords or other secrets in the setup notes, because local storage is not encrypted.

## License

MIT. See [LICENSE](LICENSE).
