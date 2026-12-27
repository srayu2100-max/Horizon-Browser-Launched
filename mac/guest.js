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
// Talio Enterprise only: tell the app who is signed in, so the header can show the name, and pass on the password being
// used to sign in so that a one-way check of it can be kept for signing in without internet (see offline.js).
if (location.origin === 'https://talioenterprisesuite.cloud' && window === window.top) {
    // A module's own tab: it takes over the sign-in of the first Talio tab, and from then on the tabs keep each other up to date.
    // Talio renews its key about every hour and an old key ends the sign-in, so each tab must have the newest; and work in one tab counts for all.
    const SESSION = 'talio_session_v1', KEY = 'talio_sb', stored = (k) => { try { return JSON.parse(sessionStorage.getItem(k)); } catch { return null; } };
    try { if (!sessionStorage.getItem(SESSION)) { const g = ipcRenderer.sendSync('guest-suite-take'); if (g) { for (const k of [SESSION, KEY, 'talio_suite', 'tplay_biz']) if (typeof g[k] === 'string') sessionStorage.setItem(k, g[k]); sessionStorage.setItem('horizon_tab', '1'); } } } catch { /* storage is off */ }
    const ownTab = (() => { try { return sessionStorage.getItem('horizon_tab') === '1'; } catch { return false; } })();
    const keys = new BroadcastChannel(KEY), use = new BroadcastChannel('horizon_use'); let used = 0;
    keys.onmessage = ({ data }) => newest(data?.session);
    const newest = (s) => { const mine = stored(KEY); if (s?.refresh_token && mine?.user?.id && mine.user.id === s.user?.id && s.expires_at >= mine.expires_at) sessionStorage.setItem(KEY, JSON.stringify(s)); };
    use.onmessage = ({ data }) => {
        if (data?.ask) { const s = stored(KEY); if (s?.user?.id === data.ask) use.postMessage({ key: s }); return; } // a tab that just opened: the key may have been renewed on the way
        if (data?.key) return newest(data.key);
        const s = stored(SESSION); if (s && data?.who === String(s.username || '') && data.seen > s.seen && data.seen <= Date.now()) { s.seen = used = data.seen; sessionStorage.setItem(SESSION, JSON.stringify(s)); } };
    if (ownTab) { const id = stored(KEY)?.user?.id; if (id) use.postMessage({ ask: id }); }
    ipcRenderer.on('suite-give', () => {
        const s = stored(SESSION), ok = s && (!me || me === String(s.username || '')), out = {}; // not while an administrator looks at Talio as somebody else
        if (ok) for (const k of [SESSION, KEY, 'talio_suite', 'tplay_biz']) { const v = sessionStorage.getItem(k); if (v !== null) out[k] = v; }
        ipcRenderer.send('guest-suite-give', ok ? out : null);
    });
    let door = '', told, seen = 0, me = ''; const tell = () => {
        const s = stored(SESSION); if (s && s.seen > used) { used = s.seen; use.postMessage({ who: String(s.username || ''), seen: s.seen }); }
        const live = s && Date.now() - s.at < 8 * 36e5 && Date.now() - s.seen < 20 * 6e4; // the Suite's own limits
        // An administrator may look at Talio as another person. At this Mac it is still the person who signed in.
        if (!s || document.querySelector('#loginUser')) me = ''; else if (live) { if (me && String(s.username || '') !== me) return; me = String(s.username || ''); }
        const name = live ? String(s.who || s.username || 'Signed in').slice(0, 80) : '';
        if (s) seen = s.seen; // the record disappearing soon after use means the person logged out; later, that it timed out
        const out = !!told && !s && Date.now() - seen < 19 * 6e4;
        if (name !== told) ipcRenderer.send('guest-suite-user', { out, door, name: told = name, username: live ? String(s.username || '') : '', token: live ? String(stored(KEY)?.access_token || '') : '' });
    };
    window.addEventListener('DOMContentLoaded', () => { tell(); setInterval(tell, 1500); });
    ipcRenderer.on('suite-tell-again', () => { told = undefined; tell(); }); // the app could not check the sign-in with Talio's server yet
    // Opens one Secure Office app by pressing the Suite's own buttons, so the person's role still decides what they can open
    // Horizon's own sign-in page works this page's sign-in form for the person, and shows what it answers.
    const q = (s) => document.querySelector(s), said = (e) => (e?.textContent || '').trim().slice(0, 400), inside = () => { try { return !!sessionStorage.getItem('talio_session_v1'); } catch { return false; } };
    const put = (e, value) => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, value); e.dispatchEvent(new Event('input', { bubbles: true })); };
    const DOOR = { property: 'This is a central administration account. Sign in under Central administration.', central: 'This account belongs to a hotel. Sign in under Property sign-in.' };
    const pause = (ms) => new Promise(r => setTimeout(r, ms));
    let tryNow = null, shown = '', watching = 0;
    const look = () => {
        if (inside()) return { state: 'in' };
        const mail = q('#twoMail'), code = q('#twoAsk');
        if (mail || code) return { state: 'code', by: mail ? 'mail' : 'app', text: said((mail || code).querySelector('h2 + p')), why: said(q('#twoRisk')), error: said(q('#twoMsg')), busy: !!q(mail ? '#twoMailGo' : '#twoGo')?.disabled };
        if (q('#twoSetup, #twoCodes, #twoBackup, #firstOwn, #forgotAsk, #forgotCode, #forgotDone')) return { state: 'page' };
        const form = q('#lhSignin'); return form ? { state: 'form', error: said(form.querySelector('[role=alert]')), busy: !!q('#loginBtn')?.disabled } : { state: 'loading' };
    };
    const watch = () => {
        const s = look();
        if (s.state === 'in' || s.state === 'code') s.door = door;
        if (s.state === 'form' && !s.busy && tryNow && s.error === DOOR[tryNow.door] && !tryNow.second) { tryNow.second = true; tryNow.door = tryNow.door === 'property' ? 'central' : 'property'; typeIn(tryNow); return; }
        if (s.state === 'in') { clearInterval(watching); tell(); }
        if (s.state === 'in' || s.state === 'page' || (s.state === 'form' && !s.busy && s.error)) tryNow = null;
        const key = JSON.stringify(s); if (key !== shown) { shown = key; ipcRenderer.send('guest-signin', s); }
    };
    const start = () => { clearInterval(watching); shown = ''; watching = setInterval(watch, 250); };
    const typeIn = async (t) => {
        clearInterval(watching);
        for (let i = 0; i < 100 && !q('#loginBtn'); i++) { q('#twoCancel, #forgotBack')?.click(); await pause(250); }
        if (tryNow !== t || !q('#loginBtn')) return start();
        door = t.door; q(`#door-${t.door}`)?.click(); await pause(80); put(q('#loginUser'), t.username); put(q('#loginPass'), t.password); await pause(60);
        q('#loginBtn')?.click(); await pause(150); start();
    };
    ipcRenderer.on('suite-do', (_event, x) => {
        if (inside()) return start();
        if (x.lang && /^(en|la|th|fr|zh)$/.test(x.lang)) try { const was = localStorage.getItem('modo_lang') || 'en'; if (was !== x.lang) { localStorage.setItem('modo_lang', x.lang); if (x.action === 'lang' && q('#lhSignin')) location.reload(); } } catch { /* storage is off */ }
        if (x.action === 'signin') { tryNow = { username: x.username, password: x.password, door: x.door === 'central' ? 'central' : 'property' }; typeIn(tryNow); }
        if (x.action === 'code') { const box = q('#twoMailCode, #twoCode'); if (box) { put(box, x.code); setTimeout(() => q('#twoMailGo, #twoGo')?.click(), 60); setTimeout(start, 200); } }
        if (x.action === 'mail') { q('#twoMailAgain, #twoByMail')?.click(); setTimeout(start, 150); }
        if (x.action === 'back') { tryNow = null; clearInterval(watching); q('#twoCancel, #forgotBack')?.click(); }
        if (x.action === 'forgot') { clearInterval(watching); (async () => { for (let i = 0; i < 60 && !q('#forgotPw'); i++) await pause(250); q('#forgotPw')?.click(); })(); }
        if (x.action === 'stop') { tryNow = null; clearInterval(watching); }
    });
    // The modules this person may open, read from Talio's own start page (its roles and licences decide what is there),
    // and one opened by pressing that page's own buttons. Nothing here can open more than the person could by hand.
    // Talio also answers questions itself (its src/suite/horizon.ts): every page the person may open, how much is waiting, and opening one
    // page. An older Talio gives no answer, and then only the modules are shown, as before.
    const askTalio = (question) => {
        const el = document.documentElement; delete el.dataset.horizonAnswer; el.dataset.horizonAsk = JSON.stringify(question);
        document.dispatchEvent(new Event('horizon:ask'));
        const text = el.dataset.horizonAnswer; delete el.dataset.horizonAsk; delete el.dataset.horizonAnswer;
        try { return text ? JSON.parse(text) : null; } catch { return null; }
    };
    let pageBook = {}, waiting = 0, askedAt = 0, askedFor = '';
    const readPages = (kind) => { // not at every look: the list is long and changes seldom
        const at = `${kind}|${q('#hubScope select')?.value || ''}|${document.documentElement.lang}|${title}`; if (at === askedFor && Date.now() - askedAt < 10000) return pageBook[kind];
        const a = askTalio({ do: 'pages' }); askedFor = at; askedAt = Date.now(); waiting = Number(a?.waiting) || 0;
        return pageBook[kind] = a?.pages || null;
    };
    const lists = {}; let desk = null, modulesTold = '', title = '', staff, surveyed = ownTab ? Date.now() : 0, working = false, wantedModule = null;
    const BIZ = /business|\u0e97\u0eb8\u0ea5\u0eb0\u0e81\u0eb4\u0e94|\u0e18\u0e38\u0e23\u0e01\u0e34\u0e08|pour l.entreprise|\u4f01\u4e1a\u7248/i, short = (e, n = 120) => said(e).slice(0, n);
    const places = () => { const s = q('#hubScope select'); return s && !s.disabled ? [...s.options].filter(o => o.value !== 'ALL').slice(0, 400).map(o => short(o)) : []; };
    const kindNow = () => q('#suiteSwitch')?.value || (BIZ.test(said(q('#pageName'))) ? 'business' : 'hotel');
    const readHub = () => {
        if (!q('#talioHub') || q('#suitePick') || q('#hubFind')?.value) return null;
        const tiles = [...document.querySelectorAll('#talioHub [data-hub-group] button[data-system]')].slice(0, 60).map(b => { const t = b.querySelector('[data-app-icon]')?.nextElementSibling; return { key: b.dataset.system, name: short(t?.children[0], 60), what: short(t?.children[1]) }; });
        return tiles.length || q('#suiteNone') ? { tiles, places: places(), pages: readPages(kindNow()) } : null;
    };
    const until = async (test, ms = 3000) => { for (const end = Date.now() + ms; Date.now() < end; await pause(60)) if (test()) return true; return !!test(); };
    const survey = async () => { // a Central admin has two sets, hotels and businesses: look at both, once, right after signing in
        working = true;
        try { for (const [kind, button] of [['hotel', '#suiteHotel'], ['business', '#suiteBiz']]) {
            q(button)?.click(); await until(() => q('#suiteSwitch')?.value === kind && readHub());
            if (q('#suiteSwitch')?.value === kind) { const r = readHub(); if (r) lists[kind] = r; }
            q('#suiteHome')?.click(); if (!await until(() => q('#suitePick'))) return;
        } } finally { working = false; surveyed = Date.now(); }
    };
    const tellModules = () => {
        if (working || !inside()) return;
        const pick = q('#suitePick'), hub = q('#talioHub'), central = !!(pick || q('#suiteSwitch') || lists.admin);
        if (hub) title = short(q('#hubUser .text-2xs')) || title;
        if (hub?.dataset.desktopApps) try { desk = JSON.parse(hub.dataset.desktopApps); } catch { desk = null; } // the apps for the Mac that each company has a licence for
        if (hub && !central && (q('#hubScope select') || q('#hubScope span'))) staff = !q('#hubScope select');
        if (pick) lists.admin = [['security', '#suiteAdmin'], ['mail', '#suiteMail'], ['licence', '#suiteLicence'], ['devsupport', '#suiteHelp']].filter(x => q(x[1])).map(x => x[0]);
        if (pick && !surveyed) { survey().then(tellModules); return; }
        const now = readHub(); if (now) lists[kindNow()] = now;
        if (!lists.hotel && !lists.business) return;
        const s = JSON.parse(sessionStorage.getItem('talio_session_v1')) || {}, at = hub ? '' : q('.shell[data-system]')?.dataset.system || (q('#shellMain') ? 'hrm' : '');
        const out = { user: me || String(s.username || s.who || ''), central, staff, title, at, lists, desk, waiting }, key = JSON.stringify(out);
        if (key !== modulesTold) { modulesTold = key; ipcRenderer.send('guest-suite-modules', out); }
    };
    // The account menu of Talio's own page: Horizon shows the same items and presses them there
    const nameBtn = () => q('#secureOffice, #posTill') ? null : q('#hubUser, header button[aria-haspopup="menu"]'), menu = () => nameBtn()?.parentElement.querySelector('[role="menu"]');
    const openMenu = async () => { if (menu()) return true; nameBtn()?.click(); return until(menu, 1500); };
    const chips = () => [...menu()?.querySelectorAll('button.justify-between') || []]; // Language, and Switch Role for a person with more than one
    const readAccount = async () => {
        const was = !!menu(); if (!nameBtn() || !await openMenu()) return null;
        const role = chips()[1], out = { password: !!q('#menuPassword'), passkeys: !!q('#menuPasskeys'), sso: !!q('#menuSso'), role: role ? short(role.lastElementChild, 40) : '' };
        if (!was) nameBtn().click();
        accountTold = true; ipcRenderer.send('guest-suite-account', out); return out;
    };
    let roleSet = false, accountTold = ownTab, asking = false;
    window.addEventListener('DOMContentLoaded', () => setInterval(() => { tellModules(); if (modulesTold && !accountTold && !working && !asking) { asking = true; readAccount().finally(() => { asking = false; }); } if (!inside()) accountTold = ownTab; }, 700));
    // The roles in Talio's own Switch Role window. Horizon shows them in its menu and presses the one that is chosen
    const roleBox = () => q('[role="dialog"]:not(#talioHub)'), roleButtons = () => [...roleBox()?.querySelectorAll('.space-y-2 > button') || []];
    const roleOf = (b) => { const t = b.firstElementChild; return { name: short(t?.children[0], 60), what: short(t?.children[1]), on: b.children.length > 1 }; };
    const openRoles = async () => { if (!nameBtn() || !await openMenu()) return false; const chip = chips()[1]; if (!chip) { nameBtn().click(); return false; } chip.click(); return until(() => roleButtons().length, 3000); };
    const newRole = async () => { // another role may open other modules: look again on the start page
        delete lists.hotel; delete lists.business; delete lists.admin; pageBook = {}; askedFor = ''; surveyed = 0; staff = undefined; title = '';
        if (!q('#talioHub')) { q('#toHub')?.click(); await until(() => q('#talioHub')); }
        q('#suiteHome')?.click(); // hotels and businesses are both read again
    };
    ipcRenderer.on('suite-account', async (_event, { what, lang, name }) => {
        if (!inside()) return;
        await until(() => !asking && !working, 4000);
        if (what === 'read') return void readAccount();
        if (what === 'home') { if (q('#posTill')) return void ipcRenderer.send('guest-suite-opened', { key: 'hrm', ok: false, why: 'till' }); if (!q('#talioHub')) q('#toHub')?.click(); return; }
        if (what === 'roles' || what === 'set-role') {
            const close = () => roleBox()?.querySelector('button[aria-label="Close"], header button, button')?.click();
            if (asking) return; asking = true;
            try {
                if (!await openRoles()) return void ipcRenderer.send('guest-suite-account', { busy: true });
                if (what === 'roles') { const roles = roleButtons().map(roleOf).filter(x => x.name), box = roleBox(); (box.querySelector('[aria-label="Close"]') || box.querySelector('button')).click(); await until(() => !roleBox(), 2000); asking = false; const now = await readAccount(); if (now) ipcRenderer.send('guest-suite-account', { ...now, roles }); return; }
                const button = roleButtons().find(b => roleOf(b).name === name); if (!button) { close(); return void ipcRenderer.send('guest-suite-account', { busy: true }); }
                const problem = () => q('[role="dialog"]:not(#talioHub) p.text-rose-600');
                button.click(); await until(() => !inside() || !roleBox() || problem(), 20000);
                const why = short(problem(), 160), changed = !roleBox(); if (!changed) close();
                await pause(60); await until(nameBtn, 3000); const now = inside() && await readAccount(); if (now) ipcRenderer.send('guest-suite-account', { ...now, changed, why }); if (changed && inside()) await newRole();
            } finally { asking = false; }
            return;
        }
        if (!nameBtn() || !await openMenu()) { if (what !== 'lang') ipcRenderer.send('guest-suite-account', { busy: true }); return; }
        const role = what === 'role' && chips()[1], before = role ? short(role.lastElementChild, 40) : '';
        const button = { password: q('#menuPassword'), passkeys: q('#menuPasskeys'), sso: q('#menuSso'), lang: chips()[0], role }[what];
        if (!button) { nameBtn().click(); return void readAccount(); }
        button.click();
        if (what === 'lang') { const at = ['en', 'la', 'th', 'fr', 'zh'].indexOf(lang); await until(() => q('[role="dialog"] .space-y-2 > button'), 1500); [...document.querySelectorAll('[role="dialog"]:not(#talioHub) .space-y-2 > button')].slice(0, 5)[at]?.click(); }
        if (what === 'role') {
            await pause(600); await until(() => !inside() || !q('[role="dialog"]:not(#talioHub)'), 5 * 60000); await pause(300);
            const now = inside() && await readAccount(); if (!now || now.role === before) return;
            await newRole();
        }
    });
    // A new tab starts in the account's own role: take the one the person switched to
    const takeRole = async (role) => {
        if (!role || !ownTab || roleSet) return true;
        if (!await openRoles()) return false;
        const b = roleButtons().find(b => roleOf(b).name === role), on = b && roleOf(b).on; if (!b) return false;
        if (on) (roleBox().querySelector('[aria-label="Close"]') || roleBox().querySelector('button')).click(); else b.click();
        if (!await until(() => !roleBox(), 20000)) return false;
        roleSet = true; await pause(60); if (!q('#talioHub')) { q('#toHub')?.click(); await until(() => q('#talioHub'), 6000); }
        return true;
    };
    const loaded = () => !working && inside() && q('#talioHub, #toHub, #shellMain, #secureOffice');
    // A page made ready before it is needed: signed in, in the right role, on the start page
    let preparing = null;
    ipcRenderer.on('suite-prepare', (_event, x) => { if (ownTab && !preparing) preparing = (async () => { if (await until(loaded, 60000)) await takeRole(x.role); })().catch(() => {}); });
    // One page inside the module that is open. Talio checks the person's role again before it shows it
    const turnTo = (key, page) => until(() => askTalio({ do: 'open', sys: key, key: page })?.ok === true, 5000);
    ipcRenderer.on('suite-open-page', async (_event, x) => { const ok = inside() && !q('#posTill') && await turnTo(x.key, x.page); if (!ok) ipcRenderer.send('guest-suite-opened', { key: x.key, ok: false, why: q('#posTill') ? 'till' : 'page' }); });
    ipcRenderer.on('suite-open-module', async (_event, x) => {
        const mine = wantedModule = {}, alive = () => wantedModule === mine, end = Date.now() + 5 * 60000, done = (ok, why = '') => { if (alive()) { wantedModule = null; ipcRenderer.send('guest-suite-opened', { key: x.key, ok, why }); } };
        if (!/^[a-z]{2,20}$/.test(x.key)) return;
        while (alive() && Date.now() < end && !loaded()) await pause(80); // somebody still has to sign in, or the page is loading
        if (!alive()) return;
        await preparing; if (!alive()) return;
        if (!await takeRole(x.role)) return done(false);
        if (q('#posTill')) return done(false, 'till'); // the till is left with its own Exit button, which may ask for a manager
        if (!q('#talioHub')) { q('#toHub')?.click(); if (!await until(() => q('#talioHub'), 4000)) return done(false); }
        const find = q('#hubFind'); if (find?.value) put(find, '');
        const card = { security: '#suiteAdmin', mail: '#suiteMail', licence: '#suiteLicence', devsupport: '#suiteHelp' }[x.key], admin = !!q('#suitePick, #suiteSwitch');
        const press = async (get) => { if (!await until(get, 4000) || !alive()) return done(false); get().click(); if (x.page) await turnTo(x.key, x.page); done(true); };
        if (admin && card) { q('#suiteHome')?.click(); return press(() => q(card)); }
        if (admin && kindNow() !== x.kind && !q('#suitePick')) { q('#suiteHome')?.click(); await until(() => q('#suitePick')); }
        if (q('#suitePick')) { q(x.kind === 'business' ? '#suiteBiz' : '#suiteHotel')?.click(); await until(() => q('#suiteSwitch')?.value === x.kind); }
        const scope = q('#hubScope select');
        if (typeof x.place === 'string' && scope && !scope.disabled) {
            const o = x.place ? [...scope.options].find(o => o.value !== 'ALL' && short(o) === x.place) : scope.options[0];
            if (!o) return done(false); // never open it on another property than the one asked for
            if (scope.value !== o.value) { Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(scope, o.value); scope.dispatchEvent(new Event('change', { bubbles: true })); await pause(120); }
        }
        return press(() => q(`#talioHub [data-hub-group] button[data-system="${x.key}"]`));
    });
    window.addEventListener('submit', (e) => {
        const user = e.target.querySelector?.('#loginUser'), pass = e.target.querySelector?.('#loginPass');
        if (e.isTrusted && user && pass?.value) ipcRenderer.send('guest-suite-login', { username: user.value, password: pass.value });
    }, true);
    // Any other button on the sign-in page (passkey, company sign-in, forgotten password) means that password was not the way in
    window.addEventListener('click', (e) => { const b = e.isTrusted && e.target.closest?.('button'); if (b && b.type !== 'submit' && document.querySelector('#loginPass')) ipcRenderer.send('guest-suite-forget'); }, true);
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
