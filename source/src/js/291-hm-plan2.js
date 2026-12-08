/* hm-plan2: تطوير واجهة التخطيط — أوضاع عرض (قائمة / خريطة الرؤية / خط زمني بالسحب / تركيز)، مراجعة أسبوعية مرشدة،
   جدولة اليوم بالسحب مع كشف التعارض، تنبيه استباقي بحلول، ربط الهدف القابل للقياس بعادة كمية، heatmap، واحتفال.
   بيتركّب فوق 290-hm-plan عبر window.__hmPlan بدون تغيير بياناته (أي حقل جديد اختياري: m.qh, P.snz, P.rev[k].a/en). */
(function () {
  'use strict';
  var A = window.__hmPlan; if (!A) return;
  var LV = A.LV, ORD = A.ORD, colr = A.colr;
  var MODES = [['list', '📋', 'قائمة'], ['map', '🌳', 'خريطة'], ['time', '📅', 'زمن'], ['cal', '🗓️', 'تقويم'], ['hab', '🎯', 'عادات'], ['dash', '📊', 'القيادة'], ['ai', '🧠', 'المساعد'], ['board', '🗂️', 'لوحة'], ['focus', '🎯', 'تركيز']];
  var M = 'list'; try { M = localStorage.getItem('hm_plm') || 'list'; } catch (e) { }
  if (!MODES.some(function (x) { return x[0] === M; })) M = 'list';
  var TY = 0, FK = 0; /* إزاحة سنة الخط الزمني + مؤشر تخطّي التركيز */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function frag(h) { var d = new DOMParser().parseFromString('<body>' + h + '</body>', 'text/html'), f = document.createDocumentFragment(); while (d.body.firstChild) f.appendChild(document.adoptNode(d.body.firstChild)); return f; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function P() { return A.P(); }
  function say(m, u) { try { toast(m, u); } catch (e) { } }
  function reduced() { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
  function dayDiff(a, b) { return Math.round((new Date(a + 'T12:00') - new Date(b + 'T12:00')) / 864e5); }

  /* ---------- CSS ---------- */
  function css() {
    if (document.getElementById('hm-plan2-css')) return; var s = document.createElement('style'); s.id = 'hm-plan2-css';
    s.textContent = '.p2m{display:grid;grid-template-columns:repeat(5,1fr);gap:4px;margin:8px 0}.p2m button{padding:8px 2px;font-size:.74rem;min-width:0;white-space:nowrap}.p2lv{width:auto!important;min-width:110px;padding:6px 10px;border-radius:10px;font-weight:700}.p2mr{margin-top:12px}.p2mr>summary{cursor:pointer;font-weight:700;padding:10px 4px}.p2m button.on{background:var(--a1,#0e7c7b);color:#fff}' +
      '.p2in{animation:p2in .25s ease both}@keyframes p2in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}@media (prefers-reduced-motion:reduce){.p2in{animation:none}}' +
      '.p2r{--p:0;--c:#22c55e;width:42px;height:42px;border-radius:50%;background:conic-gradient(var(--c) calc(var(--p)*1%),#8883 0);display:inline-flex;align-items:center;justify-content:center;flex:none;position:relative}' +
      '.p2r:after{content:"";position:absolute;inset:5px;border-radius:50%;background:var(--card,#fff)}.p2r b{position:relative;z-index:1;font-size:.68rem}' +
      '.p2n{display:flex;align-items:center;gap:8px;padding:6px 0}.p2n .t{flex:1;min-width:0;text-align:start;background:none;border:0;padding:2px;font-weight:700}.p2k{margin-inline-start:14px;border-inline-start:2px solid #8883;padding-inline-start:8px}' +
      '.p2trk{position:relative;direction:ltr;height:46px;background:#8881;border-radius:8px;margin:2px 0 8px;overflow:hidden}.p2bar{position:absolute;top:5px;bottom:5px;min-width:36px;border-radius:8px;color:#fff;font-size:.72rem;font-weight:700;box-shadow:0 1px 4px #0003;display:flex;align-items:center;justify-content:center;touch-action:pan-y;cursor:grab;user-select:none;overflow:hidden}' +
      '.p2tk{position:absolute;top:0;bottom:0;width:1px;background:#8884}.p2td{position:absolute;top:0;bottom:0;width:2px;background:#ef4444}' +
      '.p2hm{display:grid;grid-auto-flow:column;grid-template-rows:repeat(7,1fr);gap:3px;direction:ltr}.p2hm i{width:100%;aspect-ratio:1;border-radius:3px;background:#8882;display:block}' +
      '.p2h{display:flex;align-items:center;gap:8px;min-height:40px;border-top:1px solid #8882}.p2h>span{width:46px;font-size:.7rem;color:#889}.p2h .sl{flex:1;min-height:38px;display:flex;flex-wrap:wrap;gap:4px;padding:3px;border-radius:8px}.p2h.cf .sl{background:#ef44441a;outline:1px solid #ef4444}' +
      '.p2c{padding:6px 10px;border-radius:12px;background:#8882;font-size:.8rem;touch-action:none;user-select:none}.p2c.sel{outline:2px solid var(--a1,#0e7c7b)}.p2c.dn{text-decoration:line-through;opacity:.6}' +
      '.p2f{text-align:center;padding:22px 14px}.p2f .big{font-size:1.35rem;font-weight:800;margin:10px 0}.p2f button.go{font-size:1.1rem;padding:14px 26px}' +
      '.p2q label{display:block;margin-top:10px;font-weight:700}.p2q textarea{width:100%}';
    document.head.appendChild(s);
  }

  /* ---------- احتفال ---------- */
  function confetti() {
    try { if (navigator.vibrate) navigator.vibrate(25); } catch (e) { }
    if (reduced()) { say('🎉 إنجاز!'); return; }
    try {
      var c = document.createElement('canvas'), W = c.width = innerWidth, H = c.height = innerHeight; c.setAttribute('aria-hidden', 'true');
      c.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2147483600'; document.body.appendChild(c);
      var x = c.getContext('2d'), cols = ['#22c55e', '#f59e0b', '#3b82f6', '#ef4444', '#a855f7', '#14b8a6'], ps = [], i;
      for (i = 0; i < 70; i++) ps.push({ x: W / 2 + (Math.random() - .5) * 80, y: H * .6, vx: (Math.random() - .5) * 9, vy: -6 - Math.random() * 8, s: 4 + Math.random() * 5, c: cols[i % cols.length], r: Math.random() * 6 });
      var t0 = performance.now();
      (function f(t) {
        var k = t - t0; x.clearRect(0, 0, W, H);
        ps.forEach(function (p) { p.vy += .35; p.x += p.vx; p.y += p.vy; p.r += .2; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.globalAlpha = Math.max(0, 1 - k / 1500); x.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * .6); x.restore(); });
        if (k < 1500) requestAnimationFrame(f); else c.remove();
      })(t0);
    } catch (e) { }
  }

  /* ---------- هدف قابل للقياس مربوط بعادة كمية ---------- */
  function autoKR() {
    var ch = false;
    P().items.forEach(function (it) {
      if (!it.m || !it.m.qh) return; var h = A.hab(it.m.qh); if (!h) { delete it.m.qh; ch = true; return; }
      var per = A.perOfKey(it.per), sum = 0; per.days.forEach(function (d) { if (d <= T) sum += +(((S.qv || {})[d] || {})[h.id]) || 0; });
      sum = Math.round(sum * 100) / 100; var c = it.m.t >= it.m.s ? it.m.s + sum : it.m.s - sum;
      if (it.m.c !== c) { it.m.c = c; ch = true; }
    });
    if (ch) { try { save(); } catch (e) { } }
  }
  function forecast(it) { /* توقّع الوصول بالمعدل الحالي */
    if (!it.m || it.done) return null; var per = A.perOfKey(it.per), el = dayDiff(T, per.days[0]) + 1; if (el < 3 || T < per.days[0]) return null;
    var gain = it.m.c - it.m.s, need = it.m.t - it.m.c; if ((it.m.t - it.m.s) * need <= 0) return { ok: 1, t: '✅ وصلت للهدف' };
    if (gain * (it.m.t - it.m.s) <= 0) return { ok: 0, t: '⚠️ مفيش تقدّم لسه' };
    var rate = gain / el, left = Math.ceil(need / rate), eta = addD(T, left), last = per.days[per.days.length - 1];
    return eta <= last ? { ok: 1, t: '📈 بالمعدل ده هتوصل ~' + fd(eta) } : { ok: 0, t: '⚠️ بالمعدل ده مش هتوصل قبل ' + fd(last) };
  }

  /* ---------- شريط الأوضاع ---------- */
  function modeBar() {
    return '<div class="p2m" role="tablist" aria-label="طريقة العرض">' + MODES.map(function (m) { return '<button role="tab" aria-selected="' + (M === m[0]) + '" class="' + (M === m[0] ? 'on' : '') + '" data-hm-click="hmP2Mode(\'' + m[0] + '\')">' + m[1] + ' ' + m[2] + '</button>'; }).join('') +
      '<button data-hm-click="hmP2Day()" aria-label="جدولة اليوم">📆 جدولة</button></div>';
  }
  window.hmP2Mode = function (m) { M = m; FK = 0; try { localStorage.setItem('hm_plm', m); } catch (e) { } try { window.__pv++; } catch (e) { } render(); };

  /* ---------- خريطة الرؤية ---------- */
  function node(it, seen, depth) {
    if (seen[it.id] || depth > 5) return ''; seen[it.id] = 1;
    var pr = A.prog(it), pc = A.pace(it, pr), fc = forecast(it), kids = A.kids(it.id).sort(function (a, b) { return ORD.indexOf(a.lv) - ORD.indexOf(b.lv) || (a.per < b.per ? -1 : 1); });
    var per = A.perOfKey(it.per), inner = kids.map(function (k) { return node(k, seen, depth + 1); }).join('');
    var row = '<div class="p2n"><span class="p2r" style="--p:' + pr.p + ';--c:' + colr(pr.p) + '"><b>' + pr.p + '</b></span><button class="t" data-hm-click="hmPlOpen(\'' + esc(it.id) + '\')">' + esc(it.t) +
      '<div class="mut" style="font-weight:400;font-size:.72rem">' + LV[it.lv] + ' · ' + esc(per.label) + (pc ? ' · <span style="color:' + pc.c + '">' + pc.t + '</span>' : '') + (it.done ? ' · ✔️' : '') + (fc ? ' · <span style="color:' + (fc.ok ? '#22c55e' : '#ef4444') + '">' + esc(fc.t) + '</span>' : '') + '</div></button></div>';
    return '<div>' + row + (inner ? '<div class="p2k">' + inner + '</div>' : '') + '</div>';
  }
  function mapView() {
    var p = P(), yr = String(new Date(T + 'T12:00').getFullYear()), ids = {}; p.items.forEach(function (x) { ids[x.id] = 1; });
    var roots = p.items.filter(function (x) { return (!x.par || !ids[x.par]) && (!x.done || x.per.indexOf(yr) >= 0); }).sort(function (a, b) { return ORD.indexOf(a.lv) - ORD.indexOf(b.lv) || (a.per < b.per ? -1 : 1); });
    var seen = {}, all = p.items.length ? Math.round(p.items.reduce(function (a, x) { return a + A.prog(x).p; }, 0) / p.items.length) : null;
    var h = '<div class="p2in"><div class="card"><div class="row sp"><div><h3 style="margin:0">🌟 رؤيتي</h3><div class="mut">' + (p.vision ? esc(p.vision) : 'اكتب رؤيتك من وضع «قائمة» في الأسبوع/الشهر/السنة') + '</div></div>' +
      (all == null ? '' : '<span class="p2r" style="--p:' + all + ';--c:' + colr(all) + '"><b>' + all + '</b></span>') + '</div>' +
      '<div class="mut" style="margin-top:6px"><span style="color:#22c55e">●</span> ≥80 &nbsp;<span style="color:#f59e0b">●</span> 50–79 &nbsp;<span style="color:#ef4444">●</span> أقل من 50</div></div>';
    h += roots.length ? '<div class="card">' + roots.map(function (r) { return node(r, seen, 0); }).join('') + '</div>' : '<div class="card mut">لسه مفيش أهداف. ابدأ بهدف سنوي كبير وفرّعه لأهداف أصغر، وهتظهر هنا كشجرة.<div style="margin-top:8px"><button class="pri" data-hm-click="hmPlNew()">＋ هدف</button></div></div>';
    return h + '</div>';
  }

  /* ---------- الخط الزمني ---------- */
  function timeView() {
    var yr = new Date(T + 'T12:00').getFullYear() + TY, yp = A.perOfKey('y' + yr), n = yp.days.length, y0 = yp.start, y1 = yp.days[n - 1];
    var its = P().items.map(function (x) { var pr = A.perOfKey(x.per); return { x: x, per: pr, a: pr.days[0], b: pr.days[pr.days.length - 1] }; })
      .filter(function (o) { return o.a <= y1 && o.b >= y0; }).sort(function (a, b) { return ORD.indexOf(a.x.lv) - ORD.indexOf(b.x.lv) || (a.a < b.a ? -1 : 1); }).slice(0, 60);
    var ticks = ''; for (var m = 0; m < 12; m++) { var ms = yr + '-' + pad(m + 1) + '-01'; ticks += '<i class="p2tk" style="left:' + (dayDiff(ms, y0) / n * 100).toFixed(2) + '%"></i>'; }
    var td = (T >= y0 && T <= y1) ? '<i class="p2td" style="left:' + (dayDiff(T, y0) / n * 100).toFixed(2) + '%"></i>' : '';
    var h = '<div class="p2in"><div class="row sp"><button data-hm-click="hmP2Yr(-1)" aria-label="السنة السابقة">▶</button><b>سنة ' + yr + '</b><button data-hm-click="hmP2Yr(1)" aria-label="السنة التالية">◀</button></div>' +
      '<div class="mut" style="margin:4px 0">اسحب الشريط يمين/شمال لنقل الهدف لفترة تانية، أو اضغط عليه لفتحه.</div><div class="card">';
    if (!its.length) h += '<div class="mut">مفيش أهداف في ' + yr + '.</div>';
    its.forEach(function (o) {
      var pr = A.prog(o.x), i0 = Math.max(0, dayDiff(o.a, y0)), i1 = Math.min(n - 1, dayDiff(o.b, y0));
      h += '<div><div style="font-size:.78rem">' + esc(o.x.t) + ' <span class="mut">· ' + LV[o.x.lv] + '</span></div><div class="p2trk">' + ticks + td +
        '<div class="p2bar" data-id="' + esc(o.x.id) + '" data-i0="' + i0 + '" data-n="' + n + '" data-a="' + o.a + '" role="button" tabindex="0" aria-label="' + esc(o.x.t) + '" style="left:min(' + (i0 / n * 100).toFixed(2) + '%,calc(100% - 36px));width:' + Math.max(1.2, (i1 - i0 + 1) / n * 100).toFixed(2) + '%;background:' + colr(pr.p) + '">' + pr.p + '%</div></div></div>';
    });
    h += '<div class="mut" style="direction:ltr;display:flex;justify-content:space-between;font-size:.62rem"><span>Jan</span><span>Mar</span><span>Jun</span><span>Sep</span><span>Dec</span></div></div></div>';
    return h;
  }
  window.hmP2Yr = function (d) { TY += d; try { window.__pv++; } catch (e) { } render(); };
  var DRG = null;
  document.addEventListener('pointerdown', function (e) {
    var b = e.target && e.target.closest && e.target.closest('.p2bar'); if (!b) return;
    DRG = { b: b, x: e.clientX, w: b.parentNode.getBoundingClientRect().width, mv: 0 }; try { b.setPointerCapture(e.pointerId); } catch (x) { }
  });
  document.addEventListener('pointermove', function (e) { if (!DRG) return; var dx = e.clientX - DRG.x; if (Math.abs(dx) > 5) DRG.mv = 1; if (DRG.mv) DRG.b.style.transform = 'translateX(' + dx + 'px)'; });
  function endDrag(e, cancel) {
    if (!DRG) return; var g = DRG; DRG = null; g.b.style.transform = ''; if (cancel) return;
    var id = g.b.getAttribute('data-id'), it = A.item(id); if (!it) return;
    if (!g.mv) { window.hmPlOpen(id); return; }
    var dx = e.clientX - g.x, n = +g.b.getAttribute('data-n'), shift = Math.round(dx / g.w * n); if (!shift) return;
    var ns = addD(g.b.getAttribute('data-a'), shift), nk = A.keyFor(it.lv, ns); if (nk === it.per) return;
    var oldPer = it.per, oldPar = it.par; it.per = nk;
    if (it.par) { var par = A.item(it.par); if (!par || A.perOfKey(par.per).days.indexOf(ns) < 0) it.par = ''; }
    A.sync(it); A.commit(1); say('📅 اتنقل لـ ' + A.perOfKey(nk).label, function () { it.per = oldPer; it.par = oldPar || ''; A.sync(it); A.commit(1); });
  }
  document.addEventListener('pointerup', function (e) { endDrag(e, 0); });
  document.addEventListener('pointercancel', function (e) { endDrag(e, 1); });
  document.addEventListener('keydown', function (e) { var b = e.target && e.target.classList && e.target.classList.contains('p2bar') ? e.target : null; if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); window.hmPlOpen(b.getAttribute('data-id')); } });

  /* ---------- heatmap ---------- */
  function heatmap() {
    var end = T, wsd = wStart(T), start = addD(wsd, -7 * 11), cells = '', d;
    for (d = start; d <= addD(wsd, 6); d = addD(d, 1)) {
      var p = d > T ? null : A.dpct(d), bg = p == null ? '' : 'background:' + colr(p) + ';opacity:' + (0.3 + 0.7 * Math.min(100, p) / 100).toFixed(2);
      cells += '<i title="' + d + (p == null ? '' : ' · ' + p + '%') + '" style="' + bg + (d === T ? ';outline:2px solid var(--a1,#0e7c7b)' : '') + '"></i>';
    }
    return '<div class="card"><h3>🔥 آخر 12 أسبوع</h3><div class="p2hm" role="img" aria-label="خريطة حرارة الإنجاز اليومي">' + cells + '</div></div>';
  }

  /* ---------- تنبيه استباقي ---------- */
  function lateItems() {
    var P0 = P(), sn = P0.snz || {};
    return P0.items.filter(function (x) { if (sn[x.id] === T) return false; var pc = A.pace(x, A.prog(x)); return pc && pc.k === 'late'; });
  }
  function alertCards() {
    var L = lateItems(); return L.slice(0, 1).map(function (it) {
      var pr = A.prog(it), per = A.perOfKey(it.per), left = per.days.filter(function (d) { return d >= T; }).length, ts = A.tasksOf(it.id).filter(function (x) { return !x.t.d; }), od = ts.filter(function (x) { return x.d < T; }).length;
      var el = (per.days.indexOf(T) + 1) / per.days.length * 100, gap = Math.round(el - pr.p), id = esc(it.id);
      return '<div class="card" style="border:1px solid #ef4444"><b>⚠️ «' + esc(it.t) + '» متأخر ~' + Math.max(1, gap) + '% عن الخطة</b><div class="mut">فاضل ' + left + ' يوم' + (ts.length ? ' و' + ts.length + ' مهمة' : '') + '. اختار حل بدل ما تضغط على نفسك:</div>' +
        '<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px">' + (od ? '<button data-hm-click="hmP2Al(\'spread\',\'' + id + '\')">⚖️ وزّع المتأخر على باقي الأيام</button>' : '') +
        '<button data-hm-click="hmP2Al(\'next\',\'' + id + '\')">⏭ أجّله للفترة الجاية</button><button data-hm-click="hmP2Al(\'snz\',\'' + id + '\')">🙈 تجاهل النهارده</button></div>' + (L.length > 1 ? '<div class="mut" style="margin-top:6px">+ ' + (L.length - 1) + ' أهداف تانية متأخرة (بتظهر بعد حل ده)</div>' : '') + '</div>';
    }).join('');
  }
  window.hmP2Al = function (act, id) {
    var it = A.item(id); if (!it) return;
    if (act === 'snz') { var p = P(); (p.snz = p.snz || {})[id] = T; A.commit(1); return; }
    if (act === 'next') {
      var per = A.perOfKey(it.per), nk = A.keyFor(it.lv, addD(per.days[per.days.length - 1], 1)), old = it.per; it.per = nk; A.sync(it); A.commit(1);
      say('⏭ اتأجّل لـ ' + A.perOfKey(nk).label, function () { it.per = old; A.sync(it); A.commit(1); }); return;
    }
    if (act === 'spread') {
      var per2 = A.perOfKey(it.per), days = per2.days.filter(function (d) { return d >= T; }), mv = A.tasksOf(id).filter(function (x) { return !x.t.d && x.d < T; });
      if (!days.length || !mv.length) return; var undo = [];
      mv.sort(function (a, b) { return a.d < b.d ? -1 : 1; }).forEach(function (x, i) {
        var to = days[Math.min(days.length - 1, Math.floor(i * days.length / mv.length))], from = S.days[x.d]; if (!from || !from.tasks) return;
        var k = from.tasks.indexOf(x.t); if (k < 0) return; from.tasks.splice(k, 1); var z = S.days[to] = S.days[to] || {}; (z.tasks = z.tasks || []).push(x.t); undo.push([x.t, x.d, to]);
      });
      A.commit(1); say('⚖️ اتوزّعت ' + undo.length + ' مهمة', function () { undo.forEach(function (u) { var z = S.days[u[2]]; if (z && z.tasks) { var k = z.tasks.indexOf(u[0]); if (k >= 0) z.tasks.splice(k, 1); } (S.days[u[1]] = S.days[u[1]] || { tasks: [] }); (S.days[u[1]].tasks = S.days[u[1]].tasks || []).push(u[0]); }); A.commit(1); });
    }
  };

  /* ---------- تركيز ---------- */
  function cands() {
    var o = [], d, i;
    for (i = 6; i >= 0; i--) { d = addD(T, -i); (((S.days || {})[d] || {}).tasks || []).forEach(function (t) { if (t && !t.d && (d === T || t.pl)) o.push({ k: 't', t: t, d: d, od: d < T, tm: t.tm || '', pl: t.pl }); }); }
    o.sort(function (a, b) { return (b.od - a.od) || (a.tm ? 0 : 1) - (b.tm ? 0 : 1) || (a.tm < b.tm ? -1 : a.tm > b.tm ? 1 : 0); });
    var hs = (S.habits || []).filter(function (h) { try { return !h.ar && !(h.hid && h.hid.a) && dayCls(h, T) === 'pend'; } catch (e) { return false; } }).sort(function (a, b) { return (b.prio || 0) - (a.prio || 0); });
    return o.concat(hs.map(function (h) { return { k: 'h', h: h }; }));
  }
  function focusView() {
    var cs = cands(), dp = 0; try { dp = dayPct(T); } catch (e) { }
    var h = '<div class="p2in"><div class="card p2f"><span class="p2r" style="--p:' + dp + ';--c:' + colr(dp) + ';width:64px;height:64px"><b style="font-size:.9rem">' + dp + '%</b></span>';
    if (!cs.length) return h + '<div class="big">🎉 خلّصت كل اللي عليك النهارده</div><div class="mut">ارتاح، أو افتح «خريطة» لتخطيط الجاي.</div></div></div>';
    var c = cs[FK % cs.length], it = c.pl ? A.item(c.pl) : null;
    h += '<div class="mut" style="margin-top:8px">الخطوة الجاية · ' + (FK % cs.length + 1) + ' من ' + cs.length + '</div>';
    if (c.k === 't') h += '<div class="big">📌 ' + esc(c.t.t) + '</div><div class="mut">' + (c.od ? '⏰ متأخرة من ' + fd(c.d) : 'النهارده') + (c.tm ? ' · ' + esc(c.tm) : '') + (it ? ' · 🎯 ' + esc(it.t) : '') + '</div>';
    else h += '<div class="big">' + esc(c.h.ic || '🎯') + ' ' + esc(c.h.name) + '</div><div class="mut">عادة النهارده</div>';
    h += '<div class="row" style="justify-content:center;gap:10px;margin-top:16px"><button class="pri go" data-hm-click="hmP2Foc(\'done\')">✔ تمّت</button>' + (cs.length > 1 ? '<button data-hm-click="hmP2Foc(\'skip\')">⏭ التالي</button>' : '') + '</div></div></div>';
    return h;
  }
  window.hmP2Foc = function (act) {
    var cs = cands(); if (!cs.length) return; var c = cs[FK % cs.length];
    if (act === 'skip') { FK++; try { window.__pv++; } catch (e) { } render(); return; }
    if (c.k === 't') { c.t.d = 1; A.commit(1); } else { try { lvl(c.h.id, 2); } catch (e) { } try { render(); } catch (e) { } }
    var left = cands().length; if (!left) confetti();
  };

  /* ---------- جدولة اليوم ---------- */
  var DAYSEL = null, SELC = null, DR = null;
  function hr(tm) { var m = /^(\d{2}):(\d{2})$/.exec(tm || ''); return m ? +m[1] : null; }
  window.hmP2Day = function (d) {
    DAYSEL = d || DAYSEL || T; var old = document.getElementById('hm-p2day'); if (old) old.remove();
    var w = document.createElement('div'); w.id = 'hm-p2day'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#000a;display:flex;align-items:flex-end;justify-content:center';
    var box = document.createElement('div'); box.className = 'card'; box.style.cssText = 'width:100%;max-width:560px;margin:0;border-radius:18px 18px 0 0;padding:14px;max-height:92vh;overflow:auto'; w.appendChild(box);
    document.body.appendChild(w); drawDay(box);
    w.addEventListener('click', function (e) { if (e.target === w) { w.remove(); } });
  };
  function drawDay(box) {
    var d = DAYSEL, z = S.days[d] = S.days[d] || {}, ts = z.tasks = z.tasks || [], hrs = [], i;
    for (i = 5; i <= 23; i++) hrs.push(i);
    var by = {}; ts.forEach(function (t, k) { var hh = hr(t.tm); if (hh != null) (by[hh] = by[hh] || []).push(k); });
    function chip(k) { var t = ts[k]; return '<span class="p2c' + (t.d ? ' dn' : '') + (SELC === k ? ' sel' : '') + '" data-k="' + k + '" tabindex="0">' + (t.tm ? esc(t.tm) + ' ' : '') + esc(t.t) + '</span>'; }
    var un = []; ts.forEach(function (t, k) { if (hr(t.tm) == null) un.push(k); });
    var h = '<div class="row sp"><button data-p2="prev" aria-label="اليوم السابق">▶</button><b>' + fd(d) + (d === T ? ' · النهارده' : '') + '</b><button data-p2="next" aria-label="اليوم التالي">◀</button></div>' +
      '<div class="mut" style="margin:6px 0">اسحب المهمة لساعة، أو اضغطها ثم اضغط الساعة. الأحمر = تعارض.</div>' +
      '<div class="p2h" data-hr="-1"><span>بدون وقت</span><div class="sl">' + (un.length ? un.map(chip).join('') : '<span class="mut">—</span>') + '</div></div>';
    hrs.forEach(function (x) { var ks = by[x] || []; h += '<div class="p2h' + (ks.length > 1 ? ' cf' : '') + '" data-hr="' + x + '"><span>' + pad(x) + ':00</span><div class="sl">' + ks.map(chip).join('') + '</div></div>'; });
    h += '<div class="row" style="gap:6px;margin-top:10px"><input id="p2nt" maxlength="100" placeholder="＋ مهمة جديدة لليوم" style="flex:1"><button data-p2="add">إضافة</button><button data-p2="x">إغلاق</button></div>';
    box.replaceChildren(frag(h));
    box.onclick = function (e) {
      var t = e.target, a = t.closest && t.closest('[data-p2]'), c = t.closest && t.closest('.p2c'), sl = t.closest && t.closest('[data-hr]');
      if (a) { var v = a.getAttribute('data-p2'); if (v === 'x') { document.getElementById('hm-p2day').remove(); try { render(); } catch (x) { } } else if (v === 'prev' || v === 'next') { DAYSEL = addD(DAYSEL, v === 'prev' ? -1 : 1); SELC = null; drawDay(box); } else if (v === 'add') { var i0 = document.getElementById('p2nt'), s = (i0.value || '').trim(); if (s) { ts.push(A.mkTask(s, '', '')); delete ts[ts.length - 1].pl; try { save(); } catch (x) { } SELC = null; drawDay(box); } } return; }
      if (DR && DR.moved) return;
      if (c) { var k = +c.getAttribute('data-k'); SELC = SELC === k ? null : k; drawDay(box); return; }
      if (sl && SELC != null) place(box, SELC, +sl.getAttribute('data-hr'));
    };
    box.onpointerdown = function (e) { var c = e.target.closest && e.target.closest('.p2c'); if (!c) return; DR = { k: +c.getAttribute('data-k'), x: e.clientX, y: e.clientY, moved: 0, g: null }; try { c.setPointerCapture(e.pointerId); } catch (x) { } };
    box.onpointermove = function (e) {
      if (!DR) return; if (Math.abs(e.clientX - DR.x) + Math.abs(e.clientY - DR.y) > 8) DR.moved = 1;
      if (DR.moved) { if (!DR.g) { DR.g = document.createElement('div'); DR.g.className = 'p2c'; DR.g.textContent = ts[DR.k].t; DR.g.style.cssText = 'position:fixed;z-index:2147483600;pointer-events:none;opacity:.9'; document.body.appendChild(DR.g); } DR.g.style.left = (e.clientX + 6) + 'px'; DR.g.style.top = (e.clientY - 12) + 'px'; }
    };
    function up(e, cancel) {
      if (!DR) return; var r = DR; DR = null; if (r.g) r.g.remove(); if (!r.moved || cancel) return;
      var el = document.elementFromPoint(e.clientX, e.clientY), s = el && el.closest && el.closest('[data-hr]'); if (s) place(box, r.k, +s.getAttribute('data-hr'));
      setTimeout(function () { }, 0);
    }
    box.onpointerup = function (e) { var r = DR; up(e, 0); if (r && r.moved) { /* امنع click بعد السحب */ box.addEventListener('click', function (ev) { ev.stopPropagation(); }, { capture: true, once: true }); } };
    box.onpointercancel = function (e) { up(e, 1); };
  }
  function place(box, k, hh) {
    var ts = S.days[DAYSEL].tasks, t = ts[k]; if (!t) return;
    if (hh < 0) delete t.tm; else t.tm = pad(hh) + ':00';
    SELC = null; try { save(); } catch (e) { } drawDay(box);
    var cf = ts.filter(function (x) { return hr(x.tm) === hh; }).length > 1; if (cf && hh >= 0) say('⚠️ في تعارض في الساعة ' + pad(hh) + ':00');
  }

  /* ---------- مراجعة أسبوعية مرشدة ---------- */
  function revKey() { return 'w' + wStart(T); }
  function revDue() { var sd = (S.set && S.set.rvd != null) ? +S.set.rvd : 5, dow = new Date(T + 'T12:00').getDay(); var r = (P().rev || {})[revKey()]; return dow === sd && !(r && r.a); }
  function wkStats() {
    var per = A.perOfKey(revKey()), days = per.days.filter(function (d) { return d <= T; }), avg = null; try { avg = bp(days); } catch (e) { }
    var hs = (S.habits || []).filter(function (h) { return !h.ar; }).map(function (h) { var r = A.habRate(h, per.days); return { h: h, r: r == null ? null : Math.round(r * 100) }; }).filter(function (x) { return x.r != null; }).sort(function (a, b) { return b.r - a.r; });
    var tk = []; per.days.forEach(function (d) { (((S.days || {})[d] || {}).tasks || []).forEach(function (t) { tk.push(t); }); });
    var its = P().items.filter(function (x) { return x.per === per.key; });
    return { avg: avg, best: hs[0], worst: hs.length > 1 ? hs[hs.length - 1] : null, td: tk.filter(function (t) { return t.d; }).length, tn: tk.length, its: its };
  }
  var QS = ['🏆 أكبر إنجاز الأسبوع ده؟', '🧱 إيه اللي عطّلني؟', '📚 إيه اللي اتعلمته؟', '🔧 هغيّر إيه الأسبوع الجاي؟', '🎯 أولويتي الأسبوع الجاي؟'];
  window.hmP2Rev = function () {
    var old = document.getElementById('hm-p2rev'); if (old) old.remove(); var st = wkStats(), key = revKey(), rv = (P().rev || {})[key] || {}, a = rv.a || [];
    var w = document.createElement('div'); w.id = 'hm-p2rev'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#000a;display:flex;align-items:flex-end;justify-content:center';
    var h = '<div class="card p2q" style="width:100%;max-width:560px;margin:0;border-radius:18px 18px 0 0;padding:16px;max-height:92vh;overflow:auto"><h3>📝 المراجعة الأسبوعية</h3>' +
      '<div class="mut">إنجاز الأيام: <b>' + (st.avg == null ? '—' : st.avg + '%') + '</b> · مهام: ' + st.td + '/' + st.tn + (st.best ? ' · 🥇 ' + esc(st.best.h.name) + ' ' + st.best.r + '%' : '') + (st.worst ? ' · 🐢 ' + esc(st.worst.h.name) + ' ' + st.worst.r + '%' : '') + '</div>' +
      QS.map(function (q, i) { return '<label for="p2q' + i + '">' + q + '</label><textarea id="p2q' + i + '" rows="2" maxlength="400">' + esc(a[i] || '') + '</textarea>'; }).join('') +
      '<label>⚡ طاقتي الأسبوع ده</label><div class="row" style="gap:4px" id="p2en">' + [1, 2, 3, 4, 5].map(function (n) { return '<button type="button" data-en="' + n + '" class="' + (rv.en === n ? 'pri' : '') + '">' + n + '</button>'; }).join('') + '</div>' +
      '<div class="row" style="gap:6px;margin-top:12px;flex-wrap:wrap"><button type="button" id="p2ai">💡 اقترح خطة الأسبوع الجاي</button></div><div id="p2sg"></div>' +
      '<label>📅 يوم المراجعة الأسبوعية</label><select id="p2rd">' + [['6', 'السبت'], ['0', 'الأحد'], ['1', 'الاثنين'], ['2', 'الثلاثاء'], ['3', 'الأربعاء'], ['4', 'الخميس'], ['5', 'الجمعة']].map(function (x) { return '<option value="' + x[0] + '"' + (String((S.set && S.set.rvd != null) ? S.set.rvd : 5) === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select>' +
      '<div class="row" style="gap:8px;margin-top:14px"><button class="pri" id="p2ok">حفظ</button><button id="p2x">إلغاء</button></div></div>';
    w.appendChild(frag(h)); document.body.appendChild(w);
    var $ = function (q) { return w.querySelector(q); }, en = rv.en || 0, sg = [];
    w.addEventListener('click', function (e) { if (e.target === w) w.remove(); var b = e.target.closest && e.target.closest('[data-en]'); if (b) { en = +b.getAttribute('data-en'); w.querySelectorAll('[data-en]').forEach(function (x) { x.className = x === b ? 'pri' : ''; }); } });
    $('#p2x').onclick = function () { w.remove(); };
    function ans() { return QS.map(function (q, i) { return $('#p2q' + i).value.slice(0, 400); }); }
    function drawSg() { var box = $('#p2sg'); box.replaceChildren(frag(sg.length ? '<div style="margin-top:8px"><b>🎯 أهداف الأسبوع الجاي</b>' + sg.map(function (x, i) { return '<label class="chk" style="display:flex;gap:8px;margin-top:4px"><input type="checkbox" data-sg="' + i + '"' + (x.on ? ' checked' : '') + '> ' + esc(x.t) + '</label>'; }).join('') + '</div>' : '')); box.querySelectorAll('[data-sg]').forEach(function (c) { c.onchange = function () { sg[+c.getAttribute('data-sg')].on = c.checked; }; }); }
    $('#p2ai').onclick = async function () {
      var btn = $('#p2ai'); btn.disabled = true; btn.textContent = '⏳ بفكّر…'; var an = ans();
      var carry = st.its.filter(function (x) { return !x.done && A.prog(x).p < 100; }).map(function (x) { return { t: x.t, habits: [], tasks: [], carry: 1 }; }), out = null;
      try {
        out = await A.aiJson('أنت مدرّب إنتاجية. اكتب بالعامية المصرية. بيانات أسبوعي: إنجاز ' + st.avg + '% ، مهام ' + st.td + '/' + st.tn + '. إجاباتي: ' + JSON.stringify(an) + '. أهدافي غير المكتملة: ' + JSON.stringify(carry.map(function (c) { return c.t; })) +
          '. اقترح من 2 إلى 4 أهداف أسبوعية واقعية للأسبوع الجاي. رجّع JSON فقط: {"summary":"جملتين","next":[{"t":"عنوان الهدف","tasks":["مهمة"],"habits":["عادة جديدة اختيارية"]}]}');
      } catch (e) { out = null; }
      var nx = out && Array.isArray(out.next) ? out.next.slice(0, 4).map(function (x) { return { t: String(x.t || '').slice(0, 120), tasks: (x.tasks || []).slice(0, 4).map(function (s) { return String(s).slice(0, 100); }), habits: (x.habits || []).slice(0, 2).map(function (s) { return String(s).slice(0, 80); }) }; }).filter(function (x) { return x.t; }) : [];
      sg = (nx.length ? nx : carry).map(function (x) { x.on = true; return x; }); drawSg();
      btn.disabled = false; btn.textContent = '💡 اقترح خطة الأسبوع الجاي';
      var box = $('#p2sg'); if (out && out.summary) box.insertBefore(frag('<div class="mut" style="margin-top:8px">' + esc(String(out.summary).slice(0, 300)) + '</div>'), box.firstChild); else if (!nx.length) say('مفيش اقتراح ذكي دلوقتي — اتعرض الأهداف غير المكتملة');
    };
    $('#p2ok').onclick = function () {
      var an = ans(), p = P(); p.rev = p.rev || {}; var r = p.rev[key] = p.rev[key] || {}; r.a = an; r.w = an[0]; r.c = an[3]; if (en) r.en = en; r.ts = Date.now();
      S.set = S.set || {}; S.set.rvd = +$('#p2rd').value;
      var nk = 'w' + addD(wStart(T), 7), made = 0;
      sg.filter(function (x) { return x.on; }).forEach(function (x) { if (!p.items.some(function (i) { return i.per === nk && i.t === x.t; })) { A.mk(x.t, 'w', nk, '', { habits: x.habits || [], tasks: (x.tasks || []).map(function (s) { return { t: s }; }) }); made++; } });
      w.remove(); A.commit(1); say('✅ اتحفظت المراجعة' + (made ? ' وأُنشئ ' + made + ' هدف للأسبوع الجاي' : ''));
    };
  };
  function reviewBanner() {
    if (!revDue()) return '';
    return '<div class="card" style="border:1px solid var(--a1,#0e7c7b)"><b>📝 النهارده وقت مراجعتك الأسبوعية</b><div class="mut">5 أسئلة سريعة + خطة للأسبوع الجاي بضغطة.</div><button class="pri" style="margin-top:6px" data-hm-click="hmP2Rev()">ابدأ المراجعة</button></div>';
  }

  /* ---------- صفحة الهدف: ربط بعادة كمية + توقّع ---------- */
  window.hmP2KR = function (hid) { var it = A.item(A.state.open); if (!it || !it.m) return; if (hid && A.hab(hid)) it.m.qh = hid; else delete it.m.qh; autoKR(); A.commit(1); };
  function itemExtra(v, it) {
    if (!it || !it.m) return; var fc = forecast(it), hs = (S.habits || []).filter(function (h) { return !h.ar && h.q; });
    var h = '<div class="card p2in"><h3>📏 تقدّم القياس</h3>' + (fc ? '<div style="color:' + (fc.ok ? '#22c55e' : '#ef4444') + '">' + esc(fc.t) + '</div>' : '<div class="mut">التوقّع بيظهر بعد 3 أيام من بداية الفترة.</div>') +
      (hs.length ? '<label style="margin-top:8px">🔗 حدّث الرقم تلقائيًا من عادة كمية</label><select data-hm-change="hmP2KR(this.value)"><option value="">— يدوي —</option>' + hs.map(function (x) { return '<option value="' + esc(x.id) + '"' + (it.m.qh === x.id ? ' selected' : '') + '>' + esc(x.name) + ' (' + esc(x.q.u) + ')</option>'; }).join('') + '</select>' : '<div class="mut" style="margin-top:6px">أضف هدف كمية لعادة (مثل 2000 مل ماء) عشان تقدر تربطها هنا.</div>') + '</div>';
    v.appendChild(frag(h));
  }

  /* ---------- التركيب ---------- */
  function post() {
    css(); var v = document.getElementById('v'); if (!v || !v.firstElementChild) return;
    if (A.state.open) { itemExtra(v, A.item(A.state.open)); return; }
    var ch = [].slice.call(v.children), h2 = ch[0], navRow = ch[2], progCard = ch[3];
    var bar = frag(modeBar());
    if (M !== 'list') {
      h2.parentNode.insertBefore(bar, h2.nextSibling);
      ch.slice(1).forEach(function (n) { n.remove(); });
      v.appendChild(frag(M === 'map' ? mapView() : M === 'time' ? timeView() : M === 'dash' && window.__hmDash ? window.__hmDash.view() : M === 'ai' && window.__hmAIP ? window.__hmAIP.view() : M === 'hab' && window.__hmHabP ? window.__hmHabP.view() : M === 'cal' && window.__hmCal ? window.__hmCal.view() : M === 'board' && window.__hmBoard ? window.__hmBoard.view() : focusView())); return;
    }
    /* صف العنوان + اختيار المستوى (بدل صف أزرار المستويات) */
    if (ch[1]) ch[1].remove();
    var row = document.createElement('div'); row.className = 'row'; row.style.gap = '12px'; h2.parentNode.insertBefore(row, h2); row.appendChild(h2); h2.style.margin = '0';
    row.appendChild(frag('<select class="p2lv" aria-label="المستوى" data-hm-change="hmPlLv(this.value)">' + ORD.slice().reverse().map(function (l) { return '<option value="' + l + '"' + (A.state.lv === l ? ' selected' : '') + '>' + LV[l] + '</option>'; }).join('') + '</select>'));
    v.insertBefore(bar, row.nextSibling);
    var pre = frag(reviewBanner() + alertCards()); if (progCard) v.insertBefore(pre, progCard); else v.appendChild(pre);
    function h3(n) { var e = n.querySelector && n.querySelector('h3'); return e ? e.textContent : ''; }
    var kidsNow = [].slice.call(v.children), gh = kidsNow.filter(function (n) { return n.classList.contains('row') && /^🎯 أهداف/.test(h3(n)); })[0];
    var more = [], moved = [];
    if (gh) {
      var gi = kidsNow.indexOf(gh); moved.push(gh);
      for (var i = gi + 1; i < kidsNow.length; i++) { var n = kidsNow[i]; if (n.tagName === 'LABEL' || /^📝 مراجعة|^🧭|^📄/.test(h3(n))) break; moved.push(n); }
      var ref = progCard; moved.forEach(function (n) { v.insertBefore(n, ref.nextSibling); ref = n; });
    }
    [].slice.call(v.children).forEach(function (n) { if (n.tagName === 'LABEL' || /^📝 مراجعة|^🧭|^📄/.test(h3(n))) more.push(n); });
    var det = document.createElement('details'); det.className = 'p2mr'; det.id = 'p2more'; if (MO) det.open = true;
    var sm = document.createElement('summary'); sm.textContent = '📊 المزيد: النشاط، المراجعة، عجلة الحياة، التقرير'; det.appendChild(sm);
    det.appendChild(frag(heatmap())); more.forEach(function (n) { det.appendChild(n); }); v.appendChild(det);
  }
  var MO = false;
  document.addEventListener('toggle', function (e) { if (e.target && e.target.id === 'p2more') MO = e.target.open; }, true);
  function todayExtra() {
    var c = document.getElementById('hm-plan-card'); if (!c || c.querySelector('[data-hm-click="hmP2Rev()"]') || !revDue()) return;
    c.appendChild(frag('<div class="card" style="border:1px solid var(--a1,#0e7c7b)"><b>📝 وقت المراجعة الأسبوعية</b> <button class="pri" data-hm-click="hmP2Rev()">ابدأ</button></div>'));
  }
  var _r = render;
  render = function () {
    try { autoKR(); } catch (e) { }
    var r = _r.apply(this, arguments);
    try { if (tab === 'plan') post(); else if (tab === 'today') todayExtra(); } catch (e) { console.error(e); }
    return r;
  };
  window.render = render;

  /* احتفال عند إنجاز هدف */
  function wrap(name, fn) { var o = window[name]; if (typeof o !== 'function') return; window[name] = function () { var args = arguments, b = fn.pre ? fn.pre.apply(null, args) : null, r = o.apply(this, args); try { if (fn.post(b, args)) confetti(); } catch (e) { } return r; }; }
  wrap('hmPlDone', { pre: function (id) { var it = A.item(id); return it ? !!it.done : null; }, post: function (b, a) { var it = A.item(a[0]); return b === false && it && it.done; } });
  wrap('hmPlTask', { pre: function (d, i, del) { var t = ((S.days[d] || {}).tasks || [])[i]; return t ? { d: !!t.d, pl: t.pl } : null; }, post: function (b, a) { if (!b || a[2] || b.d || !b.pl) return false; var it = A.item(b.pl); return it && A.prog(it).p >= 100; } });
  wrap('hmPlMet', { pre: function () { var it = A.item(A.state.open); return it ? A.prog(it).p : null; }, post: function (b) { var it = A.item(A.state.open); return b != null && b < 100 && it && A.prog(it).p >= 100; } });
  window.__hmPlan2 = { mode: function () { return M; }, setMode: window.hmP2Mode, forecast: forecast, autoKR: autoKR, lateItems: lateItems, cands: cands, wkStats: wkStats, revDue: revDue, confetti: confetti, timeView: timeView, mapView: mapView };
})();
