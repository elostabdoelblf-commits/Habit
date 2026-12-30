/* hm-counter-fix: تسجيل العادات العدّادية (زي «اشرب 8 أكواب ماء»).
   المشكلة: زرار «✓ تم» / lvl(id,2) كان بيكتب l:2 من غير العدّاد c، فالعادة تفضل «لم تكتمل» وأي ضغطة تانية بتشيل التسجيل
   (لو c أقل من الهدف). الحل: على العادة العدّادية «تم» = إكمال الهدف (c=n). لا بيغيّر عادات تانية ولا بيانات قديمة غير اللي بتضغط عليها. */
(function () {
  'use strict';
  if (window.__hmCntFix) return; window.__hmCntFix = 1;
  var _l = window.lvl || (typeof lvl === 'function' ? lvl : null); if (!_l) return;
  function pdN(id) { try { var f = (ver(hb(id), date) || {}).freq || {}; return f.t === 'perday' ? (f.n || 1) : 0; } catch (e) { return 0; } }
  var w = function (id, l) {
    var n = pdN(id);
    if (!(n > 0) || !(l > 0)) return _l.apply(this, arguments);
    var o = lg(date, id) || {};
    if (o.l > 0 && (o.c || 0) < n) { put(date, id, { c: n, l: 2 }); try { save(); render(); } catch (e) { } return; } /* تسجيل عالق قديم: كمّله بدل ما يتشال */
    var r = _l.apply(this, arguments);
    try { var o2 = lg(date, id); if (o2 && o2.l > 0 && (o2.c || 0) < n) { put(date, id, { c: n, l: 2 }); render(); } } catch (e) { }
    return r;
  };
  lvl = w; window.lvl = w;
  /* «✓ تم» على كارت عادة عدّادية: تكمّل الهدف مباشرة (بدل منتقي المستويات اللي كان بيكتب l:2 من غير العدّاد) */
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest && e.target.closest('.td-card[data-id] .cz-ok'); if (!b) return;
    var id = b.closest('.td-card').getAttribute('data-id'), h; try { h = hb(id); } catch (x) { return; }
    if (!h || h.q || !(pdN(id) > 0)) return;
    e.stopImmediatePropagation(); e.preventDefault(); w(id, 2);
  }, true);
})();
