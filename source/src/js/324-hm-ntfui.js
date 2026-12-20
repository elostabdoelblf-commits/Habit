/* hm-ntfui: خانة «الإشعارات» الجديدة (واجهة بس) — بتستبدل الكروت القديمة في قسم الإعدادات › الإشعارات.
   المحرك والجدولة والبيانات (S.set.ntf/rem/lkc/sv/one/wk/stm/qh/qa/qb/mb/dr/ev/vn/vs/ve/nsz/snd/fx/smt + h.rem) زي ما هي بالظبط:
   كل زرار هنا بينادي نفس الدوال القديمة (hmNtfSet / sset / hmNxPre / hmSmtOn / hmNtfPerm …). */
(function () {
  'use strict';
  function tr(a, b) { var L = 'ar'; try { L = LGR(); } catch (x) { } return L === 'ar' ? a : b; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function st() { S.set = S.set || {}; return S.set; }
  function on(k, d) { var v = st()[k]; return v === undefined ? d : v !== false; }
  function sync() { try { window.hmNotifSync && window.hmNotifSync(); } catch (e) { } }
  var PRE = [['mute', '🔕', 'صامت', 'Silent', { vn: 0, mb: '', dr: '', ev: '' }], ['calm', '🌙', 'هادئ', 'Calm', { vn: 3, vs: '09:00', ve: '20:00', mb: '07:30', dr: '21:30', ev: '' }], ['bal', '⚖️', 'متوازن', 'Balanced', { vn: 6, vs: '08:00', ve: '22:00', mb: '07:00', dr: '21:30', ev: '19:00' }], ['pro', '🚀', 'مكثّف', 'Intense', { vn: 12, vs: '07:00', ve: '23:00', mb: '06:30', dr: '22:00', ev: '18:00' }]];
  function same(p) { var s = st(); return Object.keys(p).every(function (k) { return String(s[k] == null ? (k === 'vn' ? 0 : '') : s[k]) === String(p[k]); }); }
  function sw(label, sub, checked, h) { return '<label class="nu-sw"><span class="nu-tx"><b>' + label + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</span><input type="checkbox" role="switch" ' + (checked ? 'checked ' : '') + 'data-hm-change="' + h + '"><i class="nu-k" aria-hidden="true"></i></label>'; }
  function tm(label, k, ph) { return '<label class="nu-tm"><span>' + label + '</span><input type="time" value="' + esc(st()[k] || ph || '') + '" data-hm-change="hmNtfSet(\'' + k + '\',this.value)"></label>'; }
  function habs() { return (S.habits || []).filter(function (h) { return !h.ar; }); }
  function remOf(h) { var v = h; try { v = ver(h, T); } catch (e) { } return v.rem || h.rem || {}; }
  var advOpen = false;
  document.addEventListener('toggle', function (e) { var d = e.target; if (d && d.classList && d.classList.contains('nu-adv')) advOpen = !!d.open; }, true);
  function view() {
    var s = st(), master = on('ntf', true) && on('rem', true), n = 0, i;
    ['ntf', 'rem', 'lkc', 'sv', 'one', 'wk'].forEach(function (k) { if (on(k, true)) n++; }); if (on('stm', false)) n++; if (on('qh', false)) n++;
    var h = '<div class="nu">';
    h += '<div class="nu-hero ' + (master ? 'on' : 'off') + '"><div class="nu-hr"><span class="nu-bell" aria-hidden="true">' + (master ? '🔔' : '🔕') + '</span><div class="nu-ht"><b>' + (master ? tr('الإشعارات شغّالة', 'Notifications on') : tr('الإشعارات متوقفة', 'Notifications off')) + '</b><small>' + tr('تذكيرات العادات والملخصات — حتى والتطبيق مقفول', 'Habit reminders and summaries — even when the app is closed') + '</small></div>' +
      '<label class="nu-sw nu-m"><input type="checkbox" role="switch" aria-label="' + esc(tr('تشغيل أو إيقاف كل الإشعارات', 'Turn all notifications on or off')) + '" ' + (master ? 'checked ' : '') + 'data-hm-change="hmNtfUi.master(this.checked)"><i class="nu-k" aria-hidden="true"></i></label></div>' +
      '<div class="nu-ac"><button type="button" data-hm-click="hmNtfPerm()">✅ ' + tr('السماح', 'Allow') + '</button><button type="button" data-hm-click="hmNtfTest()">🧪 ' + tr('جرّب إشعارًا', 'Test') + '</button><button type="button" data-hm-click="hmNtfExact()">⏰ ' + tr('منبّه دقيق', 'Exact alarm') + '</button></div></div>';
    h += '<div class="nu-c"><div class="nu-t">⚡ ' + tr('نمط سريع', 'Quick style') + '</div><div class="nu-seg" role="group">' + PRE.map(function (p) { return '<button type="button" class="' + (same(p[4]) ? 'on' : '') + '" aria-pressed="' + (same(p[4]) ? 'true' : 'false') + '" data-hm-click="hmNxPre(\'' + p[0] + '\')"><span>' + p[1] + '</span>' + tr(p[2], p[3]) + '</button>'; }).join('') + '</div></div>';
    h += '<div class="nu-c"><div class="nu-t">🔔 ' + tr('إيه اللي يوصلك', 'What you receive') + '</div>' +
      sw('📲 ' + tr('إشعارات العادات بأزرار', 'Habit notifications with buttons'), tr('✓ تم / ✗ لم أنفذ / تأجيل من الإشعار نفسه', 'Done / Not done / Snooze from the notification'), on('ntf', true), "hmNtfSet('ntf',this.checked)") +
      sw('⏰ ' + tr('تذكيرات داخل التطبيق', 'In-app reminders'), tr('تنبيه وقت العادة والتطبيق مفتوح', 'Alert at habit time while the app is open'), on('rem', true), "sset('rem',this.checked)") +
      sw('🔒 ' + tr('بطاقة شاشة القفل', 'Lock-screen card'), tr('تقدّم يومك + زر «تم»', 'Your progress + a Done button'), on('lkc', true), "hmNtfSet('lkc',this.checked)") +
      sw('🔊 ' + tr('صوت التنبيه', 'Alert sound'), '', s.snd !== false, "sset('snd',this.checked)") +
      sw('🎵 ' + tr('أصوات الإنجاز', 'Achievement sounds'), '', s.fx !== false, "sset('fx',this.checked)") +
      '<div class="nu-r"><span>⏱ ' + tr('مدة التأجيل (دقيقة)', 'Snooze (min)') + '</span><div class="nu-seg sm">' + [5, 10, 15, 30, 60].map(function (m) { var a = (+s.nsz || 10) === m; return '<button type="button" class="' + (a ? 'on' : '') + '" aria-pressed="' + a + '" data-hm-click="hmNtfSet(\'nsz\',' + m + ')">' + m + '</button>'; }).join('') + '</div></div></div>';
    var advH = '<div class="nu-c"><div class="nu-t">🔥 ' + tr('تنبيهات ذكية', 'Smart alerts') + '</div>' +
      sw('🔥 ' + tr('إنقاذ السلسلة', 'Streak saver'), tr('مساءً لو سلسلة ٣+ أيام لسه ما اتنفّذتش', 'Evening alert for streaks of 3+ days'), on('sv', true), "hmNtfSet('sv',this.checked)") +
      sw('🏆 ' + tr('«عادة واحدة وتكتمل يومك»', '"One habit to a perfect day"'), '', on('one', true), "hmNtfSet('one',this.checked)") +
      sw('📊 ' + tr('ملخص أسبوعي', 'Weekly summary'), tr('آخر يوم في الأسبوع ٨ م', 'Last day of the week, 8 PM'), on('wk', true), "hmNtfSet('wk',this.checked)") +
      sw('⏱️ ' + tr('تذكير بوقتك المعتاد', 'Usual-time nudges'), tr('من سجلّ آخر ٢٨ يوم، بحد أقصى ٣ يوميًا', 'From your last 28 days, max 3 a day'), on('stm', false), "hmNtfSet('stm',this.checked)") +
      sw('🧠 ' + tr('التوقيت الذكي', 'Smart timing'), tr('بيتعلّم الوقت اللي بتنفّذ فيه كل عادة ويقترح التذكير', 'Learns when you do each habit and suggests the reminder'), !!s.smt, "hmSmtOn(this.checked)") + '</div>';
    advH += '<div class="nu-c"><div class="nu-t">🗓️ ' + tr('مواعيد يومية', 'Daily times') + '</div><div class="nu-g">' + tm('☀️ ' + tr('ملخص الصباح', 'Morning brief'), 'mb') + tm('📝 ' + tr('المراجعة', 'Review'), 'dr') + tm('⏳ ' + tr('المساء (لو بقيت عادات)', 'Evening (if habits left)'), 'ev') + '</div><div class="nu-h">' + tr('اترك الوقت فارغًا لإيقاف التنبيه.', 'Leave a time empty to turn it off.') + '</div></div>';
    advH += '<div class="nu-c"><div class="nu-t">🌙 ' + tr('ساعات الهدوء', 'Quiet hours') + '</div>' + sw(tr('تفعيل ساعات الهدوء', 'Enable quiet hours'), tr('الإشعارات العامة تتلغي، وتذكيرات العادات تتأجل لنهايتها', 'General alerts skipped; habit reminders delayed to the end'), on('qh', false), "hmNtfSet('qh',this.checked)") +
      '<div class="nu-g">' + tm(tr('من', 'From'), 'qa', '23:00') + tm(tr('إلى', 'To'), 'qb', '07:00') + '</div></div>';
    advH += '<div class="nu-c"><div class="nu-t">🎲 ' + tr('إشعارات متنوعة', 'Varied notifications') + '</div><div class="nu-h" style="margin-top:0">' + tr('تحفيز · تقدّم · سلاسل · نصائح — موزّعة على اليوم', 'Motivation · progress · streaks · tips — spread across the day') + '</div>' +
      '<div class="nu-r"><span>' + tr('العدد كل 24 ساعة', 'Count per 24 h') + '</span><select data-hm-change="hmNtfSet(\'vn\',+this.value)" aria-label="' + esc(tr('عدد الإشعارات', 'Count')) + '">' + [0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24].map(function (m) { return '<option value="' + m + '"' + ((+s.vn || 0) === m ? ' selected' : '') + '>' + (m ? m : tr('متوقف', 'Off')) + '</option>'; }).join('') + '</select></div>' +
      '<div class="nu-g">' + tm(tr('من', 'From'), 'vs', '08:00') + tm(tr('إلى', 'To'), 've', '22:00') + '</div></div>';
    var hs = habs();
    h += '<div class="nu-c"><div class="nu-t">🎯 ' + tr('تذكير كل عادة', 'Per-habit reminder') + ' <em>' + hs.length + '</em></div>';
    if (!hs.length) h += '<div class="nu-h">' + tr('ضيف عادات الأول.', 'Add habits first.') + '</div>';
    hs.slice(0, 40).forEach(function (x) {
      var r = remOf(x), v = x; try { v = ver(x, T); } catch (e) { }
      h += '<div class="nu-hb' + (r.on ? ' on' : '') + '"><span class="nu-hn">' + esc((v.ic || '🎯') + ' ' + v.name) + '</span><input type="time" aria-label="' + esc(tr('وقت التذكير', 'Reminder time')) + '" value="' + esc(r.t1 || '') + '" data-hm-change="hmNtfUi.hab(\'' + esc(x.id) + '\',\'t1\',this.value)">' +
        '<label class="nu-sw nu-s"><input type="checkbox" role="switch" aria-label="' + esc(tr('تفعيل التذكير', 'Enable reminder')) + '" ' + (r.on ? 'checked ' : '') + 'data-hm-change="hmNtfUi.hab(\'' + esc(x.id) + '\',\'on\',this.checked)"><i class="nu-k" aria-hidden="true"></i></label></div>';
    });
    h += '</div>';
    h += '<details class="nu-adv"' + (advOpen ? ' open' : '') + '><summary>⚙️ ' + tr('إعدادات متقدمة (المواعيد · المتنوعة · التوقيت الذكي)', 'Advanced (times · varied · smart timing)') + '</summary>' + advH + '</details>';
    h += '<div class="nu-ac nu-ft"><button type="button" data-hm-click="hmNtfPrev()">👁️ ' + tr('معاينة الإشعارات القادمة', 'Preview upcoming') + '</button><button type="button" data-hm-click="beep();toast(\'🔔 ' + tr('تجربة التنبيه', 'Alert test') + '\')">🔊 ' + tr('جرّب الصوت', 'Test sound') + '</button></div>';
    return h + '</div>';
  }
  window.hmNtfUi = {
    master: function (v) { var s = st(); s.ntf = !!v; s.rem = !!v; try { save(); } catch (e) { } sync(); render(); },
    hab: function (id, k, v) {
      var h = (S.habits || []).filter(function (x) { return x.id === id; })[0]; if (!h) return;
      function put(o) { o.rem = Object.assign({}, o.rem || {}); if (k === 'on') o.rem.on = !!v; else o.rem.t1 = v || ''; if (k === 't1' && v) o.rem.on = true; }
      put(h); (h.vs || []).forEach(function (x) { if (!x.to && x.rem) put(x); });
      try { save(); } catch (e) { } sync(); render();
    },
    view: view
  };
  function mountNew() {
    if (typeof tab === 'undefined' || tab !== 'set' || window.__setSec !== 'ntf') return;
    var sd = document.getElementById('sdash'); if (!sd || !sd.children[1]) return; var body = sd.children[1];
    if (body.getAttribute('data-nu')) return; body.setAttribute('data-nu', '1');
    body.textContent = ''; body.appendChild(document.createRange().createContextualFragment(view()));
  }
  if (!document.getElementById('hm-ntfui-css')) {
    var c = document.createElement('style'); c.id = 'hm-ntfui-css';
    c.textContent = '.nu-adv{border-radius:20px;border:1px solid color-mix(in srgb,currentColor 14%,transparent);padding:4px 10px 10px}.nu-adv>summary{min-height:48px;display:flex;align-items:center;font-weight:800;font-size:.92rem;cursor:pointer}.nu-adv .nu-c{margin-top:8px}' +
      '.nu{display:flex;flex-direction:column;gap:10px;padding-bottom:12px}' +
      '.nu-hero{border-radius:22px;padding:14px;border:1px solid color-mix(in srgb,currentColor 16%,transparent);background:linear-gradient(135deg,color-mix(in srgb,#0d9488 24%,transparent),color-mix(in srgb,#4f46e5 20%,transparent))}.nu-hero.off{background:color-mix(in srgb,currentColor 6%,transparent)}' +
      '.nu-hr{display:flex;align-items:center;gap:12px}.nu-bell{font-size:2rem;line-height:1}.nu-ht{flex:1;min-width:0}.nu-ht b{display:block;font-size:1.08rem}.nu-ht small{display:block;opacity:.72;font-size:.78rem;margin-top:2px;line-height:1.4}' +
      '.nu-c{border-radius:20px;padding:12px 14px;border:1px solid color-mix(in srgb,currentColor 14%,transparent);background:color-mix(in srgb,currentColor 5%,transparent)}' +
      '.nu-t{font-weight:800;font-size:.95rem;margin-bottom:8px;display:flex;align-items:center;gap:6px}.nu-t em{font-style:normal;font-size:.72rem;opacity:.6;border:1px solid #8885;border-radius:999px;padding:0 7px}' +
      '.nu-h{font-size:.76rem;opacity:.62;margin-top:6px;line-height:1.5}' +
      '.nu-ac{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}.nu-ac button,.nu-ft button{flex:1 1 auto;min-height:44px;padding:8px 10px;border-radius:14px;border:1px solid color-mix(in srgb,currentColor 22%,transparent);background:color-mix(in srgb,currentColor 7%,transparent);color:inherit;font:inherit;font-size:.88rem}.nu-ft{margin-top:0}' +
      '.nu-seg{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.nu-seg.sm{display:flex;gap:4px}.nu-seg button{min-height:44px;border-radius:14px;border:1px solid color-mix(in srgb,currentColor 20%,transparent);background:transparent;color:inherit;font:inherit;font-size:.78rem;padding:4px 2px}.nu-seg.sm button{padding:4px 10px;min-width:40px;font-size:.85rem}.nu-seg button span{display:block;font-size:1.15rem}' +
      '.nu-seg button.on{background:linear-gradient(135deg,#0d9488,#4f46e5);color:#fff;border-color:transparent;font-weight:800}' +
      '.nu-sw{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:48px;padding:6px 0;cursor:pointer;border-top:1px solid color-mix(in srgb,currentColor 9%,transparent)}.nu-t+.nu-sw{border-top:0}.nu-tx{flex:1;min-width:0}.nu-tx b{display:block;font-size:.9rem;font-weight:700}.nu-tx small{display:block;font-size:.74rem;opacity:.62;margin-top:1px;line-height:1.35}' +
      '.nu-sw input{position:absolute;opacity:0;width:1px;height:1px}.nu-k{position:relative;flex:none;width:46px;height:28px;border-radius:999px;background:color-mix(in srgb,currentColor 24%,transparent);transition:background .2s}.nu-k:after{content:"";position:absolute;top:3px;inset-inline-start:3px;width:22px;height:22px;border-radius:50%;background:#fff;box-shadow:0 1px 4px #0006;transition:inset-inline-start .2s}' +
      '.nu-sw input:checked+.nu-k{background:linear-gradient(135deg,#0d9488,#4f46e5)}.nu-sw input:checked+.nu-k:after{inset-inline-start:21px}.nu-sw input:focus-visible+.nu-k{outline:2px solid #4c8dff;outline-offset:2px}.nu-m{border:0;padding:0;min-height:0}.nu-s{border:0;padding:0;min-height:0}' +
      '.nu-g{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}.nu-tm{display:flex;flex-direction:column;gap:4px;font-size:.78rem}.nu-tm span{opacity:.75}.nu-tm input,.nu-hb input[type=time],.nu-r select{min-height:44px;border-radius:12px;border:1px solid color-mix(in srgb,currentColor 22%,transparent);background:transparent;color:inherit;font:inherit;padding:0 8px;box-sizing:border-box;width:100%}' +
      '.nu-r{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:8px;font-size:.88rem}.nu-r select{width:auto;min-width:96px}' +
      '.nu-hb{display:flex;align-items:center;gap:8px;min-height:52px;padding:4px 0;border-top:1px solid color-mix(in srgb,currentColor 9%,transparent)}.nu-hb:first-of-type{border-top:0}.nu-hn{flex:1;min-width:0;font-size:.9rem;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.nu-hb input[type=time]{width:112px;flex:none}.nu-hb:not(.on) input[type=time]{opacity:.5}';
    document.head.appendChild(c);
  }
  var _r = render; render = function () { var r = _r.apply(this, arguments); try { mountNew(); } catch (e) { console.error('ntfui', e); } return r; }; window.render = render;
})();
