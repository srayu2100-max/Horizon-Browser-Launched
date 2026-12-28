// Talio's built-in browser. Text from websites is only ever added as text, never as HTML.
(() => {
'use strict';
const native = window.talioNative;
document.body.classList.add('signed-out'); // nothing shows before sign-in
const params = new URLSearchParams(location.search);
const KIND = params.get('kind') || 'main', PARTITION = params.get('partition'), PRIVATE = KIND === 'private';
const root = document.getElementById('view-browser');
const COLORS = { grey: '#64748b', blue: '#2563eb', red: '#dc2626', yellow: '#ca8a04', green: '#16a34a', pink: '#db2777', purple: '#9333ea', cyan: '#0891b2', orange: '#ea580c' };
const ENGINES = { Google: 'https://www.google.com/search?q=', Bing: 'https://www.bing.com/search?q=', DuckDuckGo: 'https://duckduckgo.com/?q=', Brave: 'https://search.brave.com/search?q=', Ecosia: 'https://www.ecosia.org/search?q=' };
const LANGUAGES = { en: 'English', lo: 'Lao', th: 'Thai', vi: 'Vietnamese', 'zh-CN': 'Chinese (Simplified)', ja: 'Japanese', ko: 'Korean', fr: 'French', de: 'German', es: 'Spanish' };
const PAGES = { newtab: 'New Tab', history: 'History', bookmarks: 'Favorites', downloads: 'Downloads', passwords: 'Passwords', settings: 'Settings' };
const HOME = 'https://talioenterprisesuite.cloud/';

// ---------- small helpers ----------
// Texts are written in English and shown in the person's language (words.js). Text from websites and people is marked raw.
const W = window.horizonWords, tr = W.tr, locale = () => W.lang() === 'en' ? [] : W.locale();
const word = (text) => { const n = document.createTextNode(tr(text)); if (/[a-z]/i.test(text)) n.en = text; return n; };
const say = (el, text) => el.replaceChildren(word(String(text)));
const nameIt = (el, name, text) => { (el.en ??= {})[name] = text; el.setAttribute(name, tr(text)); };
function h(tag, attrs, ...kids) {
    const el = document.createElement(tag), raw = attrs?.raw;
    for (const [k, v] of Object.entries(attrs || {})) {
        if (v == null || v === false || k === 'raw') continue;
        if (!raw && typeof v === 'string' && (k === 'title' || k === 'placeholder' || k === 'aria-label')) { nameIt(el, k, v); continue; }
        if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
        else if (k === 'style') Object.assign(el.style, v);
        else if (k in el && k !== 'list' && typeof v !== 'string') el[k] = v;
        else el.setAttribute(k, v === true ? '' : v);
    }
    el.append(...kids.flat(9).filter(k => k != null && k !== false).map(k => typeof k === 'string' && !raw ? word(k) : k));
    return el;
}
const ICONS = {
    back: 'M15 19l-7-7 7-7', forward: 'M9 5l7 7-7 7', reload: 'M20 11a8 8 0 10-2.3 6M20 5v6h-6', close: 'M6 6l12 12M18 6L6 18', plus: 'M12 5v14M5 12h14',
    home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', star: 'M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9l-5.2 2.8 1-5.9L3.500 9.700l5.900-.8z', lock: 'M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 017 0v3', warn: 'M12 4l9 16H3zM12 10v4M12 17v.1',
    dots: 'M5 12h.01M12 12h.01M19 12h.01', search: 'M11 18a7 7 0 100-14 7 7 0 000 14zM16 16l5 5', download: 'M12 4v11M7 11l5 5 5-5M5 20h14', split: 'M4 5h16v14H4zM12 5v14', book: 'M12 6c-2-1.500-5-2-8-2v14c3 0 6 .5 8 2 2-1.500 5-2 8-2V4c-3 0-6 .5-8 2zM12 6v14',
    apps: 'M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z', side: 'M4 5h16v14H4zM9 5v14', down: 'M6 9l6 6 6-6', sound: 'M5 9v6h4l5 4V5L9 9zM17 9a4 4 0 010 6', mute: 'M5 9v6h4l5 4V5L9 9zM17 10l4 4M21 10l-4 4', page: 'M7 3h7l4 4v14H7zM14 3v4h4',
    clock: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2', gear: 'M12 15a3 3 0 100-6 3 3 0 000 6zM12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.100 2.100M16.300 16.300l2.100 2.100M18.400 5.600l-2.100 2.100M7.700 16.300l-2.100 2.100', pin: 'M9 4h6l-1 6 3 3H7l3-3zM12 13v7', mask: 'M3 10h18M7 10l1.500-5h7L17 10M7 17a2.500 2.500 0 100-.1M17 17a2.500 2.500 0 100-.1M9.500 16.500h5', shield: 'M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z', folder: 'M3 6h7l2 2h9v11H3z', key: 'M15 13a4.500 4.500 0 10-4.200-3L4 16.800V20h3.500v-2H9.500v-2h2l1.200-1.200M16 8.500h.01'
};
function icon(name, fill) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24'); svg.classList.add('ic'); if (fill) svg.classList.add('fill');
    if (name === 'dots') svg.classList.add('dots');
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', ICONS[name]); svg.append(p);
    return svg;
}
const btn = (name, title, onclick, extra = {}) => h('button', { type: 'button', class: 'ib', title, 'aria-label': title, onclick, ...extra }, icon(name));
const isWeb = (u) => /^https?:\/\//i.test(u);
const isPage = (u) => u.startsWith('talio://');
const hostOf = (u) => { try { return new URL(u).host.replace(/^www\./, ''); } catch { return ''; } };
const uid = () => Math.random().toString(36).slice(2, 10);
const bytes = (n) => n > 1e9 ? (n / 1e9).toFixed(1) + ' GB' : n > 1e6 ? (n / 1e6).toFixed(1) + ' MB' : n > 1e3 ? Math.round(n / 1e3) + ' KB' : (n || 0) + ' bytes';

// ---------- saved data (shared between windows; private windows only read it) ----------
const KEY = 'talio_browser_';
const DEFAULTS = {
    settings: { theme: 'system', vertical: false, narrow: false, bar: 'always', favButton: true, home: true, engine: 'Google', startup: 'restore', trackers: true, ads: true, safe: true, secure: true, lock: 15, passwords: true, gpc: true, askDownload: false, offline: true, autoUpdate: true, shareSpeed: false, log: true, sleep: 120, language: 'en' },
    bookmarks: [{ id: 'talio', title: 'Talio Enterprise', url: HOME, folder: '' }, { id: 'github', title: 'GitHub', url: 'https://github.com/', folder: '' }],
    history: [], zoom: {}, session: null, shortcuts: []
};
const memory = {};
const tidySettings = (s) => { if (typeof s.bar === 'boolean') s.bar = s.bar ? 'always' : 'never'; return s; }; // up to 2.1 the favorites bar was only on or off
function load(name) {
    if (name in memory) return memory[name];
    let value = null;
    try { value = JSON.parse(localStorage.getItem(KEY + name)); } catch { /* unreadable */ }
    const base = structuredClone(DEFAULTS[name]);
    return memory[name] = name === 'settings' ? tidySettings({ ...base, ...value }) : value ?? base;
}
function save(name, value) {
    memory[name] = value;
    if (!PRIVATE) try { localStorage.setItem(KEY + name, JSON.stringify(value)); } catch { showToast('Could not save browser data'); }
}
window.addEventListener('storage', (e) => {
    if (!e.key?.startsWith(KEY)) return;
    const name = e.key.slice(KEY.length);
    if (name === 'session') return;
    delete memory[name];
    if (name === 'settings') applySettings(); else { drawBar(); drawStar(); refreshPages(name); }
});
// Bring over favorites from the first Mac version
try {
    if (!PRIVATE && !localStorage.getItem(KEY + 'bookmarks')) {
        const old = JSON.parse(localStorage.getItem('talio_orbit_browser_data_v1') || '{}').favorites || [];
        const have = new Set(DEFAULTS.bookmarks.map(b => b.url));
        save('bookmarks', [...load('bookmarks'), ...old.filter(f => isWeb(f.url) && !have.has(f.url)).map(f => ({ id: uid(), title: String(f.title), url: f.url, folder: '' }))]);
    }
} catch { /* nothing to bring over */ }
const S = () => load('settings');
function setSetting(key, value) { save('settings', { ...S(), [key]: value }); applySettings(); }

// ---------- state ----------
let tabs = [], groups = [], pairs = [], activeId = null, nextId = 1, closed = [], recent = [];
let spaces = [{ id: 'personal', name: 'Personal', color: 'orange', saved: null }], spaceId = 'personal';
let downloads = [], drag = null, restoring = false;
const byId = (id) => tabs.find(t => t.id === id);
const active = () => byId(activeId);
const pairOf = (id) => pairs.find(p => p.left === id || p.right === id);
const shown = () => { const p = pairOf(activeId); return p ? [p.left, p.right] : [activeId]; };

// ---------- layout ----------
const strip = h('div', { class: 'tabs' }), side = h('aside', { class: 'side' }), bar = h('div', { class: 'bar' }), stage = h('div', { class: 'stage' });
const input = h('input', { class: 'url', type: 'text', placeholder: 'Search or type a web address', spellcheck: 'false', autocomplete: 'off', 'aria-label': 'Address and search bar' });
const siteBtn = h('button', { type: 'button', class: 'site', title: 'Site information', onclick: () => siteMenu() });
const starBtn = btn('star', 'Add this page to favorites', () => run('bookmark'));
const readBtn = btn('book', 'Reading mode', () => run('reader'));
const zoomBtn = h('button', { type: 'button', class: 'zoom', title: 'Reset zoom', onclick: () => run('zoom-reset') });
const suggest = h('div', { class: 'suggest', hidden: true });
const omni = h('div', { class: 'omni' }, siteBtn, input, zoomBtn, readBtn, starBtn, suggest);
const backBtn = btn('back', 'Back', () => run('back')), fwdBtn = btn('forward', 'Forward', () => run('forward')), reloadBtn = btn('reload', 'Reload', () => run(active()?.loading ? 'stop' : 'reload')), homeBtn = btn('home', 'Home', () => { const t = active(); if (t?.url === 'talio://newtab') return; if (t?.user) newTab(); else go('talio://newtab'); });
const splitBtn = btn('split', 'Split view', () => run('split')), favBtn = btn('star', 'Favorites', () => favoritesMenu(favBtn)), dlBtn = btn('download', 'Downloads', () => downloadsMenu()), menuBtn = btn('dots', 'Settings and more', () => mainMenu());
const sideBtn = btn('side', 'Vertical tabs', () => run('vertical')), searchTabsBtn = btn('down', 'Search tabs', () => run('tab-search')), appsBtn = btn('apps', 'Back to apps', () => run('launcher'));
const newBtn = btn('plus', 'New tab', () => run('new-tab'));
root.append(
    h('div', { class: 'strip' }, appsBtn, sideBtn, strip, newBtn, h('span', { class: 'grow' }), PRIVATE && h('span', { class: 'private' }, icon('mask'), 'Private'), searchTabsBtn),
    h('div', { class: 'tools' }, backBtn, fwdBtn, reloadBtn, homeBtn, omni, splitBtn, favBtn, dlBtn, menuBtn), bar,
    h('div', { class: 'body' }, side, stage));
if (PRIVATE) { root.classList.add('is-private'); appsBtn.hidden = true; }
const divider = h('div', { class: 'divider', hidden: true }), progress = h('div', { class: 'progress', hidden: true });
stage.append(divider, progress);

// ---------- pop-up menus and dialogs ----------
native.on('download-only', ({ guest }) => { const t = tabs.find(t => t.wcId === guest || (t.view && !t.wcId && (() => { try { return t.view.getWebContentsId() === guest; } catch { return false; } })())); if (!t || gate) return; if (t.typed || tabs.length < 2) go('talio://newtab', t); else closeTab(t.id, true); });
const siteLogins = new Map();
native.on('site-login', async (q) => {
    const t = tabs.find(t => t.view && (() => { try { return t.view.getWebContentsId() === q.guest; } catch { return false; } })()); if (t && t.id !== activeId) select(t.id); showBrowser();
    const r = await ask({ title: `Sign in to ${q.host}`, text: q.proxy ? 'Your network asks for a name and password.' : q.plain ? 'This connection is not encrypted. Others on the network could read the password.' : 'This site or device asks for a name and password.', fields: [{ name: 'name', label: 'Name', required: false }, { name: 'password', label: 'Password', type: 'password', required: false }], ok: 'Sign in', shown: (close) => siteLogins.set(q.id, close) });
    siteLogins.delete(q.id); native.call('site-login-answer', { id: q.id, ...(r || {}) });
});
native.on('site-login-gone', ({ id }) => siteLogins.get(id)?.(null));
native.on('language', ({ lang }) => setLanguage(lang, true));
let popup = null;
function closePopup() { popup?.remove(); popup = null; }
function openPopup(anchor, content, cls = '') {
    closePopup();
    popup = h('div', { class: `pop ${cls}`, role: 'menu' }, content);
    root.append(popup);
    const r = anchor.getBoundingClientRect ? anchor.getBoundingClientRect() : { left: anchor.x, right: anchor.x, bottom: anchor.y };
    const w = popup.offsetWidth;
    popup.style.left = Math.max(8, Math.min(r.left, innerWidth - w - 8)) + 'px';
    popup.style.top = Math.max(8, Math.min(r.bottom + 4, innerHeight - popup.offsetHeight - 8)) + 'px';
    return popup;
}
const item = (label, onclick, opt = {}) => h('button', { type: 'button', class: 'mi', role: 'menuitem', raw: opt.raw, disabled: opt.disabled, onclick: () => { if (!opt.keep) closePopup(); onclick(); } }, opt.icon && icon(opt.icon), opt.dot && h('i', { class: 'dot', style: { background: COLORS[opt.dot] } }), h('span', {}, label), opt.keys && h('kbd', { raw: true }, W.keys(opt.keys)), opt.on && h('b', {}, '✓'));
const line = () => h('hr');
root.addEventListener('pointerdown', (e) => { if (popup && !popup.contains(e.target)) closePopup(); if (!omni.contains(e.target)) hideSuggest(); }, true);
window.addEventListener('blur', () => { hideSuggest(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closePopup(); hideSuggest(); } });
function ask({ title, text, fields = [], ok = 'Save', cancel = 'Cancel', shown, kind = '' }) {
    return new Promise((resolve) => {
        const form = h('form', { class: 'dlg', onsubmit: (e) => { e.preventDefault(); done(Object.fromEntries(new FormData(form))); } }, h('h3', {}, title), text && h('p', {}, text),
            fields.map(f => h('label', {}, h('span', {}, f.label), f.options ? h('select', { name: f.name }, f.options.map(([v, l]) => h('option', { value: v, selected: v === f.value }, l))) : h('input', { name: f.name, type: f.type || 'text', autocomplete: 'off', value: f.value || '', required: f.required !== false }))),
            h('div', { class: 'row' }, h('button', { type: 'button', class: 'b', onclick: () => done(null) }, cancel), h('button', { type: 'submit', class: 'b main' }, ok)));
        const shade = h('div', { class: `shade ${kind}`, onkeydown: (e) => { if (e.key === 'Escape') done(null); } }, form);
        const done = (value) => { shade.remove(); resolve(value); };
        document.body.append(shade); shown?.(done);
        (form.querySelector('input') || form.querySelector('.main')).focus();
    });
}

// ---------- tabs ----------
function newTab(url = 'talio://newtab', opt = {}) {
    const from = opt.from ?? active();
    const tab = { id: nextId++, url, title: opt.title || PAGES[url.slice(8)] || hostOf(url) || url, icon: opt.icon || null, pinned: !!opt.pinned, group: opt.group ?? (opt.link ? from?.group : null) ?? null, muted: false, audible: false, loading: false, used: Date.now(), wcId: null, module: opt.module || null };
    const at = opt.link && from ? tabs.indexOf(from) + 1 : tabs.length;
    tabs.splice(at, 0, tab);
    if (opt.lazy) tab.asleep = true;
    if (!opt.background) select(tab.id); else { if (!opt.lazy) mount(tab); layout(); draw(); }
    return tab;
}
function select(id, focusUrl) {
    const tab = byId(id);
    if (!tab) return;
    closePopup(); hideSuggest(); closeFind();
    activeId = id; tab.used = Date.now();
    const g = groups.find(x => x.id === tab.group); if (g) g.collapsed = false;
    if (browserOpen()) for (const s of shown()) mount(byId(s)); // pages load when the browser is opened
    layout(); draw(); syncBar();
    if (tab.url === 'talio://newtab' || focusUrl) setTimeout(() => { input.focus(); input.select(); });
}
function mount(tab) {
    if (!tab || tab.view || tab.page) return;
    tab.asleep = false;
    if (isPage(tab.url)) { tab.page = h('div', { class: 'page' }); stage.append(tab.page); drawPage(tab); }
    else makeView(tab);
}
function unmount(tab) {
    tab.view?.remove(); tab.page?.remove(); tab.error?.remove(); tab.reader?.remove(); tab.ask?.forEach(a => a.remove());
    Object.assign(tab, { view: null, page: null, error: null, reader: null, ask: null, wcId: null, loading: false, audible: false, user: '' });
    drawAccount();
}
function makeView(tab) {
    const v = tab.view = document.createElement('webview');
    v.setAttribute('partition', PARTITION); v.setAttribute('allowpopups', ''); v.setAttribute('plugins', '');
    v.src = tab.url;
    const on = (name, fn) => v.addEventListener(name, (e) => { if (tab.view === v) fn(e); });
    const shownNow = () => shown().includes(tab.id);
    on('dom-ready', () => { tab.wcId = v.getWebContentsId(); v.setAudioMuted(tab.muted); applyZoom(tab); });
    on('did-start-loading', () => { tab.loading = true; draw(); syncBar(); });
    on('did-stop-loading', () => { tab.loading = false; draw(); syncBar(); });
    on('did-start-navigation', (e) => { if (e.isMainFrame && !e.isInPlace) { clearError(tab); closeReader(tab); closeLogin(); } });
    on('did-navigate', (e) => { if (e.url === 'about:blank' && tab.url !== 'about:blank') return; if (hostOf(e.url) !== hostOf(tab.iconFrom || '')) tab.icon = null; tab.url = e.url; if (!isSuite(e.url)) { tab.user = ''; drawAccount(); } tab.title = hostOf(e.url) || e.url; applyZoom(tab); remember(tab); changed(tab); });
    on('did-navigate-in-page', (e) => { if (e.isMainFrame) { tab.url = e.url; remember(tab); changed(tab); } });
    on('page-title-updated', (e) => { tab.title = String(e.title).slice(0, 300) || hostOf(tab.url); titleHistory(tab); changed(tab); });
    on('page-favicon-updated', async (e) => { const url = tab.url, data = await native.call('favicon', { id: tab.wcId, url: String(e.favicons[0] || '') }).catch(() => null); if (data && tab.url === url) { tab.icon = data; tab.iconFrom = url; rememberIcon(tab); draw(); } });
    on('media-started-playing', () => setTimeout(() => { try { tab.audible = v.isCurrentlyAudible(); } catch { /* closed */ } draw(); }, 600));
    on('media-paused', () => { tab.audible = false; draw(); });
    on('render-process-gone', () => showError(tab, { error: 'The page stopped working', validatedURL: tab.url }));
    on('update-target-url', (e) => { if (shownNow()) status(e.url); });
    on('found-in-page', (e) => { if (find && tab.id === find.tab) say(find.count, e.result.matches ? `${e.result.activeMatchOrdinal}/${e.result.matches}` : 'No results'); });
    on('focus', () => { closePopup(); hideSuggest(); if (activeId !== tab.id && shownNow()) { activeId = tab.id; layout(); draw(); syncBar(); } });
    on('enter-html-full-screen', () => { root.classList.add('html-full'); fullNote(hostOf(v.getURL())); }); on('leave-html-full-screen', () => { root.classList.remove('html-full'); fullNote(''); });
    stage.append(v);
}
// A page that fills the screen could imitate anything, so Horizon says which site it is and how to leave
let fullTimer = null;
function fullNote(host) { clearTimeout(fullTimer); document.getElementById('full-note')?.remove(); if (!host) return; const el = h('div', { id: 'full-note', role: 'alert', popover: 'manual' }, h('b', { raw: true }, host.length > 60 ? `\u2026${host.slice(-60)}` : host), h('span', {}, 'is now full screen. Press Esc to leave.')); document.body.append(el); el.showPopover(); fullTimer = setTimeout(() => el.remove(), 6000); }
document.addEventListener('fullscreenchange', () => { const el = document.getElementById('full-note'); if (el && document.fullscreenElement) { el.hidePopover(); el.showPopover(); } }); // the page took the top place just now: put the message above it again
function changed(tab) { draw(); if (tab.id === activeId) syncBar(); persist(); }
function go(url, tab = active()) {
    if (!tab) return newTab(url);
    clearError(tab); closeReader(tab);
    if (isPage(url) || !tab.view) { tab.typed = tab.url === 'talio://newtab'; unmount(tab); Object.assign(tab, { url, title: PAGES[url.slice(8)] || hostOf(url) || url, icon: null, iconFrom: null }); mount(tab); }
    else { tab.url = url; tab.view.src = url; tab.view.focus(); }
    layout(); changed(tab);
}
let leaving = Promise.resolve();
function closeTab(id, sure) {
    const tab = byId(id), at = tabs.indexOf(tab);
    if (!tab) return;
    const keep = tab === suiteTab() && !!tab.user && !!person?.online && KIND === 'main' && !tab.error;
    if (!sure && !keep && tab.view && tab.wcId && !tab.error) { // one question at a time
        leaving = leaving.then(async () => {
            if (!byId(id)) return;
            if (await native.call('unsaved', { guest: tab.wcId }).catch(() => false)) { if (!byId(id)) return; select(id); if (!await ask({ title: 'Leave without saving?', text: `Unfinished work in "${tab.title}" will be lost.`, ok: 'Leave', cancel: 'Stay' })) return; }
            closeTab(id, true);
        }); return;
    }
    if (!isPage(tab.url) && !tab.module) closed = [{ url: tab.url, title: tab.title, icon: tab.icon, time: Date.now() }, ...closed].slice(0, 25);
    const partner = pairOf(id); pairs = pairs.filter(p => p !== partner);
    if (keep) park(tab); else unmount(tab); tabs.splice(at, 1);
    groups = groups.filter(g => tabs.some(t => t.group === g.id));
    if (!tabs.length) { if (KIND !== 'main') native.call('close-window'); else { window.closeFullBrowser(); if (keep) newTab(); else firstTab(); } return; }
    if (activeId === id) select(partner ? (partner.left === id ? partner.right : partner.left) : (tabs[at] || tabs[at - 1]).id);
    else { layout(); draw(); }
    persist(); refreshPages('history');
}
// The browser starts with the new tab page. Talio Enterprise is first only for a person who chose that in Settings
const firstTab = () => newTab(S().startup === 'home' ? HOME : undefined);
function reopen() { const t = closed.shift(); if (t) newTab(t.url, { title: t.title, icon: t.icon }); else showToast('No recently closed tabs'); }
function tidy() { // pinned tabs first, grouped tabs together
    const out = [], seen = new Set();
    for (const t of [...tabs.filter(t => t.pinned), ...tabs.filter(t => !t.pinned)]) {
        if (seen.has(t.id)) continue;
        const set = t.group ? tabs.filter(x => x.group === t.group && !x.pinned) : [t];
        for (const x of set) if (!seen.has(x.id)) { seen.add(x.id); out.push(x); }
    }
    tabs = out;
}
function setGroup(tab, id) { tab.group = id; tab.pinned = false; groups = groups.filter(g => tabs.some(t => t.group === g.id)); tidy(); draw(); persist(); }
async function newGroup(tab) {
    const r = await ask({ title: 'New tab group', fields: [{ name: 'name', label: 'Name', required: false }, { name: 'color', label: 'Color', value: 'blue', options: Object.keys(COLORS).map(c => [c, c[0].toUpperCase() + c.slice(1)]) }], ok: 'Create' });
    if (!r) return;
    const g = { id: uid(), name: r.name.trim(), color: r.color, collapsed: false }; groups.push(g); setGroup(tab, g.id);
}
async function sleepTab(tab) { if (tab.view && tab.wcId && await native.call('unsaved', { guest: tab.wcId }).catch(() => true)) return; if (tab.view && !shown().includes(tab.id)) { unmount(tab); tab.asleep = true; draw(); } }
setInterval(() => {
    const limit = S().sleep; if (!limit) return;
    for (const t of tabs) if (t.view && !t.audible && !t.pinned && !t.user && /* sleeping would sign them out */ !shown().includes(t.id) && Date.now() - t.used > limit * 60000) sleepTab(t);
}, 60000);

// ---------- drawing the tab strip ----------
let drawQueued = false, shownTab = null;
strip.addEventListener('wheel', (e) => { if (!e.deltaX && e.deltaY) strip.scrollLeft += e.deltaY; }, { passive: true });
function draw() { if (drawQueued) return; drawQueued = true; requestAnimationFrame(() => { drawQueued = false; drawNow(); }); }
function drawNow() {
    if (drag) return;
    tidy();
    const vertical = S().vertical, box = vertical ? side : strip, parts = [], seen = new Set();
    for (const t of tabs) {
        const g = groups.find(x => x.id === t.group);
        if (g && !seen.has(g.id)) { seen.add(g.id); parts.push(groupChip(g)); }
        if (!g?.collapsed) parts.push(tabEl(t, g));
    }
    const scroll = box.scrollTop, left = strip.scrollLeft;
    strip.replaceChildren(...(vertical ? [] : parts));
    side.replaceChildren(...(vertical ? [h('div', { class: 'side-top' }, btn('side', S().narrow ? 'Widen tabs' : 'Narrow tabs', () => setSetting('narrow', !S().narrow)), btn('plus', 'New tab', () => run('new-tab'))), ...parts] : []));
    box.scrollTop = scroll;
    if (shownTab !== activeId) { shownTab = activeId; box.querySelector('.tab.on')?.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } else strip.scrollLeft = left;
}
function groupChip(g) {
    return h('button', { type: 'button', class: 'chip', title: `${g.name || 'Group'}: click to ${g.collapsed ? 'open' : 'close'}, right-click for options`, style: { background: COLORS[g.color] }, onclick: () => {
        g.collapsed = !g.collapsed;
        if (g.collapsed && active()?.group === g.id) { const other = tabs.find(t => t.group !== g.id); if (other) select(other.id); else g.collapsed = false; }
        draw(); persist();
    }, oncontextmenu: (e) => {
        e.preventDefault();
        openPopup(e, [item('Rename or recolor...', async () => { const r = await ask({ title: 'Edit group', fields: [{ name: 'name', label: 'Name', value: g.name, required: false }, { name: 'color', label: 'Color', value: g.color, options: Object.keys(COLORS).map(c => [c, c[0].toUpperCase() + c.slice(1)]) }] }); if (r) { Object.assign(g, r); draw(); persist(); } }),
            item('New tab in group', () => newTab(undefined, { group: g.id })), item('Ungroup', () => { tabs.forEach(t => { if (t.group === g.id) t.group = null; }); groups = groups.filter(x => x !== g); draw(); persist(); }),
            item('Close group', () => tabs.filter(t => t.group === g.id).forEach(t => closeTab(t.id)))]);
    } }, g.name || '•', g.collapsed && h('small', {}, ` ${tabs.filter(t => t.group === g.id).length}`));
}
function tabIcon(t) { return t.loading ? h('i', { class: 'spin' }) : t.icon ? h('img', { src: t.icon, alt: '' }) : icon(isPage(t.url) ? { history: 'clock', settings: 'gear', downloads: 'download', bookmarks: 'star', passwords: 'key' }[t.url.slice(8)] || 'plus' : 'page'); }
const titleOf = (t) => isPage(t.url) ? tr(t.title) : t.module ? t.module.key ? tr(modules.info(t.module.key).name) : 'Talio Enterprise' : t.user && t === suiteTab() && modules?.at() ? tr(modules.info(modules.at()).name) : t.title;
function tabEl(t, g) {
    const on = t.id === activeId, inPair = pairOf(t.id);
    return h('div', { class: `tab${on ? ' on' : ''}${t.pinned ? ' pinned' : ''}${t.asleep ? ' asleep' : ''}${inPair ? ' paired' : ''}`, role: 'tab', 'aria-selected': String(on), 'data-id': String(t.id), title: `${t.title}${isPage(t.url) ? '' : `\n${t.url}`}${t.asleep ? '\nSleeping' : ''}`, draggable: true, style: g ? { boxShadow: `inset 0 -2px ${COLORS[g.color]}` } : null,
        onclick: () => select(t.id), onauxclick: (e) => { if (e.button === 1) closeTab(t.id); }, oncontextmenu: (e) => { e.preventDefault(); tabMenu(t, e); },
        ondragstart: (e) => { drag = t.id; e.dataTransfer.setData('text/plain', t.url); e.dataTransfer.effectAllowed = 'move'; }, ondragend: () => { drag = null; draw(); },
        ondragover: (e) => { if (drag) e.preventDefault(); },
        ondrop: (e) => { e.preventDefault(); const m = byId(drag); drag = null; if (m && m !== t) { const before = tabs.indexOf(m) > tabs.indexOf(t); tabs.splice(tabs.indexOf(m), 1); tabs.splice(tabs.indexOf(t) + (before ? 0 : 1), 0, m); m.group = t.group; m.pinned = t.pinned; groups = groups.filter(x => tabs.some(y => y.group === x.id)); persist(); } draw(); }
    }, tabIcon(t), h('span', { class: 'tt', raw: true }, titleOf(t)), (t.audible || t.muted) && h('button', { type: 'button', class: 'x', title: t.muted ? 'Unmute' : 'Mute', onclick: (e) => { e.stopPropagation(); mute(t); } }, icon(t.muted ? 'mute' : 'sound')),
    !t.pinned && h('button', { type: 'button', class: 'x cl', title: 'Close tab', onclick: (e) => { e.stopPropagation(); closeTab(t.id); } }, icon('close')));
}
function mute(t) { t.muted = !t.muted; t.view?.setAudioMuted(t.muted); draw(); }
function tabMenu(t, at) {
    const p = pairOf(t.id);
    openPopup(at, [
        item('New tab to the right', () => newTab(undefined, { link: true, from: t })), item('Reload', () => t.view?.reload(), { disabled: !t.view }), item('Duplicate', () => newTab(t.url, { link: true, from: t, title: t.title, icon: t.icon })), line(),
        item(t.pinned ? 'Unpin' : 'Pin', () => { t.pinned = !t.pinned; if (t.pinned) t.group = null; draw(); persist(); }), item(t.muted ? 'Unmute' : 'Mute', () => mute(t), { disabled: isPage(t.url) }),
        item('Put to sleep', () => sleepTab(t), { disabled: !t.view || shown().includes(t.id) }),
        p ? item('Leave split view', () => unsplit(p)) : item('Show in split view', () => split(activeId === t.id ? null : t.id)), line(),
        item('New group...', () => newGroup(t)), groups.filter(g => g.id !== t.group).map(g => item(`Move to ${g.name || g.color}`, () => setGroup(t, g.id), { dot: g.color })), t.group && item('Remove from group', () => setGroup(t, null)), line(),
        item('Close', () => closeTab(t.id)), item('Close other tabs', () => tabs.filter(x => x !== t && !x.pinned).forEach(x => closeTab(x.id)), { disabled: tabs.length < 2 }),
        item('Close tabs to the right', () => tabs.slice(tabs.indexOf(t) + 1).filter(x => !x.pinned).forEach(x => closeTab(x.id)), { disabled: tabs.at(-1) === t }), item('Reopen closed tab', reopen, { disabled: !closed.length })]);
}

// ---------- split view ----------
function split(otherId) {
    const now = pairOf(activeId);
    if (now) return unsplit(now);
    const mine = activeId;
    let other = otherId && byId(otherId);
    if (other && pairOf(other.id)) unsplit(pairOf(other.id));
    if (!other) other = newTab(undefined, { link: true, background: true });
    pairs.push({ left: mine, right: other.id, ratio: .5 });
    select(otherId ? mine : other.id); persist();
}
function unsplit(p) { pairs = pairs.filter(x => x !== p); layout(); draw(); persist(); }
divider.addEventListener('pointerdown', (e) => {
    const p = pairOf(activeId); if (!p) return;
    divider.setPointerCapture(e.pointerId); stage.classList.add('resizing');
    divider.onpointermove = (m) => { const r = stage.getBoundingClientRect(); p.ratio = Math.min(.8, Math.max(.2, (m.clientX - r.left) / r.width)); layout(); };
    divider.onpointerup = () => { divider.onpointermove = divider.onpointerup = null; stage.classList.remove('resizing'); persist(); };
});
function layout() {
    const p = pairOf(activeId);
    divider.hidden = !p; if (p) divider.style.left = `calc(${p.ratio * 100}% - 3px)`;
    splitBtn.classList.toggle('lit', !!p);
    for (const t of tabs) {
        const pos = !p ? (t.id === activeId ? [0, 100] : null) : t.id === p.left ? [0, p.ratio * 100] : t.id === p.right ? [p.ratio * 100, 100 - p.ratio * 100] : null;
        for (const el of [t.view, t.page, t.error, t.reader, ...(t.ask || [])]) if (el) {
            el.classList.toggle('show', !!pos);
            if (pos) { const gap = p && t.id === p.right ? 3 : 0, cut = p ? 3 : 0; el.style.left = `calc(${pos[0]}% + ${gap}px)`; el.style.width = `calc(${pos[1]}% - ${cut}px)`; el.classList.toggle('focus', !!p && t.id === activeId); }
        }
    }
}

// ---------- address bar ----------
function toUrl(text) {
    text = text.trim();
    if (/^talio:\/\/\w+$/i.test(text) && PAGES[text.slice(8).toLowerCase()]) return text.toLowerCase();
    if (isWeb(text)) try { return new URL(text).href; } catch { /* search for it */ }
    if (!/\s/.test(text) && !/^[a-z][a-z0-9+.-]*:(?!\d)/i.test(text)) {
        if (/^(localhost|\d{1,3}(\.\d{1,3}){3})(:\d+)?([/?#]|$)/i.test(text)) return 'http://' + text;
        if (/^[^/?#@]+\.[a-z\u0080-\uffff][a-z0-9\u0080-\uffff-]+(:\d+)?([/?#]|$)/i.test(text)) try { return new URL('https://' + text).href; } catch { /* search for it */ }
    }
    return searchUrl(text);
}
const searchUrl = (text) => (ENGINES[S().engine] || ENGINES.Google) + encodeURIComponent(text);
function syncBar() {
    const t = active(); if (!t) return;
    showBar();
    if (document.activeElement !== input) input.value = t.url === 'talio://newtab' ? '' : t.url;
    let b = false, f = false; try { b = t.view?.canGoBack(); f = t.view?.canGoForward(); } catch { /* not ready */ }
    backBtn.disabled = !b; fwdBtn.disabled = !f;
    reloadBtn.replaceChildren(icon(t.loading ? 'close' : 'reload')); nameIt(reloadBtn, 'title', t.loading ? 'Stop' : 'Reload'); progress.hidden = !t.loading;
    const secure = t.url.startsWith('https:') && !t.error, danger = t.error?.classList.contains('danger');
    siteBtn.replaceChildren(icon(isPage(t.url) ? 'search' : secure ? 'lock' : 'warn'), danger ? 'Dangerous' : !secure && t.url.startsWith('http:') ? 'Not secure' : '');
    siteBtn.classList.toggle('bad', danger || t.url.startsWith('http:'));
    readBtn.hidden = starBtn.hidden = isPage(t.url); readBtn.classList.toggle('lit', !!t.reader);
    const z = load('zoom')[hostOf(t.url)] || 1; zoomBtn.hidden = isPage(t.url) || z === 1; zoomBtn.textContent = Math.round(z * 100) + '%';
    drawStar();
}
function drawStar() { const on = load('bookmarks').some(b => b.url === active()?.url); starBtn.replaceChildren(icon('star', on)); starBtn.classList.toggle('starred', on); }
let picks = [], pick = -1;
function hideSuggest() { suggest.hidden = true; picks = []; pick = -1; }
function match(text) {
    const words = text.toLowerCase().split(/\s+/).filter(Boolean), hit = (x) => words.every(w => (x.title + ' ' + x.url).toLowerCase().includes(w)), out = [], seen = new Set();
    const add = (list, kind) => { for (const x of list) if (out.length < 7 && !seen.has(x.url) && !isPage(x.url) && hit(x)) { seen.add(x.url); out.push({ kind, title: x.title, url: x.url, id: x.id, icon: x.icon }); } };
    add(tabs.filter(t => t.id !== activeId), 'tab'); add(load('bookmarks'), 'bookmark'); add(load('history'), 'history');
    return out;
}
function drawSuggest() {
    const text = input.value.trim();
    if (!text) return hideSuggest();
    picks = [{ kind: 'go', title: text, url: toUrl(text) }, ...(PRIVATE ? [] : modules?.pages(text, 4) || []).map(p => ({ kind: 'talio', ...p })), ...match(text)];
    suggest.replaceChildren(...picks.map((p, i) => h('button', { type: 'button', class: `sg${i === pick ? ' on' : ''}`, onclick: () => take(p) }, p.icon ? h('img', { src: p.icon, alt: '' }) : icon({ go: 'search', talio: 'page', tab: 'page', bookmark: 'star', history: 'clock' }[p.kind]), h('span', { raw: true }, p.title), h('small', { raw: p.kind === 'talio' }, p.kind === 'talio' ? `Talio \u203a ${p.where}` : p.kind === 'go' ? (p.url === searchUrl(text) ? `Search ${S().engine}` : 'Open site') : p.kind === 'tab' ? 'Switch to tab' : hostOf(p.url)))));
    suggest.hidden = false;
}
function take(p) { hideSuggest(); input.blur(); if (p.kind === 'talio') { syncBar(); p.open(); } else if (p.kind === 'tab') select(p.id); else go(p.url); }
input.addEventListener('focus', () => setTimeout(() => input.select()));
input.addEventListener('blur', () => setTimeout(syncBar, 150));
input.addEventListener('input', () => { pick = -1; drawSuggest(); });
input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); const p = pick >= 0 ? picks[pick] : null, text = input.value.trim(); if (p) take(p); else if (text) { hideSuggest(); input.blur(); const url = toUrl(text); if (e.altKey) newTab(url, { link: true }); else go(url); } }
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (picks.length) { pick = (pick + (e.key === 'ArrowDown' ? 1 : -1) + picks.length) % picks.length; drawSuggest(); } }
    else if (e.key === 'Escape') { hideSuggest(); input.blur(); syncBar(); }
});
function siteMenu() {
    const t = active(); if (!t || isPage(t.url)) return input.focus();
    const origin = new URL(t.url).origin, secure = t.url.startsWith('https:') && !t.error;
    openPopup(siteBtn, [h('div', { class: 'info' }, h('b', {}, hostOf(t.url)), h('p', {}, icon(secure ? 'lock' : 'warn'), secure ? 'Connection is encrypted' : 'Connection is not secure. Do not enter passwords or card numbers.'), h('p', {}, icon('shield'), S().trackers || S().ads ? `${blocked.get(t.wcId) || 0} ad and tracker request${blocked.get(t.wcId) === 1 ? '' : 's'} blocked on this page` : 'Ad and tracker blocking is off')), line(),
        item('Clear cookies and data for this site', async () => { await native.call('clear-browsing-data', { cookies: true, origin }); t.view?.reload(); showToast('Site data cleared'); }), item('Reset camera, microphone and other permissions', async () => { await native.call('forget-permission', { origin }); showToast('Permissions reset'); }), item('Privacy settings', () => openSettings('Safety and privacy'))], 'wide');
}

// ---------- history, bookmarks, zoom ----------
function remember(tab) {
    if (PRIVATE || !isWeb(tab.url)) return;
    const list = load('history');
    if (list[0]?.url === tab.url) { list[0].time = Date.now(); save('history', list); return; }
    save('history', [{ url: tab.url, title: tab.title, time: Date.now() }, ...list].slice(0, 5000)); refreshPages('history');
}
function titleHistory(tab) { if (PRIVATE) return; const list = load('history'), x = list.slice(0, 30).find(i => i.url === tab.url); if (x && x.title !== tab.title) { x.title = tab.title; save('history', list); } }
function rememberIcon(tab) { const list = load('bookmarks'), x = list.find(b => b.url === tab.url); if (x && x.icon !== tab.icon && tab.icon.length < 30000) { x.icon = tab.icon; save('bookmarks', list); drawBar(); } }
async function editBookmark(b, title = 'Edit favorite') {
    const r = await ask({ title, fields: [{ name: 'title', label: 'Name', value: b.title }, { name: 'url', label: 'Address', value: b.url }, { name: 'folder', label: 'Folder (leave empty for the favorites bar)', value: b.folder, required: false }] });
    if (!r) return;
    const url = toUrl(r.url); if (!isWeb(url)) return showToast('That address is not valid');
    save('bookmarks', load('bookmarks').map(x => x.id === b.id ? { ...x, title: r.title.trim(), url, folder: r.folder.trim() } : x)); drawBar(); drawStar(); refreshPages('bookmarks');
}
function removeBookmark(b) { save('bookmarks', load('bookmarks').filter(x => x.id !== b.id)); drawBar(); drawStar(); refreshPages('bookmarks'); }
function bookmark(folder = '') {
    const t = active(); if (!t || !isWeb(t.url)) return;
    if (PRIVATE) return showToast('Favorites cannot be added in a private window');
    const have = load('bookmarks').find(b => b.url === t.url);
    if (!have) { save('bookmarks', [...load('bookmarks'), { id: uid(), title: t.title, url: t.url, folder, icon: t.icon?.length < 30000 ? t.icon : null }]); drawBar(); drawStar(); refreshPages('bookmarks'); return showToast(folder ? `Added to ${folder}` : 'Added to favorites'); }
    openPopup(starBtn, [item('Edit favorite...', () => editBookmark(have)), item('Remove favorite', () => removeBookmark(have))]);
}
const bookmarkMenu = (b, e) => { e.preventDefault(); openPopup(e, [item('Open in new tab', () => newTab(b.url, { background: true })), item('Open in private window', () => native.call('new-window', { kind: 'private', url: b.url })), line(), item('Edit...', () => editBookmark(b)), item('Delete', () => removeBookmark(b))]); };
const small = (x) => x.icon ? h('img', { src: x.icon, alt: '' }) : icon('page');
// The favorites bar: always, never, or only on new tabs
function showBar() { const s = S(); bar.hidden = !(s.bar === 'always' || (s.bar === 'new' && active()?.url === 'talio://newtab')); favBtn.hidden = !s.favButton; }
bar.addEventListener('contextmenu', (e) => { if (e.defaultPrevented) return; e.preventDefault(); favoritesMenu(e); });
function favoritesMenu(anchor) {
    const s = S(), t = active(), web = !!t && isWeb(t.url), open = tabs.filter(x => isWeb(x.url)), have = new Set(load('bookmarks').map(b => b.url));
    const show = (label, value) => item(label, () => setSetting('bar', value), { on: s.bar === value });
    openPopup(anchor, [item('Open favorites page', () => openPage('bookmarks'), { icon: 'star', keys: '\u2325\u2318B' }), line(),
        item('Add this page to favorites', () => bookmark(), { disabled: !web || PRIVATE || have.has(t.url), keys: '\u2318D' }), item('Add open pages to favorites', () => addFavorites(open, ''), { disabled: PRIVATE || !open.some(x => !have.has(x.url)) }), item('Add this page to a folder...', () => toFolder(t), { icon: 'folder', disabled: !web || PRIVATE }), line(),
        item('Import favorites...', importBookmarks, { disabled: PRIVATE }), item('Export favorites...', exportBookmarks), item('Remove duplicate favorites', removeDoubles, { disabled: PRIVATE }), line(),
        h('small', { class: 'hd' }, 'Show favorites bar'), show('Always', 'always'), show('Never', 'never'), show('Only on new tabs', 'new'), line(),
        item('Show favorites button in toolbar', () => { setSetting('favButton', !s.favButton); if (s.favButton) showToast('Favorites are still in the \u22ef menu'); }, { on: s.favButton })], 'menu');
}
const savedFavorites = (list) => { save('bookmarks', list); drawBar(); drawStar(); refreshPages('bookmarks'); };
function addFavorites(pages, folder) {
    const have = new Set(load('bookmarks').map(b => b.url)), add = [];
    for (const t of pages) if (!have.has(t.url)) { have.add(t.url); add.push({ id: uid(), title: t.title, url: t.url, folder, icon: t.icon?.length < 30000 ? t.icon : null }); }
    savedFavorites([...load('bookmarks'), ...add]); showToast(`Favorites added: ${add.length}`);
}
async function toFolder(t) {
    const r = await ask({ title: 'Add this page to a folder', fields: [{ name: 'folder', label: 'Folder name (a new name makes a new folder)', value: '' }], ok: 'Add' }), folder = r?.folder.trim(); if (!folder) return;
    if (load('bookmarks').some(b => b.url === t.url)) savedFavorites(load('bookmarks').map(b => b.url === t.url ? { ...b, folder } : b)); else addFavorites([t], folder);
    showToast(`Added to ${folder}`);
}
function removeDoubles() { // the first of each address stays
    const seen = new Set(), list = load('bookmarks'), kept = list.filter(b => { const k = b.url.replace(/\/$/, ''); if (seen.has(k)) return false; seen.add(k); return true; }), n = list.length - kept.length;
    if (n) savedFavorites(kept); showToast(n ? `Duplicates removed: ${n}` : 'There are no duplicates');
}
function drawBar() {
    showBar(); const list = load('bookmarks');
    bar.replaceChildren(...list.filter(b => !b.folder).map(b => h('button', { type: 'button', class: 'bm', title: b.url, onclick: (e) => e.metaKey || e.ctrlKey ? newTab(b.url, { background: true }) : go(b.url), oncontextmenu: (e) => bookmarkMenu(b, e) }, small(b), h('span', { raw: true }, b.title))),
        ...[...new Set(list.map(b => b.folder).filter(Boolean))].map(f => h('button', { type: 'button', class: 'bm', onclick: (e) => openPopup(e.currentTarget, load('bookmarks').filter(b => b.folder === f).map(b => item(b.title, () => go(b.url), { raw: true }))) }, icon('folder'), h('span', { raw: true }, f))));
}
async function importBookmarks() {
    const text = await native.call('import-bookmarks'); if (!text) return;
    const doc = new DOMParser().parseFromString(text, 'text/html'), have = new Set(load('bookmarks').map(b => b.url)), add = [];
    for (const a of doc.querySelectorAll('a[href]')) {
        const url = a.getAttribute('href'); if (!isWeb(url) || have.has(url)) continue; have.add(url);
        const head = a.closest('dl')?.previousElementSibling?.closest('h3') || a.closest('dl')?.parentElement?.querySelector(':scope > h3'), top = head?.hasAttribute('personal_toolbar_folder');
        add.push({ id: uid(), title: a.textContent.trim().slice(0, 300) || hostOf(url), url, folder: top ? '' : (head?.textContent.trim() || 'Imported') });
    }
    save('bookmarks', [...load('bookmarks'), ...add]); drawBar(); refreshPages('bookmarks'); showToast(`Favorites imported: ${add.length}`);
}
async function exportBookmarks() {
    const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), list = load('bookmarks'), a = (b) => `<DT><A HREF="${esc(b.url)}">${esc(b.title)}</A>\n`;
    const folders = [...new Set(list.map(b => b.folder).filter(Boolean))];
    const name = await native.call('export-bookmarks', { html: `<!DOCTYPE NETSCAPE-Bookmark-file-1>\n<META HTTP-EQUIV="Content-Type" CONTENT="text/html; charset=UTF-8">\n<TITLE>Bookmarks</TITLE>\n<H1>Bookmarks</H1>\n<DL><p>\n<DT><H3 PERSONAL_TOOLBAR_FOLDER="true">Bookmarks bar</H3>\n<DL><p>\n${list.filter(b => !b.folder).map(a).join('')}</DL><p>\n${folders.map(f => `<DT><H3>${esc(f)}</H3>\n<DL><p>\n${list.filter(b => b.folder === f).map(a).join('')}</DL><p>\n`).join('')}</DL><p>\n` });
    if (name) showToast(`Saved ${name}`);
}
function applyZoom(tab) { try { tab.view.setZoomFactor(load('zoom')[hostOf(tab.url)] || 1); } catch { /* not ready */ } }
function zoom(step) {
    const t = active(); if (!t?.view) return;
    const host = hostOf(t.url), all = { ...load('zoom') }, steps = [.25, .33, .5, .67, .75, .8, .9, 1, 1.1, 1.25, 1.5, 1.75, 2, 2.5, 3, 4, 5], at = all[host] || 1;
    const next = !step ? 1 : step > 0 ? steps.find(s => s > at + .001) || 5 : steps.findLast(s => s < at - .001) || .25;
    if (next === 1) delete all[host]; else all[host] = next;
    save('zoom', all); tabs.filter(x => x.view && hostOf(x.url) === host).forEach(applyZoom); syncBar();
}

