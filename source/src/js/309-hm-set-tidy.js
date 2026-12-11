/* ترتيب الإعدادات: كروت الترحيب/النسخة الاحتياطية/البيانات كانت بتتكرر أسفل وأعلى كل قسم؛ دلوقتي كل كارت يظهر في قسمه بس. */
(function () {
  if (window.__hmSetTidy) return; window.__hmSetTidy = 1;
  var busy = false;
  function kind(n) {
    if (!n || n.nodeType !== 1) return '';
    if (n.id === 'hmwSet') return 'app';
    if (n.id === 'x2') return 'bk';
    if (!n.classList || !n.classList.contains('card')) return '';
    var t = (n.textContent || '').slice(0, 80);
    if (t.indexOf('💾') < 0) return '';
    return /نسخة احتياطية|Backup|Copia|Sauvegarde|Backup|Sicherung|备份/i.test(t.slice(0, 30)) ? 'bk' : 'prv';
  }
  function tidy() {
    if (busy || typeof tab === 'undefined' || tab !== 'set') return;
    var v = document.getElementById('v'), sd = v && v.querySelector('#sdash');
    if (!sd || !sd.children[1]) return;
    busy = true;
    try {
      var sec = window.__setSec || null, body = sd.children[1];
      Array.prototype.slice.call(v.children).concat(Array.prototype.slice.call(body.children)).forEach(function (n) {
        if (n === sd) return;
        var k = kind(n); if (!k) return;
        var show = k === 'app' ? sec === 'app' : k === 'bk' ? (sec === null || sec === 'prv') : sec === 'prv';
        if (show && sec && n.parentNode !== body) body.appendChild(n);
        n.style.display = show ? '' : 'none';
      });
    } catch (e) { }
    busy = false;
  }
  var _r = render;
  render = function () { var r = _r.apply(this, arguments); try { tidy(); } catch (e) { } return r; };
  try {
    var v0 = document.getElementById('v');
    if (v0 && window.MutationObserver) {
      var raf = 0;
      new MutationObserver(function () { if (busy || raf) return; raf = requestAnimationFrame(function () { raf = 0; tidy(); }); }).observe(v0, { childList: true });
    }
  } catch (e) { }
  tidy();
})();
