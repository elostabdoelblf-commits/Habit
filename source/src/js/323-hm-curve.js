/* hm-curve: منحنى الإنجاز أذكى — خط اتجاه (انحدار خطي) + شريط مؤشرات (اتجاه / توقّع / ثبات / الأفضل) + جملة تحليل،
   بيتركّب فوق المنحنى الموجود من غير ما يغيّر حسابه أو بياناته. */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  function lang() { try { return typeof LGR === 'function' ? LGR() : 'ar'; } catch (e) { return 'ar'; } }
  function tx(ar, en) { return lang() === 'ar' ? ar : en; }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function stats(P) {
    var xs = [], ys = [], i;
    for (i = 0; i < P.length; i++) if (P[i][2] != null) { xs.push(i); ys.push(P[i][2]); }
    var n = xs.length; if (n < 4) return null;
    var mx = xs.reduce(function (a, b) { return a + b; }, 0) / n, my = ys.reduce(function (a, b) { return a + b; }, 0) / n, sxx = 0, sxy = 0, syy = 0;
    for (i = 0; i < n; i++) { sxx += (xs[i] - mx) * (xs[i] - mx); sxy += (xs[i] - mx) * (ys[i] - my); syy += (ys[i] - my) * (ys[i] - my); }
    var b = sxx ? sxy / sxx : 0, a = my - b * mx, r2 = sxx && syy ? (sxy * sxy) / (sxx * syy) : 0, sd = Math.sqrt(syy / n);
    var bi = 0; ys.forEach(function (v, k) { if (v > ys[bi]) bi = k; });
    var last3 = ys.slice(-3), l3 = last3.reduce(function (p, q) { return p + q; }, 0) / last3.length;
    return { n: n, a: a, b: b, r2: r2, mean: my, sd: sd, best: ys[bi], bestLab: P[xs[bi]][3], next: clamp(a + b * P.length, 0, 100), last3: l3 };
  }
  function unit(P) {
    var d = P.map(function (p) { return p[4]; }).filter(Boolean);
    if (d.length < 2) return ['فترة', 'period'];
    var g = Math.round((new Date(d[1] + 'T12:00') - new Date(d[0] + 'T12:00')) / 864e5);
    return g === 1 ? ['يوم', 'day'] : g === 7 ? ['أسبوع', 'week'] : ['فترة', 'period'];
  }
  function tile(v, l, cls, sub) {
    var t = el('div', 'cv-t' + (cls ? ' ' + cls : '')); t.appendChild(el('b', null, v)); t.appendChild(el('span', null, l)); if (sub) t.appendChild(el('i', null, sub)); return t;
  }
  function decorate(ch) {
    if (ch.getAttribute('data-cv')) return; var svg = ch.querySelector('svg.an2-chart'); if (!svg) return; ch.setAttribute('data-cv', '1');
    var P; try { P = JSON.parse(svg.getAttribute('data-pts')); } catch (e) { return; }
    var s = stats(P); if (!s) return;
    var ln = svg.querySelectorAll('line[stroke-dasharray="3 4"], line[opacity=".28"]'), grid = [].slice.call(svg.querySelectorAll('line')).filter(function (x) { return x.getAttribute('y1') === x.getAttribute('y2') && x.getAttribute('stroke') === 'currentColor'; });
    if (grid.length >= 5) {
      var y0 = +grid[0].getAttribute('y1'), y100 = +grid[4].getAttribute('y1'), Y = function (v) { return y0 + (y100 - y0) * clamp(v, 0, 100) / 100; };
      var xa = P[0][0], xb = P[P.length - 1][0], v1 = s.a, v2 = s.a + s.b * (P.length - 1), up = s.b >= 0.3 ? '#2fbf71' : s.b <= -0.3 ? '#ef5b5b' : '#8aa4ff';
      var l = document.createElementNS(NS, 'line'); l.setAttribute('class', 'cv-trend'); l.setAttribute('x1', xa); l.setAttribute('x2', xb); l.setAttribute('y1', Y(v1).toFixed(1)); l.setAttribute('y2', Y(v2).toFixed(1));
      l.setAttribute('stroke', up); l.setAttribute('stroke-width', '2'); l.setAttribute('stroke-dasharray', '1 6'); l.setAttribute('stroke-linecap', 'round'); l.setAttribute('opacity', s.r2 > 0.12 ? '.95' : '.5');
      var pulse = svg.querySelector('.an2-pl'); svg.insertBefore(l, pulse ? pulse.parentNode === svg ? pulse : null : null);
    }
    var u = unit(P), tr = s.b >= 0.3 ? 'up' : s.b <= -0.3 ? 'dn' : 'eq', sl = Math.abs(s.b) < 0.05 ? '0' : Math.abs(s.b).toFixed(1);
    var stab = Math.round(clamp(100 - s.sd * 2, 0, 100)), nx = Math.round(s.next);
    var g = el('div', 'cv-k'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', tx('مؤشرات المنحنى', 'Curve indicators'));
    g.appendChild(tile((tr === 'up' ? '▲ ' : tr === 'dn' ? '▼ ' : '＝ ') + sl, tx('الاتجاه', 'Trend'), tr, tx('نقطة/' + u[0], 'pts/' + u[1])));
    g.appendChild(tile(nx + '%', tx('المتوقّع', 'Forecast'), '', tx('الخطوة الجاية', 'next ' + u[1])));
    g.appendChild(tile(stab + '%', tx('الثبات', 'Stability'), stab >= 75 ? 'up' : stab < 50 ? 'dn' : '', stab >= 75 ? tx('منتظم', 'steady') : stab < 50 ? tx('متذبذب', 'volatile') : tx('متوسط', 'moderate')));
    g.appendChild(tile(Math.round(s.best) + '%', tx('الأفضل', 'Best'), '', String(s.bestLab || '').split(' ').slice(0, 2).join(' ')));
    var ct = ch.querySelector('.an2-ct'); ct.parentNode.insertBefore(g, ct.nextSibling);
    var d3 = s.last3 - s.mean, msg;
    if (s.r2 > 0.12 && tr === 'up') msg = tx('📈 اتجاه صاعد واضح — لو كملت بنفس الإيقاع هتوصل ~' + nx + '%.', '📈 Clear upward trend — at this pace you reach ~' + nx + '%.');
    else if (s.r2 > 0.12 && tr === 'dn') msg = tx('📉 اتجاه هابط — راجع أضعف عادة وصغّر الحد الأدنى لها.', '📉 Downward trend — review your weakest habit and shrink its minimum.');
    else if (d3 >= 5) msg = tx('⚡ آخر ٣ ' + u[0] + ' أعلى من متوسطك بـ ' + Math.round(d3) + ' نقطة — زخم كويس.', '⚡ The last 3 ' + u[1] + 's are ' + Math.round(d3) + ' pts above your average — good momentum.');
    else if (d3 <= -5) msg = tx('⚠️ آخر ٣ ' + u[0] + ' أقل من متوسطك بـ ' + Math.round(-d3) + ' نقطة — ارجع لأسهل عادة النهارده.', '⚠️ The last 3 ' + u[1] + 's are ' + Math.round(-d3) + ' pts below your average — restart with your easiest habit.');
    else msg = tx('〰️ أداء مستقر حوالين ' + Math.round(s.mean) + '% — ارفع جودة عادة واحدة بس.', '〰️ Stable around ' + Math.round(s.mean) + '% — raise the quality of just one habit.');
    var m = el('div', 'cv-m', msg); var lg = ch.querySelector('.an2-lg'); if (lg) { lg.parentNode.insertBefore(m, lg); var tl = el('span', null, ''); var i = el('i', 'cv-dot'); tl.appendChild(i); tl.appendChild(document.createTextNode(tx('خط الاتجاه', 'Trend line'))); lg.appendChild(tl); } else ch.appendChild(m);
  }
  function scan() { [].forEach.call(document.querySelectorAll('.an2-ch:not([data-cv])'), function (c) { try { decorate(c); } catch (e) { } }); }
  if (!document.getElementById('hm-curve-css')) {
    var st = document.createElement('style'); st.id = 'hm-curve-css';
    st.textContent = '.cv-k{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:8px 0 4px;direction:rtl}' +
      '.cv-t{background:color-mix(in srgb,currentColor 7%,transparent);border:1px solid color-mix(in srgb,currentColor 14%,transparent);border-radius:14px;padding:7px 4px;text-align:center;min-width:0}' +
      '.cv-t b{display:block;font-size:1.02rem;font-weight:800;font-variant-numeric:tabular-nums;line-height:1.25;direction:ltr}' +
      '.cv-t span{display:block;font-size:.68rem;opacity:.75;margin-top:1px}.cv-t i{display:block;font-style:normal;font-size:.62rem;opacity:.55;margin-top:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '.cv-t.up b{color:#2fbf71}.cv-t.dn b{color:#ef5b5b}' +
      '.cv-m{margin:6px 2px 2px;padding:8px 12px;border-radius:12px;font-size:.84rem;line-height:1.5;background:color-mix(in srgb,#4c8dff 10%,transparent);border-inline-start:3px solid #4c8dff}' +
      '.cv-dot{display:inline-block;width:14px;height:0;border-top:2px dotted #8aa4ff;vertical-align:middle;margin-inline-end:4px}' +
      '.an2-chart .an2-ln{filter:drop-shadow(0 3px 7px rgba(76,141,255,.35))}';
    document.head.appendChild(st);
  }
  var _r = render; render = function () { var r = _r.apply(this, arguments); try { scan(); } catch (e) { } return r; }; window.render = render;
  var t = 0, mo = new MutationObserver(function () { clearTimeout(t); t = setTimeout(scan, 60); });
  function boot() { var v = document.getElementById('v'); if (v) { mo.observe(v, { childList: true, subtree: true }); scan(); } }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  window.__hmCurve = { stats: stats, scan: scan };
})();