// ---------- page tools ----------
let find = null;
function closeFind() { if (!find) return; try { byId(find.tab)?.view?.stopFindInPage('clearSelection'); } catch { /* closed */ } find.el.remove(); find = null; }
function openFind() {
    const t = active(); if (!t?.view) return; if (find) { find.box.focus(); return find.box.select(); }
    const box = h('input', { type: 'text', placeholder: 'Find in page', 'aria-label': 'Find in page' }), count = h('small', {});
    const next = (forward, fresh) => { if (box.value) byId(find.tab).view.findInPage(box.value, { forward, findNext: fresh }); else { count.textContent = ''; byId(find.tab).view.stopFindInPage('clearSelection'); } };
    box.addEventListener('input', () => next(true, true)); box.addEventListener('keydown', (e) => { if (e.key === 'Enter') next(!e.shiftKey, false); if (e.key === 'Escape') closeFind(); });
    find = { tab: t.id, box, count, next, el: h('div', { class: 'find' }, box, count, btn('back', 'Previous', () => next(false, false)), btn('forward', 'Next', () => next(true, false)), btn('close', 'Close', closeFind)) };
    stage.append(find.el); box.focus();
}
function status(url) { let el = stage.querySelector('.status'); if (!url) return el?.remove(); if (!el) stage.append(el = h('div', { class: 'status' })); el.textContent = url.slice(0, 200); }
function clearError(tab) { tab.error?.remove(); tab.error = null; }
function showError(tab, e) {
    clearError(tab);
    const url = e.validatedURL || tab.url, cert = /^ERR_(CERT|SSL_(PINNED|WEAK))/.test(e.error), offline = e.error === 'ERR_INTERNET_DISCONNECTED';
    if (isWeb(url)) tab.url = url;
    tab.error = h('div', { class: 'page err' }, h('div', {}, icon('warn'), h('h2', {}, cert ? 'This site is not safe to open' : offline ? 'You are offline' : 'This page could not be opened'),
        h('p', {}, cert ? `The security certificate for ${hostOf(url)} is not valid. Someone could be trying to intercept your connection, so Horizon blocked it.` : offline ? 'Check your internet connection and try again.' : `${hostOf(url)} did not load. Check the address or try again.`), h('code', {}, e.error || ''),
        h('div', { class: 'row' }, h('button', { type: 'button', class: 'b main', onclick: () => go(url, tab) }, 'Try again'), !cert && url.startsWith('https:') && /^ERR_(CONNECTION_|SSL_|TIMED_OUT|TOO_MANY_REDIRECTS)/.test(e.error) && h('button', { type: 'button', class: 'b', onclick: async () => { await native.call('allow-plain', { url }); go(url.replace(/^https/, 'http'), tab); } }, 'Try without encryption'))));
    if (cert) native.call('can-allow-cert', { url }).then(near => { if (near && tab.error) tab.error.firstElementChild.append(h('div', { class: 'near' }, h('p', {}, 'This address is on your own network. Routers, switches and scanners often make their own certificate. Open it only if you know this device.'), h('button', { type: 'button', class: 'b', onclick: async () => { if (await native.call('allow-cert', { url })) go(url, tab); } }, 'Open anyway'))); });
    stage.append(tab.error); tab.title = hostOf(url) || 'Error'; layout(); changed(tab);
}
function showDanger(tab, url) {
    clearError(tab); tab.url = url; tab.title = 'Suspected dangerous site'; tab.icon = null;
    let back = false; try { back = tab.view?.canGoBack(); } catch { /* not ready */ }
    const more = h('div', { hidden: true }, h('p', {}, `If you are sure ${hostOf(url)} is safe, you can open it until you quit Horizon. Do not enter passwords or card numbers there.`), h('button', { type: 'button', class: 'b', onclick: async () => { await native.call('allow-danger', { url }); go(url, tab); } }, 'Open anyway'));
    tab.error = h('div', { class: 'page err danger' }, h('div', {}, icon('warn'), h('h2', {}, 'Suspected dangerous site'), h('p', {}, `${hostOf(url)} is on a list of sites that may try to steal passwords, money or personal information. Talio stopped it before it loaded.`),
        h('div', { class: 'row' }, h('button', { type: 'button', class: 'b main', onclick: () => { if (back) { clearError(tab); tab.view.goBack(); } else go('talio://newtab', tab); } }, back ? 'Go back' : 'Leave this site'), h('button', { type: 'button', class: 'b', onclick: () => { more.hidden = !more.hidden; } }, 'Details')), more, h('p', { class: 'hint' }, 'Lists can be wrong. Sources: Phishing.Database and PhishDestroy.')));
    stage.append(tab.error); layout(); changed(tab);
}
function closeReader(tab) { if (!tab.reader) return; speechSynthesis.cancel(); tab.reader.remove(); tab.reader = null; if (tab.id === activeId) syncBar(); }
async function reader() {
    const t = active(); if (!t?.view) return; if (t.reader) return closeReader(t);
    const code = `(() => { const pick = document.querySelector('article') || [...document.querySelectorAll('main,[role=main],section,div')].map(e => [e, [...e.children].filter(c => c.tagName === 'P').reduce((n, p) => n + p.innerText.length, 0)]).sort((a, b) => b[1] - a[1]).find(x => x[1] > 200)?.[0] || document.querySelector('main') || document.body;
        const out = []; for (const e of pick.querySelectorAll('h1,h2,h3,h4,p,li,blockquote,pre')) { if (e.closest('nav,aside,footer,form,[aria-hidden=true]') || (e.tagName === 'P' && e.parentElement.closest('li,blockquote'))) continue; const text = e.innerText.trim(); if (text && e.offsetParent !== null) out.push([e.tagName, text.slice(0, 20000)]); if (out.length > 1500) break; } return { title: document.title, blocks: out }; })()`;
    const r = await t.view.executeJavaScript(code).catch(() => null), blocks = Array.isArray(r?.blocks) ? r.blocks.filter(b => Array.isArray(b)).map(([tag, text]) => [String(tag), String(text)]) : [];
    if (blocks.reduce((n, b) => n + b[1].length, 0) < 250) return showToast('This page has no article to read');
    const text = h('article', {}, h('h1', { raw: true }, String(r.title)), blocks.map(([tag, s]) => h(/^(H2|H3|H4|P|LI|BLOCKQUOTE|PRE)$/.test(tag) ? (tag === 'LI' ? 'p' : tag.toLowerCase()) : 'h2', { raw: true, class: tag === 'LI' ? 'li' : null }, s)));
    let size = 19; const grow = (n) => { size = Math.min(32, Math.max(14, size + n)); text.style.fontSize = size + 'px'; };
    const talk = h('button', { type: 'button', class: 'b', onclick: () => { if (speechSynthesis.speaking) { speechSynthesis.cancel(); say(talk, 'Read aloud'); } else { say(talk, 'Stop'); speak(blocks.map(b => b[1]), () => say(talk, 'Read aloud')); } } }, 'Read aloud');
    t.reader = h('div', { class: 'page reader' }, h('div', { class: 'rbar' }, talk, h('button', { type: 'button', class: 'b', title: 'Smaller text', onclick: () => grow(-2) }, 'A−'), h('button', { type: 'button', class: 'b', title: 'Larger text', onclick: () => grow(2) }, 'A+'), ['light', 'sepia', 'dark'].map(c => h('button', { type: 'button', class: `sw ${c}`, title: `${c} background`, onclick: () => { t.reader.dataset.tone = c; } })), h('button', { type: 'button', class: 'b', onclick: () => closeReader(t) }, 'Close')), text);
    stage.append(t.reader); layout(); syncBar();
}
function speak(parts, done) {
    speechSynthesis.cancel(); const queue = parts.flatMap(p => p.match(/[^.!?。]+[.!?。]*\s*/g) || [p]);
    queue.forEach((s, i) => { const u = new SpeechSynthesisUtterance(s); if (i === queue.length - 1) u.onend = () => done?.(); speechSynthesis.speak(u); });
}
async function screenshotMenu() {
    const t = active(); if (!t?.view) return;
    const shoot = (full, keep) => async () => { const r = await native.call('screenshot', { id: t.wcId, full, save: keep }).catch(() => false); if (r) showToast(keep ? `Saved ${r}` : 'Screenshot copied'); };
    openPopup(menuBtn, [item('Copy visible area', shoot(false, false)), item('Save visible area...', shoot(false, true)), item('Copy full page', shoot(true, false)), item('Save full page...', shoot(true, true))]);
}
async function pip() { const ok = await active()?.view?.executeJavaScript(`(async () => { if (document.pictureInPictureElement) { await document.exitPictureInPicture(); return true; } const v = [...document.querySelectorAll('video')].filter(v => v.readyState > 0).sort((a, b) => b.clientWidth - a.clientWidth)[0]; if (!v) return false; await v.requestPictureInPicture(); return true; })()`, true).catch(() => false); if (!ok) showToast('No video to pop out on this page'); }

