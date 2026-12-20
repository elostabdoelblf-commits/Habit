/* hm-lpress: ضغطة مطوّلة على أي عادة (اليوم / كل العادات) ← تتمسك: اسحبها لفوق/تحت، أو ⬆️ ⬇️، أو 🗑️ مسح (فيه تراجع).
   الترتيب اليدوي محفوظ في S.set.mord (قايمة ids) ولا بيغيّر بيانات العادات. «↺ تلقائي» بيرجّع الترتيب الأصلي. */
(function () {
  'use strict';
  var HOLD = 480, MOVE = 9, drag = null, timer = null, pend = null, bar = null, cur = null;
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function lang() { try { return typeof LGR === 'function' ? LGR() : 'ar'; } catch (e) { return 'ar'; } }
  function tx(ar, en) { return lang() === 'ar' ? ar : en; }
  function idOf(c) {
    if (c.dataset && c.dataset.id && c.classList.contains('td-card')) return c.dataset.id;
    var b = c.querySelector('[data-hm-click^="delH(\'"]'); var m = b && /delH\('([^']+)'\)/.exec(b.getAttribute('data-hm-click'));
    return m ? m[1] : null;
  }
  function cardOf(t) {
    var c = t.closest && t.closest('#td-list > .td-card[data-id]'); if (c) return c;
    if (typeof tab !== 'undefined' && tab === 'habits') { var k = t.closest('#v .card'); if (k && idOf(k) && k.parentNode) return k; }
    return null;
  }
  function sibs(c) { return [].slice.call(c.parentNode.children).filter(function (x) { return x.nodeType === 1 && idOf(x) && x.classList.contains('card') === c.classList.contains('card'); }); }
  function mord() { return (S.set && Array.isArray(S.set.mord)) ? S.set.mord : null; }
  function done(id) { try { var o = lg(date, id); return !!(o && o.l != null); } catch (e) { return false; } }
  /* تطبيق الترتيب اليدوي على الحاويات */
  function apply() {
    var m = mord(); if (!m || !m.length) return;
    var pos = {}; m.forEach(function (id, i) { pos[id] = i; });
    var cont = [];
    var tl = document.getElementById('td-list'); if (tl && tab === 'today') cont.push([tl, true]);
    if (tab === 'habits') { var f = document.querySelector('#v .card'); if (f) { var cs = [].slice.call(f.parentNode.children).filter(function (x) { return x.classList && x.classList.contains('card') && idOf(x); }); if (cs.length) cont.push([f.parentNode, false, cs]); } }
    cont.forEach(function (c) {
      var p = c[0], cards = c[2] || [].slice.call(p.children).filter(function (x) { return idOf(x); });
      if (cards.length < 2) return;
      var slots = cards.map(function (x) { return [].indexOf.call(p.children, x); });
      var s = cards.map(function (x, i) { return { el: x, i: i, f: c[1] && done(idOf(x)) ? 1 : 0, p: pos[idOf(x)] == null ? 1e6 : pos[idOf(x)] }; })
        .sort(function (a, b) { return a.f - b.f || a.p - b.p || a.i - b.i; });
      var ref = [].slice.call(p.children); slots.forEach(function (ix, n) { ref[ix] = s[n].el; });
      ref.forEach(function (k) { p.appendChild(k); });
    });
  }
  function commit(c) {
    var ids = sibs(c).map(idOf), old = (mord() || []).filter(function (i) { return ids.indexOf(i) < 0; });
    S.set = S.set || {}; S.set.mord = ids.concat(old); try { save(); } catch (e) { }
  }
  function closeBar() { if (bar) { bar.remove(); bar = null; } if (cur) { cur.classList.remove('hm-lp'); cur.style.transform = ''; cur = null; } drag = null; document.documentElement.classList.remove('hm-lpon'); }
  function mv(c, dir) {
    var a = sibs(c), i = a.indexOf(c), j = i + dir; if (j < 0 || j >= a.length) return false;
    if (dir < 0) c.parentNode.insertBefore(c, a[j]); else c.parentNode.insertBefore(a[j], c);
    commit(c); try { c.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) { } return true;
  }
  function pick(c) {
    closeBar(); cur = c; c.classList.add('hm-lp'); document.documentElement.classList.add('hm-lpon');
    try { navigator.vibrate && navigator.vibrate(18); } catch (e) { }
    bar = el('div', 'hm-lpbar'); bar.id = 'hm-lpbar'; bar.setAttribute('role', 'toolbar');
    var nm = (H1(idOf(c)) || {}).name || '';
    bar.appendChild(el('div', 'hm-lpt', '✋ ' + nm + ' — ' + tx('اسحبها أو استخدم الأزرار', 'drag or use the buttons')));
    var row = el('div', 'hm-lpr');
    function btn(id, t, f, cls) { var b = el('button', cls || '', t); b.type = 'button'; b.id = id; b.onclick = f; row.appendChild(b); }
    btn('hmLpUp', '⬆️ ' + tx('فوق', 'Up'), function () { mv(c, -1); });
    btn('hmLpDn', '⬇️ ' + tx('تحت', 'Down'), function () { mv(c, 1); });
    btn('hmLpDel', '🗑️ ' + tx('امسح', 'Delete'), function () { var id = idOf(c); closeBar(); if (typeof delH === 'function') delH(id); }, 'dn');
    btn('hmLpAuto', '↺ ' + tx('تلقائي', 'Auto'), function () { if (S.set) delete S.set.mord; try { save(); } catch (e) { } closeBar(); render(); toast(tx('رجع الترتيب التلقائي', 'Automatic order restored')); });
    btn('hmLpOk', '✓ ' + tx('تم', 'Done'), closeBar, 'ok');
    bar.appendChild(row); document.body.appendChild(bar);
  }
  function H1(id) { return (S.habits || []).filter(function (h) { return h.id === id; })[0]; }
  function down(e) {
    if (e.button && e.button !== 0) return; if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName || '')) return;
    if (e.target.closest && e.target.closest('#hm-lpbar')) return;
    var c = cardOf(e.target);
    if (cur && c === cur && !drag) { start(e, c); return; }
    if (!c) return;
    pend = { c: c, x: e.clientX, y: e.clientY, pid: e.pointerId }; clearTimeout(timer);
    timer = setTimeout(function () { if (!pend) return; var p = pend; pend = null; pick(p.c); swallow(); start({ clientY: p.y, pointerId: p.pid }, p.c); }, HOLD);
  }
  function swallow() { var h = function (ev) { ev.stopPropagation(); ev.preventDefault(); document.removeEventListener('click', h, true); }; document.addEventListener('click', h, true); setTimeout(function () { document.removeEventListener('click', h, true); }, 700); }
  function start(e, c) { var r = c.getBoundingClientRect(); drag = { c: c, y0: e.clientY, top0: r.top, pid: e.pointerId, moved: false }; c.style.transition = 'none'; try { c.setPointerCapture(e.pointerId); } catch (x) { } }
  function move(e) {
    if (pend) { if (Math.abs(e.clientX - pend.x) > MOVE || Math.abs(e.clientY - pend.y) > MOVE) { clearTimeout(timer); pend = null; } return; }
    if (!drag) return; var c = drag.c, dy = e.clientY - drag.y0; drag.moved = true;
    c.style.transform = 'translateY(' + dy + 'px)';
    var a = sibs(c), me = c.getBoundingClientRect(), mid = me.top + me.height / 2, i = a.indexOf(c);
    var ny = e.clientY, edge = 80; if (ny < edge) scrollBy(0, -12); else if (ny > innerHeight - edge - 120) scrollBy(0, 12);
    for (var k = 0; k < a.length; k++) {
      if (a[k] === c) continue; var r = a[k].getBoundingClientRect(), m2 = r.top + r.height / 2;
      if (k < i && mid < m2) { var before = c.getBoundingClientRect().top; c.parentNode.insertBefore(c, a[k]); fix(c, before, e); break; }
      if (k > i && mid > m2) { var b2 = c.getBoundingClientRect().top; c.parentNode.insertBefore(a[k], c); fix(c, b2, e); break; }
    }
    e.preventDefault();
  }
  function fix(c, beforeTop, e) { c.style.transform = 'none'; var off = beforeTop - c.getBoundingClientRect().top; drag.y0 = e.clientY - off; c.style.transform = 'translateY(' + off + 'px)'; }
  function up() {
    clearTimeout(timer); pend = null; if (!drag) return; var c = drag.c, moved = drag.moved; c.style.transform = ''; c.style.transition = ''; try { c.releasePointerCapture(drag.pid); } catch (x) { } drag = null; if (moved) commit(c);
  }
  document.addEventListener('pointerdown', down, true);
  document.addEventListener('pointermove', move, true);
  document.addEventListener('pointerup', up, true);
  document.addEventListener('pointercancel', function () { clearTimeout(timer); pend = null; if (drag) { drag.c.style.transform = ''; drag = null; } }, true);
  document.addEventListener('touchmove', function (e) { if (drag || document.documentElement.classList.contains('hm-lpon') && cur && cur.contains(e.target)) { if (e.cancelable) e.preventDefault(); } }, { passive: false });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && bar) closeBar(); });
  if (!document.getElementById('hm-lpress-css')) {
    var s = document.createElement('style'); s.id = 'hm-lpress-css';
    s.textContent = '.hm-lp{position:relative;z-index:5;outline:2px solid var(--ac,#0d9488);box-shadow:0 10px 30px #0006!important;scale:1.015;touch-action:none;transition:scale .15s}' +
      '#hm-lpbar{position:fixed;inset-inline:10px;bottom:max(12px,env(safe-area-inset-bottom));z-index:9999;background:var(--card,#16242b);color:var(--tx,inherit);border:1px solid #8886;border-radius:18px;padding:10px;box-shadow:0 8px 30px #0008}' +
      '#hm-lpbar .hm-lpt{font-size:.85rem;opacity:.85;margin-bottom:8px;text-align:center;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
      '#hm-lpbar .hm-lpr{display:flex;gap:6px;flex-wrap:wrap;justify-content:center}#hm-lpbar button{flex:1 1 auto;min-height:44px;padding:8px 12px;border-radius:12px;border:1px solid #8886;background:transparent;color:inherit;font:inherit;font-size:.95rem}' +
      '#hm-lpbar button.dn{border-color:#ef4444;color:#ef4444}#hm-lpbar button.ok{background:var(--ac,#0d9488);color:#fff;border-color:transparent}';
    document.head.appendChild(s);
  }
  window.__hmLP = { apply: apply, pick: pick, mord: mord };
  var _r = render;
  render = function () {
    var id = cur && idOf(cur), wasDrag = !!drag, r = _r.apply(this, arguments);
    try {
      apply();
      if (bar) {   /* ريندر عارض (تحديث دوري) ما يقفلش الشريط: نعيد تثبيت نفس الكارت لو لسه موجود */
        var nc = id && [].slice.call(document.querySelectorAll('#td-list > .td-card[data-id], #v .card')).filter(function (x) { return idOf(x) === id; })[0];
        if (nc) { cur = nc; nc.classList.add('hm-lp'); if (wasDrag) drag = null; } else closeBar();
      }
    } catch (e) { }
    return r;
  };
  window.render = render;
})();
