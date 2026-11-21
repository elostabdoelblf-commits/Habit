/* أقسام قابلة للطي: «AI MENTALITY COACH» في اليوم + «المراجعة» في التحليل. الحالة محفوظة على الجهاز (hm_fold). */
(function () {
  var KEY = 'hm_fold';
  function ld() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function sv(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  function pair(id) {                                   /* [العنوان, المحتوى] */
    var v = document.getElementById('v'); if (!v) return null;
    if (id === 'coach') {
      var s = v.querySelector('#td-coach'); if (!s) return null;
      return [s.querySelector('.hm-h'), s.querySelector('.hm-box')];
    }
    if (id === 'rev') {
      var h = [].slice.call(v.children).filter(function (c) { return c.tagName === 'H2' && /^\s*(المراجعة|Review)\s*$/i.test(c.textContent.replace(/[▾▴]/g, '')); })[0];
      return h ? [h, h.nextElementSibling] : null;
    }
    return null;
  }
  function paint(id) {
    var p = pair(id); if (!p || !p[0] || !p[1]) return;
    var closed = !!ld()[id], h = p[0], c = h.querySelector('.hm-fc');
    if (!h.getAttribute('data-hm-click')) {
      h.setAttribute('data-hm-click', "hmFold('" + id + "')");
      h.setAttribute('role', 'button'); h.tabIndex = 0; h.style.cursor = 'pointer';
    }
    if (!c) { c = document.createElement('small'); c.className = 'hm-fc'; c.setAttribute('aria-hidden', 'true'); c.style.cssText = 'margin-inline-start:8px;opacity:.7'; (h.querySelector('span') ? h : h).appendChild(c); }
    c.textContent = closed ? '▾' : '▴';
    h.setAttribute('aria-expanded', closed ? 'false' : 'true');
    p[1].style.display = closed ? 'none' : '';
  }
  window.hmFold = function (id) { var o = ld(); o[id] = o[id] ? 0 : 1; sv(o); paint(id); };
  function all() { try { paint('coach'); paint('rev'); } catch (e) { console.error('fold', e); } }
  var _h = window.hab;
  window.hab = function () { var r = typeof _h === 'function' ? _h.apply(this, arguments) : undefined; all(); return r; };
  document.addEventListener('keydown', function (e) {
    if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.getAttribute && /^hmFold\(/.test(e.target.getAttribute('data-hm-click') || '')) { e.preventDefault(); e.target.click(); }
  });
  window.__hmFold = { paint: all };
})();