// ---------- downloads and permission questions ----------
const downloadAct = (d, action) => async () => { const err = await native.call('download-action', { id: d.id, action }); if (err) showToast(err); };
async function addLink() {
    const r = await ask({ title: 'Add a link', text: 'Horizon downloads the file. Copy its address from a website or a message.', fields: [{ name: 'url', label: 'Address of the file' }, { name: 'when', label: 'When', options: [['now', 'Now'], ['hour', 'In 1 hour'], ['night', 'Tonight at 23:00']] }], ok: 'Download' }); if (!r) return;
    const url = /^[a-z]+:/i.test(r.url.trim()) ? r.url.trim() : `https://${r.url.trim()}`, night = new Date(); night.setHours(23, 0, 0, 0); if (night < Date.now()) night.setDate(night.getDate() + 1);
    if (!await native.call('add-download', { url, at: r.when === 'hour' ? Date.now() + 3600000 : r.when === 'night' ? night.getTime() : 0 })) showToast('That address does not look right');
}
const dl = window.horizonDownloads({ h, act: downloadAct, add: addLink, retry: (d) => native.call('add-download', { url: d.url, at: 0 }), seeAll: () => { closePopup(); openPage('downloads'); }, hostOf, private: PRIVATE, speed: { get: () => !!S().shareSpeed, set: (v) => setSetting('shareSpeed', v) } });
let dlPanel = null; const dlPages = new Set(), dlCount = h('em', { raw: true, hidden: true }); dlBtn.append(dlCount);
native.on('downloads', (list) => {
    const going = list.filter(d => d.state === 'progressing'), fresh = going.some(d => !downloads.some(o => o.id === d.id)); downloads = list;
    dlBtn.classList.toggle('lit', going.length > 0); dlCount.hidden = !going.length; dlCount.textContent = String(going.length);
    for (const v of dlPages) if (v.el.isConnected) v.sync(list); else dlPages.delete(v);
    if (fresh && ![...dlPages].some(v => v.el.isConnected && v.el.closest('.page.show'))) downloadsMenu(); else if (popup?.classList.contains('dl')) dlPanel?.sync(list);
});
function downloadsMenu() { dlPanel = dl.view('panel'); dlPanel.sync(downloads); openPopup(dlBtn, dlPanel.el, 'dl'); }
native.on('permission', async ({ id, guest, origin, kinds }) => {
    let t; for (let i = 0; i < 50 && !(t = tabs.find(x => x.wcId === guest)); i++) await new Promise(r => setTimeout(r, 100)); // the page may still be starting
    if (!t) return native.call('permission-answer', { id, allow: false });
    const names = { geolocation: 'know your location', camera: 'use your camera', microphone: 'use your microphone', notifications: 'show notifications', 'clipboard-read': 'read your clipboard', 'display-capture': 'share your screen' };
    const answer = (allow, remember) => { el.remove(); t.ask = t.ask?.filter(a => a !== el); native.call('permission-answer', { id, allow, remember }); };
    const el = h('div', { class: 'perm', 'data-req': String(id) }, h('b', {}, origin.replace(/^https?:\/\//, '')), h('p', {}, `wants to ${kinds.map(k => tr(names[k])).join(tr(' and '))}`), h('div', { class: 'row' }, h('button', { type: 'button', class: 'b', onclick: () => answer(false, true) }, 'Block'), h('button', { type: 'button', class: 'b', onclick: () => answer(true, false) }, 'Allow once'), h('button', { type: 'button', class: 'b main', onclick: () => answer(true, true) }, PRIVATE ? 'Allow' : 'Always allow')));
    (t.ask ||= []).push(el); stage.append(el); layout();
});
native.on('permission-cancelled', ({ id }) => stage.querySelector(`.perm[data-req="${Number(id)}"]`)?.remove());
native.on('load-failed', async (e) => {
    let t; for (let i = 0; i < 30 && !(t = tabs.find(x => x.wcId === e.guest)); i++) await new Promise(r => setTimeout(r, 50));
    if (t) e.danger ? showDanger(t, e.validatedURL) : showError(t, e);
});
// ---------- locking ----------
let cover = null, touch = true;
native.on('ask-password', async ({ id, reason, error }) => { // no Touch ID on this Mac: the Talio password shows that it is the same person
    document.querySelectorAll('.shade.confirm').forEach(x => x.remove());
    const r = await ask({ title: `Allow Horizon to ${tr(reason)}?`, text: error || 'Enter your Talio password.', fields: [{ name: 'password', label: 'Talio password', type: 'password' }], ok: 'Continue', kind: 'confirm' });
    native.call('password-answer', { id, password: r ? r.password : null });
});
function setLocked(on) {
    if (!on) { cover?.remove(); cover = null; document.body.classList.remove('locked'); return; }
    if (cover) return;
    closePopup(); speechSynthesis.cancel(); document.body.classList.add('locked');
    const open = h('button', { type: 'button', class: 'b main', onclick: () => native.call('unlock-app') }, 'Unlock');
    cover = h('div', { class: 'cover' }, h('div', { class: 'logo' }), h('h2', {}, 'Horizon is locked'), h('p', {}, touch ? 'Use Touch ID to continue.' : 'Use your Talio password to continue.'), open);
    document.body.append(cover); open.focus();
}
native.on('locked', (on) => { if (!on) document.querySelectorAll('.shade.confirm').forEach(x => x.remove()); setLocked(on); });
native.call('lock-state').then(s => { touch = s.touch; setLocked(s.locked); });

// ---------- passwords ----------
native.on('login-field', ({ guest, accounts, fresh, x, y }) => {
    const t = tabs.find(x => x.wcId === guest); if (!t?.view || t.id !== activeId || document.activeElement !== t.view) return;
    const r = t.view.getBoundingClientRect(), z = load('zoom')[hostOf(t.url)] || 1, at = { x: r.left + Math.min(r.width - 40, Math.max(0, x * z)), y: r.top + Math.min(r.height - 40, Math.max(0, y * z)) };
    openPopup(at, [h('small', { class: 'hd' }, `Passwords for ${hostOf(t.url)}`), accounts.map(a => item(a.username || '(no username)', () => native.call('fill-password', { guest, id: a.id }), { icon: 'key' })), fresh && item('Use a strong password', () => native.call('fill-password', { guest, fresh: true }), { icon: 'shield' }), !gate && line(), !gate && item('Manage passwords', () => openPage('passwords'))], 'login');
});
const closeLogin = () => { if (popup?.classList.contains('login')) closePopup(); };
native.on('login-done', closeLogin);
native.on('offer-password', ({ guest, origin, username, update }) => {
    const t = tabs.find(x => x.wcId === guest); if (!t) return;
    closeLogin(); stage.querySelectorAll('.perm.save').forEach(x => x.remove());
    const answer = async (a) => { el.remove(); t.ask = t.ask?.filter(x => x !== el); if (await native.call('answer-password', { guest, answer: a }) === false) showToast('The password could not be saved'); else if (a === 'save') { showToast('Password saved'); refreshPages('passwords'); } };
    const el = h('div', { class: 'perm save' }, h('b', {}, update ? 'Update password?' : 'Save password?'), h('p', {}, `${username || 'No username'} on ${origin.replace(/^https?:\/\//, '')}`), h('div', { class: 'row' }, h('button', { type: 'button', class: 'b', onclick: () => answer('never') }, 'Never here'), h('button', { type: 'button', class: 'b', onclick: () => answer('no') }, 'Not now'), h('button', { type: 'button', class: 'b main', onclick: () => answer('save') }, update ? 'Update' : 'Save')));
    (t.ask ||= []).push(el); stage.append(el); layout();
});
function pagePasswords(tab) {
    const list = h('div', {}, h('p', { class: 'empty' }, 'Loading...')), reload = () => refreshPages('passwords');
    const add = async () => {
        const r = await ask({ title: 'Add password', fields: [{ name: 'url', label: 'Website', value: '' }, { name: 'username', label: 'Username', required: false }, { name: 'password', label: 'Password', type: 'password' }] });
        if (!r) return; showToast(await native.call('save-password', { ...r, url: toUrl(r.url) }) ? 'Password saved' : 'Could not save. The website must use https.'); reload();
    };
    const bring = async () => {
        const r = await native.call('import-passwords'); if (!r) return;
        if (r.count === null) return showToast('That file does not look like exported passwords');
        reload(); if (await ask({ title: `Passwords imported: ${r.count}`, text: `${r.name} still contains every password in plain text. ${W.here('Move it to the Trash? Empty the Trash afterwards.')}`, ok: 'Move to Trash', cancel: 'Keep file' })) { await native.call('trash-import'); showToast('File moved to the Trash'); }
    };
    native.call('passwords').then(({ state, items }) => {
        if (state !== 'ready') return list.replaceChildren(h('p', { class: 'empty' }, state === 'unreadable' ? 'Your saved passwords could not be opened. Quit Horizon, open it again, and click Always Allow when macOS asks about the Keychain.' : 'Horizon cannot use the Keychain on this Mac, so passwords cannot be saved.'));
        const found = items.filter(i => (i.origin + i.username).toLowerCase().includes((tab.query || '').toLowerCase()));
        list.replaceChildren(...found.map(i => {
            const shownAs = h('small', { raw: true }, i.username || tr('(no username)'));
            return h('div', { class: 'item' }, h('span', { class: 'open' }, icon('key'), h('span', { raw: true }, i.origin.replace(/^https?:\/\/(www\.)?/, '')), i.weak && h('em', {}, 'Weak'), i.reused && h('em', {}, 'Reused'), shownAs),
                h('button', { type: 'button', class: 'b', onclick: async (e) => { const b = e.currentTarget; if (b.dataset.open) { delete b.dataset.open; shownAs.textContent = i.username || tr('(no username)'); say(b, 'Show'); return; } const p = await native.call('show-password', { id: i.id }); if (p !== null) { shownAs.textContent = p; say(b, 'Hide'); b.dataset.open = '1'; setTimeout(() => { if (b.dataset.open) b.click(); }, 30000); } } }, 'Show'),
                h('button', { type: 'button', class: 'b', onclick: async () => { if (await native.call('copy-password', { id: i.id })) showToast('Copied. It is cleared from the clipboard in 1 minute'); } }, 'Copy'),
                h('button', { type: 'button', class: 'b', onclick: async () => { const r = await ask({ title: 'Edit password', fields: [{ name: 'username', label: 'Username', value: i.username, required: false }, { name: 'password', label: 'New password (leave empty to keep)', type: 'password', required: false }] }); if (r && await native.call('save-password', { id: i.id, ...r })) reload(); } }, 'Edit'),
                btn('close', 'Delete password', async () => { if (await ask({ title: 'Delete this password?', text: `${i.username || 'No username'} on ${i.origin}`, ok: 'Delete' }) && await native.call('delete-password', { id: i.id })) reload(); }));
        }), ...(found.length ? [] : [h('p', { class: 'empty' }, items.length ? 'No matches' : 'No saved passwords yet. Horizon offers to save them when you sign in to a site.')]));
    });
    return wrap('Passwords', h('div', { class: 'row' }, searchBox(tab, 'Search passwords'), h('button', { type: 'button', class: 'b', onclick: add }, 'Add...'), h('button', { type: 'button', class: 'b', onclick: bring }, 'Import...')), h('p', { class: 'hint' }, 'Encrypted on this Mac with a key in your Keychain. To bring passwords from Chrome or Edge, export them there as a CSV file, then import it here.'), list);
}
native.on('safety', () => settingsInfo());
const blocked = new Map();
native.on('blocked', ({ id, count }) => blocked.set(id, count));

// ---------- workspaces and saving the session ----------
const snapshot = () => ({ tabs: tabs.filter(t => t.url !== 'talio://newtab' && !t.module && !t.url.startsWith('file:')).map(t => ({ url: t.url, title: t.title, icon: t.icon?.length < 30000 ? t.icon : null, pinned: t.pinned, group: t.group, on: t.id === activeId, key: t.id })), groups, pairs });
let saveTimer = null;
function persist(now) {
    if (KIND !== 'main' || restoring) return;
    clearTimeout(saveTimer);
    const write = () => save('session', { spaceId, spaces: spaces.map(s => s.id === spaceId ? { ...s, saved: snapshot() } : s) });
    if (now) write(); else saveTimer = setTimeout(write, 500);
}
window.addEventListener('beforeunload', () => persist(true));
function restore(saved) {
    restoring = true; const keys = new Map();
    groups = structuredClone(saved?.groups || []); let on = null;
    for (const x of saved?.tabs || []) if (isWeb(x.url) || PAGES[x.url?.slice(8)]) { const t = newTab(x.url, { ...x, background: true, lazy: true }); keys.set(x.key, t.id); if (x.on) on = t.id; }
    pairs = (saved?.pairs || []).map(p => ({ ...p, left: keys.get(p.left), right: keys.get(p.right) })).filter(p => p.left && p.right);
    restoring = false;
    if (tabs.length) select(on || tabs[0].id); else newTab();
}
function switchSpace(id) {
    if (id === spaceId) return;
    const now = spaces.find(s => s.id === spaceId); if (now) now.saved = snapshot();
    const keep = suiteTab(), stay = keep?.user && person?.online ? keep : null; // the sign-in is the person's, not the workspace's
    const open = person?.online ? tabs.filter(t => t.module) : []; for (const t of open) t.group = null; // modules stay open in every workspace
    tabs.filter(t => t !== stay && !open.includes(t)).forEach(unmount); tabs = []; pairs = []; groups = []; closed = []; activeId = null; closeFind(); if (stay) park(stay);
    spaceId = id; restore(spaces.find(s => s.id === id).saved); if (open.length) { tabs.push(...open); layout(); draw(); }
    const twin = stay && tabs.find(t => isSuite(t.url) && !t.module && !isTech(t.url));
    if (twin) { const at = tabs.indexOf(twin), on = activeId === twin.id; unmount(twin); tabs.splice(at, 1); unpark(); tabs.splice(at, 0, tabs.pop()); stay.group = twin.group; pairs = pairs.filter(p => p.left !== twin.id && p.right !== twin.id); if (on) select(stay.id); else { layout(); draw(); } }
    persist(true);
}
// Workspaces are chosen in Settings
const spaceForm = async (s) => { const r = await ask({ title: s ? 'Edit workspace' : 'New workspace', fields: [{ name: 'name', label: 'Name', value: s?.name }, { name: 'color', label: 'Color', value: s?.color || 'blue', options: Object.keys(COLORS).map(c => [c, c[0].toUpperCase() + c.slice(1)]) }], ok: s ? 'Save' : 'Create' }); return r?.name.trim() ? { ...r, name: r.name.trim() } : null; };
async function addSpace() { const r = await spaceForm(); if (r) { const s = { id: uid(), ...r, saved: null }; spaces.push(s); switchSpace(s.id); drawSettings(); } }
async function editSpace(s) { const r = await spaceForm(s); if (r) { Object.assign(s, r); draw(); persist(); drawSettings(); } }
async function deleteSpace(s) { if (spaces.length < 2 || !await ask({ title: `Delete ${s.name}?`, text: 'Its tabs will be closed and cannot be reopened.', ok: 'Delete' })) return; if (s.id === spaceId) switchSpace(spaces.find(x => x !== s).id); spaces = spaces.filter(x => x !== s); draw(); persist(true); drawSettings(); }

// ---------- Talio's own pages ----------
function openPage(name) { const have = tabs.find(t => t.url === `talio://${name}`); if (have) select(have.id); else if (active()?.url === 'talio://newtab') go(`talio://${name}`); else newTab(`talio://${name}`); showBrowser(); }
function refreshPages(name) { tabs.filter(t => t.page && t.url === `talio://${name}`).forEach(drawPage); }
const wrap = (title, ...kids) => h('div', { class: 'wrap' }, h('h1', {}, title), kids);
function drawPage(tab) {
    const name = tab.url.slice(8), top = tab.page.scrollTop, focus = tab.page.querySelector('input[type=search]'), typing = document.activeElement === focus && focus;
    tab.page.replaceChildren(({ newtab: pageNew, history: pageHistory, bookmarks: pageBookmarks, downloads: pageDownloads, passwords: pagePasswords, settings: pageSettings }[name] || pageNew)(tab));
    tab.page.scrollTop = top; if (typing) { const i = tab.page.querySelector('input[type=search]'); i?.focus(); i?.setSelectionRange(typing.selectionStart, typing.selectionEnd); }
}
function pageNew(tab) {
    if (PRIVATE) return h('div', { class: 'ntp' }, icon('mask'), h('h1', {}, 'Private window'), h('p', {}, 'Horizon will not keep your history, cookies or site data after you close this window. Files you download stay on your Mac. Your internet provider, employer and the sites you visit can still see your activity.'));
    const q = h('input', { type: 'text', placeholder: `Search ${S().engine} or type a web address`, 'aria-label': 'Search' }), count = {};
    for (const x of load('history').slice(0, 1500)) { const host = hostOf(x.url); (count[host] ||= { n: 0, url: new URL(x.url).origin + '/', title: host }).n++; }
    const mine = load('shortcuts').filter(s => s.url !== HOME), hosts = new Set([hostOf(HOME), ...mine.map(s => hostOf(s.url))]), often = Object.values(count).filter(c => c.n > 2 && !hosts.has(c.title)).sort((a, b) => b.n - a.n).slice(0, Math.max(0, 3 - mine.length));
    const tile = (mark, title, open, remove) => h('div', { class: 'tile' }, h('button', { type: 'button', title, onclick: open }, mark, h('span', {}, title)), remove && h('button', { type: 'button', class: 'x', title: 'Remove shortcut', onclick: remove }, icon('close')));
    const app = (color, d, title, open) => tile(h('i', { style: { background: color } }, drawing(d)), title, open), site = (s, own) => tile(h('i', { class: 'site-i' }, (s.title || '?')[0].toUpperCase()), s.title, () => go(s.url, tab), own && (() => { save('shortcuts', load('shortcuts').filter(x => x.url !== s.url || x.title !== s.title)); drawPage(tab); }));
    const add = async () => { const r = await ask({ title: 'Add shortcut', fields: [{ name: 'title', label: 'Name' }, { name: 'url', label: 'Address' }], ok: 'Add' }); if (!r) return; const url = toUrl(r.url); if (!isWeb(url)) return showToast('That address does not look right'); save('shortcuts', [...load('shortcuts'), { title: r.title.trim(), url }].slice(0, 12)); drawPage(tab); };
    const clock = h('time', { class: 'clock' }), hello = h('h1', {}), day = h('span', {}), page = h('div', { class: 'ntp hz' },
        h('header', {}, h('b', {}, h('div', { class: 'logo' }), 'Horizon'), day), h('div', { class: 'top' }, clock, hello,
            h('form', { onsubmit: (e) => { e.preventDefault(); if (q.value.trim()) go(toUrl(q.value), tab); } }, icon('search'), q, h('button', { type: 'submit' }, 'Search'))),
        h('div', { class: 'tiles' }, app('#e4572e', 'M3 21V6L12 2L21 6V21M9 21V14H15V21M8 9H8.1M12 9H12.1M16 9H16.1', 'Talio', () => window.openInBrowser(HOME)),
            app('#2f5fd0', 'M5 2H15L20 7V22H5ZM9 11H16M9 15H16M9 19H13', appTitle('WordCraft'), () => window.openOfficeApp('WordCraft')), app('#0f7a55', 'M3 4H21V20H3ZM3 10H21M3 15H21M10 4V20', appTitle('GridCraft'), () => window.openOfficeApp('GridCraft')),
            app('#7a2a1d', 'M3 4H21V16H3ZM8 21H16M12 16V21', 'T-Assistance', () => window.openInBrowser(`${HOME}?app=tassist`)),
            mine.map(s => site(s, true)), often.map(s => site(s)), app('', 'M12 4V20M4 12H20', 'Add', add)));
    const tick = () => {
        const now = new Date(), hour = now.getHours(), name = (person?.name || '').trim().split(/\s+/)[0];
        clock.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }); day.textContent = now.toLocaleDateString(W.locale(), { weekday: 'long', day: 'numeric', month: 'long' }).replace(/^(\w+) /, '$1, ');
        say(hello, `${hour < 5 ? 'Good night' : hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'}${name ? `, ${name}` : ''}`);
        page.classList.toggle('night', hour < 5 || hour >= 18); // the evening river, or the morning one
    };
    tick(); const timer = setInterval(() => { if (tab.page?.contains(page)) tick(); else clearInterval(timer); }, 5000);
    return page;
}
function drawing(d) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS(s.namespaceURI, 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', d); s.append(p); return s; }
function searchBox(tab, placeholder) { return h('input', { type: 'search', class: 'search', placeholder, value: tab.query || '', oninput: (e) => { tab.query = e.target.value; drawPage(tab); } }); }
const filter = (list, q) => { const w = (q || '').toLowerCase(); return w ? list.filter(x => (x.title + x.url).toLowerCase().includes(w)) : list; };
const row = (x, extra, ...buttons) => h('div', { class: 'item' }, h('button', { type: 'button', class: 'open', title: x.url, onclick: () => newTab(x.url, { link: true }) }, small(x), h('span', { raw: true }, x.title), h('small', {}, extra ?? hostOf(x.url))), buttons);
function pageHistory(tab) {
    const days = new Map();
    for (const x of filter(load('history'), tab.query).slice(0, 400)) { const d = new Date(x.time).toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); if (!days.has(d)) days.set(d, []); days.get(d).push(x); }
    return wrap('History', h('div', { class: 'row' }, searchBox(tab, 'Search history'), h('button', { type: 'button', class: 'b', onclick: () => run('clear') }, 'Clear browsing data...')), !tab.query && closed.length > 0 && [h('h2', {}, 'Recently closed'), closed.slice(0, 8).map(x => row(x))], !days.size && h('p', { class: 'empty' }, 'No history found'),
        [...days].map(([d, list]) => [h('h2', { raw: true }, d), list.map(x => row(x, `${new Date(x.time).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' })} · ${hostOf(x.url)}`, btn('close', 'Remove from history', () => { save('history', load('history').filter(y => y !== x)); drawPage(tab); })))]));
}
function pageBookmarks(tab) {
    const list = filter(load('bookmarks'), tab.query), folders = ['', ...new Set(list.map(b => b.folder).filter(Boolean))];
    return wrap('Favorites', h('div', { class: 'row' }, searchBox(tab, 'Search favorites'), h('button', { type: 'button', class: 'b', onclick: importBookmarks }, 'Import...'), h('button', { type: 'button', class: 'b', onclick: exportBookmarks }, 'Export...')), h('p', { class: 'hint' }, 'To bring favorites from Chrome or Edge, export them there as an HTML file, then import that file here.'),
        folders.map(f => [h('h2', { raw: true }, f || tr('Favorites bar')), list.filter(b => b.folder === f).map(b => row(b, null, h('button', { type: 'button', class: 'b', onclick: () => editBookmark(b) }, 'Edit'), btn('close', 'Delete favorite', () => removeBookmark(b))))]));
}
const pageDownloads = () => { const v = dl.view('page'); dlPages.add(v); v.sync(downloads); return v.el; };
// ---------- Settings: one page for the launcher and the browser ----------
const settingsAt = { group: 'General', query: '' }, info = {};
const GROUP_ICONS = {
    General: 'M4 7H14M18 7H20M4 17H6M10 17H20M16 9.5a2.5 2.500 0 1 0 0-5a2.500 2.500 0 0 0 0 5M8 19.500a2.500 2.500 0 1 0 0-5a2.500 2.500 0 0 0 0 5', Look: 'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18M12 3V21M12 8H20M12 13H21',
    'Updates and apps': 'M20 11a8 8 0 1 0-2.300 6M20 5V11H14', 'Safety and privacy': 'M12 3L20 6V11.500C20 16.500 16.600 19.800 12 21.500C7.400 19.800 4 16.500 4 11.500V6Z', Passwords: 'M8 15a4 4 0 1 0 0-8a4 4 0 0 0 0 8M12 11H21V15M17 11V14',
    Downloads: 'M12 4V15M7 10.500L12 15.500L17 10.500M5 20H19', 'Problem log': 'M6 3H14L19 8V21H6ZM14 3V8H19M9 12H16M9 16H13', About: 'M12 21a9 9 0 1 0 0-18a9 9 0 0 0 0 18M12 11V16M12 8V8.100'
};
function openSettings(group) {
    if (shut()) return; Object.assign(settingsAt, { group: group || settingsAt.group, query: '' });
    if (KIND === 'main') { window.closeFullBrowser(); switchTab('settings'); } else openPage('settings');
}
async function settingsInfo() { // what the app knows and the page shows
    const [def, about, safety, perms, lock, log] = await Promise.all(['default-browser', 'about', 'safety', 'permissions', 'lock-state', 'problem-log'].map(c => native.call(c).catch(() => null)));
    Object.assign(info, { def, about, safety, perms, lock, log }); drawSettings(); if (!tunnelBusy) native.call('tunnel', { action: 'status' }).then(t => { if (t) { tunnel = t; drawSettings(); } }).catch(() => {});
}
function appSays(a) {
    if (a.note) return a.note; if (a.busy) return `${tr(a.busy.text)}${a.busy.percent ? ` \u00b7 ${a.busy.percent}%` : ''}`; if (lookingForApps) return 'Checking...'; if (!a.looked) return '';
    if (!a.installed) return `Not on this Mac${a.latestVersion ? ` \u00b7 Newest is ${a.latestVersion}` : ''}`; if (a.running) return 'Runs here without its Mac app';
    const now = a.version ? `Version ${a.version}` : 'Installed';
    return a.updateAvailable ? `${now} \u00b7 ${a.latestVersion} is out` : !a.latestVersion ? `${now} \u00b7 Could not check for a new version` : a.version ? `${now} \u00b7 You have the newest version.` : `${now} \u00b7 Newest is ${a.latestVersion}. It updates itself.`;
}
function horizonSays(u) {
    return { checking: 'Checking...', downloading: `Downloading ${u.version}: ${u.percent}%`, preparing: `Checking ${u.version}...`, ready: `Version ${u.version} is ready. It is put in place when Horizon closes.`, manual: `Version ${u.version} is out. Horizon cannot replace itself here, so download it from the releases page.`, latest: 'You have the newest version.', error: u.message, idle: /^The last update/.test(u.message) ? u.message : '' }[u.state] || '';
}
// The secure tunnel: Cloudflare's own Mac app makes it, Horizon turns it on and off and shows what Cloudflare confirms (tunnel.js)
let tunnel = null, tunnelBusy = false, tunnelTimer = null;
const TUNNEL_SAYS = {
    missing: 'Off. Cloudflare\'s free Mac app is needed for it. Install it, then come back here.', fake: 'Off. The Cloudflare app on this Mac is not signed by Cloudflare, so Horizon does not use it. Remove it and install it again.',
    unregistered: 'Off. This Mac has not joined yet. Type your company\'s Cloudflare team name and press Connect, or set it up in the Cloudflare app.', joining: 'Finish the sign-in in the page that opened, then press Connect again.',
    off: 'Off. Your traffic takes the usual way.', connecting: 'Connecting...', unproven: 'The Cloudflare app says it is connected, but Horizon\'s traffic does not go through the tunnel. You are not protected by it.', error: 'The Cloudflare app did not answer. Open it and look there.'
};
async function tunnelDo(action) {
    if (tunnelBusy) return; tunnelBusy = true; drawSettings();
    try { tunnel = await native.call('tunnel', { action, team: load('team') || '' }) || tunnel; if (action === 'connect' && tunnel?.state === 'unregistered' && tunnel.open) tunnel = await native.call('tunnel', { action: 'open' }); } catch { tunnel = { state: 'error' }; }
    tunnelBusy = false; clearTimeout(tunnelTimer); if (['joining', 'connecting'].includes(tunnel?.state)) tunnelTimer = setTimeout(() => tunnelDo('status'), 5000); drawSettings();
}
function tunnelRows(set, b) {
    const at = tunnel?.state, on = at === 'on', off = (extra) => ({ disabled: tunnelBusy, ...extra });
    const says = tunnelBusy ? 'One moment...' : on ? `${tunnel.company ? 'On, with your company\'s rules.' : 'On.'} Cloudflare confirms that Horizon's traffic is encrypted to its network (${tunnel.place || 'Cloudflare'}).` : TUNNEL_SAYS[at] || 'Checking...';
    return [set('Secure tunnel (Cloudflare)', says, !tunnel ? null : ['missing', 'fake'].includes(at) ? [b('Check again', () => tunnelDo('status'), 'line', off()), b('Get', () => window.openInBrowser('https://developers.cloudflare.com/cloudflare-one/team-and-resources/devices/cloudflare-one-client/download/'), 'new')]
        : [b('Open Cloudflare', () => tunnelDo('open'), 'line', off()), ['on', 'unproven', 'connecting'].includes(at) ? b('Disconnect', () => tunnelDo('disconnect'), 'line', off()) : b('Connect', () => tunnelDo('connect'), 'new', off())], { fresh: on, head: 'Company VPN' }),
    tunnel && !['missing', 'fake'].includes(at) && set('Cloudflare team name', 'Only for a company tunnel. Your administrator knows it.', h('input', { type: 'text', class: 'st-text', value: load('team') || '', maxlength: '63', spellcheck: 'false', autocomplete: 'off', 'aria-label': 'Cloudflare team name', onchange: (e) => save('team', e.target.value.trim().toLowerCase().replace(/\.cloudflareaccess\.com$/, '')) }))].filter(Boolean);
}
function settingsGroups() {
    const s = S(), set = (label, hint, control, more = {}) => ({ label, hint, control, ...more }), b = (label, onclick, kind = '', more = {}) => h('button', { type: 'button', class: `ap-btn ${kind}`, onclick, ...more }, label);
    const toggle = (key, more) => h('input', { type: 'checkbox', role: 'switch', class: 'st-sw', checked: s[key], onchange: (e) => setSetting(key, e.target.checked), ...more });
    const pick = (key, options, num, raw) => h('select', { onchange: (e) => setSetting(key, num ? Number(e.target.value) : e.target.value) }, options.map(([v, l]) => h('option', { raw, value: String(v), selected: v === s[key] }, l)));
    const picture = (type) => { const pic = h('span', { class: 'st-pic' }); pic.innerHTML = getArtIcon(type, 48); return pic; }, u = update, busy = u && ['checking', 'downloading', 'preparing'].includes(u.state), p = info.safety, when = p?.updated && new Date(p.updated).toLocaleString(locale(), { dateStyle: 'medium', timeStyle: 'short' }), n = (x) => x.toLocaleString(locale());
    const openIn = (() => { try { return localStorage.getItem('talio_launcher_open_in_browser_v1') !== 'false'; } catch { return true; } })();
    const groups = [
        { name: 'General', rows: [
            { label: 'Language', wide: h('div', { class: 'st-langs', role: 'radiogroup', 'aria-label': 'Language' }, [['en', 'English'], ['la', 'ລາວ'], ['th', 'ไทย'], ['fr', 'Français'], ['zh', '中文']].map(([id, name]) => h('button', { type: 'button', role: 'radio', raw: true, lang: { la: 'lo', zh: 'zh-CN' }[id] || id, 'aria-checked': String(W.lang() === id), onclick: () => setLanguage(id) }, name))) },
            set('When Horizon starts', null, pick('startup', [['restore', 'My earlier tabs'], ['newtab', 'A new tab'], ['home', 'Only Talio Enterprise']])),
            KIND === 'main' && set('Workspaces', 'Each one keeps its own tabs, for example Work and Home', b('New workspace...', () => addSpace(), 'line')),
            ...(KIND === 'main' ? spaces.map(x => set(x.name, x.id === spaceId ? 'In use now' : '', [x.id !== spaceId && b('Use', () => { switchSpace(x.id); drawSettings(); }, 'new'), b('Edit', () => editSpace(x), 'line'), spaces.length > 1 && b('Delete', () => deleteSpace(x), 'line')], { picture: h('i', { class: 'dot st-dot', style: { background: COLORS[x.color] } }) })) : []),
            set('Default browser', 'Open links from other apps in Horizon', info.def ? h('span', { class: 'st-note' }, 'Horizon is your default') : b('Make default', async () => { await native.call('default-browser', { set: true }); setTimeout(settingsInfo, 1500); })),
            set('Search engine', null, pick('engine', Object.keys(ENGINES).map(e => [e, e]), false, true)),
            set('Translate pages into', 'Uses Google Translate, which receives the page address', pick('language', Object.entries(LANGUAGES))),
            KIND === 'main' && set('Open web apps in Horizon', 'Otherwise they open in the default browser of this Mac.', h('input', { type: 'checkbox', role: 'switch', class: 'st-sw', checked: openIn, onchange: (e) => window.toggleOpenInBuiltInBrowser(e.target.checked) })),
            set('Sign in without internet', 'After you sign in to Talio Enterprise, this Mac can check your password without internet for 7 days. It keeps a scrambled check, not the password. Turning this off removes it.', toggle('offline')),
            set('Sign-out', 'After 15 minutes without use. This keeps your company data safe.', h('span', { class: 'st-note' }, 'Always on'))] },
        { name: 'Look', rows: [
            set('Theme', 'Also tells websites which theme you prefer', pick('theme', [['system', 'Same as Mac'], ['light', 'Light'], ['dark', 'Dark']])),
            set('Favorites bar', null, pick('bar', [['always', 'Always'], ['never', 'Never'], ['new', 'Only on new tabs']])), set('Favorites button', 'In the toolbar', toggle('favButton')), set('Home button', 'In the toolbar', toggle('home')), set('Vertical tabs', 'Show tabs down the side', toggle('vertical'))] },
        { name: 'Updates and apps', badge: macApps().filter(a => a.updateAvailable).length + (u && ['ready', 'manual'].includes(u.state) ? 1 : 0), top: b('Check for updates', () => window.checkForUpdatesManually(), 'new', { disabled: !!busy || lookingForApps, id: 'check-updates-btn' }), rows: [
            set('Update by itself', 'Horizon gets new versions and puts them in place when it closes', toggle('autoUpdate', { id: 'auto-update-toggle' })),
            set('Horizon', u ? `Version ${u.current}${horizonSays(u) ? ` \u00b7 ${horizonSays(u)}` : ''}` : '', u && ['ready', 'manual'].includes(u.state) && b(u.state === 'ready' ? 'Restart now' : 'Get', () => pill.click(), 'new'), { head: 'On this Mac', raw: true, picture: h('span', { class: 'logo st-pic' }), id: 'horizon-version' }),
            ...macApps().filter(a => a.installed || a.busy || isAegis(a) || !window.mayShowApp || window.mayShowApp(a)).map(a => { const name = a.prefix + a.suffix, act = a.busy ? 'Cancel' : a.updateAvailable ? 'Update' : a.installed ? '' : 'Get';
                return set(name, appSays(a), [a.busy?.percent > 0 && h('progress', { max: '100', value: String(a.busy.percent), 'aria-label': a.busy.text }), a.installed && !a.running && !a.busy && b('Remove', () => window.removeMacApp(a.mac), 'line', { 'aria-label': `Remove ${name}` }), act && !lookingForApps && a.looked && b(act, () => act === 'Cancel' ? window.cancelMacApp(a.mac) : window.getMacApp(a.mac), act === 'Update' ? 'new' : 'line', { 'aria-label': `${act} ${name}` })], { raw: true, picture: picture(a.artType), fresh: a.updateAvailable, app: a.mac }); }),
            set('Talio Enterprise and Nova', 'Always the newest version', null, { head: 'From the web', picture: picture('talio') })] },
        { name: 'Safety and privacy', rows: [
            set('Warn about dangerous sites', 'Checked on this Mac. The addresses you visit are not sent anywhere.', toggle('safe')), set('Always use encrypted connections', 'Asks before opening a site that has none', toggle('secure')),
            set('Block ads', 'Stops known advertising services. Ads that sites host themselves can still appear.', toggle('ads')), set('Block trackers', 'Stops services that follow you between sites', toggle('trackers')),
            set('Protection lists', !p ? '' : p.updated ? `${n(p.dangerous)} suspected dangerous sites, ${n(p.ads)} ad services and ${n(p.trackers)} trackers. Updated ${when}. Ads and trackers from EasyList and EasyPrivacy by the EasyList authors (easylist.to).` : p.dangerous ? `Using the list that came with Horizon: ${n(p.dangerous)} suspected dangerous sites. A newer one is downloaded as soon as possible.` : p.busy ? 'Downloading for the first time...' : 'Not downloaded yet. You are not protected from dangerous sites until this is done.', b('Update now', async (e) => { e.currentTarget.disabled = true; showToast(await native.call('update-safety') ? 'Protection lists updated' : 'Some lists could not be updated'); settingsInfo(); })),
            set('Ask sites not to sell or share my data', 'Sends the Global Privacy Control signal', toggle('gpc')),
            set('Lock Horizon when not in use', info.lock && !info.lock.available ? 'Needs Touch ID, or a sign-in with your Talio password' : 'Also locks when your Mac sleeps or its screen locks', pick('lock', [[0, 'Never'], [5, 'After 5 minutes'], [15, 'After 15 minutes'], [30, 'After 30 minutes']], true)),
            ...tunnelRows(set, b),
            set('Clear browsing data', 'History, cookies, cache and downloads', b('Clear...', () => clearData())),
            ...Object.entries(info.perms || {}).map(([origin, all], i) => set(origin, Object.entries(all).map(([k, v]) => `${k}: ${tr(v ? 'allowed' : 'blocked')}`).join(', '), b('Reset', async () => { info.perms = await native.call('forget-permission', { origin }); drawSettings(); }, 'line'), { raw: true, head: i ? null : 'Site permissions' })),
            !Object.keys(info.perms || {}).length && set('Site permissions', 'No sites have saved permissions.', null)] },
        { name: 'Passwords', rows: [set('Offer to save passwords', null, toggle('passwords')), set('Saved passwords', 'View, add, import and delete', b('Manage...', () => openPage('passwords')))] },
        { name: 'Downloads', rows: [set('Ask where to save each file', 'Otherwise files go to your Downloads folder', toggle('askDownload')), set('Leave room for others', 'Downloads use less of the internet, so calls and the till stay quick', toggle('shareSpeed')), set('Downloads', null, b('See all downloads', () => openPage('downloads'))), set('Put inactive tabs to sleep', 'Saves memory. Sleeping tabs reload when you return to them.', pick('sleep', [[0, 'Never'], [30, 'After 30 minutes'], [120, 'After 2 hours'], [360, 'After 6 hours']], true))] },
        { name: 'Problem log', rows: [
            set('Keep a log', 'What was pressed, what Horizon did and what went wrong, in a text file for each day. It is kept on this Mac for 30 days and is not sent anywhere. Websites, searches, typed text, names and passwords are never in it.', toggle('log')),
            set('Log files', info.log?.folder || '', b('Open folder', () => native.call('problem-log', { action: 'folder' }), 'line'), { raw: true }),
            set('Problem report', 'One file with the last 3 days, to send to whoever fixes Horizon', b('Save report...', async () => { if (await native.call('problem-log', { action: 'save' })) showToast('The problem report is saved'); }, 'new')),
            ...(info.log?.recent || []).map((p, i) => set(`${new Date(p.at).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' })} \u00b7 ${p.area}`, [p.text, p.fix].filter(Boolean).join(' '), null, { raw: true, head: i ? null : 'Problems since Horizon started' })),
            info.log && !info.log.recent.length && set('No problems since Horizon started', null, null)] },
        { name: 'About', rows: [set('Horizon Browser', info.about ? `Horizon ${info.about.version}, based on Chromium ${info.about.chromium}` : '', null, { picture: h('span', { class: 'logo st-pic' }) }), set('Talio Enterprise', 'Horizon Browser is made by Talio Enterprise, for its hotels and businesses.', b('Open website', () => window.openInBrowser(HOME), 'line'), { picture: picture('talio') }),
            set('Copyright', info.about?.copyright || '', null), set('Open-source parts', 'Horizon is built with Chromium, Electron and other open-source software. Those parts belong to their authors and keep their own licences.', null), set('Updates and apps', 'Not included: extensions and sync. Horizon updates itself from its GitHub releases, so install new versions to get security fixes.', null)] }
    ];
    for (const g of groups) g.rows = g.rows.filter(Boolean);
    return groups;
}
function settingsRow(r) {
    if (r.wide) return h('div', { class: 'st-wide' }, h('h3', {}, r.label), r.wide);
    const single = r.control && !Array.isArray(r.control) && ['INPUT', 'SELECT'].includes(r.control.tagName);
    return [r.head && h('h3', {}, r.head), h(single ? 'label' : 'div', { class: `st-row${r.fresh ? ' fresh' : ''}`, id: r.id, 'data-app': r.app }, r.picture, h('span', { class: 'st-what' }, h('b', { raw: r.raw }, r.label), r.hint && h('small', { raw: r.raw && !r.app && !r.id }, r.hint)), r.control)];
}
function settingsPage(redraw) {
    const groups = settingsGroups(), q = settingsAt.query.trim().toLowerCase(), now = groups.find(g => g.name === settingsAt.group) || groups[0];
    const found = q && groups.map(g => ({ ...g, rows: g.rows.filter(r => { const all = [r.label, r.hint, tr(r.label), tr(r.hint || ''), g.name, tr(g.name)].join(' ').toLowerCase(); return q.split(/\s+/).every(x => all.includes(x)); }) })).filter(g => g.rows.length);
    const body = (g) => [h('div', { class: 'st-top' }, h('h2', {}, g.name), !q && g.top), g.rows.map(settingsRow)];
    return h('div', { class: 'st' }, h('div', { class: 'st-side' }, h('h1', {}, 'Settings'), h('input', { type: 'search', class: 'st-find', placeholder: 'Find a setting', 'aria-label': 'Find a setting', value: settingsAt.query, oninput: (e) => { settingsAt.query = e.target.value; redraw(); } }),
        h('nav', { 'aria-label': 'Settings' }, groups.map(g => h('button', { type: 'button', class: !q && g === now ? 'on' : null, 'aria-current': !q && g === now ? 'page' : null, onclick: () => { Object.assign(settingsAt, { group: g.name, query: '' }); redraw(); window.scrollTo(0, 0); } }, drawing(GROUP_ICONS[g.name]), h('span', {}, g.name), g.badge > 0 && h('em', { raw: true }, String(g.badge)))))),
        h('section', {}, PRIVATE && h('p', { class: 'st-note' }, 'Changes made in a private window are not kept.'), q ? (found.length ? found.map(body) : h('p', { class: 'st-note' }, 'No setting has that name.')) : body(now)));
}
function redrawIn(box, page) { // keeps the place, and the cursor in the search field
    const input = box.querySelector('input[type=search]'), typing = input && document.activeElement === input && [input.selectionStart, input.selectionEnd]; box.replaceChildren(page);
    if (typing) { const i = box.querySelector('input[type=search]'); i.focus(); i.setSelectionRange(...typing); }
}
let settingsQueued = false, settingsHeld = 0; // held: a button is being pressed or a list is open until this time. Drawing then would take it away, and the click would do nothing
const holdSettings = (ms) => { settingsHeld = Date.now() + ms; };
document.addEventListener('pointerdown', (e) => { if (e.target.closest?.('.st')) holdSettings(e.target.closest('select') ? 20000 : 2000); else settingsHeld = 0; }, true);
for (const done of ['pointerup', 'pointercancel']) document.addEventListener(done, (e) => { if (settingsHeld && !e.target.closest?.('.st select')) holdSettings(30); }, true); // the click comes just after
for (const done of ['change', 'focusout']) document.addEventListener(done, (e) => { if (e.target.matches?.('.st select')) settingsHeld = 0; }, true);
function drawSettings() {
    if (settingsQueued) return; settingsQueued = true;
    const draw = () => requestAnimationFrame(() => { if (Date.now() < settingsHeld) return setTimeout(draw, 40); settingsQueued = false; const view = document.getElementById('view-settings'); if (KIND === 'main' && !view.classList.contains('hidden')) redrawIn(view, settingsPage(drawSettings)); refreshPages('settings'); });
    draw();
}
let infoAsked = false;
function pageSettings() { if (!infoAsked) { infoAsked = true; settingsInfo(); } return settingsPage(drawSettings); }
function setLanguage(lang, fromOther) {
    if (!W.LANGS.includes(lang)) return;
    W.use(lang); document.documentElement.lang = { la: 'lo', zh: 'zh-CN' }[lang] || lang;
    if (!fromOther) { if (!PRIVATE) save('signin', { ...(load('signin') || {}), lang }); native.call('set-language', { lang }); }
    inLanguage(document.body); window.renderApps(); window.renderAegis(); drawAccount(); draw(); syncBar(); drawBar(); drawUpdate(); drawSettings(); tabs.forEach(t => t.page && drawPage(t)); login?.redraw();
}
// Shows what is already on the screen in the chosen language. all: also texts with names and numbers in them (the apps page)
function inLanguage(root, all) {
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
        if (n.nodeType === 3) { const t = n.data.trim(); if (n.en === undefined && t && !root.closest?.('.raw') && (all || W.knows(t)) && !/^(SCRIPT|STYLE|H3)$/.test(n.parentNode.tagName)) n.en = n.data; if (n.en !== undefined) { const x = n.en.trim(), y = tr(x); n.data = n.en.replace(x, () => y); } }
        else for (const k of ['title', 'placeholder', 'aria-label']) { const v = n.getAttribute(k); if (v && n.en?.[k] === undefined && (all || W.knows(v))) (n.en ??= {})[k] = v; if (n.en?.[k] !== undefined) n.setAttribute(k, tr(n.en[k])); }
    }
}
async function clearData() {
    const box = (name, label, hint) => h('label', { class: 'ck' }, h('input', { type: 'checkbox', name, checked: true }), h('span', {}, label, hint && h('small', {}, hint)));
    const form = h('form', { class: 'dlg', onsubmit: async (e) => {
        e.preventDefault(); const f = new FormData(form), from = Date.now() - Number(f.get('range')) * 3600000; shade.remove();
        if (f.has('history')) { save('history', load('history').filter(x => x.time < from)); closed = closed.filter(x => x.time < from); refreshPages('history'); refreshPages('newtab'); }
        if (f.has('downloads')) await native.call('download-action', { action: 'clear' });
        await native.call('clear-browsing-data', { cookies: f.has('cookies'), cache: f.has('cache') }); showToast('Browsing data cleared');
    } }, h('h3', {}, 'Clear browsing data'), h('label', {}, h('span', {}, 'Time range for history'), h('select', { name: 'range' }, [[1, 'Last hour'], [24, 'Last 24 hours'], [168, 'Last 7 days'], [1e6, 'All time']].map(([v, l]) => h('option', { value: String(v) }, l)))),
        box('history', 'History'), box('cookies', 'Cookies and site data', 'All of it, whatever the time range. Signs you out of websites.'), box('cache', 'Cached images and files', 'All of it, whatever the time range.'), box('downloads', 'Download list', 'The files stay on your Mac.'),
        h('div', { class: 'row' }, h('button', { type: 'button', class: 'b', onclick: () => shade.remove() }, 'Cancel'), h('button', { type: 'submit', class: 'b main' }, 'Clear')));
    const shade = h('div', { class: 'shade' }, form); document.body.append(shade); form.querySelector('select').focus();
}

