/* hm-focus: تطوير شاشة التركيز — حلقة تقدّم، مدد سريعة، نية الجلسة، إيقاف مؤقت و+5 د،
   سجل جلسات، إحصائيات، أصوات خلفية، استرجاع جلسة انتهت والتطبيق مقفول، واحتفال ببلوغ الهدف.
   بيعيد تعريف vFocus ويغلّف pstart/pstop/pfin/lockUI من 024 (من غير تغيير في حساب الدقايق الأصلي). */
(function () {
  function tr(a, b) { var L = 'ar'; try { L = LGR(); } catch (x) { } return L === 'ar' ? a : b; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function el(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function say(m) { try { toast(m); } catch (e) { } }
  var RM = false; try { RM = matchMedia('(prefers-reduced-motion:reduce)').matches; } catch (e) { }
  var COL = { f: '#34d399', b: '#60a5fa', l: '#a78bfa' }, CIRC = 2 * Math.PI * 54;
  S.fLog = S.fLog || [];

  function css() {
    if (document.getElementById('hm-fc-css')) return;
    var s = document.createElement('style'); s.id = 'hm-fc-css';
    s.textContent =
      '#hm-fr{transition:stroke-dashoffset .5s linear,stroke .3s}.hm-fc-ring{position:relative;width:min(240px,66vw);margin:6px auto}.hm-fc-ring svg{display:block;width:100%}' +
      '.hm-fc-ring #pt{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:2.6rem;font-weight:800}' +
      '.hm-fc-dots{font-size:1.1rem;letter-spacing:4px;margin-top:4px}' +
      '.hm-fc-chips{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}.hm-fc-chips button{min-height:44px;padding:0 14px;border-radius:22px;border:1px solid var(--ln);background:none;color:inherit;font:inherit}' +
      '.hm-fc-chips button[aria-pressed=true]{background:var(--a3,#2a6);color:#fff;border-color:transparent}' +
      '.hm-fc-btns{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.hm-fc-btns button{flex:1;min-width:96px;min-height:48px}' +
      '.hm-fc-st{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}.hm-fc-st>div{border:1px solid var(--ln);border-radius:12px;padding:8px;text-align:center}.hm-fc-st b{display:block;font-size:1.25rem}' +
      '.hm-fc-ls div{padding:8px 0;border-top:1px solid var(--ln);font-size:.86rem}.hm-fc-d summary{cursor:pointer;min-height:44px;display:flex;align-items:center;font-weight:700}';
    document.head.appendChild(s);
  }
  function frag(h) { var d = new DOMParser().parseFromString('<body>' + h + '</body>', 'text/html'), f = document.createDocumentFragment(); while (d.body.firstChild) f.appendChild(document.adoptNode(d.body.firstChild)); return f; }

  /* ---------- حالة ---------- */
  function paused() { return !!(P && P.paused && !P.on); }
  function remMs() { return P.on ? Math.max(0, P.end - Date.now()) : paused() ? (P.pz || 0) : pmin() * 60000; }
  function totMs() { return (P.on || paused()) ? (P.tot || pmin() * 60000) : pmin() * 60000; }
  function logSes(o) { S.fLog = S.fLog || []; S.fLog.push(o); if (S.fLog.length > 200) S.fLog.splice(0, S.fLog.length - 200); }
  function addMin(d, h, m) { S.focus[d] = (S.focus[d] || 0) + m; if (h) { try { put(d, h, { dur: (+((lg(d, h) || {}).dur) || 0) + m }); } catch (e) { } } }

  /* ---------- أصوات خلفية (متولّدة بالكود) ---------- */
  var AC = null, SRC = null, GN = null;
  function ctx() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } } return AC; }
  function stopSnd() { try { SRC && SRC.stop(); } catch (e) { } try { SRC && SRC.disconnect(); GN && GN.disconnect(); } catch (e) { } SRC = GN = null; }
  function wantSnd() { var k = (S.pm || {}).snd; return !!(k && k !== 'off' && P.on && P.ph === 'f'); }
  function startSnd() {
    if (SRC || !wantSnd()) return; var c = ctx(); if (!c) return; try { c.resume && c.resume(); } catch (e) { }
    var k = S.pm.snd, n = c.sampleRate * 2, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0), last = 0;
    for (var i = 0; i < n; i++) { var w = Math.random() * 2 - 1; if (k === 'brown') { last = (last + .02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w * .6; }
    SRC = c.createBufferSource(); SRC.buffer = b; SRC.loop = true; GN = c.createGain(); GN.gain.value = k === 'brown' ? .5 : .22;
    var f = c.createBiquadFilter();
    if (k === 'rain') { f.type = 'bandpass'; f.frequency.value = 1800; f.Q.value = .4; } else if (k === 'white') { f.type = 'lowpass'; f.frequency.value = 9000; } else { f.type = 'lowpass'; f.frequency.value = 700; }
    SRC.connect(f); f.connect(GN); GN.connect(c.destination); SRC.start();
  }
  function syncSnd() { if (wantSnd()) startSnd(); else if (SRC) stopSnd(); }

  /* ---------- تغليف الدوال الأصلية ---------- */
  function ns() { try { window.hmNotifSync && hmNotifSync(); } catch (e) { } }
  var _ps = pstart;
  pstart = function () {
    var i = document.getElementById('hm-fc-i'); if (i && !P.on && !paused()) P.int = i.value.trim().slice(0, 80);
    if (!paused()) { P.tot = pmin() * 60000; P.ex = 0; if (P.ph === 'f') P.dis = 0; }
    P.paused = false; P.pz = 0;
    var r = _ps.apply(this, arguments); startSnd(); ns(); return r;
  };
  var _pp = pstop;
  pstop = function () { P.paused = false; P.pz = 0; stopSnd(); var r = _pp.apply(this, arguments); ns(); return r; };
  var _pf = pfin;
  pfin = function () {
    var wasF = P.ph === 'f', before = S.focus[T] || 0, ex = Math.round((P.ex || 0) / 60000);
    if (wasF) {
      logSes({ d: T, ts: Date.now(), m: S.pm.f + ex, h: P.h || '', i: P.int || '', x: P.dis || 0 });
      if (ex) addMin(T, P.h, ex);
    }
    P.ex = 0; stopSnd();
    var r = _pf.apply(this, arguments);
    if (wasF) { P.int = ''; var g = +S.pm.g || 0; if (g && before < g && (S.focus[T] || 0) >= g) goalFx(); save(); }
    startSnd(); ns(); return r;
  };
  var _lu = lockUI;
  lockUI = function () {
    _lu.apply(this, arguments);
    var o = document.getElementById('lk'); if (o && !o.querySelector('#hm-lkp')) {
      var b = el('button', '', '⏸ ' + tr('إيقاف مؤقت', 'Pause')); b.id = 'hm-lkp'; b.type = 'button'; b.setAttribute('data-hm-click', 'hmFcPause()'); b.style.marginTop = '12px';
      var k = o.querySelector('#lkb'); if (k) k.before(b); else o.appendChild(b);
    }
  };

  /* ---------- أوامر ---------- */
  window.hmFcPause = function () {
    if (!P.on) return; P.pz = Math.max(1000, P.end - Date.now()); P.on = false; P.paused = true; S.pom = P; save(); lockUI(); stopSnd(); ns(); render();
  };
  window.hmFcResume = function () {
    if (!paused()) return; P.on = true; P.paused = false; P.end = Date.now() + (P.pz || 1000); P.pz = 0; S.pom = P; save(); lockUI(); startSnd(); ns(); render();
  };
  window.hmFcPlus = function () {
    if (!P.on && !paused()) return; var m = 300000;
    if (P.on) P.end += m; else P.pz = (P.pz || 0) + m;
    P.tot = (P.tot || pmin() * 60000) + m; if (P.ph === 'f') P.ex = (P.ex || 0) + m; S.pom = P; save(); ns(); render();
  };
  window.hmFcSkip = function () { if (P.ph === 'f') return; stopSnd(); P.on = false; P.paused = false; P.ph = 'f'; S.pom = P; save(); lockUI(); ns(); render(); };
  window.hmFcDur = function (n) { n = +n; if (P.on || paused() || !(n >= 1 && n <= 180)) return; S.pm.f = n; save(); render(); };
  window.hmFcInt = function (v) { P.int = String(v || '').trim().slice(0, 80); };
  window.hmFcSnd = function (k) {
    if (['off', 'rain', 'white', 'brown'].indexOf(k) < 0) return; S.pm.snd = k; save(); stopSnd(); if (k !== 'off') { ctx(); startSnd(); } render();
  };
  window.hmFcPend = function (ok) {
    var p = S.fPend; if (!p) return;
    if (ok) { var d = iso(new Date(p.ts)); addMin(d, p.h, p.m); logSes({ d: d, ts: p.ts, m: p.m, h: p.h || '', i: p.i || '', x: p.x || 0 }); say('✅ ' + tr('اتسجّلت الجلسة', 'Session logged')); }
    delete S.fPend; save(); render();
  };

  /* ---------- احتفال بالهدف اليومي ---------- */
  function goalFx() {
    say('🎯 ' + tr('حققت هدف التركيز النهارده!', 'Daily focus goal reached!'));
    try { snd(3); } catch (e) { } try { navigator.vibrate && navigator.vibrate([30, 40, 70]); } catch (e) { }
    if (document.getElementById('hm-cel')) return;
    var o = el('div'); o.id = 'hm-fgoal'; o.setAttribute('role', 'status'); o.setAttribute('data-hm-click', 'hmFcGoalClose()');
    o.style.cssText = 'position:fixed;inset:0;z-index:9998;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 50% 45%,#0f3d3aaa,#0a0f24cc 75%);color:#fff;text-align:center;opacity:0';
    var c = el('div'); c.append(Object.assign(el('div', '', '🎯'), { style: 'font-size:80px;filter:drop-shadow(0 8px 30px #34d399)' }), Object.assign(el('div', '', tr('هدف التركيز اتحقق!', 'Focus goal reached!')), { style: 'font-size:1.4rem;font-weight:900;color:#6ee7b7;margin-top:6px' }), Object.assign(el('div', '', (S.focus[T] || 0) + ' / ' + S.pm.g + ' ' + tr('دقيقة', 'min')), { style: 'margin-top:6px;font-weight:700' }));
    o.appendChild(c); document.body.appendChild(o);
    if (RM || !o.animate) o.style.opacity = '1'; else { o.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250, fill: 'forwards' }); }
    setTimeout(function () { hmFcGoalClose(); }, 3000);
  }
  window.hmFcGoalClose = function () { var o = document.getElementById('hm-fgoal'); if (o) o.remove(); };

  /* ---------- الإحصائيات ---------- */
  function stats() {
    var days = rng(addD(T, -6), 7), g = +S.pm.g || 0, wk = days.reduce(function (n, d) { return n + (S.focus[d] || 0); }, 0);
    var ls = (S.fLog || []).filter(function (x) { return x.d >= days[0] && x.d <= T; }), avg = ls.length ? Math.round(ls.reduce(function (n, x) { return n + x.m; }, 0) / ls.length) : 0;
    var best = null, bv = 0; rng(addD(T, -29), 30).forEach(function (d) { var v = S.focus[d] || 0; if (v > bv) { bv = v; best = d; } });
    var st = 0, d = T; if (g) { if ((S.focus[d] || 0) < g) d = addD(d, -1); while ((S.focus[d] || 0) >= g && st < 400) { st++; d = addD(d, -1); } }
    return { wk: wk, avg: avg, n: ls.length, best: best, bv: bv, streak: st, days: days, g: g };
  }

  /* ---------- الواجهة ---------- */
  vFocus = function () {
    css(); var m = S.pm, tm = S.focus[T] || 0, s = stats(), run = P.on, pz = paused(), act = run || pz, ph = P.ph;
    var frac = act ? 1 - remMs() / totMs() : 0, off = CIRC * (1 - Math.max(0, Math.min(1, frac))), col = COL[ph] || COL.f;
    var dots = ''; for (var i = 0; i < m.c; i++) { var dn = ph === 'l' ? true : i < (P.cnt % m.c), cur = ph === 'f' && act && i === (P.cnt % m.c); dots += '<span style="opacity:' + (dn ? 1 : cur ? .85 : .35) + '">' + (dn || cur ? '●' : '○') + '</span>'; }
    var h = '<h2>' + tr('جلسات التركيز', 'Focus sessions') + '</h2>';
    if (S.fPend) { var p = S.fPend; h += '<div class="card"><b>⏱️ ' + tr('جلسة انتهت وانت بره التطبيق', 'A session ended while the app was closed') + '</b><div class="mut">' + p.m + ' ' + tr('دقيقة', 'min') + (p.i ? ' · ' + esc(p.i) : '') + '</div><div class="hm-fc-btns"><button type="button" class="pri" data-hm-click="hmFcPend(true)">' + tr('سجّلها', 'Log it') + '</button><button type="button" data-hm-click="hmFcPend(false)">' + tr('تجاهل', 'Ignore') + '</button></div></div>'; }
    h += '<div class="hero" style="text-align:center"><div>' + PHN[ph] + (pz ? ' ⏸ ' + tr('متوقفة مؤقتًا', 'paused') : '') + '</div><div class="hm-fc-ring"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="54" fill="none" stroke="#ffffff33" stroke-width="8"/><circle id="hm-fr" cx="60" cy="60" r="54" fill="none" stroke="' + col + '" stroke-width="8" stroke-linecap="round" transform="rotate(-90 60 60)" stroke-dasharray="' + CIRC.toFixed(2) + '" stroke-dashoffset="' + off.toFixed(2) + '"/></svg><div id="pt" role="timer">' + fmt(remMs()) + '</div></div><div class="hm-fc-dots" role="img" aria-label="' + tr('الدورة', 'Cycle') + ' ' + ((P.cnt % m.c) + 1) + ' / ' + m.c + '">' + dots + '</div><div>' + tr('الجلسة رقم', 'Session') + ' ' + (P.cnt + 1) + '</div></div>';
    h += '<div class="card"><label>' + tr('العادة المرتبطة (يُسجَّل الوقت عليها)', 'Linked habit (time is logged on it)') + '</label><select ' + (act ? 'disabled' : '') + ' data-hm-change="hmPh(this.value)"><option value="">' + tr('بدون', 'None') + '</option>' + S.habits.filter(function (b) { return !b.ar; }).map(function (b) { return '<option value="' + esc(b.id) + '"' + (P.h === b.id ? ' selected' : '') + '>' + esc(b.name) + '</option>'; }).join('') + '</select>';
    h += '<label style="margin-top:8px">' + tr('هتركز على إيه؟', 'What will you focus on?') + '</label><input id="hm-fc-i" maxlength="80" ' + (act ? 'disabled' : '') + ' value="' + esc(P.int || '') + '" data-hm-change="hmFcInt(this.value)" placeholder="' + tr('مثال: مراجعة الفصل 3', 'e.g. review chapter 3') + '">';
    h += '<label style="margin-top:8px">' + tr('مدة التركيز (دقيقة)', 'Focus length (min)') + '</label><div class="hm-fc-chips" role="group">' + [15, 25, 45, 60].map(function (n) { return '<button type="button" ' + (act ? 'disabled ' : '') + 'aria-pressed="' + (m.f === n) + '" data-hm-click="hmFcDur(' + n + ')">' + n + '</button>'; }).join('') + '</div>';
    h += '<label>' + tr('صوت خلفي', 'Background sound') + '</label><div class="hm-fc-chips" role="group">' + [['off', tr('بدون', 'Off')], ['rain', '🌧️ ' + tr('مطر', 'Rain')], ['white', '〰️ ' + tr('أبيض', 'White')], ['brown', '🌊 ' + tr('بني', 'Brown')]].map(function (a) { return '<button type="button" aria-pressed="' + ((m.snd || 'off') === a[0]) + '" data-hm-click="hmFcSnd(\'' + a[0] + '\')">' + a[1] + '</button>'; }).join('') + '</div>';
    h += '<div class="hm-fc-btns">' + (!act ? '<button type="button" class="pri" data-hm-click="pstart()">▶ ' + tr('ابدأ', 'Start') + ' ' + PHN[ph] + '</button>'
      : (pz ? '<button type="button" class="pri" data-hm-click="hmFcResume()">▶ ' + tr('استكمال', 'Resume') + '</button>' : '<button type="button" data-hm-click="hmFcPause()">⏸ ' + tr('إيقاف مؤقت', 'Pause') + '</button>') +
      '<button type="button" data-hm-click="hmFcPlus()">+5 ' + tr('د', 'min') + '</button>' + '<button type="button" class="dn" data-hm-click="pstop()">⏹ ' + tr('إنهاء', 'End') + '</button>') +
      (act && ph !== 'f' ? '<button type="button" data-hm-click="hmFcSkip()">⏭ ' + tr('تخطي الاستراحة', 'Skip break') + '</button>' : '') + '</div></div>';
    h += '<div class="card"><h3>' + tr('وقت التركيز اليوم', 'Focus today') + ': ' + tm + ' / ' + m.g + ' ' + tr('دقيقة', 'min') + '</h3><div class="bar" style="margin:8px 0"><i style="width:' + Math.min(100, 100 * tm / (m.g || 1)) + '%"></i></div><div class="chart" style="height:90px">' + s.days.map(function (d) { var v = S.focus[d] || 0; return '<div class="bc"><span>' + v + '</span><i style="height:' + Math.min(100, 100 * v / (m.g || 1)) + '%"></i><small>' + DAYS[wIdx(d)] + '</small></div>'; }).join('') + '</div>';
    h += '<div class="hm-fc-st"><div><b>' + s.wk + '</b>' + tr('دقيقة الأسبوع', 'min this week') + '</div><div><b>' + (s.avg || '—') + '</b>' + tr('متوسط الجلسة (د)', 'avg session (min)') + '</div><div><b>' + (s.best ? s.bv : '—') + '</b>' + tr('أفضل يوم (30 يوم)', 'best day (30d)') + (s.best ? ' · ' + fd(s.best) : '') + '</div><div><b>' + s.streak + '</b>' + tr('أيام متتالية بلغت الهدف', 'day goal streak') + '</div></div></div>';
    var L = (S.fLog || []).slice(-5).reverse();
    h += '<div class="card hm-fc-ls"><h3>' + tr('آخر الجلسات', 'Recent sessions') + '</h3>' + (L.length ? L.map(function (x) { var hh = x.h ? hb(x.h) : null, t = new Date(x.ts); return '<div>' + fd(x.d) + ' ' + String(t.getHours()).padStart(2, '0') + ':' + String(t.getMinutes()).padStart(2, '0') + ' · ⏱ ' + x.m + tr('د', 'm') + (hh ? ' · ' + esc((hh.ic || '') + ' ' + hh.name) : '') + (x.i ? ' · «' + esc(x.i) + '»' : '') + (x.x ? ' · ⚠️' + x.x : '') + '</div>'; }).join('') : '<div class="mut">' + tr('مفيش جلسات متسجّلة لسه — أول جلسة بتظهر هنا.', 'No sessions yet — your first one will show here.') + '</div>') + '</div>';
    h += '<details class="card hm-fc-d"><summary>⚙️ ' + tr('ضبط متقدم', 'Advanced') + '</summary><div class="g4">' + [['f', tr('تركيز', 'Focus')], ['b', tr('راحة', 'Break')], ['l', tr('طويلة', 'Long')], ['c', tr('دورات', 'Cycles')]].map(function (a) { return '<div><label>' + a[1] + '</label><input type="number" value="' + m[a[0]] + '" data-hm-change="hmPm(\'' + a[0] + '\',this.value,1);save();render()"></div>'; }).join('') + '</div><label style="margin-top:6px">' + tr('هدف التركيز اليومي (دقيقة)', 'Daily goal (min)') + '</label><input type="number" value="' + m.g + '" data-hm-change="hmPm(\'g\',this.value,60);save();render()"><label class="chk" style="margin-top:8px"><input type="checkbox" ' + (m.lk ? 'checked' : '') + ' data-hm-change="hmSetS(\'pm.lk\',this.checked);save()">' + tr('قفل الشاشة أثناء التركيز (Time Locking)', 'Lock screen while focusing') + '</label></details>';
    return h;
  };

  /* ---------- تحديث الحلقة + استرجاع ---------- */
  setInterval(function () {
    var c = document.getElementById('hm-fr'); if (!c) return; var act = P.on || paused();
    c.setAttribute('stroke-dashoffset', (CIRC * (1 - (act ? Math.max(0, Math.min(1, 1 - remMs() / totMs())) : 0))).toFixed(2));
  }, 500);
  setInterval(syncSnd, 3000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden && P.on && P.end - Date.now() <= 0) { try { pfin(); } catch (e) { } } });
  setTimeout(function () {
    try {
      var o = S.pom; if (!o) return;
      if (o.paused && !P.on) { P = o; if (tab === 'focus') render(); }
      else if (o.on && o.end <= Date.now() && o.ph === 'f' && !o.cr && !P.on) {
        S.fPend = { m: S.pm.f + Math.round((o.ex || 0) / 60000), h: o.h || '', i: o.int || '', ts: o.end, x: o.dis || 0 }; o.cr = 1; o.on = false; save(); if (tab === 'focus') render();
      }
    } catch (e) { console.error('hm-focus recover', e); }
  }, 1300);
  window.__hmFc = { stats: stats, state: function () { return { on: P.on, paused: paused(), ph: P.ph, rem: remMs(), tot: totMs(), end: P.on ? P.end : 0, ph: P.ph, h: P.h || '', ex: P.ex || 0, snd: !!SRC }; } };
})();
