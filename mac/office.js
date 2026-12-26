// Aegis without internet. Four Aegis apps are whole apps by themselves (a page, its code and its engine), so Horizon can
// keep a copy on this Mac and open it when there is no internet. The other Aegis apps are part of Talio Enterprise's own page.
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { promisify } = require('util');
const gunzip = promisify(zlib.gunzip);
const SCHEME = 'talio-office', FROM = 'https://talioenterprisesuite.cloud';
const APPS = { WordCraft: 'wordcraft', GridCraft: 'gridcraft', DeckCraft: 'deckcraft', PdfCraft: 'pdfcraft' };
const MAX = 120e6, DAY = 864e5;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.wasm': 'application/octet-stream', '.json': 'application/json; charset=utf-8' };
// The saved copy may only talk to itself: it cannot send anything out, and no website can show it inside its own page.
const POLICY = "default-src 'self' data: blob:; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' blob:; style-src 'self' 'unsafe-inline'; connect-src 'self' data: blob:; frame-ancestors 'none'; form-action 'none'; base-uri 'none'";
// Horizon keeps websites out of the Mac's files, so the apps save as a download, which they do by themselves when this is missing
const SAVE = '<head><script>delete window.showSaveFilePicker; delete window.showOpenFilePicker; delete window.showDirectoryPicker;</script>';
const fail = (message) => Object.assign(new Error(message), { shown: true });
const sum = (data) => crypto.createHash('sha256').update(data).digest('hex');
let dir = '';
const busy = new Map(); // app name -> percent

const start = (folder) => {
    dir = folder;
    try { for (const f of fs.readdirSync(dir)) if (/\.(new|old)$/.test(f)) fs.rmSync(path.join(dir, f), { recursive: true, force: true }); } catch { /* nothing saved yet */ }
};
const folderOf = (name) => path.join(dir, APPS[name]);
function manifest(name) { // what is saved, or null when a file is missing or cut short
    try {
        const m = JSON.parse(fs.readFileSync(path.join(folderOf(name), 'saved.json'), 'utf8'));
        for (const [file, size] of Object.entries(m.files)) if (fs.statSync(path.join(folderOf(name), file)).size !== size) return null;
        return m;
    } catch { return null; }
}
const list = () => Object.fromEntries(Object.keys(APPS).map(name => {
    const m = dir ? manifest(name) : null;
    return [name, { saved: !!m, version: m?.version || '', size: m ? Object.values(m.files).reduce((a, b) => a + b, 0) : 0, percent: busy.has(name) ? busy.get(name) : null }];
}));

