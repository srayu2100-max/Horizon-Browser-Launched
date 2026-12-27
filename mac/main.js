const { app, BrowserWindow, ClipboardItem, Menu, clipboard, desktopCapturer, dialog, ipcMain, nativeTheme, net, powerMonitor, protocol, session, shell, systemPreferences, webContents } = require('electron');
const crypto = require('crypto');
const words = require('./words.js'), { tr } = words;
const fs = require('fs');
const path = require('path');
const { execFile } = require('child_process');
const safety = require('./safety.js');
const vault = require('./vault.js');
const offline = require('./offline.js');
const fast = require('./fast.js');
const talioApps = require('./apps.js');
const updates = require('./updates.js');
const log = require('./log.js');
const { isLocal } = require('./near.js');
const { whoIs } = require('./identity.js');
const tunnel = require('./tunnel.js');
const windowsOs = require('./windows.js');

// Another program may not start Horizon with a debugger or with its protection off
const badStart = app.isPackaged ? require('./switches.js').refused((name) => app.commandLine.hasSwitch(name)) : [];
const { toSuite } = require('./links.js');
if (badStart.length) { console.error(`Horizon does not start with: ${badStart.join(', ')}`); process.exit(1); }
const isMac = process.platform === 'darwin', isWin = process.platform === 'win32';
// Windows starts a program again for every link. The Horizon that is open takes it over (second-instance, below) and this one stops
if (isWin && !app.requestSingleInstanceLock()) process.exit(0);

const PARTITION = 'persist:orbit';
const LAUNCHER = 'talio-app://launcher/';
const isWeb = (url) => /^https?:\/\//i.test(url);
const windows = new Map(); // webContents id -> { win, partition, isPrivate }
const prefs = { theme: 'system', trackers: true, ads: true, safe: true, secure: true, lock: 15, passwords: true, gpc: true, askDownload: false, offline: true, autoUpdate: true, shareSpeed: false, log: true };
const SUITE = 'https://talioenterprisesuite.cloud';
const COPYRIGHT = `\u00a9 ${Math.max(2026, new Date().getFullYear())} Talio Enterprise Suite. All rights reserved.`; // as on its website
let privateCount = 0;
let pendingUrls = [];

// The launcher has its own address instead of file://, so no file on the Mac shares its data
protocol.registerSchemesAsPrivileged([{ scheme: 'talio-app', privileges: { standard: true, secure: true } }]);
const PAGE_TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
function serveLauncher(request) {
    const url = new URL(request.url), name = url.pathname.slice(1) || 'index.html', type = PAGE_TYPES[path.extname(name)];
    if (url.host !== 'launcher' || !type || !/^[a-z0-9-]+\.[a-z0-9]+$/.test(name)) return new Response('Not found', { status: 404 });
    return fs.promises.readFile(path.join(__dirname, 'app', name)).then(
        (body) => new Response(body, { headers: { 'Content-Type': type, 'X-Content-Type-Options': 'nosniff' } }),
        () => new Response('Not found', { status: 404 }));
}

// ---------- small JSON files in the app's data folder ----------
const dataFile = (name) => path.join(app.getPath('userData'), name);
function readJson(name, fallback) {
    try { return JSON.parse(fs.readFileSync(dataFile(name), 'utf8')); } catch { return fallback; }
}
function writeJson(name, value) {
    try { fs.writeFileSync(dataFile(name), JSON.stringify(value), { mode: 0o600 }); } catch { /* disk full or read-only */ }
}

// ---------- each person has their own passwords, site permissions and download list ----------
let people = { last: '', owner: '' }; // owner: the person whose files were there before Horizon kept them apart
const fileOf = (name, user) => !user || user === people.owner ? name : name.replace(/(\.\w+)$/, `-${crypto.createHash('sha256').update(user).digest('hex').slice(0, 16)}$1`);
function openFilesOf(user) {
    vault.start(dataFile(fileOf('passwords.bin', user))); waitingLogins.clear(); unlockedUntil = 0;
    permissions = readJson(fileOf('permissions.json', user), {});
    downloads.clear(); for (const d of readJson(fileOf('downloads.json', user), [])) downloads.set(d.id, { ...d, state: d.state === 'progressing' ? 'interrupted' : d.state, paused: false });
}
async function switchPerson(user) { // somebody else signs in: nothing of the person before may be left open
    for (const entry of [...windows.values()]) if (entry.kind !== 'main') entry.win.destroy();
    for (const c of webContents.getAllWebContents()) if (c.getType() === 'webview' && normalOrigin(c.getURL()) !== SUITE) c.loadURL('about:blank').catch(() => {});
    for (const item of liveItems.values()) item.cancel();
    const ses = session.fromPartition(PARTITION);
    await ses.clearData({ excludeOrigins: [SUITE] }); await ses.clearAuthCache(); // website sign-ins, cookies and cache
    allowedDanger.clear(); allowedPlain.clear(); allowedCert.clear();
    people.last = user; writeJson('people.json', people); openFilesOf(user);
}

// ---------- windows ----------
function ownerOf(contents) {
    return windows.get(contents?.hostWebContents?.id) || null;
}
function sendTo(entry, channel, data) {
    if (entry && !entry.win.isDestroyed()) entry.win.webContents.send(channel, data);
}
function focusedEntry() {
    const win = BrowserWindow.getFocusedWindow();
    return (win && windows.get(win.webContents.id)) || null;
}

// A page says that it has unfinished work by answering its own "beforeunload" event, as in every browser
const UNSAVED = `navigator.userActivation.hasBeenActive && (() => { const e = document.createEvent('BeforeUnloadEvent'); e.initEvent('beforeunload', false, true); window.dispatchEvent(e); return e.defaultPrevented || (typeof e.returnValue === 'string' && e.returnValue !== ''); })()`;
let quitting = false; app.on('before-quit', () => { quitting = true; });
const guestsOf = (entry) => webContents.getAllWebContents().filter(c => c.getType() === 'webview' && ownerOf(c) === entry && isWeb(c.getURL()));
const unsaved = (contents) => Promise.race([contents.executeJavaScript(UNSAVED).then(v => v === true, () => false), new Promise(r => setTimeout(r, 1000, false))]);
async function mayLeave(entry) {
    const pages = guestsOf(entry), answers = await Promise.all(pages.map(unsaved)), found = pages.filter((_p, i) => answers[i]);
    if (!found.length) return true;
    const { response } = await dialog.showMessageBox(entry.win, { type: 'warning', message: tr('Leave without saving?'), detail: tr(`Unfinished work will be lost in: ${found.map(c => c.getTitle().slice(0, 60)).join(', ')}`), buttons: [tr('Stay'), tr('Leave')], defaultId: 0, cancelId: 0 });
    return response === 1;
}

function createWindow({ kind = 'main', url = '' } = {}) {
    if (!person) { kind = 'main'; url = ''; const open = [...windows.values()].find(w => w.kind === 'main'); if (open) { open.win.show(); return open; } }
    const isPrivate = kind === 'private';
    const partition = isPrivate ? `private-${++privateCount}` : PARTITION;
    const win = new BrowserWindow({
        width: 1280, height: 820, minWidth: 720, minHeight: 560,
        title: isPrivate ? 'Horizon (Private)' : 'Horizon Browser', show: false, autoHideMenuBar: !isMac, // on Windows the Alt key shows the menu
        backgroundColor: isPrivate ? '#1e1b2e' : '#f8fafc',
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true, nodeIntegration: false, sandbox: true, webviewTag: true, plugins: true, spellcheck: false
        }
    });
    const id = win.webContents.id;
    const entry = { win, partition, isPrivate, kind };
    windows.set(id, entry);
    configureSession(session.fromPartition(partition), isPrivate);
    win.on('closed', () => {
        windows.delete(id);
        // Nothing from a private window is kept
        if (isPrivate) {
            const ses = session.fromPartition(partition);
            ses.clearStorageData(); ses.clearCache();
            for (const [key, d] of downloads) if (d.partition === partition && d.state !== 'progressing') downloads.delete(key);
        }
    });
    win.on('page-title-updated', (event) => event.preventDefault());
    win.on('close', async (event) => { // unfinished work in a page: ask first
        if (entry.sure || !person || !guestsOf(entry).length) return;
        event.preventDefault(); if (entry.asking) return;
        entry.asking = true; const go = await mayLeave(entry); entry.asking = false;
        if (!go) { quitting = false; return; }
        entry.sure = true; if (quitting) app.quit(); else win.close();
    });

    win.webContents.on('will-navigate', (event) => event.preventDefault());
    win.webContents.setWindowOpenHandler(({ url: target }) => {
        if (isWeb(target)) shell.openExternal(target);
        return { action: 'deny' };
    });
    win.webContents.on('will-attach-webview', (event, webPrefs, params) => {
        webPrefs.preload = path.join(__dirname, 'guest.js'); // finds and fills login fields; websites cannot reach it
        Object.assign(webPrefs, { nodeIntegration: false, nodeIntegrationInSubFrames: false, contextIsolation: true, sandbox: true, webSecurity: true, allowRunningInsecureContent: false, plugins: true });
        if (params.partition !== partition) event.preventDefault();
    });
    win.webContents.on('did-attach-webview', (_event, contents) => setupGuest(contents, entry));

    win.once('ready-to-show', () => win.show());
    win.loadURL(`${LAUNCHER}index.html?${new URLSearchParams({ kind, partition, url })}`);
    return entry;
}

