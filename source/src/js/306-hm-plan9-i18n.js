/* hm-plan9-i18n: ترجمة أسماء وأزرار شاشات التخطيط الجديدة (قائمة/تقويم/قيادة/مساعد/عادات/لوحة/تركيز) للّغات الست.
   مطابقة نصوص كاملة بعد كل render وبـ MutationObserver. الباقي (جمل طويلة) بيفضل عربي لحد ما يتترجم. */
(function () {
  try {
    var IX = { en: 0, es: 1, fr: 2, it: 3, de: 4, zh: 5 }, AR = /[؀-ۿ]/;
    var D = {
      'قائمة': ['List', 'Lista', 'Liste', 'Elenco', 'Liste', '列表'], 'خريطة': ['Map', 'Mapa', 'Carte', 'Mappa', 'Karte', '地图'], 'زمن': ['Timeline', 'Cronología', 'Chronologie', 'Cronologia', 'Zeitleiste', '时间线'],
      'تقويم': ['Calendar', 'Calendario', 'Calendrier', 'Calendario', 'Kalender', '日历'], 'عادات': ['Habits', 'Hábitos', 'Habitudes', 'Abitudini', 'Gewohnheiten', '习惯'], 'القيادة': ['Command', 'Mando', 'Pilotage', 'Comando', 'Cockpit', '指挥台'],
      'المساعد': ['Assistant', 'Asistente', 'Assistant', 'Assistente', 'Assistent', '助手'], 'لوحة': ['Board', 'Tablero', 'Tableau', 'Bacheca', 'Board', '看板'], 'تركيز': ['Focus', 'Enfoque', 'Focus', 'Focus', 'Fokus', '专注'],
      'جدولة': ['Schedule', 'Programar', 'Planifier', 'Pianifica', 'Planen', '排程'], 'التخطيط': ['Planning', 'Planificación', 'Planification', 'Pianificazione', 'Planung', '规划'],
      'يومي': ['Daily', 'Diario', 'Quotidien', 'Giornaliero', 'Täglich', '每日'], 'اليوم': ['Today', 'Hoy', 'Aujourd’hui', 'Oggi', 'Heute', '今天'], 'السابق': ['Previous', 'Anterior', 'Précédent', 'Precedente', 'Zurück', '上一个'], 'التالي': ['Next', 'Siguiente', 'Suivant', 'Successivo', 'Weiter', '下一个'],
      'بدون وقت': ['No time set', 'Sin hora', 'Sans heure', 'Senza orario', 'Ohne Zeit', '未设时间'], 'إضافة': ['Add', 'Añadir', 'Ajouter', 'Aggiungi', 'Hinzufügen', '添加'], 'إضافة مهمة': ['Add task', 'Añadir tarea', 'Ajouter une tâche', 'Aggiungi attività', 'Aufgabe hinzufügen', '添加任务'],
      'استراحة': ['Break', 'Descanso', 'Pause', 'Pausa', 'Pause', '休息'], 'مهمة / استراحة': ['Task / break', 'Tarea / descanso', 'Tâche / pause', 'Attività / pausa', 'Aufgabe / Pause', '任务 / 休息'], 'العنوان': ['Title', 'Título', 'Titre', 'Titolo', 'Titel', '标题'],
      'الساعة': ['Time', 'Hora', 'Heure', 'Ora', 'Uhrzeit', '时间'], 'المدة بالدقايق': ['Duration (min)', 'Duración (min)', 'Durée (min)', 'Durata (min)', 'Dauer (Min.)', '时长（分钟）'], 'من': ['From', 'Desde', 'De', 'Da', 'Von', '从'], 'إلى': ['To', 'Hasta', 'À', 'A', 'Bis', '到'],
      'التحليلات': ['Analytics', 'Analíticas', 'Analyses', 'Analisi', 'Analysen', '分析'], 'تخصيص': ['Customize', 'Personalizar', 'Personnaliser', 'Personalizza', 'Anpassen', '自定义'], 'الأهداف النشطة': ['Active goals', 'Metas activas', 'Objectifs actifs', 'Obiettivi attivi', 'Aktive Ziele', '进行中的目标'],
      'مهام النهارده': ['Today’s tasks', 'Tareas de hoy', 'Tâches du jour', 'Attività di oggi', 'Heutige Aufgaben', '今日任务'], 'القادم (7 أيام)': ['Upcoming (7 days)', 'Próximos (7 días)', 'À venir (7 jours)', 'Prossimi (7 giorni)', 'Anstehend (7 Tage)', '即将到来（7天）'],
      'مفيش مهام قادمة.': ['No upcoming tasks.', 'No hay tareas próximas.', 'Aucune tâche à venir.', 'Nessuna attività in arrivo.', 'Keine anstehenden Aufgaben.', '没有即将到来的任务。'], 'المشاريع': ['Projects', 'Proyectos', 'Projets', 'Progetti', 'Projekte', '项目'],
      'العادات': ['Habits', 'Hábitos', 'Habitudes', 'Abitudini', 'Gewohnheiten', '习惯'], 'آخر 7 أيام': ['Last 7 days', 'Últimos 7 días', '7 derniers jours', 'Ultimi 7 giorni', 'Letzte 7 Tage', '最近7天'], 'فتح لوحة العادات': ['Open habits board', 'Abrir panel de hábitos', 'Ouvrir le tableau des habitudes', 'Apri le abitudini', 'Gewohnheiten öffnen', '打开习惯面板'],
      'التقدّم': ['Progress', 'Progreso', 'Progression', 'Progressi', 'Fortschritt', '进度'], 'الأسبوع': ['Week', 'Semana', 'Semaine', 'Settimana', 'Woche', '周'], 'الشهر': ['Month', 'Mes', 'Mois', 'Mese', 'Monat', '月'],
      'رادار المواعيد': ['Deadline radar', 'Radar de plazos', 'Radar des échéances', 'Radar scadenze', 'Termin-Radar', '截止日期雷达'], 'توزيع الوقت (الأسبوع)': ['Time distribution (week)', 'Distribución del tiempo (semana)', 'Répartition du temps (semaine)', 'Distribuzione del tempo (settimana)', 'Zeitverteilung (Woche)', '时间分布（本周）'],
      'مهام مستقلة': ['Standalone tasks', 'Tareas independientes', 'Tâches indépendantes', 'Attività indipendenti', 'Einzelne Aufgaben', '独立任务'], 'الأداء الأسبوعي': ['Weekly performance', 'Rendimiento semanal', 'Performance hebdomadaire', 'Rendimento settimanale', 'Wochenleistung', '每周表现'],
      'فتح التحليلات الكاملة': ['Open full analytics', 'Abrir analíticas completas', 'Ouvrir les analyses complètes', 'Apri analisi complete', 'Vollständige Analysen öffnen', '打开完整分析'], 'إجراءات سريعة': ['Quick actions', 'Acciones rápidas', 'Actions rapides', 'Azioni rapide', 'Schnellaktionen', '快捷操作'],
      'أهداف': ['Goals', 'Metas', 'Objectifs', 'Obiettivi', 'Ziele', '目标'], 'نفّذ': ['Run', 'Ejecutar', 'Exécuter', 'Esegui', 'Ausführen', '执行'], 'ملء الشاشة': ['Full screen', 'Pantalla completa', 'Plein écran', 'Schermo intero', 'Vollbild', '全屏'], 'تبديل': ['Switch', 'Cambiar', 'Changer', 'Cambia', 'Wechseln', '切换'],
      'مهمة جديدة لليوم': ['New task for today', 'Nueva tarea para hoy', 'Nouvelle tâche du jour', 'Nuova attività di oggi', 'Neue Aufgabe für heute', '今日新任务'], 'اسأل أو اطلب…': ['Ask or request…', 'Pregunta o pide…', 'Demande…', 'Chiedi…', 'Frag oder bitte…', '提问或下达指令…'],
      'مساعد التخطيط': ['Planning assistant', 'Asistente de planificación', 'Assistant de planification', 'Assistente di pianificazione', 'Planungsassistent', '规划助手'], 'ميكروفون': ['Microphone', 'Micrófono', 'Microphone', 'Microfono', 'Mikrofon', '麦克风'],
      'العادات والأهداف': ['Habits and goals', 'Hábitos y metas', 'Habitudes et objectifs', 'Abitudini e obiettivi', 'Gewohnheiten und Ziele', '习惯与目标'], 'لوحة الأهداف': ['Goals board', 'Tablero de metas', 'Tableau des objectifs', 'Bacheca obiettivi', 'Ziel-Board', '目标看板'],
      'تحديد متعدد': ['Multi-select', 'Selección múltiple', 'Sélection multiple', 'Selezione multipla', 'Mehrfachauswahl', '多选'], 'الكل': ['All', 'Todo', 'Tout', 'Tutto', 'Alle', '全部'], 'فاضي': ['Empty', 'Vacío', 'Vide', 'Vuoto', 'Leer', '空'],
      'اسم العمود': ['Column name', 'Nombre de columna', 'Nom de la colonne', 'Nome colonna', 'Spaltenname', '列名'], 'حذف العمود': ['Delete column', 'Eliminar columna', 'Supprimer la colonne', 'Elimina colonna', 'Spalte löschen', '删除列'], 'عمود جديد': ['New column', 'Nueva columna', 'Nouvelle colonne', 'Nuova colonna', 'Neue Spalte', '新列'],
      'الأعمدة الافتراضية': ['Default columns', 'Columnas predeterminadas', 'Colonnes par défaut', 'Colonne predefinite', 'Standardspalten', '默认列'], 'تمّت': ['Done', 'Hecho', 'Fait', 'Fatto', 'Erledigt', '已完成'],
      'هدف': ['Goal', 'Meta', 'Objectif', 'Obiettivo', 'Ziel', '目标'], 'رؤيتي': ['My vision', 'Mi visión', 'Ma vision', 'La mia visione', 'Meine Vision', '我的愿景'], 'تقدّم خطة الفترة': ['Period plan progress', 'Progreso del plan del periodo', 'Avancement du plan de la période', 'Avanzamento del piano del periodo', 'Fortschritt des Periodenplans', '周期计划进度'],
      'متوسط إنجاز الأيام': ['Average daily completion', 'Promedio de logro diario', 'Moyenne d’accomplissement quotidien', 'Media di completamento giornaliero', 'Durchschnittliche Tageserfüllung', '每日平均完成度'], 'تقرير PDF': ['PDF report', 'Informe PDF', 'Rapport PDF', 'Report PDF', 'PDF-Bericht', 'PDF 报告'],
      'عجلة الحياة': ['Life wheel', 'Rueda de la vida', 'Roue de la vie', 'Ruota della vita', 'Lebensrad', '生活之轮'], 'مراجعة أسبوعي': ['Weekly review', 'Revisión semanal', 'Bilan hebdomadaire', 'Revisione settimanale', 'Wochenrückblick', '每周回顾'], 'إيه اللي نجح؟': ['What worked?', '¿Qué funcionó?', 'Qu’est-ce qui a marché ?', 'Cosa ha funzionato?', 'Was hat funktioniert?', '什么有效？'],
      'إيه اللي هعدّله؟': ['What will I change?', '¿Qué cambiaré?', 'Que vais-je changer ?', 'Cosa cambierò?', 'Was ändere ich?', '我要调整什么？'], 'إيه اللي اتعلمته؟': ['What did I learn?', '¿Qué aprendí?', 'Qu’ai-je appris ?', 'Cosa ho imparato?', 'Was habe ich gelernt?', '我学到了什么？'], 'ملاحظة': ['Note', 'Nota', 'Note', 'Nota', 'Notiz', '备注'],
      'أسبوعي': ['Weekly', 'Semanal', 'Hebdo', 'Settimanale', 'Wöchentlich', '每周'], 'شهري': ['Monthly', 'Mensual', 'Mensuel', 'Mensile', 'Monatlich', '每月'], 'ربع سنوي': ['Quarterly', 'Trimestral', 'Trimestriel', 'Trimestrale', 'Quartalsweise', '每季度'], 'سنوي': ['Yearly', 'Anual', 'Annuel', 'Annuale', 'Jährlich', '每年']
    };
    var N = {}; Object.keys(D).forEach(function (k) { N[k] = D[k]; });
    function lang() { try { var l = S.set && S.set.lang; return IX[l] != null ? IX[l] : null; } catch (e) { return null; } }
    function tr(s, i) {
      var m = /^([^؀-ۿ]*)(.*?)([^؀-ۿ]*)$/.exec(s); if (!m) return null; var core = m[2].replace(/\s+/g, ' ').trim();
      var e = N[core]; return e ? m[1] + e[i] + m[3] : null;
    }
    function pass() {
      var i = lang(); if (i == null) return;
      var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n, a = [];
      while ((n = w.nextNode())) { var p = n.parentNode; if (!p || /^(SCRIPT|STYLE|TEXTAREA|NOSCRIPT)$/.test(p.tagName)) continue; if (AR.test(n.nodeValue)) a.push(n); }
      a.forEach(function (n) { var v = n.nodeValue, r = tr(v.trim(), i); if (r != null) n.nodeValue = v.replace(v.trim(), r); });
      ['placeholder', 'title', 'aria-label'].forEach(function (at) { document.querySelectorAll('[' + at + ']').forEach(function (el) { var v = el.getAttribute(at); if (v && AR.test(v)) { var r = tr(v.trim(), i); if (r != null) el.setAttribute(at, r); } }); });
    }
    var _r = render; render = function () { var r = _r.apply(this, arguments); try { pass(); } catch (e) { console.error('hm-plan9-i18n', e); } return r; }; window.render = render;
    var tm = 0; new MutationObserver(function () { if (tm) return; tm = setTimeout(function () { tm = 0; try { pass(); } catch (e) { } }, 150); }).observe(document.body, { childList: true, subtree: true });
    setTimeout(pass, 1300);
    window.__hmPlan9I18n = { tr: tr, pass: pass };
  } catch (e) { console.error('hm-plan9-i18n', e); }
})();
