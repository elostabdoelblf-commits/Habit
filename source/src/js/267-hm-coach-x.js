/* hm-coach: تحسينات واجهة المدرب فوق DOM اللي بيبنيه vCoach (043):
   مساحة محادثة أكبر (اقتراحات قابلة للطي) + سطر سياق + اقتراحات ذكية حسب حالتك + 👍/👎 على كل رد (بيتعلّم منها)
   + 📝/📌 حفظ وتثبيت + زر «عدّل العادة» لو الرد ذكر عادة. مفيش تغيير في منطق المدرب أو البيانات الموجودة. */
(function () {
  function tr(a, b) { var L = 'ar'; try { L = LGR(); } catch (x) { } return L === 'ar' ? a : b; }
  function el(tag, cls, txt) { var n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; }
  function live() { return (S.habits || []).filter(function (h) { return h && !h.ar && T >= h.created; }); }
  function nameOf(h) { try { return ver(h, T).name || h.name; } catch (x) { return h.name; } }
  function memOn() { return (S.set || {}).cmem !== false; }

  /* ---------- اقتراحات ذكية ---------- */
  function rate14(h) {
    var due = 0, done = 0, i, d, s;
    for (i = 0; i < 14; i++) { d = addD(T, -i); s = st(h, d); if (s == null || (d === T && s !== 1)) continue; due++; if (s === 1) done++; }
    return { due: due, pct: due ? Math.round(done * 100 / due) : null };
  }
  function curStreak(h) { var n = 0, i, s; for (i = (st(h, T) === 1 ? 0 : 1); i < 400; i++) { s = st(h, addD(T, -i)); if (s === 1) n++; else if (s === 0) break; } return n; }
  function smart() {
    var out = [], hs = live(), weak = null, risk = null, left = 0;
    if (!hs.length) return [tr('ابنِ لي أول عادة خطوة بخطوة', 'Help me build my first habit')];
    hs.forEach(function (h) {
      var r = rate14(h); if (r.due >= 7 && r.pct != null && r.pct < 50 && (!weak || r.pct < weak.p)) weak = { h: h, p: r.pct };
      var k = curStreak(h); if (k >= 5 && dayCls(h, T) === 'pend' && (!risk || k > risk.k)) risk = { h: h, k: k };
      if (dayCls(h, T) === 'pend') left++;
    });
    if (weak) out.push(tr('ليه «' + nameOf(weak.h) + '» بتتعثر؟ وإيه أبسط تعديل؟', 'Why do I struggle with “' + nameOf(weak.h) + '”? What is the simplest tweak?'));
    if (risk) out.push(tr('إزاي أحمي سلسلة «' + nameOf(risk.h) + '» (' + risk.k + ' يوم) النهارده؟', 'How do I protect my “' + nameOf(risk.h) + '” streak (' + risk.k + ' days) today?'));
    if (left && new Date().getHours() >= 17) out.push(tr('فاضل ' + left + ' عادات النهارده، اعمل لي خطة الليلة بالحد الأدنى', left + ' habits left today — plan tonight with the minimum versions'));
    if (!out.length) out.push(tr('حلّل أدائي آخر 30 يوم بالأرقام', 'Analyze my last 30 days with numbers'));
    return out.slice(0, 3);
  }

  /* ---------- الحالة المحفوظة (تثبيت) ---------- */
  function pins() { S.cPins = Array.isArray(S.cPins) ? S.cPins : []; return S.cPins; }
  function plain(node) { return (node.textContent || '').replace(/\s+/g, ' ').trim(); }

  /* ---------- بناء الواجهة ---------- */
  function css() {
    if (document.getElementById('hm-co-css')) return;
    var s = document.createElement('style'); s.id = 'hm-co-css';
    s.textContent = [
      '#hm-co-ctx{margin:4px 0 6px;font-size:.78rem;opacity:.8;cursor:pointer}',
      '#hm-co-ctx>div{margin-top:4px;opacity:.9}',
      '#hm-co-sg{display:flex;gap:8px;overflow-x:auto;padding:4px 0;scrollbar-width:none}',
      '#hm-co-sg::-webkit-scrollbar{display:none}',
      '#hm-co-sg .qc,#hm-co-more{flex:0 0 auto;max-width:78%;min-height:44px}',
      '#hm-co-more{border-radius:16px;font-size:.84rem;padding:0 14px}',
      '.hm-co-hide .qg{display:none}',
      '#cl{min-height:38vh}',
      '.spc{min-height:44px}',
      '.hm-co-act{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}',
      '.hm-co-act button{min-height:40px;min-width:44px;padding:0 12px;border-radius:14px;font-size:.82rem}',
      '.hm-co-act button.on{background:var(--ac,#19b8a6);color:#fff}',
      '#hm-co-pins .hm-pin{display:flex;gap:8px;align-items:flex-start;margin:6px 0}',
      '#hm-co-pins .hm-pin span{flex:1;white-space:pre-wrap;font-size:.85rem}',
      '#hm-co-pad{height:120px}'
    ].join('\n');
    document.head.appendChild(s);
  }
  function ctxLine(anchor) {
    var n = live().length, m = (S.cm || []).length, d = el('div'); d.id = 'hm-co-ctx'; d.setAttribute('role', 'button'); d.tabIndex = 0;
    d.setAttribute('data-hm-click', 'hmCoCtx(this)'); d.setAttribute('aria-expanded', 'false');
    d.textContent = '🔎 ' + tr('بيشوف: عاداتك (', 'Sees: your habits (') + n + tr(') · التزام آخر 14 يوم · ', ') · 14-day adherence · ') + (memOn() ? tr('ذاكرة ', 'memory ') + m : tr('الذاكرة متوقفة', 'memory off')) + ' ▾';
    anchor.after(d); return d;
  }
  function sugRow(qg) {
    var w = el('div'); w.id = 'hm-co-sg';
    smart().forEach(function (q) { var b = el('button', 'qc', q); b.type = 'button'; b.setAttribute('data-hm-click', 'ask3(this.textContent)'); w.appendChild(b); });
    var m = el('button', '', '💡 ' + tr('المزيد', 'More')); m.id = 'hm-co-more'; m.type = 'button'; m.setAttribute('data-hm-click', 'hmCoMore(this)'); m.setAttribute('aria-expanded', 'false'); w.appendChild(m);
    qg.before(w);
  }
  function msgActions(cl) {
    var msgs = [].slice.call(cl.children).filter(function (c) { return c.classList && c.classList.contains('msg') && c.id !== 'tb'; });
    msgs.forEach(function (n, i) {
      var m = (S.chat || [])[i]; if (!m || m.r !== 'a' || n.querySelector('.hm-co-act')) return;
      var a = el('div', 'hm-co-act');
      [['👍', 1], ['👎', -1]].forEach(function (x) { var b = el('button', m.fb === x[1] ? 'on' : '', x[0]); b.type = 'button'; b.setAttribute('aria-label', x[1] > 0 ? tr('مفيد', 'Helpful') : tr('مش مفيد', 'Not helpful')); b.setAttribute('data-hm-click', 'hmCoFb(' + i + ',' + x[1] + ',this)'); a.appendChild(b); });
      var p = el('button', '', '📌'); p.type = 'button'; p.setAttribute('aria-label', tr('تثبيت', 'Pin')); p.setAttribute('data-hm-click', 'hmCoPin(' + i + ')'); a.appendChild(p);
      if (!/^(bd|pl)$/.test(m.sp || '')) { var nb = el('button', '', '📝 ' + tr('ملاحظة', 'Note')); nb.type = 'button'; nb.setAttribute('data-hm-click', 'saveNote(' + i + ',null)'); a.appendChild(nb); }
      var txt = String(m.c || ''), hit = live().filter(function (h) { var nm = nameOf(h); return nm && nm.length > 2 && txt.indexOf(nm) > -1; })[0];
      if (hit && /^[\w-]+$/.test(hit.id)) { var eb = el('button', '', '✏️ ' + tr('عدّل «', 'Edit “') + nameOf(hit) + tr('»', '”')); eb.type = 'button'; eb.setAttribute('data-hm-click', "hmEd('" + hit.id + "');hmGo('habits');scrollTo(0,0)"); a.appendChild(eb); }
      n.appendChild(a);
    });
  }
  function pinBox(host) {
    var old = document.getElementById('hm-co-pins'); if (old) old.remove();
    var P = pins(); if (!P.length) return;
    var d = el('details', 'card'); d.id = 'hm-co-pins'; d.appendChild(el('summary', '', '📌 ' + tr('المثبّت (', 'Pinned (') + P.length + ')'));
    P.forEach(function (p, i) {
      var r = el('div', 'hm-pin'); r.appendChild(el('span', '', p.t)); var x = el('button', 'dn', '×'); x.setAttribute('aria-label', tr('إزالة', 'Remove')); x.setAttribute('data-hm-click', 'hmCoUnpin(' + i + ')'); r.appendChild(x); d.appendChild(r);
    });
    host.before(d);
  }
  function run() {
    if (typeof tab === 'undefined' || tab !== 'coach') return;
    var cl = document.getElementById('cl'); if (!cl || document.getElementById('hm-co-x')) return;
    css(); var qg = document.querySelector('#v .qg'), st0 = document.querySelector('#v .st'), row = st0 && st0.closest('.row');
    var mk = el('i'); mk.id = 'hm-co-x'; mk.hidden = true; cl.parentNode.insertBefore(mk, cl);
    if (row) ctxLine(row);
    if (qg) { sugRow(qg); cl.parentNode.classList.add('hm-co-hide'); }
    msgActions(cl);
    var cmp = document.querySelector('#v .cmp'); if (cmp) pinBox(cmp);
    var pad = el('div'); pad.id = 'hm-co-pad'; pad.setAttribute('aria-hidden', 'true'); (document.getElementById('v') || document.body).appendChild(pad);
    var last = cl.lastElementChild; if (last && last.classList.contains('msg')) { try { last.scrollIntoView({ block: 'nearest' }); } catch (e) { } }
  }

  /* ---------- نقاط الدخول ---------- */
  window.hmCoCtx = function (d) {
    if (!d) return; var o = d.getAttribute('aria-expanded') === 'true', ex = d.querySelector('div');
    if (o && ex) { ex.remove(); d.setAttribute('aria-expanded', 'false'); return; }
    var x = el('div', '', tr('البيانات اللي بتتبعت للمدرب: أسماء عاداتك وأولوياتها وتكرارها وسلاسلها والتزام آخر 14 يوم، وذاكرة المدرب إن كانت مفعّلة. تقدر توقف الذاكرة من «ذاكرة المدرب» تحت.', 'Data sent to the coach: your habits, priorities, frequency, streaks and 14-day adherence, plus coach memory if enabled. You can switch memory off below.'));
    d.appendChild(x); d.setAttribute('aria-expanded', 'true');
  };
  window.hmCoMore = function (b) {
    var qg = document.querySelector('#v .qg'), par = qg && qg.parentNode; if (!par) return;
    par.classList.toggle('hm-co-hide'); var o = !par.classList.contains('hm-co-hide');
    b.setAttribute('aria-expanded', o ? 'true' : 'false'); b.textContent = '💡 ' + (o ? tr('أقل', 'Less') : tr('المزيد', 'More'));
  };
  window.hmCoFb = function (i, v, btn) {
    var m = (S.chat || [])[i]; if (!m || m.r !== 'a') return; v = +v === -1 ? -1 : 1;
    m.fb = m.fb === v ? 0 : v;
    if (m.fb && memOn()) {
      var q = ''; for (var k = i - 1; k >= 0; k--) if (S.chat[k] && S.chat[k].r === 'u') { q = String(S.chat[k].c).slice(0, 70); break; }
      var t = (v === 1 ? 'أعجبه أسلوب الرد على: «' : 'لم يعجبه الرد على: «') + q + '» — ' + (v === 1 ? 'كرّر هذا النمط.' : 'غيّر الأسلوب ولا تكرر نفس الصيغة.');
      S.cLearn = Array.isArray(S.cLearn) ? S.cLearn : [];
      S.cLearn = S.cLearn.filter(function (x) { return x.t !== t.replace(/أعجبه|لم يعجبه/, function (w) { return w === 'أعجبه' ? 'لم يعجبه' : 'أعجبه'; }); });
      if (!S.cLearn.some(function (x) { return x.t === t; })) S.cLearn.push({ t: t, d: T });
    }
    save();
    var row = btn && btn.parentNode; if (row) [].forEach.call(row.querySelectorAll('button'), function (b, j) { if (j < 2) b.classList.toggle('on', (j === 0 ? 1 : -1) === m.fb); });
    try { toast(m.fb === 1 ? tr('👍 تمام، هتعلّم منه', '👍 Noted') : m.fb === -1 ? tr('👎 هتجنّب الأسلوب ده', '👎 Will avoid this style') : tr('اتشال التقييم', 'Rating removed')); } catch (e) { }
  };
  window.hmCoPin = function (i) {
    var m = (S.chat || [])[i]; if (!m || m.r !== 'a') return; var P = pins(), t = String(m.c || '').replace(/[#*`>]/g, '').trim().slice(0, 600);
    if (!t) return; if (P.some(function (p) { return p.t === t; })) { try { toast(tr('مثبّت بالفعل', 'Already pinned')); } catch (e) { } return; }
    P.unshift({ t: t, d: T }); S.cPins = P.slice(0, 20); save();
    var cmp = document.querySelector('#v .cmp'); if (cmp) pinBox(cmp);
    try { toast(tr('📌 اتثبّت', '📌 Pinned')); } catch (e) { }
  };
  window.hmCoUnpin = function (i) { var P = pins(); if (P[+i]) { P.splice(+i, 1); save(); var cmp = document.querySelector('#v .cmp'); if (cmp) pinBox(cmp); } };
  document.addEventListener('keydown', function (e) {
    if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.getAttribute && /^hmCoCtx\(/.test(e.target.getAttribute('data-hm-click') || '')) { e.preventDefault(); e.target.click(); }
  });

  var _h = window.hab;
  window.hab = function () { var r = typeof _h === 'function' ? _h.apply(this, arguments) : undefined; try { run(); } catch (e) { console.error('coach-x', e); } return r; };
  window.__hmCoach = { smart: smart, run: run };
})();
