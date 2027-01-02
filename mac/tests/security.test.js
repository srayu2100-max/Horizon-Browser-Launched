// Run with "npm test". Each test is a hole that was found and closed; it must stay closed.
const test = require('node:test'), assert = require('node:assert/strict'), crypto = require('crypto'), fs = require('fs'), path = require('path'), Module = require('module');
const root = path.join(__dirname, '..'), at = (f) => path.join(root, f), text = (f) => fs.readFileSync(at(f), 'utf8');
const load = Module._load; Module._load = function (name, ...rest) { return name === 'electron' ? { app: { getVersion: () => '1.0.0', isPackaged: false, getPath: () => '/nowhere' }, safeStorage: { isEncryptionAvailable: () => false } } : load.call(this, name, ...rest); };

test('only a private address or name is a device on the own network', () => {
    const { isLocal } = require('../near.js');
    for (const h of ['localhost', '127.0.0.1', '10.0.0.1', '192.168.1.1', '172.16.0.1', '172.31.255.1', '169.254.1.1', '[::1]', '[fe80::1]', '[fd12:3456::1]', 'printer', 'nas.local', 'router.lan', 'x.home.arpa']) assert(isLocal(h), h);
    for (const h of ['10.evil.com', '127.evil.com', '192.168.evil.com', '172.16.evil.com', 'fd00.evil.com', 'bank.com', 'talioenterprisesuite.cloud', '8.8.8.8', '172.32.0.1', '11.0.0.1', '[2001:db8::1]', '', 'local.evil.com']) assert(!isLocal(h), h);
    assert(!/resolveHost/.test(text('main.js')), 'DNS must not decide it');
});
test('a debugging start option is refused', () => {
    const { refused } = require('../switches.js');
    assert.deepEqual(refused(n => n === 'remote-debugging-port'), ['remote-debugging-port']); assert.deepEqual(refused(() => false), []);
});
test('the server, not the page, says who signed in', async () => {
    const { whoIs } = require('../identity.js'), says = (status, body) => async (url, o) => { assert(url.startsWith('https://')); assert.equal(o.headers.authorization, 'Bearer a.b.c'); return { status, ok: status === 200, json: async () => body }; };
    assert.equal(await whoIs('a.b.c', says(200, { app_metadata: { talio: 'Anna' }, user_metadata: { talio: 'boss' } })), 'anna');
    assert.equal(await whoIs('a.b.c', says(200, { user_metadata: { talio: 'boss' } })), '', 'what a person can write counts for nothing');
    assert.equal(await whoIs('a.b.c', says(401, {})), ''); await assert.rejects(whoIs('a.b.c', says(500, {})));
    for (const bad of ['', undefined, 'x', 'a.b.c\r\nx: y']) assert.equal(await whoIs(bad, () => assert.fail('must not ask')), '');
});
test('an update needs the owner\'s signature on this version and this file', () => {
    const s = require('../signature.js'), a = crypto.generateKeyPairSync('ed25519'), b = crypto.generateKeyPairSync('ed25519'), sum = 'a'.repeat(64), sig = s.sign('2.9.0', sum, a.privateKey);
    assert(s.verify('2.9.0', sum, `${sig}\n`, a.publicKey));
    assert(!s.verify('3.0.0', sum, sig, a.publicKey)); assert(!s.verify('2.9.0', 'b'.repeat(64), sig, a.publicKey)); assert(!s.verify('2.9.0', sum, sig, b.publicKey)); assert(!s.verify('2.9.0', sum, '', a.publicKey)); assert(!s.verify('2.9.0', sum, undefined, a.publicKey));
});
test('once there is a key, releases without a signature are passed over', async () => {
    const s = require('../signature.js'), was = s.publicKey, updates = require('../updates.js'), file = (name) => ({ name, state: 'uploaded', digest: `sha256:${'a'.repeat(64)}`, size: 5, browser_download_url: `https://github.com/x/${name}` });
    const D = 'Horizon-Browser-Mac.dmg', releases = [{ tag_name: 'v3.0.0', assets: [file(D)] }, { tag_name: 'v2.0.0', assets: [file(D), file(`${D}.sig`)] }], fetcher = async () => ({ ok: true, json: async () => releases });
    try {
        s.publicKey = () => null; assert.equal((await updates.newest(fetcher)).version, '3.0.0');
        s.publicKey = () => ({}); assert.equal((await updates.newest(fetcher)).version, '2.0.0');
        releases.pop(); assert.equal(await updates.newest(fetcher), null);
    } finally { s.publicKey = was; }
});
test('the Talio password is asked for again without Touch ID, and guessing is stopped', async () => {
    const o = require('../offline.js'); o.start('/nowhere/x');
    assert(!o.knows('anna')); assert.equal((await o.confirm('anna', 'right')).ok, false);
    o.prepare(1, 'Anna', 'right'); await o.signedIn(1, 'Anna', 'anna', false);
    assert(o.knows('anna')); assert(!o.knows('boss')); assert(!o.knows(undefined));
    assert.equal((await o.confirm('anna', 'right')).ok, true); assert.equal((await o.confirm('boss', 'right')).ok, false);
    for (let i = 0; i < 4; i++) assert.equal((await o.confirm('anna', 'wrong')).minutes, undefined);
    assert.equal((await o.confirm('anna', 'wrong')).minutes, 15); assert.equal((await o.confirm('anna', 'right')).ok, false, 'also the right one has to wait');
    o.forgetConfirm(); assert(!o.knows('anna'));
});
test('the tunnel is "on" only when Cloudflare confirms it', async () => {
    const t = require('../tunnel.js'), world = (o) => { const calls = [], sys = { wait: 1, exists: () => o.here !== false, stamp: () => String(Math.random()), run: async (cmd, args) => { calls.push([path.basename(cmd), ...args].join(' ')); if (cmd.endsWith('codesign')) { if (o.fake) throw new Error('no'); return ''; } if (args[0] === 'connect') o.status = 'Status update: Connected'; if (args[0] === 'disconnect') o.status = 'Status update: Disconnected\nReason: Manual Disconnection'; return args[0] === 'status' ? o.status : 'Success'; } }; return { sys, calls }; };
    const trace = (warp, gateway = 'off') => async () => ({ ok: true, text: async () => `fl=1\nip=1.2.3.4\ncolo=BKK\nwarp=${warp}\ngateway=${gateway}\n` }), none = async () => { throw new Error('offline'); };
    assert.deepEqual(await t.status(none, world({ here: false }).sys), { state: 'missing' });
    const f = world({ fake: true, status: 'Connected' }); assert.deepEqual(await t.connect('acme', trace('on'), f.sys), { state: 'fake' }); assert.equal(f.calls.filter(c => c.startsWith('warp-cli')).length, 0, 'a false app is never run');
    assert.deepEqual(await t.status(trace('off'), world({ status: 'Status update: Connected' }).sys), { state: 'unproven' }); assert.deepEqual(await t.status(none, world({ status: 'Status update: Connected' }).sys), { state: 'unproven' });
    const w = world({ status: 'Status update: Disconnected' }); assert.deepEqual(await t.connect('', trace('on', 'on'), w.sys), { state: 'on', company: true, place: 'BKK' }); assert.deepEqual(await t.disconnect(trace('off'), w.sys), { state: 'off' });
    const n = world({ status: 'Status update: Unable. Registration Missing' }); assert.equal((await t.connect('--help', none, n.sys)).open, true); assert(!n.calls.some(c => c.includes('registration'))); assert.equal((await t.connect('acme', none, n.sys)).state, 'joining'); assert(n.calls.includes('warp-cli registration new acme'));
    assert.equal(t.said('Error: Unable to connect to the CloudflareWARP daemon'), 'error'); assert.equal(t.said('{"status":"Connected"}'), 'connected'); assert.equal(t.said('Status update: Connecting'), 'connecting');
});
test('files that can run ask before they open', () => {
    const risky = new Function(`return ${/const RISKY = (.*);/.exec(text('main.js'))[1]}`)();
    for (const f of ['a.dmg', 'a.prefPane', 'a.saver', 'a.osax', 'a.csh', 'a.ksh', 'a.app', 'a.PKG', 'a.scr', 'a.hta']) assert(risky.test(f), f); for (const f of ['a.pdf', 'a.jpg', 'a.docx', 'a.txt']) assert(!risky.test(f), f);
});
test('the web version: no foreign code, and text of a website never becomes code', () => {
    const page = text('../index.html');
    assert(!/<script[^>]+src=/.test(page)); assert(/Content-Security-Policy/.test(page)); assert(/sandbox="/.test(page)); assert(!/clipboard-read/.test(page));
    for (const m of page.matchAll(/\son\w+="([^"]*)"/g)) assert(!m[1].includes('escapeAttr('), m[1]);
});
test('GitHub Actions are fixed to one exact version', () => {
    const dir = at('../.github/workflows'); for (const f of fs.readdirSync(dir)) for (const m of fs.readFileSync(path.join(dir, f), 'utf8').matchAll(/uses: (\S+)/g)) assert(m[1].startsWith('./') || /@[0-9a-f]{40}$/.test(m[1]), `${f}: ${m[1]}`);
});
test('every text has its five languages, and every call of the page is on the list', () => {
    for (const l of require('../words.js').LINES.split('\n').filter(Boolean)) assert.equal(l.split('|').length, 5, l);
    const calls = text('preload.js'); for (const m of text('main.js').matchAll(/^handle\('([\w-]+)'/gm)) assert(calls.includes(`'${m[1]}'`), m[1]);
});
test('on Windows no text speaks of a Mac, and every Windows text belongs to one that is used', () => {
    const W = require('../words.js'), keys = new Set(W.LINES.split('\n').map(l => l.split('|')[0].toLowerCase()));
    for (const l of W.WINDOWS.split('\n').filter(Boolean)) { assert.equal(l.split('|').length, 6, l); assert(keys.has(l.split('|')[0].toLowerCase()), l); }
    try {
        W.windows(true);
        for (const lang of W.LANGS) { W.use(lang); for (const l of W.LINES.split('\n').filter(l => l && !l.startsWith('Use Touch ID'))) { const said = W.tr(l.split('|')[0].replace('{0}', 'Quill').replace('{1}', '2')); assert(!/\bMac\b|macOS|Touch ID|Keychain|Finder|Trash|\bApplications\b(?!\.$)|触控 ID|钥匙串|访达/.test(said) || (lang === 'fr' && !/Mac|Touch|Finder/.test(said)), `${lang}: ${said}`); } }
        W.use('en'); assert.equal(W.tr('Remove Mac Tools from this Mac?'), 'Remove Mac Tools from this PC?', 'a name is left alone'); assert.equal(W.tr('A page about the Mac'), 'A page about the Mac');
        assert.equal(W.keys('\u21e7\u2318N'), 'Ctrl+Shift+N'); assert.equal(W.keys('\u2318Y'), 'Ctrl+H');
        W.windows(false); assert.equal(W.tr('Not on this Mac'), 'Not on this Mac'); assert.equal(W.keys('\u21e7\u2318N'), '\u21e7\u2318N');
    } finally { W.windows(false); W.use('en'); }
});
test('what Windows hands over at the start: web pages, local PDFs and Talio\'s link, nothing else', () => {
    const { asked } = require('../windows.js'), dir = fs.mkdtempSync(path.join(require('os').tmpdir(), 'hz-')), S = 'https://talioenterprisesuite.cloud', start = (...a) => asked(['Horizon Browser.exe', ...a], dir);
    fs.writeFileSync(path.join(dir, 'a b.pdf'), ''); fs.writeFileSync(path.join(dir, 'x.exe'), '');
    assert.equal(start('--', 'https://example.com/a'), 'https://example.com/a'); assert.equal(start('--', `taliohorizon://open?u=${encodeURIComponent(`${S}/?a=1`)}`), `${S}/?a=1`); assert(start('a b.pdf').startsWith('file:///'));
    for (const bad of [[], ['--x=https://a.com'], ['x.exe'], ['none.pdf'], ['javascript:alert(1).html'], ['\\\\evil.com\\share\\a.pdf'], ['//evil.com/a.pdf'], ['file://evil.com/a.pdf'], ['taliohorizon://open?u=https%3A%2F%2Fevil.com%2F']]) assert.equal(start(...bad), null, bad.join(' '));
    fs.rmSync(dir, { recursive: true }); const nsi = text('installer/windows.nsi'); assert(nsi.includes('Classes\\taliohorizon"')); for (const m of nsi.matchAll(/'(.*%1.*)'/g)) assert(m[1].includes('" -- "%1"'), m[1]);
});
test('apps that share a project each find their own newest release', async () => {
    const at = require.resolve('../apps.js'), was = require.cache[at]; delete require.cache[at]; const apps = require(at); if (was) require.cache[at] = was; else delete require.cache[at]; // a copy of its own: releases are remembered for a minute
    const file = (name) => ({ name, state: 'uploaded', size: 9 }), rel = (tag_name, names, more) => ({ tag_name, assets: names.map(file), ...more });
    const all = [rel('pulse-v0.9.0', ['T-Play-macOS.dmg', 'Pulse-macOS.dmg', 'T-Play-Windows-Setup.exe', 'Pulse-Windows-Setup.exe']), rel('nova-v9.0.0', ['Nova-Console-mac-universal.dmg', 'Nova-Console-Setup-windows-x64.exe']), rel('linkcore-v3.0.0', ['LinkCore-3.0.0-mac.dmg'], { prerelease: true }),
        rel('chrono-v2.1.0', ['TalioTime-2.1.0-macOS-arm64.dmg', 'Chrono-2.1.0-macOS-arm64.dmg', 'Chrono-2.1.0-macOS-x86_64.dmg', 'Chrono-2.1.0-Windows-x64.zip']), rel('linkcore-v1.0.9', ['LinkCore-1.0.9-mac.dmg', 'LinkCore-1.0.9-win-x64.exe']), rel('linkcore-v1.0.36', ['LinkCore-1.0.36-mac.dmg', 'LinkCore-1.0.36-win-x64.exe'])];
    const asked = []; await apps.look(async (url) => { asked.push(url); return { ok: true, json: async () => /Horizon-Browser-Launched/.test(url) ? all : [] }; }, true); const seen = await apps.list(true);
    assert.equal(seen.LinkCore.latest, '1.0.36'); assert.equal(seen['T-Play'].latest, '0.9.0'); assert.equal(seen.Chrono.latest, '2.1.0');
    assert(asked.every(u => /\/repos\/srayu2100-max\/(Horizon-Browser-Launched|DeskSpace)\/releases\?/.test(u)), asked.join(' '));
    assert.equal(await require('../updates.js').newest(async () => ({ ok: true, json: async () => all.map(r => ({ ...r, tag_name: r.tag_name.replace(/v\d+/, 'v99'), assets: [file('Horizon-Browser-Mac.dmg')] })) }), 'Horizon-Browser-Mac.dmg'), null, 'another app is never an update of Horizon');
});
test('each computer gets its own file of a release', async () => {
    const { APPS, fileOf } = require('../apps.js'), updates = require('../updates.js'), s = require('../signature.js'), was = s.publicKey;
    assert.equal(fileOf(APPS.WordCraft, true, true).exec('Quill-1.1.0-Windows-Setup.exe')[1], '1.1.0'); assert(!fileOf(APPS.WordCraft, true, true).test('Quill-1.1.0-Mac-Universal.zip')); assert(fileOf(APPS.WordCraft, true, false).test('Quill-1.1.0-Mac-Universal.zip'));
    assert(fileOf(APPS['T-Play'], false, true).test('T-Play-Windows-Setup.exe')); assert(!fileOf(APPS['T-Play'], false, true).test('T-Play-Windows-Portable.zip')); assert(!fileOf(APPS.LinkCore, false, true).test('LinkCore-1.0.35-mac.dmg'));
    const C = APPS.Courier; assert.equal(fileOf(C, true, false).exec('Courier-1.0.1-Mac-Universal.zip')[1], '1.0.1'); assert.equal(fileOf(C, true, true).exec('Courier-1.0.1-Windows-Setup.exe')[1], '1.0.1'); assert(!fileOf(C, true, false).test('Quill-1.3.2-Mac-Universal.zip') && !fileOf(APPS.WordCraft, true, false).test('Courier-1.0.1-Mac-Universal.zip'));
    const release = (tag, ...names) => ({ tag_name: tag, assets: names.map(name => ({ name, state: 'uploaded', size: 9 })) }), onMac = require('../apps.js');
    const list = async () => ({ ok: true, json: async () => [release('courier-v1.0.2', 'Courier-1.0.2-Mac-Universal.zip', 'Courier-1.0.2-Windows-Setup.exe'), release('offline-v1.4.0', 'Quill-1.4.0-Mac-Universal.zip', 'Quill-1.4.0-Windows-Setup.exe', 'Courier-1.0.1-Mac-Universal.zip', 'Courier-1.0.1-Windows-Setup.exe')] });
    await onMac.look(list, true); const seen = await onMac.list(true); assert.equal(seen.Courier.latest, '1.0.2'); assert.equal(seen.WordCraft.latest, '1.4.0'); assert.equal(await onMac.close('Courier'), false);
    const file = (name) => ({ name, state: 'uploaded' }), fetcher = async () => ({ ok: true, json: async () => [{ tag_name: 'v3.0.0', assets: [file('Horizon-Browser-Mac.dmg')] }, { tag_name: 'v2.0.0', assets: [file('Horizon-Browser-Mac.dmg'), file('Horizon-Browser-Windows-Setup.exe')] }] });
    try { s.publicKey = () => null; assert.equal((await updates.newest(fetcher, 'Horizon-Browser-Windows-Setup.exe')).version, '2.0.0'); assert.equal((await updates.newest(fetcher, 'Horizon-Browser-Mac.dmg')).version, '3.0.0'); } finally { s.publicKey = was; }
});
test('a website can open Horizon only on Talio itself', () => {
    const { SCHEME, toSuite } = require('../links.js'), S = 'https://talioenterprisesuite.cloud', link = (u) => `taliohorizon://open?u=${encodeURIComponent(u)}`;
    assert(text('pack.mjs').includes(`schemes: ['${SCHEME}']`));
    assert.equal(toSuite('taliohorizon://open'), `${S}/`); assert.equal(toSuite(link(`${S}/`)), `${S}/`); assert.equal(toSuite(link(`${S}/?a=1#job=x`)), `${S}/?a=1#job=x`);
    for (const bad of ['https://evil.com/', `${S}.evil.com/`, `https://evil.com@talioenterprisesuite.cloud/`, `${S}@evil.com/`, 'http://talioenterprisesuite.cloud/', 'https://sign.talioenterprisesuite.cloud/', 'javascript:alert(1)', 'file:///etc/passwd', 'x', `${S}/${'a'.repeat(5000)}`]) assert.equal(toSuite(link(bad)), null, bad);
    for (const bad of ['taliohorizon://other', 'talio-app://launcher/', '', undefined]) assert.equal(toSuite(bad), null);
});
