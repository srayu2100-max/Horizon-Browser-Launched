// The Horizon log, as LinkCore keeps one: what was done and what went wrong, so that a fault can be found and fixed.
// One text file a day in the folder "Horizon Log" in the person's home folder, for 30 days. It stays on this Mac: nothing is
// sent, and a report goes out only if the person sends it. It can be turned off in Settings.
// Horizon is also a browser, so it never holds: websites and searches, what is typed, passwords, names, e-mail addresses, file
// names, or anything done in a private window. A button is written with its label only when that label is one of Horizon's own.
const { app } = require('electron');
const fs = require('fs'), os = require('os'), path = require('path');
const DAYS = 30, DAYMAX = 20 * 1024 * 1024, SAME = 60000, STEPS = 12;
const NAME = /^Horizon Log (\d{4}-\d{2}-\d{2})\.txt$/, KINDS = ['CLICK', 'OPEN', 'NOTE'];
let on = true, folder = '', running = '', today = '';
const two = (n) => String(n).padStart(2, '0');
const day = (d = new Date()) => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`; // this Mac's own day
const clock = (d = new Date()) => `${two(d.getHours())}:${two(d.getMinutes())}:${two(d.getSeconds())}.${String(d.getMilliseconds()).padStart(3, '0')}`;
const file = (d) => path.join(folder, `Horizon Log ${day(d)}.txt`);
const OURS = /^(?:[\w-]+\.)*(?:talioenterprisesuite\.cloud|github\.com|githubusercontent\.com)$/i;
const home = os.homedir(), win = process.platform === 'win32', here = (t) => win ? t.replace(/\b(Mac)\b/g, 'PC').replace('may write in Applications', 'may write in its own folder') : t;
function clean(text, max = 600) {
    let s = String(text ?? '').slice(0, max * 3).replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, ' ');
    s = s.replace(/\b[a-z][a-z0-9+.-]*:\/\/[^\s'"<>)]+/gi, (u) => { try { const x = new URL(u); return x.protocol === 'talio-app:' ? path.basename(x.pathname) : x.protocol === 'https:' && OURS.test(x.hostname) ? `https://${x.hostname}/\u2026` : '[address]'; } catch { return '[address]'; } });
    s = s.replace(/[^\s@'"<>]+@[^\s@'"<>]+\.[^\s@'"<>]+/g, '[e-mail]').replace(/\b(password|passphrase|secret|token|cookie|authorization|bearer|key)(["']?\s*[:=]\s*)\S+/gi, '$1$2[hidden]');
    s = s.replace(/\b(?:eyJ|gh[pousr]_|github_pat_|sb_)[\w.-]{8,}/g, '[hidden]');
    if (home.length > 3) s = s.split(home).join('~'); s = s.replace(/(?:[a-z]:)?[\\/]Users[\\/][^\\/\s]+/gi, '~').replace(/~[\\/](?:Downloads|Desktop|Documents)[\\/][^\n:]*/g, (f) => `${f.split(/[\\/]/).slice(0, 2).join('/')}/[file]`);
    return s.trim().slice(0, max);
}
function line(kind, text) {
    if (!on || !folder) return;
    try {
        if (today !== day()) { // the first line of a day: the old files go
            today = day(); fs.mkdirSync(folder, { recursive: true, mode: 0o700 }); const oldest = day(new Date(Date.now() - DAYS * 864e5));
            for (const n of fs.readdirSync(folder)) if (NAME.test(n) && NAME.exec(n)[1] < oldest) fs.rmSync(path.join(folder, n), { force: true });
        }
        try { if (fs.statSync(file()).size > DAYMAX) return; } catch { /* no file yet */ }
        fs.appendFileSync(file(), `${clock()}  ${kind.padEnd(8)}${text.replace(/\n/g, `\n${' '.repeat(22)}`)}\n`, { mode: 0o600 });
    } catch { today = ''; } // the folder was deleted, or the disk is full: the log never stops Horizon
}
const steps = [];
function step(kind, text) { const s = clean(text, 300).replace(/\s*\n\s*/g, ' '); if (!s) return; line(kind, s); steps.push(`${clock().slice(0, 8)} ${s}`); if (steps.length > STEPS) steps.shift(); }
const FIXES = [
    [/ENOSPC|not enough space/i, 'This Mac is full. Make some space, then try again.'],
    [/GitHub is busy|\b(?:403|429)\b/i, 'GitHub allows 60 questions an hour from one office. Try again in an hour.'],
    [/Close .+ first/i, 'The app is still open. Closing its window is not enough: quit it, or press Close and update.'],
    [/ERR_INTERNET_DISCONNECTED|ERR_NETWORK_CHANGED|ERR_NAME_NOT_RESOLVED|ERR_ADDRESS_UNREACHABLE/i, 'The Mac had no working internet at that moment. Check the Wi-Fi, a VPN and the DNS server.'],
    [/TimeoutError|timed? ?out|ERR_CONNECTION/i, 'No answer in time. Check the internet, a VPN and the firewall.'],
    [/ERR_CERT|ERR_SSL/i, 'The security certificate was refused. Check the date and time of the Mac, and whether the network opens encrypted traffic.'],
    [/damaged|not the right file/i, 'The download did not match its checksum. Try again on another network.'],
    [/EACCES|EPERM|not permitted/i, 'This Mac did not allow it. Check that this account may write in Applications.']
];
const fixFor = (t) => here(FIXES.find(([re]) => re.test(t))?.[1] || '');
const recent = [], seen = new Map(); // the same problem within a minute is written once
function problem(area, error, level = 'error') {
    const text = clean(error?.message || error, 600) || 'Something went wrong, without a message.', key = `${area}|${text}`; if (Date.now() - (seen.get(key) || 0) < SAME) return; seen.set(key, Date.now()); if (seen.size > 200) seen.clear();
    const fix = fixFor(`${error?.code || ''} ${text}`), stack = clean(error?.stack, 3000);
    recent.unshift({ at: Date.now(), area, text, fix, level }); recent.length = Math.min(recent.length, 50);
    line(level === 'warning' ? 'WARNING' : 'PROBLEM', [`${area}: ${text}${error?.code ? ` [${clean(error.code, 40)}]` : ''}`, fix && `Try: ${fix}`, steps.length && `Just before:\n  ${steps.join('\n  ')}`, stack && stack !== text && stack].filter(Boolean).join('\n'));
}
const machine = () => { const c = os.cpus(), gb = (n) => `${(n / 1073741824).toFixed(1)} GB`, v = process.versions; let disk = ''; try { const s = fs.statfsSync(home); disk = `, ${gb(s.bavail * s.bsize)} free on disk`; } catch { /* not known */ }
    return `Horizon ${app.getVersion()}${app.isPackaged ? '' : ' (not the installed app)'}, ${process.platform} ${process.getSystemVersion?.() || os.release()} ${process.arch}${app.runningUnderARM64Translation ? ' in Rosetta' : ''}, ${c[0]?.model.trim() || '?'}, ${gb(os.totalmem())} memory${disk}, Electron ${v.electron}, Chrome ${v.chrome}`; };
// Which calls from the page are written, and what of them: never more than these few words
const QUIET = new Set(['favicon', 'downloads', 'set-prefs', 'log', 'ready', 'update-state', 'about', 'safety', 'permissions', 'lock-state', 'language', 'default-browser', 'person', 'last-person', 'unsaved', 'local-app', 'passwords', 'problem-log', 'mac-apps', 'screenshot']);
const WORDS = { 'get-mac-app': 'name', 'open-mac-app': 'name', 'close-mac-app': 'name', 'remove-mac-app': 'name', 'cancel-mac-app': 'name', 'show-mac-app': 'name', 'suite-do': 'action', 'suite-account': 'what', 'suite-open-module': 'key', 'download-action': 'action', 'set-language': 'lang' };
async function call(name, arg, work) {
    if (QUIET.has(name)) { try { return await work(); } catch (error) { problem(name, error); throw error; } }
    const word = WORDS[name] && typeof arg?.[WORDS[name]] === 'string' && /^[\w-]{1,30}$/.test(arg[WORDS[name]]) ? ` ${arg[WORDS[name]]}` : '', t = Date.now();
    step('CALL', `${name}${word}`);
    try { const r = await work(); line('RESULT', `${name}${word} ${Date.now() - t} ms: ${r === null || r === undefined ? 'nothing' : r === false || r?.ok === false ? 'no' : r === 'open' ? 'the app is open' : 'yes'}`); return r; }
    catch (error) { line('RESULT', `${name}${word} ${Date.now() - t} ms: error`); problem(name, error); throw error; }
}
const setOn = (v) => { if (v === on) return; if (!v) line('NOTE', 'The log was turned off.'); on = v; if (on) line('NOTE', 'The log was turned on.'); };
function start({ dir, data, enabled = true }) {
    folder = dir; on = enabled; running = path.join(data, 'running.json');
    process.on('uncaughtExceptionMonitor', (e) => problem('Horizon', e)); process.on('unhandledRejection', (e) => { problem('Horizon', e); console.error(e); });
    line('START', machine());
    try { const was = JSON.parse(fs.readFileSync(running, 'utf8')); problem('Horizon', `Horizon or this ${win ? 'PC' : 'Mac'} stopped last time without closing properly. It was opened ${new Date(was.at).toLocaleString('en-GB')}, version ${was.v}.`, 'warning'); } catch { /* it closed as it should */ }
    try { fs.writeFileSync(running, JSON.stringify({ at: Date.now(), v: app.getVersion() }), { mode: 0o600 }); } catch { /* disk full */ }
    app.on('will-quit', () => { line('STOP', 'Horizon closed'); fs.rmSync(running, { force: true }); });
    app.on('child-process-gone', (_e, d) => { if (!['clean-exit', 'killed'].includes(d.reason)) problem('Horizon', `A part of Horizon stopped: ${d.name || d.type} (${d.reason}, ${d.exitCode})`); });
}
// contents: a window of Horizon itself, or a website in it. Of a website only that it stopped is written, never which one
function watch(contents, own, isPrivate = () => false) {
    contents.on('render-process-gone', (_e, d) => { if (d.reason !== 'clean-exit' && !isPrivate()) problem('Horizon', `${own ? 'The Horizon window' : 'A website'} stopped (${d.reason}, ${d.exitCode})`); });
    if (!own) return;
    contents.on('preload-error', (_e, f, error) => problem('Horizon', error)); contents.on('unresponsive', () => problem('Horizon', 'The window stopped answering.', 'warning')); contents.on('responsive', () => line('NOTE', 'The window answers again.'));
    contents.on('did-fail-load', (_e, code, text, _u, main) => { if (main && code !== -3) problem('Horizon', `The window did not load: ${text} (${code})`); });
    contents.on('console-message', (d) => { if (['warning', 'error'].includes(d.level) && !isPrivate()) line('CONSOLE', `${d.level}: ${clean(d.message, 1000)} (${path.basename(String(d.sourceId || '')).slice(0, 60)}:${d.lineNumber})`); });
}
// From the page: what was clicked, or a fault there. It can only add; it reads nothing back this way
function fromPage({ kind, text, stack } = {}) { if (kind === 'PROBLEM') return problem('Page', Object.assign(new Error(String(text)), { stack: String(stack || '') })); if (KINDS.includes(kind)) step(kind, String(text)); }
function report() { // the last days, newest last, cut to what an e-mail can carry
    let all = ''; try { all = fs.readdirSync(folder).filter(n => NAME.test(n)).sort().slice(-3).map(n => `===== ${n} =====\n${fs.readFileSync(path.join(folder, n), 'utf8')}`).join('\n'); } catch { /* nothing yet */ }
    if (all.length > 3e6) all = `[the start is cut off]\n${all.slice(-3e6)}`;
    return `Horizon problem report, made ${new Date().toLocaleString('en-GB')}\n${machine()}\nWebsites, searches, typed text, names and passwords are not in it.\n\n${all}`;
}
module.exports = { start, watch, call, step, line, problem, fromPage, report, setOn, clean, open: () => { fs.mkdirSync(folder, { recursive: true }); return folder; }, state: () => ({ on, folder: clean(folder, 200), recent: recent.slice(0, 20) }) };
