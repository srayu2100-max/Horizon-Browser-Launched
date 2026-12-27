// Dangerous-site and tracker lists. They are downloaded once a day and checked on this Mac,
// so the addresses people visit are never sent anywhere.
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { Worker } = require('worker_threads');
const { hash, has } = require('./safety-hash.js');

const SOURCES = {
    phishing: { url: 'https://phish.co.za/latest/phishing-domains-ACTIVE.txt', sha256: 'https://raw.githubusercontent.com/Phishing-Database/checksums/refs/heads/master/phishing-domains-ACTIVE.txt.sha256', min: 50000 }, // Phishing.Database, MIT
    scams: { url: 'https://raw.githubusercontent.com/phishdestroy/destroylist/main/dns/active_domains.txt', min: 10000 }, // PhishDestroy, MIT
    ads: { url: 'https://easylist.to/easylist/easylist.txt', min: 10000 }, // EasyList, same terms as below
    trackers: { url: 'https://easylist.to/easylist/easyprivacy.txt', min: 5000 } // EasyPrivacy, by the EasyList authors, GPLv3 / CC BY-SA 3.0
};
const DAY = 24 * 3600 * 1000, MAX_BYTES = 60e6;
// A mistake in a list must never block these, or everything hosted under a shared address
const TRUSTED = new Set('google.com sites.google.com docs.google.com drive.google.com accounts.google.com youtube.com gmail.com apple.com icloud.com microsoft.com live.com office.com outlook.com microsoftonline.com github.com githubusercontent.com cloudflare.com wikipedia.org facebook.com instagram.com whatsapp.com telegram.org x.com linkedin.com amazon.com paypal.com stripe.com dropbox.com adobe.com zoom.us supabase.com yahoo.com bing.com duckduckgo.com talioenterprisesuite.cloud talio.cloud'.split(' '));
const SHARED = new Set('github.io gitlab.io pages.dev workers.dev r2.dev vercel.app netlify.app web.app firebaseapp.com appspot.com herokuapp.com onrender.com fly.dev repl.co replit.app glitch.me surge.sh blogspot.com wordpress.com weebly.com weeblysite.com wixsite.com wixstudio.com webflow.io framer.app godaddysites.com square.site myshopify.com notion.site gitbook.io amazonaws.com s3.amazonaws.com azurewebsites.net windows.net cloudfront.net googleusercontent.com duckdns.org ngrok.io ngrok-free.app supabase.co dweb.link 000webhostapp.com co.uk com.au com.br com.cn co.th com.la my.id biz.id'.split(' '));

let dir = '', fetcher = null, onChange = () => {}, running = null;
let meta = { updated: {}, counts: {} };
const lists = { phishing: new Float64Array(0), scams: new Float64Array(0), ads: new Float64Array(0), trackers: new Float64Array(0) };
const builtIn = new Set(require('./trackers.json'));

function* parents(host) { for (let h = host; h.includes('.'); h = h.slice(h.indexOf('.') + 1)) yield h; }
function isDanger(host) {
    host = host.toLowerCase().replace(/\.$/, '');
    if (TRUSTED.has(host) || TRUSTED.has(host.replace(/^www\./, ''))) return false;
    for (const h of parents(host)) {
        if (h !== host && (SHARED.has(h) || TRUSTED.has(h))) return false;
        const n = hash(h);
        if (has(lists.phishing, n) || has(lists.scams, n)) return true;
    }
    return false;
}
function isTracker(host) {
    for (const h of parents(host)) if (builtIn.has(h) || has(lists.trackers, hash(h))) return true;
    return false;
}
function isAd(host) {
    for (const h of parents(host)) if (builtIn.has(h) || has(lists.ads, hash(h))) return true;
    return false;
}
const status = () => ({ updated: Math.min(meta.updated.phishing || 0, meta.updated.scams || 0), dangerous: (meta.counts.phishing || 0) + (meta.counts.scams || 0), trackersUpdated: meta.updated.trackers || 0, trackers: (meta.counts.trackers || 0) + builtIn.size, ads: meta.counts.ads || 0, busy: !!running });

