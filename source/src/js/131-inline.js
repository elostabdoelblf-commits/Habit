
/* English completion layer: whole-phrase translations that run BEFORE the legacy word-by-word replacer,
   so these screens no longer end up half Arabic / half English. */
(function(){try{
const AR=/[\u0600-\u06FF]/;
const D={
'🌱 البداية':'🌱 Getting started',
'لا توجد بيانات بعد':'No data yet',
'🧠 ابدأ بتسجيل أول عادة لتظهر درجتك وتحليلك هنا.':'🧠 Start by logging your first habit to see your score and analysis here.',
'＋ أضف عادة':'＋ Add habit',
'اسأل المدرب 🧠':'Ask Coach 🧠',
'في انتظار بياناتك':'Waiting for your data',
'لا توجد عادات بعد':'No habits yet',
'خريطة الفترة وأيام الأسبوع':'Period map and days of the week',
'غير مسجّل':'Not logged',
'تظهر بعد التسجيل':'Appears after you log',
'كيف تبدأ':'How to start',
'حساب ضيف':'Guest account',
'🔑 تسجيل الدخول بحساب':'🔑 Sign in with an account',
'🚪 تسجيل الخروج':'🚪 Sign out',
'تسجيل الخروج أو تبديل الحساب لا يمسح بياناتك من هذا الجهاز.':'Signing out or switching accounts doesn’t erase your data from this device.',
'🏆 الكؤوس':'🏆 Trophies',
'أضف عادات لتبدأ سلاسلك.':'Add habits to start your streaks.',
'أكمل هدفًا يوميًا أو أسبوعيًا أو شهريًا لتحصل على أول درع. حدّد الأهداف من إعداد العادة.':'Complete a daily, weekly or monthly goal to earn your first shield. Set goals in the habit settings.',
'مركز التخطيط':'Planning Center',
'＋ خطة جديدة':'＋ New plan',
'لا توجد خطة ▾':'No plan ▾',
'ابدأ بخطتك الأولى':'Start your first plan',
'أنشئ خطة لأي مدة، حتى لو بعادة واحدة فقط. كل شيء اختياري.':'Create a plan for any period, even with just one habit. Everything is optional.',
'إنشاء خطة':'Create plan',
'بحث':'Search',
'فلاتر':'Filters',
'إجراءات':'Actions',
'حسابي':'My account',
'لا توجد ملاحظات لهذا اليوم.':'No notes for this day.',
'خطط، نفّذ، قِس، حلّل، عدّل، أعد الاختبار.':'Plan, execute, measure, analyze, adjust, retest.',
'لا توجد تجارب بعد. ستقترح لك صفحة «الأسبوع» تجارب بناءً على بياناتك.':'No experiments yet. The “Analysis” page will suggest experiments based on your data.',
'مثال: نقل التدريب إلى 5 مساءً':'Example: move training to 5 PM',
'أتوقع أن الالتزام سيرتفع لأن...':'I expect commitment will rise because...',
'العادة المرتبطة (يُسجَّل الوقت عليها)':'Linked habit (time is logged to it)',
'ضبط الجلسات':'Session settings',
'هدف التركيز اليومي (دقيقة)':'Daily focus goal (min)',
'قفل الشاشة أثناء التركيز (Time Locking)':'Lock the screen during focus (Time Locking)'
};
const DF={'بدون':'None','راحة':'Break','طويلة':'Long','دورات':'Cycles'}; /* only on the Focus tab */
const prev=window.tx;
const RX=[
[/^(\d+) نقطة إجمالًا · باقي (\d+) للقب «(.+)»$/,(m,a,b,c)=>a+' pts total · '+b+' to go for the “'+prev(c)+'” title'],
[/^الأطول (\d+) \(أيام اكتملت فيها كل المهام\)$/,(m,a)=>'Longest '+a+' (days when all tasks were completed)'],
[/^الجلسة رقم (\d+)$/,(m,a)=>'Session #'+a],
[/^وقت التركيز اليوم: (\d+) \/ (\d+) دقيقة$/,(m,a,b)=>'Focus time today: '+a+' / '+b+' min'],
[/^(\d+) (?:دروع|درعًا|درع)$/,(m,a)=>a+(a==='1'?' shield':' shields')],
[/^(\d+) يومًا مثاليًا$/,(m,a)=>a+' perfect days']
];
if(typeof prev!=='function')return;
window.tx=function(s){
 s=String(s);
 try{
  if(AR.test(s)&&typeof LG==='function'&&LG()==='en'){
   const k=s.trim();
   let v=D[k];
   if(v==null&&typeof tab!=='undefined'&&tab==='focus')v=DF[k];
   if(v==null)for(const[r,f]of RX){const m=k.match(r);if(m){v=f.apply(null,m);break}}
   if(v!=null)return s.replace(k,()=>v);
  }
 }catch(e){}
 return prev(s);
};
setTimeout(()=>{try{if(typeof LG==='function'&&LG()==='en')render()}catch(e){}},0);
}catch(e){console.error('EN completion layer',e)}})();
