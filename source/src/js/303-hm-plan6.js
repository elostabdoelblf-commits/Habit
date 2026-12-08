/* hm-plan6: العادات داخل التخطيط (المرحلة 4) — لوحة «عادات» (تقويم حراري 12 أسبوع، استمرارية، أطول سلسلة، ربط بالأهداف، وقت/مدة، إيقاف مؤقت)
   + بلوكات العادات في جدول اليوم (تقويم). كله فوق بيانات العادات الموجودة: tmb (وقت في الجدول) وdur (المدة) وxs (إيقاف مؤقت، نفس آلية الاستثناءات).
   فقدان السلسلة ما بيمسحش أي سجل أو تقدّم سابق، وأطول سلسلة بتفضل ظاهرة. */
(function () {
  'use strict';
  var A = window.__hmPlan; if (!A) return;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function say(m, u) { try { toast(m, u); } catch (e) { } }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function habs() { return (S.habits || []).filter(function (h) { return h && typeof h === 'object' && !h.ar && h.id; }); }
  function hab(id) { return habs().filter(function (h) { return h.id === id; })[0]; }
  function tmOf(h) { var v = h.tmb || (h.rem && h.rem.on && h.rem.t1) || ''; return /^([01]\d|2[0-3]):[0-5]\d$/.test(v) ? v : null; }
  function durOf(h) { return +h.dur > 0 ? Math.min(240, Math.round(+h.dur)) : 15; }
  function cls(h, d) { try { return dayCls(h, d); } catch (e) { return null; } }
  function sv(h, d) { try { return st(h, d); } catch (e) { return null; } }
  function rr() { try { save(); } catch (e) { } try { window.__pv++; } catch (e) { } try { render(); } catch (e) { } }
  /* ---------- للجدول (تقويم) ---------- */
  function iv(d) {
    var o = []; habs().forEach(function (h) {
      var c = cls(h, d), t = tmOf(h); if (!c || !t) return; var s = +t.slice(0, 2) * 60 + +t.slice(3, 5), du = durOf(h);
      o.push({ i: 'h:' + h.id, hb: h.id, s: s, e: s + du, t: { t: (h.ic || '🎯') + ' ' + h.name, d: c === 'done' ? 1 : 0, tm: t, bd: du, hb: h.id } });
    }); return o;
  }
  function unsched(d) { return habs().filter(function (h) { return cls(h, d) && !tmOf(h); }).map(function (h) { return { id: h.id, name: (h.ic || '🎯') + ' ' + h.name, done: cls(h, d) === 'done' }; }); }
  function tgl(d, id) {
    var h = hab(id); if (!h) return; if (d > T) { say('مش هينفع تسجّل عادة في يوم لسه ما جاش'); return; }
    var l = (S.logs && S.logs[d] || {})[id];
    if (l && l.l > 0) { delete S.logs[d][id]; say('↩️ رجعت العادة لحالتها الأولى', function () { S.logs[d] = S.logs[d] || {}; S.logs[d][id] = l; rr(); }); }
    else { put(d, id, { l: 2, q: 7, d: 5, e: 5, qd: 1 }); say('✅ ' + h.name); }
    rr();
  }
  function setT(id, tm) { var h = hab(id); if (!h || (tm && !/^([01]\d|2[0-3]):[0-5]\d$/.test(tm))) return false; if (tm) h.tmb = tm; else delete h.tmb; return true; }
  function setDur(id, n) { var h = hab(id); n = Math.round(+n); if (!h || !isFinite(n) || n < 5 || n > 240) return false; h.dur = n; return true; }
  /* ---------- حسابات ---------- */
  function stats(h) {
    var from = h.created && h.created > addD(T, -400) ? h.created : addD(T, -400), d, run = 0, best = 0, n30 = 0, k30 = 0, wd = [0, 0, 0, 0, 0, 0, 0], wn = [0, 0, 0, 0, 0, 0, 0], tot = 0, i = 0;
    for (d = from; d <= T; d = addD(d, 1), i++) {
      var v = sv(h, d); if (v === null || v === undefined) continue;
      if (v === 1) { run++; if (run > best) best = run; tot++; } else if (d !== T) run = 0;
      if (d >= addD(T, -29)) { n30++; k30 += v === 1 ? 1 : 0; }
      if (d >= addD(T, -89)) { var w = new Date(d + 'T12:00').getDay(); wn[w]++; wd[w] += v === 1 ? 1 : 0; }
    }
    return { cur: run, best: best, c30: n30 ? Math.round(100 * k30 / n30) : null, wd: wd.map(function (x, j) { return wn[j] ? Math.round(100 * x / wn[j]) : null; }), tot: tot };
  }
  function allDone(h) { var n = 0; Object.keys(S.logs || {}).forEach(function (d) { var l = S.logs[d] && S.logs[d][h.id]; if (l && l.l > 0) n++; }); return n; }
  function paused(h) { return (h.xs || []).some(function (x) { return x && x.pz && T >= x.a && T <= x.b; }); }
  function goalsOf(h) { return A.P().items.filter(function (x) { return (x.hs || []).indexOf(h.id) >= 0; }); }
  /* ---------- أفعال ---------- */
  window.hmP6Link = function (hid, gid) { var h = hab(hid), it = A.item(gid); if (!h || !it) return; it.hs = it.hs || []; if (it.hs.indexOf(hid) < 0) it.hs.push(hid); A.sync(it); A.commit(1); say('🔗 اترتبطت بـ «' + it.t + '»'); };
  window.hmP6Unlink = function (hid, gid) { var it = A.item(gid); if (!it) return; it.hs = (it.hs || []).filter(function (x) { return x !== hid; }); A.sync(it); A.commit(1); say('اتفكّ الربط', function () { it.hs.push(hid); A.sync(it); A.commit(1); }); };
  window.hmP6Time = function (id, v) { if (!setT(id, v)) { say('وقت غير صحيح'); return; } A.commit(1); };
  window.hmP6Dur = function (id, v) { if (!setDur(id, v)) { say('المدة بين 5 و240 دقيقة'); return; } A.commit(1); };
  window.hmP6Pause = function (id, n) {
    var h = hab(id); n = +n; if (!h || !(n >= -1)) return; h.xs = Array.isArray(h.xs) ? h.xs : [];
    if (n === -1) { var ch = 0; h.xs.forEach(function (x) { if (x && x.pz && T >= x.a && T <= x.b) { if (x.a >= T) x.b = addD(x.a, -1); else x.b = addD(T, -1); ch++; } }); h.xs = h.xs.filter(function (x) { return !(x && x.pz && x.b < x.a); }); if (ch) { A.commit(1); say('▶️ كمّلت «' + h.name + '» — سجلّك القديم زي ما هو'); } return; }
    if (paused(h)) { say('العادة موقوفة بالفعل'); return; }
    h.xs.push({ a: T, b: n ? addD(T, n - 1) : '2099-12-31', pz: 1 }); A.commit(1); say('⏸ اتوقّفت «' + h.name + '» ' + (n ? n + ' يوم' : 'لحد ما ترجّعها') + ' — بدون ما تأثّر على السلسلة أو السجل');
  };
  /* ---------- العرض ---------- */
  function css() {
    if (document.getElementById('hm-p6-css')) return; var s = document.createElement('style'); s.id = 'hm-p6-css';
    s.textContent = '.p6h{display:grid;grid-template-rows:repeat(7,10px);grid-auto-flow:column;grid-auto-columns:10px;gap:2px;margin-top:6px;direction:ltr;overflow-x:auto}.p6h i{width:10px;height:10px;border-radius:2px;background:#8882}.p6h i.d{background:#22c55e}.p6h i.f{background:#ef444466}.p6h i.s{background:#94a3b8}.p6h i.p{background:#f59e0b66}' +
      '.p6w{display:flex;gap:3px;align-items:flex-end;height:34px;margin-top:6px}.p6w i{flex:1;background:var(--a1,#0e7c7b);border-radius:3px 3px 0 0;min-height:2px;opacity:.85}.p6c{margin-top:8px}.p6c.ps{opacity:.7}';
    document.head.appendChild(s);
  }
  function heat(h) {
    var s = A.wStart ? A.wStart(addD(T, -77)) : wStart(addD(T, -77)), cells = '', d, n = 0, k = 0;
    for (d = s; d <= T; d = addD(d, 1)) { var c = cls(h, d), m = c === 'done' ? 'd' : c === 'fail' ? 'f' : c === 'skip' ? 's' : c === 'pend' ? 'p' : ''; if (c === 'done') k++; if (c) n++; cells += '<i class="' + m + '" title="' + d + '"></i>'; }
    return '<div class="p6h" role="img" aria-label="آخر 12 أسبوع: ' + k + ' منجز من ' + n + '">' + cells + '</div>';
  }
  var WDN = ['ح', 'ن', 'ث', 'ر', 'خ', 'ج', 'س'];
  function card(h, items) {
    var s = stats(h), g = goalsOf(h), ps = paused(h), t = tmOf(h), c = cls(h, T), h0 = '';
    var free = items.filter(function (x) { return (x.hs || []).indexOf(h.id) < 0 && !x.done; }).slice(0, 40);
    h0 += '<div class="card p6c' + (ps ? ' ps' : '') + '" data-hid="' + esc(h.id) + '"><div class="row sp" style="flex-wrap:nowrap"><b style="min-width:0;overflow-wrap:anywhere">' + esc((h.ic || '🎯') + ' ' + h.name) + '</b><span class="tag">' + (ps ? '⏸ موقوفة' : c === 'done' ? '✅ النهارده' : c === 'pend' ? '⏳ النهارده' : c ? '—' : 'مش النهارده') + '</span></div>' +
      '<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px"><span class="tag">🔥 الحالية ' + s.cur + '</span><span class="tag">🏆 الأطول ' + s.best + '</span><span class="tag">📊 30 يوم: ' + (s.c30 == null ? '—' : s.c30 + '%') + '</span><span class="tag">✔️ إجمالي ' + allDone(h) + '</span></div>' +
      (s.best > s.cur && s.best >= 3 ? '<div class="mut" style="margin-top:4px;font-size:.78rem">🏆 أطول سلسلة ليك ' + s.best + ' يوم محفوظة. أي يوم فاتك ما بيمسحش تقدّمك السابق — كمّل من النهارده.</div>' : '') +
      heat(h) + '<div class="p6w" role="img" aria-label="الاستمرارية حسب اليوم">' + s.wd.map(function (v, j) { return '<i style="height:' + (v == null ? 2 : Math.max(3, v * 0.34)) + 'px" title="' + (v == null ? '—' : v + '%') + '"></i>'; }).join('') + '</div><div class="row" style="justify-content:space-between;font-size:.62rem;direction:ltr" aria-hidden="true">' + WDN.map(function (x) { return '<span style="flex:1;text-align:center">' + x + '</span>'; }).join('') + '</div>';
    h0 += '<div style="margin-top:8px"><b>🔗 الأهداف المرتبطة</b><div>' + (g.length ? g.map(function (x) { return '<span class="hm-pl-ch"><button data-hm-click="hmPlOpen(\'' + esc(x.id) + '\')">' + esc(x.t) + '</button> <button aria-label="فك الربط" data-hm-click="hmP6Unlink(\'' + esc(h.id) + '\',\'' + esc(x.id) + '\')">✖</button></span>'; }).join('') : '<span class="mut">مش مرتبطة بأي هدف</span>') + '</div>' +
      (free.length ? '<select aria-label="ربط بهدف" data-hm-change="hmP6Link(\'' + esc(h.id) + '\',this.value)"><option value="">＋ اربطها بهدف…</option>' + free.map(function (x) { return '<option value="' + esc(x.id) + '">' + esc(x.t) + ' · ' + A.LV[x.lv] + '</option>'; }).join('') + '</select>' : '') + '</div>';
    h0 += '<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:8px;align-items:flex-end"><label>وقتها في الجدول<input type="time" value="' + esc(h.tmb || '') + '" data-hm-change="hmP6Time(\'' + esc(h.id) + '\',this.value)"></label><label>المدة (د)<input type="number" min="5" max="240" step="5" value="' + durOf(h) + '" style="width:80px" data-hm-change="hmP6Dur(\'' + esc(h.id) + '\',this.value)"></label></div>' +
      '<div class="mut" style="font-size:.74rem">الوقت ده لظهورها في جدول اليوم فقط (التذكير له إعداداته). ' + (t && !h.tmb ? 'بتظهر دلوقتي على وقت تذكيرها ' + t + '.' : '') + '</div>' +
      '<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px"><button data-hm-click="hmEd(\'' + esc(h.id) + '\');hmGo(\'habits\')">✏️ تعديل (التاريخ محفوظ)</button>' + (ps ? '<button class="pri" data-hm-click="hmP6Pause(\'' + esc(h.id) + '\',-1)">▶️ كمّل</button>' : '<select aria-label="إيقاف مؤقت" data-hm-change="hmP6Pause(\'' + esc(h.id) + '\',this.value);this.value=\'\'"><option value="">⏸ إيقاف مؤقت…</option><option value="7">7 أيام</option><option value="14">14 يوم</option><option value="30">30 يوم</option><option value="0">لحد ما أرجّعها</option></select>') + '</div></div>';
    return h0;
  }
  function view() {
    css(); var hs = habs(), items = A.P().items, un = hs.filter(function (h) { return !goalsOf(h).length; }).length;
    var h = '<div class="card" id="hm-p6"><div class="row sp"><b style="font-size:1.05rem">🎯 العادات والأهداف</b><span class="tag">' + hs.length + ' عادة</span></div>' +
      '<div class="mut" style="margin-top:4px;font-size:.8rem">' + (hs.length ? (un ? un + ' عادة مش مرتبطة بهدف — اربطها عشان تتحسب في تقدّم الأهداف. ' : 'كل عاداتك مرتبطة بأهداف. ') : '') + 'المربعات: أخضر منجز · أحمر فايت · رمادي متخطّى · برتقالي لسه.</div>' + (hs.length ? '' : '<div class="mut" style="margin-top:8px">مفيش عادات لسه. أضف من تبويب «العادات».</div>') + '</div>';
    return h + hs.slice(0, 60).map(function (x) { return card(x, items); }).join('');
  }
  window.__hmHabP = { view: view, stats: stats };
  window.__hmHab = { iv: iv, unsched: unsched, tgl: tgl, setT: setT, setDur: setDur, timeOf: function (id) { var h = hab(id); return h ? tmOf(h) : null; }, durOf: function (id) { var h = hab(id); return h ? durOf(h) : 15; } };
})();
