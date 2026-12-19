/* ===== التوقيت الذكي + زرار «بسيط» =====
   1) التوقيت الذكي: بيتعلّم الوقت اللي بتنفّذ فيه كل عادة من سجلّ آخر 8 أسابيع (الوقت بيتسجّل فقط لما تعلّم العادة في نفس يومها)،
      بدرجة ثقة (عالية/متوسطة/منخفضة) حسب عدد المرات وتشتّت الأوقات، وبيفرّق أيام العمل عن الإجازة (جمعة/سبت) في العرض.
      - في الإعدادات › الإشعارات: قائمة بأفضل وقت لكل عادة + زرار «اضبط تذكيري» (بتغيّر تذكير العادة دي بس، وفيه «تراجع»).
      - اختياري (مطفي افتراضيًا): تذكير تلقائي قبل وقتك المعتاد بـ 10–20 دقيقة بزرّي ✓/✗، بس للعادات ذات الثقة العالية/المتوسطة،
        ومش بيتكرر لو عندك تذكير قريب (±45 دقيقة)، وبيحترم ساعات الهدوء، وأقصاه 3 يوميًا.
   2) زرار «بسيط» في أعلى شاشة اليوم بيشغّل/يوقف الوضع البسيط الموجود (S.set.simple).
   مفيش تغيير في بيانات العادات؛ اللغات غير العربية بتعرض الإنجليزية في الواجهة الجديدة. */
