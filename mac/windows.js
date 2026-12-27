// What Horizon needs from Windows itself: finding, installing, closing and removing the other Talio apps, and the addresses and
// files that Windows hands over when Horizon is started. Nothing here asks for administrator rights.
const fs = require('fs');
const path = require('path');
const { execFile } = require('child_process');
const { toSuite } = require('./links.js');
const win = path.win32;
const run = (cmd, args, { timeout = 30000, env } = {}) => new Promise((ok, no) => execFile(cmd, args, { timeout, windowsHide: true, maxBuffer: 1e6, env: { ...process.env, ...env } }, (error, out) => error ? no(error) : ok(String(out))));
const POWERSHELL = win.join(process.env.SystemRoot || 'C:\\Windows', 'System32\\WindowsPowerShell\\v1.0\\powershell.exe');
const shell = (script, env, timeout) => run(POWERSHELL, ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command', script], { env: { ...env, PSModulePath: undefined }, timeout }); // without a newer PowerShell's own modules, which this one cannot use. Names and paths go in as variables, never as part of the script
const wait = (ms) => new Promise(r => setTimeout(r, ms));

// The version a program carries (its VS_FIXEDFILEINFO), read from its resources. '' if it has none.
function versionOf(file) {
    let fd; try { fd = fs.openSync(file, 'r'); } catch { return ''; }
    try {
        const read = (at, size) => { const b = Buffer.alloc(size); return b.subarray(0, fs.readSync(fd, b, 0, size, at)); };
        const dos = read(0, 64); if (dos.length < 64 || dos.readUInt16LE(0) !== 0x5a4d) return '';
        const pe = dos.readUInt32LE(60), head = read(pe, 24); if (head.length < 24 || head.readUInt32LE(0) !== 0x4550) return '';
        const count = Math.min(head.readUInt16LE(6), 96), table = read(pe + 24 + head.readUInt16LE(20), count * 40);
        for (let i = 0; i + 40 <= table.length; i += 40) {
            if (table.toString('latin1', i, i + 8).replace(/\0+$/, '') !== '.rsrc') continue;
            const part = read(table.readUInt32LE(i + 20), Math.min(table.readUInt32LE(i + 16), 32e6)), at = part.indexOf(Buffer.from([0xbd, 0x04, 0xef, 0xfe]));
            if (at < 0 || at + 16 > part.length) return '';
            const high = part.readUInt32LE(at + 8), low = part.readUInt32LE(at + 12), all = [high >>> 16, high & 0xffff, low >>> 16, low & 0xffff]; if (!all[3]) all.pop();
            return all.some(Boolean) ? all.join('.') : '';
        }
        return '';
    } catch { return ''; } finally { fs.closeSync(fd); }
}

// Where the installers of Talio's apps put them: in the person's own Programs folder, or in Program Files if they were installed for everybody
const mine = () => win.join(process.env.LOCALAPPDATA || '', 'Programs');
const everybody = () => [process.env.ProgramFiles, process.env['ProgramFiles(x86)']].filter(Boolean);
function find(app) {
    for (const top of [win.join(mine(), 'Aegis'), mine(), ...everybody()]) for (const folder of app.names) for (const n of app.names) {
        const file = path.join(top, folder, `${n}.exe`); if (fs.existsSync(file)) return { path: file, version: versionOf(file), inApplications: true, shared: !file.startsWith(mine()) };
    }
    return null;
}
const isOpen = (file) => { try { fs.closeSync(fs.openSync(file, 'r+')); return false; } catch (error) { return error.code === 'EBUSY'; } }; // Windows lets nobody write to a program that runs
async function until(done, ms) { for (let t = 0; t < ms; t += 500) { if (done()) return true; await wait(500); } return done(); }
const QUIET = { nsis: ['/S'], inno: ['/VERYSILENT', '/SUPPRESSMSGBOXES', '/NORESTART', '/CURRENTUSER'] };
// An app that comes as a zip file: its folder goes into the person's own Programs, with a place in the Start menu. The old one is replaced only when the new one is complete.
const startMenu = (app) => win.join(process.env.APPDATA || '', 'Microsoft\\Windows\\Start Menu\\Programs', `${app.title || app.names[0]}.lnk`);
async function unpack(app, zip) {
    const name = app.names[0], to = path.join(mine(), name), fresh = `${to}.new`, old = `${to}.old`, has = (dir) => fs.existsSync(path.join(dir, `${name}.exe`)), drop = (dir) => fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 500 });
    drop(fresh); if (fs.existsSync(to)) drop(old); fs.mkdirSync(fresh, { recursive: true });
    try {
        await shell('$ErrorActionPreference = "Stop"; [void][Reflection.Assembly]::LoadWithPartialName("System.IO.Compression.FileSystem"); [IO.Compression.ZipFile]::ExtractToDirectory($env:HORIZON_ZIP, $env:HORIZON_TO)', { HORIZON_ZIP: zip, HORIZON_TO: fresh }, 10 * 60000);
        const from = [fresh, ...fs.readdirSync(fresh, { withFileTypes: true }).filter(e => e.isDirectory()).map(e => path.join(fresh, e.name))].find(has); if (!from) throw new Error('The app is not in the file');
        if (fs.existsSync(to)) fs.renameSync(to, old);
        try { fs.renameSync(from, to); } catch (error) { if (fs.existsSync(old)) fs.renameSync(old, to); throw error; }
    } finally { try { drop(fresh); if (has(to)) drop(old); } catch { /* the next time */ } }
    await shell('$s = (New-Object -ComObject WScript.Shell).CreateShortcut($env:HORIZON_LINK); $s.TargetPath = $env:HORIZON_APP; $s.WorkingDirectory = Split-Path $env:HORIZON_APP; $s.Save()', { HORIZON_LINK: startMenu(app), HORIZON_APP: path.join(to, `${name}.exe`) }).catch(() => {});
}
async function install(app, setup) { // the setup was checked against GitHub's checksum before this
    if (find(app)?.shared) throw new Error('Installed for everybody: that needs an administrator'); // then its own window is opened instead
    if (app.setup === 'zip') await unpack(app, setup); else await run(setup, QUIET[app.setup], { timeout: 10 * 60000 });
    const now = find(app); if (!now) throw new Error('The app is not there after its installer ran');
    return now;
}
async function remove(app) {
    const have = find(app); if (!have) return true;
    if (app.setup === 'zip') { // it has no uninstaller. Somebody else's copy, for the whole computer, is removed in Windows' own Settings
        if (have.shared) return false;
        fs.rmSync(path.dirname(have.path), { recursive: true, force: true, maxRetries: 5, retryDelay: 500 }); fs.rmSync(startMenu(app), { force: true }); return !fs.existsSync(have.path);
    }
    const dir = path.dirname(have.path), name = path.basename(have.path, '.exe'), tool = app.setup === 'inno' ? 'unins000.exe' : `Uninstall ${name}.exe`;
    await run(path.join(dir, tool), app.setup === 'inno' ? QUIET.inno.slice(0, 3) : QUIET.nsis, { timeout: 5 * 60000 });
    return until(() => !fs.existsSync(have.path), 60000); // it goes on by itself after it was started
}
// Closes its windows as a person would, so that it can ask about unsaved work. Only this program, not another one with the same name.
const askToClose = (file) => shell('Get-Process | Where-Object { $_.Path -eq $env:HORIZON_APP } | ForEach-Object { [void]$_.CloseMainWindow() }', { HORIZON_APP: file }).catch(() => {});

// Windows starts Horizon again for each link and each file, with the address behind its name. Only web pages, PDFs and Talio's own link count.
function asked(argv, cwd = process.cwd()) {
    for (const a of argv.slice(1)) {
        if (typeof a !== 'string' || !a || a.startsWith('-') || a.length > 8000) continue;
        if (/^https?:\/\//i.test(a)) { try { return new URL(a).href; } catch { continue; } }
        if (/^taliohorizon:/i.test(a)) return toSuite(a);
        if (/\.(html?|pdf)$/i.test(a) && !/^[a-z][a-z0-9+.-]+:/i.test(a) && !/^[\\/]{2}/.test(a)) { const file = path.resolve(cwd, a); if (fs.existsSync(file)) return require('url').pathToFileURL(file).href; } // not from another computer: opening it would send the person's Windows name there
    }
    return null;
}
// The mark that makes Windows check a downloaded file before it opens
const markDownloaded = (file) => fs.promises.writeFile(`${file}:Zone.Identifier`, '[ZoneTransfer]\r\nZoneId=3\r\n').catch(() => {}); // a USB stick cannot hold it
module.exports = { run, shell, versionOf, find, isOpen, install, remove, askToClose, asked, markDownloaded };
