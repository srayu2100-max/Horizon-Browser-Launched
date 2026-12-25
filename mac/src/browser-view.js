// Keeps the address bar and the active tab in step with the page being shown.
(() => {
    const view = document.getElementById('browser-frame');
    function sync(event) {
        if (event.isMainFrame === false || !/^https?:/i.test(event.url)) return;
        // Quotes and backslashes are encoded because addresses are placed in inline handlers
        const url = event.url.replace(/'/g, '%27').replace(/\\/g, '%5C');
        const tab = browserTabs.find(t => t.id === activeTabId);
        if (!tab || tab.url === 'chrome://newtab') return;
        tab.url = url;
        tab.title = new URL(url).hostname;
        document.getElementById('browser-url').value = url;
        renderBrowserTabs();
        updateFavoriteStar();
    }
    view.addEventListener('did-navigate', sync);
    view.addEventListener('did-navigate-in-page', sync);
    view.addEventListener('did-fail-load', (event) => {
        if (event.isMainFrame && event.errorCode !== -3 && !document.getElementById('view-browser').classList.contains('hidden')) {
            showToast('This page could not be loaded');
        }
    });
})();
