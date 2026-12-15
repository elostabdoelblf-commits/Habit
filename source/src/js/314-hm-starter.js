/* ===== بداية سريعة (Onboarding): تظهر مرة واحدة بس لحساب فاضي ، وتتخطّى بضغطة =====
   - المستخدم يختار 1–3 أهداف، فبتتعمل له عادات صغيرة جاهزة (يومية، خطوة بسيطة)، ويختار الشاشة بسيطة/كاملة.
   - مش بتظهر لأي حد عنده عادات، ولا بتلمس أي بيانات موجودة. العلم: S.set.starterDone. */
(function () {
  'use strict';
  if (window.__hmStarter) return; window.__hmStarter = 1;
  var G = [
    { k: 'sleep', ic: '😴', a: 'أنام بدري', e: 'Sleep earlier', h: ['أنام قبل 11:30 م', 'Lights out by 11:30 pm'] },
    { k: 'move', ic: '🏃', a: 'أتحرك أكتر', e: 'Move more', h: ['مشي 10 دقائق', 'Walk 10 minutes'] },
    { k: 'read', ic: '📚', a: 'أقرأ / أذاكر', e: 'Read / study', h: ['قراءة أو مذاكرة 10 دقائق', 'Read or study 10 minutes'] },
    { k: 'pray', ic: '🕌', a: 'ورد يومي', e: 'Daily devotion', h: ['ورد يومي 5 دقائق', 'Daily devotion 5 minutes'] },
    { k: 'water', ic: '💧', a: 'مياه أكتر', e: 'Drink water', h: ['كوب مياه بعد الاستيقاظ', 'A glass of water after waking'] },
    { k: 'focus', ic: '📵', a: 'تركيز بدون موبايل', e: 'Phone-free focus', h: ['25 دقيقة تركيز بدون موبايل', '25 min phone-free focus'] }
  ];
  function ar() { try { return LG() === 'ar'; } catch (e) { return true; } }
  function tr(a, b) { return ar() ? a : b; }
  function el(tag, txt, st) { var n = document.createElement(tag); if (txt != null) n.textContent = txt; if (st) n.style.cssText = st; return n; }
  function need() {
    try {
      if (navigator.webdriver && !window.__hmStarterTest) return false;
      if (!S || !Array.isArray(S.habits)) return false;
      if (S.habits.length) return false;
      if (S.set && S.set.starterDone) return false;
      return true;
    } catch (e) { return false; }
  }
  function ready() { return !document.getElementById('hmLock') && !document.getElementById('hmAuth') && !document.getElementById('hmw') && !document.getElementById('wl') && !document.documentElement.hasAttribute('hm-locked'); }
  function close() { var o = document.getElementById('hmStarter'); if (o) o.remove(); }
  function done() { S.set = S.set || {}; S.set.starterDone = 1; try { save(); } catch (e) { } }
  function create(keys) {
    var n = 0;
    keys.forEach(function (k, i) {
      var g = G.filter(function (x) { return x.k === k; })[0]; if (!g) return;
      S.habits.push({ id: 'h' + Date.now() + '_' + i, created: T, name: tr(g.h[0], g.h[1]), ic: g.ic, kind: 'build', prio: 2, pts: 3, fric: 3, env: 5, freq: { t: 'daily', n: 1, days: [], h: '' }, rem: { on: false }, why: '', desc: '', when: '', where: '', what: '', min: '', std: '', max: '', em: '', pt: 1 });
      n++;
    });
    return n;
  }
  function show() {
    if (document.getElementById('hmStarter') || !need()) return;
    var sel = [], simple = false;
    var o = el('div', null, 'position:fixed;inset:0;z-index:99998;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:16px;direction:' + (ar() ? 'rtl' : 'ltr'));
    o.id = 'hmStarter'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', tr('بداية سريعة', 'Quick start'));
    var b = el('div', null, 'background:var(--card,#fff);color:var(--ink,#111);border-radius:22px;max-width:430px;width:100%;max-height:92vh;overflow:auto;padding:20px;box-shadow:0 20px 60px rgba(0,0,0,.45);font-family:inherit');
    b.appendChild(el('div', '🚀 ' + tr('ابدأ في دقيقة', 'Start in a minute'), 'font-weight:800;font-size:19px;margin-bottom:4px'));
    b.appendChild(el('div', tr('اختار لحد 3 أهداف، وهنجهّز لك عادات صغيرة وسهلة تبدأ بيها اليوم. تقدر تعدّلها أو تمسحها بعدين.', 'Pick up to 3 goals and we will create small, easy habits to start today. You can edit or delete them later.'), 'font-size:14px;line-height:1.7;opacity:.85;margin-bottom:12px'));
    var grid = el('div', null, 'display:grid;grid-template-columns:1fr 1fr;gap:8px');
    var chips = {};
    G.forEach(function (g) {
      var c = el('button', g.ic + ' ' + tr(g.a, g.e), 'padding:12px 8px;border-radius:14px;border:1.5px solid rgba(128,128,128,.4);background:transparent;color:inherit;font:inherit;font-weight:700;font-size:14px;cursor:pointer');
      c.type = 'button'; c.setAttribute('aria-pressed', 'false'); c.setAttribute('data-k', g.k); chips[g.k] = c;
      c.onclick = function () {
        var i = sel.indexOf(g.k);
        if (i >= 0) sel.splice(i, 1); else if (sel.length < 3) sel.push(g.k); else return;
        Object.keys(chips).forEach(function (k) { var on = sel.indexOf(k) >= 0; chips[k].setAttribute('aria-pressed', on ? 'true' : 'false'); chips[k].style.borderColor = on ? '#2dd4bf' : 'rgba(128,128,128,.4)'; chips[k].style.background = on ? 'rgba(45,212,191,.16)' : 'transparent'; });
        go.textContent = sel.length ? tr('ابدأ بـ ' + sel.length + ' عادات', 'Start with ' + sel.length + ' habits') : tr('ابدأ', 'Start');
      };
      grid.appendChild(c);
    });
    b.appendChild(grid);
    b.appendChild(el('div', tr('شكل الشاشة الرئيسية:', 'Home screen style:'), 'font-weight:700;font-size:14px;margin:14px 0 6px'));
    var row = el('div', null, 'display:flex;gap:8px');
    var full = el('button', tr('كاملة', 'Full'), 'flex:1;padding:11px;border-radius:12px;border:1.5px solid #2dd4bf;background:rgba(45,212,191,.16);color:inherit;font:inherit;font-weight:700;cursor:pointer');
    var sim = el('button', tr('بسيطة (عادات اليوم فقط)', 'Simple (today only)'), 'flex:1;padding:11px;border-radius:12px;border:1.5px solid rgba(128,128,128,.4);background:transparent;color:inherit;font:inherit;font-weight:700;cursor:pointer');
    full.type = sim.type = 'button'; full.id = 'hmStFull'; sim.id = 'hmStSimple';
    function setV(s) { simple = s; full.style.borderColor = s ? 'rgba(128,128,128,.4)' : '#2dd4bf'; full.style.background = s ? 'transparent' : 'rgba(45,212,191,.16)'; sim.style.borderColor = s ? '#2dd4bf' : 'rgba(128,128,128,.4)'; sim.style.background = s ? 'rgba(45,212,191,.16)' : 'transparent'; full.setAttribute('aria-pressed', s ? 'false' : 'true'); sim.setAttribute('aria-pressed', s ? 'true' : 'false'); }
    full.onclick = function () { setV(false); }; sim.onclick = function () { setV(true); }; setV(false);
    row.appendChild(full); row.appendChild(sim); b.appendChild(row);
    var act = el('div', null, 'display:flex;gap:10px;margin-top:16px');
    var go = el('button', tr('ابدأ', 'Start'), 'flex:2;padding:13px;border:0;border-radius:12px;background:#2dd4bf;color:#04201c;font-weight:800;font-size:15px;cursor:pointer');
    var skip = el('button', tr('تخطّي', 'Skip'), 'flex:1;padding:13px;border:1px solid rgba(128,128,128,.4);border-radius:12px;background:transparent;color:inherit;font-weight:700;font-size:15px;cursor:pointer');
    go.type = skip.type = 'button'; go.id = 'hmStGo'; skip.id = 'hmStSkip';
    go.onclick = function () {
      var n = create(sel); done();
      if (simple && typeof window.hmInSimple === 'function') { try { window.hmInSimple(true); } catch (e) { } }
      close(); try { if (typeof save === 'function') save(); render(); if (n) toast('✅ ' + tr('اتضافت ' + n + ' عادات. بالتوفيق!', n + ' habits added. Good luck!')); } catch (e) { }
    };
    skip.onclick = function () { done(); close(); };
    act.appendChild(go); act.appendChild(skip); b.appendChild(act); o.appendChild(b); document.body.appendChild(o);
    try { go.focus(); } catch (e) { }
  }
  function boot() {
    if (!need()) return; var n = 0;
    var w = setInterval(function () { if (!need()) { clearInterval(w); return; } if (ready()) { clearInterval(w); show(); } else if (++n > 200) clearInterval(w); }, 500);
  }
  window.hmStarter = { show: show, need: need };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else setTimeout(boot, 1500);
})();
