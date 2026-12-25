const { contextBridge, ipcRenderer } = require('electron');
const CALLS = ['ready', 'new-window', 'close-window', 'set-prefs', 'clear-browsing-data', 'downloads', 'download-action', 'favicon', 'screenshot', 'save-pdf', 'save-page', 'export-bookmarks', 'import-bookmarks', 'permission-answer', 'permissions', 'forget-permission', 'default-browser', 'about'];
const EVENTS = ['command', 'open-tab', 'downloads', 'blocked', 'permission', 'permission-cancelled'];
contextBridge.exposeInMainWorld('talioNative', {
    call: (name, arg) => CALLS.includes(name) ? ipcRenderer.invoke(name, arg) : Promise.reject(new Error('Unknown call')),
    on: (name, fn) => { if (EVENTS.includes(name)) ipcRenderer.on(name, (_event, data) => fn(data)); }
});
