// The secure tunnel, made by Cloudflare's own app (Cloudflare One Client, also called WARP). macOS lets only an app with Apple's
// permission make a tunnel, so Horizon does not make one: it turns Cloudflare's on and off with the tool that comes with it, and says
// "on" only after Cloudflare's network confirms that Horizon's traffic arrives through the tunnel.
const fs = require('fs');
const path = require('path');
const { execFile } = require('child_process');
const windows = require('./windows.js');
const win = process.platform === 'win32', HOME = path.join(process.env.ProgramFiles || 'C:\\Program Files', 'Cloudflare', 'Cloudflare WARP');
const APP = win ? path.join(HOME, 'Cloudflare WARP.exe') : '/Applications/Cloudflare WARP.app', CLI = win ? path.join(HOME, 'warp-cli.exe') : `${APP}/Contents/Resources/warp-cli`, TEAM_ID = '68WVV388M8'; // Cloudflare's Apple team
const TRACE = 'https://www.cloudflare.com/cdn-cgi/trace';
const TEAM = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
const run = (cmd, args, timeout = 15000) => new Promise((ok, no) => execFile(cmd, args, { timeout, maxBuffer: 1e6 }, (error, out, err) => error ? no(Object.assign(error, { text: `${out}${err}` })) : ok(`${out}${err}`)));
let genuine = ''; // the file that was checked, so that a replaced one is checked again
async function ready(sys) { // is Cloudflare's app here, and is it really Cloudflare's?
    if (!sys.exists(CLI)) return 'missing';
    const stamp = sys.stamp(CLI); if (genuine === stamp) return '';
    if (win && sys === real) { // Windows itself checks the signature; the name on it has to be Cloudflare's
        const by = await windows.shell('$s = Get-AuthenticodeSignature -LiteralPath $env:HORIZON_FILE; if ($s.Status -eq "Valid") { $s.SignerCertificate.Subject }', { HORIZON_FILE: CLI }, 60000).catch(() => '');
        if (!/(?:^|, )O="?Cloudflare, Inc\."?(?:,|\s|$)/.test(by)) return 'fake'; genuine = stamp; return '';
    }
    try { await sys.run('/usr/bin/codesign', ['--verify', '--strict', `-R=anchor apple generic and certificate leaf[subject.OU] = "${TEAM_ID}"`, CLI], 60000); genuine = stamp; return ''; } catch { return 'fake'; }
}
const real = { run, exists: fs.existsSync, stamp: (f) => { const s = fs.statSync(f); return `${s.ino}-${s.size}-${s.mtimeMs}`; } };
function said(text) { // what warp-cli's status says, as text or as JSON
    if (/registration missing|not registered|missing registration/i.test(text)) return 'unregistered';
    if (/disconnected|disconnecting/i.test(text)) return 'off';
    if (/\bconnecting\b/i.test(text)) return 'connecting';
    if (/\bconnected\b/i.test(text)) return 'connected';
    return 'error';
}
const inTrace = (text) => { const at = Object.fromEntries(String(text).split('\n').filter(l => l.includes('=')).map(l => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1).trim()])); return { tunnel: ['on', 'plus'].includes(at.warp), company: at.gateway === 'on', place: /^[A-Z]{3}$/.test(at.colo || '') ? at.colo : '' }; };
async function status(fetcher, sys = real) {
    const bad = await ready(sys); if (bad) return { state: bad };
    let state; try { state = said(await sys.run(CLI, ['status'])); } catch (error) { state = said(error.text || ''); }
    if (state !== 'connected') return { state };
    try {
        const res = await fetcher(TRACE, { cache: 'no-store', credentials: 'omit', signal: AbortSignal.timeout(8000) }), t = inTrace(res.ok ? await res.text() : '');
        return t.tunnel ? { state: 'on', company: t.company, place: t.place } : { state: 'unproven' };
    } catch { return { state: 'unproven' }; }
}
async function connect(team, fetcher, sys = real) {
    const now = await status(fetcher, sys);
    if (['missing', 'fake', 'on', 'connecting'].includes(now.state)) return now;
    if (now.state === 'unregistered') { // joining the company opens its sign-in page. Without a company the person sets it up in Cloudflare's app, where its terms are shown
        if (!TEAM.test(team || '')) return { state: 'unregistered', open: true };
        try { await sys.run(CLI, ['registration', 'new', team], 30000); } catch { return { state: 'unregistered', failed: true }; }
        return { state: 'joining' };
    }
    try { await sys.run(CLI, ['connect']); } catch { return { state: 'error' }; }
    for (let i = 0; i < 12; i++) { const s = await status(fetcher, sys); if (s.state === 'on') return s; await new Promise(r => setTimeout(r, sys.wait ?? 1000)); }
    return status(fetcher, sys);
}
async function disconnect(fetcher, sys = real) { const bad = await ready(sys); if (bad) return { state: bad }; try { await sys.run(CLI, ['disconnect']); } catch { /* the company may not allow it: the status says so */ } return status(fetcher, sys); }
module.exports = { APP, TEAM, status, connect, disconnect, said, inTrace };
