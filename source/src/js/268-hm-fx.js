/* hm-fx: مؤثرات تنفيذ العادات متدرجة (أدنى < طبيعي < مثالي) + احتفال كبير لما كل عادات اليوم تخلص.
   فوق lvl()/pd() الموجودة؛ بتحترم «تقليل الحركة» وإعداد الصوت (S.set.fx) ومفيش بيانات بتتغيّر غير S.set.cf (علامة إن احتفال اليوم اتعرض). */
(function () {
  var RM = false; try { RM = matchMedia('(prefers-reduced-motion:reduce)').matches; } catch (x) { }
  function tr(a, b) { var L = 'ar'; try { L = LGR(); } catch (x) { } return L === 'ar' ? a : b; }
  function sfx() { return (S.set || {}).fx !== false; }
  var P = { x: innerWidth / 2, y: innerHeight * .6 }, AX;
  addEventListener('pointerdown', function (e) { P = { x: e.clientX, y: e.clientY }; if (!AX && sfx()) { try { AX = new (window.AudioContext || window.webkitAudioContext)(); if (AX.state === 'suspended') AX.resume(); } catch (x) { } } }, true);
  function vib(p) { try { if (sfx() && navigator.vibrate) navigator.vibrate(p); } catch (x) { } }
  function tone(seq, type, vol) {
    if (!sfx()) return;
    try {
      AX = AX || new (window.AudioContext || window.webkitAudioContext)(); if (AX.state === 'suspended') AX.resume();
      seq.forEach(function (a) {
        var o = AX.createOscillator(), g = AX.createGain(), z = AX.currentTime + a[1];
        o.type = a[3] || type || 'sine'; o.frequency.value = a[0]; g.gain.setValueAtTime(.0001, z);
        g.gain.exponentialRampToValueAtTime(a[4] || vol || .14, z + .015); g.gain.exponentialRampToValueAtTime(.0001, z + a[2]);
        o.connect(g); g.connect(AX.destination); o.start(z); o.stop(z + a[2] + .03);
      });
    } catch (x) { }
  }
  var COL = ['#34c38f', '#f5b83d', '#e0546f', '#5468d4', '#3cc2bd', '#ff9a3c', '#a99bff'];
  function layer(ms) {
    var d = document.createElement('div'); d.setAttribute('aria-hidden', 'true');
    d.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:9998;overflow:hidden'; document.body.appendChild(d);
    setTimeout(function () { d.remove(); }, ms || 2600); return d;
  }
  function particles(L, x, y, n, power, emo) {
    if (RM) return;
    for (var i = 0; i < n; i++) {
      var p = document.createElement('i'), a = Math.random() * Math.PI * 2, v = power * (.45 + Math.random() * .75), s = 6 + Math.random() * 8, em = emo && i % 4 === 0;
      p.style.cssText = 'position:absolute;left:' + x + 'px;top:' + y + 'px;font-style:normal;' + (em ? 'font-size:' + (16 + Math.random() * 12) + 'px' : 'width:' + s + 'px;height:' + s * 1.5 + 'px;border-radius:' + (i % 2 ? '50%' : '2px') + ';background:' + COL[i % COL.length]);
      if (em) p.textContent = emo[i % emo.length];
      var dx = Math.cos(a) * v, dy = Math.sin(a) * v - power * .35;
      p.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: 'translate(' + dx * .7 + 'px,' + dy + 'px) rotate(' + (Math.random() * 540) + 'deg)', opacity: 1, offset: .45 }, { transform: 'translate(' + dx + 'px,' + (dy + innerHeight * .55) + 'px) rotate(720deg)', opacity: 0 }], { duration: 1300 + Math.random() * 700, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'forwards' });
      L.appendChild(p);
    }
  }
  function ring(L, x, y, c, scale) {
    if (RM) return; var r = document.createElement('div');
    r.style.cssText = 'position:absolute;left:' + (x - 20) + 'px;top:' + (y - 20) + 'px;width:40px;height:40px;border-radius:50%;opacity:0;border:3px solid ' + c;
    r.animate([{ transform: 'scale(.3)', opacity: .95 }, { transform: 'scale(' + scale + ')', opacity: 0 }], { duration: 850, easing: 'ease-out' }); L.appendChild(r);
  }
  function glow(L, c, peak) {
    if (RM) return; var g = document.createElement('div'); g.style.cssText = 'position:absolute;inset:0;opacity:0;background:radial-gradient(circle at 50% 45%,' + c + ',transparent 68%)';
    g.animate([{ opacity: 0 }, { opacity: peak || 1, offset: .2 }, { opacity: 0 }], { duration: 1200 }); L.appendChild(g);
  }
  function label(L, x, y, txt, color, size) {
    var t = document.createElement('div'); t.textContent = txt;
    t.style.cssText = 'position:absolute;left:' + x + 'px;top:' + y + 'px;font-weight:900;opacity:0;white-space:nowrap;font-size:' + size + ';color:' + color + ';text-shadow:0 4px 18px #0008;transform:translate(-50%,-50%)';
    if (RM) { t.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1200, delay: 300 }); }
    else t.animate([{ transform: 'translate(-50%,-50%) scale(.2) rotate(-8deg)', opacity: 0 }, { transform: 'translate(-50%,-60%) scale(1.25) rotate(3deg)', opacity: 1, offset: .35 }, { transform: 'translate(-50%,-70%) scale(1)', opacity: 1, offset: .7 }, { transform: 'translate(-50%,-110%) scale(1)', opacity: 0 }], { duration: 1500, easing: 'ease-out' });
    L.appendChild(t);
  }

  /* ---------- مؤثرات المستويات ---------- */
  function normalFx() {
    var L = layer(2400), x = P.x, y = P.y;
    glow(L, '#34c38f66', .8); ring(L, x, y, '#34c38f', 9); setTimeout(function () { ring(L, x, y, '#f5b83d', 13); }, 120);
    particles(L, x, y, 26, 380, ['✨', '⭐', '💚', '🎉']); label(L, x, y - 30, '💪 ' + tr('طبيعي! ', 'Solid! ') + '+', '#34c38f', '1.6rem');
    tone([[523, 0, .12], [659, .07, .12], [784, .14, .14], [1047, .22, .35]], 'sine', .15); vib([16, 30, 22, 30, 40]);
  }
  function idealFx() {
    var L = layer(3200), x = P.x, y = P.y, W = innerWidth, H = innerHeight;
    glow(L, '#f5b83daa', 1); ring(L, x, y, '#f5b83d', 16); setTimeout(function () { ring(L, x, y, '#fff', 20); }, 110); setTimeout(function () { ring(L, W / 2, H * .38, '#34c38f', 22); }, 230);
    particles(L, x, y, 44, 560, ['🌟', '⭐', '✨', '🏅', '🎊']); setTimeout(function () { particles(L, W / 2, H * .38, 36, 620, ['🌟', '✨', '🎉']); }, 220);
    label(L, W / 2, H * .38, '🌟 ' + tr('مثالي!', 'Ideal!'), '#f5b83d', '2.6rem');
    tone([[523, 0, .14], [659, .08, .14], [784, .16, .14], [1047, .24, .16], [1319, .34, .18], [1568, .44, .6], [784, .44, .6, 'triangle', .08], [2093, .56, .5, 'sine', .06]], 'sine', .16); vib([20, 30, 30, 30, 60, 40, 90]);
  }

  /* ---------- احتفال كل العادات ---------- */
  var LINES = [['ده اللي بيصنع الفرق: الاستمرارية. كمّل!', 'Consistency is what makes the difference. Keep going!'], ['كل عادة خلّصتها النهارده صوّتت للشخص اللي عايز تبقاه.', 'Every habit you finished today is a vote for who you want to be.'], ['يوم كامل بلا استثناء — دي بداية سلسلة ما بتتكسرش.', 'A full day, no exceptions — the start of an unbreakable chain.'], ['انضباطك النهارده هو حرّيتك بكرة. 💪', 'Today’s discipline is tomorrow’s freedom. 💪'], ['فخور بيك! خد نَفَس واستمتع بالإنجاز.', 'Proud of you! Take a breath and enjoy it.'], ['الخطوات الصغيرة المتكررة بتبني حاجات كبيرة. وإنت فعلًا بتبني.', 'Small repeated steps build big things — and you are building.']];
  function allDone() { var o = dayStat(T); return o.pend === 0 && o.fail === 0 && o.done > 0 ? o.done : 0; }
  function perfectStreak() {
    var n = 0, i, d, due, bad;
    for (i = 0; i < 400; i++) {
      d = addD(T, -i); due = 0; bad = 0;
      (S.habits || []).forEach(function (h) { if (!h || h.ar || d < h.created) return; var s = dayCls(h, d); if (s === 'skip' || s == null) return; due++; if (s !== 'done') bad++; });
      if (!due) { if (i === 0) continue; break; } if (bad) break; n++;
    }
    return n;
  }
  function celebrate(n) {
    var old = document.getElementById('hm-cel'); if (old) old.remove();
    var W = innerWidth, H = innerHeight, o = document.createElement('div'); o.id = 'hm-cel'; o.setAttribute('role', 'status'); o.setAttribute('aria-live', 'polite');
    o.setAttribute('data-hm-click', 'hmCelClose()');
    o.style.cssText = 'position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 50% 40%,#2a1f5acc,#0a0f24ee 75%);padding:24px;box-sizing:border-box;cursor:pointer';
    var c = document.createElement('div'); c.style.cssText = 'text-align:center;color:#fff;max-width:340px';
    var tro = document.createElement('div'); tro.textContent = '🏆'; tro.style.cssText = 'font-size:96px;filter:drop-shadow(0 10px 40px #f5b83d)';
    var h1 = document.createElement('div'); h1.textContent = tr('يوم مثالي! 🎉', 'Perfect day! 🎉'); h1.style.cssText = 'font-size:2rem;font-weight:900;margin-top:6px;color:#ffd66b';
    var sub = document.createElement('div'); sub.textContent = tr('خلّصت كل عادات النهارده (' + n + ')', 'You completed all ' + n + ' habits today'); sub.style.cssText = 'margin-top:10px;font-size:1.05rem;opacity:.95';
    var ps = perfectStreak(), chips = document.createElement('div'); chips.style.cssText = 'display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:12px';
    [['✅ ' + n + ' ' + tr('عادات', 'habits')], ps > 1 ? ['🔥 ' + ps + ' ' + tr('يوم مثالي متتالي', 'perfect days in a row')] : null].forEach(function (a) { if (!a) return; var s = document.createElement('span'); s.textContent = a[0]; s.style.cssText = 'background:#ffffff22;border:1px solid #ffffff44;border-radius:999px;padding:6px 14px;font-weight:700'; chips.appendChild(s); });
    var q = LINES[(+T.slice(-2) + n) % LINES.length], msg = document.createElement('div'); msg.textContent = tr(q[0], q[1]); msg.style.cssText = 'margin-top:14px;line-height:1.7;opacity:.92';
    var b = document.createElement('button'); b.type = 'button'; b.textContent = tr('تمام 💪', 'Awesome 💪'); b.setAttribute('data-hm-click', 'hmCelClose()');
    b.style.cssText = 'margin-top:18px;min-height:48px;padding:0 32px;border-radius:24px;border:0;background:linear-gradient(135deg,#f5b83d,#ff9a3c);color:#2b1a00;font:inherit;font-weight:800;font-size:1.05rem';
    c.append(tro, h1, sub, chips, msg, b); o.appendChild(c); document.body.appendChild(o);
    if (!RM) {
      o.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, fill: 'forwards' });
      tro.animate([{ transform: 'scale(.1) rotate(-25deg)', opacity: 0 }, { transform: 'scale(1.35) rotate(8deg)', opacity: 1, offset: .5 }, { transform: 'scale(1)', opacity: 1 }], { duration: 900, easing: 'cubic-bezier(.2,.9,.3,1.2)', fill: 'forwards' });
      [h1, sub, chips, msg, b].forEach(function (n2, i) { n2.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 500, delay: 350 + i * 130, fill: 'backwards' }); });
      var L = layer(5200), t = 0;
      [0, 600, 1300].forEach(function (d) { setTimeout(function () { particles(L, W * (d % 1300 ? .2 : .8), H * .75, 36, 700, ['🎉', '⭐', '🌟', '✨', '🏆', '💚']); particles(L, W / 2, H * .35, 30, 640, ['🎊', '✨', '⭐']); }, d); });
      for (var i = 0; i < 18; i++) {
        var r = document.createElement('i'), em = ['🎉', '✨', '⭐', '🎊'][i % 4]; r.textContent = em; r.style.cssText = 'position:absolute;top:-30px;left:' + Math.random() * 100 + '%;font-style:normal;font-size:' + (18 + Math.random() * 14) + 'px';
        r.animate([{ transform: 'translateY(0) rotate(0)', opacity: 1 }, { transform: 'translateY(' + (H + 60) + 'px) rotate(' + (Math.random() * 720 - 360) + 'deg)', opacity: .9 }], { duration: 2400 + Math.random() * 1600, delay: Math.random() * 1500, easing: 'linear', fill: 'forwards' }); L.appendChild(r);
      }
      glow(L, '#f5b83d99', 1);
    }
    tone([[392, 0, .16], [523, .12, .16], [659, .24, .16], [784, .36, .2], [1047, .5, .8], [659, .5, .8, 'triangle', .08], [784, .5, .8, 'triangle', .08], [1319, .78, .7, 'sine', .07], [1568, 1, .9, 'sine', .06]], 'sine', .17);
    vib([30, 40, 30, 40, 60, 60, 120, 60, 200]);
    setTimeout(function () { if (document.getElementById('hm-cel') === o) hmCelClose(); }, 9000);
  }
  window.hmCelClose = function () {
    var o = document.getElementById('hm-cel'); if (!o) return; if (RM || !o.animate) { o.remove(); return; }
    var a = o.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, fill: 'forwards' }); a.onfinish = function () { o.remove(); };
  };
  window.hmCelebrate = celebrate;

  /* ---------- مراحل 80% / 90% (عادات + مهام اليوم) ---------- */
  function prog() { var o = dayStat(T), tk = ((S.days[T] || {}).tasks || []), td = tk.filter(function (t) { return t.d; }).length, due = o.due + tk.length; return due ? Math.round(100 * (o.done + td) / due) : 0; }
  function tier() { var p = prog(); return p >= 90 ? 90 : p >= 80 ? 80 : 0; }
  function tier80Fx() {
    var L = layer(3000), W = innerWidth, H = innerHeight;
    glow(L, '#34c38f88', .9); ring(L, P.x, P.y, '#34c38f', 14); setTimeout(function () { ring(L, W / 2, H * .4, '#f5b83d', 18); }, 120);
    particles(L, W / 2, H * .45, 40, 600, ['🔥', '✨', '💪', '🎉']);
    label(L, W / 2, H * .38, '🔥 ' + tr('٨٠٪ — قربت!', '80% — almost there!'), '#34c38f', '1.8rem');
    tone([[523, 0, .12], [659, .08, .12], [784, .16, .14], [1047, .26, .16], [1319, .38, .5, 'sine', .14]], 'sine', .16); vib([20, 30, 30, 30, 70, 40, 90]);
  }
  function tier90Fx() {
    var L = layer(4200), W = innerWidth, H = innerHeight;
    glow(L, '#f5b83dbb', 1); setTimeout(function () { glow(L, '#a99bff88', .8); }, 300);
    ring(L, P.x, P.y, '#f5b83d', 18); setTimeout(function () { ring(L, W / 2, H * .4, '#fff', 24); }, 120); setTimeout(function () { ring(L, W / 2, H * .4, '#34c38f', 30); }, 260);
    particles(L, W / 2, H * .42, 50, 700, ['⚡', '🌟', '✨', '🏅', '🎊']);
    setTimeout(function () { particles(L, W * .18, H * .7, 34, 640, ['🎉', '⭐', '✨']); particles(L, W * .82, H * .7, 34, 640, ['🎉', '⭐', '✨']); }, 260);
    label(L, W / 2, H * .36, '⚡ ' + tr('٩٠٪ — خطوة واحدة!', '90% — one step left!'), '#ffd66b', '1.9rem');
    tone([[523, 0, .14], [659, .08, .14], [784, .16, .14], [1047, .24, .16], [1319, .34, .18], [1568, .46, .22], [2093, .6, .7, 'sine', .13], [784, .6, .7, 'triangle', .08], [1047, .6, .7, 'triangle', .07]], 'sine', .17); vib([25, 30, 30, 30, 60, 40, 90, 50, 140]);
  }
  function checkTier(wt, wasAll) {
    try {
      if (date !== T) return; var nt = tier(); if (nt <= wt) return;
      if (allDone() && !wasAll) return;                 /* 100%: احتفال اليوم المثالي بيتولّى */
      if (nt === 90) tier90Fx(); else tier80Fx();
    } catch (e) { console.error('fx tier', e); }
  }

  /* ---------- ربط بـ lvl / pd ---------- */
  /* كل مرة اليوم ينتقل من «فيه عادات لسه» إلى «كلها خلصت» = احتفال (حتى لو ألغيت عادة وعملتها تاني) */
  function checkAll(was) {
    try {
      if (date !== T || was) return; var n = allDone(); if (!n) return;
      S.set = S.set || {}; S.set.cf = T; save();      /* يمنع قصاصات الاحتفال القديمة من التكرار */
      setTimeout(function () { celebrate(n); }, 350);
    } catch (e) { console.error('fx', e); }
  }
  var _l = window.lvl || lvl;
  function wrapped(id, l) {
    var was = date === T ? allDone() : 1, wt = date === T ? tier() : 0, before = (lg(date, id) || {}).l, r, after;
    window.__hmFxOwn = l >= 2 && before !== l;     /* المؤثر الجديد بيحل محل الانفجار القديم (يقلل عدد العناصر المتحركة) */
    try { r = _l.apply(this, arguments); } finally { window.__hmFxOwn = false; }
    after = (lg(date, id) || {}).l;
    try {
      var up = date === T && tier() > wt && !(allDone() && !was);
      if (after === l && l > 0 && before !== l && (was || !allDone())) { if (up) { checkTier(wt, was); up = 0; } else if (l === 2) normalFx(); else if (l === 3) idealFx(); }
      if (up) checkTier(wt, was);
      checkAll(was);
    } catch (e) { console.error('fx', e); }
    return r;
  }
  lvl = wrapped; window.lvl = wrapped;
  if (typeof pd === 'function') { var _p = pd; pd = function () { var was = date === T ? allDone() : 1, wt = date === T ? tier() : 0, r = _p.apply(this, arguments); try { setTimeout(function () { checkAll(was); checkTier(wt, was); }, 50); } catch (e) { } return r; }; window.pd = pd; }
  ['tg', 'skp'].forEach(function (n) { var f = window[n]; if (typeof f !== 'function') return; var w2 = function () { var was = date === T ? allDone() : 1, wt = date === T ? tier() : 0, r = f.apply(this, arguments); try { setTimeout(function () { checkAll(was); checkTier(wt, was); }, 60); } catch (e) { } return r; }; window[n] = w2; });
  window.__hmFx = { prog: prog, tier: tier, tier80Fx: tier80Fx, tier90Fx: tier90Fx, checkTier: checkTier, normalFx: normalFx, idealFx: idealFx, allDone: allDone, perfectStreak: perfectStreak, checkAll: checkAll };
})();
