/* hm-bkhealth: تنبيه «نسختك على الجهاز بس». بيتابع آخر نسخة خارج الجهاز (تصدير JSON، تصدير مشفّر، أو مزامنة سحابية ناجحة)
   ولو عدّى 7 أيام (أو مفيش نسخة أصلًا وعندك بيانات من 3 أيام+) بيظهر كارت في شاشة اليوم بزر تصدير مشفّر.
   التواريخ بتتخزّن في مفاتيح منفصلة (مش جوّه S) عشان تسجيلها ما يشغّلش مزامنة جديدة. */
(function () {
  var KE = 'hm_lbE', KC = 'hm_lbC', KO = 'hm_bkn_off';
  function tr(a, b) { var L = 'ar'; try { L = LGR(); } catch (x) { } return L === 'ar' ? a : (L === 'en' ? b : ((window.HM_NT && HM_NT[L] && HM_NT[L][b]) || b)); }
  function gs(k) { try { return localStorage.getItem(k) || ''; } catch (x) { return ''; } }
  function ss(k, v) { try { localStorage.setItem(k, v); } catch (x) { } }
  var D = /^\d{4}-\d{2}-\d{2}$/;
  function mark(kind) { ss(kind === 'cloud' ? KC : KE, T); }
  window.__hmSyncOk = function () { mark('cloud'); };           /* بتتنادى من hm-sync.js بعد كل مزامنة ناجحة */
  function last() {
    var c = [(S.set || {}).lb, gs(KE), gs(KC)].filter(function (x) { return typeof x === 'string' && D.test(x); }).sort();
    return c.length ? c[c.length - 1] : '';
  }
  function dataAge() {                                           /* عمر البيانات بالأيام (من أقدم عادة/سجل) */
    var f = T; (S.habits || []).forEach(function (h) { if (h && D.test(h.created || '') && h.created < f) f = h.created; });
    Object.keys(S.logs || {}).forEach(function (d) { if (D.test(d) && d < f) f = d; });
    return Math.round((new Date(T) - new Date(f)) / 864e5);
  }
  function stale() {
    var l = last(); if (l) { var d = Math.round((new Date(T) - new Date(l)) / 864e5); return d >= 7 ? { days: d } : null; }
    return dataAge() >= 3 ? { days: null } : null;
  }
  function card(s) {
    var msg = s.days == null ? tr('بياناتك على الجهاز ده بس، ومفيش نسخة خارجه.', 'Your data lives only on this device — no copy elsewhere.') : tr('آخر نسخة خارج الجهاز من ' + s.days + ' يوم.', 'Last off-device copy was ' + s.days + ' days ago.');
    return '<section class="hm-sec" id="hm-bkn-sec"><div class="hm-h"><span>🛟 ' + tr('احمِ بياناتك', 'Protect your data') + '</span></div>'
      + '<div class="hm-box" id="hm-bkn-card" role="status"><div>' + msg + '</div><div class="mut" style="margin-top:4px">' + tr('لو الجهاز اتفقد أو التطبيق اتمسح، السجل اليومي بيروح معاه. صدّر نسخة مشفّرة واحفظها برّه.', 'If the device is lost or the app is cleared, the local history goes with it. Export an encrypted copy and keep it elsewhere.') + '</div>'
      + '<div class="row" style="gap:8px;margin-top:8px"><button class="btn" data-hm-click="hmBkExport()">🔒 ' + tr('صدّر نسخة مشفّرة', 'Export encrypted copy') + '</button><button class="btn ghost" data-hm-click="hmBkLater()">' + tr('لاحقًا', 'Later') + '</button></div></div></section>';
  }
  window.hmBkExport = function () { if (typeof window.hmSecureBackup === 'function') window.hmSecureBackup(); else if (typeof window.bkX === 'function') window.bkX(); };
  window.hmBkLater = function () { ss(KO, addD(T, 3)); var o = document.getElementById('hm-bkn-sec'); if (o) o.remove(); };
  function mount() {
    var v = document.getElementById('v'); if (!v) return;
    var old = v.querySelector('#hm-bkn-sec'); if (old) old.remove();
    if (tab !== 'today' || date !== T) return;
    if (gs(KO) > T) return;
    var s = stale(); if (!s) return;
    var a = v.querySelector('#hm-rs-sec') || v.querySelector('#hm-load-sec') || v.querySelector('#td-sum') || v.querySelector('#td-habits');
    if (a) a.after(document.createRange().createContextualFragment(card(s))); /* نص ثابت + أرقام فقط */
  }
  /* تسجيل التصدير المشفّر الناجح: HMCore بيتحمّل من ملف تاني، فنلفّ export أول ما يتوفر */
  var tries = 0; (function wrap() {
    try {
      var b = window.HMCore && HMCore.backup;
      if (b && typeof b.export === 'function' && !b.export.__bk) { var o = b.export; b.export = function () { return o.apply(this, arguments).then(function (r) { mark('enc'); try { var x = document.getElementById('hm-bkn-sec'); if (x) x.remove(); } catch (e) { } return r; }); }; b.export.__bk = 1; return; }
    } catch (x) { }
    if (++tries < 20) setTimeout(wrap, 1000);
  })();
  var oh = window.hm;
  if (typeof oh === 'function') window.hm = function () { var r = oh.apply(this, arguments); try { mount(); } catch (x) { } return r; };
  window.__hmBk = { last: last, stale: stale, mark: mark, mount: mount };
})();