// ---------- websites ----------
// A page may open a few windows or tabs at a time, not a flood of them
const opened = new WeakMap(), MOST = 4, WITHIN = 10000, POPUPS = 8;
function mayOpen(contents, popup) {
    const now = Date.now(), before = (opened.get(contents) || []).filter(t => now - t < WITHIN);
    if (before.length >= MOST || (popup && popups.size >= POPUPS)) return false;
    opened.set(contents, [...before, now]); return true;
}
function setupGuest(contents, entry) {
    contents.setWindowOpenHandler(({ url, disposition }) => {
        if (!mayOpen(contents, disposition === 'new-window')) return { action: 'deny' };
        if (disposition === 'new-window' && (isWeb(url) || url === 'about:blank')) {
            // Real popups (sign-in windows and similar) keep their link to the page that opened them
            return { action: 'allow', overrideBrowserWindowOptions: { width: 560, height: 680, autoHideMenuBar: true, webPreferences: { preload: undefined, nodeIntegration: false, contextIsolation: true, sandbox: true } } };
        }
        if (isWeb(url)) sendTo(entry, 'open-tab', { url, background: disposition === 'background-tab' });
        return { action: 'deny' };
    });
    contents.on('did-create-window', (child) => {
        popups.add(child); child.once('closed', () => popups.delete(child));
        // The title always starts with the real address, because a small window has no address bar
        const name = () => { if (child.isDestroyed()) return; const url = child.webContents.getURL(), host = hostName(url) && new URL(url).host; child.setTitle(host ? `${url.startsWith('https:') ? '' : `${tr('Not secure')} \u00b7 `}${host} - ${child.webContents.getTitle().slice(0, 80)}` : 'Horizon Browser'); };
        child.on('page-title-updated', (event) => { event.preventDefault(); name(); });
        child.webContents.on('did-navigate', name); child.webContents.on('did-navigate-in-page', name); name();
        child.webContents.setWindowOpenHandler(({ url }) => {
            if (isWeb(url) && mayOpen(child.webContents)) sendTo(entry, 'open-tab', { url });
            return { action: 'deny' };
        });
        child.webContents.on('will-navigate', blockOddSchemes);
    });
    contents.on('will-navigate', blockOddSchemes);
    contents.on('did-fail-load', (_event, _code, description, url, isMainFrame) => { if (isMainFrame) pageFailed(contents, description, url); });
    contents.on('did-start-navigation', (event) => {
        if (!event.isMainFrame || event.isSameDocument) return;
        blockedCount.set(contents, 0);
        sendTo(entry, 'blocked', { id: contents.id, count: 0 });
    });
    contents.on('context-menu', (_event, p) => showPageMenu(contents, entry, p));
}
// Failures come from the page and from the network layer, because a page that fails on its very first load reports nothing itself
function pageFailed(contents, error, url) {
    const entry = ownerOf(contents), name = String(error).replace(/^net::/, '');
    if (!entry || !name || name === 'ERR_ABORTED') return;
    if (!contents.getURL()) setImmediate(() => { if (!contents.isDestroyed()) contents.loadURL('about:blank').catch(() => {}); }); // gives a new tab something to attach the message to
    sendTo(entry, 'load-failed', { guest: contents.id, error: name, validatedURL: url, danger: name === 'ERR_BLOCKED_BY_CLIENT' && prefs.safe && safety.isDanger(hostName(url)) });
}
function blockOddSchemes(event) {
    if (/^(https?|about|blob):/i.test(event.url)) return;
    event.preventDefault();
}

function showPageMenu(contents, entry, p) {
    const items = [];
    const sep = () => { if (items.length && items.at(-1).type !== 'separator') items.push({ type: 'separator' }); };
    const open = (url, extra = {}) => sendTo(entry, 'open-tab', { url, ...extra });
    for (const word of p.dictionarySuggestions.slice(0, 5)) items.push({ label: word, raw: true, click: () => contents.replaceMisspelling(word) });
    if (p.misspelledWord) items.push({ label: 'Add to Dictionary', click: () => contents.session.addWordToSpellCheckerDictionary(p.misspelledWord) });
    sep();
    if (isWeb(p.linkURL)) {
        items.push(
            { label: 'Open Link in New Tab', click: () => open(p.linkURL, { background: true }) },
            { label: 'Open Link in Split View', click: () => open(p.linkURL, { split: true }) },
            { label: 'Open Link in Private Window', click: () => createWindow({ kind: 'private', url: p.linkURL }) },
            { type: 'separator' },
            { label: 'Save Link As...', click: () => saveAs(contents, p.linkURL) },
            { label: 'Copy Link', click: () => clipboard.writeText(p.linkURL) });
        sep();
    }
    if (p.mediaType === 'image' && p.srcURL) {
        if (isWeb(p.srcURL)) items.push({ label: 'Open Image in New Tab', click: () => open(p.srcURL) });
        items.push({ label: 'Save Image As...', click: () => saveAs(contents, p.srcURL) }, { label: 'Copy Image', click: () => contents.copyImageAt(p.x, p.y) });
        sep();
    }
    if (p.isEditable) items.push({ role: 'undo' }, { role: 'redo' }, { type: 'separator' }, { role: 'cut' }, { role: 'copy' }, { role: 'paste' }, { role: 'selectAll' });
    else if (p.selectionText.trim()) {
        const text = p.selectionText.trim();
        items.push({ role: 'copy' },
            { label: `Search the web for "${text.slice(0, 30)}${text.length > 30 ? '...' : ''}"`, click: () => sendTo(entry, 'command', { name: 'search', text: text.slice(0, 500) }) },
            { label: 'Read Selection Aloud', click: () => sendTo(entry, 'command', { name: 'speak', text: text.slice(0, 5000) }) });
    }
    sep();
    if (!p.linkURL && p.mediaType === 'none' && !p.isEditable) {
        items.push(
            { label: 'Back', enabled: contents.navigationHistory.canGoBack(), click: () => contents.navigationHistory.goBack() },
            { label: 'Forward', enabled: contents.navigationHistory.canGoForward(), click: () => contents.navigationHistory.goForward() },
            { label: 'Reload', click: () => contents.reload() }, { type: 'separator' },
            ...[['Save Page As...', 'save-page'], ['Print...', 'print'], ['Take Screenshot', 'screenshot'], ['Reading Mode', 'reader'], ['Translate Page', 'translate']]
                .map(([label, name]) => ({ label, click: () => sendTo(entry, 'command', { name }) })), { type: 'separator' });
    }
    if (person) items.push({ label: 'Inspect', click: () => contents.inspectElement(p.x, p.y) });
    Menu.buildFromTemplate(inWords(items)).popup({ window: entry.win });
}

const RISKY = /\.(app|dmg|pkg|mpkg|command|sh|zsh|bash|tool|scpt|scptd|applescript|workflow|action|terminal|jar|js|py|rb|pl|mobileconfig|exe|msi|bat|cmd|ps1|vbs|iso|docm|xlsm|pptm|xlam|webloc|inetloc|fileloc|prefPane|saver|osax|csh|ksh|fish|tcsh|zshrc|bashrc|profile|php|pyw|pyc|rbw|kext|plugin|bundle|qlgenerator|mdimporter|wflow|xip|appex|dylib|so|plist|scr|hta|lnk|cpl|wsf|jse|vbe|reg|dotm|xltm|xlsb|potm|ppsm|ppam|ipa|crx|xpi)$/i;
const askPathFor = new Set();
function saveAs(contents, url) { askPathFor.add(url); contents.downloadURL(url); }

// ---------- sessions: downloads, tracker blocking, permissions ----------
const configured = new WeakSet();
const blockedCount = new WeakMap(); // trackers stopped on the page being shown
const downloads = new Map(); // id -> record
const liveItems = new Map(); // id -> DownloadItem, or one of our own fast downloads with the same calls
let downloadTimer = null;

