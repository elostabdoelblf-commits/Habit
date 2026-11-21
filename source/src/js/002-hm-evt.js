/* hm-evt: تنفيذ معالجات الأحداث البسيطة (data-hm-click/change/input="fn('x',1)") بالتفويض على document
   بدون eval ولا inline handlers — عشان نقدر نشدّد الـ CSP. الصيغة المدعومة: اسم.دالة(وسائط) ؛ الوسائط:
   نص بعلامات تنصيص ' أو " ، رقم، true/false/null/undefined، this، this.value، +this.value، this.checked.
   ويدعم تسلسل استدعاءات مفصولة بـ ; (بتتنفّذ بالترتيب وبتقف عند أول خطأ زي الـ inline handler). */
(function () {
  var ATTR = { click: 'data-hm-click', change: 'data-hm-change', input: 'data-hm-input', keydown: 'data-hm-keydown', paste: 'data-hm-paste', toggle: 'data-hm-toggle', error: 'data-hm-error', dragover: 'data-hm-dragover', dragleave: 'data-hm-dragleave', drop: 'data-hm-drop', mousedown: 'data-hm-mousedown' };
  var CAPT = { toggle: 1, error: 1 };   /* أحداث ما بتعمل bubble */
  var CALL = /^\s*([A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)*)\s*\(([\s\S]*)\)\s*;?\s*$/;
  var ARG = /\s*(?:'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)"|([+-]?\d+(?:\.\d+)?)|(true|false|null|undefined)|(\+?this(?:\.value|\.checked|\.textContent|\.open|\.dataset\.[A-Za-z_]\w*)?|!this\.checked|event))\s*(?:,|$)/y;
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
  function split(src) { /* تقسيم على ; خارج علامات التنصيص */
    var out = [], q = '', cur = '', i, c;
    for (i = 0; i < src.length; i++) {
      c = src[i];
      if (q) { cur += c; if (c === '\\') { cur += src[++i] || ''; } else if (c === q) q = ''; }
      else if (c === "'" || c === '"') { q = c; cur += c; }
      else if (c === ';') { out.push(cur); cur = ''; }
      else cur += c;
    }
    out.push(cur);
    return out.filter(function (x) { return /\S/.test(x); });
  }
  var DENY = /^(?:eval|Function|setTimeout|setInterval|execScript|importScripts|open|fetch|XMLHttpRequest|document\.(?:write|writeln)|location(?:\..*)?|constructor|__proto__)$/;
  function resolve(p) {
    var parts = p.name.split('.'), o = window, i;
    for (i = 0; i < parts.length - 1; i++) { o = o && o[parts[i]]; }
    var f = o && o[parts[parts.length - 1]];
    return { f: f, o: parts.length > 1 ? o : window };
  }
  function call(el, src, ev) {
    var segs = split(src), ps = [], i, r;
    for (i = 0; i < segs.length; i++) {
      ps.push(parse(segs[i]));
      if (!ps[i]) { if (!warned[src]) { warned[src] = 1; console.warn('hm-evt: صيغة غير مدعومة', src); } return; }
      r = DENY.test(ps[i].name) ? {} : resolve(ps[i]);
      if (typeof r.f !== 'function') { if (!warned[ps[i].name]) { warned[ps[i].name] = 1; console.warn('hm-evt: دالة غير موجودة', ps[i].name); } return; }
    }
    try {
      for (i = 0; i < ps.length; i++) {
        r = resolve(ps[i]);
        r.f.apply(r.o, ps[i].args.map(function (a) {
          if (!a.e) return a.s;
          var x = a.e;
          return x === 'this' ? el : x === 'this.value' ? el.value : x === '+this.value' ? +el.value : x === 'this.checked' ? el.checked : x === '!this.checked' ? !el.checked : x === 'this.textContent' ? el.textContent : x === 'this.open' ? el.open : x === 'event' ? ev : x.indexOf('this.dataset.') === 0 ? el.dataset[x.slice(13)] : undefined;
        }));
      }
    } catch (x) { setTimeout(function () { throw x; }); }
  }
  function run(e) {
    var a = ATTR[e.type], n = e.target;
    if (n && n.nodeType !== 1) n = n.parentElement;
    while (n && n.nodeType === 1) {
      if (n.hasAttribute(a)) call(n, n.getAttribute(a), e);
      if (e.cancelBubble) break;
      n = n.parentElement;
    }
  }
  Object.keys(ATTR).forEach(function (t) { document.addEventListener(t, run, !!CAPT[t]); });
  window.__hmEvt = { parse: parse, split: split };
})();
