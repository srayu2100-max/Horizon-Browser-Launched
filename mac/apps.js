// Downloads the newest version of another Talio app from its GitHub release, checks it, and opens its installer.
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const APPS = {
    NetConfig: { repo: 'srayu2100-max/NetConfig', file: /^NetConfig-[\d.]+-mac\.dmg$/ },
    'T-Play': { repo: 'srayu2100-max/T-Play', file: /^T-Play-macOS\.dmg$/, appleSiliconOnly: true }
};
const running = new Map(); // name -> AbortController
const MAX = 1024 ** 3;
const trusted = (url) => { try { const u = new URL(url); return u.protocol === 'https:' && (u.hostname === 'github.com' || u.hostname.endsWith('.githubusercontent.com')); } catch { return false; } };
const fail = (message) => Object.assign(new Error(message), { shown: true });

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
    try { alive(); return { ok: true, file: await work(stop, alive) }; }
    catch (error) {
        const why = error?.shown ? error : stop.signal.aborted ? stop.signal.reason : error;
        if (why?.cancelled) return { ok: false, cancelled: true };
        return { ok: false, message: why?.shown ? why.message : why?.code === 'ENOSPC' ? 'There is not enough space on this Mac.' : 'The download did not work. Check the internet and try again.' };
    } finally { clearTimeout(quiet); running.delete(name); }
}
async function fetchFile(asset, { fetcher, dir, report, stop, alive }) {
    const sum = /^sha256:([0-9a-f]{64})$/.exec(asset?.digest || '')?.[1];
    if (!asset || !sum || !trusted(asset.browser_download_url) || !(asset.size > 0 && asset.size < MAX)) throw fail('The newest version has no Mac download yet.');
    const have = path.join(dir, asset.name);
    if (fs.existsSync(have) && fs.statSync(have).size === asset.size) { report({ state: 'checking' }); if (await sumOf(have) === sum) return have; }
    let part = '', out = null;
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
// The newest version of another Talio app
async function get(name, { fetcher, dir, appleSilicon, report }) {
    const app = APPS[name];
    if (!app) return { ok: false };
    if (app.appleSiliconOnly && !appleSilicon) return { ok: false, message: `${name} needs a Mac with Apple silicon (M1 or newer).` };
    return guarded(name, async (stop, alive) => {
        report({ state: 'starting' });
        const res = await fetcher(`https://api.github.com/repos/${app.repo}/releases/latest`, { headers: { accept: 'application/vnd.github+json' }, cache: 'no-store', signal: stop.signal });
        if (!res.ok) throw fail(res.status === 403 || res.status === 429 ? 'GitHub is busy. Try again in an hour.' : 'The newest version could not be found.');
        return fetchFile(((await res.json()).assets || []).find(a => app.file.test(a.name)), { fetcher, dir, report, stop, alive });
    });
}
const cancel = (name) => { running.get(name)?.abort(Object.assign(new Error('cancelled'), { cancelled: true })); };
module.exports = { get, download, cancel };
