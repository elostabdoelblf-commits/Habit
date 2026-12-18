/* hm-autobackup: نسخة احتياطية تلقائية يومية على الجهاز (آخر 7 أيام) في IndexedDB، مع استرجاع بضغطة من الإعدادات > الخصوصية.
   مكمّلة للتصدير اليدوي/المشفّر/السحابي (مش بديل عنهم): بتحمي من الحذف بالغلط أو تلف البيانات، لكن مش من فقد الجهاز.
   - مفيش نسخة لو مفيش عادات (عشان بيانات فاضية ما تمسحش نسخة سليمة).
   - الاسترجاع بيحفظ نسخة قبل-الاسترجاع في pdos_pre_import زي استيراد الملف. */
(function () {
  try {
    var DB = 'hm_autobk', ST = 'snaps', KEEP = 7;
    function tr(a, b) { var L = 'ar'; try { L = LGR(); } catch (x) { } return L === 'ar' ? a : (L === 'en' ? b : ((window.HM_NT && HM_NT[L] && HM_NT[L][b]) || b)); }
    function open() {
      return new Promise(function (res, rej) {
        if (!window.indexedDB) return rej(new Error('no idb'));
        var q = indexedDB.open(DB + (typeof __sfx === 'string' ? __sfx : ''), 1);
        q.onupgradeneeded = function () { q.result.createObjectStore(ST, { keyPath: 'day' }); };
        q.onsuccess = function () { res(q.result); }; q.onerror = function () { rej(q.error); };
      });
    }
    function tx(db, mode, fn) {
      return new Promise(function (res, rej) {
        var t = db.transaction(ST, mode), s = t.objectStore(ST), r = fn(s);
        t.oncomplete = function () { res(r && r.result); }; t.onerror = t.onabort = function () { rej(t.error); };
      });
    }
    function list() { return open().then(function (db) { return tx(db, 'readonly', function (s) { return s.getAll(); }); }).then(function (a) { return (a || []).sort(function (x, y) { return x.day < y.day ? 1 : -1; }); }); }
    function enabled() { return !(S.set && S.set.abk === false); }
    function countLogs() { var n = 0; Object.keys(S.logs || {}).forEach(function (d) { n += Object.keys(S.logs[d] || {}).length; }); return n; }
    var busy = false;
    function snap(force) {
      if (busy || !enabled() || !S.habits || !S.habits.length) return Promise.resolve(false);
      busy = true;
      var db;
      return open().then(function (d) { db = d; return tx(db, 'readonly', function (s) { return s.get(T); }); }).then(function (ex) {
        if (ex && !force) return false;
        var rec = { day: T, ts: Date.now(), habits: S.habits.length, logs: countLogs(), json: JSON.stringify(S) };
        return tx(db, 'readwrite', function (s) { return s.put(rec); }).then(function () { return true; });
      }).then(function (ok) {
        return tx(db, 'readonly', function (s) { return s.getAllKeys(); }).then(function (ks) {
          ks = (ks || []).slice().sort(); var old = ks.slice(0, Math.max(0, ks.length - KEEP));
          if (!old.length) return ok;
          return tx(db, 'readwrite', function (s) { old.forEach(function (k) { s.delete(k); }); }).then(function () { return ok; });
        });
      }).catch(function (e) { return false; }).then(function (ok) { busy = false; return ok; });
    }
    window.__hmAbkSnap = snap; window.__hmAbkList = list;
    setTimeout(function () { snap(false); }, 6000);
    document.addEventListener('visibilitychange', function () { if (document.hidden) snap(false); });
    function fmt(r) {
      var n = tr(r.day === T ? 'النهارده' : r.day, r.day === T ? 'Today' : r.day);
      return n + ' · ' + r.habits + ' ' + tr('عادة', 'habits') + ' · ' + r.logs + ' ' + tr('تسجيل', 'logs');
    }
    function put(el, h) { el.textContent = ''; el.appendChild(document.createRange().createContextualFragment(h)); } /* كل النص متعقّم بـ esc() */
    function esc(x) { return String(x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function mount() {
      var root = document.getElementById('sdash') || document.getElementById('v'); if (!root || document.getElementById('hm-abk')) return;
      var body = (root.id === 'sdash' && root.children[1]) || root;
      var c = document.createElement('div'); c.className = 'card'; c.id = 'hm-abk';
      put(c, '<div class="hm-h"><span>🗂️ ' + esc(tr('النسخ التلقائية', 'Automatic backups')) + '</span></div><div class="mut" id="hm-abk-l" style="margin:6px 0">…</div>');
      body.insertBefore(c, body.firstChild);
      list().then(function (a) {
        var l = document.getElementById('hm-abk-l'); if (!l) return;
        var h = '<div>' + esc(tr('بيتاخد نسخة يوميًا على الجهاز (آخر 7 أيام). ده بيحمي من الحذف بالغلط، لكن مش من فقد الجهاز — استمر في التصدير المشفّر.', 'A copy is saved daily on this device (last 7 days). It protects against accidental deletes, not a lost device — keep exporting encrypted copies.')) + '</div>';
        h += '<div class="row" style="gap:8px;margin:8px 0"><button class="btn ghost" data-hm-click="hmAbkToggle()">' + esc(enabled() ? tr('إيقاف النسخ التلقائي', 'Turn off auto backup') : tr('تشغيل النسخ التلقائي', 'Turn on auto backup')) + '</button><button class="btn ghost" data-hm-click="hmAbkNow()">' + esc(tr('خد نسخة الآن', 'Back up now')) + '</button></div>';
        if (!a.length) h += '<div>' + esc(tr('لسه مفيش نسخ.', 'No copies yet.')) + '</div>';
        a.forEach(function (r) { h += '<div class="row" style="justify-content:space-between;align-items:center;gap:8px;margin-top:6px"><span>' + esc(fmt(r)) + '</span><button class="btn ghost" data-hm-click="hmAbkRestore(\'' + esc(r.day) + '\')">' + esc(tr('استرجاع', 'Restore')) + '</button></div>'; });
        put(l, h);
      }).catch(function () { var l = document.getElementById('hm-abk-l'); if (l) l.textContent = tr('النسخ التلقائية مش متاحة على الجهاز ده.', 'Automatic backups are not available on this device.'); });
    }
    function refresh() { var o = document.getElementById('hm-abk'); if (o) o.remove(); mount(); }
    window.hmAbkToggle = function () { S.set = S.set || {}; S.set.abk = enabled() ? false : true; save(); refresh(); };
    window.hmAbkNow = function () { snap(true).then(function (ok) { toast(ok ? tr('✅ اتاخدت نسخة', '✅ Backup saved') : tr('تعذّر أخذ النسخة', 'Could not back up')); refresh(); }); };
    window.hmAbkRestore = function (day) {
      list().then(function (a) {
        var r = a.filter(function (x) { return x.day === day; })[0]; if (!r) return;
        if (!confirm(tr('هترجّع بيانات يوم ' + day + '. اللي حصل بعده هيتشال (بس هنحتفظ بنسخة من الوضع الحالي). متأكد؟', 'Restore data from ' + day + '? Later changes will be replaced (a copy of the current state is kept). Continue?'))) return;
        try { JSON.parse(r.json); } catch (e) { toast(tr('النسخة دي تالفة', 'This copy is corrupted')); return; }
        try { localStorage.setItem('pdos_pre_import', JSON.stringify(S)); } catch (e) { }
        try { if (typeof __st !== 'undefined' && __st) { clearTimeout(__st); __st = 0; } } catch (e) { }
        try { localStorage.setItem(K, r.json); location.reload(); } catch (e) { toast(tr('⚠️ تعذّر الاسترجاع', '⚠️ Restore failed')); }
      });
    };
    var _r = render;
    var w = function () { _r.apply(this, arguments); try { if (tab === 'set' && window.__setSec === 'prv') mount(); } catch (e) { console.error('hm-autobackup mount', e); } };
    render = w; window.render = w;
  } catch (e) { console.error('hm-autobackup', e); }
})();
