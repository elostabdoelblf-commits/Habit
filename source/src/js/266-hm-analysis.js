/* hm-analysis: إضافات تبويب التحليل فوق #an-top (من 102): فلتر الهوية، هدف الدرجة، دمج الرؤى والخطة،
   مقارنة فترتين، ارتباطات بين العادات، ومشاركة التقرير. مفيش بيانات بتتغيّر غير S.set.anTarget (اختياري). */
(function () {
  function tr(a, b) { var L = 'ar'; try { L = LGR(); } catch (x) { } return L === 'ar' ? a : b; }
  var KEY = 'hm_an', ST = { id: '', cmp: 'wk' };
  try { var o = JSON.parse(localStorage.getItem(KEY) || '{}'); if (typeof o.id === 'string' && /^[\w-]{0,40}$/.test(o.id)) ST.id = o.id; if (/^(wk|mo|30|90)$/.test(o.cmp)) ST.cmp = o.cmp; } catch (x) { }
  function sv() { try { localStorage.setItem(KEY, JSON.stringify(ST)); } catch (x) { } }
  function el(tag, cls, txt) { var n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; }
  function pill(d, suf) { var i = el('i', 'an2-d ' + (d > 0 ? 'up' : d < 0 ? 'dn' : 'eq'), (d > 0 ? '▲ +' : d < 0 ? '▼ ' : '= ') + Math.abs(d) + (suf || '')); return i; }
  function sec(id, color, title, sub) {
    var s = el('section', 'an2-s'); s.id = id; s.style.setProperty('--c', color);
    var h = el('div', 'an2-h'); h.appendChild(el('i')); h.appendChild(el('b', '', title)); h.appendChild(el('small', '', sub || '')); s.appendChild(h); return s;
  }
  function live() { return (S.habits || []).filter(function (h) { return h && !h.ar; }); }
  function idSet() {
    var I = (S.ids || []).filter(function (i) { return i.id === ST.id; })[0]; if (!I) return null;
    return function (h) { return (I.hs || []).indexOf(h.id) > -1 || h.iid === I.id; };
  }

  /* ---------- حسابات ---------- */
  function span(from, len) { var out = [], i, d; for (i = 0; i < len; i++) { d = addD(from, i); if (d > T) break; out.push(d); } return out; }
  function counts(days) {
    var per = {}, due = 0, done = 0;
    live().forEach(function (h) { per[h.id] = { h: h, due: 0, done: 0 }; });
    days.forEach(function (d) {
      var flex = {};
      try { if (typeof window.__hmFlex === 'function') window.__hmFlex(d).forEach(function (x) { if (x && x.h) flex[x.h.id] = 1; }); } catch (x) { }
      live().forEach(function (h) {
        var s = st(h, d);
        /* أدخل المعلّق اليوم والعادة الأسبوعية/الشهرية المرنة في المقام،
           من غير اعتبار أيٍّ منهما فشلًا تاريخيًا. */
        if (s == null && !flex[h.id] && !(d === T && dayCls(h, d) === 'pend')) return;
        per[h.id].due++; due++;
        if (s === 1) { per[h.id].done++; done++; }
      });
    });
    return { per: per, due: due, done: done, pct: due ? Math.round(done * 100 / due) : null };
  }
  function iso(y, m) { return y + '-' + (m < 10 ? '0' : '') + m + '-01'; }
  function ranges(k) {
    var a, b, n;
    if (k === 'wk') { a = span(wStart(T), 7); b = span(addD(wStart(T), -7), a.length); }
    else if (k === 'mo') {
      var y = +T.slice(0, 4), m = +T.slice(5, 7), py = m === 1 ? y - 1 : y, pm = m === 1 ? 12 : m - 1;
      a = span(iso(y, m), 31); a = a.filter(function (d) { return d.slice(0, 7) === T.slice(0, 7); });
      b = span(iso(py, pm), a.length);
    } else { n = +k; a = span(addD(T, -(n - 1)), n); b = span(addD(T, -(2 * n - 1)), n); }
    return { a: a, b: b };
  }
  function pairs() {
    var hs = live().filter(function (h) { return T >= h.created; }), days = [], i, j, k, out = [];
    for (i = 1; i <= 90; i++) days.push(addD(T, -i));
    for (i = 0; i < hs.length; i++) for (j = 0; j < hs.length; j++) {
      if (i === j) continue;
      var A = hs[i], B = hs[j], a1 = 0, a1b = 0, a0 = 0, a0b = 0, sa, sb;
      for (k = 0; k < days.length; k++) {
        sa = st(A, days[k]); sb = st(B, days[k]); if (sa == null || sb == null) continue;
        if (sa === 1) { a1++; if (sb === 1) a1b++; } else { a0++; if (sb === 1) a0b++; }
      }
      if (a1 < 8 || a0 < 8) continue;
      var p1 = Math.round(a1b * 100 / a1), p0 = Math.round(a0b * 100 / a0);
      if (p1 - p0 >= 25) out.push({ A: A, B: B, p1: p1, p0: p0, lift: p1 - p0 });
    }
    out.sort(function (x, y) { return y.lift - x.lift; });
    var seen = {}, res = [];
    out.forEach(function (o) { var key = [o.A.id, o.B.id].sort().join('|'); if (!seen[key]) { seen[key] = 1; res.push(o); } });
    return res.slice(0, 4);
  }

  /* ---------- هدف الدرجة ---------- */
  function curScore() { var n = document.querySelector('#an-top .an2-ring .n b'); var v = n && parseInt(n.textContent, 10); return isFinite(v) ? v : null; }
  function targetBox(top) {
    var old = document.getElementById('hm-an-tg'); if (old) old.remove();
    var sc = curScore(); if (sc == null) return;
    var tg = S.set && +S.set.anTarget || 0, b = el('div', 'an2-box'); b.id = 'hm-an-tg'; b.style.margin = '10px 0';
    var r = el('div'); r.style.cssText = 'display:flex;align-items:center;gap:8px;flex-wrap:wrap';
    r.appendChild(el('b', '', '🎯 ' + tr('هدف الدرجة', 'Score goal')));
    if (tg) {
      var gap = tg - sc; var s = el('span', 'hm-sub', sc >= tg ? tr('حققت الهدف 🎉', 'Goal reached 🎉') : tr('باقي ', '') + gap + tr(' نقطة للوصول لـ ', ' to reach ') + tg); r.appendChild(s);
      var x = el('button', 'hs-chip', tr('تغيير', 'Change')); x.setAttribute('data-hm-click', 'hmAnTg(-1)'); x.style.marginInlineStart = 'auto'; r.appendChild(x);
      b.appendChild(r);
      var bar = el('div', 'an2-bar'); bar.style.marginTop = '8px'; var f = el('i'); f.style.width = Math.max(0, Math.min(100, Math.round(sc * 100 / tg))) + '%'; f.style.background = sc >= tg ? 'var(--hm-ok)' : 'var(--hm-gold)'; bar.appendChild(f); b.appendChild(bar);
    } else {
      b.appendChild(r); var c = el('div'); c.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;margin-top:8px';
      [60, 70, 80, 90, 95, 100].forEach(function (n) { var bt = el('button', 'hs-chip', String(n)); bt.setAttribute('data-hm-click', 'hmAnTg(' + n + ')'); c.appendChild(bt); }); b.appendChild(c);
    }
    top.insertBefore(b, top.querySelector('.an2-nav') || null);
  }

  /* ---------- فلتر الهوية ---------- */
  function idBar(top) {
    var old = document.getElementById('hm-an-id'); if (old) old.remove();
    var ids = (S.ids || []).filter(function (i) { return i && i.n && (i.hs || []).length; }); if (!ids.length) return;
    var w = el('div'); w.id = 'hm-an-id'; w.style.cssText = 'display:flex;flex-wrap:nowrap;align-items:center;gap:8px;margin:0 0 10px;direction:rtl';
    var s = el('select'); s.style.cssText = 'width:100%;min-height:40px;border-radius:12px;border:1px solid var(--ln);background:var(--card);color:inherit;font:inherit;padding:0 8px';
    s.setAttribute('aria-label', tr('فلتر الهوية', 'Identity filter'));
    var o0 = el('option', '', '🧬 ' + tr('تحليل: كل العادات', 'Analyze: all habits')); o0.value = ''; s.appendChild(o0);
    ids.forEach(function (i) { var o = el('option', '', i.n); o.value = i.id; if (i.id === ST.id) o.selected = true; s.appendChild(o); });
    s.setAttribute('data-hm-change', 'hmAnId(this.value)'); w.appendChild(s); top.insertBefore(w, top.firstChild);
  }

  /* ---------- دمج الرؤى والخطة ---------- */
  function merge(top) {
    var ins = top.querySelector('#an2-in'), pl = top.querySelector('#an2-pl'); if (!ins || !pl || ins.getAttribute('data-m')) return;
    ins.setAttribute('data-m', '1');
    ins.querySelector('.an2-h b').textContent = '🧠 ' + tr('رؤى وخطة', 'Insights & plan');
    var sm = ins.querySelector('.an2-h small'); if (sm) sm.textContent = tr('الأهم أولًا', 'Most important first');
    var items = [].slice.call(ins.querySelectorAll('.an2-ins'));
    if (items.length > 1 && /^(أداؤك|Your performance)/.test((items[0].querySelector('b') || {}).textContent || '')) { items[0].remove(); items.shift(); }   /* مكرر مع تشخيص الكارت الرئيسي */
    items.forEach(function (n, i) {
      if (i > 3) { n.remove(); return; }
      n.setAttribute('role', 'button'); n.tabIndex = 0; n.setAttribute('data-hm-click', 'hmAnIns(this)'); n.classList.add('hm-ins');
    });
    var box = pl.querySelector('.an2-box'); if (box) { var lab = el('div', 'hm-sub', '⚡ ' + tr('خطوات الغد', 'Next steps')); lab.style.margin = '4px 2px'; ins.insertBefore(lab, ins.querySelector('.an2-h').nextSibling); ins.insertBefore(box, lab.nextSibling); }
    var l2 = el('div', 'hm-sub', '💡 ' + tr('ملاحظات (اضغط للتفاصيل)', 'Notes (tap for details)')); l2.style.margin = '12px 2px 4px'; if (items.length) ins.insertBefore(l2, items[0]);
    pl.remove();
    [].forEach.call(top.querySelectorAll('[data-hm-click*="an2-pl"]'), function (b) { b.setAttribute('data-hm-click', b.getAttribute('data-hm-click').replace('an2-pl', 'an2-in')); });
    var nb = [].slice.call(top.querySelectorAll('.an2-nav button')).filter(function (b) { return /an2-in/.test(b.getAttribute('data-hm-click') || ''); });
    if (nb.length > 1) nb[nb.length - 1].remove();
  }

  /* ---------- مقارنة فترتين ---------- */
  var CMP = [['wk', 'هذا الأسبوع مقابل الماضي', 'This week vs last'], ['mo', 'هذا الشهر مقابل الماضي', 'This month vs last'], ['30', 'آخر 30 يوم مقابل اللي قبلها', 'Last 30 days vs previous'], ['90', 'آخر 90 يوم مقابل اللي قبلها', 'Last 90 days vs previous']];
  function cmpBody(box) {
    box.textContent = '';
    var R = ranges(ST.cmp), A = counts(R.a), B = counts(R.b);
    if (A.pct == null || B.pct == null) { box.appendChild(el('div', 'an2-note', tr('محتاج بيانات في الفترتين عشان نقارن.', 'Need data in both periods to compare.'))); return; }
    var g = el('div'); g.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px';
    [[tr('السابقة', 'Previous'), B.pct, B.done + '/' + B.due], [tr('هذه الفترة', 'This period'), A.pct, A.done + '/' + A.due]].forEach(function (a) {
      var c = el('div', 'an2-k'); c.style.setProperty('--c', a[1] >= 80 ? 'var(--hm-ok)' : a[1] >= 60 ? 'var(--hm-gold)' : 'var(--hm-bad)'); c.appendChild(el('b', '', a[1] + '%')); c.appendChild(el('small', '', a[0] + ' · ' + a[2])); g.appendChild(c);
    }); box.appendChild(g);
    var d = A.pct - B.pct, t = el('div'); t.style.cssText = 'text-align:center;margin-bottom:8px'; t.appendChild(pill(d, ' ' + tr('نقطة', 'pts'))); box.appendChild(t);
    var rows = Object.keys(A.per).map(function (id) { var a = A.per[id], b = B.per[id]; return (a.due >= 3 && b && b.due >= 3) ? { h: a.h, a: Math.round(a.done * 100 / a.due), b: Math.round(b.done * 100 / b.due) } : null; }).filter(Boolean);
    rows.sort(function (x, y) { return (y.a - y.b) - (x.a - x.b); });
    rows.forEach(function (r) {
      var row = el('div'); row.style.cssText = 'display:flex;align-items:center;gap:8px;padding:6px 0;border-top:1px solid var(--ln);font-size:.85rem';
      var nm = el('span', '', (r.h.ic || '🎯') + ' ' + r.h.name); nm.style.cssText = 'flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap';
      var v = el('span', '', r.b + '% ← ' + r.a + '%'); v.style.opacity = '.8'; row.append(nm, v, pill(r.a - r.b, '%')); box.appendChild(row);
    });
  }
  function cmpSec() {
    var s = sec('an2-cmp', 'var(--hm-info)', '⚖️ ' + tr('قارن فترتين', 'Compare periods'), ''), b = el('div', 'an2-box');
    var sel = el('select'); sel.style.cssText = 'width:100%;min-height:42px;border-radius:12px;border:1px solid var(--ln);background:var(--card);color:inherit;font:inherit;padding:0 8px;margin-bottom:10px';
    sel.setAttribute('aria-label', tr('اختر المقارنة', 'Choose comparison'));
    CMP.forEach(function (c) { var o = el('option', '', tr(c[1], c[2])); o.value = c[0]; if (c[0] === ST.cmp) o.selected = true; sel.appendChild(o); });
    sel.setAttribute('data-hm-change', 'hmAnCmp(this.value)'); b.appendChild(sel);
    var body = el('div'); body.id = 'hm-cmp-body'; b.appendChild(body); s.appendChild(b); cmpBody(body); return s;
  }

  /* ---------- ارتباطات ---------- */
  function corSec() {
    var s = sec('an2-cor', 'var(--an-pu)', '🔗 ' + tr('ارتباطات بين عاداتك', 'Habit links'), tr('آخر 90 يوم', 'Last 90 days')), b = el('div', 'an2-box'), L = pairs();
    if (!L.length) b.appendChild(el('div', 'an2-note', tr('لسه مفيش ارتباط واضح — محتاج حوالي أسبوعين من التسجيل المنتظم.', 'No clear links yet — needs ~2 weeks of regular logging.')));
    L.forEach(function (o) {
      var c = el('div', 'an2-cr'), t = el('div', 't', '🔗 ' + o.A.name + ' ← ' + o.B.name); c.appendChild(t);
      c.appendChild(el('div', 'hm-sub', tr('لما تنفّذ «' + o.A.name + '» بتنفّذ «' + o.B.name + '» ' + o.p1 + '% مقابل ' + o.p0 + '% لما تفوّتها', 'When you do “' + o.A.name + '” you do “' + o.B.name + '” ' + o.p1 + '% vs ' + o.p0 + '% when you skip it')));
      c.appendChild(pill(o.lift, '%')); b.appendChild(c);
    });
    if (L.length) b.appendChild(el('div', 'an2-note', tr('ارتباط مش سبب مؤكد — استخدمه كفكرة تجربة.', 'Correlation, not proof — treat it as an idea to test.')));
    s.appendChild(b); return s;
  }

  /* ---------- مشاركة ---------- */
  function summary() {
    var q = function (s) { var n = document.querySelector(s); return n ? n.textContent.trim() : ''; };
    var per = [].slice.call(document.querySelectorAll('#an-top .an2-gr .pv')).map(function (n) { return n.textContent.trim(); }).filter(Boolean).pop() || '';
    var kp = [].slice.call(document.querySelectorAll('#an-top .an2-k')).map(function (k) { return { v: (k.querySelector('b') || {}).textContent, l: (k.querySelector('small') || {}).textContent }; });
    var hb = [].slice.call(document.querySelectorAll('#an-top .an2-hr')).map(function (r) { return { n: (r.querySelector('.nm') || {}).textContent, s: (r.querySelector('.sc') || {}).textContent }; });
    return { per: per, score: curScore(), grade: q('#an-top .an2-gr .g'), verdict: q('#an-top .an2-vd'), kp: kp, hb: hb };
  }
  function text(m) {
    var t = ['📊 Habit Mentality — ' + m.per, tr('الدرجة: ', 'Score: ') + m.score + '/100 ' + m.grade, ''];
    m.kp.forEach(function (k) { t.push(k.l + ': ' + k.v); });
    if (m.hb.length) { t.push('', '🏆 ' + m.hb[0].n + ' (' + m.hb[0].s + ')'); if (m.hb.length > 1) t.push('⚠️ ' + m.hb[m.hb.length - 1].n + ' (' + m.hb[m.hb.length - 1].s + ')'); }
    return t.join('\n');
  }
  function png(m) {
    var c = document.createElement('canvas'); c.width = 1080; c.height = 1350; var x = c.getContext('2d');
    var g = x.createLinearGradient(0, 0, 1080, 1350); g.addColorStop(0, '#0f2a3d'); g.addColorStop(1, '#1b1240'); x.fillStyle = g; x.fillRect(0, 0, 1080, 1350);
    x.direction = 'rtl'; x.textAlign = 'center'; x.fillStyle = '#fff'; x.font = '700 44px sans-serif'; x.fillText('Habit Mentality', 540, 100);
    x.font = '32px sans-serif'; x.fillStyle = '#ffffffb0'; x.fillText(m.per, 540, 160);
    var sc = m.score || 0, col = sc >= 80 ? '#2fbf71' : sc >= 60 ? '#f5b83d' : '#ef5b5b';
    x.lineWidth = 26; x.lineCap = 'round'; x.strokeStyle = '#ffffff22'; x.beginPath(); x.arc(540, 420, 190, 0, 7); x.stroke();
    x.strokeStyle = col; x.beginPath(); x.arc(540, 420, 190, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * sc / 100); x.stroke();
    x.fillStyle = col; x.font = '800 150px sans-serif'; x.fillText(String(sc), 540, 470); x.fillStyle = '#fff'; x.font = '44px sans-serif'; x.fillText(m.grade, 540, 700);
    x.font = '36px sans-serif'; var y = 790; m.kp.slice(0, 6).forEach(function (k) { x.fillStyle = '#ffffffc0'; x.textAlign = 'right'; x.fillText(k.l, 960, y); x.textAlign = 'left'; x.fillStyle = '#fff'; x.fillText(k.v, 120, y); y += 70; });
    x.textAlign = 'center'; x.fillStyle = '#ffffff80'; x.font = '28px sans-serif'; x.fillText('habitmentality', 540, 1300);
    return new Promise(function (res) { c.toBlob(res, 'image/png'); });
  }
  function note(s) { try { if (typeof toast === 'function') return toast(s); } catch (e) { } try { alert(s); } catch (e) { } }
  window.hmAnShare = async function () {
    var m = summary(); if (m.score == null) return note(tr('مفيش تقرير لهذه الفترة', 'No report for this period'));
    var t = text(m);
    try {
      var blob = await png(m);
      if (blob && navigator.canShare) { var f = new File([blob], 'habit-report.png', { type: 'image/png' }); if (navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], text: t }); return; } }
      if (navigator.share) { await navigator.share({ text: t }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(t); note(tr('✅ اتنسخ ملخص التقرير', '✅ Report summary copied')); } catch (e) { note(t); }
  };
  function shareRow() {
    var r = el('div', 'hs-sa'); r.id = 'hm-an-share'; r.style.margin = '14px 0';
    var a = el('button', 'btn', '📤 ' + tr('مشاركة التقرير', 'Share report')); a.setAttribute('data-hm-click', 'hmAnShare()'); a.style.flex = '1';
    r.appendChild(a);
    if (typeof window.pdfPer === 'function') { var b = el('button', 'btn', '📄 PDF'); b.setAttribute('data-hm-click', 'pdfPer(this)'); b.style.flex = '1'; r.appendChild(b); }
    return r;
  }

  /* ---------- نقاط الدخول ---------- */
  window.hmAnTg = function (n) {
    n = +n; S.set = S.set || {};
    if (n === -1) { S.set.anTarget = 0; save(); targetBox(document.getElementById('an-top')); return; }
    if (n >= 1 && n <= 100) { S.set.anTarget = Math.round(n); save(); targetBox(document.getElementById('an-top')); }
  };
  window.hmAnId = function (v) { v = String(v || ''); ST.id = /^[\w-]{0,40}$/.test(v) ? v : ''; sv(); render(); };
  window.hmAnCmp = function (v) { if (/^(wk|mo|30|90)$/.test(v)) { ST.cmp = v; sv(); var b = document.getElementById('hm-cmp-body'); if (b) cmpBody(b); } };
  window.hmAnIns = function (n) { var c = n && n.closest && n.closest('.an2-ins'); if (c) c.classList.toggle('open'); };
  document.addEventListener('keydown', function (e) {
    if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.getAttribute && /^hmAnIns\(/.test(e.target.getAttribute('data-hm-click') || '')) { e.preventDefault(); e.target.click(); }
  });

  function css() {
    if (document.getElementById('hm-an-css')) return;
    var s = document.createElement('style'); s.id = 'hm-an-css';
    s.textContent = '.hm-ins{cursor:pointer}.hm-ins>div>div{display:none}.hm-ins.open>div>div{display:block}.hm-ins>div>b::after{content:" ▾";opacity:.5}.hm-ins.open>div>b::after{content:" ▴"}' +
      '#an-top .hs-sa{display:flex;gap:8px}#an-top .hs-sa .btn{min-height:44px}' +
      '#an-top .an2-cr .an2-d{margin-top:4px;display:inline-block}';
    document.head.appendChild(s);
  }
  function post() {
    var top = document.getElementById('an-top'); if (!top || top.querySelector('#hm-an-x') || !top.querySelector('.an2-hero')) return;
    css(); var mk = el('i'); mk.id = 'hm-an-x'; mk.hidden = true; top.appendChild(mk);
    merge(top);
    var anchor = top.querySelector('#an2-pt') || top.querySelector('#an2-hb');
    if (anchor) { var c = cmpSec(), r = corSec(); anchor.after(c); c.after(r); }
    var nav = top.querySelector('.an2-nav');
    if (nav) [['an2-cmp', '⚖️ ' + tr('مقارنة', 'Compare')], ['an2-cor', '🔗 ' + tr('ارتباطات', 'Links')]].forEach(function (a) { var b = el('button', '', a[1]); b.style.setProperty('--c', 'var(--an-pu)'); b.setAttribute('data-hm-click', "hmScr('" + a[0] + "','smooth','start')"); nav.appendChild(b); });
    top.appendChild(shareRow());
    targetBox(top); idBar(top);
  }
  var _a = window.an;
  window.an = function () {
    var f = (typeof tab !== 'undefined' && tab === 'week' && ST.id) ? idSet() : null, orig = S.habits, r;
    if (f) { var sub = orig.filter(f); if (sub.length) S.habits = sub; else f = null; }
    try { r = typeof _a === 'function' ? _a.apply(this, arguments) : undefined; post(); }
    catch (e) { console.error('an-x', e); }
    finally { S.habits = orig; }
    return r;
  };
  window.__hmAn = { pairs: pairs, counts: counts, ranges: ranges, state: ST };
})();
