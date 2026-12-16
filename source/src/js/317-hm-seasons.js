/* ===== ثيمات المواسم: رمضان · عيد الفطر · عيد الأضحى · الصيف · الشتاء =====
   - التواريخ الهجرية من Intl (تقويم أم القرى) + ضبط ±1 يوم لاختلاف الرؤية. لا إنترنت ولا بيانات خارجية.
   - الوضع: «اقتراح» (الافتراضي: بطاقة تعرض الثيم ولا تغيّر شكل التطبيق إلا بموافقتك) · «تلقائي» · موسم ثابت · «إيقاف».
   - التفاعل: بطاقة اليوم (عدّاد/نصيحة/تهنئة حسب تقدّمك) + اقتراح عادات موسمية بضغطة (لا تُضاف إلا بطلبك)
     + إشعار تهنئة/بداية الموسم عبر خطة الإشعارات + احتفال بسيط عند إتمام اليوم.
   - لا يغيّر ولا يحذف أي عادة أو بيانات. اللغات غير العربية تعرض الإنجليزية. */
(function () {
  'use strict';
  if (window.__hmSeasons) return; window.__hmSeasons = 1;

  function isAr() { try { return LGR() === 'ar'; } catch (e) { return true; } }
  function tr(a, e) { return isAr() ? a : e; }
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function isoOf(d) { return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }
  function nowIso() { return isoOf(new Date()); }
  function addDays(s, n) { var d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return isoOf(d); }
  function set() { S.set = S.set || {}; return S.set; }
  function persist() { try { save(); } catch (e) { } }
  function hash(x) { var h = 2166136261; x = String(x); for (var i = 0; i < x.length; i++) { h ^= x.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

  /* ---------- الهجري ---------- */
  var HF = null;
  try { HF = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { day: 'numeric', month: 'numeric', year: 'numeric' }); } catch (e) { HF = null; }
  function hijri(iso) {
    if (!HF) return null;
    try {
      var sh = Math.max(-1, Math.min(1, +set().hjs || 0));
      var d = new Date((sh ? addDays(iso, -sh) : iso) + 'T12:00:00'), o = {};
      HF.formatToParts(d).forEach(function (p) { if (p.type === 'day') o.d = parseInt(p.value, 10); else if (p.type === 'month') o.m = parseInt(p.value, 10); else if (p.type === 'year') o.y = parseInt(p.value, 10); });
      return o.d && o.m ? o : null;
    } catch (e) { return null; }
  }

  /* ---------- المواسم ---------- */
  var SE = {
    ramadan: {
      ic: '🌙', n: ['رمضان', 'Ramadan'], ac: ['#c9a227', '#1e3a8a', '#fbbf24'], fx: ['🌙', '✨', '🏮', '⭐', '🕌', '✨'],
      tips: [
        ['خلّي أهم عادتك بعد الفجر أو بعد الإفطار بشوية، وقت الطاقة فيه أحسن.', 'Place your most important habit after Fajr or a little after iftar, when energy is better.'],
        ['اشرب ماء كفاية بين الإفطار والسحور وقلّل السكريات علشان طاقتك تثبت.', 'Drink enough water between iftar and suhoor and cut sugar to keep your energy steady.'],
        ['جزء قرآن صغير كل يوم أثبت من ختمة مرهقة في أسبوع. النسخة الدنيا تكفي.', 'A small daily reading lasts longer than an exhausting burst. The minimum version is enough.'],
        ['لو نمت قليل، خفّف عادات الرياضة وركّز على الأساسيات اليوم.', 'If you slept little, lighten exercise habits and keep to the essentials today.'],
        ['صدقة صغيرة يوميًا — حتى لو بسيطة — بتبني عادة العطاء.', 'A small daily act of giving builds the habit of generosity, however modest.']
      ],
      done: ['تقبّل الله طاعتك — يوم رمضاني مكتمل 🌙', 'May your efforts be accepted — a complete Ramadan day 🌙'],
      sug: [
        ['📖', 'قراءة جزء من القرآن', 'Read a portion of the Quran', 'قرآن|quran'],
        ['🕌', 'صلاة التراويح', 'Tarawih prayer', 'تراويح|tarawih'],
        ['🤲', 'صدقة يومية', 'Daily charity', 'صدقة|charity'],
        ['📿', 'أذكار الصباح والمساء', 'Morning & evening adhkar', 'أذكار|adhkar'],
        ['💧', 'شرب الماء بين الإفطار والسحور', 'Water between iftar & suhoor', 'ماء|water']
      ]
    },
    eidfitr: {
      ic: '🎉', n: ['عيد الفطر', 'Eid al-Fitr'], ac: ['#059669', '#0f766e', '#34d399'], fx: ['🎉', '🌙', '🎈', '✨', '🎊', '🍬'],
      tips: [
        ['العيد فرصة: زُر الأهل واتصل بمن انقطعت عنهم. خفّف جدول عاداتك وخليه خفيف.', 'Eid is a chance to visit family and reconnect. Keep your habit schedule light.'],
        ['مش لازم تنفّذ كل العادات في العيد — اختار 2–3 أساسية واستمتع باليوم.', 'You do not need every habit during Eid — pick 2–3 essentials and enjoy the day.'],
        ['ابدأ صيام الست من شوال لو ناوي، وخلّي إيقاع رمضان مستمر بعاداتك.', 'Carry Ramadan’s rhythm forward — keep a few of its habits going.']
      ],
      done: ['عيد سعيد! أنجزت أساسياتك وبقية اليوم للفرحة 🎉', 'Happy Eid! Essentials done — the rest of the day is for joy 🎉'],
      sug: [
        ['🤝', 'صلة الرحم وزيارة الأقارب', 'Visit family & relatives', 'صلة|relatives'],
        ['🎁', 'تهنئة الأهل والأصدقاء', 'Greet family & friends', 'تهنئ|greet'],
        ['🌙', 'استمرار ورد القرآن بعد رمضان', 'Keep Quran reading after Ramadan', 'بعد رمضان|after ramadan']
      ]
    },
    eidadha: {
      ic: '🐑', n: ['عيد الأضحى', 'Eid al-Adha'], ac: ['#15803d', '#b45309', '#86efac'], fx: ['🐑', '🕋', '✨', '🌙', '🎉', '🌿'],
      tips: [
        ['أيام التشريق: أكثر من الذكر والتكبير، ووزّع الأضحية على الأقارب والمحتاجين.', 'Increase remembrance and takbeer, and share the sacrifice with relatives and those in need.'],
        ['خفّف جدولك في العيد وركّز على الأسرة والعطاء.', 'Keep your schedule light during Eid and focus on family and giving.'],
        ['اتصل بمن لم تتصل بهم من فترة — العيد أحسن وقت.', 'Call someone you have not spoken to in a while — Eid is the best time.']
      ],
      done: ['عيد مبارك! أنجزت أساسياتك 🐑', 'Blessed Eid! Essentials done 🐑'],
      sug: [
        ['🤲', 'التكبير وذكر الله', 'Takbeer & remembrance', 'تكبير|takbeer'],
        ['🤝', 'صلة الرحم وزيارة الأقارب', 'Visit family & relatives', 'صلة|relatives'],
        ['🎁', 'توزيع جزء من الأضحية', 'Share part of the sacrifice', 'أضح|sacrifice']
      ]
    },
    summer: {
      ic: '☀️', n: ['الصيف', 'Summer'], ac: ['#f59e0b', '#ea580c', '#fcd34d'], fx: ['☀️', '🌊', '🍉', '🌴', '🕶️', '🍦'],
      tips: [
        ['الحر بيسحب الطاقة: اشرب ماء أكتر وخلّي الرياضة صباحًا بدري أو بعد المغرب.', 'Heat drains energy: drink more water and exercise early morning or after sunset.'],
        ['السهر الصيفي بيبوّظ النوم — ثبّت ميعاد نوم قريب من المعتاد.', 'Summer late nights wreck sleep — keep a bedtime close to your usual.'],
        ['إجازة؟ حافظ على نسخة دنيا من عاداتك بدل ما توقفها بالكامل.', 'On holiday? Keep a minimum version of your habits instead of stopping completely.'],
        ['وقت الشمس: واقي شمس وتجنّب الذروة من 12 لـ 4.', 'Sun time: use sunscreen and avoid the 12–4 pm peak.']
      ],
      done: ['يوم صيفي مكتمل — استمتع بباقي اليوم ☀️', 'A complete summer day — enjoy the rest of it ☀️'],
      sug: [
        ['💧', 'شرب الماء بانتظام', 'Drink water regularly', 'ماء|water'],
        ['🏃', 'رياضة صباحية قبل الحر', 'Morning exercise before the heat', 'رياض|exercise'],
        ['🧴', 'واقي الشمس', 'Sunscreen', 'واقي|sunscreen']
      ]
    },
    winter: {
      ic: '❄️', n: ['الشتاء', 'Winter'], ac: ['#3b82f6', '#1d4ed8', '#93c5fd'], fx: ['❄️', '☃️', '☕', '🧣', '✨', '❄️'],
      tips: [
        ['الشتا بيزوّد الكسل: ابدأ بعادة صغيرة وانت لسه في الدفا — الدقيقتين الأوائل هي الأصعب.', 'Winter feeds laziness: start with a tiny habit while still warm — the first two minutes are the hardest.'],
        ['الشمس قليلة: خد 15 دقيقة تعرّض للشمس نهارًا لو أمكن.', 'Sunlight is scarce: get 15 minutes of daylight if you can.'],
        ['جهّز ملابس الرياضة من الليل علشان تقلل الاحتكاك الصبح.', 'Lay out workout clothes the night before to reduce morning friction.'],
        ['النوم المبكر في الشتا بيحسّن مزاجك — اقفل الشاشات قبل النوم بساعة.', 'Earlier sleep in winter improves mood — screens off an hour before bed.']
      ],
      done: ['يوم شتوي مكتمل — اتدفّى واتهنّى ❄️', 'A complete winter day — stay warm ❄️'],
      sug: [
        ['🏋️', 'رياضة منزلية قصيرة', 'Short home workout', 'رياض|workout'],
        ['🌞', 'التعرّض للشمس 15 دقيقة', '15 minutes of daylight', 'شمس|daylight'],
        ['😴', 'نوم مبكر', 'Earlier bedtime', 'نوم|bedtime']
      ]
    }
  };
  var ORDER = ['ramadan', 'eidfitr', 'eidadha', 'summer', 'winter'];

  /* الموسم في تاريخ معيّن: {k, day, hd} */
  function seasonOf(iso) {
    var h = hijri(iso);
    if (h) {
      if (h.m === 9) return { k: 'ramadan', day: h.d, hd: h };
      if (h.m === 10 && h.d <= 3) return { k: 'eidfitr', day: h.d, hd: h };
      if (h.m === 12 && h.d >= 10 && h.d <= 13) return { k: 'eidadha', day: h.d - 9, hd: h };
    }
    var m = +iso.slice(5, 7);
    if (m >= 6 && m <= 8) return { k: 'summer', day: 0 };
    if (m === 12 || m <= 2) return { k: 'winter', day: 0 };
    return null;
  }
  /* أقرب بداية (رمضان/عيد) خلال 21 يوم */
  function upcoming(iso) {
    for (var i = 1; i <= 21; i++) {
      var s = seasonOf(addDays(iso, i));
      if (s && s.day === 1 && (s.k === 'ramadan' || s.k === 'eidfitr' || s.k === 'eidadha')) return { k: s.k, n: i };
    }
    return null;
  }
  function mode() { var m = set().sea; return (m === 'auto' || m === 'off' || SE[m]) ? m : 'ask'; }
  function active() {
    var m = mode();
    if (m === 'off' || m === 'ask') return null;
    if (m === 'auto') { var s = seasonOf(nowIso()); return s ? { k: s.k, day: s.day, real: true } : null; }
    var r = seasonOf(nowIso()); return { k: m, day: r && r.k === m ? r.day : 0, real: !!(r && r.k === m) };
  }

  /* ---------- الشكل ---------- */
  function applyLook() {
    try {
      var a = active(), root = document.documentElement, css = document.getElementById('hmSeaCss');
      if (!css) { css = document.createElement('style'); css.id = 'hmSeaCss'; document.head.appendChild(css); }
      var rules = '#hmSea{position:fixed;left:0;right:0;top:0;height:96px;pointer-events:none;overflow:hidden;z-index:2}' +
        '#hmSea i{position:absolute;top:-28px;font-style:normal;opacity:.34;animation:hmSeaF linear infinite}' +
        '@keyframes hmSeaF{0%{transform:translateY(0) rotate(0)}100%{transform:translateY(130px) rotate(45deg);opacity:0}}' +
        '@media (prefers-reduced-motion:reduce){#hmSea i{animation:none;top:8px}}' +
        '.hmSeaB{position:fixed;top:0;left:0;right:0;pointer-events:none}' +
        '@keyframes hmSeaC{0%{transform:translateY(0) scale(.6);opacity:1}100%{transform:translateY(-70vh) scale(1.3);opacity:0}}' +
        '@media (prefers-reduced-motion:reduce){.hmSeaP{display:none}}';
      ORDER.forEach(function (k) { var c = SE[k].ac; rules += 'html[data-hm-sea="' + k + '"]{--a1:' + c[0] + '!important;--a2:' + c[1] + '!important;--a3:' + c[2] + '!important;--ac:' + c[0] + '!important}'; });
      css.textContent = rules;
      var old = document.getElementById('hmSea');
      if (!a) { root.removeAttribute('data-hm-sea'); if (old) old.remove(); return; }
      root.setAttribute('data-hm-sea', a.k);
      if (old && old.getAttribute('data-k') === a.k) return;
      if (old) old.remove();
      var box = document.createElement('div'); box.id = 'hmSea'; box.setAttribute('aria-hidden', 'true'); box.setAttribute('data-k', a.k);
      SE[a.k].fx.forEach(function (e, i) {
        var s = document.createElement('i'); s.textContent = e;
        s.style.cssText = 'left:' + (8 + i * 16) + '%;font-size:' + (16 + (i % 3) * 5) + 'px;animation-duration:' + (9 + (i * 3) % 7) + 's;animation-delay:-' + (i * 2) + 's';
        box.appendChild(s);
      });
      document.body.appendChild(box);
    } catch (e) { console.error('hm-seasons look', e); }
  }

  /* احتفال خفيف مرة في اليوم عند أول يوم عيد / رمضان */
  function burst(k) {
    try {
      if (window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches) return;
      var box = document.createElement('div'); box.className = 'hmSeaB'; box.setAttribute('aria-hidden', 'true'); box.style.cssText = 'top:auto;bottom:0;height:0;z-index:9990';
      for (var i = 0; i < 14; i++) {
        var s = document.createElement('span'); s.className = 'hmSeaP'; s.textContent = SE[k].fx[i % SE[k].fx.length];
        s.style.cssText = 'position:absolute;bottom:0;left:' + (5 + i * 6.5) + '%;font-size:' + (18 + (i % 4) * 5) + 'px;animation:hmSeaC ' + (1.6 + (i % 5) * .25) + 's ease-out ' + ((i % 7) * .08) + 's forwards';
        box.appendChild(s);
      }
      document.body.appendChild(box); setTimeout(function () { box.remove(); }, 3200);
    } catch (e) { }
  }

  /* ---------- أدوات ---------- */
  function mk(tag, css, txt) { var e = document.createElement(tag); if (css) e.style.cssText = css; if (txt != null) e.textContent = txt; return e; }
  function btn(txt, fn, css) { var b = mk('button', 'color:var(--ink,inherit);background:var(--card,transparent);border:1px solid var(--ln,#8886);border-radius:12px;padding:6px 12px;font:inherit;' + (css || ''), txt); b.type = 'button'; b.onclick = fn; return b; }
  function toastX(m) { try { toast(m); } catch (e) { } }
  function rerender() { try { render(); } catch (e) { } }
  function hasHabit(kw) {
    var ks = kw.toLowerCase().split('|');
    return (S.habits || []).some(function (h) { if (!h || h.ar) return false; var n = String(h.name || '').toLowerCase(); return ks.some(function (k) { return k && n.indexOf(k) >= 0; }); });
  }
  function addHabit(k, i) {
    var g = SE[k].sug[i]; if (!g) return false;
    var nm = tr(g[1], g[2]);
    S.habits.push({ id: 'h' + Date.now() + '_s' + i, created: T, name: nm, ic: g[0], kind: 'build', prio: 2, pts: 3, fric: 3, env: 5, freq: { t: 'daily', n: 1, days: [], h: '' }, rem: { on: false }, why: '', desc: '', when: '', where: '', what: '', min: '', std: '', max: '', em: '', pt: 1 });
    persist(); return true;
  }
  function dayInfo() { try { var s = dayStat(nowIso()); return { done: s.done || 0, due: s.due || 0, pct: s.pct || 0 }; } catch (e) { return { done: 0, due: 0, pct: 0 }; } }

  function title(a) {
    var s = SE[a.k], n = tr(s.n[0], s.n[1]);
    if (a.k === 'ramadan') return s.ic + ' ' + (a.day ? tr('رمضان كريم — اليوم ' + a.day, 'Ramadan Kareem — day ' + a.day) : tr('رمضان كريم', 'Ramadan Kareem'));
    if (a.k === 'eidfitr') return s.ic + ' ' + (a.day === 1 ? tr('عيد فطر مبارك', 'Eid Mubarak') : tr('عيد الفطر — اليوم ' + a.day, 'Eid al-Fitr — day ' + a.day));
    if (a.k === 'eidadha') return s.ic + ' ' + (a.day === 1 ? tr('عيد أضحى مبارك', 'Eid al-Adha Mubarak') : tr('أيام التشريق — اليوم ' + a.day, 'Tashreeq days — day ' + a.day));
    return s.ic + ' ' + tr('ثيم ' + n, n + ' theme');
  }
  function upLine(u) {
    if (!u) return '';
    var nm = tr(SE[u.k].n[0], SE[u.k].n[1]);
    return '📅 ' + (u.n === 1 ? tr('بكرة بداية ' + nm + ' (حسب التقويم)', nm + ' starts tomorrow (per calendar)') : tr('باقي ' + u.n + ' يوم على ' + nm + ' (حسب التقويم)', u.n + ' days until ' + nm + ' (per calendar)'));
  }

  /* ---------- بطاقة اليوم ---------- */
  function card() {
    try {
      if (typeof tab === 'undefined' || tab !== 'today') return;
      if (typeof date !== 'undefined' && date !== T) return;
      var v = document.getElementById('v'), anchor = document.getElementById('td-habits');
      if (!v || !anchor || document.getElementById('hm-sea-card')) return;
      var a = active(), t0 = nowIso(), box;
      var sec = mk('section'); sec.className = 'hm-sec'; sec.id = 'hm-sea-card'; sec.setAttribute('role', 'note');
      if (a) {
        var c = SE[a.k].ac;
        box = mk('div', 'border:1px solid ' + c[0] + '66;background:' + c[0] + '14'); box.className = 'card';
        var hd = mk('div', 'display:flex;align-items:center;justify-content:space-between;gap:8px');
        hd.appendChild(mk('b', '', title(a)));
        hd.appendChild(btn('🎨', function () { sheet(); }, 'min-width:44px;min-height:44px'));
        hd.lastChild.setAttribute('aria-label', tr('إعدادات الثيم الموسمي', 'Seasonal theme settings'));
        box.appendChild(hd);
        var di = dayInfo(), tips = SE[a.k].tips, tp = tips[hash(t0 + a.k) % tips.length];
        var msg = (di.due && di.pct >= 100) ? tr(SE[a.k].done[0], SE[a.k].done[1]) : tr(tp[0], tp[1]);
        box.appendChild(mk('div', 'margin-top:6px;line-height:1.8', msg));
        if (di.due && di.pct < 100) box.appendChild(mk('div', 'margin-top:4px;font-size:.85em;opacity:.8', tr('باقي ' + (di.due - di.done) + ' من ' + di.due + ' عادة اليوم', (di.due - di.done) + ' of ' + di.due + ' habits left today')));
        var up = upcoming(t0); if (up && up.k !== a.k) box.appendChild(mk('div', 'margin-top:4px;font-size:.85em;opacity:.85', upLine(up)));
        var sg = [];
        SE[a.k].sug.forEach(function (g, i) { if (!hasHabit(g[3])) sg.push(i); });
        if (sg.length) {
          box.appendChild(mk('div', 'margin-top:8px;font-size:.85em;opacity:.8', tr('عادات مقترحة للموسم (تُضاف بطلبك فقط):', 'Suggested seasonal habits (added only when you tap):')));
          var row = mk('div', 'display:flex;flex-wrap:wrap;gap:6px;margin-top:4px');
          sg.slice(0, 3).forEach(function (i) {
            var g = SE[a.k].sug[i];
            row.appendChild(btn('➕ ' + g[0] + ' ' + tr(g[1], g[2]), function () { if (addHabit(a.k, i)) { toastX(tr('✅ اتضافت العادة', '✅ Habit added')); rerender(); } }, 'min-height:44px'));
          });
          box.appendChild(row);
        }
        var key = 'f' + t0 + a.k;
        if (a.real && a.day === 1 && a.k !== 'summer' && a.k !== 'winter' && set().seaFx !== key) { set().seaFx = key; persist(); setTimeout(function () { burst(a.k); }, 400); }
      } else {
        var s = seasonOf(t0), up2 = upcoming(t0), k = (s && s.k) || (up2 && up2.k);
        if (!k || mode() === 'off') return;
        var dk = k + ':' + t0.slice(0, 7); if (set().seaDis === dk) return;
        var c2 = SE[k].ac; box = mk('div', 'border:1px solid ' + c2[0] + '66;background:' + c2[0] + '14'); box.className = 'card';
        box.appendChild(mk('b', '', SE[k].ic + ' ' + (s && s.k === k ? tr('دلوقتي موسم ' + SE[k].n[0], SE[k].n[1] + ' season is here') : tr(SE[k].n[0] + ' قرب', SE[k].n[1] + ' is near'))));
        box.appendChild(mk('div', 'margin-top:6px;line-height:1.8', tr('تحب تفعّل الثيم الموسمي؟ بيغيّر الألوان وبيظهرلك نصايح وعادات مقترحة تناسب الموسم. تقدر توقفه في أي وقت.', 'Turn on the seasonal theme? It changes accent colors and adds tips and suggested habits. You can turn it off any time.')));
        var u3 = upcoming(t0); if (u3 && !(s && s.k === u3.k)) box.appendChild(mk('div', 'margin-top:4px;font-size:.85em;opacity:.85', upLine(u3)));
        var r2 = mk('div', 'display:flex;flex-wrap:wrap;gap:6px;margin-top:8px');
        r2.appendChild(btn(tr('✅ فعّل تلقائيًا', '✅ Turn on (auto)'), function () { set().sea = 'auto'; persist(); applyLook(); rerender(); }, 'min-height:44px'));
        r2.appendChild(btn(tr('مش دلوقتي', 'Not now'), function () { set().seaDis = dk; persist(); sec.remove(); }, 'min-height:44px'));
        box.appendChild(r2);
      }
      sec.appendChild(box); anchor.parentNode.insertBefore(sec, anchor);
    } catch (e) { console.error('hm-seasons card', e); }
  }

  /* ---------- نافذة الاختيار ---------- */
  function sheet() {
    var old = document.getElementById('hmSeaSheet'); if (old) { old.remove(); return; }
    var prev = document.activeElement;
    var ov = mk('div', 'position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:9991;display:flex;align-items:flex-end;justify-content:center'); ov.id = 'hmSeaSheet';
    var bx = mk('div', 'background:var(--card,#fff);color:var(--ink,#111);width:100%;max-width:520px;max-height:88vh;overflow:auto;border-radius:18px 18px 0 0;padding:16px');
    bx.setAttribute('role', 'dialog'); bx.setAttribute('aria-modal', 'true'); bx.setAttribute('aria-label', tr('الثيمات الموسمية', 'Seasonal themes'));
    function close() { ov.remove(); document.removeEventListener('keydown', esc); try { prev && prev.focus && prev.focus(); } catch (e) { } }
    function esc(ev) { if (ev.key === 'Escape') close(); }
    document.addEventListener('keydown', esc);
    ov.addEventListener('click', function (ev) { if (ev.target === ov) close(); });
    bx.appendChild(mk('h2', 'margin:0 0 10px', tr('🎨 الثيمات الموسمية', '🎨 Seasonal themes')));
    var cur = mode();
    function opt(k, label, sub) {
      var b = mk('button', 'display:flex;align-items:center;gap:10px;width:100%;min-height:48px;text-align:start;margin:4px 0;padding:8px 12px;border-radius:12px;border:2px solid ' + (cur === k ? 'var(--ac,#0e7c7b)' : 'var(--ln,#8884)') + ';background:transparent;color:inherit;font:inherit');
      b.type = 'button'; b.setAttribute('aria-pressed', cur === k ? 'true' : 'false');
      b.appendChild(mk('span', 'font-size:1.4em', label[0]));
      var tx = mk('span', 'flex:1'); tx.appendChild(mk('b', '', label[1])); if (sub) tx.appendChild(mk('div', 'font-size:.8em;opacity:.75', sub)); b.appendChild(tx);
      b.onclick = function () { set().sea = k; set().seaDis = ''; persist(); applyLook(); close(); rerender(); };
      bx.appendChild(b);
    }
    opt('auto', ['🪄', tr('تلقائي', 'Automatic')], tr('الثيم يتغيّر مع الموسم الحالي (رمضان، الأعياد، صيف، شتاء)', 'Follows the current season (Ramadan, Eids, summer, winter)'));
    ORDER.forEach(function (k) { opt(k, [SE[k].ic, tr(SE[k].n[0], SE[k].n[1])], ''); });
    opt('off', ['⛔', tr('إيقاف', 'Off')], tr('الألوان والاقتراحات والإشعارات الموسمية كلها تقف', 'Stops seasonal colors, suggestions and notifications'));
    var h = hijri(nowIso());
    bx.appendChild(mk('div', 'margin-top:10px;font-weight:700', tr('ضبط التاريخ الهجري', 'Hijri date adjustment')));
    bx.appendChild(mk('div', 'font-size:.8em;opacity:.75;margin:2px 0 6px', (h ? tr('التقويم بيقول النهارده: ' + h.d + '/' + h.m + '/' + h.y + ' هـ. ', 'Calendar says today is ' + h.d + '/' + h.m + '/' + h.y + ' AH. ') : '') + tr('لو رؤية الهلال عندكم تختلف بيوم، اضبطها هنا.', 'If moon sighting differs by a day, adjust here.')));
    var rw = mk('div', 'display:flex;gap:6px;flex-wrap:wrap'), sh = +set().hjs || 0;
    [[-1, tr('يوم أبكر', '1 day earlier')], [0, tr('حسب التقويم', 'Per calendar')], [1, tr('يوم أبعد', '1 day later')]].forEach(function (x) {
      var b = btn(x[1], function () { set().hjs = x[0]; persist(); close(); applyLook(); rerender(); }, 'min-height:44px;' + (sh === x[0] ? 'outline:2px solid var(--ac,#0e7c7b)' : ''));
      b.setAttribute('aria-pressed', sh === x[0] ? 'true' : 'false'); rw.appendChild(b);
    });
    bx.appendChild(rw);
    var cl = btn(tr('إغلاق', 'Close'), close, 'min-height:44px;margin-top:12px'); bx.appendChild(cl);
    ov.appendChild(bx); document.body.appendChild(ov);
    try { bx.querySelector('button').focus(); } catch (e) { }
  }

  /* ---------- الإعدادات ---------- */
  function settingsEntry() {
    try {
      if (typeof tab === 'undefined' || tab !== 'set') return;
      if (document.getElementById('hm-sea-set')) return;
      var g = document.querySelector('#v .thg'); if (!g) return;
      var anchor = g.closest('.card') || g; if (anchor.parentNode === null) return;
      var m = mode(), a = active();
      var lbl = m === 'off' ? tr('متوقف', 'Off') : m === 'ask' ? tr('اقتراح فقط', 'Suggestions only') : m === 'auto' ? tr('تلقائي', 'Automatic') + (a ? ' · ' + SE[a.k].ic : '') : SE[m].ic + ' ' + tr(SE[m].n[0], SE[m].n[1]);
      var sec = mk('div'); sec.id = 'hm-sea-set'; sec.className = 'card';
      var row = mk('div', 'display:flex;align-items:center;justify-content:space-between;gap:8px');
      var tx = mk('div'); tx.appendChild(mk('b', '', tr('🎨 الثيمات الموسمية', '🎨 Seasonal themes'))); tx.appendChild(mk('div', 'font-size:.85em;opacity:.75', tr('رمضان · العيدين · الصيف · الشتاء — الحالة: ', 'Ramadan · Eids · Summer · Winter — status: ') + lbl));
      row.appendChild(tx); row.appendChild(btn(tr('تغيير', 'Change'), function () { sheet(); }, 'min-height:44px')); sec.appendChild(row);
      anchor.parentNode.insertBefore(sec, anchor);
    } catch (e) { console.error('hm-seasons settings', e); }
  }

  /* ---------- الإشعارات (تهنئة/بداية الموسم) ---------- */
  function seaItems(now) {
    var out = []; var a = active(); if (!a) return out;
    var t0 = nowIso();
    for (var i = 0; i < 3; i++) {
      var d = addDays(t0, i), s = seasonOf(d); if (!s || s.day !== 1 || s.k === 'summer' || s.k === 'winter') continue;
      if (mode() !== 'auto' && mode() !== s.k) continue;
      var ts = new Date(d + 'T08:00:00').getTime(); if (!(ts > now + 3000)) continue;
      var body = s.k === 'ramadan' ? tr('رمضان كريم! ابدأ يومك بخطوة صغيرة وخلّي الأساسيات ثابتة.', 'Ramadan Kareem! Start with one small step and keep the essentials steady.')
        : s.k === 'eidfitr' ? tr('كل عام وانت بخير 🎉 خدها خفيفة النهارده وخصّص وقت للأهل.', 'Eid Mubarak 🎉 Keep today light and make time for family.')
          : tr('كل عام وانت بخير 🐑 خدها خفيفة وخصّص وقت للأهل والعطاء.', 'Eid Mubarak 🐑 Keep today light — make time for family and giving.');
      out.push({ id: 'g:sea' + s.k + '|' + d + '|08:00', hid: '', date: d, ts: ts, title: SE[s.k].ic + ' ' + (s.k === 'ramadan' ? tr('رمضان كريم', 'Ramadan Kareem') : tr('عيد مبارك', 'Eid Mubarak')), body: body, gen: 1, color: SE[s.k].ac[0] });
    }
    return out;
  }
  function hookNtf() {
    var p = window.__hmNtfX; if (p && p.__hmSea) return;
    var w = function (out, c) {
      var o = out; try { if (p) o = p(out, c) || out; } catch (e) { o = out; }
      try { o = o.concat(seaItems((c && c.now) || Date.now())); } catch (e) { }
      return o;
    };
    w.__hmSea = 1; window.__hmNtfX = w;
  }

  /* ---------- ربط بالـ render ---------- */
  function hookRender() {
    if (typeof window.render !== 'function' || window.render.__hmSea) return;
    var r = window.render, w = function () { var x = r.apply(this, arguments); card(); settingsEntry(); return x; };
    w.__hmSea = true; render = w; window.render = w;
  }
  function init() { hookRender(); hookNtf(); applyLook(); card(); settingsEntry(); }
  window.hmSeasons = { seasonOf: seasonOf, hijri: hijri, active: active, mode: mode, upcoming: upcoming, apply: applyLook, sheet: sheet, items: seaItems };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  document.addEventListener('visibilitychange', function () { if (!document.hidden) applyLook(); });
})();