(function () {
  'use strict';
  if (window.__hmSmt) return; window.__hmSmt = 1;

  function isAr() { try { return LGR() === 'ar'; } catch (e) { return true; } }
  function tr(a, e) { return isAr() ? a : e; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function st() { S.set = S.set || {}; return S.set; }
  function tmin(t) { var m = /^(\d\d):(\d\d)/.exec(t || ''); return m ? +m[1] * 60 + +m[2] : null; }
  function hhmm(m) { m = ((Math.round(m) % 1440) + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); }
  function at(d, m) { return new Date(d + 'T00:00:00').getTime() + Math.round(m) * 60000; }
  function persist() { try { save(); } catch (e) { } }
  function nm(h) { try { var v = ver(h, T); return ((v.ic || '') + ' ' + v.name).trim(); } catch (e) { return String(h.name || ''); } }

  var DAYS = 56, MIN_N = 5;

  function median(a) { a = a.slice().sort(function (x, y) { return x - y; }); var n = a.length; return n % 2 ? a[n >> 1] : (a[n / 2 - 1] + a[n / 2]) / 2; }
  function quart(a, q) { a = a.slice().sort(function (x, y) { return x - y; }); var p = (a.length - 1) * q, i = Math.floor(p), f = p - i; return a[i] + (a[Math.min(i + 1, a.length - 1)] - a[i]) * f; }
  function isWeekend(d) { var w = new Date(d + 'T12:00:00').getDay(); return w === 5 || w === 6; }

  /* تحليل عادة: {n, med, iqr, conf:'high'|'med'|'low', lead, at, wd, we, drift} أو null */
  function analyze(h) {
    var all = [], rec = [], wd = [], we = [];
    for (var i = 1; i <= DAYS; i++) {
      var d = addD(T, -i), l = (S.logs[d] || {})[h.id];
      if (!l || !(l.l > 0) || !/^\d\d:\d\d/.test(l.ts || '')) continue;
      var m = tmin(l.ts); if (m == null) continue;
      all.push(m); if (i <= 28) rec.push(m); (isWeekend(d) ? we : wd).push(m);
    }
    if (all.length < MIN_N) return { n: all.length, none: true };
    var use = rec.length >= 7 ? rec : all, med = median(use), iqr = quart(use, .75) - quart(use, .25);
    var conf = (use.length >= 15 && iqr <= 60) ? 'high' : (use.length >= 8 && iqr <= 120) ? 'med' : 'low';
    var lead = conf === 'high' ? 10 : 20;
    var drift = (rec.length >= 7 && all.length - rec.length >= 5) ? Math.round(median(rec) - median(all)) : 0;
    return {
      n: use.length, med: med, iqr: iqr, conf: conf, lead: lead, at: Math.max(0, med - lead), drift: drift,
      wd: wd.length >= 4 ? median(wd) : null, we: we.length >= 4 ? median(we) : null
    };
  }
  function habits() { return (S.habits || []).filter(function (h) { return h && !h.ar; }); }
  function confTxt(c) { return c === 'high' ? tr('ثقة عالية', 'High confidence') : c === 'med' ? tr('ثقة متوسطة', 'Medium confidence') : tr('ثقة منخفضة', 'Low confidence'); }

  /* ---------- التذكير التلقائي ---------- */
  function quietNow(m) {
    var s = st(); if (s.qh !== true) return false;
    var a = tmin(s.qa || '23:00'), b = tmin(s.qb || '07:00'); if (a == null || b == null || a === b) return false;
    return a < b ? (m >= a && m < b) : (m >= a || m < b);
  }
  function items(now, t0) {
    var out = []; if (st().smt !== true) return out;
    for (var k = 0; k < 3 && out.length < 9; k++) {
      var d = addD(t0, k), cand = [];
      habits().forEach(function (h) {
        if (h.hid && h.hid.n) return; /* مؤرشفة من الإشعارات */
        if (d < h.created) return;
        try { if (dayCls(h, d) !== 'pend') return; } catch (e) { return; }
        var a = analyze(h); if (!a || a.none || a.conf === 'low') return;
        var tgt = (isWeekend(d) ? a.we : a.wd); var med = tgt != null ? tgt : a.med, m = Math.max(0, med - a.lead);
        if (quietNow(m)) return;
        var r = (function () { try { return ver(h, d).rem || {}; } catch (e) { return {}; } })();
        if (r.on && [r.t1, r.t2].filter(Boolean).map(tmin).some(function (x) { return x != null && Math.abs(x - m) < 45; })) return;
        var ts = at(d, m); if (!(ts > now + 3000)) return;
        cand.push({ h: h, a: a, m: m, med: med, ts: ts });
      });
      cand.sort(function (x, y) { return (y.a.conf === 'high') - (x.a.conf === 'high') || y.a.n - x.a.n; });
      cand.slice(0, 3).forEach(function (c) {
        var v; try { v = ver(c.h, d); } catch (e) { v = c.h; }
        out.push({ id: c.h.id + '|' + d + '|' + hhmm(c.m), hid: c.h.id, date: d, ts: c.ts, title: nm(c.h), body: tr('غالبًا بتنفّذها حوالي ', 'You usually do it around ') + hhmm(c.med) + tr(' — جاهز؟', ' — ready?'), prio: (v && v.prio) || 0, color: '#06b6d4' });
      });
    }
    return out;
  }
  function hookNtf() {
    var p = window.__hmNtfX; if (p && p.__hmSmt) return;
    var w = function (out, c) {
      var o = out; try { if (p) o = p(out, c) || out; } catch (e) { o = out; }
      try {
        var add = items((c && c.now) || Date.now(), (c && c.t0) || T);
        if (add.length) {
          var ids = {}; add.forEach(function (x) { ids[x.hid] = 1; });
          o = o.filter(function (x) { return !(x && /^g:st/.test(x.id) && ids[x.id.slice(4).split('|')[0]]); }).concat(add);
          var seen = {}; o = o.filter(function (x) { if (seen[x.id]) return false; seen[x.id] = 1; return true; });
        }
      } catch (e) { console.error('hm-smarttime', e); }
      return o;
    };
    w.__hmSmt = 1; window.__hmNtfX = w;
  }

  /* ---------- إعدادات ---------- */
  function sync() { try { if (typeof window.hmNotifSync === 'function') window.hmNotifSync(); } catch (e) { } }
  window.hmSmtOn = function (on) { st().smt = !!on; persist(); sync(); try { render(); } catch (e) { } };
  window.hmSmtApply = function (hid) {
    var h = habits().filter(function (x) { return x.id === hid; })[0]; if (!h) return;
    var a = analyze(h); if (!a || a.none) return;
    var prev = (function () { try { return ver(h, T).rem || null; } catch (e) { return h.rem || null; } })();
    st().smtPrev = st().smtPrev || {}; if (!st().smtPrev[hid]) st().smtPrev[hid] = JSON.stringify(prev || { on: false });
    var nr = Object.assign({}, prev || {}, { on: true, t1: hhmm(a.at) });
    try { setH(h, 'rem', nr); } catch (e) { h.rem = nr; }
    persist(); sync(); try { toast(tr('⏱️ اتظبط تذكيرك على ', '⏱️ Reminder set to ') + hhmm(a.at)); render(); } catch (e) { }
  };
  window.hmSmtUndo = function (hid) {
    var h = habits().filter(function (x) { return x.id === hid; })[0], pv = st().smtPrev && st().smtPrev[hid]; if (!h || !pv) return;
    var o; try { o = JSON.parse(pv); } catch (e) { return; }
    try { setH(h, 'rem', o); } catch (e) { h.rem = o; }
    delete st().smtPrev[hid]; persist(); sync(); try { toast(tr('↩️ رجع تذكيرك زي ما كان', '↩️ Reminder restored')); render(); } catch (e) { }
  };
  function ui() {
    var rows = [], none = 0;
    habits().forEach(function (h) { var a = analyze(h); if (!a) return; if (a.none) { none++; return; } rows.push({ h: h, a: a }); });
    rows.sort(function (x, y) { var o = { high: 0, med: 1, low: 2 }; return o[x.a.conf] - o[y.a.conf] || y.a.n - x.a.n; });
    var html = '<h2>⏱️ ' + tr('التوقيت الذكي', 'Smart timing') + '</h2><div class="card" id="hm-smt-card"><div class="mut">' +
      tr('بيتعلّم الوقت اللي بتنفّذ فيه كل عادة من آخر 8 أسابيع (لما تعلّمها في نفس يومها)، ويقترح أنسب وقت لتذكيرك.', 'Learns when you usually complete each habit over the last 8 weeks (when logged on the same day) and suggests the best reminder time.') + '</div>' +
      '<label class="chk" style="display:flex;margin-top:8px"><input type="checkbox" ' + (st().smt === true ? 'checked' : '') + ' data-hm-change="hmSmtOn(this.checked)">🤖 ' +
      tr('تذكير تلقائي قبل وقتك المعتاد (للعادات اللي ثقتها عالية/متوسطة، بحد أقصى 3 يوميًا)', 'Automatic reminder before your usual time (high/medium confidence only, max 3 a day)') + '</label>';
    if (!rows.length) html += '<div class="mut" style="margin-top:8px">' + tr('لسه مفيش بيانات كفاية — محتاج 5 تسجيلات بالوقت على الأقل لكل عادة.', 'Not enough data yet — each habit needs at least 5 timed completions.') + '</div>';
    rows.slice(0, 8).forEach(function (r) {
      var a = r.a, h = r.h, prev = st().smtPrev && st().smtPrev[h.id];
      var extra = (a.wd != null && a.we != null && Math.abs(a.wd - a.we) >= 60) ? ' · ' + tr('أيام العمل ', 'Weekdays ') + hhmm(a.wd) + ' / ' + tr('الإجازة ', 'Weekend ') + hhmm(a.we) : '';
      var drift = Math.abs(a.drift) >= 60 ? ' · ' + (a.drift > 0 ? tr('بقيت بتنفّذها أبعد ', 'now later by ') : tr('بقيت بتنفّذها أبكر ', 'now earlier by ')) + Math.abs(a.drift) + tr(' دقيقة مؤخرًا', ' min lately') : '';
      html += '<div style="margin-top:10px;padding-top:8px;border-top:1px solid var(--ln,#8884)"><b>' + esc(nm(h)) + '</b>' +
        '<div class="mut" style="font-size:.85em">' + tr('وقتك المعتاد حوالي ', 'Usual time about ') + '<b>' + hhmm(a.med) + '</b> · ' + confTxt(a.conf) + ' · ' + a.n + tr(' مرة', ' times') + extra + drift + '</div>' +
        '<div class="row" style="margin-top:6px;gap:6px;flex-wrap:wrap"><button style="min-height:44px" data-hm-click="hmSmtApply(\'' + esc(h.id) + '\')">⏱️ ' + tr('اضبط تذكيري على ', 'Set my reminder to ') + hhmm(a.at) + '</button>' +
        (prev ? '<button style="min-height:44px" data-hm-click="hmSmtUndo(\'' + esc(h.id) + '\')">↩️ ' + tr('تراجع', 'Undo') + '</button>' : '') + '</div></div>';
    });
    if (none) html += '<div class="mut" style="margin-top:10px;font-size:.8em">' + none + tr(' عادة لسه مفيش لها بيانات كفاية.', ' habits still have too little data.') + '</div>';
    return html + '</div>';
  }
  function hookUi() {
    var p = window.__hmNtfUiX; if (!p || p.__hmSmt) return;
    var w = function () { var h = p.apply(this, arguments); try { return h + ui(); } catch (e) { console.error('hm-smarttime ui', e); return h; } };
    w.__hmSmt = 1; window.__hmNtfUiX = w;
  }

  /* ---------- زرار «بسيط» ---------- */
  function chip() {
    try {
      if (typeof tab === 'undefined' || tab !== 'today') return;
      var top = document.querySelector('#td-head .hm-top'); if (!top) return;
      var on = st().simple === true, b = document.getElementById('hm-simple-chip');
      if (!b) {
        b = document.createElement('button'); b.type = 'button'; b.id = 'hm-simple-chip';
        b.style.cssText = 'margin:0 auto;min-height:44px;padding:4px 14px;border-radius:999px;border:1px solid var(--ln,#8886);background:transparent;color:inherit;font:inherit;font-weight:700;cursor:pointer';
        b.onclick = function () { try { window.hmInSimple(!(st().simple === true)); } catch (e) { } setTimeout(function () { try { render(); } catch (e) { } }, 50); };
        var ic = top.querySelector('.td-ic'); top.insertBefore(b, ic || null);
      }
      b.textContent = '🧘 ' + tr('بسيط', 'Simple');
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.setAttribute('aria-label', tr('الوضع البسيط', 'Simple mode'));
      b.style.outline = on ? '2px solid var(--ac,#0e7c7b)' : 'none';
    } catch (e) { console.error('hm-simple-chip', e); }
  }
  function hookRender() {
    if (typeof window.render !== 'function' || window.render.__hmSmt) return;
    var r = window.render, w = function () { var x = r.apply(this, arguments); chip(); return x; };
    w.__hmSmt = true; render = w; window.render = w;
  }
  function init() { hookRender(); hookNtf(); hookUi(); chip(); }
  window.hmSmartTime = { analyze: analyze, items: items };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
