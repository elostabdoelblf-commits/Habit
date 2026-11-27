/* hm-qty: أهداف قابلة للقياس (كمية + وحدة): مثلاً 2000 مل ماء، 30 دقيقة قراءة.
   التخزين: h.q={u,t,s} على العادة، وقيمة اليوم في S.qv[تاريخ][id]. اكتمال الهدف بيمر على lvl(id,2) الموجودة،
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
  window.hmQAdd = function (id, sign) {
    var h = H(id); if (!h || !h.q) return;
    var d = date, v = qv(d, id) + sign * (h.q.s || 1); setQ(d, id, v);
    var reach = v >= h.q.t, dn = done(d, id);
    save();
    if (reach !== dn) lvl(id, 2); else render();
  };
  window.hmQAmt = function (id, n) {
    var h = H(id); if (!h || !h.q) return; var v = qv(date, id) + n; setQ(date, id, v);
    var reach = v >= h.q.t, dn = done(date, id); save(); if (reach !== dn) lvl(id, 2); else render();
  };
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
      '<div class="row" style="margin-top:12px;gap:8px"><button class="pri" id="hmQok">حفظ</button>' + (h.q ? '<button id="hmQrm">إزالة الهدف</button>' : '') + '<button id="hmQx">إلغاء</button></div></div>'));
    document.body.appendChild(w);
    var $ = function (s) { return w.querySelector(s); };
    w.addEventListener('click', function (e) { if (e.target === w) w.remove(); var u = e.target.getAttribute && e.target.getAttribute('data-u'); if (u) $('#hmQu').value = u; });
    $('#hmQx').onclick = function () { w.remove(); };
    $('#hmQok').onclick = function () {
      var t = parseFloat($('#hmQt').value), s = parseFloat($('#hmQs').value), u = ($('#hmQu').value || '').trim().slice(0, 12);
      if (!(t > 0) || !(s > 0)) { try { toast('اكتب هدف وخطوة أكبر من صفر'); } catch (e) { } return; }
      h.q = { u: u, t: t, s: s }; save(); w.remove(); render();
    };
    var rm = $('#hmQrm'); if (rm) rm.onclick = function () { delete h.q; save(); w.remove(); render(); };
  };
  function bar(h) {
    var q = h.q, v = qv(date, h.id), p = Math.max(0, Math.min(100, Math.round(v / q.t * 100))), dn = done(date, h.id);
    return '<div class="hm-q" style="margin-top:8px"><div class="row sp"><b>📏 ' + num(v) + ' / ' + num(q.t) + ' ' + esc(q.u) + '</b><span class="mut">' + (dn ? '✓ ' : '') + p + '%</span></div>' +
      '<div style="height:8px;border-radius:6px;background:#8883;overflow:hidden;margin-top:4px"><div style="height:100%;width:' + p + '%;background:var(--hm-ok,#22c55e)"></div></div>' +
      '<div class="row" style="gap:6px;margin-top:6px"><button class="pri" data-hm-click="hmQAdd(\'' + esc(h.id) + '\',1)">+ ' + num(q.s) + ' ' + esc(q.u) + '</button><button data-hm-click="hmQAdd(\'' + esc(h.id) + '\',-1)" aria-label="نقص">−</button></div></div>';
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
  window.__hmQ = { qv: qv };
  var _r = render;
  render = function () { var r = _r.apply(this, arguments); try { if (tab === 'today') post(); } catch (e) { } return r; };
  window.render = render;
})();
