const { app, BrowserWindow, Menu, ipcMain, session, shell } = require('electron');
const path = require('path');

const BROWSER_PARTITION = 'persist:orbit';
const isWeb = (url) => /^https?:\/\//i.test(url);
let win = null;

function createWindow() {
    win = new BrowserWindow({
        width: 1280, height: 820, minWidth: 720, minHeight: 560,
        title: 'Talio', backgroundColor: '#f8fafc',
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true, nodeIntegration: false, sandbox: true, webviewTag: true
        }
    });
    win.loadFile(path.join(__dirname, 'app', 'index.html'));
    win.on('closed', () => { win = null; });

    // The launcher page never leaves the app; outside links go to the default browser
    win.webContents.on('will-navigate', (event) => event.preventDefault());
    win.webContents.setWindowOpenHandler(({ url }) => {
        if (isWeb(url)) shell.openExternal(url);
        return { action: 'deny' };
    });

    // Websites get no access to the launcher or the computer
    win.webContents.on('will-attach-webview', (event, prefs, params) => {
        delete prefs.preload;
        prefs.nodeIntegration = false;
        prefs.contextIsolation = true;
        prefs.sandbox = true;
        prefs.webSecurity = true;
        if (params.partition !== BROWSER_PARTITION) event.preventDefault();
    });
    win.webContents.on('did-attach-webview', (_event, contents) => {
        contents.setWindowOpenHandler(({ url }) => {
            if (isWeb(url)) contents.loadURL(url).catch(() => {});
            return { action: 'deny' };
        });
        contents.on('will-navigate', (event) => { if (!isWeb(event.url)) event.preventDefault(); });
    });
}

app.whenReady().then(() => {
    // Camera, microphone, location, notifications and so on are refused
    const allowed = new Set(['fullscreen', 'clipboard-sanitized-write']);
    for (const ses of [session.defaultSession, session.fromPartition(BROWSER_PARTITION)]) {
        ses.setPermissionRequestHandler((_wc, permission, done) => done(allowed.has(permission)));
        ses.setPermissionCheckHandler((_wc, permission) => allowed.has(permission));
    }
    ipcMain.handle('clear-browsing-data', async (event, what) => {
        if (!win || event.sender !== win.webContents) return;
        const ses = session.fromPartition(BROWSER_PARTITION);
        if (what?.cookies) await ses.clearStorageData();
        if (what?.cache) await ses.clearCache();
    });
    Menu.setApplicationMenu(Menu.buildFromTemplate([
        ...(process.platform === 'darwin' ? [{ role: 'appMenu' }] : []),
        { role: 'editMenu' }, { role: 'viewMenu' }, { role: 'windowMenu' }
    ]));
    createWindow();
    app.on('activate', () => { if (!win) createWindow(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
