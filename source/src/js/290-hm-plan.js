/* hm-plan: التخطيط — رؤية كبيرة ← أهداف سنوية ← ربع سنوية ← شهرية ← أسبوعية، مربوطة بالعادات والمهام الحقيقية.
   S.plan = { vision, motto, items:[{id,lv:'y|q|m|w',per,t,ar,par,hs:[habitId],note,done}] }
   المهام بتتخزن في S.days[تاريخ].tasks مع pl:itemId (فبتظهر في «اليوم» عادي). العادات حقيقية (S.habits) والأهداف السنوية/الربعية/الشهرية بتتعكس في S.goals.
   عجلة الحياة + نسبة كل يوم + PDF احترافي. */
(function () {
  'use strict';
  var LV = { w: 'أسبوعي', m: 'شهري', q: 'ربع سنوي', y: 'سنوي' }, ORD = ['y', 'q', 'm', 'w'];
  var AREAS = [['health', '💪', 'الصحة'], ['faith', '🕌', 'الروحانيات'], ['family', '👨‍👩‍👧', 'الأسرة والعلاقات'], ['money', '💰', 'المال'], ['work', '💼', 'العمل والدراسة'], ['growth', '🧠', 'تطوير الذات'], ['fun', '🎮', 'الترفيه والراحة'], ['home', '🏠', 'البيت والحياة']];
  /* إخفاء مؤقت لتبويب «التخطيط» (بناءً على طلب المستخدم). الكود والبيانات (S.plan والمهام المربوطة) سليمة. للرجوع: غيّر السطر ده لـ false (أو اضبط window.__hmPlanOff = false). */
  var HIDE_PLAN = true;
  function off() { return window.__hmPlanOff === undefined ? HIDE_PLAN : !!window.__hmPlanOff; }
  var ST = { lv: 'w', off: 0, open: null, sec: 'plan' };
  var MN = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'], QN = ['الأول', 'الثاني', 'الثالث', 'الرابع'], WS = ['أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'], WD = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function frag(h) { var d = new DOMParser().parseFromString('<body>' + h + '</body>', 'text/html'), f = document.createDocumentFragment(); while (d.body.firstChild) f.appendChild(document.adoptNode(d.body.firstChild)); return f; }
  var HEALED = typeof WeakSet === 'function' ? new WeakSet() : null;
  /* تنظيف بيانات الخطة التالفة (عنصر null / حقول ناقصة أو بنوع غلط) عشان عنصر واحد بايظ ما يوقّفش شاشة التخطيط كلها */
  function heal(p) {
    var a = p.items, i;
    for (i = a.length - 1; i >= 0; i--) {
      var x = a[i];
      if (!x || typeof x !== 'object') { a.splice(i, 1); continue; }
      if (HEALED && HEALED.has(x)) continue;
      if (typeof x.id !== 'string' || !x.id) x.id = 'p' + Date.now() + Math.floor(Math.random() * 1e6);
      if (['y', 'q', 'm', 'w'].indexOf(x.lv) < 0) x.lv = 'w';
      if (typeof x.t !== 'string') x.t = x.t == null ? '' : String(x.t);
      if (typeof x.per !== 'string' || !x.per) { try { x.per = keyFor(x.lv, T); } catch (e) { x.per = ''; } }
      if (!Array.isArray(x.hs)) x.hs = [];
      if (x.par != null && typeof x.par !== 'string') x.par = null;
      if (HEALED) HEALED.add(x);
    }
  }
  function P() { var p = S.plan; if (!p || typeof p !== 'object') p = S.plan = {}; if (!Array.isArray(p.items)) p.items = []; heal(p); if (typeof p.vision !== 'string') p.vision = ''; if (typeof p.motto !== 'string') p.motto = ''; return p; }
  function item(id) { return P().items.filter(function (x) { return x.id === id; })[0]; }
  function hab(id) { return (S.habits || []).filter(function (h) { return h.id === id; })[0]; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(y, m, d) { return y + '-' + pad(m) + '-' + pad(d); }
  /* ---------- الفترات ---------- */
  function mkPer(lv, off) {
    var t = new Date(T + 'T12:00'), y = t.getFullYear(), mo = t.getMonth(), r = { lv: lv };
    if (lv === 'w') { var ws = addD(wStart(T), 7 * off); r.key = 'w' + ws; r.start = ws; r.days = rng(ws, 7); r.label = fd(ws) + ' ← ' + fd(addD(ws, 6)); }
    else if (lv === 'm') { var d0 = new Date(y, mo + off, 1), yy = d0.getFullYear(), mm = d0.getMonth(), n = new Date(yy, mm + 1, 0).getDate(); r.key = 'm' + yy + '-' + pad(mm + 1); r.start = iso(yy, mm + 1, 1); r.days = rng(r.start, n); r.label = MN[mm] + ' ' + yy; }
    else if (lv === 'q') { var qi = Math.floor(mo / 3) + off, yq = y + Math.floor(qi / 4), q = ((qi % 4) + 4) % 4; r.key = 'q' + yq + '-' + (q + 1); r.start = iso(yq, q * 3 + 1, 1); var e = new Date(yq, q * 3 + 3, 0); r.days = rng(r.start, Math.round((e - new Date(r.start + 'T12:00')) / 864e5) + 1); r.label = 'الربع ' + QN[q] + ' ' + yq; }
    else { var yy2 = y + off; r.key = 'y' + yy2; r.start = iso(yy2, 1, 1); r.days = rng(r.start, ((yy2 % 4 === 0 && yy2 % 100 !== 0) || yy2 % 400 === 0) ? 366 : 365); r.label = 'سنة ' + yy2; }
    return r;
  }
  function perOfKey(key) { /* يرجّع فترة من المفتاح */
    var lv = key[0], v = key.slice(1);
    if (lv === 'w') { var days = rng(v, 7); return { lv: lv, key: key, start: v, days: days, label: fd(v) + ' ← ' + fd(addD(v, 6)) }; }
    if (lv === 'm') { var a = v.split('-'), n = new Date(+a[0], +a[1], 0).getDate(), s = v + '-01'; return { lv: lv, key: key, start: s, days: rng(s, n), label: MN[+a[1] - 1] + ' ' + a[0] }; }
    if (lv === 'q') { var b = v.split('-'), q = +b[1] - 1, st0 = iso(+b[0], q * 3 + 1, 1), e = new Date(+b[0], q * 3 + 3, 0); return { lv: lv, key: key, start: st0, days: rng(st0, Math.round((e - new Date(st0 + 'T12:00')) / 864e5) + 1), label: 'الربع ' + QN[q] + ' ' + b[0] }; }
    var y = +v; return { lv: 'y', key: key, start: iso(y, 1, 1), days: rng(iso(y, 1, 1), ((y % 4 === 0 && y % 100 !== 0) || y % 400 === 0) ? 366 : 365), label: 'سنة ' + y };
  }
  function keyFor(lv, date0) { /* مفتاح الفترة اللي فيها تاريخ معيّن */
    var t = new Date(date0 + 'T12:00'), y = t.getFullYear(), m = t.getMonth();
    if (lv === 'w') return 'w' + wStart(date0);
    if (lv === 'm') return 'm' + y + '-' + pad(m + 1);
    if (lv === 'q') return 'q' + y + '-' + (Math.floor(m / 3) + 1);
    return 'y' + y;
  }
  function upLevel(lv) { var i = ORD.indexOf(lv); return i > 0 ? ORD[i - 1] : null; }
  function downLevel(lv) { var i = ORD.indexOf(lv); return i < 3 ? ORD[i + 1] : null; }
  /* ---------- الحسابات ---------- */
  function habRate(h, days) { var n = 0, k = 0; days.forEach(function (d) { if (d > T || d < h.created) return; var v; try { v = st(h, d); } catch (e) { v = null; } if (v !== null && v !== undefined) { n++; k += v; } }); return n ? k / n : null; }
  function tasksOf(id) { var o = []; Object.keys(S.days || {}).forEach(function (d) { var z = S.days[d]; (z && z.tasks || []).forEach(function (t, i) { if (t && t.pl === id) o.push({ d: d, i: i, t: t }); }); }); return o; }
  function kids(id) { return P().items.filter(function (x) { return x.par === id; }); }
  function tf(t) { /* إنجاز مهمة: تمّت = 1، وإلا نسبة خطواتها الفرعية المنجزة */ if (t.d) return 1; var s = t.sub; if (!Array.isArray(s) || !s.length) return 0; return s.filter(function (x) { return x && x.d; }).length / s.length; }
  function prog(it, seen) {
    seen = seen || {}; if (seen[it.id]) return { p: 0, n: 0 }; seen[it.id] = 1;
    if (it.done) return { p: 100, n: 1, done: 1 };
    var per = perOfKey(it.per), c = [], hs = (it.hs || []).map(hab).filter(Boolean);
    var hr = hs.map(function (h) { return habRate(h, per.days); }).filter(function (v) { return v != null; });
    if (hr.length) c.push(100 * hr.reduce(function (a, b) { return a + b; }, 0) / hr.length);
    var ts = tasksOf(it.id); if (ts.length) c.push(100 * ts.reduce(function (a, x) { return a + tf(x.t); }, 0) / ts.length);
    if (it.m && isFinite(it.m.t) && isFinite(it.m.s) && it.m.t !== it.m.s) c.push(Math.max(0, Math.min(100, 100 * (it.m.c - it.m.s) / (it.m.t - it.m.s))));
    var ks = kids(it.id).map(function (k) { return prog(k, seen).p; }); if (ks.length) c.push(ks.reduce(function (a, b) { return a + b; }, 0) / ks.length);
    return { p: c.length ? Math.round(c.reduce(function (a, b) { return a + b; }, 0) / c.length) : 0, n: c.length, hr: hr.length, ts: ts };
  }
  function pace(it, pr) { /* على المسار؟ للفترة الحالية فقط */
    var per = perOfKey(it.per), i = per.days.indexOf(T); if (i < 0 || it.done) return null;
    var el = (i + 1) / per.days.length; if (el < 0.2) return null; var gap = pr.p - el * 100;
    return gap >= 15 ? { k: 'ahead', t: '🚀 متقدم', c: '#22c55e' } : gap >= -12 ? { k: 'ok', t: '✅ على المسار', c: '#22c55e' } : { k: 'late', t: '⚠️ متأخر عن الخطة', c: '#ef4444' };
  }
  function dpct(d) { if (d > T) return null; try { return bp([d]); } catch (e) { return null; } }
  function avgDays(days) { try { return bp(days.filter(function (d) { return d <= T; })); } catch (e) { return null; } }
  function wheel() {
    var y = String(new Date(T + 'T12:00').getFullYear()), o = {};
    AREAS.forEach(function (a) { o[a[0]] = []; });
    P().items.forEach(function (it) { if (it.ar && o[it.ar] && it.per.indexOf(y) >= 0) o[it.ar].push(prog(it).p); });
    return AREAS.map(function (a) { var v = o[a[0]]; return { k: a[0], ic: a[1], n: a[2], v: v.length ? Math.round(v.reduce(function (x, z) { return x + z; }, 0) / v.length) : 0, c: v.length }; });
  }
  /* ---------- رسم ---------- */
  function num(x) { return String(Math.round(x * 100) / 100); }
  function bar(p) { return '<div class="hm-pb"><i style="width:' + Math.max(0, Math.min(100, p)) + '%"></i></div>'; }
  function colr(p) { return p >= 80 ? '#22c55e' : p >= 50 ? '#f59e0b' : '#ef4444'; }
  function css() {
    if (document.getElementById('hm-plan-css')) return; var s = document.createElement('style'); s.id = 'hm-plan-css';
    s.textContent = '.hm-pb{height:8px;border-radius:6px;background:#8883;overflow:hidden;margin-top:4px}.hm-pb i{display:block;height:100%;background:var(--hm-ok,#22c55e);border-radius:6px}' +
      '.hm-pl-seg{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin:8px 0}.hm-pl-seg button.on{background:var(--a1,#0e7c7b);color:#fff}' +
      '.hm-pl-days{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;margin-top:8px}.hm-pl-d{border-radius:10px;padding:6px 1px;text-align:center;background:#8881;font-size:.62rem;overflow:hidden}.hm-pl-d b{display:block;font-size:.95rem}' +
      '.hm-pl-ch{display:inline-block;padding:2px 8px;margin:2px;border-radius:12px;background:#8882;font-size:.75rem}.hm-pl-it{margin-top:8px}.hm-pl-it .row{align-items:center}' +
      '.hm-pl-cal{display:grid;grid-template-columns:repeat(7,1fr);gap:3px;margin-top:8px}.hm-pl-c{aspect-ratio:1;border-radius:6px;display:flex;align-items:center;justify-content:center;font-size:.65rem;background:#8881}' +
      '.hm-pl-mo{display:flex;align-items:center;gap:8px;margin-top:6px;font-size:.85rem}.hm-pl-mo span:first-child{min-width:64px}.hm-pl-mo .hm-pb{flex:1}';
    document.head.appendChild(s);
  }
  function radar(w, size) {
    var c = size / 2, R = size * 0.36, n = w.length, pts = [], g = '', ax = '', lb = '';
    [25, 50, 75, 100].forEach(function (r) { var q = []; for (var i = 0; i < n; i++) { var a = -Math.PI / 2 + 2 * Math.PI * i / n; q.push((c + R * r / 100 * Math.cos(a)).toFixed(1) + ',' + (c + R * r / 100 * Math.sin(a)).toFixed(1)); } g += '<polygon points="' + q.join(' ') + '" fill="none" stroke="#8886" stroke-width="1"/>'; });
    w.forEach(function (x, i) { var a = -Math.PI / 2 + 2 * Math.PI * i / n; ax += '<line x1="' + c + '" y1="' + c + '" x2="' + (c + R * Math.cos(a)).toFixed(1) + '" y2="' + (c + R * Math.sin(a)).toFixed(1) + '" stroke="#8884"/>'; pts.push((c + R * Math.max(4, x.v) / 100 * Math.cos(a)).toFixed(1) + ',' + (c + R * Math.max(4, x.v) / 100 * Math.sin(a)).toFixed(1)); lb += '<text x="' + (c + (R + 24) * Math.cos(a)).toFixed(1) + '" y="' + (c + (R + 24) * Math.sin(a) + 4).toFixed(1) + '" text-anchor="middle" font-size="14">' + x.ic + '</text><text x="' + (c + (R + 40) * Math.cos(a)).toFixed(1) + '" y="' + (c + (R + 40) * Math.sin(a) + 8).toFixed(1) + '" text-anchor="middle" font-size="9" fill="currentColor">' + (x.c ? x.v + '%' : '—') + '</text>'; });
    return '<svg viewBox="0 0 ' + size + ' ' + size + '" style="width:100%;max-width:340px;display:block;margin:auto" role="img" aria-label="عجلة الحياة">' + g + ax + '<polygon points="' + pts.join(' ') + '" fill="#0e7c7b55" stroke="#0e7c7b" stroke-width="2"/>' + lb + '</svg>';
  }
  /* ---------- العرض ---------- */
  function itemCard(it) {
    var pr = prog(it), a = AREAS.filter(function (x) { return x[0] === it.ar; })[0], hs = (it.hs || []).map(hab).filter(Boolean), ts = tasksOf(it.id), kc = kids(it.id).length, par = it.par ? item(it.par) : null;
    return '<div class="card hm-pl-it"><div class="row sp" style="flex-wrap:nowrap"><b style="flex:1;min-width:0">' + (a ? a[1] + ' ' : '') + esc(it.t) + '</b><span class="tag" style="color:' + colr(pr.p) + '">' + pr.p + '%</span></div>' + bar(pr.p) +
      (function () { var pc = pace(it, pr); return (pc ? '<span class="hm-pl-ch" style="color:' + pc.c + '">' + pc.t + '</span>' : '') + (it.m ? '<span class="hm-pl-ch">📏 ' + num(it.m.c) + ' / ' + num(it.m.t) + ' ' + esc(it.m.u) + '</span>' : ''); })() +
      '<div class="mut" style="margin-top:6px">' + (par ? '🔗 ' + esc(par.t) + ' · ' : '') + (hs.length ? '🎯 ' + hs.length + ' عادة · ' : '') + (ts.length ? '📌 ' + ts.filter(function (x) { return x.t.d; }).length + '/' + ts.length + ' مهمة · ' : '') + (kc ? '🌿 ' + kc + ' فرعي · ' : '') + (it.done ? '✅ مكتمل' : '') + '</div>' +
      '<div class="row" style="gap:6px;margin-top:6px"><button data-hm-click="hmPlOpen(\'' + it.id + '\')">✏️ فتح</button><button data-hm-click="hmPlDone(\'' + it.id + '\')">' + (it.done ? '↩️ إلغاء الإكمال' : '✅ تم') + '</button>' + (it.done ? '' : '<button data-hm-click="hmPlMove(\'' + it.id + '\',1)" aria-label="انقل للفترة التالية">↪️ للتالية</button>') + '</div></div>';
  }
  function dayStrip(per) {
    var h = '<div class="hm-pl-days">' + per.days.map(function (d) { var p = dpct(d), z = (S.days[d] || {}).tasks || [], dn = z.filter(function (t) { return t.d; }).length, wd = WS[new Date(d + 'T12:00').getDay()];
      return '<div class="hm-pl-d" style="' + (d === T ? 'outline:2px solid var(--a1,#0e7c7b)' : '') + '">' + wd + '<b style="color:' + (p == null ? 'inherit' : colr(p)) + '">' + (p == null ? '—' : p + '%') + '</b>' + (z.length ? '📌' + dn + '/' + z.length : '&nbsp;') + '</div>'; }).join('') + '</div>';
    return h;
  }
  function monthGrid(per) {
    var first = new Date(per.start + 'T12:00').getDay(), sw = (S.set && S.set.ws != null) ? S.set.ws : 6, lead = (first - sw + 7) % 7, cells = '';
    for (var i = 0; i < lead; i++) cells += '<div></div>';
    per.days.forEach(function (d) { var p = dpct(d); cells += '<div class="hm-pl-c" style="' + (p == null ? '' : 'background:' + colr(p) + '33;color:' + colr(p) + ';font-weight:700') + (d === T ? ';outline:2px solid var(--a1,#0e7c7b)' : '') + '">' + (+d.slice(8)) + (p == null ? '' : '<br>' + p) + '</div>'; });
    return '<div class="hm-pl-cal">' + cells + '</div>';
  }
  function monthBars(per, step) {
    var months = {}, o = [];
    per.days.forEach(function (d) { var k = d.slice(0, 7); (months[k] = months[k] || []).push(d); });
    Object.keys(months).forEach(function (k) { var p = avgDays(months[k]); o.push('<div class="hm-pl-mo"><span>' + MN[+k.slice(5) - 1] + '</span>' + bar(p == null ? 0 : p) + '<span style="min-width:38px;text-align:end">' + (p == null ? '—' : p + '%') + '</span></div>'); });
    return o.join('');
  }
  function viewMain() {
    var p = P(), per = mkPer(ST.lv, ST.off), its = p.items.filter(function (x) { return x.per === per.key; }), all = its.length ? Math.round(its.reduce(function (a, x) { return a + prog(x).p; }, 0) / its.length) : null, ad = avgDays(per.days);
    var h = '<h2>🗺️ التخطيط</h2><div class="hm-pl-seg">' + ['w', 'm', 'q', 'y'].map(function (l) { return '<button class="' + (ST.lv === l ? 'on' : '') + '" data-hm-click="hmPlLv(\'' + l + '\')">' + LV[l] + '</button>'; }).join('') + '</div>';
    h += '<div class="row sp"><button data-hm-click="hmPlOff(-1)" aria-label="السابق">▶</button><b>' + esc(per.label) + (ST.off === 0 ? ' · الحالية' : '') + '</b><button data-hm-click="hmPlOff(1)" aria-label="التالي">◀</button></div>';
    h += '<div class="card"><div class="row sp"><div><div class="mut">تقدّم خطة الفترة</div><b style="font-size:1.6rem;color:' + (all == null ? 'inherit' : colr(all)) + '">' + (all == null ? '—' : all + '%') + '</b></div><div style="text-align:end"><div class="mut">متوسط إنجاز الأيام</div><b style="font-size:1.6rem;color:' + (ad == null ? 'inherit' : colr(ad)) + '">' + (ad == null ? '—' : ad + '%') + '</b></div></div>';
    h += ST.lv === 'w' ? dayStrip(per) : ST.lv === 'm' ? monthGrid(per) : monthBars(per);
    h += '</div>';
    if (ST.lv === 'y' || ST.lv === 'q' || (p.vision && ST.lv === 'm')) h += '<div class="card"><h3>🌟 رؤيتي</h3><textarea id="hmPlVis" aria-label="رؤيتي" rows="3" placeholder="الصورة الكبيرة اللي بتبنيها… (مثلاً: أبقى صحيًا وماليًا مستقرًا وقريبًا من أسرتي)" style="width:100%" data-hm-change="hmPlVision(this.value)">' + esc(p.vision) + '</textarea></div>';
    var late = its.filter(function (x) { var pc = pace(x, prog(x)); return pc && pc.k === 'late'; });
    if (late.length) h += '<div class="card" style="border:1px solid #ef4444"><b>⚠️ ' + late.length + ' هدف متأخر عن الخطة</b><div class="mut">' + late.map(function (x) { return '<div class="row sp" style="margin-top:6px"><span>' + esc(x.t) + '</span><button data-hm-click="hmPlNudge(\'' + x.id + '\')">＋ خطوة النهارده</button></div>'; }).join('') + '</div></div>';
    var pk = mkPer(ST.lv, ST.off - 1).key; if (ST.off === 0 && P().items.some(function (x) { return x.per === pk; }) && !(P().rev || {})[pk]) h += '<div class="card" style="border:1px solid var(--a1,#0e7c7b)"><b>📝 راجع الفترة السابقة</b><div class="mut">' + esc(mkPer(ST.lv, ST.off - 1).label) + ' — خد دقيقة تكتب إيه اللي نجح وإيه اللي تعدّله.</div><button class="pri" style="margin-top:6px" data-hm-click="hmPlOff(-1)">راجع الآن</button></div>';
    h += '<div class="row sp" style="margin-top:12px"><h3 style="margin:0">🎯 أهداف ' + LV[ST.lv] + '</h3><button class="pri" data-hm-click="hmPlNew()">＋ هدف</button></div>';
    if (!its.length) {
      h += '<div class="card"><h3>✨ خطّط لي بالذكاء الاصطناعي</h3><div class="mut" style="margin-bottom:6px">اكتب هدفك في جملة وأنا أبني لك هرم كامل (سنة ← ربع ← شهر ← أسبوع) بعادات ومهام. تقدر تعدّل كل حاجة بعدين.</div><div class="row" style="gap:6px"><input id="hmPlAiT" maxlength="200" style="flex:1" placeholder="مثلًا: أخس 10 كيلو وأتعلم إنجليزي"><button id="hmPlAiB" class="pri" data-hm-click="hmPlAi()">✨ خطّط لي</button></div>' +
        '<div class="mut" style="margin:10px 0 4px">أو ابدأ بقالب جاهز:</div><div class="row" style="gap:6px;flex-wrap:wrap">' + TPL.map(function (t, i) { return '<button data-hm-click="hmPlTplGo(' + i + ')">' + esc(t.n) + '</button>'; }).join('') + '</div></div>' +
        '<div class="card mut">لسه مفيش أهداف لـ«' + esc(per.label) + '». اضغط ＋ هدف، واربطه بعاداتك ومهامك.</div>';
    } else h += its.map(itemCard).join('');
    h += achCard(per, its);
    if (ST.off <= 0) { var rv = (P().rev || {})[per.key] || {}; h += '<div class="card"><div class="row sp"><h3 style="margin:0">📝 مراجعة ' + LV[ST.lv] + '</h3><button id="hmPlRevB" data-hm-click="hmPlRevAi()">✨ حلّل وعبّي</button></div>' + [['w', '✅ إيه اللي نجح؟'], ['c', '🔧 إيه اللي هعدّله؟'], ['l', '💡 إيه اللي اتعلمته؟']].map(function (q) { return '<label style="display:block;margin-top:6px">' + q[1] + '</label><textarea aria-label="'+esc(q[1]||q[0])+'" rows="2" style="width:100%" data-hm-change="hmPlRev(\'' + q[0] + '\',this.value)">' + esc(rv[q[0]] || '') + '</textarea>'; }).join('') + '</div>'; }
    h += '<label class="chk" style="display:flex;gap:8px;align-items:center;margin:10px 0"><input type="checkbox" data-hm-change="hmPlNtf(this.checked)"' + ((S.set || {}).nplan !== false ? ' checked' : '') + '> 🔔 اعرض خطتي في إشعار القفل والودجت</label>';
    var w = wheel(), has = w.some(function (x) { return x.c; });
    h += '<div class="card"><h3>🧭 عجلة الحياة</h3>' + (has ? radar(w, 300) : '<div class="mut">اختار «المجال» لأهدافك (صحة، مال، أسرة…) وهتظهر عجلة توازن حياتك هنا.</div>') + '</div>';
    h += '<div class="card"><h3>📄 تقرير PDF</h3><div class="mut" style="margin-bottom:6px">عادات ومهام وأهداف ' + LV[ST.lv] + ' «' + esc(per.label) + '» في تقرير منظّم.</div><button class="pri" data-hm-click="hmPlPdf()">📥 تحميل خطة ' + LV[ST.lv] + ' PDF</button></div>';
    return h;
  }
  function viewItem(it) {
    var per = perOfKey(it.per), pr = prog(it), up = upLevel(it.lv), dn = downLevel(it.lv);
    var cand = candOf(it.lv, per.start);
    var h = '<div class="row sp"><button data-hm-click="hmPlBack()">⬅ رجوع</button><span class="tag">' + LV[it.lv] + ' · ' + esc(per.label) + '</span></div>';
    h += '<div class="card"><label>الهدف</label><input id="hmPlT" value="' + esc(it.t) + '" maxlength="120" style="width:100%" data-hm-change="hmPlSet(\'t\',this.value)">' +
      '<label style="margin-top:8px">المجال</label><select data-hm-change="hmPlSet(\'ar\',this.value)"><option value="">— بدون —</option>' + AREAS.map(function (a) { return '<option value="' + a[0] + '"' + (it.ar === a[0] ? ' selected' : '') + '>' + a[1] + ' ' + a[2] + '</option>'; }).join('') + '</select>' +
      (up ? '<label style="margin-top:8px">يخدم هدف أكبر</label><select data-hm-change="hmPlSet(\'par\',this.value)"><option value="">— مستقل —</option>' + cand.map(function (x) { return '<option value="' + x.id + '"' + (it.par === x.id ? ' selected' : '') + '>' + LV[x.lv] + ': ' + esc(x.t) + '</option>'; }).join('') + '</select>' : '') +
      '<label style="margin-top:8px">ملاحظة / كيف أحققه؟</label><textarea aria-label="ملاحظة" rows="2" style="width:100%" data-hm-change="hmPlSet(\'note\',this.value)">' + esc(it.note || '') + '</textarea>' +
      '<div style="margin-top:10px"><div class="row sp"><b>التقدّم</b><b style="color:' + colr(pr.p) + '">' + pr.p + '%</b></div>' + bar(pr.p) + '<div class="mut" style="margin-top:4px">بيتحسب من: العادات المرتبطة + المهام + الأهداف الفرعية' + (pr.n ? '' : ' (اربط حاجة، أو علّم «تم» يدويًا)') + '</div></div>' +
      '<div class="row" style="gap:6px;margin-top:8px"><button data-hm-click="hmPlDone(\'' + it.id + '\',1)">' + (it.done ? '↩️ إلغاء الإكمال' : '✅ تم') + '</button><button data-hm-click="hmPlDel(\'' + it.id + '\')">🗑️ حذف</button></div></div>';
    /* المقياس */
    h += '<div class="card"><h3>📏 مقياس رقمي</h3>' + (it.m ? '<div class="row sp"><span class="mut">من ' + num(it.m.s) + ' إلى ' + num(it.m.t) + ' ' + esc(it.m.u) + '</span><b>الحالي: ' + num(it.m.c) + '</b></div>' + bar(Math.max(0, Math.min(100, 100 * (it.m.c - it.m.s) / ((it.m.t - it.m.s) || 1)))) +
      '<div class="row" style="gap:6px;margin-top:8px"><input id="hmPlMV" type="number" step="any" inputmode="decimal" placeholder="القيمة الحالية" style="flex:1;min-width:0"><button data-hm-click="hmPlMet()">تحديث</button></div><div class="row" style="gap:6px;margin-top:6px"><button data-hm-click="hmPlMetOff()">إزالة المقياس</button></div>' :
      '<div class="mut">مثلاً: الوزن من 90 إلى 80 كجم، أو الادخار من 0 إلى 10000.</div><div class="row" style="gap:6px;margin-top:8px;flex-wrap:wrap"><input id="hmPlMU" placeholder="الوحدة (كجم…)" maxlength="12" style="width:110px"><input id="hmPlMS" type="number" step="any" inputmode="decimal" placeholder="البداية" style="width:90px"><input id="hmPlMT" type="number" step="any" inputmode="decimal" placeholder="الهدف" style="width:90px"><button data-hm-click="hmPlMetOn()">تفعيل</button></div>') + '</div>';
    /* العادات */
    var hs = (S.habits || []).filter(function (x) { return !x.ar; });
    h += '<div class="card"><h3>🎯 العادات المرتبطة</h3>' + (hs.length ? hs.map(function (x) { var on = (it.hs || []).indexOf(x.id) >= 0, r = habRate(x, per.days); return '<button style="display:block;width:100%;text-align:start;margin-top:4px" class="' + (on ? 'pri' : '') + '" data-hm-click="hmPlHab(\'' + x.id + '\')">' + (on ? '✅ ' : '⬜ ') + esc((x.ic || '') + ' ' + x.name) + (on && r != null ? ' · ' + Math.round(r * 100) + '%' : '') + '</button>'; }).join('') : '<div class="mut">مفيش عادات لسه.</div>') +
      '<div class="row" style="gap:6px;margin-top:8px"><input id="hmPlNH" placeholder="＋ عادة جديدة وتتربط بالهدف" maxlength="60" style="flex:1;min-width:0"><button data-hm-click="hmPlAddHab()">إضافة</button></div><div class="mut">العادة الجديدة بتظهر في «اليوم» و«العادات» (يومية، وتقدر تعدّلها).</div></div>';
    /* المهام */
    var ts = tasksOf(it.id).sort(function (a, b) { return a.d < b.d ? -1 : 1; }), dflt = (T >= per.days[0] && T <= per.days[per.days.length - 1]) ? T : per.days[0];
    h += '<div class="card"><h3>📌 المهام</h3>' + (ts.length ? ts.map(function (x) { return '<div class="row sp" style="margin-top:4px"><button data-hm-click="hmPlTask(\'' + x.d + '\',' + x.i + ',0)" aria-label="تبديل">' + (x.t.d ? '☑️' : '⬜') + '</button><span style="flex:1;min-width:0;' + (x.t.d ? 'text-decoration:line-through;opacity:.6' : '') + '">' + esc(x.t.t) + ' <span class="mut">' + fd(x.d) + (x.t.tm ? ' · ⏰ ' + esc(x.t.tm) : '') + '</span></span><button data-hm-click="hmPlTask(\'' + x.d + '\',' + x.i + ',1)" aria-label="حذف">🗑️</button></div>'; }).join('') : '<div class="mut">مفيش مهام مرتبطة.</div>') +
      '<div class="row" style="gap:6px;margin-top:8px;flex-wrap:wrap"><input id="hmPlNT" placeholder="＋ مهمة جديدة" maxlength="100" style="flex:1;min-width:120px"><input id="hmPlND" type="date" value="' + dflt + '"><input id="hmPlNM" type="time" aria-label="الساعة (اختياري)"><button data-hm-click="hmPlAddTask()">إضافة</button></div><div class="mut">المهمة بتظهر في «اليوم» في تاريخها.</div></div>';
    /* فرعي */
    var ks = kids(it.id);
    if (dn) h += '<div class="card"><div class="row sp"><h3 style="margin:0">🌿 أهداف ' + LV[dn] + ' فرعية</h3><button data-hm-click="hmPlSub(\'' + it.id + '\')">＋ فرعي</button></div>' + (ks.length ? ks.map(itemCard).join('') : '<div class="mut" style="margin-top:6px">قسّم الهدف الكبير لخطوات أصغر.</div>') + '</div>';
    return h;
  }
  function candOf(lv, start, only) { /* أهداف أعلى مستوى بتحتوي الفترة دي */
    var hi = ORD.slice(0, ORD.indexOf(lv)); if (only) hi = [only];
    var ds = perOfKey(keyFor(lv, start)).days, end = ds[ds.length - 1];   /* أسبوع بين شهرين: يتربط بالشهر اللي فيه بدايته، وإلا بالشهر اللي فيه نهايته */
    return P().items.filter(function (x) { return hi.indexOf(x.lv) >= 0 && (x.per === keyFor(x.lv, start) || x.per === keyFor(x.lv, end)); })
      .sort(function (a, b) { return (b.per === keyFor(b.lv, start) ? 1 : 0) - (a.per === keyFor(a.lv, start) ? 1 : 0); });
  }
  function paint() {
    if (tab !== 'plan') return; css();
    var v = document.getElementById('v'); if (!v) return;
    var it = ST.open ? item(ST.open) : null; if (ST.open && !it) ST.open = null;
    v.replaceChildren(frag(it ? viewItem(it) : viewMain()));
    document.querySelectorAll('nav button').forEach(function (b) { b.classList.remove('on'); });
  }
  /* ---------- الأفعال ---------- */
  function sync(it) { /* انعكاس على S.goals (للأهداف غير الأسبوعية) */
    var G = S.goals = S.goals || [], i = G.findIndex(function (g) { return g.pl === it.id; });
    if (it.lv === 'w') { if (i >= 0) G.splice(i, 1); return; }
    var hs = (it.hs || []).filter(hab);
    if (i < 0) G.push({ id: 'g' + Date.now() + Math.floor(Math.random() * 99), n: it.t, hs: hs, pl: it.id }); else { G[i].n = it.t; G[i].hs = hs; }
  }
  function commit(rd) { try { save(); } catch (e) { } try { if (window.hmNotifSync) window.hmNotifSync(); } catch (e) { } if (rd) { try { window.__pv++; } catch (e) { } try { render(); } catch (e) { } } }
  window.hmPlRev = function (k, v) { var key = mkPer(ST.lv, ST.off).key, p = P(); p.rev = p.rev || {}; var r = p.rev[key] = p.rev[key] || {}; r[k] = String(v).slice(0, 600); r.ts = Date.now(); commit(0); };
  window.hmPlLv = function (l) { ST.lv = l; ST.off = 0; ST.open = null; commit(1); };
  window.hmPlOff = function (n) { ST.off += n; commit(1); };
  window.hmPlBack = function () { ST.open = null; commit(1); };
  window.hmPlOpen = function (id) { ST.open = id; commit(1); scrollTo(0, 0); };
  window.hmPlVision = function (v) { P().vision = String(v).slice(0, 400); commit(0); };
  window.hmPlNew = function (par, lv, perKey) { openSheet({ par: par || '', lv: lv || ST.lv, per: perKey || null }); };
  function addHab(n, why) {
    var id = 'h' + Date.now() + Math.floor(Math.random() * 9999);
    S.habits.push({ id: id, created: T, name: window.__nz ? window.__nz(String(n).slice(0, 80)) : String(n).slice(0, 80), ic: '🎯', kind: 'build', prio: 1, pts: 10, fric: 5, env: 5, freq: { t: 'daily', n: 1, days: [], h: '' }, rem: { on: false }, why: why || '', desc: '', when: '', where: '', what: '', min: '', std: '', max: '', em: '' });
    return id;
  }
  function mk(t, lv, perKey, par, x) {
    var it = { id: 'p' + Date.now() + Math.floor(Math.random() * 99), lv: lv, per: perKey, t: t, ar: '', par: par || '', hs: [], note: '', done: 0 };
    if (!par) { for (var u = upLevel(lv); u; u = upLevel(u)) { var c = candOf(lv, perOfKey(perKey).start, u); if (c.length === 1) { it.par = c[0].id; break; } if (c.length > 1) break; } }
    x = x || {}; if (AREAS.some(function (a) { return a[0] === x.ar; })) it.ar = x.ar;
    if (x.m && isFinite(x.m.s) && isFinite(x.m.t) && x.m.s !== x.m.t) it.m = { u: String(x.m.u || '').slice(0, 12), s: +x.m.s, t: +x.m.t, c: +x.m.s };
    (x.hs || []).forEach(function (id) { if (hab(id) && it.hs.indexOf(id) < 0) it.hs.push(id); });
    (x.habits || []).forEach(function (n) { it.hs.push(addHab(n, t)); });
    var pd = perOfKey(perKey), dd = (T >= pd.days[0] && T <= pd.days[pd.days.length - 1]) ? T : pd.days[0];
    (x.tasks || []).forEach(function (tk) { var d = /^\d{4}-\d{2}-\d{2}$/.test(tk.d || '') ? tk.d : dd, z = S.days[d] = S.days[d] || {}; (z.tasks = z.tasks || []).push(mkTask(tk.t, it.id, tk.tm)); });
    P().items.push(it); sync(it); ST.open = it.id; commit(1); scrollTo(0, 0); return it;
  }
  window.hmPlSub = function (id) {
    var it = item(id); if (!it) return; var dn = downLevel(it.lv); if (!dn) return;
    var per = perOfKey(it.per), k = keyFor(dn, (T >= per.days[0] && T <= per.days[per.days.length - 1]) ? T : per.days[0]);
    openSheet({ par: id, lv: dn, per: k, fixed: 1 });
  };
  var TPL = [
    { n: '🌙 رمضان', lv: 'm', ar: 'faith', t: 'رمضان: أقوى نسخة مني', habits: ['ورد قرآن يومي', 'قيام أو تهجد', 'صدقة يومية', 'تقليل الشاشات'], tasks: ['تجهيز جدول رمضان', 'تحديد ختمة وورد يومي'] },
    { n: '📚 امتحانات', lv: 'm', ar: 'work', t: 'أنهي مذاكرة المنهج', habits: ['مذاكرة 90 دقيقة', 'مراجعة سريعة قبل النوم', 'نوم كافٍ'], tasks: ['تقسيم المنهج على الأيام', 'حل نماذج امتحانات سابقة'] },
    { n: '💪 لياقة 90 يومًا', lv: 'q', ar: 'health', t: 'لياقة 90 يومًا', habits: ['تمرين 4 مرات أسبوعيًا', 'شرب 2 لتر ماء', 'مشي 8000 خطوة'], tasks: ['قياس الوزن والمحيطات (بداية)', 'وضع خطة تغذية'] },
    { n: '💰 ادخار', lv: 'y', ar: 'money', t: 'أدخّر مبلغ هدفي', habits: ['تسجيل المصروفات يوميًا', 'ادخار ثابت أسبوعيًا'], tasks: ['مراجعة المصروفات الشهرية', 'فتح حساب ادخار منفصل'], m: { u: 'جنيه', s: 0, t: 10000 } },
    { n: '🗣️ لغة جديدة', lv: 'q', ar: 'growth', t: 'أتكلم لغة جديدة بثقة', habits: ['20 دقيقة تعلّم يوميًا', '10 كلمات جديدة'], tasks: ['اختيار كورس أو تطبيق', 'تحديد مستوى البداية'] },
    { n: '📖 قراءة', lv: 'y', ar: 'growth', t: 'أقرأ 12 كتابًا', habits: ['قراءة 20 صفحة'], tasks: ['اختيار قائمة الكتب'], m: { u: 'كتاب', s: 0, t: 12 } }
  ];
  function guess(t) { var r = [[/وزن|لياق|رياض|جيم|تمرين|صح/, 2], [/ادخار|فلوس|مال|دين|راتب/, 3], [/قراء|كتاب/, 5], [/لغ|انجليز|english/i, 4], [/مذاكر|امتحان|دراس|كورس/, 1], [/رمضان|قرآن|صلا/, 0]], k = r.filter(function (x) { return x[0].test(t); })[0]; return k ? TPL[k[1]] : null; }
  /* كل مكالمة AI ليها مهلة — من غيرها الزر كان بيفضل «بفكّر…» للأبد لو النت ضعيف (ده كان بيخلي التخطيط يبان معلّق) */
  function lim(p, ms) { var t; return Promise.race([Promise.resolve(p), new Promise(function (_, r) { t = setTimeout(function () { r(new Error('timeout')); }, ms); })]).then(function (v) { clearTimeout(t); return v; }, function (e) { clearTimeout(t); throw e; }); }
  async function aiJson(prompt) {
    var TO = window.__hmAiTo || { audio: 12000, use: 8000, sm: 25000 }, txt = null;
    try { if (window.__aiAudio) txt = await lim(window.__aiAudio(prompt, null, null), TO.audio); } catch (e) { txt = null; }
    if (!txt) {
      var sm = await lim(window.claude.use('sample', 'free'), TO.use); if (!sm) throw new Error('no-ai');
      var r = await lim(sm([{ role: 'user', content: prompt }], { cache: false }), TO.sm); txt = r.text;
    }
    return JSON.parse(txt.slice(txt.indexOf('{'), txt.lastIndexOf('}') + 1));
  }
  var SHT = null;
  function openSheet(o) {
    var old = document.getElementById('hm-plsheet'); if (old) old.remove();
    var lv = o.lv, sg = { habits: [], tasks: [] }, ar = '', st = { m: null };
    var hs = (S.habits || []).filter(function (x) { return !x.ar; });
    var w = document.createElement('div'); w.id = 'hm-plsheet'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true');
    w.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#000a;display:flex;align-items:flex-end;justify-content:center';
    var dd = T;
    w.appendChild(frag('<div class="card" style="width:100%;max-width:560px;margin:0;border-radius:18px 18px 0 0;padding:16px;max-height:92vh;overflow:auto"><h3>🎯 هدف جديد</h3>' +
      (o.fixed ? '<div class="mut">' + LV[lv] + ' · فرعي</div>' : '<div class="hm-pl-seg">' + ['w', 'm', 'q', 'y'].map(function (l) { return '<button type="button" data-lv="' + l + '" class="' + (l === lv ? 'on' : '') + '">' + LV[l] + '</button>'; }).join('') + '</div>') +
      '<label>العنوان</label><input id="pnT" maxlength="120" style="width:100%" placeholder="مثلاً: أنزل 5 كيلو">' +
      '<div class="row" style="gap:6px;margin-top:8px;flex-wrap:wrap"><button type="button" id="pnAI">💡 اقتراح ذكي</button><select id="pnTpl"><option value="">📋 قالب جاهز…</option>' + TPL.map(function (t, i) { return '<option value="' + i + '">' + t.n + '</option>'; }).join('') + '</select></div>' +
      '<label style="margin-top:8px">المجال</label><div id="pnAr">' + AREAS.map(function (a) { return '<button type="button" data-ar="' + a[0] + '" style="padding:5px 9px;margin:2px">' + a[1] + ' ' + a[2] + '</button>'; }).join('') + '</div>' +
      '<label style="display:flex;gap:8px;align-items:center;margin-top:8px"><input type="checkbox" id="pnMc"> 📏 له مقياس رقمي</label><div id="pnM" style="display:none;gap:6px;flex-wrap:wrap;margin-top:4px"><input id="pnMu" placeholder="الوحدة" maxlength="12" style="width:100px"><input id="pnMs" type="number" step="any" inputmode="decimal" placeholder="البداية" style="width:90px"><input id="pnMt" type="number" step="any" inputmode="decimal" placeholder="الهدف" style="width:90px"></div>' +
      '<div id="pnSG"></div>' +
      (hs.length ? '<details style="margin-top:8px"><summary>🔗 اربط عادات موجودة</summary>' + hs.map(function (x) { return '<label class="chk" style="display:flex;gap:8px;margin-top:4px"><input type="checkbox" class="pnH" value="' + esc(x.id) + '"> ' + esc((x.ic || '') + ' ' + x.name) + '</label>'; }).join('') + '</details>' : '') +
      '<div class="row" style="gap:6px;margin-top:8px;flex-wrap:wrap"><input id="pnK" placeholder="＋ أول مهمة (اختياري)" maxlength="100" style="flex:1;min-width:120px"><input id="pnKd" type="date" value="' + dd + '"><input id="pnKm" type="time" aria-label="الساعة"></div>' +
      '<div class="row" style="margin-top:12px;gap:8px"><button class="pri" id="pnOk">حفظ</button><button id="pnX">إلغاء</button></div></div>'));
    document.body.appendChild(w);
    var $ = function (q) { return w.querySelector(q); };
    function perKey() { if (o.per) return o.per; return lv === ST.lv ? mkPer(ST.lv, ST.off).key : keyFor(lv, mkPer(ST.lv, ST.off).start); }
    function drawSg() {
      var h = '';
      if (sg.habits.length) h += '<div style="margin-top:8px"><b>🎯 عادات مقترحة</b>' + sg.habits.map(function (x, i) { return '<label class="chk" style="display:flex;gap:8px;margin-top:4px"><input type="checkbox" data-sh="' + i + '"' + (x.on ? ' checked' : '') + '> ' + esc(x.n) + '</label>'; }).join('') + '</div>';
      if (sg.tasks.length) h += '<div style="margin-top:8px"><b>📌 مهام مقترحة</b>' + sg.tasks.map(function (x, i) { return '<label class="chk" style="display:flex;gap:8px;margin-top:4px"><input type="checkbox" data-st="' + i + '"' + (x.on ? ' checked' : '') + '> ' + esc(x.n) + '</label>'; }).join('') + '</div>';
      var box = $('#pnSG'); box.replaceChildren(frag(h));
    }
    function setAr(a) { ar = a; w.querySelectorAll('#pnAr button').forEach(function (b) { b.className = b.getAttribute('data-ar') === a ? 'pri' : ''; b.style.cssText = 'padding:5px 9px;margin:2px'; }); }
    function fillM(m) { if (!m) return; $('#pnMc').checked = true; $('#pnM').style.display = 'flex'; $('#pnMu').value = m.u || ''; $('#pnMs').value = m.s; $('#pnMt').value = m.t; }
    function apply(r) { if (r.t && !$('#pnT').value.trim()) $('#pnT').value = r.t; if (r.ar) setAr(r.ar); fillM(r.m); sg.habits = (r.habits || []).slice(0, 6).map(function (n) { return { n: String(n).slice(0, 80), on: true }; }); sg.tasks = (r.tasks || []).slice(0, 6).map(function (n) { return { n: String(n).slice(0, 100), on: true }; }); drawSg(); }
    w.addEventListener('click', function (e) {
      var t = e.target; if (t === w) { w.remove(); return; }
      var l = t.getAttribute && t.getAttribute('data-lv'); if (l) { lv = l; w.querySelectorAll('[data-lv]').forEach(function (b) { b.className = b.getAttribute('data-lv') === l ? 'on' : ''; }); }
      var a = t.getAttribute && t.getAttribute('data-ar'); if (a) setAr(a);
    });
    w.addEventListener('change', function (e) {
      var t = e.target; if (t.id === 'pnMc') $('#pnM').style.display = t.checked ? 'flex' : 'none';
      if (t.id === 'pnTpl' && t.value !== '') { var tp = TPL[+t.value]; if (tp) { if (!o.fixed && !o.per) { lv = tp.lv; w.querySelectorAll('[data-lv]').forEach(function (b) { b.className = b.getAttribute('data-lv') === lv ? 'on' : ''; }); } $('#pnT').value = tp.t; apply(tp); } }
      if (t.getAttribute && t.getAttribute('data-sh') != null) sg.habits[+t.getAttribute('data-sh')].on = t.checked;
      if (t.getAttribute && t.getAttribute('data-st') != null) sg.tasks[+t.getAttribute('data-st')].on = t.checked;
    });
    $('#pnX').onclick = function () { w.remove(); };
    $('#pnAI').onclick = async function () {
      var t = $('#pnT').value.trim(); if (!t) { try { toast('اكتب هدفك الأول'); } catch (e) { } return; }
      var b = $('#pnAI'); b.disabled = true; b.textContent = '⏳ بفكّر…';
      var r = null;
      try { r = await aiJson('أنت مدرب تخطيط. هدفي (' + LV[lv] + '): «' + t + '». اقترح بالعربي المصري عادات يومية صغيرة وقابلة للقياس (3 إلى 5) ومهام محددة لمرة واحدة (3 إلى 5)، واختر المجال من: ' + AREAS.map(function (a) { return a[0]; }).join('|') + '، واقترح مقياسًا رقميًا إن كان مناسبًا. رد بـ JSON فقط بهذا الشكل: {"area":"","habits":["..."],"tasks":["..."],"metric":{"u":"","s":0,"t":0}}'); } catch (e) { r = null; }
      b.disabled = false; b.textContent = '💡 اقتراح ذكي';
      if (r && (r.habits || r.tasks)) { var m = r.metric && isFinite(r.metric.s) && isFinite(r.metric.t) && r.metric.s !== r.metric.t ? r.metric : null; apply({ ar: r.area, habits: r.habits, tasks: r.tasks, m: m }); }
      else { var g = guess(t) || { habits: ['خطوة يومية صغيرة نحو: ' + t], tasks: ['حدّد أول خطوة لـ: ' + t, 'راجع التقدّم في نهاية الفترة'] }; apply({ ar: g.ar, habits: g.habits, tasks: g.tasks, m: g.m }); try { toast('اقتراح جاهز (بدون إنترنت/ذكاء اصطناعي)'); } catch (e) { } }
    };
    $('#pnOk').onclick = function () {
      var t = $('#pnT').value.trim().slice(0, 120); if (!t) { try { toast('اكتب عنوان الهدف'); } catch (e) { } return; }
      var m = null; if ($('#pnMc').checked) { var a = parseFloat($('#pnMs').value), b = parseFloat($('#pnMt').value); if (!isFinite(a) || !isFinite(b) || a === b) { try { toast('اكتب بداية وهدف مختلفين للمقياس'); } catch (e) { } return; } m = { u: $('#pnMu').value.trim(), s: a, t: b }; }
      var tasks = sg.tasks.filter(function (x) { return x.on; }).map(function (x) { return { t: x.n }; }), k = $('#pnK').value.trim(); if (k) tasks.push({ t: k, d: $('#pnKd').value, tm: $('#pnKm').value });
      var hsel = [].slice.call(w.querySelectorAll('.pnH:checked')).map(function (x) { return x.value; });
      var pk = perKey(); w.remove(); mk(t, lv, pk, o.par, { ar: ar, m: m, hs: hsel, habits: sg.habits.filter(function (x) { return x.on; }).map(function (x) { return x.n; }), tasks: tasks });
    };
    setTimeout(function () { try { $('#pnT').focus(); } catch (e) { } }, 50);
  }
  window.hmPlSet = function (k, v) {
    var it = item(ST.open); if (!it) return;
    if (k === 't') { v = String(v).trim().slice(0, 120); if (!v) return; it.t = v; sync(it); commit(0); return; }
    if (k === 'note') it.note = String(v).slice(0, 400); else if (k === 'ar') it.ar = AREAS.some(function (a) { return a[0] === v; }) ? v : ''; else if (k === 'par') it.par = (v && item(v)) ? v : '';
    commit(k !== 'note');
  };
  window.hmPlDone = function (id, back) { var it = item(id); if (!it) return; it.done = it.done ? 0 : 1; commit(1); };
  window.hmPlDel = function (id) {
    var p = P(), i = p.items.findIndex(function (x) { return x.id === id; }); if (i < 0) return;
    if (!confirm('حذف هذا الهدف؟ (العادات والمهام المرتبطة تفضل موجودة)')) return;
    var it = p.items.splice(i, 1)[0], G = S.goals || [], gi = G.findIndex(function (g) { return g.pl === id; }), g = gi >= 0 ? G.splice(gi, 1)[0] : null, ch = [];
    p.items.forEach(function (x) { if (x.par === id) { x.par = ''; ch.push(x); } });
    ST.open = null; commit(1);
    try { toast('تم حذف الهدف', function () { p.items.splice(i, 0, it); ch.forEach(function (x) { x.par = id; }); if (g) (S.goals = S.goals || []).push(g); save(); render(); }); } catch (e) { }
  };
  window.hmPlHab = function (hid) {
    var it = item(ST.open); if (!it || !hab(hid)) return; it.hs = it.hs || []; var i = it.hs.indexOf(hid); if (i >= 0) it.hs.splice(i, 1); else it.hs.push(hid); sync(it); commit(1);
  };
  window.hmPlAddHab = function () {
    var it = item(ST.open), el = document.getElementById('hmPlNH'), n = el ? el.value.trim() : ''; if (!it || !n) { try { toast('اكتب اسم العادة'); } catch (e) { } return; }
    var id = 'h' + Date.now() + Math.floor(Math.random() * 99);
    S.habits.push({ id: id, created: T, name: window.__nz ? window.__nz(n.slice(0, 80)) : n.slice(0, 80), ic: '🎯', kind: 'build', prio: 1, pts: 10, fric: 5, env: 5, freq: { t: 'daily', n: 1, days: [], h: '' }, rem: { on: false }, why: it.t, desc: '', when: '', where: '', what: '', min: '', std: '', max: '', em: '' });
    (it.hs = it.hs || []).push(id); sync(it); commit(1); try { toast('➕ اتضافت العادة وبقت ظاهرة في اليوم'); } catch (e) { }
  };
  function mkTask(t, pl, tm) { var o = { t: window.__nz ? window.__nz(String(t).slice(0, 100)) : String(t).slice(0, 100), n: '', p: 10, d: 0, pl: pl }; if (/^\d{2}:\d{2}$/.test(tm || '')) o.tm = tm; return o; }
  window.hmPlMetOn = function () { var it = item(ST.open); if (!it) return; var u = (document.getElementById('hmPlMU').value || '').trim().slice(0, 12), a = parseFloat(document.getElementById('hmPlMS').value), b = parseFloat(document.getElementById('hmPlMT').value); if (!isFinite(a) || !isFinite(b) || a === b) { try { toast('اكتب بداية وهدف مختلفين'); } catch (e) { } return; } it.m = { u: u, s: a, t: b, c: a }; commit(1); };
  window.hmPlMetOff = function () { var it = item(ST.open); if (it) { delete it.m; commit(1); } };
  window.hmPlMet = function () { var it = item(ST.open), v = parseFloat((document.getElementById('hmPlMV') || {}).value); if (!it || !it.m || !isFinite(v)) { try { toast('اكتب رقمًا'); } catch (e) { } return; } it.m.c = v; (it.mh = it.mh || []).push({ d: T, v: v }); if (it.mh.length > 120) it.mh.shift(); commit(1); };
  window.hmPlAddTask = function () {
    var it = item(ST.open), t = ((document.getElementById('hmPlNT') || {}).value || '').trim(), d = (document.getElementById('hmPlND') || {}).value;
    if (!it || !t) { try { toast('اكتب المهمة'); } catch (e) { } return; } if (!/^\d{4}-\d{2}-\d{2}$/.test(d || '')) d = T;
    var z = S.days[d] = S.days[d] || {}; (z.tasks = z.tasks || []).push(mkTask(t, it.id, (document.getElementById('hmPlNM') || {}).value)); commit(1);
    try { toast('📌 اتضافت المهمة في ' + fd(d)); } catch (e) { }
  };
  window.hmPlTask = function (d, i, del) {
    var z = S.days[d], t = z && z.tasks && z.tasks[i]; if (!t) return;
    if (del) { z.tasks.splice(i, 1); commit(1); try { toast('تم حذف المهمة', function () { z.tasks.splice(i, 0, t); save(); render(); }); } catch (e) { } } else { t.d = t.d ? 0 : 1; commit(1); }
  };
  /* ---------- كارت «اليوم» ---------- */
  function todayCard() {
    var v = document.getElementById('v'); if (!v || tab !== 'today' || document.getElementById('hm-plan-card')) return;
    var anchor = document.getElementById('td-habits'); if (!anchor) return; css();
    var wk = P().items.filter(function (x) { return x.per === 'w' + wStart(T) || x.per === keyFor('m', T) && x.lv === 'm'; }).sort(function (a, b) { return ORD.indexOf(b.lv) - ORD.indexOf(a.lv); }).slice(0, 3);
    var tk = tasksOf; var todayTasks = []; P().items.forEach(function (it) { tasksOf(it.id).forEach(function (x) { if (x.d === date) todayTasks.push(x); }); });
    var lt = wk.filter(function (x) { var pc = pace(x, prog(x)); return pc && pc.k === 'late'; }).length;
    var h = '<section class="hm-sec" id="hm-plan-card"><div class="hm-h"><span>🗺️ خطتي</span><button class="hm-lnk" data-hm-click="hmGo(\'plan\')">فتح التخطيط ›</button></div>';
    if (!wk.length && !todayTasks.length) h += '<div class="card mut">اربط يومك بأهدافك: ابدأ بهدف أسبوعي أو شهري.<div style="margin-top:6px"><button data-hm-click="hmGo(\'plan\')">＋ ابدأ التخطيط</button></div></div>';
    else h += '<div class="card">' + wk.map(function (it) { var p = prog(it).p; return '<div style="margin-bottom:8px"><div class="row sp"><span>' + esc(it.t) + '</span><b style="color:' + colr(p) + '">' + p + '%</b></div>' + bar(p) + '</div>'; }).join('') + (lt ? '<div style="color:#ef4444">⚠️ ' + lt + ' هدف متأخر عن الخطة</div>' : '') + (todayTasks.length ? '<div class="mut">📌 مهام الخطة النهارده: ' + todayTasks.filter(function (x) { return x.t.d; }).length + '/' + todayTasks.length + '</div>' : '') + '</div>';
    h += '</section>'; anchor.parentNode.insertBefore(frag(h), anchor);
  }
  /* ---------- PDF ---------- */
  async function buildPdf(lv, off) {
    var per = mkPer(lv, off), W = 1240, HT = 1754, pages = [], A1 = (getComputedStyle(document.documentElement).getPropertyValue('--a1') || '').trim() || '#0e7c7b', cx, y, pn = 0;
    try { if (document.fonts && document.fonts.ready) await document.fonts.ready; } catch (e) { }
    var FNT = 'Cairo,Arial,sans-serif';
    function np() { var c = document.createElement('canvas'); c.width = W; c.height = HT; cx = c.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, W, HT); cx.direction = 'rtl'; cx.textAlign = 'right'; y = 90; pages.push(c); pn++; cx.fillStyle = '#8a99a0'; cx.font = '22px ' + FNT; cx.textAlign = 'center'; cx.fillText('Habit Mentality · ' + pn, W / 2, HT - 40); cx.textAlign = 'right'; if (pn > 1) { cx.fillStyle = A1; cx.fillRect(0, 0, W, 14); } }
    function room(h) { if (y + h > HT - 90) np(); }
    function txt(t, z, col, w, ind) { z = z || 30; room(z + 16); cx.font = (w || '400') + ' ' + z + 'px ' + FNT; cx.fillStyle = col || '#12232b'; var x = W - 80 - (ind || 0), maxw = W - 160 - (ind || 0), words = String(t).split(' '), line = ''; words.forEach(function (wd) { var test = line ? line + ' ' + wd : wd; if (cx.measureText(test).width > maxw && line) { cx.fillText(line, x, y); y += z + 10; room(z + 16); cx.font = (w || '400') + ' ' + z + 'px ' + FNT; cx.fillStyle = col || '#12232b'; line = wd; } else line = test; }); cx.fillText(line, x, y); y += z + 14; }
    function pbar(p, ind) { room(40); y += 8; var x0 = 80, wd = W - 160 - (ind || 0); cx.fillStyle = '#dbe3e6'; cx.fillRect(x0, y, wd, 14); cx.fillStyle = colr(p); var w2 = wd * Math.max(0, Math.min(100, p)) / 100; cx.fillRect(x0 + wd - w2, y, w2, 14); y += 32; }
    function h2(t) { y += 14; txt(t, 40, A1, '800'); }
    np(); cx.fillStyle = A1; cx.fillRect(0, 0, W, 210); y = 100; txt('🗺️ خطة ' + LV[lv], 58, '#fff', '800'); y = 160; txt(per.label, 32, '#e6f4f3', '600'); y = 270;
    var nm = (S.set && S.set.name) || ''; txt((nm ? nm + ' · ' : '') + 'تاريخ التقرير: ' + fd(T) + ' ' + new Date().getFullYear(), 28, '#5d7079');
    if (S.identity) txt('الهوية: ' + S.identity, 30); if (P().vision) txt('🌟 رؤيتي: ' + P().vision, 32, A1, '700');
    var its = P().items.filter(function (x) { return x.per === per.key; }), all = its.length ? Math.round(its.reduce(function (a, x) { return a + prog(x).p; }, 0) / its.length) : null, ad = avgDays(per.days);
    var tks = []; per.days.forEach(function (d) { ((S.days[d] || {}).tasks || []).forEach(function (t) { tks.push({ d: d, t: t }); }); });
    h2('الملخص'); txt('تقدّم الخطة: ' + (all == null ? '—' : all + '%') + ' · متوسط إنجاز الأيام: ' + (ad == null ? '—' : ad + '%') + ' · المهام: ' + tks.filter(function (x) { return x.t.d; }).length + '/' + tks.length, 30); if (all != null) pbar(all);
    h2(lv === 'w' ? 'إنجازي كل يوم' : lv === 'm' ? 'إنجازي كل يوم (٪)' : 'إنجازي كل شهر');
    var cols = lv === 'w' ? per.days.map(function (d) { return [WD[new Date(d + 'T12:00').getDay()].slice(0, 3), dpct(d)]; }) : lv === 'm' ? per.days.map(function (d) { return [String(+d.slice(8)), dpct(d)]; }) : (function () { var m = {}; per.days.forEach(function (d) { (m[d.slice(0, 7)] = m[d.slice(0, 7)] || []).push(d); }); return Object.keys(m).map(function (k) { return [MN[+k.slice(5) - 1].slice(0, 4), avgDays(m[k])]; }); })();
    room(300); var bw = (W - 160) / cols.length, base = y + 230; cx.strokeStyle = '#dbe3e6'; cx.beginPath(); cx.moveTo(80, base); cx.lineTo(W - 80, base); cx.stroke();
    cols.forEach(function (c, i) { var x = W - 80 - (i + 1) * bw + bw * 0.15, hh = c[1] == null ? 0 : 200 * c[1] / 100; cx.fillStyle = c[1] == null ? '#e5eaec' : colr(c[1]); cx.fillRect(x, base - Math.max(hh, 4), bw * 0.7, Math.max(hh, 4)); cx.fillStyle = '#5d7079'; cx.font = (cols.length > 20 ? 14 : 20) + 'px ' + FNT; cx.textAlign = 'center'; cx.fillText(c[0], x + bw * 0.35, base + 26); if (c[1] != null && cols.length <= 31) cx.fillText(c[1], x + bw * 0.35, base - hh - 8); }); cx.textAlign = 'right'; y = base + 60;
    h2('الأهداف والخطة');
    function dump(it, ind) { var pr = prog(it), a = AREAS.filter(function (x) { return x[0] === it.ar; })[0]; txt((it.done ? '✅ ' : '◻ ') + (a ? a[1] + ' ' : '') + it.t + ' — ' + pr.p + '%', 32, '#12232b', '700', ind); pbar(pr.p, ind); if (it.note) txt('📝 ' + it.note, 24, '#5d7079', '400', ind + 20);
      var per2 = perOfKey(it.per); (it.hs || []).map(hab).filter(Boolean).forEach(function (h) { var r = habRate(h, per2.days); txt('🎯 ' + h.name + ' · ' + (r == null ? '—' : Math.round(r * 100) + '%'), 26, '#2c4a54', '400', ind + 20); });
      if (it.m) txt('📏 ' + num(it.m.s) + ' ← ' + num(it.m.c) + ' ← ' + num(it.m.t) + ' ' + it.m.u, 26, '#2c4a54', '400', ind + 20);
      tasksOf(it.id).forEach(function (x) { txt((x.t.d ? '☑ ' : '☐ ') + x.t.t + ' (' + fd(x.d) + (x.t.tm ? ' ' + x.t.tm : '') + ')', 26, x.t.d ? '#6b7c83' : '#12232b', '400', ind + 20); });
      kids(it.id).forEach(function (k) { dump(k, ind + 40); }); y += 6; }
    if (its.length) its.filter(function (x) { return !x.par || !item(x.par) || item(x.par).per !== per.key; }).forEach(function (it) { dump(it, 0); }); else txt('لا توجد أهداف مسجّلة لهذه الفترة.', 28, '#8a99a0');
    h2('العادات المطلوبة مني');
    var hs = (S.habits || []).filter(function (h) { return !h.ar && !(h.hid && h.hid.a); });
    if (!hs.length) txt('لا توجد عادات.', 28, '#8a99a0'); hs.forEach(function (h0) { var h = h0, r = habRate(h0, per.days); try { h = ver(h0, T); } catch (e) { } txt((h.ic || '') + ' ' + h.name + ' · ' + (function () { try { return FL(h.freq || {}); } catch (e) { return ''; } })() + ' · التزام: ' + (r == null ? '—' : Math.round(r * 100) + '%'), 28, '#12232b', '600'); if (r != null) pbar(Math.round(r * 100)); });
    h2('المهام المطلوبة مني'); if (!tks.length) txt('لا توجد مهام في هذه الفترة.', 28, '#8a99a0'); tks.sort(function (a, b) { return a.d < b.d ? -1 : 1; }).forEach(function (x) { txt((x.t.d ? '☑ ' : '☐ ') + x.t.t + ' · ' + fd(x.d), 28, x.t.d ? '#6b7c83' : '#12232b'); });
    var rv = (P().rev || {})[per.key]; if (rv && (rv.w || rv.c || rv.l)) { h2('📝 مراجعة الفترة'); if (rv.w) txt('✅ نجح: ' + rv.w, 28); if (rv.c) txt('🔧 أعدّل: ' + rv.c, 28); if (rv.l) txt('💡 تعلّمت: ' + rv.l, 28); }
    var w = wheel(); if (w.some(function (x) { return x.c; })) { room(620); h2('🧭 عجلة الحياة'); var cxw = W / 2, cyw = y + 240, R = 190, n = w.length; cx.strokeStyle = '#cfd8dc'; [25, 50, 75, 100].forEach(function (r) { cx.beginPath(); for (var i = 0; i <= n; i++) { var a = -Math.PI / 2 + 2 * Math.PI * (i % n) / n; var px = cxw + R * r / 100 * Math.cos(a), py = cyw + R * r / 100 * Math.sin(a); if (i) cx.lineTo(px, py); else cx.moveTo(px, py); } cx.stroke(); });
      cx.beginPath(); w.forEach(function (x, i) { var a = -Math.PI / 2 + 2 * Math.PI * i / n, rr = R * Math.max(4, x.v) / 100, px = cxw + rr * Math.cos(a), py = cyw + rr * Math.sin(a); if (i) cx.lineTo(px, py); else cx.moveTo(px, py); }); cx.closePath(); cx.fillStyle = A1 + '55'; cx.fill(); cx.strokeStyle = A1; cx.lineWidth = 3; cx.stroke(); cx.lineWidth = 1;
      cx.textAlign = 'center'; cx.font = '24px ' + FNT; cx.fillStyle = '#12232b'; w.forEach(function (x, i) { var a = -Math.PI / 2 + 2 * Math.PI * i / n; cx.fillText(x.ic + ' ' + x.n + ' ' + x.v + '%', cxw + (R + 85) * Math.cos(a), cyw + (R + 55) * Math.sin(a)); }); cx.textAlign = 'right'; y = cyw + R + 120; }
    var js = pages.map(function (c) { var b = atob(c.toDataURL('image/jpeg', .88).split(',')[1]), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return { d: u, w: c.width, h: c.height }; });
    return mkpdf(js);
  }
  window.hmPlPdf = async function () {
    try { var dl; try { dl = await claude.use('downloads'); } catch (x) { } if (!dl) return toast('التصدير غير متاح في هذا العرض'); toast('⏳ بجهّز التقرير…');
      var data = await buildPdf(ST.lv, ST.off); await dl.save({ filename: 'habit-plan-' + ST.lv + '.pdf', data: data }); }
    catch (x) { if (x && x.code !== 'declined') try { toast('تعذر التصدير'); } catch (e) { } }
  };
  /* سطر الخطة في كارت الإشعار والودجت (من غير تعديل أندرويد: بيستخدم حقلي compare و sub الموجودين) */
  function planLine(t0) {
    var wk = 'w' + wStart(t0), mo = keyFor('m', t0), its = P().items.filter(function (x) { return !x.done && (x.per === wk); });
    var lab = 'الأسبوع'; if (!its.length) { its = P().items.filter(function (x) { return !x.done && x.per === mo; }); lab = 'الشهر'; }
    var tk = 0, td = 0; P().items.forEach(function (it) { tasksOf(it.id).forEach(function (x) { if (x.d === t0) { tk++; if (x.t.d) td++; } }); });
    if (!its.length && !tk) return null;
    var pcs = its.map(function (x) { return { x: x, p: prog(x) }; }), avg = pcs.length ? Math.round(pcs.reduce(function (a, z) { return a + z.p.p; }, 0) / pcs.length) : null;
    var late = pcs.filter(function (z) { var pc = pace(z.x, z.p); return pc && pc.k === 'late'; })[0];
    var long = '🗺️ ' + (avg != null ? 'خطة ' + lab + ' ' + avg + '%' : 'خطتي') + (late ? ' · ⚠️ ' + String(late.x.t).slice(0, 28) : (pcs[0] && avg != null ? ' · ' + String(pcs.sort(function (a, b) { return a.p.p - b.p.p; })[0].x.t).slice(0, 28) : '')) + (tk ? ' · 📌 ' + td + '/' + tk : '');
    return { long: long, short: avg != null ? '🗺️' + avg + '%' : '' };
  }
  var _c = window.hmNtfC;
  window.hmNtfC = function (c) {
    try { if (_c) c = _c(c) || c; } catch (e) { }
    try {
      if (c && (S.set || {}).nplan !== false) { var l = planLine(c.date || T); if (l) { c.compare = (c.compare ? c.compare + '\n' : '') + l.long; if (l.short) c.sub = (c.sub || '') + ' · ' + l.short; c.plan = l.long; } }
    } catch (e) { }
    return c;
  };
  window.hmPlNtf = function (on) { S.set = S.set || {}; S.set.nplan = !!on; commit(0); };
  /* لو رسم التخطيط فشل: بدل شاشة فاضية نعرض رسالة + زر إعادة ضبط العرض */
  function planFallback(e) {
    try {
      var v = document.getElementById('v'); if (!v || tab !== 'plan') return;
      var d = document.createElement('div'); d.className = 'card'; d.id = 'hm-plan-err';
      var h = document.createElement('b'); h.textContent = '⚠️ تعذّر عرض التخطيط'; d.appendChild(h);
      var m = document.createElement('div'); m.className = 'mut'; m.style.margin = '6px 0 10px'; m.textContent = 'بياناتك سليمة. اضغط إعادة الضبط لإصلاح العرض (' + String((e && e.message) || e).slice(0, 80) + ')'; d.appendChild(m);
      var b = document.createElement('button'); b.className = 'pri'; b.textContent = '🔧 إعادة ضبط عرض التخطيط'; b.setAttribute('data-hm-click', 'hmPlReset()'); d.appendChild(b);
      v.replaceChildren(d);
    } catch (x) { }
  }
  window.hmPlReset = function () {
    try { localStorage.removeItem('hm_plm'); } catch (e) { }
    ST.lv = 'w'; ST.off = 0; ST.open = null;
    try { P(); } catch (e) { }
    try { if (window.hmP2Mode) { window.hmP2Mode('list'); return; } } catch (e) { }
    try { window.__pv++; } catch (e) { }
    try { render(); } catch (e) { }
  };
  /* ===== مولّد خطة كاملة + قوالب سريعة + مراجعة ذكية + خطوة للمتأخر + نقل هدف + إنجازات ===== */
  var AIB = false;
  function cut(x, n) { return String(x == null ? '' : x).replace(/\s+/g, ' ').trim().slice(0, n); }
  function tsay(m) { try { toast(m); } catch (e) { } }
  window.hmPlTplGo = function (i) {
    var tp = TPL[+i]; if (!tp) return;
    openSheet({ par: '', lv: tp.lv, per: null });
    var sel = document.getElementById('pnTpl'); if (sel) { sel.value = String(i); sel.dispatchEvent(new Event('change', { bubbles: true })); }
  };
  window.hmPlAi = async function () {
    if (AIB) return;
    var el = document.getElementById('hmPlAiT'), b = document.getElementById('hmPlAiB'), g = cut(el && el.value, 200);
    if (g.length < 4) { tsay('اكتب هدفك في جملة (مثلًا: أخس وأتعلم إنجليزي)'); return; }
    AIB = true; if (b) { b.disabled = true; b.textContent = '⏳ بخطط…'; }
    try {
      var ex = (S.habits || []).filter(function (h) { return !h.ar; }).slice(0, 25).map(function (h) { return h.name; });
      var pr = 'أنت مخطط حياة عملي. المستخدم يريد: «' + g + '». تاريخ اليوم ' + T + '. عاداته الحالية (لا تكررها): ' + (ex.join('، ') || 'لا شيء') + '. أخرج JSON فقط بالشكل: {"y":{"t":"هدف السنة","ar":"health"},"q":{"t":"هدف هذا الربع"},"m":{"t":"هدف هذا الشهر","habits":["عادة"],"tasks":["مهمة"]},"w":{"t":"هدف هذا الأسبوع","habits":["عادة صغيرة"],"tasks":["مهمة 1","مهمة 2"]},"metric":{"u":"وحدة","s":0,"t":100}} (metric اختياري، اتركه null إن لم يناسب). ar واحد من: health,faith,family,money,work,growth,fun,home. عناوين قصيرة (أقل من 60 حرفًا) وقابلة للقياس بالعربية، حتى 3 عادات صغيرة قابلة للتنفيذ يوميًا، وحتى 4 مهام.';
      var j = await aiJson(pr), ar = (j.y && AREAS.some(function (a) { return a[0] === j.y.ar; })) ? j.y.ar : '';
      var have = (S.habits || []).map(function (h) { return nzs(h.name); });
      function hb(a) { return (Array.isArray(a) ? a : []).map(function (x) { return cut(x, 60); }).filter(function (x) { return x && have.indexOf(nzs(x)) < 0; }).slice(0, 3); }
      function tk(a) { return (Array.isArray(a) ? a : []).map(function (x) { return { t: cut(x, 90) }; }).filter(function (x) { return x.t; }).slice(0, 4); }
      var par = '', made = 0;
      [['y', 'y'], ['q', 'q'], ['m', 'm'], ['w', 'w']].forEach(function (lv) {
        var o = j[lv[0]]; if (!o || !cut(o.t, 80)) return;
        var it = mk(cut(o.t, 80), lv[1], keyFor(lv[1], T), par, { ar: ar, habits: hb(o.habits), tasks: tk(o.tasks), m: lv[0] === 'y' ? j.metric : null });
        par = it.id; made++;
      });
      if (!made) throw new Error('empty');
      ST.lv = 'w'; ST.off = 0; ST.open = null; commit(1);
      tsay('✨ جهزت لك ' + made + ' مستويات مترابطة. راجعها وعدّل زي ما تحب');
    } catch (e) { tsay('تعذّر توليد الخطة (محتاج نت). جرّب القوالب الجاهزة'); }
    AIB = false; var b2 = document.getElementById('hmPlAiB'); if (b2) { b2.disabled = false; b2.textContent = '✨ خطّط لي'; }
  };
  function nzs(x) { return String(x || '').replace(/[ً-ٰٟـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/\s+/g, ' ').trim().toLowerCase(); }
  window.hmPlRevAi = async function () {
    if (AIB) return;
    var per = mkPer(ST.lv, ST.off), its = P().items.filter(function (x) { return x.per === per.key; });
    if (!its.length) { tsay('مفيش أهداف في الفترة دي أحلّلها'); return; }
    var rows = its.map(function (x) { var pr = prog(x), pc = pace(x, pr); return { t: x.t, p: pr.p, late: !!(pc && pc.k === 'late'), done: !!x.done }; }), ad = avgDays(per.days);
    var good = rows.filter(function (r) { return r.done || r.p >= 70; }), weak = rows.filter(function (r) { return !r.done && r.p < 40; });
    var out = { w: good.length ? 'أنجزت أو قاربت: ' + good.map(function (r) { return r.t + ' (' + r.p + '%)'; }).join('، ') : '', c: weak.length ? 'محتاج دفعة: ' + weak.map(function (r) { return r.t + ' (' + r.p + '%)'; }).join('، ') + '. ابدأ بخطوة صغيرة لكل واحد.' : '', l: ad != null ? 'متوسط إنجاز أيام الفترة ' + ad + '%.' : '' };
    AIB = true; var b = document.getElementById('hmPlRevB'); if (b) { b.disabled = true; b.textContent = '⏳'; }
    try {
      var j = await aiJson('حلّل أداء مستخدم في ' + LV[ST.lv] + ' «' + per.label + '». الأهداف: ' + rows.map(function (r) { return r.t + ' ' + r.p + '%' + (r.late ? ' (متأخر)' : ''); }).join(' | ') + '. متوسط الأيام: ' + (ad == null ? 'غير معروف' : ad + '%') + '. أخرج JSON فقط: {"w":"ما نجح (جملتان)","c":"ما يُعدَّل مع خطوة عملية واحدة (جملتان)","l":"درس مستفاد (جملة)"} بالعربية وبالأرقام المذكورة فقط دون اختلاق.');
      ['w', 'c', 'l'].forEach(function (k) { if (j && cut(j[k], 300)) out[k] = cut(j[k], 300); });
    } catch (e) { /* نكتفي بتحليل الأرقام المحلي */ }
    var pl = P(); pl.rev = pl.rev || {}; var cur = pl.rev[per.key] = pl.rev[per.key] || {};
    ['w', 'c', 'l'].forEach(function (k) { if (!cur[k] && out[k]) cur[k] = out[k]; });
    AIB = false; commit(1); tsay('📝 اتملت الخانات الفاضية (الموجود عندك ما اتمسحش)');
  };
  window.hmPlNudge = function (id) {
    var it = item(id); if (!it) return;
    var z = S.days[T] = S.days[T] || {}; (z.tasks = z.tasks || []).push(mkTask('ابدأ بخطوة صغيرة: ' + cut(it.t, 50), it.id));
    commit(1); tsay('📌 اتضافت مهمة النهارده');
  };
  window.hmPlMove = function (id, dir) {
    var it = item(id); if (!it || it.done) return; var per = perOfKey(it.per);
    var nd = dir > 0 ? addD(per.days[per.days.length - 1], 1) : addD(per.days[0], -1);
    it.per = keyFor(it.lv, nd); sync(it); commit(1); tsay('↪️ اتنقل إلى ' + perOfKey(it.per).label);
  };
  function achCard(per, its) {
    var ds = per.days.filter(function (d) { return d <= T; }); if (!ds.length) return '';
    var dn = its.filter(function (x) { return x.done; }).length, tk = 0, td = 0, best = null, bp = -1, good = 0, hset = {};
    its.forEach(function (x) { tasksOf(x.id).forEach(function (z) { tk++; if (z.t.d) td++; }); (x.hs || []).forEach(function (h) { hset[h] = 1; }); });
    ds.forEach(function (d) { var v = dpct(d); if (v != null) { if (v >= 80) good++; if (v > bp) { bp = v; best = d; } } });
    var top = null, tr = -1; Object.keys(hset).forEach(function (id) { var h = hab(id), r = h ? habRate(h, per.days) : null; if (r != null && r > tr) { tr = r; top = h; } });
    if (!its.length && best == null) return '';
    function ln(i, a, b) { return '<div class="row sp" style="margin:4px 0"><span>' + i + ' ' + a + '</span><b>' + b + '</b></div>'; }
    return '<div class="card"><h3>🏆 إنجازاتك في ' + LV[ST.lv] + '</h3>' +
      (its.length ? ln('🎯', 'أهداف مكتملة', dn + ' / ' + its.length) : '') + (tk ? ln('📌', 'مهام منجزة', td + ' / ' + tk) : '') +
      ln('📅', 'أيام فوق 80%', good + ' من ' + ds.length) + (best ? ln('🌟', 'أفضل يوم (' + esc(fd(best)) + ')', bp + '%') : '') +
      (top ? ln('🔥', 'أقوى عادة مرتبطة: ' + esc(top.name), Math.round(tr * 100) + '%') : '') + '</div>';
  }
  window.__hmPlan = { off: off, bar: bar, tf: tf, sync: sync, commit: commit, item: item, hab: hab, kids: kids, tasksOf: tasksOf, mkTask: mkTask, aiJson: aiJson, perOfKey: perOfKey, dpct: dpct, habRate: habRate, colr: colr, P: P, LV: LV, ORD: ORD, planLine: planLine, pace: pace, openSheet: openSheet, tpl: TPL, guess: guess, prog: prog, mkPer: mkPer, keyFor: keyFor, buildPdf: buildPdf, wheel: wheel, state: ST, mk: mk };
  /* ---------- ربط بالتطبيق ---------- */
  var _r = render;
  render = function () {
    if (off() && tab === 'plan') tab = 'today';
    if (tab === 'plan') { var o = vTodayN; vTodayN = function () { return ''; }; try { var r = _r.apply(this, arguments); } finally { vTodayN = o; } try { paint(); } catch (e) { console.error(e); planFallback(e); } return r; }
    var r2 = _r.apply(this, arguments); try { if (tab === 'today' && !off()) todayCard(); } catch (e) { } return r2;
  };
  window.render = render;
  new MutationObserver(function (ms) { ms.forEach(function (m) { m.addedNodes.forEach(function (n) { if (!off() && n.id === 'mm' && !n.querySelector('[data-plan]')) { var b = document.createElement('button'); b.setAttribute('data-plan', '1'); b.textContent = '🗺️ التخطيط'; b.setAttribute('data-hm-click', "hmGo('plan');hmRm('mm')"); n.insertBefore(b, n.firstChild); } }); }); }).observe(document.body, { childList: true });
})();
