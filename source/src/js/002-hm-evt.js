/* hm-evt: تنفيذ معالجات الأحداث البسيطة (data-hm-click/change/input="fn('x',1)") بالتفويض على document
   بدون eval ولا inline handlers — عشان نقدر نشدّد الـ CSP. الصيغة المدعومة: اسم.دالة(وسائط) ؛ الوسائط:
   نص بعلامات تنصيص ' أو " ، رقم، true/false/null/undefined، this، this.value، +this.value، this.checked. */
(function () {
  var ATTR = { click: 'data-hm-click', change: 'data-hm-change', input: 'data-hm-input' };
  var CALL = /^\s*([A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)*)\s*\(([\s\S]*)\)\s*;?\s*$/;
  var ARG = /\s*(?:'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)"|([+-]?\d+(?:\.\d+)?)|(true|false|null|undefined)|(\+?this(?:\.value|\.checked)?))\s*(?:,|$)/y;
  var ESC = { n: '\n', t: '\t', r: '\r' };
  function unq(s) { return s.replace(/\\(.)/g, function (_, c) { return ESC[c] || c; }); }
  function parse(src) {
    var m = CALL.exec(src); if (!m) return null;
    var body = m[2], args = [], i = 0;
    if (!/\S/.test(body)) return { name: m[1], args: args };
    while (i < body.length) {
      ARG.lastIndex = i; var a = ARG.exec(body);
      if (!a || a[0].length === 0) return null;
      i = ARG.lastIndex;
      if (a[1] !== undefined) args.push({ s: unq(a[1]) });
      else if (a[2] !== undefined) args.push({ s: unq(a[2]) });
      else if (a[3] !== undefined) args.push({ s: +a[3] });
      else if (a[4] !== undefined) args.push({ s: a[4] === 'true' ? true : a[4] === 'false' ? false : a[4] === 'null' ? null : undefined });
      else args.push({ e: a[5] });
    }
    return { name: m[1], args: args };
  }
  var warned = {};
  function call(el, src) {
    var p = parse(src);
    if (!p) { if (!warned[src]) { warned[src] = 1; console.warn('hm-evt: صيغة غير مدعومة', src); } return; }
    var parts = p.name.split('.'), o = window, i;
    for (i = 0; i < parts.length - 1; i++) { o = o && o[parts[i]]; }
    var f = o && o[parts[parts.length - 1]];
    if (typeof f !== 'function') { if (!warned[p.name]) { warned[p.name] = 1; console.warn('hm-evt: دالة غير موجودة', p.name); } return; }
    var args = p.args.map(function (a) {
      if (!a.e) return a.s;
      return a.e === 'this' ? el : a.e === 'this.value' ? el.value : a.e === '+this.value' ? +el.value : a.e === 'this.checked' ? el.checked : undefined;
    });
    try { f.apply(parts.length > 1 ? o : window, args); } catch (x) { setTimeout(function () { throw x; }); }
  }
  function run(e) {
    var a = ATTR[e.type], n = e.target;
    if (n && n.nodeType !== 1) n = n.parentElement;
    while (n && n.nodeType === 1) {
      if (n.hasAttribute(a)) call(n, n.getAttribute(a));
      if (e.cancelBubble) break;
      n = n.parentElement;
    }
  }
  Object.keys(ATTR).forEach(function (t) { document.addEventListener(t, run, false); });
  window.__hmEvt = { parse: parse };
})();
