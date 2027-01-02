// Runs on a real Mac (GitHub): gets the real LinkCore and T-Play the way Horizon does, then checks finding and updating them.
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync, spawn } = require('child_process'), assert = require('assert');
const apps = require('../apps.js');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'horizon-')), dir = path.join(tmp, 'Downloads'); fs.mkdirSync(dir);
apps.setup({ home: os.homedir(), book: path.join(tmp, 'apps.json') });
const fetcher = (url, o = {}) => fetch(url, { ...o, headers: { ...o.headers, ...(url.startsWith('https://api.github.com/') && process.env.TOKEN ? { authorization: `Bearer ${process.env.TOKEN}` } : {}) } });
const m1 = process.arch === 'arm64'; // T-Play is only for Apple silicon
const sh = (c, ...a) => execFileSync(c, a, { encoding: 'utf8' }), wait = (ms) => new Promise(r => setTimeout(r, ms));
const get = (name) => { let last = ''; return apps.get(name, { fetcher, dir, tmp: path.join(tmp, 'get'), appleSilicon: m1, report: (p) => { if (p.state !== last) console.log('  ', name, last = p.state); } }); };
(async () => {
    let l = await apps.list(m1); assert(!l.LinkCore.installed && !l['T-Play'].installed, 'nothing is installed at the start');
    assert(await apps.look(fetcher, m1), 'the newest versions are found'); 
    for (const name of m1 ? ['LinkCore', 'T-Play', 'Chrono', 'Courier', 'WordCraft'] : ['LinkCore', 'Chrono', 'Courier', 'WordCraft']) {
        const r = await get(name); console.log(name, r); assert(r.ok && r.installed, `${name} was not installed`);
        l = await apps.list(m1); console.log(l[name]); assert(l[name].installed && !l[name].update && l[name].version, 'found with its version');
        if (l[name].version !== l[name].latest) console.log(`NOTE: the release ${l[name].latest} of ${name} holds version ${l[name].version}`);
        sh('codesign', '--verify', '--deep', r.file);
        const p = spawn(path.join(r.file, 'Contents/MacOS', path.basename(r.file, '.app')), { stdio: 'ignore' }); let code = null; p.on('exit', c => { code = c; }); await wait(12000);
        assert.equal(code, null, `${name} does not stay open`); sh('screencapture', '-x', path.join('dist', `${name}.png`));
        const again = await get(name); assert(!again.ok && /Close/.test(again.message), 'an open app is left alone'); p.kill('SIGKILL'); await wait(2000);
        assert.deepEqual(fs.readdirSync('/Applications').filter(f => f.startsWith('.') && f.includes('.app')), [], 'no leftovers');
    }
    // The real WordCraft 1.0.1, still open, is closed and becomes Quill in the same place
    const zip = path.join(tmp, 'w.zip'), was = '/Applications/WordCraft.app'; fs.rmSync((await apps.find('WordCraft')).path, { recursive: true });
    fs.writeFileSync(zip, Buffer.from(await (await fetch('https://github.com/srayu2100-max/DeskSpace/releases/download/offline-v1.0.1/WordCraft-1.0.1-Mac-Universal.zip')).arrayBuffer())); sh('ditto', '-x', '-k', zip, '/Applications');
    spawn(`${was}/Contents/MacOS/WordCraft`, { stdio: 'ignore' }); await wait(12000); l = await apps.list(m1); console.log('old WordCraft', l.WordCraft); assert(l.WordCraft.update && l.WordCraft.version === '1.0.1');
    const held = await get('WordCraft'); console.log(held); assert(!held.ok && held.open, 'open: asks first'); assert(await apps.close('WordCraft'), 'it closes when asked');
    const quill = await get('WordCraft'); console.log(quill); assert(quill.installed && quill.file === '/Applications/Quill.app' && !fs.existsSync(was)); assert(!(await apps.list(m1)).WordCraft.update);
    // An old copy that still has its old name, in a folder inside Applications
    fs.mkdirSync('/Applications/Network'); const old = '/Applications/Network/NetConfig.app'; fs.renameSync('/Applications/LinkCore.app', old);
    sh('plutil', '-replace', 'CFBundleShortVersionString', '-string', '1.0.31', `${old}/Contents/Info.plist`); sh('codesign', '--force', '--deep', '--sign', '-', old);
    l = await apps.list(m1); console.log('old copy', l.LinkCore); assert(l.LinkCore.update && l.LinkCore.version === '1.0.31');
    const r = await get('LinkCore'); assert(r.installed); l = await apps.list(m1); console.log('updated', r.file, l.LinkCore);
    assert(!l.LinkCore.update && !fs.existsSync(old) && r.file === '/Applications/Network/LinkCore.app'); assert.equal((await apps.find('LinkCore')).path, r.file);
    const trash = []; const gone = await apps.remove('LinkCore', async (f) => { trash.push(f); fs.renameSync(f, path.join(tmp, 'trashed.app')); }); assert(gone.ok && trash[0] === r.file);
    await new Promise(r => setTimeout(r, 3000)); console.log('after removing', (await apps.list(m1)).LinkCore); assert(!(await apps.find('LinkCore'))?.inApplications, 'removed');
    assert.deepEqual(fs.readdirSync(dir), []); console.log('ALL GOOD');
})().catch(e => { console.error(e); process.exit(1); });
