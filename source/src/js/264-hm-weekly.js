/* hm-weekly: مراجعة أسبوعية قصيرة (حتمية، من غير AI، من بياناتك بس).
   بتظهر في «اليوم» آخر يوم في الأسبوع (حسب بداية الأسبوع في الإعدادات) ويوم/يومين بعد نهايته، وتخص الأسبوع اللي خلص.
   محتواها: نسبة الالتزام مقابل الأسبوع اللي قبله + أقوى/أضعف عادة + تعديل واحد مقترح. زر «تمام» بيخبّيها لحد الأسبوع الجاي. */
(function () {
  function tr(a, b) { var L = 'ar'; try { L = LGR(); } catch (x) { } return L === 'ar' ? a : (L === 'en' ? b : ((window.HM_NT && HM_NT[L] && HM_NT[L][b]) || b)); }
  function dueOn(h0, d) {                                  /* نفس شروط حمل اليوم بدون شرط «اتعملت» */
    var h = h0; try { h = ver(h0, d); } catch (x) { }
    if (!h || h.ar || h.prio >= 3) return null;
    if (d < h.created || (h.sd && d < h.sd) || (h.en && d > h.en)) return null;
    try { if (excl(h, d)) return null; } catch (x) { }
    var f = h.freq || {};
    if (f.t === 'week' || f.t === 'month') return null;
    if (f.t === 'days' && !(f.days || []).includes(wIdx(d))) return null;
    var l = (S.logs && S.logs[d] && S.logs[d][h0.id]) || {};
    if (l.l === -1) return null;                           /* متخطّاة عمدًا: مش بتتحسب */
    return { done: l.l > 0 };
  }
  function weekStats(ws) {                                 /* ws: أول يوم في الأسبوع */
    var per = {}, due = 0, done = 0, days = 0, i, d;
    for (i = 0; i < 7; i++) {
      d = addD(ws, i); if (d > T) break;
      var any = false;
      (S.habits || []).forEach(function (h) {
        var r = dueOn(h, d); if (!r) return;
        any = true; due++; if (r.done) done++;
        var p = per[h.id] || (per[h.id] = { h: h, due: 0, done: 0 }); p.due++; if (r.done) p.done++;
      });
      if (any) days++;
    }
    return { ws: ws, due: due, done: done, days: days, pct: due ? Math.round(done * 100 / due) : null, per: per };
  }
  function target() {                                      /* الأسبوع اللي هنراجعه أو null */
    var ws = wStart(T), we = addD(ws, 6);
    if (T === we) return ws;
    if (T === ws || T === addD(ws, 1)) return addD(ws, -7);
    return null;
  }
  function build() {
    var ws = target(); if (!ws) return null;
    if (((S.set || {}).wrOff) === ws) return null;
    var cur = weekStats(ws); if (cur.days < 3 || cur.pct == null) return null;
    var prev = weekStats(addD(ws, -7));
    var rows = Object.keys(cur.per).map(function (k) { return cur.per[k]; }).filter(function (p) { return p.due >= 3; })
      .map(function (p) { p.r = p.done / p.due; return p; }).sort(function (a, b) { return b.r - a.r; });
    var best = rows[0], worst = rows.length > 1 ? rows[rows.length - 1] : null;
    var tip = null;
    if (worst && worst.r < 0.5) {
      tip = worst.h.min
        ? tr('جرّب النسخة الدنيا من «' + e(worst.h.name) + '» (' + e(String(worst.h.min)) + ') في الأيام الصعبة.', 'Try the minimum version of "' + e(worst.h.name) + '" (' + e(String(worst.h.min)) + ') on hard days.')
        : tr('حدّد نسخة دنيا (دقيقتين) لـ«' + e(worst.h.name) + '» وابدأ بيها الأسبوع الجاي.', 'Define a 2-minute minimum version of "' + e(worst.h.name) + '" and start with it next week.');
    } else if (cur.pct >= 85) tip = tr('أسبوع قوي — ثبّت اللي نجح وما تضيفش عادة جديدة قبل ما يستقر.', 'Strong week — keep what works and avoid adding a new habit until it settles.');
    else tip = tr('اختار عادة واحدة بس تحسّنها الأسبوع الجاي بدل ما تغيّر كل حاجة.', 'Pick just one habit to improve next week instead of changing everything.');
    var diff = prev.pct == null ? null : cur.pct - prev.pct;
    var line = tr('الالتزام: ', 'Consistency: ') + cur.pct + '% (' + cur.done + '/' + cur.due + ')'
      + (diff == null ? '' : tr(' — مقابل الأسبوع اللي قبله: ', ' — vs previous week: ') + (diff >= 0 ? '+' : '') + diff + '%');
    var html = '<section class="hm-sec" id="hm-wr-sec"><div class="hm-h"><span>📅 ' + tr('مراجعة الأسبوع', 'Weekly review') + '</span></div><div class="hm-box" id="hm-wr-card">'
      + '<div>' + line + '</div>'
      + (best ? '<div class="hm-sub" style="margin-top:6px">💪 ' + tr('الأقوى: ', 'Strongest: ') + '«' + e(best.h.name) + '» (' + best.done + '/' + best.due + ')</div>' : '')
      + (worst && worst !== best ? '<div class="hm-sub">⚠️ ' + tr('الأضعف: ', 'Weakest: ') + '«' + e(worst.h.name) + '» (' + worst.done + '/' + worst.due + ')</div>' : '')
      + '<div style="margin-top:8px">💡 ' + tip + '</div>'
      + '<div style="display:flex;gap:8px;margin-top:10px"><button class="btn" data-hm-click="hmGo(\'week\')">' + tr('فتح التحليل', 'Open analysis') + '</button><button class="btn" data-hm-click="hmWrOk()">' + tr('تمام', 'Done') + '</button></div>'
      + '</div></section>';
    return { html: html, ws: ws };
  }
  window.hmWrOk = function () {
    var ws = target(); if (!ws) return;
    S.set = S.set || {}; S.set.wrOff = ws; try { save(); } catch (x) { }
    var s = document.getElementById('hm-wr-sec'); if (s) s.remove();
  };
  function mount() {
    var v = document.getElementById('v'); if (!v) return;
    var old = v.querySelector('#hm-wr-sec'); if (old) old.remove();
    if (tab !== 'today' || date !== T) return;
    var b = build(); if (!b) return;
    var a = v.querySelector('#hm-load-sec') || v.querySelector('#td-sum') || v.querySelector('#td-habits');
    if (a) a.after(document.createRange().createContextualFragment(b.html));   /* الأسماء متعقّمة بـ e() */
  }
  var oh = window.hm;
  if (typeof oh !== 'function') return;
  window.hm = function () { var r = oh.apply(this, arguments); try { mount(); } catch (x) { console.error('weekly', x); } return r; };
  window.__hmWr = { build: build, weekStats: weekStats, target: target, mount: mount };
})();
