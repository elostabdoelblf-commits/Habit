
/* ترجمة نصوص كانت بتفضل بالعربي في اللغات التانية (ورقة الرسم، تمييز/لون الخط، تقارير سابقة، المدرب المحلي...) */
(function(){try{
const IX={en:0,es:1,fr:2,it:3,de:4,zh:5};
const D={
'مدرب محلي (يعمل بدون إنترنت)':['Local coach (works offline)','Entrenador local (funciona sin conexión)','Coach local (fonctionne hors ligne)','Coach locale (funziona offline)','Lokaler Coach (funktioniert offline)','本地教练（离线可用）'],
'من بياناتك':['From your data','De tus datos','À partir de vos données','Dai tuoi dati','Aus deinen Daten','来自你的数据'],
'بصمة الوقت (محلي)':['Time fingerprint (local)','Huella de tiempo (local)','Empreinte horaire (locale)','Impronta oraria (locale)','Zeit-Fingerabdruck (lokal)','时间指纹（本地）'],
'فتح':['Open','Abrir','Ouvrir','Apri','Öffnen','打开'],
'🎨 ورقة':['🎨 Sheet','🎨 Hoja','🎨 Feuille','🎨 Foglio','🎨 Blatt','🎨 画布'],
'⚙️ الورقة':['⚙️ Sheet','⚙️ Hoja','⚙️ Feuille','⚙️ Foglio','⚙️ Blatt','⚙️ 画布'],
'تم ✓':['Done ✓','Listo ✓','Terminé ✓','Fatto ✓','Fertig ✓','完成 ✓'],
'✏️ قلم':['✏️ Pen','✏️ Lápiz','✏️ Stylo','✏️ Penna','✏️ Stift','✏️ 画笔'],
'🖍️ هايلايتر':['🖍️ Highlighter','🖍️ Resaltador','🖍️ Surligneur','🖍️ Evidenziatore','🖍️ Textmarker','🖍️ 荧光笔'],
'🧽 ممحاة':['🧽 Eraser','🧽 Borrador','🧽 Gomme','🧽 Gomma','🧽 Radierer','🧽 橡皮擦'],
'╱ خط':['╱ Line','╱ Línea','╱ Ligne','╱ Linea','╱ Linie','╱ 直线'],
'➜ سهم':['➜ Arrow','➜ Flecha','➜ Flèche','➜ Freccia','➜ Pfeil','➜ 箭头'],
'▭ مربع':['▭ Square','▭ Cuadrado','▭ Carré','▭ Quadrato','▭ Quadrat','▭ 方形'],
'◯ دائرة':['◯ Circle','◯ Círculo','◯ Cercle','◯ Cerchio','◯ Kreis','◯ 圆形'],
'✋ تحريك':['✋ Move','✋ Mover','✋ Déplacer','✋ Sposta','✋ Verschieben','✋ 移动'],
'⬜ فاضية':['⬜ Blank','⬜ En blanco','⬜ Vierge','⬜ Vuota','⬜ Leer','⬜ 空白'],
'📝 مسطّرة':['📝 Ruled','📝 Rayada','📝 Lignée','📝 A righe','📝 Liniert','📝 横线'],
'▦ مربعات':['▦ Grid','▦ Cuadrícula','▦ Quadrillée','▦ A quadretti','▦ Kariert','▦ 方格'],
'⁝⁝ نقاط':['⁝⁝ Dotted','⁝⁝ Punteada','⁝⁝ Pointillée','⁝⁝ Puntinata','⁝⁝ Gepunktet','⁝⁝ 点阵'],
'أبيض':['White','Blanco','Blanc','Bianco','Weiß','白色'],
'كريمي':['Cream','Crema','Crème','Crema','Creme','米色'],
'↔️ طولي/عرضي':['↔️ Portrait/Landscape','↔️ Vertical/Horizontal','↔️ Portrait/Paysage','↔️ Verticale/Orizzontale','↔️ Hoch-/Querformat','↔️ 竖向/横向'],
'لون':['Color','Color','Couleur','Colore','Farbe','颜色'],
'تمييز':['Highlight','Resaltado','Surlignage','Evidenziazione','Hervorhebung','高亮'],
'لون الخط':['Text color','Color del texto','Couleur du texte','Colore del testo','Textfarbe','字体颜色']
};
const PR=['🕘 Previous reports (#)','🕘 Informes anteriores (#)','🕘 Rapports précédents (#)','🕘 Report precedenti (#)','🕘 Frühere Berichte (#)','🕘 以往报告 (#)'];
const SV=['⏳ Saving attachments…','⏳ Guardando adjuntos…','⏳ Enregistrement des pièces jointes…','⏳ Salvataggio degli allegati…','⏳ Anhänge werden gespeichert…','⏳ 正在保存附件…'];
const AR=/[\u0600-\u06FF]/;
function tr(v,i){const t=v.trim();if(!t||!AR.test(t))return v;let r=null;const e=D[t];
 if(e)r=e[i];else{const m=t.match(/^🕘 تقارير سابقة \((\d+)\)$/);if(m)r=PR[i].replace('#',m[1]);else if(/^⏳ جارٍ .*المرفقات…$/.test(t))r=SV[i]}
 return r==null?v:v.replace(t,r)}
function run(){try{const L=LGR();if(L==='ar')return;const i=IX[L];if(i==null)return;
 const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
 while(n=w.nextNode()){const p=n.parentNode;if(!p||/^(SCRIPT|STYLE|TEXTAREA)$/.test(p.tagName))continue;const v=n.nodeValue;if(!AR.test(v))continue;const r=tr(v,i);if(r!==v)n.nodeValue=r}
 ['placeholder','title','aria-label'].forEach(a=>document.querySelectorAll('['+a+']').forEach(el=>{const v=el.getAttribute(a);if(v&&AR.test(v)){const r=tr(v,i);if(r!==v)el.setAttribute(a,r)}}))}catch(e){}}
let tm=0;const q=()=>{if(tm)return;tm=setTimeout(()=>{tm=0;run()},250)};
new MutationObserver(q).observe(document.body,{childList:true,subtree:true});
setTimeout(run,1500);
}catch(e){console.error('hm-i18n-extra',e)}})();