// ---------- main menu, tab search, commands ----------
function mainMenu() {
    const t = active(), web = t && !isPage(t.url), z = h('span', {}, Math.round((load('zoom')[hostOf(t?.url || '')] || 1) * 100) + '%'), zz = (n) => () => { zoom(n); z.textContent = Math.round((load('zoom')[hostOf(t.url)] || 1) * 100) + '%'; };
    const m = (label, name, opt = {}) => item(label, () => run(name), { ...opt, disabled: opt.web && !web });
    openPopup(menuBtn, [m('New tab', 'new-tab', { icon: 'plus', keys: '⌘T' }), m('New window', 'new-window', { icon: 'page', keys: '⌘N' }), m('New private window', 'private', { icon: 'mask', keys: '⇧⌘N' }), line(),
        h('div', { class: 'zm' }, 'Zoom', h('button', { type: 'button', class: 'b', disabled: !web, onclick: zz(-1) }, '−'), z, h('button', { type: 'button', class: 'b', disabled: !web, onclick: zz(1) }, '+'), h('button', { type: 'button', class: 'b', onclick: () => { closePopup(); toggleBrowserFullscreen(); } }, 'Full screen')), line(),
        item('Favorites', () => favoritesMenu(menuBtn), { icon: 'star' }), m('Add to reading list', 'reading-list', { icon: 'book', web: true }), m('History', 'history', { icon: 'clock', keys: '⌘Y' }), m('Downloads', 'downloads', { icon: 'download', keys: '⇧⌘J' }), m('Passwords', 'passwords', { icon: 'key' }), line(),
        m('Find in page', 'find', { icon: 'search', keys: '⌘F', web: true }), m('Reading mode', 'reader', { icon: 'book', keys: '⌥⌘R', web: true }), m('Translate page', 'translate', { web: true }), m('Split view', 'split', { icon: 'split', keys: '⇧⌘S' }), m('Pop out video', 'pip', { web: true }), m('Take screenshot', 'screenshot', { web: true }), line(),
        m('Print...', 'print', { keys: '⌘P', web: true }), m('Save as PDF...', 'save-pdf', { web: true }), m('Save page as...', 'save-page', { keys: '⌘S', web: true }), m('Copy page link', 'copy-link', { web: true }), m('Developer tools', 'devtools', { keys: '⌥⌘I', web: true }), line(),
        m('Clear browsing data...', 'clear', { keys: '⇧⌘⌫' }), m('Settings', 'settings', { icon: 'gear', keys: '⌘,' })], 'menu');
}
function tabSearch() {
    const list = h('div', {}), q = h('input', { type: 'text', placeholder: 'Search open and closed tabs' });
    const fill = () => { const open = filter(tabs, q.value), old = filter(closed, q.value); list.replaceChildren(...open.map(t => item(t.title, () => select(t.id), { icon: 'page', raw: true })), ...(old.length ? [h('small', { class: 'hd' }, 'Recently closed')] : []), ...old.slice(0, 8).map(x => item(x.title, () => { closed = closed.filter(y => y !== x); newTab(x.url, { title: x.title }); }, { icon: 'clock' }))); };
    q.addEventListener('input', fill); q.addEventListener('keydown', (e) => { if (e.key === 'Enter') list.querySelector('.mi')?.click(); }); fill(); openPopup(searchTabsBtn, [q, list], 'ts'); q.focus();
}
function step(n) { const list = tabs.filter(t => !groups.find(g => g.id === t.group)?.collapsed); if (list.length) select(list[(list.findIndex(t => t.id === activeId) + n + list.length) % list.length].id); }
const COMMANDS = {
    'new-tab': () => newTab(), 'new-window': () => native.call('new-window', {}), private: () => native.call('new-window', { kind: 'private' }), 'reopen-tab': reopen, 'close-tab': () => closeTab(activeId),
    back: (t) => t.view?.goBack(), forward: (t) => t.view?.goForward(), stop: (t) => t.view?.stop(), reload: (t) => { if (t.error) go(t.url, t); else if (t.page) drawPage(t); else t.view?.reload(); }, 'hard-reload': (t) => t.view?.reloadIgnoringCache(),
    location: () => { input.focus(); input.select(); }, find: openFind, 'find-next': () => find ? find.next(true, false) : openFind(), 'find-previous': () => find ? find.next(false, false) : openFind(),
    'zoom-in': () => zoom(1), 'zoom-out': () => zoom(-1), 'zoom-reset': () => zoom(0), split: () => split(), vertical: () => setSetting('vertical', !S().vertical), 'toggle-bar': () => setSetting('bar', S().bar === 'never' ? 'always' : 'never'), reader, translate: (t) => { if (isWeb(t.url)) newTab(`https://translate.google.com/translate?sl=auto&tl=${encodeURIComponent(S().language)}&u=${encodeURIComponent(t.url)}`, { link: true }); },
    print: (t) => t.view?.print({}, () => {}), 'save-pdf': async (t) => { const r = t.view && await native.call('save-pdf', { id: t.wcId }); if (r) showToast(`Saved ${r}`); }, 'save-page': async (t) => { const r = t.view && await native.call('save-page', { id: t.wcId }); if (r) showToast(`Saved ${r}`); }, screenshot: screenshotMenu, pip,
    devtools: (t) => t.view && (t.view.isDevToolsOpened() ? t.view.closeDevTools() : t.view.openDevTools()), source: (t) => showSource(t), bookmark: () => bookmark(), 'reading-list': () => bookmark('Reading list'), 'copy-link': (t) => navigator.clipboard.writeText(t.url).then(() => showToast('Link copied')),
    bookmarks: () => openPage('bookmarks'), history: () => openPage('history'), downloads: () => openPage('downloads'), passwords: () => openPage('passwords'), settings: () => openSettings(), clear: clearData, 'tab-search': tabSearch, 'next-tab': () => step(1), 'previous-tab': () => step(-1), 'tab-number': (_t, a) => { const t = a.n === 9 ? tabs.at(-1) : tabs[a.n - 1]; if (t) select(t.id); },
    launcher: () => { if (KIND === 'main') window.closeFullBrowser(); }, search: (_t, a) => newTab(searchUrl(a.text), { link: true }), speak: (_t, a) => speak([a.text])
};
async function showSource(t) {
    if (!t.view) return; const html = await t.view.executeJavaScript('document.documentElement.outerHTML').catch(() => ''); closeReader(t);
    t.reader = h('div', { class: 'page source' }, h('div', { class: 'rbar' }, h('b', {}, 'Page source'), h('button', { type: 'button', class: 'b', onclick: () => closeReader(t) }, 'Close')), h('pre', {}, String(html).slice(0, 2e6))); stage.append(t.reader); layout();
}
const browserOpen = () => !root.classList.contains('hidden');
function run(name, arg = {}) {
    if (shut()) return;
    if (!browserOpen()) { // shortcuts pressed on the launcher screens
        if (name === 'close-tab') return native.call('close-window');
        if (['launcher', 'stop', 'back', 'forward', 'reload', 'print', 'bookmark'].includes(name)) return;
        showBrowser();
    }
    const t = active(); if (t) COMMANDS[name]?.(t, arg);
}
native.on('command', (c) => run(c.name, c));
// Talio's own first page goes to the Talio tab that is already there, not to a second one
const fromOutside = (url) => { if (url === HOME) return window.openInBrowser(url); showBrowser(); newTab(url); };
native.on('open-tab', ({ url, background, split: inSplit }) => { if (shut()) return; if (!isWeb(url) && !/^file:.*\.(html?|pdf)$/i.test(url)) return; showBrowser(); if (inSplit) { const t = newTab(url, { link: true, background: true }), p = pairOf(activeId); if (p) unsplit(p); split(t.id); } else if (url === HOME && !background) fromOutside(url); else newTab(url, { background, link: true }); });

