const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('talioNative', {
    clearBrowsingData: (what) => ipcRenderer.invoke('clear-browsing-data', { cookies: !!what.cookies, cache: !!what.cache })
});
