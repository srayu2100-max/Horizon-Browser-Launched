// Horizon's own sign-in page. Talio Enterprise's sign-in runs behind it and does all the checking (password, codes,
// locked accounts, first passwords, the activity log); this page shows it and never decides who may come in.
window.horizonSignIn = ({ h, language, native, load, save, reveal, recheck }) => {
    const LANGS = [['en', 'English'], ['la', 'ລາວ'], ['th', 'ไทย'], ['fr', 'Français'], ['zh', '中文']];
    const WORDS = { // en, Lao, Thai, French, Chinese. Most are Talio Enterprise's own translations.
        signin: ['Sign in', 'ເຂົ້າລະບົບ', 'เข้าระบบ', 'Se connecter', '登录'],
        use: ['Use your Talio username or work email.', 'ໃຊ້ຊື່ຜູ້ໃຊ້ Talio ຫຼື ອີເມວບ່ອນເຮັດວຽກ.', 'ใช้ชื่อผู้ใช้ Talio หรืออีเมลที่ทำงาน', 'Utilisez votre nom d\'utilisateur Talio ou votre e-mail professionnel.', '使用您的 Talio 用户名或工作邮箱。'],
        user: ['Username or work email', 'ຊື່ຜູ້ໃຊ້ ຫຼື ອີເມວບ່ອນເຮັດວຽກ', 'ชื่อผู้ใช้หรืออีเมลที่ทำงาน', 'Nom d\'utilisateur ou e-mail professionnel', '用户名或工作邮箱'],
        pass: ['Password', 'ລະຫັດຜ່ານ', 'รหัสผ่าน', 'Mot de passe', '密码'],
        show: ['Show password', 'ສະແດງລະຫັດຜ່ານ', 'แสดงรหัสผ่าน', 'Afficher le mot de passe', '显示密码'],
        remember: ['Remember my username', 'ຈື່ຊື່ຜູ້ໃຊ້ຂອງຂ້ອຍ', 'จำชื่อผู้ใช้ของฉัน', 'Mémoriser mon nom d\'utilisateur', '记住我的用户名'],
        forgot: ['Forgot password?', 'ລືມລະຫັດຜ່ານ?', 'ลืมรหัสผ่าน?', 'Mot de passe oublié ?', '忘记密码？'],
        other: ['Other ways to sign in', 'ວິທີເຂົ້າລະບົບອື່ນ', 'วิธีเข้าระบบอื่น', 'Autres façons de se connecter', '其他登录方式'],
        busy: ['Signing in...', 'ກຳລັງເຂົ້າລະບົບ...', 'กำลังเข้าระบบ...', 'Connexion...', '正在登录...'],
        checking: ['Checking...', 'ກຳລັງກວດສອບ...', 'กำลังตรวจสอบ...', 'Vérification...', '正在检查...'],
        morning: ['Good morning', 'ສະບາຍດີຕອນເຊົ້າ', 'สวัสดีตอนเช้า', 'Bonjour', '早上好'], afternoon: ['Good afternoon', 'ສະບາຍດີຕອນບ່າຍ', 'สวัสดีตอนบ่าย', 'Bon après-midi', '下午好'], evening: ['Good evening', 'ສະບາຍດີຕອນແລງ', 'สวัสดีตอนเย็น', 'Bonsoir', '晚上好'],
        sub: ['Sign in to open your apps, your browser and your company data.', 'ເຂົ້າລະບົບເພື່ອເປີດແອັບ, ບຣາວເຊີ ແລະ ຂໍ້ມູນບໍລິສັດຂອງທ່ານ.', 'เข้าระบบเพื่อเปิดแอป เบราว์เซอร์ และข้อมูลบริษัทของคุณ', 'Connectez-vous pour ouvrir vos applications, votre navigateur et les données de votre entreprise.', '登录后即可打开您的应用、浏览器和公司数据。'],
        step: ['One more step', 'ອີກໜຶ່ງຂັ້ນຕອນ', 'อีกหนึ่งขั้นตอน', 'Encore une étape', '还差一步'], enter: ['Enter your code', 'ໃສ່ລະຫັດຂອງທ່ານ', 'ใส่รหัสของคุณ', 'Saisissez votre code', '输入验证码'],
        safe: ['The code keeps your company data safe, even if someone knows your password.', 'ລະຫັດນີ້ຊ່ວຍປົກປ້ອງຂໍ້ມູນບໍລິສັດ ເຖິງວ່າມີຄົນຮູ້ລະຫັດຜ່ານຂອງທ່ານ.', 'รหัสนี้ช่วยปกป้องข้อมูลบริษัท แม้มีคนรู้รหัสผ่านของคุณ', 'Le code protège les données de votre entreprise, même si quelqu\'un connaît votre mot de passe.', '即使有人知道您的密码，验证码也能保护公司数据。'],
        code: ['6-digit code', 'ລະຫັດ 6 ຕົວເລກ', 'รหัส 6 หลัก', 'Code à 6 chiffres', '6 位验证码'], next: ['Continue', 'ສືບຕໍ່', 'ดำเนินการต่อ', 'Continuer', '继续'], again: ['Send a new code', 'ສົ່ງລະຫັດໃໝ່', 'ส่งรหัสใหม่', 'Envoyer un nouveau code', '发送新验证码'], byMail: ['Email me a code', 'ສົ່ງລະຫັດທາງອີເມວ', 'ส่งรหัสทางอีเมล', 'M\'envoyer un code par e-mail', '通过邮件发送验证码'],
        back: ['Back to sign in', 'ກັບໄປໜ້າເຂົ້າລະບົບ', 'กลับไปหน้าเข้าระบบ', 'Retour à la connexion', '返回登录'],
        none: ['No internet', 'ບໍ່ມີອິນເຕີເນັດ', 'ไม่มีอินเทอร์เน็ต', 'Pas d\'internet', '没有网络'], still: ['You can still sign in with the same username and password.', 'ທ່ານຍັງເຂົ້າລະບົບໄດ້ດ້ວຍຊື່ຜູ້ໃຊ້ ແລະ ລະຫັດຜ່ານເດີມ.', 'คุณยังเข้าระบบได้ด้วยชื่อผู้ใช้และรหัสผ่านเดิม', 'Vous pouvez toujours vous connecter avec les mêmes identifiants.', '您仍可使用相同的用户名和密码登录。'],
        works: ['Your apps on this Mac still work. HR, payroll and company data open again when the internet is back.', 'ແອັບໃນເຄື່ອງນີ້ຍັງໃຊ້ໄດ້. ຂໍ້ມູນ HR, ເງິນເດືອນ ແລະ ບໍລິສັດຈະເປີດໄດ້ເມື່ອມີອິນເຕີເນັດ.', 'แอปในเครื่องนี้ยังใช้ได้ ข้อมูล HR เงินเดือน และบริษัทจะเปิดได้เมื่อมีอินเทอร์เน็ต', 'Vos applications sur ce Mac fonctionnent toujours. Les données RH, paie et entreprise reviendront avec internet.', '此 Mac 上的应用仍可使用。恢复网络后即可打开人事、薪资和公司数据。'],
        offline: ['Sign in offline', 'ເຂົ້າລະບົບແບບອອບລາຍ', 'เข้าระบบแบบออฟไลน์', 'Se connecter hors ligne', '离线登录'], retry: ['Try the internet again', 'ລອງອິນເຕີເນັດອີກຄັ້ງ', 'ลองอินเทอร์เน็ตอีกครั้ง', 'Réessayer la connexion internet', '重新连接网络'],
        first: ['The first sign-in on this Mac needs internet. After that, you can sign in without it.', 'ການເຂົ້າລະບົບຄັ້ງທຳອິດໃນເຄື່ອງນີ້ຕ້ອງມີອິນເຕີເນັດ. ຫຼັງຈາກນັ້ນ ສາມາດເຂົ້າໄດ້ໂດຍບໍ່ມີອິນເຕີເນັດ.', 'การเข้าระบบครั้งแรกในเครื่องนี้ต้องใช้อินเทอร์เน็ต หลังจากนั้นเข้าได้โดยไม่ต้องใช้', 'La première connexion sur ce Mac nécessite internet. Ensuite, vous pourrez vous connecter sans.', '在此 Mac 上首次登录需要网络，之后可离线登录。'],
        wrong: ['Wrong username, email or password.', 'ຊື່ຜູ້ໃຊ້, ອີເມວ ຫຼື ລະຫັດຜ່ານບໍ່ຖືກຕ້ອງ.', 'ชื่อผู้ใช้ อีเมล หรือรหัสผ่านไม่ถูกต้อง', 'Nom d\'utilisateur, e-mail ou mot de passe incorrect.', '用户名、邮箱或密码错误。'],
        wrongOff: ['Wrong username or password, or this person has not signed in on this Mac with internet in the last 7 days.', 'ຊື່ຜູ້ໃຊ້ ຫຼື ລະຫັດຜ່ານບໍ່ຖືກຕ້ອງ ຫຼື ບໍ່ໄດ້ເຂົ້າລະບົບດ້ວຍອິນເຕີເນັດໃນເຄື່ອງນີ້ໃນ 7 ວັນຜ່ານມາ.', 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง หรือไม่ได้เข้าระบบแบบมีอินเทอร์เน็ตในเครื่องนี้ภายใน 7 วัน', 'Identifiants incorrects, ou aucune connexion avec internet sur ce Mac depuis 7 jours.', '用户名或密码错误，或此人最近 7 天未在此 Mac 上联网登录。'],
        many: ['Too many wrong tries. Try again in {n} minutes.', 'ລອງຜິດຫຼາຍເກີນໄປ. ລອງໃໝ່ໃນ {n} ນາທີ.', 'ลองผิดหลายครั้งเกินไป ลองใหม่ใน {n} นาที', 'Trop d\'essais. Réessayez dans {n} minutes.', '错误次数过多，请在 {n} 分钟后重试。'], slow: ['Talio is taking too long to answer. Try again.', 'Talio ຕອບຊ້າເກີນໄປ. ກະລຸນາລອງອີກຄັ້ງ.', 'Talio ตอบช้าเกินไป โปรดลองอีกครั้ง', 'Talio met trop de temps à répondre. Réessayez.', 'Talio 响应时间过长，请重试。'],
        language: ['Language', 'ພາສາ', 'ภาษา', 'Langue', '语言']
    };
    let kept = load('signin') || {}, lang = LANGS.some(l => l[0] === kept.lang) ? kept.lang : 'en';
    const w = (key, n) => window.horizonWords.here(WORDS[key][LANGS.findIndex(l => l[0] === lang)]).replace('{n}', n);
    const keep = (next) => save('signin', kept = { ...kept, ...next });
    let mode = 'signin', error = '', busy = false, info = {}, typed = { user: kept.user || '', pass: '', code: '' }, timer = null, sent = false;
    const page = h('div', { class: 'hz-login' });
    const send = (what) => native.call('suite-do', what);
    const field = (key, id, type, extra) => h('div', { class: 'fld' }, h('label', { for: id }, w(key)), h('div', {}, h('input', { id, type, value: typed[id === 'hz-user' ? 'user' : 'pass'], autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', maxlength: id === 'hz-user' ? '40' : '60', oninput: (e) => { typed[id === 'hz-user' ? 'user' : 'pass'] = e.target.value; } }), extra));
    const link = (key, onclick) => h('button', { type: 'button', class: 'lnk', onclick }, w(key));
    const eye = () => h('button', { type: 'button', class: 'eye', title: w('show'), 'aria-label': w('show'), onclick: (e) => { const i = e.currentTarget.parentNode.querySelector('input'); i.type = i.type === 'password' ? 'text' : 'password'; } }, h('i'));
    const alertBox = () => error && h('p', { role: 'alert' }, error === 'Wrong username, email or password.' ? w('wrong') : error);
    const main = (key, busyKey) => h('button', { type: 'submit', class: 'go', disabled: busy }, busy ? w(busyKey) : w(key));

    async function submit(e) {
        e.preventDefault(); if (busy) return;
        typed.user = typed.user.trim(); if (!typed.user || !typed.pass) return page.querySelector(typed.user ? '#hz-pass' : '#hz-user').focus();
        busy = true; error = ''; draw();
        if (mode === 'offline') {
            const r = await native.call('offline-sign-in', { username: typed.user, password: typed.pass }); busy = false;
            if (r?.ok) { typed.pass = ''; return; }
            typed.pass = ''; error = r?.minutes ? w('many', r.minutes) : w('wrongOff'); return draw('#hz-pass');
        }
        keep({ user: kept.forget ? '' : typed.user }); sent = true;
        const ok = await send({ action: 'signin', username: typed.user, password: typed.pass, door: kept.doors?.[typed.user.toLowerCase()] === 'central' ? 'central' : 'property', lang });
        clearTimeout(timer); timer = setTimeout(async () => { if (!busy) return; busy = false; sent = false; error = w('slow'); draw(); check(); }, 45000);
        if (!ok) { busy = false; sent = false; await check(); if (mode === 'signin') { error = w('slow'); draw(); } }
    }
    function draw(focus) {
        const now = new Date().getHours(), night = now < 5 || now >= 18; page.className = `hz-login${night ? ' night' : ''}`; page.lang = { la: 'lo', zh: 'zh-CN' }[lang] || lang;
        const hello = w(now < 5 || now >= 18 ? 'evening' : now < 12 ? 'morning' : 'afternoon');
        const check1 = () => h('label', { class: 'rem' }, h('input', { type: 'checkbox', checked: !kept.forget, onchange: (e) => keep(e.target.checked ? { forget: false } : { forget: true, user: '' }) }), w('remember'));
        const box = mode === 'code' ? h('form', { class: 'box', onsubmit: (e) => { e.preventDefault(); const code = typed.code.replace(/\D/g, ''); if (busy || code.length !== 6) return; busy = true; error = ''; draw(); send({ action: 'code', code }); } },
            h('h2', {}, w('enter')), h('p', {}, info.text || ''), info.why && h('p', { class: 'why' }, info.why), h('div', { class: 'digits' }, h('input', { id: 'hz-code', inputmode: 'numeric', maxlength: '6', autocomplete: 'one-time-code', 'aria-label': w('code'), value: typed.code, oninput: (e) => { typed.code = e.target.value = e.target.value.replace(/\D/g, '').slice(0, 6); cells(); } }), Array.from({ length: 6 }, () => h('span', { 'aria-hidden': 'true' }))),
            alertBox(), main('next', 'checking'), h('div', { class: 'two' }, link(info.by === 'app' ? 'byMail' : 'again', () => { typed.code = ''; error = ''; send({ action: 'mail' }); draw('#hz-code'); }), link('back', () => { mode = 'signin'; busy = false; error = ''; typed.code = typed.pass = ''; sent = false; send({ action: 'back' }); draw('#hz-pass'); })), info.by === 'app' && link('other', () => reveal(true)))
            : mode === 'first' ? h('div', { class: 'box' }, h('h2', {}, w('none')), h('p', {}, w('first')), h('button', { type: 'button', class: 'go', onclick: recheck }, w('retry')))
            : h('form', { class: 'box', onsubmit: submit }, h('h2', {}, w(mode === 'offline' ? 'none' : 'signin')), h('p', {}, w(mode === 'offline' ? 'still' : 'use')), alertBox(), field('user', 'hz-user', 'text'), field('pass', 'hz-pass', 'password', eye()),
                mode === 'offline' ? [main('offline', 'busy'), link('retry', recheck)] : [h('div', { class: 'two' }, check1(), link('forgot', () => { send({ action: 'forgot' }); reveal(true); })), main('signin', 'busy'), link('other', () => reveal(true))]);
        page.replaceChildren(h('header', {}, h('b', {}, h('div', { class: 'logo' }), 'Horizon Browser'), h('nav', { 'aria-label': w('language') }, LANGS.map(([id, name]) => h('button', { type: 'button', lang: id === 'la' ? 'lo' : id, 'aria-pressed': String(id === lang), onclick: () => { lang = id; keep({ lang }); language(lang); error = ''; if (!busy && mode === 'signin') send({ action: 'lang', lang }); draw(); } }, name)))),
            h('div', { class: 'mid' }, h('div', { class: 'say' }, h('h1', {}, mode === 'code' ? w('step') : hello), h('p', {}, w(mode === 'code' ? 'safe' : mode === 'offline' || mode === 'first' ? 'works' : 'sub'))), box));
        if (mode === 'code') cells();
        const at = focus || (mode === 'code' ? '#hz-code' : typed.user ? '#hz-pass' : '#hz-user'); if (!busy) page.querySelector(at)?.focus();
    }
    function cells() { const all = page.querySelectorAll('.digits span'); all.forEach((s, i) => { s.textContent = typed.code[i] || ''; s.classList.toggle('on', i === Math.min(typed.code.length, 5)); }); }
    async function check() { // is there internet?
        const a = await native.call('account'); if (!a || !page.isConnected) return;
        const next = a.online ? (mode === 'code' ? 'code' : 'signin') : a.ready ? 'offline' : 'first';
        if (next !== mode) { mode = next; busy = false; error = ''; draw(); }
        return a.online;
    }
    function state(s) { // what Talio Enterprise's sign-in shows now
        if (s.state === 'in') { clearTimeout(timer); return; }
        if (s.state === 'page') { clearTimeout(timer); busy = false; typed.pass = ''; return reveal(false); }
        if (s.state === 'code') { clearTimeout(timer); const first = mode !== 'code'; mode = 'code'; const was = busy; busy = !!s.busy; info = s; typed.pass = ''; if (s.error && s.error !== error) typed.code = ''; error = s.error || ''; if (first || was !== busy || s.text !== page.querySelector('.box p')?.textContent || error) draw('#hz-code'); return; }
        if (s.state === 'form' && sent && !s.busy && s.error) { clearTimeout(timer); sent = busy = false; mode = 'signin'; typed.pass = typed.code = ''; error = s.error; draw('#hz-pass'); }
    }
    draw(); check();
    // The internet can come back by itself, and Horizon can be ready before the Wi-Fi is
    const again = setInterval(() => { if (!page.isConnected) return void (page.wasThere && clearInterval(again)); page.wasThere = true; if ((mode === 'offline' || mode === 'first') && !busy) recheck(); }, 4000);
    return { page, state, check, redraw: () => draw() };
};
