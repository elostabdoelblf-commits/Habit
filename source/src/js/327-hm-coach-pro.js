/* hm-coach-pro: ترقية المحادثة في تبويب المدرب فوق DOM اللي بيبنيه vCoach + 267:
   ■ إيقاف الرد أثناء الكتابة التدريجية (بيحتفظ بالجزء اللي وصل) · 📋 نسخ · 🔁 إعادة توليد · 🎙️ ميكروفون (بيستعمل نظام الصوت الموجود)
   · أسلوب المدرب (حازم/ودود/هادئ) بيتضاف كتعليمة للرد · أزرار متابعة بعد الرد الأخير · رسم صغير (14 يوم) للعادة اللي الرد ذكرها
   · رسالة لطيفة + رد محلي لو الاتصال فشل · كارت «سلسلتك في خطر الليلة» على شاشة اليوم (محلي بالكامل).
   مفيش تغيير في بيانات العادات؛ المخزّن الجديد: S.set.cpers (الأسلوب) و S.set.tnOff (إخفاء كارت الليلة لليوم). */
(function () {
  'use strict';
  if (window.__hmCoachPro) return; window.__hmCoachPro = 1;
  function tr(a, b) { var L = 'ar'; try { L = LGR(); } catch (x) { } return L === 'ar' ? a : b; }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function live() { return (S.habits || []).filter(function (h) { return h && !h.ar && T >= h.created; }); }
  function nm(h) { try { return ver(h, T).name || h.name; } catch (x) { return h.name; } }
  function minOf(h) { try { return ver(h, T).min || ''; } catch (x) { return ''; } }
  function toastS(m) { try { toast(m); } catch (x) { } }
  function btn(txt, click, label, cls) { var b = el('button', cls || '', txt); b.type = 'button'; b.setAttribute('data-hm-click', click); if (label) b.setAttribute('aria-label', label); return b; }

  /* ---------- أسلوب المدرب ---------- */
  var PERS = [['firm', '💪', 'حازم', 'Firm'], ['warm', '🤝', 'ودود', 'Friendly'], ['calm', '🌿', 'هادئ', 'Calm']];
  var PTXT = {
    firm: 'حازم ومباشر ومسؤول: بدون مجاملات زائدة ولا تبرير للتقصير، حدّد خطوة واحدة واضحة والتزامًا محددًا واسأل عن تنفيذه. بدون جرح أو إهانة.',
    warm: 'ودود ومشجّع وقريب كصديق: احتفِ بالإنجازات الصغيرة، خفّف الضغط، واقترح خطوات صغيرة سهلة.',
    calm: 'هادئ ورزين: جمل قصيرة، بلا ضغط ولا تهويل، وركّز على الاستمرارية والراحة.'
  };
  function pers() { return ((S.set || {}).cpers) || ''; }

  /* ---------- حالة الطلب الجاري + تغليف المزوّد (تعليمة الأسلوب + إمكانية الإيقاف) ---------- */
  var ST = { on: 0, stop: null, stopped: 0, part: '' };
  var _ask = window.ask3;
  if (typeof _ask === 'function') {
    window.ask3 = async function () {
      if (ST.on) return;
      var u = window.claude && window.claude.use, orig = u;
      ST.on = 1; ST.stopped = 0; ST.stop = null; ST.part = '';
      var n0 = (S.chat || []).length;
      if (typeof u === 'function') {
        window.claude.use = async function (k) {
          var f = await orig.apply(this, arguments);
          if (k !== 'sample' || typeof f !== 'function') return f;
          return function (msgs, opts) {
            if (!Array.isArray(msgs)) return f.apply(this, arguments);
            if (ST.stopped) return Promise.reject(new Error('HM_STOP'));
            var m2 = msgs.map(function (m, i) {
              if (i === msgs.length - 1 && pers() && m && typeof m.content === 'string') return Object.assign({}, m, { content: m.content + '\n\n(تعليمات الأسلوب — لا تذكرها في الرد) أسلوب المدرب المطلوب: ' + PTXT[pers()] });
              return m;
            });
            var p = f.call(this, m2, opts); p.catch(function () { });
            return Promise.race([p, new Promise(function (_, rej) { ST.stop = function () { rej(new Error('HM_STOP')); }; })]);
          };
        };
      }
      try { await _ask.apply(this, arguments); }
      finally { ST.on = 0; if (typeof u === 'function') window.claude.use = orig; }
      try { post(n0); } catch (x) { }
    };
    window.ask3.__orig = _ask;
  }
  function post(n0) {
    var c = S.chat || [], m = c[c.length - 1]; if (c.length <= n0 || !m || m.r !== 'a') return;
    if (ST.stopped) {
      m.c = (ST.part ? ST.part + '\n\n' : '') + '⏹ ' + tr('اتوقف الرد.', 'Stopped.'); m.acts = []; m.f = ''; m.stopped = 1; delete m.off;
    } else if (/^⚠️ تعذّر الاتصال/.test(m.c || '')) {
      var key = '\n\n**رد المدرب المحلي:**\n', k = (m.c || '').indexOf(key), loc = k > -1 ? m.c.slice(k + key.length).trim() : '';
      m.err = (k > -1 ? m.c.slice(0, k) : m.c).slice(0, 400);
      m.c = tr('📡 المدرب الذكي مش متاح دلوقتي (مفيش اتصال أو الخدمة مشغولة). ده تحليل من بياناتك على الجهاز، وتقدر تعيد المحاولة بزر 🔁.', '📡 The smart coach is unavailable right now (no connection or the service is busy). This is a local read of your data; tap 🔁 to retry.') + (loc ? '\n\n' + loc : '');
      m.off = 1;
    } else return;
    save(); render();
  }
  window.hmCoStop = function () {
    if (!ST.on) return;
    var tb = document.getElementById('tb');
    if (tb && !tb.querySelector('.mut')) ST.part = (tb.textContent || '').trim();
    ST.stopped = 1; if (ST.stop) ST.stop();
  };

  /* ---------- نسخ / إعادة توليد / أسلوب / ميكروفون ---------- */
  function plain(s) { return String(s || '').replace(/^#+\s*/gm, '').replace(/\*\*|__|`/g, '').trim(); }
  window.hmCoCopy = function (i) {
    var m = (S.chat || [])[i]; if (!m || m.r !== 'a') return; var t = plain(m.c), done = function () { toastS(tr('📋 اتنسخ', '📋 Copied')); };
    try { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(t).then(done, fb); return; } } catch (e) { }
    fb();
    function fb() { try { var a = el('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0;top:0'; document.body.appendChild(a); a.select(); document.execCommand('copy'); a.remove(); done(); } catch (e) { toastS(tr('تعذّر النسخ', 'Copy failed')); } }
  };
  window.hmCoRegen = function (i) {
    if (ST.on) return; var c = S.chat || []; i = +i;
    if (i !== c.length - 1 || !c[i] || c[i].r !== 'a' || !c[i - 1] || c[i - 1].r !== 'u') return;
    var q = c[i - 1].c; c.splice(i - 1, 2); save(); window.ask3(q);
  };
  window.hmCoPers = function (k) {
    S.set = S.set || {}; S.set.cpers = S.set.cpers === k ? '' : k; save();
    var r = document.getElementById('hm-cp-row'); if (r) { r.remove(); persRow(); }
    toastS(S.set.cpers ? tr('تمام، أسلوب المدرب: ' + PERS.filter(function (p) { return p[0] === k; })[0][2], 'Coach style: ' + PERS.filter(function (p) { return p[0] === k; })[0][3]) : tr('رجع الأسلوب الافتراضي', 'Default style'));
  };
  window.hmCoMic = function () {
    if (typeof window.voiceOpen !== 'function') return toastS(tr('الميكروفون مش متاح هنا', 'Mic unavailable here'));
    window.__hmCoMic = Date.now(); try { window.voiceOpen(); } catch (e) { }
  };
  window.__hmCoVoice = function (txt) { txt = String(txt || '').trim(); if (!txt) return; var q = document.getElementById('cq'); if (q) q.value = txt; window.ask3(txt); };

  /* ---------- رسم صغير ---------- */
  var NS = 'http://www.w3.org/2000/svg';
  function sv(t, a) { var e = document.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); return e; }
  function spark(h) {
    var s = sv('svg', { width: 84, height: 22, viewBox: '0 0 84 22', role: 'img' }), d = 0, f = 0, i, v;
    for (i = 13; i >= 0; i--) {
      v = st(h, addD(T, -i)); var x = (13 - i) * 6, ht = v === 1 ? 20 : v === 0 ? 10 : 4;
      if (v === 1) d++; else if (v === 0) f++;
      s.appendChild(sv('rect', { x: x, y: 22 - ht, width: 4, height: ht, rx: 1.5, fill: v === 1 ? '#34d399' : v === 0 ? '#f87171' : '#64748b', opacity: v == null ? 0.45 : 1 }));
    }
    s.setAttribute('aria-label', tr('آخر 14 يوم: ' + d + ' تم، ' + f + ' فاتت', 'Last 14 days: ' + d + ' done, ' + f + ' missed'));
    return { svg: s, pct: d + f ? Math.round(100 * d / (d + f)) : null };
  }
  function overall() {
    var hs = live(), pts = [], i;
    for (i = 13; i >= 0; i--) { var dn = 0, tt = 0; hs.forEach(function (h) { var v = st(h, addD(T, -i)); if (v == null || (i === 0 && v !== 1)) return; tt++; if (v === 1) dn++; }); pts.push(tt ? dn / tt : null); }
    var ok = pts.filter(function (p) { return p != null; }); if (ok.length < 5) return null;
    var s = sv('svg', { width: 84, height: 22, viewBox: '0 0 84 22', role: 'img' }), path = '', pen = 0;
    pts.forEach(function (p, k) { if (p == null) { pen = 0; return; } path += (pen ? 'L' : 'M') + (k * 6 + 2) + ' ' + (20 - p * 18).toFixed(1) + ' '; pen = 1; });
    s.appendChild(sv('path', { d: path, fill: 'none', stroke: '#60a5fa', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
    var avg = Math.round(100 * ok.reduce(function (a, b) { return a + b; }, 0) / ok.length);
    s.setAttribute('aria-label', tr('منحنى التزامك آخر 14 يوم', 'Your 14-day adherence curve'));
    return { svg: s, pct: avg };
  }
  function miniCard(title, sp, extra) {
    var c = el('div', 'hm-cp-mc'); c.appendChild(el('b', '', title)); c.appendChild(sp.svg);
    c.appendChild(el('span', 'hm-cp-pc', (sp.pct != null ? '\u2066' + sp.pct + '%\u2069' : '') + (extra ? ' · ' + extra : ''))); return c;
  }

  /* ---------- أزرار المتابعة ---------- */
  var FU = {
    bd: [['بسّط الخطة دي', 'Simplify this plan'], ['إيه أصعب نقطة فيها؟', 'What is the hardest part?'], ['ابدأ بإيه النهارده؟', 'What do I start with today?']],
    an: [['اشرح السبب أكتر', 'Explain the cause more'], ['إيه الخطوة اللي بعدها؟', 'What is the next step?'], ['أي عادة أضعف عندي؟', 'Which habit is weakest?']],
    qt: [['إزاي أتعامل مع الرغبة؟', 'How do I handle the urge?'], ['اعمل لي خطة لو انتكست', 'Plan for a relapse'], ['إيه البدائل الصحية؟', 'What are healthy alternatives?']],
    pl: [['قلّلها لأقل مجهود', 'Make it minimal effort'], ['وزّعها على الأسبوع', 'Spread it across the week'], ['خليها أسهل', 'Make it easier']],
    z: [['اختصرها في 3 نقاط', 'Sum up in 3 points'], ['اعمل لي خطوة النهارده', 'Give me today’s step'], ['إيه اللي أبدأ بيه؟', 'Where do I start?']]
  };

  /* ---------- تزيين تبويب المدرب (idempotent) ---------- */
  function css() {
    if (document.getElementById('hm-cp-css')) return; var s = el('style'); s.id = 'hm-cp-css';
    s.textContent = '.hm-cp-act,.hm-cp-fu{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.hm-cp-act button,.hm-cp-fu button{min-height:36px;padding:4px 12px;border-radius:18px;border:1px solid var(--bd,rgba(148,163,184,.3));background:transparent;color:inherit;font:inherit;font-size:.82rem}'
      + '.hm-cp-fu button{border-color:var(--a1,#6366f1)}.hm-cp-mic,.hm-cp-stop{min-width:44px;min-height:44px;border-radius:50%;border:1px solid var(--bd,rgba(148,163,184,.3));background:transparent;color:inherit;font-size:1.1rem}'
      + '.hm-cp-stop{background:#ef4444;color:#fff;border-color:#ef4444}.hm-cp-mc{display:flex;align-items:center;gap:10px;margin-top:8px;padding:8px 10px;border-radius:12px;background:rgba(148,163,184,.12);direction:ltr}.hm-cp-mc b{font-size:.82rem;max-width:44%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.hm-cp-pc{font-size:.82rem;opacity:.85}'
      + '#hm-cp-row{display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin:6px 0}#hm-cp-row .lb{font-size:.82rem;opacity:.8;margin-inline-end:4px}#hm-cp-row button{min-height:36px;padding:4px 12px;border-radius:18px;border:1px solid var(--bd,rgba(148,163,184,.3));background:transparent;color:inherit;font:inherit;font-size:.85rem}#hm-cp-row button.on{background:var(--a1,#6366f1);border-color:var(--a1,#6366f1);color:#fff}'
      + '.hm-cp-det{font-size:.75rem;opacity:.75;margin-top:6px}#hm-tn{margin:10px 0;padding:12px;border-radius:16px;border:1px solid rgba(251,146,60,.5);background:rgba(251,146,60,.1)}#hm-tn .r{margin-top:8px}#hm-tn .r button{min-height:36px;padding:4px 12px;border-radius:18px;border:1px solid var(--bd,rgba(148,163,184,.4));background:transparent;color:inherit;font:inherit;font-size:.82rem;margin-inline-end:6px}';
    document.head.appendChild(s);
  }
  function persRow() {
    var ctx = document.getElementById('hm-co-ctx'); if (!ctx || document.getElementById('hm-cp-row')) return;
    var r = el('div'); r.id = 'hm-cp-row'; r.setAttribute('role', 'group'); r.setAttribute('aria-label', tr('أسلوب المدرب', 'Coach style'));
    r.appendChild(el('span', 'lb', pers() ? tr('أسلوب المدرب:', 'Coach style:') : tr('اختار أسلوب مدربك 👇', 'Pick your coach style 👇')));
    PERS.forEach(function (p) { var b = btn(p[1] + ' ' + tr(p[2], p[3]), "hmCoPers('" + p[0] + "')", null, pers() === p[0] ? 'on' : ''); b.setAttribute('aria-pressed', pers() === p[0] ? 'true' : 'false'); r.appendChild(b); });
    ctx.after(r);
  }
  function composer() {
    var cmp = document.querySelector('#v .cmp'), snd = cmp && cmp.querySelector('.snd'); if (!snd) return;
    if (!document.getElementById('hm-cp-mic')) { var m = btn('🎙️', 'hmCoMic()', tr('تحدّث للمدرب', 'Talk to the coach'), 'hm-cp-mic'); m.id = 'hm-cp-mic'; snd.before(m); }
    if (ST.on) { snd.textContent = '■'; snd.classList.add('hm-cp-stop'); snd.setAttribute('aria-label', tr('إيقاف الرد', 'Stop reply')); snd.setAttribute('data-hm-click', 'hmCoStop()'); }
  }
  function msgs() {
    var cl = document.getElementById('cl'); if (!cl || !(S.chat || []).length) return;
    var nodes = [].slice.call(cl.children).filter(function (c) { return c.classList && c.classList.contains('msg') && c.id !== 'tb'; });
    var hs = live(), lastI = (S.chat || []).length - 1;
    nodes.forEach(function (n, i) {
      var m = S.chat[i]; if (!m || m.r !== 'a' || n.querySelector('.hm-cp-act')) return;
      var txt = String(m.c || ''), hit = hs.filter(function (h) { var x = nm(h); return x && x.length > 2 && txt.indexOf(x) > -1; }).slice(0, 2);
      if (hit.length) hit.forEach(function (h) { var sp = spark(h), c; try { c = cur(h); } catch (e) { c = 0; } n.appendChild(miniCard(nm(h), sp, c >= 2 ? '🔥' + c : '')); });
      else if (/التزام|أدائك|اداءك|الأسبوع|adherence|performance|this week/i.test(txt)) { var o = overall(); if (o) n.appendChild(miniCard(tr('التزامك', 'Adherence'), o, '')); }
      var a = el('div', 'hm-cp-act'); a.appendChild(btn('📋 ' + tr('نسخ', 'Copy'), 'hmCoCopy(' + i + ')'));
      if (i === lastI && S.chat[i - 1] && S.chat[i - 1].r === 'u' && !ST.on) a.appendChild(btn('🔁 ' + tr('إعادة', 'Retry'), 'hmCoRegen(' + i + ')'));
      n.appendChild(a);
      if (m.off && m.err) { var d = el('details', 'hm-cp-det'); d.appendChild(el('summary', '', tr('تفاصيل تقنية', 'Technical details'))); d.appendChild(el('div', '', m.err)); n.appendChild(d); }
      if (i === lastI && !ST.on) {
        var set = FU[m.sp] || FU.z, f = el('div', 'hm-cp-fu');
        set.slice(0, 3).forEach(function (q) { f.appendChild(btn(tr(q[0], q[1]), 'ask3(this.textContent)')); });
        n.appendChild(f);
      }
    });
  }
  function deco() {
    if (typeof tab === 'undefined' || tab !== 'coach') return;
    css(); persRow(); composer(); msgs();
  }
  function sched() { setTimeout(function () { try { deco(); } catch (e) { } }, 90); setTimeout(function () { try { deco(); } catch (e) { } }, 650); }

  /* ---------- كارت «الليلة» على شاشة اليوم ---------- */
  function hour() { return typeof window.__hmTnHour === 'number' ? window.__hmTnHour : new Date().getHours(); }
  function tonight() {
    if (hour() < 17 || (S.set || {}).tnOff === T) return [];
    var out = []; live().forEach(function (h) {
      var cls; try { cls = dayCls(h, T); } catch (e) { return; } if (cls !== 'pend') return;
      var c = 0; try { c = cur(h); } catch (e) { } if (c >= 3) out.push({ h: h, c: c });
    });
    return out.sort(function (a, b) { return b.c - a.c; }).slice(0, 2);
  }
  function line(x) {
    var n = nm(x.h), c = x.c, m = minOf(x.h), P = pers() || 'warm', late = hour() >= 21;
    var s = P === 'firm' ? tr('«' + n + '»: ' + c + ' يوم ماشي — ما تقطعش السلسلة، اعملها دلوقتي.', '“' + n + '”: ' + c + ' days running — don’t break it, do it now.')
      : P === 'calm' ? tr('لسه فيه وقت لـ«' + n + '» (' + c + ' يوم). حتى الصغيرة كفاية.', 'There is still time for “' + n + '” (' + c + ' days). Even a small version counts.')
        : tr('سلسلة «' + n + '» (' + c + ' يوم) بتستناك ' + (late ? 'الليلة' : 'النهارده') + ' 💛 خطوة صغيرة وتحافظ عليها.', '“' + n + '” (' + c + '-day streak) is waiting ' + (late ? 'tonight' : 'today') + ' 💛 one small step keeps it.');
    return m ? s + ' ' + tr('نسخة صغيرة: ', 'Small version: ') + m : s;
  }
  window.hmTnGo = function (id) {
    var c = document.querySelector('#td-list > .td-card[data-id="' + String(id).replace(/[^\w-]/g, '') + '"]');
    if (c) { try { c.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { c.scrollIntoView(); } c.style.outline = '2px solid #fb923c'; setTimeout(function () { c.style.outline = ''; }, 1800); }
  };
  window.hmTnAsk = function () {
    var l = tonight(); if (!l.length) return;
    var q = tr('سلاسلي في خطر الليلة: ', 'My streaks are at risk tonight: ') + l.map(function (x) { return nm(x.h) + ' (' + x.c + tr(' يوم', ' days') + ')'; }).join(tr('، ', ', ')) + tr('. اديني خطوة صغيرة لكل واحدة أقدر أعملها دلوقتي.', '. Give me one small step for each that I can do now.');
    window.hmGo && window.hmGo('coach'); setTimeout(function () { window.ask3(q); }, 250);
  };
  window.hmTnOff = function () { S.set = S.set || {}; S.set.tnOff = T; save(); var o = document.getElementById('hm-tn'); if (o) o.remove(); };
  function mountTonight() {
    var v = document.getElementById('v'); if (!v) return; var old = v.querySelector('#hm-tn'); if (old) old.remove();
    if (tab !== 'today' || typeof date !== 'undefined' && date !== T) return;
    var l = tonight(); if (!l.length) return; css();
    var c = el('section'); c.id = 'hm-tn'; c.setAttribute('role', 'region'); c.setAttribute('aria-label', tr('تنبيه السلسلة', 'Streak alert'));
    var h = el('b', '', '🔥 ' + tr('سلسلتك في خطر ' + (hour() >= 21 ? 'الليلة' : 'النهارده'), 'Your streak is at risk ' + (hour() >= 21 ? 'tonight' : 'today'))); c.appendChild(h);
    l.forEach(function (x) { var d = el('div', 'mut', line(x)); d.style.marginTop = '6px'; c.appendChild(d); });
    var r = el('div', 'r'); r.appendChild(btn('👀 ' + tr('روح للعادة', 'Go to habit'), "hmTnGo('" + String(l[0].h.id).replace(/[^\w-]/g, '') + "')"));
    r.appendChild(btn('🤖 ' + tr('اسأل المدرب', 'Ask coach'), 'hmTnAsk()')); r.appendChild(btn(tr('لاحقًا', 'Later'), 'hmTnOff()')); c.appendChild(r);
    var a = v.querySelector('#td-habits') || v.querySelector('#td-list') || v.querySelector('#td-sum');
    if (a) { if (a.id === 'td-sum') a.after(c); else a.before(c); }
  }

  var _r = render; render = function () { var r = _r.apply(this, arguments); try { if (tab === 'coach') sched(); else mountTonight(); } catch (e) { } return r; }; window.render = render;
  window.__hmCoachPro = { tonight: tonight, spark: spark, ST: ST, pers: pers };
})();
