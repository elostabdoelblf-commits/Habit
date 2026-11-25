/* hm-ach: تطوير شاشة الإنجازات — أقرب أوسمة للفتح، فلاتر، تفاصيل وسام، تمييز المحقَّق، شرح النقاط،
   مشاركة صورة، أوسمة مخصصة، تجميع الدروع، واحتفال خفيف عند فتح وسام جديد.
   كله post-process فوق vAch (مفيش تغيير في حساب النقاط أو الدروع). */
(function () {
  function tr(a, b) { var L = 'ar'; try { L = LGR(); } catch (x) { } return L === 'ar' ? a : b; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function el(tag, cls, txt) { var n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; }
  function frag(h) { var d = new DOMParser().parseFromString('<body>' + h + '</body>', 'text/html'), f = document.createDocumentFragment(); while (d.body.firstChild) f.appendChild(document.adoptNode(d.body.firstChild)); return f; }
  function say(m) { try { toast(m); } catch (e) { } }
  var RM = false; try { RM = matchMedia('(prefers-reduced-motion:reduce)').matches; } catch (e) { }
  var F = 'all', M = null;

  function css() {
    if (document.getElementById('hm-ac-css')) return;
    var s = document.createElement('style'); s.id = 'hm-ac-css';
    s.textContent =
      '.hm-ac-box{border:1px solid var(--ln);border-radius:16px;padding:12px;margin:10px 0;background:var(--card)}' +
      '.hm-ac-near{display:flex;flex-direction:column;gap:10px}.hm-ac-nr{display:flex;align-items:center;gap:10px}.hm-ac-nr .i{font-size:1.7rem}' +
      '.hm-ac-nr .t{flex:1;min-width:0}.hm-ac-bar{height:8px;border-radius:6px;background:#8883;overflow:hidden;margin-top:4px}.hm-ac-bar i{display:block;height:100%;background:linear-gradient(90deg,#f5b83d,#ff9a3c);border-radius:6px}' +
      '.hm-ac-f{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}.hm-ac-f button{min-height:40px;padding:0 12px;border-radius:20px;border:1px solid var(--ln);background:none;color:inherit;font:inherit;font-size:.82rem}' +
      '.hm-ac-f button[aria-pressed=true]{background:var(--a3,#2a6);color:#fff;border-color:transparent}' +
      'button.md{font:inherit;color:inherit;width:100%;cursor:pointer;min-height:92px}.md small{display:block;font-size:.66rem;opacity:.8;margin-top:2px}' +
      '.md.ok{border-color:#f5b83d;background:linear-gradient(160deg,#f5b83d33,#ff9a3c14);box-shadow:0 0 14px #f5b83d55}.md.ok b{filter:drop-shadow(0 0 6px #f5b83d)}' +
      '.md.near:not(.ok){border-style:dashed;border-color:#f5b83d99}' +
      '.hm-ac-row{display:flex;gap:8px;margin:10px 0}.hm-ac-row button{flex:1;min-height:44px}' +
      '.hm-ac-xp summary{cursor:pointer;font-weight:700;min-height:32px}.hm-ac-xp table{width:100%;border-collapse:collapse;margin-top:8px;font-size:.84rem}.hm-ac-xp td{padding:6px 4px;border-top:1px solid var(--ln)}' +
      '.hm-ac-g summary{cursor:pointer;min-height:44px;display:flex;align-items:center;font-weight:700}';
    document.head.appendChild(s);
  }

  /* ---------- النموذج ---------- */
  var HOW = {
    s: function (v) { return tr('خلّي أي عادة (أو كل مهامك) متواصلة ' + v + ' يوم بدون انقطاع.', 'Keep any habit (or all your tasks) going ' + v + ' days in a row.'); },
    c: function (v) { return tr('نفّذ ' + v + ' عادة أو مهمة إجمالًا.', 'Complete ' + v + ' habits or tasks in total.'); },
    h: function (v) { return tr('اكسب ' + v + ' درع من أهداف الأسبوع/الشهر/الربع/السنة (حدّد الأهداف من إعداد العادة).', 'Earn ' + v + ' weekly/monthly/quarterly/yearly shields (set goals in a habit).'); },
    p: function (v) { return tr('خلّص كل عادات اليوم في ' + v + ' يوم (أيام مثالية).', 'Finish every habit on ' + v + ' days (perfect days).'); }
  };
  function hname(h) { return (h && (h.ic || '') + ' ' + (h.name || '')).trim(); }
  function model(upd) {
    var all = allDs(), sh = shields(), asc = sh.slice().sort(function (a, b) { return a.d < b.d ? -1 : 1; });
    var nd = asc.filter(function (x) { return x.t !== 'd'; }), dd = asc.filter(function (x) { return x.t === 'd'; });
    var tk = tkS(), hs = S.habits, sk = hs.map(function (h) { return { h: h, m: streak(h), c: cnt(h, all) }; });
    var V = { s: Math.max(0, tk.m, Math.max.apply(null, [0].concat(sk.map(function (x) { return x.m; })))), c: 0, h: nd.length, p: dd.length };
    V.c = sk.reduce(function (n, x) { return n + x.c; }, 0) + all.reduce(function (n, d) { return n + (((S.days[d] || {}).tasks || []).filter(function (t) { return t.d; }).length); }, 0);
    function top(f) { var b = null, bv = 0; sk.forEach(function (x) { var v = f(x); if (v > bv) { bv = v; b = x.h; } }); return b ? { h: b, v: bv } : null; }
    var bestS = top(function (x) { return x.m; }), bestC = top(function (x) { return x.c; });
    var shc = {}; nd.forEach(function (x) { if (x.h) shc[x.h.id] = (shc[x.h.id] || 0) + 1; });
    var bestH = null, bv = 0; Object.keys(shc).forEach(function (id) { if (shc[id] > bv) { bv = shc[id]; bestH = { h: hs.filter(function (h) { return h.id === id; })[0], v: bv }; } });
    S.set = S.set || {}; var D = S.set.achD = S.set.achD || {}, base = !S.set.achB, ch = false, out = [];
    function add(key, i, n, k, v, c, extra) {
      var cur = c != null ? c : (V[k] || 0), ok = cur >= v, date = null;
      if (extra && extra.date) date = extra.date;
      else if (ok) { if (D[key] == null && upd) { D[key] = base ? 0 : T; ch = true; } date = D[key] || null; }
      out.push({ key: key, i: i, n: n, k: k, v: v, c: Math.min(cur, v), ok: ok, pr: Math.min(1, cur / v), date: date, custom: !!(extra && extra.custom), cm: extra && extra.cm, best: extra && extra.best !== undefined ? extra.best : null });
    }
    MD.forEach(function (m, ix) {
      var k = m[2], v = m[3], date = null, best = null;
      if (k === 'h' && nd.length >= v) date = nd[v - 1].d; if (k === 'p' && dd.length >= v) date = dd[v - 1].d;
      if (k === 's' && bestS) best = bestS; if (k === 'c' && bestC) best = bestC; if (k === 'h' && bestH) best = bestH;
      add('m' + ix, m[0], m[1], k, v, null, { date: date, best: best });
    });
    (S.cAch || []).forEach(function (c) {
      var h = hs.filter(function (x) { return x.id === c.hid; })[0]; if (!h) return;
      var cur = c.kind === 'count' ? cnt(h, all) : streak(h);
      add('c_' + c.id, c.ic || '🏅', c.name, c.kind === 'count' ? 'cc' : 'cs', c.target, cur, { custom: true, cm: c, best: { h: h, v: cur } });
    });
    if (base && upd) { S.set.achB = 1; ch = true; }
    if (ch && upd) { try { save(); } catch (e) { } }
    return { list: out, V: V, base: base };
  }
  function sortList(l) {
    return l.slice().sort(function (a, b) {
      if (a.ok !== b.ok) return a.ok ? -1 : 1;
      if (a.ok) return (b.date || '') < (a.date || '') ? -1 : (b.date || '') > (a.date || '') ? 1 : 0;
      return b.pr - a.pr;
    });
  }
  function isNear(m) { return !m.ok && m.pr >= .5; }
  function prog(m) { return m.c + '/' + m.v; }

  /* ---------- الرسم ---------- */
  function medalHTML(m) {
    var sub = m.ok ? (m.date ? '✓ ' + fd(m.date) : '✓') : prog(m);
    return '<button type="button" class="md ' + (m.ok ? 'ok' : 'lk') + (isNear(m) ? ' near' : '') + '" data-hm-click="hmAchDet(\'' + m.key + '\')" aria-label="' + esc(m.n + ' — ' + (m.ok ? tr('محقَّق', 'earned') : prog(m))) + '"><b>' + esc(m.i) + '</b>' + esc(m.n) + '<small>' + esc(sub) + '</small></button>';
  }
  function paintMedals() {
    var host = document.getElementById('hm-ac-mg'); if (!host || !M) return;
    var l = sortList(M.list).filter(function (m) { return F === 'all' || (F === 'ok' && m.ok) || (F === 'near' && isNear(m)) || (F === 'lk' && !m.ok && !isNear(m)); });
    host.replaceChildren(frag(l.length ? l.map(medalHTML).join('') : '<div class="mut" style="grid-column:1/-1;padding:12px;text-align:center">' + tr('مفيش أوسمة في الفلتر ده.', 'No medals in this filter.') + '</div>'));
    document.querySelectorAll('#hm-ac-f button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-f') === F ? 'true' : 'false'); });
  }
  function paint() {
    var v = document.getElementById('v'); if (!v || typeof tab === 'undefined' || tab !== 'ach') return;
    css(); M = model(true);
    v.querySelectorAll('.hm-ac').forEach(function (n) { n.remove(); });
    var h2s = Array.prototype.slice.call(v.querySelectorAll('h2'));
    var hM = h2s.filter(function (h) { return /^الأوسمة/.test(h.textContent.trim()); })[0];
    var hSh = h2s.filter(function (h) { return /^الدروع/.test(h.textContent.trim()); })[0];
    var g2 = v.querySelector('.g2'), nOk = M.list.filter(function (m) { return m.ok; }).length;
    /* شرح النقاط */
    if (g2) {
      var xp = el('details', 'hm-ac hm-ac-box hm-ac-xp'); xp.id = 'hm-ac-xp';
      xp.appendChild(frag('<summary>ℹ️ ' + tr('إزاي أكسب نقاط؟', 'How do I earn points?') + '</summary><table><tbody>' +
        '<tr><td>✅ ' + tr('تنفيذ عادي', 'Normal') + '</td><td>' + tr('نقاط العادة كاملة (×1)', 'Full habit points (×1)') + '</td></tr>' +
        '<tr><td>🌟 ' + tr('تنفيذ مثالي', 'Ideal') + '</td><td>' + tr('×1.25 من نقاط العادة', '×1.25 of habit points') + '</td></tr>' +
        '<tr><td>🔹 ' + tr('أدنى مستوى', 'Minimum') + '</td><td>' + tr('نص النقاط (×0.5)', 'Half points (×0.5)') + '</td></tr>' +
        '<tr><td>📌 ' + tr('مهمة منجزة', 'Done task') + '</td><td>' + tr('نقاط أولويتها (لحد 10)', 'Its priority points (up to 10)') + '</td></tr>' +
        '<tr><td>🔥 ' + tr('السلاسل والأيام المثالية', 'Streaks & perfect days') + '</td><td>' + tr('مش نقاط — بتفتح أوسمة ودروع', 'Not points — they unlock medals & shields') + '</td></tr>' +
        '</tbody></table><div class="mut" style="margin-top:6px;font-size:.78rem">' + tr('اللقب بيتحدد بإجمالي النقاط (الحد الأقصى 125% من المتاح).', 'Your title depends on total points (capped at 125% of available).') + '</div>'));
      g2.after(xp);
      try {
        var fd7 = rng(addD(T, -6), 7), fw = fd7.reduce(function (n, d) { return n + ((S.focus || {})[d] || 0); }, 0), fg = +((S.pm || {}).g) || 0, fdays = fd7.filter(function (d) { return fg && ((S.focus || {})[d] || 0) >= fg; }).length;
        if (fw) { var fb = el('div', 'hm-ac hm-ac-box'); fb.appendChild(frag('<b>⏱️ ' + tr('التركيز', 'Focus') + '</b> <span class="mut">' + fw + ' ' + tr('دقيقة آخر 7 أيام', 'min in the last 7 days') + (fg ? ' · ' + fdays + '/7 ' + tr('أيام بلغت الهدف', 'days hit goal') : '') + '</span>')); xp.after(fb); }
      } catch (e) { }
    }
    /* الأقرب للفتح */
    var near = M.list.filter(function (m) { return !m.ok && m.pr > 0; }).sort(function (a, b) { return b.pr - a.pr; }).slice(0, 3);
    if (hM && near.length) {
      var nb = el('div', 'hm-ac hm-ac-box'); nb.id = 'hm-ac-near';
      nb.appendChild(frag('<div style="font-weight:800;margin-bottom:8px">🎯 ' + tr('الأقرب للفتح', 'Closest to unlock') + '</div><div class="hm-ac-near">' +
        near.map(function (m) {
          var go = m.k === 'h' || m.custom ? "hmGo('habits')" : "hmGo('today')", lbl = m.k === 'h' || m.custom ? tr('العادات', 'Habits') : tr('النهارده', 'Today');
          return '<div class="hm-ac-nr"><div class="i">' + esc(m.i) + '</div><div class="t"><b>' + esc(m.n) + '</b> <span class="mut">' + prog(m) + '</span><div class="hm-ac-bar"><i style="width:' + Math.round(m.pr * 100) + '%"></i></div></div><button type="button" data-hm-click="' + go + '" style="min-height:44px">' + lbl + '</button></div>';
        }).join('') + '</div>'));
      hM.before(nb);
    }
    /* الأوسمة: فلاتر + شبكة */
    if (hM) {
      hM.textContent = tr('الأوسمة', 'Medals') + ' (' + nOk + '/' + M.list.length + ')';
      var mg = hM.nextElementSibling; if (mg && mg.classList.contains('mg')) { mg.id = 'hm-ac-mg'; }
      var f = el('div', 'hm-ac hm-ac-f'); f.id = 'hm-ac-f'; f.setAttribute('role', 'group'); f.setAttribute('aria-label', tr('فلتر الأوسمة', 'Medal filter'));
      [['all', tr('الكل', 'All')], ['ok', tr('محقَّقة', 'Earned')], ['near', tr('قربت', 'Near')], ['lk', tr('مقفولة', 'Locked')]].forEach(function (p) {
        var b = el('button', '', p[1]); b.type = 'button'; b.setAttribute('data-f', p[0]); b.setAttribute('data-hm-click', "hmAchF('" + p[0] + "')"); f.appendChild(b);
      });
      hM.after(f);
      if (mg) {
        var row = el('div', 'hm-ac hm-ac-row');
        var a = el('button', '', '➕ ' + tr('وسام مخصص', 'Custom medal')); a.type = 'button'; a.setAttribute('data-hm-click', 'hmAchNew()');
        var s = el('button', '', '📤 ' + tr('شارك إنجازاتك', 'Share')); s.type = 'button'; s.setAttribute('data-hm-click', "hmAchShare('all')");
        row.append(a, s); mg.after(row);
      }
      paintMedals();
    }
    /* الدروع: تجميع «كل عادات اليوم» */
    if (hSh) {
      var daily = shields().filter(function (x) { return x.t === 'd'; }).sort(function (a, b) { return a.d < b.d ? 1 : -1; });
      var cards = []; for (var n = hSh.nextElementSibling; n; n = n.nextElementSibling) if (n.classList.contains('card')) cards.push(n);
      var firstD = null;
      cards.forEach(function (c) { var b = c.querySelector('b'); if (b && b.textContent.trim() === 'كل عادات اليوم') { if (!firstD) firstD = c; else c.remove(); } });
      if (firstD && daily.length) {
        var card = function (x) { return '<div class="card p1"><div class="row" style="flex-wrap:nowrap"><div class="ic">🛡️</div><div><b>' + tr('كل عادات اليوم', 'All habits of the day') + '</b><div class="mut">' + esc((window.hmShLine && hmShLine(x, fd)) || (SL[x.t] + ' · ' + x.c + ' · ' + fd(x.d))) + '</div></div></div></div>'; };
        var g = el('details', 'hm-ac hm-ac-g'); if (daily.length <= 3) g.open = true;
        g.appendChild(frag('<summary>🌟 ' + daily.length + ' ' + tr('درع يوم مثالي', 'perfect-day shields') + '</summary>' + daily.slice(0, 3).map(card).join('') +
          (daily.length > 3 ? '<details class="hm-ac-g"><summary>' + tr('عرض الباقي', 'Show the rest') + ' (' + (daily.length - 3) + ')</summary>' + daily.slice(3, 60).map(card).join('') + '</details>' : '')));
        firstD.replaceWith(g);
      }
    }
    /* مسافة سفلية */
    var sp = el('div', 'hm-ac'); sp.style.height = '96px'; sp.setAttribute('aria-hidden', 'true'); v.appendChild(sp);
  }

  /* ---------- الحوارات ---------- */
  function modal(id, label) {
    var old = document.getElementById(id); if (old) old.remove();
    var prev = document.activeElement, w = el('div'); w.id = id; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-label', label);
    w.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#000a;display:flex;align-items:flex-end;justify-content:center';
    var box = el('div'); box.style.cssText = 'background:var(--bg,#0b1220);color:var(--ink,#e8eefc);border:1px solid #ffffff22;border-radius:20px 20px 0 0;padding:16px 16px 22px;width:min(520px,100%);max-height:88vh;overflow:auto';
    function close() { document.removeEventListener('keydown', kd, true); w.remove(); try { prev && prev.focus && prev.focus(); } catch (e) { } }
    function kd(e) { if (e.key === 'Escape') { e.preventDefault(); close(); } }
    document.addEventListener('keydown', kd, true);
    w.addEventListener('click', function (e) { if (e.target === w) close(); });
    var x = el('button', '', '✕'); x.type = 'button'; x.setAttribute('aria-label', tr('إغلاق', 'Close')); x.style.cssText = 'min-width:44px;min-height:44px;border-radius:12px;border:1px solid #ffffff33;background:none;color:inherit;font:inherit;float:left';
    x.addEventListener('click', close);
    box.appendChild(x); w.appendChild(box); document.body.appendChild(w); x.focus();
    return { w: w, box: box, close: close };
  }
  function find(key) { return M && M.list.filter(function (m) { return m.key === key; })[0]; }
  window.hmAchF = function (k) { F = ['all', 'ok', 'near', 'lk'].indexOf(k) >= 0 ? k : 'all'; paintMedals(); };
  window.hmAchDet = function (key) {
    var m = find(key); if (!m) return;
    var d = modal('hm-ac-d', m.n), b = d.box, h = m.best && m.best.h;
    b.appendChild(frag(
      '<div style="text-align:center;clear:both"><div style="font-size:3.4rem;' + (m.ok ? 'filter:drop-shadow(0 0 12px #f5b83d)' : 'filter:grayscale(1);opacity:.7') + '">' + esc(m.i) + '</div><h3 style="margin:4px 0">' + esc(m.n) + '</h3><div class="mut">' + (m.ok ? '✅ ' + tr('محقَّق', 'Earned') + (m.date ? ' · ' + fd(m.date) : '') : '🔒 ' + tr('لسه', 'Not yet')) + '</div></div>' +
      '<div class="hm-ac-bar" style="margin:12px 0 4px"><i style="width:' + Math.round(m.pr * 100) + '%"></i></div><div class="mut" style="text-align:center">' + prog(m) + '</div>' +
      '<div style="margin-top:12px"><b>' + tr('إزاي تكسبه؟', 'How to earn it') + '</b><div class="mut">' + esc(m.custom ? tr((m.cm.kind === 'count' ? 'نفّذ «' : 'خلّي «') + (h ? hname(h) : '') + (m.cm.kind === 'count' ? '» ' + m.v + ' مرة.' : '» متواصلة ' + m.v + ' يوم.'), 'Reach ' + m.v + ' on this habit.') : HOW[m.k](m.v)) + '</div></div>' +
      (h ? '<div style="margin-top:10px"><b>' + tr('أكتر عادة مساهمة', 'Top contributor') + '</b><div class="mut">' + esc(hname(h)) + ' (' + m.best.v + ')</div></div>' : '') +
      '<div class="hm-ac-row"><button type="button" data-hm-click="hmAchShare(\'' + m.key + '\')">📤 ' + tr('مشاركة', 'Share') + '</button>' + (m.custom ? '<button type="button" data-hm-click="hmAchDel(\'' + m.cm.id + '\')">🗑️ ' + tr('حذف', 'Delete') + '</button>' : '') + '</div>'));
  };
  window.hmAchNew = function () {
    var hs = S.habits.filter(function (h) { return !h.ar; }); if (!hs.length) return say(tr('أضف عادة الأول', 'Add a habit first'));
    var d = modal('hm-ac-n', tr('وسام مخصص', 'Custom medal')), b = d.box;
    b.appendChild(frag(
      '<h3 style="clear:both;margin:0 0 10px">➕ ' + tr('وسام مخصص', 'Custom medal') + '</h3>' +
      '<label class="mut">' + tr('العادة', 'Habit') + '</label><select id="hm-acn-h" style="width:100%;min-height:44px;margin-bottom:8px">' + hs.map(function (h) { return '<option value="' + esc(h.id) + '">' + esc(hname(h)) + '</option>'; }).join('') + '</select>' +
      '<label class="mut">' + tr('نوع الهدف', 'Goal type') + '</label><select id="hm-acn-k" style="width:100%;min-height:44px;margin-bottom:8px"><option value="streak">' + tr('أيام متواصلة', 'Days in a row') + '</option><option value="count">' + tr('عدد مرات التنفيذ', 'Times completed') + '</option></select>' +
      '<label class="mut">' + tr('الرقم المستهدف', 'Target') + '</label><input id="hm-acn-t" type="number" inputmode="numeric" min="2" max="5000" value="30" style="width:100%;min-height:44px;margin-bottom:8px">' +
      '<label class="mut">' + tr('اسم الوسام (اختياري)', 'Name (optional)') + '</label><input id="hm-acn-n" maxlength="40" style="width:100%;min-height:44px;margin-bottom:8px">' +
      '<label class="mut">' + tr('الرمز', 'Icon') + '</label><input id="hm-acn-i" maxlength="4" value="🏅" style="width:100%;min-height:44px;margin-bottom:12px">' +
      '<button type="button" class="pri" data-hm-click="hmAchSave()" style="width:100%;min-height:48px">' + tr('حفظ الوسام', 'Save medal') + '</button>'));
  };
  window.hmAchSave = function () {
    var g = function (i) { var n = document.getElementById(i); return n ? n.value : ''; };
    var hid = g('hm-acn-h'), kind = g('hm-acn-k') === 'count' ? 'count' : 'streak', t = Math.round(+g('hm-acn-t'));
    var h = S.habits.filter(function (x) { return x.id === hid; })[0];
    if (!h) return say(tr('اختار عادة', 'Pick a habit'));
    if (!(t >= 2 && t <= 5000)) return say(tr('الرقم لازم بين 2 و5000', 'Target must be 2–5000'));
    var nm = g('hm-acn-n').trim() || (kind === 'count' ? t + ' ' + tr('تنفيذ', 'times') + ' — ' : t + ' ' + tr('يوم', 'days') + ' — ') + h.name;
    S.cAch = S.cAch || []; S.cAch.push({ id: 'c' + Date.now().toString(36), hid: hid, kind: kind, target: t, name: nm.slice(0, 60), ic: (g('hm-acn-i').trim() || '🏅').slice(0, 4), created: T });
    try { save(); } catch (e) { }
    var d = document.getElementById('hm-ac-n'); if (d) d.remove();
    say('🏅 ' + tr('اتضاف الوسام', 'Medal added')); render();
  };
  window.hmAchDel = function (id) {
    S.cAch = (S.cAch || []).filter(function (c) { return c.id !== id; });
    if (S.set && S.set.achD) delete S.set.achD['c_' + id];
    try { save(); } catch (e) { }
    var d = document.getElementById('hm-ac-d'); if (d) d.remove(); render();
  };

  /* ---------- مشاركة ---------- */
  function png(icon, title, sub, foot) {
    var c = document.createElement('canvas'); c.width = 1080; c.height = 1080; var x = c.getContext('2d');
    var g = x.createLinearGradient(0, 0, 1080, 1080); g.addColorStop(0, '#2a1f5a'); g.addColorStop(1, '#0f2a3d'); x.fillStyle = g; x.fillRect(0, 0, 1080, 1080);
    x.direction = 'rtl'; x.textAlign = 'center'; x.fillStyle = '#fff'; x.font = '700 44px sans-serif'; x.fillText('Habit Mentality', 540, 100);
    x.shadowColor = '#f5b83d'; x.shadowBlur = 60; x.font = '300px sans-serif'; x.fillText(icon, 540, 470); x.shadowBlur = 0;
    x.fillStyle = '#ffd66b'; x.font = '800 74px sans-serif'; x.fillText(title, 540, 640, 960);
    x.fillStyle = '#ffffffcc'; x.font = '42px sans-serif'; x.fillText(sub, 540, 730, 960);
    x.fillStyle = '#ffffff80'; x.font = '30px sans-serif'; x.fillText(foot || 'habitmentality', 540, 1010);
    return new Promise(function (res) { c.toBlob(res, 'image/png'); });
  }
  window.hmAchShare = async function (key) {
    if (!M) M = model(false);
    var icon, title, sub, txt;
    if (key === 'all') {
      var all = allDs(), pp = pts(all)[0], ti = TTL.reduce(function (a, t, i) { return pp >= t[1] ? i : a; }, 0), ok = M.list.filter(function (m) { return m.ok; });
      icon = '🏆'; title = TTL[ti][0]; sub = pp + ' ' + tr('نقطة', 'pts') + ' · ' + ok.length + '/' + M.list.length + ' ' + tr('وسام', 'medals');
      txt = '🏆 Habit Mentality — ' + title + '\n' + sub + (ok.length ? '\n' + ok.slice(0, 6).map(function (m) { return m.i + ' ' + m.n; }).join(' · ') : '');
    } else {
      var m = find(key); if (!m) return;
      icon = m.i; title = m.n; sub = m.ok ? '✅ ' + tr('وسام محقَّق', 'Medal earned') + (m.date ? ' · ' + fd(m.date) : '') : prog(m);
      txt = m.i + ' Habit Mentality — ' + m.n + '\n' + sub;
    }
    try {
      var blob = await png(icon, title, sub);
      if (blob && navigator.canShare) { var f = new File([blob], 'habit-achievement.png', { type: 'image/png' }); if (navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], text: txt }); return; } }
      if (navigator.share) { await navigator.share({ text: txt }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(txt); say(tr('✅ اتنسخ الإنجاز', '✅ Copied')); } catch (e) { say(txt); }
  };

  /* ---------- احتفال خفيف بوسام جديد ---------- */
  function medalFx(list) {
    var old = document.getElementById('hm-medal'); if (old) old.remove();
    var m = list[0], o = el('div'); o.id = 'hm-medal'; o.setAttribute('role', 'status'); o.setAttribute('aria-live', 'polite'); o.setAttribute('data-hm-click', 'hmMedalClose()');
    o.style.cssText = 'position:fixed;inset:0;z-index:9998;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 50% 45%,#2a1f5aaa,#0a0f24cc 75%);color:#fff;text-align:center;padding:24px;opacity:0';
    var c = el('div'); c.style.maxWidth = '300px';
    var ic = el('div', '', m.i); ic.style.cssText = 'font-size:84px;filter:drop-shadow(0 8px 30px #f5b83d)';
    var h = el('div', '', '🏅 ' + tr('وسام جديد!', 'New medal!')); h.style.cssText = 'font-size:1.5rem;font-weight:900;color:#ffd66b;margin-top:4px';
    var s = el('div', '', m.n + (list.length > 1 ? ' +' + (list.length - 1) : '')); s.style.cssText = 'margin-top:6px;font-weight:700';
    c.append(ic, h, s); o.appendChild(c); document.body.appendChild(o);
    if (RM || !o.animate) o.style.opacity = '1'; else { o.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250, fill: 'forwards' }); ic.animate([{ transform: 'scale(.2) rotate(-20deg)', opacity: 0 }, { transform: 'scale(1.25) rotate(6deg)', opacity: 1, offset: .6 }, { transform: 'scale(1)' }], { duration: 700, easing: 'ease-out' }); }
    try { snd(3); } catch (e) { } try { navigator.vibrate && navigator.vibrate([25, 40, 60]); } catch (e) { }
    setTimeout(function () { if (document.getElementById('hm-medal') === o) hmMedalClose(); }, 3400);
  }
  window.hmMedalClose = function () { var o = document.getElementById('hm-medal'); if (!o) return; if (RM || !o.animate) { o.remove(); return; } var a = o.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' }); a.onfinish = function () { o.remove(); }; };
  function scan() {
    try {
      if (!S.habits || !S.habits.length) return; /* مفيش بيانات لسه: ما نكتبش في التخزين */
      var mm = model(true); S.set = S.set || {};
      var keys = mm.list.filter(function (m) { return m.ok; }).map(function (m) { return m.key; });
      if (!S.set.achN) { S.set.achN = keys; save(); return; }
      var nw = mm.list.filter(function (m) { return m.ok && S.set.achN.indexOf(m.key) < 0; });
      if (!nw.length) return;
      S.set.achN = S.set.achN.concat(nw.map(function (m) { return m.key; })); save();
      if (document.getElementById('hm-cel')) say('🏅 ' + tr('وسام جديد: ', 'New medal: ') + nw[0].n); else medalFx(nw);
    } catch (e) { console.error('hm-ach scan', e); }
  }
  var tm = 0;
  var _r = render;
  render = function () {
    var r = _r.apply(this, arguments);
    try {
      if (tab === 'ach') { paint(); scan(); }
      else { clearTimeout(tm); tm = setTimeout(scan, 900); }
    } catch (x) { console.error('hm-ach', x); }
    return r;
  };
  window.render = render;
  window.__hmAch = { model: function () { return model(false); }, filter: function () { return F; } };
})();
