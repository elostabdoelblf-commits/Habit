/* hm-risk: «عادات معرّضة للانهيار بكرة». تنبؤ بسيط وشفّاف (مش صندوق أسود) من سجلّ آخر 56 يوم لكل عادة:
     خطر = 0.45×(1−نسبة نجاح آخر 14 يوم مجدول) + 0.35×(1−نسبة نجاح نفس يوم الأسبوع في آخر 8 مرات، أو الـ14 يوم لو أقل من 4 مرات)
           + 0.20×هبوط الأسبوع الأخير عن اللي قبله + 0.10 لكل فشل متتالي في الآخر (حد أقصى 0.2).
   بيحتاج 10 أيام مجدولة ومسجّلة على الأقل، ويظهر لو الخطر ≥ 0.5 (أعلى عادتين). كارت في شاشة اليوم بيذكر السبب ونصيحة؛
   زرار «تمام» بيخفيه 3 أيام لنفس العادة. مفيش أي تغيير في بيانات العادات. اللغات غير العربية بتعرض الإنجليزية. */
(function () {
  'use strict';
  if (window.__hmRisk) return;
  function isAr() { try { return LGR() === 'ar'; } catch (e) { return true; } }
  function tr(a, b) { return isAr() ? a : b; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function nm(h) { try { var v = ver(h, T); return ((v.ic || '') + ' ' + v.name).trim(); } catch (e) { return String(h.name || ''); } }
  function dow(d) { return new Date(d + 'T00:00:00').getDay(); }
  var DAYS_AR = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربع', 'الخميس', 'الجمعة', 'السبت'];
  var DAYS_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function rate(a) { return a.length ? a.filter(function (x) { return x.ok; }).length / a.length : null; }

  function analyze(h, tomorrow) {
    if (!h || (h.ar) || (h.hid && h.hid.a)) return null;
    var cls; try { cls = dayCls(h, tomorrow); } catch (e) { return null; }
    if (cls !== 'pend') return null;                         /* مش مجدولة بكرة */
    var hist = [];                                           /* من الأقدم للأحدث */
    for (var i = 56; i >= 1; i--) {
      var d = addD(T, -i); if (d < (h.created || '')) continue;
      var c; try { c = dayCls(h, d); } catch (e) { continue; }
      if (c === 'done') hist.push({ d: d, ok: true }); else if (c === 'fail') hist.push({ d: d, ok: false });
    }
    /* النهارده لو اتحسم */
    try { var ct = dayCls(h, T); if (ct === 'done') hist.push({ d: T, ok: true }); else if (ct === 'fail') hist.push({ d: T, ok: false }); } catch (e) { }
    if (hist.length < 10) return null;
    var r14 = rate(hist.slice(-14));
    var same = hist.filter(function (x) { return dow(x.d) === dow(tomorrow); }).slice(-8);
    var wdN = same.length, wd = wdN >= 4 ? rate(same) : r14;
    var last7 = hist.slice(-7), prev7 = hist.slice(-14, -7);
    var drop = (prev7.length >= 4 && last7.length >= 4) ? Math.max(0, Math.min(1, rate(prev7) - rate(last7))) : 0;
    var run = 0; for (var k = hist.length - 1; k >= 0 && !hist[k].ok; k--) run++;
    var risk = 0.45 * (1 - r14) + 0.35 * (1 - wd) + 0.20 * drop + Math.min(0.2, 0.1 * run);
    return { id: h.id, name: nm(h), risk: Math.round(Math.min(1, risk) * 100) / 100, r14: r14, wd: wd, wdN: wdN, drop: drop, run: run, dow: dow(tomorrow), n: hist.length };
  }
  function reason(a) {
    var dn = (isAr() ? DAYS_AR : DAYS_EN)[a.dow];
    if (a.wdN >= 4 && a.wd <= 0.5 && a.wd < a.r14 - 0.15) return tr('بتنجح فيها ' + Math.round(a.wd * 100) + '% بس يوم ' + dn + '.', 'You only complete it ' + Math.round(a.wd * 100) + '% of ' + dn + 's.');
    if (a.run >= 2) return tr('فشلت آخر ' + a.run + ' مرّات متتالية.', 'You missed the last ' + a.run + ' times in a row.');
    if (a.drop >= 0.25) return tr('نسبتك نزلت ' + Math.round(a.drop * 100) + '% عن الأسبوع اللي قبله.', 'Your rate dropped ' + Math.round(a.drop * 100) + '% from the week before.');
    return tr('نسبة التزامك آخر أسبوعين ' + Math.round(a.r14 * 100) + '%.', 'Your last-two-weeks rate is ' + Math.round(a.r14 * 100) + '%.');
  }
  function offMap() { S.set = S.set || {}; return S.set.riskOff = S.set.riskOff || {}; }
  function compute() {
    var tm = addD(T, 1), off = (S.set && S.set.riskOff) || {}, out = [];
    (S.habits || []).forEach(function (h) {
      if (off[h.id] && off[h.id] > T) return;
      var a = analyze(h, tm); if (a && a.risk >= 0.5) out.push(a);
    });
    return out.sort(function (x, y) { return y.risk - x.risk; }).slice(0, 2);
  }
  function card(list) {
    var rows = list.map(function (a) {
      return '<div class="hm-box" style="margin-top:6px"><div><b>' + esc(a.name) + '</b> · ' + tr('خطر الانهيار بكرة ', 'risk tomorrow ') + Math.round(a.risk * 100) + '%</div>'
        + '<div class="mut" style="margin-top:2px">' + esc(reason(a)) + ' ' + tr('جرّب تعمل نسخة أصغر منها بكرة أو حطها في أول اليوم.', 'Try a smaller version tomorrow or do it first thing.') + '</div>'
        + '<div class="row" style="gap:8px;margin-top:6px"><button class="btn ghost" data-hm-click="hmRiskOk(\'' + esc(a.id) + '\')">' + tr('تمام', 'OK') + '</button></div></div>';
    }).join('');
    return '<section class="hm-sec" id="hm-risk-sec"><div class="hm-h"><span>⚠️ ' + tr('عادات معرّضة للانهيار بكرة', 'Habits at risk tomorrow') + '</span></div>' + rows + '</section>';
  }
  window.hmRiskOk = function (id) { offMap()[id] = addD(T, 3); save(); var o = document.getElementById('hm-risk-sec'); if (o) o.remove(); mount(); };
  function mount() {
    var v = document.getElementById('v'); if (!v) return;
    var old = v.querySelector('#hm-risk-sec'); if (old) old.remove();
    if (tab !== 'today' || date !== T) return;
    var l; try { l = compute(); } catch (e) { return; } if (!l.length) return;
    var a = v.querySelector('#hm-bkn-sec') || v.querySelector('#hm-rs-sec') || v.querySelector('#hm-load-sec') || v.querySelector('#td-sum') || v.querySelector('#td-habits');
    if (a) a.after(document.createRange().createContextualFragment(card(l))); /* المحتوى متعقّم بـ esc() */
  }
  var oh = window.hm;
  if (typeof oh === 'function') window.hm = function () { var r = oh.apply(this, arguments); try { mount(); } catch (x) { } return r; };
  window.__hmRisk = { compute: compute, analyze: analyze, mount: mount };
})();
