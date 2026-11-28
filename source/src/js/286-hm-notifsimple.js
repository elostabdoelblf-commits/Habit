/* hm-notifsimple: تبسيط شاشة «الإشعارات» في الإعدادات + منع القفز لفوق.
   1) الأساسيات ظاهرة (الأنماط الجاهزة، التحكم الأساسي، التحكم الأدق، أزرار السماح/التجربة)،
      والباقي (المواعيد التفصيلية، المتنوعة، التحليل) متجمّع في «⚙️ إعدادات متقدمة» مطوي (وحالته بتتفتكر أثناء الجلسة).
   2) أي تغيير في الإعدادات بيرجّع الشاشة لنفس مكان التمرير بدل ما تطلع لفوق.
   كله تحريك لعناصر موجودة (من غير تغيير في الدوال أو البيانات). */
(function () {
  'use strict';
  var advOpen = false, lastTab = null, lastSec = null;
  var css = document.createElement('style'); css.id = 'hm-ns-css';
  css.textContent = '/* .nx-t في الملاحظات (مربع صورة) كان بيضرب عنوان قسم الإشعارات ويحوّله لمربع فاضي كبير */.nx-sec>.nx-t{aspect-ratio:auto!important;background:none!important;border:0!important;border-radius:0!important;overflow:visible!important;display:block!important;cursor:default!important;position:static!important}' +
    '#sdash .nx-pre{display:grid!important;grid-template-columns:repeat(4,1fr)!important;gap:6px!important}' +
    '#sdash .nx-pre button{padding:8px 2px!important;font-size:.78rem!important;min-height:0!important;line-height:1.25!important}' +
    '#sdash .nx-pre button b{display:block;font-size:1.25rem!important;margin-bottom:2px}' +
    '#sdash .hm-adv{margin-top:10px;border:1px solid #8884;border-radius:14px;padding:0 12px}#sdash .hm-adv>summary{cursor:pointer;padding:12px 0;font-weight:700;list-style:none}' +
    '#sdash .hm-adv>summary::-webkit-details-marker{display:none}#sdash .hm-adv[open]>summary{border-bottom:1px solid #8883;margin-bottom:8px}#sdash .hm-adv .card{margin:8px 0;box-shadow:none}';
  document.head.appendChild(css);
  function sdash() { return document.getElementById('sdash'); }
  function transform() {
    var sd = sdash(); if (!sd) return;
    var cont = sd.children[1]; if (!cont) return;
    var nx = cont.querySelector('.card.nx'); if (!nx || nx.getAttribute('data-hm-s') || nx.children.length < 7 || (nx.textContent || '').indexOf('السماح') < 0) return;
    nx.setAttribute('data-hm-s', '1');
    var secs = [].slice.call(nx.children), pick = function (re) { return secs.filter(function (s) { return re.test((s.textContent || '').replace(/\s+/g, ' ').slice(0, 80)); })[0]; };
    var general = [].slice.call(cont.children).filter(function (c) { return c !== nx && /تنبيهات عامة/.test((c.textContent || '').slice(0, 40)); })[0];
    var extra = [].slice.call(cont.children).filter(function (c) { return c !== nx && c !== general && /hmNtfPrev|hmNtfSet\('sv'/.test(c.innerHTML || ''); })[0];
    var adv = document.createElement('details'); adv.className = 'hm-adv'; if (advOpen) adv.open = true;
    var sm = document.createElement('summary'); sm.textContent = '⚙️ إعدادات متقدمة (المواعيد · المتنوعة · التحليل)'; adv.appendChild(sm);
    adv.addEventListener('toggle', function () { advOpen = adv.open; });
    var daily = pick(/التنبيهات الذكية اليومية/), mixed = pick(/إشعارات متنوعة/), ai = pick(/تحليل ذكي/);
    [general, daily, mixed, ai].forEach(function (n) { if (n) adv.appendChild(n); });
    var act = pick(/السماح/);
    if (extra) { if (!extra.querySelector('.hm-ns-t')) { var tt = document.createElement('div'); tt.className = 'hm-ns-t nx-t'; tt.textContent = '🧠 تحكّم أدق (ذكاء الإشعارات)'; tt.style.cssText = 'font-weight:700;margin-bottom:6px'; extra.insertBefore(tt, extra.firstChild); } nx.insertBefore(extra, act || null); } /* التحكم الأدق جوه الكارت الرئيسي بعد الأساسيات */
    nx.insertBefore(adv, act || null);
  }
  function restore(y) {
    [0, 60, 160, 320, 600].forEach(function (ms) { setTimeout(function () { try { if (tab === 'set' && Math.abs(scrollY - y) > 2 && document.documentElement.scrollHeight >= y + innerHeight * .5) window.scrollTo(0, y); } catch (e) { } }, ms); });
  }
  var _r = render;
  render = function () {
    var same = tab === lastTab && (window.__setSec || null) === lastSec && tab === 'set', y = window.scrollY || 0;
    var r = _r.apply(this, arguments);
    try { lastTab = tab; lastSec = window.__setSec || null; if (same && y > 0) restore(y); transform(); } catch (e) { }
    return r;
  };
  window.render = render;
  /* الأقسام بتتبني بعد الرسم بشوية: راقب #v وحوّل أول ما الكارت يظهر */
  function watch() {
    var v = document.getElementById('v'); if (!v || v.__hmNs) return; v.__hmNs = 1;
    new MutationObserver(function () { if (tab !== 'set') return; var y = window.scrollY || 0, had = !!(sdash() && sdash().querySelector('.card.nx:not([data-hm-s])')); if (!had) return; transform(); if (y > 0) restore(y); }).observe(v, { childList: true, subtree: true });
  }
  watch(); document.addEventListener('DOMContentLoaded', watch);
})();
