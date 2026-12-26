const { contextBridge, ipcRenderer } = require('electron');
const CALLS = ['ready', 'new-window', 'close-window', 'set-prefs', 'clear-browsing-data', 'downloads', 'download-action', 'favicon', 'screenshot', 'save-pdf', 'save-page', 'export-bookmarks', 'import-bookmarks', 'permission-answer', 'permissions', 'forget-permission', 'default-browser', 'about', 'safety', 'update-safety', 'allow-danger', 'allow-plain', 'lock-state', 'unlock-app', 'answer-password', 'fill-password', 'passwords', 'show-password', 'copy-password', 'save-password', 'delete-password', 'make-password', 'account', 'person', 'sign-out', 'suite-do', 'show-main', 'offline-sign-in', 'suite-open', 'mac-apps', 'open-mac-app', 'get-mac-app', 'update-state', 'check-update', 'restart-to-update', 'cancel-mac-app', 'local-app', 'import-passwords', 'trash-import'];
const EVENTS = ['command', 'open-tab', 'downloads', 'blocked', 'permission', 'permission-cancelled', 'safety', 'load-failed', 'locked', 'login-field', 'login-done', 'offer-password', 'suite-user', 'person', 'suite-lost', 'app-progress', 'signin-state', 'update'];
contextBridge.exposeInMainWorld('talioNative', {
    call: (name, arg) => CALLS.includes(name) ? ipcRenderer.invoke(name, arg) : Promise.reject(new Error('Unknown call')),
    on: (name, fn) => { if (EVENTS.includes(name)) ipcRenderer.on(name, (_event, data) => fn(data)); }
});
