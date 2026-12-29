/* hm-live-themes: ثيمات تفاعلية + 6 ثيمات مواسم (صيف، شتاء، امتحانات، رمضان، العيد الصغير، العيد الكبير).
   طبقة كانفس خفيفة (pointer-events:none) فوق أي ثيم: الحركة بتتفاعل مع تقدّمك النهارده (كل ما تخلّص أكتر بتبقى أحيا وأنور)،
   بتنفجر احتفال لما تنجز عادة (وأكبر عند 100%)، وبتتحرك مع لمسك. بتحترم «تقليل الحركة» وبتقف لما التطبيق في الخلفية.
   لا بتغيّر أي بيانات عادات. إعدادات: S.set.lfx (false=إيقاف)، lfxAuto (false=بدون اقتراح مواسم)، lfxA/lfxB (فترة الامتحانات). */
(function () {
  'use strict';
  if (window.__hmLfx || window.__hmBg) return; window.__hmLfx = 1;
  var tr = function (a, b) { try { return window.__hmTr ? window.__hmTr(a, b) : a; } catch (e) { return a; } };
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  var RM = false; try { RM = matchMedia('(prefers-reduced-motion:reduce)').matches; } catch (e) { }

  /* ---------- ثيمات المواسم (بتتضاف آخر TH، وبتظهر في كارت مخصوص مش في الشبكة العادية) ---------- */
  var SEASON = [
    ['الصيف', '#f59e0b', '#0ea5e9', '#fde047', 'summer'],
    ['الشتاء', '#3b82f6', '#1e3a8a', '#bae6fd', 'winter'],
    ['الامتحانات', '#6366f1', '#0f766e', '#fbbf24', 'exam'],
    ['رمضان', '#c9a227', '#1b2a5c', '#f5d76e', 'ramadan'],
    ['العيد الصغير', '#ec4899', '#7c3aed', '#fcd34d', 'fitr'],
    ['العيد الكبير', '#16a34a', '#a16207', '#facc15', 'adha']
  ];
  var IDX = {}, KIND_BY_NAME = {};
  try {
    SEASON.forEach(function (s) {
      var i = TH.findIndex(function (x) { return x.split('|')[0] === s[0]; });
      if (i < 0) { TH.push(s.slice(0, 4).join('|')); i = TH.length - 1; }
      IDX[s[4]] = i; KIND_BY_NAME[s[0]] = s[4];
    });
  } catch (e) { return; }

  var NAMES = { summer: ['☀️ الصيف', '☀️ Summer'], winter: ['❄️ الشتاء', '❄️ Winter'], exam: ['📚 الامتحانات', '📚 Exams'], ramadan: ['🌙 رمضان', '🌙 Ramadan'], fitr: ['🎈 العيد الصغير', '🎈 Eid al-Fitr'], adha: ['✨ العيد الكبير', '✨ Eid al-Adha'] };

  /* ---------- التاريخ الهجري (Intl) ---------- */
  function hijri(d) {
    try {
      var p = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { day: 'numeric', month: 'numeric', year: 'numeric' }).formatToParts(d), o = {};
      p.forEach(function (x) { if (x.type === 'day' || x.type === 'month' || x.type === 'year') o[x.type] = parseInt(x.value, 10); });
      return o.month ? o : null;
    } catch (e) { return null; }
  }
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  /* الموسم الحالي (للاقتراح): بالأولوية العيد > رمضان > الامتحانات > الصيف/الشتاء */
  function season(now) {
    var d = now || new Date(), h = hijri(d), s = S.set || {}, t = iso(d);
    if (h) {
      if (h.month === 10 && h.day <= 4) return { k: 'fitr', key: 'fitr-' + h.year };
      if (h.month === 12 && h.day >= 9 && h.day <= 13) return { k: 'adha', key: 'adha-' + h.year };
      if (h.month === 9) return { k: 'ramadan', key: 'ram-' + h.year };
    }
    if (s.lfxA && s.lfxB && t >= s.lfxA && t <= s.lfxB) return { k: 'exam', key: 'exam-' + s.lfxA };
    var m = d.getMonth() + 1;
    if (m >= 6 && m <= 8) return { k: 'summer', key: 'sum-' + d.getFullYear() };
    if (m === 12 || m <= 2) return { k: 'winter', key: 'win-' + (m === 12 ? d.getFullYear() : d.getFullYear() - 1) };
    return null;
  }
  function curKind() { try { var n = TH[(S.set || {}).theme || 0].split('|')[0]; return KIND_BY_NAME[n] || 'orbs'; } catch (e) { return 'orbs'; } }
  function curColors() { try { var t = TH[(S.set || {}).theme || 0].split('|'); return [t[1], t[2], t[3]]; } catch (e) { return ['#38bdf8', '#818cf8', '#34d399']; } }

  /* ---------- تقدّم النهارده (للتفاعل) ---------- */
  var prev = null, pct = 0, doneN = 0;
  function progress() {
    try {
      var d = 0, n = 0, today = (typeof T !== 'undefined') ? T : iso(new Date());
      (S.habits || []).forEach(function (h) { if (h.ar) return; var c = dayCls(h, today); if (c === 'done') { d++; n++; } else if (c === 'fail' || c === 'pend') n++; });
      return { d: d, n: n, p: n ? Math.round(100 * d / n) : 0 };
    } catch (e) { return { d: 0, n: 0, p: 0 }; }
  }

  /* ---------- الكانفس والجسيمات ---------- */
  var cv, cx, W = 0, H = 0, DPR = 1, P = [], raf = 0, last = 0, ptr = { x: -999, y: -999, vx: 0, vy: 0 }, time = 0, kind = 'orbs', cols = ['#38bdf8', '#818cf8', '#34d399'];
  var CFG = {
    orbs: { n: 12 },
    summer: { n: 18, g: ['✦', '○'], burst: ['☀️', '✨', '🌊'] },
    winter: { n: 26, g: ['❄', '•'], burst: ['❄️', '✨', '☃️'] },
    exam: { n: 12, g: ['📚', '✏️', '📝', '⏰'], burst: ['✅', '⭐', '📚'] },
    ramadan: { n: 16, g: ['✦', '✧'], burst: ['⭐', '🌙', '✨'] },
    fitr: { n: 14, g: ['🎈', '🎊', '✨'], burst: ['🎉', '🎈', '🎊', '✨'] },
    adha: { n: 16, g: ['✨', '⭐', '✦'], burst: ['⭐', '✨', '🌙'] }
  };
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function mk(first) {
    var c = CFG[kind] || CFG.orbs, p = { x: rnd(0, W), y: first ? rnd(0, H) : -20, s: rnd(10, 22), ph: rnd(0, 6.28), life: 0, g: c.g ? pick(c.g) : null, c: pick(cols), a: rnd(.25, .55), vx: 0, vy: rnd(.25, .8) };
    if (kind === 'summer') { p.y = first ? rnd(0, H) : H + 20; p.vy = -rnd(.3, .9); p.s = rnd(8, 20); }
    else if (kind === 'exam' || kind === 'fitr') { p.y = first ? rnd(0, H) : H + 20; p.vy = -rnd(.25, .7); p.s = rnd(16, 26); p.a = rnd(.3, .5); }
    else if (kind === 'winter') { p.vy = rnd(.5, 1.4); p.s = rnd(8, 18); p.a = rnd(.35, .7); p.c = '#ffffff'; }
    else if (kind === 'ramadan') { p.y = rnd(0, H * .7); p.vy = 0; p.s = rnd(8, 16); p.c = '#f5d76e'; }
    else if (kind === 'adha') { p.vy = rnd(.15, .5); p.c = '#facc15'; }
    else { p.y = first ? rnd(0, H) : H + 40; p.vy = -rnd(.15, .5); p.s = rnd(40, 110); p.a = rnd(.05, .12); }
    return p;
  }
  function fit() {
    DPR = Math.min(window.devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight;
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); cv.style.width = W + 'px'; cv.style.height = H + 'px'; cx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  function ensure() {
    if (cv) return;
    cv = el('canvas'); cv.id = 'hm-lfx'; cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:24;opacity:1';
    document.body.appendChild(cv); cx = cv.getContext('2d'); fit(); addEventListener('resize', fit);
  }
  function target() { var c = CFG[kind] || CFG.orbs; return Math.round(c.n * (.55 + .6 * (pct / 100))); }
  function sync() {
    var k = curKind(), c = curColors();
    if (k !== kind || c.join() !== cols.join()) { kind = k; cols = c; P = []; }
    var want = target(), amb = P.filter(function (p) { return !p.b; }).length;
    while (amb < want) { P.push(mk(true)); amb++; }
    if (amb > want + 4) { var drop = amb - want; P = P.filter(function (p) { if (!p.b && drop > 0) { drop--; return false; } return true; }); }
  }
  function enabled() { return !RM && (S.set || {}).lfx !== false; }

  function burst(x, y, big) {
    var c = CFG[kind] || CFG.orbs, n = big ? 70 : 16;
    for (var i = 0; i < n; i++) {
      var a = big ? rnd(-3.4, -.1) : rnd(0, 6.28), v = big ? rnd(3, 9) : rnd(1.5, 4.5), g = c.burst ? pick(c.burst) : null;
      P.push({ b: 1, x: big ? rnd(W * .15, W * .85) : x, y: big ? H * .9 : y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, s: g ? rnd(14, 26) : rnd(3, 7), g: g, c: pick(cols), a: 1, life: 0, max: rnd(70, 120) });
    }
  }

  function step(dt) {
    var i, p, k = kind;
    for (i = P.length - 1; i >= 0; i--) {
      p = P[i];
      if (p.b) { p.vy += .12; p.x += p.vx; p.y += p.vy; p.vx *= .985; p.life++; p.a = Math.max(0, 1 - p.life / p.max); if (p.life >= p.max || p.y > H + 40) P.splice(i, 1); continue; }
      /* دفع بسيط من اللمس */
      var dx = p.x - ptr.x, dy = p.y - ptr.y, d2 = dx * dx + dy * dy;
      if (d2 < 9000) { var f = (1 - d2 / 9000) * 3; p.x += (dx / (Math.sqrt(d2) + 1)) * f + ptr.vx * .06; p.y += (dy / (Math.sqrt(d2) + 1)) * f + ptr.vy * .06; }
      p.ph += .02 * dt;
      if (k === 'ramadan') { p.a = .25 + .5 * Math.abs(Math.sin(p.ph * 2)) * (.5 + pct / 200); continue; }
      p.x += Math.sin(p.ph) * .4 * dt; p.y += p.vy * dt;
      if (k === 'orbs') p.x += Math.sin(p.ph * .5) * .3;
      if (p.vy > 0 ? p.y > H + 30 : p.y < -40) { var n = mk(false); P[i] = n; }
    }
  }

  function draw() {
    cx.clearRect(0, 0, W, H);
    var k = kind, glow = .35 + .65 * (pct / 100), i, p;
    /* وهج خلفي بيزيد مع التقدّم */
    if (k === 'summer') { var g = cx.createRadialGradient(W * .85, -20, 10, W * .85, -20, H * .6); g.addColorStop(0, 'rgba(253,224,71,' + (.28 * glow) + ')'); g.addColorStop(1, 'rgba(253,224,71,0)'); cx.fillStyle = g; cx.fillRect(0, 0, W, H); }
    if (k === 'winter') { var g2 = cx.createLinearGradient(0, 0, 0, H * .5); g2.addColorStop(0, 'rgba(186,230,253,' + (.16 * glow) + ')'); g2.addColorStop(1, 'rgba(186,230,253,0)'); cx.fillStyle = g2; cx.fillRect(0, 0, W, H); }
    if (k === 'ramadan' || k === 'adha') { cx.font = '30px serif'; cx.globalAlpha = .55 + .4 * glow; cx.textAlign = 'center'; cx.fillText('🌙', W * .08, 170 + Math.sin(time * .0008) * 4); cx.globalAlpha = 1; }
    if (k === 'ramadan') { /* فوانيس معلّقة بتنوّر مع التقدّم */
      for (i = 0; i < 3; i++) {
        var bx = W * (.07 + .09 * i), sw = Math.sin(time * .0011 + i * 1.7) * 10, top = 0, len = 46 + i * 12;
        cx.strokeStyle = 'rgba(245,215,110,.35)'; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(bx, top); cx.lineTo(bx + sw, len); cx.stroke();
        cx.globalAlpha = .35 + .65 * glow; cx.font = '30px serif'; cx.textAlign = 'center'; cx.fillText('🏮', bx + sw, len + 22);
        if (glow > .5) { var gl = cx.createRadialGradient(bx + sw, len + 12, 2, bx + sw, len + 12, 46); gl.addColorStop(0, 'rgba(255,200,80,' + (.35 * (glow - .4)) + ')'); gl.addColorStop(1, 'rgba(255,200,80,0)'); cx.fillStyle = gl; cx.fillRect(bx + sw - 50, len - 40, 100, 100); }
        cx.globalAlpha = 1;
      }
    }
    cx.textAlign = 'center'; cx.textBaseline = 'middle';
    for (i = 0; i < P.length; i++) {
      p = P[i]; cx.globalAlpha = Math.max(0, Math.min(1, p.a * (p.b ? 1 : (.6 + .5 * glow))));
      if (p.g) { cx.font = Math.round(p.s) + 'px serif'; cx.fillStyle = p.c; cx.fillText(p.g, p.x, p.y); }
      else if (k === 'orbs' && !p.b) { var og = cx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.s); og.addColorStop(0, p.c); og.addColorStop(1, 'rgba(0,0,0,0)'); cx.fillStyle = og; cx.beginPath(); cx.arc(p.x, p.y, p.s, 0, 6.283); cx.fill(); }
      else { cx.fillStyle = p.c; cx.beginPath(); cx.arc(p.x, p.y, p.s / 2, 0, 6.283); cx.fill(); }
    }
    cx.globalAlpha = 1;
  }

  function loop(t) {
    raf = 0;
    if (!enabled() || document.hidden) { if (cv) cv.style.display = 'none'; return; }
    if (cv) cv.style.display = '';
    var dtms = t - last; if (dtms < 33) { raf = requestAnimationFrame(loop); return; }
    last = t; time = t; ptr.vx *= .9; ptr.vy *= .9;
    step(Math.min(dtms / 16.7, 3)); draw();
    raf = requestAnimationFrame(loop);
  }
  function start() { if (!enabled()) { if (cv) cv.style.display = 'none'; return; } ensure(); sync(); if (!raf) raf = requestAnimationFrame(loop); }

  addEventListener('pointermove', function (e) { ptr.vx = e.clientX - ptr.x; ptr.vy = e.clientY - ptr.y; ptr.x = e.clientX; ptr.y = e.clientY; }, { passive: true });
  addEventListener('pointerdown', function (e) { ptr.x = e.clientX; ptr.y = e.clientY; ptr.lx = e.clientX; ptr.ly = e.clientY; if (enabled() && cv) { var c = CFG[kind] || CFG.orbs, n = 5; for (var i = 0; i < n; i++) { var a = rnd(0, 6.28), v = rnd(1, 2.6), g = c.burst ? pick(c.burst) : null; P.push({ b: 1, x: e.clientX, y: e.clientY, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, s: g ? rnd(11, 16) : rnd(2, 4), g: g, c: pick(cols), a: 1, life: 0, max: 40 }); } } }, { passive: true });
  addEventListener('pointerup', function () { ptr.x = ptr.y = -999; }, { passive: true });
  addEventListener('pointercancel', function () { ptr.x = ptr.y = -999; }, { passive: true });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) start(); });

  /* ---------- تفاعل مع الإنجاز ---------- */
  function onState() {
    var r = progress(); pct = r.p;
    if (prev && prev.day === ((typeof T !== 'undefined') ? T : '')) {
      if (r.d > prev.d && enabled() && cv) {
        var x = ptr.lx != null ? ptr.lx : W / 2, y = ptr.ly != null ? ptr.ly : H * .6;
        if (r.n && r.d >= r.n) burst(0, 0, true); else burst(x, y, false);
      }
    }
    prev = { d: r.d, day: (typeof T !== 'undefined') ? T : '' };
    start();
  }

  /* ---------- اقتراح الموسم (مرة لكل موسم، وبموافقتك) ---------- */
  function suggest() {
    try {
      var s = S.set = S.set || {}; if (s.lfxAuto === false) return;
      if (document.getElementById('hm-lfx-sg') || !(S.habits || []).length) return;
      var se = season(); if (!se) return; s.lfxSeen = s.lfxSeen || {};
      var shown = s.lfxSeen[se.key] || 0; if (shown >= 2) return; /* بيظهر مرتين بالكتير لكل موسم، وبيختفي لوحده */
      var idx = IDX[se.k]; if (idx == null || (s.theme || 0) === idx) { s.lfxSeen[se.key] = 9; save(); return; }
      var bx = el('div'); bx.id = 'hm-lfx-sg'; bx.setAttribute('role', 'dialog'); bx.setAttribute('aria-label', tr('اقتراح ثيم', 'Theme suggestion'));
      bx.style.cssText = 'position:fixed;left:12px;right:12px;top:calc(env(safe-area-inset-top,0px) + 10px);z-index:99000;background:var(--card,#1c1c24);color:var(--tx,#fff);border:1px solid var(--bd,#8886);border-radius:16px;padding:10px 12px;box-shadow:0 8px 28px rgba(0,0,0,.45);line-height:1.6;pointer-events:none';
      var nm = NAMES[se.k];
      bx.appendChild(el('div', '', tr('حلّ موسم ' + nm[0] + ' — تحب تفعّل الثيم التفاعلي بتاعه؟', 'It’s ' + nm[1] + ' season — turn on its interactive theme?')));
      var row = el('div'); row.style.cssText = 'display:flex;gap:8px;margin-top:8px';
      var no = el('button', 'sec', tr('لاحقًا', 'Later')); no.type = 'button'; no.style.cssText = 'flex:1;min-height:44px;pointer-events:auto';
      var ys = el('button', 'pri', tr('فعّله', 'Turn on')); ys.type = 'button'; ys.style.cssText = 'flex:1;min-height:44px;pointer-events:auto';
      var tm = setTimeout(function () { bx.remove(); }, 12000);
      function done(all) { clearTimeout(tm); if (all) s.lfxSeen[se.key] = 9; try { save(); } catch (e) { } bx.remove(); }
      s.lfxSeen[se.key] = shown + 1; try { save(); } catch (e) { }
      no.onclick = function () { done(true); }; ys.onclick = function () { done(true); try { sset('theme', idx); } catch (e) { } };
      row.appendChild(no); row.appendChild(ys); bx.appendChild(row); document.body.appendChild(bx);
    } catch (e) { }
  }

  /* ---------- واجهة الإعدادات: كارت داخل «الإعدادات» قبل التذكيرات ---------- */
  function card() {
    var s = S.set || {}, cur = s.theme || 0, h = '<div class="card"><h3>' + tr('🎨 المظهر — ثيمات المواسم التفاعلية', '🎨 Appearance — interactive seasonal themes') + '</h3>' +
      '<div class="thg">' + SEASON.map(function (x) {
        var i = IDX[x[4]], nm = NAMES[x[4]];
        return '<button class="th ' + (cur === i ? 'on' : '') + '" data-hm-click="sset(\'theme\',' + i + ')"><i style="background:linear-gradient(135deg,' + x[1] + ',' + x[2] + ' 60%,' + x[3] + ')"></i>' + tr(nm[0], nm[1]) + '</button>';
      }).join('') + '</div>' +
      '<label class="chk" style="margin-top:10px"><input type="checkbox" ' + (s.lfx !== false ? 'checked' : '') + ' data-hm-change="sset(\'lfx\',this.checked)">' + tr('✨ حركة تفاعلية (كل الثيمات): بتحيا مع إنجازك وبتحتفل لما تنجز وبتتحرك مع لمسك', '✨ Interactive motion (all themes): comes alive with your progress, celebrates your wins, reacts to touch') + '</label>' +
      '<label class="chk"><input type="checkbox" ' + (s.lfxAuto !== false ? 'checked' : '') + ' data-hm-change="sset(\'lfxAuto\',this.checked)">' + tr('🗓️ اقترح عليّا ثيم الموسم (رمضان، العيدين، الصيف، الشتاء، الامتحانات)', '🗓️ Suggest the seasonal theme (Ramadan, Eids, summer, winter, exams)') + '</label>' +
      '<div class="row" style="margin-top:8px;gap:8px;flex-wrap:wrap"><span>' + tr('📚 فترة الامتحانات', '📚 Exam period') + '</span><input type="date" value="' + (s.lfxA || '') + '" data-hm-change="sset(\'lfxA\',this.value)" aria-label="' + tr('من', 'From') + '"><input type="date" value="' + (s.lfxB || '') + '" data-hm-change="sset(\'lfxB\',this.value)" aria-label="' + tr('إلى', 'To') + '"></div>' +
      '<div class="mut" style="margin-top:6px">' + tr('التاريخ الهجري بيتحسب من تقويم الجهاز وممكن يختلف يوم عن الرؤية الرسمية. الحركة بتقف لو «تقليل الحركة» شغّال في الجهاز.', 'Hijri dates come from the device calendar and may differ by a day from the official sighting. Motion is off when the device has “reduce motion” on.') + '</div></div>';
    return h;
  }
  try {
    var _v = window.vSet || (typeof vSet === 'function' ? vSet : null);
    if (_v) {
      vSet = function () {
        var h = _v.apply(this, arguments);
        try {
          /* شيل أزرار المواسم من الشبكة العادية (عنوانها «50 تصميمًا») وحطّها في كارتها */
          for (var k in IDX) h = h.replace(new RegExp('<button class="th [^"]*" data-hm-click="sset\\(\'theme\',' + IDX[k] + '\\)">.*?</button>', 's'), '');
          var m = '<h2>التذكيرات</h2>'; h = h.indexOf(m) >= 0 ? h.replace(m, function () { return card() + m; }) : h + card();
        } catch (e) { console.error('hm-lfx ui', e); }
        return h;
      };
      window.vSet = vSet;
    }
  } catch (e) { console.error('hm-lfx vSet', e); }

  /* ---------- ربط بالتطبيق ---------- */
  try {
    var _at = window.applyTheme; if (typeof _at === 'function') window.applyTheme = applyTheme = function () { var r = _at.apply(this, arguments); try { if (cv || enabled()) { sync(); start(); } } catch (e) { } return r; };
  } catch (e) { }
  try {
    var _r = window.render; if (typeof _r === 'function') window.render = render = function () { var r = _r.apply(this, arguments); try { onState(); } catch (e) { } return r; };
  } catch (e) { }
  window.__hmLfxApi = { suggest: suggest, season: season, hijri: hijri, kind: curKind, burst: function (b) { burst(W / 2, H / 2, !!b); }, idx: IDX, count: function () { return P.length; }, pct: function () { return pct; } };
  setTimeout(function () { try { onState(); suggest(); } catch (e) { } }, 1500);
})();
