// Turns the web launcher (index.html) into the page used by the Mac app.
const fs = require('fs'), path = require('path');
let s = fs.readFileSync(process.argv[2], 'utf8');
function swap(find, put) {
    const n = typeof find === 'string' ? s.split(find).length - 1 : (s.match(new RegExp(find.source, 'g')) || []).length;
    if (n !== 1) throw new Error(`Expected 1 match, found ${n}: ${find}`);
    s = s.replace(find, () => put);
}
// Bundled styles and font instead of loading them from the web
swap(/\s*<style id="tw">[\s\S]*?<\/style>/, ''); // the web version's styles; the app has its own file
swap(/<meta http-equiv="Content-Security-Policy"[^>]*>/, `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; frame-src 'none'; form-action 'none'; base-uri 'none'" />
    <link rel="stylesheet" href="tw.css" /><link rel="stylesheet" href="inter.css" />`);
swap(/\s*<link rel="preconnect" href="https:\/\/fonts\.googleapis\.com" \/>/, '');
swap(/\s*<link rel="preconnect" href="https:\/\/fonts\.gstatic\.com" crossorigin \/>/, '');
swap(/\s*<link href="https:\/\/fonts\.googleapis\.com[^>]*>/, '');
// The Mac app has its own browser (src/browser.js), so the web version's browser and its windows are left out
swap(/        <section id="view-browser"[\s\S]*?(?=        <!-- =+ LAUNCHER SETTINGS VIEW)/, '        <section id="view-browser" class="hidden"></section>\n\n');
// and so are its settings: the Mac app has one Settings page for everything
swap(/        <section id="view-settings"[\s\S]*?<\/section>/, '        <section id="view-settings" class="hidden"></section>');
s = s.replace(/^ +#view-settings .*\n/gm, ''); // their styles too
swap('<link rel="stylesheet" href="inter.css" />', '<link rel="stylesheet" href="inter.css" /><link rel="stylesheet" href="browser.css" />');
swap(/<\/body>/, `    <script src="words.js"></script>
    <script src="signin.js"></script>
    <script src="modules.js"></script>
    <script src="downloads.js"></script>
    <script src="browser.js"></script>\n</body>`);
fs.mkdirSync(path.join(__dirname, 'app'), { recursive: true });
fs.writeFileSync(path.join(__dirname, 'app/index.html'), s);
for (const file of ['signin.js', 'modules.js', 'downloads.js', 'browser.js', 'browser.css', 'eye.svg', 'login-day.svg', 'login-night.svg', 'day.svg', 'night.svg', 'horizon.svg']) fs.copyFileSync(path.join(__dirname, 'src', file), path.join(__dirname, 'app', file));
fs.copyFileSync(path.join(__dirname, 'words.js'), path.join(__dirname, 'app/words.js'));
fs.copyFileSync(path.join(__dirname, 'node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2'), path.join(__dirname, 'app/inter.woff2'));
fs.writeFileSync(path.join(__dirname, 'app/inter.css'), "@font-face{font-family:'Inter';font-weight:100 900;src:url(inter.woff2) format('woff2')}");
fs.copyFileSync(path.join(__dirname, 'node_modules/@fontsource-variable/outfit/files/outfit-latin-wght-normal.woff2'), path.join(__dirname, 'app/outfit.woff2'));
