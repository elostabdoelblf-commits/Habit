/* اختصارات الأيقونة + لوحة الإعدادات السريعة: habitmentality://log | focus | plan
   log → اليوم + نزول لقائمة العادات؛ focus → تبويب التركيز؛ plan → التخطيط. (voice بيتعامل معاه 245-hm-ext-voice) */
(function () {
  'use strict';
  var AP = function () { try { var C = window.Capacitor; return C && ((C.Plugins && C.Plugins.App) || (C.registerPlugin && C.registerPlugin('App'))); } catch (e) { return null; } };
  function ready() { return typeof window.hmGo === 'function' && document.getElementById('v') && !document.getElementById('lk') && !document.documentElement.hasAttribute('hm-locked'); }
  function go(kind) {
    try {
      if (kind === 'log') {
        hmGo('today');
        setTimeout(function () { var el = document.getElementById('td-habits'); if (el) { el.scrollIntoView({ behavior: 'auto', block: 'start' }); el.style.transition = 'box-shadow .3s'; el.style.boxShadow = '0 0 0 3px var(--a1,#0e7c7b)'; setTimeout(function () { el.style.boxShadow = ''; }, 1200); } }, 350);
      } else if (kind === 'focus') { hmGo('focus'); }
      else if (kind === 'plan') { hmGo('plan'); }
    } catch (e) { console.error('deeplink', e); }
  }
  function open(url) {
    var m = /^habitmentality:\/\/(log|focus|plan)\b/i.exec(url || ''); if (!m) return false;
    var kind = m[1].toLowerCase(), n = 0;
    (function t() { if (ready()) go(kind); else if (n++ < 40) setTimeout(t, 250); })();
    return true;
  }
  var a = AP();
  if (a) { try { a.getLaunchUrl().then(function (r) { r && open(r.url); }).catch(function () { }); } catch (e) { } try { a.addListener('appUrlOpen', function (e) { open(e && e.url); }); } catch (e) { } }
  window.hmDeepLink = open;
})();
