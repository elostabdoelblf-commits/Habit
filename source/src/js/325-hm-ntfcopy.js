/* hm-ntfcopy: صياغة الإشعارات أذكى وأحدث — بيعدّل نص (عنوان/متن) عناصر خطة الإشعارات بس، من غير ما يلمس التوقيت أو الـ ids أو المحرك.
   سياقي: وقت اليوم، السلسلة والأرقام القياسية، الهدف الكمّي، تقدّم اليوم، وإنجاز امبارح. التنويع ثابت (hash على id) فمفيش وميض بين المزامنات.
   نصوص التذكير المخصّصة (r.m) وإشعارات الوقت الذكي والملاحظات والتركيز ما بتتغيّرش. */
(function () {
  'use strict';
  function lg() { try { return typeof LGR === 'function' ? LGR() : 'ar'; } catch (e) { return 'ar'; } }
  function tr(a, b) { return lg() === 'ar' ? a : b; }
  function hsh(x) { var h = 2166136261; x = String(x); for (var i = 0; i < x.length; i++) { h ^= x.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function pick(arr, seed) { return arr[hsh(seed) % arr.length]; }
  function hab(id) { return (S.habits || []).filter(function (h) { return h.id === id; })[0]; }
  function nm(v) { return ((v.ic || '') + ' ' + v.name).trim(); }
  function who() { var n = (S.set && S.set.name || '').trim(); return n ? n.split(/\s+/)[0] : ''; }
  function hourOf(ts) { return new Date(ts).getHours(); }
  function dd(n) { return n + (n >= 3 && n <= 10 ? ' أيام' : ' يوم'); }
  var MS = [3, 7, 14, 21, 30, 50, 75, 100, 150, 200, 365];
  function stat(d) { try { return dayStat(d); } catch (e) { return null; } }
  function pdn(d) { var o = []; try { H().forEach(function (h) { if (h.hid && h.hid.n) return; if (dayCls(h, d) === 'pend') o.push(h); }); } catch (e) { } return o; }

  /* ---------- تذكير عادة ---------- */
  function streakLine(sk) {
    if (sk < 2) return '';
    var nx = sk + 1, hit = MS.indexOf(nx) >= 0, m = MS.filter(function (x) { return x > nx; })[0];
    if (hit) return tr('🏅 النهارده بتكمّل ' + dd(nx) + ' متواصلة!', '🏅 Today makes ' + nx + ' days in a row!');
    var line = tr('🔥 سلسلة ' + dd(sk), '🔥 ' + sk + '-day streak');
    if (m && m - nx <= 3) line += tr(' — باقي ' + (m - nx) + ' على 🏅' + m, ' — ' + (m - nx) + ' to 🏅' + m);
    else line += tr(' — حافظ عليها', ' — keep it going');
    return line;
  }
  function qLine(v) {
    var q = v.q; if (!q || !(q.t > 0)) return '';
    var u = q.u ? ' ' + q.u : '';
    return q.m === 'max' ? tr('🎯 أقل من ' + q.t + u, '🎯 Under ' + q.t + u) : q.m === 'eq' ? tr('🎯 ' + q.t + u + ' بالظبط', '🎯 Exactly ' + q.t + u) : tr('🎯 الهدف ' + q.t + u, '🎯 Goal: ' + q.t + u);
  }
  function openers(hr) {
    if (hr < 5) return tr(['سهران؟ دقيقة وتخلّصها', 'لو صاحي، نفّذها وارتاح'], ['Still up? Quick one and rest', 'Do it and get some rest']);
    if (hr < 12) return tr(['ابدأ يومك بيها ☀️', 'الصبح أنسب وقت ليها', 'خطوة صغيرة بتظبّط اليوم كله'], ['Start your day with it ☀️', 'Mornings are the best time', 'One small step sets the day']);
    if (hr < 17) return tr(['وقتها جه ⏱️', 'خدها دلوقتي والطاقة معاك', 'استغل نص اليوم وخلّصها'], ['It’s time ⏱️', 'Do it now while energy is up', 'Use the midday window']);
    if (hr < 22) return tr(['لسه فيه وقت قبل ما اليوم يخلص', 'قبل ما اليوم يقفل ✔️', 'خلّصها وريّح دماغك'], ['There’s still time today', 'Before the day closes ✔️', 'Finish it and clear your mind']);
    return tr(['آخر فرصة النهارده 🌙', 'قبل النوم — دقيقتين بس'], ['Last chance today 🌙', 'Before bed — just two minutes']);
  }
  function remBody(it) {
    var h = hab(it.hid); if (!h) return null; var v; try { v = ver(h, it.date); } catch (e) { v = h; }
    var lines = [(v.what ? v.what : pick(openers(hourOf(it.ts)), it.id))];
    var q = qLine(v); if (q) lines.push(q);
    var s = streakLine(it.streak != null ? it.streak : 0); if (s) lines.push(s);
    if (v.min) lines.push(tr('لو مش قادر: ' + v.min, 'Can’t? ' + v.min));
    return lines.join('\n');
  }

  /* ---------- صباح الخير ---------- */
  function morning(it) {
    var pd = pdn(it.date); if (!pd.length) return null;
    var top = pd.slice().sort(function (a, b) { var va = ver(a, it.date), vb = ver(b, it.date); return (va.prio || 0) - (vb.prio || 0); })[0], tv = ver(top, it.date), n = who();
    var best = 0, bn = ''; pd.forEach(function (h) { var c = 0; try { c = cur(h); } catch (e) { } if (c > best) { best = c; bn = h.name; } });
    var y = null; try { var ys = stat(addD(it.date, -1)); if (ys && ys.due) y = ys.pct; } catch (e) { }
    var l = [tr(pd.length > 1 ? '🎯 ' + pd.length + ' عادات النهارده — ابدأ بـ «' + tv.name + '»' : '🎯 عادة واحدة النهارده: «' + tv.name + '»', pd.length > 1 ? '🎯 ' + pd.length + ' habits today — start with “' + tv.name + '”' : '🎯 One habit today: “' + tv.name + '”')];
    if (y != null) l.push(tr('📈 امبارح: ' + y + '%' + (y >= 80 ? ' — كمّل بنفس الإيقاع' : y < 50 ? ' — النهارده يوم الرجوع' : ''), '📈 Yesterday: ' + y + '%' + (y >= 80 ? ' — keep the rhythm' : y < 50 ? ' — today is a comeback day' : '')));
    if (best >= 3) l.push(tr('🔥 «' + bn + '» سلسلتها ' + dd(best) + ' — متكسرهاش', '🔥 “' + bn + '” streak: ' + best + ' days — don’t break it'));
    var hi = hourOf(it.ts) < 12 ? tr('☀️ صباح الخير', '☀️ Good morning') : tr('👋 أهلًا', '👋 Hello');
    return { t: hi + (n ? tr('، ' + n, ', ' + n) : ''), b: l.join('\n') };
  }
  /* ---------- مراجعة المساء ---------- */
  var RV = [['اكتب مكسب واحد النهارده وحاجة تحسّنها بكرة', 'Write one win from today and one thing to improve tomorrow'], ['إيه أكتر حاجة نجحت النهارده؟ وإيه اللي عطّلك؟', 'What worked best today? What got in your way?'], ['قيّم يومك من 1 لـ 5 وسجّل ملاحظة سريعة', 'Rate your day 1–5 and jot a quick note'], ['ثبّت اللي نجح، وعدّل اللي اتعثّر — دقيقتين كفاية', 'Lock in what worked, tweak what slipped — two minutes is enough']];
  function review(it) {
    var r = pick(RV, it.id), l = [tr(r[0], r[1])]; var s = it.date === iso(new Date()) ? stat(it.date) : null;
    if (s && s.due) l.push(tr('📊 تقدّمك اليوم ' + s.pct + '% (' + s.done + '/' + s.due + ')', '📊 Today: ' + s.pct + '% (' + s.done + '/' + s.due + ')'));
    return { t: tr('📝 دقيقتين لمراجعة يومك', '📝 Two minutes to review your day'), b: l.join('\n') };
  }
  /* ---------- باقي عادات المساء ---------- */
  function evening(it) {
    if (it.date !== iso(new Date())) return null; var pd = pdn(it.date); if (!pd.length) return null;
    var s = stat(it.date), done = s && s.due ? s.done : null, due = s && s.due ? s.due : null, names = pd.slice(0, 3).map(function (h) { return nm(ver(h, it.date)); }).join(' · ') + (pd.length > 3 ? ' …' : '');
    var risk = []; pd.forEach(function (h) { var c = 0; try { c = cur(h); } catch (e) { } if (c >= 3) risk.push(h.name + ' (' + c + ')'); });
    var l = [names, tr(pd.length > 2 ? 'ابدأ بأسهلهم — أول تسجيل بيفتح الباقي' : 'نفّذها حتى بالنسخة الدنيا — المهم ما ينكسرش الإيقاع', pd.length > 2 ? 'Start with the easiest — the first check-in unlocks the rest' : 'Even the minimum version counts — protect the rhythm')];
    if (risk.length) l.push(tr('🔥 سلاسل في خطر: ' + risk.slice(0, 2).join('، '), '🔥 Streaks at risk: ' + risk.slice(0, 2).join(', ')));
    return { t: tr(due ? '⏳ باقي ' + pd.length + ' من ' + due + ' — لسه تلحق' : '⏳ باقي ' + pd.length + ' عادات النهارده', due ? '⏳ ' + pd.length + ' of ' + due + ' left — you can still make it' : '⏳ ' + pd.length + ' habits left today'), b: l.join('\n') };
  }
  /* ---------- إنقاذ السلسلة / عادة واحدة ---------- */
  function saver(it) {
    var rs = []; pdn(it.date).forEach(function (h) { var c = 0; try { c = cur(h); } catch (e) { } if (c >= 3) rs.push({ h: h, c: c }); });
    rs.sort(function (a, b) { return b.c - a.c; }); rs = rs.slice(0, 2); if (!rs.length) return null;
    var top = rs[0], v = ver(top.h, it.date);
    var t = rs.length > 1 ? tr('🔥 سلاسلك في خطر — أنقذها دلوقتي', '🔥 Your streaks are at risk — save them now') : tr('🔥 سلسلة ' + dd(top.c) + ' على المحك', '🔥 A ' + top.c + '-day streak is on the line');
    var b = rs.map(function (x) { var vv = ver(x.h, it.date); return nm(vv) + ' — ' + tr(dd(x.c) + (vv.min ? ' · النسخة الدنيا: ' + vv.min : ' · دقيقتين تحميها'), x.c + ' days' + (vv.min ? ' · minimum: ' + vv.min : ' · two minutes saves it')); }).join('\n');
    return { t: t, b: b };
  }
  function one(it) {
    if (it.date !== iso(new Date())) return null; var pd = pdn(it.date); if (pd.length !== 1) return null; var v = ver(pd[0], it.date);
    return { t: tr('🏆 خطوة واحدة وتقفل يومك 100%', '🏆 One step to a perfect day'), b: nm(v) + '\n' + tr('يوم مثالي مستنيك — ' + (v.min ? 'حتى بـ: ' + v.min : 'دقيقتين كفاية'), 'A perfect day awaits — ' + (v.min ? 'even just: ' + v.min : 'two minutes is enough')) };
  }
  /* ---------- الإشعارات المتنوعة ---------- */
  var MOT = [
    ['كل مرة بتنفّذ فيها عادة، بتصوّت للشخص اللي عايز تبقاه.', 'Every rep is a vote for the person you want to become.'],
    ['الانتظام بيهزم الحماس. خطوة صغيرة النهارده تكفي.', 'Consistency beats intensity. A small step today is enough.'],
    ['مش لازم يوم مثالي — لازم ما تفوّتش يومين ورا بعض.', 'You don’t need a perfect day — just never miss twice.'],
    ['اللي بتكرّره هو اللي بتبقاه. اختار صح النهارده.', 'You become what you repeat. Choose well today.'],
    ['التقدّم الصغير بيتراكم زي الفايدة المركّبة.', 'Small gains compound like interest.'],
    ['ابدأ قبل ما تحس إنك جاهز — الحماس بييجي بعد البداية.', 'Start before you feel ready — motivation follows action.'],
    ['إنت مش بتبني عادات بس، إنت بتبني ثقتك في نفسك.', 'You’re not just building habits — you’re building self-trust.'],
    ['الأيام العادية هي اللي بتصنع النتايج غير العادية.', 'Ordinary days create extraordinary results.'],
    ['دقيقتين النهارده أحسن من ساعة “بكرة”.', 'Two minutes today beats an hour “tomorrow”.'],
    ['ركّز على العملية، والنتيجة هتيجي لوحدها.', 'Focus on the process; results will follow.'],
    ['وقت الصعب هو وقت العادة الحقيقي — نفّذ ولو بالنسخة الدنيا.', 'Hard days are when habits are made — do the minimum version.'],
    ['قارن نفسك بنفسك امبارح، مش بحد تاني.', 'Compare yourself to yesterday’s you, not anyone else.']
  ];
  var TIP = [
    ['اربط العادة بحاجة ثابتة: «بعد القهوة هعمل…» — ده بيرفع احتمال التنفيذ جدًا.', 'Anchor it to a routine: “After coffee I will…” — it sharply raises follow-through.'],
    ['قاعدة الدقيقتين: صغّر العادة لحاجة تخلّصها في دقيقتين، وبعدين كبّرها.', 'Two-minute rule: shrink the habit to something doable in two minutes, then scale up.'],
    ['صمّم بيئتك: حط أدوات العادة قدامك، وشيل اللي بيشتّتك.', 'Design your environment: put cues in sight, remove distractions.'],
    ['سجّل العادة فور ما تخلّصها — الإحساس بالإنجاز بيثبّتها.', 'Log it right after you finish — the win helps it stick.'],
    ['لو فوّتّ يوم، ارجع في أول فرصة. اليومين ورا بعض هما الخطر الحقيقي.', 'If you miss a day, return at once. Two in a row is the real risk.'],
    ['النوم الكويس بيرفع التزامك بكل عاداتك — راجع ميعاد نومك.', 'Good sleep lifts commitment to every habit — check your bedtime.'],
    ['ابدأ بأصعب عادة وطاقتك عالية، وسيب السهلة للآخر.', 'Do the hardest habit when energy is high; leave the easy one for later.'],
    ['اكتب سبب كل عادة — السبب القوي بيصمد وقت التعب.', 'Write the “why” of each habit — a strong reason holds when you’re tired.'],
    ['كافئ نفسك بحاجة صغيرة فور ما تخلّص — المكافأة الفورية بتبني العادة.', 'Reward yourself right after — an immediate reward builds the habit.'],
    ['راجع أسبوعك مرة وعدّل الخطة بدل ما تلوم نفسك.', 'Review your week and adjust the plan instead of blaming yourself.'],
    ['حدّد وقت ومكان للعادة — «هعمل X الساعة Y في Z» أقوى من النية العامة.', 'Fix a time and place: “I’ll do X at Y in Z” beats vague intent.'],
    ['قلّل الاحتكاك: كل خطوة زيادة قبل العادة بتقلّل احتمال تنفيذها.', 'Reduce friction: every extra step before the habit lowers the odds.']
  ];
  function varied(it) {
    var t = it.title || '', n = who(), seed = it.id;
    if (/^✨/.test(t)) { var m = pick(MOT, seed); return { t: tr('✨ دفعة تحفيز', '✨ A nudge'), b: (n && hsh(seed + 'n') % 3 === 0 ? n + tr('، ', ', ') : '') + tr(m[0], m[1]) }; }
    if (/^💡/.test(t)) { var p = pick(TIP, seed); return { t: tr('💡 فكرة ذكية', '💡 Smart tip'), b: tr(p[0], p[1]) }; }
    if (/^📊/.test(t) && it.date === iso(new Date())) {
      var s = stat(it.date), pd = pdn(it.date); if (!s || !s.due || !pd.length) return null; var nx = ver(pd[0], it.date);
      return { t: tr('📊 ' + s.done + '/' + s.due + ' — ' + s.pct + '% النهارده', '📊 ' + s.done + '/' + s.due + ' — ' + s.pct + '% today'), b: tr('الأقرب ليك: «' + nx.name + '». ابدأ بيها وخلّي الزخم شغّال.', 'Up next: “' + nx.name + '”. Start it and keep the momentum.') };
    }
    if (/^🔥 سلسلة/.test(t)) { var mm = /«(.+)» (\d+) يوم/.exec(t); if (!mm) return null; var c = +mm[2], nx2 = c + 1, ms = MS.filter(function (x) { return x >= nx2; })[0]; return { t: t, b: tr('يوم واحد بيفرّق بين عادة وروتين. ' + (ms ? 'باقي ' + (ms - c) + ' على 🏅' + ms + '.' : 'إنت في مستوى الأساطير 👑'), 'One day separates a habit from a routine. ' + (ms ? (ms - c) + ' to 🏅' + ms + '.' : 'You’re at legend level 👑')) }; }
    return null;
  }

  function rewrite(it) {
    if (!it || !it.id) return it; var r = null;
    try {
      if (it.hid && /^حان وقت «/.test(it.body || '')) { var b = remBody(it); if (b) it.body = b; }
      else if (/^g:mb\|/.test(it.id)) r = morning(it);
      else if (/^g:dr\|/.test(it.id)) r = review(it);
      else if (/^g:ev\|/.test(it.id)) r = evening(it);
      else if (/^g:sv\|/.test(it.id)) r = saver(it);
      else if (/^g:one\|/.test(it.id)) r = one(it);
      else if (/^g:vn/.test(it.id)) r = /^📝/.test(it.title || '') ? review(it) : varied(it);
    } catch (e) { console.error('hm-ntfcopy', e); }
    if (r) { it.title = r.t; it.body = r.b; }
    return it;
  }
  function hook() {
    var p = window.__hmNtfX; if (!p || p.__hmCopy) return true; if (!p.__hmSmt) return false;
    var w = function (out, c) { var o = out; try { o = p(out, c) || out; } catch (e) { o = out; } try { o = o.map(rewrite); } catch (e) { console.error('hm-ntfcopy', e); } return o; };
    w.__hmCopy = 1; w.__hmSmt = 1; window.__hmNtfX = w; return true;
  }
  function boot() { if (hook()) return; var n = 0, iv = setInterval(function () { if (hook() || ++n > 40) clearInterval(iv); }, 250); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  window.__hmNtfCopy = { rewrite: rewrite, streakLine: streakLine, hook: hook };
})();