// ---------- connecting to the launcher ----------
function showBrowser() { if (shut()) return; if (!browserOpen()) switchTab('browser'); }
function applySettings() {
    const s = S(); root.classList.toggle('vertical', s.vertical); root.classList.toggle('narrow', s.vertical && s.narrow); homeBtn.hidden = !s.home;
    native.call('set-prefs', { theme: s.theme, trackers: s.trackers, ads: s.ads, secure: s.secure, lock: s.lock, safe: s.safe, passwords: s.passwords, gpc: s.gpc, askDownload: s.askDownload, offline: s.offline, autoUpdate: s.autoUpdate, shareSpeed: s.shareSpeed, ...(PRIVATE ? {} : { log: s.log }) }); drawBar(); draw(); syncBar(); drawSettings(); refreshPages('newtab');
}
// Sign-in belongs to Talio Enterprise and lives in its tab, so the launcher always goes back to that tab.
function isSuite(url) { try { return new URL(url).origin === new URL(HOME).origin; } catch { return false; } }
const isTech = (url) => /[?&]app=tassist/.test(url); // T-Assistance is a separate page with its own sign-in
// The first Talio tab: Horizon signs in there and reads the modules and roles from it. A module opens in a tab of its own (t.module)
const suiteTab = () => tabs.find(t => t.user && !t.module && !isTech(t.url)) || parked || tabs.find(t => isSuite(t.url) && !t.module && !isTech(t.url));
// Closing the signed-in Talio tab puts it away instead of ending the sign-in, so the next module opens without a password.
let parked = null;
function park(tab) { parked = tab; tab.view.classList.remove('show', 'focus'); tab.view.setAudioMuted(true); }
function unpark() { const t = parked; if (!t) return; parked = null; t.view?.setAudioMuted(!!t.muted); if (!tabs.includes(t)) { t.group = null; tabs.push(t); } }
let person = null;
function drawAccount() {
    const b = document.getElementById('account-btn'), name = person?.name || '';
    if (!b) return;
    b.lastElementChild.textContent = [...name.trim()][0]?.toUpperCase() || ''; b.dataset.user = name; b.dataset.offline = String(!!person && !person.online);
    if (person?.online) b.firstElementChild.textContent = name.split(' ')[0]; else say(b.firstElementChild, !person ? 'Sign in' : `${name.split(' ')[0]} \u00b7 Offline`);
    nameIt(b, 'title', !person ? 'Sign in with your Talio account' : person.online ? `Signed in as ${name}` : `${name} is signed in without internet. Company data needs internet.`);
}
native.on('suite-user', ({ guest, name, door }) => {
    if (gate && name) entered = door;
    if (!name && spare?.wcId === guest && spare.user) return dropSpare();
    const tab = [...tabs, parked, spare].find(t => { try { return t?.view?.getWebContentsId() === guest; } catch { return false; } });
    if (tab) { tab.user = name; if (!name && tab === parked) { unmount(tab); parked = null; } drawAccount(); if (name) for (const t of tabs.filter(t => t.module?.ready && !t.user && t.view && t !== tab)) signInAgain(t); }
});
// ---------- the menu under the person's name ----------
const KEY_ICON = ['M2.6 17.400A2 2 0 0 0 2 18.800V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.2a2 2 0 0 0 1.400-.6l.8-.8a6.500 6.500 0 1 0-4-4z', 'M16.500 7.500h.01'];
const ACCOUNT_ICONS = { password: ['#c2620c', ...KEY_ICON], passkeys: ['#0b7a50', ...KEY_ICON], sso: ['#2f5fd0', ...KEY_ICON], lang: ['#0b7a50', 'M12 21a9 9 0 1 0 0-18a9 9 0 0 0 0 18M3 12h18M12 3a14 14 0 0 1 0 18a14 14 0 0 1 0-18'],
    settings: ['#7a5a4c', 'M4 7H13M19 7H20M4 17H5M11 17H20M16 7m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0M8 17m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0'],
    role: ['#c2620c', 'M12 3L20 6V11.500C20 16.500 16.600 19.800 12 21.500C7.400 19.800 4 16.500 4 11.500V6ZM12 8.500V12.500M12 16h.01'], out: ['#a12e0c', 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9'] };
const accountIcon = (what) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); for (const [k, v] of [['viewBox', '0 0 24 24'], ['width', 22], ['height', 22], ['fill', 'none'], ['stroke', 'currentColor'], ['stroke-width', 2], ['stroke-linecap', 'round'], ['stroke-linejoin', 'round'], ['aria-hidden', 'true']]) s.setAttribute(k, v); s.style.color = ACCOUNT_ICONS[what][0]; p.setAttribute('d', ACCOUNT_ICONS[what].slice(1).join('')); s.append(p); return s; };
let accountMenu = null, accountHas = null, langOpen = false, rolesOpen = false, roles = null, roleBusy = ''; // accountHas: what Talio's own menu offers this person
const accountBtn = document.getElementById('account-btn');
function closeAccount(focus) { if (!accountMenu) return; accountMenu.remove(); accountMenu = null; langOpen = rolesOpen = false; accountBtn.setAttribute('aria-expanded', 'false'); if (focus) accountBtn.focus(); }
function drawAccountMenu() {
    if (!accountMenu || !person) return;
    const at = [...accountMenu.querySelectorAll('button')].indexOf(document.activeElement), has = person.online ? accountHas || { password: true } : {}, lang = W.lang();
    const row = (what, label, onclick, end) => h('button', { type: 'button', role: 'menuitem', 'data-do': what, 'aria-expanded': what === 'lang' ? String(langOpen) : what === 'role' ? String(rolesOpen) : null, onclick }, accountIcon(what), h('span', {}, label), end);
    const talio = (what, label, end) => row(what, label, () => { closeAccount(); doInTalio(what); }, end), title = modules?.title() || '';
    accountMenu.replaceChildren(...[
        h('div', { class: 'who' }, h('b', { raw: true }, person.name), person.online ? title && h('small', { raw: true }, title) : h('small', {}, 'No internet')),
        has.password && talio('password', 'Change my password'), has.passkeys && talio('passkeys', 'My passkeys'), has.sso && talio('sso', 'Company sign-in'),
        row('lang', 'Language', () => { langOpen = !langOpen; drawAccountMenu(); }, h('em', { class: 'blue', raw: true }, { la: 'LO' }[lang] || lang.toUpperCase())),
        langOpen && h('div', { class: 'langs', role: 'group', 'aria-label': 'Language' }, [['en', 'English'], ['la', 'ລາວ'], ['th', 'ไทย'], ['fr', 'Français'], ['zh', '中文']].map(([k, n]) => h('button', { type: 'button', role: 'menuitemradio', 'aria-checked': String(k === lang), 'data-lang': k, raw: true, onclick: () => { setLanguage(k); drawAccountMenu(); const t = suiteTab(); if (t?.user && t.wcId) native.call('suite-account', { guest: t.wcId, what: 'lang', lang: k }); } }, n))),
        has.role && row('role', 'Switch Role', () => { rolesOpen = !rolesOpen; drawAccountMenu(); if (rolesOpen && !roles) askRoles('roles'); }, h('em', { class: 'amber', raw: true }, plain(roles?.find(r => r.on)?.name || has.role))),
        has.role && rolesOpen && h('div', { class: 'roles', role: 'group', 'aria-label': 'Switch Role' }, !roles ? h('p', { role: 'status' }, 'Getting your roles...')
            : [roles.map(r => h('button', { type: 'button', role: 'menuitemradio', 'aria-checked': String(roleBusy ? r.name === roleBusy : r.on), 'data-role': r.name, disabled: !!roleBusy, onclick: () => { if (r.on || roleBusy) return; roleBusy = r.name; dropSpare(); drawAccountMenu(); askRoles('set-role', r.name); } }, h('span', {}, h('b', { raw: true }, plain(r.name)), h('small', { raw: r.name !== roleBusy }, r.name === roleBusy ? 'Changing your role...' : r.what)), r.on && !roleBusy && h('i', { 'aria-hidden': 'true' }, '\u2713'))),
                roles.some(r => /\u{1F9D1}/u.test(r.name)) && roles.length > 2 && h('button', { type: 'button', role: 'menuitem', class: 'more', onclick: () => { closeAccount(); doInTalio('role'); } }, 'See the staff portal as another person...')]),
        row('settings', 'Settings', () => { closeAccount(); openSettings(); }),
        h('hr'), !person.online && row('sso', 'Sign in with internet', async () => { closeAccount(); if ((await native.call('account'))?.online) window.openInBrowser(HOME); else showToast('There is still no internet'); }),
        row('out', 'Sign out', () => { closeAccount(); signOut(); })
    ].filter(Boolean));
    if (at >= 0) accountMenu.querySelectorAll('button')[at]?.focus();
}
// The roles are read and changed in the Talio page that waits out of sight, so nothing opens. Talio itself decides what is allowed
const plain = (name) => name.replace(/^[^\p{L}]+/u, ''); // Talio puts a small picture before the name
let roleMoved = false, rolesAsked = false; // read once after signing in, so that the list is there when the menu opens
function rolesQuietly() { const t = suiteTab(); if (!t?.user || !t.wcId || t.view?.classList.contains('show')) return; rolesAsked = true; native.call('suite-account', { guest: t.wcId, what: 'roles' }); }
let roleTimer = 0, roleNow = ''; // roleNow: the role chosen since signing in; '': the account's own
function askRoles(what, name) {
    const t = suiteTab(), fail = () => { if (what === 'set-role' ? !roleBusy : roles) return; roleBusy = ''; rolesOpen = false; drawAccountMenu(); showToast('Talio Enterprise did not answer. Try again.'); };
    if (!t?.user || !t.wcId) return fail();
    clearTimeout(roleTimer); roleTimer = setTimeout(fail, 30000); native.call('suite-account', { guest: t.wcId, what, name });
}
// These steps are Talio Enterprise's own windows, so a new password is typed there and never in Horizon
async function doInTalio(what) {
    const tab = suiteTab(); if (!tab?.user || !tab.wcId) return window.openInBrowser(HOME);
    window.openInBrowser(HOME); native.call('suite-account', { guest: tab.wcId, what });
}
native.on('suite-account', (a) => {
    if (a.guest !== suiteTab()?.wcId) return;
    if (a.busy && !roleBusy && !rolesOpen && rolesAsked && !roles) return; // it was only a look ahead
    if (a.busy) roleBusy = '', rolesOpen = false, drawAccountMenu();
    if (a.busy) return showToast('An app is open full screen in Talio Enterprise. Close it there, then choose this again.');
    const moved = accountHas?.role && a.role && accountHas.role !== a.role && typeof a.changed !== 'boolean'; // changed on Talio's own page
    accountHas = a; if (moved) { roles = null; rolesAsked = false; roleMoved = true; dropSpare(); spareSoon(); }
    if (a.roles) { roles = a.roles; clearTimeout(roleTimer); if (roleMoved) { roleMoved = false; roleNow = roles.find(r => r.on)?.name || roleNow; dropSpare(); spareSoon(); } }
    else if (a.role && !roles && !rolesAsked) rolesQuietly();
    if (typeof a.changed === 'boolean') { const to = roleBusy; roleBusy = ''; clearTimeout(roleTimer); if (a.changed) { roleNow = to; roles = roles?.map(r => ({ ...r, on: r.name === to })) || null; showToast(`Your role is now ${plain(to)}`); closeAccount(); window.switchTab('apps'); } else { showToast(a.why || 'Your role did not change. Try again.'); } }
    drawAccountMenu();
});
async function signOut() {
    const text = person.online ? 'If you sign out, Talio Enterprise closes. Save your work there first.' : 'There is no internet. You can use the other apps. Company data opens again when the internet is back.';
    if (await ask({ title: `Signed in as ${person.name}`, text, ok: 'Sign out', cancel: 'Close' })) { signingOut = true; await native.call('sign-out'); }
}
window.openAccount = () => {
    if (accountMenu) return closeAccount();
    if (shut() || !person) return;
    accountMenu = h('div', { id: 'account-menu', role: 'menu', 'aria-label': 'Your account' }); accountBtn.parentElement.append(accountMenu); accountBtn.setAttribute('aria-expanded', 'true'); drawAccountMenu();
    accountMenu.querySelector('button')?.focus({ preventScroll: true });
    const t = suiteTab(); if (person.online && t?.user && t.wcId && !t.view.classList.contains('show')) native.call('suite-account', { guest: t.wcId, what: 'read' });
};
accountBtn.setAttribute('aria-haspopup', 'menu'); accountBtn.setAttribute('aria-expanded', 'false');
document.addEventListener('pointerdown', (e) => { if (accountMenu && !accountMenu.contains(e.target) && !accountBtn.contains(e.target)) closeAccount(); }, true);
window.addEventListener('blur', () => closeAccount());
document.addEventListener('keydown', (e) => {
    if (!accountMenu) return;
    if (e.key === 'Escape') return closeAccount(true);
    const all = [...accountMenu.querySelectorAll('button')], at = all.indexOf(document.activeElement), to = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: all.length - 1 }[e.key];
    if (to !== undefined) { e.preventDefault(); all.at(to % all.length).focus(); }
});

