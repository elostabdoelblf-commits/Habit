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
    var ps = document.getElementById('sr-pinst'); if (ps) ps.textContent = s.pinSaved ? '✅ محفوظ' : 'غير محفوظ';
    var h = row(s.mic && s.call && s.sms && s.contacts && s.extra !== false, 'الصلاحيات (ميكروفون، اتصال، رسائل، جهات اتصال، تقويم، مكالمات ورسائل واردة)', 'hmSirenPerms') +
      row(s.overlay, 'العرض فوق التطبيقات — لازم عشان الأوامر تتنفذ والتطبيق مقفول', 'hmSirenOverlay') +
      row(s.accessibility && s.accLive !== false, (s.accessibility && s.accLive === false) ? 'خدمة الإتاحة مفعّلة لكن النظام مش مشغّلها — اقفلها وافتحها تاني (وفعّل «السماح بالإعدادات المقيّدة» من معلومات التطبيق لو رمادية)' : 'خدمة الإتاحة «سايرون» — للضغط والتمرير والرجوع في التطبيقات التانية', 'hmSirenAcc') +
      row(s.shzRunning && s.shzGranted, s.shzInstalled ? 'Shizuku (يفتح قفل الـ PIN عن بعد حتى لو الموبايل مقفول — محتاج PIN محفوظ تحت). ' + (s.shzRunning ? 'شغّال — اطلب الإذن' : 'مش شغّال — شغّله من تطبيقه بالتصحيح اللاسلكي') : 'Shizuku (اختياري، يفتح قفل الـ PIN عن بعد): مش منزّل — نزّله من Google Play أو GitHub', s.shzInstalled ? 'hmSirenShz' : '') +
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
  var padOn = false;
  function padHit(e) {
    var el = document.getElementById('sr-pat'); if (!el) return;
    var t = document.elementFromPoint(e.clientX, e.clientY), c = t && t.closest ? t.closest('#sr-pad > span') : null;
    if (c) { var n = c.getAttribute('data-n'); if (el.value.indexOf(n) < 0) { el.value += n; var d = c.firstChild; if (d) d.style.background = '#2e7d32'; } }
  }
  document.addEventListener('pointerdown', function (e) { if (e.target && e.target.closest && e.target.closest('#sr-pad')) { window.hmSirenPatReset(); padOn = true; padHit(e); e.preventDefault(); } });
  document.addEventListener('pointermove', function (e) { if (padOn) padHit(e); });
  document.addEventListener('pointerup', function () { padOn = false; });
  window.hmSirenPatReset = function () {
    var el = document.getElementById('sr-pat'); if (el) el.value = '';
    var d = document.querySelectorAll('#sr-pad i'); for (var q = 0; q < d.length; q++) d[q].style.background = '#8888';
  };
  window.hmSirenPatSave = function () {
    var P = plug(), el = document.getElementById('sr-pat'); if (!P || !el) return;
    var v = String(el.value || '').replace(/[^1-9]/g, '');
    if (v.length < 4 || new Set(v.split('')).size !== v.length) { say('اكتب ٤ أرقام على الأقل من ١ لـ ٩ من غير تكرار'); return; }
    if (!window.confirm('حفظ النمط يخلّي سايرون يحاول يرسمه على شاشة القفل بأمر صوتي. متأكد؟')) return;
    P.setPattern({ pattern: v }).then(function () { el.value = ''; say('تم حفظ النمط مشفّرًا'); refresh(); }).catch(function () { say('تعذّر حفظ النمط'); });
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
  window.hmSirenAcc = function () { var P = plug(); P && P.openAccessibility(); say('اختار «سايرون» من الخدمات ثم فعّلها'); };
  window.hmSirenShz = function () { var P = plug(); P && P.shizuku().then(function () { say('لو Shizuku شغّال اسمح لسايرون بالإذن، لو لأ شغّله بالتصحيح اللاسلكي'); }).catch(function () { say('Shizuku مش منزّل'); }); };
  window.hmSirenOverlay = function () { var P = plug(); P && P.openOverlay(); };
  window.hmSirenBat = function () { var P = plug(); P && P.openBattery(); say('اختار التطبيق وخليه «غير مقيّد»'); };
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
      '<div style="display:flex;gap:8px;align-items:center;margin:8px 0"><select id="sr-voice" data-hm-change="hmSirenVoicePick()" style="flex:1"><option value="">🎙️ الصوت: تلقائي (رجالي إن وُجد)</option></select><button class="sec" data-hm-click="hmSirenVoiceTest()">🔊 جرّب</button></div>' +
      '<div id="sr-learn" class="mut" style="margin:6px 0"></div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin:6px 0"><button class="sec" data-hm-click="hmSirenForget()">🧽 انسَ ما تعلّمته</button></div>' +
      '<div class="mut" style="margin:10px 0 4px;line-height:1.7">🔓 <b>فتح القفل بالصوت</b> (اختياري): لو عندك Smart Lock أو قفل «سحب» بس، سايرون بيفتح التطبيقات والموبايل مقفول من غير أي إعداد هنا. لو عندك PIN وعايزه يدخله بنفسه احفظه هنا — بيتخزّن مشفّر على الجهاز بس، <b>لكن أي حد يقول «سايرون افتح…» ممكن يفتح موبايلك</b> لأن الصوت مش بيتأكد إنه صوتك. غير مضمون على كل الموبايلات.</div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:6px 0"><input id="sr-pin" type="password" inputmode="numeric" maxlength="8" placeholder="PIN (٤–٨ أرقام)" autocomplete="off" style="max-width:150px">' +
      '<button class="sec" data-hm-click="hmSirenPinSave()">💾 حفظ PIN</button><button class="sec" data-hm-click="hmSirenPinClear()">🗑️ مسح PIN</button><span id="sr-pinst" class="mut"></span></div>' +
      '<div class="mut" style="margin:6px 0;line-height:1.7">أو نمط الرسم: <b>ارسم نمط القفل بصباعك</b> على المربع ده بنفس شكله، وبعدين اضغط حفظ. تجريبي: بعض الموبايلات (زي أوبو) بتمنع الرسم على شاشة القفل.</div>' +
      '<div style="display:flex;gap:12px;flex-wrap:wrap;align-items:center;margin:6px 0"><div id="sr-pad" style="display:grid;grid-template-columns:repeat(3,56px);gap:18px;padding:14px;border:1px solid var(--bd,#8884);border-radius:14px;touch-action:none;user-select:none">' +
      [1,2,3,4,5,6,7,8,9].map(function (n) { return '<span data-n="' + n + '" style="width:56px;height:56px;display:flex;align-items:center;justify-content:center"><i style="width:16px;height:16px;border-radius:50%;background:#8888"></i></span>'; }).join('') +
      '</div><div><input id="sr-pat" type="text" readonly placeholder="النمط" style="max-width:110px;direction:ltr"><div style="display:flex;gap:6px;margin-top:6px"><button class="sec" data-hm-click="hmSirenPatSave()">💾 حفظ النمط</button><button class="sec" data-hm-click="hmSirenPatReset()">↺</button></div></div></div>' +
      '<div class="mut" style="margin:10px 0 4px;line-height:1.7">🗝️ <b>كلمة السر الصوتية</b>: اتفق مع سايرون على كلمة أو جملة قصيرة (٢–٣ كلمات، الأفضل كلمات مش أرقام). ومن غيرها ما يفتحش الموبايل ولا ينفّذ أوامر والشاشة مقفولة. قولها مع الأمر («سايرون <الكلمة> افتح يوتيوب») أو لوحدها وبعدها كمّل كلامك. بتتخزّن مشفّرة (hash) مش نص. ممكن ما تتفهمش صح لو النطق متغيّر، فاختار كلمة واضحة.</div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:6px 0"><input id="sr-ph" type="password" placeholder="كلمة السر" autocomplete="off" style="max-width:170px">' +
      '<label style="display:flex;gap:6px;align-items:center"><input id="sr-ph-all" type="checkbox"> اطلبها لكل الأوامر (مش بس والشاشة مقفولة)</label>' +
      '<button class="sec" data-hm-click="hmSirenPhSave()">💾 حفظ الكلمة</button><button class="sec" data-hm-click="hmSirenPhClear()">🗑️ مسح</button><span id="sr-phst" class="mut"></span></div>' +
      '<div class="mut" style="margin:8px 0;line-height:1.7">⚠️ الاستماع المستمر بيستهلك بطارية. أونلاين بيستخدم Google، وبدون نت بيستخدم نموذج Vosk المحلي (أدق ما يكون مع الفصحى والجمل القصيرة، ونداء «سايرون» أوفلاين أقل دقة). بيرجع تلقائيًا بعد إعادة التشغيل (على أندرويد 14+ هيطلعلك إشعار بزر «شغّل سايرون»). بيقف مؤقتًا لما تفتح التطبيق. خدمة الإتاحة صلاحية حساسة — بتتفعّل بإرادتك فقط وبتنفّذ أوامرك الصوتية بس.</div>' +
      '<div class="mut" style="margin:8px 0;line-height:1.7">ℹ️ لو ظهرت دايرة عايمة (⋯) فوق الشاشة بعد تفعيل الإتاحة: دي زر اختصار الإتاحة من النظام، مش من التطبيق. إخفاؤها: إعدادات الموبايل ← سهولة الاستخدام ← الخدمات المنزّلة ← سايرون ← الاختصار ← إيقاف.</div>' +
      '<div style="display:flex;gap:8px"><input id="sr-try" type="text" placeholder="جرّب أمر بالكتابة: مثلًا شغّل الكشاف" style="flex:1"><button class="pri" data-hm-click="hmSirenTry()">نفّذ</button></div>' +
      '<div id="sr-out" class="mut" style="margin-top:8px;min-height:1.2em"></div>'));
    body.insertBefore(c, body.firstChild);
    refresh(); voices();
  }
  var _r = render; render = function () { _r.apply(this, arguments); try { if (tab === 'set' && window.__setSec === 'adv') mount(); } catch (x) { console.error('hm-siren', x); } }; window.render = render;

  // استعادة الخدمة عند فتح التطبيق + إيقافها مؤقتًا وهو ظاهر
  function sync() {
    var P = nat() && plug(); if (!P) return;
    try {
      if (S.set && S.set.siren) {
        P.status().then(function (r) {
          if (!r.running && r.mic) return P.start({ visible: !document.hidden });
          return P.visible({ v: !document.hidden });
        }).catch(function () { });
      }
    } catch (e) { }
  }
  document.addEventListener('visibilitychange', function () {
    var P = nat() && plug(); if (!P || !(S.set && S.set.siren)) return;
    P.visible({ v: !document.hidden }).catch(function () { });
  });
  setTimeout(sync, 1500);
  window.__hmSiren = { refresh: refresh, paint: paint, sync: sync };
})();
