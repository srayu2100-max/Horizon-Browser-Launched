// Saved passwords. The file is encrypted with a key that macOS keeps in the Keychain.
const crypto = require('crypto');
const fs = require('fs');
const { safeStorage } = require('electron');
let file = '', data = null, state = 'closed';

function open() {
    if (state === 'ready') return true;
    if (!safeStorage.isEncryptionAvailable()) { state = 'unavailable'; return false; }
    if (!fs.existsSync(file)) { data = { items: [], never: [] }; state = 'ready'; return true; }
    try { data = JSON.parse(safeStorage.decryptString(fs.readFileSync(file))); state = 'ready'; return true; }
    catch { state = 'unreadable'; return false; } // the file is left alone, never overwritten
}
function save() {
    fs.writeFileSync(`${file}.new`, safeStorage.encryptString(JSON.stringify(data)), { mode: 0o600 });
    fs.renameSync(`${file}.new`, file);
}
const start = (path) => { file = path; data = null; state = 'closed'; };
const status = () => { open(); return state; };
const forOrigin = (origin) => open() ? data.items.filter(i => i.origin === origin).sort((a, b) => b.used - a.used) : [];
const get = (id) => open() ? data.items.find(i => i.id === id) : null;
function list() {
    if (!open()) return [];
    const uses = new Map(); for (const i of data.items) uses.set(i.password, (uses.get(i.password) || 0) + 1);
    return data.items.map(i => ({ id: i.id, origin: i.origin, username: i.username, weak: i.password.length < 10 || /^(\d+|[a-z]+)$/i.test(i.password), reused: uses.get(i.password) > 1 })).sort((a, b) => a.origin.replace(/^https?:\/\/(www\.)?/, '').localeCompare(b.origin.replace(/^https?:\/\/(www\.)?/, '')));
}
function put({ origin, username, password }, later) {
    if (!open()) return false;
    username = String(username || '').slice(0, 500); password = String(password).slice(0, 2000);
    const have = data.items.find(i => i.origin === origin && i.username === username);
    if (have) Object.assign(have, { password, used: Date.now() }); else data.items.push({ id: crypto.randomUUID(), origin, username, password, used: Date.now() });
    if (!later) save();
    return true;
}
function edit(id, { username, password }) { const i = get(id); if (!i) return false; if (username !== undefined) i.username = String(username).slice(0, 500); if (password) i.password = String(password).slice(0, 2000); save(); return true; }
function remove(id) { if (open()) { data.items = data.items.filter(i => i.id !== id); save(); } }
function used(id) { const i = get(id); if (i) { i.used = Date.now(); save(); } }
const never = (origin) => open() && data.never.includes(origin);
function addNever(origin) { if (open() && !never(origin)) { data.never.push(origin); save(); } }
function importCsv(text) {
    if (!open()) return null;
    const rows = []; let row = [], cell = '', quoted = false;
    for (let i = 0; i < text.length; i++) {
        const c = text[i];
        if (quoted) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else quoted = false; } else cell += c; }
        else if (c === '"') quoted = true; else if (c === ',') { row.push(cell); cell = ''; }
        else if (c === '\n') { row.push(cell.replace(/\r$/, '')); rows.push(row); row = []; cell = ''; } else cell += c;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    const head = (rows.shift() || []).map(h => h.trim().toLowerCase().replace(/^\ufeff/, '')), col = (...names) => head.findIndex(h => names.includes(h));
    const url = col('url', 'login_uri', 'website'), user = col('username', 'login_username'), pass = col('password', 'login_password');
    if (url < 0 || pass < 0) return null;
    let count = 0;
    for (const r of rows) { let origin; try { origin = new URL(r[url]).origin; } catch { continue; } if (/^https?:/.test(origin) && r[pass]) { put({ origin, username: r[user], password: r[pass] }, true); count++; } }
    save(); return count;
}
function generate(length = 18) {
    const sets = ['abcdefghijkmnpqrstuvwxyz', 'ABCDEFGHJKLMNPQRSTUVWXYZ', '23456789', '-_!@#%*'], all = sets.join('');
    for (;;) { const p = Array.from({ length }, () => all[crypto.randomInt(all.length)]).join(''); if (sets.every(s => [...p].some(c => s.includes(c)))) return p; }
}
module.exports = { start, status, list, forOrigin, get, put, edit, remove, used, never, addNever, importCsv, generate };
