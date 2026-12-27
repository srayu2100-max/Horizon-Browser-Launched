// Horizon updates itself from the newest GitHub release. It downloads in the background, checks the file against the
// checksum GitHub publishes and against the owner's own signature (signature.js), and changes over when Horizon closes. Apple's own updater needs a Developer ID signature, so
// this does what a person would do by hand (the same way as NetConfig's electron/macupdate.js).
const fs = require('fs');
const path = require('path');
const { execFile, spawn } = require('child_process');
const { app } = require('electron');
const talioApps = require('./apps.js');
const signature = require('./signature.js');
const REPO = 'srayu2100-max/Horizon-Browser-Launched', FILE = 'Horizon-Browser-Mac.dmg', ID = 'com.talio.launcher';
const parts = (v) => (/^v?(\d+)\.(\d+)\.(\d+)$/.exec(v) || []).slice(1).map(Number);
const newer = (a, b) => { const x = parts(a), y = parts(b); if (x.length < 3 || y.length < 3) return false; for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i]; return false; };
const run = (cmd, args) => new Promise((ok, no) => execFile(cmd, args, { timeout: 10 * 60000 }, (error, out, err) => error ? no(error) : ok(`${out}${err}`)));
const bundle = () => path.resolve(process.execPath, '..', '..', '..');
const dir = () => path.join(app.getPath('userData'), 'update');
let state = { state: 'idle', version: '', percent: 0, message: '' }, pending = null, busy = false, leaving = false, missed = false, tell = () => {}, fetcher = null;
const set = (next) => { state = { ...state, ...next }; tell(status()); };
const status = () => ({ ...state, current: app.getVersion() });

