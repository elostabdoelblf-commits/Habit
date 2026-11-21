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
  /* ---- أفعال بديلة لـ inline handlers (نفس السلوك الحرفي) ---- */
  var BADK = /^(?:__proto__|constructor|prototype)$/;
  window.hmSetS = function (path, v) {                            /* S.a.b[i].c = v */
    var ks = String(path).split('.'), o = S, i;
    for (i = 0; i < ks.length - 1; i++) { if (BADK.test(ks[i])) return; if (o[ks[i]] == null) o[ks[i]] = {}; o = o[ks[i]]; }
    if (!BADK.test(ks[ks.length - 1])) o[ks[ks.length - 1]] = v;
  };
  window.hmPm = function (k, v, d) { if (BADK.test(k)) return; S.pm = S.pm || {}; S.pm[k] = +v || d; };   /* S.pm.k=+this.value||d */
  window.hmIo = function (k, v) { (window._io = window._io || {})[k] = v; };
  window.hmWinSet = function (k, v) { if (/^__(sd|rd|hmProO)$/.test(k)) window[k] = v; };
  window.hmHideEl = function (el) { el.style.display = 'none'; };
  window.hmEnter = function (ev, fn) { if (ev && ev.key === 'Enter' && typeof window[fn] === 'function') window[fn](); };
  window.hmDz = function (ev, el, on) { if (on) ev.preventDefault(); el.classList.toggle('nx-dz', !!on); };
  window.hmDrop = function (ev, el) { ev.preventDefault(); el.classList.remove('nx-dz'); window.nxAdd({ files: ev.dataTransfer.files, value: '' }); };
  window.hmPD = function (ev) { if (ev && ev.preventDefault) ev.preventDefault(); };
  window.hmStop = function (ev) { if (ev && ev.stopPropagation) ev.stopPropagation(); };
  window.hmPh = function (v) { P.h = v; };
  window.hmPer = function (v) { per = v; };
  window.hmAncT = function () { anc = T; };
  window.hmNxT = function (v) { nxD().t = v; };
  window.hmSdnTgl = function () { S.sdn = S.sdn || {}; S.sdn[date] = S.sdn[date] ? 0 : 1; };
  window.hmRemAllTgl = function () { window.__hmRemAll = !window.__hmRemAll; };
  window.hmIoInc = function () { S.io = (S.io || 0) + 1; };
  window.hmCoachReset = function () { S.cProf = ''; S.cSum = ''; S.cGaps = []; S.cAsked = []; };
  window.hmLearnClr = function () { S.cLearn = []; };
  window.hmDelHab = function (id) { if (confirm('حذف العادة؟')) { S.habits = S.habits.filter(function (x) { return x.id !== id; }); save(); render(); } };
  window.hmNco = function (c, el) { nco = c; document.querySelectorAll('.dot').forEach(function (d) { d.classList.toggle('on', d === el); }); };
  window.hmArSc = function (k, on) { arS(k, on ? 1 : 0); };
  window.hmIxLib = function () { ix.lib(document.getElementById('ixQ').value); };
  /* DOM */
  window.hmPrevLbl = function (el, pre, suf) { el.previousElementSibling.textContent = pre + el.value + suf; };
  window.hmNextVal = function (el) { el.nextElementSibling.textContent = el.value; };
  window.hmHide2 = function (el) { el.parentNode.parentNode.style.display = 'none'; };
  window.hmClk = function (id) { document.getElementById(id).click(); };
  window.hmRm = function (id) { document.getElementById(id).remove(); };
  window.hmClrVal = function (id) { var a = document.getElementById(id); if (a) a.value = ''; };
  window.hmShowIf = function (id, v, x) { document.getElementById(id).style.display = v === x ? 'block' : 'none'; };
  window.hmFric = function (v) { document.getElementById('hb_frv').textContent = v; var f = document.getElementById('f_fric'); if (f) f.value = v; };
  window.hmScr = function (id, behavior, block) { var o = { block: block }; if (behavior) o.behavior = behavior; document.getElementById(id).scrollIntoView(o); };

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
