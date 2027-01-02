// Finds the other Talio apps on this Mac or PC, sees when a newer version is out, and downloads, checks and installs it.
// win: the file for Windows. setup: what made its installer, which decides how it runs without questions (windows.js); without it the file is only downloaded.
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { execFile } = require('child_process');
const fast = require('./fast.js');
const windows = require('./windows.js');
// An app is known by its bundle id, which stays the same when the app gets another name (LinkCore was NetConfig, Pulse was T-Play, Chrono was Talio Time).
// These three are on Horizon's own release page since January 2027 (tags like pulse-v0.7.0), so its newest release can be another app's: each app's own file is looked for.
const APPS = {
    LinkCore: { id: 'app.netconfig.desktop', names: ['LinkCore', 'NetConfig'], repo: 'srayu2100-max/Horizon-Browser-Launched', file: () => /^(?:LinkCore|NetConfig)-(\d+(?:\.\d+){1,3})-mac\.dmg$/, win: /^(?:LinkCore|NetConfig)-(\d+(?:\.\d+){1,3})-win(?:dows)?[\w.-]*\.exe$/i, setup: 'nsis' },
    'T-Play': { title: 'Pulse', id: 'com.tplay.player', names: ['Pulse', 'T-Play'], repo: 'srayu2100-max/Horizon-Browser-Launched', file: () => /^(?:Pulse|T-Play)-macOS\.dmg$/, appleSiliconOnly: true, win: /^(?:Pulse|T-Play)-Windows-Setup\.exe$/, setup: 'inno' },
    Chrono: { id: 'com.talio.time', names: ['Chrono', 'Talio Time'], repo: 'srayu2100-max/Horizon-Browser-Launched', file: (arm) => arm ? /^(?:Chrono|TalioTime)-(\d+(?:\.\d+){1,3})-macOS-arm64\.dmg$/ : /^(?:Chrono|TalioTime)-(\d+(?:\.\d+){1,3})-macOS-x86_64\.dmg$/, win: /^(?:Chrono|TalioTime)-(\d+(?:\.\d+){1,3})-Windows-x64\.zip$/ }
};
// The Aegis apps that work without internet. They share one project, DeskSpace (called Aegis until January 2027), so its releases are read once for all of them, and an app's
// version is in the name of its file, because Aegis itself is released there too.
// They were renamed on 26 December 2026; files and installed apps may still have the name from before.
for (const [n, title] of Object.entries({ WordCraft: 'Quill', GridCraft: 'Sumbook', DeckCraft: 'Stage', PdfCraft: 'PDF', DiagramCraft: 'Blueprint', NetCraft: 'Netprint' })) APPS[n] = { title, id: `cloud.talioenterprisesuite.${n.toLowerCase()}`, names: [title, n], repo: 'srayu2100-max/DeskSpace', file: () => new RegExp(`^(?:${n}|${title})-(\\d+(?:\\.\\d+){1,3})-Mac-Universal\\.zip$`), win: new RegExp(`^(?:${n}|${title})-(\\d+(?:\\.\\d+){1,3})-Windows-Setup\\.exe$`), setup: 'nsis', many: true };
// Courier, the email app, is Aegis's own too since Aegis 1.3.1.
// It has a version of its own, and it is not told to quit for an update, because it does not ask about a message somebody is still writing.
APPS.Courier = { title: 'Courier', id: 'cloud.talioenterprisesuite.courier', names: ['Courier'], repo: 'srayu2100-max/DeskSpace', file: () => /^Courier-(\d+(?:\.\d+){1,3})-Mac-Universal\.zip$/, win: /^Courier-(\d+(?:\.\d+){1,3})-Windows-Setup\.exe$/, setup: 'nsis', many: true, leaveOpen: true };
const closes = (app) => !!app?.many && !app.leaveOpen;
const titleOf = (name) => APPS[name]?.title || name;
const running = new Map(); // name -> AbortController
const MAX = 1024 ** 3;
const trusted = (url) => { try { const u = new URL(url); return u.protocol === 'https:' && (u.hostname === 'github.com' || u.hostname.endsWith('.githubusercontent.com')); } catch { return false; } };
const fail = (message) => Object.assign(new Error(message), { shown: true });

