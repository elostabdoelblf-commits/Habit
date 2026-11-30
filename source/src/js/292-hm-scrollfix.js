/* hm-scrollfix: تثبيت الشاشة — أي إعادة رسم (render) في نفس الصفحة بترجّع مكان التمرير لو اتحرّك لوحده
   (محتوى اتضاف/اتغيّر بعد الرسم)، و focus() ما بيسحبش الصفحة لو العنصر ظاهر أصلاً.
   بيتوقف فورًا لو المستخدم بيلمس/بيمرّر، أو لو كود تاني عمل scrollTo لمكان مختلف عن قصد (زي «رجوع لليوم» scrollTo(0,0)). */
(function () {
  'use strict';
  var os = window.scrollTo.bind(window), lastUser = 0, pend = null;
  ['touchstart', 'touchmove', 'wheel', 'pointerdown', 'keydown'].forEach(function (e) { addEventListener(e, function () { lastUser = Date.now(); pend = null; }, { passive: true, capture: true }); });
  window.scrollTo = function (a, b) {
    var y = (a && typeof a === 'object') ? a.top : b;
    if (pend && Math.abs((+y || 0) - pend.y) > 2) pend = null;
    return os.apply(window, arguments);
  };
  function key() { var k = ''; try { k = tab + '|' + (typeof ed !== 'undefined' ? ed : '') + '|' + (window.__setSec || '') + '|' + (typeof date !== 'undefined' ? date : ''); } catch (e) { } return k; }
  var R = window.render; if (typeof R !== 'function') return;
  render = function () {
    var k0 = key(), y = window.scrollY || 0, r = R.apply(this, arguments);
    if (y > 2 && key() === k0) {
      var me = pend = { y: y };
      [0, 60, 160, 360, 800].forEach(function (ms) {
        setTimeout(function () {
          if (pend !== me) return;
          if (Date.now() - lastUser < 250) { pend = null; return; }
          if (Math.abs((window.scrollY || 0) - y) > 2 && document.documentElement.scrollHeight >= y + innerHeight * 0.5) os(0, y);
        }, ms);
      });
    }
    return r;
  };
  window.render = render;
  var F = HTMLElement.prototype.focus;
  HTMLElement.prototype.focus = function (o) {
    try { if (!o || o.preventScroll === undefined) { var r = this.getBoundingClientRect(); if (r.height > 0 && r.top >= 0 && r.bottom <= innerHeight) o = Object.assign({}, o, { preventScroll: true }); } } catch (e) { }
    return F.call(this, o);
  };
  window.__hmScrollFix = { pending: function () { return !!pend; } };
})();
