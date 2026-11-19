
/* fr/de/zh completion layer — exact-match phrases (digits normalised to #) that were still English in French, German and Chinese modes. Additive: runs after every other i18n layer. */
(function(){try{
const IX={fr:0,de:1,zh:2};
const lg=()=>{try{return LGR()}catch(e){return'ar'}};
const D={
"# / # pts":["# / # pts","# / # Pkt.","# / # 分"],
"# completions":["# réalisations","# Erledigungen","# 次完成"],
"# completion":["# réalisations","# Erledigungen","# 次完成"],
"# shields":["# boucliers","# Schilde","# 个护盾"],
"#-day streak":["Série de # jours","#-Tage-Serie","连续 # 天"],
"# -day streak":["Série de # jours","#-Tage-Serie","连续 # 天"],
"# perfect days":["# jours parfaits","# perfekte Tage","# 个完美日"],
"# Perfect days":["# jours parfaits","# perfekte Tage","# 个完美日"],
"Notes":["Notes","Notizen","笔记"],
"Notifications":["Notifications","Benachrichtigungen","通知"],
"Search settings…":["Rechercher dans les paramètres…","Einstellungen durchsuchen…","搜索设置…"],
"A recurring activity with in-depth tracking and analytics.":["Une activité récurrente avec suivi approfondi et analyses.","Eine wiederkehrende Aktivität mit detaillierter Verfolgung und Auswertung.","带有深入跟踪与数据分析的重复活动。"],
"A week has passed without a backup.":["Une semaine s’est écoulée sans sauvegarde.","Seit einer Woche gab es keine Sicherung.","已经一周没有备份了。"],
"Account & profile":["Compte et profil","Konto & Profil","账户与个人资料"],
"Add habits to start your streaks.":["Ajoute des habitudes pour commencer tes séries.","Füge Gewohnheiten hinzu, um deine Serien zu starten.","添加习惯，开始你的连续记录。"],
"Advanced":["Avancé","Fortgeschritten","进阶"],
"Analyst":["Analyste","Analyst","分析师"],
"Appearance & customization":["Apparence et personnalisation","Darstellung & Anpassung","外观与个性化"],
"Artificial intelligence":["Intelligence artificielle","Künstliche Intelligenz","人工智能"],
"Auto":["Auto","Auto","自动"],
"Auto-restore":["Restauration automatique","Automatische Wiederherstellung","自动恢复"],
"Beginner 🌱":["Débutant 🌱","Anfänger 🌱","新手 🌱"],
"Bronze":["Bronze","Bronze","青铜"],
"CSV":["CSV","CSV","CSV"],
"Coach":["Coach","Coach","教练"],
"Complete a daily, weekly or monthly goal to earn your first shield. Set goals in the habit settings.":["Atteins un objectif quotidien, hebdomadaire ou mensuel pour gagner ton premier bouclier. Définis tes objectifs dans les réglages de l’habitude.","Erreiche ein Tages-, Wochen- oder Monatsziel, um deinen ersten Schild zu verdienen. Ziele legst du in den Gewohnheitseinstellungen fest.","完成一个每日、每周或每月目标即可获得第一个护盾。目标可在习惯设置中设定。"],
"Control the whole app with your voice: add, edit, delete, log, open any page, change Settings and ask about your performance.":["Pilote toute l’appli à la voix : ajouter, modifier, supprimer, enregistrer, ouvrir n’importe quelle page, changer les paramètres et poser des questions sur tes performances.","Steuere die ganze App per Stimme: hinzufügen, bearbeiten, löschen, erfassen, jede Seite öffnen, Einstellungen ändern und nach deiner Leistung fragen.","用语音控制整个应用：添加、编辑、删除、记录、打开任意页面、修改设置，并询问你的表现。"],
"Cycles":["Cycles","Zyklen","循环"],
"Daily automatic copy on the device. To install as an app: open the page from an https link, then “Add to Home Screen”.":["Copie automatique quotidienne sur l’appareil. Pour l’installer comme appli : ouvre la page depuis un lien https, puis « Ajouter à l’écran d’accueil ».","Tägliche automatische Kopie auf dem Gerät. Zur Installation als App: Seite über einen https-Link öffnen und dann „Zum Home-Bildschirm“ wählen.","设备上每日自动备份。要安装为应用：通过 https 链接打开页面，然后选择“添加到主屏幕”。"],
"Daily focus goal (min)":["Objectif de concentration quotidien (min)","Tägliches Fokusziel (Min.)","每日专注目标（分钟）"],
"Elite":["Élite","Elite","精英"],
"Experiment":["Expérience","Experiment","实验"],
"Export JSON":["Exporter en JSON","JSON exportieren","导出 JSON"],
"Export now":["Exporter maintenant","Jetzt exportieren","立即导出"],
"Focus time today: # / # min":["Temps de concentration aujourd’hui : # / # min","Fokuszeit heute: # / # Min.","今日专注时间：# / # 分钟"],
"Gold":["Or","Gold","黄金"],
"Habits & goals":["Habitudes et objectifs","Gewohnheiten & Ziele","习惯与目标"],
"Health and free time are blessings many waste; invest them.":["La santé et le temps libre sont des bienfaits que beaucoup gaspillent ; investis-les.","Gesundheit und Freizeit sind Segnungen, die viele verschwenden; investiere sie.","健康与闲暇是许多人浪费的恩赐；请好好利用。"],
"Import":["Importer","Importieren","导入"],
"Linked habit (time is logged to it)":["Habitude liée (le temps y est enregistré)","Verknüpfte Gewohnheit (Zeit wird dort erfasst)","关联习惯（时间会记录到该习惯）"],
"Lock the screen during focus (Time Locking)":["Verrouiller l’écran pendant la concentration (Time Locking)","Bildschirm während des Fokus sperren (Time Locking)","专注期间锁定屏幕（时间锁定）"],
"Long":["Long","Lang","长"],
"Longest # (days when all tasks were completed)":["Plus longue : # (jours où toutes les tâches étaient accomplies)","Längste: # (Tage, an denen alle Aufgaben erledigt waren)","最长：#（所有任务都完成的天数）"],
"No notes for this day.":["Aucune note pour ce jour.","Keine Notizen für diesen Tag.","这一天没有笔记。"],
"One-time or repeating (daily, specific days, or times per week) without in-depth tracking.":["Ponctuelle ou répétée (tous les jours, certains jours ou plusieurs fois par semaine) sans suivi approfondi.","Einmalig oder wiederkehrend (täglich, bestimmte Tage oder mehrmals pro Woche) ohne detaillierte Verfolgung.","一次性或重复（每天、指定日期或每周几次），不做深入跟踪。"],
"Plan":["Plan","Plan","计划"],
"Popular ready-made Habits: prayer, Quran, water, exercise, reading and more.":["Habitudes toutes prêtes populaires : prière, Coran, eau, sport, lecture et plus encore.","Beliebte vorgefertigte Gewohnheiten: Gebet, Koran, Wasser, Sport, Lesen und mehr.","热门现成习惯：祈祷、古兰经、喝水、运动、阅读等。"],
"Privacy & data":["Confidentialité et données","Datenschutz & Daten","隐私与数据"],
"Session settings":["Réglages de la séance","Sitzungseinstellungen","专注设置"],
"Shields 🛡️ (#)":["Boucliers 🛡️ (#)","Schilde 🛡️ (#)","护盾 🛡️（#）"],
"Start today with the first habit on your list — two minutes is enough to break the inertia.":["Commence aujourd’hui par la première habitude de ta liste : deux minutes suffisent pour briser l’inertie.","Beginne heute mit der ersten Gewohnheit auf deiner Liste – zwei Minuten reichen, um die Trägheit zu durchbrechen.","今天就从清单里的第一个习惯开始——两分钟就足以打破惰性。"],
"Streaks 🔥":["Séries 🔥","Serien 🔥","连续记录 🔥"],
"Task":["Tâche","Aufgabe","任务"],
"Type your command and it runs instantly, even offline: add a task, finish a habit, open a page.":["Tape ta commande et elle s’exécute aussitôt, même hors ligne : ajouter une tâche, terminer une habitude, ouvrir une page.","Gib deinen Befehl ein und er wird sofort ausgeführt, auch offline: Aufgabe hinzufügen, Gewohnheit abschließen, Seite öffnen.","输入指令即可立即执行，离线也行：添加任务、完成习惯、打开页面。"],
"Voice":["Voix","Sprache","语音"],
"Widgets":["Widgets","Widgets","小组件"],
"«I’ve failed over and over and over again in my life. And that is why I succeed.»":["« J’ai échoué encore et encore dans ma vie. Et c’est pourquoi je réussis. »","„Ich habe in meinem Leben immer und immer wieder versagt. Und genau deshalb habe ich Erfolg.“","“我这一生一次又一次地失败，而这正是我成功的原因。”"],
"“Two blessings that many people lose out on: health and free time.”":["« Deux bienfaits que beaucoup de gens perdent : la santé et le temps libre. »","„Zwei Segnungen, um die viele Menschen sich bringen: Gesundheit und Freizeit.“","“有两种恩赐，很多人都失去了：健康与闲暇。”"],
"Start Focus":["Démarrer la concentration","Fokus starten","开始专注"],
"Permanent":["Permanent","Dauerhaft","永久"],
"Settings":["Paramètres","Einstellungen","设置"],
"Up late tonight":["Veille tardive ce soir","Heute Nacht spät wach","今晚熬夜"],
"Trophies":["Trophées","Trophäen","奖杯"],
"Backup":["Sauvegarde","Sicherung","备份"],
"Data":["Données","Daten","数据"],
"Tasks":["Tâches","Aufgaben","任务"],
"Sahih al-Bukhari":["Sahih al-Boukhari","Sahih al-Buchari","《布哈里圣训实录》"]
};
const RK={"Beginner":["Débutant","Anfänger","新手"],"Enthusiast":["Enthousiaste","Enthusiast","热衷者"],"Committed":["Engagé","Engagiert","坚守者"],"Disciplined":["Discipliné","Diszipliniert","自律者"],"Pro":["Pro","Profi","专业者"],"Expert":["Expert","Experte","专家"],"Champion":["Champion","Champion","冠军"],"Legend":["Légende","Legende","传奇"]};
const norm=s=>s.replace(/'/g,'’');
const DN={};for(const k in D)DN[norm(k)]=D[k];
function T(v,l){
 const j=IX[l];if(j===undefined||typeof v!=='string'||!/[A-Za-z]{3}/.test(v))return v;
 const m=/^([^A-Za-z0-9«“"'„]*)([\s\S]*?)(\s*)$/.exec(v);if(!m)return v;
 const pre=m[1],core=norm(m[2]),suf=m[3];
 let r=/^(\d+) pts total · (\d+) to go for the “(.+)” title$/.exec(core);
 if(r){const nm=r[3].replace(/^([A-Za-z]+)/,(x)=>RK[x]?RK[x][j]:x);
  const t=[`${r[1]} pts au total · encore ${r[2]} pour le titre « ${nm} »`,`${r[1]} Pkt. gesamt · noch ${r[2]} bis zum Titel „${nm}“`,`共 ${r[1]} 分 · 距离“${nm}”称号还差 ${r[2]} 分`][j];return pre+t+suf}
 r=/^Session #(\d+)$/.exec(core);
 if(r)return pre+['Séance n° ','Sitzung Nr. ','第 '][j]+r[1]+(j===2?' 次专注':'')+suf;
 const nums=core.match(/\d+/g)||[];const key=core.replace(/\d+/g,'#');
 if(Object.prototype.hasOwnProperty.call(DN,key)){let i=0;return pre+DN[key][j].replace(/#/g,()=>nums[i++]||'')+suf}
 return v}
function run(){const l=lg();if(!(l in IX))return;
 const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
 while(n=w.nextNode()){const p=n.parentNode;if(!p||/^(SCRIPT|STYLE|TEXTAREA)$/.test(p.tagName)||(p.closest&&p.closest('[data-nt]')))continue;const v=n.nodeValue;if(!/[A-Za-z]{3}/.test(v))continue;const r=T(v,l);if(r!==v)n.nodeValue=r}
 ['placeholder','title','aria-label'].forEach(a=>document.querySelectorAll('['+a+']').forEach(el=>{const x=el.getAttribute(a);if(x&&/[A-Za-z]{3}/.test(x)){const r=T(x,l);if(r!==x)el.setAttribute(a,r)}}))}
const _p=window.i18n||i18n;
window.i18n=i18n=function(){const r=_p.apply(this,arguments);try{run()}catch(e){}return r};
window.hmFrDeZhExtra=T;
try{run()}catch(e){}
}catch(e){console.error('hm-frdezh-extra',e)}})();
