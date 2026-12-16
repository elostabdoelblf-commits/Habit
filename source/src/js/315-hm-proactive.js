/* ===== مدرب استباقي: تنبيه قبل اليوم الصعب (محلي بالكامل من بياناتك) =====
   بيستخدم نفس منطق «ملاحظات من بياناتك»: لو عادة بتفوّتها في يوم معيّن من الأسبوع (آخر 8 أسابيع، ≥5 مرات، فرق واضح)،
   وفي اليوم ده (أو مساء اليوم اللي قبله) بيظهر كارت فوق عادات اليوم بخطوة صغيرة مقترحة. بيتقفل لنهاية اليوم بضغطة.
   مفيش حاجة بتتغير في عاداتك أو بياناتك. النتيجة مقترحة مش مؤكدة (ارتباط إحصائي). */
(function () {
  'use strict';
  if (window.__hmProactive) return; window.__hmProactive = 1;
  var DN = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];
  var LNG = ['en', 'es', 'it', 'de', 'fr', 'zh'];
  function lg() { try { var l = LGR(); return LNG.indexOf(l) < 0 ? 'ar' : l; } catch (e) { return 'ar'; } }
  var DN6 = {
    ar: DN,
    en: ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    es: ['sábado', 'domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes'],
    it: ['sabato', 'domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì'],
    de: ['Samstag', 'Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag'],
    fr: ['samedi', 'dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi'],
    zh: ['周六', '周日', '周一', '周二', '周三', '周四', '周五']
  };
  var M6 = {
    ar: { t: '⚠️ النهارده يوم صعب عليك', o: '🌙 بكرة يوم صعب عليك', n: function (h, m, n, today) { return 'بتفوّت «' + h + '» ' + m + ' من ' + n + ' مرات في اليوم ده. ابدأ بأصغر خطوة (دقيقتين) أول ما تفتح الموبايل' + (today ? '.' : '، وجهّز لها من النهارده.'); }, go: '▶ ابدأ «', gc: '»', f: 'نمط إحصائي من آخر 8 أسابيع، مش سبب مؤكد.', c: 'فهمت، اقفل لنهاية اليوم' },
    en: { t: '⚠️ Today is a hard day for you', o: '🌙 Tomorrow is a hard day for you', n: function (h, m, n, today) { return 'You miss “' + h + '” ' + m + ' of ' + n + ' times on this day. Start with the smallest step (2 minutes) as soon as you pick up your phone' + (today ? '.' : ', and prepare for it today.'); }, go: '▶ Start “', gc: '”', f: 'A statistical pattern from the last 8 weeks, not a proven cause.', c: 'Got it, close until end of day' },
    es: { t: '⚠️ Hoy es un día difícil para ti', o: '🌙 Mañana es un día difícil para ti', n: function (h, m, n, today) { return 'Fallas en «' + h + '» ' + m + ' de ' + n + ' veces este día. Empieza con el paso más pequeño (2 minutos) en cuanto cojas el móvil' + (today ? '.' : ' y prepárate desde hoy.'); }, go: '▶ Empezar «', gc: '»', f: 'Patrón estadístico de las últimas 8 semanas, no una causa confirmada.', c: 'Entendido, cerrar hasta fin del día' },
    it: { t: '⚠️ Oggi è una giornata difficile per te', o: '🌙 Domani è una giornata difficile per te', n: function (h, m, n, today) { return 'Salti «' + h + '» ' + m + ' volte su ' + n + ' in questo giorno. Inizia dal passo più piccolo (2 minuti) appena prendi il telefono' + (today ? '.' : ' e preparati da oggi.'); }, go: '▶ Inizia «', gc: '»', f: 'Schema statistico delle ultime 8 settimane, non una causa certa.', c: 'Capito, chiudi fino a fine giornata' },
    de: { t: '⚠️ Heute ist ein schwieriger Tag für dich', o: '🌙 Morgen ist ein schwieriger Tag für dich', n: function (h, m, n, today) { return 'An diesem Tag lässt du „' + h + '“ ' + m + ' von ' + n + ' Malen aus. Beginne mit dem kleinsten Schritt (2 Minuten), sobald du das Handy in die Hand nimmst' + (today ? '.' : ', und bereite dich schon heute vor.'); }, go: '▶ „', gc: '“ starten', f: 'Statistisches Muster der letzten 8 Wochen, keine gesicherte Ursache.', c: 'Verstanden, bis Tagesende schließen' },
    fr: { t: '⚠️ Aujourd\'hui est un jour difficile pour vous', o: '🌙 Demain est un jour difficile pour vous', n: function (h, m, n, today) { return 'Vous manquez « ' + h + ' » ' + m + ' fois sur ' + n + ' ce jour-là. Commencez par la plus petite étape (2 minutes) dès que vous prenez votre téléphone' + (today ? '.' : ', et préparez-vous dès aujourd\'hui.'); }, go: '▶ Commencer « ', gc: ' »', f: 'Tendance statistique des 8 dernières semaines, pas une cause avérée.', c: 'Compris, fermer jusqu\'à la fin de la journée' },
    zh: { t: '⚠️ 今天对你来说是比较难的一天', o: '🌙 明天对你来说是比较难的一天', n: function (h, m, n, today) { return '在这一天，你有 ' + m + '/' + n + ' 次漏掉了“' + h + '”。拿起手机时先做最小的一步（2 分钟）' + (today ? '。' : '，今天就先做好准备。'); }, go: '▶ 开始“', gc: '”', f: '来自最近 8 周的统计规律，并非确定的原因。', c: '知道了，今天内不再显示' }
  };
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
      var tt = document.createElement('b'); tt.textContent = (p.kind === 'today' ? M6[lg()].t : M6[lg()].o) + ' (' + DN6[lg()][p.items[0].day] + ')'; box.appendChild(tt);
      p.items.forEach(function (x) {
        var d = document.createElement('div'); d.className = 'mut'; d.style.cssText = 'margin-top:6px;line-height:1.7';
        d.textContent = M6[lg()].n(x.h.name, x.w.m, x.w.n, p.kind === 'today');
        if (p.kind === 'today') {
          var b = document.createElement('button'); b.type = 'button'; b.className = 'hm-chip'; b.textContent = M6[lg()].go + x.h.name + M6[lg()].gc; b.style.cssText = 'margin-inline-start:8px';
          b.onclick = function () { try { if (typeof window.tdGo === 'function') window.tdGo(x.h.id); } catch (e) { } };
          d.appendChild(b);
        }
        box.appendChild(d);
      });
      var f = document.createElement('div'); f.className = 'mut'; f.style.cssText = 'margin-top:8px;font-size:.8em'; f.textContent = M6[lg()].f; box.appendChild(f);
      var x = document.createElement('button'); x.type = 'button'; x.className = 'hm-lnk'; x.textContent = M6[lg()].c; x.style.cssText = 'margin-top:6px';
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