function visibleDownloads(entry) {
    return [...downloads.values()].filter(d => d.isPrivate ? d.partition === entry.partition : !entry.isPrivate).sort((a, b) => b.time - a.time);
}
function downloadsChanged(now) {
    const push = () => {
        downloadTimer = null;
        for (const entry of windows.values()) sendTo(entry, 'downloads', visibleDownloads(entry));
        writeJson(fileOf('downloads.json', people.last), [...downloads.values()].filter(d => !d.isPrivate).slice(-200));
    };
    if (now) { clearTimeout(downloadTimer); push(); } else downloadTimer ??= setTimeout(push, 300);
}
// What the website needs to see that it is the same person asking
const headersOf = (ses, first, from) => async (url) => {
    const cookie = (await ses.cookies.get({ url }).catch(() => [])).map(c => `${c.name}=${c.value}`).join('; '), page = /^https?:/.test(from || '') ? new URL(from) : null;
    return { 'user-agent': ses.getUserAgent(), ...(cookie ? { cookie } : {}), ...(page && !(page.protocol === 'https:' && !url.startsWith('https:')) ? { referer: page.origin === new URL(url).origin ? from.split('#')[0] : `${page.origin}/` } : {}) };
};
const partOf = (record) => `${record.path}.horizon`;
const WHY = { SPACE: 'There is not enough space on this Mac.', CHANGED: 'The website has another version of the file now. Start the download again.', DENIED: 'The website wants you to sign in again. Open its page, then press Continue.', DISK: 'The file could not be written.', OFFLINE: 'The internet did not come back. Press Continue to go on.' };
function fastDownload(record, ses, { found, saved, from }) {
    let told = 0;
    const show = () => { Object.assign(record, { received: job.received(), total: job.total, state: 'progressing', paused: job.paused, waiting: job.waiting, speed: Math.round(job.paused ? 0 : job.speed()), parts: job.parts(), saved: job.state(), from: record.isPrivate ? '' : (from || '').slice(0, 2000) }); };
    const job = fast.start({ url: record.url, file: partOf(record), found, saved, headers: headersOf(ses, record.url, from), parts: () => prefs.shareSpeed ? 2 : 8, limit: () => prefs.shareSpeed ? Math.max(1e6, (record.best || 0) * 0.4) : 0,
        report: () => { if (!prefs.shareSpeed) record.best = Math.max(record.best || 0, record.speed || 0); if (Date.now() - told < 250) return; told = Date.now(); if (record.state === 'progressing') { show(); downloadsChanged(); } } });
    const beat = setInterval(() => { show(); downloadsChanged(); }, 1000);
    liveItems.set(record.id, { pause: () => { job.pause(); show(); }, resume: () => { job.resume(); show(); }, cancel: () => job.cancel(), hold: () => { show(); job.pause(); } });
    show(); downloadsChanged(true);
    job.end.then(async (r) => {
        clearInterval(beat); liveItems.delete(record.id); show(); Object.assign(record, { paused: false, waiting: false, speed: 0, parts: null });
        if (r.ok) {
            try {
                if (isMac || isWin) await markDownloaded(partOf(record)); fs.chmodSync(partOf(record), 0o644);
                const part = partOf(record); if (fs.existsSync(record.path)) { record.path = path.join(path.dirname(record.path), path.basename(freeIn(path.dirname(record.path), path.basename(record.path)))); record.name = path.basename(record.path); }
                fs.renameSync(part, record.path); record.state = 'completed'; record.received = record.total;
            } catch { record.state = 'interrupted'; record.why = WHY.DISK; }
            record.saved = null;
        } else if (r.code === 'CANCELLED') { record.state = 'cancelled'; record.saved = null; fs.rmSync(partOf(record), { force: true }); }
        else { record.state = 'interrupted'; record.why = WHY[r.code] || ''; if (['CHANGED', 'DISK'].includes(r.code)) { record.saved = null; fs.rmSync(partOf(record), { force: true }); } }
        downloadsChanged(true);
    });
}
// Downloaded files carry the mark that makes macOS check them before they open
const markDownloaded = (file) => isWin ? windowsOs.markDownloaded(file) : new Promise(ok => execFile('/usr/bin/xattr', ['-p', 'com.apple.quarantine', file], (none) => none ? execFile('/usr/bin/xattr', ['-w', 'com.apple.quarantine', `0081;${Math.floor(Date.now() / 1000).toString(16)};Horizon Browser;`, file], () => ok()) : ok()));
function addDownload(entry, url, at) { // a link typed in, now or later
    if (!isWeb(url) || url.length > 2000) return false;
    const u = new URL(url); if (u.protocol === 'http:' && prefs.secure && !isLocal(u.hostname)) u.protocol = 'https:';
    if (prefs.safe && safety.isDanger(u.hostname)) return false;
    if (!(at > Date.now())) { session.fromPartition(entry.partition || PARTITION).downloadURL(u.href); return true; }
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`; let name = ''; try { name = decodeURIComponent(path.posix.basename(u.pathname)); } catch { /* an odd name */ }
    downloads.set(id, { id, partition: entry.partition || PARTITION, isPrivate: entry.isPrivate, url: u.href, name: (name || u.hostname).slice(0, 200), path: '', total: 0, received: 0, state: 'later', at, time: Date.now() }); downloadsChanged(true); return true;
}
function startLater(d) { downloads.delete(d.id); session.fromPartition(d.partition).downloadURL(d.url); downloadsChanged(true); }
setInterval(() => { for (const d of [...downloads.values()]) if (d.state === 'later' && d.at <= Date.now() && people.last) startLater(d); }, 20000);
const freeIn = (dir, name) => { const { name: base, ext } = path.parse(name); let f = path.join(dir, name); for (let i = 1; fs.existsSync(f); i++) f = path.join(dir, `${base} (${i})${ext}`); return f; };
function freePath(name) {
    const { name: base, ext } = path.parse(path.basename(name) || 'download');
    let file = path.join(app.getPath('downloads'), base + ext);
    for (let i = 1; fs.existsSync(file) || [...downloads.values()].some(d => d.state === 'progressing' && d.path === file); i++) file = path.join(app.getPath('downloads'), `${base} (${i})${ext}`);
    return file;
}
const hostName = (url) => { try { return new URL(url).hostname; } catch { return ''; } };
const topUrl = (details) => { try { return details.frame?.top?.url || ''; } catch { return ''; } }; // the frame may already be gone
const siteOf = (host) => host.split('.').slice(-2).join('.');
const allowedPlain = new Map(); // partition -> sites opened without encryption on request
// A router or switch makes its own certificate. On the own network the person may open it anyway, until Horizon is closed;
// if the device then shows another certificate, it is blocked again. On the internet a bad certificate is always blocked.
const allowedCert = new Map(), seenCert = new Map(); // host:port -> fingerprint
const hostPort = (url) => { try { const u = new URL(url); return `${u.hostname}:${u.port || 443}`; } catch { return ''; } };
const isNear = (url) => isLocal(hostName(url)); // the address itself says so; DNS is never asked (near.js)
app.on('certificate-error', (event, _contents, url, _error, certificate, done) => {
    const at = hostPort(url); seenCert.set(at, certificate.fingerprint);
    if (allowedCert.get(at) === certificate.fingerprint) { event.preventDefault(); done(true); }
});
// Sites and devices that ask for a name and password in a window
const siteLogins = new Map(); let nextLogin = 1;
app.on('login', (event, contents, details, info, done) => {
    event.preventDefault();
    const entry = ownerOf(contents); if (!entry || !person) return done();
    const id = nextLogin++; siteLogins.set(id, { done, entry });
    const drop = () => { if (siteLogins.delete(id)) { done(); sendTo(entry, 'site-login-gone', { id }); } };
    contents.once('destroyed', drop);
    sendTo(entry, 'site-login', { id, guest: contents.id, host: `${info.host}${[80, 443].includes(info.port) ? '' : `:${info.port}`}`, proxy: info.isProxy, plain: !info.isProxy && !String(details.url).startsWith('https:') });
});
const allowedDanger = new Map(); // partition -> sites the person chose to open anyway

function configureSession(ses, isPrivate) {
    if (configured.has(ses)) return;
    configured.add(ses);
    const partition = isPrivate ? `private-${privateCount}` : PARTITION;

    ses.on('will-download', (_event, item, contents) => {
        if (contents && !contents.isDestroyed() && ['', 'about:blank'].includes(contents.getURL())) sendTo(ownerOf(contents), 'download-only', { guest: contents.id }); // the tab was only opened for this file
        const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        const ask = askPathFor.delete(item.getURL()) || prefs.askDownload;
        if (!ask) item.setSavePath(freePath(item.getFilename()));
        else item.setSaveDialogOptions({ defaultPath: path.join(app.getPath('downloads'), path.basename(item.getFilename())) });
        const record = { id, partition, isPrivate, url: item.getURL().slice(0, 2000), name: item.getFilename(), path: item.getSavePath(), total: item.getTotalBytes(), received: 0, state: 'progressing', paused: false, time: Date.now() };
        downloads.set(id, record); liveItems.set(id, item);
        const update = (state) => Object.assign(record, { path: item.getSavePath(), name: path.basename(item.getSavePath() || record.name), received: item.getReceivedBytes(), total: item.getTotalBytes(), state, paused: state === 'progressing' && item.isPaused() });
        let ours = false, tried = false;
        const quicker = async () => { // the same file in several parts at once, if the server can do that. Until then the usual download goes on
            const size = item.getTotalBytes(); if (tried || !item.getSavePath() || !/^https?:/.test(record.url) || size < 8e6) return; tried = true;
            const from = contents && !contents.isDestroyed() ? contents.getURL() : '', headers = headersOf(ses, record.url, from);
            if ((await ses.resolveProxy(record.url).catch(() => '')) !== 'DIRECT') return;
            const found = await fast.probe(record.url, { headers, signal: AbortSignal.timeout(15000) }), etag = item.getETag(), modified = item.getLastModifiedTime();
            if (!found || found.total !== size || (etag && found.mark.etag !== etag) || (!etag && found.mark.modified !== modified) || item.getState() !== 'progressing' || item.isPaused() || record.received > size * 0.6 || liveItems.get(id) !== item) return;
            ours = true; record.path = item.getSavePath(); item.cancel(); fastDownload(record, ses, { found, from });
        };
        item.on('updated', (_e, state) => { if (ours) return; update(state); downloadsChanged(); quicker(); });
        item.once('done', (_e, state) => { if (ours) return; update(state); liveItems.delete(id); downloadsChanged(true); });
        downloadsChanged(true); quicker();
    });

    ses.webRequest.onBeforeRequest({ urls: ['*://*/*'] }, (details, done) => {
        try {
            const host = new URL(details.url).hostname, frame = details.resourceType === 'mainFrame' || details.resourceType === 'subFrame';
            // A dangerous site is stopped before anything is loaded from it
            if (frame && prefs.safe && safety.isDanger(host) && !allowedDanger.get(partition)?.has(host)) return done({ cancel: true });
            // Pages open over an encrypted connection. If the site has none, the person is asked first.
            if (details.resourceType === 'mainFrame' && prefs.secure && details.method === 'GET' && details.url.startsWith('http:') && !isLocal(host) && !allowedPlain.get(partition)?.has(host)) return done({ redirectURL: details.url.replace(/^http:/, 'https:').replace(/^(https:\/\/[^/]+):80(?=\/|$)/, '$1') });
            if (details.resourceType === 'mainFrame' || !((prefs.trackers && safety.isTracker(host)) || (prefs.ads && safety.isAd(host)))) return done({});
            // A site's own requests are allowed. If it is not yet known which page is asking, the request is stopped.
            const contents = details.webContentsId ? webContents.fromId(details.webContentsId) : null;
            const top = hostName(topUrl(details)) || hostName(contents?.getURL() || '') || hostName(details.referrer || '');
            if (top && siteOf(host) === siteOf(top)) return done({});
            if (contents) {
                const count = (blockedCount.get(contents) || 0) + 1;
                blockedCount.set(contents, count);
                sendTo(ownerOf(contents), 'blocked', { id: contents.id, count });
            }
            return done({ cancel: true });
        } catch { return done({}); }
    });
    ses.webRequest.onErrorOccurred({ urls: ['*://*/*'] }, (details) => {
        const contents = details.resourceType === 'mainFrame' && details.webContentsId ? webContents.fromId(details.webContentsId) : null;
        if (contents) pageFailed(contents, details.error, details.url);
    });
    ses.webRequest.onBeforeSendHeaders({ urls: ['*://*/*'] }, (details, done) => {
        if (prefs.gpc) { details.requestHeaders['Sec-GPC'] = '1'; details.requestHeaders.DNT = '1'; }
        done({ requestHeaders: details.requestHeaders });
    });

    ses.setPermissionRequestHandler((contents, permission, done, details) => askPermission(contents, permission, done, details, isPrivate));
    ses.setPermissionCheckHandler((_contents, permission, origin) => {
        if (AUTO_ALLOW.has(permission)) return true;
        const kinds = permission === 'media' ? ['camera', 'microphone'] : [permission];
        return kinds.some(kind => savedPermission(normalOrigin(origin), kind, isPrivate) === true);
    });
    // Screen sharing uses the macOS picker (macOS 15+). Without it, sharing is refused rather than guessed.
    ses.setDisplayMediaRequestHandler((request, done) => isWin ? chooseScreen(request).then(video => done(video ? { video } : {}), () => done({})) : done({}), { useSystemPicker: true });
}
// Windows has no picker of its own for this: a list of the screens and open windows. Nothing is shared until one is pressed.
async function chooseScreen(request) {
    const contents = request.frame && webContents.fromFrame(request.frame), entry = ownerOf(contents), host = hostName(request.securityOrigin); if (!entry || !person || !request.videoRequested || !host) return null;
    const all = await desktopCapturer.getSources({ types: ['screen', 'window'], thumbnailSize: { width: 0, height: 0 } }), screens = all.filter(s => s.id.startsWith('screen:')), rest = all.filter(s => !s.id.startsWith('screen:')).slice(0, 25);
    if (entry.win.isDestroyed()) return null;
    return new Promise((ok) => {
        const row = (s) => ({ label: s.name.replace(/&/g, '&&').slice(0, 80), raw: true, click: () => ok(s) });
        Menu.buildFromTemplate(inWords([{ label: `Choose what to share with ${host}`, enabled: false }, { type: 'separator' }, ...screens.map(row), { type: 'separator' }, ...rest.map(row), { type: 'separator' }, { label: 'Cancel', click: () => ok(null) }]))
            .popup({ window: entry.win, callback: () => setTimeout(() => ok(null), 300) }); // closed without a choice
    });
}

const AUTO_ALLOW = new Set(['fullscreen', 'clipboard-sanitized-write', 'pointerLock']);
const ASKABLE = new Set(['camera', 'microphone', 'notifications', 'clipboard-read', 'display-capture', 'geolocation']);
let permissions = {};
const waiting = new Map();
let nextRequest = 1;
function normalOrigin(url) { try { return new URL(url).origin; } catch { return ''; } }
function savedPermission(origin, kind, isPrivate) { return isPrivate ? undefined : permissions[origin]?.[kind]; }

async function askPermission(contents, permission, done, details, isPrivate) {
    if (AUTO_ALLOW.has(permission)) return done(true);
    const kinds = permission === 'media' ? (details.mediaTypes || []).map(t => t === 'video' ? 'camera' : 'microphone') : [permission];
    const origin = normalOrigin(details.securityOrigin || details.requestingUrl || '');
    const entry = ownerOf(contents);
    if (!entry || !origin.startsWith('http') || !kinds.length || kinds.some(k => !ASKABLE.has(k))) return done(false);
    const saved = kinds.map(k => savedPermission(origin, k, isPrivate));
    if (saved.includes(false)) return done(false);
    let allow = saved.every(v => v === true);
    if (!allow) {
        const id = nextRequest++;
        const answer = await new Promise((resolve) => {
            waiting.set(id, { resolve, sender: entry.win.webContents.id });
            contents.once('destroyed', () => { waiting.delete(id); resolve({}); });
            contents.once('did-navigate', () => { if (waiting.delete(id)) { resolve({}); sendTo(entry, 'permission-cancelled', { id }); } });
            sendTo(entry, 'permission', { id, guest: contents.id, origin, kinds });
        });
        waiting.delete(id);
        allow = answer.allow === true;
        if (answer.remember && !isPrivate) {
            permissions[origin] = { ...permissions[origin], ...Object.fromEntries(kinds.map(k => [k, allow])) };
            writeJson(fileOf('permissions.json', people.last), permissions);
        }
    }
    if (allow && isMac) for (const kind of kinds) if (kind === 'camera' || kind === 'microphone') allow = (await systemPreferences.askForMediaAccess(kind)) && allow;
    done(allow);
}

// ---------- requests from the launcher page ----------
const BEFORE_SIGN_IN = new Set(['lock-state', 'unlock-app', 'set-prefs', 'ready', 'close-window', 'favicon', 'permission-answer', 'last-person', 'set-language', 'language', 'account', 'person', 'offline-sign-in', 'show-main', 'suite-do', 'log']);
function handle(name, fn) {
    ipcMain.handle(name, (event, arg) => {
        const entry = windows.get(event.sender.id);
        if (!entry || event.senderFrame !== event.sender.mainFrame || !event.senderFrame.url.startsWith(LAUNCHER)) return null;
        if (locked && !['lock-state', 'unlock-app', 'set-prefs', 'ready', 'downloads', 'close-window', 'password-answer'].includes(name)) return null;
        if (!person && !BEFORE_SIGN_IN.has(name)) return null;
        const work = () => fn(entry, arg ?? {}, event); return entry.isPrivate ? work() : log.call(name, arg, work);
    });
}
function guestOf(entry, id) {
    const contents = webContents.fromId(Number(id));
    return contents && ownerOf(contents) === entry ? contents : null;
}
async function saveFile(entry, name, data, filters) {
    const { canceled, filePath } = await dialog.showSaveDialog(entry.win, { defaultPath: path.join(app.getPath('downloads'), name), filters });
    if (canceled || !filePath) return false;
    await fs.promises.writeFile(filePath, data);
    return path.basename(filePath);
}
const cleanName = (s) => (String(s || 'page').replace(/[\\/:*?"<>|\n\r]+/g, ' ').trim().slice(0, 80) || 'page');

async function saveReport() {
    const { canceled, filePath } = await dialog.showSaveDialog({ defaultPath: path.join(app.getPath('downloads'), `Horizon problem report ${new Date().toISOString().slice(0, 10)}.txt`), filters: [{ name: 'Text', extensions: ['txt'] }] });
    if (canceled || !filePath) return false; await fs.promises.writeFile(filePath, log.report(), { mode: 0o600 }); return true;
}
handle('log', (entry, x) => { if (!entry.isPrivate) log.fromPage(x); return true; });
handle('problem-log', async (_e, { action }) => action === 'folder' ? !await shell.openPath(log.open()) : action === 'save' ? saveReport() : log.state());
handle('new-window', (_e, { kind, url }) => { createWindow({ kind: kind === 'private' ? 'private' : 'window', url: isWeb(url || '') ? url : '' }); });
handle('close-window', (entry) => entry.win.close());
handle('set-prefs', (_e, next) => {
    for (const key of ['trackers', 'ads', 'secure', 'safe', 'passwords', 'gpc', 'askDownload', 'offline', 'autoUpdate', 'shareSpeed', 'log']) if (typeof next[key] === 'boolean') prefs[key] = next[key];
    if (typeof next.log === 'boolean') { log.setOn(prefs.log); writeJson('log.json', { on: prefs.log }); }
    if (!prefs.offline) { offline.clear(); if (person && !person.online) setPerson(null); }
    if ([0, 5, 15, 30].includes(next.lock)) prefs.lock = next.lock;
    if (['system', 'light', 'dark'].includes(next.theme)) nativeTheme.themeSource = prefs.theme = next.theme;
});
handle('can-allow-cert', (_e, { url }) => isNear(String(url)));
handle('allow-cert', async (_e, { url }) => { const at = hostPort(url), seen = seenCert.get(at); if (!seen || !await isNear(url)) return false; allowedCert.set(at, seen); return true; });
handle('site-login-answer', (entry, { id, name, password }) => { const w = siteLogins.get(id); if (w?.entry !== entry) return; siteLogins.delete(id); if (typeof name === 'string') w.done(name.slice(0, 500), String(password || '').slice(0, 2000)); else w.done(); });
handle('clear-browsing-data', async (entry, { cookies, cache, origin }) => {
    const ses = session.fromPartition(entry.partition);
    if (cookies) await ses.clearStorageData(origin ? { origin: normalOrigin(origin) } : undefined);
    if (cookies && !origin) await ses.clearAuthCache();
    if (cache) await ses.clearCache();
    return true;
});
handle('downloads', (entry) => visibleDownloads(entry));
handle('download-action', async (entry, { id, action }) => {
    if (action === 'pause-all' || action === 'resume-all') { for (const d of visibleDownloads(entry)) { const i = liveItems.get(d.id); if (i && d.state === 'progressing') { if (action === 'pause-all') i.pause(); else i.resume(); d.paused = action === 'pause-all'; } } return downloadsChanged(true); }
    if (action === 'clear') { for (const d of visibleDownloads(entry)) if (!['progressing', 'later'].includes(d.state) && !d.saved) downloads.delete(d.id); return downloadsChanged(true); }
    const record = downloads.get(id), item = liveItems.get(id);
    if (!record || !visibleDownloads(entry).includes(record)) return;
    if (item && action === 'pause') { item.pause(); record.paused = true; }
    if (item && action === 'resume') { item.resume(); record.paused = false; }
    if (item && action === 'cancel') item.cancel();
    if (!item && action === 'resume' && record.state === 'interrupted' && record.saved) { record.why = ''; fastDownload(record, session.fromPartition(record.partition), { saved: record.saved, from: record.from }); }
    if (action === 'now' && record.state === 'later') return startLater(record);
    if (action === 'remove' && !item && record.saved) fs.rmSync(partOf(record), { force: true });
    if (action === 'show') shell.showItemInFolder(record.path);
    if (action === 'open' && record.state === 'completed') {
        if (RISKY.test(record.path)) {
            const { response } = await dialog.showMessageBox(entry.win, { type: 'warning', message: tr(`Open "${record.name}"?`), detail: tr(`This type of file can install or change software on your Mac. Only open it if you trust ${hostName(record.url) || tr('where it came from')}.`), buttons: [tr('Cancel'), tr('Open')], defaultId: 0, cancelId: 0 });
            if (response !== 1) return '';
        }
        return (await shell.openPath(record.path)) || '';
    }
    if (action === 'remove' && !item) downloads.delete(id);
    downloadsChanged(true);
});
handle('add-download', (entry, { url, at }) => addDownload(entry, String(url), Number(at) || 0));
handle('favicon', async (entry, { id, url }) => {
    const contents = guestOf(entry, id);
    if (!contents) return null;
    if (/^data:image\//i.test(url) && url.length < 200000) return url;
    if (!isWeb(url)) return null;
    try {
        const res = await contents.session.fetch(url);
        const type = (res.headers.get('content-type') || '').split(';')[0];
        const data = Buffer.from(await res.arrayBuffer());
        return res.ok && /^image\//.test(type) && data.length < 200000 ? `data:${type};base64,${data.toString('base64')}` : null;
    } catch { return null; }
});
handle('screenshot', async (entry, { id, full, save }) => {
    const contents = guestOf(entry, id);
    if (!contents) return false;
    let png;
    if (full && !contents.debugger.isAttached()) {
        contents.debugger.attach('1.3');
        try {
            const { cssContentSize: s } = await contents.debugger.sendCommand('Page.getLayoutMetrics');
            const shot = await contents.debugger.sendCommand('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: s.width, height: Math.min(s.height, 16000), scale: 1 } });
            png = Buffer.from(shot.data, 'base64');
        } finally { contents.debugger.detach(); }
    } else png = (await contents.capturePage()).toPNG();
    if (save) return saveFile(entry, `Screenshot ${cleanName(contents.getTitle())}.png`, png, [{ name: 'PNG image', extensions: ['png'] }]);
    await clipboard.write([new ClipboardItem({ 'image/png': new Blob([png], { type: 'image/png' }) })]);
    return true;
});
handle('save-pdf', async (entry, { id }) => {
    const contents = guestOf(entry, id);
    return contents && saveFile(entry, `${cleanName(contents.getTitle())}.pdf`, await contents.printToPDF({ printBackground: true }), [{ name: 'PDF', extensions: ['pdf'] }]);
});
handle('save-page', async (entry, { id }) => {
    const contents = guestOf(entry, id);
    if (!contents) return false;
    const { canceled, filePath } = await dialog.showSaveDialog(entry.win, { defaultPath: path.join(app.getPath('downloads'), `${cleanName(contents.getTitle())}.html`) });
    if (canceled || !filePath) return false;
    await contents.savePage(filePath, 'HTMLComplete');
    return path.basename(filePath);
});
handle('export-bookmarks', (entry, { html }) => saveFile(entry, 'Horizon Favorites.html', String(html), [{ name: 'Bookmarks', extensions: ['html'] }]));
handle('import-bookmarks', async (entry) => {
    const { canceled, filePaths } = await dialog.showOpenDialog(entry.win, { properties: ['openFile'], filters: [{ name: 'Bookmarks', extensions: ['html', 'htm'] }] });
    if (canceled || !filePaths[0]) return null;
    if ((await fs.promises.stat(filePaths[0])).size > 20e6) return null;
    return fs.promises.readFile(filePaths[0], 'utf8');
});
handle('permission-answer', (entry, { id, allow, remember }) => {
    const request = waiting.get(id);
    if (request?.sender === entry.win.webContents.id) request.resolve({ allow: allow === true, remember: remember === true });
});
handle('permissions', () => permissions);
handle('forget-permission', (_e, { origin }) => { delete permissions[origin]; writeJson(fileOf('permissions.json', people.last), permissions); return permissions; });
handle('default-browser', async (_e, { set }) => {
    // On Windows only the person can choose it, in Windows' own Settings. The installer has put Horizon on the list there
    if (isWin) { if (set) await shell.openExternal('ms-settings:defaultapps?registeredAppUser=Horizon%20Browser'); return app.getApplicationInfoForProtocol('https://').then(i => path.resolve(i.path).toLowerCase() === process.execPath.toLowerCase(), () => false); }
    if (set) { app.setAsDefaultProtocolClient('http'); app.setAsDefaultProtocolClient('https'); }
    return app.isDefaultProtocolClient('https');
});
handle('safety', () => safety.status());
handle('update-safety', () => safety.update(true));
handle('allow-plain', (entry, { url }) => { const host = hostName(url); if (!allowedPlain.has(entry.partition)) allowedPlain.set(entry.partition, new Set()); if (host) allowedPlain.get(entry.partition).add(host); });
handle('allow-danger', (entry, { url }) => {
    try { const host = new URL(url).hostname; if (!allowedDanger.has(entry.partition)) allowedDanger.set(entry.partition, new Set()); allowedDanger.get(entry.partition).add(host); } catch { /* not an address */ }
});

// ---------- passwords ----------
// The launcher page only ever gets site names and usernames, unless the person asks to see one password.
let unlockedUntil = 0;
const hasTouch = () => isMac && systemPreferences.canPromptTouchID();
// On a Mac without Touch ID: the Talio password of the person who is signed in, asked by the launcher and checked here
const askedPassword = new Map(); let nextAsk = 1;
async function askPassword(entry, reason, who) {
    for (let error = ''; ;) {
        const id = nextAsk++, password = await new Promise((ok) => { askedPassword.set(id, { ok, entry }); entry.win.once('closed', () => ok(null)); sendTo(entry, 'ask-password', { id, reason, error }); });
        askedPassword.delete(id); if (typeof password !== 'string' || person?.user !== who) return false;
        const r = await offline.confirm(who, password); if (r.ok) return true;
        error = r.minutes ? `Too many tries. Wait ${r.minutes} minutes.` : 'That password is not right.';
    }
}
handle('password-answer', (entry, { id, password }) => { const a = askedPassword.get(id); if (a?.entry === entry) a.ok(typeof password === 'string' ? password.slice(0, 2000) : null); });
async function unlock(entry, reason) {
    if (Date.now() < unlockedUntil) return true;
    const who = person?.user;
    if (!hasTouch() && offline.knows(who)) { if (!await askPassword(entry, reason, who)) return false; }
    else try { if (!isMac) throw new Error('Only on a Mac'); await systemPreferences.promptTouchID(reason); } // it ends well only when macOS itself has recognised the person
    catch {
        if (!hasTouch() && !entry.win.isDestroyed()) await dialog.showMessageBox(entry.win, { type: 'info', message: tr('Horizon has to know that it is you'), detail: tr('This Mac has no Touch ID. Sign out, then sign in with your Talio password. After that Horizon can ask for it here.'), buttons: [tr('OK')] });
        return false;
    }
    if (person?.user !== who) return false; // somebody else signed in meanwhile
    unlockedUntil = Date.now() + 60000;
    return true;
}
// Locks the launcher when the Mac has not been used for a while, or is locked or put to sleep
let locked = false;
const canLock = () => hasTouch() || offline.knows(person?.user);
function lockAll() {
    if (locked || !prefs.lock || !canLock()) return;
    locked = true; unlockedUntil = 0;
    writeJson('locked.json', true); // quitting and opening again does not unlock
    for (const entry of windows.values()) sendTo(entry, 'locked', true);
}
setInterval(() => { if (prefs.lock && powerMonitor.getSystemIdleTime() >= prefs.lock * 60) lockAll(); }, 15000);
handle('lock-state', () => ({ locked, touch: hasTouch(), available: canLock() }));
handle('unlock-app', async (entry) => {
    if (locked) { if (!await unlock(entry, 'unlock Horizon')) return false; locked = false; writeJson('locked.json', false); }
    for (const e of windows.values()) sendTo(e, 'locked', false);
    return true;
});
const canHoldPasswords = (origin) => origin.startsWith('https://') || /^http:\/\/(localhost|127\.0\.0\.1)(:|$)/.test(origin);
const waitingLogins = new Map(); // guest id -> { origin, username, password }
function guestEvent(event) {
    const entry = ownerOf(event.sender);
    if (!entry || !event.senderFrame || event.senderFrame !== event.sender.mainFrame) return null;
    const origin = normalOrigin(event.senderFrame.url);
    return canHoldPasswords(origin) ? { entry, origin, guest: event.sender.id } : null;
}
ipcMain.on('guest-field', (event, field) => {
    const from = guestEvent(event);
    if (!from || !person) return; // saved passwords are for the person who signed in
    const accounts = vault.forOrigin(from.origin).map(({ id, username }) => ({ id, username }));
    const fresh = field?.fresh === true && prefs.passwords && !from.entry.isPrivate;
    if (accounts.length || fresh) sendTo(from.entry, 'login-field', { guest: from.guest, accounts, fresh, x: Number(field.x) || 0, y: Number(field.y) || 0 });
});
const suiteEvent = (event) => { const from = guestEvent(event); return from?.origin === SUITE ? from : null; };
const claims = new Map(); let claimed = 0, signOuts = 0; // guest id -> its newest claim; an older one that is answered later does not count
ipcMain.on('guest-suite-user', async (event, user) => { // what the page shows is a claim; who it really is, the server says (identity.js)
    const from = suiteEvent(event), name = String(user?.name || '').slice(0, 80);
    if (!from) return;
    if (name) event.sender.setBackgroundThrottling(false); // Horizon works in this page while it is out of sight: it must not be slowed down
    sendTo(from.entry, 'suite-user', { guest: from.guest, name, door: user?.door === 'central' ? 'central' : '' });
    if (!name) { claims.delete(from.guest); if (user?.out === true && person?.online) setPerson(null); return; }
    const page = event.sender, claim = ++claimed, outs = signOuts; claims.set(from.guest, claim);
    const again = (ms) => setTimeout(() => { if (claims.get(from.guest) === claim && outs === signOuts && !page.isDestroyed() && normalOrigin(page.getURL()) === SUITE) page.mainFrame.send('suite-tell-again'); }, ms);
    if (!user.token) return again(700); // the page has not stored its key yet
    let who = ''; try { who = await whoIs(user.token, plainFetch); } catch (error) { log.line('NOTE', `Who signed in could not be checked: ${log.clean(error?.message || error, 160)}`); return again(4000); }
    if (claims.get(from.guest) !== claim || outs !== signOuts || page.isDestroyed()) return;
    if (!who) { log.line('NOTE', 'Talio did not confirm this sign-in'); return again(8000); }
    const same = who === String(user.username || '').trim().toLowerCase(); if (!same) log.line('WARNING', 'The page showed another name than the one that signed in');
    await setPerson({ name: same ? name : who, user: who, online: true });
    if (!from.entry.isPrivate) offline.signedIn(from.guest, name, who, prefs.offline).catch(() => {});
});
ipcMain.on('guest-suite-login', (event, login) => {
    const from = suiteEvent(event);
    if (from && !from.entry.isPrivate && typeof login?.password === 'string' && login.password && login.password.length <= 2000) offline.prepare(from.guest, login.username, login.password);
});
// A module opens in a tab of its own. Talio keeps its sign-in in each tab, so the new tab gets it from the one that is signed in: once,
// within 20 seconds, only for Talio's own page in the same window, and only through this process's memory.
let ticket = null, giving = null;
handle('suite-share', async (entry, { guest }) => {
    const contents = guestOf(entry, guest); ticket = null; if (entry.isPrivate || !person?.online || !contents || normalOrigin(contents.mainFrame.url) !== SUITE) return false;
    const data = await new Promise(ok => { giving?.ok(null); const t = setTimeout(() => ok(null), 3000); giving = { id: contents.id, ok: (d) => { clearTimeout(t); ok(d); } }; contents.mainFrame.send('suite-give'); }); giving = null;
    if (!data || !person?.online) return false;
    ticket = { entry, data, until: Date.now() + 20000 }; return true;
});
ipcMain.on('guest-suite-give', (event, data) => { const from = suiteEvent(event); if (from && giving?.id === event.sender.id) giving.ok(data && typeof data === 'object' ? data : null); });
ipcMain.on('guest-suite-take', (event) => {
    const from = suiteEvent(event), t = ticket, ok = !!(from && t && t.entry === from.entry && Date.now() < t.until && person?.online);
    if (ok) ticket = null; event.returnValue = ok ? t.data : null; // the first value set is the answer
});
const PAGE_KEY = /^[a-z0-9][a-z0-9/_-]{0,119}$/i;
ipcMain.on('guest-suite-modules', (event, m) => { // what Talio's start page lists for this person; for show only, like the name
    const from = suiteEvent(event); if (!from || from.entry.isPrivate) return;
    const text = (v, n) => String(v || '').slice(0, n), list = (v, n) => Array.isArray(v) ? v.slice(0, n) : [], key = (k) => /^[a-z]{2,20}$/.test(k);
    const pageKey = (k) => typeof k === 'string' && PAGE_KEY.test(k);
    const book = (b) => b && typeof b === 'object' ? Object.fromEntries(Object.entries(b).filter(([k, l]) => key(k) && Array.isArray(l)).slice(0, 60).map(([k, l]) => [k, l.slice(0, 200).filter(p => Array.isArray(p) && pageKey(p[0])).map(p => [p[0], text(p[1], 100), text(p[2], 80), text(p[3], 200), text(p[4], 100)])])) : null;
    const set = (l) => l && typeof l === 'object' ? { tiles: list(l.tiles, 60).filter(t => key(t?.key)).map(t => ({ key: t.key, name: text(t.name, 60), what: text(t.what, 120) })), places: list(l.places, 400).map(p => text(p, 120)), pages: book(l.pages) } : null;
    sendTo(from.entry, 'suite-modules', { guest: from.guest, user: text(m?.user, 200).toLowerCase(), central: m?.central === true, staff: typeof m?.staff === 'boolean' ? m.staff : null, title: text(m?.title, 120), at: key(m?.at) ? m.at : '', waiting: Math.min(999, Math.max(0, Math.floor(Number(m?.waiting)) || 0)),
        desk: m?.desk && typeof m.desk === 'object' ? Object.fromEntries(Object.entries(m.desk).slice(0, 400).map(([n, l]) => [text(n, 120), list(l, 10).filter(key)])) : null,
        lists: { hotel: set(m?.lists?.hotel), business: set(m?.lists?.business), admin: list(m?.lists?.admin, 10).filter(key) } });
});
ipcMain.on('guest-suite-account', (event, a) => { const from = suiteEvent(event); if (from && !from.entry.isPrivate && (a?.busy || typeof a?.changed === 'boolean')) log.line('NOTE', a.busy ? 'Talio Enterprise could not open its menu (an app is full screen, or it was not ready)' : `Role ${a.changed ? 'changed' : 'did not change'}`); if (from) sendTo(from.entry, 'suite-account', { guest: from.guest, busy: a?.busy === true, password: a?.password === true, passkeys: a?.passkeys === true, sso: a?.sso === true, role: String(a?.role || '').slice(0, 40), ...(Array.isArray(a?.roles) ? { roles: a.roles.slice(0, 12).map(r => ({ name: String(r?.name || '').slice(0, 60), what: String(r?.what || '').slice(0, 120), on: r?.on === true })) } : {}), ...(typeof a?.changed === 'boolean' ? { changed: a.changed, why: String(a.why || '').slice(0, 160) } : {}) }); });
ipcMain.on('guest-suite-opened', (event, r) => { const from = suiteEvent(event); if (from && !from.entry.isPrivate) log.line('NOTE', `Module ${String(r?.key || '').replace(/[^a-z]/g, '').slice(0, 20)} ${r?.ok === true ? 'opened' : 'did not open'}`); if (from) sendTo(from.entry, 'suite-opened', { guest: from.guest, key: String(r?.key || '').slice(0, 20), ok: r?.ok === true, why: ['till', 'page'].includes(r?.why) ? r.why : '' }); });
ipcMain.on('guest-suite-forget', (event) => offline.forget(event.sender.id));
// Nothing in the launcher can be used until somebody signs in with a Talio account, each time Horizon is opened.
let person = null; // { name, user, online }; kept in memory only
let wanted = null; const popups = new Set();
async function setPerson(next) {
    if (!next) { signOuts++; offline.forgetConfirm(); unlockedUntil = 0; for (const a of askedPassword.values()) a.ok(null); }
    if (next && wanted?.user === next.user && wanted.online === next.online && wanted.name === next.name) return; // already busy with it
    wanted = next;
    if (person?.user === next?.user && person?.online === next?.online && person?.name === next?.name) return;
    if (next && !people.last) { people = { last: next.user, owner: people.owner || next.user }; writeJson('people.json', people); }
    if (next && people.last !== next.user) { person = null; await switchPerson(next.user); if (wanted !== next) return; }
    if (!next) for (const win of popups) win.destroy(); // windows that websites opened
    log.step('NOTE', !next ? 'Signed out' : next.online ? 'Signed in with Talio Enterprise' : 'Signed in without internet'); // who it is, is not written
    person = next;
    for (const entry of windows.values()) sendTo(entry, 'person', person);
    if (!next && locked && !hasTouch()) { locked = false; writeJson('locked.json', false); tellAll('locked', false); } // the sign-in page is in front now, and it asks for the password
}
// Nobody at the Mac for 15 minutes: sign out, with a warning one minute before. Time asleep counts too.
const tellAll = (event, data) => { for (const entry of windows.values()) sendTo(entry, event, data); };
const IDLE = 15 * 60; let idle = 0, lastTick = Date.now(), warned = false;
setInterval(() => {
    const now = Date.now(), slept = (now - lastTick) / 1000 - 10, was = idle; lastTick = now;
    idle = powerMonitor.getSystemIdleTime(); if (slept > 60) idle = Math.max(idle, was + slept);
    if (!person) { warned = false; return; }
    if (idle >= IDLE) { warned = false; tellAll('idle', { out: true }); return setPerson(null); }
    if ((idle >= IDLE - 60) !== warned) { warned = !warned; tellAll('idle', { warn: warned }); }
}, 10000);
handle('last-person', (_e, { user }) => { if (!people.last && typeof user === 'string' && user) { people = { last: user.slice(0, 200), owner: user.slice(0, 200) }; writeJson('people.json', people); } });
// Is Talio Enterprise reachable? Any answer counts: the encrypted connection proves it came from Talio Enterprise, not from a Wi-Fi
// sign-in page. Asked again before saying no: the first question after Horizon or the Mac starts can fail or be slow.
let asking = null;
const reachable = () => asking ||= (async () => {
    for (const ms of [6000, 10000]) {
        const t = Date.now(), says = (x) => log.line('NET', `Talio Enterprise ${x} after ${Date.now() - t} ms (${isMac ? 'macOS' : 'Windows'} says ${net.isOnline() ? 'online' : 'offline'})`);
        try { await session.fromPartition(PARTITION).fetch(`${SUITE}/`, { method: 'HEAD', cache: 'no-store', redirect: 'manual', signal: AbortSignal.timeout(ms) }); says('answers'); return true; } catch (error) { if (/redirect/i.test(String(error))) { says('answers'); return true; } says(`did not answer: ${log.clean(error?.message || error, 160)}`); }
        if (!net.isOnline()) return false;
        await new Promise(r => setTimeout(r, 700));
    }
    return false;
})().finally(() => { asking = null; });
handle('account', async () => { // if Talio Enterprise cannot be reached, who can sign in here?
    const online = await reachable();
    return { online, ready: prefs.offline ? offline.count() : 0 };
});
// Other Talio apps (apps.js). Only these can be started, found by their bundle id.
const appleSilicon = () => process.arch === 'arm64' || app.runningUnderARM64Translation === true;
const plainFetch = (url, options) => session.defaultSession.fetch(url, options);
const everywhere = (event, data) => { for (const entry of windows.values()) if (!entry.isPrivate) sendTo(entry, event, data); };
let lookedAt = 0;
async function lookForApps(byHand) { // new versions: once every 6 hours is enough, and GitHub allows only 60 questions an hour from one office
    if (!byHand && Date.now() - lookedAt < 6 * 3600000) return;
    lookedAt = Date.now(); if (!await talioApps.look(plainFetch, appleSilicon())) lookedAt = Date.now() - 5.5 * 3600000; // no internet: again in half an hour
    everywhere('apps-changed');
}
setInterval(() => { if (person) lookForApps(false); }, 10 * 60000);
handle('mac-apps', async (_e, { check }) => { const looking = lookForApps(check === true); if (check === true) await looking; if (!isMac && !isWin) return {};
    const all = await talioApps.list(appleSilicon());
    if (!all.Chrono.installed) all.Chrono.running = await localApp(); // installed another way, without its Mac app
    return all; });
handle('remove-mac-app', async (_e, { name }) => talioApps.remove(String(name), (file) => shell.trashItem(file)));
handle('show-mac-app', async (_e, { name }) => { const f = await talioApps.find(String(name)); if (f) shell.showItemInFolder(f.path); return !!f; });
handle('open-mac-app', async (_e, { name }) => { const f = await talioApps.find(String(name)); return f ? !(await shell.openPath(f.path)) : false; });
handle('get-mac-app', async (_e, { name }) => {
    let stage = '';
    const r = await talioApps.get(String(name), { fetcher: plainFetch, dir: app.getPath('downloads'), tmp: path.join(app.getPath('userData'), 'get'), appleSilicon: appleSilicon(), report: (p) => { if (p.state !== stage) log.line('NOTE', `${name}: ${stage = p.state}`); everywhere('app-progress', { name, ...p }); } });
    const opened = r.ok && !r.installed && !(await shell.openPath(r.file)); // not installed by Horizon: show the disk image
    if (r.ok) log.line('NOTE', `${name}: ${r.installed ? 'installed' : 'downloaded, not installed'}`); else if (!r.cancelled) log.problem(`Installing ${name}`, r.message || 'It did not work', r.open ? 'warning' : 'error');
    everywhere('app-progress', { name, state: 'done', ok: r.ok, installed: !!r.installed, opened, cancelled: !!r.cancelled, message: r.message, open: !!r.open });
    return r.open ? 'open' : r.ok;
});
handle('update-state', () => updates.status());
handle('check-update', () => updates.check(true));
handle('restart-to-update', async () => {
    for (const entry of windows.values()) if (!await mayLeave(entry)) return;
    for (const entry of windows.values()) entry.sure = true;
    if (updates.install(true)) app.quit();
});
handle('unsaved', (entry, { guest }) => { const c = guestOf(entry, guest); return c ? unsaved(c) : false; });
app.on('will-quit', () => { if (prefs.autoUpdate) updates.install(false); });
handle('close-mac-app', (_e, { name }) => talioApps.close(String(name), { show: (p) => shell.openPath(p) })); // show: its question about unsaved work comes to the front
handle('cancel-mac-app', (_e, { name }) => talioApps.cancel(name));
const localApp = async () => { try { await session.fromPartition(PARTITION).fetch('http://127.0.0.1:8765/', { method: 'GET', cache: 'no-store', signal: AbortSignal.timeout(2000) }); return true; } catch { return false; } };
handle('local-app', localApp);
handle('suite-prepare', (entry, { guest, role }) => { // the Talio page that waits for the next module
    const contents = guestOf(entry, guest); if (!contents || normalOrigin(contents.mainFrame.url) !== SUITE) return false;
    contents.setBackgroundThrottling(false); contents.mainFrame.send('suite-prepare', { role: typeof role === 'string' ? role.slice(0, 60) : undefined }); return true;
});
handle('suite-open-page', (entry, { guest, key, page }) => { // another page in a module that is already open in its tab
    const contents = guestOf(entry, guest);
    if (!contents || normalOrigin(contents.mainFrame.url) !== SUITE || !/^[a-z]{2,20}$/.test(key) || !PAGE_KEY.test(String(page))) return false;
    contents.mainFrame.send('suite-open-page', { key, page }); return true;
});
handle('suite-open-module', (entry, { guest, key, kind, place, role, page }) => {
    const contents = guestOf(entry, guest);
    if (!contents || normalOrigin(contents.mainFrame.url) !== SUITE || !/^[a-z]{2,20}$/.test(key)) return false;
    contents.mainFrame.send('suite-open-module', { key, kind: kind === 'business' ? 'business' : 'hotel', place: typeof place === 'string' ? place.slice(0, 120) : undefined, role: typeof role === 'string' ? role.slice(0, 60) : undefined, page: PAGE_KEY.test(String(page || '')) ? page : undefined });
    return true;
});
handle('suite-account', (entry, { guest, what, lang, name }) => {
    const contents = guestOf(entry, guest);
    if (!contents || normalOrigin(contents.mainFrame.url) !== SUITE || !['read', 'home', 'password', 'passkeys', 'sso', 'lang', 'role', 'roles', 'set-role'].includes(what)) return false;
    contents.mainFrame.send('suite-account', { what, lang: /^(en|la|th|fr|zh)$/.test(lang) ? lang : undefined, name: typeof name === 'string' ? name.slice(0, 60) : undefined });
    return true;
});
ipcMain.on('guest-signin', (event, s) => {
    const from = suiteEvent(event), text = (v) => String(v || '').slice(0, 400);
    if (from) sendTo(from.entry, 'signin-state', { guest: from.guest, state: text(s?.state), by: text(s?.by), text: text(s?.text), why: text(s?.why), error: text(s?.error), door: text(s?.door), busy: s?.busy === true });
});
handle('suite-do', (entry, { guest, what }) => { // Horizon's sign-in page, before anybody is signed in
    const contents = guestOf(entry, guest);
    if (person || !contents || normalOrigin(contents.mainFrame.url) !== SUITE || !['signin', 'code', 'mail', 'back', 'forgot', 'lang', 'stop'].includes(what?.action)) return false;
    const cut = (v, n) => typeof v === 'string' ? v.slice(0, n) : undefined;
    contents.mainFrame.send('suite-do', { action: what.action, username: cut(what.username, 120), password: cut(what.password, 200), door: cut(what.door, 10), code: cut(what.code, 6), lang: cut(what.lang, 2) });
    return true;
});
handle('person', () => person);
handle('sign-out', () => setPerson(null));
handle('show-main', () => { const main = [...windows.values()].find(w => w.kind === 'main'); if (main) { main.win.show(); main.win.focus(); } else createWindow(); });
handle('offline-sign-in', async (entry, { username, password }) => {
    if (!prefs.offline || entry.isPrivate) return { ok: false };
    const r = await offline.check(username, password);
    if (r.ok) await setPerson({ name: r.name, user: r.user, online: false });
    return r;
});
ipcMain.on('guest-typing', (event) => sendTo(ownerOf(event.sender), 'login-done', {}));
ipcMain.on('guest-login', (event, login) => {
    const from = guestEvent(event);
    if (!from || from.entry.isPrivate || !prefs.passwords || typeof login?.password !== 'string' || !login.password || login.password.length > 2000) return;
    const username = String(login.username || '').slice(0, 500), { origin, guest, entry } = from;
    if (origin === SUITE || vault.never(origin)) return; // Horizon's own page asks for the Talio password, so it is not saved here
    const same = vault.forOrigin(origin).find(i => i.username === username);
    if (same?.password === login.password) return;
    const waitingLogin = { origin, username, password: login.password };
    waitingLogins.set(guest, waitingLogin);
    setTimeout(() => { if (waitingLogins.get(guest) === waitingLogin) sendTo(entry, 'offer-password', { guest, origin, username, update: !!same }); }, 1500);
    setTimeout(() => { if (waitingLogins.get(guest) === waitingLogin) waitingLogins.delete(guest); }, 120000);
});
handle('answer-password', (entry, { guest, answer }) => {
    const login = waitingLogins.get(guest);
    if (!login || entry.isPrivate) return false;
    waitingLogins.delete(guest);
    if (answer === 'never') vault.addNever(login.origin);
    return answer === 'save' ? vault.put(login) : true;
});
handle('fill-password', async (entry, { guest, id, fresh }) => {
    const contents = guestOf(entry, guest);
    if (!contents) return false;
    const origin = normalOrigin(contents.mainFrame.url);
    if (!canHoldPasswords(origin)) return false;
    if (fresh) { contents.mainFrame.send('fill', { origin, password: vault.generate(), fresh: true }); return true; }
    const item = vault.get(id);
    if (item?.origin !== origin || !await unlock(entry, `fill in your password for ${new URL(origin).host}`)) return false;
    if (contents.isDestroyed() || normalOrigin(contents.mainFrame.url) !== origin) return false; // the page changed while asking
    contents.mainFrame.send('fill', { origin, username: item.username, password: item.password });
    vault.used(id);
    return true;
});
handle('passwords', () => ({ state: vault.status(), items: vault.list() }));
handle('show-password', async (entry, { id }) => (await unlock(entry, 'show a saved password')) ? vault.get(id)?.password ?? null : null);
handle('copy-password', async (entry, { id }) => {
    const item = vault.get(id);
    if (!item || !await unlock(entry, 'copy a saved password')) return false;
    await clipboard.writeText(item.password);
    setTimeout(async () => { if (await clipboard.readText() === item.password) clipboard.clear(); }, 60000);
    return true;
});
handle('save-password', async (entry, { id, url, username, password }) => {
    if (id) return (await unlock(entry, 'change a saved password')) && vault.edit(id, { username, password });
    const origin = normalOrigin(url);
    return canHoldPasswords(origin) && !!password && vault.put({ origin, username, password });
});
handle('delete-password', async (entry, { id }) => { if (!await unlock(entry, 'delete a saved password')) return false; vault.remove(id); return true; });
handle('make-password', () => vault.generate());
let importedFile = null;
handle('import-passwords', async (entry) => {
    const { canceled, filePaths } = await dialog.showOpenDialog(entry.win, { properties: ['openFile'], filters: [{ name: 'Passwords (CSV)', extensions: ['csv'] }] });
    if (canceled || !filePaths[0] || (await fs.promises.stat(filePaths[0])).size > 20e6) return null;
    const count = vault.importCsv(await fs.promises.readFile(filePaths[0], 'utf8'));
    importedFile = count === null ? null : filePaths[0];
    return { count, name: path.basename(filePaths[0]) };
});
handle('trash-import', async () => { if (importedFile) await shell.trashItem(importedFile); importedFile = null; return true; });
handle('tunnel', (entry, { action, team }) => { // Cloudflare's secure tunnel (tunnel.js)
    if (!isMac && !isWin) return { state: 'missing' };
    if (action === 'open') return shell.openPath(tunnel.APP).then(() => tunnel.status(plainFetch));
    return action === 'connect' ? tunnel.connect(String(team || '').trim().toLowerCase(), plainFetch) : action === 'disconnect' ? tunnel.disconnect(plainFetch) : tunnel.status(plainFetch);
});
handle('about', () => ({ copyright: COPYRIGHT, version: app.getVersion(), chromium: process.versions.chrome }));

// ---------- menu bar and keyboard shortcuts ----------
// Menus in the person's language. A spelling suggestion is marked raw: it is not Horizon's own word.
const ROLES = { undo: 'Undo', redo: 'Redo', cut: 'Cut', copy: 'Copy', paste: 'Paste', pasteAndMatchStyle: 'Paste and match style', selectAll: 'Select all', about: 'About Horizon Browser', hide: 'Hide Horizon Browser', hideOthers: 'Hide others', unhide: 'Show all', quit: 'Quit Horizon Browser', window: 'Window', minimize: 'Minimize', zoom: 'Zoom', front: 'Bring all to front', togglefullscreen: 'Full screen' };
function inWords(items) {
    return items.map(({ raw, ...item }) => {
        const label = raw ? item.label : tr(item.label || (words.lang() !== 'en' && ROLES[item.role]) || '');
        return { ...item, ...(label ? { label } : {}), ...(Array.isArray(item.submenu) ? { submenu: inWords(item.submenu) } : {}) };
    });
}
handle('set-language', (entry, { lang }) => {
    if (!words.LANGS.includes(lang) || words.lang() === lang) return;
    words.use(lang); buildMenu(); for (const other of windows.values()) if (other !== entry) sendTo(other, 'language', { lang });
});
handle('language', () => words.lang());
function buildMenu() {
    const cmd = (label, name, accelerator, extra = {}) => ({ label, accelerator, click: () => sendTo(focusedEntry(), 'command', { name, ...extra }) });
    const hidden = (item) => ({ ...item, visible: false, acceleratorWorksWhenHidden: true });
    Menu.setApplicationMenu(Menu.buildFromTemplate(inWords([
        ...(isMac ? [{ label: 'Horizon Browser', submenu: [{ role: 'about' }, { type: 'separator' }, cmd('Browser Settings...', 'settings', 'Cmd+,'), { type: 'separator' }, { role: 'services' }, { type: 'separator' }, { role: 'hide' }, { role: 'hideOthers' }, { role: 'unhide' }, { type: 'separator' }, { role: 'quit' }] }] : []),
        { label: 'File', submenu: [
            cmd('New Tab', 'new-tab', 'CmdOrCtrl+T'),
            { label: 'New Window', accelerator: 'CmdOrCtrl+N', click: () => createWindow({ kind: windows.size ? 'window' : 'main' }) },
            { label: 'New Private Window', accelerator: 'CmdOrCtrl+Shift+N', click: () => createWindow({ kind: 'private' }) },
            cmd('Reopen Closed Tab', 'reopen-tab', 'CmdOrCtrl+Shift+T'), { type: 'separator' },
            cmd('Close Tab', 'close-tab', 'CmdOrCtrl+W'), { label: 'Close Window', accelerator: 'CmdOrCtrl+Shift+W', role: 'close' }, { type: 'separator' },
            cmd('Save Page As...', 'save-page', 'CmdOrCtrl+S'), cmd('Save as PDF...', 'save-pdf'), cmd('Print...', 'print', 'CmdOrCtrl+P'), ...(isMac ? [] : [{ type: 'separator' }, { role: 'quit' }])] },
        { label: 'Edit', submenu: [{ role: 'undo' }, { role: 'redo' }, { type: 'separator' }, { role: 'cut' }, { role: 'copy' }, { role: 'paste' }, { role: 'pasteAndMatchStyle' }, { role: 'selectAll' }, { type: 'separator' },
            cmd('Find in Page...', 'find', 'CmdOrCtrl+F'), cmd('Find Next', 'find-next', 'CmdOrCtrl+G'), cmd('Find Previous', 'find-previous', 'CmdOrCtrl+Shift+G')] },
        { label: 'View', submenu: [
            cmd('Reload Page', 'reload', 'CmdOrCtrl+R'), cmd('Reload Without Cache', 'hard-reload', 'CmdOrCtrl+Shift+R'), ...(isMac ? [] : [hidden(cmd('Reload Page', 'reload', 'F5')), hidden(cmd('Reload Without Cache', 'hard-reload', 'Ctrl+F5'))]), { type: 'separator' },
            cmd('Zoom In', 'zoom-in', 'CmdOrCtrl+Plus'), hidden(cmd('Zoom In', 'zoom-in', 'CmdOrCtrl+=')), cmd('Zoom Out', 'zoom-out', 'CmdOrCtrl+-'), cmd('Actual Size', 'zoom-reset', 'CmdOrCtrl+0'), { type: 'separator' },
            cmd('Vertical Tabs', 'vertical', 'CmdOrCtrl+Shift+E'), cmd('Split View', 'split', 'CmdOrCtrl+Shift+S'), cmd('Reading Mode', 'reader', 'CmdOrCtrl+Alt+R'), cmd('Show or Hide Favorites Bar', 'toggle-bar', 'CmdOrCtrl+Shift+B'), { type: 'separator' },
            cmd('View Page Source', 'source', 'CmdOrCtrl+Alt+U'), cmd('Developer Tools', 'devtools', isMac ? 'Cmd+Alt+I' : 'Ctrl+Shift+I'), { type: 'separator' }, { role: 'togglefullscreen' }] },
        { label: 'History', submenu: [cmd('Back', 'back', 'CmdOrCtrl+['), cmd('Forward', 'forward', 'CmdOrCtrl+]'), ...(isMac ? [] : [hidden(cmd('Back', 'back', 'Alt+Left')), hidden(cmd('Forward', 'forward', 'Alt+Right')), hidden(cmd('Downloads', 'downloads', 'Ctrl+J'))]), { type: 'separator' }, cmd('Show History', 'history', isMac ? 'Cmd+Y' : 'Ctrl+H'), cmd('Clear Browsing Data...', 'clear', 'CmdOrCtrl+Shift+Backspace')] },
        { label: 'Favorites', submenu: [cmd('Add This Page to Favorites', 'bookmark', 'CmdOrCtrl+D'), cmd('Open Favorites Page', 'bookmarks', 'CmdOrCtrl+Alt+B'), cmd('Downloads', 'downloads', 'CmdOrCtrl+Shift+J'), cmd('Passwords', 'passwords')] },
        { label: 'Tab', submenu: [cmd('Next Tab', 'next-tab', 'Ctrl+Tab'), cmd('Previous Tab', 'previous-tab', 'Ctrl+Shift+Tab'), cmd('Search Tabs...', 'tab-search', 'CmdOrCtrl+Shift+A'), cmd('Open Location...', 'location', 'CmdOrCtrl+L'), { type: 'separator' }, cmd('Apps Launcher', 'launcher', 'CmdOrCtrl+Shift+L'),
            ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => hidden(cmd(`Tab ${n}`, 'tab-number', `CmdOrCtrl+${n}`, { n })))] },
        { label: 'Help', role: 'help', submenu: [{ label: 'Open the Horizon Log Folder', click: () => shell.openPath(log.open()) }, { label: 'Save a Problem Report...', click: saveReport }] },
        ...(isMac ? [{ role: 'window', submenu: [{ role: 'minimize' }, { role: 'zoom' }, { type: 'separator' }, { role: 'front' }] }] : [])
    ])));
}

// ---------- links and files opened from other apps ----------
function openFromOutside(url) {
    const entry = focusedEntry() || [...windows.values()].find(w => !w.isPrivate);
    if (!app.isReady() || !person || !entry || entry.isPrivate || !entry.ready) {
        pendingUrls.push(url);
        const main = [...windows.values()].find(w => !w.isPrivate);
        if (main) main.win.show(); else if (app.isReady()) createWindow(); // the sign-in page is what the person needs next
        return;
    }
    sendTo(entry, 'open-tab', { url }); entry.win.show();
}
handle('ready', (entry) => {
    entry.ready = true;
    if (entry.isPrivate || !person) return [];
    const urls = pendingUrls; pendingUrls = [];
    return urls;
});
app.on('open-url', (event, url) => { event.preventDefault(); const to = isWeb(url) ? url : toSuite(url); if (to) openFromOutside(to); });
app.on('open-file', (event, file) => { event.preventDefault(); if (/\.(html?|pdf)$/i.test(file)) openFromOutside(require('url').pathToFileURL(file).href); });

if (isWin) {
    const first = windowsOs.asked(process.argv); if (first) pendingUrls.push(first); // Horizon was started by a link or a file
    app.on('second-instance', (_event, argv, cwd) => { // started again: a link, a file, or the icon was pressed
        const url = windowsOs.asked(argv, cwd); if (url) openFromOutside(url);
        const entry = focusedEntry() || [...windows.values()].find(w => !w.isPrivate) || [...windows.values()][0];
        if (entry) { if (entry.win.isMinimized()) entry.win.restore(); entry.win.show(); entry.win.focus(); } else if (app.isReady()) createWindow();
    });
}
// Windows shows notifications of websites only for a program whose Start menu entry carries the same id
function nameForWindows() {
    const ID = 'com.talio.launcher'; app.setAppUserModelId(ID); if (!app.isPackaged) return;
    for (const link of [path.join(app.getPath('appData'), 'Microsoft\\Windows\\Start Menu\\Programs\\Horizon Browser.lnk'), path.join(app.getPath('desktop'), 'Horizon Browser.lnk')]) {
        try { const l = shell.readShortcutLink(link); if (l.appUserModelId !== ID && l.target.toLowerCase() === process.execPath.toLowerCase()) shell.writeShortcutLink(link, 'update', { target: l.target, appUserModelId: ID }); } catch { /* the person deleted it */ }
    }
}

// Only the launcher's own windows may hold website views
app.on('web-contents-created', (_event, contents) => {
    log.watch(contents, contents.getType() !== 'webview', () => !!(windows.get(contents.id) || ownerOf(contents))?.isPrivate);
    contents.on('will-attach-webview', (event) => { if (!windows.has(contents.id)) event.preventDefault(); });
});

let updateWas = '';
app.whenReady().then(() => {
    if (isWin) nameForWindows();
    log.start({ dir: path.join(app.getPath('home'), 'Horizon Log'), data: app.getPath('userData'), enabled: prefs.log = readJson('log.json', {}).on !== false });
    session.defaultSession.protocol.handle('talio-app', serveLauncher);
    people = { ...people, ...readJson('people.json', {}) }; openFilesOf(people.last);
    session.defaultSession.setPermissionRequestHandler((_c, permission, done) => done(AUTO_ALLOW.has(permission)));
    session.defaultSession.setPermissionCheckHandler((_c, permission) => AUTO_ALLOW.has(permission));
    locked = readJson('locked.json', false) === true && isMac && systemPreferences.canPromptTouchID();
    powerMonitor.on('shutdown', () => { for (const entry of windows.values()) entry.sure = true; });
    powerMonitor.on('lock-screen', lockAll); powerMonitor.on('suspend', lockAll);
    offline.start(dataFile('offline.bin'));
    fs.rm(dataFile('office'), { recursive: true, force: true }, () => {}); // copies of Aegis apps that 2.6 kept on the Mac
    safety.start({ dir: app.getPath('userData'), fetcher: (url, options) => session.defaultSession.fetch(url, options), onChange: () => { for (const entry of windows.values()) sendTo(entry, 'safety', safety.status()); } });
    talioApps.setup({ home: app.getPath('home'), book: path.join(app.getPath('userData'), 'apps.json'), share: () => prefs.shareSpeed });
    const last = updates.start({ fetcher: (url, options) => session.defaultSession.fetch(url, options), auto: () => prefs.autoUpdate, tell: (s) => { if (s.state !== updateWas) { updateWas = s.state; if (s.state === 'error' || (s.state === 'idle' && s.message)) log.problem('Updating Horizon', s.message); else log.line('NOTE', `Update of Horizon: ${s.state}${s.version ? ` ${s.version}` : ''}`); } for (const entry of windows.values()) sendTo(entry, 'update', s); } });
    if (last === 'ok') console.log(`Updated to ${app.getVersion()}`);
    app.setAboutPanelOptions({ applicationName: 'Horizon Browser', applicationVersion: app.getVersion(), version: '', copyright: `${COPYRIGHT}\nMade by Talio Enterprise`, credits: 'Based on Chromium and Electron. Open-source parts belong to their authors.' });
    buildMenu();
    createWindow();
    app.on('activate', () => { if (!windows.size) createWindow(); });
});
app.on('window-all-closed', () => { setPerson(null); if (!isMac) app.quit(); });
