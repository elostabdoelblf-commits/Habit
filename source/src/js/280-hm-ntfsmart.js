/* hm-ntfsmart: إشعارات أذكى الخارجية (اللي بتوصل والتطبيق مقفول).
   بيتركّب على خطة 149 عن طريق window.__hmNtfX: ساعات هدوء، إنقاذ السلسلة، «عادة واحدة وتكتمل»،
   ملخص أسبوعي، تذكير بالوقت المعتاد (اختياري)، تخفيف الإزعاج بعد اليوم المثالي، ومعاينة الخطة.
   مفيش تغيير في الجانب الأصلي (Java) — بس محتوى وتوقيت الإشعارات. */
(function () {
  function tr(a, b) { var L = 'ar'; try { L = LGR(); } catch (x) { } return L === 'ar' ? a : b; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function st() { return S.set || {}; }
  function on(k, d) { var v = st()[k]; return v === undefined ? d : v !== false; }
  function tmin(t) { var m = /^(\d\d):(\d\d)$/.exec(t || ''); return m ? +m[1] * 60 + +m[2] : null; }
  function hhmm(m) { m = ((Math.round(m) % 1440) + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); }
  function at(d, m) { return new Date(d + 'T00:00:00').getTime() + Math.round(m) * 60000; }
  function nm(h) { var v = ver(h, T); return ((v.ic || '') + ' ' + v.name).trim(); }
  function pend(d) { return S.habits.filter(function (h) { if (h.ar || (h.hid && h.hid.n) || d < h.created) return false; try { return dayCls(h, d) === 'pend'; } catch (e) { return false; } }); }

  /* ---------- ساعات الهدوء ---------- */
  function quiet() { if (!on('qh', false)) return null; var a = tmin(st().qa || '23:00'), b = tmin(st().qb || '07:00'); return a == null || b == null || a === b ? null : { a: a, b: b }; }
  function inQ(q, m) { return q.a < q.b ? (m >= q.a && m < q.b) : (m >= q.a || m < q.b); }
  function qEnd(q, ts) { var d = new Date(ts), m = d.getHours() * 60 + d.getMinutes(), day = iso(d); if (q.a > q.b && m >= q.a) day = addD(day, 1); return at(day, q.b); }

  /* ---------- أدوات الذكاء ---------- */
  function typical(h) {
    var xs = []; for (var i = 1; i <= 28; i++) { var l = (S.logs[addD(T, -i)] || {})[h.id]; if (l && l.l > 0 && /^\d\d:\d\d/.test(l.ts || '')) xs.push(tmin(l.ts.slice(0, 5))); }
    if (xs.length < 5) return null; xs.sort(function (a, b) { return a - b; }); return xs[xs.length >> 1];
  }
  function weekPct(d) { var s = wStart(d), n = 0, t = 0; rng(s, 7).forEach(function (x) { if (x > T) return; try { var q = dayStat(x); if (q && (q.done + q.fail + q.pend) > 0) { t += dayPct(x); n++; } } catch (e) { } }); return n ? Math.round(t / n) : null; }

  window.__hmNtfX = function (out, c) {
    var now = c.now, t0 = c.t0, q = quiet(), res = out.slice(), add = function (o) { if (o.ts > now + 3000) res.push(o); };
    var done100 = false; try { var s0 = dayStat(t0); done100 = !!(s0 && s0.done > 0 && s0.pend === 0 && s0.fail === 0); } catch (e) { }
    /* تخفيف الإزعاج بعد يوم مثالي: نشيل التحفيز/التقدّم المتبقي النهارده */
    if (done100) res = res.filter(function (o) { return !(o.gen && o.date === t0 && /^g:(vn|ev)/.test(o.id)); });
    /* نهاية جلسة التركيز: إشعار نظام وقت الانتهاء حتى والتطبيق مقفول */
    try { var fs = window.__hmFc && __hmFc.state(); if (fs && fs.on && fs.end > now + 3000) { var ph = fs.ph, fh = fs.h ? S.habits.filter(function (h) { return h.id === fs.h; })[0] : null; res.push({ id: 'g:fc|' + iso(new Date(fs.end)) + '|' + hhmm(new Date(fs.end).getHours() * 60 + new Date(fs.end).getMinutes()), hid: '', date: iso(new Date(fs.end)), ts: fs.end, gen: 1, color: ph === 'f' ? '#34d399' : '#60a5fa', title: ph === 'f' ? '⏱️ ' + tr('انتهت جلسة التركيز', 'Focus session finished') : '☕ ' + tr('انتهت الاستراحة', 'Break finished'), body: ph === 'f' ? (fh ? nm(fh) + ' — ' : '') + tr('أحسنت! افتح التطبيق لتسجيل الجلسة والاستراحة.', 'Well done! Open the app to log it and take a break.') : tr('جاهز للجلسة اللي بعدها؟', 'Ready for the next session?') }); } } catch (e) { }
    var ev = tmin(st().ev || '') || 20 * 60 + 30;
    for (var k = 0; k < 3; k++) {
      var d = addD(t0, k), pd = pend(d);
      /* إنقاذ السلسلة */
      if (on('sv', true) && pd.length && !(k === 0 && done100)) {
        var rs = pd.map(function (h) { var c0 = 0; try { c0 = cur(h); } catch (e) { } return { h: h, c: c0 }; }).filter(function (x) { return x.c >= 3; }).sort(function (a, b) { return b.c - a.c; }).slice(0, 2);
        if (rs.length) add({ id: 'g:sv|' + d + '|' + hhmm(ev), hid: '', date: d, ts: at(d, ev), gen: 1, color: '#ef4444', title: '🔥 ' + (rs.length > 1 ? tr('سلاسلك في خطر', 'Your streaks are at risk') : tr('سلسلة ', 'Streak ') + rs[0].c + tr(' يوم في خطر', ' days at risk')), body: rs.map(function (x) { var v = ver(x.h, d); return nm(x.h) + ' — ' + x.c + tr(' يوم', ' days') + (v.min ? ' · ' + tr('الحد الأدنى: ', 'Minimum: ') + v.min : ''); }).join('\n') });
      }
      /* عادة واحدة وتكتمل */
      if (on('one', true) && pd.length === 1 && d === t0) {
        var m1 = Math.max(tmin(hhmm(new Date(now + 25 * 60000).getHours() * 60 + new Date(now + 25 * 60000).getMinutes())), 19 * 60), x1 = pd[0];
        add({ id: 'g:one|' + d + '|' + hhmm(m1), hid: '', date: d, ts: at(d, m1), gen: 1, color: '#f59e0b', title: '🏆 ' + tr('عادة واحدة وتكتمل يومك', 'One habit to a perfect day'), body: nm(x1) });
      }
      /* ملخص الأسبوع (آخر يوم في الأسبوع) */
      if (on('wk', true)) {
        var isEnd = false; try { isEnd = wStart(addD(d, 1)) !== wStart(d); } catch (e) { }
        if (isEnd) {
          var cu = weekPct(d), pv = weekPct(addD(wStart(d), -1));
          if (cu != null) { var dl = pv == null ? '' : (cu - pv >= 0 ? ' ▲ ' : ' ▼ ') + Math.abs(cu - pv); add({ id: 'g:wk|' + d + '|20:00', hid: '', date: d, ts: at(d, 20 * 60), gen: 1, color: '#6366f1', title: '📊 ' + tr('ملخص أسبوعك', 'Your week') + ' — ' + cu + '%' + dl, body: (d === t0 ? tr('حتى الآن. ', 'So far. ') : '') + (cu >= 80 ? tr('أسبوع قوي، كمّل بنفس الإيقاع.', 'Strong week — keep the rhythm.') : cu >= 55 ? tr('أسبوع كويس، اختار عادة وحدة تحسّنها الأسبوع الجاي.', 'Solid week — pick one habit to improve.') : tr('أسبوع صعب؟ ابدأ الأسبوع الجاي بالنسخة الدنيا.', 'Tough week? Start next week with the minimum version.')) }); }
        }
      }
      /* الوقت المعتاد (اختياري) */
      if (on('stm', false) && d >= t0) {
        var cnt = 0;
        pd.forEach(function (h) {
          if (cnt >= 3) return; var tp = typical(h); if (tp == null) return; var r = ver(h, d).rem || {}, ts_ = [r.t1, r.t2].filter(Boolean).map(tmin);
          if (r.on && ts_.some(function (x) { return x != null && Math.abs(x - tp) < 45; })) return;
          var m = tp - 10; add({ id: 'g:st' + h.id + '|' + d + '|' + hhmm(m), hid: '', date: d, ts: at(d, m), gen: 1, color: '#06b6d4', title: '⏱️ ' + tr('وقتك المعتاد', 'Your usual time') + ' — ' + nm(h), body: tr('غالبًا بتنفّذها الساعة ', 'You usually do it around ') + hhmm(tp) + tr(' — جاهز؟', ' — ready?') }); cnt++;
        });
      }
    }
    /* ساعات الهدوء */
    if (q) {
      res = res.filter(function (o) { var dt = new Date(o.ts); if (!inQ(q, dt.getHours() * 60 + dt.getMinutes())) return true; if (/^g:fc/.test(o.id)) return true; if (o.gen) return false; if ((o.prio || 0) === 0) return true; o.ts = qEnd(q, o.ts); return o.ts > now + 3000; });
    }
    /* منع التكرار */
    var seen = {}; return res.filter(function (o) { if (seen[o.id]) return false; seen[o.id] = 1; return true; });
  };

  /* ---------- الإعدادات ---------- */
  window.__hmNtfUiX = function () {
    var s = st(), ck = function (k, d) { return on(k, d) ? 'checked' : ''; };
    return '<h2>🧠 ' + tr('تحكّم أدق في الإشعارات', 'Smarter notification controls') + '</h2><div class="card"><div class="mut">' + tr('بتتطبّق على الإشعارات اللي بتوصل والتطبيق مقفول.', 'Applies to notifications delivered while the app is closed.') + '</div>' +
      '<label class="chk" style="display:flex;margin-top:8px"><input type="checkbox" ' + ck('sv', true) + ' data-hm-change="hmNtfSet(\'sv\',this.checked)">🔥 ' + tr('إنقاذ السلسلة (مساءً لو سلسلة ٣+ أيام لسه ما اتنفّذتش)', 'Streak saver (evening, streaks of 3+ days not done)') + '</label>' +
      '<label class="chk" style="display:flex;margin-top:6px"><input type="checkbox" ' + ck('one', true) + ' data-hm-change="hmNtfSet(\'one\',this.checked)">🏆 ' + tr('«عادة واحدة وتكتمل يومك»', '"One habit to a perfect day"') + '</label>' +
      '<label class="chk" style="display:flex;margin-top:6px"><input type="checkbox" ' + ck('wk', true) + ' data-hm-change="hmNtfSet(\'wk\',this.checked)">📊 ' + tr('ملخص أسبوعي (آخر يوم في الأسبوع ٨ م)', 'Weekly summary (last day of week, 8 PM)') + '</label>' +
      '<label class="chk" style="display:flex;margin-top:6px"><input type="checkbox" ' + ck('stm', false) + ' data-hm-change="hmNtfSet(\'stm\',this.checked)">⏱️ ' + tr('تذكير بوقتك المعتاد (من سجلّ آخر ٢٨ يوم، بحد أقصى ٣ يوميًا)', 'Usual-time nudges (from your last 28 days, max 3/day)') + '</label>' +
      '<label class="chk" style="display:flex;margin-top:6px"><input type="checkbox" ' + ck('qh', false) + ' data-hm-change="hmNtfSet(\'qh\',this.checked)">🌙 ' + tr('ساعات الهدوء', 'Quiet hours') + '</label>' +
      '<div class="row" style="margin-top:6px"><span>' + tr('من', 'From') + '</span><input type="time" value="' + esc(s.qa || '23:00') + '" data-hm-change="hmNtfSet(\'qa\',this.value)"><span>' + tr('إلى', 'To') + '</span><input type="time" value="' + esc(s.qb || '07:00') + '" data-hm-change="hmNtfSet(\'qb\',this.value)"></div>' +
      '<div class="mut" style="margin-top:4px;font-size:.78rem">' + tr('الإشعارات العامة بتتلغي في الفترة دي، وتذكيرات العادات بتتأجل لنهايتها (الأساسية بتفضل تصل).', 'General notifications are skipped; habit reminders are delayed to the end (core habits still arrive).') + '</div>' +
      '<div class="row" style="margin-top:8px"><button data-hm-click="hmNtfPrev()">👁️ ' + tr('معاينة الإشعارات القادمة', 'Preview upcoming') + '</button></div></div>';
  };
  window.hmNtfPrev = function () {
    var L = []; try { L = (window.hmNtfPlan ? hmNtfPlan() : []).slice(0, 12); } catch (e) { }
    var old = document.getElementById('hm-np'); if (old) old.remove();
    var w = document.createElement('div'); w.id = 'hm-np'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#000a;display:flex;align-items:flex-end;justify-content:center';
    var b = document.createElement('div'); b.style.cssText = 'background:var(--bg,#0b1220);color:var(--ink,#e8eefc);border-radius:20px 20px 0 0;padding:16px 16px 24px;width:min(520px,100%);max-height:85vh;overflow:auto';
    var x = document.createElement('button'); x.type = 'button'; x.textContent = '✕'; x.setAttribute('aria-label', tr('إغلاق', 'Close')); x.style.cssText = 'min-width:44px;min-height:44px;float:left;border-radius:12px;border:1px solid #ffffff33;background:none;color:inherit;font:inherit';
    function close() { document.removeEventListener('keydown', kd, true); w.remove(); } function kd(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', kd, true); x.onclick = close; w.addEventListener('click', function (e) { if (e.target === w) close(); });
    var h = document.createElement('h3'); h.style.cssText = 'margin:0 0 10px;clear:both'; h.textContent = '🔔 ' + tr('الإشعارات القادمة', 'Upcoming notifications'); b.append(x, h);
    if (!L.length) { var e0 = document.createElement('div'); e0.className = 'mut'; e0.textContent = tr('مفيش إشعارات مجدولة. فعّل تذكير لعادة أو ملخص الصباح.', 'Nothing scheduled.'); b.appendChild(e0); }
    L.forEach(function (o) {
      var r = document.createElement('div'); r.style.cssText = 'border-top:1px solid #ffffff22;padding:8px 0;border-inline-start:4px solid ' + (o.color || '#34d399') + ';padding-inline-start:10px';
      var t = document.createElement('b'); t.textContent = o.title; var m = document.createElement('div'); m.className = 'mut'; m.style.fontSize = '.78rem'; var dt = new Date(o.ts); m.textContent = fd(o.date) + ' ' + String(dt.getHours()).padStart(2, '0') + ':' + String(dt.getMinutes()).padStart(2, '0');
      var bd = document.createElement('div'); bd.style.cssText = 'white-space:pre-line;font-size:.86rem'; bd.textContent = o.body; r.append(t, m, bd); b.appendChild(r);
    });
    w.appendChild(b); document.body.appendChild(w); x.focus();
  };
  /* ---------- جرس الإشعارات: لونه طبيعي؛ الدالة بتشيل أي تلوين قديم ---------- */
  function bell() {
    var b = document.querySelector('button[data-hm-click="tdBell()"]'); if (!b) return;
    var q = null; try { q = dayStat(T); } catch (e) { } var low = false; /* الجرس لونه طبيعي دايمًا (اتلغى التحويل للأحمر بطلب المستخدم) */
    if (!document.getElementById('hm-bell-css')) { var c = document.createElement('style'); c.id = 'hm-bell-css'; c.textContent = '.hm-bell-low{background:#ef444426!important;box-shadow:inset 0 0 0 1.5px #ef4444}.hm-bell-low i{background:#ef4444!important;color:#fff!important}'; document.head.appendChild(c); }
    b.classList.toggle('hm-bell-low', low);
    var sv = b.querySelector('svg.hm-bsvg');
    if (low && !sv) {
      var d = new DOMParser().parseFromString('<svg xmlns="http://www.w3.org/2000/svg" class="hm-bsvg" viewBox="0 0 24 24" width="20" height="20" fill="#ef4444" stroke="#ef4444" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>', 'image/svg+xml').documentElement;
      for (var n = b.firstChild; n; n = n.nextSibling) if (n.nodeType === 3 && n.nodeValue.indexOf('🔔') >= 0) { n.nodeValue = n.nodeValue.replace('🔔', ''); b.insertBefore(document.importNode(d, true), n); break; }
      b.setAttribute('aria-label', tr('الإشعارات — إنجاز اليوم أقل من 50%', 'Notifications — today below 50%'));
    } else if (!low && sv) { sv.remove(); b.insertBefore(document.createTextNode('🔔'), b.firstChild); b.setAttribute('aria-label', 'الإشعارات'); }
  }
  var _r = render; render = function () { var r = _r.apply(this, arguments); try { bell(); } catch (e) { } return r; }; window.render = render;
  try { var _vs = vSet; vSet = function () { var h = _vs.apply(this, arguments); try { var c = window.__hmNtfUiX(); if (window.__hmLockUiX && h.indexOf('قفل التطبيقات') < 0) c = window.__hmLockUiX() + c; if (c && h.indexOf('تحكّم أدق') < 0) { var k = '<h2>البيانات</h2>', i = h.indexOf(k); h = i >= 0 ? h.slice(0, i) + c + h.slice(i) : h + c; }
      if (window.__hmErrUi && h.indexOf('hmErrShare()') < 0) { var k2 = '<h2>💾 نسخة احتياطية</h2>', i2 = h.indexOf(k2), u = window.__hmErrUi(); h = i2 >= 0 ? h.slice(0, i2) + u + h.slice(i2) : h + u; } } catch (e) { } return h; }; window.vSet = vSet; } catch (e) { }
  window.__hmNtfS = { quiet: quiet, typical: typical, weekPct: weekPct };
})();
