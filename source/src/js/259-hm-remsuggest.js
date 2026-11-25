/* hm-remsuggest: اقتراح وقت تذكير أفضل من وقت الإنجاز الفعلي. حتمي (من غير AI) وبسيط:
   1) أول ما العادة تتسجّل «تمّت» النهارده بنحفظ وقت الإنجاز (log.ct = HH:MM).
   2) لو للعادة تذكير واحد (t1) وعندنا >=5 إنجازات في آخر 30 يوم ووسيط وقت الإنجاز بعيد عن التذكير >=40 دقيقة،
      بنقترح تذكير قبل الوسيط بـ15 دقيقة. التطبيق بيتم بموافقتك بس، وممكن تأجّل الاقتراح 14 يوم. */
(function () {
  function tr(a, b) { var L = 'ar'; try { L = LGR(); } catch (x) { } return L === 'ar' ? a : (L === 'en' ? b : ((window.HM_NT && HM_NT[L] && HM_NT[L][b]) || b)); }
  function hhmm(m) { m = ((Math.round(m) % 1440) + 1440) % 1440; return String(m / 60 | 0).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); }
  function mins(t) { return +t.slice(0, 2) * 60 + +t.slice(3, 5); }
  var OK = /^\d{2}:\d{2}$/;

  /* 1) تسجيل وقت الإنجاز */
  var op = window.put;
  if (typeof op === 'function') {
    window.put = function (d, id, p) {
      try {
        if (p && p.l > 0 && d === T && !p.ct) {
          var o = (S.logs && S.logs[d] && S.logs[d][id]) || {};
          if (!(o.l > 0) && !o.ct) { var n = new Date(); p = Object.assign({}, p, { ct: String(n.getHours()).padStart(2, '0') + ':' + String(n.getMinutes()).padStart(2, '0') }); }
        }
      } catch (x) { }
      return op.call(this, d, id, p);
    };
  }

  /* 2) الاقتراحات */
  function median(a) { a = a.slice().sort(function (x, y) { return x - y; }); var k = a.length >> 1; return a.length % 2 ? a[k] : (a[k - 1] + a[k]) / 2; }
  function suggestions() {
    var out = [], off = ((S.set || {}).remSugOff) || {};
    (S.habits || []).forEach(function (h) {
      if (!h || h.ar || h.prio >= 3) return;
      var r = h.rem; if (!r || !r.on || !OK.test(r.t1 || '') || r.t2 || +r.ev > 0) return;
      if ((h.vs || []).some(function (v) { return v && v.rem; })) return;
      if (off[h.id] && off[h.id] > T) return;
      var xs = [];
      for (var i = 0; i < 30; i++) {
        var d = addD(T, -i), l = (S.logs && S.logs[d] && S.logs[d][h.id]) || {};
        if (l.l > 0 && OK.test(l.ct || '')) xs.push(mins(l.ct));
      }
      if (xs.length < 5) return;
      var med = median(xs), cur = mins(r.t1), diff = med - cur;
      if (Math.abs(diff) < 40) return;
      var sug = Math.max(0, Math.round((med - 15) / 5) * 5);
      if (hhmm(sug) === r.t1) return;
      out.push({ id: h.id, name: h.name, cur: r.t1, sug: hhmm(sug), med: hhmm(med), n: xs.length, diff: Math.abs(diff) });
    });
    return out.sort(function (a, b) { return b.diff - a.diff; });
  }
  function card(s) {
    var e2 = typeof e === 'function' ? e : function (x) { return String(x).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
    return '<section class="hm-sec" id="hm-rs-sec"><div class="hm-h"><span>⏰ ' + tr('اقتراح تذكير أذكى', 'Smarter reminder') + '</span></div>'
      + '<div class="hm-box" id="hm-rs-card" role="status"><div>' + tr('بتنفّذ «', 'You usually finish “') + e2(s.name) + tr('» عادةً حوالي ', '” around ') + '<b>' + s.med + '</b>' + tr(' (آخر ', ' (last ') + s.n + tr(' مرّة)، وتذكيرك الحالي ', ' times), but your reminder is at ') + '<b>' + s.cur + '</b>.</div>'
      + '<div class="mut" style="margin-top:4px">' + tr('الأنسب: تذكير الساعة ', 'Better: remind at ') + '<b>' + s.sug + '</b>.</div>'
      + '<div class="row" style="gap:8px;margin-top:8px"><button class="btn" data-hm-click="hmRsApply(\'' + e2(s.id) + '\')">' + tr('طبّق', 'Apply') + '</button><button class="btn ghost" data-hm-click="hmRsLater(\'' + e2(s.id) + '\')">' + tr('مش دلوقتي', 'Not now') + '</button></div></div></section>';
  }
  window.hmRsApply = function (id) {
    var s = suggestions().filter(function (x) { return x.id === id; })[0]; if (!s) return;
    var h = S.habits.filter(function (x) { return x.id === id; })[0]; if (!h || !h.rem) return;
    h.rem.t1 = s.sug; save(); render();
    try { toast('✅ ' + tr('اتحدّث التذكير لـ ', 'Reminder moved to ') + s.sug); } catch (x) { }
  };
  window.hmRsLater = function (id) {
    S.set = S.set || {}; S.set.remSugOff = S.set.remSugOff || {}; S.set.remSugOff[id] = addD(T, 14); save(); render();
  };
  function mount() {
    var v = document.getElementById('v'); if (!v) return;
    var old = v.querySelector('#hm-rs-sec'); if (old) old.remove();
    if (tab !== 'today' || date !== T) return;
    var s = suggestions()[0]; if (!s) return;
    var a = v.querySelector('#hm-load-sec') || v.querySelector('#td-sum') || v.querySelector('#td-habits');
    if (a) a.after(document.createRange().createContextualFragment(card(s))); /* المحتوى متعقّم بـ e() */
  }
  var oh = window.hm;
  if (typeof oh === 'function') window.hm = function () { var r = oh.apply(this, arguments); try { mount(); } catch (x) { } return r; };
  window.__hmRs = { suggestions: suggestions, mount: mount };
})();
