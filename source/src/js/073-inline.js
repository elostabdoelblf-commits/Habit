
/*v16: AI context (rooting + identities), offline identity/review coach*/
(function(){try{
window.__rc=function(){try{if(!window.HM)return null;
 var hs=S.habits.filter(function(h){return !h.ar}).map(function(h){var v=ver(h,T),r=HM.sU(h),i=(S.ids||[]).find(function(x){return x.id===h.iid});return{اسم:v.name,رسوخ:r,مرحلة:HM.lab(r),هوية:i?i.n:null}});
 var ids=(S.ids||[]).map(function(I){var x=HM.iS(I);return{اسم:I.n,أساسية:!!I.main,درجة:x.s,تغير_اليوم:x.d,مرحلة:HM.lab(x.s),عادات:x.hs.map(function(h){return ver(h,T).name})}});
 return{عادات:hs,هويات:ids,متوسط_الهويات:HM.idAll()}}catch(x){return null}};
var _lc=window.localCoach;
window.localCoach=function(q,sp){q=String(q||'');
 var isId=sp==='id'||/هويت|هوية|هويات/.test(q),isRv=sp==='rv'||/مراجعة|راجع/.test(q);
 if(!isId&&!isRv)return _lc.apply(this,arguments);
 var R=window.__rc()||{عادات:[],هويات:[]};
 if(isId){
  if(!R.هويات.length)return{sp:'id',c:'### 🧬 مدرب الهوية\n- لسه ما اخترتش هوية. افتح «العادات» ← أضف هوية، واربط بها عاداتك.\n- أمثلة: «أنا شخص منضبط صحيًا»، «أنا قارئ»، «أنا شخص يحفظ وعده لنفسه».\n- كل تنفيذ بيضيف **+1.5** لهويتك وكل يوم فوات بينقص **0.5**.',f:'تحب هوية تخص أي مجال؟',acts:[]};
  var out=R.هويات.map(function(I){var hs=R.عادات.filter(function(h){return h.هوية===I.اسم}).sort(function(a,b){return b.رسوخ-a.رسوخ}),st=hs[0],wk=hs[hs.length-1];
   return '### 🧬 «'+I.اسم+'» — '+I.درجة+'/100 ('+I.مرحلة+')\n- **ما فعلت:** عاداتها المرتبطة '+hs.length+(st?'، وأقواها «'+st.اسم+'» ('+st.رسوخ+')':'')+'.\n- **ما بنيت:** '+(I.درجة>=75?'هوية راسخة.':I.درجة>=50?'هوية قوية وتتثبّت.':I.درجة>=25?'تتكوّن، التكرار هو المفتاح.':'في بدايتها، كل تنفيذ يحسب.')+'\n- **لماذا تعثرت:** '+(wk&&hs.length>1&&wk.رسوخ<30?'«'+wk.اسم+'» ('+wk.رسوخ+') تسحب الهوية للأسفل.':hs.length?'لا توجد عادة ضعيفة جدًا، التعثر غالبًا في اليوم الفائت.':'لا عادات مرتبطة بها بعد.')+'\n- **خطوة التطوير:** '+(wk&&wk.رسوخ<30?'صغّر «'+wk.اسم+'» لنسخة دقيقتين لأسبوع.':'ثبّت المحفز نفسه وأضف عادة صغيرة داعمة.')}).join('\n\n');
  return{sp:'id',c:out,f:'أي هوية تحب نركز عليها الأسبوع ده؟',acts:[]}}
 var low=R.عادات.slice().sort(function(a,b){return a.رسوخ-b.رسوخ}),hi=R.عادات.slice().sort(function(a,b){return b.رسوخ-a.رسوخ});
 return{sp:'rv',c:'### 🔁 مراجعة سريعة\n- **الانتصار:** '+(hi[0]?'«'+hi[0].اسم+'» رسوخها '+hi[0].رسوخ+'.':'ابدأ بتسجيل أول عادة.')+'\n- **العقبة:** '+(low[0]?'«'+low[0].اسم+'» رسوخها '+low[0].رسوخ+'.':'—')+'\n- **ابدأ:** نسخة دقيقتين من أضعف عادة.\n- **أوقف:** إضافة عادات جديدة قبل ما تثبت الضعيفة.\n- **استمر:** نفس محفز أقوى عادة.\n- **هدف الأسبوع:** ارفع رسوخ «'+(low[0]?low[0].اسم:'عادتك')+'» 5 نقاط (4 أيام تنفيذ تقريبًا).\n\n> للمراجعة الأعمق مع مقارنة الفترات أضف مفتاح الذكاء الاصطناعي.',f:'إيه أصعب لحظة في أسبوعك؟',acts:[]}};
}catch(x){console.error('v16 ai',x)}})();
