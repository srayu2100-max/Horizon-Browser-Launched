const { app, BrowserWindow, ClipboardItem, Menu, clipboard, dialog, ipcMain, nativeTheme, protocol, session, shell, systemPreferences, webContents } = require('electron');
const fs = require('fs');
const path = require('path');
const TRACKERS = new Set(require('./trackers.json'));

const PARTITION = 'persist:orbit';
const LAUNCHER = 'talio-app://launcher/';
const isMac = process.platform === 'darwin';
const isWeb = (url) => /^https?:\/\//i.test(url);
const windows = new Map(); // webContents id -> { win, partition, isPrivate }
const prefs = { theme: 'system', trackers: true, gpc: true, askDownload: false };
let privateCount = 0;
let pendingUrls = [];

// The launcher has its own address instead of file://, so no file on the Mac shares its data
protocol.registerSchemesAsPrivileged([{ scheme: 'talio-app', privileges: { standard: true, secure: true } }]);
const PAGE_TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2' };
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

function createWindow({ kind = 'main', url = '' } = {}) {
    const isPrivate = kind === 'private';
    const partition = isPrivate ? `private-${++privateCount}` : PARTITION;
    const win = new BrowserWindow({
        width: 1280, height: 820, minWidth: 720, minHeight: 560,
        title: isPrivate ? 'Talio (Private)' : 'Talio', show: false,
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

    win.webContents.on('will-navigate', (event) => event.preventDefault());
    win.webContents.setWindowOpenHandler(({ url: target }) => {
        if (isWeb(target)) shell.openExternal(target);
        return { action: 'deny' };
    });
    win.webContents.on('will-attach-webview', (event, webPrefs, params) => {
        delete webPrefs.preload;
        Object.assign(webPrefs, { nodeIntegration: false, nodeIntegrationInSubFrames: false, contextIsolation: true, sandbox: true, webSecurity: true, allowRunningInsecureContent: false, plugins: true });
        if (params.partition !== partition) event.preventDefault();
    });
    win.webContents.on('did-attach-webview', (_event, contents) => setupGuest(contents, entry));

    win.once('ready-to-show', () => win.show());
    win.loadURL(`${LAUNCHER}index.html?${new URLSearchParams({ kind, partition, url })}`);
    return entry;
}

// ---------- websites ----------
function setupGuest(contents, entry) {
    contents.setWindowOpenHandler(({ url, disposition }) => {
        if (disposition === 'new-window' && (isWeb(url) || url === 'about:blank')) {
            // Real popups (sign-in windows and similar) keep their link to the page that opened them
            return { action: 'allow', overrideBrowserWindowOptions: { width: 560, height: 680, autoHideMenuBar: true, webPreferences: { preload: undefined, nodeIntegration: false, contextIsolation: true, sandbox: true } } };
        }
        if (isWeb(url)) sendTo(entry, 'open-tab', { url, background: disposition === 'background-tab' });
        return { action: 'deny' };
    });
    contents.on('did-create-window', (child) => {
        child.webContents.on('page-title-updated', () => {
            let host = ''; try { host = new URL(child.webContents.getURL()).host; } catch { /* blank */ }
            child.setTitle(host ? `${host} - ${child.webContents.getTitle()}` : 'Talio');
        });
        child.webContents.setWindowOpenHandler(({ url }) => {
            if (isWeb(url)) sendTo(entry, 'open-tab', { url });
            return { action: 'deny' };
        });
        child.webContents.on('will-navigate', blockOddSchemes);
    });
    contents.on('will-navigate', blockOddSchemes);
    contents.on('did-start-navigation', (event) => {
        if (!event.isMainFrame || event.isSameDocument) return;
        blockedCount.set(contents, 0);
        sendTo(entry, 'blocked', { id: contents.id, count: 0 });
    });
    contents.on('context-menu', (_event, p) => showPageMenu(contents, entry, p));
}
function blockOddSchemes(event) {
    if (/^(https?|about|blob):/i.test(event.url)) return;
    event.preventDefault();
}

function showPageMenu(contents, entry, p) {
    const items = [];
    const sep = () => { if (items.length && items.at(-1).type !== 'separator') items.push({ type: 'separator' }); };
    const open = (url, extra = {}) => sendTo(entry, 'open-tab', { url, ...extra });
    for (const word of p.dictionarySuggestions.slice(0, 5)) items.push({ label: word, click: () => contents.replaceMisspelling(word) });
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
            { label: `Search the Web for "${text.slice(0, 30)}${text.length > 30 ? '...' : ''}"`, click: () => sendTo(entry, 'command', { name: 'search', text: text.slice(0, 500) }) },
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
    items.push({ label: 'Inspect', click: () => contents.inspectElement(p.x, p.y) });
    Menu.buildFromTemplate(items).popup({ window: entry.win });
}

const askPathFor = new Set();
function saveAs(contents, url) { askPathFor.add(url); contents.downloadURL(url); }

// ---------- sessions: downloads, tracker blocking, permissions ----------
const configured = new WeakSet();
const blockedCount = new WeakMap(); // trackers stopped on the page being shown
const downloads = new Map(); // id -> record
const liveItems = new Map(); // id -> DownloadItem
let downloadTimer = null;

function visibleDownloads(entry) {
    return [...downloads.values()].filter(d => d.isPrivate ? d.partition === entry.partition : !entry.isPrivate).sort((a, b) => b.time - a.time);
}
function downloadsChanged(now) {
    const push = () => {
        downloadTimer = null;
        for (const entry of windows.values()) sendTo(entry, 'downloads', visibleDownloads(entry));
        writeJson('downloads.json', [...downloads.values()].filter(d => !d.isPrivate).slice(-200));
    };
    if (now) { clearTimeout(downloadTimer); push(); } else downloadTimer ??= setTimeout(push, 300);
}
function freePath(name) {
    const { name: base, ext } = path.parse(path.basename(name) || 'download');
    let file = path.join(app.getPath('downloads'), base + ext);
    for (let i = 1; fs.existsSync(file) || [...downloads.values()].some(d => d.state === 'progressing' && d.path === file); i++) file = path.join(app.getPath('downloads'), `${base} (${i})${ext}`);
    return file;
}
const siteOf = (host) => host.split('.').slice(-2).join('.');
function isTracker(host) {
    for (let h = host; h.includes('.'); h = h.slice(h.indexOf('.') + 1)) if (TRACKERS.has(h)) return true;
    return false;
}

function configureSession(ses, isPrivate) {
    if (configured.has(ses)) return;
    configured.add(ses);
    const partition = isPrivate ? `private-${privateCount}` : PARTITION;

    ses.on('will-download', (_event, item) => {
        const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        const ask = askPathFor.delete(item.getURL()) || prefs.askDownload;
        if (!ask) item.setSavePath(freePath(item.getFilename()));
        else item.setSaveDialogOptions({ defaultPath: path.join(app.getPath('downloads'), path.basename(item.getFilename())) });
        const record = { id, partition, isPrivate, url: item.getURL().slice(0, 2000), name: item.getFilename(), path: item.getSavePath(), total: item.getTotalBytes(), received: 0, state: 'progressing', paused: false, time: Date.now() };
        downloads.set(id, record); liveItems.set(id, item);
        const update = (state) => Object.assign(record, { path: item.getSavePath(), name: path.basename(item.getSavePath() || record.name), received: item.getReceivedBytes(), total: item.getTotalBytes(), state, paused: state === 'progressing' && item.isPaused() });
        item.on('updated', (_e, state) => { update(state); downloadsChanged(); });
        item.once('done', (_e, state) => { update(state); liveItems.delete(id); downloadsChanged(true); });
        downloadsChanged(true);
    });

    ses.webRequest.onBeforeRequest({ urls: ['*://*/*'] }, (details, done) => {
        if (!prefs.trackers || details.resourceType === 'mainFrame' || !details.webContentsId) return done({});
        try {
            const host = new URL(details.url).hostname;
            if (!isTracker(host)) return done({});
            const contents = webContents.fromId(details.webContentsId);
            const top = new URL(contents.getURL()).hostname;
            if (siteOf(host) === siteOf(top)) return done({});
            const count = (blockedCount.get(contents) || 0) + 1;
            blockedCount.set(contents, count);
            sendTo(ownerOf(contents), 'blocked', { id: details.webContentsId, count });
            return done({ cancel: true });
        } catch { return done({}); }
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
    ses.setDisplayMediaRequestHandler((_request, done) => done({}), { useSystemPicker: true });
}

const AUTO_ALLOW = new Set(['fullscreen', 'clipboard-sanitized-write', 'pointerLock']);
const ASKABLE = new Set(['camera', 'microphone', 'notifications', 'clipboard-read', 'display-capture']);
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
            writeJson('permissions.json', permissions);
        }
    }
    if (allow && isMac) for (const kind of kinds) if (kind === 'camera' || kind === 'microphone') allow = (await systemPreferences.askForMediaAccess(kind)) && allow;
    done(allow);
}

// ---------- requests from the launcher page ----------
function handle(name, fn) {
    ipcMain.handle(name, (event, arg) => {
        const entry = windows.get(event.sender.id);
        if (!entry || event.senderFrame !== event.sender.mainFrame || !event.senderFrame.url.startsWith(LAUNCHER)) return null;
        return fn(entry, arg ?? {}, event);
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

handle('new-window', (_e, { kind, url }) => { createWindow({ kind: kind === 'private' ? 'private' : 'window', url: isWeb(url || '') ? url : '' }); });
handle('close-window', (entry) => entry.win.close());
handle('set-prefs', (_e, next) => {
    for (const key of ['trackers', 'gpc', 'askDownload']) if (typeof next[key] === 'boolean') prefs[key] = next[key];
    if (['system', 'light', 'dark'].includes(next.theme)) nativeTheme.themeSource = prefs.theme = next.theme;
});
handle('clear-browsing-data', async (entry, { cookies, cache, origin }) => {
    const ses = session.fromPartition(entry.partition);
    if (cookies) await ses.clearStorageData(origin ? { origin: normalOrigin(origin) } : undefined);
    if (cookies && !origin) await ses.clearAuthCache();
    if (cache) await ses.clearCache();
    return true;
});
handle('downloads', (entry) => visibleDownloads(entry));
handle('download-action', async (entry, { id, action }) => {
    if (action === 'clear') { for (const d of visibleDownloads(entry)) if (d.state !== 'progressing') downloads.delete(d.id); return downloadsChanged(true); }
    const record = downloads.get(id), item = liveItems.get(id);
    if (!record || !visibleDownloads(entry).includes(record)) return;
    if (item && action === 'pause') { item.pause(); record.paused = true; }
    if (item && action === 'resume') { item.resume(); record.paused = false; }
    if (item && action === 'cancel') item.cancel();
    if (action === 'show') shell.showItemInFolder(record.path);
    if (action === 'open' && record.state === 'completed') return (await shell.openPath(record.path)) || '';
    if (action === 'remove' && !item) downloads.delete(id);
    downloadsChanged(true);
});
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
handle('export-bookmarks', (entry, { html }) => saveFile(entry, 'Talio Bookmarks.html', String(html), [{ name: 'Bookmarks', extensions: ['html'] }]));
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
handle('forget-permission', (_e, { origin }) => { delete permissions[origin]; writeJson('permissions.json', permissions); return permissions; });
handle('default-browser', (_e, { set }) => {
    if (set) { app.setAsDefaultProtocolClient('http'); app.setAsDefaultProtocolClient('https'); }
    return app.isDefaultProtocolClient('https');
});
handle('about', () => ({ version: app.getVersion(), chromium: process.versions.chrome }));

// ---------- menu bar and keyboard shortcuts ----------
function buildMenu() {
    const cmd = (label, name, accelerator, extra = {}) => ({ label, accelerator, click: () => sendTo(focusedEntry(), 'command', { name, ...extra }) });
    const hidden = (item) => ({ ...item, visible: false, acceleratorWorksWhenHidden: true });
    Menu.setApplicationMenu(Menu.buildFromTemplate([
        ...(isMac ? [{ label: 'Talio', submenu: [{ role: 'about' }, { type: 'separator' }, cmd('Browser Settings...', 'settings', 'Cmd+,'), { type: 'separator' }, { role: 'services' }, { type: 'separator' }, { role: 'hide' }, { role: 'hideOthers' }, { role: 'unhide' }, { type: 'separator' }, { role: 'quit' }] }] : []),
        { label: 'File', submenu: [
            cmd('New Tab', 'new-tab', 'CmdOrCtrl+T'),
            { label: 'New Window', accelerator: 'CmdOrCtrl+N', click: () => createWindow({ kind: windows.size ? 'window' : 'main' }) },
            { label: 'New Private Window', accelerator: 'CmdOrCtrl+Shift+N', click: () => createWindow({ kind: 'private' }) },
            cmd('Reopen Closed Tab', 'reopen-tab', 'CmdOrCtrl+Shift+T'), { type: 'separator' },
            cmd('Close Tab', 'close-tab', 'CmdOrCtrl+W'), { label: 'Close Window', accelerator: 'CmdOrCtrl+Shift+W', role: 'close' }, { type: 'separator' },
            cmd('Save Page As...', 'save-page', 'CmdOrCtrl+S'), cmd('Save as PDF...', 'save-pdf'), cmd('Print...', 'print', 'CmdOrCtrl+P')] },
        { label: 'Edit', submenu: [{ role: 'undo' }, { role: 'redo' }, { type: 'separator' }, { role: 'cut' }, { role: 'copy' }, { role: 'paste' }, { role: 'pasteAndMatchStyle' }, { role: 'selectAll' }, { type: 'separator' },
            cmd('Find in Page...', 'find', 'CmdOrCtrl+F'), cmd('Find Next', 'find-next', 'CmdOrCtrl+G'), cmd('Find Previous', 'find-previous', 'CmdOrCtrl+Shift+G')] },
        { label: 'View', submenu: [
            cmd('Reload Page', 'reload', 'CmdOrCtrl+R'), cmd('Reload Without Cache', 'hard-reload', 'CmdOrCtrl+Shift+R'), { type: 'separator' },
            cmd('Zoom In', 'zoom-in', 'CmdOrCtrl+Plus'), hidden(cmd('Zoom In', 'zoom-in', 'CmdOrCtrl+=')), cmd('Zoom Out', 'zoom-out', 'CmdOrCtrl+-'), cmd('Actual Size', 'zoom-reset', 'CmdOrCtrl+0'), { type: 'separator' },
            cmd('Vertical Tabs', 'vertical', 'CmdOrCtrl+Shift+E'), cmd('Split View', 'split', 'CmdOrCtrl+Shift+S'), cmd('Reading Mode', 'reader', 'CmdOrCtrl+Alt+R'), cmd('Show Bookmarks Bar', 'toggle-bar', 'CmdOrCtrl+Shift+B'), { type: 'separator' },
            cmd('View Page Source', 'source', 'CmdOrCtrl+Alt+U'), cmd('Developer Tools', 'devtools', isMac ? 'Cmd+Alt+I' : 'Ctrl+Shift+I'), { type: 'separator' }, { role: 'togglefullscreen' }] },
        { label: 'History', submenu: [cmd('Back', 'back', 'CmdOrCtrl+['), cmd('Forward', 'forward', 'CmdOrCtrl+]'), { type: 'separator' }, cmd('Show History', 'history', isMac ? 'Cmd+Y' : 'Ctrl+H'), cmd('Clear Browsing Data...', 'clear', 'CmdOrCtrl+Shift+Backspace')] },
        { label: 'Bookmarks', submenu: [cmd('Bookmark This Tab', 'bookmark', 'CmdOrCtrl+D'), cmd('Bookmark Manager', 'bookmarks', 'CmdOrCtrl+Alt+B'), cmd('Downloads', 'downloads', 'CmdOrCtrl+Shift+J')] },
        { label: 'Tab', submenu: [cmd('Next Tab', 'next-tab', 'Ctrl+Tab'), cmd('Previous Tab', 'previous-tab', 'Ctrl+Shift+Tab'), cmd('Search Tabs...', 'tab-search', 'CmdOrCtrl+Shift+A'), cmd('Open Location...', 'location', 'CmdOrCtrl+L'), { type: 'separator' }, cmd('Apps Launcher', 'launcher', 'CmdOrCtrl+Shift+L'),
            ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => hidden(cmd(`Tab ${n}`, 'tab-number', `CmdOrCtrl+${n}`, { n })))] },
        { role: 'windowMenu' }
    ]));
}

// ---------- links and files opened from other apps ----------
function openFromOutside(url) {
    const entry = focusedEntry() || [...windows.values()].find(w => !w.isPrivate);
    if (!app.isReady() || !entry || entry.isPrivate || !entry.ready) {
        pendingUrls.push(url);
        if (app.isReady() && ![...windows.values()].some(w => !w.isPrivate)) createWindow();
        return;
    }
    sendTo(entry, 'open-tab', { url }); entry.win.show();
}
handle('ready', (entry) => {
    entry.ready = true;
    if (entry.isPrivate) return [];
    const urls = pendingUrls; pendingUrls = [];
    return urls;
});
app.on('open-url', (event, url) => { event.preventDefault(); if (isWeb(url)) openFromOutside(url); });
app.on('open-file', (event, file) => { event.preventDefault(); if (/\.(html?|pdf)$/i.test(file)) openFromOutside(require('url').pathToFileURL(file).href); });

// Only the launcher's own windows may hold website views
app.on('web-contents-created', (_event, contents) => {
    contents.on('will-attach-webview', (event) => { if (!windows.has(contents.id)) event.preventDefault(); });
});

app.whenReady().then(() => {
    session.defaultSession.protocol.handle('talio-app', serveLauncher);
    permissions = readJson('permissions.json', {});
    for (const d of readJson('downloads.json', [])) downloads.set(d.id, { ...d, state: d.state === 'progressing' ? 'interrupted' : d.state, paused: false });
    session.defaultSession.setPermissionRequestHandler((_c, permission, done) => done(AUTO_ALLOW.has(permission)));
    session.defaultSession.setPermissionCheckHandler((_c, permission) => AUTO_ALLOW.has(permission));
    buildMenu();
    createWindow();
    app.on('activate', () => { if (!windows.size) createWindow(); });
});
app.on('window-all-closed', () => { if (!isMac) app.quit(); });
