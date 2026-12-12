/* ===== Habit Mentality · حدود النسخة المجانية (بتشتغل بس لما Pro يتفعّل وتنتهي التجربة: hmPro.limited()) =====
   - 5 ثيمات بس · الإعدادات المتقدمة والذكاء الاصطناعي مقفولين · الإشعارات بسيطة · تصدير PDF مقفول
   - التركيز بسيط (من غير أصوات/إيقاف مؤقت/إحصائيات/سجل/ضبط متقدم) · مرفقات الملاحظات: 2 يوميًا
   - شاشة الدخول: عبارة «سجّل وابدأ تجربة مجانية». كل ده خامل طول ما enabled=false. */
(function () {
  'use strict';
  var P = window.hmPro; if (!P) return;
  var FREE_THEMES = 5, FREE_ATT = 2;
  function lim() { return P.limited(); }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function say(m) { try { toast(m); } catch (e) { } }

  /* ---------- 1) الثيمات ---------- */
  try {
    var s0 = window.sset;
    if (typeof s0 === 'function') {
      window.sset = sset = function (k, v) {
        if (k === 'theme' && lim() && +v >= FREE_THEMES) { P.open('themes'); return; }
        return s0.apply(this, arguments);
      };
    }
  } catch (e) { console.error('hm-pro-limits theme', e); }

  /* ---------- 2) مرفقات الملاحظات (2 يوميًا) ---------- */
  function attLeft() { var p = S.pro = S.pro || {}; if (!p.att || p.att.d !== T) p.att = { d: T, n: 0 }; return Math.max(0, FREE_ATT - p.att.n); }
  function attUse(n) { S.pro.att.n += n; try { save(); } catch (e) { } }
  try {
    var a0 = window.nxAdd;
    if (typeof a0 === 'function') {
      window.nxAdd = function (inp) {
        if (!lim()) return a0.apply(this, arguments);
        var fs = [].slice.call((inp && inp.files) || []); if (!fs.length) return;
        var ok = fs.slice(0, attLeft()); try { inp.value = ''; } catch (e) { }
        if (fs.length > ok.length) { say('الحد المجاني: ' + FREE_ATT + ' مرفقات في اليوم'); P.open('notes'); }
        if (!ok.length) return;
        attUse(ok.length);
        return a0.call(this, { files: ok, value: '' });
      };
    }
    var p0 = window.nxPaste;
    if (typeof p0 === 'function') {
      window.nxPaste = function (ev) {
        var fs = ev && ev.clipboardData && ev.clipboardData.files;
        if (lim() && fs && fs.length) {
          if (attLeft() < fs.length) { ev.preventDefault(); say('الحد المجاني: ' + FREE_ATT + ' مرفقات في اليوم'); P.open('notes'); return; }
          attUse(fs.length);
        }
        return p0.apply(this, arguments);
      };
    }
  } catch (e) { console.error('hm-pro-limits notes', e); }

  /* ---------- 3) التركيز: وظائف البرو ---------- */
  ['hmFcPause', 'hmFcPlus', 'hmFcSnd'].forEach(function (n) {
    try { var f = window[n]; if (typeof f !== 'function') return; window[n] = function () { if (lim()) { P.open('focus'); return; } return f.apply(this, arguments); }; } catch (e) { }
  });

  /* ---------- واجهة القفل ---------- */
  function lockCard(feature, title, desc) {
    var c = el('div', 'card hmpro-sec'); c.setAttribute('data-hmpro', feature);
    c.appendChild(el('h3', null, '🔒 ' + title));
    c.appendChild(el('div', 'mut', desc));
    var b = el('button', 'pri', '⭐ افتح Pro'); b.type = 'button'; b.style.marginTop = '10px'; b.onclick = function () { P.open(feature); };
    c.appendChild(b); return c;
  }
  function hide(n) { if (n && !n.dataset.hmproH) { n.dataset.hmproH = '1'; n.style.display = 'none'; } }
  function lockBody(body, feature, title, desc) {
    [].slice.call(body.children).forEach(function (c) { if (!c.classList.contains('hmpro-sec')) hide(c); });
    if (!body.querySelector(':scope > .hmpro-sec')) body.insertBefore(lockCard(feature, title, desc), body.firstChild);
  }
  function txt(n) { return ((n.querySelector && n.querySelector('h2,h3,summary')) || n).textContent || ''; }

  function setSweep() {
    var sd = document.getElementById('sdash'); if (!sd) return;
    var body = sd.children[1], sec = window.__setSec; if (!body || !sec) return;
    if (sec === 'ai') lockBody(body, 'ai', 'الذكاء الاصطناعي ضمن Pro', 'إعدادات المدرب والذكاء الاصطناعي متاحة في Pro.');
    else if (sec === 'adv') lockBody(body, 'adv', 'الإعدادات المتقدمة ضمن Pro', 'قفل التطبيق، سايرون، وقت الشاشة وباقي الأدوات المتقدمة متاحة في Pro.');
    else if (sec === 'prv') {
      var any = false;
      [].slice.call(body.querySelectorAll('.card')).forEach(function (c) { if (c.id === 'hm-pa' || /تصدير PDF|تقارير PDF/.test(txt(c))) { hide(c); any = true; } });
      if (any && !body.querySelector('.hmpro-sec')) body.insertBefore(lockCard('data', 'تصدير تقارير PDF ضمن Pro', 'نسختك الاحتياطية وتصدير البيانات (JSON / CSV) فاضلين مجانًا.'), body.firstChild);
    } else if (sec === 'ntf') {
      var dd = [].slice.call(sd.querySelectorAll('details')).filter(function (d) { return /إعدادات متقدمة/.test(txt(d)); });
      dd.forEach(hide);
      if (dd.length && !sd.querySelector('.hmpro-sec')) { var h = dd[0]; h.parentNode.insertBefore(lockCard('ntf', 'الإشعارات الاحترافية ضمن Pro', 'المجاني: الأنماط الجاهزة والتحكم الأساسي. المواعيد التفصيلية والذكية في Pro.'), h); }
    } else if (sec === 'app') {
      [].slice.call(sd.querySelectorAll('.thg > button')).forEach(function (b, i) {
        if (i >= FREE_THEMES && !b.dataset.hmproL) { b.dataset.hmproL = '1'; b.style.opacity = '.5'; b.appendChild(el('small', null, ' 🔒')); }
      });
    }
  }
  function focusSweep() {
    var v = document.getElementById('v'); if (!v || !v.querySelector('#hm-fr, .hm-fc-ring')) return;
    [].slice.call(v.querySelectorAll('.hm-fc-st')).forEach(hide);
    [].slice.call(v.querySelectorAll('.hm-fc-ls, .hm-fc-d')).forEach(hide);
    [].slice.call(v.querySelectorAll('[data-hm-click^="hmFcPause"], [data-hm-click^="hmFcPlus"]')).forEach(hide);
    [].slice.call(v.querySelectorAll('label')).forEach(function (l) {
      if (/صوت خلفي|Background sound|هتركز على إيه|What will you focus on/.test(l.textContent)) { hide(l); hide(l.nextElementSibling); }
    });
    var last = v.querySelector('.hm-fc-ring'); if (last && !v.querySelector('.hmpro-sec')) {
      var c = lockCard('focus', 'التركيز الاحترافي ضمن Pro', 'أصوات خلفية · إيقاف مؤقت و+5 د · نية الجلسة · إحصائيات وسجل الجلسات · ضبط متقدم.');
      v.appendChild(c);
    }
  }
  function sweep() {
    if (!lim() || typeof tab === 'undefined') return;
    if (tab === 'set') setSweep(); else if (tab === 'focus') focusSweep();
  }
  var raf = 0;
  function later() { if (raf) return; raf = requestAnimationFrame(function () { raf = 0; try { sweep(); } catch (e) { } }); }
  try {
    var r0 = render;
    render = function () { var r = r0.apply(this, arguments); later(); return r; };
    var v = document.getElementById('v'); if (v) new MutationObserver(later).observe(v, { childList: true, subtree: true });
  } catch (e) { console.error('hm-pro-limits render', e); }

  /* ---------- شاشة الدخول: عبارة التجربة المجانية ---------- */
  function promo() {
    var a = document.getElementById('hmAuth'); if (!a || document.getElementById('hmProAuth')) return;
    var d = el('div', null, '🎁 سجّل وابدأ تجربة مجانية لكل الميزات لمدة ' + (P.cfg.trialDays === 7 ? 'أسبوع' : P.cfg.trialDays + ' أيام'));
    d.id = 'hmProAuth'; d.style.cssText = 'margin:10px auto;padding:10px 14px;border-radius:14px;background:#ffffff26;font-weight:700;max-width:320px;line-height:1.6';
    var p = a.querySelector('p'); if (p && p.parentNode) p.parentNode.insertBefore(d, p.nextSibling); else a.insertBefore(d, a.firstChild);
  }
  try { new MutationObserver(promo).observe(document.body, { childList: true }); promo(); } catch (e) { }
})();
