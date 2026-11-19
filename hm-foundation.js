/* HABIT MENTALITY — hm-foundation.js (v1)
   الأساس التقني: يشتغل قبل سكربت التطبيق الرئيسي (لازم يتحمّل أول واحد).
   1) فحص سلامة البيانات عند الفتح + استرجاع تلقائي من آخر نسخة سليمة
   2) رقم إصدار للبيانات (schema) + سلسلة ترحيل (migrations) آمنة
   3) لقطات دوّارة (3 أجيال) قبل أي ترحيل وبعد كل حفظ ناجح كل فترة
   4) سجل أخطاء محلي (ring buffer) بدل الـ toast بس
   5) مراقبة المساحة + تشخيص: HMF.diag()
   مفيش حذف أو تعديل لأي ميزة قديمة: كله إضافي، ولو حصل خطأ بيسكت ويكمل التطبيق. */
(function () {
  'use strict';
  if (window.HMF) return;

  var SCHEMA = 2;                       // ارفعه لما تغيّر شكل البيانات وأضف migration
  var KEY_RE = /^pdos_v1(_.*)?$/;       // مفتاح الحالة الرئيسي (يشمل لاحقة المستخدم)
  var SNAP = 'hmf_snap_', META = 'hmf_meta', LOGK = 'hmf_log';
  var GENS = 3, SNAP_EVERY = 10 * 60 * 1000, LOG_MAX = 100;

  var LS = null; try { LS = window.localStorage; } catch (e) { return; }
  var rawGet = Storage.prototype.getItem, rawSet = Storage.prototype.setItem, rawRm = Storage.prototype.removeItem;
  function g(k) { try { return rawGet.call(LS, k); } catch (e) { return null; } }
  function s(k, v) { try { rawSet.call(LS, k, v); return true; } catch (e) { return false; } }
  function jp(t) { try { return JSON.parse(t); } catch (e) { return undefined; } }

  /* ---------- 4) سجل الأخطاء ---------- */
  function log(type, msg, extra) {
    try {
      var a = jp(g(LOGK)) || [];
      a.push({ t: new Date().toISOString(), type: type, msg: String(msg || '').slice(0, 300), x: extra ? String(extra).slice(0, 300) : undefined });
      if (a.length > LOG_MAX) a = a.slice(-LOG_MAX);
      s(LOGK, JSON.stringify(a));
    } catch (e) {}
  }
  window.addEventListener('error', function (e) {
    if (e && e.target && e.target !== window) return; // أخطاء تحميل الموارد مش مهمة هنا
    log('error', e.message, (e.filename || '') + ':' + (e.lineno || ''));
  });
  window.addEventListener('unhandledrejection', function (e) {
    var r = e && e.reason; log('promise', r && r.message ? r.message : r);
  });

  /* ---------- 2) الترحيل ---------- */
  // كل خطوة: from -> from+1، تاخد الحالة وترجّعها. أضف خطوات جديدة هنا فقط.
  var MIG = {
    1: function (st) {              // v1 -> v2: ضمان وجود الحقول الأساسية
      st.habits = Array.isArray(st.habits) ? st.habits : [];
      st.logs = st.logs && typeof st.logs === 'object' ? st.logs : {};
      st.days = st.days && typeof st.days === 'object' ? st.days : {};
      st.exps = Array.isArray(st.exps) ? st.exps : [];
      st.rev = st.rev && typeof st.rev === 'object' ? st.rev : {};
      st.habits.forEach(function (h) { if (h && !h.id) h.id = 'h' + Date.now() + Math.random().toString(36).slice(2, 6); });
      return st;
    }
  };

  function valid(st) {
    return !!st && typeof st === 'object' && Array.isArray(st.habits) && st.logs && typeof st.logs === 'object';
  }

  /* ---------- 3) اللقطات ---------- */
  function snapKeys(k) { var a = []; for (var i = 0; i < GENS; i++) a.push(SNAP + i + '_' + k); return a; }
  function snapshot(k, text) {
    try {
      var ks = snapKeys(k), i;
      for (i = GENS - 1; i > 0; i--) { var p = g(ks[i - 1]); if (p) s(ks[i], p); }
      s(ks[0], text);
    } catch (e) {}
  }
  function restore(k) {
    var ks = snapKeys(k);
    for (var i = 0; i < ks.length; i++) {
      var t = g(ks[i]), o = t && jp(t);
      if (valid(o)) return t;
    }
    var legacy = g('pdos_snap' + k.replace(/^pdos_v1/, '')) || g('pdos_pre_import' + k.replace(/^pdos_v1/, ''));
    if (legacy && valid(jp(legacy))) return legacy;
    return null;
  }

  /* ---------- 1) فحص عند الفتح ---------- */
  var report = { schema: SCHEMA, keys: [], restored: [], migrated: [], errors: 0 };
  try {
    var meta = jp(g(META)) || {};
    var keys = []; for (var i = 0; i < LS.length; i++) { var kk = LS.key(i); if (KEY_RE.test(kk)) keys.push(kk); }
    keys.forEach(function (k) {
      var text = g(k), st = text ? jp(text) : null;
      if (text && !valid(st)) {                 // بيانات تالفة
        var back = restore(k);
        log('corrupt', 'تلف في ' + k, back ? 'تم الاسترجاع' : 'لا توجد نسخة');
        if (back) { s(k, back); st = jp(back); report.restored.push(k); text = back; } else { report.errors++; return; }
      }
      if (!st) return;
      report.keys.push(k);
      var v = (meta[k] && meta[k].v) || 1;
      if (v < SCHEMA) {
        snapshot(k, text);                      // لقطة أمان قبل الترحيل
        try {
          for (var n = v; n < SCHEMA; n++) if (MIG[n]) st = MIG[n](st);
          s(k, JSON.stringify(st)); report.migrated.push(k + ':' + v + '→' + SCHEMA);
        } catch (e) { log('migrate', e.message, k); s(k, text); report.errors++; return; }
      }
      meta[k] = { v: SCHEMA, at: Date.now() };
    });
    s(META, JSON.stringify(meta));
  } catch (e) { log('boot', e.message); }

  /* لقطة دورية بعد كل حفظ ناجح للمفتاح الرئيسي (بدون تغيير سلوك setItem) */
  var lastSnap = {};
  Storage.prototype.setItem = function (k, v) {
    var r = rawSet.apply(this, arguments);
    try {
      if (this === LS && KEY_RE.test(k)) {
        var now = Date.now();
        if (!lastSnap[k] || now - lastSnap[k] > SNAP_EVERY) { lastSnap[k] = now; if (valid(jp(v))) snapshot(k, v); }
      }
    } catch (e) {}
    return r;
  };

  /* ---------- 5) المساحة والتشخيص ---------- */
  function usage() {
    var tot = 0, big = [];
    try { for (var i = 0; i < LS.length; i++) { var k = LS.key(i), n = (k.length + (g(k) || '').length) * 2; tot += n; big.push([k, n]); } } catch (e) {}
    big.sort(function (a, b) { return b[1] - a[1]; });
    return { bytes: tot, mb: +(tot / 1048576).toFixed(2), pctOf5MB: Math.round(tot / 5242880 * 100), top: big.slice(0, 5) };
  }
  window.HMF = {
    schema: SCHEMA, report: report, usage: usage,
    log: log, logs: function () { return jp(g(LOGK)) || []; }, clearLogs: function () { rawRm.call(LS, LOGK); },
    diag: function () { return { report: report, usage: usage(), lastErrors: (jp(g(LOGK)) || []).slice(-10) }; },
    exportDiag: function () { return JSON.stringify(window.HMF.diag(), null, 2); },
    restoreLatest: function (k) { var b = restore(k); if (b) { s(k, b); return true; } return false; }
  };
  if (report.restored.length) {
    document.addEventListener('DOMContentLoaded', function () {
      try { if (typeof toast === 'function') toast('تم استرجاع بياناتك تلقائيًا من آخر نسخة سليمة'); } catch (e) {}
    });
  }
})();
