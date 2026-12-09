/* سايرون السريع: طبقة فهم محلي موسّعة (بدون إنترنت وبدون انتظار ذكاء اصطناعي) فوق hmBgLocal.
   1) توحيد الصياغات العامية/الفصحى («خلص» «تاسك» «وريني» «روح لـ»…) لصيغ الأوامر الأصلية.  2) أوامر المهام بالترتيب/الاسم (خلصت المهمة الأولى، احذف التانية، عدّل…).
   3) أسئلة فورية بالأرقام الحقيقية: الإنجاز، المتبقي، السلسلة، أفضل/أضعف عادة، تقرير الأسبوع، الساعة، التاريخ، المهام.  4) الوضع الداكن/الفاتح.
   كل ما لا يفهمه محليًا يكمل للذكاء الاصطناعي زي الأول. الرد دايمًا بنتيجة حقيقية من بيانات المستخدم. */
(function () {
  'use strict';
  var orig = window.hmBgLocal; if (typeof orig !== 'function') return;
  var AD = '٠١٢٣٤٥٦٧٨٩';
  function nz(t) { return String(t == null ? '' : t).replace(/[ً-ْـ]/g, '').replace(/[٠-٩]/g, function (d) { return AD.indexOf(d); }).replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/[.،,!؟?]+$/g, '').replace(/\s+/g, ' ').trim().toLowerCase(); }
  var FILL = /^(?:(?:هاي|هي|يا|ياا)\s+)?(?:سايرون|سيرون|سيرين|سايرن)\s*[,،]?\s*|^(?:لو سمحت|من فضلك|ممكن|يلا|طب|بقي|بص|تعالي|اسمع|يعني|لو تكرمت)\s+/;
  function strip(n) { var p; do { p = n; n = n.replace(FILL, '').trim(); } while (n !== p); return n; }
  var ORD = { اول: 0, الاول: 0, الاولي: 0, اولي: 0, الثانيه: 1, التانيه: 1, تانيه: 1, الثاني: 1, التاني: 1, تاني: 1, الثالثه: 2, التالته: 2, تالته: 2, الثالث: 2, التالت: 2, الرابعه: 3, الرابع: 3, الخامسه: 4, الخامس: 4, الاخيره: -1, الاخير: -1, اخر: -1 };
  function tasks() { try { return ((S.days || {})[T] || {}).tasks || []; } catch (e) { return []; } }
  function nmTask(q) { var nq = nz(q).replace(/^(?:ال)?مهمه\s+/, ''); if (!nq) return -1; var ts = tasks(), i = ts.findIndex(function (x) { return nz(x.t) === nq; }); if (i < 0) i = ts.findIndex(function (x) { var n = nz(x.t); return n.indexOf(nq) >= 0 || (nq.indexOf(n) >= 0 && n.length > 2); }); return i; }
  function taskIdx(q) { /* «الاولى» «رقم 2» «2» «الاخيرة» أو اسم */
    var ts = tasks(), n = nz(q).replace(/^(?:ال)?مهمه\s*/, '').replace(/^رقم\s*/, '').trim(), m;
    if (/^\d+$/.test(n)) { var k = +n - 1; return k >= 0 && k < ts.length ? k : -1; }
    if (Object.prototype.hasOwnProperty.call(ORD, n)) { var o = ORD[n]; return o === -1 ? ts.length - 1 : (o < ts.length ? o : -1); }
    return nmTask(q);
  }
  function done() { try { return window.save && (save(), typeof saveFlush === 'function' && saveFlush(), localStorage.setItem('hm_bg_dirty', String(Date.now()))); } catch (e) { } }
  function H() { return (S.habits || []).filter(function (h) { return !h.ar; }); }
  function hn(h) { return String(h.name || ''); }
  function stOf(h, d) { try { return st(h, d); } catch (e) { return null; } }
  function rate(h, days) { var a = 0, b = 0, d = T; for (var i = 0; i < days; i++) { var s = stOf(h, d); if (s !== null && s !== undefined) { b++; a += s ? 1 : 0; } d = addD(d, -1); } return b ? { p: Math.round(100 * a / b), n: b } : null; }
  function streak(h) { var n = 0, d = T; if (stOf(h, d) !== 1) d = addD(d, -1); while (n < 4000 && stOf(h, d) === 1) { n++; d = addD(d, -1); } return n; }
  function list(a, k) { return a.slice(0, k || 4).join('، '); }
  function today() { try { var s = dayStat(T); return s; } catch (e) { return null; } }
  var DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'], MON = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  function hhmm() { var d = new Date(), h = d.getHours(), m = d.getMinutes(), ap = h < 12 ? 'صباحًا' : (h < 18 ? 'مساءً' : 'مساءً'), h12 = h % 12 || 12; return 'الساعة ' + h12 + ':' + String(m).padStart(2, '0') + ' ' + (h < 4 ? 'فجرًا' : ap); }

  /* ----- أسئلة فورية ----- */
  function ask(n) {
    var m, s, hs = H();
    if (/^(?:الساعه كام|كام الساعه|الوقت كام|الساعه كام دلوقتي|كام الوقت|الوقت ايه)/.test(n)) return '🕐 ' + hhmm();
    if (/^(?:النهارده|اليوم)\s*(?:كام|ايه|اي يوم)|^(?:التاريخ|تاريخ اليوم)(?:\s*(?:ايه|كام))?$|^(?:ايه|اي)\s+(?:التاريخ|اليوم)/.test(n)) { var d = new Date(); return '📅 اليوم ' + DAYS[d.getDay()] + ' ' + d.getDate() + ' ' + MON[d.getMonth()] + ' ' + d.getFullYear(); }
    if (/^(?:عملت|انجزت|خلصت|وصلت)\s*(?:كام|فين|لفين)|^(?:وصلت لفين|نسبتي|انجازي النهارده|احصائيه النهارده)/.test(n)) { s = today(); return s ? '📊 النهارده: ' + s.done + ' من ' + s.due + ' عادة (' + s.pct + '%)' + (s.due && s.done === s.due ? ' — خلصت كل حاجة 🏆' : '') : null; }
    if (/^(?:ايه|اي)?\s*(?:الباقي|المتبقي|اللي فاضل|اللي باقي)|^(?:باقي|فاضل|لسه)\s*(?:ايه|كام|عليا)|^(?:ايه|اي)\s+(?:لسه|اللي لسه)/.test(n)) {
      var left = hs.filter(function (h) { try { return dayCls(h, T) === 'pend'; } catch (e) { return false; } }).map(hn);
      var tl = tasks().filter(function (x) { return !x.d; }).map(function (x) { return x.t; });
      if (!left.length && !tl.length) return '🏆 خلصت كل عاداتك ومهامك النهارده';
      return '⏳ ' + (left.length ? 'عادات باقية ' + left.length + ': ' + list(left, 5) : 'العادات خلصت') + (tl.length ? ' | مهام باقية ' + tl.length + ': ' + list(tl, 4) : '');
    }
    if (/^(?:مهامي|عندي ايه|ايه المهام|ايه مهامي|مهام اليوم|المهام|جدولي|عندي كام مهمه|كام مهمه)(?:\s*(?:النهارده|اليوم|دلوقتي))?$|^(?:ايه المطلوب|المطلوب ايه)/.test(n)) {
      var ts = tasks(); if (!ts.length) return '📭 مفيش مهام النهارده. قول: ضيف مهمة …';
      var op = ts.filter(function (x) { return !x.d; });
      return '📋 عندك ' + ts.length + ' مهمة' + (op.length ? ' (باقي ' + op.length + '): ' + list(op.map(function (x) { return x.t; }), 5) : ' وكلها خلصت ✅');
    }
    if (/^(?:سلسلتي|سلاسلي|اطول سلسله|افضل سلسله|ستريك)$|^(?:كام|كم)\s+يوم\s+متتالي$/.test(n)) {
      var best = null; hs.forEach(function (h) { var c = streak(h); if (!best || c > best.c) best = { n: hn(h), c: c }; });
      return best && best.c ? '🔥 أطول سلسلة حالية: «' + best.n + '» ' + best.c + ' يوم' : 'مفيش سلسلة شغالة دلوقتي — ابدأ النهارده';
    }
    if (m = n.match(/^(?:كام|كم)\s+(?:يوم\s+)?(?:متتالي|ورا بعض|سلسله)\s+(?:في|ف|ل|ليه|لـ)?\s*(?:عاده\s+)?(.+)$/)) { var h1 = findH(m[1]); if (h1) return '🔥 سلسلة «' + hn(h1) + '»: ' + streak(h1) + ' يوم'; }
    if (/^(?:ايه|اي|مين)\s+(?:هي\s+)?(?:افضل|احسن|اقوي|اكتر)\s+عاده/.test(n) || /^(?:افضل|احسن|اقوي)\s+عاده/.test(n)) { var r = ranked(); return r.length ? '🥇 أفضل عادة (30 يوم): «' + r[0].n + '» ' + r[0].p + '%' : 'لسه مفيش بيانات كفاية'; }
    if (/^(?:ايه|اي|مين)\s+(?:هي\s+)?(?:اضعف|اسوا|اقل|اكتر)\s+عاد[هة]\s*(?:بفوتها|بفوت|ضعيفه)?|^(?:اضعف|اسوا)\s+عاده|^(?:ايه|اي)\s+عاد[هة]\s+ضعيف|^(?:مين|ايه)\s+اكتر\s+عاده\s+(?:بفوتها|بتفوتني|فوتتها)/.test(n)) { var r2 = ranked(); return r2.length > 0 ? '⚠️ أضعف عادة (30 يوم): «' + r2[r2.length - 1].n + '» ' + r2[r2.length - 1].p + '% — جرّب تصغّرها أو تحدد لها وقت ثابت' : 'لسه مفيش بيانات كفاية'; }
    if (/^(?:تقرير|ملخص|حصاد|حاله)\s*(?:ال)?(?:اسبوع|اسبوعي|الاسبوع)|^(?:اسبوعي|الاسبوع)\s+(?:ماشي|عامل)\s*(?:ازاي|ايه)?$|^(?:ملخص|تقرير)\s+(?:اسبوعي|الاسبوع)/.test(n)) {
      var a7 = 0, b7 = 0, d2 = T; for (var i = 0; i < 7; i++) { hs.forEach(function (h) { var s2 = stOf(h, d2); if (s2 !== null && s2 !== undefined) { b7++; a7 += s2 ? 1 : 0; } }); d2 = addD(d2, -1); }
      var rr = ranked(7); return b7 ? '📈 آخر 7 أيام: ' + Math.round(100 * a7 / b7) + '% إنجاز (' + a7 + ' من ' + b7 + ')' + (rr.length ? ' — الأقوى «' + rr[0].n + '» والأضعف «' + rr[rr.length - 1].n + '»' : '') : 'لسه مفيش بيانات للأسبوع';
    }
    return null;
  }
  function ranked(days) { var a = []; H().forEach(function (h) { var r = rate(h, days || 30); if (r && r.n >= 3) a.push({ n: hn(h), p: r.p }); }); return a.sort(function (x, y) { return y.p - x.p; }); }
  function findH(q) { var nq = nz(q).replace(/^ال/, ''); if (!nq) return null; var L = H(), best = null; L.forEach(function (h) { var n = nz(hn(h)).replace(/^ال/, ''); if (!best && (n === nq || n.indexOf(nq) >= 0 || nq.indexOf(n) >= 0)) best = h; }); return best; }

  /* ----- أوامر المهام والإعدادات ----- */
  function act(n, raw) {
    var m, ts = tasks();
    if (m = n.match(/^(?:خلصت|خلص|خلصنا|تم|تمت|كملت|انهيت|عملت|نفذت|اتممت)\s+(?:ال)?مهم[ةه]\s+(.+)$/)) { var i = taskIdx(m[1]); if (i >= 0) { if (ts[i].d) return '✔️ «' + ts[i].t + '» متعلمة خلصانة قبل كده'; ts[i].d = 1; done(); try { render(); } catch (e) { } return '✅ خلصت «' + ts[i].t + '»'; } return '⚠️ ما لقيتش المهمة دي'; }
    if (m = n.match(/^(?:الغي|الغ|شيل علامه|رجع)\s+(?:ال)?مهم[ةه]\s+(.+)$/)) { var j = taskIdx(m[1]); if (j >= 0) { ts[j].d = 0; done(); try { render(); } catch (e) { } return '↩️ رجّعت «' + ts[j].t + '» غير منجزة'; } return '⚠️ ما لقيتش المهمة دي'; }
    if (m = n.match(/^(?:احذف|امسح|شيل|الغي)\s+(?:ال)?مهم[ةه]\s+(.+)$/)) { var k = taskIdx(m[1]); if (k >= 0) { var t0 = ts.splice(k, 1)[0]; done(); try { render(); } catch (e) { } return '🗑️ حذفت «' + t0.t + '»'; } return '⚠️ ما لقيتش المهمة دي'; }
    if (m = raw.match(/^(?:عدل|عدّل|غير|غيّر|بدل)\s+(?:ال)?مهم[ةه]\s+(.+?)\s+(?:الى|إلى|ل|لـ|ب|بـ|الي)\s+(.+)$/)) { var e1 = taskIdx(m[1]); var nt = String(m[2]).trim().slice(0, 120); if (e1 >= 0 && nt) { var ot = ts[e1].t; ts[e1].t = nt; done(); try { render(); } catch (e) { } return '✏️ غيّرت «' + ot + '» لـ «' + nt + '»'; } return '⚠️ ما لقيتش المهمة دي'; }
    if (/^(?:نظف|امسح|احذف|شيل)\s+(?:ال)?مهام\s+(?:ال)?(?:منجزه|خلصانه|المخلصه|المكتمله|اللي خلصت)$/.test(n)) { var c = 0, z = (S.days || {})[T]; if (z && z.tasks) { var b = z.tasks.length; z.tasks = z.tasks.filter(function (x) { return !x.d; }); c = b - z.tasks.length; } done(); try { render(); } catch (e) { } return c ? '🧹 مسحت ' + c + ' مهمة منجزة' : 'مفيش مهام منجزة أمسحها'; }
    if (m = n.match(/^(?:فكرني|ذكرني)\s+(?:اني\s+|ان\s+|ب|بـ)?(?!الساعه)(.{3,})$/) && !/(?:الساعه|الساعة|بعد|كمان|بكره|بكرة|غدا)/.test(n)) { var tt = raw.replace(/^[\s\S]*?(?:فكرني|ذكرني)\s+(?:اني\s+|إني\s+|ان\s+|أن\s+)?/, '').trim().slice(0, 120); if (tt) { var zz = S.days[T] = S.days[T] || {}; (zz.tasks = zz.tasks || []).push({ t: tt, n: '', p: 10, d: 0 }); done(); try { render(); } catch (e) { } return '📌 حطيتها في مهام النهارده: ' + tt + ' (للتذكير بوقت محدد قول: فكرني الساعة … وهتروح للمساعد)'; } }
    if (/^(?:شغل|فعل|خلي|حول|روح|غير)?\s*(?:ال)?(?:وضع)?\s*(?:ال)?(?:داكن|دارك|ليلي|الليلي|دارك مود|dark(?: mode)?)(?:\s+مود)?$/.test(n) || /^(?:شغل|فعل|خلي|غير|حول).*(?:دارك|داكن|ليلي|dark)/.test(n)) return setMode('dark');
    if (/^(?:شغل|فعل|خلي|غير|حول|روح).*(?:فاتح|نهاري|لايت|light)/.test(n) || /^(?:ال)?وضع\s+(?:ال)?(?:فاتح|نهاري)$/.test(n)) return setMode('light');
    return null;
  }
  function setMode(v) { var r = orig(v === 'dark' ? 'فعل الوضع الداكن' : 'فعل الوضع الفاتح'); return r || null; }

  /* ----- توحيد الصياغات ثم تمريرها للمحلل الأصلي ----- */
  var TABM = { تحليل: 'التحليل', التحليل: 'التحليل', احصائيات: 'التحليل', احصائيه: 'التحليل', تقارير: 'التحليل', اعدادات: 'الاعدادات', الاعدادات: 'الاعدادات', ضبط: 'الاعدادات', عادات: 'العادات', العادات: 'العادات', ملاحظات: 'الملاحظات', الملاحظات: 'الملاحظات', مدرب: 'المدرب', المدرب: 'المدرب', تجارب: 'التجارب', انجازات: 'الانجازات', الانجازات: 'الانجازات', يوم: 'اليوم', اليوم: 'اليوم', الرئيسيه: 'اليوم', تركيز: 'التركيز', التركيز: 'التركيز' };
  function rewrite(n) {
    var o = n, m;
    o = o.replace(/^(?:ضيفلي|ضيفلى|اضيفلي|حطلي|حط لي|حط)\s+/, 'ضيف ').replace(/(^|\s)(?:تاسك|تاسكه|تاسكات)(?=\s|$)/g, '$1مهمه').replace(/(^|\s)مهمه جديده(?=\s|$)/g, '$1مهمه');
    o = o.replace(/^(?:خلص|خلّص|خلصنا|كملت|انهيت|انتهيت من|اخلص|خلصتلي)\s+/, 'خلصت ');
    if (m = o.match(/^(?:روح|رح|وديني|خدني|خذني|اعرضلي|وريني|فرجني|اعرض|افتحلي|افتح|ورّيني)\s*(?:ل|لل|الي|الى|على)?\s*(?:تبويب\s+|صفحه\s+|شاشه\s+)?(?:ال)?(\S+)$/)) { var k = m[1], key = TABM[k] || TABM[k.replace(/^ال/, '')] || TABM[k.replace(/^(?:لل|ل)/, '')] || TABM[k.replace(/^(?:لل|ل)/, '').replace(/^ال/, '')] || TABM['ال' + k.replace(/^ل/, '')]; if (key) return 'افتح ' + key; if (/^(امبارح|امس)$/.test(k)) return 'اعرض امبارح'; if (/^(?:النهارده|اليوم)$/.test(k)) return 'افتح اليوم'; }
    if ((m = o.match(/^(?:سجل|سجلي)\s+(?:عاده\s+)?(.+)$/)) && !/^\d/.test(m[1])) { var hh = findH(m[1]); if (hh) return 'خلصت ' + nz(hn(hh)); }
    if (/^(?:ابدا|ابدء|شغل|ابتدي|سجل)\s+(?:جلسه\s+)?(?:تركيز|بومودورو|فوكس)(?:\s+\d+\s*(?:دقيقه|دقايق|د))?$/.test(o)) return 'ابدا تركيز';
    if (/^(?:وقف|اوقف|خلص|انهي|اقفل)\s+(?:جلسه\s+)?(?:ال)?(?:تركيز|فوكس)$/.test(o)) return 'وقف التركيز';
    return o === n ? null : o;
  }

  function fast(raw) {
    var n = strip(nz(raw)); if (!n) return null;
    var r = null;
    try { r = ask(n); } catch (e) { r = null; } if (r) return r;
    try { r = act(n, strip(String(raw).replace(/[٠-٩]/g, function (d) { return AD.indexOf(d); }).trim())); } catch (e) { r = null; } if (r) return r;
    var ad = String(raw).replace(/[ً-ْـ]/g, '').replace(/[٠-٩]/g, function (d) { return AD.indexOf(d); }).trim().match(/^(?:يا\s+)?(?:سايرون\s+)?(?:ضيفلي|ضيفلى|اضيفلي|حطلي|حط لي|حط)\s+(.+)$/); /* الإضافة بنحافظ فيها على كتابة المستخدم الأصلية */
    if (ad) { var body = ad[1].replace(/^(?:تاسك|تاسكه)(?=\s|$)/, 'مهمة'); try { r = orig('ضيف ' + body, true); } catch (e) { r = null; } if (r) return r; }
    var rw = rewrite(n); if (rw) { try { r = orig(rw, true); } catch (e) { r = null; } if (r) return r; }
    return null;
  }
  window.hmBgLocal = function (txt, safe) {
    var t = String(txt || '');
    var s = strip(nz(t)); /* أوامر الأصلي بتشتغل على النص بعد شيل «يا سايرون» */
    var r = null;
    try { r = orig(t, safe); } catch (e) { r = null; }
    if (!r && s && s !== nz(t)) { try { r = orig(strip(String(t).replace(/^(?:\s*(?:هاي|هي|يا)\s+)?(?:سايرون|سيرون|سيرين|سايرن)\s*[,،]?\s*/, '')), safe); } catch (e) { r = null; } }
    if (!r) { try { r = fast(t); } catch (e) { r = null; } }
    return r;
  };
  window.__hmSirenFast = { fast: fast, ask: ask, act: act, rewrite: rewrite, taskIdx: taskIdx };
})();
