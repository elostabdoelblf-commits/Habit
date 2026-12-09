/* hm-plan5: التقويم وTime Blocking (المرحلة 3) — يومي/أسبوعي/شهري/سنوي على نفس مهام S.days[d].tasks.
   حقول المهمة الجديدة: tm (موجود) = البداية، bd = المدة بالدقايق، ba = الفعلي، bt = بداية مؤقت شغّال، bk = استراحة، rg = مجموعة تكرار.
   كشف التعارض والوقت المتاح حتمي (بدون AI). الجدولة التلقائية/الاقتراح بس في فراغات حقيقية جوه نافذة اليوم، ومفيش حشر تلقائي. */
(function () {
  'use strict';
  var A = window.__hmPlan; if (!A) return;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function say(m, u) { try { toast(m, u); } catch (e) { } }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function mm(tm) { var m = /^(\d{2}):(\d{2})$/.exec(tm || ''); return m && +m[1] < 24 && +m[2] < 60 ? +m[1] * 60 + +m[2] : null; }
  function tmOf(x) { return pad(Math.floor(x / 60)) + ':' + pad(x % 60); }
  function isD(d) { return /^\d{4}-\d{2}-\d{2}$/.test(d || '') && !isNaN(new Date(d + 'T12:00')); }
  var WD = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'], PPM = 1, SNAP = 15;
  var CV = 'd', CD = null, SELT = null;
  function cd() { return CD || T; }
  function win() { var s = S.set || {}, a = +s.cws, b = +s.cwe; a = isFinite(a) && s.cws != null ? a : 7; b = isFinite(b) && s.cwe != null ? b : 23; if (b <= a) { a = 7; b = 23; } return [a, b]; }
  function dayTasks(d) { var z = (S.days || {})[d]; return z && Array.isArray(z.tasks) ? z.tasks : []; }
  function bdur(t) { return t.bd > 0 ? Math.min(720, +t.bd) : 30; }
  function ivs(d) { var o = []; dayTasks(d).forEach(function (t, i) { if (!t || typeof t !== 'object') return; var s = mm(t.tm); if (s != null) o.push({ i: i, t: t, s: s, e: s + bdur(t) }); }); try { if (window.__hmHab) window.__hmHab.iv(d).forEach(function (x) { o.push(x); }); } catch (e) { } return flex(d, o); }
  /* كتل مرنة: مهمة بمدة من غير وقت ثابت (t.fx) بتتحط افتراضيًا في أول فراغ بيكفيها وبتتحرك لوحدها لما اليوم يتغيّر، من غير ما نكتب وقت */
  function flex(d, o) {
    var fx = []; dayTasks(d).forEach(function (t, i) { if (t && typeof t === 'object' && t.fx && !t.d && !t.bk && mm(t.tm) == null) fx.push({ i: i, t: t }); });
    if (!fx.length) return o; var w = win(), W0 = w[0] * 60, E = w[1] * 60, occ = o.filter(function (x) { return !x.t.d; }).map(function (x) { return [x.s, x.e]; });
    fx.forEach(function (x) { var du = bdur(x.t), cur = W0, ok = null; occ.slice().sort(function (a, b) { return a[0] - b[0]; }).concat([[E, E]]).some(function (g) { var st = Math.ceil(cur / SNAP) * SNAP; if (g[0] - st >= du && st + du <= E) { ok = st; return true; } cur = Math.max(cur, g[1]); return false; });
      if (ok != null) { occ.push([ok, ok + du]); o.push({ i: x.i, t: x.t, s: ok, e: ok + du, fx: 1 }); } });
    return o;
  }
  /* تحليل يوم: تعارضات + مشغول + متاح */
  function analyse(d) {
    var w = win(), W0 = w[0] * 60, W1 = w[1] * 60, L = ivs(d).filter(function (x) { return !x.t.d; }), conf = {}, i, j;
    for (i = 0; i < L.length; i++) for (j = i + 1; j < L.length; j++) if (L[i].s < L[j].e && L[j].s < L[i].e) { conf[L[i].i] = 1; conf[L[j].i] = 1; }
    var cl = L.map(function (x) { return [Math.max(W0, x.s), Math.min(W1, x.e)]; }).filter(function (x) { return x[1] > x[0]; }).sort(function (a, b) { return a[0] - b[0]; }), busy = 0, cur = null;
    cl.forEach(function (x) { if (!cur || x[0] > cur[1]) { if (cur) busy += cur[1] - cur[0]; cur = [x[0], x[1]]; } else cur[1] = Math.max(cur[1], x[1]); }); if (cur) busy += cur[1] - cur[0];
    var plan = 0, act = 0, actOf = 0; dayTasks(d).forEach(function (t) { if (!t || t.bk) return; if (t.tm || t.fx) plan += bdur(t); if (t.ba > 0) { act += +t.ba; actOf += bdur(t); } });
    return { conf: conf, nc: Object.keys(conf).length, busy: busy, win: W1 - W0, free: Math.max(0, W1 - W0 - busy), plan: plan, act: act, actOf: actOf, n: dayTasks(d).length };
  }
  function gaps(d, skip) { /* فراغات حقيقية جوه النافذة */
    var w = win(), cur = w[0] * 60, E = w[1] * 60, out = [];
    ivs(d).filter(function (x) { return x.i !== skip && !x.t.d; }).sort(function (a, b) { return a.s - b.s; }).forEach(function (x) { if (x.s > cur) out.push([cur, Math.min(x.s, E)]); cur = Math.max(cur, x.e); });
    if (cur < E) out.push([cur, E]); return out.filter(function (g) { return g[1] > g[0]; });
  }
  function suggest(d, i) { /* أقرب فراغ يكفي المدة: نفس اليوم ثم 7 أيام */
    var t = dayTasks(d)[i]; if (!t) return null; var du = bdur(t), from = mm(t.tm) || 0, k, dd, g, j;
    for (k = 0; k < 8; k++) { dd = k ? A.addD ? A.addD(d, k) : addD(d, k) : d; g = gaps(dd, k ? -1 : i); for (j = 0; j < g.length; j++) { var s = Math.max(g[j][0], k ? 0 : from); s = Math.ceil(s / SNAP) * SNAP; if (g[j][1] - s >= du) { if (!k && s === mm(t.tm)) continue; return { d: dd, s: s }; } } }
    return null;
  }
  function rr() { try { save(); } catch (e) { } try { window.__pv++; } catch (e) { } try { render(); } catch (e) { } }
  function ensure(d) { var z = S.days[d] = S.days[d] || {}; if (!Array.isArray(z.tasks)) z.tasks = []; return z.tasks; }
  function moveTask(d, i, nd) { var a = dayTasks(d), t = a[i]; if (!t || !isD(nd) || nd === d) return false; a.splice(i, 1); ensure(nd).push(t); return true; }
  /* ---------- الأفعال ---------- */
  window.hmP5V = function (v) { CV = v; SELT = null; rr(); };
  window.hmP5Go = function (d, v) { if (!isD(d)) return; CD = d; CV = v || 'd'; SELT = null; rr(); };
  window.hmP5Nav = function (n) { var d = cd(); if (CV === 'd') d = addD(d, n); else if (CV === 'w') d = addD(d, 7 * n); else if (CV === 'm') { var x = new Date(d + 'T12:00'); x.setMonth(x.getMonth() + n, 1); d = x.getFullYear() + '-' + pad(x.getMonth() + 1) + '-01'; } else { var y = new Date(d + 'T12:00'); y.setFullYear(y.getFullYear() + n, 0, 1); d = y.getFullYear() + '-01-01'; } CD = d; SELT = null; rr(); };
  window.hmP5Today = function () { CD = T; SELT = null; rr(); };
  window.hmP5Win = function (k, v) { S.set = S.set || {}; var n = +v; if (!isFinite(n)) return; var w = win(); if (k === 'a') { if (n >= w[1]) { say('بداية النافذة لازم تسبق النهاية'); return; } S.set.cws = n; S.set.cwe = w[1]; } else { if (n <= w[0]) { say('نهاية النافذة لازم تيجي بعد البداية'); return; } S.set.cwe = n; S.set.cws = w[0]; } rr(); };
  window.hmP5Sel = function (d, i) { SELT = SELT && SELT.d === d && SELT.i === i ? null : { d: d, i: i }; rr(); };
  window.hmP5Add = function (brk) {
    var d = cd(), tt = (document.getElementById('p5nt') || {}).value || '', tm = (document.getElementById('p5ntm') || {}).value || '', du = +((document.getElementById('p5nbd') || {}).value) || 30; tt = String(tt).trim().slice(0, 100);
    if (brk) tt = tt || '☕ استراحة'; if (!tt) { say('اكتب المهمة'); return; } if (tm && mm(tm) == null) { say('وقت غير صحيح'); return; }
    var t = A.mkTask(tt, '', tm); delete t.pl; t.bd = Math.max(5, Math.min(720, du)); if (brk) t.bk = 1; if (tm) t.tm = tm; else if (!brk && (document.getElementById('p5nfx') || {}).checked) t.fx = 1; ensure(d).push(t); rr();
    var a = analyse(d); if (tm && a.nc && a.conf[dayTasks(d).length - 1]) say('⚠️ في تعارض مع مهمة تانية — اضغط المهمة وبعدها «اقتراح وقت بديل»');
  };
  function setT(d, i, f) { var t = dayTasks(d)[i]; if (!t) return null; var o = { tm: t.tm, bd: t.bd }; f(t); return o; }
  window.hmP5Fld = function (k, v) {
    if (!SELT) return; var d = SELT.d, i = SELT.i, t = dayTasks(d)[i]; if (!t) return;
    if (k === 'tm') { if (v && mm(v) == null) { say('وقت غير صحيح'); return; } if (v) t.tm = v; else delete t.tm; }
    else if (k === 'bd') { var n = Math.round(+v); if (!isFinite(n) || n < 5) { say('أقل مدة 5 دقايق'); return; } t.bd = Math.min(720, n); }
    else if (k === 'ba') { var a = Math.round(+v); if (!isFinite(a) || a < 0) return; if (a) t.ba = Math.min(1440, a); else delete t.ba; }
    else if (k === 'dt') { if (!isD(v)) { say('تاريخ غير صحيح'); return; } if (moveTask(d, i, v)) { SELT = { d: v, i: dayTasks(v).length - 1 }; say('📅 اتنقلت لـ ' + fd(v)); } }
    rr(); if (k === 'tm' || k === 'bd') { var an = analyse(SELT.d); if (an.conf[SELT.i]) say('⚠️ تعارض مع مهمة تانية'); }
  };
  window.hmP5Step = function (k, n) { if (!SELT) return; var t = dayTasks(SELT.d)[SELT.i]; if (!t) return; if (k === 'bd') window.hmP5Fld('bd', Math.max(5, bdur(t) + n)); else { var s = mm(t.tm); if (s == null) return; window.hmP5Fld('tm', tmOf(Math.max(0, Math.min(1435, s + n)))); } };
  window.hmP5Day = function (n) { if (!SELT) return; window.hmP5Fld('dt', addD(SELT.d, n)); };
  window.hmP5Done = function () { if (!SELT) return; var t = dayTasks(SELT.d)[SELT.i]; if (!t) return; t.d = t.d ? 0 : 1; if (t.d && t.bt) { t.ba = (+t.ba || 0) + Math.max(1, Math.round((Date.now() - t.bt) / 60000)); delete t.bt; } rr(); };
  window.hmP5Del = function () { if (!SELT) return; var d = SELT.d, i = SELT.i, a = dayTasks(d), t = a.splice(i, 1)[0]; if (!t) return; SELT = null; rr(); say('تم حذف المهمة', function () { a.splice(i, 0, t); rr(); }); };
  window.hmP5Timer = function () {
    if (!SELT) return; var t = dayTasks(SELT.d)[SELT.i]; if (!t) return;
    if (t.bt) { t.ba = (+t.ba || 0) + Math.max(1, Math.round((Date.now() - t.bt) / 60000)); delete t.bt; say('⏱ اتسجّل الوقت الفعلي: ' + t.ba + ' د'); } else { t.bt = Date.now(); say('⏱ بدأ المؤقت'); }
    rr();
  };
  window.hmP5Sug = function () {
    if (!SELT) return; var d = SELT.d, i = SELT.i, t = dayTasks(d)[i]; if (!t) return; var s = suggest(d, i);
    if (!s) { say('مفيش فراغ كافي في الأسبوع الجاي جوه نافذة يومك'); return; }
    var old = { tm: t.tm, d: d }; t.tm = tmOf(s.s); var nd = d; if (s.d !== d) { moveTask(d, i, s.d); nd = s.d; SELT = { d: nd, i: dayTasks(nd).length - 1 }; }
    rr(); say('🕒 اتنقلت لـ ' + (s.d !== d ? fd(s.d) + ' ' : '') + tmOf(s.s), function () { var tt = dayTasks(nd).filter(function (x) { return x === t; })[0]; if (!tt) return; if (nd !== d) { var k = dayTasks(nd).indexOf(t); moveTask(nd, k, d); } if (old.tm) t.tm = old.tm; else delete t.tm; SELT = null; rr(); });
  };
  window.hmP5Fx = function () {
    if (!SELT) return; var d = SELT.d, i = SELT.i, t = dayTasks(d)[i]; if (!t) return;
    if (t.fx && mm(t.tm) == null) { var x = ivs(d).filter(function (z) { return z.fx && z.i === i; })[0]; if (!x) { say('مفيش فراغ كافي النهارده — خليها مرنة أو غيّر المدة'); return; } t.tm = tmOf(x.s); delete t.fx; rr(); say('📌 اتثبتت ' + t.tm); return; }
    var old = t.tm; delete t.tm; t.fx = 1; rr(); say('🔄 بقت مرنة (بتتحط في أول فراغ)', function () { delete t.fx; if (old) t.tm = old; rr(); });
  };
  window.hmP5Sch = function (d, i) { var t = dayTasks(d)[i]; if (!t) return; var g = gaps(d, i), du = bdur(t), k; for (k = 0; k < g.length; k++) { var s = Math.ceil(g[k][0] / SNAP) * SNAP; if (g[k][1] - s >= du) { t.tm = tmOf(s); rr(); say('📌 اتجدولت ' + tmOf(s)); return; } } say('مفيش فراغ كافي النهارده جوه نافذة يومك'); };
  window.hmP5HSch = function (id) { var H = window.__hmHab; if (!H) return; var d = cd(), du = H.durOf(id), g = gaps(d, -1), k; for (k = 0; k < g.length; k++) { var s = Math.ceil(g[k][0] / SNAP) * SNAP; if (g[k][1] - s >= du) { H.setT(id, tmOf(s)); rr(); say('📌 اتجدولت ' + tmOf(s)); return; } } say('مفيش فراغ كافي النهارده جوه نافذة يومك'); };
  window.hmP5Rep = function (mode) {
    if (!SELT) return; var d = SELT.d, t = dayTasks(d)[SELT.i]; if (!t || !mode) return; var rg = t.rg || ('r' + Date.now().toString(36)), n = mode === 'weekly' ? 56 : 28, c = 0, k, dd, x;
    t.rg = rg;
    for (k = 1; k <= n; k++) { dd = addD(d, k); var wd = new Date(dd + 'T12:00').getDay(); if (mode === 'weekly' && k % 7) continue; if (mode === 'weekdays' && (wd === 5 || wd === 6)) continue; if (dayTasks(dd).some(function (y) { return y && y.rg === rg; })) continue; x = JSON.parse(JSON.stringify(t)); x.d = 0; delete x.ba; delete x.bt; ensure(dd).push(x); c++; if (c >= 60) break; }
    rr(); say('🔁 اتعمل ' + c + ' تكرار');
  };
  window.hmP5RepDel = function () { if (!SELT) return; var t = dayTasks(SELT.d)[SELT.i]; if (!t || !t.rg) return; var rg = t.rg, c = 0; Object.keys(S.days).forEach(function (dd) { if (dd > SELT.d) { var a = dayTasks(dd); for (var k = a.length - 1; k >= 0; k--) if (a[k] && a[k].rg === rg) { a.splice(k, 1); c++; } } }); delete t.rg; rr(); say('اتحذف ' + c + ' تكرار قادم'); };
  /* ---------- العرض ---------- */
  function css() {
    if (document.getElementById('hm-p5-css')) return; var s = document.createElement('style'); s.id = 'hm-p5-css';
    s.textContent = '.p5g{position:relative;margin-inline-start:44px;border-inline-start:1px solid #8884;touch-action:pan-y}.p5hl{position:absolute;inset-inline:0;border-top:1px dashed #8883;font-size:.65rem}.p5hl span{position:absolute;inset-inline-end:100%;margin-inline-end:6px;top:-8px}' +
      '.p5b{position:absolute;box-sizing:border-box;border-radius:8px;padding:3px 6px;font-size:.78rem;overflow:hidden;background:var(--a1,#0e7c7b);color:#fff;border:1px solid #fff5;cursor:grab;user-select:none;-webkit-user-select:none}.p5b.bk{background:#64748b}.p5b.dn{opacity:.55;text-decoration:line-through}.p5b.hb{background:#7c3aed;border-style:dashed}.p5b.p5cf{background:#dc2626}.p5b.sel{outline:3px solid #fbbf24;z-index:3}.p5b.drg{opacity:.7;z-index:5}' +
      '.p5rz{position:absolute;inset-inline:0;bottom:0;height:12px;cursor:ns-resize;touch-action:none;background:linear-gradient(transparent,#0006)}.p5nw{position:absolute;inset-inline:0;border-top:2px solid #ef4444;z-index:4}' +
      '.p5ch{display:inline-block;padding:3px 8px;margin:2px;border-radius:12px;background:#8882;font-size:.78rem;user-select:none;-webkit-user-select:none;cursor:grab}.p5ch.dn{opacity:.5;text-decoration:line-through}.p5ch.p5cf{background:#dc262655}.p5r{padding:8px;margin-top:6px;border-radius:10px;background:#8881}.p5r.over{outline:2px dashed var(--a1,#0e7c7b)}' +
      '.p5gh{position:fixed;z-index:2147483200;pointer-events:none;opacity:.9;padding:3px 8px;border-radius:12px;background:#222;color:#fff;font-size:.78rem}.p5m{display:grid;grid-template-columns:repeat(7,1fr);gap:3px;margin-top:8px}.p5b.fx{background:transparent;color:inherit;border:2px dashed var(--a1,#0e7c7b)}.p5mc{display:flex;flex-direction:column;gap:2px;border-radius:8px}.p5mc.over{outline:2px dashed var(--a1,#0e7c7b)}.p5mc .p5mt{display:block;margin:0;padding:1px 4px;font-size:.58rem;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;border-radius:6px}.p5m button{aspect-ratio:1;border-radius:8px;padding:0;font-size:.7rem;line-height:1.1}';
    document.head.appendChild(s);
  }
  function nav(label) { return '<div class="row sp" style="margin-top:8px"><button data-hm-click="hmP5Nav(-1)" aria-label="السابق">▶</button><b>' + label + '</b><button data-hm-click="hmP5Nav(1)" aria-label="التالي">◀</button></div>'; }
  function lane(L) { /* توزيع الكتل المتداخلة جنب بعض */
    var cols = [], out = {}; L.slice().sort(function (a, b) { return a.s - b.s || b.e - a.e; }).forEach(function (x) { var c = 0; while (cols[c] && cols[c] > x.s) c++; cols[c] = x.e; out[x.i] = c; });
    var n = Math.max(1, cols.length); return { of: out, n: n };
  }
  function dayView() {
    var d = cd(), w = win(), W0 = w[0] * 60, a = analyse(d), L = ivs(d), ln = lane(L), h = '';
    h += nav(WD[new Date(d + 'T12:00').getDay()] + ' ' + fd(d) + (d === T ? ' · النهارده' : ''));
    h += '<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px"><span class="tag">⏱ مخطط ' + a.plan + ' د</span><span class="tag">🟢 متاح ' + a.free + ' د</span><span class="tag">📊 مشغول ' + (a.win ? Math.round(100 * a.busy / a.win) : 0) + '%</span>' + (a.nc ? '<span class="tag" style="color:#ef4444">⚠️ ' + a.nc + ' متعارضة</span>' : '') + (a.act ? '<span class="tag">✅ فعلي ' + a.act + ' / مخطط ' + a.actOf + ' د</span>' : '') + '</div>';
    var un = []; dayTasks(d).forEach(function (t, i) { if (t && typeof t === 'object' && mm(t.tm) == null && !L.some(function (x) { return x.fx && x.i === i; })) un.push('<span class="p5ch' + (t.d ? ' dn' : '') + '" data-k="c" data-d="' + d + '" data-i="' + i + '" tabindex="0">' + esc(t.t) + '</span><button aria-label="جدولة تلقائية" data-hm-click="hmP5Sch(\'' + d + '\',' + i + ')">📌</button>'); });
    try { if (window.__hmHab) window.__hmHab.unsched(d).forEach(function (u) { un.push('<span class="p5ch' + (u.done ? ' dn' : '') + '" data-k="hc" data-d="' + d + '" data-h="' + esc(u.id) + '" tabindex="0">' + esc(u.name) + '</span><button aria-label="جدولة" data-hm-click="hmP5HSch(\'' + esc(u.id) + '\')">📌</button>'); }); } catch (e) { }
    h += '<div style="margin-top:8px"><b>بدون وقت</b> <span class="mut">(اسحبها للجدول أو 📌 لأقرب فراغ)</span><div>' + (un.length ? un.join('') : '<span class="mut">—</span>') + '</div></div>';
    h += '<div class="p5g" id="p5g" data-ws="' + W0 + '" style="height:' + ((w[1] - w[0]) * 60 * PPM) + 'px;margin-top:12px">';
    for (var x = w[0]; x <= w[1]; x++) h += '<div class="p5hl" style="top:' + ((x - w[0]) * 60 * PPM) + 'px"><span>' + pad(x) + ':00</span></div>';
    if (d === T) { var nw = new Date(), nm = nw.getHours() * 60 + nw.getMinutes(); if (nm >= W0 && nm <= w[1] * 60) h += '<div class="p5nw" style="top:' + ((nm - W0) * PPM) + 'px"></div>'; }
    L.forEach(function (x) {
      var top = (x.s - W0) * PPM, ht = Math.max(26, (x.e - x.s) * PPM), cf = a.conf[x.i], l = ln.of[x.i];
      if (x.hb) { h += '<div class="p5b hb' + (x.t.d ? ' dn' : '') + (cf ? ' p5cf' : '') + '" data-k="h" data-d="' + d + '" data-h="' + esc(x.hb) + '" tabindex="0" style="top:' + top + 'px;height:' + ht + 'px;inset-inline-start:calc(' + l + ' * 100% / ' + ln.n + ');width:calc(100% / ' + ln.n + ' - 3px)"><b>' + tmOf(x.s) + '</b> ' + esc(x.t.t) + '<i class="p5rz" data-rz="1"></i></div>'; return; }
      h += '<div class="p5b' + (x.t.bk ? ' bk' : '') + (x.fx ? ' fx' : '') + (x.t.d ? ' dn' : '') + (cf ? ' p5cf' : '') + (SELT && SELT.d === d && SELT.i === x.i ? ' sel' : '') + '" data-k="b" data-d="' + d + '" data-i="' + x.i + '"' + (x.fx ? ' data-fs="' + x.s + '"' : '') + ' tabindex="0" style="top:' + top + 'px;height:' + ht + 'px;inset-inline-start:calc(' + l + ' * 100% / ' + ln.n + ');width:calc(100% / ' + ln.n + ' - 3px)"><b>' + tmOf(x.s) + '</b> ' + esc(x.t.t) + (x.t.bt ? ' ⏱' : '') + '<i class="p5rz" data-rz="1"></i></div>';
    });
    h += '</div>';
    if (SELT && SELT.d === d) { var t = dayTasks(d)[SELT.i]; if (t) h += panel(d, SELT.i, t, a); }
    h += '<div class="card" style="margin-top:10px"><b>＋ مهمة / استراحة</b><div class="row" style="gap:6px;margin-top:6px;flex-wrap:wrap"><input id="p5nt" placeholder="العنوان" maxlength="100" style="flex:1;min-width:120px"><input id="p5ntm" type="time" aria-label="الساعة"><input id="p5nbd" type="number" min="5" step="5" value="30" aria-label="المدة بالدقايق" style="width:70px"><label style="white-space:nowrap"><input id="p5nfx" type="checkbox"> 🔄 مرنة</label></div><div class="row" style="gap:6px;margin-top:6px"><button class="pri" data-hm-click="hmP5Add()">إضافة مهمة</button><button data-hm-click="hmP5Add(1)">☕ استراحة</button></div>' +
      '<div class="row" style="gap:6px;margin-top:8px;align-items:center"><span class="mut">نافذة يومي:</span><select aria-label="من" data-hm-change="hmP5Win(\'a\',this.value)">' + hoursOpt(w[0], 0, 22) + '</select><span>←</span><select aria-label="إلى" data-hm-change="hmP5Win(\'b\',this.value)">' + hoursOpt(w[1], 1, 24) + '</select></div></div>';
    return h;
  }
  function hoursOpt(cur, a, b) { var o = ''; for (var i = a; i <= b; i++) o += '<option value="' + i + '"' + (i === cur ? ' selected' : '') + '>' + pad(i) + ':00</option>'; return o; }
  function panel(d, i, t, a) {
    var s = mm(t.tm), bl = bdur(t);
    return '<div class="card" id="p5pn" style="border:1px solid #fbbf24;margin-top:10px"><div class="row sp"><b>' + esc(t.t) + '</b><button aria-label="إغلاق" data-hm-click="hmP5Sel(\'' + d + '\',' + i + ')">✖</button></div>' +
      '<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px"><label>الوقت<input type="time" value="' + esc(t.tm || '') + '" data-hm-change="hmP5Fld(\'tm\',this.value)"></label><label>المدة (د)<input type="number" min="5" step="5" value="' + bl + '" data-hm-change="hmP5Fld(\'bd\',this.value)" style="width:80px"></label><label>الفعلي (د)<input type="number" min="0" value="' + (t.ba || '') + '" data-hm-change="hmP5Fld(\'ba\',this.value)" style="width:80px"></label><label>التاريخ<input type="date" value="' + d + '" data-hm-change="hmP5Fld(\'dt\',this.value)"></label></div>' +
      '<div class="row" style="gap:4px;flex-wrap:wrap;margin-top:6px"><button data-hm-click="hmP5Step(\'tm\',-15)">⏪ 15د</button><button data-hm-click="hmP5Step(\'tm\',15)">15د ⏩</button><button data-hm-click="hmP5Step(\'bd\',-15)">➖ مدة</button><button data-hm-click="hmP5Step(\'bd\',15)">➕ مدة</button><button data-hm-click="hmP5Day(-1)">▶ أمس</button><button data-hm-click="hmP5Day(1)">بكرة ◀</button></div>' +
      '<div class="row" style="gap:4px;flex-wrap:wrap;margin-top:6px"><button id="p5fxb" data-hm-click="hmP5Fx()">' + (t.fx && mm(t.tm) == null ? '📌 ثبّت في مكانها' : '🔄 خليها مرنة') + '</button><button data-hm-click="hmP5Done()">' + (t.d ? '↩️ إلغاء الإنجاز' : '✅ تم') + '</button><button data-hm-click="hmP5Timer()">' + (t.bt ? '⏹ إيقاف المؤقت' : '⏱ ابدأ المؤقت') + '</button>' + (a.conf[i] || s == null ? '<button data-hm-click="hmP5Sug()">🕒 اقتراح وقت بديل</button>' : '') + '<button data-hm-click="hmP5Del()">🗑️ حذف</button></div>' +
      '<div class="row" style="gap:6px;margin-top:6px;align-items:center"><span class="mut">🔁 كرّر:</span><select data-hm-change="hmP5Rep(this.value)"><option value="">—</option><option value="daily">يوميًا (4 أسابيع)</option><option value="weekdays">أيام العمل (4 أسابيع)</option><option value="weekly">أسبوعيًا (8 مرات)</option></select>' + (t.rg ? '<button data-hm-click="hmP5RepDel()">حذف التكرارات القادمة</button>' : '') + '</div></div>';
  }
  function deadlines(d) { return A.P().items.filter(function (x) { return x.ed === d && !x.done; }); }
  function weekView() {
    var d = cd(), ds = A.perOfKey('w' + wStart(d)).days, h = nav(fd(ds[0]) + ' ← ' + fd(ds[6])), tp = 0, ta = 0;
    ds.forEach(function (x) { var a = analyse(x); tp += a.plan; ta += a.act; });
    h += '<div class="row" style="gap:6px;margin-top:6px;flex-wrap:wrap"><span class="tag">⏱ مخطط الأسبوع ' + Math.round(tp / 6) / 10 + ' س</span>' + (ta ? '<span class="tag">✅ فعلي ' + Math.round(ta / 6) / 10 + ' س</span>' : '') + '</div><div class="mut" style="font-size:.78rem;margin-top:4px">اسحب مهمة لصف يوم تاني، أو اضغط اليوم لفتحه.</div>';
    ds.forEach(function (x) {
      var a = analyse(x), pct = a.win ? Math.min(100, Math.round(100 * a.busy / a.win)) : 0, dl = deadlines(x), ts = dayTasks(x), cp = a.conf;
      h += '<div class="p5r" data-day="' + x + '"><div class="row sp"><button data-hm-click="hmP5Go(\'' + x + '\',\'d\')"><b>' + WD[new Date(x + 'T12:00').getDay()] + ' ' + fd(x) + (x === T ? ' · النهارده' : '') + '</b></button><span class="tag" style="color:' + (pct > 85 ? '#ef4444' : pct > 60 ? '#f59e0b' : '#22c55e') + '">' + pct + '% مشغول' + (a.nc ? ' ⚠️' + a.nc : '') + '</span></div>' +
        (dl.length ? '<div style="color:#f59e0b;font-size:.78rem">🏁 ' + dl.map(function (y) { return esc(y.t); }).join('، ') + '</div>' : '') +
        '<div>' + (ts.length ? ts.map(function (t, i) { return t && typeof t === 'object' ? '<span class="p5ch' + (t.d ? ' dn' : '') + (cp[i] ? ' p5cf' : '') + '" data-k="c" data-d="' + x + '" data-i="' + i + '" tabindex="0">' + (t.tm ? esc(t.tm) + ' ' : '') + esc(t.t) + '</span>' : ''; }).join('') : '<span class="mut">—</span>') + '</div></div>';
    });
    return h;
  }
  function monthView() {
    var d = cd(), x = new Date(d + 'T12:00'), y = x.getFullYear(), mo = x.getMonth(), n = new Date(y, mo + 1, 0).getDate(), first = new Date(y, mo, 1).getDay(), sw = (S.set && S.set.ws != null) ? S.set.ws : 6, lead = (first - sw + 7) % 7;
    var MN = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'], h = nav(MN[mo] + ' ' + y), cells = '', i;
    for (i = 0; i < lead; i++) cells += '<div></div>';
    for (i = 1; i <= n; i++) {
      var dd = y + '-' + pad(mo + 1) + '-' + pad(i), a = analyse(dd), pct = a.win ? Math.round(100 * a.busy / a.win) : 0, dl = deadlines(dd).length, col = pct > 85 ? '#ef4444' : pct > 60 ? '#f59e0b' : '#22c55e';
      var tsk = dayTasks(dd), chips = ''; tsk.forEach(function (t, ti) { if (t && !t.bk && chips.split('p5ch').length <= 2) chips += '<span class="p5ch p5mt' + (t.d ? ' dn' : '') + '" data-k="c" data-d="' + dd + '" data-i="' + ti + '" title="' + esc(t.t) + '">' + esc(String(t.t || '').slice(0, 9)) + '</span>'; });
      cells += '<div class="p5mc" data-day="' + dd + '"><button data-hm-click="hmP5Go(\'' + dd + '\',\'d\')" style="' + (a.n ? 'background:' + col + '33;' : '') + (dd === T ? 'outline:2px solid var(--a1,#0e7c7b)' : '') + '" aria-label="' + dd + '"><b>' + i + '</b><br>' + (a.n ? a.n + '📌' : '') + (dl ? '🏁' : '') + (a.nc ? '⚠️' : '') + '</button>' + chips + '</div>';
    }
    return h + '<div class="p5m">' + cells + '</div><div class="mut" style="margin-top:6px;font-size:.78rem">اللون = نسبة الانشغال · 🏁 موعد نهائي · ⚠️ تعارض</div>';
  }
  function yearView() {
    var d = cd(), y = new Date(d + 'T12:00').getFullYear(), MN = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'], h = nav('سنة ' + y);
    for (var m = 0; m < 12; m++) {
      var n = new Date(y, m + 1, 0).getDate(), tot = 0, done = 0, plan = 0, i;
      for (i = 1; i <= n; i++) { var dd = y + '-' + pad(m + 1) + '-' + pad(i), ts = dayTasks(dd); tot += ts.length; done += ts.filter(function (t) { return t && t.d; }).length; plan += analyse(dd).plan; }
      var p = tot ? Math.round(100 * done / tot) : 0;
      h += '<button style="display:block;width:100%;text-align:start;margin-top:4px" data-hm-click="hmP5Go(\'' + y + '-' + pad(m + 1) + '-01\',\'m\')"><div class="row sp"><b>' + MN[m] + '</b><span class="mut">' + tot + ' مهمة · ' + Math.round(plan / 6) / 10 + ' س مخططة · ' + p + '%</span></div>' + A.bar(p) + '</button>';
    }
    return h;
  }
  function view() {
    css(); var h = '<div class="card" id="hm-p5"><div class="row" style="gap:4px;flex-wrap:wrap">' + [['d', 'يومي'], ['w', 'أسبوعي'], ['m', 'شهري'], ['y', 'سنوي']].map(function (x) { return '<button class="' + (CV === x[0] ? 'pri' : '') + '" data-hm-click="hmP5V(\'' + x[0] + '\')">' + x[1] + '</button>'; }).join('') + '<button data-hm-click="hmP5Today()" style="margin-inline-start:auto">اليوم</button></div>';
    h += CV === 'd' ? dayView() : CV === 'w' ? weekView() : CV === 'm' ? monthView() : yearView();
    return h + '</div>';
  }
  /* ---------- السحب: كتلة (نقل/تغيير مدة) + شريحة (لصف يوم أو للجدول) ---------- */
  var DR = null;
  function snap(m) { return Math.round(m / SNAP) * SNAP; }
  function begin(e) {
    if (!DR || DR.on) return; DR.on = 1;
    if (DR.k === 'c' || DR.k === 'hc') { var g = document.createElement('div'); g.className = 'p5gh'; g.textContent = DR.el.textContent; document.body.appendChild(g); DR.g = g; mv(e); }
    else DR.el.classList.add('drg');
    try { navigator.vibrate && navigator.vibrate(15); } catch (x) { }
  }
  function mv(e) { if (DR && DR.g) { DR.g.style.left = (e.clientX + 8) + 'px'; DR.g.style.top = (e.clientY - 14) + 'px'; } }
  document.addEventListener('pointerdown', function (e) {
    var el = e.target.closest && e.target.closest('.p5b,.p5ch'); if (!el || !el.closest('#hm-p5') || (e.pointerType === 'mouse' && e.button !== 0)) return;
    DR = { el: el, h: el.getAttribute('data-h'), k: el.getAttribute('data-k'), d: el.getAttribute('data-d'), i: +el.getAttribute('data-i'), x: e.clientX, y: e.clientY, on: 0, rz: !!(e.target.closest && e.target.closest('.p5rz')), fs: el.getAttribute('data-fs'), pt: e.pointerType };
    if (DR.pt !== 'mouse' && !DR.rz) DR.t = setTimeout(function () { if (DR && !DR.on && !DR.mvd) begin({ clientX: DR.x, clientY: DR.y }); }, 380);
  });
  document.addEventListener('pointermove', function (e) {
    if (!DR) return; var dx = e.clientX - DR.x, dy = e.clientY - DR.y;
    if (!DR.on) { if (Math.abs(dx) + Math.abs(dy) > 7) { if (DR.pt === 'mouse' || DR.rz) begin(e); else { DR.mvd = 1; clearTimeout(DR.t); } } return; }
    if (DR.k === 'b' || DR.k === 'h') { if (DR.rz) DR.el.style.height = Math.max(26, (DR.h0 = DR.h0 || DR.el.offsetHeight) + dy) + 'px'; else DR.el.style.transform = 'translateY(' + dy + 'px)'; }
    else { mv(e); [].forEach.call(document.querySelectorAll('.p5r.over,.p5mc.over'), function (r) { r.classList.remove('over'); }); var r = document.elementFromPoint(e.clientX, e.clientY), row = r && r.closest && r.closest('.p5r,.p5mc'); if (row) row.classList.add('over'); }
  });
  document.addEventListener('touchmove', function (e) { if (DR && DR.on && e.cancelable) e.preventDefault(); }, { passive: false });
  function end(e, cancel) {
    if (!DR) return; var r = DR; DR = null; clearTimeout(r.t);
    if (!r.on && (r.k === 'h' || r.k === 'hc')) { if (!cancel && Math.abs(e.clientX - r.x) + Math.abs(e.clientY - r.y) < 7 && !r.rz) window.__hmHab.tgl(r.d, r.h); return; }
    if (!r.on) { if (!cancel && r.k === 'b' && !r.rz && Math.abs(e.clientX - r.x) + Math.abs(e.clientY - r.y) < 7) window.hmP5Sel(r.d, r.i); else if (!cancel && r.k === 'c' && Math.abs(e.clientX - r.x) + Math.abs(e.clientY - r.y) < 7 && CV === 'd') window.hmP5Sel(r.d, r.i); else if (!cancel && r.k === 'c' && Math.abs(e.clientX - r.x) + Math.abs(e.clientY - r.y) < 7 && CV === 'm') window.hmP5Go(r.d, 'd'); return; }
    if (r.g) r.g.remove(); r.el.classList.remove('drg'); [].forEach.call(document.querySelectorAll('.p5r.over,.p5mc.over'), function (x) { x.classList.remove('over'); });
    if (cancel) { rr(); return; }
    if (r.k === 'h' && window.__hmHab) { var H = window.__hmHab, hs0 = mm(H.timeOf(r.h)), hd = H.durOf(r.h), hy = e.clientY - r.y, w0 = win()[0] * 60, w1 = win()[1] * 60; if (hs0 != null) { if (r.rz) H.setDur(r.h, Math.max(SNAP, Math.min(w1 - hs0, snap(hd + hy / PPM)))); else H.setT(r.h, tmOf(Math.max(w0, Math.min(w1 - hd, snap(hs0 + hy / PPM))))); } rr(); return; }
    if (r.k === 'hc') { var g2 = document.elementFromPoint(e.clientX, e.clientY), gg = g2 && g2.closest && g2.closest('#p5g'); if (gg && window.__hmHab) { var rc2 = gg.getBoundingClientRect(), dd2 = window.__hmHab.durOf(r.h), mn = Math.max(win()[0] * 60, Math.min(win()[1] * 60 - dd2, snap(win()[0] * 60 + (e.clientY - rc2.top) / PPM))); window.__hmHab.setT(r.h, tmOf(mn)); } rr(); return; }
    var t = dayTasks(r.d)[r.i]; if (!t) { rr(); return; }
    var ws = win()[0] * 60, we = win()[1] * 60, dy = e.clientY - r.y, s = mm(t.tm), du = bdur(t), old = { tm: t.tm, bd: t.bd }; if (s == null && r.fs != null) s = +r.fs;
    if (r.k === 'b' && r.rz) { var nd = Math.max(SNAP, snap(du + dy / PPM)); nd = Math.min(nd, we - (s || ws)); if (nd !== du) { t.bd = nd; } }
    else if (r.k === 'b') { var ns = Math.max(ws, Math.min(we - du, snap(s + dy / PPM))); if (ns !== s) { t.tm = tmOf(ns); delete t.fx; } }
    else {
      var el = document.elementFromPoint(e.clientX, e.clientY), row = el && el.closest && el.closest('.p5r,.p5mc'), g = el && el.closest && el.closest('#p5g');
      if (row && row.getAttribute('data-day') !== r.d) { var to = row.getAttribute('data-day'); moveTask(r.d, r.i, to); say('📅 اتنقلت لـ ' + fd(to), function () { var k = dayTasks(to).indexOf(t); if (k >= 0) moveTask(to, k, r.d); rr(); }); }
      else if (g) { var rc = g.getBoundingClientRect(), m = Math.max(ws, Math.min(we - du, snap(ws + (e.clientY - rc.top) / PPM))); t.tm = tmOf(m); }
    }
    var d2 = dayTasks(r.d).indexOf(t) >= 0 ? r.d : null; rr();
    if (d2 && (t.tm !== old.tm || t.bd !== old.bd)) { var a = analyse(d2); if (a.conf[dayTasks(d2).indexOf(t)]) say('⚠️ تعارض مع مهمة تانية — اضغط المهمة ثم «اقتراح وقت بديل»'); }
  }
  document.addEventListener('pointerup', function (e) { end(e, 0); });
  document.addEventListener('pointercancel', function (e) { end(e, 1); });
  window.__hmCal = { view: view, analyse: analyse, gaps: gaps, suggest: suggest, ivs: ivs, state: function () { return { v: CV, d: cd(), sel: SELT }; } };
})();
