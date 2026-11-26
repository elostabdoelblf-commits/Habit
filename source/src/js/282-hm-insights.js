/* hm-insights: «رؤى الأسبوع» — بطاقة محلية في تبويب الأسبوع (أفضل يوم/وقت، أضعف عادة وسببها، مقارنة بالأسبوع الماضي، اقتراح تخفيف).
   كله حساب على البيانات الموجودة (st / dayStat / S.logs) — بدون شبكة وبدون كتابة في البيانات. */
(function () {
  'use strict';
  function tr(a, b) { var L = 'ar'; try { L = LGR(); } catch (x) { } return L === 'ar' ? a : b; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function frag(h) { var d = new DOMParser().parseFromString('<body>' + h + '</body>', 'text/html'), f = document.createDocumentFragment(); while (d.body.firstChild) f.appendChild(document.adoptNode(d.body.firstChild)); return f; }
  var DAYS_AR = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],
    DAYS_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function dow(d) { return new Date(d + 'T12:00:00').getDay(); }
  function bucket(o) {
    var h = null;
    if (o && typeof o.ct === 'string' && /^\d{1,2}:\d{2}/.test(o.ct)) h = +o.ct.split(':')[0];
    else if (o && o.ts) { var x = new Date(+o.ts); if (!isNaN(x)) h = x.getHours(); }
    if (h == null) return null; return h < 12 ? 'm' : h < 17 ? 'a' : 'e';
  }
  var BN = { m: ['الصباح', 'the morning'], a: ['بعد الظهر', 'the afternoon'], e: ['المساء', 'the evening'] };
  function days(n, endD) { var a = []; for (var i = n - 1; i >= 0; i--) a.push(addD(endD, -i)); return a; }
  function avgPct(ds) { var s = 0, n = 0; ds.forEach(function (d) { if (d > T) return; var o = dayStat(d); if (o && o.due > 0) { s += o.pct; n++; } }); return n ? Math.round(s / n) : null; }
  function compute() {
    var hs = (S.habits || []).filter(function (h) { return !h.ar; }), ds = days(28, T), out = { n: 0 };
    var wd = [0, 1, 2, 3, 4, 5, 6].map(function () { return [0, 0]; }), bk = { m: 0, a: 0, e: 0 }, per = [];
    hs.forEach(function (h) {
      var done = 0, fail = 0, reasons = {}, run = 0, lastRun = 0;
      ds.forEach(function (d) {
        var v = st(h, d); if (v === 1) { done++; wd[dow(d)][0]++; wd[dow(d)][1]++; run = 0; var b = bucket((S.logs[d] || {})[h.id]); if (b) bk[b]++; }
        else if (v === 0) { fail++; wd[dow(d)][1]++; run++; var r = ((S.logs[d] || {})[h.id] || {}).r; if (r) reasons[r] = (reasons[r] || 0) + 1; }
      });
      lastRun = run;
      var rs = Object.keys(reasons).sort(function (a, b) { return reasons[b] - reasons[a]; })[0];
      per.push({ h: h, done: done, fail: fail, n: done + fail, rate: done + fail ? done / (done + fail) : null, reason: rs || null, run: lastRun });
      out.n += done + fail;
    });
    out.per = per;
    var wk = wd.map(function (x, i) { return { i: i, n: x[1], r: x[1] ? x[0] / x[1] : null }; }).filter(function (x) { return x.n >= 4; }).sort(function (a, b) { return b.r - a.r; });
    if (wk.length >= 3) { out.best = wk[0]; out.worst = wk[wk.length - 1]; if (out.best.r - out.worst.r < .15) out.best = out.worst = null; }
    var tot = bk.m + bk.a + bk.e; if (tot >= 6) { var k = Object.keys(bk).sort(function (a, b) { return bk[b] - bk[a]; })[0]; if (bk[k] / tot >= .45) out.time = { k: k, pct: Math.round(bk[k] / tot * 100) }; }
    var w0 = wStart(T); out.cur = avgPct(days(7, addD(w0, 6))); out.prev = avgPct(days(7, addD(w0, -1)));
    var cand = per.filter(function (x) { return x.n >= 4; }).sort(function (a, b) { return a.rate - b.rate; });
    out.weak = cand.length && cand[0].rate < .7 ? cand[0] : null;
    out.ease = per.filter(function (x) { return x.run >= 3; }).sort(function (a, b) { return b.run - a.run; })[0] || null;
    return out;
  }
  function card(o) {
    var L = [], en = tr('ar', 'en') === 'en', dn = en ? DAYS_EN : DAYS_AR;
    if (o.cur != null) {
      var d = o.prev != null ? o.cur - o.prev : null;
      L.push('<div class="row" style="align-items:baseline"><b style="font-size:1.6rem">' + o.cur + '%</b><span class="mut">' + tr('متوسط إنجاز الأسبوع', 'weekly average') + (d != null && d !== 0 ? ' · ' + (d > 0 ? '▲ ' : '▼ ') + Math.abs(d) + ' ' + tr('نقطة عن الأسبوع اللي فات', 'pts vs last week') : '') + '</span></div>');
    }
    if (o.best) L.push('<div>🌟 ' + tr('أقوى أيامك: ', 'Strongest day: ') + '<b>' + dn[o.best.i] + '</b> (' + Math.round(o.best.r * 100) + '%) · ' + tr('أضعفها: ', 'weakest: ') + '<b>' + dn[o.worst.i] + '</b> (' + Math.round(o.worst.r * 100) + '%)</div>');
    if (o.time) L.push('<div>⏰ ' + tr('بتنجز أكتر في ', 'You finish most in ') + '<b>' + BN[o.time.k][en ? 1 : 0] + '</b> (' + o.time.pct + '%)</div>');
    if (o.weak) L.push('<div>🎯 ' + tr('أكتر عادة بتتعثّر فيها: ', 'Hardest habit: ') + '<b>' + esc(o.weak.h.name) + '</b> (' + Math.round(o.weak.rate * 100) + '%)' + (o.weak.reason ? ' — ' + tr('السبب الأكتر: ', 'top reason: ') + esc(o.weak.reason) : '') + '</div>');
    if (o.ease) L.push('<div class="card ins" style="margin:6px 0 0">💡 ' + tr('«' + esc(o.ease.h.name) + '» فاتتك ' + o.ease.run + ' مرات ورا بعض. جرّب تنفّذ النسخة الدنيا ', '"' + esc(o.ease.h.name) + '" missed ' + o.ease.run + ' times in a row. Try the minimum version ') + (o.ease.h.min ? '(<b>' + esc(o.ease.h.min) + '</b>) ' : '') + tr('أو غيّر وقتها.', 'or change its time.') + '</div>');
    if (!L.length) return '';
    return '<div class="card" id="hm-ins"><b>🔎 ' + tr('رؤى الأسبوع', 'Weekly insights') + '</b><div style="display:grid;gap:6px;margin-top:8px">' + L.join('') + '</div></div>';
  }
  window.hmInsights = { compute: compute, html: function () { return card(compute()); } };
  var _r = render;
  render = function () {
    var r = _r.apply(this, arguments);
    try {
      if (tab === 'week') {
        var v = document.getElementById('v'), o = compute();
        if (v && o.n >= 7 && !v.querySelector('#hm-ins')) { var h = card(o); if (h) { var f = frag(h); v.insertBefore(f, v.children[1] || null); } }
      }
    } catch (e) { }
    return r;
  };
  window.render = render;
})();
