/* HABIT MENTALITY — hm-core.js (v2)
   1) خزنة آمنة (Android Keystore) للأسرار: مفاتيح الـ AI (pdos_ak, pdos_ai2) وكلمة سر المزامنة وجلسة Supabase (hm_sync_pass, hm_sb_session) — متوافقة مع القراءة المتزامنة الحالية
   2) فتح القفل بالبصمة (البصمة بديل للرمز، والرمز يفضل شغال)
   3) نسخ احتياطي مشفّر AES-GCM (HMCore.backup + نافذة hmSecureBackup)
   الإضافات المطلوبة: npm i capacitor-secure-storage-plugin @capgo/capacitor-native-biometric
   لو الإضافات مش موجودة: التطبيق بيشتغل زي الأول بالظبط (المفاتيح تفضل في localStorage). */
(function () {
  'use strict';
  if (window.HMCore) return;
  var SECRET = ['pdos_ak', 'pdos_ai2', 'hm_sync_pass', 'hm_sb_session'], FLAG = 'hm_vault_v1', BIO = 'hm_bio_v1';
  var NOBACKUP = SECRET.concat(['hm_lock_v1', 'hm_lock_f', FLAG, BIO]);
  var LS = Storage.prototype, rawGet = LS.getItem, rawSet = LS.setItem, rawRm = LS.removeItem, rawClear = LS.clear;
  var LSO = null; try { LSO = window.localStorage; } catch (e) {}
  function isLS(o) { return o === LSO; }
  function isSecret(k) { return SECRET.indexOf(k) >= 0; }
  function noop() {}
  function nat() { try { var c = window.Capacitor; return !!(c && c.isNativePlatform && c.isNativePlatform()); } catch (e) { return false; } }
  function plug(n) { try { var c = window.Capacitor; return (c.Plugins && c.Plugins[n]) || c.registerPlugin(n); } catch (e) { return null; } }
  function toast(m) { try { window.toast(m); } catch (e) {} }
  function rerender() { try { if (typeof window.render === 'function') window.render(); } catch (e) {} }

  /* ---------- 1) الخزنة ---------- */
  var cache = {}, deleted = {}, state = 'off';           // off | probing | on
  function P() { var p = plug('SecureStoragePlugin'); return p && typeof p.set === 'function' && typeof p.get === 'function' && typeof p.remove === 'function' ? p : null; }
  function ksSet(k, v) {
    var p = P(); if (!p) { rawSet.call(window.localStorage, k, v); return Promise.resolve(); }
    return p.set({ key: k, value: v }).catch(function () { rawSet.call(window.localStorage, k, v); });   // لو فشل، ما نضيّعش المفتاح
  }
  LS.getItem = function (k) {
    if (isLS(this) && isSecret(k) && Object.prototype.hasOwnProperty.call(cache, k)) return cache[k];
    return rawGet.call(this, k);
  };
  LS.setItem = function (k, v) {
    if (isLS(this) && isSecret(k)) {
      v = String(v); cache[k] = v; delete deleted[k];
      if (state === 'on') { ksSet(k, v); return; }
    }
    return rawSet.call(this, k, v);
  };
  LS.removeItem = function (k) {
    if (isLS(this) && isSecret(k)) {
      delete cache[k];
      if (state === 'on') { var p = P(); if (p) p.remove({ key: k }).catch(noop); } else deleted[k] = 1;
    }
    return rawRm.call(this, k);
  };
  LS.clear = function () {
    if (isLS(this)) SECRET.forEach(function (k) { LS.removeItem.call(window.localStorage, k); });
    return rawClear.call(this);
  };

  function vaultInit() {
    if (!nat()) return;
    var ls = window.localStorage;
    SECRET.forEach(function (k) { var v = rawGet.call(ls, k); if (v !== null) cache[k] = v; });   // قراءة فورية للقيم القديمة
    var p = P(); if (!p) return;
    state = 'probing';
    p.set({ key: 'hm_probe', value: '1' }).then(function () { return p.get({ key: 'hm_probe' }); }).then(function (r) {
      if (!r || r.value !== '1') throw new Error('probe');
      return settle(p);
    }).catch(function () { state = 'off'; });
  }
  function settle(p) {
    var ls = window.localStorage, migrated = rawGet.call(ls, FLAG) === '1', gained = false, tasks = SECRET.map(function (k) {
      return p.get({ key: k }).then(function (r) { return r && typeof r.value === 'string' ? r.value : null; }, function () { return null; }).then(function (ks) {
        var raw = rawGet.call(ls, k);
        if (deleted[k]) { delete cache[k]; return ks !== null ? p.remove({ key: k }).catch(noop) : null; }
        if (raw !== null && !(migrated && ks !== null)) {            // الخام يكسب لو ده أول ترحيل أو مفيش نسخة في الخزنة
          cache[k] = raw;
          return p.set({ key: k, value: raw }).then(function () { return p.get({ key: k }); }).then(function (r) {
            if (r && r.value === raw) rawRm.call(ls, k);              // امسح النسخة النصية بعد التأكد من الحفظ
          });
        }
        if (ks !== null) {                                           // الخزنة هي المصدر (إقلاع عادي)
          if (cache[k] !== ks) gained = true;
          cache[k] = ks; if (raw !== null) rawRm.call(ls, k);
        }
      }).catch(noop);
    });
    return Promise.all(tasks).then(function () {
      rawSet.call(ls, FLAG, '1'); state = 'on';
      if (gained) { try { window.dispatchEvent(new Event('hm-vault-ready')); } catch (e) {} rerender(); }
    });
  }

  /* ---------- 2) البصمة ---------- */
  var bio = {
    enabled: function () { return rawGet.call(window.localStorage, BIO) === '1'; },
    available: function () {
      var p = nat() && plug('NativeBiometric'); if (!p || typeof p.isAvailable !== 'function') return Promise.resolve(false);
      return p.isAvailable().then(function (r) { return !!(r && r.isAvailable); }).catch(function () { return false; });
    },
    verify: function (reason) {
      var p = plug('NativeBiometric'); if (!p || typeof p.verifyIdentity !== 'function') return Promise.resolve(false);
      return p.verifyIdentity({ reason: reason || 'افتح HABIT MENTALITY', title: 'HABIT MENTALITY', useFallback: false })
        .then(function () { return true; }).catch(function () { return false; });
    },
    tryUnlock: function () {                                         // بيتنادى من شاشة القفل
      if (!bio.enabled() || typeof window.__hmUnlock !== 'function') return;
      bio.verify().then(function (ok) { if (ok) try { window.__hmUnlock(); } catch (e) {} });
    }
  };
  window.hmBioTry = bio.tryUnlock;
  window.hmBioOn = bio.enabled;
  window.hmBioToggle = function () {
    if (bio.enabled()) { rawRm.call(window.localStorage, BIO); toast('تم إيقاف البصمة'); rerender(); return; }
    bio.available().then(function (a) {
      if (!a) return toast('البصمة غير متاحة أو غير مسجلة على جهازك');
      bio.verify('تأكيد تفعيل البصمة').then(function (ok) {
        if (!ok) return toast('تعذر التحقق');
        rawSet.call(window.localStorage, BIO, '1'); toast('👆 تم تفعيل البصمة'); rerender();
      });
    });
  };
  function bioProbe() {
    if (!nat()) return;
    bio.available().then(function (a) { if (a && !window.__hmBioAvail) { window.__hmBioAvail = true; rerender(); } });
  }

  /* ---------- 3) نسخ احتياطي مشفّر ---------- */
  var enc = new TextEncoder(), dec = new TextDecoder();
  function b64(buf) { var s = '', u = new Uint8Array(buf); for (var i = 0; i < u.length; i++) s += String.fromCharCode(u[i]); return btoa(s); }
  function unb64(s) { var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  function deriveKey(pass, salt) {
    return crypto.subtle.importKey('raw', enc.encode(pass), 'PBKDF2', false, ['deriveKey']).then(function (m) {
      return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: salt, iterations: 310000, hash: 'SHA-256' }, m, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
    });
  }
  function okKey(k) { return /^(pdos_|hm_)/.test(k) && !/^hm_sync_/.test(k) && NOBACKUP.indexOf(k) < 0; }   // مزامنة السحابة ليها نسختها الخاصة
  function snapshot() {
    var o = {}, ls = window.localStorage;
    for (var i = 0; i < ls.length; i++) { var k = ls.key(i); if (okKey(k)) o[k] = rawGet.call(ls, k); }
    return o;
  }
  var backup = {
    export: function (pass) {
      if (!pass || pass.length < 6) return Promise.reject(new Error('كلمة السر لازم 6 حروف على الأقل'));
      var salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
      return deriveKey(pass, salt).then(function (k) {
        return crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, k, enc.encode(JSON.stringify({ v: 1, t: Date.now(), d: snapshot() })));
      }).then(function (ct) { return JSON.stringify({ hm: 1, s: b64(salt), i: b64(iv), c: b64(ct) }); });
    },
    decrypt: function (text, pass) {                                 // يفك التشفير بس، من غير ما يكتب أي حاجة
      var p; try { p = JSON.parse(text); } catch (e) { return Promise.reject(new Error('ملف غير صالح')); }
      if (!p || p.hm !== 1 || !p.s || !p.i || !p.c) return Promise.reject(new Error('ملف غير صالح'));
      return deriveKey(pass || '', unb64(p.s)).then(function (k) {
        return crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(p.i) }, k, unb64(p.c));
      }).then(function (pt) { return JSON.parse(dec.decode(pt)).d; }, function () { throw new Error('كلمة السر غلط أو الملف تالف'); });
    },
    apply: function (data) {                                         // يكتب البيانات (بعد حفظ نسخة أمان)
      var n = 0, ls = window.localStorage;
      try { rawSet.call(ls, 'pdos_pre_import_core', JSON.stringify(snapshot())); } catch (e) {}
      Object.keys(data).forEach(function (k) { if (okKey(k) && typeof data[k] === 'string') { rawSet.call(ls, k, data[k]); n++; } });
      return n;
    },
    import: function (text, pass) { return backup.decrypt(text, pass).then(backup.apply); }
  };
  window.hmSecureBackup = function () {
    var old = document.getElementById('hmSbk'); if (old) old.remove();
    var w = document.createElement('div'); w.id = 'hmSbk';
    w.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#000a;display:flex;align-items:center;justify-content:center;padding:20px;direction:rtl';
    w.innerHTML = '<div style="background:var(--bg,#0b1220);color:var(--ink,#e8eefc);border:1px solid #ffffff22;border-radius:18px;padding:18px;width:min(380px,100%);font:inherit">' +
      '<h3 style="margin:0 0 6px">🔒 نسخة احتياطية مشفّرة</h3><div style="color:var(--mut,#8da0c0);font-size:.85rem;line-height:1.6;margin-bottom:10px">اختار كلمة سر (6 حروف+). من غيرها مفيش استرجاع. مفاتيح الـ AI ورمز القفل مش بتدخل في النسخة.</div>' +
      '<input id="hmSbkP" type="password" autocomplete="off" placeholder="كلمة السر" style="width:100%;box-sizing:border-box;padding:12px;border-radius:12px;border:1px solid #ffffff33;background:#ffffff10;color:inherit;font:inherit;margin-bottom:10px">' +
      '<div style="display:flex;gap:8px"><button id="hmSbkE" style="flex:1;padding:12px;border-radius:12px;border:0;background:var(--ac,#19b8a6);color:#fff;font:inherit;font-weight:700">تصدير</button>' +
      '<button id="hmSbkI" style="flex:1;padding:12px;border-radius:12px;border:1px solid #ffffff33;background:none;color:inherit;font:inherit">استيراد</button>' +
      '<button id="hmSbkX" style="padding:12px;border-radius:12px;border:1px solid #ffffff33;background:none;color:inherit;font:inherit">إغلاق</button></div>' +
      '<div id="hmSbkM" style="min-height:1.4em;margin-top:8px;font-size:.85rem"></div></div>';
    document.body.appendChild(w);
    var $ = function (s) { return w.querySelector(s); }, msg = function (t, bad) { var m = $('#hmSbkM'); m.textContent = t; m.style.color = bad ? '#ef4444' : '#22c55e'; };
    $('#hmSbkX').onclick = function () { w.remove(); };
    $('#hmSbkE').onclick = function () {
      backup.export($('#hmSbkP').value).then(function (txt) {
        var name = 'habit-mentality-' + new Date().toISOString().slice(0, 10) + '.hmbak', blob = new Blob([txt], { type: 'application/octet-stream' });
        var f = null; try { f = new File([blob], name, { type: 'application/octet-stream' }); } catch (e) {}
        if (f && navigator.canShare && navigator.canShare({ files: [f] })) return navigator.share({ files: [f], title: name }).then(function () { msg('✅ تم التصدير'); });
        var u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(u); }, 4000); msg('✅ تم التصدير');
      }).catch(function (e) { if (e && e.name === 'AbortError') return; msg(e.message || 'فشل التصدير', 1); });
    };
    $('#hmSbkI').onclick = function () {
      var pass = $('#hmSbkP').value; if (!pass) return msg('اكتب كلمة السر الأول', 1);
      var i = document.createElement('input'); i.type = 'file'; i.accept = '.hmbak,application/json,application/octet-stream';
      i.onchange = function () {
        var f = i.files && i.files[0]; if (!f) return; var r = new FileReader();
        r.onload = function () {
          backup.decrypt(String(r.result), pass).then(function (data) {
            var n = Object.keys(data).filter(okKey).length;
            if (confirm('تم فك التشفير (' + n + ' عنصر). استبدال بياناتك الحالية؟ (تُحفظ نسخة قبل الاستبدال)')) { backup.apply(data); location.reload(); }
            else msg('اتلغى الاستيراد', 1);
          }).catch(function (e) { msg(e.message || 'فشل الاستيراد', 1); });
        };
        r.readAsText(f);
      };
      i.click();
    };
  };

  window.HMCore = { backup: backup, biometric: bio, _state: function () { return state; } };
  function start() { try { vaultInit(); } catch (e) { state = 'off'; } try { bioProbe(); } catch (e) {} }
  if (nat()) start();                                              // لو الجسر لسه ما جهزش، نحاول تاني بعد تحميل الصفحة
  else if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('DOMContentLoaded', function () { if (nat()) start(); });
})();
