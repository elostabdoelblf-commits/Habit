/* أقسام قابلة للطي: أي قسم `section.hm-sec` له عنوان `.hm-h` (بدون أزرار/حقول جواه) + «المراجعة» في الأسبوع.
   الضغط على العنوان يطوي/يفتح، والحالة محفوظة على الجهاز (hm_fold). الافتراضي: مفتوح. */
(function () {
  var KEY = 'hm_fold';
  function ld() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function sv(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  function clean(t) { return String(t || '').replace(/[▾▴'"\;()]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40); }
  function list() {                                   /* [{k,h,b:[عناصر المحتوى]}] */
    var v = document.getElementById('v'), out = [];
    if (!v) return out;
    [].forEach.call(v.querySelectorAll('section.hm-sec'), function (s) {
      var h = null, i;
      for (i = 0; i < s.children.length; i++) if (s.children[i].classList.contains('hm-h')) { h = s.children[i]; break; }
      if (!h) return;
      var own = h.getAttribute('data-hm-click') || '';
      if (own && !/^hmFold\(/.test(own)) return;
      if (h.querySelector('button,a,input,select,textarea')) return;
      if (s.id === 'td-habits') return;
      var k = s.id === 'td-coach' ? 'coach' : (s.id ? s.id : 'h:' + clean(h.textContent));
      if (!k || k === 'h:') return;
      out.push({ k: k, h: h, b: [].filter.call(s.children, function (c) { return c !== h; }) });
    });
    var r = [].filter.call(v.children, function (c) { return c.tagName === 'H2' && /^\s*(المراجعة|Review)\s*$/i.test(c.textContent.replace(/[▾▴]/g, '')); })[0];
    if (r && r.nextElementSibling) out.push({ k: 'rev', h: r, b: [r.nextElementSibling] });
    return out;
  }
  function paint(it, st) {
    var h = it.h, closed = !!st[it.k], c = h.querySelector('.hm-fc');
    if (!h.getAttribute('data-hm-click')) {
      h.setAttribute('data-hm-click', "hmFold('" + it.k + "')");
      h.setAttribute('role', 'button'); h.tabIndex = 0; h.style.cursor = 'pointer';
    }
    if (!c) { c = document.createElement('small'); c.className = 'hm-fc'; c.setAttribute('aria-hidden', 'true'); c.style.cssText = 'margin-inline-start:8px;opacity:.7'; h.appendChild(c); }
    c.textContent = closed ? '▾' : '▴';
    h.setAttribute('aria-expanded', closed ? 'false' : 'true');
    it.b.forEach(function (e) { e.style.display = closed ? 'none' : ''; });
  }
  function all() { try { var st = ld(); list().forEach(function (it) { paint(it, st); }); } catch (e) { console.error('fold', e); } }
  window.hmFold = function (k) {
    var o = ld(); o[k] = o[k] ? 0 : 1; if (!o[k]) delete o[k]; sv(o);
    var st = o; list().forEach(function (it) { if (it.k === k) paint(it, st); });
  };
  var _h = window.hab;
  window.hab = function () { var r = typeof _h === 'function' ? _h.apply(this, arguments) : undefined; all(); return r; };
  document.addEventListener('keydown', function (e) {
    if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.getAttribute && /^hmFold\(/.test(e.target.getAttribute('data-hm-click') || '')) { e.preventDefault(); e.target.click(); }
  });
  window.__hmFold = { paint: all, list: list };
})();
