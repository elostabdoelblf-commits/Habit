/* hm-habs: تبويب «العادات» — قائمة مضغوطة + بحث/فلاتر/تجميع + شاشة تفاصيل + عادات تحتاج انتباه + تعريب المصطلحات.
   كله فوق DOM اللي بيبنيه hab() (094): مفيش بيانات بتتغيّر، والمحتوى الأصلي للكارت بيفضل موجود وبيتفتح بالضغط على الصف. */
(function () {
  function tr(a, b) { var L = 'ar'; try { L = LGR(); } catch (x) { } return L === 'ar' ? a : (L === 'en' ? b : ((window.HM_NT && HM_NT[L] && HM_NT[L][b]) || b)); }
  var KEY = 'hm_hs', ST = { q: '', f: 'all', g: 'none' };
  try { var o = JSON.parse(localStorage.getItem(KEY) || '{}'); if (/^(all|weak|strong|todo)$/.test(o.f)) ST.f = o.f; if (/^(none|id|prio)$/.test(o.g)) ST.g = o.g; } catch (x) { }
  function sv() { try { localStorage.setItem(KEY, JSON.stringify({ f: ST.f, g: ST.g })); } catch (x) { } }
  function el(tag, cls, txt) { var n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; }
  function norm(s) { return String(s || '').toLowerCase().replace(/[\u064B-\u065F\u0670]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه'); }
  function habit(id) { return (S.habits || []).filter(function (h) { return h.id === id; })[0] || null; }
  function hid(card) {
    var d = card.querySelector('details.hn-d'), v = d && d.getAttribute('data-h');
    if (!v) { var b = card.querySelector('[data-hm-click*="hmEd("],[data-hm-click^="arch("],[data-hm-click^="delH("]'), m = b && b.getAttribute('data-hm-click').match(/(?:hmEd|arch|delH)\('([\w-]+)'/); v = m && m[1]; }
    return v && /^[\w-]+$/.test(v) ? v : null;
  }
  function strengthOf(card) { var b = card.querySelector('.hb-hst b'), m = b && b.textContent.match(/(\d+)\s*\/\s*100/); return m ? +m[1] : null; }
  function col(s) { return s >= 70 ? 'var(--hm-ok,#22c55e)' : s >= 50 ? 'var(--hm-gold,#f5b83d)' : 'var(--hm-bad,#ef5b5b)'; }

  /* ---------- حسابات (من st() الموجودة: 1 منفذة، 0 لأ، null مش مستحقة) ---------- */
  function runs(h) {
    var cur = 0, best = 0, d = h.created > addD(T, -730) ? h.created : addD(T, -730), s;
    for (; d <= T; d = addD(d, 1)) {
      s = st(h, d);
      if (s === 1) { cur++; if (cur > best) best = cur; }
      else if (s === 0 && !(S.frz && S.frz[d]) && d !== T) cur = 0;     /* اليوم لسه ما خلصش */
    }
    return { cur: cur, best: best };
  }
  function rate(h, from, days) {
    var due = 0, done = 0, i, d, s;
    for (i = 0; i < days; i++) {
      d = addD(from, i); if (d > T) break; s = st(h, d);
      if (s === null || s === undefined) {
        /* احتساب المستحقات الحالية والمرنة دون تحويلها إلى فشل تاريخي. */
        var flexible = false;
        try { flexible = typeof window.__hmFlex === 'function' && window.__hmFlex(d).some(function (x) { return x && x.h && x.h.id === h.id; }); } catch (x) { }
        if (!flexible && !(d === T && dayCls(h, d) === 'pend')) continue;
      }
      due++; if (s === 1) done++;
    }
    return { due: due, done: done, pct: due ? Math.round(done * 100 / due) : null };
  }
  function stalled() {
    var out = [];
    (S.habits || []).forEach(function (h) {
      if (!h || h.ar || h.prio >= 3) return;
      var r = rate(h, addD(T, -13), 14), p = rate(h, addD(T, -27), 14);
      if (r.due < 7 || r.pct == null) return;
      if (r.pct < 40 && (r.pct < 25 || (p.pct != null && p.pct - r.pct >= 20))) out.push({ h: h, r: r, p: p });
    });
    return out.sort(function (a, b) { return a.r.pct - b.r.pct; }).slice(0, 3);
  }

  /* ---------- CSS (مرة واحدة) ---------- */
  function css() {
    if (document.getElementById('hm-habs-css')) return;
    var s = document.createElement('style'); s.id = 'hm-habs-css';
    s.textContent = [
      '.hs-c{padding:0;overflow:hidden}',
      '.hs-c>.hs-row+*{display:none}',
      '.hs-c:not(.hs-open)>*:not(.hs-row){display:none}',
      '.hs-c.hs-open>.hs-row+*{display:none}',
      '.hs-c.hs-open>*:not(.hs-row):not(.hs-row+*){padding:0 12px}',
      '.hs-c.hs-open{padding-bottom:12px}',
      '.hs-row{display:flex;align-items:center;gap:10px;padding:10px 12px;min-height:56px;cursor:pointer;-webkit-tap-highlight-color:transparent}',
      '.hs-row:focus-visible{outline:2px solid var(--ac,#19b8a6);outline-offset:-2px}',
      '.hs-ic{flex:0 0 38px;height:38px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:1.2rem;background:var(--bg)}',
      '.hs-bd{flex:1;min-width:0}',
      '.hs-nm{font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.hs-mt{font-size:.78rem;opacity:.7;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.hs-ring{flex:0 0 40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:conic-gradient(var(--c) calc(var(--p)*1%),var(--ln) 0)}',
      '.hs-ring>span{width:30px;height:30px;border-radius:50%;background:var(--card);display:flex;align-items:center;justify-content:center;font-size:.72rem;font-weight:800}',
      '.hs-sk{flex:0 0 auto;font-size:.8rem;opacity:.85;min-width:38px;text-align:center}',
      '.hs-ch{flex:0 0 auto;opacity:.5;transition:transform .15s}',
      '.hs-open>.hs-row .hs-ch{transform:rotate(180deg)}',
      '.hs-c .dn{opacity:.75;font-size:.82em;margin-inline-start:auto}',
      '#hs-bar{margin:8px 0 10px}',
      '#hs-bar input[type=search]{width:100%;min-height:44px;box-sizing:border-box;padding:0 12px;border-radius:12px;border:1px solid var(--ln);background:var(--card);color:inherit;font:inherit}',
      '.hs-ch-row{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0;align-items:center}',
      '.hs-chip{min-height:36px;padding:0 12px;border-radius:18px;border:1px solid var(--ln);background:var(--card);color:inherit;font:inherit;font-size:.85rem}',
      '.hs-chip.on{background:var(--ac,#19b8a6);color:#fff;border-color:transparent}',
      '#hs-bar select{min-height:36px;border-radius:12px;border:1px solid var(--ln);background:var(--card);color:inherit;font:inherit;font-size:.85rem;padding:0 8px}',
      '.hs-cnt{font-size:.8rem;opacity:.7;margin-inline-start:auto}',
      '.hs-gh{margin:14px 2px 2px;font-weight:800;font-size:.9rem;opacity:.85}',
      '.hs-empty{padding:14px;text-align:center;opacity:.7}',
      '#hs-stall .hm-box{margin-bottom:8px}',
      '.hs-sa{display:flex;gap:8px;margin-top:8px}',
      '.hs-sa button{min-height:40px}'
    ].join('\n');
    document.head.appendChild(s);
  }

  /* ---------- الصف المضغوط ---------- */
  function compact(card, idx) {
    if (card.getAttribute('data-hs')) return;
    var id = hid(card), h = id && habit(id); if (!h) return;
    card.setAttribute('data-hs', id); card.setAttribute('data-hs-i', idx); card.classList.add('hs-c');
    var ic = card.querySelector('.ic'), nm = card.querySelector('h3'), mt = card.querySelector('.mut');
    var s = strengthOf(card), r = runs(h);
    card.setAttribute('data-hs-s', s == null ? '' : s);
    var row = el('div', 'hs-row'); row.setAttribute('role', 'button'); row.tabIndex = 0; row.setAttribute('aria-expanded', 'false');
    row.setAttribute('data-hm-click', "hmHsTgl('" + id + "')");
    row.appendChild(el('div', 'hs-ic', ic ? ic.textContent : '🎯'));
    var bd = el('div', 'hs-bd'); bd.appendChild(el('div', 'hs-nm', nm ? nm.textContent : h.name)); bd.appendChild(el('div', 'hs-mt', mt ? mt.textContent : '')); row.appendChild(bd);
    if (s != null) { var ring = el('div', 'hs-ring'); ring.style.setProperty('--p', s); ring.style.setProperty('--c', col(s)); ring.setAttribute('aria-label', tr('القوة ', 'Strength ') + s + '/100'); ring.appendChild(el('span', '', String(s))); row.appendChild(ring); }
    row.appendChild(el('div', 'hs-sk', '🔥 ' + r.cur));
    row.appendChild(el('div', 'hs-ch', '▾'));
    card.insertBefore(row, card.firstChild);
    var del = card.querySelector('button.dn'), acts = del && del.parentNode;
    if (acts) {
      var b = el('button', '', '📊 ' + tr('تفاصيل', 'Details')); b.setAttribute('data-hm-click', "hmHsDet('" + id + "')");
      acts.insertBefore(b, acts.firstChild);
    }
  }

  /* ---------- بحث / فلتر / تجميع ---------- */
  function cardsOf(pane) { return [].slice.call(pane.querySelectorAll('.hs-c')); }
  function prioLabel(c) { var m = c.querySelector('.hs-mt'), t = m ? m.textContent.split('·') : []; return (t[1] || '').trim() || '—'; }
  function apply() {
    var pane = document.getElementById('hb-p-hab'); if (!pane) return;
    var cards = cardsOf(pane); if (!cards.length) return;
    var q = norm(ST.q).trim(), shown = 0;
    cards.forEach(function (c) {
      var h = habit(c.getAttribute('data-hs')), s = c.getAttribute('data-hs-s'), ok = !!h;
      if (ok && q) ok = norm(h.name + ' ' + (h.why || '')).indexOf(q) > -1;
      if (ok && ST.f === 'weak') ok = s !== '' && +s < 50;
      if (ok && ST.f === 'strong') ok = s !== '' && +s >= 70;
      if (ok && ST.f === 'todo') ok = dayCls(h, T) === 'pend';
      c.style.display = ok ? '' : 'none'; if (ok) shown++;
    });
    var cnt = document.getElementById('hs-cnt'); if (cnt) cnt.textContent = shown + ' / ' + cards.length;
    [].forEach.call(pane.querySelectorAll('.hs-gh'), function (n) { n.remove(); });
    var ordered = cards.slice().sort(function (a, b) { return a.getAttribute('data-hs-i') - b.getAttribute('data-hs-i'); });
    var keyOf = function (c) {
      var h = habit(c.getAttribute('data-hs')); if (ST.g === 'prio') return prioLabel(c);
      var I = h && (S.ids || []).filter(function (i) { return i.id === h.iid; })[0]; return I ? '🧬 ' + I.n : tr('بدون هوية', 'No identity');
    };
    var parent = cards[0].parentNode, ref = cards[cards.length - 1].nextSibling;
    cards.forEach(function (c) { parent.removeChild(c); });
    if (ST.g === 'none') ordered.forEach(function (c) { parent.insertBefore(c, ref); });
    else {
      var groups = {}, order = [];
      ordered.forEach(function (c) { var k = keyOf(c); if (!groups[k]) { groups[k] = []; order.push(k); } groups[k].push(c); });
      order.forEach(function (k) {
        var vis = groups[k].filter(function (c) { return c.style.display !== 'none'; }).length; if (!vis) return;
        parent.insertBefore(el('div', 'hs-gh', k + ' (' + vis + ')'), ref);
        groups[k].forEach(function (c) { parent.insertBefore(c, ref); });
      });
    }
    var em = document.getElementById('hs-empty');
    if (!shown) { if (!em) { em = el('div', 'hs-empty', tr('مفيش عادة تطابق البحث أو الفلتر.', 'No habits match.')); em.id = 'hs-empty'; parent.insertBefore(em, ref); } } else if (em) em.remove();
    [].forEach.call(document.querySelectorAll('#hs-bar .hs-chip'), function (b) { b.classList.toggle('on', b.getAttribute('data-f') === ST.f); b.setAttribute('aria-pressed', b.getAttribute('data-f') === ST.f ? 'true' : 'false'); });
  }
  function bar(pane) {
    var w = el('div', ''); w.id = 'hs-bar';
    var q = el('input'); q.type = 'search'; q.placeholder = tr('🔎 ابحث في العادات…', '🔎 Search habits…'); q.value = ST.q; q.setAttribute('aria-label', q.placeholder);
    q.setAttribute('data-hm-input', 'hmHsQ(this.value)'); w.appendChild(q);
    var r = el('div', 'hs-ch-row');
    [['all', tr('الكل', 'All')], ['weak', tr('تحتاج انتباه', 'Needs attention')], ['strong', tr('قوية', 'Strong')], ['todo', tr('لم تُنفَّذ اليوم', 'Not done today')]].forEach(function (a) {
      var b = el('button', 'hs-chip', a[1]); b.type = 'button'; b.setAttribute('data-f', a[0]); b.setAttribute('data-hm-click', "hmHsF('" + a[0] + "')"); r.appendChild(b);
    });
    var g = el('select'); g.setAttribute('aria-label', tr('تجميع', 'Group'));
    [['none', tr('بدون تجميع', 'No grouping')], ['id', tr('حسب الهوية', 'By identity')], ['prio', tr('حسب الأولوية', 'By priority')]].forEach(function (a) { var o = el('option', '', a[1]); o.value = a[0]; if (a[0] === ST.g) o.selected = true; g.appendChild(o); });
    g.setAttribute('data-hm-change', 'hmHsG(this.value)'); r.appendChild(g);
    var c = el('span', 'hs-cnt'); c.id = 'hs-cnt'; r.appendChild(c);
    w.appendChild(r);
    var add = pane.querySelector(':scope > button'); if (add) add.after(w); else pane.insertBefore(w, pane.firstChild);
    return w;
  }
  function stallCard(pane, anchor) {
    var old = document.getElementById('hs-stall'); if (old) old.remove();
    var L = stalled(); if (!L.length) return;
    var s = el('section', 'hm-sec'); s.id = 'hs-stall';
    var hh = el('div', 'hm-h'); hh.appendChild(el('span', '', '⚠️ ' + tr('عادات تحتاج انتباه', 'Habits that need attention'))); s.appendChild(hh);
    L.forEach(function (x) {
      var b = el('div', 'hm-box'), v = x.h;
      b.appendChild(el('div', '', (v.ic || '🎯') + ' ' + v.name));
      b.appendChild(el('div', 'hm-sub', tr('آخر 14 يوم: ', 'Last 14 days: ') + x.r.pct + '%' + (x.p.pct != null ? tr(' (كانت ', ' (was ') + x.p.pct + '%)' : '')));
      b.appendChild(el('div', '', '💡 ' + (v.min ? tr('جرّب النسخة الدنيا: ', 'Try the minimum version: ') + v.min : tr('صغّرها لنسخة دقيقتين، أو انقلها لوقت أسهل.', 'Shrink it to a 2-minute version, or move it to an easier time.'))));
      var a = el('div', 'hs-sa');
      var b1 = el('button', '', '📊 ' + tr('تفاصيل', 'Details')); b1.setAttribute('data-hm-click', "hmHsDet('" + v.id + "')");
      var b2 = el('button', '', '✏️ ' + tr('تعديل', 'Edit')); b2.setAttribute('data-hm-click', "hmEd('" + v.id + "');render();scrollTo(0,0)");
      a.append(b1, b2); b.appendChild(a); s.appendChild(b);
    });
    anchor.after(s);
  }

  /* ---------- تعريب مصطلحات (عربي فقط؛ باقي اللغات ما بتتأثرش) ---------- */
  var AR = [[/\bIDENTITY COACH\b/g, 'مدرب الهوية'], [/\bMOMENTUM\b/g, 'الزخم'], [/\bMomentum\b/g, 'الزخم'], [/\bStrength\b/g, 'القوة'], [/\bCritical\b/g, 'حرج'], [/\bStable\b/g, 'مستقر'], [/\bRising\b/g, 'صاعد'], [/\bSlipping\b/g, 'متراجع']];
  function arabize() {
    var L = 'ar'; try { L = LGR(); } catch (x) { } if (L !== 'ar') return;
    var v = document.getElementById('v'); if (!v) return;
    var w = document.createTreeWalker(v, NodeFilter.SHOW_TEXT, null), n, t, i, u;
    while ((n = w.nextNode())) {
      t = n.nodeValue; if (!/[A-Za-z]{6}/.test(t)) continue; u = t;
      for (i = 0; i < AR.length; i++) u = u.replace(AR[i][0], AR[i][1]);
      if (u !== t) n.nodeValue = u;
    }
  }

  /* ---------- شاشة التفاصيل ---------- */
  var DAYN = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  function det(id) {
    var h = habit(id); if (!h) return;
    var old = document.getElementById('hmHsD'); if (old) old.remove();
    var prev = document.activeElement;
    var w = el('div'); w.id = 'hmHsD'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-label', h.name);
    w.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#000a;display:flex;align-items:flex-end;justify-content:center';
    var box = el('div'); box.style.cssText = 'background:var(--bg,#0b1220);color:var(--ink,#e8eefc);border:1px solid #ffffff22;border-radius:20px 20px 0 0;padding:16px 16px 22px;width:min(520px,100%);max-height:88vh;overflow:auto;box-sizing:border-box';
    var top = el('div'); top.style.cssText = 'display:flex;align-items:center;gap:10px;margin-bottom:8px';
    top.appendChild(el('div', 'hs-ic', h.ic || '🎯')); var tt = el('div'); tt.style.flex = '1'; var t1 = el('div', 'hs-nm', h.name); t1.style.whiteSpace = 'normal'; tt.appendChild(t1); top.appendChild(tt);
    var x = el('button', '', '✕'); x.setAttribute('aria-label', tr('إغلاق', 'Close')); x.style.cssText = 'min-width:44px;min-height:44px;border-radius:12px;border:1px solid #ffffff33;background:none;color:inherit;font:inherit'; top.appendChild(x); box.appendChild(top);
    if (h.why) { var y = el('div', 'hm-sub', '💭 ' + h.why); y.style.marginBottom = '8px'; box.appendChild(y); }
    var r = runs(h), r30 = rate(h, addD(T, -29), 30), all = rate(h, h.created || addD(T, -365), 3650);
    var grid = el('div'); grid.style.cssText = 'display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:8px 0';
    [['🔥', tr('السلسلة الحالية', 'Current streak'), r.cur], ['🏅', tr('أفضل سلسلة', 'Best streak'), r.best], ['✅', tr('إجمالي التنفيذ', 'Total done'), all.done], ['📈', tr('آخر 30 يوم', 'Last 30 days'), r30.pct == null ? '—' : r30.pct + '%'], ['🗓️', tr('أيام مستحقة', 'Days due'), all.due], ['🎯', tr('نسبة النجاح', 'Success rate'), all.pct == null ? '—' : all.pct + '%']].forEach(function (a) {
      var c = el('div', 'hm-box'); c.style.cssText = 'text-align:center;padding:8px'; c.appendChild(el('div', '', a[0] + ' ' + a[2])); c.lastChild.style.fontWeight = '800'; var s2 = el('div', 'hm-sub', a[1]); s2.style.fontSize = '.72rem'; c.appendChild(s2); grid.appendChild(c);
    });
    box.appendChild(grid);
    /* heatmap: آخر 12 أسبوع */
    box.appendChild(el('div', 'hm-sub', '🗓️ ' + tr('آخر 12 أسبوع', 'Last 12 weeks')));
    var start = wStart(addD(T, -77)), n = 0; while (addD(start, n) <= T) n++;
    var hm = el('div'); hm.style.cssText = 'direction:ltr;display:grid;grid-auto-flow:column;grid-template-rows:repeat(7,14px);grid-auto-columns:14px;gap:3px;margin:6px 0 12px;overflow-x:auto;padding-bottom:4px';
    for (var i = 0; i < Math.ceil(n / 7) * 7; i++) {
      var d = addD(start, i), c2 = el('div'), s3 = d > T ? undefined : st(h, d);
      c2.style.cssText = 'width:14px;height:14px;border-radius:3px;background:' + (d > T ? 'transparent' : s3 === 1 ? 'var(--hm-ok,#22c55e)' : s3 === 0 ? 'var(--hm-bad,#ef5b5b)55' : 'var(--ln,#ffffff22)');
      if (d <= T) c2.title = d + (s3 === 1 ? ' ✓' : s3 === 0 ? ' ✗' : '');
      hm.appendChild(c2);
    }
    box.appendChild(hm);
    /* حسب يوم الأسبوع */
    box.appendChild(el('div', 'hm-sub', '📊 ' + tr('حسب يوم الأسبوع (آخر 90 يوم)', 'By weekday (last 90 days)')));
    var wk = [0, 1, 2, 3, 4, 5, 6].map(function () { return { d: 0, n: 0 }; });
    for (var k = 0; k < 90; k++) { var dd = addD(T, -k), ss = st(h, dd); if (ss === null || ss === undefined || (dd === T && ss !== 1)) continue; var wi = new Date(dd + 'T12:00').getDay(); wk[wi].n++; if (ss === 1) wk[wi].d++; }
    wk.forEach(function (z, wi) {
      var row = el('div'); row.style.cssText = 'display:flex;align-items:center;gap:8px;margin:4px 0;font-size:.82rem';
      var lb = el('span', '', DAYN[wi]); lb.style.flex = '0 0 64px'; var bw = el('div'); bw.style.cssText = 'flex:1;height:8px;border-radius:6px;background:var(--ln,#ffffff22);overflow:hidden';
      var p = z.n ? Math.round(z.d * 100 / z.n) : 0, fi = el('i'); fi.style.cssText = 'display:block;height:100%;width:' + p + '%;background:' + col(p); bw.appendChild(fi);
      var pv = el('span', '', z.n ? p + '%' : '—'); pv.style.cssText = 'flex:0 0 38px;text-align:end'; row.append(lb, bw, pv); box.appendChild(row);
    });
    /* وقت اليوم (من ختم الوقت اللي بيتسجّل مع التنفيذ) */
    var bk = [0, 0, 0, 0], tot = 0;
    for (var j = 0; j < 90; j++) { var l = S.logs && S.logs[addD(T, -j)] && S.logs[addD(T, -j)][id]; if (l && l.l > 0 && /^\d\d:\d\d$/.test(l.ct || '')) { var hr = +l.ct.slice(0, 2); bk[hr >= 5 && hr < 12 ? 0 : hr >= 12 && hr < 17 ? 1 : hr >= 17 && hr < 21 ? 2 : 3]++; tot++; } }
    var tl = el('div', 'hm-sub', '🕒 ' + (tot >= 3 ? tr('وقت التنفيذ المعتاد: ', 'Usual time: ') + ['🌅 ' + tr('صباحًا', 'morning'), '☀️ ' + tr('ظهرًا', 'afternoon'), '🌆 ' + tr('مساءً', 'evening'), '🌙 ' + tr('ليلًا', 'night')].map(function (nm, q) { return nm + ' ' + Math.round(bk[q] * 100 / tot) + '%'; }).join(' · ') : tr('وقت التنفيذ: لسه مفيش بيانات كفاية.', 'Usual time: not enough data yet.')));
    tl.style.margin = '10px 0'; box.appendChild(tl);
    /* ملاحظات */
    var ns = (S.hn || []).filter(function (z) { return z.h === id; }).sort(function (a, b) { return b.ts - a.ts; }).slice(0, 5);
    if (ns.length) { box.appendChild(el('div', 'hm-sub', '📝 ' + tr('آخر الملاحظات', 'Recent notes'))); ns.forEach(function (z) { var nb = el('div', 'hm-box', z.x); nb.style.cssText = 'margin:6px 0;white-space:pre-wrap'; box.appendChild(nb); }); }
    var acts = el('div', 'hs-sa'); var eb = el('button', 'btn', '✏️ ' + tr('تعديل', 'Edit')); eb.onclick = function () { close(); hmEd(id); render(); scrollTo(0, 0); }; acts.appendChild(eb); box.appendChild(acts);
    function close() { w.remove(); document.removeEventListener('keydown', onk, true); try { prev && prev.focus && prev.focus(); } catch (e) { } }
    function onk(e) { if (e.key === 'Escape') { e.stopPropagation(); close(); } }
    x.onclick = close; w.addEventListener('click', function (e) { if (e.target === w) close(); });
    document.addEventListener('keydown', onk, true);
    w.appendChild(box); document.body.appendChild(w); x.focus();
  }

  /* ---------- نقاط الدخول ---------- */
  window.hmHsTgl = function (id) {
    var c = document.querySelector('.hs-c[data-hs="' + String(id).replace(/[^\w-]/g, '') + '"]'); if (!c) return;
    var o = c.classList.toggle('hs-open'), r = c.querySelector('.hs-row'); if (r) r.setAttribute('aria-expanded', o ? 'true' : 'false');
  };
  window.hmHsDet = det;
  window.hmHsQ = function (v) { ST.q = String(v || '').slice(0, 60); apply(); };
  window.hmHsF = function (f) { if (/^(all|weak|strong|todo)$/.test(f)) { ST.f = f; sv(); apply(); } };
  window.hmHsG = function (g) { if (/^(none|id|prio)$/.test(g)) { ST.g = g; sv(); apply(); } };
  document.addEventListener('keydown', function (e) {
    if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.getAttribute && /^hmHsTgl\(/.test(e.target.getAttribute('data-hm-click') || '')) { e.preventDefault(); e.target.click(); }
  });
  function run() {
    if (typeof tab === 'undefined' || tab !== 'habits') return;
    css(); var pane = document.getElementById('hb-p-hab'); if (!pane) return;
    var cards = [].slice.call(pane.querySelectorAll(':scope > .card')), i; for (i = 0; i < cards.length; i++) compact(cards[i], i);
    var b = document.getElementById('hs-bar') || bar(pane);
    stallCard(pane, b); apply(); arabize();
  }
  var _h = window.hab;
  window.hab = function () { var r = typeof _h === 'function' ? _h.apply(this, arguments) : undefined; try { run(); } catch (e) { console.error('habs', e); } return r; };
  window.__hmHabs = { runs: runs, rate: rate, stalled: stalled, run: run, apply: apply, state: ST };
})();
