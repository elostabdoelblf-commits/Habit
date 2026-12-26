/* ===== Habit Mentality Pro =====
   قفل الميزات الاحترافية (سايرون · المدرب والذكاء الاصطناعي · PDF) + تجربة 7 أيام + شاشة الاشتراك.
   الحالة الحالية: مغلق (enabled=false) → كل الميزات مفتوحة ولا تظهر أي شاشة اشتراك.
   للتفعيل عند النشر: غيّر ENABLED إلى true (أو window.HM_PRO_CFG.enabled=true قبل تحميل الملف).
   الشراء الفعلي عبر جسر Play Billing (Capacitor plugin اسمه HmBilling) — بيتولّد في CI من billing_apply.py. */
(function () {
  'use strict';
  if (window.hmPro) return;
  var ENABLED = false;
  var CFG = window.HM_PRO_CFG = Object.assign({ enabled: ENABLED, trialDays: 7, prices: { m: '99 ج', y: '900 ج', l: '1500 ج' }, usd: { m: '≈ 2$', y: '≈ 18$', l: '≈ 30$' } }, window.HM_PRO_CFG || {});
  var DAY = 864e5;
  var FEATS = [['🎙️', 'سايرون — المساعد الصوتي الذكي'], ['🧠', 'المدرب والذكاء الاصطناعي'], ['🔬', 'محلل ذكي للعادات'], ['✨', 'تحليل يومك وأسبوعك وكل الفترات بالذكاء الاصطناعي'],
    ['📄', 'تقارير PDF الاحترافية'], ['🎯', 'تتبع عادات احترافي'], ['🧩', 'كل الودجات'], ['🎨', 'استوديو التخصيص — خلّي التطبيق على مزاجك'], ['🌈', 'كل الثيمات (50 بدل 5)'],
    ['⚙️', 'خانة «متقدم» في العادة: الوصف والسبب والمحفّز والمكان وأهداف التكرار'], ['🪪', 'الهويات وربطها بالعادات'], ['🔔', 'تذكيرات أذكى'], ['📎', 'ملفات وصور غير محدودة في الملاحظات (المجاني: 2 يوميًا)'], ['⏱️', 'تركيز أفضل: أصوات خلفية، إيقاف مؤقت، إحصائيات وسجل جلسات'], ['📅', 'الوصول إلى التقويم']];
  var NAMES = { siren: 'سايرون', coach: 'المدرب', ai: 'الذكاء الاصطناعي', pdf: 'تقارير PDF', pro: 'Pro', themes: 'باقي الثيمات', adv: 'الإعدادات المتقدمة', focus: 'التركيز الاحترافي', notes: 'مرفقات أكثر (المجاني: 2 يوميًا)', ntf: 'الإشعارات الاحترافية', data: 'تصدير PDF' };

  function st() { try { S.pro = S.pro || {}; return S.pro; } catch (e) { return {}; } }
  function started() {
    if (!CFG.enabled) return 0;
    var p = st();
    if (!p.t0) { p.t0 = Date.now(); try { save(); } catch (e) { } }
    return p.t0;
  }
  function trialLeft() { if (!CFG.enabled) return 0; var t0 = started(); return Math.max(0, Math.ceil((t0 + CFG.trialDays * DAY - Date.now()) / DAY)); }
  function paid() { var p = st(); return !!(p.paid && (!p.until || p.until > Date.now())); }
  function isPro() { return !CFG.enabled || paid() || trialLeft() > 0; }

  /* ---------- واجهة ---------- */
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function css() {
    if (document.getElementById('hmProCss')) return;
    var s = document.createElement('style'); s.id = 'hmProCss';
    s.textContent = '#hmProBn{display:flex;align-items:center;gap:10px;margin:8px 0 12px;padding:12px 14px;border-radius:18px;background:linear-gradient(135deg,#0d9488,#6366f1);color:#fff;cursor:pointer}#hmProBn .t{flex:1;min-width:0}#hmProBn b{display:block;font-size:.98rem}#hmProBn small{display:block;opacity:.9;font-size:.8rem;margin-top:2px}#hmProBn .i{font-size:1.5rem}#hmProBn .x{background:#fff3;border:0;color:#fff;border-radius:50%;width:28px;height:28px;font-size:1rem;cursor:pointer}' +
      '#hmPro{position:fixed;inset:0;z-index:99999;background:rgba(8,12,24,.72);display:flex;align-items:flex-end;justify-content:center;backdrop-filter:blur(6px)}' +
      '#hmPro .pw{width:min(100%,520px);max-height:94vh;overflow:auto;background:var(--card,#fff);color:var(--ink,#14202b);color:var(--ink,#14202b);border-radius:26px 26px 0 0;padding:22px 18px 26px;box-shadow:0 -10px 40px #0005}' +
      '#hmPro .hd{text-align:center;margin-bottom:12px}#hmPro .hd b{display:block;font-size:1.35rem;margin:4px 0}#hmPro .hd i{font-style:normal;font-size:2.2rem}' +
      '#hmPro .sub{text-align:center;opacity:.75;font-size:.92rem;margin-bottom:12px;line-height:1.7}' +
      '#hmPro ul{list-style:none;margin:0 0 14px;padding:0}#hmPro li{display:flex;gap:10px;align-items:center;padding:6px 10px;border-radius:10px;background:#8881;margin-bottom:4px;font-size:.9rem}' +
      '#hmPro .pl{display:grid;gap:8px;margin-bottom:12px}' +
      '#hmPro .pb,#hmPro .pbc{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:14px 16px;border-radius:16px;border:1.5px solid #8885;background:transparent;color:inherit;font:inherit;font-size:1rem;cursor:pointer;text-align:start}' +
      '#hmPro .pb.hot,#hmPro .pbc.hot{border-color:#0d9488;background:linear-gradient(135deg,#0d9488,#4f46e5);color:#fff}#hmPro .pb small,#hmPro .pbc small{display:block;opacity:.8;font-size:.78rem}' +
      '#hmPro .ft{text-align:center;font-size:.78rem;opacity:.65;line-height:1.7;margin-top:8px}#hmPro .lk{display:block;margin:6px auto 0;background:none;border:0;color:inherit;font:inherit;text-decoration:underline;opacity:.8;cursor:pointer}';
    document.head.appendChild(s);
  }
  function close() { var o = document.getElementById('hmPro'); if (o) o.remove(); document.removeEventListener('keydown', onKey); }
  function onKey(e) { if (e.key === 'Escape') close(); }
  function plan(code, label, sub, price, hot) {
    price = price + ' ' + CFG.usd[code];
    var b = el('button', 'pb' + (hot ? ' hot' : '')); b.type = 'button'; b.dataset.plan = code;
    var l = el('span'); l.appendChild(el('b', null, label)); l.appendChild(el('small', null, sub)); b.appendChild(l); b.appendChild(el('b', null, price));
    b.onclick = function () { window.hmProBuy(code); };
    return b;
  }
  function openPaywall(feature) {
    var pv = !CFG.enabled; /* معاينة: الميزات لسه مفتوحة للجميع */
    css(); close();
    var o = el('div'); o.id = 'hmPro'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', 'الاشتراك في Pro');
    o.onclick = function (e) { if (e.target === o) close(); };
    var pw = el('div', 'pw'), hd = el('div', 'hd');
    hd.appendChild(el('i', null, '⭐')); hd.appendChild(el('b', null, 'Habit Mentality Pro'));
    var left = trialLeft(), why = feature && NAMES[feature] ? NAMES[feature] + ' ضمن Pro. ' : '';
    pw.appendChild(hd);
    pw.appendChild(el('div', 'sub', pv ? 'معاينة — كل الميزات مفتوحة لك حاليًا. دي الباقات اللي هتتاح عند إطلاق Pro، مع تجربة مجانية ' + CFG.trialDays + ' أيام.' : why + (left > 0 ? 'باقي ' + left + ' يوم من تجربتك المجانية.' : 'انتهت تجربتك المجانية (' + CFG.trialDays + ' أيام) — اشترك لتكمل بكل المميزات.')));
    pw.appendChild(trialCta());
    var ul = el('ul'); FEATS.forEach(function (f) { var li = el('li'); li.appendChild(el('span', null, f[0])); li.appendChild(el('span', null, f[1])); ul.appendChild(li); }); pw.appendChild(ul);
    var pl = el('div', 'pl');
    pl.appendChild(plan('y', 'سنوي', 'الأوفر — خصم 25%', CFG.prices.y, true));
    pl.appendChild(plan('m', 'شهري', 'يتجدد كل شهر', CFG.prices.m, false));
    pl.appendChild(plan('l', 'مدى الحياة', 'دفعة واحدة', CFG.prices.l, false));
    pw.appendChild(pl);
    var rs = el('button', 'lk', 'استعادة المشتريات'); rs.type = 'button'; rs.onclick = function () { window.hmProRestore(); }; pw.appendChild(rs);
    var cl = el('button', 'lk', 'لاحقًا'); cl.type = 'button'; cl.onclick = close; pw.appendChild(cl);
    pw.appendChild(el('div', 'ft', 'الاشتراك يتجدد تلقائيًا ويمكن إلغاؤه في أي وقت من Google Play. بياناتك تفضل معاك حتى بعد انتهاء التجربة، والتتبع الأساسي مجاني دائمًا.'));
    o.appendChild(pw); document.body.appendChild(o);
    document.addEventListener('keydown', onKey);
    try { cl.focus(); } catch (e) { }
  }
  /* ---------- زرار التجربة المجانية: حساب حقيقي ← 🎁 فعّل التجربة فورًا، ضيف/بدون حساب ← شاشة الدخول ---------- */
  function realUser() { try { var u = JSON.parse(localStorage.getItem('hm_user') || 'null'); return u && u.t && u.t !== 'guest' ? u : null; } catch (e) { return null; } }
  function trialOn() { var p = st(); return !!(p.reg || p.t0); }
  function trialCta() {
    var box = el('div', 'pl'); box.id = 'hmProCta'; box.style.marginBottom = '12px';
    if (trialOn()) {
      var left = trialLeft(), b0 = el('div', 'pbc'); b0.style.cursor = 'default'; b0.style.borderColor = '#22c55e';
      var l0 = el('span'); l0.appendChild(el('b', null, '✅ التجربة المجانية مفعّلة'));
      l0.appendChild(el('small', null, CFG.enabled ? (left > 0 ? 'باقي ' + left + ' يوم من ' + CFG.trialDays : 'انتهت التجربة') : 'كل الميزات مفتوحة لك دلوقتي، والـ ' + CFG.trialDays + ' أيام بتبدأ لما Pro ينطلق'));
      b0.appendChild(l0); box.appendChild(b0); return box;
    }
    var u = realUser(), b = el('button', 'pbc hot'); b.type = 'button'; b.id = 'hmProTrial';
    var l = el('span');
    if (u) {
      l.appendChild(el('b', null, '🎁 فعّل التجربة المجانية')); l.appendChild(el('small', null, CFG.trialDays + ' أيام لكل ميزات Pro — من غير أي دفع'));
      b.onclick = function () { window.hmProTrial(); };
    } else {
      l.appendChild(el('b', null, '🔑 سجّل وخد التجربة المجانية')); l.appendChild(el('small', null, 'هتروح لشاشة الدخول — بياناتك بتفضل على جهازك'));
      b.onclick = function () { close(); if (typeof window.hmOut === 'function') window.hmOut(); else toast_('افتح الإعدادات › الحساب وسجّل دخولك'); };
    }
    b.appendChild(l); box.appendChild(b); return box;
  }
  window.hmProTrial = function () {
    if (!realUser()) { toast_('سجّل دخولك الأول'); return; }
    var p = st(); if (!p.reg) p.reg = Date.now();
    if (CFG.enabled && !p.t0) p.t0 = Date.now();
    try { save(); } catch (e) { }
    toast_('🎁 اتفعّلت التجربة المجانية');
    var old = document.getElementById('hmProCta'); if (old) old.replaceWith(trialCta());
    try { render(); } catch (e) { }
  };
  function gate(feature) { if (isPro()) return true; openPaywall(feature); return false; }
  function toast_(m) { try { toast(m); } catch (e) { } }

  /* ---------- الشراء (جسر Play Billing — غير مضاف بعد) ---------- */
  function bridge() { try { var C = window.Capacitor; return C && C.isPluginAvailable && C.isPluginAvailable('HmBilling') ? (C.Plugins.HmBilling || C.registerPlugin('HmBilling')) : null; } catch (e) { return null; } }
  function activate(plan_, until) { var p = st(); p.paid = plan_ || 'y'; p.until = until || 0; try { save(); } catch (e) { } close(); toast_('تم تفعيل Pro ✅'); try { render(); } catch (e) { } }
  window.hmProBuy = function (code) {
    var B = bridge();
    if (!B) { toast_('الشراء هيشتغل بعد النشر على Google Play'); return; }
    B.purchase({ plan: code }).then(function (r) { if (r && r.ok) activate(code, r.until || 0); else toast_('ما اتمّش الشراء'); }, function () { toast_('تعذّر إتمام الشراء'); });
  };
  window.hmProRestore = function () {
    var B = bridge();
    if (!B) { toast_('الاستعادة هتشتغل بعد النشر على Google Play'); return; }
    B.restore().then(function (r) { if (r && r.ok) activate(r.plan, r.until || 0); else toast_('مفيش اشتراك نشط على حسابك'); }, function () { toast_('تعذّرت الاستعادة'); });
  };

  /* تحديث حالة الاشتراك من Google Play بصمت عند فتح التطبيق: بيجدّد الاشتراك، وبيسحب Pro بس لو Play أكّد إن مفيش اشتراك (أي خطأ اتصال = من غير تغيير) */
  setTimeout(function () {
    try {
      var p = st(); if (!CFG.enabled || !p.paid) return;
      var B = bridge(); if (!B || !B.restore) return;
      B.restore().then(function (r) {
        if (r && r.ok) { p.paid = r.plan || p.paid; p.until = r.until || 0; try { save(); } catch (e) { } }
        else if (r && r.none) { p.paid = 0; p.until = 0; try { save(); render(); } catch (e) { } }
      }, function () { });
    } catch (e) { }
  }, 4000);

  window.hmPro = { trialOn: trialOn, realUser: realUser, limited: function () { return CFG.enabled && !isPro(); }, isPro: isPro, trialLeft: trialLeft, gate: gate, open: openPaywall, close: close, activate: activate, cfg: CFG };

  /* ---------- نقاط القفل ---------- */
  // 1) الذكاء الاصطناعي (المدرب، عقل سايرون — التخطيط الذكي مجاني): كل الطرق بتعدّي من claude.use('sample') و__aiAudio
  try {
    var cl0 = window.claude;
    if (cl0 && typeof cl0.use === 'function') {
      var use0 = cl0.use;
      cl0.use = async function (n) {
        var r = await use0.apply(this, arguments);
        if (n === 'sample' && arguments[1] !== 'free' && r && !isPro()) return async function () { openPaywall('ai'); throw new Error('PRO_REQUIRED'); };
        return r;
      };
    }
    if (typeof window.__aiAudio === 'function') { var au0 = window.__aiAudio; window.__aiAudio = async function () { if (!gate('ai')) throw new Error('PRO_REQUIRED'); return au0.apply(this, arguments); }; }
  } catch (e) { console.error('hm-pro ai', e); }

  // 2) PDF
  try {
    ['pdf', 'pdfPer', 'pdfR'].forEach(function (n) {
      if (typeof window[n] === 'function') { var f0 = window[n]; window[n] = function () { if (!gate('pdf')) return Promise.resolve(); return f0.apply(this, arguments); }; }
    });
  } catch (e) { console.error('hm-pro pdf', e); }

  // 3) سايرون
  ['hmSirenToggle', 'hmSirenTest', 'hmSirenTry', 'hmSirenChip', 'hmSirenBrief'].forEach(function (n) {
    try {
      var f = window[n]; if (typeof f !== 'function') return;
      window[n] = function () {
        if (!isPro()) { var t = document.getElementById('sr-on'); if (t && n === 'hmSirenToggle') t.checked = false; openPaywall('siren'); return; }
        return f.apply(this, arguments);
      };
    } catch (e) { }
  });

  // 4) render: تبويب المدرب + شارة سايرون + كارت الحالة في الإعدادات + إيقاف سايرون لو انتهت التجربة
  function lockSiren() {
    try {
      if (isPro() || !(S.set && S.set.siren)) return;
      S.set.siren = false; save();
      var C = window.Capacitor, P = C && ((C.Plugins && C.Plugins.Siren) || (C.registerPlugin && C.registerPlugin('Siren')));
      if (P && P.stop) P.stop().catch(function () { });
    } catch (e) { }
  }
  function decorate() {
    if (typeof tab === 'undefined' || tab !== 'set') return;
    var root = document.getElementById('sdash'); if (!root) return;
    var body = root.children[1] || root, sec = window.__setSec;
    var sc = document.getElementById('hm-siren');
    if (CFG.enabled && sc && !isPro() && !sc.querySelector('.hmpro-lock')) {
      var b = el('div', 'mut hmpro-lock', '🔒 سايرون ضمن Pro — '); var a = el('button', 'lk', 'افتح Pro'); a.type = 'button'; a.onclick = function () { openPaywall('siren'); }; b.appendChild(a);
      sc.insertBefore(b, sc.children[1] || null);
    }
    if ((sec === 'acc' || !sec) && !document.getElementById('hm-pro-card')) {
      var c = el('div', 'card'); c.id = 'hm-pro-card';
      c.appendChild(el('h3', null, '⭐ Habit Mentality Pro'));
      c.appendChild(el('div', 'mut', !CFG.enabled ? 'مميزات Pro: سايرون · المدرب والذكاء الاصطناعي · تقارير PDF — شوف الباقات والأسعار' : paid() ? 'اشتراكك Pro نشط ✅' : trialLeft() > 0 ? 'تجربة مجانية — باقي ' + trialLeft() + ' يوم' : 'انتهت التجربة المجانية'));
      if (!paid()) { var bt = el('button', 'pri', CFG.enabled ? 'عرض الاشتراك' : '⭐ مميزات Pro والأسعار'); bt.type = 'button'; bt.onclick = function () { openPaywall('pro'); }; c.appendChild(bt); }
      body.insertBefore(c, body.firstChild);
    }
  }
  function banner() {
    if (typeof tab === 'undefined' || tab !== 'today') return;
    var v = document.getElementById('v'), old = document.getElementById('hmProBn');
    if (!v || old || paid() || (!CFG.enabled && trialOn())) return;
    var p = st(); if (p.bn === T) return;
    css();
    var left = trialLeft(), b = el('div'); b.id = 'hmProBn'; b.setAttribute('role', 'button'); b.tabIndex = 0;
    var t = el('div', 't');
    if (!CFG.enabled) { t.appendChild(el('b', null, '⭐ جرّب Habit Mentality Pro')); t.appendChild(el('small', null, CFG.trialDays + ' أيام مجانًا — سايرون · المدرب والذكاء الاصطناعي · PDF')); }
    else if (left > 0) { t.appendChild(el('b', null, 'تنتهي التجربة المجانية قريبًا!')); t.appendChild(el('small', null, 'متبقي ' + left + ' يوم — اشترك واحتفظ بكل المميزات')); }
    else { t.appendChild(el('b', null, 'انتهت التجربة المجانية')); t.appendChild(el('small', null, 'اشترك في Pro لتفتح سايرون والمدرب وPDF')); }
    var x = el('button', 'x', '✕'); x.type = 'button'; x.setAttribute('aria-label', 'إخفاء');
    x.onclick = function (e) { e.stopPropagation(); st().bn = T; try { save(); } catch (er) { } b.remove(); };
    b.appendChild(el('span', 'i', '⭐')); b.appendChild(t); b.appendChild(x);
    b.onclick = function () { openPaywall('pro'); };
    b.onkeydown = function (e) { if (e.key === 'Enter') openPaywall('pro'); };
    v.insertBefore(b, v.firstChild);
  }
  try {
    var r0 = render;
    render = function () {
      if (CFG.enabled && typeof tab !== 'undefined' && tab === 'coach' && !isPro()) { tab = 'today'; setTimeout(function () { openPaywall('coach'); }, 0); }
      var r = r0.apply(this, arguments);
      try { decorate(); banner(); } catch (e) { }
      return r;
    };
    setTimeout(lockSiren, 2500);
  } catch (e) { console.error('hm-pro render', e); }
})();
