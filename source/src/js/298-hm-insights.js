/* hm-insights: ملاحظات ذكية من بياناتك (محلي بالكامل) + تحدّي الأسبوع + أقرب إنجاز سلسلة + مشاركة + «الوضع البسيط».
   الملاحظات ارتباطات إحصائية من آخر 8 أسابيع، مش أسباب مؤكدة. */
(function () {
  'use strict';
  var DN = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'], MS = [7, 14, 21, 30, 60, 100, 180, 365];
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function frag(h) { var d = new DOMParser().parseFromString('<body>' + h + '</body>', 'text/html'), f = document.createDocumentFragment(); while (d.body.firstChild) f.appendChild(document.adoptNode(d.body.firstChild)); return f; }
  function say(m) { try { toast(m); } catch (e) { } }
  function hs() { return (S.habits || []).filter(function (h) { return !h.ar; }); }
  function pastDays(n) { var a = []; for (var i = n; i >= 1; i--) a.push(addD(T, -i)); return a; }
  function pct(x) { return Math.round(100 * x); }

  function insights() {
    var H = hs(), ds = pastDays(56), out = [];
    if (!H.length) return out;
    H.forEach(function (h) {
      var by = {}, tn = 0, tk = 0;
      ds.forEach(function (d) { var v; try { v = st(h, d); } catch (e) { v = null; } if (v === null || v === undefined) return; var w = wIdx(d), o = by[w] = by[w] || { n: 0, k: 0 }; o.n++; if (v) o.k++; tn++; if (v) tk++; });
      if (tn < 14) return;
      var worst = null;
      Object.keys(by).forEach(function (w) { var o = by[w]; if (o.n < 5) return; var r = o.k / o.n, oth = (tk - o.k) / (tn - o.n); if (r <= 0.4 && oth - r >= 0.3 && (!worst || r < worst.r)) worst = { w: +w, r: r, n: o.n, m: o.n - o.k, s: oth - r }; });
      if (worst) out.push({ s: worst.s, t: '📉 بتفوّت «' + h.name + '» يوم ' + DN[worst.w] + ' (' + worst.m + ' من ' + worst.n + ' مرات). جرّب تقدّم موعدها أو تصغّرها في اليوم ده.' });
    });
    var P = H.slice(0, 12), best = {};
    P.forEach(function (a, i) {
      P.forEach(function (b, j) {
        if (i === j) return;
        var ad = 0, am = 0, bd = 0, bm = 0;
        ds.forEach(function (d) { var x, y; try { x = st(a, d); y = st(b, d); } catch (e) { return; } if (x === null || y === null || x === undefined || y === undefined) return; if (x) { ad++; if (y) bd++; } else { am++; if (y) bm++; } });
        if (ad < 5 || am < 5) return;
        var pd = bd / ad, pm = bm / am, diff = pd - pm; if (diff < 0.35) return;
        var key = Math.min(i, j) + '-' + Math.max(i, j);
        if (!best[key] || best[key].s < diff) best[key] = { s: diff, t: '🔗 غالبًا لما بتنجز «' + a.name + '» بتنجز «' + b.name + '» (' + pct(pd) + '% مقابل ' + pct(pm) + '% لما تفوّتها).' };
      });
    });
    Object.keys(best).forEach(function (k) { out.push(best[k]); });
    return out.sort(function (a, b) { return b.s - a.s; }).slice(0, 3);
  }
  function challenge() {
    var H = hs(); if (!H.length) return null;
    var w0 = wStart(T), all = []; for (var i = 0; i < 7; i++) all.push(addD(w0, i));
    var upto = all.filter(function (d) { return d <= T; }), left = all.length - upto.length, good = 0;
    upto.forEach(function (d) { var v = null; try { v = bp([d]); } catch (e) { } if (v !== null && v >= 80) good++; });
    var T5 = 5, done = good >= T5, can = good + left >= T5;
    return { good: good, t: T5, done: done, can: can, left: left };
  }
  function nextStreak() {
    var b = null; hs().forEach(function (h) { var n = 0; try { n = streak(h) || 0; } catch (e) { } if (!b || n > b.n) b = { n: n, name: h.name }; });
    if (!b || b.n < 1) return null;
    var nx = MS.filter(function (m) { return m > b.n; })[0];
    return { n: b.n, name: b.name, next: nx || null, left: nx ? nx - b.n : 0 };
  }
  function card() {
    return; /* اتشال كارت «تحدّي وملاحظات» من شاشة اليوم بطلب المستخدم */
    var v = document.getElementById('v'); if (!v || tab !== 'today' || document.getElementById('hm-ins-card')) return;
    var anchor = document.getElementById('td-habits'); if (!anchor) return;
    var c = challenge(); if (!c) return;
    var ins = [], ns = null; try { ins = insights(); } catch (e) { ins = []; } try { ns = nextStreak(); } catch (e) { ns = null; }
    var h = '<section class="hm-sec" id="hm-ins-card"><div class="hm-h"><span>💡 تحدّي وملاحظات</span><button class="hm-lnk" data-hm-click="hmInShare()">📤 شارك</button></div><div class="card">';
    h += '<div class="row sp"><b>🎯 تحدّي الأسبوع</b><span>' + c.good + ' / ' + c.t + '</span></div><div class="mut" style="margin:2px 0 6px">أنجز 80% أو أكتر من عاداتك في ' + c.t + ' أيام هذا الأسبوع' + (c.done ? ' — 🎉 خلّصته!' : !c.can ? ' — الأسبوع ده فات وقته، الجاي أحلى' : ' (فاضل ' + c.left + ' يوم)') + '</div>';
    h += '<div class="hm-pb" style="height:8px;border-radius:6px;background:#8884;overflow:hidden"><i style="display:block;height:100%;width:' + Math.min(100, Math.round(100 * c.good / c.t)) + '%;background:var(--a1,#0e7c7b)"></i></div>';
    if (ns) h += '<div class="mut" style="margin-top:8px">🔥 أطول سلسلة: «' + esc(ns.name) + '» ' + ns.n + ' يوم' + (ns.next ? ' — فاضل ' + ns.left + ' للوصول لـ ' + ns.next : '') + '</div>';
    if (ins.length) h += '<div class="hm-ins-x" style="margin-top:10px"><b>ملاحظات من بياناتك</b>' + ins.map(function (x) { return '<div class="mut" style="margin-top:4px;line-height:1.7">' + esc(x.t) + '</div>'; }).join('') + '<div class="mut" style="margin-top:6px;font-size:.8em">دي أنماط إحصائية من آخر 8 أسابيع، مش أسباب مؤكدة.</div></div>';
    h += '</div></section>';
    anchor.parentNode.insertBefore(frag(h), anchor.nextSibling);
  }
  window.hmInShare = async function () {
    var c = challenge(), ns = null; try { ns = nextStreak(); } catch (e) { }
    var t = '🔥 Habit Mentality' + (ns ? ' — أطول سلسلة عندي: ' + ns.n + ' يوم في «' + ns.name + '»' : '') + (c ? ' | تحدّي الأسبوع ' + c.good + '/' + c.t : '');
    try { if (navigator.share) { await navigator.share({ text: t }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(t); say('📋 اتنسخ النص للمشاركة'); } catch (e) { say(t); }
  };

  /* ---------- الوضع البسيط ---------- */
  function css() {
    if (document.getElementById('hm-ins-css')) return;
    var s = document.createElement('style'); s.id = 'hm-ins-css';
    s.textContent = 'body.hm-simple #td-idea,body.hm-simple #td-sum,body.hm-simple #td-perf,body.hm-simple #td-plan,body.hm-simple #hm-plan-card,body.hm-simple #hm-ins-card .hm-ins-x,body.hm-simple .p2m,body.hm-simple #p2more{display:none!important}';
    document.head.appendChild(s);
  }
  function applySimple() { try { css(); document.body.classList.toggle('hm-simple', !!(S.set && S.set.simple)); } catch (e) { } }
  window.hmInSimple = function (on) {
    S.set = S.set || {}; S.set.simple = !!on; try { save(); } catch (e) { }
    if (on && typeof window.hmP2Mode === 'function' && window.__hmPlan2 && window.__hmPlan2.mode() !== 'list') { try { window.hmP2Mode('list'); } catch (e) { } }
    applySimple(); say(on ? '🧘 الوضع البسيط شغّال' : 'رجعت كل الأقسام');
  };
  var _r = render;
  render = function () { var r = _r.apply(this, arguments); try { applySimple(); if (tab === 'today') card(); } catch (e) { console.error('hm-ins-card', e); } return r; };
  window.render = render;
  try {
    var _v = vSet;
    vSet = function () {
      var h = _v.apply(this, arguments);
      try {
        var k2 = '<h2>💾 نسخة احتياطية</h2>', i2 = typeof h === 'string' ? h.indexOf(k2) : -1;
        if (i2 >= 0 && h.indexOf('hmInSimple(') < 0) h = h.slice(0, i2) + '<h2>🧘 الوضع البسيط</h2><div class="card"><label class="chk" style="display:flex;gap:8px;align-items:center"><input type="checkbox" data-hm-change="hmInSimple(this.checked)"' + ((S.set || {}).simple ? ' checked' : '') + '> أخفي الأقسام المتقدمة (فكرة اليوم، الأداء) وسيب الأساسيات</label></div>' + h.slice(i2);
      } catch (e) { }
      return h;
    };
    window.vSet = vSet;
  } catch (e) { }
  applySimple();
})();
