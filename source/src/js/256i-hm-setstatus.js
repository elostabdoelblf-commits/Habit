/* hm-setstatus: شريط حالة في أول الإعدادات (مزامنة / آخر نسخة / تذكيرات) — كل بلاطة بتفتح القسم المناسب.
   قراءة فقط؛ مفيش بيانات بتتغيّر. */
(function () {
  function tr(a, b) { var L = 'ar'; try { L = LGR(); } catch (x) { } return L === 'ar' ? a : b; }
  function el(tag, cls, txt) { var n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; }
  function gs(k) { try { return localStorage.getItem(k) || ''; } catch (x) { return ''; } }
  var D = /^\d{4}-\d{2}-\d{2}$/;
  function ago(d) {
    if (!D.test(d || '')) return null; var n = Math.round((new Date(T) - new Date(d)) / 864e5); return n < 0 ? 0 : n;
  }
  function agoTxt(n) { return n === 0 ? tr('النهارده', 'Today') : n === 1 ? tr('امبارح', 'Yesterday') : tr('قبل ' + n + ' يوم', n + ' days ago'); }
  function user() { try { return JSON.parse(localStorage.getItem('hm_user') || 'null'); } catch (x) { return null; } }
  function tiles() {
    var u = user(), out = [], cloud = ago(gs('hm_lbC')), dates = [(S.set || {}).lb, gs('hm_lbE'), gs('hm_lbC')].filter(function (x) { return D.test(x || ''); }).sort(), lastB = dates.length ? ago(dates[dates.length - 1]) : null;
    /* المزامنة */
    if (!u || u.t === 'guest') out.push({ ic: '☁️', t: tr('المزامنة', 'Sync'), v: tr('غير مفعّلة', 'Off'), c: 'gold', sec: 'acc' });
    else if (cloud == null) out.push({ ic: '☁️', t: tr('المزامنة', 'Sync'), v: tr('لسه ما تمّتش', 'Not yet'), c: 'gold', sec: 'acc' });
    else out.push({ ic: '☁️', t: tr('المزامنة', 'Sync'), v: agoTxt(cloud), c: cloud <= 3 ? 'ok' : 'gold', sec: 'acc' });
    /* آخر نسخة */
    out.push({ ic: '💾', t: tr('آخر نسخة', 'Last backup'), v: lastB == null ? tr('مفيش نسخة', 'None') : agoTxt(lastB), c: lastB == null ? 'bad' : lastB <= 3 ? 'ok' : lastB <= 7 ? 'gold' : 'bad', sec: 'prv' });
    /* التذكيرات */
    var n = (S.habits || []).filter(function (h) { return h && !h.ar && h.rem && h.rem.on; }).length, perm = 'granted';
    try { if (!window.AndroidBridge && window.Notification) perm = Notification.permission; } catch (x) { }
    out.push({ ic: '🔔', t: tr('التذكيرات', 'Reminders'), v: !n ? tr('مفيش تذكيرات', 'None set') : perm === 'denied' ? tr('ممنوعة من النظام', 'Blocked') : n + ' ' + tr('تذكير', 'on'), c: !n ? 'mut' : perm === 'denied' ? 'bad' : 'ok', sec: 'ntf' });
    return out;
  }
  function css() {
    if (document.getElementById('hm-st-css')) return;
    var s = document.createElement('style'); s.id = 'hm-st-css';
    s.textContent = '#hm-st{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:0 0 12px}' +
      '#hm-st button{display:flex;flex-direction:column;align-items:flex-start;gap:2px;min-height:76px;padding:10px;border-radius:14px;border:1px solid var(--ln);background:var(--card);color:inherit;font:inherit;text-align:start;position:relative}' +
      '#hm-st .st-ic{font-size:1.2rem}#hm-st .st-t{font-size:.72rem;opacity:.7}#hm-st .st-v{font-size:.86rem;font-weight:800;line-height:1.25}' +
      '#hm-st i{position:absolute;top:10px;inset-inline-end:10px;width:9px;height:9px;border-radius:50%;background:var(--hm-ok,#22c55e)}' +
      '#hm-st .gold i{background:var(--hm-gold,#f5b83d)}#hm-st .bad i{background:var(--hm-bad,#ef5b5b)}#hm-st .mut i{background:var(--ln)}';
    document.head.appendChild(s);
  }
  window.hmStOpen = function (id) {
    if (!/^(acc|ntf|prv|app|ai|hab|ana|sys|adv)$/.test(String(id))) return;
    window.__setSec = id; render(); scrollTo(0, 0);
  };
  function inject() {
    if (typeof tab === 'undefined' || tab !== 'set' || window.__setSec) return;
    var root = document.getElementById('sdash'); if (!root || document.getElementById('hm-st')) return;
    var head = root.children[0]; if (!head) return;
    css(); var w = el('div'); w.id = 'hm-st'; w.setAttribute('role', 'group'); w.setAttribute('aria-label', tr('حالة التطبيق', 'App status'));
    tiles().forEach(function (x) {
      var b = el('button', x.c); b.type = 'button'; b.setAttribute('data-hm-click', "hmStOpen('" + x.sec + "')");
      b.append(el('span', 'st-ic', x.ic), el('span', 'st-t', x.t), el('span', 'st-v', x.v), el('i'));
      b.setAttribute('aria-label', x.t + ': ' + x.v); w.appendChild(b);
    });
    var anchor = document.getElementById('hmAcc') || head.querySelector('h2');
    if (anchor) anchor.after(w); else head.prepend(w);
  }
  var _r = render;
  render = function () { var r = _r.apply(this, arguments); try { inject(); } catch (x) { console.error('setstatus', x); } return r; };
  window.render = render;
  window.__hmSetSt = { tiles: tiles };
})();