// ---------- the sign-in screen: shown until somebody signs in with a Talio account ----------
let idleNote = null;
native.on('idle', (e) => { // 15 minutes without anybody at the Mac
    if (e.out) signingOut = true;
    idleNote?.remove(); idleNote = null;
    if (e.warn && !gate) document.body.append(idleNote = h('div', { id: 'idle-note', role: 'alert' }, h('b', {}, 'Are you still there?'), 'Horizon signs you out in 1 minute. Move the mouse to stay signed in.'));
});
let gate = null, signingOut = false, before = null, made = null; // made: the tab opened only for signing in
const shut = () => !!cover || !!gate;
function openGate() {
    if (gate) return;
    closeAccount(); accountHas = roles = null; roleNow = ''; rolesAsked = roleMoved = false; dropSpare(); closePopup(); uncover(); if (parked) unpark(); speechSynthesis.cancel(); window.closeAegisFolder(); document.querySelectorAll('.shade').forEach(x => x.remove());
    document.body.classList.add('signed-out');
    const own = tabs.filter(t => t.module); own.forEach(unmount); if (own.length) { tabs = tabs.filter(t => !own.includes(t)); pairs = pairs.filter(p => byId(p.left) && byId(p.right)); if (!byId(activeId)) activeId = tabs.at(-1)?.id ?? null; }
    if (signingOut) for (const t of tabs.filter(t => isSuite(t.url))) unmount(t); // ends its sign-in
    if (KIND !== 'main') { signingOut = false; // other windows wait for the main one
        gate = h('div', { class: 'cover' }, h('div', { class: 'logo' }), h('h2', {}, 'Sign in to Talio'), h('p', {}, 'Sign in in the main window.'), h('button', { type: 'button', class: 'b main', onclick: () => native.call('show-main') }, 'Go to sign-in'));
        document.body.append(gate); return;
    }
    signingOut = false; native.call('last-person', { user: load('person') });
    root.classList.add('gate'); baseSwitch('browser'); before = activeId; made = null; const have = suiteTab(); if (have) select(have.id); else made = newTab(HOME);
    const guest = () => suiteTab()?.wcId;
    login = window.horizonSignIn({ h, language: (lang) => setLanguage(lang), load, save, reveal, recheck: gateCheck, native: { call: async (name, arg) => {
        if (name !== 'suite-do') return native.call(name, arg);
        for (let i = 0; i < 100 && gate && (!guest() || suiteTab()?.loading); i++) await new Promise(r => setTimeout(r, 200)); // Talio is still loading behind the page
        return guest() ? native.call('suite-do', { guest: guest(), what: arg }) : false;
    } } });
    gate = login.page; gateBar = h('div', { class: 'gate-bar', hidden: true }, h('b', {}, h('div', { class: 'logo' }), 'Horizon Browser'), h('button', { type: 'button', class: 'b', onclick: () => { native.call('suite-do', { guest: guest(), what: { action: 'back' } }); reveal(null); } }, 'Back to Horizon sign-in'));
    root.append(gate, gateBar); quiet(true); login.redraw();
}
let login = null, gateBar = null, entered = '';
let quieted = null; const quiet = (on) => { if (quieted) quieted.inert = false; quieted = on ? suiteTab()?.view || null : null; if (quieted) quieted.inert = true; }; // Talio's page waits behind ours: no typing or clicking reaches it. The same page is let go again, also when somebody signed in on another one
// Shows Talio's own page for the steps only it has: a new password, an authenticator set-up, a passkey. null: back to ours.
function reveal(on) { if (!gate || KIND !== 'main') return; const show = on !== null; gate.hidden = show; gateBar.hidden = !show; root.classList.toggle('revealed', show); quiet(!show); layout(); if (show) suiteTab()?.view?.focus(); else login.redraw(); }
async function gateCheck() { if (!gate || KIND !== 'main') return; const online = await login.check(), t = suiteTab(); if (online && gate && (t?.error || (t?.view && !isSuite(t.url)))) go(HOME, t); if (online === false) reveal(null); }
native.on('signin-state', (s) => {
    if (s.door && login) entered = s.door; if (gate && login && s.guest === suiteTab()?.wcId) login.state(s); });
