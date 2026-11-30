/* hm-jarvis: وضع JARVIS — إحاطة يومية من سجلك الفعلي، «رتّب يومي»، تدخّل قبل التعثّر (داخل التطبيق)،
   ضبط صعوبة الأهداف الكمية، محاكي «لو…»، ومظهر HUD اختياري. كله محلي وبدون إنترنت.
   الإعدادات: S.set.jv (false = إيقاف الإحاطة)، S.set.hud، S.set.lt (أوقات التسجيل المعتادة)، S.set.jvAdj، S.set.sched[يوم]. */
(function () {
  'use strict';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function frag(h) { var d = new DOMParser().parseFromString('<body>' + h + '</body>', 'text/html'), f = document.createDocumentFragment(); while (d.body.firstChild) f.appendChild(document.adoptNode(d.body.firstChild)); return f; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function set() { S.set = S.set || {}; return S.set; }
  function sv() { try { save(); } catch (e) { } }
  function say(m) { try { toast(m); } catch (e) { } }
  function acts() { return (S.habits || []).filter(function (h) { return !h.ar && !(h.hid && h.hid.a); }); }
  function pending(h) { try { return dayCls(h, T) === 'pend'; } catch (e) { return false; } }

  /* ---------- أوقات التسجيل المعتادة ---------- */
  function rec(id) {
    var s = set(), lt = s.lt = s.lt || {}, a = lt[id] = lt[id] || [], d = new Date(); a.push(d.getHours() * 60 + d.getMinutes()); if (a.length > 14) a.shift();
  }
  function typical(h) {
    var a = ((set().lt || {})[h.id] || []).slice().sort(function (x, y) { return x - y; }); if (a.length < 3) return null; return a[Math.floor(a.length / 2)];
  }
  function hhmm(m) { return pad(Math.floor(m / 60)) + ':' + pad(m % 60); }
  var _lvl = window.lvl;
  if (typeof _lvl === 'function') {
    window.lvl = function (id, l) {
      var r = _lvl.apply(this, arguments);
      try { if (date === T && l >= 1) { var o = lg(date, id); if (o && o.l >= 1) { rec(id); sv(); } } } catch (e) { }
      return r;
    };
  }

  /* ---------- احتمال التعثّر (نفس صيغة كارت «معرّضة للتعثّر») ---------- */
  function risk(h) {
    var wd = wIdx(T), wf = 0, wn = 0, rf = 0, rn = 0, i, x, s;
    for (i = 1; i <= 84; i++) { x = addD(T, -i); if (x < h.created) break; s = st(h, x); if (s === null || (S.frz && S.frz[x])) continue; if (wIdx(x) === wd) { wn++; if (s === 0) wf++; } if (i <= 7) { rn++; if (s === 0) rf++; } }
    if (wn + rn < 4) return null; var y = st(h, addD(T, -1));
    return Math.round((.5 * (wn ? wf / wn : .3) + .35 * (rn ? rf / rn : .3) + .15 * (y === 0 ? 1 : 0)) * 100);
  }
  function atRisk() { return acts().filter(pending).map(function (h) { return { h: h, p: risk(h) }; }).filter(function (x) { return x.p != null && x.p >= 40; }).sort(function (a, b) { return b.p - a.p; }); }

  /* ---------- الإحاطة ---------- */
  function greeting() { var h = new Date().getHours(); return h < 5 ? 'سهران؟' : h < 12 ? 'صباح الخير' : h < 17 ? 'نهارك سعيد' : h < 21 ? 'مساء الخير' : 'مساء النور'; }
  function briefing() {
    var ds = {}, tasks = [], L = [], rk = atRisk(), streaks = [];
    try { ds = dayStat(T); } catch (e) { }
    tasks = (((S.days || {})[T] || {}).tasks || []).filter(function (t) { return t && !t.d; });
    acts().filter(pending).forEach(function (h) { var c = 0; try { c = cur(h); } catch (e) { } if (c >= 3) streaks.push({ h: h, c: c }); });
    streaks.sort(function (a, b) { return b.c - a.c; });
    L.push(greeting() + '. ' + (ds.due ? 'عندك ' + (ds.pend || 0) + ' عادة متبقية من ' + ds.due + (tasks.length ? ' و' + tasks.length + ' مهمة' : '') + '.' : (tasks.length ? 'عندك ' + tasks.length + ' مهمة.' : 'يومك فاضي — استغله.')));
    if (rk[0]) L.push('⚠️ أخطر حاجة النهارده: «' + rk[0].h.name + '» (خطر ' + rk[0].p + '%). ابدأ بنسختها الصغيرة.');
    if (streaks[0]) L.push('🔥 سلسلة «' + streaks[0].h.name + '» (' + streaks[0].c + ' يوم) لسه مستنية تسجيل النهارده.');
    try { var pl = window.__hmPlan && window.__hmPlan.planLine && window.__hmPlan.planLine(); if (pl) L.push('🎯 ' + String(pl)); } catch (e) { }
    if (!rk.length && ds.due && !ds.pend) L.push('✅ خلّصت عادات النهارده كلها.');
    return { lines: L, risk: rk, ds: ds, tasks: tasks };
  }
  function speak(txt) {
    try { var u = new SpeechSynthesisUtterance(txt); u.lang = 'ar-EG'; u.rate = 1; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) { say('الصوت مش متاح على الجهاز'); }
  }
  window.hmJvSpeak = function () { speak(briefing().lines.join(' ')); };

  /* ---------- رتّب يومي ---------- */
  function hrOf(tm) { var m = /^(\d{2}):(\d{2})$/.exec(tm || ''); return m ? +m[1] : null; }
  function planDay() {
    var tasks = (((S.days || {})[T] || {}).tasks || []), occ = {}, out = [], now = new Date(), start = Math.max(7, now.getHours() + 1), i;
    tasks.forEach(function (t) { var h = hrOf(t.tm); if (h != null) occ[h] = 1; });
    var hs = acts().filter(pending).map(function (h) { return { h: h, m: typical(h) }; }).filter(function (x) { return x.m != null; });
    hs.forEach(function (x) { var hr = Math.floor(x.m / 60); occ[hr] = 1; out.push({ k: 'h', at: x.m, name: x.h.name, id: x.h.id }); });
    var todo = tasks.map(function (t, k) { return { t: t, k: k }; }).filter(function (x) { return !x.t.d && hrOf(x.t.tm) == null; }).sort(function (a, b) { return (b.t.p || 0) - (a.t.p || 0) || (b.t.pl ? 1 : 0) - (a.t.pl ? 1 : 0); });
    var hr = start, left = 0;
    todo.forEach(function (x) { while (hr <= 22 && occ[hr]) hr++; if (hr > 22) { left++; return; } occ[hr] = 1; out.push({ k: 't', at: hr * 60, name: x.t.t, ti: x.k }); hr++; });
    out.sort(function (a, b) { return a.at - b.at; });
    return { items: out, left: left };
  }
  window.hmJvPlan = function () {
    var old = document.getElementById('hm-jvp'); if (old) old.remove();
    var p = planDay(), w = document.createElement('div'); w.id = 'hm-jvp'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#000a;display:flex;align-items:flex-end;justify-content:center';
    var h = '<div class="card" style="width:100%;max-width:560px;margin:0;border-radius:18px 18px 0 0;padding:16px;max-height:90vh;overflow:auto"><h3>🗓️ ترتيب يومك المقترح</h3>' +
      (p.items.length ? p.items.map(function (x) { return '<div class="row sp" style="padding:6px 0;border-top:1px solid var(--ln)"><b>' + hhmm(x.at) + '</b><span>' + (x.k === 'h' ? '🔁 ' : '📌 ') + esc(x.name) + '</span></div>'; }).join('') : '<div class="mut">مفيش حاجة تتجدول — ضيف مهام أو سجّل عادات كام يوم عشان أتعلم أوقاتك.</div>') +
      (p.left ? '<div class="mut" style="margin-top:6px">⚠️ ' + p.left + ' مهمة مش لاقيلها وقت النهارده — أجّلها أو قلّل.</div>' : '') +
      '<div class="mut" style="margin-top:6px">🔁 = وقتك المعتاد للعادة (بيتعلّم من تسجيلاتك)، 📌 = مهمة هتتحط في ساعتها.</div>' +
      '<div class="row" style="gap:8px;margin-top:12px"><button class="pri" id="jvok">طبّق</button><button id="jvx">إلغاء</button></div></div>';
    w.appendChild(frag(h)); document.body.appendChild(w);
    w.addEventListener('click', function (e) { if (e.target === w) w.remove(); });
    w.querySelector('#jvx').onclick = function () { w.remove(); };
    w.querySelector('#jvok').onclick = function () {
      var ts = ((S.days[T] || {}).tasks || []), n = 0; p.items.forEach(function (x) { if (x.k === 't' && ts[x.ti]) { ts[x.ti].tm = hhmm(x.at); n++; } });
      var sc = set().sched = set().sched || {}; sc[T] = {}; p.items.forEach(function (x) { if (x.k === 'h') sc[T][x.id] = hhmm(x.at); });
      w.remove(); sv(); try { window.__pv++; } catch (e) { } try { render(); } catch (e) { } say('✅ اتحطّ وقت لـ ' + n + ' مهمة');
    };
  };

  /* ---------- ضبط الصعوبة ---------- */
  function suggestions() {
    var adj = set().jvAdj || {}, out = [];
    acts().forEach(function (h) {
      if (!h.q || !(+h.q.t > 0) || !(+h.q.s > 0)) return; if (adj[h.id] && adj[h.id] >= addD(T, -14)) return;
      var ok = 0, n = 0, i, x, s; for (i = 1; i <= 14; i++) { x = addD(T, -i); if (x < h.created) break; s = st(h, x); if (s === null) continue; n++; if (s === 1) ok++; }
      if (n < 10) return; var r = ok / n, t = +h.q.t, s0 = +h.q.s, nt;
      if (r >= .9) nt = t + Math.max(s0, Math.round(t * .1 / s0) * s0); else if (r <= .4) nt = Math.max(s0, t - Math.max(s0, Math.round(t * .2 / s0) * s0)); else return;
      if (nt !== t) out.push({ h: h, from: t, to: nt, up: nt > t, r: Math.round(r * 100) });
    });
    return out;
  }
  window.hmJvAdj = function (id, yes) {
    var h = (S.habits || []).filter(function (x) { return x.id === id; })[0], s = suggestions().filter(function (x) { return x.h.id === id; })[0]; if (!h) return;
    set().jvAdj = set().jvAdj || {}; set().jvAdj[id] = T; if (yes && s) { h.q.t = s.to; }
    sv(); try { window.__pv++; } catch (e) { } try { render(); } catch (e) { }
  };

  /* ---------- محاكي «لو…» ---------- */
  function sim(h) {
    var ok = 0, n = 0, i, x, s; for (i = 1; i <= 28; i++) { x = addD(T, -i); if (x < h.created) break; s = st(h, x); if (s === null) continue; n++; if (s === 1) ok++; }
    var r = n ? ok / n : null, c = 0; try { c = cur(h); } catch (e) { }
    var u = h.q && h.q.t > 0 ? ' (' + esc(h.q.u || '') + ')' : '', f = function (cnt) { return cnt + ' مرة' + (h.q && h.q.t > 0 ? ' ≈ ' + Math.round(cnt * h.q.t) + u : ''); };
    return { r: r, rows: [
      ['📉 لو كمّلت زي آخر 4 أسابيع' + (r == null ? '' : ' (' + Math.round(r * 100) + '%)'), r == null ? 'محتاج بيانات أكتر' : f(Math.round(30 * r)) + ' من 30'],
      ['🎯 لو التزمت كل يوم 30 يوم', f(30) + ' · سلسلة ' + (c + 30) + ' يوم'],
      ['😬 لو فوّتّ يومين في الأسبوع', f(Math.round(30 * 5 / 7)) + ' من 30']] };
  }
  window.hmJvSim = function (id) {
    var h = (S.habits || []).filter(function (x) { return x.id === id; })[0], box = document.getElementById('jv-sim'); if (!box) return;
    if (!h) { box.replaceChildren(); return; } var s = sim(h);
    box.replaceChildren(frag(s.rows.map(function (r) { return '<div style="padding:4px 0"><div class="mut">' + r[0] + '</div><b>' + r[1] + '</b></div>'; }).join('')));
  };

  /* ---------- HUD ---------- */
  function css() {
    if (document.getElementById('hm-jv-css')) return; var s = document.createElement('style'); s.id = 'hm-jv-css';
    s.textContent = 'html[data-hud="1"]{--bg:#050b14!important;--card:#0a1827!important;--ink:#d9f4ff!important;--mut:#7fb3c8!important;--ln:#0e4a63!important;--ac:#00e5ff!important;--a1:#00b8d9!important;--a2:#2b6cff!important;--ac2:#ffb020!important}' +
      'html[data-hud="1"] body{background:radial-gradient(1100px 560px at 85% -8%,#0a2a44 0,#050b14 62%)!important}' +
      'html[data-hud="1"] .card,html[data-hud="1"] .td-card,html[data-hud="1"] .hm-sec{border:1px solid #0e4a63!important;box-shadow:0 0 14px #00e5ff1f,inset 0 0 18px #00e5ff0a!important}' +
      'html[data-hud="1"] .hm-ring,html[data-hud="1"] .an2-ring{filter:drop-shadow(0 0 6px #00e5ffaa)}' +
      'html[data-hud="1"] .pri{background:linear-gradient(90deg,#00b8d9,#2b6cff)!important;box-shadow:0 0 12px #00e5ff55}' +
      '#td-jarvis .jv-b{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}#td-jarvis select{width:100%}';
    document.head.appendChild(s);
  }
  function applyHud() { try { if (set().hud) document.documentElement.setAttribute('data-hud', '1'); else document.documentElement.removeAttribute('data-hud'); } catch (e) { } }
  window.hmJvHud = function () { set().hud = !set().hud; applyHud(); sv(); try { window.__pv++; } catch (e) { } try { render(); } catch (e) { } };
  window.hmJvOff = function () { set().jv = false; sv(); try { window.__pv++; } catch (e) { } try { render(); } catch (e) { } say('اتقفلت إحاطة JARVIS — بترجع من الإعدادات بإعادة التفعيل من أي مكان عبر الصوت/الكود'); };

  /* ---------- الكارت ---------- */
  function card() {
    var b = briefing(), sg = suggestions(), hs = acts();
    var h = '<section class="hm-sec" id="td-jarvis"><div class="hm-h">🤖 JARVIS · ' + esc(b.lines[0].slice(0, 46)) + '</div><div class="card">' +
      b.lines.map(function (l) { return '<div style="padding:3px 0">' + esc(l) + '</div>'; }).join('') +
      (b.risk.length ? '<div class="mut" style="margin-top:6px">عادات معرّضة للتعثّر: ' + b.risk.slice(0, 3).map(function (x) { return esc(x.h.name) + ' ' + x.p + '%'; }).join(' · ') + '</div>' : '') +
      '<div class="jv-b"><button data-hm-click="hmJvSpeak()">🔊 اسمعني</button><button class="pri" data-hm-click="hmJvPlan()">🗓️ رتّب يومي</button><button data-hm-click="hmJvHud()">🛰️ ' + (set().hud ? 'إيقاف HUD' : 'وضع HUD') + '</button></div>' +
      (sg.length ? '<div style="margin-top:10px"><b>📈 ضبط الصعوبة</b>' + sg.slice(0, 2).map(function (x) { return '<div class="row sp" style="gap:6px;padding:4px 0"><span>' + esc(x.h.name) + ': ' + (x.up ? 'ثابت ' + x.r + '% — ارفع الهدف' : 'صعب عليك (' + x.r + '%) — خفّف') + ' ' + x.from + ' ← ' + x.to + '</span><span><button data-hm-click="hmJvAdj(\'' + esc(x.h.id) + '\',1)">✔</button> <button data-hm-click="hmJvAdj(\'' + esc(x.h.id) + '\',0)">✕</button></span></div>'; }).join('') + '</div>' : '') +
      (hs.length ? '<div style="margin-top:10px"><b>🔮 لو…</b><select aria-label="اختر عادة" data-hm-change="hmJvSim(this.value)"><option value="">اختر عادة للمحاكاة</option>' + hs.map(function (x) { return '<option value="' + esc(x.id) + '">' + esc(x.name) + '</option>'; }).join('') + '</select><div id="jv-sim"></div></div>' : '') +
      '<div class="mut" style="margin-top:8px"><button data-hm-click="hmJvOff()" style="font-size:.75rem">إخفاء الإحاطة</button></div></div></section>';
    return h;
  }

  /* ---------- تدخّل قبل التعثّر (داخل التطبيق) ---------- */
  function nudge() {
    try {
      if (document.hidden || tab !== 'today' || set().jv === false || document.getElementById('lk') || document.documentElement.hasAttribute('hm-locked')) return;
      var d = new Date(), nowM = d.getHours() * 60 + d.getMinutes(), seen = {}; try { seen = JSON.parse(sessionStorage.getItem('hm_jvn') || '{}'); } catch (e) { }
      atRisk().some(function (x) {
        var m = typical(x.h), k = T + x.h.id; if (m == null || seen[k] || nowM < m - 10 || nowM > m + 90) return false;
        seen[k] = 1; try { sessionStorage.setItem('hm_jvn', JSON.stringify(seen)); } catch (e) { }
        say('⏰ وقت «' + x.h.name + '» (خطر ' + x.p + '%) — ابدأ بنسخة صغيرة: ' + (x.h.min ? x.h.min : '2 دقيقة')); return true;
      });
    } catch (e) { }
  }
  setInterval(nudge, 60000);

  /* ---------- التركيب ---------- */
  var _r = render;
  render = function () {
    var r = _r.apply(this, arguments);
    try {
      css(); applyHud();
      if (tab === 'today' && set().jv !== false) {
        var v = document.getElementById('v'), th = document.getElementById('td-habits');
        if (v && th && !document.getElementById('td-jarvis')) { var f = frag(card()); th.parentNode.insertBefore(f, th.nextSibling); }
      }
    } catch (e) { console.error('jarvis', e); }
    return r;
  };
  window.render = render;
  window.hmJvOn = function () { set().jv = true; sv(); try { window.__pv++; } catch (e) { } try { render(); } catch (e) { } };
  window.__hmJarvis = { briefing: briefing, planDay: planDay, suggestions: suggestions, sim: sim, risk: risk, typical: typical, rec: rec, atRisk: atRisk };
  try { css(); applyHud(); } catch (e) { }
})();
