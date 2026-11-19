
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