function parse(name, body) {
    return new Promise((resolve, reject) => {
        const worker = new Worker(path.join(__dirname, 'safety-worker.js'), { workerData: { name, body } });
        worker.once('message', resolve); worker.once('error', reject);
    });
}
async function download(url, get) {
    const res = await get(url, { cache: 'no-store', credentials: 'omit', signal: AbortSignal.timeout(120000) });
    if (!res.ok || !(res.url || url).startsWith('https://')) throw new Error(`Download failed (${res.status})`);
    if (Number(res.headers.get('content-length')) > MAX_BYTES) throw new Error('File is too large');
    const body = Buffer.from(await res.arrayBuffer());
    if (body.length > MAX_BYTES) throw new Error('File is too large');
    return body;
}
// Downloads and checks one list. Also used by build-lists.mjs, for the first list that comes with the app
async function fetchList(name, get) {
    const source = SOURCES[name], body = await download(source.url, get);
    if (source.sha256) {
        const expected = (await download(source.sha256, get)).toString().match(/[0-9a-f]{64}/i)?.[0].toLowerCase();
        if (expected !== crypto.createHash('sha256').update(body).digest('hex')) throw new Error('Checksum does not match');
    }
    const values = await parse(name, body);
    if (values.length < source.min) throw new Error('List is too short');
    return values;
}
async function refresh(name) {
    const values = await fetchList(name, fetcher);
    // A broken or half-empty file never replaces a good list
    if (values.length < (meta.counts[name] || 0) / 3) throw new Error('List is too short');
    lists[name] = values;
    const file = path.join(dir, `${name}.bin`);
    await fs.promises.writeFile(`${file}.new`, Buffer.from(values.buffer, values.byteOffset, values.byteLength));
    await fs.promises.rename(`${file}.new`, file);
    meta.updated[name] = Date.now(); meta.counts[name] = values.length;
    await fs.promises.writeFile(path.join(dir, 'lists.json'), JSON.stringify(meta));
}
function update(force) {
    if (running) return running;
    const due = Object.keys(SOURCES).filter(name => force || Date.now() - (meta.updated[name] || 0) > DAY);
    if (!due.length) return Promise.resolve(true);
    running = Promise.allSettled(due.map(refresh)).then((results) => { running = null; onChange(); return results.every(r => r.status === 'fulfilled'); });
    onChange();
    return running;
}
function start(options) {
    ({ fetcher, onChange } = options); dir = path.join(options.dir, 'Safety Lists');
    fs.mkdirSync(dir, { recursive: true });
    try { meta = { updated: {}, counts: {}, ...JSON.parse(fs.readFileSync(path.join(dir, 'lists.json'), 'utf8')) }; } catch { /* first start */ }
    const read = (from, name, count) => { const b = fs.readFileSync(path.join(from, `${name}.bin`)); if (b.length % 8 || b.length / 8 !== count) throw new Error('Damaged list'); return new Float64Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
    const first = path.join(__dirname, 'app', 'lists'); let came = {}; try { came = JSON.parse(fs.readFileSync(path.join(first, 'lists.json'), 'utf8')).counts || {}; } catch { /* started from the source, without lists */ }
    for (const name of Object.keys(SOURCES)) {
        try { lists[name] = read(dir, name, meta.counts[name]); }
        catch { // nothing downloaded yet: the list that came with the app, until a newer one is here
            delete meta.updated[name]; delete meta.counts[name];
            try { lists[name] = read(first, name, came[name]); meta.counts[name] = came[name]; } catch { /* none came with it */ }
        }
    }
    setTimeout(update, 1500);
    setInterval(update, 30 * 60000); // tries again soon if a download failed or the Mac was asleep
}
module.exports = { fetchList, start, update, status, isDanger, isTracker, isAd };
