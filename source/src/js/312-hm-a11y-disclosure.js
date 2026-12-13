/* ===== إفصاح واضح + موافقة قبل تفعيل الصلاحيات الحساسة (متطلب Google Play) =====
   بيظهر جوه التطبيق قبل فتح إعدادات «إمكانية الوصول» (قفل التطبيقات، سايرون) أو «إحصائيات الاستخدام».
   الموافقة محفوظة (S.a11yOk) فتظهر مرة واحدة لكل نوع. الرفض = ما بيتفتحش أي إعداد. */
(function () {
  'use strict';
  var TXT = {
    blk: {
      t: 'قفل التطبيقات — إفصاح عن خدمة «إمكانية الوصول»',
      p: [
        'الغرض: قفل التطبيقات اللي إنت بتختارها لحد ما تخلّص عاداتك أو مهامك.',
        'اللي بتراقبه الخدمة: اسم التطبيق المفتوح حاليًا فقط. ما بتقراش نصوص الشاشة ولا الرسائل ولا كلمات السر ولا محتوى أي تطبيق.',
        'بياناتك: ما بنجمع ولا بنرسل أي بيانات من الخدمة لأي جهة. القرار والتخزين على موبايلك بس.',
        'تقدر توقفها في أي وقت: إعدادات الموبايل ← إمكانية الوصول.'
      ]
    },
    use: {
      t: 'وقت الشاشة — إفصاح عن «إحصائيات الاستخدام»',
      p: [
        'الغرض: عرض مدة استخدامك لكل تطبيق وتطبيق الحدود اليومية اللي إنت حددتها.',
        'اللي بنقراه: مدة استخدام كل تطبيق فقط (من نظام الأندرويد)، مش محتوى التطبيقات.',
        'بياناتك: بتفضل على موبايلك ولا بتتبعت لأي جهة.',
        'تقدر تسحب الإذن في أي وقت من إعدادات الموبايل.'
      ]
    },
    sir: {
      t: 'سايرون — إفصاح عن خدمة «إمكانية الوصول»',
      p: [
        'الغرض: تنفيذ أوامرك الصوتية داخل الموبايل (فتح تطبيقات، ضغط وكتابة بالنيابة عنك) بس لما إنت تطلب.',
        'اللي بتقراه الخدمة: عناصر الشاشة (النصوص والأزرار) في التطبيق اللي طلبت منه مهمة، علشان تعرف تضغط على الزر الصح.',
        'مشاركة البيانات: لو الأمر محتاج ذكاء اصطناعي، نص الشاشة المتعلق بالمهمة بيتبعت لخدمة الذكاء الاصطناعي لتحديد الخطوة التالية. من غير طلب منك، ما بتتبعتش أي بيانات.',
        'تقدر توقفها في أي وقت: إعدادات الموبايل ← إمكانية الوصول.'
      ]
    }
  };
  function el(tag, txt, st) { var e = document.createElement(tag); if (txt != null) e.textContent = txt; if (st) e.style.cssText = st; return e; }
  function done(k) { try { return !!(typeof S !== 'undefined' && S.a11yOk && S.a11yOk[k]); } catch (e) { return false; } }
  function mark(k) { try { S.a11yOk = S.a11yOk || {}; S.a11yOk[k] = Date.now(); if (typeof save === 'function') save(); } catch (e) { } }
  function close() { var o = document.getElementById('hmDisc'); if (o) o.remove(); }
  function gate(kind, go) {
    if (done(kind)) { return go(); }
    var d = TXT[kind]; if (!d) return go();
    close();
    var o = el('div', null, 'position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:18px;direction:rtl');
    o.id = 'hmDisc'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', d.t);
    var b = el('div', null, 'background:var(--card,#fff);color:var(--ink,#111);border-radius:20px;max-width:420px;width:100%;max-height:88vh;overflow:auto;padding:20px;box-shadow:0 20px 60px rgba(0,0,0,.45);font-family:inherit');
    b.appendChild(el('div', '🔐 ' + d.t, 'font-weight:800;font-size:17px;line-height:1.5;margin-bottom:10px'));
    d.p.forEach(function (x) { b.appendChild(el('p', x, 'margin:8px 0;font-size:14px;line-height:1.7')); });
    var row = el('div', null, 'display:flex;gap:10px;margin-top:16px');
    var ok = el('button', 'موافق وأكمل', 'flex:1;padding:13px;border:0;border-radius:12px;background:#2dd4bf;color:#04201c;font-weight:800;font-size:15px;cursor:pointer');
    var no = el('button', 'مش دلوقتي', 'flex:1;padding:13px;border:1px solid rgba(128,128,128,.4);border-radius:12px;background:transparent;color:inherit;font-weight:700;font-size:15px;cursor:pointer');
    ok.type = no.type = 'button'; ok.id = 'hmDiscOk'; no.id = 'hmDiscNo';
    ok.onclick = function () { mark(kind); close(); go(); };
    no.onclick = close;
    row.appendChild(ok); row.appendChild(no); b.appendChild(row); o.appendChild(b);
    o.onclick = function (e) { if (e.target === o) close(); };
    document.body.appendChild(o);
    try { ok.focus(); } catch (e) { }
  }
  function wrap(name, kind) {
    var f = window[name]; if (typeof f !== 'function' || f.__hmDisc) return;
    var g = function () { var a = arguments, s = this; return gate(kind, function () { return f.apply(s, a); }); };
    g.__hmDisc = 1; window[name] = g;
  }
  window.hmA11y = { gate: gate, done: done };
  window.hmGate = gate;
  wrap('hmBlkAcc', 'blk');
  wrap('hmSirenAcc', 'sir');
})();
