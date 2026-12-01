/* hm-hud: مركز HUD — لوحة ثلاثية الأبعاد (أهداف+عادات)، تحليل تفاعلي (المس نقطة = يومها كامل)، خريطة «حياتك» بخطوط حية،
   عدّاد طاقة Arc Reactor، ثيم Stark Tech (زجاجي/نيون)، أصوات واجهة اختيارية، انتقالات هولوجرام، ووضع «الورشة» (اسحب واربط).
   الإعدادات: S.set.hud (الثيم)، S.set.hudsnd (أصوات)، S.set.hudtr (انتقالات؛ الافتراضي شغّالة مع الثيم)، S.set.ws (مواضع الورشة). */
(function () {
  'use strict';
  var A = window.__hmPlan;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function frag(h) { var d = new DOMParser().parseFromString('<body>' + h + '</body>', 'text/html'), f = document.createDocumentFragment(); while (d.body.firstChild) f.appendChild(document.adoptNode(d.body.firstChild)); return f; }
  function set() { S.set = S.set || {}; return S.set; }
  function sv() { try { save(); } catch (e) { } }
  function say(m, u) { try { toast(m, u); } catch (e) { } }
  function reduced() { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
  function acts() { return (S.habits || []).filter(function (h) { return !h.ar && !(h.hid && h.hid.a); }); }
  function dp(d) { try { return d > T ? null : A.dpct(d); } catch (e) { return null; } }
  function col(p) { return p >= 70 ? '#00e5ff' : p >= 40 ? '#ffb020' : '#ff5d6c'; }
  function hudOn() { return document.documentElement.getAttribute('data-hud') === '1'; }
  var MOODS = ['😞', '😕', '😐', '🙂', '😄'];

  /* ---------- CSS ---------- */
  function css() {
    if (document.getElementById('hm-hud-css')) return; var s = document.createElement('style'); s.id = 'hm-hud-css';
    s.textContent =
      /* ثيم Stark Tech (فوق ثيم 294): زجاج + نيون + خطوط رفيعة */
      'html[data-hud="1"] .card,html[data-hud="1"] .td-card,html[data-hud="1"] .hm-sec{background:rgba(10,24,39,.62)!important;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);border-radius:14px}' +
      'html[data-hud="1"] h2,html[data-hud="1"] h3,html[data-hud="1"] .hm-h{text-shadow:0 0 8px #00e5ff66;letter-spacing:.2px}' +
      'html[data-hud="1"] .card:before{content:"";position:absolute;inset:0;border-radius:14px;pointer-events:none;background:linear-gradient(#00e5ff,#00e5ff) top left/14px 1px no-repeat,linear-gradient(#00e5ff,#00e5ff) top left/1px 14px no-repeat,linear-gradient(#00e5ff,#00e5ff) bottom right/14px 1px no-repeat,linear-gradient(#00e5ff,#00e5ff) bottom right/1px 14px no-repeat;opacity:.7}' +
      'html[data-hud="1"] .card{position:relative}' +
      /* انتقال الهولوجرام */
      '@keyframes hmHolo{0%{opacity:.1;filter:blur(3px) hue-rotate(35deg);clip-path:inset(0 0 100% 0)}30%{opacity:.7;clip-path:inset(0 0 55% 0)}50%{opacity:.45;clip-path:inset(0 0 30% 0)}70%{opacity:.9;filter:blur(.6px)}100%{opacity:1;filter:none;clip-path:inset(0)}}' +
      '#v.hm-holo{animation:hmHolo .5s ease-out both}@media (prefers-reduced-motion:reduce){#v.hm-holo{animation:none}}' +
      /* مركز HUD */
      '#hm-hud{position:fixed;inset:0;z-index:2147482000;background:radial-gradient(900px 500px at 80% -10%,#0a2a44 0,#050b14 65%);color:#d9f4ff;overflow:auto;direction:rtl;padding:14px 14px 90px;font-family:inherit}' +
      '#hm-hud .hh{display:flex;align-items:center;justify-content:space-between;gap:8px}#hm-hud button{background:#0a2236;color:#d9f4ff;border:1px solid #0e4a63;border-radius:10px;padding:8px 12px}#hm-hud button.on{background:linear-gradient(90deg,#00b8d9,#2b6cff);border-color:#00e5ff;box-shadow:0 0 10px #00e5ff55}' +
      '#hm-hud .tabs{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin:10px 0}#hm-hud .tabs button{padding:8px 2px;font-size:.78rem}' +
      '#hm-hud .pn{background:rgba(10,24,39,.7);border:1px solid #0e4a63;border-radius:14px;padding:12px;margin:10px 0;box-shadow:0 0 14px #00e5ff1f}' +
      '#hm-hud .mut{color:#7fb3c8;font-size:.78rem}' +
      '.hm-rx-spin{transform-origin:50% 50%;animation:hmSpin 14s linear infinite}.hm-rx-spin2{transform-origin:50% 50%;animation:hmSpin 9s linear infinite reverse}@keyframes hmSpin{to{transform:rotate(360deg)}}@media (prefers-reduced-motion:reduce){.hm-rx-spin,.hm-rx-spin2{animation:none}}' +
      '.h3{perspective:900px}.h3p{transform-style:preserve-3d;transition:transform .12s ease-out;transform:rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));position:relative;padding:8px}' +
      '.h3g{position:absolute;inset:0;background:linear-gradient(#00e5ff22 1px,transparent 1px) 0 0/100% 24px,linear-gradient(90deg,#00e5ff22 1px,transparent 1px) 0 0/24px 100%;transform:translateZ(-30px);border-radius:12px}' +
      '.h3l{transform-style:preserve-3d;position:relative;margin:8px 0}.h3z1{transform:translateZ(60px)}.h3z2{transform:translateZ(36px)}.h3z3{transform:translateZ(18px)}' +
      '.h3c{background:rgba(0,229,255,.07);border:1px solid #0e4a63;border-radius:10px;padding:8px;margin:5px 0;box-shadow:0 8px 18px #0006}' +
      '.hbar{height:6px;border-radius:4px;background:#0e4a6355;overflow:hidden;margin-top:5px}.hbar i{display:block;height:100%;background:linear-gradient(90deg,#00b8d9,#2b6cff)}' +
      '.hhab{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.hhab .h3c{text-align:center;margin:0;font-size:.78rem}' +
      '.hdc{margin-top:8px}.hdc .r{display:flex;justify-content:space-between;padding:3px 0;border-top:1px solid #0e4a6366;font-size:.82rem}' +
      '.hmap .lk{stroke-dasharray:6 5;animation:hmDash 1.2s linear infinite}@keyframes hmDash{to{stroke-dashoffset:-22}}@media (prefers-reduced-motion:reduce){.hmap .lk{animation:none}}' +
      '.hws{direction:ltr;position:relative;overflow:auto;height:60vh;border:1px solid #0e4a63;border-radius:12px;background:linear-gradient(#00e5ff14 1px,transparent 1px) 0 0/30px 30px,linear-gradient(90deg,#00e5ff14 1px,transparent 1px) 0 0/30px 30px;touch-action:pan-x pan-y}' +
      '.hws .bd{position:relative;width:1100px;height:760px}.hws svg{position:absolute;inset:0}.hws .nd{direction:rtl;position:absolute;min-width:92px;max-width:150px;padding:7px 9px;border-radius:10px;font-size:.8rem;text-align:center;touch-action:none;cursor:grab;user-select:none;border:1px solid #0e4a63;background:#0a2236}' +
      '.hws .nd.g{border-color:#ffb020;background:#2a1d06}.hws .nd.sel{outline:2px solid #00e5ff;box-shadow:0 0 14px #00e5ff}';
    document.head.appendChild(s);
  }

  /* ---------- Arc Reactor ---------- */
  function energy() {
    var z = (S.days || {})[T] || {}, p = dp(T), e = +z.energy > 0 ? Math.min(100, +z.energy * 10) : null;
    try { if (p == null && typeof dayPct === 'function') { var q = dayPct(T); if (q != null) p = q; } } catch (x) { }
    if (e != null && p != null) return Math.round(.6 * e + .4 * p); if (e != null) return Math.round(e); if (p != null) return Math.round(p); return null;
  }
  function reactor(size) {
    var v = energy(), p = v == null ? 0 : v, c = col(p), r = 46, C = 2 * Math.PI * r, d = (C * p / 100).toFixed(1);
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 120 120" role="img" aria-label="عدّاد الطاقة ' + (v == null ? 'لا بيانات' : v + '%') + '" style="display:block;margin:auto;filter:drop-shadow(0 0 8px ' + c + '88)">' +
      '<defs><radialGradient id="rxg"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="' + c + '"/><stop offset="1" stop-color="' + c + '00"/></radialGradient></defs>' +
      '<g class="hm-rx-spin"><circle cx="60" cy="60" r="56" fill="none" stroke="' + c + '" stroke-opacity=".5" stroke-width="2" stroke-dasharray="3 7"/></g>' +
      '<g class="hm-rx-spin2"><circle cx="60" cy="60" r="38" fill="none" stroke="' + c + '" stroke-opacity=".45" stroke-width="1.5" stroke-dasharray="14 6"/></g>' +
      '<circle cx="60" cy="60" r="' + r + '" fill="none" stroke="#0e4a63" stroke-width="7"/>' +
      '<circle cx="60" cy="60" r="' + r + '" fill="none" stroke="' + c + '" stroke-width="7" stroke-linecap="round" stroke-dasharray="' + d + ' ' + C.toFixed(1) + '" transform="rotate(-90 60 60)"/>' +
      '<circle cx="60" cy="60" r="22" fill="url(#rxg)"/>' +
      '<text x="60" y="66" text-anchor="middle" font-size="17" font-weight="800" fill="#06121c">' + (v == null ? '—' : v + '%') + '</text></svg>';
  }
  window.__hmReactor = reactor;

  /* ---------- 3D ---------- */
  function goalProg(g) {
    try { if (g.pl && A) { var it = A.item(g.pl); if (it) return A.prog(it).p; } } catch (e) { }
    var hs = (g.hs || []).map(function (id) { return (S.habits || []).filter(function (h) { return h.id === id; })[0]; }).filter(Boolean), days = [], i; for (i = 0; i < 7; i++) days.push(addD(T, -i));
    var r = hs.map(function (h) { try { return A.habRate(h, days); } catch (e) { return null; } }).filter(function (x) { return x != null; });
    return r.length ? Math.round(100 * r.reduce(function (a, b) { return a + b; }, 0) / r.length) : 0;
  }
  function view3d() {
    var gs = (S.goals || []).slice(0, 6), hs = acts().slice(0, 9), p = dp(T), tp = 0; try { tp = typeof dayPct === 'function' ? dayPct(T) : (p || 0); } catch (e) { tp = p || 0; }
    return '<div class="h3" id="hud-h3"><div class="h3p" id="hud-h3p"><div class="h3g"></div>' +
      '<div class="h3l h3z1" style="text-align:center"><div style="font-size:2.2rem;font-weight:800;color:' + col(tp) + ';text-shadow:0 0 18px ' + col(tp) + '">' + tp + '%</div><div class="mut">إنجاز اليوم</div></div>' +
      '<div class="h3l h3z2"><b>🎯 الأهداف</b>' + (gs.length ? gs.map(function (g) { var q = goalProg(g); return '<div class="h3c"><div class="row sp" style="display:flex;justify-content:space-between"><span>' + esc(g.n || 'هدف') + '</span><b style="color:' + col(q) + '">' + q + '%</b></div><div class="hbar"><i style="width:' + q + '%"></i></div></div>'; }).join('') : '<div class="mut">مفيش أهداف لسه.</div>') + '</div>' +
      '<div class="h3l h3z3"><b>🔁 العادات</b><div class="hhab" style="margin-top:6px">' + hs.map(function (h) { var s = st(h, T), ic = s === 1 ? '✅' : s === 0 ? '❌' : s === -1 ? '⏭' : '⏳'; return '<div class="h3c">' + esc(h.ic || '🎯') + '<div>' + esc(h.name) + '</div><div>' + ic + '</div></div>'; }).join('') + '</div></div></div></div>' +
      '<div class="mut" style="text-align:center">حرّك إصبعك فوق اللوحة لتحس بالعمق</div>';
  }
  function wire3d(root) {
    var box = root.querySelector('#hud-h3'), pl = root.querySelector('#hud-h3p'); if (!box || !pl || reduced()) return;
    function tilt(x, y) { pl.style.setProperty('--ry', ((x - .5) * 18).toFixed(1) + 'deg'); pl.style.setProperty('--rx', (-(y - .5) * 14).toFixed(1) + 'deg'); }
    box.addEventListener('pointermove', function (e) { var r = box.getBoundingClientRect(); tilt((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); });
    box.addEventListener('pointerleave', function () { tilt(.5, .5); });
    var on = function (e) { if (!document.getElementById('hud-h3p')) { removeEventListener('deviceorientation', on); return; } if (e.gamma == null) return; tilt(Math.max(0, Math.min(1, .5 + e.gamma / 70)), Math.max(0, Math.min(1, .5 + (e.beta - 45) / 90))); };
    try { addEventListener('deviceorientation', on); } catch (e) { }
  }

  /* ---------- تحليل تفاعلي ---------- */
  var RNG = 30, SEL = null;
  function series() { var a = [], i; for (i = RNG - 1; i >= 0; i--) { var d = addD(T, -i); a.push({ d: d, p: dp(d) }); } return a; }
  function dayCard(d) {
    var z = (S.days || {})[d] || {}, p = dp(d), rows = acts().map(function (h) { return { h: h, s: st(h, d) }; }).filter(function (x) { return x.s !== null; }), tk = z.tasks || [];
    return '<div class="hdc"><div class="r"><b>' + esc(typeof fd === 'function' ? fd(d) : d) + '</b><b style="color:' + col(p || 0) + '">' + (p == null ? '—' : p + '%') + '</b></div>' +
      '<div class="r"><span>المزاج / الطاقة / النوم</span><span>' + (z.m ? MOODS[+z.m - 1] : '—') + ' · ' + (z.energy != null && z.energy !== '' ? z.energy : '—') + ' · ' + (z.sleep != null && z.sleep !== '' ? z.sleep + 'س' : '—') + '</span></div>' +
      (rows.length ? rows.map(function (x) { return '<div class="r"><span>' + esc(x.h.ic || '') + ' ' + esc(x.h.name) + '</span><span>' + (x.s === 1 ? '✅' : x.s === 0 ? '❌' : '⏭') + '</span></div>'; }).join('') : '<div class="mut">مفيش عادات مسجّلة في اليوم ده.</div>') +
      (tk.length ? '<div class="r"><span>المهام</span><span>' + tk.filter(function (t) { return t.d; }).length + '/' + tk.length + '</span></div>' : '') + '</div>';
  }
  function chart() {
    var s = series(), W = 340, H = 150, px = 14, py = 14, n = s.length, x = function (i) { return px + i * (W - 2 * px) / Math.max(1, n - 1); }, y = function (p) { return H - py - (H - 2 * py) * p / 100; };
    var line = '', area = '', pts = '', open = false, first = null, last = null;
    s.forEach(function (o, i) { if (o.p == null) { open = false; return; } line += (open ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(o.p).toFixed(1); open = true; });
    s.forEach(function (o, i) { if (o.p == null) return; pts += '<circle cx="' + x(i).toFixed(1) + '" cy="' + y(o.p).toFixed(1) + '" r="2.4" fill="' + col(o.p) + '"/>'; if (first == null) first = i; last = i; });
    if (first != null) area = line + 'L' + x(last).toFixed(1) + ' ' + (H - py) + 'L' + x(first).toFixed(1) + ' ' + (H - py) + 'Z';
    return '<svg id="hud-ch" viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;height:auto;direction:ltr;touch-action:pan-y;display:block" role="img" aria-label="الإنجاز اليومي">' +
      [0, 50, 100].map(function (g) { return '<line x1="' + px + '" x2="' + (W - px) + '" y1="' + y(g) + '" y2="' + y(g) + '" stroke="#0e4a63" stroke-dasharray="3 4"/><text x="2" y="' + (y(g) + 3) + '" font-size="8" fill="#7fb3c8">' + g + '</text>'; }).join('') +
      (area ? '<path d="' + area + '" fill="#00e5ff" fill-opacity=".1"/>' : '') + '<path d="' + line + '" fill="none" stroke="#00e5ff" stroke-width="2" style="filter:drop-shadow(0 0 4px #00e5ff)"/>' + pts +
      '<line id="hud-cl" x1="0" x2="0" y1="' + py + '" y2="' + (H - py) + '" stroke="#ffb020" stroke-width="1.2" visibility="hidden"/><circle id="hud-cd" r="5" fill="#ffb020" visibility="hidden"/></svg>';
  }
  function viewAn() {
    return '<div class="row" style="display:flex;gap:6px;margin-bottom:6px">' + [14, 30, 90].map(function (n) { return '<button data-hu="range:' + n + '" class="' + (RNG === n ? 'on' : '') + '">' + n + ' يوم</button>'; }).join('') + '</div>' + chart() +
      '<div class="mut">المس أي نقطة (أو اسحب) لتشوف يومها كامل.</div><div id="hud-dc">' + (SEL ? dayCard(SEL) : '') + '</div>';
  }
  function wireAn(root) {
    var svg = root.querySelector('#hud-ch'); if (!svg) return;
    function pick(e) {
      var r = svg.getBoundingClientRect(), W = 340, px = 14, n = RNG, fx = (e.clientX - r.left) / r.width * W, i = Math.round((fx - px) / ((W - 2 * px) / Math.max(1, n - 1))); i = Math.max(0, Math.min(n - 1, i));
      var o = series()[i], cl = svg.querySelector('#hud-cl'), cd = svg.querySelector('#hud-cd'), xx = px + i * (W - 2 * px) / Math.max(1, n - 1), yy = o.p == null ? 135 : 150 - 14 - (150 - 28) * o.p / 100;
      cl.setAttribute('x1', xx); cl.setAttribute('x2', xx); cl.setAttribute('visibility', 'visible'); cd.setAttribute('cx', xx); cd.setAttribute('cy', yy); cd.setAttribute('visibility', 'visible');
      SEL = o.d; var box = root.querySelector('#hud-dc'); if (box) box.replaceChildren(frag(dayCard(SEL)));
    }
    var down = false; svg.addEventListener('pointerdown', function (e) { down = true; try { svg.setPointerCapture(e.pointerId); } catch (x) { } pick(e); snd2('tap'); });
    svg.addEventListener('pointermove', function (e) { if (down) pick(e); }); svg.addEventListener('pointerup', function () { down = false; }); svg.addEventListener('pointercancel', function () { down = false; });
  }

  /* ---------- خريطة حياتك ---------- */
  function corr(h, f) {
    var a = [], b = [], i, d, z, s; for (i = 0; i < 60; i++) { d = addD(T, -i); z = (S.days || {})[d]; if (!z || z[f] == null || z[f] === '' || isNaN(+z[f])) continue; s = st(h, d); if (s === 1) a.push(+z[f]); else if (s === 0) b.push(+z[f]); }
    if (a.length < 3 || b.length < 3) return null; var m = function (x) { return x.reduce(function (p, q) { return p + q; }, 0) / x.length; }, sc = f === 'm' ? 4 : f === 'energy' ? 9 : 4; return (m(a) - m(b)) / sc;
  }
  function viewMap() {
    var gs = (S.goals || []).slice(0, 6), hs = acts().slice(0, 12), F = [['m', '😊', 'مزاج'], ['energy', '⚡', 'طاقة'], ['sleep', '😴', 'نوم']], cx = 200, cy = 200, N = {}, E = [], i;
    var ring = function (arr, r, off, kind) { arr.forEach(function (o, k) { var a = off + k * 2 * Math.PI / arr.length; N[kind + o.id] = { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a), t: kind, o: o }; }); };
    ring(gs.map(function (g) { return { id: g.id, n: g.n, g: g }; }), 62, -Math.PI / 2, 'g'); ring(hs.map(function (h) { return { id: h.id, n: h.name, h: h }; }), 118, -Math.PI / 2 + .2, 'h');
    F.forEach(function (f, k) { var a = Math.PI / 2 + (k - 1) * .9; N['f' + f[0]] = { x: cx + 168 * Math.cos(a), y: cy + 168 * Math.sin(a), t: 'f', o: { id: f[0], n: f[2], ic: f[1] } }; });
    gs.forEach(function (g) { (g.hs || []).forEach(function (id) { if (N['h' + id]) E.push({ a: 'g' + g.id, b: 'h' + id, c: '#00e5ff', w: 1.6 }); }); });
    (S.stk || []).forEach(function (x) { if (N['h' + x.a] && N['h' + x.b]) E.push({ a: 'h' + x.a, b: 'h' + x.b, c: '#ffb020', w: 1.6 }); });
    hs.forEach(function (h) { F.forEach(function (f) { var c = corr(h, f[0]); if (c != null && Math.abs(c) >= .12) E.push({ a: 'f' + f[0], b: 'h' + h.id, c: c > 0 ? '#3ddc84' : '#ff5d6c', w: Math.min(3.5, 1 + Math.abs(c) * 5) }); }); });
    var svg = '<svg class="hmap" viewBox="0 0 400 400" style="width:100%;height:auto;direction:ltr" role="img" aria-label="خريطة حياتك">' +
      [62, 118, 168].map(function (r) { return '<circle cx="200" cy="200" r="' + r + '" fill="none" stroke="#0e4a63" stroke-opacity=".5"/>'; }).join('') +
      E.map(function (e) { var p = N[e.a], q = N[e.b]; return '<line class="lk" x1="' + p.x.toFixed(1) + '" y1="' + p.y.toFixed(1) + '" x2="' + q.x.toFixed(1) + '" y2="' + q.y.toFixed(1) + '" stroke="' + e.c + '" stroke-width="' + e.w + '" stroke-opacity=".85"/>'; }).join('') +
      '<circle cx="200" cy="200" r="16" fill="#00e5ff" fill-opacity=".25" stroke="#00e5ff"/><text x="200" y="204" text-anchor="middle" font-size="10" fill="#d9f4ff">أنا</text>' +
      Object.keys(N).map(function (k) { var n = N[k], c = n.t === 'g' ? '#ffb020' : n.t === 'h' ? '#00b8d9' : '#3ddc84', lab = n.t === 'f' ? n.o.ic : (String(n.o.n || '').slice(0, 7));
        return '<g><circle cx="' + n.x.toFixed(1) + '" cy="' + n.y.toFixed(1) + '" r="' + (n.t === 'f' ? 13 : 9) + '" fill="#0a2236" stroke="' + c + '" stroke-width="1.5" style="filter:drop-shadow(0 0 4px ' + c + ')"/>' +
          '<text x="' + n.x.toFixed(1) + '" y="' + (n.y + (n.t === 'f' ? 5 : 21)).toFixed(1) + '" text-anchor="middle" font-size="' + (n.t === 'f' ? 13 : 8) + '" fill="#d9f4ff">' + esc(lab) + '</text></g>'; }).join('') + '</svg>';
    return svg + '<div class="mut"><span style="color:#00e5ff">━</span> هدف↔عادة &nbsp;<span style="color:#ffb020">━</span> ربط عادات &nbsp;<span style="color:#3ddc84">━</span> يحسّن شعورك &nbsp;<span style="color:#ff5d6c">━</span> يرتبط بتراجعه (علاقة، مش سبب مؤكد)</div>';
  }

  /* ---------- الورشة ---------- */
  var WS = { link: false, sel: null };
  function wsPos() { var ws = set().ws = set().ws || {}, gi = 0, hi = 0, o = {}; (S.goals || []).forEach(function (g) { o['g' + g.id] = ws['g' + g.id] || { x: 30 + gi * 170, y: 40 }; gi++; }); acts().forEach(function (h) { o['h' + h.id] = ws['h' + h.id] || { x: 30 + (hi % 6) * 165, y: 190 + Math.floor(hi / 6) * 90 }; hi++; }); return o; }
  function wsEdges() {
    var E = []; (S.goals || []).forEach(function (g) { (g.hs || []).forEach(function (id) { E.push({ a: 'g' + g.id, b: 'h' + id, k: 'g', g: g.id, h: id }); }); });
    (S.stk || []).forEach(function (x, i) { E.push({ a: 'h' + x.a, b: 'h' + x.b, k: 's', i: i }); }); return E;
  }
  function viewWs() {
    var P = wsPos(), E = wsEdges(), nodes = [], ids = {};
    (S.goals || []).forEach(function (g) { ids['g' + g.id] = 1; nodes.push('<div class="nd g" data-n="g' + esc(g.id) + '" style="left:' + P['g' + g.id].x + 'px;top:' + P['g' + g.id].y + 'px">🎯 ' + esc(g.n || 'هدف') + '</div>'); });
    acts().forEach(function (h) { ids['h' + h.id] = 1; nodes.push('<div class="nd" data-n="h' + esc(h.id) + '" style="left:' + P['h' + h.id].x + 'px;top:' + P['h' + h.id].y + 'px">' + esc(h.ic || '🎯') + ' ' + esc(h.name) + '</div>'); });
    var lines = E.filter(function (e) { return ids[e.a] && ids[e.b]; }).map(function (e) { var p = P[e.a], q = P[e.b]; return '<g data-e="' + esc(e.k + ':' + (e.k === 'g' ? e.g + ':' + e.h : e.i)) + '" data-a="' + esc(e.a) + '" data-b="' + esc(e.b) + '"><line class="lk" x1="' + (p.x + 50) + '" y1="' + (p.y + 16) + '" x2="' + (q.x + 50) + '" y2="' + (q.y + 16) + '" stroke="' + (e.k === 'g' ? '#00e5ff' : '#ffb020') + '" stroke-width="2"/><line x1="' + (p.x + 50) + '" y1="' + (p.y + 16) + '" x2="' + (q.x + 50) + '" y2="' + (q.y + 16) + '" stroke="transparent" stroke-width="16" style="cursor:pointer"/></g>'; }).join('');
    return '<div class="row" style="display:flex;gap:6px;margin-bottom:6px;flex-wrap:wrap"><button data-hu="wslink" class="' + (WS.link ? 'on' : '') + '">🔗 وضع الربط</button><input id="hud-ng" maxlength="60" placeholder="＋ هدف جديد" style="flex:1;min-width:110px;background:#0a2236;color:#d9f4ff;border:1px solid #0e4a63;border-radius:10px;padding:8px"><button data-hu="wsadd">إضافة</button></div>' +
      '<div class="mut" id="hud-wsh">' + (WS.link ? 'اضغط عنصرين لربطهم: هدف+عادة = العادة تخدم الهدف، عادة+عادة = «بعد ... سأفعل ...».' : 'اسحب أي عنصر لتحريكه. اضغط على خط لحذف الربط.') + '</div>' +
      '<div class="hws" id="hud-ws"><div class="bd"><svg width="1100" height="760" id="hud-wsv">' + lines + '</svg>' + nodes.join('') + '</div></div>';
  }
  function wsLink(a, b) {
    var ta = a[0], tb = b[0], ia = a.slice(1), ib = b.slice(1);
    if (ta === tb && ta === 'g') { say('اربط هدف بعادة، أو عادة بعادة'); return; }
    if (ta === 'h' && tb === 'h') { S.stk = S.stk || []; if (ia === ib || S.stk.some(function (x) { return x.a === ia && x.b === ib; })) return; S.stk.push({ a: ia, b: ib }); sv(); say('🔗 بعد «' + nm(ia) + '» ← «' + nm(ib) + '»'); return; }
    var gid = ta === 'g' ? ia : ib, hid = ta === 'h' ? ia : ib, g = (S.goals || []).filter(function (x) { return x.id === gid; })[0]; if (!g) return;
    var it = g.pl && A ? A.item(g.pl) : null;
    if (it) { it.hs = it.hs || []; if (it.hs.indexOf(hid) < 0) it.hs.push(hid); A.sync(it); } else { g.hs = g.hs || []; if (g.hs.indexOf(hid) < 0) g.hs.push(hid); }
    sv(); say('🔗 «' + nm(hid) + '» بقت تخدم «' + (g.n || 'الهدف') + '»');
  }
  function nm(id) { var h = (S.habits || []).filter(function (x) { return x.id === id; })[0]; return h ? h.name : id; }
  function wsUnlink(spec) {
    var p = spec.split(':'), undo;
    if (p[0] === 's') { var x = (S.stk || [])[+p[1]]; if (!x) return; S.stk.splice(+p[1], 1); undo = function () { S.stk.splice(+p[1], 0, x); sv(); openTab('ws'); }; }
    else { var g = (S.goals || []).filter(function (z) { return z.id === p[1]; })[0]; if (!g) return; var it = g.pl && A ? A.item(g.pl) : null, arr = it ? (it.hs = it.hs || []) : (g.hs = g.hs || []), k = arr.indexOf(p[2]); if (k < 0) return; arr.splice(k, 1); if (it) A.sync(it); undo = function () { var a2 = it ? (it.hs = it.hs || []) : (g.hs = g.hs || []); a2.push(p[2]); if (it) A.sync(it); sv(); openTab('ws'); }; }
    sv(); say('اتحذف الربط', undo);
  }
  function wireWs(root) {
    var ws = root.querySelector('#hud-ws'); if (!ws) return; var D = null;
    function edgesOf(id) { return [].slice.call(root.querySelectorAll('#hud-wsv g')).filter(function (g) { return g.getAttribute('data-a') === id || g.getAttribute('data-b') === id; }); }
    function center(id) { var n = root.querySelector('.nd[data-n="' + id + '"]'); return n ? { x: n.offsetLeft + n.offsetWidth / 2, y: n.offsetTop + n.offsetHeight / 2 } : null; }
    function redraw(id) { edgesOf(id).forEach(function (g) { var p = center(g.getAttribute('data-a')), q = center(g.getAttribute('data-b')); if (!p || !q) return; [].forEach.call(g.querySelectorAll('line'), function (l) { l.setAttribute('x1', p.x); l.setAttribute('y1', p.y); l.setAttribute('x2', q.x); l.setAttribute('y2', q.y); }); }); }
    ws.addEventListener('pointerdown', function (e) {
      var n = e.target.closest && e.target.closest('.nd'); if (!n) return;
      D = { n: n, x: e.clientX, y: e.clientY, l: n.offsetLeft, t: n.offsetTop, mv: 0 }; try { n.setPointerCapture(e.pointerId); } catch (x) { }
    });
    ws.addEventListener('pointermove', function (e) { if (!D) return; var dx = e.clientX - D.x, dy = e.clientY - D.y; if (Math.abs(dx) + Math.abs(dy) > 6) D.mv = 1; if (!D.mv || WS.link) return; D.n.style.left = Math.max(0, Math.min(1000, D.l + dx)) + 'px'; D.n.style.top = Math.max(0, Math.min(700, D.t + dy)) + 'px'; redraw(D.n.getAttribute('data-n')); });
    function up() {
      if (!D) return; var d = D; D = null; var id = d.n.getAttribute('data-n');
      if (d.mv && !WS.link) { var w = set().ws = set().ws || {}; w[id] = { x: d.n.offsetLeft, y: d.n.offsetTop }; sv(); return; }
      if (!d.mv && WS.link) { if (!WS.sel) { WS.sel = id; d.n.classList.add('sel'); } else if (WS.sel === id) { WS.sel = null; d.n.classList.remove('sel'); } else { var a = WS.sel; WS.sel = null; wsLink(a, id); openTab('ws'); } }
    }
    ws.addEventListener('pointerup', up); ws.addEventListener('pointercancel', function () { D = null; });
    ws.addEventListener('click', function (e) { var g = e.target.closest && e.target.closest('[data-e]'); if (g) { wsUnlink(g.getAttribute('data-e')); openTab('ws'); } });
  }

  /* ---------- أصوات ---------- */
  var AX = null;
  function tone(f0, f1, t0, dur, type, vol) {
    var o = AX.createOscillator(), g = AX.createGain(), t = AX.currentTime + t0; o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(vol || .05, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); g.connect(AX.destination); o.start(t); o.stop(t + dur + .02);
  }
  function snd2(k) {
    if (!set().hudsnd) return;
    try {
      AX = AX || new (window.AudioContext || window.webkitAudioContext)(); if (AX.state === 'suspended') AX.resume();
      if (k === 'tap') tone(1300, 800, 0, .05, 'triangle', .035);
      else if (k === 'ok') { tone(660, 0, 0, .09, 'sine', .05); tone(990, 0, .08, .09, 'sine', .05); tone(1480, 0, .16, .16, 'sine', .045); }
      else if (k === 'open') tone(260, 1500, 0, .22, 'sawtooth', .025);
    } catch (e) { }
  }
  document.addEventListener('click', function (e) { if (set().hudsnd && e.target && e.target.closest && e.target.closest('button')) snd2('tap'); }, true);
  var _lvl = window.lvl;
  if (typeof _lvl === 'function') window.lvl = function (id, l) { var r = _lvl.apply(this, arguments); try { if (l >= 1) snd2('ok'); } catch (e) { } return r; };

  /* ---------- انتقالات هولوجرام ---------- */
  function holo() {
    if (!hudOn() || set().hudtr === false || reduced()) return;
    var v = document.getElementById('v'); if (!v) return; v.classList.remove('hm-holo'); void v.offsetWidth; v.classList.add('hm-holo'); setTimeout(function () { v.classList.remove('hm-holo'); }, 560); snd2('open');
  }
  var _go = window.hmGo;
  if (typeof _go === 'function') window.hmGo = function () { var r = _go.apply(this, arguments); try { holo(); } catch (e) { } return r; };

  /* ---------- المركز ---------- */
  var TAB = 'd3';
  function body() { return TAB === 'd3' ? view3d() : TAB === 'an' ? viewAn() : TAB === 'map' ? viewMap() : viewWs(); }
  function openTab(t) {
    TAB = t || TAB; var root = document.getElementById('hm-hud'); if (!root) return;
    var tabs = [['d3', '🧊 لوحة'], ['an', '📈 تحليل'], ['map', '🕸️ خريطة'], ['ws', '🛠️ ورشة']];
    root.replaceChildren(frag('<div class="hh"><b style="font-size:1.1rem">🛰️ مركز HUD</b><button data-hu="close" aria-label="إغلاق">✕</button></div>' +
      '<div class="pn" style="text-align:center">' + reactor(150) + '<div class="mut">طاقتك اليوم' + (energy() == null ? ' — سجّل طاقتك أو عادة' : '') + '</div></div>' +
      '<div class="tabs" role="tablist">' + tabs.map(function (x) { return '<button role="tab" data-hu="tab:' + x[0] + '" class="' + (TAB === x[0] ? 'on' : '') + '" aria-selected="' + (TAB === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div>' +
      '<div class="pn" id="hud-body">' + body() + '</div>' +
      '<div class="pn"><div class="mut" style="margin-bottom:6px">المظهر والتأثيرات</div><div style="display:flex;gap:6px;flex-wrap:wrap">' +
      '<button data-hu="tog:hud" class="' + (set().hud ? 'on' : '') + '">ثيم Stark</button><button data-hu="tog:hudsnd" class="' + (set().hudsnd ? 'on' : '') + '">🔊 أصوات</button><button data-hu="tog:hudtr" class="' + (set().hudtr !== false ? 'on' : '') + '">🌀 انتقالات</button></div></div>'));
    wire3d(root); wireAn(root); wireWs(root);
  }
  window.hmHud = function (t) {
    css(); var old = document.getElementById('hm-hud'); if (old) old.remove();
    var r = document.createElement('div'); r.id = 'hm-hud'; r.setAttribute('role', 'dialog'); r.setAttribute('aria-modal', 'true'); r.setAttribute('aria-label', 'مركز HUD'); document.body.appendChild(r);
    r.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-hu]'); if (!b) return; var v = b.getAttribute('data-hu');
      if (v === 'close') { r.remove(); try { window.__pv++; render(); } catch (x) { } return; }
      if (v.indexOf('tab:') === 0) { openTab(v.slice(4)); snd2('open'); return; }
      if (v.indexOf('range:') === 0) { RNG = +v.slice(6) || 30; SEL = null; openTab('an'); return; }
      if (v.indexOf('tog:') === 0) { var k = v.slice(4); set()[k] = k === 'hudtr' ? (set().hudtr === false) : !set()[k]; if (k === 'hud') applyHudAttr(); sv(); openTab(); return; }
      if (v === 'wslink') { WS.link = !WS.link; WS.sel = null; openTab('ws'); return; }
      if (v === 'wsadd') { var i = r.querySelector('#hud-ng'), s = (i && i.value || '').trim(); if (!s) return; (S.goals = S.goals || []).push({ id: 'g' + Date.now(), n: s.slice(0, 60), hs: [] }); sv(); openTab('ws'); }
    });
    r.addEventListener('keydown', function (e) { if (e.key === 'Escape') r.remove(); });
    openTab(t || TAB);
  };
  function applyHudAttr() { if (set().hud) document.documentElement.setAttribute('data-hud', '1'); else document.documentElement.removeAttribute('data-hud'); }

  /* ---------- نقاط الدخول: قائمة ⋯ + إعدادات سايرون + تطبيق الثيم ---------- */
  window.hmHudTheme = function () { set().hud = !set().hud; applyHudAttr(); sv(); try { window.__pv++; render(); } catch (e) { } };
  var _r = render;
  render = function () {
    var r = _r.apply(this, arguments);
    try { css(); applyHudAttr(); } catch (e) { console.error('hud', e); }
    return r;
  };
  window.render = render;
  new MutationObserver(function (ms) { ms.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.id === 'mm' && !n.querySelector('[data-hudb]')) { var b = document.createElement('button'); b.setAttribute('data-hudb', '1'); b.textContent = '🛰️ مركز HUD'; b.setAttribute('data-hm-click', "hmHud();hmRm('mm')"); n.insertBefore(b, n.firstChild); } }); }); }).observe(document.body, { childList: true });
  try { applyHudAttr(); } catch (e) { }
  window.__hmHud = { energy: energy, reactor: reactor, series: series, corr: corr, wsPos: wsPos, wsEdges: wsEdges, wsLink: wsLink, goalProg: goalProg, view: function (t) { TAB = t; return body(); } };
  try { css(); } catch (e) { }
})();
