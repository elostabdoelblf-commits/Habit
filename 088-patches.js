/* ---- hm-quotefix ---- */
/* ترجمة اقتباس اليوم للإسباني والفرنسي والإيطالي والألماني والصيني (كان يظهر بالإنجليزية، ومع الإسباني/الإيطالي كانت كلمة of تتحول إلى de/di داخله) */
(function(){try{
const EN=["A journey of a thousand miles begins with a single step.", "It does not matter how slowly you go, as long as you do not stop.", "I hated every minute of training, but I said: don’t quit. Suffer now and live the rest of your life as a champion.", "Genius is one percent inspiration and ninety-nine percent perspiration.", "If a man does not know to which port he is sailing, no wind is favorable.", "I’ve failed over and over and over again in my life. And that is why I succeed.", "Success is no accident. It is hard work, perseverance, learning, studying, sacrifice and, most of all, love of what you are doing.", "Discipline is the bridge between goals and accomplishment.", "The most beloved deeds to Allah are the most consistent, even if small.", "We are what we repeatedly do. Excellence, then, is not an act, but a habit.", "I fear not the man who has practiced 10,000 kicks once, but the man who has practiced one kick 10,000 times.", "Talent wins games, but teamwork and intelligence win championships."],QX={"es": ["Un viaje de mil millas comienza con un solo paso.", "No importa lo despacio que vayas, mientras no te detengas.", "Odié cada minuto del entrenamiento, pero dije: no abandones. Sufre ahora y vive el resto de tu vida como un campeón.", "El genio es un uno por ciento de inspiración y un noventa y nueve por ciento de transpiración.", "Si un hombre no sabe a qué puerto se dirige, ningún viento le es favorable.", "He fallado una y otra vez en mi vida. Y por eso tengo éxito.", "El éxito no es casualidad. Es trabajo duro, perseverancia, aprendizaje, estudio, sacrificio y, sobre todo, amor por lo que haces.", "La disciplina es el puente entre las metas y los logros.", "Las obras más queridas por Dios son las más constantes, aunque sean pequeñas.", "Somos lo que hacemos repetidamente. La excelencia, entonces, no es un acto, sino un hábito.", "No temo al hombre que ha practicado 10.000 patadas una vez, sino al que ha practicado una patada 10.000 veces.", "El talento gana partidos, pero el trabajo en equipo y la inteligencia ganan campeonatos."], "fr": ["Un voyage de mille lieues commence par un seul pas.", "Peu importe la lenteur de ta marche, pourvu que tu ne t’arrêtes pas.", "J’ai détesté chaque minute d’entraînement, mais je me suis dit : n’abandonne pas. Souffre maintenant et vis le reste de ta vie en champion.", "Le génie, c’est un pour cent d’inspiration et quatre-vingt-dix-neuf pour cent de transpiration.", "Si un homme ne sait pas vers quel port il navigue, aucun vent n’est favorable.", "J’ai échoué encore et encore dans ma vie. Et c’est pourquoi je réussis.", "Le succès n’est pas un accident. C’est du travail, de la persévérance, de l’apprentissage, de l’étude, du sacrifice et, surtout, l’amour de ce que l’on fait.", "La discipline est le pont entre les objectifs et leur réalisation.", "Les actes les plus aimés de Dieu sont les plus réguliers, même s’ils sont petits.", "Nous sommes ce que nous faisons de manière répétée. L’excellence n’est donc pas un acte, mais une habitude.", "Je ne crains pas l’homme qui a pratiqué 10 000 coups de pied une fois, mais celui qui a pratiqué un coup de pied 10 000 fois.", "Le talent gagne des matchs, mais le travail d’équipe et l’intelligence gagnent des championnats."], "it": ["Un viaggio di mille miglia comincia con un solo passo.", "Non importa quanto vai piano, purché non ti fermi.", "Ho odiato ogni minuto dell’allenamento, ma mi sono detto: non mollare. Soffri adesso e vivi il resto della vita da campione.", "Il genio è per l’uno per cento ispirazione e per il novantanove per cento traspirazione.", "Se un uomo non sa verso quale porto sta navigando, nessun vento è favorevole.", "Ho fallito più e più volte nella mia vita. Ed è per questo che ho successo.", "Il successo non è un caso. È duro lavoro, perseveranza, apprendimento, studio, sacrificio e, soprattutto, amore per ciò che si fa.", "La disciplina è il ponte tra gli obiettivi e la loro realizzazione.", "Le azioni più amate da Dio sono quelle più costanti, anche se piccole.", "Siamo ciò che facciamo ripetutamente. L’eccellenza, dunque, non è un atto, ma un’abitudine.", "Non temo l’uomo che ha praticato 10.000 calci una volta, ma quello che ha praticato un calcio 10.000 volte.", "Il talento vince le partite, ma il lavoro di squadra e l’intelligenza vincono i campionati."], "de": ["Eine Reise von tausend Meilen beginnt mit einem einzigen Schritt.", "Es ist egal, wie langsam du gehst, solange du nicht stehen bleibst.", "Ich habe jede Minute des Trainings gehasst, aber ich sagte mir: Gib nicht auf. Leide jetzt und lebe den Rest deines Lebens als Champion.", "Genie ist ein Prozent Inspiration und neunundneunzig Prozent Transpiration.", "Wer nicht weiß, welchen Hafen er ansteuert, dem ist kein Wind günstig.", "Ich bin in meinem Leben immer und immer wieder gescheitert. Und genau deshalb habe ich Erfolg.", "Erfolg ist kein Zufall. Er ist harte Arbeit, Beharrlichkeit, Lernen, Studieren, Opferbereitschaft und vor allem Liebe zu dem, was man tut.", "Disziplin ist die Brücke zwischen Zielen und Erfolg.", "Die liebsten Taten bei Allah sind die beständigsten, auch wenn sie klein sind.", "Wir sind das, was wir wiederholt tun. Vortrefflichkeit ist also keine Handlung, sondern eine Gewohnheit.", "Ich fürchte nicht den, der 10.000 verschiedene Tritte einmal geübt hat, sondern den, der einen Tritt 10.000-mal geübt hat.", "Talent gewinnt Spiele, aber Teamwork und Intelligenz gewinnen Meisterschaften."], "zh": ["千里之行,始于足下。", "走得多慢都没关系,只要你不停下。", "我恨透了训练的每一分钟,但我告诉自己:不要放弃。现在受苦,然后以冠军的身份度过余生。", "天才是百分之一的灵感加百分之九十九的汗水。", "如果一个人不知道要驶向哪个港口,那么任何风向都不是顺风。", "我这一生一次又一次地失败。而这正是我成功的原因。", "成功不是偶然。它是努力工作、坚持不懈、学习、钻研、牺牲,最重要的是热爱你所做的事。", "自律是连接目标与成就的桥梁。", "在真主看来,最受喜爱的行为是最持之以恒的,即使很微小。", "我们是我们反复做的事。因此,卓越不是一种行为,而是一种习惯。", "我不怕练过一万种踢法的人,我怕把一种踢法练了一万次的人。", "天赋能赢得比赛,但团队合作和智慧能赢得冠军。"]},AU={"es": {"Lao Tzu": "Lao Tse", "Confucius": "Confucio", "Seneca": "Séneca", "Prophet Muhammad ﷺ": "Profeta Mahoma ﷺ", "Bruce Lee (attributed)": "Bruce Lee (atribuido)", "Thomas Edison": "Thomas Edison"}, "fr": {"Lao Tzu": "Lao Tseu", "Seneca": "Sénèque", "Prophet Muhammad ﷺ": "Prophète Muhammad ﷺ", "Bruce Lee (attributed)": "Bruce Lee (attribué)"}, "it": {"Lao Tzu": "Laozi", "Confucius": "Confucio", "Prophet Muhammad ﷺ": "Profeta Maometto ﷺ", "Bruce Lee (attributed)": "Bruce Lee (attribuita)"}, "de": {"Lao Tzu": "Laotse", "Confucius": "Konfuzius", "Prophet Muhammad ﷺ": "Prophet Mohammed ﷺ", "Bruce Lee (attributed)": "Bruce Lee (zugeschrieben)"}, "zh": {"Lao Tzu": "老子", "Confucius": "孔子", "Muhammad Ali": "穆罕默德·阿里", "Thomas Edison": "托马斯·爱迪生", "Seneca": "塞内卡", "Michael Jordan": "迈克尔·乔丹", "Pelé": "贝利", "Jim Rohn": "吉姆·罗恩", "Will Durant": "威尔·杜兰特", "Prophet Muhammad ﷺ": "先知穆罕默德 ﷺ", "Bruce Lee (attributed)": "李小龙(相传)"}};
const ee=x=>{try{return typeof e==='function'?e(x):x}catch(_){return x}};
function fix(h){try{const L=LGR();if(!QX[L]||typeof h!=='string')return h;
for(let i=0;i<EN.length;i++){const k=ee(EN[i]);if(h.indexOf(k)<0)continue;
h=h.split(k).join(ee(QX[L][i]));
const m=AU[L]||{};for(const a in m){const ak='— '+ee(a);if(h.indexOf(ak)>=0)h=h.split(ak).join('— '+ee(m[a]))}
break}}catch(_){}return h}
['vToday','vTodayN','vLiteT'].forEach(n=>{try{const f=window[n];if(typeof f==='function'){const w=function(){return fix(f.apply(this,arguments))};window[n]=w}}catch(_){}});
try{render()}catch(_){}
}catch(x){console.error('hm-quotefix',x)}})();
;
/* ---- hm-lang-fix-v11 ---- */
/* v11 language fixes — additive. 1) fixes broken dictionary entries (fr/de/zh), 2) translates settings strings that stayed Arabic,
   3) translates English leftovers in fr/de/zh, 4) makes French consistently informal ("tu"). Only changes displayed text. */
