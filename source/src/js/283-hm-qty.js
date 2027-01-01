/* hm-qty: أهداف قابلة للقياس (كمية + وحدة): مثلاً 2000 مل ماء، 30 دقيقة قراءة.
   التخزين: h.q={u,t,s,m} على العادة (m اختياري: 'max' أقل من / 'eq' بالضبط / غيابه = على الأقل)، وقيمة اليوم في S.qv[تاريخ][id]. اكتمال الهدف بيمر على lvl(id,2) الموجودة،
   فالسلسلة والنقاط والإحصاء شغّالة زي ما هي بدون أي تعديل في حسابها. */
(function () {
  'use strict';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function frag(h) { var d = new DOMParser().parseFromString('<body>' + h + '</body>', 'text/html'), f = document.createDocumentFragment(); while (d.body.firstChild) f.appendChild(document.adoptNode(d.body.firstChild)); return f; }
  var UNITS = ['مل', 'كوب', 'دقيقة', 'صفحة', 'خطوة', 'كم', 'مرة', 'جرام'];
  function H(id) { return (S.habits || []).filter(function (h) { return h.id === id; })[0]; }
  function qv(d, id) { return +(((S.qv || {})[d] || {})[id]) || 0; }
  function setQ(d, id, v) {
    S.qv = S.qv || {}; v = Math.max(0, Math.round(v * 100) / 100);
    if (v) (S.qv[d] = S.qv[d] || {})[id] = v; else if (S.qv[d]) delete S.qv[d][id];
    if (S.qv[d] && !Object.keys(S.qv[d]).length) delete S.qv[d];
  }
  function done(d, id) { var o = lg(d, id); return !!(o && o.l > 0); }
  function num(x) { return String(Math.round(x * 100) / 100); }
  var MODES = [['min', 'على الأقل'], ['max', 'أقل من'], ['eq', 'بالضبط']];
  function mode(q) { return q && (q.m === 'max' || q.m === 'eq') ? q.m : 'min'; }
  function modeTxt(q) { var m = mode(q); return MODES.filter(function (x) { return x[0] === m; })[0][1]; }
  function meets(q, v) { var m = mode(q), t = q.t; return m === 'max' ? v < t : (m === 'eq' ? Math.abs(v - t) < 1e-9 : v >= t); }
  function undoDone(d, id) { var o = S.logs && S.logs[d]; if (o && o[id]) { delete o[id]; if (!Object.keys(o).length) delete S.logs[d]; } }
  /* بعد تغيير قيمة اليوم: نحسم «تم» حسب شرط الهدف. لو الشرط اتكسر نشيل التسجيل (حتى لو كان مستوى أعلى من «طبيعي») */
  function settle(h, d) {
    var v = qv(d, h.id), reach = meets(h.q, v), dn = done(d, h.id); save();
    /* عادة عدّادية + كمية (مثلاً 8 أكواب ماء): العدّاد c بيتحدّث مع القيمة (كل n/t من الهدف = مرة) عشان الاتنين يفضلوا متطابقين */
    try {
      var fz = (ver(h, d) || {}).freq || {};
      if (fz.t === 'perday' && fz.n > 0 && mode(h.q) !== 'max' && h.q.t > 0 && !reach) {
        var cc = Math.min(fz.n - 1, Math.floor(v / (h.q.t / fz.n) + 1e-9));
        if (cc > 0) { put(d, h.id, { c: cc, l: 1 }); save(); render(); } else { undoDone(d, h.id); save(); render(); }
        return;
      }
    } catch (e) { }
    if (reach && !dn) lvl(h.id, 2); else if (!reach && dn) { undoDone(d, h.id); save(); render(); } else render();
  }
  window.hmQAdd = function (id, sign) {
    var h = H(id); if (!h || !h.q) return;
    var d = date, v = qv(d, id) + sign * (h.q.s || 1); setQ(d, id, v); settle(h, d);
  };
  window.hmQAmt = function (id, n) {
    var h = H(id); if (!h || !h.q) return; var v = qv(date, id) + n; setQ(date, id, v); settle(h, date);
  };
  window.hmQCustom = function (id) {
    var el = document.getElementById('hmQc_' + id), n = el ? parseFloat(el.value) : NaN;
    if (!isFinite(n) || n === 0) { try { toast('اكتب رقمًا الأول'); } catch (e) { } return; }
    window.hmQAmt(id, n);
  };
  /* نافذة الأرقام (زي «تحديث الهدف»): − / رقم قابل للكتابة / + ، وبعد «تحديث» نحسم تم/لا حسب الشرط */
  function modeChips(cur, pref) {
    return '<div role="radiogroup" aria-label="شرط الهدف" style="display:flex;gap:6px;margin-top:4px">' + MODES.map(function (m) {
      return '<button type="button" role="radio" aria-checked="' + (m[0] === cur) + '" class="' + pref + 'M' + (m[0] === cur ? ' on' : '') + '" data-m="' + m[0] + '" style="flex:1;padding:8px 4px;border-radius:12px;border:1.5px solid ' + (m[0] === cur ? 'var(--ac,#0e7c7b)' : '#8886') + ';background:' + (m[0] === cur ? 'color-mix(in srgb,var(--ac,#0e7c7b) 22%,transparent)' : 'transparent') + ';color:inherit;font:inherit;font-weight:700">' + m[1] + '</button>';
    }).join('') + '</div>';
  }
  function bindModes(root, pref, hidden) {
    root.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('.' + pref + 'M'); if (!b) return;
      hidden.value = b.getAttribute('data-m');
      [].forEach.call(root.querySelectorAll('.' + pref + 'M'), function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-checked', on); x.style.borderColor = on ? 'var(--ac,#0e7c7b)' : '#8886'; x.style.background = on ? 'color-mix(in srgb,var(--ac,#0e7c7b) 22%,transparent)' : 'transparent'; });
    });
  }
  window.hmQDlg = function (id) {
    var h = H(id); if (!h || !h.q) return; var q = h.q, d = date;
    var old = document.getElementById('hm-qdlg'); if (old) old.remove();
    var cur = qv(d, id), start = cur > 0 ? cur : (mode(q) === 'max' ? 0 : q.t), step = q.s || 1;
    var w = document.createElement('div'); w.id = 'hm-qdlg'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-label', 'تحديث التقدم');
    w.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#000b;display:flex;align-items:center;justify-content:center;padding:18px';
    var rb = 'width:62px;height:62px;border-radius:50%;border:0;background:var(--ac,#0e7c7b);color:#fff;font-size:2rem;font-weight:800;line-height:1;display:grid;place-items:center;flex:none;padding:0';
    w.appendChild(frag('<div class="card" style="width:100%;max-width:400px;margin:0;border-radius:26px;padding:20px 18px 16px">' +
      '<h3 style="margin:0 0 12px">' + esc((h.ic || '') + ' ' + h.name) + ' — تحديث التقدم</h3>' +
      '<div dir="ltr" style="display:flex;align-items:center;justify-content:center;gap:12px;margin:8px 0"><button type="button" id="hmQdm" aria-label="نقص ' + esc(num(step)) + '" style="' + rb + '">−</button>' +
      '<input id="hmQdv" type="number" step="any" min="0" inputmode="decimal" value="' + esc(num(start)) + '" aria-label="الكمية (' + esc(q.u) + ')" style="width:130px;min-width:0;text-align:center;font-size:2.4rem;font-weight:800;background:transparent;border:0;border-bottom:2px solid #8886;border-radius:0;color:inherit;padding:2px 0">' +
      '<button type="button" id="hmQdp" aria-label="زيادة ' + esc(num(step)) + '" style="' + rb + '">+</button></div>' +
      '<div class="mut" style="text-align:center">' + esc(q.u) + ' · اضغط على الرقم لتكتب رقمًا تاني</div>' +
      '<div style="text-align:center;margin-top:10px;font-weight:700">الهدف : ' + esc(modeTxt(q)) + ' ' + esc(num(q.t)) + ' ' + esc(q.u) + '</div>' +
      '<div class="row" style="gap:10px;margin-top:16px"><button type="button" id="hmQdx" style="flex:1;padding:12px;border-radius:999px;border:1.5px solid currentColor;background:transparent;color:inherit;font:inherit;font-weight:700">إلغاء</button><button type="button" id="hmQdok" class="pri" style="flex:1;padding:12px;border-radius:999px;font-weight:800">تحديث</button></div></div>'));
    document.body.appendChild(w);
    var $ = function (x) { return w.querySelector(x); }, inp = $('#hmQdv');
    function val() { var n = parseFloat(inp.value); return isFinite(n) && n >= 0 ? n : NaN; }
    function bump(sg) { var n = val(); if (isNaN(n)) n = 0; inp.value = num(Math.max(0, n + sg * step)); }
    $('#hmQdm').onclick = function () { bump(-1); }; $('#hmQdp').onclick = function () { bump(1); };
    inp.addEventListener('focus', function () { try { inp.select(); } catch (e) { } });
    var close = function () { w.remove(); document.removeEventListener('keydown', kd, true); };
    function kd(e) { if (e.key === 'Escape') { e.stopPropagation(); close(); } else if (e.key === 'Enter' && e.target === inp) { e.preventDefault(); ok(); } }
    document.addEventListener('keydown', kd, true);
    w.addEventListener('click', function (e) { if (e.target === w) close(); });
    $('#hmQdx').onclick = close;
    function ok() { var n = val(); if (isNaN(n)) { try { toast('اكتب رقمًا صحيحًا'); } catch (e) { } inp.focus(); return; } close(); setQ(d, id, n); settle(h, d); }
    $('#hmQdok').onclick = ok;
    setTimeout(function () { try { $('#hmQdok').focus(); } catch (e) { } }, 30);
  };
  /* «✓ تم» على بطاقة عادة الكمية بتفتح نافذة الأرقام بدل الإنجاز المباشر (مستمع عام في مرحلة الالتقاط) */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.td-card[data-id] .cz-ok, .td-card[data-id] .hm-q'); if (!b) return;
    var c = b.closest('.td-card[data-id]'), id = c && c.getAttribute('data-id'), h = id && H(id); if (!h || !h.q) return;
    e.stopPropagation(); e.preventDefault(); window.hmQDlg(id);
  }, true);
  window.hmQSet = function (id) {
    var h = H(id); if (!h) return; var q = h.q || { u: 'مل', t: 2000, s: 250 };
    var old = document.getElementById('hm-qd'); if (old) old.remove();
    var w = document.createElement('div'); w.id = 'hm-qd'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true');
    w.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#000a;display:flex;align-items:flex-end;justify-content:center';
    var chips = UNITS.map(function (u) { return '<button type="button" class="hmQU" data-u="' + esc(u) + '" style="padding:6px 10px;margin:2px">' + esc(u) + '</button>'; }).join('');
    w.appendChild(frag('<div class="card" style="width:100%;max-width:520px;margin:0;border-radius:18px 18px 0 0;padding:16px;max-height:90vh;overflow:auto"><h3>📏 هدف بكمية — ' + esc(h.name) + '</h3>' +
      '<div class="mut">العادة بتتحسب «تم» أوتوماتيك لما توصل للكمية المطلوبة.</div>' +
      '<label style="display:block;margin-top:10px">الوحدة</label><input id="hmQu" type="text" maxlength="12" value="' + esc(q.u) + '" style="width:100%"><div>' + chips + '</div>' +
      '<label style="display:block;margin-top:8px">الهدف اليومي</label><input id="hmQt" type="number" min="1" step="any" inputmode="decimal" value="' + esc(q.t) + '" style="width:100%">' +
      '<label style="display:block;margin-top:8px">الخطوة (كل ضغطة +)</label><input id="hmQs" type="number" min="0.1" step="any" inputmode="decimal" value="' + esc(q.s) + '" style="width:100%">' +
      '<label style="display:block;margin-top:8px">شرط الهدف</label><input id="hmQm" type="hidden" value="' + mode(q) + '">' + modeChips(mode(q), 'hmQd') +
      '<div class="row" style="margin-top:12px;gap:8px"><button class="pri" id="hmQok">حفظ</button>' + (h.q ? '<button id="hmQrm">إزالة الهدف</button>' : '') + '<button id="hmQx">إلغاء</button></div></div>'));
    document.body.appendChild(w);
    var $ = function (s) { return w.querySelector(s); };
    w.addEventListener('click', function (e) { if (e.target === w) w.remove(); var u = e.target.getAttribute && e.target.getAttribute('data-u'); if (u) $('#hmQu').value = u; });
    bindModes(w, 'hmQd', $('#hmQm'));
    $('#hmQx').onclick = function () { w.remove(); };
    $('#hmQok').onclick = function () {
      var t = parseFloat($('#hmQt').value), s = parseFloat($('#hmQs').value), u = ($('#hmQu').value || '').trim().slice(0, 12);
      if (!(t > 0) || !(s > 0)) { try { toast('اكتب هدف وخطوة أكبر من صفر'); } catch (e) { } return; }
      h.q = { u: u, t: t, s: s }; var mm = $('#hmQm').value; if (mm === 'max' || mm === 'eq') h.q.m = mm; save(); w.remove(); render(); try { settle(h, date); } catch (e) { }
    };
    var rm = $('#hmQrm'); if (rm) rm.onclick = function () { delete h.q; save(); w.remove(); render(); };
  };
  function bar(h) {
    var q = h.q, v = qv(date, h.id), dn = done(date, h.id);
    return '<div class="hm-q hm-q1" role="button" tabindex="0" aria-label="تحديث التقدم" style="margin-top:4px;font-size:.78rem;opacity:.9;cursor:pointer"><b>📏 ' + num(v) + ' / ' + num(q.t) + ' ' + esc(q.u) + '</b> <span class="mut">· ' + esc(modeTxt(q)) + (dn ? ' · ✓' : '') + '</span></div>';
  }
  function post() {
    document.querySelectorAll('#v .td-card[data-id]').forEach(function (c) {
      var id = c.getAttribute('data-id'), h = H(id); if (!h) return;
      var old = c.querySelector('.hm-q'); if (old) old.remove();
      if (h.q) { var m = c.querySelector('.td-meta'); c.insertBefore(frag(bar(h)), m ? m.nextSibling : null); }
      if (!c.querySelector('.hm-qb')) {
        var g = c.querySelector('button.gear');
        if (g) { var b = document.createElement('button'); b.className = 'gear hm-qb'; b.type = 'button'; b.textContent = '📏'; b.setAttribute('aria-label', 'هدف بكمية'); b.setAttribute('data-hm-click', "hmQSet('" + id + "')"); g.parentNode.insertBefore(b, g); }
      }
    });
  }
  /* حقول «هدف بكمية» داخل ⚙️ متقدم في نموذج إضافة/تعديل العادة */
  function formQ() {
    var b = (document.querySelector('#v .fadv-b > .fgr') || {}).parentNode; if (!b || !document.getElementById('f_name') || document.getElementById('hmQf')) return;
    var h = (typeof ed !== 'undefined' && ed && ed !== 'new') ? H(ed) : null, q = (h && h.q) || {};
    var chips = UNITS.map(function (u) { return '<button type="button" class="hmQfU" data-u="' + esc(u) + '" style="padding:5px 9px;margin:2px">' + esc(u) + '</button>'; }).join('');
    var w = frag('<div id="hmQf" style="margin-top:12px;padding-top:10px;border-top:1px solid #8883"><h3 style="margin:0 0 4px">📏 هدف بكمية (اختياري)</h3><div class="mut">مثلاً 2000 مل ماء. العادة بتتحسب «تم» أوتوماتيك لما توصل للكمية. سيبهم فاضيين لو مش محتاجها.</div>' +
      '<label style="display:block;margin-top:8px">الوحدة</label><input id="hmQf_u" type="text" maxlength="12" value="' + esc(q.u || '') + '" placeholder="مل / كوب / صفحة…" style="width:100%"><div>' + chips + '</div>' +
      '<label style="display:block;margin-top:8px">الهدف اليومي</label><input id="hmQf_t" type="number" min="0" step="any" inputmode="decimal" value="' + esc(q.t || '') + '" style="width:100%">' +
      '<label style="display:block;margin-top:8px">الخطوة (كل ضغطة +) — وتقدر تكتب أي رقم تاني من شاشة اليوم</label><input id="hmQf_s" type="number" min="0" step="any" inputmode="decimal" value="' + esc(q.s || '') + '" style="width:100%">' +
      '<label style="display:block;margin-top:8px">شرط الهدف</label><input id="hmQf_m" type="hidden" value="' + mode(q) + '">' + modeChips(mode(q), 'hmQfd') + '</div>');
    b.appendChild(w);
    bindModes(b.querySelector('#hmQf'), 'hmQfd', document.getElementById('hmQf_m'));
    var d = b.closest('details'); if (d && h && h.q) d.open = true;
    b.addEventListener('click', function (e) { var u = e.target.getAttribute && e.target.getAttribute('data-u'); if (u) { var i = document.getElementById('hmQf_u'); if (i) i.value = u; } });
  }
  function readQ() {
    var u = document.getElementById('hmQf_u'); if (!u) return undefined;
    var t = parseFloat(document.getElementById('hmQf_t').value), st = parseFloat(document.getElementById('hmQf_s').value);
    if (!(t > 0)) return null;
    if (!(st > 0)) st = Math.max(1, Math.round(t / 8));
    var r = { u: String(u.value || '').trim().slice(0, 12), t: t, s: st }, mm = (document.getElementById('hmQf_m') || {}).value; if (mm === 'max' || mm === 'eq') r.m = mm; return r;
  }
  if (typeof sv === 'function') {
    var _sv = sv;
    sv = function () {
      var isNew = (typeof ed !== 'undefined' && ed === 'new'), id = (typeof ed !== 'undefined') ? ed : null, n0 = S.habits.length, q = readQ();
      var r = _sv.apply(this, arguments);
      try {
        if (q !== undefined) {
          var t = isNew ? (S.habits.length > n0 ? S.habits[S.habits.length - 1] : null) : H(id);
          if (t) { if (q) t.q = q; else if (!isNew) delete t.q; save(); }
        }
      } catch (e) { }
      return r;
    };
    window.sv = sv;
  }
  window.__hmQ = { qv: qv, meets: meets, mode: mode, set: setQ };
  var _r = render;
  render = function () { var r = _r.apply(this, arguments); try { if (tab === 'today') post(); formQ(); } catch (e) { } return r; };
  window.render = render;
})();
