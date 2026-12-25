// Turns the web launcher (index.html) into the page used by the Mac app.
const fs = require('fs'), path = require('path');
let s = fs.readFileSync(process.argv[2], 'utf8');
function swap(find, put) {
    const n = typeof find === 'string' ? s.split(find).length - 1 : (s.match(new RegExp(find.source, 'g')) || []).length;
    if (n !== 1) throw new Error(`Expected 1 match, found ${n}: ${find}`);
    s = s.replace(find, () => put);
}
// Bundled styles and font instead of loading them from the web
swap('<script src="https://cdn.tailwindcss.com"></script>', `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; base-uri 'none'" />
    <link rel="stylesheet" href="tw.css" /><link rel="stylesheet" href="inter.css" />`);
swap(/\s*<link rel="preconnect" href="https:\/\/fonts\.googleapis\.com" \/>/, '');
swap(/\s*<link rel="preconnect" href="https:\/\/fonts\.gstatic\.com" crossorigin \/>/, '');
swap(/\s*<link href="https:\/\/fonts\.googleapis\.com[^>]*>/, '');
// A real browser view instead of an iframe
swap(/<iframe\s+id="browser-frame"[\s\S]*?<\/iframe>/, `<webview id="browser-frame" src="https://talioenterprisesuite.cloud/" partition="persist:orbit" allowpopups class="w-full h-full origin-top-left"></webview>`);
swap("document.getElementById('browser-frame').contentWindow.history.back()", "document.getElementById('browser-frame').goBack()");
swap("document.getElementById('browser-frame').contentWindow.history.forward()", "document.getElementById('browser-frame').goForward()");
swap(/            frame\.src = current;\n/, "            try { frame.reload(); } catch (e) { frame.src = current; }\n");
// Clearing cookies and cache really does it here
swap('            saveBrowserData();\n            renderHistoryList();\n            renderDownloadsList();\n            closeDeleteDataModal();',
`            window.talioNative?.clearBrowsingData({
                cookies: document.getElementById('clr-cookies')?.checked,
                cache: document.getElementById('clr-cache')?.checked
            });
            saveBrowserData();
            renderHistoryList();
            renderDownloadsList();
            closeDeleteDataModal();`);
// Tabs share one session, so a private window would not be private
swap(/                    <button onclick="[^"]*InPrivate window opened[^"]*"[\s\S]*?<\/button>\n/, '');
swap(/<\/body>/, `    <script src="browser-view.js"></script>\n</body>`);
fs.mkdirSync(path.join(__dirname, 'app'), { recursive: true });
fs.writeFileSync(path.join(__dirname, 'app/index.html'), s);
fs.copyFileSync(path.join(__dirname, 'src/browser-view.js'), path.join(__dirname, 'app/browser-view.js'));
fs.copyFileSync(path.join(__dirname, 'node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2'), path.join(__dirname, 'app/inter.woff2'));
fs.writeFileSync(path.join(__dirname, 'app/inter.css'), "@font-face{font-family:'Inter';font-weight:100 900;src:url(inter.woff2) format('woff2')}");
