/* hm-history: سجل نسخ يومي على الجهاز (آخر 14 يوم) في IndexedDB، بيكمّل اللقطات القصيرة (3×10 دقايق).
   - أول فتح في اليوم بنحفظ نسخة من الحالة (يعني حالة آخر يوم) لو صالحة.
   - من الإعدادات «🕘 آخر 14 يوم» تختار يوم وتسترجعه (بتتحفظ نسخة أمان قبل الاستبدال).
   أي فشل = بيسكت والتطبيق يكمل عادي. */
(function () {
  var DB = 'hmf_hist', ST = 'days', KEEP = 14, MAX = 8e6;
  if (!window.indexedDB) return;
  function tr(a, b) { var L = 'ar'; try { L = LGR(); } catch (x) { } return L === 'ar' ? a : (L === 'en' ? b : ((window.HM_NT && HM_NT[L] && HM_NT[L][b]) || b)); }
  function open() {
    return new Promise(function (ok, no) {
      var r = indexedDB.open(DB, 1);
      r.onupgradeneeded = function () { r.result.createObjectStore(ST, { keyPath: 'id' }); };
      r.onsuccess = function () { ok(r.result); }; r.onerror = function () { no(r.error); };
    });
  }
  function all(d) {
    return new Promise(function (ok) {
      var q = d.transaction(ST, 'readonly').objectStore(ST).getAll();
      q.onsuccess = function () { ok((q.result || []).filter(function (x) { return x.k === K; }).sort(function (a, b) { return a.d < b.d ? 1 : -1; })); };
      q.onerror = function () { ok([]); };
    });
  }
  function valid(txt) { try { var o = JSON.parse(txt); return !!o && Array.isArray(o.habits) && o.logs && typeof o.logs === 'object' ? o : null; } catch (x) { return null; } }
  function snap(force) {
    var txt; try { txt = localStorage.getItem(K); } catch (x) { return Promise.resolve(false); }
    if (!txt || txt.length > MAX) return Promise.resolve(false);
    var o = valid(txt); if (!o) return Promise.resolve(false);
    return open().then(function (d) {
      return all(d).then(function (rows) {
        if (!force && rows.some(function (r) { return r.d === T; })) return false;
        return new Promise(function (ok) {
          var tx = d.transaction(ST, 'readwrite'), s = tx.objectStore(ST);
          s.put({ id: K + '|' + T, k: K, d: T, t: Date.now(), n: o.habits.length, v: txt });
          rows.filter(function (r) { return r.d !== T; }).slice(KEEP - 1).forEach(function (r) { s.delete(r.id); });
          tx.oncomplete = function () { ok(true); }; tx.onerror = tx.onabort = function () { ok(false); };
        });
      });
    }).catch(function () { return false; });
  }
  function list() { return open().then(all).catch(function () { return []; }); }
  function restore(id) {
    return open().then(function (d) {
      return new Promise(function (ok) { var q = d.transaction(ST, 'readonly').objectStore(ST).get(id); q.onsuccess = function () { ok(q.result); }; q.onerror = function () { ok(null); }; });
    }).then(function (row) {
      if (!row || !valid(row.v)) return false;
      try { var cur = localStorage.getItem(K); if (cur) localStorage.setItem('pdos_pre_import' + __sfx, cur); } catch (x) { }
      localStorage.setItem(K, row.v); return true;
    }).catch(function () { return false; });
  }
  function ui() {
    var old = document.getElementById('hmHist'); if (old) old.remove();
    var w = document.createElement('div'); w.id = 'hmHist'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true');
    w.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#000a;display:flex;align-items:center;justify-content:center;padding:20px';
    var box = document.createElement('div'); box.style.cssText = 'background:var(--bg,#0b1220);color:var(--ink,#e8eefc);border:1px solid #ffffff22;border-radius:18px;padding:18px;width:min(400px,100%);max-height:80vh;overflow:auto;font:inherit';
    var h = document.createElement('h3'); h.style.margin = '0 0 6px'; h.textContent = '🕘 ' + tr('نسخ آخر 14 يوم', 'Last 14 days');
    var p = document.createElement('div'); p.style.cssText = 'color:var(--mut,#8da0c0);font-size:.85rem;line-height:1.6;margin-bottom:10px'; p.textContent = tr('بتتحفظ أول مرة تفتح التطبيق كل يوم. الاسترجاع بيستبدل بياناتك الحالية (بعد حفظ نسخة أمان).', 'Saved the first time you open the app each day. Restoring replaces current data (a safety copy is kept).');
    var ul = document.createElement('div'); ul.id = 'hmHistL';
    var m = document.createElement('div'); m.style.cssText = 'min-height:1.4em;margin-top:8px;font-size:.85rem';
    var x = document.createElement('button'); x.textContent = tr('إغلاق', 'Close'); x.style.cssText = 'margin-top:10px;padding:12px;border-radius:12px;border:1px solid #ffffff33;background:none;color:inherit;font:inherit;min-height:44px;width:100%';
    x.onclick = function () { w.remove(); };
    box.append(h, p, ul, m, x); w.appendChild(box); document.body.appendChild(w);
    list().then(function (rows) {
      if (!rows.length) { ul.textContent = tr('لسه مفيش نسخ. أول نسخة هتتحفظ بعد ما تفتح التطبيق.', 'No copies yet.'); return; }
      rows.forEach(function (r) {
        var row = document.createElement('div'); row.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 0;border-bottom:1px solid #ffffff18';
        var t = document.createElement('div'); t.textContent = r.d + (r.d === T ? ' · ' + tr('النهارده', 'today') : '') + ' · ' + r.n + ' ' + tr('عادة', 'habits') + ' · ' + Math.max(1, Math.round(r.v.length / 1024)) + 'KB';
        var b = document.createElement('button'); b.textContent = tr('استرجاع', 'Restore'); b.style.cssText = 'padding:10px 14px;border-radius:12px;border:0;background:var(--ac,#19b8a6);color:#fff;font:inherit;font-weight:700;min-height:44px';
        b.onclick = function () {
          if (!confirm(tr('استرجاع نسخة ' + r.d + '؟ هيتم استبدال بياناتك الحالية (بتتحفظ نسخة أمان).', 'Restore the ' + r.d + ' copy? Current data is replaced (a safety copy is kept).'))) return;
          restore(r.id).then(function (ok) { if (ok) location.reload(); else { m.textContent = tr('فشل الاسترجاع', 'Restore failed'); m.style.color = '#ef4444'; } });
        };
        row.append(t, b); ul.appendChild(row);
      });
    });
  }
  window.hmHistOpen = ui;
  window.hmHist = { snap: snap, list: list, restore: restore };
  setTimeout(function () { snap(false); }, 4000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) setTimeout(function () { snap(false); }, 1500); });
})();
