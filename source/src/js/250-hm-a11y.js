/* hm-a11y — طبقة إمكانية وصول إضافية (additive، من غير تعديل أي ملف موجود).
   1) منطقة إعلان (aria-live) للـ toast بدل ما قارئ الشاشة يتجاهله.
   2) عناصر غير الأزرار عليها onclick: تبقى button بالكيبورد (role + tabindex + Enter/Space).
   3) aria-current على تبويب التنقل النشط (.on).
   كله خفيف: مرة عند الإقلاع + مراقب بيتجمّع في إطار واحد. */
(function () {
  'use strict';
  try {
    var NATIVE = /^(BUTTON|A|INPUT|SELECT|TEXTAREA|SUMMARY)$/;

    // 1) toast live region — #tt بتتعمل هنا بدري عشان قارئ الشاشة يسجّلها قبل ما تتملى
    function liveToast() {
      var t = document.getElementById('tt');
      if (!t) {
        t = document.createElement('div');
        t.id = 'tt';
        t.style.display = 'none';
        document.body.appendChild(t);
      }
      t.setAttribute('role', 'status');
      t.setAttribute('aria-live', 'polite');
      t.setAttribute('aria-atomic', 'true');
    }

    // 2) onclick على عناصر مش أزرار → قابلة للوصول بالكيبورد
    function fixClickables(root) {
      var els = (root || document).querySelectorAll('[onclick]');
      for (var i = 0; i < els.length; i++) {
        var el = els[i];
        if (NATIVE.test(el.tagName) || el.hasAttribute('role') || el.hasAttribute('data-a11y')) continue;
        el.setAttribute('role', 'button');
        if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '0');
        el.setAttribute('data-a11y', '1');
      }
    }
    document.addEventListener('keydown', function (ev) {
      if (ev.key !== 'Enter' && ev.key !== ' ') return;
      var el = ev.target;
      if (!el || el.getAttribute('data-a11y') !== '1') return;
      ev.preventDefault();
      el.click();
    }, true);

    // 3) التبويب النشط في شريط التنقل
    function navCurrent() {
      var kids = document.querySelectorAll('nav > button');
      for (var i = 0; i < kids.length; i++) {
        if (kids[i].classList.contains('on')) kids[i].setAttribute('aria-current', 'page');
        else kids[i].removeAttribute('aria-current');
      }
    }

    var queued = false;
    function sweep() {
      queued = false;
      fixClickables();
      navCurrent();
    }
    function schedule() {
      if (queued) return;
      queued = true;
      (window.requestAnimationFrame || setTimeout)(sweep);
    }

    function init() {
      liveToast();
      sweep();
      new MutationObserver(schedule).observe(document.body, {
        childList: true, subtree: true, attributes: true, attributeFilter: ['class']
      });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  } catch (e) { /* طبقة اختيارية: ما تكسرش التطبيق */ }
})();
