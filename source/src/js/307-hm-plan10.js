/* hm-plan10: سحب الأهداف في «خريطة» لإعادة تعيين الأب (نقل فرع كامل)، مع منع الدورات والتراجع. بالإمساك بمقبض ⠿ (ماوس/لمس). */
(function () {
  try {
    var A = window.__hmPlan; if (!A) return;
    var ORD = A.ORD || ['y', 'q', 'm', 'w'], DR = null, CSS = '.p10h{cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none;padding:4px 6px;opacity:.6;font-size:1rem;line-height:1}.p10h:focus-visible{outline:2px solid var(--a1,#0e7c7b)}.p2n.p10o{background:#0e7c7b33;border-radius:8px}.p2n.p10x{background:#dc262622;border-radius:8px}.p2n.p10s{opacity:.45}.p10z{margin-top:8px;padding:10px;border:2px dashed #8884;border-radius:10px;text-align:center;font-size:.8rem}.p10z.p10o{background:#0e7c7b22;border-color:#0e7c7b}';
    function idOf(n) { var b = n.querySelector('button.t'), m = b && /hmPlOpen\('([^']+)'\)/.exec(b.getAttribute('data-hm-click') || ''); return m ? m[1] : null; }
    function desc(id, x, s) { s = s || {}; if (s[x]) return false; s[x] = 1; return A.kids(x).some(function (k) { return k.id === id || desc(id, k.id, s); }); }
    function can(id, tid) {
      var a = A.item(id), t = A.item(tid); if (!a || !t || id === tid) return false;
      if (ORD.indexOf(t.lv) > ORD.indexOf(a.lv)) return false;     /* الأب لازم يكون بنفس المستوى أو أعلى */
      return !desc(tid, id);                                          /* مش من نسله (منع الدورات) */
    }
    function reparent(id, tid) {
      var a = A.item(id); if (!a) return false; var old = a.par || '';
      if (tid && !can(id, tid)) { try { toast('مينفعش تنقل الهدف هنا (لازم الأب في مستوى أعلى أو مساوٍ، ومش من فروعه)'); } catch (e) { } return false; }
      if ((tid || '') === old) return false;
      a.par = tid || ''; A.commit(1);
      try { toast(tid ? 'اتنقل تحت «' + A.item(tid).t + '»' : 'اتفك من الأب', function () { var z = A.item(id); if (z) { z.par = old; A.commit(1); } }); } catch (e) { }
      return true;
    }
    function dress() {
      if (!document.getElementById('hm-p10-css')) { var s = document.createElement('style'); s.id = 'hm-p10-css'; s.textContent = CSS; document.head.appendChild(s); }
      var cards = document.querySelectorAll('.p2in .card'); var any = 0;
      document.querySelectorAll('.p2in .p2n').forEach(function (n) {
        if (n.querySelector('.p10h')) return; var id = idOf(n); if (!id) return; any = 1; n.setAttribute('data-gid', id);
        var h = document.createElement('span'); h.className = 'p10h'; h.setAttribute('role', 'button'); h.tabIndex = 0; h.setAttribute('aria-label', 'اسحب لنقل الهدف تحت هدف تاني'); h.textContent = '⠿'; n.insertBefore(h, n.firstChild);
      });
      if (any && !document.querySelector('.p10z')) {
        var last = null; document.querySelectorAll('.p2in > .card').forEach(function (c) { if (c.querySelector('.p2n')) last = c; });
        if (last) { var z = document.createElement('div'); z.className = 'p10z'; z.setAttribute('data-gid', ''); z.textContent = 'ارمي هنا لفك الهدف من أبيه (يبقى مستقل)'; last.appendChild(z); }
      }
    }
    function tgtAt(x, y) { var e = document.elementFromPoint(x, y); return e && e.closest ? e.closest('.p2n[data-gid],.p10z') : null; }
    function clr() { document.querySelectorAll('.p10o,.p10x,.p10s').forEach(function (e) { e.classList.remove('p10o', 'p10x', 'p10s'); }); }
    document.addEventListener('pointerdown', function (e) {
      var h = e.target && e.target.closest && e.target.closest('.p10h'); if (!h) return; var n = h.closest('.p2n'); if (!n) return;
      DR = { id: n.getAttribute('data-gid'), n: n, h: h, pid: e.pointerId }; n.classList.add('p10s'); try { h.setPointerCapture(e.pointerId); } catch (x) { } e.preventDefault();
    });
    document.addEventListener('pointermove', function (e) {
      if (!DR) return; var t = tgtAt(e.clientX, e.clientY); document.querySelectorAll('.p10o,.p10x').forEach(function (z) { z.classList.remove('p10o', 'p10x'); });
      if (t) { var tid = t.getAttribute('data-gid'); t.classList.add(!tid || can(DR.id, tid) ? 'p10o' : 'p10x'); }
    });
    function end(e, cancel) {
      if (!DR) return; var d = DR; DR = null; var t = cancel ? null : tgtAt(e.clientX, e.clientY); clr();
      if (t) { var tid = t.getAttribute('data-gid'); if (tid !== d.id) reparent(d.id, tid); }
    }
    document.addEventListener('pointerup', function (e) { end(e, 0); });
    document.addEventListener('pointercancel', function (e) { end(e, 1); });
    document.addEventListener('keydown', function (e) { if (DR && e.key === 'Escape') { DR = null; clr(); } });
    var _r = render; render = function () { var r = _r.apply(this, arguments); setTimeout(function () { try { dress(); } catch (x) { } }, 0); return r; }; window.render = render;
    var tm = 0; new MutationObserver(function () { if (tm) return; tm = setTimeout(function () { tm = 0; try { dress(); } catch (x) { } }, 120); }).observe(document.body, { childList: true, subtree: true });
    window.__hmReparent = { can: can, reparent: reparent, desc: desc };
  } catch (e) { console.error('hm-plan10', e); }
})();
