/* hm-siren-pro: ترقيات سايرون من ناحية الواجهة (الجانب الأندرويد في siren_apply.py: SirenConfirm + setOpts):
   • الإعدادات > متقدم > سايرون: مفتاح «اسألني قبل أي مكالمة أو رسالة» (شغّال افتراضيًا) + سرعة النطق مع تجربة.
   • ملخص الصبح المنطوق بيضيف سطر من المدرب (التزام الأسبوع + سلسلة تحافظ عليها/عادة تبدأ بنسخة صغيرة) — محسوب محليًا.
   • فهم محلي فوري لأسئلة إضافية (كام خلصت، السلسلة، الالتزام/الأداء، ملخص اليوم، نصيحة) من غير إنترنت.
   مفيش تغيير في بيانات العادات. كل اللي بيتعمل هنا قراءة فقط. */
(function () {
  'use strict';
  if (window.__hmSirenPro) return; window.__hmSirenPro = 1;
  function nat() { try { return !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform()); } catch (e) { return false; } }
  function plug() { try { var C = window.Capacitor; return (C.Plugins && C.Plugins.Siren) || C.registerPlugin('Siren'); } catch (e) { return null; } }
  function tr(a, b) { var L = 'ar'; try { L = LGR(); } catch (e) { } return L === 'ar' ? a : b; }
  function say(m) { try { toast(m); } catch (e) { } }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function live() { return (S.habits || []).filter(function (h) { return h && !h.ar && !h.arch && !h.archived && T >= h.created; }); }
  function nm(h) { try { return ver(h, T).name || h.name; } catch (e) { return h.name; } }
  function topStreak() {
    var best = null; live().forEach(function (h) { var c = 0; try { c = cur(h); } catch (e) { } if (c >= 3 && (!best || c > best.c)) best = { h: h, c: c }; });
    return best;
  }

  /* ---------- الإعدادات ---------- */
  function build() {
    var c = el('div'); c.id = 'hm-sirenpro'; c.style.cssText = 'margin:8px 0 10px;padding:10px;border-radius:12px;border:1px solid var(--bd,#8886);line-height:1.8';
    var l1 = el('label'); l1.style.cssText = 'display:flex;gap:8px;align-items:center;min-height:44px';
    var cb = el('input'); cb.type = 'checkbox'; cb.id = 'sp-confirm'; cb.checked = true; cb.setAttribute('data-hm-change', 'hmSpConfirm(this.checked)'); l1.appendChild(cb);
    l1.appendChild(el('span', '', tr('✋ اسألني قبل أي مكالمة أو رسالة (يعيد قراءة الأمر وتقول «أيوه» أو «لأ»)', '✋ Ask me before any call or message (it re-reads the command and you say “yes” or “no”)'))); c.appendChild(l1);
    c.appendChild(el('div', 'mut', tr('فتح قفل الموبايل ليه كلمة السر الصوتية الخاصة بيه، فمش بيتسأل عنه هنا.', 'Unlocking the phone has its own voice password, so it is not asked about here.')));
    var r = el('div'); r.style.cssText = 'display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:8px';
    r.appendChild(el('span', '', tr('🐢 سرعة النطق', '🐢 Speech speed')));
    var rg = el('input'); rg.type = 'range'; rg.id = 'sp-rate'; rg.min = '0.7'; rg.max = '1.3'; rg.step = '0.05'; rg.value = '0.97'; rg.style.flex = '1'; rg.setAttribute('aria-label', tr('سرعة النطق', 'Speech speed')); rg.setAttribute('data-hm-change', 'hmSpRate(this.value)'); r.appendChild(rg);
    var v = el('span', 'mut', '0.97×'); v.id = 'sp-rate-v'; r.appendChild(v);
    var t = el('button', 'sec', tr('🔊 جرّب', '🔊 Test')); t.type = 'button'; t.setAttribute('data-hm-click', 'hmSpTest()'); t.style.minHeight = '44px'; r.appendChild(t);
    c.appendChild(r);
    var l2 = el('label'); l2.style.cssText = 'display:flex;gap:8px;align-items:center;min-height:44px;margin-top:8px';
    var cb2 = el('input'); cb2.type = 'checkbox'; cb2.id = 'sp-barge'; cb2.checked = false; cb2.setAttribute('data-hm-change', 'hmSpBarge(this.checked)'); l2.appendChild(cb2);
    l2.appendChild(el('span', '', tr('🛑 قاطعني وقت ما سايرون بيتكلم (تجريبي): قول «استنى» أو «كفاية» أو «اسكت»', '🛑 Let me interrupt while Siren speaks (experimental): say “wait”, “enough” or “stop”'))); c.appendChild(l2);
    c.appendChild(el('div', 'mut', tr('بيفتح المايك وقت الكلام، وده ممكن يتصرف مختلف من موبايل لموبايل. بيستجيب لكلمات الوقف القصيرة بس.', 'It keeps the mic open while Siren talks, which may behave differently on each phone. It only reacts to short stop words.')));
    return c;
  }
  function fill() {
    var P = nat() && plug(); if (!P || typeof P.status !== 'function') return;
    P.status().then(function (s) {
      var cb = document.getElementById('sp-confirm'), rg = document.getElementById('sp-rate'), v = document.getElementById('sp-rate-v');
      if (cb && s && s.confirmOn != null) cb.checked = !!s.confirmOn;
      var bg = document.getElementById('sp-barge'); if (bg && s && s.barge != null) bg.checked = !!s.barge;
      if (rg && s && s.rate) { rg.value = String(s.rate); if (v) v.textContent = (+s.rate).toFixed(2) + '×'; }
    }).catch(function () { });
  }
  window.hmSpConfirm = function (on) { var P = plug(); if (!P || typeof P.setOpts !== 'function') return; P.setOpts({ confirm: !!on }).then(function () { say(on ? tr('تمام، هسألك قبل أي مكالمة أو رسالة', 'OK, I will ask before any call or message') : tr('⚠️ اتقفل التأكيد: الأوامر هتتنفذ على طول', '⚠️ Confirmation is off: commands run immediately')); }).catch(function () { }); };
  window.hmSpBarge = function (on) { var P = plug(); if (!P || typeof P.setOpts !== 'function') return; P.setOpts({ barge: !!on }).then(function () { say(on ? tr('تمام، تقدر تقاطعني بـ «استنى»', 'OK, you can interrupt me with “wait”') : tr('اتقفلت المقاطعة', 'Interruption is off')); }).catch(function () { }); };
  window.hmSpRate = function (val) { var r = Math.max(0.7, Math.min(1.3, +val || 0.97)), v = document.getElementById('sp-rate-v'); if (v) v.textContent = r.toFixed(2) + '×'; var P = plug(); if (P && typeof P.setOpts === 'function') P.setOpts({ rate: r }).catch(function () { }); };
  window.hmSpTest = function () { var P = plug(), sel = document.getElementById('sr-voice'); if (P && typeof P.preview === 'function') P.preview({ name: sel ? sel.value : '' }).catch(function () { }); };
  function mount() {
    var host = document.getElementById('hm-siren'); if (!host || document.getElementById('hm-sirenpro')) return;
    var h3 = host.querySelector('h3'); if (!h3) return; var c = build();
    var after = h3.nextElementSibling || h3; after.after(c); fill();
  }

  /* ---------- ملخص الصبح مع المدرب ---------- */
  window.__hmSirenBriefX = function () {
    if ((S.set || {}).sirenCoachBrief === false) return '';
    var out = [], c = null, br = [];
    try { c = window.__hmCW && window.__hmCW.compute(); br = (window.__hmCW && window.__hmCW.broken()) || []; } catch (e) { }
    if (c && c.w0 && c.w0.pct != null) {
      if (c.delta != null && c.delta >= 5) out.push('أسبوعك ماشي كويس، ' + c.w0.pct + ' في المية، وأعلى من الأسبوع اللي فات');
      else if (c.delta != null && c.delta <= -10) out.push('أسبوعك نزل شوية عن اللي فات، ' + c.w0.pct + ' في المية، وخلينا نرجع النهاردة');
      else out.push('التزامك الأسبوع ده ' + c.w0.pct + ' في المية');
    }
    if (br.length) out.push('سلسلة ' + nm(br[0].h) + ' اتقطعت، ابدأ بالنسخة الصغيرة منها النهاردة');
    else { var ts = topStreak(); if (ts) out.push('حافظ على سلسلة ' + nm(ts.h) + '، ' + ts.c + ' يوم ماشي'); }
    return out.length ? out.join('. ') + '.' : '';
  };

  /* ---------- فهم محلي إضافي ---------- */
  var AD = '٠١٢٣٤٥٦٧٨٩';
  function nz(t) { return String(t == null ? '' : t).replace(/[ً-ْـ]/g, '').replace(/[٠-٩]/g, function (d) { return AD.indexOf(d); }).replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/[.،,!؟?]+$/g, '').replace(/\s+/g, ' ').trim().toLowerCase(); }
  var FILL = /^(?:(?:هاي|هي|يا)\s+)?(?:سايرون|سيرون|سايرن)\s*[,،]?\s*|^(?:لو سمحت|من فضلك|ممكن|يلا|طب|بقي|بص|قولي|قوللي|عايز اعرف|عايز|هات)\s+/;
  function strip(n) { var p; do { p = n; n = n.replace(FILL, '').trim(); } while (n !== p); return n; }
  function pendingNames() { return live().filter(function (h) { try { return dayCls(h, T) === 'pend'; } catch (e) { return false; } }).map(nm); }
  function intent(raw) {
    var n = strip(nz(raw)), d, ts, c, p;
    if (/^(?:كام|عدد)\s*(?:عاده|عادات)?\s*(?:خلصت|انجزت|عملت|خلصتها)|^خلصت كام|^انجزت كام|^انجازي(?:\s+(?:النهارده|اليوم))?$/.test(n)) {
      d = dayStat(T); return d.due ? '✅ خلصت ' + d.done + ' من ' + d.due + ' النهارده' + (d.pend ? '، وباقي ' + d.pend : '، وكده خلصت كل عاداتك') : 'مفيش عادات مجدولة النهارده';
    }
    if (/^(?:سلسلتي|سلسله|السلسله|ستريك|streak|ملتزم بقالي كام|بقالي كام يوم ملتزم|كام يوم ملتزم)/.test(n)) {
      ts = topStreak(); return ts ? '🔥 أطول سلسلة حالية: «' + nm(ts.h) + '» ' + ts.c + ' يوم' : 'مفيش سلسلة تلات أيام أو أكتر حاليًا، ابدأ واحدة النهارده';
    }
    if (/^(?:نسبه )?(?:التزامي|التزام|اداءي|الاداء)(?:\s+(?:الاسبوع|الاسبوع ده|الاسبوعي))?$|^(?:انا )?(?:ماشي|ماشيه) كويس|^ازاي (?:اداءي|حالي)|^اداء الاسبوع/.test(n)) {
      try { c = window.__hmCW && window.__hmCW.compute(); } catch (e) { c = null; }
      if (!c || c.w0.pct == null) return 'لسه البيانات قليلة، سجّل كام يوم وأقولك';
      return '📈 التزامك الأسبوع ده ' + c.w0.pct + '٪' + (c.delta == null ? '' : c.delta > 0 ? '، أعلى بـ' + c.delta + ' من الأسبوع اللي فات' : c.delta < 0 ? '، أقل بـ' + Math.abs(c.delta) + ' من الأسبوع اللي فات' : '، زي الأسبوع اللي فات');
    }
    if (/^(?:ملخص|لخص)(?:\s*لي)?\s*(?:اليوم|يومي|النهارده)|^اعمل(?:ي)?(?:\s*لي)? ملخص/.test(n)) {
      d = dayStat(T); p = pendingNames(); ts = topStreak();
      return '📋 خلصت ' + d.done + ' من ' + d.due + (p.length ? '، وباقي: ' + p.slice(0, 3).join('، ') : '') + (ts ? '. وسلسلة «' + nm(ts.h) + '» ' + ts.c + ' يوم' : '');
    }
    if (/^(?:نصيحه|نصيحة|اديني نصيحه|عايز نصيحه|ايه نصيحتك)/.test(n)) {
      try { c = window.__hmCW && window.__hmCW.compute(); } catch (e) { c = null; }
      if (c && c.weak && c.weak.pct < 70) return '💡 صغّر «' + nm(c.weak.h) + '» لنسخة دقيقتين لحد ما تثبت';
      ts = topStreak(); return ts ? '💡 حافظ على سلسلة «' + nm(ts.h) + '» ولو بنسخة صغيرة' : '💡 اختار عادة واحدة وابدأها بدقيقتين النهارده';
    }
    return null;
  }
  var _bl = window.hmBgLocal;
  if (typeof _bl === 'function') window.hmBgLocal = function (txt, safe) {
    var r = _bl.apply(this, arguments); if (r) return r;
    try { return intent(txt); } catch (e) { return r; }
  };

  var _r = render; render = function () { var r = _r.apply(this, arguments); try { if (tab === 'set' && window.__setSec === 'adv') mount(); } catch (x) { console.error('hm-siren-pro', x); } return r; }; window.render = render;
  window.__hmSirenProApi = { intent: intent, brief: window.__hmSirenBriefX };
})();