// Favorites, history, tabs and zoom belong to one person. Somebody else's are put away and come back when they sign in.
function swapPerson(from, to) {
    for (const name of ['bookmarks', 'history', 'zoom', 'session', 'shortcuts', 'modules', 'lastModule', 'moduleKind']) {
        const now = localStorage.getItem(KEY + name); localStorage.removeItem(KEY + name); delete memory[name];
        try { if (now !== null) localStorage.setItem(`talio_of_${from}_${name}`, now); const had = localStorage.getItem(`talio_of_${to}_${name}`); if (had !== null) { localStorage.setItem(KEY + name, had); localStorage.removeItem(`talio_of_${to}_${name}`); } } catch { /* no room: it is forgotten, never shown to somebody else */ }
    }
    spaces = [{ id: 'personal', name: 'Personal', color: 'orange', saved: null }]; spaceId = 'personal'; drawBar(); drawStar();
}
async function closeGate() {
    if (!gate) return;
    if (person.online && KIND === 'main') { const k = load('signin') || {}; save('signin', { ...k, doors: entered === 'central' && k.user ? { [k.user.toLowerCase()]: 'central' } : {} }); }
    quiet(false); gateBar?.remove(); gateBar = null; login = null; gate.remove(); gate = null; root.classList.remove('gate', 'revealed'); document.body.classList.remove('signed-out');
    if (KIND !== 'main') return;
    const last = load('person'); save('person', person.user);
    if (last && last !== person.user) { swapPerson(last, person.user); const keep = suiteTab() || newTab('talio://newtab', { background: true }); for (const t of tabs.filter(t => t !== keep)) unmount(t); tabs = [keep]; pairs = []; groups = []; closed = []; select(keep.id); } // another person: do not show the tabs of the one before
    if (!person.online && made && tabs.includes(made)) { unmount(made); tabs = tabs.filter(t => t !== made); }
    const talio = tabs.includes(suiteTab()) && S().startup !== 'home' ? suiteTab() : null;
    if (talio) { // it was only needed for signing in: it waits out of sight, signed in, until somebody opens Talio or a module
        tabs = tabs.filter(t => t !== talio); pairs = pairs.filter(p => p.left !== talio.id && p.right !== talio.id); groups = groups.filter(g => tabs.some(t => t.group === g.id));
        if (person.online && talio.view) park(talio); else unmount(talio);
        if (tabs.length) select((byId(before) || tabs.at(-1)).id); persist();
    }
    native.call('update-state').then(u => { if (u) { update = u; drawUpdate(); } });
    modules?.signedIn(); drawModulesButton(); window.switchTab('apps'); if (!tabs.length) firstTab(); else if (!person.online && byId(before)) select(before); showToast(`Welcome, ${person.name}`); findMacApps();
    downloads = await native.call('downloads') || []; draw();
    for (const url of await native.call('ready') || []) fromOutside(url);
}
native.on('person', (p) => { person = p; drawAccount(); if (p) closeGate(); else openGate(); });

// ---------- Talio's modules on the Apps page (modules.js) ----------
const modules = KIND === 'main' ? window.horizonModules({ h, tr, load, save, apps, person: () => person, act: (id) => window.handleAppAction(id), open: (m) => openModule(m), home: () => startPage() }) : null;
if (modules) window.mayShowApp = (a) => modules.mayShow(a);
async function startPage() { // Talio Enterprise on its own start page, also when a module was open there
    const tab = suiteTab(); window.openInBrowser(HOME); if (!tab?.user || !tab.wcId) return;
    if (modules.at() && await native.call('unsaved', { guest: tab.wcId }).catch(() => false) && !await ask({ title: 'Leave without saving?', text: `Unfinished work in "${tab.title}" will be lost.`, ok: 'Leave', cancel: 'Stay' })) return;
    openedAt = null; native.call('suite-account', { guest: tab.wcId, what: 'home' });
}
let opening = null, openedAt = null; // opening: the module on its way; openedAt: the hotel or company it was last opened for
function uncover() { opening?.cover.remove(); clearTimeout(opening?.timer); opening = null; }
async function openModule(m) {
    for (let i = 0; opening && i < 100; i++) await new Promise(r => setTimeout(r, 100)); // one after the other
    if (shut() || opening) return;
    let tab = suiteTab(); if (tab?.user && person?.online && KIND === 'main' && await openOwnTab(m, tab)) return;
    const same = `${m.kind}|${m.place ?? ''}`;
    if (!tab?.user) {
        const a = await native.call('account'); if (!a) return;
        if (!a.online) { await ask({ title: 'No internet', text: `${m.name} opens inside Talio Enterprise, so it needs internet.`, ok: 'OK', cancel: 'Close' }); return; }
        if (!person?.online) { signingOut = true; return native.call('sign-out'); } // signed in without internet: sign in properly first
        showToast(`Sign in, and ${m.name} opens next`);
    } else if (modules.at() === m.key && (m.place === undefined || openedAt === same)) { window.openInBrowser(HOME); return turnTo(tab, m); } // already open: exactly as the person left it
    else if (tab.wcId && await native.call('unsaved', { guest: tab.wcId }).catch(() => false)) {
        window.openInBrowser(HOME); if (!await ask({ title: 'Leave without saving?', text: `Unfinished work in "${tab.title}" will be lost.`, ok: 'Leave', cancel: 'Stay' })) return;
    }
    const signedIn = !!tab?.user; window.openInBrowser(HOME); tab = suiteTab(); if (!tab) return;
    if (signedIn) { const cover = modules.cover(m); stage.append(cover); opening = { cover, key: m.key, timer: setTimeout(uncover, 9000) }; }
    openedAt = same; save('lastModule', m.key); modules.render();
    for (let i = 0; i < 60 && (!tab.wcId || tab.loading); i++) await new Promise(r => setTimeout(r, 250));
    if (!tab.wcId || !await native.call('suite-open-module', { guest: tab.wcId, key: m.key, kind: m.kind, place: m.place, page: m.page?.key })) uncover();
}
// Talio's page is large and starts from nothing in every tab. One is kept ready out of sight, signed in and in the right role, so that
// a module opens at once; the next one is made ready after that.
let spare = null, spareTimer = 0;
function dropSpare() { clearTimeout(spareTimer); if (spare) unmount(spare); spare = null; }
function spareSoon(ms = 1200) { clearTimeout(spareTimer); if (KIND === 'main' && !PRIVATE) spareTimer = setTimeout(makeSpare, ms); }
async function makeSpare() {
    const talio = suiteTab(); if (spare || gate || !person?.online || !modules?.ready() || !talio?.user || !talio.wcId) return;
    if (opening || roleBusy || cover) return spareSoon();
    const tab = spare = { id: nextId++, url: HOME, title: 'Talio Enterprise', icon: null, pinned: false, group: null, muted: true, audible: false, loading: false, used: Date.now(), wcId: null, user: '', module: { key: '' } };
    if (!await native.call('suite-share', { guest: talio.wcId }) || spare !== tab) { if (spare === tab) dropSpare(); return; }
    mount(tab);
    for (let i = 0; i < 400 && spare === tab && (!tab.wcId || !tab.user); i++) await new Promise(r => setTimeout(r, 100));
    if (spare === tab && !tab.user) return dropSpare();
    if (spare === tab) native.call('suite-prepare', { guest: tab.wcId, role: roleNow || undefined });
}
// One page of a module that is open already. Unfinished work there is asked about first
async function turnTo(tab, m) {
    if (!m.page || !tab.wcId) return;
    if (await native.call('unsaved', { guest: tab.wcId }).catch(() => false) && !await ask({ title: 'Leave without saving?', text: `Unfinished work in "${tab.title}" will be lost.`, ok: 'Leave', cancel: 'Stay' })) return;
    native.call('suite-open-page', { guest: tab.wcId, key: m.key, page: m.page.key });
}
// Each module has its own tab, which stays until the person closes it
async function openOwnTab(m, talio) {
    const place = m.place === undefined ? undefined : `${m.kind}|${m.place}`, have = tabs.find(t => t.module?.key === m.key && t.view && t.user && !t.error && (place === undefined || t.module.place === place));
    if (have) { showBrowser(); select(have.id); await turnTo(have, m); return true; } // exactly as the person left it
    if (spare && (!spare.view || spare.error)) dropSpare();
    if (!spare && (!talio.wcId || !await native.call('suite-share', { guest: talio.wcId }))) return false;
    clearTimeout(spareTimer); showBrowser(); const empty = active()?.url === 'talio://newtab' ? active() : null, own = { key: m.key, kind: m.kind, place }; let tab;
    if (spare) { tab = spare; spare = null; Object.assign(tab, { module: own, title: m.name, muted: false, used: Date.now() }); if (tab.wcId) tab.view.setAudioMuted(false); tabs.push(tab); select(tab.id); } else tab = newTab(HOME, { module: own, title: m.name }); if (empty) closeTab(empty.id, true);
    const cover = modules.cover(m), mine = opening = { cover, key: m.key, timer: setTimeout(uncover, 20000) }; stage.append(cover); save('lastModule', m.key); modules.render();
    const drop = () => { if (opening === mine) uncover(); if (byId(tab.id)) closeTab(tab.id, true); return false; };
    for (let i = 0; i < 300 && byId(tab.id) && (!tab.wcId || !tab.user); i++) await new Promise(r => setTimeout(r, 70));
    if (!byId(tab.id)) { if (opening === mine) uncover(); return true; } // closed while it was opening
    if (!tab.user || !await native.call('suite-open-module', { guest: tab.wcId, key: m.key, kind: m.kind, place: m.place, role: roleNow || undefined, page: m.page?.key })) return drop();
    return true;
}
// Talio signed everybody out after 20 minutes without use, and somebody signed in again in one tab: the other tabs follow
async function signInAgain(t) { const from = [...tabs, parked].find(x => x?.user && x !== t); if (!from || t.module.again) return; t.module.again = true; if (await native.call('suite-share', { guest: from.wcId })) { const { key } = t.module; t.view.reload(); for (let i = 0; i < 80 && !t.user; i++) await new Promise(r => setTimeout(r, 250)); if (t.user && key) native.call('suite-open-module', { guest: t.wcId, key, kind: t.module.kind, role: roleNow || undefined }); } t.module.again = false; }
native.on('suite-opened', ({ guest, key, ok, why }) => {
    if (why === 'page') return showToast('That page did not open. Your role may have changed, or another page is open full screen.');
    const t = tabs.find(t => t.module && t.wcId === guest); if (t) { if (ok) t.module.ready = true; else if (!t.module.ready) closeTab(t.id, true); }
    const was = opening; setTimeout(() => { if (opening === was) uncover(); }, ok ? 120 : 0); if (ok) return spareSoon();
    openedAt = null; const name = tr(modules?.info(key).name || key);
    showToast(why === 'till' ? 'The till is open. Press Exit in the till first.' : `${name} did not open. Your role may have changed: choose it on the Talio start page.`);
});
native.on('suite-modules', (m) => { const own = tabs.find(t => t.module && t.wcId === m.guest); if (spare && m.guest === spare.wcId) return; if (own) { if (own.module.ready && own.module.key !== m.at) { own.module = { ...own.module, key: m.at, place: '?' }; if (m.at) save('lastModule', m.at); draw(); } return; } if (!modules || m.guest !== suiteTab()?.wcId) return; const was = modules.at(); modules.update(m); if (modules.at() !== was) draw(); drawModulesButton(); if (!spare) spareSoon(); if (!roles && !rolesAsked && accountHas?.role) rolesQuietly(); });
function drawModulesButton() { const on = !!modules?.ready(), n = on ? modules.waiting() : 0; drawModulesText(on);
    let b = appsBtn.querySelector('b'); if (!n) return b?.remove(); if (!b) appsBtn.append(b = h('b', { raw: true })); b.textContent = n > 99 ? '99+' : n; b.setAttribute('aria-label', tr(`${n} waiting in Talio`)); b.title = tr(`${n} waiting in Talio`); }
