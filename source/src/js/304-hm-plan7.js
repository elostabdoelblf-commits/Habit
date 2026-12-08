/* hm-plan7: مساعد التخطيط (المرحلة 5) — أوامر بالعربي المصري (كتابة، أو ميكروفون لو المتصفح بيدعمه) → معاينة → تطبيق بموافقتك + تراجع.
   الأوامر المفهومة محليًا (بدون إنترنت): تخصيص وقت، إضافة هدف/مهمة/عادة، نقل المتأخر، أهم 3 مهام، المهام غير المكتملة، تحليل التقدّم والضغط، إعادة تنظيم الجدول.
   التفكيك إلى مراحل وخطط N يوم بتحتاج ذكاء اصطناعي فعلي (بيتعلّم بوضوح «🤖») — ولو مش متاح بيقول كده ومش بيألّف. مفيش تغيير بيتطبّق قبل «✅ تطبيق». */
(function () {
  'use strict';
  var A = window.__hmPlan; if (!A) return;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function say(m, u) { try { toast(m, u); } catch (e) { } }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function rr() { try { window.__pv++; } catch (e) { } try { render(); } catch (e) { } }
  var ST = { inp: '', busy: false, prop: null, out: null, hist: [] };
  /* ---------- تطبيع عربي (1:1 عشان نقدر نقطع العنوان من النص الأصلي) ---------- */
  function strip(s) { return String(s || '').replace(/[ً-ٰٟـ]/g, '').replace(/[٠-٩]/g, function (c) { return String(c.charCodeAt(0) - 0x660); }).trim(); }
  function nn(s) { return s.replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').toLowerCase(); }
  var WDI = { 'الاحد': 0, 'الاثنين': 1, 'التلات': 2, 'الثلاثاء': 2, 'الاربع': 3, 'الاربعاء': 3, 'الخميس': 4, 'الجمعه': 5, 'السبت': 6 };
  function dateOf(n) {
    if (/بعد\s*بكر[هة]|بعد\s*غد/.test(n)) return addD(T, 2); if (/بكر[هة]|غدا/.test(n)) return addD(T, 1); if (/النهارده|انهارده|اليوم|الليله/.test(n)) return T;
    if (/الاسبوع\s*(الجاي|القادم|اللي جاي|الجي)/.test(n)) return addD(wStart(T), 7);
    for (var k in WDI) { if (n.indexOf(k) >= 0) { var d = T, i; for (i = 1; i <= 7; i++) { d = addD(T, i); if (new Date(d + 'T12:00').getDay() === WDI[k]) return d; } } }
    return null;
  }
  function durOf(n) {
    if (/ساعه\s*و\s*نص/.test(n)) return 90; if (/نص\s*ساعه/.test(n)) return 30; if (/ساعتين|ساعتان/.test(n)) return 120; var m = /(\d+(?:\.\d+)?)\s*ساع/.exec(n); if (m) return Math.round(+m[1] * 60);
    m = /(\d+)\s*د(?:قيق|قايق)/.exec(n); if (m) return +m[1]; if (/ساعه/.test(n)) return 60; return null;
  }
  function lvOf(n) { return /اسبوع/.test(n) ? 'w' : /ربع/.test(n) ? 'q' : /شهر/.test(n) ? 'm' : /سن[هةي]|عام/.test(n) ? 'y' : null; }
  function cleanTitle(base, n, drop) { /* شيل الفعل والمدة والتاريخ والحروف الزايدة */
    var t = base, nt = n; (drop || []).forEach(function (re) { var m; while ((m = re.exec(nt))) { t = t.slice(0, m.index) + ' '.repeat(m[0].length) + t.slice(m.index + m[0].length); nt = nt.slice(0, m.index) + ' '.repeat(m[0].length) + nt.slice(m.index + m[0].length); re.lastIndex = 0; } });
    t = t.replace(/\s+/g, ' ').trim(); if (/^لل/.test(t)) t = 'ال' + t.slice(2); else if (/^ل(?=\S{3})/.test(t)) t = t.slice(1); return t.replace(/^(?:ال)?(?:هدف|مهمه|مهمة|عاده|عادة)\s+/, '').slice(0, 100);
  }
  /* ---------- فهم الأمر ---------- */
  function parse(raw) {
    var base = strip(raw), n = nn(base); if (!n) return { k: 'none' };
    var D = dateOf(n), M = durOf(n), res;
    if (/(اهم|افضل)\s*(\d+|ثلاث\S*)?\s*مهام|ايه\s*اهم|ما\s*اهم/.test(n)) return { k: 'top', n: (/(\d+)/.exec(n) || [0, 3])[1] | 0 || 3 };
    if (/(انقل|رحل|اجل|ازاح|حوّل|حول)\S*.*(متاخر|فايت|فاتت|متأخر)|(المتاخر|المتأخر)\S*.*(للاسبوع|لبكر)/.test(n)) return { k: 'moveLate', to: /بكر/.test(n) ? addD(T, 1) : null };
    if (/(اعرض|وريني|اظهر|عايز\s*اشوف|هات).*(غير\s*(?:ال)?مكتمل|ناقص|لسه|متبقي|مفتوح)/.test(n) || /المهام\s*(الناقصه|المتبقيه)/.test(n)) return { k: 'open' };
    if (/(حلل|تحليل|قيّم|قيم).*(ضغط|حمل)|(ضغط|حمل)\s*(الشغل|العمل|الاسبوع)/.test(n)) return { k: 'workload' };
    if (/(حلل|تحليل|قيم|اداء).*(تقدم|اداء|اسبوع|انجاز)/.test(n)) return { k: 'progress' };
    if (/(اعد|نظم|تنظيم|تنظم|رتب|عدل|اعاده).*(جدول|يومي|مواعيد)/.test(n)) return { k: 'reorg' };
    if (/(قسم|فكك|قسّم).*(هدف|مراحل|الهدف)|قسم\s+(?:هذا|ده)/.test(n)) { var gm = /هدف\s+(.+?)(?:\s+(?:ل|الى|إلى)?\s*مراحل)?$/.exec(base); return { k: 'decompose', name: gm ? gm[1].replace(/\s*(?:الى|إلى|ل)?\s*مراحل.*$/, '').trim() : '' }; }
    if (res = /(?:خطه|خطة).*?(\d+)\s*(يوم|ايام|اسبوع|اسابيع|شهر)/.exec(n)) { var num = +res[1], days = /شهر/.test(res[2]) ? num * 30 : /اسبوع|اسابيع/.test(res[2]) ? num * 7 : num; var tm = /(?:ل|لل|عشان|علشان)\s*(.+)$/.exec(base); return { k: 'plan', days: Math.max(1, Math.min(90, days)), topic: tm ? tm[1].trim() : cleanTitle(base, n, [/انشئ|اعمل|اعملي|ضيف|اضف/g, /خطه|خطة/g, /لمده|لمدة|مدتها/g, /\d+\s*(?:يوم|ايام|اسبوع|اسابيع|شهر)/g]) }; }
    if (/(انشئ|اعمل|ضيف|اضف|سجل).*عاده/.test(n)) return { k: 'habit', title: cleanTitle(base, n, [/انشئ|اعمل|ضيف|اضف|سجل/g, /عاده|عادة/g, /مرتبطه|مرتبطة|مرتبط|بهذا\s*الهدف|بالهدف\s*ده|للهدف\s*ده/g]), toOpen: /هذا\s*الهدف|الهدف\s*ده|بالهدف|للهدف/.test(n) };
    if (/(خصص|احجز|حجز|ضيف|اضف|حط|وفر).*(ساع|دقيق|دقايق)|(ساع|دقيق).*(للتعلم|ل)/.test(n) && M) return { k: 'block', min: M, date: D || T, title: cleanTitle(base, n, [/خصص|احجز|حجز|ضيف|اضف|حط|وفر/g, /ساعه\s*و\s*نص|نص\s*ساعه|ساعتين|ساعتان|\d+(?:\.\d+)?\s*ساع\S*|\d+\s*د(?:قيق|قايق)\S*|ساعه/g, /بعد\s*بكر[هة]|بكر[هة]|النهارده|انهارده|اليوم|الليله|الاسبوع\s*\S+/g]) || 'وقت مخصص' };
    if (/(ضيف|اضف|انشئ|اعمل|سجل).*هدف/.test(n)) { var ti = /هدف\s+(?:\S+\s+)??(.+)$/.exec(base); var t0 = cleanTitle(base, n, [/ضيف|اضف|انشئ|اعمل|سجل/g, /هدف\s*(?:جديد)?/g, /اسبوعي|شهري|ربع\s*سنوي|ربعي|سنوي/g]); return { k: 'goal', title: t0, lv: lvOf(n) || 'w' }; }
    if (/(ضيف|اضف|انشئ|اعمل|سجل).*مهمه/.test(n)) return { k: 'task', title: cleanTitle(base, n, [/ضيف|اضف|انشئ|اعمل|سجل/g, /مهمه\s*(?:جديده)?/g, /بعد\s*بكر[هة]|بكر[هة]|النهارده|انهارده|اليوم|الاسبوع\s*\S+/g]), date: D || T, min: M };
    return { k: 'unknown', raw: base };
  }
  /* ---------- لقطة/تراجع ---------- */
  function snap() { return { d: JSON.stringify(S.days || {}), p: JSON.stringify(S.plan || null), g: JSON.stringify(S.goals || []), h: JSON.stringify(S.habits || []) }; }
  function restore(s) { S.days = JSON.parse(s.d); S.plan = JSON.parse(s.p); S.goals = JSON.parse(s.g); S.habits = JSON.parse(s.h); try { save(); } catch (e) { } try { A.state.open = null; } catch (e) { } rr(); }
  function tasksD(d) { var z = (S.days || {})[d]; return z && Array.isArray(z.tasks) ? z.tasks : []; }
  function ensure(d) { var z = S.days[d] = S.days[d] || {}; if (!Array.isArray(z.tasks)) z.tasks = []; return z.tasks; }
  function goalByName(name) { var its = A.P().items, q = nn(strip(name || '')); if (!q) return null; return its.filter(function (x) { var t = nn(strip(x.t)); return t === q || t.indexOf(q) >= 0 || q.indexOf(t) >= 0; })[0] || null; }
  function curGoal(name) { var g = goalByName(name); if (g) return g; if (A.state.open && A.item(A.state.open)) return A.item(A.state.open); return null; }
  function overdue() { var o = []; Object.keys(S.days || {}).forEach(function (d) { if (d >= T) return; tasksD(d).forEach(function (t, i) { if (t && typeof t === 'object' && !t.d && !t.bk && (t.pl || (S.days[d].tasks[i].t))) o.push({ d: d, i: i, t: t }); }); }); return o.sort(function (a, b) { return a.d < b.d ? -1 : 1; }); }
  function load(d) { try { return window.__hmCal ? window.__hmCal.analyse(d) : { win: 960, busy: 0, nc: 0, free: 960, plan: 0 }; } catch (e) { return { win: 960, busy: 0, nc: 0, free: 960, plan: 0 }; } }
  function pctBusy(d) { var a = load(d); return a.win ? Math.round(100 * a.busy / a.win) : 0; }
  var WD = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  function dlab(d) { return WD[new Date(d + 'T12:00').getDay()] + ' ' + fd(d); }
  /* ---------- المقترحات (معاينة ثم تطبيق) ---------- */
  function P(title, lines, apply, src) { return { title: title, lines: lines, apply: apply, src: src || 'local' }; }
  function propBlock(c) {
    var slot = null, g = window.__hmCal ? window.__hmCal.gaps(c.date, -1) : [], k;
    for (k = 0; k < g.length; k++) { var s = Math.ceil(g[k][0] / 15) * 15; if (g[k][1] - s >= c.min) { slot = s; break; } }
    var tm = slot != null ? pad(Math.floor(slot / 60)) + ':' + pad(slot % 60) : null;
    return P('تخصيص وقت', ['📌 «' + c.title + '» — ' + c.min + ' دقيقة — ' + dlab(c.date), tm ? '🕒 أول فراغ حقيقي: ' + tm : '⚠️ مفيش فراغ كافي جوه نافذة يومك — هتتضاف من غير وقت محدد (مش هتتحشر على تعارض)'], function () { var t = A.mkTask(c.title, '', tm || ''); delete t.pl; t.bd = Math.max(5, c.min); if (tm) t.tm = tm; ensure(c.date).push(t); });
  }
  function propTask(c) { return P('مهمة جديدة', ['📌 «' + c.title + '» — ' + dlab(c.date) + (c.min ? ' — ' + c.min + ' د' : '')], function () { var t = A.mkTask(c.title, '', ''); delete t.pl; if (c.min) t.bd = c.min; ensure(c.date).push(t); }); }
  function propGoal(c) { return P('هدف جديد', ['🎯 «' + c.title + '» — ' + A.LV[c.lv]], function () { var it = A.mk(c.title, c.lv, A.keyFor(c.lv, T), '', {}); A.state.open = null; }); }
  function propHabit(c) {
    var g = c.toOpen ? curGoal('') : null; if (c.toOpen && !g) return { err: 'افتح الهدف الأول (أو قول اسمه) وبعدين اطلب العادة.' };
    return P('عادة جديدة', ['🎯 «' + c.title + '» — يومية' + (g ? ' — هتترابط بـ «' + g.t + '»' : '')], function () {
      var id = 'h' + Date.now() + Math.floor(Math.random() * 99); S.habits.push({ id: id, created: T, name: c.title, ic: '🎯', kind: 'build', prio: 1, pts: 10, fric: 5, env: 5, freq: { t: 'daily', n: 1, days: [], h: '' }, rem: { on: false }, why: g ? g.t : '', desc: '', when: '', where: '', what: '', min: '', std: '', max: '', em: '' });
      if (g) { g.hs = g.hs || []; g.hs.push(id); A.sync(g); }
    });
  }
  function propMoveLate(c) {
    var L = overdue(); if (!L.length) return { info: ['✅ مفيش مهام متأخرة.'] };
    var days = [], d = c.to || addD(wStart(T), 7), k, from = c.to ? 1 : 7; for (k = 0; k < 7; k++) days.push(addD(d, k)); if (c.to) days = [c.to];
    var plan = [], cnt = {}; L.forEach(function (x) { var best = days.slice().sort(function (a, b) { return (pctBusy(a) + (cnt[a] || 0) * 8) - (pctBusy(b) + (cnt[b] || 0) * 8); })[0]; cnt[best] = (cnt[best] || 0) + 1; plan.push([x, best]); });
    var lines = ['⏳ ' + L.length + ' مهمة متأخرة هتتوزّع (من غير وقت محدد عشان ما تتحشرش):'].concat(plan.slice(0, 12).map(function (p) { return '• «' + p[0].t.t + '» (' + fd(p[0].d) + ') ← ' + dlab(p[1]); })); if (plan.length > 12) lines.push('… و' + (plan.length - 12) + ' كمان');
    var imp = {}; L.forEach(function (x) { if (x.t.pl) { var g = A.item(x.t.pl); if (g) imp[g.t] = 1; } }); if (Object.keys(imp).length) lines.push('🎯 الأهداف المتأثرة بالتأخير: ' + Object.keys(imp).slice(0, 5).join('، '));
    return P('نقل المتأخر', lines, function () { plan.forEach(function (p) { var x = p[0], a = tasksD(x.d), i = a.indexOf(x.t); if (i >= 0) { a.splice(i, 1); delete x.t.tm; ensure(p[1]).push(x.t); } }); });
  }
  function reorgRun(dry) { /* بيحلّ التعارضات واحد واحد (بيعيد الحساب بعد كل نقل) */
    var s0 = dry ? JSON.stringify(S.days || {}) : null, moves = [], guard = 0, d, ds = [T, addD(T, 1)], moved;
    do {
      moved = false;
      for (var k = 0; k < ds.length && !moved; k++) {
        d = ds[k]; var a = load(d); if (!a.nc) continue; var ts = tasksD(d), ids = Object.keys(a.conf || {}).filter(function (i) { return !isNaN(+i) && ts[+i]; }).map(Number);
        ids.sort(function (x, y) { return (ts[y].tm || '') < (ts[x].tm || '') ? -1 : 1; }); var i = ids[0]; if (i == null) continue; var t = ts[i], sg = window.__hmCal.suggest(d, i); if (!sg) continue;
        var from = t.tm, tm = pad(Math.floor(sg.s / 60)) + ':' + pad(sg.s % 60); t.tm = tm; if (sg.d !== d) { ts.splice(i, 1); ensure(sg.d).push(t); } moves.push({ t: t.t, from: from, d0: d, d1: sg.d, tm: tm }); moved = true;
      }
    } while (moved && ++guard < 20);
    if (dry) S.days = JSON.parse(s0); return moves;
  }
  function propReorg() {
    var out = reorgRun(true);
    if (!out.length) return { info: ['✅ جدولك مفيهوش تعارضات أقدر أحلّها (النهارده وبكرة).'] };
    return P('إعادة تنظيم الجدول', ['🔧 ' + out.length + ' تعديل (كلها في فراغات حقيقية، مفيش حشر):'].concat(out.map(function (o) { return '• «' + o.t + '» ' + (o.from || '') + ' ← ' + (o.d1 !== o.d0 ? dlab(o.d1) + ' ' : '') + o.tm; })), function () { reorgRun(false); });
  }
  function infoTop(c) {
    var cand = []; [T].concat(overdue().length ? [] : []).forEach(function () { });
    tasksD(T).forEach(function (t, i) { if (t && !t.d && !t.bk) cand.push({ d: T, t: t, od: 0 }); }); overdue().forEach(function (x) { cand.push({ d: x.d, t: x.t, od: Math.round((new Date(T + 'T12:00') - new Date(x.d + 'T12:00')) / 864e5) }); });
    if (!cand.length) return ['✅ مفيش مهام مفتوحة النهارده ولا متأخرة.'];
    cand.forEach(function (x) { var g = x.t.pl ? A.item(x.t.pl) : null, sc = x.od * 2 + (x.d === T ? 1 : 0); if (g) { sc += g.pri === 1 ? 3 : g.pri === 2 ? 2 : g.pri === 3 ? 1 : 0; var pr = A.prog(g), pc = A.pace(g, pr); if (pc && pc.k === 'late') sc += 2; if (g.ed && g.ed >= T && g.ed <= addD(T, 3)) sc += 3; } if (x.t.tm) sc += 1; x.sc = sc; x.g = g; });
    cand.sort(function (a, b) { return b.sc - a.sc; }); return ['🔝 أهم ' + Math.min(c.n, cand.length) + ' مهام:'].concat(cand.slice(0, c.n).map(function (x, i) { return (i + 1) + '. «' + x.t.t + '»' + (x.od ? ' (متأخرة ' + x.od + ' يوم)' : '') + (x.g ? ' — هدف: ' + x.g.t : '') + (x.t.tm ? ' — ' + x.t.tm : ''); })).concat(['(الترتيب: التأخير + أولوية الهدف + تأخره عن الخطة + قرب موعده)']);
  }
  function infoOpen() { var o = []; tasksD(T).forEach(function (t) { if (t && !t.d && !t.bk) o.push('• ' + t.t + ' — النهارده' + (t.tm ? ' ' + t.tm : '')); }); overdue().forEach(function (x) { o.push('• ' + x.t.t + ' — متأخرة (' + fd(x.d) + ')'); }); for (var k = 1; k <= 6; k++) tasksD(addD(T, k)).forEach(function (t) { if (t && !t.d && !t.bk) o.push('• ' + t.t + ' — ' + dlab(addD(T, k))); }); return o.length ? ['📋 ' + o.length + ' مهمة غير مكتملة:'].concat(o.slice(0, 40)) : ['✅ مفيش مهام غير مكتملة.']; }
  function infoProgress() {
    var ds = A.perOfKey('w' + wStart(T)).days, tot = 0, dn = 0, pl = 0, ac = 0; ds.forEach(function (d) { tasksD(d).forEach(function (t) { if (t && !t.bk) { tot++; if (t.d) dn++; } }); var a = load(d); pl += a.plan; ac += a.act || 0; });
    var avg = null; try { avg = bp(ds.filter(function (d) { return d <= T; })); } catch (e) { }
    var late = A.P().items.filter(function (x) { var pc = A.pace(x, A.prog(x)); return pc && pc.k === 'late'; }), L = ['📊 أسبوعك:', '• المهام: ' + dn + ' / ' + tot + (tot ? ' (' + Math.round(100 * dn / tot) + '%)' : ''), avg != null ? '• التزام العادات: ' + avg + '%' : '• التزام العادات: —', '• مخطط ' + Math.round(pl / 6) / 10 + ' س' + (ac ? ' / فعلي ' + Math.round(ac / 6) / 10 + ' س' : '')];
    L.push(late.length ? '⚠️ متأخر عن الخطة: ' + late.slice(0, 4).map(function (x) { return x.t; }).join('، ') : '✅ مفيش أهداف متأخرة عن الخطة'); var od = overdue().length; if (od) L.push('⏳ ' + od + ' مهمة متأخرة — جرّب «انقل المهام المتأخرة للأسبوع القادم»'); return L;
  }
  function infoWorkload() {
    var L = ['⚖️ الـ7 أيام الجاية:'], over = [], best = null; for (var k = 0; k < 7; k++) { var d = addD(T, k), a = load(d), p = pctBusy(d); L.push('• ' + dlab(d) + ': ' + p + '% مشغول · متاح ' + a.free + ' د' + (a.nc ? ' · ⚠️ ' + a.nc + ' متعارضة' : '')); if (p > 85 || a.nc) over.push(dlab(d)); if (!best || p < best.p) best = { d: d, p: p }; }
    if (over.length) L.push('🔴 أيام مزدحمة/متعارضة: ' + over.join('، ')); if (best) L.push('🟢 أخف يوم: ' + dlab(best.d) + ' (' + best.p + '%)');
    var un = 0; for (k = 0; k < 7; k++) tasksD(addD(T, k)).forEach(function (t) { if (t && !t.d && !t.tm && !t.bk) un++; }); if (un) L.push('🕒 ' + un + ' مهمة من غير وقت محدد');
    var od = overdue().length; if (od) L.push('⏳ ' + od + ' مهمة متأخرة'); var idle = A.P().items.filter(function (x) { return !x.done && !A.tasksOf(x.id).length && !(x.hs || []).length && !A.kids(x.id).length; }).length; if (idle) L.push('💤 ' + idle + ' هدف من غير مهام ولا عادات (محتاج خطوات)');
    return L;
  }
  /* ---------- الذكاء الاصطناعي الفعلي ---------- */
  async function ai(prompt) { try { ST.err = ''; return await A.aiJson(prompt); } catch (e) { ST.err = String(e && e.message || e); return null; } }
  async function propDecompose(c) {
    var g = curGoal(c.name); if (!g) return { err: 'افتح الهدف اللي عايز تقسّمه، أو اكتب اسمه: «قسّم هدف <الاسم> لمراحل».' };
    var r = await ai('أنت مدرب تخطيط. قسّم هدفي «' + g.t + '» (' + A.LV[g.lv] + ') إلى 3 إلى 5 مراحل متتابعة بالعربي المصري. أجب JSON فقط: {"phases":[{"t":"اسم المرحلة","tasks":["مهمة صغيرة محددة","..."]}],"indicators":["مؤشر نجاح قابل للقياس"]} بدون أي شرح.');
    if (!r || !Array.isArray(r.phases) || !r.phases.length) return { err: 'التفكيك الذكي محتاج اتصال بالذكاء الاصطناعي ومش متاح دلوقتي. جرّب تاني بعد ما النت يشتغل، أو قسّم الهدف يدويًا من «🌿 خطوات فرعية».' };
    var ph = r.phases.slice(0, 5).filter(function (p) { return p && typeof p.t === 'string' && p.t.trim(); }).map(function (p) { return { t: p.t.trim().slice(0, 100), tasks: (Array.isArray(p.tasks) ? p.tasks : []).filter(function (x) { return typeof x === 'string' && x.trim(); }).slice(0, 5).map(function (x) { return x.trim().slice(0, 100); }) }; });
    if (!ph.length) return { err: 'رد الذكاء الاصطناعي ماكانش مفهوم. جرّب تاني.' };
    var ind = (Array.isArray(r.indicators) ? r.indicators : []).filter(function (x) { return typeof x === 'string'; }).slice(0, 4).map(function (x) { return x.slice(0, 120); }), gid = g.id;
    var lines = ['🧩 تفكيك «' + g.t + '» (اقتراح — مش هيتطبّق إلا بموافقتك):'].concat(ph.map(function (p, i) { return (i + 1) + '. ' + p.t + (p.tasks.length ? ' — ' + p.tasks.join('، ') : ''); })); if (ind.length) lines.push('🎯 مؤشرات النجاح: ' + ind.join(' · '));
    return P('تفكيك الهدف', lines, function () {
      var G = A.item(gid); if (!G) return; var ord = A.ORD, dn = ord[ord.indexOf(G.lv) + 1] || G.lv, per = dn === G.lv ? G.per : A.keyFor(dn, A.perOfKey(G.per).days.indexOf(T) >= 0 ? T : A.perOfKey(G.per).days[0]), prev = null;
      ph.forEach(function (p) { var it = A.mk(p.t, dn, per, gid, { tasks: p.tasks.map(function (x) { return { t: x }; }) }); if (prev) { it.dep = [prev.id]; } prev = it; });
      if (ind.length) { G.note = ((G.note ? G.note + '\n' : '') + 'مؤشرات النجاح: ' + ind.join(' · ')).slice(0, 400); } A.state.open = gid; A.commit(1);
    }, 'ai');
  }
  async function propPlan(c) {
    var topic = (c.topic || '').trim(); if (!topic) return { err: 'اكتب موضوع الخطة: «اعمل خطة 30 يوم لتعلم البرمجة».' };
    var r = await ai('أنت مدرب تخطيط. اعمل خطة ' + c.days + ' يوم لـ «' + topic + '» بالعربي المصري. أجب JSON فقط: {"title":"عنوان الخطة","tasks":[{"day":1,"t":"مهمة محددة","min":30}]} بحد أقصى 40 مهمة موزّعة على الأيام (day من 1 إلى ' + c.days + ') وكل مهمة min بالدقايق بين 10 و120. بدون شرح.');
    if (!r || !Array.isArray(r.tasks) || !r.tasks.length) return { err: 'الخطة الذكية محتاجة اتصال بالذكاء الاصطناعي ومش متاح دلوقتي. جرّب تاني بعد ما النت يشتغل.' };
    var ts = r.tasks.filter(function (x) { return x && typeof x.t === 'string' && x.t.trim() && +x.day >= 1 && +x.day <= c.days; }).slice(0, 40).map(function (x) { return { day: Math.round(+x.day), t: x.t.trim().slice(0, 100), min: Math.max(10, Math.min(120, Math.round(+x.min) || 30)) }; });
    if (!ts.length) return { err: 'رد الذكاء الاصطناعي ماكانش مفهوم. جرّب تاني.' };
    var title = (typeof r.title === 'string' && r.title.trim() ? r.title.trim() : topic).slice(0, 100), lv = c.days <= 7 ? 'w' : c.days <= 31 ? 'm' : 'q';
    return P('خطة ' + c.days + ' يوم', ['🗺️ «' + title + '» — ' + ts.length + ' مهمة على ' + c.days + ' يوم (من غير أوقات محددة، تجدولها بنفسك):'].concat(ts.slice(0, 10).map(function (x) { return '• يوم ' + x.day + ': ' + x.t + ' (' + x.min + ' د)'; })).concat(ts.length > 10 ? ['… و' + (ts.length - 10) + ' كمان'] : []), function () {
      var it = A.mk(title, lv, A.keyFor(lv, T), '', {}); ts.forEach(function (x) { var t = A.mkTask(x.t, it.id, ''); t.bd = x.min; ensure(addD(T, x.day - 1)).push(t); }); A.state.open = it.id; A.commit(1);
    }, 'ai');
  }
  async function propUnknown(c) {
    var r = await ai('صنّف هذا الأمر لتطبيق تخطيط: «' + c.raw.slice(0, 200) + '». أجب JSON فقط: {"intent":"add_task|add_goal|none","title":"...","days_from_today":0}'); 
    if (r && r.intent === 'add_task' && typeof r.title === 'string' && r.title.trim()) return propTask({ title: r.title.trim().slice(0, 100), date: addD(T, Math.max(0, Math.min(60, +r.days_from_today || 0))), min: null });
    if (r && r.intent === 'add_goal' && typeof r.title === 'string' && r.title.trim()) return propGoal({ title: r.title.trim().slice(0, 100), lv: 'w' });
    return { err: 'مافهمتش الأمر. جرّب مثلًا: «خصص ساعتين للتعلم بكرة»، «انقل المهام المتأخرة للأسبوع القادم»، «ما أهم 3 مهام النهارده؟»، «حلل تقدمي هذا الأسبوع»، «أعد تنظيم جدولي»، «اعمل خطة 30 يوم لتعلم البرمجة»، «قسّم هدف X لمراحل»، «أضف هدف شهري X».' };
  }
  async function run(text) {
    var c = parse(text), r;
    switch (c.k) {
      case 'block': r = propBlock(c); break; case 'task': r = propTask(c); break; case 'goal': r = propGoal(c); break; case 'habit': r = propHabit(c); break;
      case 'moveLate': r = propMoveLate(c); break; case 'reorg': r = propReorg(); break;
      case 'top': r = { info: infoTop(c) }; break; case 'open': r = { info: infoOpen() }; break; case 'progress': r = { info: infoProgress() }; break; case 'workload': r = { info: infoWorkload() }; break;
      case 'decompose': r = await propDecompose(c); break; case 'plan': r = await propPlan(c); break; case 'unknown': r = await propUnknown(c); break;
      default: r = { err: 'اكتب أمر.' };
    }
    return r;
  }
  window.hmP7Run = async function (txt) {
    var text = String(txt != null ? txt : ST.inp || '').trim().slice(0, 300); if (!text || ST.busy) return; ST.inp = text; ST.busy = true; ST.prop = null; ST.out = null; rr();
    var r; try { r = await run(text); } catch (e) { r = { err: 'حصل خطأ: ' + (e && e.message || e) }; }
    ST.busy = false; if (r && r.apply) ST.prop = r; else ST.out = r || { err: 'مفيش نتيجة' }; ST.hist.unshift(text); ST.hist = ST.hist.slice(0, 5); rr();
  };
  window.hmP7Apply = function () { var p = ST.prop; if (!p) return; var s = snap(); try { p.apply(); } catch (e) { say('⚠️ التطبيق فشل: ' + (e && e.message || e)); restore(s); ST.prop = null; return; } ST.prop = null; ST.out = { info: ['✅ اتطبّق: ' + p.title] }; try { save(); } catch (e) { } rr(); say('✅ اتطبّق: ' + p.title, function () { restore(s); ST.out = { info: ['↩️ اتراجع عن: ' + p.title] }; rr(); }); };
  window.hmP7Cancel = function () { ST.prop = null; ST.out = { info: ['اتلغى — مفيش حاجة اتغيّرت.'] }; rr(); };
  window.hmP7Ex = function (i) { var e = EX[+i]; if (e) { ST.inp = e; window.hmP7Run(e); } };
  var EX = ['ما أهم 3 مهام النهارده؟', 'خصص ساعتين للتعلم بكرة', 'انقل المهام المتأخرة للأسبوع القادم', 'حلل ضغط الأسبوع', 'حلل تقدمي هذا الأسبوع', 'أعد تنظيم جدولي', 'اعرض المهام غير المكتملة', 'اعمل خطة 30 يوم لتعلم البرمجة'];
  window.hmP7Mic = function () {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR) { say('الميكروفون مش متاح هنا — استخدم ميكروفون الكيبورد'); return; }
    try { var r = new SR(); r.lang = 'ar-EG'; r.interimResults = false; r.onresult = function (e) { var t = e.results[0][0].transcript; ST.inp = t; window.hmP7Run(t); }; r.onerror = function () { say('ماسمعتش — جرّب تاني'); }; r.start(); say('🎙 اتكلم…'); } catch (e) { say('الميكروفون مش متاح'); }
  };
  /* ---------- العرض ---------- */
  function view() {
    var h = '<div class="card" id="hm-p7"><div class="row sp"><b style="font-size:1.05rem">🧠 مساعد التخطيط</b>' + (window.SpeechRecognition || window.webkitSpeechRecognition ? '<button aria-label="ميكروفون" data-hm-click="hmP7Mic()">🎙</button>' : '') + '</div>' +
      '<div class="mut" style="font-size:.78rem;margin-top:4px">اكتب طلبك بالعربي (أو استخدم ميكروفون الكيبورد). كل تغيير بيظهر لك معاينة وبتوافق قبل ما يتطبّق. ⚙️ = قواعد محلية بدون إنترنت · 🤖 = ذكاء اصطناعي فعلي.</div>' +
      '<div class="row" style="gap:6px;margin-top:8px"><input id="p7in" maxlength="300" placeholder="مثلًا: خصص ساعتين للتعلم بكرة" value="' + esc(ST.inp) + '" style="flex:1;min-width:0"><button class="pri" data-hm-click="hmP7Run()"' + (ST.busy ? ' disabled' : '') + '>' + (ST.busy ? '⏳' : 'نفّذ') + '</button></div>' +
      '<div class="row" style="gap:4px;flex-wrap:wrap;margin-top:6px">' + EX.map(function (e, i) { return '<button style="font-size:.74rem" data-hm-click="hmP7Ex(' + i + ')">' + esc(e) + '</button>'; }).join('') + '</div></div>';
    if (ST.busy) h += '<div class="card mut" role="status">⏳ بفكّر…</div>';
    if (ST.prop) h += '<div class="card" id="p7prop" style="border:1px solid var(--a1,#0e7c7b)"><b>' + (ST.prop.src === 'ai' ? '🤖' : '⚙️') + ' ' + esc(ST.prop.title) + ' — معاينة</b>' + ST.prop.lines.map(function (l) { return '<div style="margin-top:4px">' + esc(l) + '</div>'; }).join('') + '<div class="row" style="gap:8px;margin-top:10px"><button class="pri" data-hm-click="hmP7Apply()">✅ تطبيق</button><button data-hm-click="hmP7Cancel()">✖ إلغاء</button></div></div>';
    if (ST.out) h += '<div class="card" id="p7out" role="status">' + (ST.out.err ? '<div style="color:#ef4444">' + esc(ST.out.err) + '</div>' : (ST.out.info || []).map(function (l) { return '<div style="margin-top:3px">' + esc(l) + '</div>'; }).join('')) + '</div>';
    return h;
  }
  document.addEventListener('input', function (e) { if (e.target && e.target.id === 'p7in') ST.inp = e.target.value; });
  document.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target && e.target.id === 'p7in') { e.preventDefault(); window.hmP7Run(e.target.value); } });
  window.__hmAIP = { view: view, parse: parse, run: run, state: function () { return ST; }, nn: nn };
})();
