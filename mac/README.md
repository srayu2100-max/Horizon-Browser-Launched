# Talio for Mac

The Talio App Launcher as a Mac app, built with Electron. It uses the launcher page in `../index.html`, so changes made there are included the next time you build.

## Build it

You need [Node.js](https://nodejs.org) 22 or later. Run these on a Mac, from this `mac` folder:

```sh
npm install
npm start        # try the app
npm run build    # create Talio.app
```

The app is written to `dist/Talio-darwin-universal`. It is one universal app that runs on both Apple Silicon and Intel Macs, with macOS 13 or later.

The app is not registered with Apple, so other Macs block it the first time. Go to System Settings > Privacy & Security and click **Open Anyway**. Removing that warning needs an Apple Developer account.

## Differences from the web version

- The built-in browser is a real browser view, so sites that refuse to load inside another page can open.
- Clearing cookies and cache really clears them.
- The InPrivate option is removed, because all tabs share one session.
- Styles and fonts are bundled, so the launcher opens without internet.

The VPN, app installs and updates are still simulated. See the [main README](../README.md).

## Files

| File | Purpose |
| --- | --- |
| `main.js` | App window, menus and security rules |
| `preload.js` | Lets the page clear browsing data, and nothing else |
| `build-page.js` | Turns `../index.html` into the app's page |
| `src/` | Address bar and tab syncing, and the style source |
| `pack.mjs` | Creates the universal Mac app |
| `build/icon.icns` | App icon |
