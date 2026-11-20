/* hm-act: أفعال صغيرة بدل handlers inline (data-hm-click="hmEd('new');render()").
   معرّفة في النطاق العام فبتشوف نفس المتغيّرات اللي كانت الـ inline handlers بتعدّلها. بدون eval. */
(function () {
  /* تعيين متغيّرات الحالة العامة (let) — دوال باسم ثابت بدون علامات تنصيص عشان تنفع داخل أي سلسلة JS */
  window.hmTab = function (v) { tab = v; };
  window.hmEd = function (v) { ed = v; };
  window.hmNe = function (v) { ne = v; };
  window.hmNq = function (v) { nq = v; };
  window.hmPer = function (v) { per = v; };
  window.hmAnc = function (v) { anc = v; };
  window.hmDate = function (v) { date = v; };
  /* wk=addD(wk,n) / wk=wStart(T) */
  window.hmWk = function (n) { wk = n === undefined ? wStart(T) : addD(wk, n); };
  /* دوال معرّفة بـ let/const فمش على window: نعمل لها واجهة ثابتة بتنادي الدالة الحية (بتشوف إعادة التعريف) */
  window.hmBk = function () { bk = JSON.stringify(S); };
  window.hmDelExp = function (i) { S.exps.splice(i, 1); };
  window.hmDelLearn = function (i) { S.cLearn.splice(i, 1); };
  window.hmChatClear = function () { S.chat = []; save(); };
  var L = {
    rset: function () { return rset.apply(this, arguments); },
    dset: function () { return dset.apply(this, arguments); },
    fld: function () { return fld.apply(this, arguments); },
    tg: function () { return tg.apply(this, arguments); },
    td: function () { return td.apply(this, arguments); },
    aiDay: function () { return aiDay.apply(this, arguments); },
    aiPer: function () { return aiPer.apply(this, arguments); },
    npin: function () { return npin.apply(this, arguments); },
    wv: function () { return wv.apply(this, arguments); },
    save: function () { return save.apply(this, arguments); }
  };
  Object.keys(L).forEach(function (n) { if (typeof window[n] !== 'function') window[n] = L[n]; });
})();
