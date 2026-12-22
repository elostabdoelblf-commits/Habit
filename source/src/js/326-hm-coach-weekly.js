/* hm-coach-weekly: في تبويب المدرب — «تقرير الأسبوع» (التزام الأسبوع vs اللي قبله، أقوى/أضعف عادة، أقوى/أضعف يوم، تركيز واحد)
   + «خطة الرجوع» لو سلسلة قوية (٣+ أيام) انكسرت من يومين-٣. كله محسوب محليًا من بياناتك (من غير إنترنت)،
   وزرارين «اطلب من المدرب» بيبعتوا الأرقام دي كسياق لمدرب الـAI (ask3) عشان خطة مخصّصة. مفيش تغيير في منطق المدرب أو البيانات. */
(function () {
  'use strict';
  function tr(a, b) { var L = 'ar'; try { L = LGR(); } catch (x) { } return L === 'ar' ? a : b; }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function live() { return (S.habits || []).filter(function (h) { return h && !h.ar && T >= h.created; }); }
  function nm(h) { try { return ver(h, T).name || h.name; } catch (x) { return h.name; } }
  function minOf(h) { try { return ver(h, T).min || ''; } catch (x) { return ''; } }
  var WD = [['الأحد', 'Sun'], ['الاثنين', 'Mon'], ['الثلاثاء', 'Tue'], ['الأربعاء', 'Wed'], ['الخميس', 'Thu'], ['الجمعة', 'Fri'], ['السبت', 'Sat']];
  function wd(d) { return new Date(d + 'T12:00:00').getDay(); }
  /* مجموع الإنجاز/المستحق لعادة (أو لكل العادات) في مدى أيام (ي من..إلى، نسبةً لليوم) */
  function agg(hs, from, to) {
    var due = 0, done = 0, i, d, s;
    hs.forEach(function (h) { for (i = from; i <= to; i++) { d = addD(T, -i); s = st(h, d); if (s == null || (d === T && s !== 1)) continue; due++; if (s === 1) done++; } });
    return { due: due, done: done, pct: due ? Math.round(done * 100 / due) : null };
  }
  function compute() {
    var hs = live(); if (!hs.length) return null;
    var w0 = agg(hs, 0, 6), w1 = agg(hs, 7, 13); if (w0.due < 3) return null;
    var per = hs.map(function (h) { var a = agg([h], 0, 13); return { h: h, due: a.due, pct: a.pct }; }).filter(function (x) { return x.due >= 5 && x.pct != null; }).sort(function (a, b) { return b.pct - a.pct; });
    var dow = [0, 1, 2, 3, 4, 5, 6].map(function () { return { due: 0, done: 0 }; });
    hs.forEach(function (h) { for (var i = 0; i < 56; i++) { var d = addD(T, -i), s = st(h, d); if (s == null || (d === T && s !== 1)) continue; var k = wd(d); dow[k].due++; if (s === 1) dow[k].done++; } });
    var days = dow.map(function (x, k) { return { k: k, due: x.due, pct: x.due >= 4 ? Math.round(x.done * 100 / x.due) : null }; }).filter(function (x) { return x.pct != null; }).sort(function (a, b) { return b.pct - a.pct; });
    return { w0: w0, w1: w1, delta: w1.pct != null ? w0.pct - w1.pct : null, best: per[0] || null, weak: per.length > 1 ? per[per.length - 1] : null, bestDay: days[0] || null, weakDay: days.length > 1 ? days[days.length - 1] : null };
  }
  function focus(c) {
    if (c.weak && c.weak.pct < 50) return tr('🎯 ركّز على «' + nm(c.weak.h) + '» (' + c.weak.pct + '%): صغّر حدّها الأدنى' + (c.bestDay ? ' أو انقلها ليوم ' + tr(WD[c.bestDay.k][0], WD[c.bestDay.k][1]) + ' (أقوى أيامك).' : '.'), '🎯 Focus on “' + nm(c.weak.h) + '” (' + c.weak.pct + '%): shrink its minimum' + (c.bestDay ? ' or move it to ' + WD[c.bestDay.k][1] + ' (your strongest day).' : '.'));
    if (c.delta != null && c.delta <= -10) return tr('🎯 الأسبوع نزل ' + Math.abs(c.delta) + ' نقطة — اشتغل على عادتين بس لحد ما ترجع للإيقاع.', '🎯 Down ' + Math.abs(c.delta) + ' pts — work on just two habits until the rhythm is back.');
    if (c.delta != null && c.delta >= 5) return tr('🎯 تحسّن +' + c.delta + ' — ثبّت اللي نجح وزوّد عادة واحدة بس.', '🎯 Up +' + c.delta + ' — lock in what worked and add just one habit.');
    return tr('🎯 أداء ثابت — ارفع جودة عادة واحدة بدل ما تزوّد عادات.', '🎯 Steady — raise the quality of one habit instead of adding more.');
  }
  /* سلاسل انكسرت: تشغيلة ٣+ أيام قبل فجوة ١–٣ أيام فاشلة، ولسه ما رجعتش */
  function broken() {
    var out = [];
    live().forEach(function (h) {
      if (st(h, T) === 1 || st(h, addD(T, -1)) === 1) return;
      var i = 1, gap = 0, s;
      while (i <= 4) { s = st(h, addD(T, -i)); if (s === 0) { gap++; i++; } else if (s == null) { i++; } else break; }
      if (gap < 1 || gap > 3) return;
      var run = 0; while (i < 400) { s = st(h, addD(T, -i)); if (s === 1) { run++; i++; } else if (s == null) { i++; } else break; }
      if (run >= 3) out.push({ h: h, run: run, gap: gap });
    });
    return out.sort(function (a, b) { return b.run - a.run; }).slice(0, 2);
  }
  function sumLine(c) {
    var n = c.w0.pct + '%';
    if (c.delta != null) n += ' ' + (c.delta > 0 ? '▲' + c.delta : c.delta < 0 ? '▼' + Math.abs(c.delta) : '＝');
    return '📋 ' + tr('تقرير أسبوعك: ', 'Your week: ') + '\u2066' + n + '\u2069';
  }
  function row(k, v) { var r = el('div', 'cw-r'); r.appendChild(el('span', null, k)); r.appendChild(el('b', null, v)); return r; }
  function build(c, br) {
    var box = el('div'); box.id = 'hm-cw';
    var d = el('details', 'cw'), sm = el('summary'); sm.appendChild(el('b', null, sumLine(c))); sm.appendChild(el('small', null, c.weak ? tr('الأضعف: ', 'Weakest: ') + nm(c.weak.h) + ' ' + c.weak.pct + '%' : tr('اضغط للتفاصيل', 'Tap for details'))); d.appendChild(sm);
    var bd = el('div', 'cw-b');
    bd.appendChild(row(tr('الأسبوع ده', 'This week'), c.w0.pct + '% (' + c.w0.done + '/' + c.w0.due + ')'));
    if (c.w1.pct != null) bd.appendChild(row(tr('الأسبوع اللي فات', 'Last week'), c.w1.pct + '% (' + c.w1.done + '/' + c.w1.due + ')'));
    if (c.best) bd.appendChild(row('💪 ' + tr('الأقوى', 'Strongest'), nm(c.best.h) + ' · ' + c.best.pct + '%'));
    if (c.weak) bd.appendChild(row('🧗 ' + tr('الأضعف', 'Weakest'), nm(c.weak.h) + ' · ' + c.weak.pct + '%'));
    if (c.bestDay) bd.appendChild(row('📅 ' + tr('أقوى يوم', 'Best day'), tr(WD[c.bestDay.k][0], WD[c.bestDay.k][1]) + ' · ' + c.bestDay.pct + '%'));
    if (c.weakDay) bd.appendChild(row('🫠 ' + tr('أضعف يوم', 'Weakest day'), tr(WD[c.weakDay.k][0], WD[c.weakDay.k][1]) + ' · ' + c.weakDay.pct + '%'));
    bd.appendChild(el('div', 'cw-f', focus(c)));
    var b = el('button', 'cw-ask', '🤖 ' + tr('اطلب خطة الأسبوع الجاي من المدرب', 'Ask the coach for next week’s plan')); b.type = 'button'; b.id = 'hmCwAsk'; b.setAttribute('data-hm-click', 'hmCwAsk(\'w\')'); bd.appendChild(b);
    d.appendChild(bd); box.appendChild(d);
    br.forEach(function (x, i) {
      var r = el('details', 'cw rc'), s2 = el('summary'); s2.appendChild(el('b', null, '🔁 ' + tr('خطة الرجوع: «' + nm(x.h) + '»', 'Comeback plan: “' + nm(x.h) + '”'))); s2.appendChild(el('small', null, tr('سلسلة ' + x.run + ' يوم انكسرت من ' + x.gap + ' يوم', x.run + '-day streak broke ' + x.gap + ' day(s) ago'))); r.appendChild(s2);
      var q = el('div', 'cw-b'), mn = minOf(x.h);
      [tr('1) النهارده: نفّذها بأصغر صورة' + (mn ? ' («' + mn + '»)' : ' (دقيقتين)') + ' — الهدف الرجوع مش الكمال.', '1) Today: do the smallest version' + (mn ? ' (“' + mn + '”)' : ' (two minutes)') + ' — the goal is returning, not perfection.'),
        tr('2) قاعدة اليومين: ما تفوّتهاش يومين ورا بعض تاني.', '2) Two-day rule: never miss twice in a row.'),
        tr('3) ثبّت وقت ومكان: «بعد ___ هعملها في ___».', '3) Fix a cue: “After ___ I will do it at ___”.'),
        tr('4) هدف صغير: ٣ أيام متتالية، وبعدها ارفع الحد تدريجيًا.', '4) Small goal: 3 days in a row, then raise the bar gradually.')].forEach(function (t) { q.appendChild(el('div', 'cw-s', t)); });
      var b2 = el('button', 'cw-ask', '🤖 ' + tr('خطة رجوع مخصصة من المدرب', 'Personalised comeback plan')); b2.type = 'button'; b2.setAttribute('data-hm-click', 'hmCwAsk(\'r' + i + '\')'); q.appendChild(b2);
      r.appendChild(q); box.appendChild(r);
    });
    return box;
  }
  window.hmCwAsk = function (k) {
    var c = compute(), q; if (!c) return;
    if (k === 'w') {
      q = tr('حلّل أسبوعي بالأرقام: التزامي ' + c.w0.pct + '%' + (c.w1.pct != null ? ' مقابل ' + c.w1.pct + '% الأسبوع اللي فات' : '') + (c.weak ? '، أضعف عادة «' + nm(c.weak.h) + '» ' + c.weak.pct + '%' : '') + (c.best ? '، أقوى عادة «' + nm(c.best.h) + '» ' + c.best.pct + '%' : '') + (c.weakDay ? '، أضعف يوم ' + WD[c.weakDay.k][0] : '') + '. اعمل لي خطة للأسبوع الجاي بـ٣ خطوات صغيرة قابلة للتنفيذ.',
        'Analyze my week with numbers: adherence ' + c.w0.pct + '%' + (c.w1.pct != null ? ' vs ' + c.w1.pct + '% last week' : '') + (c.weak ? ', weakest habit “' + nm(c.weak.h) + '” ' + c.weak.pct + '%' : '') + (c.best ? ', strongest “' + nm(c.best.h) + '” ' + c.best.pct + '%' : '') + (c.weakDay ? ', weakest day ' + WD[c.weakDay.k][1] : '') + '. Give me a next-week plan with 3 small, doable steps.');
    } else {
      var x = broken()[+k.slice(1)]; if (!x) return;
      q = tr('سلسلة «' + nm(x.h) + '» كانت ' + x.run + ' يوم وانكسرت من ' + x.gap + ' يوم. اعمل لي خطة رجوع لطيفة لـ٣ أيام بدون جلد للذات، مع نسخة دنيا وسبب محتمل للتعثّر.', 'My “' + nm(x.h) + '” streak was ' + x.run + ' days and broke ' + x.gap + ' day(s) ago. Give me a gentle 3-day comeback plan, with a minimum version and a likely reason I slipped.');
    }
    try { ask3(q); } catch (e) { }
  };
  function css() {
    if (document.getElementById('hm-cw-css')) return;
    var s = document.createElement('style'); s.id = 'hm-cw-css';
    s.textContent = '#hm-cw{margin:4px 0}.cw{border:1px solid color-mix(in srgb,currentColor 16%,transparent);border-radius:16px;background:color-mix(in srgb,currentColor 5%,transparent);margin:4px 0}' +
      '.cw>summary{list-style:none;display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:44px;padding:6px 12px;cursor:pointer}.cw>summary::-webkit-details-marker{display:none}.cw>summary b{font-size:.88rem}.cw>summary small{font-size:.74rem;opacity:.7;text-align:end}' +
      '.cw[open]>summary{border-bottom:1px solid color-mix(in srgb,currentColor 12%,transparent)}.cw.rc{border-color:#f59e0b88;background:color-mix(in srgb,#f59e0b 9%,transparent)}' +
      '.cw-b{padding:8px 12px 12px}.cw-r{display:flex;justify-content:space-between;gap:8px;font-size:.84rem;padding:3px 0}.cw-r span{opacity:.75}.cw-f,.cw-s{font-size:.84rem;line-height:1.55;margin-top:6px}.cw-f{padding:8px 10px;border-radius:12px;background:color-mix(in srgb,#4c8dff 11%,transparent)}' +
      '.cw-ask{margin-top:10px;width:100%;min-height:44px;border-radius:14px;border:1px solid color-mix(in srgb,currentColor 22%,transparent);background:linear-gradient(135deg,#0d9488,#4f46e5);color:#fff;font:inherit;font-size:.88rem}';
    document.head.appendChild(s);
  }
  function mount() {
    if (typeof tab === 'undefined' || tab !== 'coach') return;
    var cl = document.getElementById('cl'); if (!cl || document.getElementById('hm-cw')) return;
    var c = compute(); if (!c) return; css();
    var anchor = document.getElementById('hm-co-sg') || cl; anchor.parentNode.insertBefore(build(c, broken()), anchor);
  }
  var _r = render; render = function () { var r = _r.apply(this, arguments); try { mount(); } catch (e) { console.error('hm-coach-weekly', e); } return r; }; window.render = render;
  window.__hmCW = { compute: compute, broken: broken };
})();
