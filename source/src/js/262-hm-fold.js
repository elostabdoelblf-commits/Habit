/* أقسام وبطاقات قابلة للطي — الافتراضي: مفتوحة (ما عدا «المراجعة»).  الضغط على العنوان يفتح/يطوي، والمفتوح بيتحفظ على الجهاز (hm_fold_o).
   بيشمل: كل `section.hm-sec` له عنوان `.hm-h` (ما عدا «عادات اليوم»)، «المراجعة» في الأسبوع، والبطاقات اللي أول عنصر فيها عنوان
   (h2/h3 أو صف فيه h3) في تبويبات: الأسبوع، التخطيط، العادات. بطاقات العادات والإدخال والنماذج مش بتتطوي. */
(function () {
  var KEY = 'hm_fold_o', CARD_TABS = { week: 1, plan: 1, habits: 1 };
  var DEFCLOSED = { 'rev': 1 };   /* أقسام مطوية افتراضيًا (المراجعة بس). القيمة 1 = اتفتحت يدويًا، -1 = اتطوت يدويًا */
  function isOpen(o, k) { var v = o[k]; return v === -1 ? false : (v ? true : !DEFCLOSED[k]); }
  function ld() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function sv(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { } }
  function clean(t) { return String(t || '').replace(/[▾▴'"\;()]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40); }
  function curTab() { try { return tab; } catch (e) { return ''; } }
  function inForm(h) { return !!h.querySelector('input,select,textarea'); }
  function list() {                                   /* [{k,h,b:[عناصر المحتوى]}] */
    var v = document.getElementById('v'), out = [], seen = {};
    if (!v) return out;
    function add(k, h, b) { if (!k || k === 'h:' || !b.length || seen[k + '#' + out.length]) return; var n = 0; out.forEach(function (o) { if (o.h === h) n++; }); if (n) return; out.push({ k: k, h: h, b: b }); }
    [].forEach.call(v.querySelectorAll('section.hm-sec'), function (s) {
      var h = null, i;
      for (i = 0; i < s.children.length; i++) if (s.children[i].classList.contains('hm-h')) { h = s.children[i]; break; }
      if (!h) return;
      var own = h.getAttribute('data-hm-click') || '';
      if (own && !/^hmFold\(/.test(own)) return;
      if (inForm(h) || s.id === 'td-habits') return;
      add(s.id === 'td-coach' ? 'coach' : (s.id ? s.id : 'h:' + clean(h.textContent)), h, [].filter.call(s.children, function (c) { return c !== h; }));
    });
    var r = [].filter.call(v.children, function (c) { return c.tagName === 'H2' && /^\s*(المراجعة|Review)\s*$/i.test(c.textContent.replace(/[▾▴]/g, '')); })[0];
    if (r && r.nextElementSibling) add('rev', r, [r.nextElementSibling]);
    [].forEach.call(v.querySelectorAll('section.an2-s'), function (s) {
      var h = s.firstElementChild; if (!h || !h.classList.contains('an2-h') || inForm(h) || !s.id) return;
      var own = h.getAttribute('data-hm-click') || ''; if (own && !/^hmFold\(/.test(own)) return;
      add(s.id, h, [].filter.call(s.children, function (c) { return c !== h; }));
    });
    if (CARD_TABS[curTab()]) [].forEach.call(v.children, function (h2) {
      if (h2.tagName !== 'H2' || h2.id === 'x' || !h2.nextElementSibling || h2.querySelector('input,select,textarea')) return;
      var nx = h2.nextElementSibling; if (nx.tagName === 'H2' || /^\s*(المراجعة|Review)\s*$/i.test(h2.textContent.replace(/[▾▴]/g, ''))) return;
      var own = h2.getAttribute('data-hm-click') || ''; if (own && !/^hmFold\(/.test(own)) return;
      add(curTab() + ':h2:' + clean(h2.textContent), h2, [nx]);
    });
    var t = curTab(), pOpen = false; try { pOpen = !!(window.__hmPlan && window.__hmPlan.state.open); } catch (e) { }
    if (CARD_TABS[t] && !pOpen) {
      [].forEach.call(v.querySelectorAll('.card'), function (c) {
        if (c.closest('.card') !== c || c.closest('section.hm-sec') || c.closest('details') || c.closest('#hm-p2more')) return;
        if (/\b(td-card|nx|p1|hm-pl-it)\b/.test(c.className)) return;
        var f = c.firstElementChild; if (!f || c.children.length < 2) return;
        var h = null; if (/^H[23]$/.test(f.tagName)) h = f; else if (f.querySelector && f.firstElementChild && /^H[23]$/.test(f.firstElementChild.tagName) && f.children.length <= 3) h = f;
        if (!h || inForm(h)) return;
        var own = h.getAttribute('data-hm-click') || ''; if (own && !/^hmFold\(/.test(own)) return;
        add(t + ':' + (c.id || clean(h.textContent)), h, [].filter.call(c.children, function (x) { return x !== h; }));
      });
    }
    return out;
  }
  function paint(it, st) {
    var h = it.h, open = isOpen(st, it.k), c = h.querySelector('.hm-fc');
    if (!h.getAttribute('data-hm-click')) {
      h.setAttribute('data-hm-click', "hmFold('" + it.k.replace(/'/g, '') + "')");
      h.setAttribute('role', 'button'); h.tabIndex = 0; h.style.cursor = 'pointer';
    }
    if (!c) { c = document.createElement('small'); c.className = 'hm-fc'; c.setAttribute('aria-hidden', 'true'); c.style.cssText = 'margin-inline-start:8px;opacity:.7'; h.appendChild(c); }
    c.textContent = open ? '▴' : '▾';
    h.setAttribute('aria-expanded', open ? 'true' : 'false');
    it.b.forEach(function (e) { e.style.display = open ? '' : 'none'; });
  }
  function all() { try { var st = ld(); list().forEach(function (it) { paint(it, st); }); } catch (e) { console.error('fold', e); } }
  window.hmFold = function (k) {
    var o = ld(), cur = isOpen(o, k); if (cur) { if (DEFCLOSED[k]) delete o[k]; else o[k] = -1; } else { if (DEFCLOSED[k]) o[k] = 1; else delete o[k]; } sv(o);
    list().forEach(function (it) { if (it.k === k) paint(it, o); });
  };
  var _s = window.hmScr;  /* التنقّل لقسم (أزرار نظرة عامة/العادات…) بيفتحه الأول */
  window.hmScr = function (id) { try { var o = ld(); if (id && !isOpen(o, id) && list().some(function (it) { return it.k === id; })) { if (DEFCLOSED[id]) o[id] = 1; else delete o[id]; sv(o); all(); } } catch (e) { } return typeof _s === 'function' ? _s.apply(this, arguments) : undefined; };
  var _h = window.hab;
  window.hab = function () { var r = typeof _h === 'function' ? _h.apply(this, arguments) : undefined; all(); return r; };
  var _r = window.render;
  if (typeof _r === 'function') { render = function () { var r = _r.apply(this, arguments); all(); setTimeout(all, 350); return r; }; window.render = render; }
  try { var v0 = document.getElementById('v'), q = 0; if (v0) new MutationObserver(function () { if (q) return; q = 1; requestAnimationFrame(function () { q = 0; all(); }); }).observe(v0, { childList: true }); } catch (e) { }
  document.addEventListener('keydown', function (e) {
    if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.getAttribute && /^hmFold\(/.test(e.target.getAttribute('data-hm-click') || '')) { e.preventDefault(); e.target.click(); }
  });
  window.__hmFold = { paint: all, list: list };
})();
