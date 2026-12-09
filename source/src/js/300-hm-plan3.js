/* hm-plan3: تعميق هيكل الأهداف (المرحلة 1) — أولوية، مدة، تواريخ، اعتماديات، خطوات فرعية بلا حد، مهام بخطوات فرعية، نقل مهمة بين الأهداف، طي الفروع.
   فوق الموجود: S.plan.items[{…, pri:0-3, dur:ساعات, sd, ed, dep:[ids], col:1}] وS.days[d].tasks[{…, sub:[{t,d}]}] — مفيش بيانات اتغيّرت أو اتحذفت. */
(function () {
  'use strict';
  var A = window.__hmPlan; if (!A) return;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function frag(h) { var d = new DOMParser().parseFromString('<body>' + h + '</body>', 'text/html'), f = document.createDocumentFragment(); while (d.body.firstChild) f.appendChild(document.adoptNode(d.body.firstChild)); return f; }
  function say(m, u) { try { toast(m, u); } catch (e) { } }
  var PRI = ['—', '🔴 عالية', '🟠 متوسطة', '🟢 منخفضة'], PIC = ['', '🔴', '🟠', '🟢'];
  function isDate(d) { return /^\d{4}-\d{2}-\d{2}$/.test(d || '') && !isNaN(new Date(d + 'T12:00')); }
  function F(d) { if (!d) return '…'; try { return fd(d); } catch (e) { return d; } }
  function css() { if (document.getElementById('hm-p3-css')) return; var s = document.createElement('style'); s.id = 'hm-p3-css'; s.textContent = '.p3c{min-width:36px;min-height:36px;margin-inline-start:auto}'; document.head.appendChild(s); }
  function deps(it) { return Array.isArray(it.dep) ? it.dep.filter(function (id) { return id !== it.id && A.item(id); }) : []; }
  function blockers(it) { return deps(it).map(A.item).filter(function (x) { return !x.done && A.prog(x).p < 100; }); }
  function reach(from, to, seen) { /* هل «from» يعتمد (مباشرة/غير مباشرة) على «to»؟ */
    seen = seen || {}; if (from === to) return true; if (seen[from]) return false; seen[from] = 1;
    var it = A.item(from); return !!it && deps(it).some(function (d) { return reach(d, to, seen); });
  }
  /* ---------- الحقول ---------- */
  window.hmP3Set = function (k, v) {
    var it = A.item(A.state.open); if (!it) return;
    if (k === 'pri') it.pri = (+v >= 1 && +v <= 3) ? +v : 0;
    else if (k === 'dur') { var n = parseFloat(v); if (!isFinite(n) || n <= 0) delete it.dur; else it.dur = Math.min(999, Math.round(n * 100) / 100); }
    else if (k === 'sd' || k === 'ed') {
      if (v && !isDate(v)) { say('تاريخ غير صحيح'); return; }
      var o = k === 'sd' ? it.ed : it.sd, a = k === 'sd' ? v : o, b = k === 'ed' ? v : o;
      if (a && b && a > b) { say('البداية لازم تسبق النهاية'); A.commit(1); return; }
      if (v) it[k] = v; else delete it[k];
    } else return;
    A.commit(1);
  };
  window.hmP3Dep = function (id) {
    var it = A.item(A.state.open), o = A.item(id); if (!it || !o || id === it.id) return;
    it.dep = Array.isArray(it.dep) ? it.dep : []; var i = it.dep.indexOf(id);
    if (i >= 0) it.dep.splice(i, 1);
    else { if (reach(id, it.id)) { say('⛔ ده يعمل دورة اعتماد (هو أصلاً معتمد عليك)'); return; } it.dep.push(id); }
    A.commit(1);
  };
  window.hmP3Col = function (id) { var it = A.item(id); if (!it) return; if (it.col) delete it.col; else it.col = 1; A.commit(1); };
  /* خطوة فرعية بنفس المستوى (عمق غير محدود) */
  /* حوّل الهدف لمشروع: كل مهمة غير منجزة مربوطة بيه تبقى خطوة فرعية ليها تقدّمها (والمهمة بتتربط بالخطوة) */
  window.hmP3Proj = function (id) {
    var it = A.item(id || A.state.open); if (!it) return;
    if (it.proj) { delete it.proj; A.commit(1); say('اتلغى وضع المشروع (الخطوات فضلت زي ما هي)'); return; }
    var ts = A.tasksOf(it.id).filter(function (o) { return o.t && !o.t.d; }), n = 0;
    ts.forEach(function (o) { var st = A.mk(String(o.t.t || '').slice(0, 120) || 'خطوة', it.lv, it.per, it.id, {}); if (st && st.id) { o.t.pl = st.id; n++; } });
    it.proj = 1; A.state.open = it.id; A.commit(1);
    say(n ? '🧩 بقى مشروع: ' + n + ' مهمة اتحوّلت لخطوات' : '🧩 بقى مشروع — ضيف خطوات فرعية تحته');
  };
  window.hmP3Step = function () {
    var it = A.item(A.state.open), el = document.getElementById('hmP3S'), t = el ? el.value.trim() : ''; if (!it) return; if (!t) { say('اكتب الخطوة'); return; }
    var id = it.id; A.mk(t, it.lv, it.per, id, {}); A.state.open = id; A.commit(1); say('🌿 اتضافت خطوة فرعية');
  };
  /* ---------- خطوات فرعية للمهام ---------- */
  function task(d, i) { var z = (S.days || {})[d], t = z && z.tasks && z.tasks[i]; return t && typeof t === 'object' ? t : null; }
  function syncDone(t) { if (Array.isArray(t.sub) && t.sub.length) t.d = t.sub.every(function (x) { return x && x.d; }) ? 1 : 0; }
  window.hmP3SubAdd = function (d, i) {
    var t = task(d, i), el = document.getElementById('hmP3K_' + d + '_' + i), v = el ? el.value.trim().slice(0, 100) : ''; if (!t) return; if (!v) { say('اكتب الخطوة'); return; }
    if (!Array.isArray(t.sub)) t.sub = []; if (t.sub.length >= 30) { say('الحد الأقصى 30 خطوة'); return; }
    t.sub.push({ t: window.__nz ? window.__nz(v) : v, d: 0 }); syncDone(t); A.commit(1);
  };
  window.hmP3SubTog = function (d, i, j) { var t = task(d, i); if (!t || !t.sub || !t.sub[j]) return; t.sub[j].d = t.sub[j].d ? 0 : 1; syncDone(t); A.commit(1); };
  window.hmP3SubDel = function (d, i, j) { var t = task(d, i); if (!t || !t.sub || !t.sub[j]) return; var x = t.sub.splice(j, 1)[0]; syncDone(t); A.commit(1); say('تم حذف الخطوة', function () { t.sub.splice(j, 0, x); syncDone(t); A.commit(1); }); };
  window.hmP3Mv = function (d, i, to) {
    var t = task(d, i); if (!t || !A.item(to) || t.pl === to) return; var from = t.pl; t.pl = to; A.commit(1);
    say('➡️ اتنقلت المهمة لـ «' + A.item(to).t + '»', function () { t.pl = from; A.commit(1); });
  };
  /* ---------- العرض ---------- */
  function chips(it) {
    var o = [], bl = blockers(it);
    if (it.pri) o.push(PIC[it.pri] + ' أولوية'); if (it.dur) o.push('⏱ ' + it.dur + ' س');
    if (it.sd || it.ed) o.push('📆 ' + F(it.sd) + ' ← ' + F(it.ed));
    if (bl.length) o.push('⛔ ينتظر: ' + bl.slice(0, 2).map(function (x) { return esc(x.t); }).join('، ') + (bl.length > 2 ? '…' : ''));
    return o;
  }
  function card(it) {
    var per = A.perOfKey(it.per), all = A.P().items.filter(function (x) { return x.id !== it.id; });
    var h = '<div class="card" id="hm-p3-card"><h3>⚙️ تفاصيل متقدمة</h3><div class="row" style="gap:8px;flex-wrap:wrap">' +
      '<label style="flex:1;min-width:130px">الأولوية<select data-hm-change="hmP3Set(\'pri\',this.value)">' + PRI.map(function (n, i) { return '<option value="' + i + '"' + ((it.pri || 0) === i ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></label>' +
      '<label style="flex:1;min-width:130px">المدة المتوقعة (ساعات)<input type="number" min="0" step="0.25" inputmode="decimal" value="' + (it.dur || '') + '" data-hm-change="hmP3Set(\'dur\',this.value)"></label></div>' +
      '<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:8px"><label style="flex:1;min-width:130px">بداية<input type="date" value="' + esc(it.sd || '') + '" data-hm-change="hmP3Set(\'sd\',this.value)"></label>' +
      '<label style="flex:1;min-width:130px">نهاية<input type="date" value="' + esc(it.ed || '') + '" data-hm-change="hmP3Set(\'ed\',this.value)"></label></div>' +
      (function () { var bl = blockers(it); return bl.length ? '<div style="margin-top:8px;color:#ef4444">⛔ ينتظر: ' + bl.map(function (x) { return esc(x.t); }).join('، ') + '</div>' : ''; })();
    h += '<details style="margin-top:10px"><summary>🔗 متطلبات سابقة (' + deps(it).length + ')</summary>' + (all.length ? all.slice(0, 60).map(function (x) {
      return '<button style="display:block;width:100%;text-align:start;margin-top:4px" data-hm-click="hmP3Dep(\'' + x.id + '\')">' + ((it.dep || []).indexOf(x.id) >= 0 ? '☑️ ' : '⬜ ') + esc(x.t) + ' · ' + A.LV[x.lv] + '</button>'; }).join('') : '<div class="mut">مفيش أهداف تانية.</div>') + '</details></div>';
    /* خطوات فرعية بنفس المستوى */
    var ks = A.kids(it.id).filter(function (k) { return k.lv === it.lv; });
    h += '<div class="card" id="hm-p3-steps"><h3>🌿 خطوات فرعية</h3>' + (ks.length ? ks.map(function (k) { var pr = A.prog(k); return '<div class="row sp" style="margin-top:4px"><button data-hm-click="hmPlOpen(\'' + k.id + '\')">' + (k.done ? '✅ ' : '') + esc(k.t) + '</button><span class="tag" style="color:' + A.colr(pr.p) + '">' + pr.p + '%</span></div>'; }).join('') : '<div class="mut">قسّم الهدف لخطوات أصغر (وكل خطوة ممكن تتقسّم كمان).</div>') +
      '<div class="row" style="gap:6px;margin-top:8px"><input id="hmP3S" placeholder="＋ خطوة فرعية" maxlength="120" style="flex:1;min-width:0"><button data-hm-click="hmP3Step()">إضافة</button></div>' +
      '<div class="row" style="gap:6px;margin-top:8px"><button id="hmP3Proj" data-hm-click="hmP3Proj()">' + (it.proj ? '🧩 مشروع ✔ (إلغاء)' : '🧩 حوّل لمشروع') + '</button></div></div>';
    /* مهام بخطوات فرعية + نقل */
    var ts = A.tasksOf(it.id).sort(function (a, b) { return a.d < b.d ? -1 : 1; });
    if (ts.length) h += '<div class="card" id="hm-p3-tasks"><h3>🧩 تفاصيل المهام</h3>' + ts.map(function (x) {
      var s = Array.isArray(x.t.sub) ? x.t.sub : [], dn = s.filter(function (y) { return y && y.d; }).length, k = x.d + '_' + x.i;
      return '<details style="margin-top:6px"><summary>' + (x.t.d ? '☑️ ' : '⬜ ') + esc(x.t.t) + (s.length ? ' (' + dn + '/' + s.length + ')' : '') + '</summary>' +
        s.map(function (y, j) { return '<div class="row sp" style="margin-top:4px"><button data-hm-click="hmP3SubTog(\'' + x.d + '\',' + x.i + ',' + j + ')">' + (y.d ? '☑️ ' : '⬜ ') + esc(y.t) + '</button><button aria-label="حذف" data-hm-click="hmP3SubDel(\'' + x.d + '\',' + x.i + ',' + j + ')">🗑️</button></div>'; }).join('') +
        '<div class="row" style="gap:6px;margin-top:6px"><input id="hmP3K_' + k + '" placeholder="＋ خطوة فرعية للمهمة" maxlength="100" style="flex:1;min-width:0"><button data-hm-click="hmP3SubAdd(\'' + x.d + '\',' + x.i + ')">إضافة</button></div>' +
        '<label style="margin-top:6px">نقل المهمة لهدف آخر<select data-hm-change="hmP3Mv(\'' + x.d + '\',' + x.i + ',this.value)"><option value="">— اختر —</option>' + all.slice(0, 60).map(function (g) { return '<option value="' + g.id + '">' + esc(g.t) + '</option>'; }).join('') + '</select></label></details>'; }).join('') + '</div>';
    return h;
  }
  function badges(v) { /* شارات في قائمة الأهداف + زر طي في الخريطة */
    [].slice.call(v.querySelectorAll('.hm-pl-it [data-hm-click^="hmPlOpen("]')).forEach(function (b) {
      var m = /hmPlOpen\('([^']+)'\)/.exec(b.getAttribute('data-hm-click') || ''), it = m && A.item(m[1]), c = b.closest('.hm-pl-it'); if (!it || !c || c.querySelector('.p3b')) return;
      var ch = chips(it); if (!ch.length) return;
      var d = document.createElement('div'); d.className = 'mut p3b'; d.style.marginTop = '4px'; d.textContent = ch.join(' · '); c.insertBefore(d, c.lastElementChild);
    });
    [].slice.call(v.querySelectorAll('.p2n')).forEach(function (n) {
      var b = n.querySelector('[data-hm-click^="hmPlOpen("]'), m = b && /hmPlOpen\('([^']+)'\)/.exec(b.getAttribute('data-hm-click') || ''), it = m && A.item(m[1]), box = n.parentNode && n.parentNode.querySelector(':scope > .p2k');
      if (!it || !box || n.querySelector('.p3c')) return;
      var x = document.createElement('button'); x.className = 'p3c'; x.setAttribute('aria-label', it.col ? 'توسيع' : 'طي'); x.textContent = it.col ? '▸' : '▾'; x.setAttribute('data-hm-click', "hmP3Col('" + it.id + "')"); n.appendChild(x);
      if (it.col) box.style.display = 'none';
    });
  }
  function post() {
    css();
    var v = document.getElementById('v'); if (!v || !v.firstElementChild) return;
    if (A.state.open) { var it = A.item(A.state.open); if (it && !document.getElementById('hm-p3-card')) v.appendChild(frag(card(it))); return; }
    badges(v);
  }
  var _r = render;
  render = function () { var r = _r.apply(this, arguments); try { if (tab === 'plan') post(); } catch (e) { console.error(e); } return r; };
  window.render = render;
  /* تنبيه عند إنجاز هدف لسه متطلباته مش خلصت (تحذير فقط، مش منع) */
  var _d = window.hmPlDone;
  if (typeof _d === 'function') window.hmPlDone = function (id) { var it = A.item(id); if (it && !it.done) { var b = blockers(it); if (b.length) say('⚠️ لسه ينتظر: ' + b.slice(0, 2).map(function (x) { return x.t; }).join('، ')); } return _d.apply(this, arguments); };
  window.__hmPlan3 = { blockers: blockers, deps: deps, reach: reach, chips: chips };
})();
