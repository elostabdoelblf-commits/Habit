/* سايرون: واجهة إعدادات المساعد الصوتي «هاي سايرون» (الاستماع والتنفيذ نفسهم في كود الأندرويد).
   الإعدادات > متقدم: تفعيل الاستماع، الصلاحيات، خدمة الإتاحة، تجربة أمر نصي. */
(function () {
  'use strict';
  function frag(h) { var d = new DOMParser().parseFromString('<body>' + h + '</body>', 'text/html'), f = document.createDocumentFragment(); while (d.body.firstChild) f.appendChild(document.adoptNode(d.body.firstChild)); return f; }
  var nat = function () { try { return !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform()); } catch (e) { return false; } };
  var plug = function () { try { var C = window.Capacitor; return (C.Plugins && C.Plugins.Siren) || C.registerPlugin('Siren'); } catch (e) { return null; } };
  var say = function (m) { try { toast(m); } catch (e) { } };
  var st = null;

  function refresh() {
    var P = nat() && plug(); if (!P) return Promise.resolve(null);
    return P.status().then(function (r) { st = r; try { return P.lexGet().then(function (x) { try { st.lexN = Object.keys(JSON.parse(x.lex || '{}')).length; } catch (e) { } paint(); return r; }); } catch (e) { paint(); return r; } }).catch(function () { return null; });
  }
  function diagTxt(s) {
    if (!s.running) return 'سايرون واقف — فعّله من الزر فوق';
    if (!s.diag) return 'لسه ما بدأش الاستماع…';
    return 'آخر حالة: ' + s.diag + (s.diagAge >= 0 ? ' (من ' + s.diagAge + ' ث)' : '');
  }
  setInterval(function () {
    var el = document.getElementById('sr-diag'), P = el && !document.hidden && nat() && plug(); if (!P) return;
    P.status().then(function (r) { st = r; el.textContent = diagTxt(r); }).catch(function () { });
  }, 3000);
  function row(ok, label, btn) {
    return '<div style="display:flex;align-items:center;gap:8px;margin:6px 0"><span aria-hidden="true">' + (ok ? '✅' : '⚠️') + '</span><span style="flex:1">' + label + '</span>' + (ok || !btn ? '' : '<button class="sec" data-hm-click="' + btn + '()">فعّل</button>') + '</div>';
  }
  function paint() {
    var c = document.getElementById('hm-siren'); if (!c) return;
    var box = c.querySelector('.sr-st'); if (!box) return;
    var s = st || {};
    var pp = document.getElementById('sr-phst'); if (pp) pp.textContent = s.phraseSet ? '✅ محفوظة' : 'غير محفوظة';
    var pa = document.getElementById('sr-ph-all'); if (pa && !pa.dataset.t) { pa.checked = !!s.phraseAll; pa.dataset.t = '1'; }
    var bo = document.getElementById('sr-br-on'); if (bo && !bo.dataset.t) { bo.checked = !!s.briefOn; var bt = document.getElementById('sr-br-t'); if (bt && s.briefH != null) bt.value = String(s.briefH).padStart(2, '0') + ':' + String(s.briefM || 0).padStart(2, '0'); bo.dataset.t = '1'; }
    var ps = document.getElementById('sr-pinst'); if (ps) ps.textContent = s.pinSaved ? (s.patSaved ? '✅ محفوظ: نمط (مش PIN)' : '✅ محفوظ: PIN (مش نمط)') : 'غير محفوظ';
    var items = [
      { ok: s.mic && s.call && s.sms && s.contacts && s.extra !== false, f: 'hmSirenPerms', t: 'الصلاحيات' },
      { ok: s.overlay, f: 'hmSirenOverlay', t: 'العرض فوق التطبيقات' },
      { ok: s.accessibility && s.accLive !== false, f: 'hmSirenAcc', t: 'خدمة الإتاحة' },
      { ok: s.notifAccess, f: 'hmSirenNotif', t: 'الوصول للإشعارات' },
      { ok: s.battery, f: 'hmSirenBat', t: 'استثناء البطارية' }
    ], okN = items.filter(function (x) { return x.ok; }).length, nxt = items.filter(function (x) { return !x.ok; })[0];
    var setup = '<div style="margin:6px 0 10px;padding:10px;border-radius:12px;border:1px solid var(--bd,#8886);line-height:1.8">' + (nxt ?
      '⚡ جاهز <b>' + okN + '</b> من ' + items.length + ' — الخطوة الجاية: <b>' + nxt.t + '</b><div style="margin-top:6px"><button class="pri" data-hm-click="hmSirenSetup()">▶ كمّل الإعداد</button></div>' :
      '✅ الإعدادات الأساسية كلها جاهزة (' + okN + '/' + items.length + ')') + '</div>';
    var h = setup + row(s.mic && s.call && s.sms && s.contacts && s.extra !== false, 'الصلاحيات (ميكروفون، اتصال، رسائل، جهات اتصال، تقويم، مكالمات ورسائل واردة)', 'hmSirenPerms') +
      row(s.overlay, 'العرض فوق التطبيقات — لازم عشان الأوامر تتنفذ والتطبيق مقفول', 'hmSirenOverlay') +
      row(s.accessibility && s.accLive !== false, (s.accessibility && s.accLive === false) ? 'خدمة الإتاحة مفعّلة لكن النظام مش مشغّلها — اقفلها وافتحها تاني (وفعّل «السماح بالإعدادات المقيّدة» من معلومات التطبيق لو رمادية)' : 'خدمة الإتاحة «سايرون» — للضغط والتمرير والرجوع في التطبيقات التانية', 'hmSirenAcc') +
      row(s.notifAccess, 'الوصول للإشعارات — عشان أقرا رسايل واتساب وأرد عليها بالصوت من غير ما أفتح التطبيق (مثلًا: «رد على أحمد واتساب تمام»)', 'hmSirenNotif') +
      '<div style="margin:8px 0;padding:8px;border:1px dashed var(--bd,#8886);border-radius:10px"><div style="line-height:1.7">📱 ظبط الخلفية لموبايلك (' + oemName(s.oem) + '): ' + oemTip(s.oem) + '</div><button class="sec" data-hm-click="hmSirenOem()" style="margin-top:6px">افتح الإعداد</button></div>' +
      '<div style="margin:8px 0;padding:8px;border:1px dashed var(--bd,#8886);border-radius:10px"><label style="display:flex;gap:6px;align-items:center"><input id="sr-br-on" type="checkbox"> ☀️ ملخص الصبح: سايرون يقولك عادات يومك (إشعار + صوت لو شغّال)</label><div style="display:flex;gap:8px;align-items:center;margin-top:6px"><input id="sr-br-t" type="time" value="08:00" style="max-width:130px"><button class="sec" data-hm-click="hmSirenBrief()">💾 حفظ</button></div></div>' +
      '<div id="sr-diag" class="mut" style="margin:6px 0;min-height:1.3em">' + diagTxt(s) + '</div>' +
      row(s.battery, 'استثناء من توفير البطارية — عشان النظام ما يقفلوش', 'hmSirenBat') +
      row(s.vosk, 'تعرّف بدون إنترنت (نموذج عربي ~150 ميجا) — بيشتغل تلقائي لما النت يقطع', 'hmSirenDl') +
      (s.vosk ? '<div style="margin:4px 0 8px"><button class="sec" data-hm-click="hmSirenRmVosk()">🗑️ حذف نموذج الأوفلاين</button></div>' : '') +
      '<div id="sr-dl" class="mut" style="min-height:1.2em"></div>';
    var m = {}; try { m = window.__hmSirenBrain ? window.__hmSirenBrain.mem() : {}; } catch (e) { }
    var lx = document.getElementById('sr-learn');
    if (lx) lx.textContent = '🧠 تعلّم ' + ((m.facts || []).length) + ' معلومة عنك و' + ((m.lex || []).length) + ' عبارة من لهجتك' + (st && st.lexN ? ' (+' + st.lexN + ' مباشرة)' : '');
    box.replaceChildren(frag(h));
    var t = c.querySelector('#sr-on'); if (t) t.checked = !!(s.running);
  }
  function startNow() {
    var P = plug();
    return P.start({ visible: !document.hidden }).then(function () { S.set.siren = true; save(); return refresh(); });
  }
  window.hmSirenToggle = function () {
    var t = document.getElementById('sr-on'), P = nat() && plug();
    if (!P) { say('سايرون متاح في تطبيق الأندرويد فقط'); if (t) t.checked = false; return; }
    if (t && t.checked) {
      P.status().then(function (r) {
        if (!r.mic) { P.perms(); say('اسمح بالصلاحيات وبعدها فعّل سايرون تاني'); if (t) t.checked = false; return; }
        if (!(r.call && r.sms && r.contacts && r.extra !== false)) { try { P.perms(); } catch (e) { } }
        startNow().then(function () {
          say('🎙️ سايرون شغّال — قول «هاي سايرون» والتطبيق مقفول');
          if (r.overlay === false) { say('⚠️ فعّل «العرض فوق التطبيقات» عشان الأوامر (فتح تطبيق/أغنية) تتنفذ والتطبيق مقفول'); setTimeout(function () { try { P.openOverlay(); } catch (e) { } }, 1800); }
        }).catch(function () { say('تعذر التشغيل'); t.checked = false; });
      });
    } else {
      P.stop().then(function () { S.set.siren = false; save(); setTimeout(refresh, 300); say('سايرون اتوقف'); });
    }
  };
  window.hmSirenDl = function () {
    var P = plug(); if (!P) return;
    var o = document.getElementById('sr-dl'); if (o) o.textContent = '⏳ بدأ التنزيل… خليك على واي فاي';
    try { P.addListener('sirenDl', function (e) { var d = document.getElementById('sr-dl'); if (d) d.textContent = '⏬ ' + (e.pct || 0) + '%'; }); } catch (e) { }
    P.voskDownload().then(function () { say('✅ نموذج الأوفلاين جاهز'); refresh(); }).catch(function (e) { var d = document.getElementById('sr-dl'); if (d) d.textContent = '❌ فشل التنزيل: ' + String((e && e.message) || e).slice(0, 80); });
  };
  window.hmSirenRmVosk = function () { var P = plug(); P && P.voskRemove().then(function () { refresh(); say('اتحذف'); }); };
  function voices() {
    var P = nat() && plug(), sel = document.getElementById('sr-voice'); if (!P || !sel || sel.dataset.ld) return;
    sel.dataset.ld = '1';
    P.voices().then(function (r) {
      if (!(r.voices || []).length) { var o0 = sel.options[0]; if (o0) o0.textContent = '🎙️ صوت رجالي (مفيش صوت عربي رجالي مثبّت — نزّله من إعدادات «تحويل النص إلى كلام»)'; }
      (r.voices || []).forEach(function (v) { var o = document.createElement('option'); o.value = v.name; o.textContent = (v.male ? '♂ ' : '') + v.name + ' (' + v.locale + ')'; sel.appendChild(o); });
      sel.value = r.current || '';
    }).catch(function () { });
  }
  window.hmSirenVoicePick = function () { var P = plug(), sel = document.getElementById('sr-voice'); if (P && sel) P.setVoice({ name: sel.value }).then(function () { return P.preview({ name: sel.value }); }); };
  window.hmSirenVoiceTest = function () { var P = plug(), sel = document.getElementById('sr-voice'); if (P) P.preview({ name: sel ? sel.value : '' }); };
  window.hmSirenPinSave = function () {
    var P = plug(), el = document.getElementById('sr-pin'); if (!P || !el) return;
    var v = String(el.value || '');
    if (!/^\d{4,8}$/.test(v)) { say('اكتب PIN من ٤ لـ ٨ أرقام'); return; }
    if (!window.confirm('حفظ الـ PIN يخلّي سايرون يفتح قفل موبايلك بأمر صوتي من أي حد. متأكد؟')) return;
    P.setPin({ pin: v }).then(function () { el.value = ''; say('تم حفظ الـ PIN مشفّرًا'); refresh(); }).catch(function () { say('تعذّر حفظ الـ PIN'); });
  };
  var padOn = false, padSeq = [], padT = 0;
  var PADMID = { 13: 2, 31: 2, 46: 5, 64: 5, 79: 8, 97: 8, 17: 4, 71: 4, 28: 5, 82: 5, 39: 6, 93: 6, 19: 5, 91: 5, 37: 5, 73: 5 };
  function padEl() { return document.getElementById('sr-pad'); }
  function padC(n, r) { var c = (n - 1) % 3, w = Math.floor((n - 1) / 3); return { x: r.width * (1 / 6 + c / 3), y: r.height * (1 / 6 + w / 3) }; }
  function padMsg(t, bad) { var m = document.getElementById('sr-pad-msg'); if (m) { m.textContent = t; m.style.color = bad ? 'var(--bad,#ef6f87)' : ''; } }
  function padPaint(fx, fy) {
    var pd = padEl(); if (!pd) return; var r = pd.getBoundingClientRect(), sv = document.getElementById('sr-pad-svg'); if (!sv) return;
    var NS = 'http://www.w3.org/2000/svg', pts = padSeq.map(function (n) { var c = padC(n, r); return c.x + ',' + c.y; });
    function mk(tag, at) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); return e; }
    while (sv.firstChild) sv.removeChild(sv.firstChild);
    if (pts.length > 1) sv.appendChild(mk('polyline', { points: pts.join(' '), fill: 'none', stroke: 'var(--ac,#3cc2bd)', 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: '.85' }));
    if (padOn && padSeq.length && fx !== undefined) { var l = padC(padSeq[padSeq.length - 1], r); sv.appendChild(mk('line', { x1: l.x, y1: l.y, x2: fx, y2: fy, stroke: 'var(--ac,#3cc2bd)', 'stroke-width': 5, 'stroke-linecap': 'round', opacity: '.45' })); }
    sv.setAttribute('viewBox', '0 0 ' + r.width + ' ' + r.height);
    var cells = pd.querySelectorAll('span[data-n]');
    for (var i = 0; i < cells.length; i++) {
      var on = padSeq.indexOf(+cells[i].getAttribute('data-n')) >= 0, b = cells[i].firstChild, d = cells[i].lastChild;
      b.style.opacity = on ? '.25' : '0'; b.style.transform = on ? 'scale(1)' : 'scale(.4)';
      d.style.background = on ? 'var(--ac,#3cc2bd)' : 'var(--mut,#8aa0a8)'; d.style.transform = on ? 'scale(1.3)' : 'scale(1)';
    }
    var el = document.getElementById('sr-pat'); if (el) el.value = padSeq.join('');
  }
  function padHit(e) {
    var pd = padEl(); if (!pd) return; var r = pd.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    for (var n = 1; n <= 9; n++) {
      var c = padC(n, r);
      if (Math.hypot(c.x - x, c.y - y) <= r.width * 0.12 && padSeq.indexOf(n) < 0) {
        if (padSeq.length) { var mid = PADMID[padSeq[padSeq.length - 1] * 10 + n]; if (mid && padSeq.indexOf(mid) < 0) padSeq.push(mid); }
        padSeq.push(n); try { if (navigator.vibrate) navigator.vibrate(8); } catch (z) { }
        padMsg(padSeq.length + ' نقاط'); break;
      }
    }
    padPaint(x, y);
  }
  document.addEventListener('pointerdown', function (e) { var pd = e.target && e.target.closest && e.target.closest('#sr-pad'); if (pd) { window.hmSirenPatReset(); padOn = true; try { pd.setPointerCapture(e.pointerId); } catch (x) { } padHit(e); e.preventDefault(); } });
  document.addEventListener('touchmove', function (e) { if (padOn) e.preventDefault(); }, { passive: false });
  document.addEventListener('pointercancel', function () { if (padOn) { padOn = false; padPaint(); } });
  document.addEventListener('pointermove', function (e) { if (padOn) padHit(e); });
  document.addEventListener('pointerup', function () {
    if (!padOn) return; padOn = false; padPaint();
    if (padSeq.length && padSeq.length < 4) { padMsg('لازم ٤ نقاط على الأقل، جرّب تاني', true); var pd = padEl(); if (pd && pd.animate) pd.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(0)' }], { duration: 260 }); clearTimeout(padT); padT = setTimeout(function () { window.hmSirenPatReset(); }, 900); }
    else if (padSeq.length) padMsg('✓ ' + padSeq.length + ' نقاط — اضغط «حفظ النمط»');
  });
  window.hmSirenPatReset = function () {
    clearTimeout(padT); padSeq = []; padOn = padOn && false;
    padMsg('ارسم النمط بصباعك من غير ما ترفعه'); padPaint();
  };
  window.hmSirenPatSave = function () {
    var P = plug(), el = document.getElementById('sr-pat'); if (!P || !el) return;
    var v = String(el.value || '').replace(/[^1-9]/g, '');
    if (v.length < 4 || new Set(v.split('')).size !== v.length) { say('النمط لازم يمرّ على ٤ نقط على الأقل — ارسمه بصباعك من غير ما ترفعه (اللي اتسجّل: ' + (v || 'ولا نقطة') + ')'); return; }
    if (!window.confirm('حفظ النمط يخلّي سايرون يحاول يرسمه على شاشة القفل بأمر صوتي. متأكد؟')) return;
    P.setPattern({ pattern: v }).then(function () { el.value = ''; window.hmSirenPatReset(); say('تم حفظ النمط مشفّرًا'); refresh(); }).catch(function () { say('تعذّر حفظ النمط'); });
  };
  window.hmSirenPhSave = function () {
    var P = plug(), el = document.getElementById('sr-ph'), al = document.getElementById('sr-ph-all'); if (!P || !el) return;
    var v = String(el.value || '').trim();
    if (v.length < 4 || v.split(/\s+/).length > 5) { say('اكتب كلمة أو جملة من ٤ حروف على الأقل وحد أقصى ٥ كلمات'); return; }
    P.setPhrase({ phrase: v, all: !!(al && al.checked) }).then(function () { el.value = ''; say('تم حفظ كلمة السر — جرّبها بصوتك'); refresh(); }).catch(function () { say('تعذّر حفظ الكلمة'); });
  };
  window.hmSirenPhClear = function () {
    var P = plug(); if (!P) return;
    P.clearPhrase().then(function () { say('تم مسح كلمة السر'); refresh(); }).catch(function () { });
  };
  window.hmSirenPinClear = function () {
    var P = plug(); if (!P) return;
    P.clearPin().then(function () { say('تم مسح الـ PIN'); refresh(); }).catch(function () { });
  };
  window.hmSirenPerms = function () { var P = plug(); P && P.perms().then(function () { setTimeout(refresh, 1500); }); };
  function oemName(o) { o = String(o || ''); return /xiaomi|redmi|poco/.test(o) ? 'شاومي' : /oppo/.test(o) ? 'أوبو' : /realme/.test(o) ? 'ريلمي' : /oneplus/.test(o) ? 'ون بلس' : /vivo|iqoo/.test(o) ? 'فيفو' : /huawei/.test(o) ? 'هواوي' : /honor/.test(o) ? 'هونر' : /samsung/.test(o) ? 'سامسونج' : /tecno|infinix|itel/.test(o) ? 'تكنو/إنفينكس' : o.trim() || 'موبايلك'; }
  function oemTip(o) {
    o = String(o || '');
    if (/xiaomi|redmi|poco/.test(o)) return 'الأمان ← الأذونات ← التشغيل التلقائي (Autostart): فعّل Habit Mentality، وفي البطارية اختار «بدون قيود».';
    if (/oppo|realme|oneplus/.test(o)) return 'فعّل «التشغيل التلقائي» والسماح بالنشاط في الخلفية للتطبيق، وفي البطارية «السماح بالنشاط في الخلفية»، وثبّت التطبيق في المهام الأخيرة (قفل).';
    if (/vivo|iqoo/.test(o)) return 'التشغيل التلقائي: فعّل التطبيق، وفي البطارية فعّل «السماح بالنشاط في الخلفية».';
    if (/huawei|honor/.test(o)) return 'إدارة التطبيقات ← تشغيل التطبيق: اختار «إدارة يدوية» وفعّل التشغيل الذاتي والثانوي والنشاط في الخلفية.';
    if (/samsung/.test(o)) return 'البطارية ← حدود الاستخدام في الخلفية: شيل التطبيق من «التطبيقات النائمة» و«النائمة بعمق».';
    if (/tecno|infinix|itel/.test(o)) return 'مدير الهاتف ← التشغيل التلقائي: فعّل التطبيق، وفي البطارية «بدون قيود».';
    return 'الإعدادات ← التطبيقات ← Habit Mentality ← البطارية ← بدون قيود، وفعّل التشغيل في الخلفية.';
  }
  window.hmSirenOem = function () { var P = plug(); P && P.openOem(); say('فعّل التطبيق من القائمة اللي اتفتحت'); };
  window.hmSirenBrief = function () {
    var P = plug(), on = document.getElementById('sr-br-on'), t = document.getElementById('sr-br-t'); if (!P || !on || !t) return;
    var hm = String(t.value || '08:00').split(':');
    P.briefCfg({ on: !!on.checked, h: +hm[0] || 0, m: +hm[1] || 0 }).then(function () { briefPush(); say(on.checked ? 'تمام، هقولك ملخص يومك الساعة ' + t.value : 'اتقفل ملخص الصبح'); });
  };
  function ymd(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function dueOf(d) {
    return (S.habits || []).filter(function (h) { var v = ver(h, d), f = v.freq || {}; return !(h.ar || h.arch || h.archived) && d >= h.created && !(h.en && d > h.en) && !excl(h, d) && !(window.__plHide && window.__plHide(h, d)) && f.t !== 'week' && f.t !== 'month' && !(f.t === 'days' && !(f.days || []).includes(wIdx(d))); });
  }
  function briefPush() {
    try {
      var P = nat() && plug(); if (!P) return;
      var o = {}, base = new Date(T + 'T12:00');
      for (var i = 0; i < 3; i++) {
        var dd = new Date(base.getTime()); dd.setDate(dd.getDate() + i); var k = ymd(dd), due = dueOf(k);
        var pend = i === 0 ? due.filter(function (h) { return !((lg(k, h.id) || {}).l > 0); }) : due;
        o[k] = due.length ? (i === 0 && !pend.length ? 'خلّصت كل عادات اليوم، ممتاز.' : 'عندك ' + pend.length + ' ' + (pend.length > 10 ? 'عادة' : 'عادات') + ' النهاردة: ' + pend.slice(0, 5).map(function (h) { return h.name; }).join('، ') + (pend.length > 5 ? ' وغيرهم' : '') + '.') : 'مفيش عادات مجدولة النهاردة.';
        if (i === 0 && due.length && window.__hmSirenBriefX) { try { var bx = window.__hmSirenBriefX(k); if (bx) o[k] += ' ' + bx; } catch (e) { } }
      }
      P.setBrief({ days: JSON.stringify(o) });
    } catch (e) { }
  }
  window.__hmSirenBriefPush = briefPush;
  setInterval(function () { if (!document.hidden) briefPush(); }, 300000);
  setTimeout(briefPush, 8000);
  window.hmSirenNotif = function () { var P = plug(); P && P.openNotifAccess(); say('فعّل «سايرون» من قائمة الوصول للإشعارات'); };
  function lines(id, arr) {
    var el = document.getElementById(id); if (!el) return;
    while (el.firstChild) el.removeChild(el.firstChild);
    arr.forEach(function (x) { var d = document.createElement('div'); d.textContent = x.t; if (x.run) { var b = document.createElement('button'); b.className = 'sec'; b.textContent = '↻'; b.style.marginInlineStart = '8px'; b.addEventListener('click', function () { var P = plug(); P && P.run({ text: x.run }).then(function (r) { say(r && r.handled ? (r.reply || 'تم') : 'ما اتنفذش'); }); }); d.appendChild(b); } el.appendChild(d); });
  }
  window.hmSirenTest = async function () {
    var P = plug(); if (!P) { lines('sr-test', [{ t: 'متاح على الموبايل بس' }]); return; }
    lines('sr-test', [{ t: '⏳ بجرّب…' }]);
    var s = {}; try { s = await P.status(); } catch (e) { }
    var out = [];
    function add(ok, okT, badT) { out.push({ t: (ok ? '✅ ' : '❌ ') + (ok ? okT : badT) }); }
    add(s.running, 'سايرون شغّال', 'سايرون واقف — فعّله من الزر فوق');
    add(s.mic, 'الميكروفون', 'إذن الميكروفون ناقص');
    add(s.call, 'الاتصال', 'إذن الاتصال ناقص');
    add(s.sms, 'الرسائل SMS', 'إذن الرسائل ناقص');
    add(s.contacts, 'جهات الاتصال', 'إذن جهات الاتصال ناقص');
    add(s.accessibility && s.accLive !== false, 'خدمة الإتاحة شغّالة', 'خدمة الإتاحة مش شغّالة (اقفلها وافتحها)');
    add(s.overlay, 'العرض فوق التطبيقات', 'العرض فوق التطبيقات مش مفعّل');
    add(s.battery !== false, 'استثناء البطارية', 'البطارية بتقفل سايرون — فعّل الاستثناء');
    add(s.notifAccess, 'الوصول للإشعارات (واتساب)', 'الوصول للإشعارات مش مفعّل (اختياري)');
    add(s.vosk, 'نموذج الأوفلاين', 'نموذج الأوفلاين مش منزّل (اختياري)');
    var probes = [['الساعه كام', 'الوقت'], ['البطاريه كام', 'البطارية']];
    for (var i = 0; i < probes.length; i++) {
      var ok = false; try { var r = await P.run({ text: probes[i][0] }); ok = !!(r && r.handled && r.reply); } catch (e) { }
      add(ok, 'أمر ' + probes[i][1] + ' شغّال', 'أمر ' + probes[i][1] + ' ما رجّعش رد');
    }
    var bad = out.filter(function (x) { return x.t.charAt(0) === '❌'; }).length;
    out.push({ t: bad ? ('⚠️ فيه ' + bad + ' حاجة محتاجة تظبيط (اللي بعلامة ❌)') : '🎉 كل حاجة جاهزة' });
    lines('sr-test', out);
  };
  window.hmSirenLog = async function () {
    var P = plug(); if (!P) return;
    var arr = []; try { var r = await P.cmdLog(); arr = JSON.parse(r.log || '[]'); } catch (e) { }
    if (!arr.length) { lines('sr-log', [{ t: 'مفيش أوامر لسه' }]); return; }
    lines('sr-log', arr.slice().reverse().slice(0, 15).map(function (x) {
      var bad = /ما قدرت|مقدرش|ما لقيت|لم |تعذر|فشل|مش متاح|محتاج|ما ينفعش|انتهت المهلة/.test(x.a || '');
      return { t: (bad ? '❌ ' : '✅ ') + new Date(x.t).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }) + ' — «' + (x.q || '') + '» ← ' + String(x.a || '').slice(0, 90), run: x.q };
    }));
  };
  window.hmSirenAcc = function () { var P = plug(); P && P.openAccessibility(); say('اختار «سايرون» من الخدمات ثم فعّلها'); };
  window.hmSirenOverlay = function () { var P = plug(); P && P.openOverlay(); };
  window.hmSirenBat = function () { var P = plug(); P && P.openBattery(); say('اختار التطبيق وخليه «غير مقيّد»'); };
  window.hmSirenSetup = function () {
    refresh().then(function (s) {
      s = s || st || {};
      var order = [[s.mic && s.call && s.sms && s.contacts && s.extra !== false, 'hmSirenPerms', 'الصلاحيات'], [s.overlay, 'hmSirenOverlay', 'العرض فوق التطبيقات'], [s.accessibility && s.accLive !== false, 'hmSirenAcc', 'خدمة الإتاحة'], [s.notifAccess, 'hmSirenNotif', 'الوصول للإشعارات'], [s.battery, 'hmSirenBat', 'استثناء البطارية']];
      for (var i = 0; i < order.length; i++) { if (!order[i][0] && typeof window[order[i][1]] === 'function') { say('الخطوة: ' + order[i][2] + ' — بعد ما تخلص ارجع هنا واضغط «كمّل الإعداد»'); window[order[i][1]](); return; } }
      say('كل الإعدادات الأساسية جاهزة ✅');
    });
  };
  var CHIPS = ['شغّل الكشاف', 'الساعة كام', 'صحيني الساعة 7 وبعدين شغل القرآن', 'وطي الصوت', 'شغل سورة الكهف من الجهاز', 'احفظ روتين النوم: وطي الصوت ثم اضبط منبه 6', 'روتيناتي'];
  window.hmSirenChip = function (i) { var el = document.getElementById('sr-try'); if (!el || !CHIPS[i]) return; el.value = CHIPS[i]; window.hmSirenTry(); };
  window.hmSirenTry = async function () {
    var i = document.getElementById('sr-try'), o = document.getElementById('sr-out'); if (!i || !o) return;
    var txt = (i.value || '').trim(); if (!txt) return;
    o.textContent = '⏳';
    var P = nat() && plug(), msg = '';
    try {
      if (P) { var r = await P.run({ text: txt }); if (r && r.handled) msg = r.reply; }
      if (!msg && typeof window.hmSirenBrain === 'function') {
        var b = await window.hmSirenBrain(txt, null, 0); msg = (b && b.msg) || '';
        if (P && b && b.steps) for (var i = 0; i < b.steps.length; i++) { var st1 = b.steps[i]; if (st1.c) await P.run({ text: st1.c }); await new Promise(function (r) { setTimeout(r, st1.wait || 400); }); }
      }
    } catch (e) { msg = 'تعذر التنفيذ'; }
    o.textContent = msg || 'ما فهمتش الأمر';
  };

  function mount() {
    var root = document.getElementById('sdash'); if (!root || document.getElementById('hm-siren')) return;
    var body = root.children[1] || root;
    var c = document.createElement('div'); c.className = 'card'; c.id = 'hm-siren';
    c.appendChild(frag(
      '<h3>🎙️ سايرون — مساعدك الذكي</h3>' +
      '<div class="mut" style="margin:6px 0 10px;line-height:1.7">قول «هاي سايرون» وإنت بعيد عن الموبايل والتطبيق مقفول. اتكلم معاه حوار حر، أو اطلب أي حاجة: اتصل بـ…، ابعت رسالة لـ… تقول…، صحيني الساعة ٧، افتح واتساب، شغّل الكشاف، ارفع الصوت، اضغط على…، اقرأ الشاشة، سجّل الصلاة… وهو بيفهم لهجتك المصرية ويرد بعربية سليمة. علّمه: «تعلّم إن ماما يعني امي».</div>' +
      '<label style="display:flex;align-items:center;gap:10px;margin:8px 0"><input type="checkbox" id="sr-on" data-hm-change="hmSirenToggle()"><span>تفعيل الاستماع المستمر (إشعار دائم تقدر توقفه)</span></label>' +
      '<div class="sr-st"></div>' +
      '<div style="display:flex;gap:8px;align-items:center;margin:8px 0"><select id="sr-voice" data-hm-change="hmSirenVoicePick()" style="flex:1"><option value="">🎙️ الصوت: رجالي (تلقائي)</option></select><button class="sec" data-hm-click="hmSirenVoiceTest()">🔊 جرّب</button></div>' +
      '<div id="sr-learn" class="mut" style="margin:6px 0"></div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin:6px 0"><button class="sec" data-hm-click="hmSirenForget()">🧽 انسَ ما تعلّمته</button></div>' +
      '<details class="fadv"><summary>🔓 فتح القفل بالصوت (PIN / نمط)</summary><div class="fadv-b">' +
      '<div class="mut" style="margin:10px 0 4px;line-height:1.7">🔓 <b>فتح القفل بالصوت</b> (اختياري): لو عندك Smart Lock أو قفل «سحب» بس، سايرون بيفتح التطبيقات والموبايل مقفول من غير أي إعداد هنا. لو عندك PIN وعايزه يدخله بنفسه احفظه هنا — بيتخزّن مشفّر على الجهاز بس، <b>لكن أي حد يقول «سايرون افتح…» ممكن يفتح موبايلك</b> لأن الصوت مش بيتأكد إنه صوتك. غير مضمون على كل الموبايلات.</div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:6px 0"><input id="sr-pin" type="password" inputmode="numeric" maxlength="8" placeholder="PIN (٤–٨ أرقام)" autocomplete="off" style="max-width:150px">' +
      '<button class="sec" data-hm-click="hmSirenPinSave()">💾 حفظ PIN</button><button class="sec" data-hm-click="hmSirenPinClear()">🗑️ مسح PIN</button><span id="sr-pinst" class="mut"></span></div>' +
      '<div class="mut" style="margin:6px 0;line-height:1.7">أو نمط الرسم: <b>ارسم نمط القفل بصباعك</b> على المربع ده بنفس شكله، وبعدين اضغط حفظ. تجريبي: بعض الموبايلات (زي أوبو) بتمنع الرسم على شاشة القفل.</div>' +
      '<div id="sr-pad" dir="ltr" role="group" aria-label="لوحة رسم النمط" style="position:relative;direction:ltr;width:min(100%,280px);aspect-ratio:1/1;margin:10px auto 4px;border-radius:24px;border:1px solid var(--ln,#8884);background:var(--card,#17262d);box-shadow:inset 0 2px 14px #0004;touch-action:none;user-select:none;-webkit-user-select:none">' +
      '<svg id="sr-pad-svg" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none"></svg>' +
      [1,2,3,4,5,6,7,8,9].map(function (n) { var c = (n - 1) % 3, w = Math.floor((n - 1) / 3); return '<span data-n="' + n + '" style="position:absolute;left:' + (16.667 + 33.333 * c) + '%;top:' + (16.667 + 33.333 * w) + '%;width:64px;height:64px;margin:-32px 0 0 -32px;display:flex;align-items:center;justify-content:center"><b style="position:absolute;width:48px;height:48px;border-radius:50%;background:var(--ac,#3cc2bd);opacity:0;transform:scale(.4);transition:opacity .18s,transform .18s"></b><i style="position:relative;width:14px;height:14px;border-radius:50%;background:var(--mut,#8aa0a8);transition:background .15s,transform .15s"></i></span>'; }).join('') +
      '</div><div id="sr-pad-msg" class="mut" aria-live="polite" style="text-align:center;min-height:22px;font-size:13px;margin-bottom:6px">ارسم النمط بصباعك من غير ما ترفعه</div><input id="sr-pat" type="hidden">' +
      '<div style="display:flex;gap:8px;justify-content:center;margin:4px 0 8px"><button class="sec" data-hm-click="hmSirenPatSave()">💾 حفظ النمط</button><button class="sec" data-hm-click="hmSirenPatReset()" aria-label="مسح النمط">↺ مسح</button></div>' +
      '</div></details>' +
      '<details class="fadv"><summary>🗝️ كلمة السر الصوتية</summary><div class="fadv-b">' +
      '<div class="mut" style="margin:10px 0 4px;line-height:1.7">🗝️ <b>كلمة السر الصوتية</b>: اتفق مع سايرون على كلمة أو جملة قصيرة (٢–٣ كلمات، الأفضل كلمات مش أرقام). ومن غيرها ما يفتحش الموبايل ولا ينفّذ أوامر والشاشة مقفولة. قولها مع الأمر («سايرون <الكلمة> افتح يوتيوب») أو لوحدها وبعدها كمّل كلامك. بتتخزّن مشفّرة (hash) مش نص. ممكن ما تتفهمش صح لو النطق متغيّر، فاختار كلمة واضحة.</div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:6px 0"><input id="sr-ph" type="password" placeholder="كلمة السر" autocomplete="off" style="max-width:170px">' +
      '<label style="display:flex;gap:6px;align-items:center"><input id="sr-ph-all" type="checkbox"> اطلبها لكل الأوامر (مش بس والشاشة مقفولة)</label>' +
      '<button class="sec" data-hm-click="hmSirenPhSave()">💾 حفظ الكلمة</button><button class="sec" data-hm-click="hmSirenPhClear()">🗑️ مسح</button><span id="sr-phst" class="mut"></span></div>' +
      '</div></details>' +
      '<details class="fadv"><summary>ℹ️ ملاحظات مهمة (البطارية والإتاحة)</summary><div class="fadv-b">' +
      '<div class="mut" style="margin:8px 0;line-height:1.7">⚠️ الاستماع المستمر بيستهلك بطارية. أونلاين بيستخدم Google، وبدون نت بيستخدم نموذج Vosk المحلي (أدق ما يكون مع الفصحى والجمل القصيرة، ونداء «سايرون» أوفلاين أقل دقة). بيرجع تلقائيًا بعد إعادة التشغيل (على أندرويد 14+ هيطلعلك إشعار بزر «شغّل سايرون»). بيقف مؤقتًا لما تفتح التطبيق. خدمة الإتاحة صلاحية حساسة — بتتفعّل بإرادتك فقط وبتنفّذ أوامرك الصوتية بس.</div>' +
      '<div class="mut" style="margin:8px 0;line-height:1.7">ℹ️ لو ظهرت دايرة عايمة (⋯) فوق الشاشة بعد تفعيل الإتاحة: دي زر اختصار الإتاحة من النظام، مش من التطبيق. إخفاؤها: إعدادات الموبايل ← سهولة الاستخدام ← الخدمات المنزّلة ← سايرون ← الاختصار ← إيقاف.</div>' +
      '</div></details>' +
      '<details class="fadv"><summary>🧪 جرّب سايرون وسجل الأوامر</summary><div class="fadv-b">' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0"><button class="sec" data-hm-click="hmSirenTest()">🧪 اختبار سايرون</button><button class="sec" data-hm-click="hmSirenLog()">📜 سجل الأوامر</button></div>' +
      '<div id="sr-test" class="mut" style="line-height:1.8"></div><div id="sr-log" class="mut" style="line-height:1.8"></div>' +
      '<div style="display:flex;gap:8px"><input id="sr-try" type="text" placeholder="جرّب أمر بالكتابة: مثلًا شغّل الكشاف" style="flex:1"><button class="pri" data-hm-click="hmSirenTry()">نفّذ</button></div>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;margin:8px 0">' + CHIPS.map(function (x, i) { return '<button class="sec" data-hm-click="hmSirenChip(' + i + ')" style="font-size:.85em">' + x.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</button>'; }).join('') + '</div>' +
      '<div id="sr-out" class="mut" style="margin-top:8px;min-height:1.2em"></div>' +
      '</div></details>'));
    body.insertBefore(c, body.firstChild);
    refresh(); voices();
  }
  var _r = render; render = function () { _r.apply(this, arguments); try { if (tab === 'set' && window.__setSec === 'adv') mount(); } catch (x) { console.error('hm-siren', x); } }; window.render = render;

  // استعادة الخدمة عند فتح التطبيق + إبلاغها بحالة الظهور. بيعتمد على علم «on» المحفوظ في الأندرويد (مش بس S.set.siren
  // اللي ممكن لسه ما اتحمّلش وقت الفتح البارد)، وبيعيد المحاولة، وبيتأكد إن الخدمة اشتغلت فعلًا.
  var syncBusy = false;
  function sync() {
    var P = nat() && plug(); if (!P || syncBusy || typeof P.status !== 'function') return Promise.resolve();
    syncBusy = true;
    return P.status().then(function (r) {
      var want = !!((S.set && S.set.siren) || r.on);
      if (!want) return;
      if (!r.running) {
        if (!r.mic) return;
        return P.start({ visible: !document.hidden }).then(function () { return new Promise(function (ok) { setTimeout(ok, 2200); }); })
          .then(function () { return P.status(); })
          .then(function (r2) { if (!r2.running) return P.start({ visible: !document.hidden }); });
      }
      return typeof P.visible === 'function' ? P.visible({ v: !document.hidden }) : undefined;
    }).catch(function () { }).then(function () { syncBusy = false; });
  }
  function poke() { var P = nat() && plug(); if (!P) return; try { P.visible({ v: !document.hidden }).catch(function () { }); } catch (e) { } sync(); }
  document.addEventListener('visibilitychange', poke);
  window.addEventListener('pageshow', poke);
  window.addEventListener('focus', poke);
  document.addEventListener('resume', poke);
  try { var A = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App; A && A.addListener && A.addListener('appStateChange', poke); } catch (e) { }
  [1500, 4500, 10000].forEach(function (ms) { setTimeout(sync, ms); });
  window.__hmSiren = { refresh: refresh, paint: paint, sync: sync };
})();