function drawModulesText(on) { if (appsBtn.dataset.on === String(on)) return; appsBtn.dataset.on = String(on); appsBtn.classList.toggle('mine', on); if (on) appsBtn.append(h('span', {}, 'My modules')); else appsBtn.querySelector('span')?.remove(); }
native.on('load-failed', () => { if (gate) gateCheck(); });
window.openOfficeApp = async (name) => {
    const own = macApps().find(a => isAegis(a) && a.key === name);
    if (own?.installed) return window.openMacApp(name);
    if (own?.busy) return showToast(`${appTitle(name)} is being installed`);
    // Aegis left Talio Enterprise's website on 27 December 2026: its apps are only on the Mac now
    if (!await lookForInternet()) { await ask({ title: 'No internet', text: `${appTitle(name)} is not on this Mac yet. Installing it needs internet.`, ok: 'OK', cancel: 'Close' }); return; }
    if (!own?.latestVersion) return showToast(`${appTitle(name)} cannot be installed right now. Try again later.`);
    if (await askInstall(own) === 'install') return window.getMacApp(name);
};
function askInstall(a) {
    return new Promise((resolve) => {
        const done = (v) => { shade.remove(); resolve(v); }, pic = h('span', { class: 'ai-pic' }); pic.innerHTML = window.getArtIcon(a.look, 72);
        const go = h('button', { type: 'button', class: 'go', onclick: () => done('install') }, 'Install');
        const shade = h('div', { class: 'shade', onclick: (e) => { if (e.target === shade) done(null); }, onkeydown: (e) => { if (e.key === 'Escape') done(null); } }, h('section', { class: 'ask-install', role: 'dialog', 'aria-modal': 'true', 'aria-label': `Install ${a.name}?` }, h('div', { class: 'ai-top' }, pic, h('div', {}, h('h2', {}, `Install ${a.name}?`), h('p', {}, a.desc))),
            h('p', {}, a.bytes ? `It is not on this Mac yet. The download is ${MB(a.bytes)}.` : 'It is not on this Mac yet.', ' ', h('span', {}, a.key === 'MailCraft' ? 'Courier is MailCraft, made by UCS Labs. It is still a test version, so keep your usual email program too.' : 'After that it opens without internet and saves your files on this Mac.')), go, h('button', { type: 'button', onclick: () => done(null) }, 'Not now')));
        document.body.append(shade); go.focus();
    });
}
// A notice on the Apps page when an app on this Mac has a new version. Later: it comes back tomorrow
let notice = null;
function drawNotice() {
    const later = load('appsLater') || {}, list = gate || KIND !== 'main' ? [] : macApps().filter(a => a.installed && a.updateAvailable && !a.busy && !(later[a.mac]?.version === a.latestVersion && Date.now() - later[a.mac].at < 864e5)), key = list.map(a => a.mac + a.latestVersion).join() + W.lang();
    if (notice?.key === key) return; notice?.el.remove(); notice = null; if (!list.length) return;
    const one = list.length === 1 && list[0], pic = h('span', {}); pic.innerHTML = window.getArtIcon(one ? one.artType : 'shield', 50); const name = one && one.prefix + one.suffix;
    const el = h('section', { id: 'app-notice', role: 'status' }, h('div', {}, pic, h('div', {}, h('b', {}, one ? `${name} ${one.latestVersion} is ready` : `${list.length} updates are ready`), h('small', {}, !one ? list.map(a => a.prefix + a.suffix).join(', ') : one.version ? `You have ${one.version}.` : ''))),
        h('div', {}, h('button', { type: 'button', class: 'go', onclick: () => list.forEach(a => window.getMacApp(a.mac)) }, one ? 'Update' : 'Update all'), h('button', { type: 'button', onclick: () => { const x = load('appsLater') || {}; for (const a of list) x[a.mac] = { version: a.latestVersion, at: Date.now() }; save('appsLater', x); drawNotice(); } }, 'Later')));
    document.getElementById('view-apps').append(el); notice = { key, el };
}
window.updateAegisApps = () => macApps().filter(a => isAegis(a) && a.updateAvailable && !a.busy).forEach(a => window.getMacApp(a.mac));
// An Aegis app that is not on this Mac yet needs internet to be installed
setInterval(async () => { // signed in without internet: say when it is back
    if (!person || person.online || gate || KIND !== 'main') return; const was = aegisState.online, back = await lookForInternet();
    if (person && !person.online && back !== was) { modules?.draw?.(); draw(); if (back) showToast('The internet is back. Click your name to sign in to Talio Enterprise.'); }
}, 15000);
async function lookForInternet() { const online = navigator.onLine && !!(await native.call('account'))?.online; if (aegisState.online !== online) { aegisState.online = online; window.renderAegis(); } return online; }
window.showMacApp = (name) => native.call('show-mac-app', { name });
window.removeMacApp = async (name) => {
    if (!await ask({ title: `Remove ${appTitle(name)} from this Mac?`, text: 'The app goes to the Trash. Its settings stay on this Mac, so they are back if you get it again.', ok: 'Remove', cancel: 'Cancel' })) return;
    const r = await native.call('remove-mac-app', { name }); if (!r) return;
    showToast(r.ok ? `${appTitle(name)} is in the Trash` : r.message); findMacApps();
};
document.addEventListener('click', (e) => { for (const m of document.querySelectorAll('.ap-more[open]')) if (!m.contains(e.target) || e.target.closest('button')) m.open = false; });
window.openMacApp = async (name) => showToast(await native.call('open-mac-app', { name }) ? `Opening ${appTitle(name)}` : `${appTitle(name)} could not be opened. Is it still in the Applications folder?`);
const MB = (n) => `${(n / 1e6).toFixed(n < 1e7 ? 1 : 0)} MB`;
// The Aegis apps that can be on this Mac are looked after like the other apps, but shown on the Aegis page
for (const a of aegisApps()) Object.assign(a, { mac: a.key, id: a.key, prefix: a.name, suffix: '', artType: a.look, installed: false });
const macApps = () => [...apps.filter(a => a.mac), ...aegisApps().filter(a => a.mac)], isAegis = (a) => aegisApps().includes(a), appTitle = (key) => { const a = macApps().find(a => a.mac === key); return aegisApps().find(a => a.key === key)?.name || (a ? a.prefix + a.suffix : key); };
window.getMacApp = (name) => { const a = macApps().find(x => x.mac === name); if (!a || a.busy) return; a.note = ''; a.busy = { text: 'Finding the newest version...', percent: 0 }; window.renderApps(); native.call('get-mac-app', { name }).then(r => { if (r === 'open') closing = closing.then(() => closeAndUpdate(name)); }); };
// An app cannot be replaced while it is open. One question at a time, also after Update all
let closing = Promise.resolve();
async function closeAndUpdate(name) {
    const a = macApps().find(x => x.mac === name), title = appTitle(name); if (!a || a.busy) return;
    if (!await ask({ title: `Close ${title} and update it?`, text: `${title} is still open. It can have its old name, ${name}. If something is not saved, it asks you first.`, ok: 'Close and update', cancel: 'Not now' })) return;
    a.note = ''; a.busy = { text: 'Closing the app...', percent: 0 }; window.renderApps();
    const closed = await native.call('close-mac-app', { name }); a.busy = null; window.renderApps();
    if (closed) window.getMacApp(name); else showToast(`${title} is still open. Save your work, quit the app, then press Update.`);
}
window.cancelMacApp = (name) => native.call('cancel-mac-app', { name });
native.on('app-progress', (p) => {
    const a = macApps().find(x => x.mac === p.name); if (!a) return;
    if (p.state === 'done') {
        a.busy = null; if (p.open) return window.renderApps(); // the window that asked shows a question
        a.note = p.installed ? '' : p.ok ? `Drag ${appTitle(p.name)} into Applications` : p.message || '';
        window.renderApps(); if (p.installed) findMacApps();
        showToast(p.cancelled ? 'Download cancelled' : p.installed ? `${appTitle(p.name)} is installed and ready to open` : p.ok ? (p.opened ? `${appTitle(p.name)} downloaded. Drag it into Applications to finish.` : `${appTitle(p.name)} is in your Downloads folder`) : p.message); return;
    }
    const first = !a.busy; a.busy = p.state === 'downloading' ? { text: `${MB(p.received)} of ${MB(p.total)}`, percent: Math.floor(p.received / p.total * 100) } : p.state === 'installing' ? { text: 'Installing...', percent: 100 } : p.state === 'checking' ? { text: 'Checking the file...', percent: 100 } : { text: 'Finding the newest version...', percent: 0 };
    const chip = isAegis(a) && document.querySelector(`.ag-chip[data-app="${a.key}"].busy`); if (chip) { chip.textContent = `${a.busy.percent}%`; chip.closest('.ag-tile').querySelector('.ag-bar-in').style.width = `${a.busy.percent}%`; return drawAppUpdates(); }
    const box = document.getElementById(`busy-${a.id}`); if (first || !box) return window.renderApps();
    say(box.querySelector('[data-text]'), a.busy.text); box.querySelector('[data-percent]').textContent = `${a.busy.percent}%`;
    const bar = box.querySelector('[role=progressbar]'); bar.setAttribute('aria-valuenow', a.busy.percent); bar.firstElementChild.style.width = `${a.busy.percent}%`; const small = document.querySelector(`.mo-app[data-app="${a.id}"] b`); if (small) small.textContent = `${a.busy.percent}%`; drawAppUpdates();
});
// ---------- updates of Horizon itself (updates.js) ----------
let update = null;
const pill = h('button', { type: 'button', id: 'update-btn', hidden: true, onclick: () => update?.state === 'ready' ? restart() : window.openInBrowser('https://github.com/srayu2100-max/Horizon-Browser-Launched/releases') });
document.getElementById('account-btn')?.before(pill);
async function restart() { if (await ask({ title: `Update to Horizon ${update.version}`, text: 'Horizon closes and opens again in a few seconds. Save your work in Talio Enterprise first. You then sign in again.', ok: 'Restart now', cancel: 'Later' })) native.call('restart-to-update'); }
function drawUpdate() {
    if (!update) return; const u = update;
    pill.hidden = !['ready', 'manual'].includes(u.state); say(pill, u.state === 'ready' ? 'Update ready \u00b7 Restart' : `New version ${u.version}`);
    drawSettings();
}
native.on('update', (u) => { const was = update?.state; update = u; drawUpdate(); if (u.state === 'ready' && was !== 'ready' && !gate) showToast(`Horizon ${u.version} is ready. Restart to use it.`); });
// Settings: the other apps, with their versions
let lookingForApps = false;
const drawAppUpdates = () => drawSettings();
const baseRender = window.renderApps;
window.renderApps = () => { baseRender(); inLanguage(document.getElementById('apps-grid'), true); window.renderAegis(); modules?.render(); drawAppUpdates(); drawNotice(); };
const baseRenderAegis = window.renderAegis; window.renderAegis = () => { baseRenderAegis(); inLanguage(document.getElementById('aegis-page'), true); };
const baseAegis = window.openAegisFolder; window.openAegisFolder = () => { baseAegis(); lookForInternet(); };
const baseToast = window.showToast; window.showToast = (text) => baseToast(tr(String(text)));
window.checkForUpdatesManually = async () => { lookingForApps = true; drawAppUpdates(); findMacApps(true).finally(() => { lookingForApps = false; drawAppUpdates(); }); const u = await native.call('check-update'); if (u) { update = u; drawUpdate(); } };
window.applyLauncherUpdate = () => { if (update?.state === 'ready') restart(); };
window.toggleAutoUpdate = (on) => { save('settings', { ...S(), autoUpdate: !!on }); applySettings(); showToast(on ? 'Automatic updates are on' : 'Automatic updates are off'); };
window.syncLauncherUpdateUi = drawUpdate;
window.openLocalApp = async (url) => {
    if (await native.call('local-app')) return window.openInBrowser(url);
    await ask({ title: 'Talio Time Interface is not running here', text: 'It runs on the computer that is connected to your fingerprint or face scanners. Start it there, then open it from the launcher on that computer.', ok: 'OK', cancel: 'Close' });
};
async function findMacApps(check) {
    const found = await native.call('mac-apps', { check: check === true });
    if (!found) return;
    let differs = false;
    for (const a of macApps()) {
        const f = found[a.mac] || {}, next = { looked: true, installed: !!(f.installed || f.running), running: !!f.running, version: f.version || '', latestVersion: f.latest || '', bytes: f.size || 0, updateAvailable: !!f.update };
        if (f.installed && !a.installed) a.note = '';
        for (const k in next) if (a[k] !== next[k]) { a[k] = next[k]; differs = true; }
    }
    if (differs) window.renderApps();
}
native.on('apps-changed', () => { if (!gate) findMacApps(); });
window.addEventListener('focus', () => findMacApps());
window.addEventListener('online', () => { if (gate) return gateCheck(); const t = suiteTab(); if (t?.error) go(HOME, t); if (person && !person.online) showToast('The internet is back. Click your name to sign in to Talio Enterprise.'); });
window.openInBrowser = (url) => { if (shut()) return; showBrowser(); const empty = url === HOME && parked && active()?.url === 'talio://newtab' ? active() : null; if (url === HOME) unpark(); const have = (url === HOME && suiteTab()) || tabs.find(t => t.url === url); if (have) { select(have.id); if (empty) closeTab(empty.id, true); } else if (active()?.url === 'talio://newtab') go(url); else newTab(url); };
window.openBrowserSettingsModal = () => openSettings();
const baseSwitch = window.switchTab;
window.switchTab = (name) => { if (gate) return; baseSwitch(name); if (name === 'browser') { const t = active(); if (t) { for (const id of shown()) mount(byId(id)); layout(); } } else { closePopup(); if (name === 'settings') { drawSettings(); settingsInfo(); } } };

(async () => {
    const saved = KIND === 'main' ? load('session') : null, start = params.get('url');
    if (saved?.spaces?.length) { spaces = saved.spaces; spaceId = spaces.some(s => s.id === saved.spaceId) ? saved.spaceId : spaces[0].id; }
    downloads = await native.call('downloads') || [];
    setLanguage(KIND === 'main' ? load('signin')?.lang || 'en' : await native.call('language'), KIND !== 'main'); if (KIND === 'main') native.call('set-language', { lang: W.lang() });
    applySettings(); person = await native.call('person'); drawAccount();
    if (KIND !== 'main') { baseSwitch('browser'); newTab(start && isWeb(start) ? start : undefined); }
    else {
        const space = spaces.find(s => s.id === spaceId);
        if (S().startup === 'restore') restore(space.saved);
        else firstTab();
    }
    if (person) document.body.classList.remove('signed-out'); else openGate();
    for (const url of await native.call('ready') || []) fromOutside(url);
    if (person) findMacApps();
    window.talioBrowserReady = true;
})();

// ---------- the log (log.js): what is pressed in Horizon itself, with only Horizon's own words, never a name or a page ----------
if (!PRIVATE) {
    const said = (e) => { for (const w of [e.getAttribute('aria-label'), e.getAttribute('title')]) if (W.knows(w)) return w; const t = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); for (let n = t.nextNode(); n; n = t.nextNode()) { const x = (n.en || n.data).trim(); if (W.knows(x)) return x; } return ''; };
    document.addEventListener('click', (ev) => {
        const e = ev.target.closest?.('button,a,select,input,summary,[role=button],[role=menuitem],[role=tab]'); if (!e || !ev.isTrusted) return;
        const at = e.closest('[id]')?.id || '', d = e.dataset, more = [d.do, d.app, d.module, d.lang].filter(x => /^[\w-]{1,30}$/.test(x || '')).join(' ');
        native.call('log', { kind: 'CLICK', text: `${said(e) ? `"${said(e).slice(0, 60)}"` : e.tagName.toLowerCase()}${more ? ` ${more}` : ''}${at ? ` in #${at.slice(0, 40)}` : ''}` });
    }, true);
    addEventListener('error', (e) => { if (e.message) native.call('log', { kind: 'PROBLEM', text: e.message, stack: e.error?.stack }); });
    addEventListener('unhandledrejection', (e) => native.call('log', { kind: 'PROBLEM', text: e.reason?.message || String(e.reason), stack: e.reason?.stack }));
}
})();
