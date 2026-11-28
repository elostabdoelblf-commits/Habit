/* hm-torder: ترتيب قائمة «عادات اليوم» حسب وقتك: ⏰ وقت (أوقات التذكير أو الساعة المعتادة اللي بتنجز فيها) بدل الأولوية.
   اختياري (S.set.tord='time')، الافتراضي زي ما هو (الأولوية). بيحرّك كروت موجودة بس، من غير ما يغيّر بياناتها. */
(function () {
  'use strict';
  function frag(h) { var d = new DOMParser().parseFromString('<body>' + h + '</body>', 'text/html'), f = document.createDocumentFragment(); while (d.body.firstChild) f.appendChild(document.adoptNode(d.body.firstChild)); return f; }
  function H(id) { return (S.habits || []).filter(function (h) { return h.id === id; })[0]; }
  function hh(x) { var m = /^(\d{1,2}):(\d{2})/.exec(String(x || '')); return m ? +m[1] + (+m[2]) / 60 : null; }
  function typical(h) {
    var r = h.rem && h.rem.on !== false ? hh(h.rem.t1) : null; if (r != null) return r;
    var a = [];
    for (var i = 1; i <= 28; i++) {
      var d = addD(T, -i), o = (S.logs[d] || {})[h.id]; if (!o || !(o.l > 0)) continue;
      var v = hh(o.ct); if (v == null && o.ts) { var x = new Date(+o.ts); if (!isNaN(x)) v = x.getHours() + x.getMinutes() / 60; }
      if (v != null) a.push(v);
    }
    if (a.length < 3) return null; a.sort(function (p, q) { return p - q; }); return a[Math.floor(a.length / 2)];
  }
  function done(d, id) { var o = lg(d, id); return !!(o && o.l != null); }
  function mode() { return (S.set && S.set.tord) === 'time' ? 'time' : 'pri'; }
  window.hmTOrd = function (m) { S.set = S.set || {}; S.set.tord = m === 'time' ? 'time' : 'pri'; save(); render(); };
  function apply() {
    var list = document.getElementById('td-list'); if (!list) return;
    var kids = [].slice.call(list.children), slots = [], cards = [];
    kids.forEach(function (k, i) { var id = k.getAttribute && k.getAttribute('data-id'); if (id && H(id)) { slots.push(i); cards.push({ el: k, h: H(id), i: cards.length }); } });
    list.classList.toggle('hm-tm', mode() === 'time');
    if (mode() === 'time' && cards.length > 1) {
      cards.forEach(function (c) { c.fin = done(date, c.h.id) ? 1 : 0; c.t = typical(c.h); });
      var s = cards.slice().sort(function (a, b) { return a.fin - b.fin || (a.t == null) - (b.t == null) || (a.t - b.t) || a.i - b.i; });
      var ref = kids.slice(); slots.forEach(function (idx, n) { ref[idx] = s[n].el; });
      ref.forEach(function (k) { list.appendChild(k); });
    }
    var hd = document.querySelector('#td-habits .hm-h');
    if (hd && !hd.querySelector('.hm-tord')) {
      var w = document.createElement('span'); w.className = 'hm-tord'; w.style.cssText = 'display:inline-flex;gap:4px;margin-inline-start:8px';
      [['pri', '🔢 أولوية'], ['time', '⏰ وقت']].forEach(function (p) { var b = document.createElement('button'); b.type = 'button'; b.textContent = p[1]; b.setAttribute('data-hm-click', "hmTOrd('" + p[0] + "')"); b.setAttribute('aria-pressed', mode() === p[0] ? 'true' : 'false'); b.style.cssText = 'padding:3px 9px;border-radius:999px;font-size:.78rem;border:1px solid #8886;background:' + (mode() === p[0] ? 'var(--hm-info,#4f8cff)' : 'transparent') + ';color:' + (mode() === p[0] ? '#fff' : 'inherit'); w.appendChild(b); });
      hd.appendChild(w);
    }
  }
  if (!document.getElementById('hm-tord-css')) { var c = document.createElement('style'); c.id = 'hm-tord-css'; c.textContent = '#v #td-list.hm-tm .td-card.cz .td-rk,#v #td-list.hm-tm .td-card .td-rk{display:none!important}'; document.head.appendChild(c); }
  window.__hmTOrd = { typical: typical, mode: mode };
  var _r = render;
  render = function () { var r = _r.apply(this, arguments); try { if (tab === 'today') apply(); } catch (e) { } return r; };
  window.render = render;
})();
