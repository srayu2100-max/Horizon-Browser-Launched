# Horizon Browser for Mac and Windows

Horizon Browser, the Talio app launcher and browser, as an app for Mac and Windows, built with Electron from the same source. This page speaks of the Mac; what is different on Windows is under [Windows](#windows). It uses the launcher page in `../index.html`, so changes made there are included the next time you build.

## Build it

You need [Node.js](https://nodejs.org) 22 or later. Run these on a Mac, from this `mac` folder:

```sh
npm install
npm start        # try the app
npm run build    # create Horizon Browser.app
```

The app is written to `dist/Horizon Browser-darwin-universal`. It is one universal app that runs on both Apple Silicon and Intel Macs, with macOS 13 or later.

The app is not registered with Apple, so other Macs block it the first time. Go to System Settings > Privacy & Security and click **Open Anyway**. Removing that warning needs an Apple Developer account.

## The installer

Publishing a release on GitHub builds `Horizon-Browser-Mac.dmg` on a Mac, installs it there to see that the app opens, and attaches it to the release if it is not there yet (`.github/workflows/mac.yml`). The release tag must match the version in `package.json`, such as `v2.0.0`. The installer window is set in `installer/settings.py`.

## Windows

`npm run build:win` makes `dist/Horizon-Browser-Windows-Setup.exe`, on Linux, Windows or a Mac. It needs [NSIS 3](https://nsis.sourceforge.io) (`makensis`; on Linux `apt install nsis`, on a Mac `brew install makensis`). Publishing a release builds it too, tries it on a real Windows and attaches it to the release, next to the Mac installer (`.github/workflows/windows.yml`).

- For Windows 10 and 11, 64-bit. Windows 11 on ARM runs it as well
- It installs for one person, in `%LOCALAPPDATA%\Programs\Horizon Browser`, without an administrator. The installer is `installer/windows.nsi`
- It is not signed with a code signing certificate, so Windows says "Windows protected your PC" the first time: **More info**, then **Run anyway**
- **Updates** work as on the Mac: the new installer is downloaded and checked, and runs without questions after Horizon has closed. If it cannot finish, the version from before stays
- **Default browser:** Windows lets only the person choose it, so the button opens Windows' own Settings
- **Passwords and cookies** are encrypted with a key of the Windows account. There is no Touch ID, so Horizon asks for the Talio password
- **Other apps:** most Aegis apps and Pulse are installed, updated and removed with their own Windows installers. Chrono is a zip file in Downloads. LinkCore has no Windows version yet
- **Sharing the screen** shows a list of screens and windows to choose from
- Shortcuts use Ctrl for ⌘, Alt for ⌥ and Shift for ⇧. The Alt key shows the menu
- Texts that differ on Windows are in `WINDOWS` in `words.js`; in every other text "Mac" becomes "PC"

## The browser

The Mac app has its own full browser in place of the web version's preview.

- **Tabs:** groups, pinning, muting, drag to reorder, search, reopen closed, vertical tabs, sleeping tabs, and tabs restored when you restart. Talio Enterprise is the first page
- **Split view and workspaces**
- **Address bar:** search or type an address, with suggestions from your tabs, favorites and history (they stay on your Mac)
- **Favorites:** bar, folders, reading list, and import or export with Chrome and Edge
- **History and downloads:** pause, resume and cancel downloads
- **Page tools:** find, zoom per site, reading mode, read aloud, translate, screenshots, save as PDF, print, picture-in-picture, page source and developer tools
- **Privacy:** private windows, ad and tracker blocking, permission questions for each site, and clearing cookies and cache
- **Passwords:** save, fill, generate, and import from Chrome or Edge
- **Get an app:** LinkCore (was NetConfig), Pulse (was T-Play) and Chrono (was Talio Time) are downloaded from Horizon's own release page (tags like `pulse-v0.7.0`; the workflow *Release an app* in Essentials-Space puts them there), with a progress bar, checked against the checksum GitHub publishes, and put in Applications by Horizon (`apps.js`). An installed app is found by its bundle id, wherever it is, and its card shows **Update** when a newer version is out. Horizon looks every 6 hours, or at once with Settings > Check for updates. If it cannot install an app, it opens the disk image instead. **Remove from this Mac** (the ⋯ on a card, or Settings) moves an app to the Trash and keeps its settings
- **New tab page:** clock, greeting, search and app buttons, with a morning scene from 05:00 and an evening scene from 18:00
- **Updates:** Horizon looks for a new release on GitHub when it starts and every 3 hours, downloads it in the background and checks it. The new version is put in place when Horizon closes, or at once with Restart. Settings has a switch and a button for it
- **Your modules:** after sign-in the Apps page shows only the Talio modules the person's role allows, for hotels, businesses or Developers. One click opens a module in a tab of its own, which stays until the person closes it; clicking the module again goes back to that tab. Each new tab takes over Talio's sign-in from the first one, and they keep each other's key up to date (`guest.js`). Signing out closes them all.
- **Every page of Talio:** *All pages* on the Apps page lists each page of each module the person's role allows, and the search there and the address bar find them by name or by what they are for. One click opens that page. The number on *My modules* is what waits in the person's Talio inbox. Talio answers these questions itself (`src/suite/horizon.ts` in Talio Enterprise Suite) and checks the role again before a page opens; with an older Talio only the modules are shown
- **Sign-in first:** every time Horizon is opened it asks for a Talio account on its own sign-in page, in English, Lao, Thai, French or Chinese. Talio Enterprise's sign-in runs behind that page and does all the checking, so its rules, codes and activity log apply, and Talio Enterprise is then already open. Steps that only Talio Enterprise has (a first password, setting up an authenticator, passkeys) are shown from its own page. Horizon asks again after signing out, after 20 minutes without using the Mac, and when all windows are closed
- **Without internet:** for 7 days after signing in with internet on this Mac, the same username and password open the launcher offline. Company data still needs internet; installed Aegis apps do not
- **The menu under the name:** change password, passkeys, company sign-in, language, switch role, Settings and sign out. The first three and the role open Talio Enterprise's own windows, and show only what Talio offers that person
- **Aegis apps:** Quill (was WordCraft), Sumbook (GridCraft), Stage (DeckCraft), PDF (PdfCraft), Blueprint (DiagramCraft) and Netprint (NetCraft) are installed and updated from the releases of the public [DeskSpace](https://github.com/srayu2100-max/DeskSpace) project (files named like `WordCraft-1.0.0-Mac-Universal.zip` or `Quill-1.0.0-Mac-Universal.zip`, checked against GitHub's checksum). They are not on Talio Enterprise's website any more. One that is open is asked to quit before its update, and it asks about unsaved work itself
- **Courier**, the email app on the Aegis page, comes from the DeskSpace releases like the others (`Courier-1.0.0-Mac-Universal.zip`), with a version of its own: Horizon sees an update only when that number goes up. It is not told to quit for an update, because it doesn't ask about a message somebody is still writing; the person closes it.
- **Fast downloads:** files over 8 MB come over up to 8 connections at once when the server can send parts, go on after the internet was gone or Horizon was closed, and can start later. *Leave room for others* uses 2 connections and less speed. Behind a proxy the usual download is used
- **Switch Role:** the roles that Talio Enterprise offers the person are listed in Horizon's own menu, and the chosen one is pressed in the Talio page that waits out of sight
- **A Talio page kept ready:** Talio's page is large and starts from nothing in every tab, so one signed-in page waits out of sight, in the right role, and the next module opens in it at once. After that another one is made ready. It is dropped at sign-out and when the role changes
- **Other apps:** Aegis is for everyone. A Developer (who runs Talio for every hotel and business) sees every app. For anybody else, LinkCore, Pulse, Nova and Chrono are shown only where the hotel or company has a licence for them, as Talio's start page tells (`data-desktop-apps`); an app that is already on the Mac stays in Settings, where it can be updated or removed
- **Log:** what is pressed in Horizon, what it did and what went wrong, one text file a day in `Horizon Log` in the home folder, for 30 days. It stays on the Mac and can be turned off. Websites, searches, typed text, names, passwords and private windows are never in it. Settings › Problem log and the Help menu open the folder and save a report
- **First page:** the new tab page, with the person's earlier tabs if there were any. Talio Enterprise waits out of sight after sign-in and opens from its tile, or with a module
- **Settings:** theme, search engine, startup, and default browser

Not included: extensions and sync. A website can get your location only if you allow it.

## Security

- Websites run in a sandbox with no access to the launcher or the Mac.
- The built app cannot be used to run other scripts, does not start with a debugging option, and has the hardened runtime, so other programs cannot put code into it.
- Who is signed in is asked from Talio's sign-in server (`identity.js`), never taken from the page, because a page can be edited in Developer Tools.
- Cookies are encrypted with a key in the Mac's Keychain. macOS may ask you to allow this, and asks again after installing a new build until the app has an Apple Developer signature.
- The app will not start if its own files were changed.
- Suspected dangerous sites are stopped before they load. The app comes with a first list, downloads newer ones daily and checks them on the Mac, so visited addresses are not sent anywhere.
- Sites without encryption open only after the person agrees, and risky downloads ask before they open.
- Passwords are encrypted with a key in the Keychain and filled only on the site they were saved for, after Touch ID. On a Mac without Touch ID, Horizon asks for the Talio password (5 wrong tries: wait 15 minutes). After a sign-in without a password (a passkey), macOS is asked; if it cannot confirm the person, saved passwords stay closed.
- For sign-in without internet, the Mac keeps a one-way check of the password (scrypt), encrypted with a key in the Keychain, never the password itself. After 5 wrong tries it waits 15 minutes. An account that is closed in Talio Enterprise can still sign in offline until the 7 days end. It opens no company data, but it does open the passwords that person saved on this Mac. Turn this off in Settings where that is not acceptable.
- **Languages:** English, Lao, Thai, French and Chinese, chosen on the sign-in page or in Settings > General. Every text is one line in `words.js`; correct a translation there. Text from websites and people is marked `raw` in the code and is never translated.
- **Settings** is one page for the launcher and the browser (`settingsPage` in `src/browser.js`), with a search field.
- Each person who signs in has their own saved passwords, favorites, history, site permissions and download list. When somebody else signs in, website sign-ins and the cache of the person before are cleared, and their windows are closed.
- Signing out also closes windows that websites opened. Closing a tab, a window or Horizon asks first when a page has unfinished work (not at the 15-minute sign-out).
- A site with a bad certificate is blocked. Only for a private IP address or a name such as `printer.local` can the person open it anyway, for that one certificate and until Horizon is closed.
- Horizon signs out after 15 minutes without anybody at the Mac (time asleep counts), with a warning one minute before. This also closes Talio Enterprise.
- With the lock on, Horizon locks after 15 minutes without use, and when the Mac sleeps or locks (Touch ID or the Talio password opens it).
- A website can open at most 4 windows or tabs in 10 seconds. A small window starts its title with the real address, and a site that fills the screen is named.

This lowers risk but does not make the app safe against everything. It is not antivirus software, and it has not had an independent security review. Do not connect payroll or HR data before sign-in, staff roles and that review are in place.

- Version 2.0.0 has a new name, so it starts with a new, empty profile. Favorites, saved passwords and settings from the earlier Talio app are not carried over. Export favorites first if you need them.

**Keep it updated.** Installed copies update themselves from the GitHub releases, but Chromium's security fixes come only with a new release. Dependabot opens a pull request when Electron has a new version. By hand: run `npm audit`, then `npm install electron@latest --save-dev --save-exact` regularly and build again.

## Secure tunnel (Cloudflare)

Settings > Safety and privacy > **Secure tunnel (Cloudflare)**. macOS lets only an app with Apple's permission make a tunnel, so the tunnel is made by Cloudflare's own app and covers the whole Mac. Horizon checks that the app is signed by Cloudflare, turns it on and off with `warp-cli`, and says "On" only when Cloudflare's network confirms it (`tunnel.js`).

1. Install the [Cloudflare One Client](https://developers.cloudflare.com/cloudflare-one/team-and-resources/devices/cloudflare-one-client/download/) (also called WARP).
2. For a company tunnel: make a Zero Trust team in Cloudflare and decide [who may join](https://developers.cloudflare.com/cloudflare-one/team-and-resources/devices/cloudflare-one-client/deployment/device-enrollment/). Type the team name in Horizon. Without a team, set the app up once by itself.
3. Press **Connect**.

The tunnel encrypts traffic between the Mac and Cloudflare. To reach servers inside a hotel or office, a connector (`cloudflared`) has to run there too.

## Signing updates

Horizon can require the owner's signature on every update, so that a stolen GitHub account is not enough to send people a false version. It starts when `update-key.pem` is in this folder. Until then, every release on GitHub is trusted.

1. Once, on your own Mac: `node tools/update-key.mjs new`. Keep the secret key and its passphrase away from GitHub, with a copy in a safe place. If it is lost, installed Horizons cannot update any more and people have to install by hand.
2. Commit `update-key.pem` and release that version. Copies older than it still update without a signature.
3. For each release after that: wait until GitHub has added the installer, download it, run `node tools/update-key.mjs sign <file>` (once for the Mac file and once for the Windows file), compare the number with the build log, and add the `.sig` file to the release. Without it, Horizon does not offer the update.

For a signature by Apple, put the name of a Developer ID certificate in `HORIZON_SIGN_ID` before `npm run build`. Then the warning at the first start goes away after the app is also notarized by Apple.

## Files

| File | Purpose |
| --- | --- |
| `main.js` | Windows, menus, downloads, permissions and security rules |
| `preload.js` | The fixed list of requests the launcher page can make. Websites never get it |
| `links.js` | `taliohorizon://`, the address Talio's website uses to open Horizon. It opens Talio Enterprise and nothing else |
| `guest.js` | Finds and fills login fields. Websites cannot see or call it |
| `vault.js` | Saved passwords |
| `identity.js` | Asks Talio's server who signed in |
| `near.js`, `switches.js` | What counts as the own network, and start options that are refused |
| `windows.js` | What only Windows needs: other apps, links and files |
| `installer/windows.nsi` | The Windows installer |
| `tunnel.js` | Cloudflare's secure tunnel |
| `signature.js`, `tools/update-key.mjs` | The owner's signature on updates |
| `updates.js` | Horizon's own updates |
| `src/signin.js` | Horizon's sign-in page. `guest.js` works Talio Enterprise's sign-in form for it, so changes to that form's ids need a change there |
| `src/modules.js` | The Apps page after sign-in: the Talio modules the person's role allows. `guest.js` reads them from Talio Enterprise's start page and opens one by pressing that page's own buttons, so Talio's roles always decide. Changes to that page's ids need a change there |
| `fast.js` | Downloads a file in parts, over several connections |
| `src/downloads.js` | The downloads panel and page |
| `offline.js` | Sign-in without internet |
| `apps.js` | Downloads the other Talio apps and checks them |
| `safety.js`, `safety-worker.js`, `safety-hash.js` | Dangerous-site, ad and tracker lists |
| `trackers.json` | Trackers blocked before the first list download |
| `build-page.js` | Turns `../index.html` into the app's page |
| `build-web.js` | Puts the styles into `../index.html` |
| `build-lists.mjs` | Puts a first list of dangerous sites into the app |
| `tests/security.test.js` | `npm test`: the security rules |
| `src/` | The browser (`browser.js`, `browser.css`) and the style source |
| `pack.mjs` | Creates the universal Mac app, or with `--win` the Windows installer |
| `harden.mjs` | Turns off developer switches, turns on cookie encryption and tamper checks, and removes unused languages |
| `build/icon.icns`, `build/icon.ico` | App icon |

## Lists used

Downloaded by the app from their own sites, not stored in this repository. The first two also come with the built app.

- [Phishing.Database](https://github.com/Phishing-Database/Phishing.Database) and [PhishDestroy](https://github.com/phishdestroy/destroylist), MIT License
- EasyList and EasyPrivacy by [the EasyList authors](https://easylist.to/), GPLv3 or CC BY-SA 3.0
