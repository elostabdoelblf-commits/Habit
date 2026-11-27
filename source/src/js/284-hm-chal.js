/* hm-chal: تحدّي صديق بدون حساب ولا سيرفر. كود تحدّي (تعريف العادة + المدة) بيتبعت، والصديق بيستورده،
   وكل واحد بيبعت «كود تقدّم» للتاني للمقارنة. كل المدخلات من برّه بتتعقّم قبل الاستخدام. */
(function () {
  'use strict';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function frag(h) { var d = new DOMParser().parseFromString('<body>' + h + '</body>', 'text/html'), f = document.createDocumentFragment(); while (d.body.firstChild) f.appendChild(document.adoptNode(d.body.firstChild)); return f; }
  function say(m) { try { toast(m); } catch (e) { } }
  function b64e(o) { var u = new TextEncoder().encode(JSON.stringify(o)), s = ''; for (var i = 0; i < u.length; i++) s += String.fromCharCode(u[i]); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function b64d(x) { x = x.replace(/-/g, '+').replace(/_/g, '/'); while (x.length % 4) x += '='; var s = atob(x), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return JSON.parse(new TextDecoder().decode(u)); }
  function parse(code, tag) { try { code = String(code || '').trim(); var i = code.indexOf(tag + '.'); if (i < 0) return null; return b64d(code.slice(i + tag.length + 1).split(/\s/)[0]); } catch (e) { return null; } }
  var DUR = [7, 14, 30, 60], RX = /^\d{4}-\d{2}-\d{2}$/;
  function H(id) { return (S.habits || []).filter(function (h) { return h.id === id; })[0]; }
  function dn(d, id) { var o = lg(d, id); return !!(o && o.l > 0); }
  function bits(h) { var s = '', ch = h.ch; for (var i = 0; i < ch.d; i++) { var d = addD(ch.s, i); s += d > T ? '0' : dn(d, h.id) ? '1' : '0'; } return s; }
  function streak(b) { var m = 0, c = 0; for (var i = 0; i < b.length; i++) { c = b[i] === '1' ? c + 1 : 0; if (c > m) m = c; } return m; }
  function nick() { return ((S.set && S.set.nick) || 'أنا').slice(0, 16); }
  async function share(txt, title) {
    try { if (navigator.share) { await navigator.share({ title: title, text: txt }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(txt); say('📋 اتنسخ الكود، ابعته لصاحبك'); } catch (e) { say('تعذّر النسخ'); }
  }
  function modal(html) {
    var old = document.getElementById('hm-chd'); if (old) old.remove();
    var w = document.createElement('div'); w.id = 'hm-chd'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true');
    w.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#000a;display:flex;align-items:flex-end;justify-content:center';
    w.appendChild(frag('<div class="card" style="width:100%;max-width:520px;margin:0;border-radius:18px 18px 0 0;padding:16px;max-height:90vh;overflow:auto">' + html + '</div>'));
    w.addEventListener('click', function (e) { if (e.target === w) w.remove(); }); document.body.appendChild(w); return w;
  }
  window.hmChNew = function () {
    var hs = (S.habits || []).filter(function (h) { return !h.ar; }); if (!hs.length) return say('ضيف عادة الأول');
    var w = modal('<h3>🤝 ابدأ تحدّي مع صديق</h3><label>العادة</label><select id="hmChH" style="width:100%">' + hs.map(function (h) { return '<option value="' + esc(h.id) + '">' + esc((h.ic || '') + ' ' + h.name) + '</option>'; }).join('') + '</select>' +
      '<label style="display:block;margin-top:8px">المدة</label><select id="hmChD" style="width:100%">' + DUR.map(function (d) { return '<option value="' + d + '"' + (d === 7 ? ' selected' : '') + '>' + d + ' يوم</option>'; }).join('') + '</select>' +
      '<label style="display:block;margin-top:8px">اسمك في التحدّي</label><input id="hmChN" maxlength="16" value="' + esc(nick()) + '" style="width:100%">' +
      '<div class="row" style="margin-top:12px;gap:8px"><button class="pri" id="hmChGo">إنشاء ومشاركة</button><button id="hmChX">إلغاء</button></div>');
    w.querySelector('#hmChX').onclick = function () { w.remove(); };
    w.querySelector('#hmChGo').onclick = function () {
      var h = H(w.querySelector('#hmChH').value), d = +w.querySelector('#hmChD').value, k = (w.querySelector('#hmChN').value || '').trim().slice(0, 16) || 'أنا'; if (!h) return;
      S.set = S.set || {}; S.set.nick = k;
      var id = (h.ch && h.ch.i) || Math.random().toString(36).slice(2, 10); h.ch = { i: id, s: (h.ch && h.ch.s) || T, d: d };
      save(); w.remove(); render();
      share('تحدّي «' + h.name + '» لمدة ' + d + ' يوم 💪 افتح Habit Mentality ← العادات ← «استلام تحدّي» وألصق الكود:\nHMCH1.' + b64e({ i: id, n: h.name, ic: h.ic || '', d: d, q: h.q || null }), 'تحدّي صديق');
    };
  };
  window.hmChGet = function () {
    var w = modal('<h3>📥 استلام تحدّي</h3><div class="mut">ألصق الكود اللي صاحبك بعته (بيبدأ بـ HMCH1).</div><textarea id="hmChC" rows="3" style="width:100%;margin-top:8px;direction:ltr"></textarea><div class="row" style="margin-top:12px;gap:8px"><button class="pri" id="hmChOk">ابدأ التحدّي</button><button id="hmChX">إلغاء</button></div>');
    w.querySelector('#hmChX').onclick = function () { w.remove(); };
    w.querySelector('#hmChOk').onclick = function () {
      var o = parse(w.querySelector('#hmChC').value, 'HMCH1');
      if (!o || typeof o.n !== 'string' || !/^[a-z0-9]{4,12}$/.test(String(o.i)) || DUR.indexOf(+o.d) < 0) return say('الكود مش صحيح');
      if ((S.habits || []).some(function (h) { return h.ch && h.ch.i === o.i; })) return say('انت داخل التحدّي ده بالفعل');
      var h = { id: 'ch' + o.i, name: o.n.slice(0, 40), ic: String(o.ic || '').slice(0, 4) || '🤝', created: T, freq: { t: 'daily' }, ch: { i: o.i, s: T, d: +o.d } };
      if (o.q && +o.q.t > 0 && +o.q.s > 0) h.q = { u: String(o.q.u || '').slice(0, 12), t: Math.min(1e6, +o.q.t), s: Math.min(1e6, +o.q.s) };
      S.habits.push(h); save(); w.remove(); render(); say('🤝 بدأ التحدّي: ' + h.name);
    };
  };
  window.hmChMine = function (id) {
    var h = H(id); if (!h || !h.ch) return;
    share('تقدّمي في تحدّي «' + h.name + '» 📊\nHMCP1.' + b64e({ i: h.ch.i, k: nick(), b: bits(h) }), 'تقدّمي في التحدّي');
  };
  window.hmChCmp = function (id) {
    var h = H(id); if (!h || !h.ch) return;
    var w = modal('<h3>⚖️ قارن مع صديقك</h3><div class="mut">ألصق «كود التقدّم» (HMCP1) اللي صاحبك بعته.</div><textarea id="hmChC" rows="3" style="width:100%;margin-top:8px;direction:ltr"></textarea><div class="row" style="margin-top:12px;gap:8px"><button class="pri" id="hmChOk">قارن</button><button id="hmChX">إغلاق</button></div><div id="hmChR" style="margin-top:12px"></div>');
    w.querySelector('#hmChX').onclick = function () { w.remove(); };
    w.querySelector('#hmChOk').onclick = function () {
      var o = parse(w.querySelector('#hmChC').value, 'HMCP1');
      if (!o || o.i !== h.ch.i || typeof o.b !== 'string' || !/^[01]{1,60}$/.test(o.b)) return say('الكود مش بتاع نفس التحدّي');
      var mine = bits(h), fr = o.b, nm = String(o.k || 'صاحبك').slice(0, 16);
      function row(n, b) { var c = (b.match(/1/g) || []).length, p = Math.round(c / h.ch.d * 100); return '<div style="margin-top:8px"><div class="row sp"><b>' + esc(n) + '</b><span>' + c + ' / ' + h.ch.d + ' يوم · 🔥 أطول سلسلة ' + streak(b) + '</span></div><div style="height:8px;border-radius:6px;background:#8883;overflow:hidden;margin-top:4px"><div style="height:100%;width:' + p + '%;background:var(--hm-ok,#22c55e)"></div></div></div>'; }
      var a = (mine.match(/1/g) || []).length, b2 = (fr.match(/1/g) || []).length, res = a === b2 ? 'تعادل 🤝' : a > b2 ? 'انت متقدّم 🏆' : esc(nm) + ' متقدّم 💪';
      var r = w.querySelector('#hmChR'); while (r.firstChild) r.removeChild(r.firstChild);
      r.appendChild(frag(row(nick(), mine) + row(nm, fr) + '<div style="margin-top:10px"><b>' + res + '</b></div>'));
    };
  };
  function card() {
    var act = (S.habits || []).filter(function (h) { return h.ch; });
    var list = act.map(function (h) {
      var c = (bits(h).match(/1/g) || []).length, day = Math.min(h.ch.d, Math.max(1, Math.round((new Date(T + 'T12:00') - new Date(h.ch.s + 'T12:00')) / 864e5) + 1));
      return '<div style="margin-top:8px;padding:8px;border-radius:10px;background:#8881"><div class="row sp"><b>' + esc((h.ic || '') + ' ' + h.name) + '</b><span class="mut">يوم ' + day + ' / ' + h.ch.d + ' · ✓ ' + c + '</span></div><div class="row" style="gap:6px;margin-top:6px"><button data-hm-click="hmChMine(\'' + esc(h.id) + '\')">📤 شارك تقدّمي</button><button data-hm-click="hmChCmp(\'' + esc(h.id) + '\')">⚖️ قارن</button></div></div>';
    }).join('');
    return '<div class="card" id="hm-chal"><b>🤝 تحدّي صديق</b><div class="mut">من غير حساب: ابعت كود، وقارنوا تقدّمكم.</div><div class="row" style="gap:8px;margin-top:8px"><button class="pri" data-hm-click="hmChNew()">ابدأ تحدّي</button><button data-hm-click="hmChGet()">استلام تحدّي</button></div>' + list + '</div>';
  }
  window.__hmCh = { bits: bits, streak: streak, parse: parse, enc: b64e };
  var _r = render;
  render = function () {
    var r = _r.apply(this, arguments);
    try { if (tab === 'habits') { var v = document.getElementById('v'); if (v) { var o = document.getElementById('hm-chal'); if (o) o.remove(); v.appendChild(frag(card())); } } } catch (e) { }
    return r;
  };
  window.render = render;
})();
