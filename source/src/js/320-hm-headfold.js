/* hm-headfold: بطاقة HABIT MENTALITY قابلة للطي (سهم في صف الأزرار). المطوية بتفضل فيها سطر ملخّص (الباقي · التقييم).
   الحالة بتتحفظ على الجهاز (hm_head_c). مفيش تغيير في البيانات. */
(function () {
  'use strict';
  if (window.__hmHeadFold) return; window.__hmHeadFold = 1;
  var KEY = 'hm_head_c';
  function isAr() { try { return LGR() === 'ar'; } catch (e) { return true; } }
  function tr(a, b) { return isAr() ? a : b; }
  function coll() { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; } }
  function setc(v) { try { localStorage.setItem(KEY, v ? '1' : '0'); } catch (e) { } }
  function paint() {
    var h = document.getElementById('td-head'); if (!h) return;
    var c = coll(), b = document.getElementById('hm-head-fold'), top = h.querySelector('.hm-top');
    if (!b && top) {
      b = document.createElement('button'); b.type = 'button'; b.id = 'hm-head-fold';
      b.setAttribute('data-hm-click', 'hmHeadFold()');
      var ic = top.querySelector('.td-ic'); if (ic) ic.insertBefore(b, ic.firstChild); else top.appendChild(b);
    }
    var mini = h.querySelector('.hm-mini');
    if (!mini) { mini = document.createElement('div'); mini.className = 'hm-mini'; mini.setAttribute('data-hm-click', 'hmHeadFold()'); if (top) top.after(mini); }
    var st = h.querySelectorAll('.hm-st b'), dt = h.querySelector('.td-dt2');
    var pend = st[0] ? st[0].textContent : '', cp = h.querySelector('.hm-ring b');
    mini.textContent = ((dt ? dt.textContent.split('·')[0].trim() + ' · ' : '') + '⏳ \u2066' + pend + '\u2069 · \u2066' + (cp ? cp.textContent : '') + '%\u2069').replace(/ · \u2066—%\u2069/, '');
    h.classList.toggle('hm-head-c', c);
    if (b) {
      b.textContent = c ? '▾' : '▴';
      b.setAttribute('aria-expanded', c ? 'false' : 'true');
      b.setAttribute('aria-label', c ? tr('فتح البطاقة', 'Expand card') : tr('طيّ البطاقة', 'Collapse card'));
    }
  }
  window.hmHeadFold = function () { setc(!coll()); paint(); };
  var oh = window.hm;
  if (typeof oh === 'function') window.hm = function () { var r = oh.apply(this, arguments); try { paint(); } catch (e) { } return r; };
  /* حماية: أي إعادة رسم للبطاقة بدون مرور على hm() كانت بتخفي السهم — نراقب #v ونرجّعه */
  try {
    var pend_ = 0, v_ = null;
    var sched = function () { if (pend_) return; pend_ = 1; (window.requestAnimationFrame || setTimeout)(function () { pend_ = 0; try { var h = document.getElementById('td-head'); if (h && (!document.getElementById('hm-head-fold') || !h.querySelector('.hm-mini'))) paint(); } catch (e) { } }); };
    var watch = function () {
      var v = document.getElementById('v'); if (!v || v === v_) return; v_ = v;
      new MutationObserver(sched).observe(v, { childList: true, subtree: true });
    };
    watch(); document.addEventListener('visibilitychange', function () { watch(); sched(); });
    setInterval(function () { watch(); sched(); }, 2000);
  } catch (e) { }
  window.__hmHeadFoldApi = { paint: paint, collapsed: coll };
})();
