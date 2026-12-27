// The Apps page after signing in: the Talio modules this person's role allows, as Talio's own start page lists them.
// One click opens a module in the browser, in the tab that is already signed in.
window.horizonModules = ({ h, tr, load, save, apps, act, open, home, person }) => {
    const M = { // key: color, drawing, plain name, Talio's own name, what it is for
        pms: ['#2563EB', 'M3 19V6M3 15H21V19M21 15V12a3 3 0 0 0-3-3H11V15M7 12.2a1.700 1.700 0 1 0 0-3.400a1.700 1.700 0 0 0 0 3.400', 'Rooms and bookings', 'PMS', 'Check in, check out, reservations'],
        erp: ['#0D9488', 'M8 5H6a2 2 0 0 0-2 2V19a2 2 0 0 0 2 2H18a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2H16M9 3H15V7H9ZM8.500 14L11 16.500L15.500 11.500', 'Tickets', 'ERP', 'Housekeeping and repairs'],
        pos: ['#DC4A26', 'M7 3V21M4 3V8a3 3 0 0 0 6 0V3M17 21V14M17 14C14.500 14 14 11 14 8.500C14 5 15.500 3 17 3Z', 'Restaurant and bar', 'POS', 'Tables, orders and payment'],
        osem: ['#DB2777', 'M4 10V14H7L15 19V5L7 10ZM18.500 9a4 4 0 0 1 0 6', 'Events and sales', 'OSEM', 'Banquets, groups and function rooms'],
        hrm: ['#7C3AED', 'M9 11a3.500 3.500 0 1 0 0-7a3.500 3.500 0 0 0 0 7M3 20a6 6 0 0 1 12 0M16 4.500a3.500 3.500 0 0 1 0 6M17.500 14.500a6 6 0 0 1 3.500 5.500', 'People', 'HRM', 'Staff, shifts and leave'],
        lms: ['#D97706', 'M2 9L12 4L22 9L12 14ZM6 11.500V16.500C9 19 15 19 18 16.500V11.500M22 9V15', 'Training', 'LMS', 'Classes and certificates'],
        careers: ['#059669', 'M3 8H21V20H3ZM9 8V5H15V8M3 13H21', 'Hiring', 'Careers', 'Open jobs and applicants'],
        finance: ['#15803D', 'M3 9L12 4L21 9ZM5 9V18M10 9V18M14 9V18M19 9V18M3 20.500H21', 'Accounts', 'Finance', 'Ledger, invoices and reports'],
        payroll: ['#0E7490', 'M3 7H19a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2ZM3 7L16 4V7M16.500 13.500H17', 'Payroll', '', 'Pay runs and payslips'],
        tax: ['#1E40AF', 'M12 4V20M7 20H17M5 7H19M5 7L2 14H8ZM19 7L16 14H22Z', 'Tax', 'TaxSSPF', 'Tax, social security, provident fund'],
        equote: ['#0284C7', 'M6 3H14L19 8V21H6ZM14 3V8H19M9 13H16M9 17H13', 'Quotations', 'E-Quoting', 'Offers, customers and invoices'],
        procurement: ['#B45309', 'M3 8L12 3.500L21 8V16.500L12 21L3 16.500ZM3 8L12 12.500L21 8M12 12.500V21', 'Buying and stock', 'Procurement', 'Orders, suppliers and stock counts'],
        ba: ['#9333EA', 'M4 20H20M7 20V12M12 20V5M17 20V9', 'Charts', 'Business Analytics', 'Sales and money at a glance'],
        pm: ['#EA580C', 'M3 4H21V20H3ZM8 8V16M12 8V13M16 8V11', 'Projects', 'Project Manager', 'Tasks and timeline'],
        paperless: ['#4F46E5', 'M4 20H20M5 16L15.500 5.500L18.500 8.500L8 19L4.500 16.500', 'Sign documents', 'Paperless', 'Forms and signatures'],
        myfiles: ['#0284C7', 'M3 7a2 2 0 0 1 2-2H9L11.500 7.500H19a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z', 'My files', '', 'Your own files in Talio'],
        ekyc: ['#0891B2', 'M4 8V4H8M16 4H20V8M20 16V20H16M8 20H4V16M9 10V10.500M15 10V10.500M9 15a4 4 0 0 0 6 0', 'Identity check', 'eKYC', 'Check who a person is'],
        tplay: ['#EA7A12', 'M9 18V5L19 3V16M9 18a2.600 2.600 0 1 1-5.200 0a2.600 2.600 0 0 1 5.200 0M19 16a2.600 2.600 0 1 1-5.200 0a2.600 2.600 0 0 1 5.200 0', 'Music', 'Pulse Controller', 'Zones and playlists'],
        tassist: ['#0E7490', 'M3 5H21V16H3ZM8 20H16M12 16V20M9 10.500L11 12.500L15 8.500', 'Remote help', 'T-Assistance', 'Help staff on their computers'],
        devsupport: ['#2563EB', 'M12 21a9 9 0 1 0 0-18a9 9 0 0 0 0 18M12 15.500a3.500 3.500 0 1 0 0-7a3.500 3.500 0 0 0 0 7M5.600 5.600L9.500 9.500M18.400 5.600L14.500 9.500M5.600 18.400L9.500 14.500M18.400 18.400L14.500 14.500', 'Get help', 'Talio Support', 'Report a problem'],
        security: ['#BE123C', 'M12 3L20 6V11.500C20 16.500 16.600 19.800 12 21.500C7.400 19.800 4 16.500 4 11.500V6ZM12 9V13M12 16V16.100', 'Users and security', 'Security', 'People, roles, hotels, businesses'],
        mail: ['#0369A1', 'M3 6H21V19H3ZM3 7L12 14L21 7', 'Mail service', 'Mail Service', 'Email that Talio sends'],
        licence: ['#0F766E', 'M8 16a4.500 4.500 0 1 0 0-9a4.500 4.500 0 0 0 0 9M12.500 11.500H21V15.500M17 11.500V14.500', 'Licences', 'Licensing Portal', 'Customers and their plans']
    };
    const TILL = 'M5 11H19L21 20H3ZM7 11V7H13V11M10 7V4M7 4H13M8 14.500H8.100M12 14.500H12.100M16 14.500H16.100M9 17.500H15';
    const ORDER = { hotel: ['pms', 'pos', 'erp', 'osem', 'hrm', 'lms', 'paperless'], business: ['pos', 'procurement', 'equote', 'finance', 'payroll', 'hrm', 'erp', 'pm', 'ba', 'lms'] };
    const GROUPS = [['Hotel work', 'Daily work', ['pms', 'pos', 'erp', 'osem', 'paperless', 'myfiles', 'equote', 'pm']], ['People', 'People', ['hrm', 'lms', 'careers', 'ekyc', 'tplay']], ['Money and supply', 'Money and supply', ['finance', 'payroll', 'tax', 'procurement', 'ba']]];
    const HIDDEN = ['secureoffice']; // Aegis has its own place under Other apps
    const NS = 'http://www.w3.org/2000/svg';
    const draw = (d, size, box) => { // box: the color of the square behind the drawing
        const s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path'); s.setAttribute('width', size); s.setAttribute('height', size); s.setAttribute('aria-hidden', 'true'); s.setAttribute('viewBox', box ? '0 0 56 56' : '0 0 24 24');
        if (box) { const r = document.createElementNS(NS, 'rect'); for (const [k, v] of [['width', 56], ['height', 56], ['rx', 17], ['fill', box]]) r.setAttribute(k, v); s.append(r); p.setAttribute('transform', 'translate(13 13) scale(1.25)'); }
        for (const [k, v] of [['d', d], ['fill', 'none'], ['stroke', box ? '#fff' : 'currentColor'], ['stroke-width', box ? 1.8 : 1.6], ['stroke-linecap', 'round'], ['stroke-linejoin', 'round']]) p.setAttribute(k, v);
        s.append(p); return s;
    };
    const scene = (box) => { const s = document.querySelector('.ap-suite > svg').cloneNode(true); s.setAttribute('viewBox', box); return s; };

    let data = null, waiting = 0, kind = 'hotel', place = '', query = '';
    let all = false; // every page of every module is shown
    const own = (x) => !!x && x.user === person()?.user;
    // What is known about this person: from this sign-in, or else from the last one (kept on this Mac)
    const known = () => own(data) ? data : own(load('modules')) ? load('modules') : null;
    const chief = (d) => d.central && (d.lists.admin || []).includes('security');
    const listOf = (d) => d.central ? kind : d.lists.business && !d.lists.hotel ? 'business' : 'hotel';
    const info = (key, d = known(), t = null) => {
        const biz = d && listOf(d) === 'business', m = M[key];
        if (!m) return { key, color: '#7A2A1D', d: 'M5 5H10V10H5ZM14 5H19V10H14ZM5 14H10V19H5ZM14 14H19V19H14Z', name: t?.name || key, talio: '', what: t?.what || '', raw: true }; // a module that is newer than this Horizon
        const x = { key, color: m[0], d: m[1], name: m[2], talio: m[3], what: m[4] };
        if (key === 'pos' && biz) Object.assign(x, { d: TILL, name: 'Till', what: 'Sell, take payment, close the day' });
        if (key === 'erp' && biz) Object.assign(x, { name: 'Service desk', what: 'Tickets between departments' });
        if (key === 'hrm' && d?.central) x.name = 'Staff';
        if (key === 'hrm' && d?.staff) Object.assign(x, { name: 'My work', what: 'Shifts, leave and payslips' });
        return x;
    };
    const tilesOf = (d) => {
        const k = listOf(d), order = ORDER[k], at = (x) => { const i = order.indexOf(x.key); return i < 0 ? 99 : i; };
        const all = (d.lists[k]?.tiles || []).filter(t => !HIDDEN.includes(t.key)).map(t => info(t.key, d, t));
        return all.map((x, i) => [x, i]).sort((a, b) => at(a[0]) - at(b[0]) || a[1] - b[1]).map(a => a[0]);
    };
    const words = (x) => [x.name, x.talio, x.what, x.raw ? '' : tr(x.name), x.raw ? '' : tr(x.what)].join(' ').toLowerCase();
    const has = (d, key) => [d.lists.hotel, d.lists.business].some(l => l?.tiles.some(t => t.key === key));
    // Aegis is for everyone, and a Developer sees them all. For anybody else the others are for the hotels and companies that have a licence for them; Talio's start page tells which
    // (d.desk: company -> its apps). An older start page does not: then Pulse and Nova follow their modules, and the others stay away.
    const LICENCE = { mesh: 'netconfig', pulse: 'tplay', nova: 'tassist', chrono: 'time' };
    const licensed = (a, d) => {
        if (a.id === 'aegis' || d && chief(d)) return true; // a Developer runs Talio itself and sees every app, whatever is licensed
        const key = LICENCE[a.id]; if (!d || !key) return false;
        if (!d.desk) return has(d, key);
        const names = d.central ? d.lists[kind]?.places || [] : [], at = d.central && place ? [place] : names.length ? names : Object.keys(d.desk); return at.some(n => (d.desk[n] || []).includes(key));
    };
    const otherApps = (d) => apps.filter(a => a.id !== 'talio-suite' && licensed(a, d));
    const start = (x, d, page) => open({ page, key: x.key, name: x.raw ? x.name : tr(x.name), color: x.color, icon: draw(x.d, 104, x.color), kind: listOf(d), place: d.central ? place : undefined });

    // Every page of every module, as Talio itself lists them for this person (null: this Talio does not tell yet)
    const pagesOf = (d) => {
        const at = d?.lists[listOf(d)], book = at?.pages; if (!book) return [];
        const keys = [...tilesOf(d).map(x => x.key), ...(d.central ? d.lists.admin || [] : [])].filter((k, i, all) => all.indexOf(k) === i);
        return keys.map(k => info(k, d, at.tiles.find(t => t.key === k))).filter(x => book[x.key]?.length).map(x => ({ x, pages: book[x.key].map(([key, name, part, what, en]) => ({ key, name, part, what, en })) }));
    };
    const findPages = (d, q, max) => { // names first, then what a page is for
        const w = q.toLowerCase().split(/\s+/).filter(Boolean), out = []; if (!w.length || q.trim().length < 2) return out;
        for (const { x, pages } of pagesOf(d)) for (const p of pages) {
            const name = `${p.name} ${p.en}`.toLowerCase(), all = `${name} ${p.part} ${p.what} ${words(x)}`.toLowerCase(); if (!w.every(t => all.includes(t))) continue;
            out.push({ x, p, n: name.startsWith(w[0]) ? 0 : w.every(t => name.includes(t)) ? 1 : 2 });
        }
        return out.sort((a, b) => a.n - b.n).slice(0, max);
    };
    const pageLine = ({ x, p }, d) => h('button', { type: 'button', class: 'mo-line', 'data-page': `${x.key}:${p.key}`, title: p.what, raw: true, onclick: () => start(x, d, p) }, draw(x.d, 36, x.color), h('span', {}, h('span', { class: 'mo-name', raw: true }, p.name), h('small', { raw: true }, [x.raw ? x.name : tr(x.name), p.part].filter(Boolean).join(' \u203a '))));
    const text = (x, cls, v) => h('span', { class: cls, raw: x.raw }, v);
    const tile = (x, d) => h('button', { type: 'button', class: 'mo-tile', 'data-module': x.key, onclick: () => start(x, d) }, h('span', { class: 'mo-row' }, draw(x.d, 50, x.color), h('small', { raw: true }, x.talio)), h('span', {}, text(x, 'mo-name', x.name), text(x, 'mo-what', x.what)));
    const big = (x, d, last) => h('button', { type: 'button', class: 'mo-first', 'data-module': x.key, style: { background: x.color }, onclick: () => start(x, d) }, h('span', { class: 'mo-ghost' }, draw(x.d, 300)), h('span', { class: 'mo-row' }, draw(x.d, 58), h('span', {}, last ? 'You used this last' : 'Start here')),
        h('span', {}, text(x, 'mo-name', x.name), text(x, 'mo-what', x.what), h('span', { class: 'mo-go' }, 'Open', draw('M5 12H19M13 6L19 12L13 18', 22))));
    const line = (x, d) => h('button', { type: 'button', class: 'mo-line', 'data-module': x.key, onclick: () => start(x, d) }, draw(x.d, 42, x.color), h('span', {}, text(x, 'mo-name', x.name), h('small', { raw: !!x.talio || x.raw }, x.talio || x.what)));
    const dark = (x, d) => h('button', { type: 'button', class: 'mo-dark', 'data-module': x.key, onclick: () => start(x, d) }, draw(x.d, 54, x.color), h('span', {}, text(x, 'mo-name', x.name), text(x, 'mo-what', x.what)), draw('M5 12H19M13 6L19 12L13 18', 22));
    const pill = (a) => {
        const name = a.prefix + a.suffix, fresh = a.isFolder ? (a.children || []).filter(c => c.updateAvailable && !c.busy).length : 0, state = a.busy ? `${a.busy.percent}%` : fresh ? (fresh === 1 ? '1 update' : `${fresh} updates`) : a.updateAvailable ? 'Update' : a.installed || a.isFolder ? '' : 'Get', icon = document.createElement('i'); icon.innerHTML = window.getArtIcon(a.artType, 36);
        return h('button', { type: 'button', class: `mo-app${(a.updateAvailable || fresh) && !a.busy ? ' new' : ''}`, 'data-app': a.id, title: a.busy ? 'Cancel' : a.description, onclick: () => a.busy ? window.cancelMacApp(a.mac) : act(a.id) }, icon, h('span', { raw: true }, name), state && h('b', {}, state));
    };
    const others = (d, q) => { const list = otherApps(d).filter(a => !q || `${a.prefix}${a.suffix} ${a.description} ${(a.children || []).map(c => `${c.name} ${c.key}`).join(' ')}`.toLowerCase().includes(q)), notes = list.filter(a => a.note);
        return [(list.length > 0 || !q) && h('div', { class: 'mo-others' }, h('h2', {}, 'Other apps'), list.map(pill), !q && h('button', { type: 'button', class: 'mo-app plain', onclick: home }, 'Talio start page')), notes.map(a => h('p', { class: 'ap-note', role: 'status' }, a.note))]; };

    const everything = (d) => h('div', { class: 'mo-all' }, pagesOf(d).map(({ x, pages }) => h('section', { class: 'mo-group', 'data-all': x.key },
        h('button', { type: 'button', class: 'mo-line head', onclick: () => start(x, d) }, draw(x.d, 42, x.color), h('span', {}, text(x, 'mo-name', x.name), h('small', {}, pages.length === 1 ? '1 page' : `${pages.length} pages`))),
        h('div', { class: 'mo-links' }, pages.map((p, i) => [p.part && p.part !== pages[i - 1]?.part && h('h3', { raw: true }, p.part), h('button', { type: 'button', 'data-page': `${x.key}:${p.key}`, title: p.what, raw: true, onclick: () => start(x, d, p) }, p.name)])))));

    const body = (d) => {
        if (all && !query.trim()) return [everything(d)];
        const q = query.trim().toLowerCase(), tiles = tilesOf(d), admin = d.central ? (d.lists.admin || []).map(k => info(k, d)) : [];
        if (q) {
            const hit = [...admin, ...tiles].filter((x, i, all) => words(x).includes(q) && all.findIndex(y => y.key === x.key) === i), rest = others(d, q), found = findPages(d, q, 24);
            return [hit.length > 0 && h('div', { class: 'mo-grid' }, hit.map(x => tile(x, d))), found.length > 0 && h('section', { class: 'mo-group mo-found' }, h('h2', {}, 'Pages'), h('div', { class: 'mo-pages' }, found.map(f => pageLine(f, d)))), ...rest, !hit.length && !found.length && !rest[0] && h('p', { class: 'mo-none' }, 'Nothing here has that name.')];
        }
        if (d.central) {
            const left = tiles.filter(x => !GROUPS.some(g => g[2].includes(x.key))), help = admin.find(x => x.key === 'devsupport');
            if (help) left.push(help);
            const biz = kind === 'business', groups = GROUPS.map((g, i) => [g[biz ? 1 : 0], [...g[2].map(k => tiles.find(x => x.key === k)).filter(Boolean), ...(i === 2 ? left : [])]]).filter(g => g[1].length);
            return [h('div', { class: 'mo-grid three' }, admin.filter(x => x !== help).map(x => dark(x, d))),
                tiles.length ? h('div', { class: 'mo-grid three' }, groups.map(([name, list]) => h('section', { class: 'mo-group' }, h('h2', {}, name), list.map(x => line(x, d))))) : h('p', { class: 'mo-none' }, 'There is no company here yet. Add the first one in Users and security.'), ...others(d)];
        }
        const used = load('lastModule'), first = tiles.find(x => x.key === used) || tiles[0];
        return [first ? h('div', { class: 'mo-grid' }, big(first, d, first.key === used), tiles.filter(x => x !== first).map(x => tile(x, d))) : h('p', { class: 'mo-none' }, 'Your role does not open any module yet. Ask your administrator.'), ...others(d)];
    };

    const page = h('div', { id: 'modules', hidden: true }), box = h('div', { class: 'mo-body' });
    const old = document.querySelector('#view-apps .ap'); old.before(page);
    const redrawBody = (d) => box.replaceChildren(...body(d).flat(9).filter(Boolean));
    let input = null;
    const inside = document.getElementById('aegis-page'); if (inside) new MutationObserver(() => render()).observe(inside, { attributes: true, attributeFilter: ['hidden'] });
    function render() {
        const p = person(), d = p && known(), wait = p?.online && !d && waiting > Date.now();
        if (inside && !inside.hidden) { page.hidden = old.hidden = true; return; } // an app's own page is open inside Apps
        page.hidden = !d && !wait; old.hidden = !!(d || wait);
        if (page.hidden) return;
        const hour = new Date().getHours(), first = p.name.trim().split(/\s+/)[0], typing = document.activeElement === input && input ? [input.selectionStart, input.selectionEnd] : null;
        const hello = `${hour < 5 ? 'Good night' : hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'}, ${first}`;
        if (wait) { page.replaceChildren(h('div', { class: 'mo-band' }, scene('0 262 1280 330')), h('div', { class: 'mo-top' }, h('div', {}, h('h1', {}, hello), h('p', { role: 'status' }, 'Getting your modules...')))); return; }
        if (d.central && !d.lists[kind]) kind = kind === 'hotel' ? 'business' : 'hotel';
        const names = d.lists[kind]?.places || []; if (place && !names.includes(place)) place = '';
        input = h('input', { id: 'module-search', type: 'search', placeholder: 'Find a module, page or app', 'aria-label': 'Find a module, page or app', oninput: (e) => { query = e.target.value; redrawBody(d); }, onkeydown: (e) => { if (e.key === 'Enter') box.querySelector('[data-module], [data-page], [data-app]')?.click(); if (e.key === 'Escape') { query = input.value = ''; redrawBody(d); } } }); input.value = query;
        const find = h('label', { class: 'ap-find' }, draw('M11 18a7 7 0 1 0 0-14a7 7 0 0 0 0 14M16.500 16.500L21 21', 18), input);
        const total = pagesOf(d).reduce((n, m) => n + m.pages.length, 0); if (!total) all = false;
        const every = total > 0 && h('button', { type: 'button', id: 'module-all', class: 'mo-every', 'aria-pressed': String(all), onclick: () => { all = !all; query = ''; render(); } }, all ? 'My modules' : 'All pages');
        const to = (k) => { kind = k; place = ''; save('moduleKind', k); render(); };
        const where = d.central && h('div', { class: 'mo-where' }, h('div', { class: 'mo-switch', role: 'group', 'aria-label': 'Show' }, [['hotel', 'Hotels'], ['business', 'Businesses']].map(([k, n]) => h('button', { type: 'button', 'aria-pressed': String(kind === k), onclick: () => to(k) }, n))),
            names.length > 0 && h('select', { id: 'module-place', 'aria-label': 'Property', onchange: (e) => { place = e.target.value; redrawBody(d); } }, h('option', { value: '' }, kind === 'business' ? 'All businesses' : 'All hotels'), names.map(n => h('option', { value: n, raw: true, selected: n === place }, n))));
        page.replaceChildren(h('div', { class: 'mo-band' }, scene('0 262 1280 330')), h('div', { class: 'mo-top' }, h('div', {}, h('h1', {}, hello), chief(d) ? h('p', {}, 'All hotels and businesses \u00b7 Developer') : h('p', { raw: true }, d.title)), h('div', { class: 'mo-tools' }, where, every, find)),
            ...(p.online ? [] : [h('p', { class: 'mo-offline', role: 'status' }, 'There is no internet. The modules open again when it is back.')]), box);
        redrawBody(d);
        if (typing) { input.focus(); input.setSelectionRange(...typing); }
    }
    return {
        render, info, mayShow: (a) => licensed(a, person() && known()),
        signedIn() { data = own(data) ? data : null; kind = load('moduleKind') === 'business' ? 'business' : 'hotel'; place = query = ''; all = false; waiting = Date.now() + 8000; setTimeout(render, 8100); if (own(data)) save('modules', data); render(); },
        update(m) {
            const before = JSON.stringify(data && { ...data, at: '' }); data = m;
            if (own(m)) { if (m.at && !['security', 'mail', 'licence'].includes(m.at) && load('lastModule') !== m.at) { save('lastModule', m.at); if (!m.central) render(); } if (JSON.stringify({ ...m, at: '' }) !== before) { save('modules', m); render(); } }
        },
        waiting: () => own(data) ? data.waiting || 0 : 0,
        pages: (q, max) => { const d = person()?.online && known(); return d ? findPages(d, q, max).map(f => ({ title: f.p.name, where: [f.x.raw ? f.x.name : tr(f.x.name), f.p.part].filter(Boolean).join(' \u203a '), open: () => start(f.x, d, f.p) })) : []; },
        title: () => { const d = known(); return !d ? '' : chief(d) ? tr('All hotels and businesses \u00b7 Developer') : d.title; }, ready: () => !!known(), at: () => own(data) ? data.at : '',
        cover: (m) => h('div', { class: 'mo-open' }, scene('0 60 1280 800'), h('div', { role: 'status' }, m.icon, h('h1', {}, `Opening ${m.name}`), h('p', {}, `You are already signed in, ${person()?.name.trim().split(/\s+/)[0] || ''}.`), h('i', { style: { color: m.color } })))
    };
};