const isOpenNow = (name) => Object.assign(fail(`Close ${titleOf(name)} first, then try again.`), { open: closes(APPS[name]) });
async function sumOf(file) { const h = crypto.createHash('sha256'); for await (const part of fs.createReadStream(file)) h.update(part); return h.digest('hex'); }
function freeName(dir, name) {
    const { name: base, ext } = path.parse(name);
    for (let i = 1; ; i++) { const p = path.join(dir, i === 1 ? name : `${base} (${i})${ext}`); if (!fs.existsSync(p)) return p; }
}
// Downloads one file of a GitHub release and checks it. report: { state: 'downloading' | 'checking', received, total }
async function download(asset, { key, fetcher, dir, report }) { return guarded(key, (stop, alive) => fetchFile(asset, { fetcher, dir, report, stop, alive })); }
async function guarded(name, work) { // one at a time for each app, and nothing hangs for ever
    if (running.has(name)) return { ok: false };
    const stop = new AbortController(); running.set(name, stop); let quiet = null;
    const alive = () => { clearTimeout(quiet); quiet = setTimeout(() => stop.abort(fail('The download stopped. Check the internet and try again.')), 30000); };
    alive.done = () => clearTimeout(quiet);
    try { alive(); return { ok: true, file: await work(stop, alive) }; }
    catch (error) {
        const why = error?.shown ? error : stop.signal.aborted ? stop.signal.reason : error;
        if (why?.cancelled) return { ok: false, cancelled: true };
        return { ok: false, open: !!why?.open, message: why?.shown ? why.message : why?.code === 'ENOSPC' ? 'There is not enough space on this Mac.' : 'The download did not work. Check the internet and try again.' };
    } finally { clearTimeout(quiet); running.delete(name); }
}
async function fetchFile(asset, { fetcher, dir, report, stop, alive }) {
    const sum = /^sha256:([0-9a-f]{64})$/.exec(asset?.digest || '')?.[1];
    if (!asset || !sum || !trusted(asset.browser_download_url) || !(asset.size > 0 && asset.size < MAX)) throw fail('The newest version has no Mac download yet.');
    const have = path.join(dir, asset.name);
    if (fs.existsSync(have) && fs.statSync(have).size === asset.size) { report({ state: 'checking' }); if (await sumOf(have) === sum) return have; }
    let part = '', out = null;
    const found = await fast.probe(asset.browser_download_url, { allow: trusted, headers: async () => ({ 'user-agent': 'Horizon Browser' }), signal: AbortSignal.any([stop.signal, AbortSignal.timeout(15000)]) });
    if (found?.total === asset.size) { // several connections at once; what follows below is the plain way, for when that is not possible
        part = path.join(dir, `.${asset.name}.${crypto.randomBytes(4).toString('hex')}.part`); let told = 0;
        const job = fast.start({ url: asset.browser_download_url, file: part, found, allow: trusted, headers: async () => ({ 'user-agent': 'Horizon Browser' }), parts: () => share() ? 2 : 8, report: () => { if (!job?.waiting) alive(); if (Date.now() - told > 150) { told = Date.now(); report({ state: 'downloading', received: job?.received() || 0, total: asset.size }); } } });
        const halt = () => job.cancel(); stop.signal.addEventListener('abort', halt, { once: true }); if (stop.signal.aborted) halt();
        const r = await job.end; stop.signal.removeEventListener('abort', halt); alive();
        if (stop.signal.aborted) { fs.rmSync(part, { force: true }); throw stop.signal.reason; }
        if (r.code === 'SPACE') { fs.rmSync(part, { force: true }); throw Object.assign(new Error('full'), { code: 'ENOSPC' }); }
        if (r.ok) {
            report({ state: 'checking' });
            if (await sumOf(part) !== sum) { fs.rmSync(part, { force: true }); throw fail('The download was damaged, so it was deleted. Try again.'); }
            const done = freeName(dir, asset.name); fs.chmodSync(part, 0o644); fs.renameSync(part, done); return done;
        }
        fs.rmSync(part, { force: true }); part = '';
    }
    try {
        const file = await fetcher(asset.browser_download_url, { cache: 'no-store', signal: stop.signal });
        if (!file.ok || !file.body || (file.url && !trusted(file.url))) throw fail('The download could not start. Try again.');
        part = path.join(dir, `.${asset.name}.${crypto.randomBytes(4).toString('hex')}.part`); out = await fs.promises.open(part, 'wx', 0o600);
        const hash = crypto.createHash('sha256'); let received = 0, told = 0;
        for await (const chunk of file.body) {
            alive(); received += chunk.length; if (received > asset.size) throw fail('The download is not the right file, so it was deleted.');
            hash.update(chunk); await out.write(chunk);
            if (Date.now() - told > 150) { told = Date.now(); report({ state: 'downloading', received, total: asset.size }); }
        }
        report({ state: 'checking' }); await out.close(); out = null;
        if (received !== asset.size || hash.digest('hex') !== sum) throw fail('The download was damaged, so it was deleted. Try again.');
        const done = freeName(dir, asset.name); fs.chmodSync(part, 0o644); fs.renameSync(part, done); part = '';
        return done;
    } finally { await out?.close().catch(() => {}); if (part) fs.rmSync(part, { force: true }); }
}
const mac = process.platform === 'darwin', win = process.platform === 'win32';
const fileOf = (app, appleSilicon, onWindows = win) => onWindows ? app.win : app.file(appleSilicon);
const fits = (app, appleSilicon) => win || !app.appleSiliconOnly || appleSilicon;
const run = (cmd, args, timeout = 5000) => new Promise((ok, no) => execFile(cmd, args, { timeout, maxBuffer: 4e6 }, (error, out) => error ? no(error) : ok(String(out))));
const plist = (bundle, key) => run('/usr/bin/plutil', ['-extract', key, 'raw', path.join(bundle, 'Contents/Info.plist')]).then(t => t.trim().slice(0, 100), () => '');
const teamOf = (bundle) => new Promise((ok) => execFile('/usr/bin/codesign', ['-dv', bundle], { timeout: 20000 }, (_e, out, err) => ok(/TeamIdentifier=([A-Z0-9]{10})\b/.exec(`${out}${err}`)?.[1] || ''))); // Apple's name for who made it, if it has one
const parts = (v) => (/^v?(\d+(?:\.\d+){1,3})$/.exec(String(v || '').trim())?.[1] || '').split('.').filter(Boolean).map(Number);
const newer = (a, b) => { const x = parts(a), y = parts(b); if (!x.length || !y.length) return false; for (let i = 0; i < 4; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };
let home = '', book = '', share = () => false; // book: which version Horizon put where, for an app that does not carry its own number (T-Play)
function setup(options) { ({ home, book, share = share } = options); }
const folders = () => ['/Applications', path.join(home, 'Applications')];
const inApplications = (p) => folders().some(d => p.startsWith(d + path.sep));
const notes = () => { try { return JSON.parse(fs.readFileSync(book, 'utf8')) || {}; } catch { return {}; } };
const stamp = (bundle) => { try { const s = fs.statSync(path.join(bundle, 'Contents/Info.plist')); return `${s.ino}-${Math.floor(s.mtimeMs)}`; } catch { return ''; } };
// Where an app is, by its id: the Applications folders and the folders in them, then anywhere Spotlight knows.
async function find(name) {
    const app = APPS[name]; if (!app || (!mac && !win)) return null;
    if (win) { const f = windows.find(app), n = notes()[name]; return f && !f.version && n?.at === f.path ? { ...f, version: n.version } : f; }
    const places = new Set();
    for (const top of folders()) {
        let inside = []; try { inside = fs.readdirSync(top, { withFileTypes: true }).filter(e => e.isDirectory() && !/\.app$/i.test(e.name) && !e.name.startsWith('.')).map(e => path.join(top, e.name)); } catch { /* no such folder */ }
        for (const dir of [top, ...inside]) for (const n of app.names) { const p = path.join(dir, `${n}.app`); if (fs.existsSync(p)) places.add(p); }
    }
    for (const p of (await run('/usr/bin/mdfind', [`kMDItemCFBundleIdentifier == '${app.id}'`]).catch(() => '')).split('\n')) if (p.endsWith('.app') && !/^\/Volumes\/|\/\.Trash\/|\/AppTranslocation\/|\/\.[^/]*\.app$/.test(p) && fs.existsSync(p)) places.add(p);
    let best = null;
    for (const p of places) {
        if (await plist(p, 'CFBundleIdentifier') !== app.id) continue;
        let version = await plist(p, 'CFBundleShortVersionString'); if (!parts(version).some(Boolean)) { const n = notes()[name]; version = n?.at === p && n.stamp === stamp(p) ? n.version : ''; }
        const f = { path: p, version, inApplications: inApplications(p) };
        if (!best || (f.inApplications !== best.inApplications ? f.inApplications : newer(version, best.version))) best = f;
    }
    return best;
}
const newest = new Map(); // name -> { version, size }
const lists = new Map(); // project -> its releases, for a minute
async function releasesOf(repo, fetcher, signal) {
    const had = lists.get(repo); if (had && Date.now() - had.at < 60000) return had.list;
    const list = (async () => { const res = await fetcher(`https://api.github.com/repos/${repo}/releases?per_page=100`, { headers: { accept: 'application/vnd.github+json' }, cache: 'no-store', signal }); if (!res.ok) throw notFound(res); return (await res.json()).filter(r => !r.draft); })();
    lists.set(repo, { at: Date.now(), list }); list.catch(() => lists.delete(repo)); return list;
}
const notFound = (res) => fail(res.status === 403 || res.status === 429 ? 'GitHub is busy. Try again in an hour.' : 'The newest version could not be found.');
async function release(app, fetcher, appleSilicon, signal) {
    if (app.many) {
        let best = { version: '', asset: null };
        for (const r of await releasesOf(app.repo, fetcher, signal)) for (const a of r.assets || []) { const v = fileOf(app).exec(a.name)?.[1]; if (v && a.state !== 'starter' && (!best.asset || newer(v, best.version))) best = { version: v, asset: a }; }
        return best;
    }
    // Shared: the version is in the file's name, or else at the end of the release's tag (Pulse: pulse-v1.2.3)
    let best = { version: '', asset: null };
    for (const r of await releasesOf(app.repo, fetcher, signal)) {
        if (r.prerelease) continue;
        const a = (r.assets || []).filter(a => a.state !== 'starter' && fileOf(app, appleSilicon).test(a.name)).sort((a, b) => b.name.startsWith(app.names[0]) - a.name.startsWith(app.names[0]))[0];
        const v = a && (fileOf(app, appleSilicon).exec(a.name)[1] || /(?:^|[^\d.])v?(\d+(?:\.\d+){1,3})$/.exec(r.tag_name || '')?.[1]);
        if (v && (!best.asset || newer(v, best.version))) best = { version: v, asset: a };
    }
    return best;
}
async function look(fetcher, appleSilicon) { // which versions are out; true if every app could be looked up
    const done = await Promise.all(Object.entries(APPS).map(async ([name, app]) => { try { const r = await release(app, fetcher, appleSilicon, AbortSignal.timeout(20000)); if (r.asset && parts(r.version).length) newest.set(name, { version: r.version, size: r.asset.size }); return true; } catch { return false; } }));
    return done.every(Boolean);
}
async function list(appleSilicon) {
    return Object.fromEntries(await Promise.all(Object.entries(APPS).map(async ([name, app]) => {
        const f = await find(name), latest = newest.get(name)?.version || '';
        return [name, { installed: !!f, version: f?.version || '', latest, size: newest.get(name)?.size || 0, update: !!f && newer(latest, f.version) && fits(app, appleSilicon), elsewhere: !!f && !f.inApplications }];
    })));
}
const isOpen = async (bundle) => win ? windows.isOpen(bundle) : (await run('/bin/ps', ['-axo', 'comm=']).catch(() => '')).split('\n').some(l => l.startsWith(`${bundle}/Contents/`));
// Copies the app out of the checked disk image into Applications. An older copy is replaced only when the new one is complete.
async function place(name, file, version, tmp) {
    if (win) {
        const to = (await windows.install(APPS[name], file)).path;
        try { fs.writeFileSync(book, JSON.stringify({ ...notes(), [name]: { version, at: to } })); } catch { /* only for show */ }
        return to;
    }
    const app = APPS[name], at = fs.mkdtempSync(path.join(tmp, 'disk-')); let fresh = '';
    const zip = file.endsWith('.zip');
    if (zip) await run('/usr/bin/ditto', ['-x', '-k', file, at], 300000);
    else await run('/usr/bin/hdiutil', ['attach', file, '-nobrowse', '-readonly', '-noautoopen', '-mountpoint', at], 180000);
    try {
        let from = ''; for (const e of fs.readdirSync(at, { withFileTypes: true })) if (e.isDirectory() && e.name.endsWith('.app') && await plist(path.join(at, e.name), 'CFBundleIdentifier') === app.id) from = path.join(at, e.name);
        if (!from) throw new Error('The app is not in the file');
        await run('/usr/bin/codesign', ['--verify', '--deep', from], 180000);
        const have = await find(name); if (have && await isOpen(have.path)) throw isOpenNow(name);
        const maker = have && await teamOf(have.path); if (maker && maker !== await teamOf(from)) throw fail(`The new ${titleOf(name)} is signed by somebody else, so it was not installed.`);
        const can = (d) => { try { fs.accessSync(d, fs.constants.W_OK); return true; } catch { return false; } };
        const old = have?.inApplications ? have.path : '', dir = old ? path.dirname(old) : folders().find(can) || folders()[1];
        fs.mkdirSync(dir, { recursive: true });
        const to = path.join(dir, path.basename(from)), aside = old && path.join(dir, `.${path.basename(old)}.old`); fresh = path.join(dir, `.${path.basename(from)}.new`);
        if (to !== old && fs.existsSync(to)) throw new Error('Something else has that name');
        fs.rmSync(fresh, { recursive: true, force: true }); await run('/usr/bin/ditto', [from, fresh], 300000);
        await run('/usr/bin/xattr', ['-dr', 'com.apple.quarantine', fresh], 60000).catch(() => {}); // checked above. With this mark macOS runs the app from a hidden copy, where it cannot update itself
        if (old) { fs.rmSync(aside, { recursive: true, force: true }); fs.renameSync(old, aside); }
        try { fs.renameSync(fresh, to); fresh = ''; } catch (error) { if (old) fs.renameSync(aside, old); throw error; }
        if (old) fs.rmSync(aside, { recursive: true, force: true });
        try { fs.writeFileSync(book, JSON.stringify({ ...notes(), [name]: { version, at: to, stamp: stamp(to) } })); } catch { /* only for show */ }
        return to;
    } finally {
        if (fresh) fs.rmSync(fresh, { recursive: true, force: true });
        if (zip) fs.rmSync(at, { recursive: true, force: true }); else await run('/usr/bin/hdiutil', ['detach', at, '-force'], 60000).catch(() => {});
    }
}
// Gets the newest version and installs it; if that cannot be done, the file goes to Downloads, to be done by hand.
async function get(name, { fetcher, dir, tmp, appleSilicon, report }) {
    const app = APPS[name];
    if (!app) return { ok: false };
    if (!fits(app, appleSilicon)) return { ok: false, message: `${titleOf(name)} needs a Mac with Apple silicon (M1 or newer).` };
    let installed = false;
    const r = await guarded(name, async (stop, alive) => {
        report({ state: 'starting' });
        const have = await find(name); if (have && await isOpen(have.path)) throw isOpenNow(name);
        const next = await release(app, fetcher, appleSilicon, stop.signal);
        if (!mac && !(win && app.setup)) return fetchFile(next.asset, { fetcher, dir, report, stop, alive });
        const own = path.join(tmp, name); fs.rmSync(own, { recursive: true, force: true }); fs.mkdirSync(own, { recursive: true });
        try {
            const file = await fetchFile(next.asset, { fetcher, dir: own, report, stop, alive });
            alive.done(); report({ state: 'installing' });
            try { const to = await place(name, file, next.version, own); installed = true; newest.set(name, { version: next.version, size: next.asset.size }); return to; }
            catch (error) { if (error?.shown) throw error; console.error(`${name}: ${error?.message || error}`); const out = freeName(dir, path.basename(file)); fs.copyFileSync(file, out); return out; }
        } finally { fs.rmSync(own, { recursive: true, force: true }); }
    });
    return { ...r, installed };
}
// Asks an open Aegis app to quit, as Quit in its menu does: it asks about unsaved work itself, and it is never forced. On a Mac these
// apps stay open after their last window is closed. Only for them: another kind of app could lose work this way.
async function close(name, { show = () => {}, ms = 90000 } = {}) {
    const f = closes(APPS[name]) && await find(name); if (!f) return false;
    const inside = `${f.path}/Contents/MacOS/`;
    if (win) await windows.askToClose(f.path);
    else for (const l of (await run('/bin/ps', ['-axo', 'pid=,comm=']).catch(() => '')).split('\n')) { const m = /^\s*(\d+)\s+(.*)$/.exec(l); if (m && m[2].startsWith(inside)) try { process.kill(+m[1], 'SIGTERM'); } catch { /* it just closed */ } }
    for (let t = 0, shown = false; t < ms; t += 300) { if (!await isOpen(f.path)) return true; if (t >= 2400 && !shown) { shown = true; show(f.path); } await new Promise(r => setTimeout(r, 300)); }
    return !await isOpen(f.path);
}
// Moves an app to the Trash; on Windows its own uninstaller runs. Its settings stay, so it can come back as it was.
async function remove(name, trash) {
    const f = await find(name); if (!f) return { ok: true };
    if (await isOpen(f.path)) return { ok: false, message: `Close ${titleOf(name)} first, then try again.` };
    try { if (win) { if (!await windows.remove(APPS[name])) throw new Error('It is still there'); } else await trash(f.path); return { ok: true }; } catch { return { ok: false, message: `${titleOf(name)} could not be removed. In Finder, open Applications and drag it to the Trash.` }; }
}
const cancel = (name) => { running.get(name)?.abort(Object.assign(new Error('cancelled'), { cancelled: true })); };
module.exports = { APPS, fileOf, trusted, setup, find, look, list, get, close, remove, download, cancel, newer };
