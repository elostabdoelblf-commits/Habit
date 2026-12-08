/* hm-plan4: لوحة Kanban (المرحلة 2) — أعمدة قابلة للتخصيص، سحب وإفلات حقيقي (ماوس + ضغط مطوّل باللمس)، بدائل بدون سحب، تحديد متعدد.
   تخزين: S.plan.board = {cols:[{id,n}]} + على الهدف: bc (عمود)، bo (ترتيب)، arch (مؤرشف). الأعمدة الثابتة المعنى: done (بيعلّم الهدف تم) وarch. */
(function () {
  'use strict';
  var A = window.__hmPlan; if (!A) return;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function say(m, u) { try { toast(m, u); } catch (e) { } }
  var DEF = [{ id: 'inbox', n: '📥 وارد' }, { id: 'plan', n: '📋 مخطط' }, { id: 'prog', n: '🚧 قيد التنفيذ' }, { id: 'done', n: '✅ مكتمل' }, { id: 'arch', n: '🗄️ مؤرشف' }];
  var BL = 'all', SELM = false, SEL = {}, PRI = ['', '🔴', '🟠', '🟢'];
  function cols() {
    var p = A.P(), b = p.board; if (!b || !Array.isArray(b.cols) || !b.cols.length) b = p.board = { cols: DEF.map(function (c) { return { id: c.id, n: c.n }; }) };
    b.cols = b.cols.filter(function (c) { return c && typeof c.id === 'string' && typeof c.n === 'string'; });
    ['done', 'arch'].forEach(function (k) { if (!b.cols.some(function (c) { return c.id === k; })) b.cols.push({ id: k, n: DEF.filter(function (d) { return d.id === k; })[0].n }); });
    return b.cols;
  }
  function colOf(it) {
    var cs = cols();
    if (it.arch) return 'arch'; if (it.done) return 'done';
    if (it.bc && it.bc !== 'done' && it.bc !== 'arch' && cs.some(function (c) { return c.id === it.bc; })) return it.bc;
    var has = function (id) { return cs.some(function (c) { return c.id === id; }); };
    if (A.prog(it).p > 0 && has('prog')) return 'prog';
    if ((it.par || A.tasksOf(it.id).length || (it.hs || []).length) && has('plan')) return 'plan';
    return has('inbox') ? 'inbox' : cs[0].id;
  }
  function items() { return A.P().items.filter(function (x) { return BL === 'all' || x.lv === BL; }); }
  function list(c) { return items().filter(function (x) { return colOf(x) === c; }).sort(function (a, b) { return (a.bo == null ? 1e9 : a.bo) - (b.bo == null ? 1e9 : b.bo); }); }
  /* ---------- الأفعال ---------- */
  function put(it, c) {
    if (c === 'done') { it.done = 1; delete it.arch; }
    else if (c === 'arch') { it.arch = 1; }
    else { it.done = 0; delete it.arch; }
    it.bc = c; if (c !== 'done' && c !== 'arch') it.bc = c;
  }
  function move(ids, c, beforeId) {
    var cs = cols(); if (!cs.some(function (x) { return x.id === c; })) return 0; var n = 0, mv = [];
    ids.forEach(function (id) { var it = A.item(id); if (it) { if (colOf(it) !== c) n++; put(it, c); mv.push(it); } });
    var dst = list(c).filter(function (x) { return mv.indexOf(x) < 0; }), at = dst.length;
    if (beforeId) { var k = dst.map(function (x) { return x.id; }).indexOf(beforeId); if (k >= 0) at = k; }
    dst.splice.apply(dst, [at, 0].concat(mv)); dst.forEach(function (x, i) { x.bo = i; });
    A.commit(1); return mv.length;
  }
  window.hmP4To = function (id, c) {
    if (!c) return; var ids = SEL[id] ? Object.keys(SEL) : [id], it = A.item(id), old = ids.map(function (i) { var x = A.item(i); return x ? { id: i, bc: x.bc, bo: x.bo, d: x.done, a: x.arch } : null; }).filter(Boolean);
    if (!it) return; var n = move(ids, c); if (!n && ids.length === 1 && colOf(it) === c) return;
    say('🗂️ اتنقل ' + ids.length + ' لـ «' + (cols().filter(function (x) { return x.id === c; })[0] || {}).n + '»', function () { old.forEach(function (o) { var x = A.item(o.id); if (!x) return; if (o.bc == null) delete x.bc; else x.bc = o.bc; if (o.bo == null) delete x.bo; else x.bo = o.bo; x.done = o.d; if (o.a) x.arch = o.a; else delete x.arch; }); A.commit(1); });
  };
  window.hmP4Lv = function (l) { BL = l; try { window.__pv++; } catch (e) { } render(); };
  window.hmP4SelMode = function () { SELM = !SELM; if (!SELM) SEL = {}; try { window.__pv++; } catch (e) { } render(); };
  window.hmP4Sel = function (id) { if (!A.item(id)) return; if (SEL[id]) delete SEL[id]; else SEL[id] = 1; try { window.__pv++; } catch (e) { } render(); };
  window.hmP4Bulk = function (c) { var ids = Object.keys(SEL); if (!c || !ids.length) return; move(ids, c); SEL = {}; SELM = false; A.commit(1); say('🗂️ اتنقل ' + ids.length + ' عنصر'); };
  window.hmP4BulkPri = function (v) { var ids = Object.keys(SEL); if (v === '' || !ids.length) return; ids.forEach(function (i) { var x = A.item(i); if (x) { if (+v >= 1 && +v <= 3) x.pri = +v; else delete x.pri; } }); A.commit(1); };
  window.hmP4AddCol = function () {
    var el = document.getElementById('hmP4N'), n = el ? el.value.trim().slice(0, 30) : ''; if (!n) { say('اكتب اسم العمود'); return; }
    var cs = cols(); if (cs.length >= 10) { say('الحد الأقصى 10 أعمدة'); return; }
    var at = cs.findIndex(function (c) { return c.id === 'done'; }); cs.splice(at < 0 ? cs.length : at, 0, { id: 'c' + Date.now().toString(36), n: n }); A.commit(1);
  };
  window.hmP4Ren = function (id, v) { v = String(v).trim().slice(0, 30); var c = cols().filter(function (x) { return x.id === id; })[0]; if (c && v) { c.n = v; A.commit(1); } };
  window.hmP4DelCol = function (id) {
    if (id === 'done' || id === 'arch') { say('العمود ده ثابت'); return; } var cs = cols(), i = cs.findIndex(function (c) { return c.id === id; }); if (i < 0) return;
    var c = cs.splice(i, 1)[0]; A.commit(1); say('اتحذف العمود (الأهداف رجعت لعمودها التلقائي)', function () { cs.splice(i, 0, c); A.commit(1); });
  };
  window.hmP4Reset = function () { var p = A.P(); p.board = { cols: DEF.map(function (c) { return { id: c.id, n: c.n }; }) }; p.items.forEach(function (x) { if (x.bc && x.bc !== 'done' && x.bc !== 'arch') delete x.bc; }); A.commit(1); };
  /* ---------- العرض ---------- */
  function card(it, cs) {
    var pr = A.prog(it), on = !!SEL[it.id], bl = window.__hmPlan3 ? window.__hmPlan3.blockers(it).length : 0;
    return '<div class="p4k' + (on ? ' sel' : '') + '" data-id="' + esc(it.id) + '" tabindex="0"><div class="row sp" style="flex-wrap:nowrap;gap:6px"><b style="min-width:0;overflow-wrap:anywhere">' + (SELM ? (on ? '☑️ ' : '⬜ ') : '') + (PRI[it.pri || 0] ? PRI[it.pri] + ' ' : '') + esc(it.t) + '</b><span class="tag" style="color:' + A.colr(pr.p) + '">' + pr.p + '%</span></div>' +
      '<div class="mut" style="font-size:.72rem">' + A.LV[it.lv] + ' · ' + esc(A.perOfKey(it.per).label) + (bl ? ' · ⛔' : '') + '</div>' +
      '<div class="row" style="gap:6px;margin-top:4px"><select aria-label="نقل إلى" data-hm-change="hmP4To(\'' + esc(it.id) + '\',this.value)"><option value="">↔ نقل…</option>' + cs.map(function (c) { return '<option value="' + esc(c.id) + '">' + esc(c.n) + '</option>'; }).join('') + '</select><button data-hm-click="hmPlOpen(\'' + esc(it.id) + '\')" aria-label="فتح">✏️</button></div></div>';
  }
  function view() {
    var cs = cols(), h = '<div class="card" id="hm-p4"><div class="row sp" style="flex-wrap:wrap;gap:6px"><b style="font-size:1.05rem">🗂️ لوحة الأهداف</b><button data-hm-click="hmP4SelMode()">' + (SELM ? '✖ إنهاء التحديد' : '☑ تحديد متعدد') + '</button></div>' +
      '<div class="row" style="gap:4px;margin-top:6px;flex-wrap:wrap">' + [['all', 'الكل']].concat(A.ORD.map(function (l) { return [l, A.LV[l]]; })).map(function (x) { return '<button class="' + (BL === x[0] ? 'pri' : '') + '" data-hm-click="hmP4Lv(\'' + x[0] + '\')">' + x[1] + '</button>'; }).join('') + '</div>';
    var ns = Object.keys(SEL).length;
    if (SELM) h += '<div class="row" style="gap:6px;margin-top:8px;flex-wrap:wrap"><b>' + ns + ' محدد</b><select aria-label="نقل المحدد" data-hm-change="hmP4Bulk(this.value)"><option value="">↔ نقل المحدد إلى…</option>' + cs.map(function (c) { return '<option value="' + esc(c.id) + '">' + esc(c.n) + '</option>'; }).join('') + '</select><select aria-label="أولوية المحدد" data-hm-change="hmP4BulkPri(this.value)"><option value="">أولوية…</option><option value="1">🔴 عالية</option><option value="2">🟠 متوسطة</option><option value="3">🟢 منخفضة</option><option value="0">بدون</option></select></div>';
    h += '<div class="mut" style="margin-top:6px;font-size:.78rem">اسحب الكارت (باللمس: اضغط مطوّلًا) أو استخدم «نقل…».</div>';
    h += '<div class="p4b" id="p4b">' + cs.map(function (c) {
      var L = list(c.id);
      return '<div class="p4c" data-c="' + esc(c.id) + '"><div class="p4h"><input aria-label="اسم العمود" value="' + esc(c.n) + '" maxlength="30" data-hm-change="hmP4Ren(\'' + esc(c.id) + '\',this.value)"><span class="tag">' + L.length + '</span>' + (c.id === 'done' || c.id === 'arch' ? '' : '<button aria-label="حذف العمود" data-hm-click="hmP4DelCol(\'' + esc(c.id) + '\')">🗑️</button>') + '</div><div class="p4l">' + (L.length ? L.map(function (x) { return card(x, cs); }).join('') : '<div class="mut p4e">فاضي</div>') + '</div></div>';
    }).join('') + '</div><div class="row" style="gap:6px;margin-top:8px"><input id="hmP4N" placeholder="＋ عمود جديد" maxlength="30" style="flex:1;min-width:0"><button data-hm-click="hmP4AddCol()">إضافة</button><button data-hm-click="hmP4Reset()" aria-label="الأعمدة الافتراضية">↺</button></div></div>';
    css(); return h;
  }
  function css() {
    if (document.getElementById('hm-p4-css')) return; var s = document.createElement('style'); s.id = 'hm-p4-css';
    s.textContent = '.p4b{display:flex;gap:8px;overflow-x:auto;scroll-snap-type:x proximity;padding:8px 0;-webkit-overflow-scrolling:touch}.p4c{flex:0 0 78%;max-width:300px;min-height:120px;scroll-snap-align:start;background:#8881;border-radius:12px;padding:6px}' +
      '.p4c.over{outline:2px dashed var(--a1,#0e7c7b)}.p4h{display:flex;gap:4px;align-items:center}.p4h input{flex:1;min-width:0;font-weight:700}.p4l{min-height:60px}.p4k{background:var(--card,#fff1);border:1px solid #8883;border-radius:10px;padding:8px;margin-top:6px;touch-action:pan-x pan-y;user-select:none;-webkit-user-select:none}' +
      '.p4k.sel{outline:2px solid var(--a1,#0e7c7b)}.p4k.drg{opacity:.35}.p4g{position:fixed;z-index:2147483200;pointer-events:none;opacity:.92;box-shadow:0 8px 24px #0006;border-radius:10px;background:#222;color:#fff;padding:8px;max-width:260px}.p4e{padding:14px;text-align:center}' +
      '@media(min-width:700px){.p4c{flex-basis:260px}}@media(prefers-reduced-motion:reduce){.p4b{scroll-behavior:auto}}';
    document.head.appendChild(s);
  }
  /* ---------- السحب (ماوس فورًا، لمس بعد ضغط مطوّل) ---------- */
  var DR = null;
  function colAt(x, y) { var e = document.elementFromPoint(x, y); return e && e.closest ? e.closest('.p4c') : null; }
  function clear() { [].forEach.call(document.querySelectorAll('.p4c.over'), function (c) { c.classList.remove('over'); }); }
  function begin(e) {
    if (!DR || DR.on) return; DR.on = 1; var el = DR.el; el.classList.add('drg');
    var g = document.createElement('div'); g.className = 'p4g'; var ids = SEL[DR.id] ? Object.keys(SEL).length : 1; g.textContent = (ids > 1 ? ids + ' عناصر · ' : '') + (A.item(DR.id) || {}).t; document.body.appendChild(g); DR.g = g; place(e);
    try { navigator.vibrate && navigator.vibrate(15); } catch (x) { }
  }
  function place(e) { if (DR && DR.g) { DR.g.style.left = Math.min(innerWidth - 270, Math.max(4, e.clientX - 40)) + 'px'; DR.g.style.top = (e.clientY - 20) + 'px'; } }
  document.addEventListener('pointerdown', function (e) {
    var k = e.target.closest && e.target.closest('.p4k'); if (!k || (e.pointerType === 'mouse' && e.button !== 0) || e.target.closest('select,button,input')) return;
    DR = { el: k, id: k.getAttribute('data-id'), x: e.clientX, y: e.clientY, on: 0, t: e.pointerType === 'mouse' ? 0 : setTimeout(function () { if (DR && !DR.on && !DR.mv) begin({ clientX: DR.x, clientY: DR.y }); }, 380), pt: e.pointerType };
  });
  document.addEventListener('pointermove', function (e) {
    if (!DR) return; var dx = e.clientX - DR.x, dy = e.clientY - DR.y;
    if (!DR.on) { if (Math.abs(dx) + Math.abs(dy) > 8) { if (DR.pt === 'mouse') begin(e); else { DR.mv = 1; clearTimeout(DR.t); } } return; }
    place(e); clear(); var c = colAt(e.clientX, e.clientY); if (c) c.classList.add('over');
    var b = document.getElementById('p4b'); if (b) { var r = b.getBoundingClientRect(); if (e.clientX > r.right - 40) b.scrollLeft += 12; else if (e.clientX < r.left + 40) b.scrollLeft -= 12; }
  });
  document.addEventListener('touchmove', function (e) { if (DR && DR.on && e.cancelable) e.preventDefault(); }, { passive: false });
  function end(e, cancel) {
    if (!DR) return; var d = DR; DR = null; clearTimeout(d.t); if (!d.on) { if (SELM && !d.mv && d.el && Math.abs(e.clientX - d.x) + Math.abs(e.clientY - d.y) < 8) window.hmP4Sel(d.id); return; }
    d.el.classList.remove('drg'); if (d.g) d.g.remove(); clear(); if (cancel) return;
    var c = colAt(e.clientX, e.clientY); if (!c) return; var cid = c.getAttribute('data-c'), before = null;
    [].some.call(c.querySelectorAll('.p4k'), function (k) { var r = k.getBoundingClientRect(); if (k !== d.el && e.clientY < r.top + r.height / 2) { before = k.getAttribute('data-id'); return true; } return false; });
    var ids = SEL[d.id] ? Object.keys(SEL) : [d.id]; move(ids, cid, before); say('🗂️ اتنقل ' + ids.length + ' إلى «' + (cols().filter(function (x) { return x.id === cid; })[0] || {}).n + '»');
  }
  document.addEventListener('pointerup', function (e) { end(e, 0); });
  document.addEventListener('pointercancel', function (e) { end(e, 1); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && DR && DR.on) end({ clientX: 0, clientY: 0 }, 1); });
  window.__hmBoard = { view: view, cols: cols, colOf: colOf, move: move, sel: function () { return SEL; } };
})();
