/* hm-voicenote: تسجيل صوتي داخل الملاحظات. زر «🎙️ تسجيل صوتي» جنب المرفقات → تسجيل بالمايك → معاينة → إرفاق بالملاحظة
   (بيتخزّن زي أي مرفق صوتي عن طريق nxAdd وبيتشغّل في كارت الملاحظة بمشغّل الصوت العادي).
   الميكروفون بيتقفل فورًا عند الإيقاف أو الخروج من شاشة الملاحظات. */
(function () {
  function tr(a, b) { var L = 'ar'; try { L = LGR(); } catch (x) { } return L === 'ar' ? a : b; }
  function el(tag, cls, txt) { var n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; }
  function say(m) { try { toast(m); } catch (e) { } }
  var MAXS = 600, REC = null, chunks = [], stream = null, t0 = 0, tick = 0, drop = false, PREV = null, mt = '';
  function pick() { var c = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus']; if (!window.MediaRecorder) return ''; for (var i = 0; i < c.length; i++) { try { if (MediaRecorder.isTypeSupported(c[i])) return c[i]; } catch (e) { } } return ''; }
  function ext(t) { return /mp4/.test(t) ? 'm4a' : /ogg/.test(t) ? 'ogg' : 'webm'; }
  function fmt(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + (s % 60 < 10 ? '0' : '') + (s % 60); }
  function release() { try { clearInterval(tick); } catch (e) { } tick = 0; if (stream) { try { stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) { } stream = null; } }
  function css() {
    if (document.getElementById('hm-vn-css')) return;
    var s = document.createElement('style'); s.id = 'hm-vn-css';
    s.textContent = '#hm-vn{margin-top:8px;padding:10px;border-radius:14px;border:1px solid var(--ln);background:var(--card);display:flex;flex-direction:column;gap:8px}' +
      '#hm-vn .vn-r{display:flex;align-items:center;gap:10px;flex-wrap:wrap}#hm-vn .vn-t{font-weight:800;font-variant-numeric:tabular-nums}' +
      '#hm-vn .vn-d{width:12px;height:12px;border-radius:50%;background:#e5484d;animation:vnp 1s infinite}@keyframes vnp{50%{opacity:.25}}' +
      '#hm-vn audio{width:100%}#hm-vn button{min-height:44px}';
    document.head.appendChild(s);
  }
  function anchor() { var b = document.querySelector('#nx_card button[data-hm-click="hmClk(\'nx_f2\')"]'); return b; }
  function paint() {
    var old = document.getElementById('hm-vn'); if (old) old.remove();
    var oldb = document.getElementById('hm-vn-btn'); if (oldb) oldb.remove();
    if (typeof tab === 'undefined' || tab !== 'notes') return;
    var a = anchor(); if (!a) return; css();
    var row = a.parentNode;
    if (!REC && !PREV) {
      var b = el('button', '', '🎙️ ' + tr('تسجيل صوتي', 'Voice note')); b.id = 'hm-vn-btn'; b.type = 'button'; b.setAttribute('data-hm-click', 'hmVnStart()'); a.after(b); return;
    }
    var bar = el('div'); bar.id = 'hm-vn'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', tr('تسجيل صوتي', 'Voice note'));
    var r = el('div', 'vn-r');
    if (REC) {
      r.append(el('span', 'vn-d'), el('span', 'vn-t', tr('جاري التسجيل ', 'Recording ') + fmt((Date.now() - t0) / 1000)));
      r.lastChild.id = 'hm-vn-t';
      var st = el('button', 'pri', '⏹ ' + tr('إيقاف', 'Stop')); st.type = 'button'; st.setAttribute('data-hm-click', 'hmVnStop()');
      var cn = el('button', '', '✕ ' + tr('إلغاء', 'Cancel')); cn.type = 'button'; cn.setAttribute('data-hm-click', 'hmVnCancel()');
      r.append(st, cn); bar.appendChild(r);
    } else {
      r.appendChild(el('span', 'vn-t', '🎙️ ' + tr('معاينة التسجيل · ', 'Preview · ') + fmt(PREV.dur)));
      var au = el('audio'); au.controls = true; au.src = PREV.url; au.preload = 'metadata';
      var ok = el('button', 'pri', '✓ ' + tr('إرفاق بالملاحظة', 'Attach to note')); ok.type = 'button'; ok.setAttribute('data-hm-click', 'hmVnAttach()');
      var no = el('button', '', '🗑️ ' + tr('تجاهل', 'Discard')); no.type = 'button'; no.setAttribute('data-hm-click', 'hmVnDiscard()');
      var r2 = el('div', 'vn-r'); r2.append(ok, no); bar.append(r, au, r2);
    }
    row.after(bar);
  }
  function onStop() {
    var dur = (Date.now() - t0) / 1000, t = (REC && REC.mimeType) || mt || 'audio/webm', was = drop; release(); REC = null;
    if (was || !chunks.length) { chunks = []; drop = false; paint(); return; }
    var blob = new Blob(chunks, { type: t }); chunks = [];
    PREV = { blob: blob, url: URL.createObjectURL(blob), dur: dur }; paint();
  }
  window.hmVnStart = async function () {
    if (REC || PREV) return;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) return say(tr('التسجيل الصوتي مش متاح هنا', 'Voice recording is not available here'));
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
    catch (e) { return say(tr('محتاج إذن الميكروفون عشان تسجّل', 'Microphone permission is needed')); }
    try {
      mt = pick(); REC = new MediaRecorder(stream, mt ? { mimeType: mt } : undefined); chunks = []; drop = false;
      REC.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); }; REC.onstop = onStop; REC.start(1000);
    } catch (e) { release(); REC = null; return say(tr('تعذّر بدء التسجيل', 'Could not start recording')); }
    t0 = Date.now();
    tick = setInterval(function () { var s = (Date.now() - t0) / 1000, n = document.getElementById('hm-vn-t'); if (n) n.textContent = tr('جاري التسجيل ', 'Recording ') + fmt(s); if (s >= MAXS) hmVnStop(); }, 500);
    paint(); try { navigator.vibrate && navigator.vibrate(20); } catch (e) { }
  };
  window.hmVnStop = function () { if (REC && REC.state !== 'inactive') { try { REC.stop(); } catch (e) { onStop(); } } };
  window.hmVnCancel = function () { drop = true; if (REC && REC.state !== 'inactive') { try { REC.stop(); } catch (e) { onStop(); } } else { release(); REC = null; paint(); } };
  window.hmVnDiscard = function () { if (PREV) { try { URL.revokeObjectURL(PREV.url); } catch (e) { } PREV = null; } paint(); };
  window.hmVnAttach = async function () {
    if (!PREV) return; var p = PREV, d = new Date(), n = 'تسجيل صوتي ' + (d.getHours() < 10 ? '0' : '') + d.getHours() + '-' + (d.getMinutes() < 10 ? '0' : '') + d.getMinutes() + '.' + ext(p.blob.type);
    PREV = null; try { URL.revokeObjectURL(p.url); } catch (e) { }
    try { await window.nxAdd({ files: [new File([p.blob], n, { type: p.blob.type || 'audio/webm' })], value: '' }); say('🎙️ ' + tr('اتضاف التسجيل (' + fmt(p.dur) + ')', 'Voice note added (' + fmt(p.dur) + ')')); }
    catch (e) { say(tr('تعذّر إرفاق التسجيل', 'Could not attach the recording')); }
    paint();
  };
  var _r = render;
  render = function () {
    var r = _r.apply(this, arguments);
    try { if (tab !== 'notes' && (REC || PREV)) { if (REC) { drop = true; try { REC.stop(); } catch (e) { release(); REC = null; } } if (PREV) { try { URL.revokeObjectURL(PREV.url); } catch (e) { } PREV = null; } } paint(); } catch (x) { console.error('voicenote', x); }
    return r;
  };
  window.render = render;
  window.__hmVn = { state: function () { return { rec: !!REC, prev: !!PREV }; } };
})();
