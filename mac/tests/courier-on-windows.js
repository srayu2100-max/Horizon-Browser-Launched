// Runs on a real Windows (windows.yml): gets the real Courier from the Aegis releases the way Horizon does, opens it, installs it once more over itself, and removes it.
const fs = require('fs'), path = require('path'), os = require('os'), { spawn } = require('child_process'), assert = require('assert');
const apps = require('../apps.js'), N = 'Courier';
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'horizon-')), dir = path.join(tmp, 'Downloads'); fs.mkdirSync(dir);
apps.setup({ home: os.homedir(), book: path.join(tmp, 'apps.json') });
const fetcher = (url, o = {}) => fetch(url, { ...o, headers: { ...o.headers, ...(url.startsWith('https://api.github.com/') && process.env.TOKEN ? { authorization: `Bearer ${process.env.TOKEN}` } : {}) } });
const wait = (ms) => new Promise(r => setTimeout(r, ms)), get = () => apps.get(N, { fetcher, dir, tmp: path.join(tmp, 'get'), appleSilicon: false, report: () => {} });
const folder = path.join(process.env.LOCALAPPDATA, 'Programs/Aegis/Courier'), link = path.join(process.env.APPDATA, 'Microsoft/Windows/Start Menu/Programs/Aegis/Courier.lnk');
(async () => {
    await apps.look(fetcher, false); assert(!(await apps.list(false))[N].installed, 'not there at the start');
    const r = await get(); console.log(r); assert(r.ok && r.installed, 'installed');
    let l = (await apps.list(false))[N]; console.log(l); assert(l.installed && l.version && l.version === l.latest && !l.update); assert(fs.existsSync(link), 'in the Start menu');
    const p = spawn(r.file, [], { stdio: 'ignore' }); let code = null; p.on('exit', c => { code = c; }); await wait(12000); console.log(code === null ? 'it stays open' : `NOTE: it closed with ${code} (this computer has no graphics card)`);
    if (code === null) { const again = await get(); console.log(again); assert(!again.ok && /Close Courier/.test(again.message), 'an open app is left alone'); p.kill(); await wait(3000); }
    const twice = await get(); assert(twice.installed, 'installed over itself');
    assert.equal(path.dirname(twice.file).toLowerCase(), path.normalize(folder).toLowerCase());
    assert((await apps.remove(N)).ok); l = (await apps.list(false))[N]; assert(!l.installed && !fs.existsSync(link), 'removed'); assert.deepEqual(fs.readdirSync(dir), []); console.log('ALL GOOD');
    process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