async function read(fetcher, url, { signal, got = () => {}, limit = MAX }) {
    const r = await fetcher(url, { cache: 'no-store', credentials: 'omit', redirect: 'error', signal });
    if (!r.ok || !r.body) throw fail('Talio Enterprise did not give the file. Try again later.');
    const parts = []; let size = 0;
    for await (const chunk of r.body) { size += chunk.length; if (size > limit) throw fail('The file is too large, so it was not saved.'); parts.push(chunk); got(chunk.length); }
    return Buffer.concat(parts);
}
// Downloads one app, checks that it is complete, and only then puts it in place of the copy before
async function save(name, { fetcher, report = () => {} }) {
    const id = APPS[name];
    if (!id || busy.has(name)) return { ok: false };
    busy.set(name, 0); report();
    const stop = new AbortController(), base = `${FROM}/${id}/`, fresh = `${folderOf(name)}.new`, old = `${folderOf(name)}.old`;
    let quiet = null; const alive = () => { clearTimeout(quiet); quiet = setTimeout(() => stop.abort(), 30000); };
    try {
        alive();
        const files = new Map(), get = (file, got) => read(fetcher, base + file, { signal: stop.signal, got: (n) => { alive(); got?.(n); } });
        const page = await get('index.html'), html = page.toString();
        const count = Number(/length: (\d+) \}/.exec(html)?.[1]);
        if (!html.includes(`./${id}.js`) || !(count >= 1 && count <= 9)) throw fail('This app cannot be saved for offline use yet.');
        const code = await get(`${id}.js`), text = code.toString();
        if (/^\s*</.test(text)) throw fail('Talio Enterprise did not give the file. Try again later.');
        files.set('index.html', page).set(`${id}.js`, code);
        for (const [, file] of text.matchAll(/from ['"]\.\/(snippets\/[\w-]+\/[\w-]+\.js)['"]/g)) if (!files.has(file)) files.set(file, await get(file));
        const engine = Array.from({ length: count }, (_x, i) => `${id}_bg.gz${i}.wasm`);
        let total = 0;
        for (const file of engine) { const r = await fetcher(base + file, { method: 'HEAD', cache: 'no-store', credentials: 'omit', redirect: 'error', signal: stop.signal }); alive(); total += Number(r.headers.get('content-length')) || 14e6; }
        let received = 0, told = -1;
        for (const file of engine) files.set(file, await get(file, (n) => { received += n; const p = Math.min(99, Math.floor(received / total * 100)); busy.set(name, p); if (p !== told) { told = p; report(); } }));
        try { await gunzip(Buffer.concat(engine.map(f => files.get(f))), { maxOutputLength: 4e8 }); } catch { throw fail('The download was damaged, so it was not saved. Try again.'); }
        let version = ''; try { version = String(JSON.parse((await get('version.json')).toString()).version || '').slice(0, 20); } catch { /* only for show */ }
        fs.rmSync(fresh, { recursive: true, force: true });
        for (const [file, data] of files) { const to = path.join(fresh, file); fs.mkdirSync(path.dirname(to), { recursive: true }); await fs.promises.writeFile(to, data); }
        fs.writeFileSync(path.join(fresh, 'saved.json'), JSON.stringify({ version, page: sum(page), at: Date.now(), looked: Date.now(), files: Object.fromEntries([...files].map(([f, d]) => [f, d.length])) }));
        fs.rmSync(old, { recursive: true, force: true });
        if (fs.existsSync(folderOf(name))) fs.renameSync(folderOf(name), old);
        fs.renameSync(fresh, folderOf(name)); fs.rmSync(old, { recursive: true, force: true });
        return { ok: true };
    } catch (error) {
        fs.rmSync(fresh, { recursive: true, force: true });
        if (!fs.existsSync(folderOf(name)) && fs.existsSync(old)) fs.renameSync(old, folderOf(name)); // the copy before stays
        return { ok: false, message: error?.shown ? error.message : error?.code === 'ENOSPC' ? 'There is not enough space on this Mac.' : 'The download did not work. Check the internet and try again.' };
    } finally { clearTimeout(quiet); busy.delete(name); report(); }
}
function remove(name) { if (APPS[name] && !busy.has(name)) fs.rmSync(folderOf(name), { recursive: true, force: true }); }
// Once a day, with internet: a saved app that has a newer version is saved again
async function refresh({ fetcher, report }) {
    for (const name of Object.keys(APPS)) {
        const m = manifest(name); if (!m || Date.now() - (m.looked || 0) < DAY) continue;
        try {
            const page = await read(fetcher, `${FROM}/${APPS[name]}/index.html`, { signal: AbortSignal.timeout(20000), limit: 1e6 });
            if (sum(page) !== m.page) await save(name, { fetcher, report });
            else fs.writeFileSync(path.join(folderOf(name), 'saved.json'), JSON.stringify({ ...m, looked: Date.now() }));
        } catch { /* tomorrow again */ }
    }
}
const address = (name) => APPS[name] && manifest(name) ? `${SCHEME}://${APPS[name]}/index.html` : '';
const isOffice = (url) => String(url).startsWith(`${SCHEME}://`);
async function serve(request, allowed) {
    const no = () => new Response('This app is not saved on this Mac.', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    const url = new URL(request.url), name = Object.keys(APPS).find(n => APPS[n] === url.host), file = url.pathname.slice(1) || 'index.html';
    const m = allowed && name && manifest(name);
    if (!m || !Object.hasOwn(m.files, file)) return no(); // only the files of the list, so no path can lead out of the folder
    try {
        let body = await fs.promises.readFile(path.join(folderOf(name), file));
        if (file === 'index.html') body = Buffer.from(body.toString().replace('<head>', () => SAVE));
        return new Response(body, { headers: { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Content-Length': String(body.length), 'Content-Security-Policy': POLICY, 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-cache' } });
    } catch { return no(); }
}
module.exports = { SCHEME, APPS, start, list, save, remove, refresh, address, isOffice, serve };
