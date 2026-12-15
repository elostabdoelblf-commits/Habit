/* ===== مدرب استباقي: تنبيه قبل اليوم الصعب (محلي بالكامل من بياناتك) =====
   بيستخدم نفس منطق «ملاحظات من بياناتك»: لو عادة بتفوّتها في يوم معيّن من الأسبوع (آخر 8 أسابيع، ≥5 مرات، فرق واضح)،
   وفي اليوم ده (أو مساء اليوم اللي قبله) بيظهر كارت فوق عادات اليوم بخطوة صغيرة مقترحة. بيتقفل لنهاية اليوم بضغطة.
   مفيش حاجة بتتغير في عاداتك أو بياناتك. النتيجة مقترحة مش مؤكدة (ارتباط إحصائي). */
(function () {
  'use strict';
  if (window.__hmProactive) return; window.__hmProactive = 1;
  var DN = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function habits() { return (S.habits || []).filter(function (h) { return h && !h.ar && T >= h.created; }); }
  /* أسوأ يوم أسبوعي لعادة (أو null) من آخر 56 يوم قبل اليوم */
  function worstDay(h) {
    var by = {}, tn = 0, tk = 0, i, d, v, w, o;
    for (i = 1; i <= 56; i++) {
      d = addD(T, -i); try { v = st(h, d); } catch (e) { v = null; }
      if (v === null || v === undefined) continue;
      w = wIdx(d); o = by[w] = by[w] || { n: 0, k: 0 }; o.n++; if (v) o.k++; tn++; if (v) tk++;
    }
    if (tn < 14) return null;
    var worst = null;
    Object.keys(by).forEach(function (k) {
      o = by[k]; if (o.n < 5 || tn - o.n <= 0) return;
      var r = o.k / o.n, oth = (tk - o.k) / (tn - o.n);
      if (r <= 0.4 && oth - r >= 0.3 && (!worst || r < worst.r)) worst = { w: +k, r: r, n: o.n, m: o.n - o.k };
    });
    return worst;
  }
  /* العادات المعرّضة للفوات في يوم معيّن (today أو tomorrow) */
  function risks(offset) {
    var day = addD(T, offset || 0), wd = wIdx(day), out = [];
    habits().forEach(function (h) {
      var w; try { w = worstDay(h); } catch (e) { w = null; }
      if (!w || w.w !== wd) return;
      if (!offset) { var s; try { s = st(h, T); } catch (e) { s = null; } if (s === 1 || s === null || s === undefined) return; }
      out.push({ h: h, w: w, day: wd });
    });
    return out;
  }
  function dismissed(k) { try { return (S.set || {}).proDis === k; } catch (e) { return false; } }
  function plan() {
    var hr = new Date().getHours(), r = risks(0), kind = 'today';
    if (!r.length && hr >= 18) { r = risks(1); kind = 'tomorrow'; }
    if (!r.length) return null;
    var key = T + ':' + kind;
    if (dismissed(key)) return null;
    return { kind: kind, items: r.slice(0, 2), key: key };
  }
  function card() {
    try {
      if (typeof tab === 'undefined' || tab !== 'today' || typeof date !== 'undefined' && date !== T) return;
      var v = document.getElementById('v'), anchor = document.getElementById('td-habits');
      if (!v || !anchor || document.getElementById('hm-pro-card')) return;
      var p = plan(); if (!p) return;
      var sec = document.createElement('section'); sec.className = 'hm-sec'; sec.id = 'hm-pro-card';
      sec.setAttribute('role', 'note');
      var box = document.createElement('div'); box.className = 'card'; box.style.cssText = 'border:1px solid #f59e0b66;background:#f59e0b14';
      var tt = document.createElement('b'); tt.textContent = (p.kind === 'today' ? '⚠️ النهارده يوم صعب عليك' : '🌙 بكرة يوم صعب عليك') + ' (' + DN[p.items[0].day] + ')'; box.appendChild(tt);
      p.items.forEach(function (x) {
        var d = document.createElement('div'); d.className = 'mut'; d.style.cssText = 'margin-top:6px;line-height:1.7';
        d.textContent = 'بتفوّت «' + x.h.name + '» ' + x.w.m + ' من ' + x.w.n + ' مرات في اليوم ده. ابدأ بأصغر خطوة (دقيقتين) أول ما تفتح الموبايل' + (p.kind === 'today' ? '.' : '، وجهّز لها من النهارده.');
        if (p.kind === 'today') {
          var b = document.createElement('button'); b.type = 'button'; b.className = 'hm-chip'; b.textContent = '▶ ابدأ «' + x.h.name + '»'; b.style.cssText = 'margin-inline-start:8px';
          b.onclick = function () { try { if (typeof window.tdGo === 'function') window.tdGo(x.h.id); } catch (e) { } };
          d.appendChild(b);
        }
        box.appendChild(d);
      });
      var f = document.createElement('div'); f.className = 'mut'; f.style.cssText = 'margin-top:8px;font-size:.8em'; f.textContent = 'نمط إحصائي من آخر 8 أسابيع، مش سبب مؤكد.'; box.appendChild(f);
      var x = document.createElement('button'); x.type = 'button'; x.className = 'hm-lnk'; x.textContent = 'فهمت، اقفل لنهاية اليوم'; x.style.cssText = 'margin-top:6px';
      x.onclick = function () { S.set = S.set || {}; S.set.proDis = p.key; try { save(); } catch (e) { } sec.remove(); };
      box.appendChild(x); sec.appendChild(box); anchor.parentNode.insertBefore(sec, anchor);
    } catch (e) { console.error('hm-proactive', e); }
  }
  function hook() {
    if (typeof window.render !== 'function' || window.render.__hmPro) return;
    var r = window.render, w = function () { var x = r.apply(this, arguments); card(); return x; };
    w.__hmPro = true; render = w; window.render = w;
  }
  window.hmProactive = { risks: risks, plan: plan, card: card };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { hook(); card(); }); else { hook(); card(); }
})();
