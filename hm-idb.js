/* HABIT MENTALITY — hm-idb.js (v1) — مرآة IndexedDB لكل المستخدمين (بما فيهم الزائر _anon)
   بيكمّل المرآة الموجودة في index.html (اللي بتتخطى _anon وبتسترجع بس لو المفتاح مفقود).
   - كل حفظ للحالة الرئيسية بيتنسخ في IndexedDB (مساحة أكبر بكثير من localStorage)
   - لو localStorage امتلأ أو اتلف أو بقى أقدم من IndexedDB: يرجّع من IndexedDB ويعيد التحميل مرة واحدة
   - لازم يتحمّل بعد hm-foundation.js. أي فشل = يسكت والتطبيق يكمل زي الأول. */
(function () {
  'use strict';
  if (window.HMIDB || !window.indexedDB || !window.HMF) return;
  var KEY_RE = /^pdos_v1(_.*)?$/, TS = 'hmf_ls_t_', GUARD = 'hmf_idb_reload';
  var LS = window.localStorage, rawSet = Storage.prototype.setItem, rawGet = Storage.prototype.getItem;
  var timers = {};

  function open() {
    return new Promise(function (ok, no) {
      var r = indexedDB.open('hmf_idb', 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('state'); };
      r.onsuccess = function () { ok(r.result); };
      r.onerror = function () { no(r.error); };
    });
  }
  function put(k, text) {
    return open().then(function (d) {
      return new Promise(function (ok) {
        var tx = d.transaction('state', 'readwrite');
        tx.objectStore('state').put({ v: text, t: Date.now() }, k);
        tx.oncomplete = function () { ok(true); }; tx.onerror = tx.onabort = function () { ok(false); };
      });
    }).catch(function () { return false; });
  }
  function get(k) {
    return open().then(function (d) {
      return new Promise(function (ok) {
        var r = d.transaction('state').objectStore('state').get(k);
        r.onsuccess = function () { ok(r.result || null); }; r.onerror = function () { ok(null); };
      });
    }).catch(function () { return null; });
  }
  function ok(text) { try { var o = JSON.parse(text); return !!o && Array.isArray(o.habits) && !!o.logs; } catch (e) { return false; } }

  /* كل حفظ: اكتب في IndexedDB (مؤجّل 2 ثانية) حتى لو localStorage رفض الكتابة */
  Storage.prototype.setItem = function (k, v) {
    var failed = false, r;
    try { r = rawSet.apply(this, arguments); } catch (e) { failed = true; if (this === LS && KEY_RE.test(k)) { try { HMF.log('quota', 'localStorage full', k); } catch (x) {} } else throw e; }
    try {
      if (this === LS && KEY_RE.test(k)) {
        if (!failed) { try { rawSet.call(LS, TS + k, String(Date.now())); } catch (x) {} }
        clearTimeout(timers[k]);
        timers[k] = setTimeout(function () { if (ok(v)) put(k, v); }, 2000);
        if (failed) throw new Error('QuotaExceededError');   // نفس السلوك القديم: التطبيق يعرض تحذيره
      }
    } catch (e) { if (failed) throw e; }
    return r;
  };
  addEventListener('pagehide', function () { try { for (var k in timers) { clearTimeout(timers[k]); var t = rawGet.call(LS, k); if (t && ok(t)) put(k, t); } } catch (e) {} });

  /* عند الفتح: قارن وارجع من IndexedDB لو لزم */
  function check() {
    var keys = []; try { for (var i = 0; i < LS.length; i++) if (KEY_RE.test(LS.key(i))) keys.push(LS.key(i)); } catch (e) {}
    if (!keys.length) keys.push('pdos_v1_anon');
    keys.forEach(function (k) {
      get(k).then(function (rec) {
        var cur = rawGet.call(LS, k);
        if (!rec || !ok(rec.v)) { if (cur && ok(cur)) put(k, cur); return; }       // أول مرآة
        var lt = +rawGet.call(LS, TS + k) || 0, bad = !cur || !ok(cur);
        var stale = rec.t > lt + 5000 && rec.v !== cur;
        if ((bad || stale) && !sessionStorage.getItem(GUARD)) {
          try { sessionStorage.setItem(GUARD, '1'); } catch (e) {}
          HMF.log('idb-restore', k, bad ? 'corrupt/missing' : 'stale');
          try { rawSet.call(LS, k, rec.v); rawSet.call(LS, TS + k, String(rec.t)); location.reload(); } catch (e) { HMF.log('idb-restore-fail', e.message, k); }
        }
      });
    });
  }
  window.HMIDB = { get: get, put: put };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(check, 1500); });
  else setTimeout(check, 1500);
})();
