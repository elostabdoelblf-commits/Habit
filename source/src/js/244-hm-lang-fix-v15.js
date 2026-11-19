
/* v15 language fix — notes editor buttons + toolbar tooltips, habit-template names, level labels, reminder label, habit-state labels, "top step" sentences. Display text only (never touches saved data). */
(function(){try{
const LI={en:0,es:1,fr:2,it:3,de:4,zh:5};
const R=(a,b)=>[a,...b.split('|')];
// [arabic, en, es, fr, it, de, zh]
const TXT=[
R('🎨 ورقة كتابة / رسم','🎨 Writing / drawing sheet|🎨 Hoja de escritura / dibujo|🎨 Feuille d’écriture / dessin|🎨 Foglio di scrittura / disegno|🎨 Schreib- / Zeichenblatt|🎨 书写 / 绘图页'),
R('📷 كاميرا','📷 Camera|📷 Cámara|📷 Appareil photo|📷 Fotocamera|📷 Kamera|📷 相机'),
R('🖼️ صور / فيديو','🖼️ Photos / video|🖼️ Fotos / vídeo|🖼️ Photos / vidéo|🖼️ Foto / video|🖼️ Fotos / Video|🖼️ 照片 / 视频'),
R('📎 ملفات','📎 Files|📎 Archivos|📎 Fichiers|📎 File|📎 Dateien|📎 文件'),
R('🔤 نص','🔤 Text|🔤 Texto|🔤 Texte|🔤 Testo|🔤 Text|🔤 文字')
];
const ATTR=[
R('عريض','Bold|Negrita|Gras|Grassetto|Fett|加粗'),
R('مائل','Italic|Cursiva|Italique|Corsivo|Kursiv|斜体'),
R('تحته خط','Underline|Subrayado|Souligné|Sottolineato|Unterstrichen|下划线'),
R('يتوسطه خط','Strikethrough|Tachado|Barré|Barrato|Durchgestrichen|删除线'),
R('عنوان','Heading|Título|Titre|Titolo|Überschrift|标题'),
R('نقاط','Bullets|Viñetas|Puces|Elenco puntato|Aufzählung|项目符号'),
R('ترقيم','Numbering|Numeración|Numérotation|Numerazione|Nummerierung|编号'),
R('قائمة مهام','Checklist|Lista de tareas|Liste de tâches|Lista di attività|Aufgabenliste|待办清单'),
R('ألوان','Colors|Colores|Couleurs|Colori|Farben|颜色'),
R('مسح التنسيق','Clear formatting|Borrar formato|Effacer la mise en forme|Cancella formattazione|Formatierung löschen|清除格式')
];
const OPT=[
R('تطوير الذات','Self-development|Desarrollo personal|Développement personnel|Crescita personale|Selbstentwicklung|自我提升'),
R('تعلّم','Learning|Aprendizaje|Apprentissage|Apprendimento|Lernen|学习'),
R('تدريب','Training|Entrenamiento|Entraînement|Allenamento|Training|训练'),
R('عبادة','Worship|Devoción|Dévotion|Devozione|Andacht|礼拜'),
R('رياضة','Sports|Deporte|Sport|Sport|Sport|运动'),
R('تأمل','Meditation|Meditación|Méditation|Meditazione|Meditation|冥想'),
R('نوم','Sleep|Sueño|Sommeil|Sonno|Schlaf|睡眠'),
R('استيقاظ مبكر','Early rising|Madrugar|Lever tôt|Sveglia presto|Früh aufstehen|早起'),
R('ماء','Water|Agua|Eau|Acqua|Wasser|喝水'),
R('أكل صحي','Healthy eating|Alimentación saludable|Alimentation saine|Alimentazione sana|Gesunde Ernährung|健康饮食'),
R('أسنان','Teeth|Dientes|Dents|Denti|Zähne|牙齿护理'),
R('دراسة','Study|Estudio|Études|Studio|Studium|学业'),
R('كتابة','Writing|Escritura|Écriture|Scrittura|Schreiben|写作'),
R('لغة','Language|Idiomas|Langues|Lingue|Sprache|语言'),
R('ادخار','Saving|Ahorro|Épargne|Risparmio|Sparen|储蓄'),
R('هدف','Goal|Meta|Objectif|Obiettivo|Ziel|目标'),
R('ترتيب','Tidying|Orden|Rangement|Ordine|Aufräumen|整理'),
R('أسرة','Family|Familia|Famille|Famiglia|Familie|家庭'),
R('ترك التدخين','Quit smoking|Dejar de fumar|Arrêter de fumer|Smettere di fumare|Rauchen aufgeben|戒烟'),
R('ترك الموبايل','Cut phone use|Dejar el móvil|Réduire le téléphone|Meno smartphone|Weniger Handy|少看手机'),
R('ترك السكر','Quit sugar|Dejar el azúcar|Arrêter le sucre|Niente zucchero|Zucker meiden|戒糖'),
R('تواصل','Connecting|Contacto social|Contacts|Contatti|Kontakte pflegen|社交联系'),
R('ترك الإباحية','Quit porn|Dejar la pornografía|Arrêter la pornographie|Smettere con la pornografia|Pornografie aufgeben|戒除色情'),
R('تخطيط','Planning|Planificación|Planification|Pianificazione|Planung|规划'),
R('عناية بالبشرة','Skincare|Cuidado de la piel|Soin de la peau|Cura della pelle|Hautpflege|护肤'),
R('ترك الغازيات','Quit soda|Dejar los refrescos|Arrêter les sodas|Niente bibite gassate|Softdrinks meiden|戒汽水'),
R('ترك الوجبات السريعة','Quit fast food|Dejar la comida rápida|Arrêter le fast-food|Niente fast food|Fast Food meiden|戒快餐'),
R('ترك الألعاب','Quit gaming|Dejar los videojuegos|Arrêter les jeux vidéo|Smettere con i videogiochi|Gaming reduzieren|戒游戏'),
R('ترك الإسراف','Stop overspending|Dejar de gastar de más|Arrêter les dépenses excessives|Smettere di spendere troppo|Weniger verschwenden|杜绝浪费'),
R('رسم','Drawing|Dibujo|Dessin|Disegno|Zeichnen|绘画'),
R('عمل','Work|Trabajo|Travail|Lavoro|Arbeit|工作'),
R('طبيعة','Nature|Naturaleza|Nature|Natura|Natur|大自然'),
R('إدارة الوقت','Time management|Gestión del tiempo|Gestion du temps|Gestione del tempo|Zeitmanagement|时间管理'),
R('مهام المنزل','Household chores|Tareas del hogar|Tâches ménagères|Faccende domestiche|Haushalt|家务')
];
const LVL=[
R('الأدنى','Minimum|Mínimo|Minimum|Minimo|Minimum|最低'),
R('الطوارئ','Emergency|Emergencia|Urgence|Emergenza|Notfall|应急')
];
const PH=[ // phrases replaced inside longer text (boundary-checked)
R('يحتاج تدخل','Needs attention|Requiere atención|Demande de l’attention|Richiede attenzione|Braucht Aufmerksamkeit|需要关注'),
R('بدأ يتراجع','Starting to slip|Empieza a decaer|Commence à fléchir|Inizia a calare|Lässt nach|开始下滑'),
R('الأداء يتحسن','Improving|Mejorando|En progrès|In miglioramento|Wird besser|表现在提升'),
R('عن الأسبوع الماضي','vs last week|vs. la semana pasada|vs la semaine dernière|rispetto alla settimana scorsa|ggü. Vorwoche|较上周')
];
const TAGX=['The tags {عادة} (habit) and {سلسلة} (streak) are replaced automatically. Leave it empty for the original smart text.','Las etiquetas {عادة} (hábito) y {سلسلة} (racha) se sustituyen automáticamente. Déjalo vacío para el texto inteligente original.','Les balises {عادة} (habitude) et {سلسلة} (série) sont remplacées automatiquement. Laisse vide pour le texte intelligent d’origine.','I tag {عادة} (abitudine) e {سلسلة} (serie) vengono sostituiti automaticamente. Lascia vuoto per il testo intelligente originale.','Die Platzhalter {عادة} (Gewohnheit) und {سلسلة} (Serie) werden automatisch ersetzt. Leer lassen für den ursprünglichen Smart-Text.','标签 {عادة}（习惯）和 {سلسلة}（连续天数）会自动替换。留空则使用原始智能文本。'];
const TAGP=['Example: Start {عادة} now — your streak is {سلسلة} days','Ejemplo: empieza {عادة} ahora — tu racha es de {سلسلة} días','Exemple : commence {عادة} maintenant — ta série est de {سلسلة} jours','Esempio: inizia {عادة} ora — la tua serie è di {سلسلة} giorni','Beispiel: Starte jetzt {عادة} — deine Serie beträgt {سلسلة} Tage','示例：现在开始 {عادة} — 你已连续 {سلسلة} 天'];
const TAGA='{عادة} و{سلسلة} بيتبدلوا تلقائي. سيبه فاضي للنص الذكي الأصلي.',TAGB='مثال: ابدأ بـ{عادة} الآن — سلسلتك {سلسلة} يوم';
const REM='Reminder|Recordatorio|Rappel|Promemoria|Erinnerung|提醒'.split('|'),OPTW='optional|opcional|facultatif|facoltativo|optional|可选'.split('|');
const TOP='Top step|Paso clave|Étape clé|Passo chiave|Wichtigster Schritt|关键一步'.split('|');
const S1=['Do “$1” for just two minutes tomorrow to keep the rhythm.','Haz «$1» solo dos minutos mañana para mantener el ritmo.','Fais « $1 » seulement deux minutes demain pour garder le rythme.','Fai «$1» solo per due minuti domani per mantenere il ritmo.','Mach „$1“ morgen nur zwei Minuten, um im Rhythmus zu bleiben.','明天只做两分钟“$1”，保持节奏。'];
const S2=['Do the minimum version of “$1” tomorrow: ','Haz la versión mínima de «$1» mañana: ','Fais la version minimale de « $1 » demain : ','Fai la versione minima di «$1» domani: ','Mach morgen die Minimalversion von „$1“: ','明天做“$1”的最低版本：'];
const AR=/[\u0600-\u06FF]/,AL=/[\u0600-\u06FF]/;
const map=a=>{const m=new Map();a.forEach(r=>m.set(r[0],r));return m};
const mT=map(TXT),mA=map(ATTR),mO=map(OPT),mL=map(LVL);
const lead=/^[^\u0600-\u06FF]+/;
function cut(t,m,ix){const k0=t.trim();if(!k0)return null;const pre=(k0.match(lead)||[''])[0],key=k0.slice(pre.length);const r=m.get(key)||m.get(k0);if(!r)return null;const tr=r[ix+1];const had=m.get(k0);return t.replace(k0,had?tr:pre+tr)}
function swap(r,a,b){let i=r.indexOf(a);if(i<0)return r;let o='',k=0;while(i>=0){const Lb=i===0||!AL.test(r[i-1]),Rb=i+a.length>=r.length||!AL.test(r[i+a.length]);if(Lb&&Rb){o+=r.slice(k,i)+b;k=i+a.length;i=r.indexOf(a,k)}else i=r.indexOf(a,i+1)}return o+r.slice(k)}
function fix(){let L='ar';try{L=LGR()}catch(e){}if(L==='ar')return;const ix=LI[L];if(ix==null)return;
 const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;const ns=[];while(n=w.nextNode())ns.push(n);
 ns.forEach(n=>{const p=n.parentNode;if(!p||/^(SCRIPT|STYLE|TEXTAREA)$/.test(p.tagName))return;let v=n.nodeValue;if(!AR.test(v))return;const o=v;
  if(p.closest&&p.closest('[data-nt]'))return;
  let x=cut(v,mT,ix);if(x!=null){n.nodeValue=x;return}
  if(p.tagName==='OPTION'){x=cut(v,mO,ix);if(x!=null){n.nodeValue=x;return}}
  if(p.tagName==='LABEL'||p.tagName==='SPAN'||p.tagName==='DIV'){x=cut(v,mL,ix);if(x!=null){n.nodeValue=x;return}}
  if(v.trim()===TAGA){n.nodeValue=v.replace(TAGA,TAGX[ix]);return}
  let m=v.match(/^(\s*)تذكير \(([^)]*)\)(\s*)$/);if(m){n.nodeValue=m[1]+REM[ix]+' ('+OPTW[ix]+')'+m[3];return}
  m=v.match(/^(\s*🎯\s*)أهم خطوة:\s*نفّذ «([^»]*)» لدقيقتين غدًا لتحافظ على الإيقاع\.(\s*)$/);if(m){n.nodeValue=m[1]+TOP[ix]+': '+S1[ix].replace('$1',m[2])+m[3];return}
  m=v.match(/^(\s*🎯\s*)أهم خطوة:\s*نفّذ (?:النسخة الدنيا|Version الدنيا) من «([^»]*)» غدًا:\s*([\s\S]*)$/);if(m){n.nodeValue=m[1]+TOP[ix]+': '+S2[ix].replace('$1',m[2])+m[3];return}
  if(v.indexOf('🎯 أهم خطوة:')>=0)v=v.replace('أهم خطوة:',TOP[ix]+':');
  for(const r of PH)if(v.indexOf(r[0])>=0)v=swap(v,r[0],r[ix+1]);
  if(v!==o)n.nodeValue=v});
 document.querySelectorAll('[placeholder]').forEach(el=>{const t=el.getAttribute('placeholder');if(t&&t.trim()===TAGB)el.setAttribute('placeholder',TAGP[ix])});
 document.querySelectorAll('[title],[aria-label]').forEach(el=>['title','aria-label'].forEach(a=>{const t=el.getAttribute(a);if(t&&AR.test(t)){const r=mA.get(t.trim());if(r)el.setAttribute(a,r[ix+1])}}));
}
const _p=window.i18n||i18n;
window.i18n=i18n=function(){try{fix()}catch(e){}_p.apply(this,arguments);try{fix()}catch(e){}};
let tm=0;try{new MutationObserver(()=>{clearTimeout(tm);tm=setTimeout(()=>{try{fix()}catch(e){}},120)}).observe(document.body,{childList:true,subtree:true})}catch(e){}
try{i18n()}catch(e){}
}catch(e){console.error('hm-lang-fix-v15',e)}})();
