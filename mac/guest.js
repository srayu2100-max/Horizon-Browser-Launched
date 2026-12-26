// Runs beside each website in a separate world that the site cannot see or call.
// It reports login fields and fills them only when the app asks. Saved passwords are never sent here before that.
const { ipcRenderer } = require('electron');
const visible = (e) => e.offsetParent !== null || e.getClientRects().length > 0;
const passwords = (root) => [...root.querySelectorAll('input[type=password]')].filter(visible);
let asked = false; // the app may be showing its password menu
const isNew = (e) => /new-password/.test(e.autocomplete);
function userFieldFor(pass) {
    const all = [...(pass.form || document).querySelectorAll('input')].filter(e => visible(e) && /^(text|email|tel|)$/.test(e.type));
    return all.find(e => /username|email/.test(e.autocomplete)) || all.filter(e => pass.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_PRECEDING).at(-1) || null;
}
function isUserField(e) { return e.matches('input') && /^(text|email|tel)$/.test(e.type) && (/username/.test(e.autocomplete) || passwords(e.form || document).some(p => userFieldFor(p) === e)); }
document.addEventListener('focusin', (event) => {
    const e = event.target;
    if (!event.isTrusted || !(e instanceof HTMLInputElement) || !(e.type === 'password' || isUserField(e))) return;
    const r = e.getBoundingClientRect();
    asked = true;
    ipcRenderer.send('guest-field', { fresh: e.type === 'password' && (isNew(e) || passwords(e.form || document).length > 1), x: r.left, y: r.bottom });
}, true);
document.addEventListener('focusout', (e) => { asked = false; }, true);
document.addEventListener('input', (e) => { if (e.isTrusted && asked) { asked = false; ipcRenderer.send('guest-typing'); } }, true);
// Talio Enterprise only: tell the launcher the name of who is signed in, so its header can show it. Nothing else is read out.
if (location.origin === 'https://talioenterprisesuite.cloud' && window === window.top) {
    let told; const tell = () => {
        let s = null; try { s = JSON.parse(sessionStorage.getItem('talio_session_v1')); } catch { /* no session */ }
        const live = s && Date.now() - s.at < 8 * 36e5 && Date.now() - s.seen < 20 * 6e4; // the Suite's own limits
        const name = live ? String(s.who || s.username || 'Signed in').slice(0, 80) : '';
        if (name !== told) ipcRenderer.send('guest-suite-user', told = name);
    };
    window.addEventListener('DOMContentLoaded', () => { tell(); setInterval(tell, 1500); });
}
let last = '';
function report(root) {
    const all = passwords(root || document).filter(p => p.value), pass = all.find(isNew) || all.at(-1);
    if (!pass) return;
    const username = userFieldFor(all[0])?.value || '', key = username + '\0' + pass.value;
    if (key === last) return; last = key;
    ipcRenderer.send('guest-login', { username, password: pass.value });
}
window.addEventListener('submit', (e) => { if (e.isTrusted) report(e.target); }, true);
window.addEventListener('keydown', (e) => { if (e.isTrusted && e.key === 'Enter' && e.target?.type === 'password') report(e.target.form); }, true);
window.addEventListener('click', (e) => { const b = e.isTrusted && e.target.closest?.('button,input[type=submit],[role=button]'); if (b) report(b.form); }, true);
ipcRenderer.on('fill', (_event, { origin, username, password, fresh }) => {
    if (location.origin !== origin) return;
    const set = (e, value) => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, value); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); };
    const all = passwords(document), focus = document.activeElement;
    if (fresh) { for (const p of all.filter(isNew).length ? all.filter(isNew) : all) set(p, password); return; }
    const pass = focus?.type === 'password' ? focus : passwords(focus?.form || document)[0], user = pass ? userFieldFor(pass) : focus;
    if (user && username) set(user, username);
    if (pass) set(pass, password);
});
