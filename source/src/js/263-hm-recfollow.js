/* hm-recfollow: بيقيس بشكل خاص وعلى جهازك بس: هل بتنفّذ العادة اللي المدرب اقترحها؟
   بنسجّل أول اقتراح عملي ظاهر كل يوم (اسم العادة بين «») في S.set.coachRec، ولما يعدّي اليوم نشوف العادة اتنفذت ولا لأ.
   بيظهر سطر صغير في كارت المدرب لما يبقى عندنا >=3 اقتراحات في آخر 30 يوم. لا شيء بيطلع من الجهاز. */
(function () {
  function addDays(d, n) { try { return addD(d, n); } catch (e) { return d; } }
  function rec() { S.set = S.set || {}; return S.set.coachRec = S.set.coachRec || {}; }
  function habByName(n) {
    var hs = (S.habits || []).filter(function (h) { return h && !h.ar && h.name === n; });
    return hs[0] || null;
  }
  function capture() {
    if (typeof tab === 'undefined' || tab !== 'today') return;
    var card = document.getElementById('td-coach'); if (!card) return;
    var r = rec(); if (r[T]) return;
    var items = card.querySelectorAll('.td-ci'), i, txt = null;
    for (i = 0; i < items.length; i++) { var b = items[i].querySelector('b'); if (b && b.textContent.indexOf('💡') > -1) { txt = items[i].textContent; break; } }
    if (!txt) return;
    var m = txt.match(/«([^»]+)»/); if (!m) return;
    var h = habByName(m[1]); if (!h) return;
    r[T] = { id: h.id, n: h.name };
    Object.keys(r).sort().slice(0, -60).forEach(function (k) { delete r[k]; });
    try { save(); } catch (e) { }
  }
  function stats() {
    var r = (S.set && S.set.coachRec) || {}, from = addDays(T, -30), n = 0, ok = 0;
    Object.keys(r).forEach(function (d) {
      if (d < from || d > T) return;
      var l = S.logs && S.logs[d] && S.logs[d][r[d].id], done = !!(l && l.l > 0);
      if (d === T && !done) return;                      /* لسه اليوم ما خلصش */
      n++; if (done) ok++;
    });
    return { n: n, ok: ok, pct: n ? Math.round(ok * 100 / n) : 0 };
  }
  function line() {
    var box = document.querySelector('#td-coach .hm-box'); if (!box) return;
    var old = document.getElementById('hm-rec-line'); if (old) old.remove();
    var s = stats(); if (s.n < 3) return;
    var d = document.createElement('div'); d.id = 'hm-rec-line'; d.className = 'hm-sub'; d.style.marginTop = '8px';
    d.textContent = '📈 نفّذت ' + s.ok + ' من ' + s.n + ' اقتراحات للمدرب في آخر 30 يوم (' + s.pct + '%)';
    box.appendChild(d);
  }
  var _h = window.hab;
  window.hab = function () { var r = typeof _h === 'function' ? _h.apply(this, arguments) : undefined; try { capture(); line(); } catch (e) { console.error('recfollow', e); } return r; };
  window.__hmRec = { capture: capture, stats: stats, line: line };
})();
