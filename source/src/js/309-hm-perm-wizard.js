/* hm-perm-wizard: معالج أذونات مبسّط — خطوة واحدة في كل شاشة، بيكتشف لوحده إن الإذن اتفعّل ويكمّل للي بعده.
   بيستخدم نفس دوال الإفصاح الموجودة (hmSirenPerms / hmSirenAcc / hmBlkAcc ...) فمتطلبات Google Play بتفضل زي ما هي.
   لا بيغيّر أي بيانات عادات. نقطة الدخول: window.hmPermWizard('siren'|'block', {onDone}). */
(function () {
  'use strict';
  if (window.__hmPW) return; window.__hmPW = 1;
  var tr = function (a, b) { try { return window.__hmTr ? window.__hmTr(a, b) : a; } catch (e) { return a; } };
  var nat = function () { try { return !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform()); } catch (e) { return false; } };
  var plug = function (n) { try { var C = window.Capacitor; return (C.Plugins && C.Plugins[n]) || C.registerPlugin(n); } catch (e) { return null; } };
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function call(f) { try { if (typeof window[f] === 'function') window[f](); } catch (e) { } }

  /* ---- تعريف الخطوات: ok(status) بيقرر لوحده إن الإذن اتفعّل ---- */
  var KINDS = {
    siren: {
      title: ['إعداد سايرون', 'Set up Siren'],
      status: function () { var P = plug('Siren'); return P ? P.status() : Promise.reject(); },
      steps: [
        { id: 'perms', ico: '🎙️', t: ['اسمح بالمايك والاتصال', 'Allow microphone & calls'],
          why: ['عشان سايرون يسمعك ويتصل ويبعت رسائل بأمرك.', 'So Siren can hear you, call and text on your command.'],
          how: [['هتظهر رسائل من النظام', 'System prompts will appear'], ['اضغط «السماح» على كل واحدة', 'Tap “Allow” on each one']],
          btn: ['اسمح بالصلاحيات', 'Allow permissions'], act: 'hmSirenPerms',
          ok: function (s) { return !!(s.mic && s.call && s.sms && s.contacts && s.extra !== false); }, must: 1 },
        { id: 'overlay', ico: '🪟', t: ['العرض فوق التطبيقات', 'Display over other apps'],
          why: ['عشان الأوامر (فتح تطبيق أو أغنية) تشتغل والتطبيق مقفول.', 'So commands (open an app or a song) work while the app is closed.'],
          how: [['دوس على «Habit Mentality»', 'Tap “Habit Mentality”'], ['شغّل «السماح بالعرض فوق التطبيقات»', 'Turn on “Allow display over other apps”'], ['ارجع بزر الرجوع', 'Press Back to return']],
          btn: ['افتح الإعداد', 'Open setting'], act: 'hmSirenOverlay', ok: function (s) { return !!s.overlay; }, must: 1 },
        { id: 'acc', ico: '♿', t: ['خدمة الإتاحة', 'Accessibility service'],
          why: ['بتسمح لسايرون يضغط ويفتح ويتخطى الإعلانات بدالك.', 'Lets Siren tap, open things and skip ads for you.'],
          how: [['دوس على «سايرون» (أو Habit Mentality) تحت «التطبيقات المثبّتة»', 'Tap “Siren” (or Habit Mentality) under “Installed apps”'], ['شغّل المفتاح ووافق', 'Switch it on and confirm'], ['ارجع بزر الرجوع', 'Press Back to return']],
          btn: ['افتح الإعداد', 'Open setting'], act: 'hmSirenAcc', ok: function (s) { return !!(s.accessibility && s.accLive !== false); }, must: 1, restricted: 1 },
        { id: 'notif', ico: '🔔', t: ['الوصول للإشعارات (اختياري)', 'Notification access (optional)'],
          why: ['عشان سايرون يقرا رسايل واتساب ويرد عليها بصوتك.', 'So Siren can read and reply to WhatsApp messages by voice.'],
          how: [['فعّل «سايرون» من القائمة', 'Turn on “Siren” in the list']],
          btn: ['افتح الإعداد', 'Open setting'], act: 'hmSirenNotif', ok: function (s) { return !!s.notifAccess; } },
        { id: 'bat', ico: '🔋', t: ['استثناء البطارية (مهم)', 'Battery exemption (important)'],
          why: ['عشان النظام ما يقفلش سايرون في الخلفية.', 'So the system does not kill Siren in the background.'],
          how: [['اختار «Habit Mentality»', 'Choose “Habit Mentality”'], ['خليه «غير مقيّد / بدون قيود»', 'Set it to “Unrestricted”']],
          btn: ['افتح الإعداد', 'Open setting'], act: 'hmSirenBat', ok: function (s) { return !!s.battery; } }
      ]
    },
    block: {
      title: ['إعداد قفل التطبيقات', 'Set up app blocking'],
      status: function () { var P = plug('HabitBlock'); return P ? P.status() : Promise.reject(); },
      steps: [
        { id: 'acc', ico: '⛔', t: ['فعّل خدمة القفل', 'Turn on the blocking service'],
          why: ['عشان التطبيق يقدر يقفل انستجرام ويوتيوب وغيرهم لحد ما تخلّص عاداتك.', 'So the app can block Instagram, YouTube etc. until you finish your habits.'],
          how: [['دوس على «Habit Mentality» تحت «التطبيقات المثبّتة»', 'Tap “Habit Mentality” under “Installed apps”'], ['شغّل المفتاح ووافق', 'Switch it on and confirm'], ['ارجع بزر الرجوع', 'Press Back to return']],
          btn: ['افتح الإعداد', 'Open setting'], act: 'hmBlkAcc', ok: function (s) { return !!s.accessibility; }, must: 1, restricted: 1 },
        { id: 'apps', ico: '📱', t: ['اختار التطبيقات المقفولة', 'Pick the apps to block'],
          why: ['اختار التطبيقات اللي بتشتتك (مرة واحدة وتقدر تغيّرها بعدين).', 'Pick the apps that distract you (once; you can change it later).'],
          how: [['علّم على التطبيقات', 'Tick the apps'], ['اضغط «حفظ»', 'Tap “Save”']],
          btn: ['اختار التطبيقات', 'Choose apps'], act: 'hmBlkApps', local: 1,
          ok: function () { try { return ((S.set || {}).blp || []).length > 0; } catch (e) { return false; } }, must: 1 }
      ]
    }
  };

  var cur = null; /* الجلسة المفتوحة */

  function close() { if (!cur) return; try { clearInterval(cur.tm); document.removeEventListener('visibilitychange', cur.vis); } catch (e) { } try { cur.ov.remove(); } catch (e) { } var f = cur.onDone, fin = cur.finished; cur = null; if (fin && typeof f === 'function') { try { f(); } catch (e) { } } }

  function pick(s) { /* أول خطوة لسه ناقصة ومش متخطّية */
    var K = cur.K;
    for (var i = 0; i < K.steps.length; i++) { var p = K.steps[i]; if (!cur.skip[p.id] && !safeOk(p, s)) return i; }
    return -1;
  }
  function safeOk(p, s) { try { return !!p.ok(s || {}); } catch (e) { return false; } }

  function render(s) {
    if (!cur) return;
    var K = cur.K, ov = cur.ov, n = K.steps.length, i = pick(s), body = cur.body;
    body.replaceChildren();
    var doneN = K.steps.filter(function (p) { return safeOk(p, s); }).length;
    var dots = el('div', 'pw-dots'); dots.setAttribute('aria-hidden', 'true');
    K.steps.forEach(function (p, j) { var d = el('span', 'pw-dot' + (safeOk(p, s) ? ' ok' : (j === i ? ' cur' : ''))); dots.appendChild(d); });
    body.appendChild(dots);
    if (i < 0) { /* خلصنا */
      cur.finished = true;
      body.appendChild(el('div', 'pw-ico', '🎉'));
      body.appendChild(el('h2', 'pw-t', tr('كله جاهز!', 'All set!')));
      body.appendChild(el('div', 'pw-why', tr('اتفعّل ' + doneN + ' من ' + n + '. تقدر ترجع لأي خطوة بعدين من الإعدادات.', doneN + ' of ' + n + ' enabled. You can revisit any step later in Settings.')));
      var ok = el('button', 'pri pw-btn', tr('تمام', 'Done')); ok.type = 'button'; ok.onclick = close; body.appendChild(ok); try { ok.focus(); } catch (e) { }
      return;
    }
    var p = K.steps[i], needN = cur.tries[p.id] || 0;
    body.appendChild(el('div', 'pw-step', tr('الخطوة ' + (i + 1) + ' من ' + n, 'Step ' + (i + 1) + ' of ' + n)));
    body.appendChild(el('div', 'pw-ico', p.ico));
    body.appendChild(el('h2', 'pw-t', tr(p.t[0], p.t[1])));
    body.appendChild(el('div', 'pw-why', tr(p.why[0], p.why[1])));
    var ol = el('ol', 'pw-how'); p.how.forEach(function (h) { ol.appendChild(el('li', '', tr(h[0], h[1]))); }); body.appendChild(ol);
    var go = el('button', 'pri pw-btn', tr(p.btn[0], p.btn[1])); go.type = 'button';
    go.onclick = function () { cur.tries[p.id] = (cur.tries[p.id] || 0) + 1; call(p.act) };
    body.appendChild(go);
    if (p.restricted && needN >= 1) { /* رجع من غير ما يتفعّل: غالبًا «الإعدادات المقيّدة» */
      var h = el('div', 'pw-hint', tr('الزر رمادي أو بيرفض؟ ده من حماية أندرويد: افتح «إعدادات التطبيق» ← اضغط ⋮ فوق ← «السماح بالإعدادات المقيّدة»، وبعدها ارجع وجرّب تاني.', 'Switch greyed out? Android protection: open “App settings” → tap ⋮ → “Allow restricted settings”, then come back and retry.'));
      body.appendChild(h);
      var ai = el('button', 'sec pw-btn', tr('افتح إعدادات التطبيق', 'Open app settings')); ai.type = 'button';
      ai.onclick = function () { try { var B = plug('HabitBlock'); B && B.openAppInfo(); } catch (e) { } };
      body.appendChild(ai);
    }
    if (!p.must) { var sk = el('button', 'sec pw-btn', tr('تخطّي دلوقتي', 'Skip for now')); sk.type = 'button'; sk.onclick = function () { cur.skip[p.id] = 1; tick(); }; body.appendChild(sk); }
    var st = el('div', 'pw-st'); st.setAttribute('aria-live', 'polite'); st.textContent = tr('بنراقب تلقائي — أول ما تفعّله هتنتقل للخطوة اللي بعدها.', 'We check automatically — once enabled you move to the next step.'); body.appendChild(st);
  }

  function tick() {
    if (!cur) return;
    cur.K.status().then(function (s) { if (!cur) return; render(s); }).catch(function () {
      if (!cur) return; cur.body.replaceChildren(); cur.body.appendChild(el('div', 'pw-why', tr('⚠️ الميزة دي مش متاحة في النسخة الحالية — حدّث التطبيق.', '⚠️ This feature is not available in this build — please update the app.')));
      var b = el('button', 'sec pw-btn', tr('إغلاق', 'Close')); b.type = 'button'; b.onclick = close; cur.body.appendChild(b);
    });
  }

  function css() {
    if (document.getElementById('hm-pw-css')) return;
    var s = el('style'); s.id = 'hm-pw-css';
    s.textContent = '#hm-pw{position:fixed;inset:0;z-index:99990;background:var(--bg,#0f1115);color:var(--tx,#fff);display:flex;flex-direction:column;overflow:auto}' +
      '#hm-pw .pw-top{display:flex;justify-content:space-between;align-items:center;padding:12px 16px;font-weight:800}' +
      '#hm-pw .pw-x{min-width:44px;min-height:44px;border-radius:12px;border:0;background:transparent;color:inherit;font-size:22px;cursor:pointer}' +
      '#hm-pw .pw-b{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:8px 22px 28px;max-width:480px;width:100%;margin:0 auto;text-align:center}' +
      '#hm-pw *{box-sizing:border-box}#hm-pw .pw-ico{font-size:64px;line-height:1}#hm-pw .pw-t{margin:0;font-size:1.35rem;color:inherit;background:none;padding:0}#hm-pw .pw-t::before,#hm-pw .pw-t::after{content:none;display:none}' +
      '#hm-pw .pw-why{line-height:1.8;opacity:.9}#hm-pw .pw-step{opacity:.7;font-size:.9rem}' +
      '#hm-pw .pw-how{text-align:start;line-height:1.9;margin:0;padding-inline-start:22px;width:100%;background:var(--card,#1c1c24);border-radius:14px;padding-block:10px;padding-inline-end:14px}' +
      '#hm-pw .pw-btn{width:100%;min-height:52px;font-size:1.05rem;border-radius:14px}' +
      '#hm-pw .pw-hint{font-size:.9rem;line-height:1.7;padding:10px;border-radius:12px;border:1px dashed var(--bd,#8886);text-align:start}' +
      '#hm-pw .pw-st{font-size:.85rem;opacity:.65}' +
      '#hm-pw .pw-dots{display:flex;gap:8px}#hm-pw .pw-dot{width:10px;height:10px;border-radius:50%;background:#8885}#hm-pw .pw-dot.cur{background:#38bdf8;transform:scale(1.3)}#hm-pw .pw-dot.ok{background:#34d399}';
    document.head.appendChild(s);
  }

  function open(kind, opt) {
    var K = KINDS[kind]; if (!K) return;
    if (!nat()) { try { toast(tr('متاح في تطبيق الموبايل فقط', 'Available in the mobile app only')); } catch (e) { } return; }
    if (cur) close();
    css();
    var ov = el('div'); ov.id = 'hm-pw'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', tr(K.title[0], K.title[1]));
    var top = el('div', 'pw-top'); top.appendChild(el('span', '', '🧭 ' + tr(K.title[0], K.title[1])));
    var x = el('button', 'pw-x', '✕'); x.type = 'button'; x.setAttribute('aria-label', tr('إغلاق', 'Close')); x.onclick = close; top.appendChild(x);
    var body = el('div', 'pw-b'); ov.appendChild(top); ov.appendChild(body); document.body.appendChild(ov);
    cur = { K: K, ov: ov, body: body, skip: {}, tries: {}, onDone: opt && opt.onDone, finished: false };
    cur.vis = function () { if (!document.hidden && cur) tick(); };
    document.addEventListener('visibilitychange', cur.vis);
    cur.tm = setInterval(function () { if (!document.hidden) tick(); }, 1200);
    tick();
  }
  window.hmPermWizard = open;

  /* ---- ربط نقاط الدخول ---- */
  window.hmSirenSetup = function () { open('siren'); };
  var _tg = window.hmSirenToggle;
  if (typeof _tg === 'function') {
    var W = function () {
      var t = document.getElementById('sr-on');
      if (t && t.checked && nat()) {
        var P = plug('Siren'); if (!P) return _tg.apply(this, arguments);
        var self = this, a = arguments;
        P.status().then(function (r) {
          var ess = KINDS.siren.steps.every(function (p) { return !p.must || safeOk(p, r); });
          if (ess) return _tg.apply(self, a);
          t.checked = false;
          open('siren', { onDone: function () { var t2 = document.getElementById('sr-on'); if (t2) { t2.checked = true; _tg.call(window); } } });
        }).catch(function () { _tg.apply(self, a); });
      } else _tg.apply(this, arguments);
    };
    window.hmSirenToggle = W;
    /* بنتحمّل قبل 310-hm-pro عشان بوابة الاشتراك تفضل برّه ومفيش معالج قبل الـpaywall */
  }
  var _bs = window.hmBlkSet;
  if (typeof _bs === 'function') {
    window.hmBlkSet = function (k, v) {
      var r = _bs.apply(this, arguments);
      if (k === 'blk' && v === true && nat()) { var P = plug('HabitBlock'); if (P) P.status().then(function (s) { if (!s.accessibility) open('block'); }).catch(function () { }); }
      return r;
    };
  }
})();
