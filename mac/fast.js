// Downloads one file over several connections at the same time. Each new connection takes half of the largest part that is
// left, so all of them stay busy until the end. What is there already is kept, so a download goes on after the internet was
// gone or Horizon was closed. It only starts when the server can send parts and says which version of the file it sends.
const fs = require('fs');
const http = require('http');
const https = require('https');
const LEAST = 1024 * 1024, QUIET = 25000, GIVE_UP = 30 * 60000; // smallest half worth a connection; silence that means a dead connection; how long to wait for the internet
const wait = (ms, signal) => new Promise((ok) => { const t = setTimeout(done, ms); function done() { clearTimeout(t); signal?.removeEventListener('abort', done); ok(); } signal?.addEventListener('abort', done, { once: true }); if (signal?.aborted) done(); });
const oops = (code, message = code) => Object.assign(new Error(message), { code });

// One request, following redirects. Never from an encrypted address to a plain one.
function open(url, { headers, range, signal, allow, agents }, hops = 0) {
    return new Promise(async (ok, no) => {
        try {
            const u = new URL(url); if (!/^https?:$/.test(u.protocol) || (allow && !allow(url))) throw oops('REFUSED');
            const lib = u.protocol === 'https:' ? https : http, own = await headers(url);
            const req = lib.get(u, { agent: agents[u.protocol], headers: { accept: '*/*', 'accept-encoding': 'identity', ...own, ...(range ? { range } : {}) }, signal });
            req.setTimeout(QUIET, () => req.destroy(oops('QUIET')));
            req.on('error', no);
            req.on('response', (res) => {
                if (![301, 302, 303, 307, 308].includes(res.statusCode) || !res.headers.location) return ok({ res, url });
                res.resume(); const next = new URL(res.headers.location, u);
                if (hops > 8 || (u.protocol === 'https:' && next.protocol !== 'https:')) return no(oops('REFUSED'));
                open(next.href, { headers, range, signal, allow, agents }, hops + 1).then(ok, no);
            });
        } catch (error) { no(error); }
    });
}
const markOf = (h) => ({ etag: h.etag || '', modified: h['last-modified'] || '' });
const same = (a, b) => a.etag === b.etag && a.modified === b.modified;
const rangeOf = (res) => { const m = /^bytes (\d+)-(\d+)\/(\d+)$/.exec(res.headers['content-range'] || ''); return res.statusCode === 206 && m ? { from: +m[1], to: +m[2] + 1, total: +m[3] } : null; };
const newAgents = () => ({ 'https:': new https.Agent({ keepAlive: true, maxSockets: 16 }), 'http:': new http.Agent({ keepAlive: true, maxSockets: 16 }) });

// Can this file come in parts? Answers { url, total, mark } or null.
async function probe(url, { headers = async () => ({}), allow, signal, agents = newAgents() } = {}) {
    try {
        const { res, url: at } = await open(url, { headers, range: 'bytes=0-0', signal, allow, agents }), r = rangeOf(res), mark = markOf(res.headers); res.resume();
        return r && r.from === 0 && r.to === 1 && r.total > 0 && (mark.etag || mark.modified) && !res.headers['content-encoding'] ? { url: at, total: r.total, mark } : null;
    } catch { return null; }
}

