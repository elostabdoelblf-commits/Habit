/* ===== سايرون: التراجع عن آخر أمر (عادات/مهام/ملاحظات) =====
   قول «تراجع» أو «الغي آخر أمر» خلال 5 دقايق من أمر غيّر بياناتك → بيرجّع الأجزاء اللي الأمر غيّرها بس.
   الأمان: لو نفس البيانات اتغيّرت بعد الأمر (من التطبيق أو أمر تاني) مش بيتراجع عشان ما يمسحش شغلك.
   أوامر الهاتف (مكالمة، رسالة، فتح تطبيق…) مش قابلة للتراجع. */
(function () {
  'use strict';
  if (window.hmSirenUndo) return;
  var WIN = 5 * 60 * 1000, MERGE = 8000, last = null;

  function tr(a, b) { try { return typeof window.__hmTr === 'function' ? window.__hmTr(a, b) : a; } catch (e) { return a; } }
  function keys() { try { return Object.keys(S); } catch (e) { return []; } }
  function js(v) { try { return v === undefined ? undefined : JSON.stringify(v); } catch (e) { return undefined; } }
  function snap() { var m = {}; keys().forEach(function (k) { m[k] = js(S[k]); }); return m; }
  function norm(t) {
    return String(t || '').replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
      .replace(/[.,،؟?!؛:"']/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
  }
  var RE = [
    /^(?:ا?تراجع|undo)(?: عن)?(?: (?:اخر|الاخير))?(?: (?:امر|حاجه|عمليه|طلب))?(?: (?:ده|دا|دي))?$/,
    /^(?:الغي|الغاء) (?:اخر|الاخير|اللي فات|اللي حصل)(?: (?:امر|حاجه|عمليه|طلب))?$/,
    /^(?:ارجع|رجع) (?:في|عن) كلامك$/,
    /^مش قصدي$/
  ];
  function isUndo(t) { var n = norm(t); if (!n || n.length > 40) return false; return RE.some(function (r) { return r.test(n); }); }

  function record(before, label) {
    var after = snap(), ch = {}, any = false, all = {};
    Object.keys(before).concat(Object.keys(after)).forEach(function (k) { all[k] = 1; });
    Object.keys(all).forEach(function (k) { if (before[k] !== after[k]) { ch[k] = { b: before[k], a: after[k] }; any = true; } });
    if (!any) return;
    var now = Date.now();
    if (last && now - last.at < MERGE) {
      Object.keys(ch).forEach(function (k) { last.keys[k] = last.keys[k] ? { b: last.keys[k].b, a: ch[k].a } : ch[k]; });
      last.at = now;
    } else last = { at: now, label: String(label || '').slice(0, 60), keys: ch };
  }

  function flush() {
    try { save(); } catch (e) { }
    try { typeof saveFlush === 'function' && saveFlush(); } catch (e) { }
    try { localStorage.setItem('hm_bg_dirty', String(Date.now())); } catch (e) { }
    try { window.__pv++; } catch (e) { }
    try { render(); } catch (e) { }
  }

  function undo() {
    if (!last) return tr('مفيش حاجة أتراجع عنها', 'Nothing to undo');
    if (Date.now() - last.at > WIN) { last = null; return tr('عدّى وقت كتير على آخر أمر، مش هقدر أتراجع', 'Too much time has passed to undo'); }
    var cur = snap(), ok = Object.keys(last.keys).every(function (k) { return cur[k] === last.keys[k].a; });
    if (!ok) { last = null; return tr('البيانات اتغيّرت بعد الأمر ده، فمش هتراجع عشان ما أمسحش شغلك', 'Your data changed after that command, so I will not undo it'); }
    var l = last; last = null;
    Object.keys(l.keys).forEach(function (k) {
      var b = l.keys[k].b;
      if (b === undefined) delete S[k]; else { try { S[k] = JSON.parse(b); } catch (e) { } }
    });
    flush();
    return '↩️ ' + tr('اتراجعت عن: ', 'Undid: ') + (l.label || tr('آخر أمر', 'the last command'));
  }

  function wrapSync(name) {
    var f = window[name]; if (typeof f !== 'function') return;
    window[name] = function (txt) {
      if (isUndo(txt)) return undo();
      var b = snap(), r = f.apply(this, arguments);
      try { if (r) record(b, txt); } catch (e) { }
      return r;
    };
  }
  wrapSync('hmBgLocal');
  var g = window.hmBgRun;
  if (typeof g === 'function') {
    window.hmBgRun = async function (txt) {
      if (isUndo(txt)) return { ok: true, msg: undo() };
      var b = snap(), r = await g.apply(this, arguments);
      try { record(b, txt); } catch (e) { }
      return r;
    };
  }
  window.hmSirenUndo = { isUndo: isUndo, undo: undo, peek: function () { return last ? { label: last.label, keys: Object.keys(last.keys) } : null; } };
})();
