/* ===== بداية سريعة (Onboarding): تظهر مرة واحدة بس لحساب فاضي ، وتتخطّى بضغطة =====
   - المستخدم يختار 1–3 أهداف، فبتتعمل له عادات صغيرة جاهزة (يومية، خطوة بسيطة)، ويختار الشاشة بسيطة/كاملة.
   - مش بتظهر لأي حد عنده عادات، ولا بتلمس أي بيانات موجودة. العلم: S.set.starterDone. */
(function () {
  'use strict';
  if (window.__hmStarter) return; window.__hmStarter = 1;
  var G = [
    { k: 'sleep', ic: '😴', a: 'أنام بدري', e: 'Sleep earlier', h: ['أنام قبل 11:30 م', 'Lights out by 11:30 pm'] },
    { k: 'move', ic: '🏃', a: 'أتحرك أكتر', e: 'Move more', h: ['مشي 10 دقائق', 'Walk 10 minutes'] },
    { k: 'read', ic: '📚', a: 'أقرأ / أذاكر', e: 'Read / study', h: ['قراءة أو مذاكرة 10 دقائق', 'Read or study 10 minutes'] },
    { k: 'pray', ic: '🕌', a: 'ورد يومي', e: 'Daily devotion', h: ['ورد يومي 5 دقائق', 'Daily devotion 5 minutes'] },
    { k: 'water', ic: '💧', a: 'مياه أكتر', e: 'Drink water', h: ['كوب مياه بعد الاستيقاظ', 'A glass of water after waking'] },
    { k: 'focus', ic: '📵', a: 'تركيز بدون موبايل', e: 'Phone-free focus', h: ['25 دقيقة تركيز بدون موبايل', '25 min phone-free focus'] }
  ];
  function ar() { try { return LG() === 'ar'; } catch (e) { return true; } }
  var G6 = {"sleep": {"a": ["Dormir antes", "Dormire prima", "Früher schlafen", "Dormir plus tôt", "早点睡"], "h": ["Apagar la luz antes de las 23:30", "Luci spente entro le 23:30", "Licht aus bis 23:30 Uhr", "Lumière éteinte avant 23 h 30", "晚上 11:30 前熄灯"]}, "move": {"a": ["Moverme más", "Muovermi di più", "Mehr bewegen", "Bouger plus", "多运动"], "h": ["Caminar 10 minutos", "Camminare 10 minuti", "10 Minuten gehen", "Marcher 10 minutes", "散步 10 分钟"]}, "read": {"a": ["Leer / estudiar", "Leggere / studiare", "Lesen / lernen", "Lire / étudier", "阅读 / 学习"], "h": ["Leer o estudiar 10 minutos", "Leggere o studiare 10 minuti", "10 Minuten lesen oder lernen", "Lire ou étudier 10 minutes", "阅读或学习 10 分钟"]}, "pray": {"a": ["Devoción diaria", "Preghiera quotidiana", "Tägliche Andacht", "Dévotion quotidienne", "每日灵修"], "h": ["Devoción diaria 5 minutos", "Preghiera quotidiana 5 minuti", "Tägliche Andacht 5 Minuten", "Dévotion quotidienne 5 minutes", "每日灵修 5 分钟"]}, "water": {"a": ["Beber más agua", "Bere più acqua", "Mehr Wasser trinken", "Boire plus d'eau", "多喝水"], "h": ["Un vaso de agua al despertar", "Un bicchiere d'acqua al risveglio", "Ein Glas Wasser nach dem Aufwachen", "Un verre d'eau au réveil", "起床后喝一杯水"]}, "focus": {"a": ["Concentración sin móvil", "Concentrazione senza telefono", "Fokus ohne Handy", "Concentration sans téléphone", "不看手机的专注"], "h": ["25 min de concentración sin móvil", "25 min di concentrazione senza telefono", "25 Min. Fokus ohne Handy", "25 min de concentration sans téléphone", "25 分钟不看手机的专注"]}};
  var U6 = {"Quick start": ["Inicio rápido", "Avvio rapido", "Schnellstart", "Démarrage rapide", "快速开始"], "Start in a minute": ["Empieza en un minuto", "Parti in un minuto", "In einer Minute starten", "Commencez en une minute", "一分钟开始"], "Pick up to 3 goals and we will create small, easy habits to start today. You can edit or delete them later.": ["Elige hasta 3 metas y crearemos hábitos pequeños y fáciles para empezar hoy. Podrás editarlos o borrarlos después.", "Scegli fino a 3 obiettivi e creeremo piccole abitudini facili con cui iniziare oggi. Potrai modificarle o eliminarle dopo.", "Wähle bis zu 3 Ziele und wir erstellen kleine, leichte Gewohnheiten für den heutigen Start. Du kannst sie später ändern oder löschen.", "Choisissez jusqu'à 3 objectifs et nous créerons de petites habitudes faciles pour commencer aujourd'hui. Vous pourrez les modifier ou les supprimer ensuite.", "最多选择 3 个目标，我们会为你创建简单的小习惯，今天就能开始。之后可以随时编辑或删除。"], "Home screen style:": ["Estilo de la pantalla principal:", "Stile della schermata principale:", "Stil des Startbildschirms:", "Style de l'écran d'accueil :", "主屏幕样式："], "Full": ["Completa", "Completa", "Vollständig", "Complète", "完整"], "Simple (today only)": ["Simple (solo hoy)", "Semplice (solo oggi)", "Einfach (nur heute)", "Simple (aujourd'hui seulement)", "简洁（仅今天）"], "Start": ["Empezar", "Inizia", "Starten", "Commencer", "开始"], "Skip": ["Omitir", "Salta", "Überspringen", "Passer", "跳过"]};
  var LX = ['es', 'it', 'de', 'fr', 'zh'];
  function lx() { try { var l = LGR(); return LX.indexOf(l); } catch (e) { return -1; } }
  function tr(a, b) {
    if (ar()) return a;
    var i = lx(); if (i < 0) return b;
    var m = b.match(/^(Start with )(\d+)( habits)$/); if (m) return ['Empezar con ' + m[2] + ' hábitos', 'Inizia con ' + m[2] + ' abitudini', 'Mit ' + m[2] + ' Gewohnheiten starten', 'Commencer avec ' + m[2] + ' habitudes', '从 ' + m[2] + ' 个习惯开始'][i];
    m = b.match(/^(\d+) habits added\. Good luck!$/); if (m) return ['Se añadieron ' + m[1] + ' hábitos. ¡Mucha suerte!', m[1] + ' abitudini aggiunte. In bocca al lupo!', m[1] + ' Gewohnheiten hinzugefügt. Viel Erfolg!', m[1] + ' habitudes ajoutées. Bonne chance !', '已添加 ' + m[1] + ' 个习惯。祝你成功！'][i];
    var r = U6[b]; return r ? r[i] : b;
  }
  function gl(g, f) { var i = lx(); if (ar()) return f === 'a' ? g.a : g.h[0]; if (i < 0) return f === 'a' ? g.e : g.h[1]; return G6[g.k][f][i]; }
  function el(tag, txt, st) { var n = document.createElement(tag); if (txt != null) n.textContent = txt; if (st) n.style.cssText = st; return n; }
  function need() {
    try {
      if (navigator.webdriver && !window.__hmStarterTest) return false;
      if (!S || !Array.isArray(S.habits)) return false;
      if (S.habits.length) return false;
      if (S.set && S.set.starterDone) return false;
      return true;
    } catch (e) { return false; }
  }
  function ready() { return !document.getElementById('hmLock') && !document.getElementById('hmAuth') && !document.getElementById('hmw') && !document.getElementById('wl') && !document.documentElement.hasAttribute('hm-locked'); }
  function close() { var o = document.getElementById('hmStarter'); if (o) o.remove(); }
  function done() { S.set = S.set || {}; S.set.starterDone = 1; try { save(); } catch (e) { } }
  function create(keys) {
    var n = 0;
    keys.forEach(function (k, i) {
      var g = G.filter(function (x) { return x.k === k; })[0]; if (!g) return;
      S.habits.push({ id: 'h' + Date.now() + '_' + i, created: T, name: gl(g, 'h'), ic: g.ic, kind: 'build', prio: 2, pts: 3, fric: 3, env: 5, freq: { t: 'daily', n: 1, days: [], h: '' }, rem: { on: false }, why: '', desc: '', when: '', where: '', what: '', min: '', std: '', max: '', em: '', pt: 1 });
      n++;
    });
    return n;
  }
  function show() {
    if (document.getElementById('hmStarter') || !need()) return;
    var sel = [], simple = false;
    var o = el('div', null, 'position:fixed;inset:0;z-index:99998;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:16px;direction:' + (ar() ? 'rtl' : 'ltr'));
    o.id = 'hmStarter'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', tr('بداية سريعة', 'Quick start'));
    var b = el('div', null, 'background:var(--card,#fff);color:var(--ink,#111);border-radius:22px;max-width:430px;width:100%;max-height:92vh;overflow:auto;padding:20px;box-shadow:0 20px 60px rgba(0,0,0,.45);font-family:inherit');
    b.appendChild(el('div', '🚀 ' + tr('ابدأ في دقيقة', 'Start in a minute'), 'font-weight:800;font-size:19px;margin-bottom:4px'));
    b.appendChild(el('div', tr('اختار لحد 3 أهداف، وهنجهّز لك عادات صغيرة وسهلة تبدأ بيها اليوم. تقدر تعدّلها أو تمسحها بعدين.', 'Pick up to 3 goals and we will create small, easy habits to start today. You can edit or delete them later.'), 'font-size:14px;line-height:1.7;opacity:.85;margin-bottom:12px'));
    var grid = el('div', null, 'display:grid;grid-template-columns:1fr 1fr;gap:8px');
    var chips = {};
    G.forEach(function (g) {
      var c = el('button', g.ic + ' ' + gl(g, 'a'), 'padding:12px 8px;border-radius:14px;border:1.5px solid rgba(128,128,128,.4);background:transparent;color:inherit;font:inherit;font-weight:700;font-size:14px;cursor:pointer');
      c.type = 'button'; c.setAttribute('aria-pressed', 'false'); c.setAttribute('data-k', g.k); chips[g.k] = c;
      c.onclick = function () {
        var i = sel.indexOf(g.k);
        if (i >= 0) sel.splice(i, 1); else if (sel.length < 3) sel.push(g.k); else return;
        Object.keys(chips).forEach(function (k) { var on = sel.indexOf(k) >= 0; chips[k].setAttribute('aria-pressed', on ? 'true' : 'false'); chips[k].style.borderColor = on ? '#2dd4bf' : 'rgba(128,128,128,.4)'; chips[k].style.background = on ? 'rgba(45,212,191,.16)' : 'transparent'; });
        go.textContent = sel.length ? tr('ابدأ بـ ' + sel.length + ' عادات', 'Start with ' + sel.length + ' habits') : tr('ابدأ', 'Start');
      };
      grid.appendChild(c);
    });
    b.appendChild(grid);
    b.appendChild(el('div', tr('شكل الشاشة الرئيسية:', 'Home screen style:'), 'font-weight:700;font-size:14px;margin:14px 0 6px'));
    var row = el('div', null, 'display:flex;gap:8px');
    var full = el('button', tr('كاملة', 'Full'), 'flex:1;padding:11px;border-radius:12px;border:1.5px solid #2dd4bf;background:rgba(45,212,191,.16);color:inherit;font:inherit;font-weight:700;cursor:pointer');
    var sim = el('button', tr('بسيطة (عادات اليوم فقط)', 'Simple (today only)'), 'flex:1;padding:11px;border-radius:12px;border:1.5px solid rgba(128,128,128,.4);background:transparent;color:inherit;font:inherit;font-weight:700;cursor:pointer');
    full.type = sim.type = 'button'; full.id = 'hmStFull'; sim.id = 'hmStSimple';
    function setV(s) { simple = s; full.style.borderColor = s ? 'rgba(128,128,128,.4)' : '#2dd4bf'; full.style.background = s ? 'transparent' : 'rgba(45,212,191,.16)'; sim.style.borderColor = s ? '#2dd4bf' : 'rgba(128,128,128,.4)'; sim.style.background = s ? 'rgba(45,212,191,.16)' : 'transparent'; full.setAttribute('aria-pressed', s ? 'false' : 'true'); sim.setAttribute('aria-pressed', s ? 'true' : 'false'); }
    full.onclick = function () { setV(false); }; sim.onclick = function () { setV(true); }; setV(false);
    row.appendChild(full); row.appendChild(sim); b.appendChild(row);
    var act = el('div', null, 'display:flex;gap:10px;margin-top:16px');
    var go = el('button', tr('ابدأ', 'Start'), 'flex:2;padding:13px;border:0;border-radius:12px;background:#2dd4bf;color:#04201c;font-weight:800;font-size:15px;cursor:pointer');
    var skip = el('button', tr('تخطّي', 'Skip'), 'flex:1;padding:13px;border:1px solid rgba(128,128,128,.4);border-radius:12px;background:transparent;color:inherit;font-weight:700;font-size:15px;cursor:pointer');
    go.type = skip.type = 'button'; go.id = 'hmStGo'; skip.id = 'hmStSkip';
    go.onclick = function () {
      var n = create(sel); done();
      if (simple && typeof window.hmInSimple === 'function') { try { window.hmInSimple(true); } catch (e) { } }
      close(); try { if (typeof save === 'function') save(); render(); if (n) toast('✅ ' + tr('اتضافت ' + n + ' عادات. بالتوفيق!', n + ' habits added. Good luck!')); } catch (e) { }
    };
    skip.onclick = function () { done(); close(); };
    act.appendChild(go); act.appendChild(skip); b.appendChild(act); o.appendChild(b); document.body.appendChild(o);
    try { go.focus(); } catch (e) { }
  }
  function boot() {
    if (!need()) return; var n = 0;
    var w = setInterval(function () { if (!need()) { clearInterval(w); return; } if (ready()) { clearInterval(w); show(); } else if (++n > 200) clearInterval(w); }, 500);
  }
  window.hmStarter = { show: show, need: need };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else setTimeout(boot, 1500);
})();
