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
  /* عدّاد + كمية: ضغطة +/− على العدّاد تحدّث قيمة الكمية بالتناسب */
  var _pd = window.pd || (typeof pd === 'function' ? pd : null);
  if (_pd) {
    var pw = function (id, dx) {
      var r = _pd.apply(this, arguments);
      try {
        var h = hb(id), f = (ver(h, date) || {}).freq || {};
        if (h && h.q && f.t === 'perday' && h.q.m !== 'max' && window.__hmQ && h.q.t > 0) {
          var c = (lg(date, id) || {}).c || 0, v = c >= f.n ? h.q.t : Math.round(c * h.q.t / f.n * 100) / 100;
          window.__hmQ.set(date, id, v); save(); render();
        }
      } catch (x) { }
      return r;
    };
    pd = pw; window.pd = pw;
  }
  /* «✓ تم» على كارت عادة عدّادية: تكمّل الهدف مباشرة (بدل منتقي المستويات اللي كان بيكتب l:2 من غير العدّاد) */
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest && e.target.closest('.td-card[data-id] .cz-ok'); if (!b) return;
    var id = b.closest('.td-card').getAttribute('data-id'), h; try { h = hb(id); } catch (x) { return; }
    if (!h || !(pdN(id) > 0)) return;
    if (h.q && ((h.q.m === 'max') || !window.__hmQ)) return;
    e.stopImmediatePropagation(); e.preventDefault();
    if (h.q) { try { window.__hmQ.set(date, id, h.q.t); } catch (x) { } }
    w(id, 2);
  }, true);
})();
