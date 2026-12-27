// Sign-in without internet. After a person signs in to Talio Enterprise with internet, this Mac keeps a one-way
// scrambled check of their password (never the password), in a file encrypted with a key from the Keychain.
// It opens no company data: that always needs Talio Enterprise's server.
const crypto = require('crypto');
const fs = require('fs');
const { promisify } = require('util');
const { safeStorage } = require('electron');
const scrypt = promisify(crypto.scrypt), COST = { N: 2 ** 16, r: 8, p: 1, maxmem: 2 ** 27 };
const DAY = 864e5, DAYS = 7, TRIES = 5, WAIT = 15 * 60000;
let file = '';
const waiting = new Map(); // guest id -> check of a password whose sign-in has not finished yet
let mine = null; // the same check for the person who is signed in now, in memory only: on a Mac without Touch ID it answers "is it still you?"

const start = (path) => { file = path; };
const clean = (s) => String(s || '').trim().toLowerCase().slice(0, 200);
function load() {
    try { return JSON.parse(safeStorage.decryptString(fs.readFileSync(file))).filter(i => Date.now() - i.at < DAYS * DAY && Date.now() > i.at - DAY); } // also stops when the clock was moved back
    catch { return []; }
}
function save(items) {
    if (!safeStorage.isEncryptionAvailable()) return;
    fs.writeFileSync(`${file}.new`, safeStorage.encryptString(JSON.stringify(items)), { mode: 0o600 });
    fs.renameSync(`${file}.new`, file);
}
async function scramble(password) {
    const salt = crypto.randomBytes(16);
    return { salt: salt.toString('base64'), hash: (await scrypt(password, salt, 32, COST)).toString('base64') };
}
function prepare(guest, username, password) {
    const check = scramble(password); check.catch(() => {});
    waiting.set(guest, { typed: clean(username), check, at: Date.now() });
}
const forget = (guest) => { waiting.delete(guest); };
async function signedIn(guest, name, username, keep) { // Talio Enterprise accepted the sign-in
    const w = waiting.get(guest), user = clean(username);
    if (!w) return;
    waiting.delete(guest);
    if (!user || Date.now() - w.at > 10 * 60000 || !(w.typed === user || w.typed.includes('@'))) return;
    const check = await w.check, names = [...new Set([user, w.typed])];
    mine = { user, ...check, fails: 0, until: 0 }; if (!keep) return;
    save([{ names, name, ...check, at: Date.now(), fails: 0, until: 0 }, ...load().filter(i => !i.names.some(n => names.includes(n)))].slice(0, 20));
}
let turn = Promise.resolve(); // one at a time, so the limit on tries cannot be raced
const check = (username, password) => (turn = turn.catch(() => {}).then(async () => {
    const item = load().find(i => i.names.includes(clean(username)));
    if (item && item.until > Date.now()) return { ok: false, minutes: Math.ceil((item.until - Date.now()) / 60000) };
    const hash = await scrypt(String(password || '').slice(0, 2000), Buffer.from(item?.salt || 'AAAAAAAAAAAAAAAAAAAAAA==', 'base64'), 32, COST);
    const ok = !!item && crypto.timingSafeEqual(hash, Buffer.from(item.hash, 'base64'));
    if (item) {
        const fails = ok ? 0 : item.fails + 1, stop = fails >= TRIES;
        save(load().map(i => i.names[0] === item.names[0] ? { ...i, fails: stop ? 0 : fails, until: stop ? Date.now() + WAIT : 0 } : i));
        if (stop) return { ok: false, minutes: WAIT / 60000 };
    }
    if (ok) mine = { user: item.names[0], salt: item.salt, hash: item.hash, fails: 0, until: 0 };
    return ok ? { ok, name: item.name, user: item.names[0] } : { ok };
}));
const knows = (user) => !!user && mine?.user === user;
const forgetConfirm = () => { mine = null; };
const confirm = (user, password) => (turn = turn.catch(() => {}).then(async () => { // is this the password of the person who is signed in?
    const m = mine; if (!knows(user)) return { ok: false };
    if (m.until > Date.now()) return { ok: false, minutes: Math.ceil((m.until - Date.now()) / 60000) };
    const ok = crypto.timingSafeEqual(await scrypt(String(password || '').slice(0, 2000), Buffer.from(m.salt, 'base64'), 32, COST), Buffer.from(m.hash, 'base64'));
    m.fails = ok ? 0 : m.fails + 1; if (m.fails >= TRIES) { m.fails = 0; m.until = Date.now() + WAIT; return { ok: false, minutes: WAIT / 60000 }; }
    return { ok: ok && mine === m };
}));
const count = () => load().length;
function clear() { try { fs.rmSync(file, { force: true }); } catch { /* nothing saved */ } }
module.exports = { start, prepare, forget, signedIn, check, count, clear, knows, confirm, forgetConfirm };