// saved: what an earlier run left (state()). report() is called when something changed. Ends with { ok } or { ok: false, code }.
function start({ url, file, found, saved, parts = () => 8, limit = () => 0, headers = async () => ({}), allow, report = () => {} }) {
    const agents = newAgents(), stop = new AbortController(), total = found?.total || saved.total, mark = found?.mark || saved.mark;
    const segs = saved && fs.existsSync(file) ? saved.segs.map(s => ({ ...s })) : [{ from: 0, to: total, at: 0 }];
    let at = found?.url || '', most = 16, active = 0, paused = false, waiting = false, ended = null, out = null, fails = 0, lastGood = Date.now(), clock = 0, resolveEnd;
    const end = new Promise(r => { resolveEnd = r; }), log = [], sockets = new Set();
    const received = () => segs.reduce((n, s) => n + Math.min(s.at, s.to) - s.from, 0), left = (s) => s.to - s.at;
    const speed = () => { const now = Date.now(); while (log.length > 1 && now - log[0][0] > 4000) log.shift(); if (log.length < 2) return 0; const ms = now - log[0][0]; return ms < 300 ? 0 : log.slice(1).reduce((n, x) => n + x[1], 0) / ms * 1000; };
    const tidy = () => { segs.sort((a, b) => a.from - b.from); for (let i = segs.length - 1; i > 0; i--) if (left(segs[i]) <= 0 && left(segs[i - 1]) <= 0 && !segs[i].busy && !segs[i - 1].busy) { segs[i - 1].to = segs[i].to; segs[i - 1].at = segs[i].to; segs.splice(i, 1); } };
    const state = () => ({ total, mark, segs: segs.map(({ from, to, at: a }) => ({ from, to, at: Math.min(a, to) })) });
    async function finish(result) {
        if (ended) return; ended = result; stop.abort(); for (const s of sockets) s.destroy(); agents['https:'].destroy(); agents['http:'].destroy();
        while (active) await wait(20); await out?.close().catch(() => {}); out = null; resolveEnd(result);
    }
    function next() { // a part nobody works on, or else half of the largest one
        const free = segs.filter(s => !s.busy && left(s) > 0).sort((a, b) => left(b) - left(a))[0]; if (free) return free;
        const big = segs.filter(s => left(s) > 0).sort((a, b) => left(b) - left(a))[0]; if (!big || left(big) < 2 * LEAST) return null;
        const mid = big.at + Math.ceil(left(big) / 2), s = { from: mid, to: big.to, at: mid }; big.to = mid; segs.push(s); return s;
    }
    function pump() {
        if (ended || paused || !out) return;
        if (!segs.some(s => left(s) > 0)) { if (!active) finish({ ok: true }); return; }
        while (active < Math.min(most, Math.max(1, parts()))) { const s = next(); if (!s) break; s.busy = true; active++; work(s); }
    }
    async function work(s) {
        let res = null;
        try {
            if (!at) at = url;
            const got = await open(at, { headers, range: `bytes=${s.at}-${s.to - 1}`, signal: stop.signal, allow, agents }); res = got.res; at = got.url; sockets.add(res);
            const r = rangeOf(res);
            if (!r) { const code = res.statusCode; throw code === 200 ? oops('CHANGED') : oops([429, 503].includes(code) ? 'BUSY' : code >= 400 && code < 500 ? 'DENIED' : 'SERVER'); }
            if (r.from !== s.at || r.total !== total || !same(markOf(res.headers), mark)) throw oops('CHANGED');
            for await (const chunk of res) {
                if (ended || paused) break;
                const room = s.to - s.at; if (room <= 0) break;
                const c = chunk.length > room ? chunk.subarray(0, room) : chunk;
                for (let n = 0; n < c.length;) n += (await out.write(c, n, c.length - n, s.at + n)).bytesWritten;
                s.at += c.length; const now = Date.now(); log.push([now, c.length]); lastGood = now; fails = 0; if (waiting) waiting = false; report();
                const most = limit(speed()); if (most) { clock = Math.max(now, clock) + c.length / most * 1000; if (clock - now > 5) await wait(clock - now, stop.signal); }
                if (left(s) <= 0) break;
            }
            if (!ended && !paused && left(s) > 0) throw oops('CUT');
        } catch (error) {
            if (!ended && !paused) {
                fails++; const code = error.code || error.name;
                if (code === 'ENOSPC') return void setImmediate(() => finish({ ok: false, code: 'SPACE' }));
                if (code === 'CHANGED') return void setImmediate(() => finish({ ok: false, code: 'CHANGED' }));
                if (['EIO', 'EBADF', 'EACCES', 'EROFS'].includes(code)) return void setImmediate(() => finish({ ok: false, code: 'DISK' }));
                if (['BUSY', 'DENIED'].includes(code) && active > 1) { most = Math.max(1, active - 1); fails--; } // this server allows fewer at a time
                else if (code === 'DENIED' && fails > 2) return void setImmediate(() => finish({ ok: false, code: 'DENIED' }));
                at = ''; // an address that a redirect gave may be used up: ask the first one again
                if (fails > 2) { waiting = true; report(); }
                if (Date.now() - lastGood > GIVE_UP) return void setImmediate(() => finish({ ok: false, code: 'OFFLINE' }));
                s.busy = false; await wait(Math.min(15000, 400 * 2 ** Math.min(fails, 6)), stop.signal);
            }
        } finally {
            if (res) { sockets.delete(res); if (!res.complete) res.destroy(); }
            s.busy = false; active--; tidy(); setImmediate(pump);
        }
    }
    (async () => {
        try { out = await fs.promises.open(file, fs.existsSync(file) ? 'r+' : 'w+', 0o600); pump(); } catch (error) { finish({ ok: false, code: error.code === 'ENOSPC' ? 'SPACE' : 'DISK' }); }
    })();
    return {
        end, state, received, speed, total,
        parts: () => segs.map(({ from, to, at: a }) => [to - from, Math.min(a, to) - from]).slice(0, 40),
        get paused() { return paused; }, get waiting() { return waiting && !paused; }, get active() { return active; },
        pause() { paused = true; waiting = false; for (const s of sockets) s.destroy(); report(); },
        resume() { if (!paused) return; paused = false; lastGood = Date.now(); fails = 0; log.length = 0; const go = () => active ? setTimeout(go, 20) : pump(); go(); report(); },
        again() { fails = 0; pump(); },
        cancel() { return finish({ ok: false, code: 'CANCELLED' }); }
    };
}
module.exports = { probe, start };