(function(){try{
const DG=/\d+/g,Z=['es','fr','it','de','zh'],M={es:{},fr:{},it:{},de:{},zh:{}},RXS={fr:[],de:[],zh:[],es:[],it:[]};
const nk=s=>s.trim().replace(DG,'#');
function a(key,es,fr,it,de,zh){const v={es,fr,it,de,zh};Z.forEach(l=>{if(v[l]!=null)M[l][nk(key)]=v[l]})}
function l(lang,key,val){M[lang][nk(key)]=val}
/* ---- 1) dictionary bug fixes ---- */
try{const P=window.hmLangPack;if(P){
 const F={fr:{"2nd half vs 1st":"2ᵉ moitié vs 1ʳᵉ","• You logged only":"• Vous n'avez enregistré que","(Time Locking)":"(blocage du temps)","(last 12 weeks)":"(12 dernières semaines)"},
 de:{"2nd half vs 1st":"2. Hälfte vs. 1.","• You logged only":"• Du hast nur","(Time Locking)":"(Zeitblockung)","(last 12 weeks)":"(letzte 12 Wochen)"},
 zh:{"• You logged only":"• 你只记录了","(Time Locking)":"(时间锁定)","(last 12 weeks)":"(最近 12 周)"}};
 for(const L in F)if(P[L])Object.assign(P[L],F[L]);
 if(P.fr)Object.assign(P.fr,{"Your name":"Ton nom"});
}}catch(e){}
/* ---- 2) settings strings that stayed Arabic (all non-English languages) ---- */
a('🔒 الخصوصية والبيانات','🔒 Privacidad y datos','🔒 Confidentialité et données','🔒 Privacy e dati','🔒 Datenschutz & Daten','🔒 隐私与数据');
a('⚪ لم يُختبر','⚪ Sin probar','⚪ Non testé','⚪ Non testato','⚪ Nicht getestet','⚪ 未测试');
a('🔒 مدمج','🔒 Integrado','🔒 Intégré','🔒 Integrato','🔒 Integriert','🔒 内置');
a('🔔 الإشعارات','🔔 Notificaciones','🔔 Notifications','🔔 Notifiche','🔔 Benachrichtigungen','🔔 通知');
a('⏰ تنبيهات ذكية تصلك على الموبايل حتى والتطبيق مقفول (اتركها فارغة لإيقافها):','⏰ Alertas inteligentes que te llegan al móvil aunque la app esté cerrada (déjalas vacías para desactivarlas):','⏰ Alertes intelligentes sur ton mobile même quand l’appli est fermée (laisse vide pour désactiver) :','⏰ Avvisi intelligenti sul telefono anche con l’app chiusa (lasciali vuoti per disattivarli):','⏰ Intelligente Hinweise auf dein Handy, auch bei geschlossener App (leer lassen zum Deaktivieren):','⏰ 即使应用已关闭，手机也能收到智能提醒（留空即可关闭）：');
a('☀️ ملخص الصباح','☀️ Resumen de la mañana','☀️ Résumé du matin','☀️ Riepilogo del mattino','☀️ Morgenübersicht','☀️ 晨间摘要');
a('⏳ تنبيه المساء (لو بقيت عادات)','⏳ Alerta de la noche (si quedan hábitos)','⏳ Alerte du soir (s’il reste des habitudes)','⏳ Avviso serale (se restano abitudini)','⏳ Abendhinweis (falls Gewohnheiten offen sind)','⏳ 晚间提醒（如果还有未完成的习惯）');
a('عدد الإشعارات كل 24 h','Número de notificaciones cada # h','Nombre de notifications toutes les # h','Numero di notifiche ogni # h','Anzahl der Benachrichtigungen alle # Std.','每 # 小时的通知数量');
a('تبدأ من','Empieza a las','Commence à','Inizia alle','Beginnt um','开始于');
a('وتنتهي عند','y termina a las','et se termine à','e termina alle','und endet um','结束于');
a('السماح بالإشعارات','Permitir notificaciones','Autoriser les notifications','Consenti le notifiche','Benachrichtigungen erlauben','允许通知');
a('منبّه دقيق','Alarma exacta','Alarme exacte','Sveglia esatta','Exakter Alarm','精确闹钟');
a('جرّب إشعارًا','Probar una notificación','Essayer une notification','Prova una notifica','Benachrichtigung testen','测试通知');
a('🎛️ استوديو التخصيص — خلّي التطبيق على مزاجك','🎛️ Estudio de personalización: haz la app a tu gusto','🎛️ Studio de personnalisation : adapte l’appli à ton goût','🎛️ Studio di personalizzazione: rendi l’app come piace a te','🎛️ Anpassungsstudio – gestalte die App nach deinem Geschmack','🎛️ 个性化工作室——让应用更符合你的风格');
a('🧪 متقدم','🧪 Avanzado','🧪 Avancé','🧪 Avanzate','🧪 Erweitert','🧪 高级');
a('اقفل التطبيق برقم سري أو نمط، وهيتطلب كل ما تفتحه.','Bloquea la app con un PIN o un patrón; se pedirá cada vez que la abras.','Verrouille l’appli avec un code PIN ou un schéma ; il sera demandé à chaque ouverture.','Blocca l’app con un PIN o una sequenza; verrà richiesto a ogni apertura.','Sperre die App mit einer PIN oder einem Muster; sie wird bei jedem Öffnen abgefragt.','用 PIN 码或图案锁定应用，每次打开都需要验证。');
a('4 أرقام','# dígitos','# chiffres','# cifre','# Ziffern','# 位数字');
a('نمط','Patrón','Schéma','Sequenza','Muster','图案');
a('اختار تطبيقات (زي انستجرام ويوتيوب) تتقفل على الموبايل لحد ما تنفّذ عاداتك ومهامك المطلوبة النهاردة.','Elige apps (como Instagram y YouTube) para bloquearlas en el móvil hasta que cumplas los hábitos y tareas de hoy.','Choisis des applis (comme Instagram et YouTube) à verrouiller sur le mobile jusqu’à ce que tu aies accompli tes habitudes et tâches du jour.','Scegli le app (come Instagram e YouTube) da bloccare sul telefono finché non completi le abitudini e le attività di oggi.','Wähle Apps (z. B. Instagram und YouTube), die auf dem Handy gesperrt werden, bis du deine Gewohnheiten und Aufgaben für heute erledigt hast.','选择要在手机上锁定的应用（如 Instagram 和 YouTube），直到你完成今天要求的习惯和任务。');
a('القفل يتفك لما تنفّذ','Se desbloquea al completar','Déverrouillage une fois terminé','Si sblocca quando completi','Entsperrt, sobald du erledigt hast','完成后解锁');
a('عادات محددة','Hábitos concretos','Habitudes précises','Abitudini specifiche','Bestimmte Gewohnheiten','指定习惯');
a('يبدأ القفل من الساعة','El bloqueo empieza a las','Le verrouillage commence à','Il blocco inizia alle','Die Sperre beginnt um','锁定开始时间');
a('📱 التطبيقات المقفولة (0)','📱 Apps bloqueadas (#)','📱 Applis verrouillées (#)','📱 App bloccate (#)','📱 Gesperrte Apps (#)','📱 已锁定的应用（#）');
a('متاح في تطبيق الموبايل فقط','Disponible solo en la app móvil','Disponible uniquement dans l’appli mobile','Disponibile solo nell’app mobile','Nur in der mobilen App verfügbar','仅在手机应用中可用');
a('تفعيل خدمة القفل','Activar el servicio de bloqueo','Activer le service de verrouillage','Attiva il servizio di blocco','Sperrdienst aktivieren','启用锁定服务');
a('الحالة الآن: متوقف','Estado actual: detenido','État actuel : arrêté','Stato attuale: fermo','Aktueller Status: gestoppt','当前状态：已停止');
a('لو أندرويد منع تفعيل الخدمة: من «إعدادات التطبيق» اضغط ⋮ ثم «السماح بالإعدادات المقيّدة»، وبعدها فعّلها من «إمكانية الوصول».','Si Android impide activar el servicio: en «Ajustes de la app» toca ⋮ y luego «Permitir ajustes restringidos»; después actívalo en «Accesibilidad».','Si Android bloque l’activation du service : dans « Paramètres de l’appli », touche ⋮ puis « Autoriser les paramètres restreints », et active-le ensuite dans « Accessibilité ».','Se Android impedisce l’attivazione del servizio: in «Impostazioni app» tocca ⋮ poi «Consenti impostazioni con restrizioni», quindi attivalo da «Accessibilità».','Falls Android das Aktivieren des Dienstes blockiert: Tippe unter „App-Einstellungen“ auf ⋮ und dann auf „Eingeschränkte Einstellungen zulassen“; aktiviere ihn danach unter „Bedienungshilfen“.','如果 Android 阻止启用该服务：在“应用设置”中点击 ⋮，选择“允许受限制的设置”，然后在“无障碍”中启用它。');
l('es','إشعارات Hábitos بأزرار','Notificaciones de hábitos con botones');l('it','إشعارات Abitudini بأزرار','Notifiche delle abitudini con pulsanti');
l('es','🎯 Hábitos والأهداف','🎯 Hábitos y objetivos');l('it','🎯 Abitudini والأهداف','🎯 Abitudini e obiettivi');
l('es','السماح بتجاوز Emergencia 5 minutes (مرة في Hoy)','Permitir omitir el bloqueo de emergencia durante # minutos (una vez al día)');
l('it','السماح بتجاوز Emergenza 5 minutes (مرة في Oggi)','Consenti di aggirare il blocco di emergenza per # minuti (una volta al giorno)');
/* ---- 3) leftovers in fr / de / zh ---- */
function f(key,fr,de,zh){const v={fr,de,zh};['fr','de','zh'].forEach(x=>{if(v[x]!=null)M[x][nk(key)]=v[x]})}
f('📁 Saved PDF reports','📁 Rapports PDF enregistrés','📁 Gespeicherte PDF-Berichte','📁 已保存的 PDF 报告');
f('🔁 AI provider rotation','🔁 Rotation des fournisseurs d’IA','🔁 KI-Anbieter-Rotation','🔁 AI 提供商轮换');
f('🧠 Expert instructions (sent to all models with every request)','🧠 Instructions d’expert (envoyées à tous les modèles à chaque requête)','🧠 Expertenanweisungen (werden bei jeder Anfrage an alle Modelle gesendet)','🧠 专家指令（每次请求都发送给所有模型）');
f('📊 Requests: 0 · From cache: 0 · All failed: 0 · Local answers: 0','📊 Requêtes : # · Depuis le cache : # · Toutes échouées : # · Réponses locales : #','📊 Anfragen: # · Aus dem Cache: # · Alle fehlgeschlagen: # · Lokale Antworten: #','📊 请求：# · 来自缓存：# · 全部失败：# · 本地回答：#');
f('إشعارات بأزرار (✅ تم · ⏰ تأجيل · ⏭ تخطي) تصلك حتى والتطبيق مقفول، وبطاقة ثابتة على شاشة القفل بتقدّمك Today.','Notifications avec boutons (✅ Fait · ⏰ Reporter · ⏭ Passer) reçues même application fermée, et une carte fixe sur l’écran de verrouillage avec ta progression du jour.','Benachrichtigungen mit Schaltflächen (✅ Erledigt · ⏰ Verschieben · ⏭ Überspringen), auch bei geschlossener App, und eine feste Karte auf dem Sperrbildschirm mit deinem heutigen Fortschritt.','带按钮的通知（✅ 完成 · ⏰ 推迟 · ⏭ 跳过），即使应用关闭也能收到，并在锁屏上显示今天进度的固定卡片。');
f('إشعارات Habits بأزرار','Notifications d’habitudes avec boutons','Gewohnheits-Benachrichtigungen mit Schaltflächen','习惯通知（带按钮）');
f('بطاقة شاشة القفل (تقدّم Today + زر «تم»)','Carte sur l’écran de verrouillage (progression du jour + bouton « Fait »)','Karte auf dem Sperrbildschirm (Tagesfortschritt + Schaltfläche „Erledigt“)','锁屏卡片（今日进度 + “完成”按钮）');
f('مدة التأجيل (min)','Durée du report (min)','Verschiebedauer (Min.)','推迟时长（分钟）');
f('📝 تذكير Review','📝 Rappel de bilan','📝 Erinnerung an den Rückblick','📝 回顾提醒');
f('🎲 إشعارات متنوعة (تحفيز · تقدّم · سلاسل · نصائح · مراجعة) موزّعة على Today:','🎲 Notifications variées (motivation · progression · séries · conseils · bilan) réparties sur la journée :','🎲 Abwechslungsreiche Benachrichtigungen (Motivation · Fortschritt · Serien · Tipps · Rückblick), über den Tag verteilt:','🎲 多样化通知（激励 · 进度 · 连续记录 · 建议 · 回顾），分布在一天中：');
f('بتتوزع بالتساوي بين الوقتين، ومحتواها بيتغير (حسب عاداتك المتبقية وسلاسلك) ومش بيتكرر في نفس Today.','Elles sont réparties de façon égale entre les deux heures, leur contenu change (selon tes habitudes restantes et tes séries) et ne se répète pas dans la même journée.','Sie werden gleichmäßig zwischen den beiden Uhrzeiten verteilt, ihr Inhalt wechselt (je nach verbleibenden Gewohnheiten und Serien) und wiederholt sich nicht am selben Tag.','它们会在两个时间之间均匀分布，内容会变化（取决于你剩余的习惯和连续记录），同一天内不会重复。');
f('🎨 Appearance والتخصيص','🎨 Apparence et personnalisation','🎨 Darstellung & Anpassung','🎨 外观与个性化');
f('🎨 Customize UI','🎨 Personnaliser l’interface','🎨 Oberfläche anpassen','🎨 自定义界面');
f('📅 Date strip','📅 Barre de dates','📅 Datumsleiste','📅 日期栏');
f('Eye-comfort mode 🌿','Mode confort visuel 🌿','Augenkomfort-Modus 🌿','护眼模式 🌿');
f('Add Important','Ajouter : important','Hinzufügen: wichtig','添加：重要');
f('🖼️ Background image','🖼️ Image d’arrière-plan','🖼️ Hintergrundbild','🖼️ 背景图片');
f('👤 Profile picture','👤 Photo de profil','👤 Profilbild','👤 头像');
f('Background layer opacity: 80%','Opacité de l’arrière-plan : #%','Deckkraft der Hintergrundebene: #%','背景层不透明度：#%');
f('🎯 Habits والأهداف','🎯 Habitudes et objectifs','🎯 Gewohnheiten & Ziele','🎯 习惯与目标');
f('📈 Habit & identity score','📈 Score d’habitudes et d’identité','📈 Gewohnheits- & Identitätswert','📈 习惯与身份得分');
f('🎯 Today’s points','🎯 Points du jour','🎯 Punkte heute','🎯 今日积分');
f('⚠️ لو نسيت الرمز الحل الوحيد مسح بيانات التطبيق، فخد Backup بشكل دوري.','⚠️ Si tu oublies le code, la seule solution est d’effacer les données de l’appli : fais des sauvegardes régulières.','⚠️ Wenn du den Code vergisst, bleibt nur das Löschen der App-Daten – mach regelmäßig Backups.','⚠️ 如果忘记密码，唯一的办法是清除应用数据，请定期备份。');
f('كل Habitudes et tâches du jour','Toutes les habitudes et tâches du jour',null,null);
f('كل Gewohnheiten & Aufgaben heute',null,'Alle Gewohnheiten und Aufgaben heute',null);
f('كل 今日习惯与任务',null,null,'全部今日习惯与任务');
f('السماح بتجاوز Emergency 5 minutes (مرة في Today)','Autoriser le contournement d’urgence pendant # minutes (une fois par jour)','Notfall-Umgehung für # Minuten erlauben (einmal pro Tag)','允许紧急绕过 # 分钟（每天一次）');
f('🌤️ Have a great day','🌤️ Passe une belle journée','🌤️ Hab einen schönen Tag','🌤️ 祝你拥有美好的一天');
f('✅ New task','✅ Nouvelle tâche','✅ Neue Aufgabe','✅ 新任务');
f('Once','Une fois','Einmalig','一次');
f('Every day','Tous les jours','Jeden Tag','每天');
f('⏱ Your time fingerprint','⏱ Ton empreinte temporelle','⏱ Dein Zeit-Fingerabdruck','⏱ 你的时间指纹');
[['Weekly','hebdomadaire','la semaine','Wöchentliche','Woche','Wöchentlichen','每周','本周'],['Monthly','mensuelle','le mois','Monatliche','Monat','Monatlichen','每月','本月'],['Quarterly','trimestrielle','le trimestre','Vierteljährliche','Quartal','Vierteljährlichen','每季度','本季度'],['Yearly','annuelle','l’année','Jährliche','Jahr','Jährlichen','每年','本年']].forEach(r=>{
 const m={Weekly:['hebdomadaire','Wöchentlichen'],Monthly:['mensuel','Monatlichen'],Quarterly:['trimestriel','Vierteljährlichen'],Yearly:['annuel','Jährlichen']}[r[0]];
 f('🧠 '+r[0]+' AI analysis','🧠 Analyse IA '+r[1],'🧠 '+r[3]+' KI-Analyse','🧠 '+r[6]+' AI 分析');
 f('Analyze '+r[0]+' with AI + recommendations','Analyser '+r[2]+' avec l’IA + recommandations','KI-Analyse für '+r[4]+' + Empfehlungen','用 AI 分析'+r[7]+' + 建议');
 f('📄 Download '+r[0].toLowerCase()+' PDF report','📄 Télécharger le rapport PDF '+m[0],'📄 '+m[1]+' PDF-Bericht herunterladen','📄 下载'+r[6]+' PDF 报告');
});
RXS.fr.push([/^The week starts on (.+) and ends on (.+)\. Data is stored in your browser only\.$/,'La semaine commence le $1 et se termine le $2. Les données sont stockées uniquement dans ton navigateur.']);
RXS.de.push([/^The week starts on (.+) and ends on (.+)\. Data is stored in your browser only\.$/,'Die Woche beginnt am $1 und endet am $2. Die Daten werden nur in deinem Browser gespeichert.']);
RXS.zh.push([/^The week starts on (.+) and ends on (.+)\. Data is stored in your browser only\.$/,'每周从$1开始，到$2结束。数据仅保存在你的浏览器中。']);
/* ---- 3b) v12: remaining English leftovers in fr / de / zh ---- */
f('Tie each habit to a fixed trigger in your day so you don’t depend on mood.','Associe chaque habitude à un déclencheur fixe dans ta journée pour ne pas dépendre de l’humeur.','Verknüpfe jede Gewohnheit mit einem festen Auslöser in deinem Tag, damit du nicht von der Stimmung abhängst.','把每个习惯绑定到一天中的固定触发点，这样就不必依赖心情。');
f('⚖️ Fair','⚖️ Moyen','⚖️ Mittel','⚖️ 一般');
f('Enthusiast ⚡',null,null,'热情者 ⚡');
f('All of today\'s habits',null,null,'今日全部习惯');
RXS.fr.push([/^Last-7-day adherence (\d+)%$/,'Régularité sur les 7 derniers jours $1 %'],[/^(.+?) · started (.+)$/,'$1 · commencé le $2']);
RXS.de.push([/^Last-7-day adherence (\d+)%$/,'Einhaltung der letzten 7 Tage $1 %'],[/^(.+?) · started (.+)$/,'$1 · gestartet am $2']);
RXS.zh.push([/^Last-7-day adherence (\d+)%$/,'近 7 天坚持率 $1%'],[/^(.+?) · started (.+)$/,'$1 · 开始于 $2']);
{const FQ={fr:{d:'Quotidien',w:'fois/semaine',m:'fois/mois',y:'fois/jour',days:'Jours : ',ev:' toutes les # h'},de:{d:'Täglich',w:'×/Woche',m:'×/Monat',y:'×/Tag',days:'Tage: ',ev:' alle # Std.'},zh:{d:'每日',w:'次/周',m:'次/月',y:'次/天',days:'日期：',ev:'，每 # 小时'}},
 PRI={fr:{Core:'Essentielle',Important:'Importante',Supporting:'De soutien',Optional:'Facultative'},de:{Core:'Kern',Important:'Wichtig',Supporting:'Unterstützend',Optional:'Optional'},zh:{Core:'核心',Important:'重要',Supporting:'辅助',Optional:'可选'}};
 ['fr','de','zh'].forEach(L=>RXS[L].push([/^(Daily|Days: .+?|\d+ times\/(?:week|month|day)(?: every \d+ hours?)?) · (Core|Important|Supporting|Optional)((?: · .*)?)$/,(m,fr,p,rest)=>{const q=FQ[L];let t;
  if(fr==='Daily')t=q.d;else if(fr.startsWith('Days: '))t=q.days+fr.slice(6);else{const x=fr.match(/^(\d+) times\/(week|month|day)(?: every (\d+) hours?)?$/);t=x[1]+' '+q[{week:'w',month:'m',day:'y'}[x[2]]]+(x[3]?q.ev.replace('#',x[3]):'')}
  return t+' · '+PRI[L][p]+rest}]))}
/* ---- 4) French: one consistent informal register ("tu") ---- */
[["Copie automatique quotidienne sur l'appareil. Pour l'installer comme application : ouvrez la page via un lien https, puis « Ajouter à l'écran d'accueil ».","Copie automatique quotidienne sur l'appareil. Pour l'installer comme application : ouvre la page via un lien https, puis « Ajouter à l'écran d'accueil »."],
["Pour restaurer : collez le contenu du fichier dans Habitudes ← Restaurer. Sauvegardes hebdomadaires recommandées.","Pour restaurer : colle le contenu du fichier dans Habitudes ← Restaurer. Sauvegardes hebdomadaires recommandées."],
["Chaque rapport PDF que vous créez est conservé ici pour l'ouvrir ou le partager plus tard.","Chaque rapport PDF que tu crées est conservé ici pour l'ouvrir ou le partager plus tard."],
["Ajoutez plusieurs clés (Gemini · Groq · OpenRouter · OpenAI · Anthropic). L'application répartit les requêtes entre elles, passe automatiquement à la suivante en cas d'erreur ou de limite, et si toutes échouent, le coach local hors ligne répond. Tout est stocké uniquement sur votre appareil.","Ajoute plusieurs clés (Gemini · Groq · OpenRouter · OpenAI · Anthropic). L'application répartit les requêtes entre elles, passe automatiquement à la suivante en cas d'erreur ou de limite, et si toutes échouent, le coach local hors ligne répond. Tout est stocké uniquement sur ton appareil."],
["Ajoutez une ou plusieurs clés (une par ligne)","Ajoute une ou plusieurs clés (une par ligne)"],
["Les rappels fonctionnent tant que l'application est ouverte. Pour une alerte application fermée, demandez-moi dans le chat de régler une alarme. Définissez l'heure de rappel de chaque habitude depuis son écran de modification.","Les rappels fonctionnent tant que l'application est ouverte. Pour une alerte application fermée, demande-moi dans le chat de régler une alarme. Définis l'heure de rappel de chaque habitude depuis son écran de modification."],
["Choisissez comment sont calculés les points, la barre et le pourcentage du jour. « Part du maximum » : la journée commence pleine, et chaque habitude manquée ou faite en version inférieure la réduit ; ce que vous n'avez pas encore enregistré reste réservé jusqu'à la fin de la journée.","Choisis comment sont calculés les points, la barre et le pourcentage du jour. « Part du maximum » : la journée commence pleine, et chaque habitude manquée ou faite en version inférieure la réduit ; ce que tu n'as pas encore enregistré reste réservé jusqu'à la fin de la journée."],
["Votre nom","Ton nom"],
["Ajoutez des habitudes pour démarrer vos séries.","Ajoute des habitudes pour démarrer tes séries."],
["Atteignez un objectif quotidien, hebdomadaire ou mensuel pour gagner votre premier bouclier. Définissez les objectifs dans les réglages de l'habitude.","Atteins un objectif quotidien, hebdomadaire ou mensuel pour gagner ton premier bouclier. Définis les objectifs dans les réglages de l'habitude."],
["Un rapport PDF complet et en couleurs pour cette période, avec l'analyse IA si vous l'avez générée ci-dessus.","Un rapport PDF complet et en couleurs pour cette période, avec l'analyse IA si tu l'as générée ci-dessus."],
["Les données horaires sont encore insuffisantes (au moins 6 enregistrements par période). Définissez une heure de rappel ou le champ « quand » de chaque habitude, et enregistrez le moment de réalisation.","Les données horaires sont encore insuffisantes (au moins 6 enregistrements par période). Définis une heure de rappel ou le champ « quand » de chaque habitude, et enregistre le moment de réalisation."]
].forEach(x=>{M.fr[nk(x[0])]=x[1]});
/* ---- engine ---- */
function tr(L,v){const k0=v.trim();if(!k0||k0.length>600)return v;const m=M[L];let t=m[k0];let nums=null;
 if(t==null){nums=k0.match(DG);if(nums){t=m[nk(k0)]}}
 if(t!=null){let i=0;const nn=nums||k0.match(DG)||[];return v.replace(k0,()=>t.replace(/#/g,()=>nn[i++]||''))}
 for(const [re,rp] of RXS[L]){if(re.test(k0))return v.replace(k0,k0.replace(re,rp))}
 return v}
const _p=window.i18n||i18n;
window.i18n=i18n=function(){_p.apply(this,arguments);try{
 const L=LGR();if(!M[L])return;
 const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
 while(n=w.nextNode()){const p=n.parentNode;if(!p||/^(SCRIPT|STYLE|TEXTAREA)$/.test(p.tagName))continue;const v=n.nodeValue;if(!v.trim())continue;const r=tr(L,v);if(r!==v)n.nodeValue=r}
 ['placeholder','title','aria-label'].forEach(at=>document.querySelectorAll('['+at+']').forEach(el=>{const a=el.getAttribute(at);if(a){const r=tr(L,a);if(r!==a)el.setAttribute(at,r)}}));
}catch(e){}};
try{i18n()}catch(e){}
}catch(e){console.error('hm-lang-fix-v11',e)}})();
;
/* ---- hm-lang-fix-v13 ---- */
/* v13 language fixes — additive, display text only. 1) login subtitle that was mangled by word-level replacement ("Start كضيف"),
   2) fr/de/zh translations for English leftovers (coach tips, identity texts, "New title" toast). */
(function(){try{
const AUTH={en:'Sign in or continue as a guest',es:'Inicia sesión o continúa como invitado',fr:'Connecte-toi ou continue en invité',it:'Accedi o continua come ospite',de:'Melde dich an oder fahre als Gast fort',zh:'登录或以访客身份继续'};
const M={fr:{},de:{},zh:{}};
const add=(k,fr,de,zh)=>{M.fr[k]=fr;M.de[k]=de;M.zh[k]=zh};
add('Repeated drops signal a system that needs simplifying: cut the number of habits or shrink the minimum.',
 'Les baisses répétées montrent un système à simplifier : réduis le nombre d’habitudes ou le minimum.',
 'Wiederholte Einbrüche zeigen ein System, das vereinfacht werden muss: Reduziere die Zahl der Gewohnheiten oder das Minimum.',
 '反复中断说明系统需要简化：减少习惯数量或降低最低标准。');
add('Start your day with the easiest habit to build early momentum.',
 'Commence ta journée par l’habitude la plus facile pour créer de l’élan.',
 'Beginne den Tag mit der einfachsten Gewohnheit, um früh in Schwung zu kommen.',
 '从最容易的习惯开始新的一天，尽早建立动力。');
add('Habits that build this identity:',
 'Habitudes qui construisent cette identité :',
 'Gewohnheiten, die diese Identität aufbauen:',
 '塑造这一身份的习惯：');
add('Link habits to this identity from the habit form or the buttons above.',
 'Associe des habitudes à cette identité depuis le formulaire de l’habitude ou les boutons ci-dessus.',
 'Verknüpfe Gewohnheiten mit dieser Identität über das Gewohnheitsformular oder die Schaltflächen oben.',
 '可在习惯表单或上方按钮中将习惯与此身份关联。');
const TT={'Beginner 🌱':['Débutant 🌱','Anfänger 🌱','初学者 🌱'],'Enthusiast ⚡':['Passionné ⚡','Begeistert ⚡','热情者 ⚡'],'Committed 💪':['Engagé 💪','Engagiert 💪','坚持者 💪'],'Disciplined 🎯':['Discipliné 🎯','Diszipliniert 🎯','自律者 🎯'],'Pro 🥈':['Pro 🥈','Profi 🥈','专业 🥈'],'Expert 🥇':['Expert 🥇','Experte 🥇','专家 🥇'],'Champion 🏆':['Champion 🏆','Champion 🏆','冠军 🏆'],'Legend 👑':['Légende 👑','Legende 👑','传奇 👑']};
const LI={fr:0,de:1,zh:2},PF={fr:'👑 Nouveau titre : ',de:'👑 Neuer Titel: ',zh:'👑 新头衔：'};
function tr(L,v){const k=v.trim();if(!k)return v;
 if(M[L]&&M[L][k])return v.replace(k,M[L][k]);
 const m=k.match(/^👑 New title: (.+)$/);
 if(m&&PF[L]){const t=TT[m[1].trim()];return v.replace(k,PF[L]+(t?t[LI[L]]:m[1]))}
 return v}
function fix(){
 let L='ar';try{L=LGR()}catch(e){}
 try{document.querySelectorAll('#hmAuth p').forEach(p=>{if(AUTH[L]&&/^\s*سجّل دخولك أو [A-Za-zÀ-ÿ]/.test(p.textContent))p.textContent=AUTH[L]})}catch(e){}
 if(!M[L])return;
 const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
 while(n=w.nextNode()){const p=n.parentNode;if(!p||/^(SCRIPT|STYLE|TEXTAREA)$/.test(p.tagName))continue;const v=n.nodeValue;if(!/[A-Za-z]{3}/.test(v))continue;const r=tr(L,v);if(r!==v)n.nodeValue=r}
 document.querySelectorAll('[placeholder],[title],[aria-label]').forEach(el=>['placeholder','title','aria-label'].forEach(at=>{const a=el.getAttribute(at);if(a&&/[A-Za-z]{3}/.test(a)){const r=tr(L,a);if(r!==a)el.setAttribute(at,r)}}))}
const _p=window.i18n||i18n;
window.i18n=i18n=function(){_p.apply(this,arguments);try{fix()}catch(e){}};
try{i18n()}catch(e){}
}catch(e){console.error('hm-lang-fix-v13',e)}})();
;
/* ---- hm-lang-fix-v14 ---- */
/* v14 language fix — habit goal lines ("هدف الأسبوع: 0/3" etc.) were never translated in any language. Display text only. */
(function(){try{
const G={
 w:{en:'Week goal',es:'Meta de la semana',fr:'Objectif de la semaine',it:'Obiettivo della settimana',de:'Wochenziel',zh:'本周目标'},
 m:{en:'Month goal',es:'Meta del mes',fr:'Objectif du mois',it:'Obiettivo del mese',de:'Monatsziel',zh:'本月目标'},
 q:{en:'Quarter goal',es:'Meta del trimestre',fr:'Objectif du trimestre',it:'Obiettivo del trimestre',de:'Quartalsziel',zh:'本季度目标'},
 y:{en:'Year goal',es:'Meta del año',fr:'Objectif de l’année',it:'Obiettivo dell’anno',de:'Jahresziel',zh:'本年目标'}};
const K={'الأسبوع':'w','الشهر':'m','الربع':'q','السنة':'y'};
function fix(){let L='ar';try{L=LGR()}catch(e){}if(L==='ar')return;
 const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
 while(n=w.nextNode()){const v=n.nodeValue;if(v.indexOf('هدف ')<0)continue;
  const m=v.match(/^(\s*)هدف (الأسبوع|الشهر|الربع|السنة):(\s*\d+\/\d+\s*)$/);
  if(m)n.nodeValue=m[1]+G[K[m[2]]][L]+':'+m[3]}}
const _p=window.i18n||i18n;
window.i18n=i18n=function(){_p.apply(this,arguments);try{fix()}catch(e){}};
try{i18n()}catch(e){}
}catch(e){console.error('hm-lang-fix-v14',e)}})();
