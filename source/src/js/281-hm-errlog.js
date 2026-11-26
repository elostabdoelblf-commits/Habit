/* سجل أخطاء محلي (آخر 50 خطأ) — بيتخزّن على الجهاز بس ولا بيتبعت لأي مكان إلا لما المستخدم يشاركه بنفسه */
(function () {
  'use strict';
  var K = 'hm_errlog', MAX = 50;
  function rd() { try { var a = JSON.parse(localStorage.getItem(K) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function wr(a) { try { localStorage.setItem(K, JSON.stringify(a.slice(-MAX))); } catch (e) { } }
  function add(kind, msg, src) {
    try {
      msg = String(msg == null ? '' : msg).slice(0, 300); src = String(src || '').slice(0, 160);
      if (!msg) return;
      var a = rd(), l = a[a.length - 1], now = Date.now();
      if (l && l.m === msg && l.s === src) { l.n = (l.n || 1) + 1; l.t = now; } else a.push({ t: now, k: kind, m: msg, s: src, n: 1 });
      wr(a);
    } catch (e) { }
  }
  window.addEventListener('error', function (e) {
    if (e && e.target && e.target !== window) { add('resource', 'تعذّر تحميل ' + (e.target.tagName || ''), e.target.src || e.target.href || ''); return; }
    add('error', e && e.message, (e && e.filename ? String(e.filename).split('/').pop() : '') + ':' + (e && e.lineno || 0));
  }, true);
  window.addEventListener('unhandledrejection', function (e) {
    var r = e && e.reason; add('promise', r && r.message ? r.message : r, r && r.stack ? String(r.stack).split('\n')[1] : '');
  });
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function fmt(t) { var d = new Date(t); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function report() {
    var a = rd(), cap = ''; try { cap = (window.Capacitor && Capacitor.getPlatform && Capacitor.getPlatform()) || 'web'; } catch (e) { }
    return 'Habit Mentality — سجل الأخطاء\n' + fmt(Date.now()) + ' | ' + cap + ' | ' + (navigator.userAgent || '').slice(0, 120) + '\n' + a.length + ' خطأ\n\n' +
      a.map(function (o) { return fmt(o.t) + ' [' + o.k + ']' + (o.n > 1 ? ' ×' + o.n : '') + ' ' + o.m + (o.s ? ' @ ' + o.s : ''); }).join('\n');
  }
  function say(m) { try { toast(m); } catch (e) { } }
  window.hmErrShare = async function () {
    var txt = report();
    try { if (navigator.share) { await navigator.share({ title: 'Habit Mentality — سجل الأخطاء', text: txt }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(txt); say('📋 اتنسخ السجل'); return; } catch (e) { }
    try { var b = new Blob([txt], { type: 'text/plain' }), u = URL.createObjectURL(b), l = document.createElement('a'); l.href = u; l.download = 'habit-errors.txt'; document.body.appendChild(l); l.click(); l.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 3000); } catch (e) { say('تعذّرت المشاركة'); }
  };
  window.hmErrClear = function () { try { localStorage.removeItem(K); } catch (e) { } say('🧹 اتمسح السجل'); try { render(); } catch (e) { } };
  window.__hmErr = { list: rd, add: add, report: report };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ui() {
    var a = rd(), last = a.slice(-3).reverse().map(function (o) { return '<div class="mut" style="font-size:.76rem;direction:ltr;text-align:left;overflow-wrap:anywhere">' + esc(fmt(o.t)) + ' · ' + esc(o.m) + '</div>'; }).join('');
    return '<h2>🩺 سجل الأخطاء</h2><div class="card"><div class="mut">' + (a.length ? a.length + ' خطأ متسجّل على جهازك بس. شاركه معايا لو التطبيق بوّظ.' : 'مفيش أخطاء متسجّلة ✅') + '</div>' + last +
      '<div class="row" style="margin-top:8px"><button data-hm-click="hmErrShare()">📤 مشاركة السجل</button>' + (a.length ? '<button data-hm-click="hmErrClear()">🧹 مسح</button>' : '') + '</div></div>';
  }
  window.addEventListener('load', function () {
    try {
      var _vs = vSet; vSet = function () {
        var h = _vs.apply(this, arguments);
        try { if (h.indexOf('سجل الأخطاء') < 0) { var k = '<h2>💾 نسخة احتياطية</h2>', i = h.indexOf(k); h = i >= 0 ? h.slice(0, i) + ui() + h.slice(i) : h + ui(); } } catch (e) { }
        return h;
      }; window.vSet = vSet;
    } catch (e) { }
  });
})();
