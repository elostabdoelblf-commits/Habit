/* hm-load: كارت «حمل اليوم» — بيقارن الوقت المخطّط للعادات المتبقية (h.dur بالدقايق) بالوقت المتاح اللي المستخدم سجّله
   (S.days[اليوم].avail). بيظهر بس لو الحمل قريب من أو فوق الوقت المتاح. حتمي بالكامل (من غير AI) وما بيغيّرش أي بيانات. */
(function () {
  function tr(a, b) { var L = 'ar'; try { L = LGR(); } catch (x) { } return L === 'ar' ? a : (L === 'en' ? b : ((window.HM_NT && HM_NT[L] && HM_NT[L][b]) || b)); }
  /* العادات المستحقّة والمتبقية النهارده: نفس شروط st() (نشطة، مش منتهية، مش متخطّاة، مش اتعملت، مش أسبوعية/شهرية مرنة) */
  function remaining(d) {
    var out = [];
    (S.habits || []).forEach(function (h0) {
      var h = h0; try { h = ver(h0, d); } catch (x) { }
      if (!h || h.ar || h.prio >= 3) return;
      if (d < h.created || (h.sd && d < h.sd) || (h.en && d > h.en)) return;
      try { if (excl(h, d)) return; } catch (x) { }
      var f = h.freq || {};
      if (f.t === 'week' || f.t === 'month') return;
      if (f.t === 'days' && !(f.days || []).includes(wIdx(d))) return;
      var l = (S.logs && S.logs[d] && S.logs[d][h.id]) || {};
      if (l.l > 0 || l.l === -1) return;
      out.push({ h: h, dur: +h.dur > 0 ? +h.dur : 0 });
    });
    return out;
  }
  function calc(d) {
    var avail = +((S.days && S.days[d]) || {}).avail || 0, rem = remaining(d);
    var known = rem.reduce(function (s, x) { return s + x.dur; }, 0), unknown = rem.filter(function (x) { return !x.dur; }).length;
    return { avail: avail, known: known, unknown: unknown, rem: rem, over: Math.max(0, known - avail) };
  }
  function card(d) {
    var c = calc(d);
    if (!(c.avail > 0) || !(c.known > 0) || c.known < c.avail * 0.9) return '';
    var over = c.known > c.avail, pct = Math.min(100, Math.round(c.known / c.avail * 100));
    var pick = [], left = c.over;
    c.rem.filter(function (x) { return x.dur; }).sort(function (a, b) { return (b.h.prio - a.h.prio) || (b.dur - a.dur); })
      .forEach(function (x) { if (left > 0 && pick.length < 3) { pick.push(x); left -= x.dur; } });
    var col = over ? 'var(--hm-bad,#ef5b5b)' : 'var(--hm-gold,#f5b83d)';
    var msg = over
      ? tr('فوق وقتك المتاح بـ ' + c.over + ' د. فكّر تأجّل أو تنفّذ النسخة الدنيا من: ', 'Over your available time by ' + c.over + ' min. Consider postponing or doing the minimum version of: ')
        + pick.map(function (x) { return '«' + e(x.h.name) + '» (' + x.dur + tr(' د', ' min') + ')'; }).join(tr('، ', ', '))
      : tr('قرّبت من حدّ وقتك — سيب هامش للطوارئ.', 'Close to your time limit — leave some buffer.');
    return '<section class="hm-sec" id="hm-load-sec"><div class="hm-h"><span>⚖️ ' + tr('حمل اليوم', "Today's load") + '</span><span class="tag">' + c.known + ' / ' + c.avail + tr(' د', ' min') + '</span></div>'
      + '<div class="hm-box" id="hm-load-card" role="status" style="border-inline-start:4px solid ' + col + '">'
      + '<div aria-hidden="true" style="height:8px;border-radius:6px;background:var(--ln);overflow:hidden;margin:0 0 8px"><i style="display:block;height:100%;width:' + pct + '%;background:' + col + '"></i></div>'
      + '<div>' + msg + '</div>'
      + (c.unknown ? '<div class="mut" style="margin-top:4px">' + tr('(+' + c.unknown + ' عادة بدون مدة محدّدة مش محسوبة)', '(+' + c.unknown + ' habits without a set duration are not counted)') + '</div>' : '')
      + '</div></section>';
  }
  /* الشاشة الرئيسية بتتعاد هيكلتها بعد الرسم (window.hm في 092) وبتمسح أي عنصر مش معروف، فبنضيف القسم بعدها */
  function mount() {
    var v = document.getElementById('v'); if (!v) return;
    var old = v.querySelector('#hm-load-sec'); if (old) old.remove();
    if (tab !== 'today' || date !== T) return;
    var c = card(date); if (!c) return;
    var a = v.querySelector('#td-sum') || v.querySelector('#td-habits');
    if (a) a.after(document.createRange().createContextualFragment(c)); /* المحتوى متعقّم بـ e() */
  }
  var oh = window.hm;
  if (typeof oh !== 'function') return;
  window.hm = function () { var r = oh.apply(this, arguments); try { mount(); } catch (x) { } return r; };
  window.__hmLoad = { calc: calc, remaining: remaining, card: card, mount: mount };
})();
