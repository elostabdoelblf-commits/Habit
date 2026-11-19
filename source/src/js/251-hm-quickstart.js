/* hm-quickstart — بداية سريعة للمستخدم الجديد (additive، من غير تعديل أي ملف موجود).
   لما مفيش أي عادات وفي شاشة «اليوم»: كارت فيه باقات جاهزة. الضغط على باقة بيفتح منتقي القوالب
   الموجود أصلاً (openAdd → tplOpen → tpX.pack) والباقة متحددة، والمستخدم بيأكد بزر «إضافة».
   «لاحقًا» بتخفي الكارت (محفوظ على الجهاز). بيختفي لوحده أول ما تتضاف عادة. */
(function () {
  'use strict';
  try {
    var ID = 'hm-quick-start', KEY = 'hm_qs_off';
    var PACKS = [
      ['🌅', 'صباح مثالي'], ['💪', 'لياقة وصحة'], ['🧠', 'نمو وتعلّم'],
      ['🕌', 'روحانية'], ['🧘', 'توازن وهدوء']
    ]; // نفس ترتيب PACKS في منتقي القوالب (tpX.pack(i))

    function dismissed() { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; } }
    function dismiss() { try { localStorage.setItem(KEY, '1'); } catch (e) {} remove(); }
    function remove() { var n = document.getElementById(ID); if (n) n.remove(); }

    function css() {
      if (document.getElementById(ID + '-css')) return;
      var s = document.createElement('style');
      s.id = ID + '-css';
      s.textContent =
        '#' + ID + '{padding:16px;margin:12px 0;border:1px solid var(--ln,rgba(128,128,128,.25));border-radius:18px}' +
        '#' + ID + ' h3{margin:0 0 4px;font-size:1.05rem}' +
        '#' + ID + ' p{margin:0 0 12px;opacity:.75;font-size:.88rem;line-height:1.7}' +
        '#' + ID + ' .qs-g{display:grid;grid-template-columns:1fr 1fr;gap:8px}' +
        '#' + ID + ' .qs-g button{display:flex;align-items:center;gap:8px;min-height:48px;padding:10px 12px;border-radius:14px;' +
        'border:1px solid var(--ln,rgba(128,128,128,.3));background:transparent;color:inherit;font:inherit;font-weight:700;cursor:pointer}' +
        '#' + ID + ' .qs-g button:active{transform:scale(.97)}' +
        '#' + ID + ' .qs-f{display:flex;justify-content:space-between;gap:8px;margin-top:10px}' +
        '#' + ID + ' .qs-f button{background:none;border:0;color:var(--ac,#6366f1);font:inherit;font-weight:700;padding:8px 4px;min-height:44px;cursor:pointer}' +
        '#' + ID + ' .qs-f .qs-x{color:inherit;opacity:.6;font-weight:500}';
      document.head.appendChild(s);
    }

    function openPack(i) {
      try {
        if (typeof openAdd !== 'function' || typeof tplOpen !== 'function') return;
        openAdd();
        setTimeout(function () {
          try { tplOpen(); if (i != null && window.tpX) window.tpX.pack(i); } catch (e) {}
        }, 60);
      } catch (e) {}
    }

    function build() {
      var d = document.createElement('div');
      d.id = ID;
      d.className = 'card';
      d.setAttribute('role', 'region');
      d.setAttribute('aria-label', 'بداية سريعة');
      var h = '<h3>🚀 ابدأ في 30 ثانية</h3><p>اختار باقة جاهزة، وقبل الإضافة شيل أي عادة مش عايزها. الأفضل تبدأ بـ 2 أو 3 بس.</p><div class="qs-g">';
      PACKS.forEach(function (p, i) {
        h += '<button type="button" data-qs="' + i + '"><span aria-hidden="true">' + p[0] + '</span>' + p[1] + '</button>';
      });
      h += '</div><div class="qs-f"><button type="button" data-qs="all">📚 كل القوالب</button>' +
           '<button type="button" class="qs-x" data-qs="off">لاحقًا</button></div>';
      d.innerHTML = h;
      d.addEventListener('click', function (ev) {
        var b = ev.target.closest && ev.target.closest('button[data-qs]');
        if (!b) return;
        var k = b.getAttribute('data-qs');
        if (k === 'off') dismiss();
        else if (k === 'all') openPack(null);
        else openPack(+k);
      });
      return d;
    }

    function sweep() {
      queued = false;
      var v = document.getElementById('v');
      var want = v && !dismissed() && typeof tab !== 'undefined' && tab === 'today' &&
                 typeof S !== 'undefined' && S.habits && S.habits.length === 0;
      var cur = document.getElementById(ID);
      if (!want) { if (cur) cur.remove(); return; }
      if (cur && cur.parentNode === v) return;
      css();
      var card = build();
      v.insertBefore(card, v.firstChild);
      try { if (typeof i18n === 'function') i18n(); } catch (e) {}
    }
    var queued = false;
    function schedule() { if (queued) return; queued = true; (window.requestAnimationFrame || setTimeout)(sweep); }

    function init() {
      schedule();
      var v = document.getElementById('v');
      new MutationObserver(schedule).observe(v || document.body, { childList: true, subtree: !v });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  } catch (e) { /* اختياري: ما يكسرش التطبيق */ }
})();
