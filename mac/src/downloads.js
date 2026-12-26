// The downloads: the small panel in the browser and the full page. The downloading itself is in ../fast.js and ../main.js.
window.horizonDownloads = ({ h, act, add, retry, seeAll, hostOf, speed, private: hidden }) => {
    const NS = 'http://www.w3.org/2000/svg';
    const svg = (d, size, color) => { const s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path'); for (const [k, v] of [['viewBox', color ? '0 0 56 56' : '0 0 24 24'], ['width', size], ['height', size], ['aria-hidden', 'true']]) s.setAttribute(k, v);
        if (color) { const r = document.createElementNS(NS, 'rect'); for (const [k, v] of [['width', 56], ['height', 56], ['rx', 17], ['fill', color]]) r.setAttribute(k, v); s.append(r); p.setAttribute('transform', 'translate(13 13) scale(1.25)'); }
        for (const [k, v] of [['d', d], ['fill', 'none'], ['stroke', color ? '#fff' : 'currentColor'], ['stroke-width', color ? 1.8 : 2.2], ['stroke-linecap', 'round'], ['stroke-linejoin', 'round']]) p.setAttribute(k, v); s.append(p); return s; };
    const KINDS = {
        doc: ['Documents', '#b91c1c', 'M6 3H14L18 7V21H6ZM9 12H15M9 16H15', /\.(pdf|docx?|xlsx?|pptx?|odt|ods|odp|rtf|txt|csv|md|vsdx?|pages|numbers|key|epub)$/i],
        video: ['Videos', '#7c3aed', 'M4 5H20V19H4ZM10 9L15 12L10 15Z', /\.(mp4|mov|mkv|avi|webm|m4v|wmv|mpe?g)$/i],
        music: ['Music', '#ea7a12', 'M9 18V5L19 3V16M9 18a2.600 2.600 0 1 1-5.200 0a2.600 2.600 0 0 1 5.200 0M19 16a2.600 2.600 0 1 1-5.200 0a2.600 2.600 0 0 1 5.200 0', /\.(mp3|m4a|wav|flac|aac|ogg|aiff?)$/i],
        picture: ['Pictures', '#0284c7', 'M4 5H20V19H4ZM4 16L9 11L13 15L16 12L20 16M15.500 9H15.600', /\.(jpe?g|png|gif|webp|svg|heic|tiff?|bmp|psd|ai)$/i],
        app: ['Apps', '#2563eb', 'M12 3L20 7.500V16.500L12 21L4 16.500V7.500ZM4 7.500L12 12L20 7.500M12 12V21', /\.(dmg|pkg|app|exe|msi|apk|iso|img)$/i],
        zip: ['Zip files', '#b45309', 'M4 6H20V20H4ZM12 6V9M12 11V12M12 14V17', /\.(zip|rar|7z|tar|gz|tgz|bz2|xz)$/i],
        other: ['Other files', '#7a5a4c', 'M6 3H14L18 7V21H6ZM14 3V7H18', /$/]
    };
    const PAUSE = 'M9 6V18M15 6V18', PLAY = 'M8 5L19 12L8 19Z', X = 'M6 6L18 18M18 6L6 18', FOLDER = 'M3 6H9L11 8.500H21V19H3Z';
    const kindOf = (d) => Object.keys(KINDS).find(k => KINDS[k][3].test(d.name)), running = (d) => d.state === 'progressing';
    const size = (n) => n >= 1e9 ? `${(n / 1e9).toFixed(1)} GB` : n >= 1e6 ? `${(n / 1e6).toFixed(n < 1e7 ? 1 : 0)} MB` : n >= 1e3 ? `${Math.round(n / 1e3)} KB` : `${n || 0} bytes`;
    const left = (d) => { const s = d.speed > 0 && d.total ? Math.ceil((d.total - d.received) / d.speed) : 0; return !s ? '' : s < 60 ? (s === 1 ? '1 second left' : `${s} seconds left`) : s < 3600 ? (s < 90 ? '1 minute left' : `${Math.round(s / 60)} minutes left`) : s < 5400 ? '1 hour left' : `${Math.round(s / 3600)} hours left`; };
    const time = (t) => new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
    const some = (d) => d.total ? `${size(d.received)} of ${size(d.total)}` : size(d.received);
    const says = (d) => running(d) ? [some(d), d.paused ? 'Paused' : d.waiting ? 'Waiting for the internet' : d.speed ? `${size(d.speed)}/s` : '']
        : d.state === 'completed' ? [size(d.received), hostOf(d.url)] : d.state === 'later' ? [`Starts at ${time(d.at)}, if Horizon is open`] : d.state === 'cancelled' ? ['Cancelled'] : [d.saved ? some(d) : '', d.why || (d.saved ? 'Stopped' : 'Failed')];
    const line = (parts) => parts.filter(Boolean).flatMap((x, i) => i ? [' \u00b7 ', h('span', {}, x)] : [h('span', {}, x)]);
    const round = (label, d, onclick, dark) => h('button', { type: 'button', class: `dl-round${dark ? ' dark' : ''}`, 'aria-label': label, title: label, onclick }, svg(d, 20));
    const text = (label, onclick, cls = '') => h('button', { type: 'button', class: `dl-btn ${cls}`, onclick }, label);
    const all = (d) => running(d) && Array.isArray(d.parts) && d.parts.length ? d.parts : [[d.total || 1, d.received]];
    // Everything that changes many times a minute is filled in here, so buttons and the cursor stay where they are
    function live(d, view) {
        let now = d; const bar = h('div', { class: 'dl-bar', role: 'progressbar', 'aria-label': 'Downloading', 'aria-valuemin': '0', 'aria-valuemax': '100' }), what = h('small', {}), big = h('div', { class: 'dl-speed', raw: true }), rest = h('div', { class: 'dl-left' });
        const fill = (x) => {
            now = x; const parts = all(x); bar.setAttribute('aria-valuenow', String(x.total ? Math.floor(x.received / x.total * 100) : 0));
            while (bar.children.length > parts.length) bar.lastChild.remove(); while (bar.children.length < parts.length) bar.append(h('span', {}, h('i', {})));
            parts.forEach(([w, n], i) => { bar.children[i].style.flex = `${w} 1 0`; bar.children[i].firstChild.style.width = `${Math.min(100, n / w * 100)}%`; });
            what.replaceChildren(...line(view === 'big' ? [some(x)] : view === 'panel' ? [some(x), x.paused ? 'Paused' : x.waiting ? 'Waiting for the internet' : left(x)] : says(x)));
            const s = size(x.paused ? 0 : x.speed || 0).split(' '); big.replaceChildren(s[0], h('span', { raw: true }, ` ${s[1]}/s`));
            const n = parts.length > 1 ? x.parts.filter(p => p[1] < p[0]).length : 0;
            rest.replaceChildren(h('b', {}, x.paused ? 'Paused' : x.waiting ? 'Waiting for the internet' : left(x) || '\u00a0'), h('small', {}, x.waiting ? 'It goes on by itself' : n > 1 ? `Coming in ${Math.min(n, 8)} parts at the same time` : ''));
        };
        fill(d); return { fill, bar, what, big, rest };
    }
    const pauseBtn = (d, dark) => d.paused ? round('Continue', PLAY, act(d, 'resume'), dark) : round('Pause', PAUSE, act(d, 'pause'), dark);
    const buttons = (d) => running(d) ? [pauseBtn(d), round('Cancel', X, act(d, 'cancel'))]
        : [d.state === 'completed' && [text('Open', act(d, 'open')), round('Show in folder', FOLDER, act(d, 'show'))], d.state === 'later' && text('Start now', act(d, 'now')), d.state === 'interrupted' && d.saved && text('Continue', act(d, 'resume')), ['cancelled', 'interrupted'].includes(d.state) && !d.saved && text('Try again', () => retry(d)), round(d.state === 'later' ? 'Cancel' : 'Remove from list', X, act(d, 'remove'))];
    // A view redraws its buttons only when a file is added or changes state; otherwise only the numbers move
    function view(kind) {
        const el = h('div', { class: kind === 'page' ? 'dl-page' : 'dl-panel' }), numbers = new Map(); let shape = '', list = [], filter = 'all', head = null;
        const row = (d) => { const l = running(d) ? live(d, 'row') : null; if (l) numbers.set(d.id, l.fill); return h('article', { class: 'dl-row', 'data-id': d.id }, icon(d, 46), h('div', { class: 'dl-what' }, h('b', { raw: true }, d.name), l ? l.what : h('small', {}, line(says(d))), l && l.bar), buttons(d)); };
        const main = (d) => { const l = live(d, 'big'); numbers.set(d.id, l.fill); return h('section', { class: 'dl-main', 'data-id': d.id }, h('div', { class: 'dl-top' }, icon(d, 64), h('div', { class: 'dl-what' }, h('h2', { raw: true }, d.name), l.what), pauseBtn(d, true), round('Cancel', X, act(d, 'cancel'))), h('div', { class: 'dl-mid' }, l.big, l.rest), l.bar); };
        const small = (d) => { const l = running(d) ? live(d, 'panel') : null; if (l) numbers.set(d.id, l.fill); return h('div', { class: 'dl-small', 'data-id': d.id }, h('div', { class: 'dl-top' }, icon(d, 42), h('div', { class: 'dl-what' }, h('b', { raw: true }, d.name), l ? l.what : h('small', {}, line(says(d)))), running(d) ? [pauseBtn(d), d.paused && round('Cancel', X, act(d, 'cancel'))] : d.state === 'completed' ? text('Open', act(d, 'open')) : d.state === 'interrupted' && d.saved ? text('Continue', act(d, 'resume')) : d.state === 'later' ? text('Start now', act(d, 'now')) : text('Try again', () => retry(d))), l && l.bar); };
        const icon = (d, n) => { const k = KINDS[kindOf(d)]; return svg(k[2], n, k[1]); };
        function build() {
            numbers.clear();
            if (kind === 'panel') { head = h('b', { class: 'dl-sum', raw: true }); el.replaceChildren(h('div', { class: 'dl-head' }, h('h2', {}, 'Downloads'), head), ...(list.length ? list.slice(0, 4).map(small) : [h('p', { class: 'dl-none' }, 'Files you download appear here')]), text('See all downloads', seeAll, 'wide')); return; }
            const shown = list.filter(d => filter === 'all' || kindOf(d) === filter), first = shown.find(d => running(d) && !d.paused) || shown.find(running), busy = list.some(d => running(d) && !d.paused);
            const nav = [['all', 'All files', list.length], ...Object.entries(KINDS).map(([k, v]) => [k, v[0], list.filter(d => kindOf(d) === k).length]).filter(x => x[2])];
            const pace = (v, label) => h('button', { type: 'button', 'aria-pressed': String(speed.get() === v), onclick: () => { speed.set(v); shape = ''; api.sync(list); } }, label);
            el.replaceChildren(h('nav', { 'aria-label': 'Downloads' }, h('h1', {}, 'Downloads'), nav.map(([k, n, c]) => h('button', { type: 'button', class: filter === k ? 'on' : '', 'aria-current': filter === k ? 'page' : null, onclick: () => { filter = k; shape = ''; api.sync(list); } }, h('span', {}, n), h('span', { raw: true }, String(c)))),
                    !hidden && h('div', { class: 'dl-pace' }, h('h2', {}, 'Speed'), h('div', { role: 'group', 'aria-label': 'Speed' }, pace(false, 'Fastest'), pace(true, 'Leave room for others')), h('p', {}, 'Leave room keeps calls and the till quick for everyone here.'))),
                h('main', {}, h('div', { class: 'dl-tools' }, text('Add a link', add, 'main'), list.some(running) && (busy ? text('Pause all', act({}, 'pause-all')) : text('Continue all', act({}, 'resume-all'))), list.some(d => !running(d) && d.state !== 'later' && !d.saved) && text('Clear list', act({}, 'clear'))),
                    first && main(first), h('div', { class: 'dl-rows' }, shown.filter(d => d !== first).map(row)), !shown.length && h('p', { class: 'dl-none' }, 'Files you download appear here')));
        }
        const api = { el, sync(next) {
            list = next; const s = JSON.stringify([filter, list.map(d => [d.id, d.state, !!d.paused, d.name, !!d.saved && !running(d), d.why])]);
            if (s !== shape) { shape = s; build(); } else for (const d of list) numbers.get(d.id)?.(d);
            if (head) { const v = list.reduce((n, d) => n + (running(d) && !d.paused ? d.speed || 0 : 0), 0); head.textContent = v ? `${size(v)}/s` : ''; }
        } };
        return api;
    }
    return { view };
};
