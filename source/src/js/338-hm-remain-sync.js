/* hm-remain-sync: نافذة «⏳ باقي N عادات» بتتحدّث لما تلغي تسجيل عادة (قبل كده كانت بتفضل بالقايمة القديمة فالعادة اللي شلت تسجيلها ما بترجعش فيها). */
(function () {
  'use strict';
  if (window.__hmRmSync) return; window.__hmRmSync = 1;
  var _r = window.render; if (typeof _r !== 'function') return;
  window.render = render = function () {
    var r = _r.apply(this, arguments);
    try { var o = document.getElementById('rm'); if (o && o.style.display !== 'none' && typeof showRemain === 'function') showRemain(); } catch (e) { }
    return r;
  };
})();