function canReplace() { // not from the installer window, not from a copy that macOS moved aside, and not without the right to write there
    const b = bundle();
    if (process.platform !== 'darwin' || !app.isPackaged || !b.endsWith('.app') || b.startsWith('/Volumes/') || b.includes('/AppTranslocation/')) return false;
    try { fs.accessSync(path.dirname(b), fs.constants.W_OK); fs.accessSync(b, fs.constants.W_OK); return true; } catch { return false; }
}
async function newest(get = fetcher) {
    const res = await get(`https://api.github.com/repos/${REPO}/releases?per_page=30`, { headers: { accept: 'application/vnd.github+json' }, cache: 'no-store', signal: AbortSignal.timeout(20000) });
    if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
    const signed = !!signature.publicKey(); // from the first version that has the owner's key, only releases signed with it count
    let best = null; // pre-releases count too; a release without the finished installer does not
    for (const r of await res.json()) { const asset = !r.draft && parts(r.tag_name).length === 3 && (r.assets || []).find(a => a.name === FILE && a.state === 'uploaded'); const sig = asset && signed && r.assets.find(a => a.name === `${FILE}.sig` && a.state === 'uploaded'); if (asset && (sig || !signed) && newer(r.tag_name, best?.version || app.getVersion())) best = { version: r.tag_name.replace(/^v/, ''), asset, sig }; }
    return best;
}
async function checkSignature(next) { // the download already matched this checksum; now the owner's signature must be on it
    const key = signature.publicKey(); if (!key) return;
    if (!talioApps.trusted(next.sig?.browser_download_url)) throw new Error('The update is not signed');
    const res = await fetcher(next.sig.browser_download_url, { cache: 'no-store', signal: AbortSignal.timeout(20000) }), text = res.ok && (!res.url || talioApps.trusted(res.url)) ? (await res.text()).slice(0, 500) : '';
    if (!signature.verify(next.version, String(next.asset.digest).replace(/^sha256:/, ''), text, key)) throw new Error('The signature on the update is not right');
}
const team = async (file) => /TeamIdentifier=([A-Z0-9]{10})\b/.exec(await run('/usr/bin/codesign', ['-dv', file]).catch(() => ''))?.[1] || '';
const read = async (file, key) => (await run('/usr/bin/plutil', ['-extract', key, 'raw', path.join(file, 'Contents/Info.plist')])).trim();
async function unpack(dmg, version) {
    const at = fs.mkdtempSync(path.join(dir(), 'disk-')), fresh = path.join(dir(), 'Horizon Browser.app');
    await run('/usr/bin/hdiutil', ['attach', dmg, '-nobrowse', '-readonly', '-noautoopen', '-mountpoint', at]);
    try { await run('/usr/bin/ditto', [path.join(at, 'Horizon Browser.app'), fresh]); } finally { await run('/usr/bin/hdiutil', ['detach', at, '-force']).catch(() => {}); }
    await run('/usr/bin/codesign', ['--verify', '--deep', '--strict', fresh]); // whole and unchanged
    if (await read(fresh, 'CFBundleIdentifier') !== ID || await read(fresh, 'CFBundleShortVersionString') !== version) throw new Error('This is not the expected app');
    const mine = await team(bundle()); if (mine && mine !== await team(fresh)) throw new Error('The new version is signed by somebody else');
    await run('/usr/bin/xattr', ['-dr', 'com.apple.quarantine', fresh]).catch(() => {}); // checked above, so macOS does not ask again
    return fresh;
}
// by hand: the person pressed the button. Otherwise it only runs when automatic updates are on.
async function check(byHand) {
    if (busy || pending) return status();
    busy = true;
    try {
        if (byHand) set({ state: 'checking', message: '' });
        const next = await newest(); missed = false;
        if (!next) { set({ state: 'latest', version: '', message: '' }); return status(); }
        if (!canReplace()) { set({ state: 'manual', version: next.version }); return status(); }
        set({ state: 'downloading', version: next.version, percent: 0 });
        fs.rmSync(dir(), { recursive: true, force: true }); fs.mkdirSync(dir(), { recursive: true });
        let last = -1;
        const got = await talioApps.download(next.asset, { key: 'Horizon Browser', fetcher, dir: dir(), report: (p) => { const percent = p.state === 'downloading' ? Math.floor(p.received / p.total * 100) : 100; if (percent !== last) set({ percent: last = percent }); } });
        if (!got.ok) throw new Error(got.message || 'cancelled');
        set({ state: 'preparing' });
        try { await checkSignature(next); } catch (error) { fs.rmSync(got.file, { force: true }); throw error; }
        const fresh = await unpack(got.file, next.version); fs.rmSync(got.file, { force: true });
        pending = { version: next.version, app: fresh }; fs.writeFileSync(path.join(dir(), 'ready'), next.version);
        set({ state: 'ready' });
    } catch (error) { missed = true; console.error('Update:', error?.message || error); set({ state: byHand ? 'error' : 'idle', message: byHand ? 'The update did not work. Check the internet and try again.' : String(error?.message || error).slice(0, 200) }); }
    finally { busy = false; }
    return status();
}
const SCRIPT = `#!/bin/sh
# $1 Horizon's process, $2 the installed app, $3 the new one, $4 "open" to start it again, $5 where the result goes
i=0; while kill -0 "$1" 2>/dev/null && [ $i -lt 240 ]; do sleep 0.5; i=$((i+1)); done
if kill -0 "$1" 2>/dev/null; then echo failed > "$5"; exit 1; fi
rm -rf "$2.old-update"
if mv "$2" "$2.old-update"; then
  if mv "$3" "$2"; then rm -rf "$2.old-update"; echo ok > "$5"; else rm -rf "$2"; mv "$2.old-update" "$2"; echo failed > "$5"; fi
else echo failed > "$5"; fi
if [ "$4" = open ]; then open "$2"; fi
`;
function install(again) { // the change happens after Horizon has closed; if it fails, the old app is put back
    if (!pending || leaving) return false;
    leaving = true;
    const file = path.join(dir(), 'install.sh'), result = path.join(app.getPath('userData'), 'update-result');
    fs.writeFileSync(file, SCRIPT, { mode: 0o700 }); fs.rmSync(result, { force: true });
    spawn('/bin/sh', [file, String(process.pid), bundle(), pending.app, again ? 'open' : '', result], { detached: true, stdio: 'ignore' }).unref();
    return true;
}
function start(options) {
    ({ fetcher, tell } = options);
    const result = path.join(app.getPath('userData'), 'update-result'); let last = '';
    try { last = fs.readFileSync(result, 'utf8').trim(); fs.rmSync(result, { force: true }); } catch { /* no update before this start */ }
    fs.rmSync(dir(), { recursive: true, force: true }); // leftovers
    if (last === 'failed') state.message = 'The last update could not be put in place.';
    const auto = () => { if (options.auto()) check(false); };
    setTimeout(auto, 12000); setInterval(auto, 3 * 3600000);
    setInterval(() => { if (missed) auto(); }, 20 * 60000); // GitHub was busy or there was no internet: again soon, not in 3 hours
    return last;
}
module.exports = { start, check, install, status, newer, newest };
