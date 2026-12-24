/* hm-siren-disclosure: إفصاح بارز + موافقة صريحة قبل طلب الصلاحيات الحساسة لسايرون (متطلب Google Play: User Data policy).
   بيظهر مرة لكل نوع قبل فتح إعدادات النظام: (الصلاحيات / الوصول للإشعارات؛ إمكانية الوصول في 312). بعد الموافقة بيتنفّذ الأصلي زي ما هو.
   «لأ» = ما يحصلش أي طلب صلاحية. مفيش تغيير في بيانات العادات. */
(function () {
  'use strict';
  if (window.__hmSirenDisc) return; window.__hmSirenDisc = 1;
  function tr(a, b) { var L = 'ar'; try { L = LGR(); } catch (e) { } return L === 'ar' ? a : b; }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  var KINDS = {
    perms: {
      t: ['صلاحيات سايرون', 'Siren permissions'],
      b: [
        'المايك: لسماع كلمة «هاي سايرون» وأوامرك الصوتية. التعرف على الصوت بيتم على جهازك أو بخدمة التعرف على الكلام في الجهاز، والصوت نفسه مش بيتخزّن عندنا.\nجهات الاتصال: لتحويل الاسم اللي بتقوله لرقم لما تطلب مكالمة أو رسالة، ومش بتتبعت لأي مكان.\nالتقويم: لقراءة مواعيدك أو إضافة موعد لما تطلب.\nالمكالمات: لإجراء مكالمة أو الرد عليها بأمرك.\nالرسائل: سايرون بيفتح تطبيق الرسائل بنص جاهز وإنت اللي بتضغط إرسال.',
        'Microphone: to hear “Hey Siren” and your voice commands. Speech recognition runs on your device or the device speech service; we do not store the audio.\nContacts: to turn a name you say into a number when you ask to call or message; never uploaded.\nCalendar: to read your events or add one when you ask.\nPhone calls: to place or answer a call when you ask.\nMessages: Siren opens your messaging app with the text ready; you tap send.'
      ]
    },
    notif: {
      t: ['الوصول للإشعارات', 'Notification access'],
      b: [
        'بنستخدمه عشان سايرون يقرا لك آخر رسايل واتساب وغيره ويرد عليها بأمرك.\nالإشعارات بتتعالج على جهازك ومش بتتبعت لأي مكان إلا لو طلبت من سايرون يتصرف فيها بالذكاء الاصطناعي.\nتقدر توقفه في أي وقت من إعدادات الجهاز.',
        'Used so Siren can read your latest WhatsApp and other messages and reply when you ask.\nNotifications are processed on your device and are not sent anywhere unless you ask Siren to act on them with AI.\nYou can turn it off at any time in device settings.'
      ]
    }
  };
  function done(k) { try { return !!(S.set.sirenDisc && S.set.sirenDisc[k]); } catch (e) { return false; } }
  function mark(k) { try { S.set.sirenDisc = S.set.sirenDisc || {}; S.set.sirenDisc[k] = Date.now(); save(); } catch (e) { } }
  function ask(k, go) {
    if (done(k)) return go();
    var K = KINDS[k], old = document.getElementById('hm-sd'); if (old) old.remove();
    var ov = el('div'); ov.id = 'hm-sd'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', tr(K.t[0], K.t[1]));
    ov.style.cssText = 'position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:16px';
    var bx = el('div'); bx.style.cssText = 'background:var(--card,#1c1c24);color:var(--tx,#fff);max-width:480px;width:100%;max-height:85vh;overflow:auto;border-radius:16px;padding:16px;line-height:1.8;box-shadow:0 8px 30px rgba(0,0,0,.5)';
    bx.appendChild(el('h3', '', '🔐 ' + tr(K.t[0], K.t[1])));
    var p = el('div', '', tr(K.b[0], K.b[1])); p.style.whiteSpace = 'pre-line'; bx.appendChild(p);
    bx.appendChild(el('div', 'mut', tr('تفاصيل أكتر في سياسة الخصوصية.', 'More details in the privacy policy.')));
    var row = el('div'); row.style.cssText = 'display:flex;gap:8px;margin-top:12px;flex-wrap:wrap';
    var no = el('button', 'sec', tr('لأ، شكرًا', 'No thanks')); no.type = 'button'; no.style.cssText = 'flex:1;min-height:44px';
    var yes = el('button', 'pri', tr('موافق، كمّل', 'I agree, continue')); yes.type = 'button'; yes.style.cssText = 'flex:1;min-height:44px';
    no.onclick = function () { ov.remove(); };
    yes.onclick = function () { ov.remove(); mark(k); go(); };
    row.appendChild(no); row.appendChild(yes); bx.appendChild(row); ov.appendChild(bx); document.body.appendChild(ov);
    try { yes.focus(); } catch (e) { }
  }
  function wrap(name, k) {
    var f = window[name]; if (typeof f !== 'function') return;
    window[name] = function () { var a = arguments, self = this; ask(k, function () { f.apply(self, a); }); };
  }
  /* إمكانية الوصول ليها إفصاحها الجاهز في 312-hm-a11y-disclosure.js (hmSirenAcc) */
  wrap('hmSirenPerms', 'perms'); wrap('hmSirenNotif', 'notif');
  window.__hmSirenDiscApi = { ask: ask, done: done };
})();
