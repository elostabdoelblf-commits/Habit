
/* ===== Analysis English layer (v1) — only affects the Analysis tab when language = English; Arabic mode and all data are unchanged ===== */
(function(){try{
const AR=/[\u0600-\u06FF]/,en=()=>{try{return LG()==='en'}catch(e){return false}};
const DAYN={'السبت':'Saturday','الأحد':'Sunday','الاثنين':'Monday','الثلاثاء':'Tuesday','الأربعاء':'Wednesday','الخميس':'Thursday','الجمعة':'Friday'};
const LBL={'الانضباط':'Discipline','الاستمرارية':'Consistency','جودة التنفيذ':'Execution quality','العودة بعد التعثر':'Bounce-back','أيام مثالية':'Perfect days','أطول سلسلة':'Longest streak','النوم':'Sleep','الطاقة':'Energy','التركيز':'Focus','المزاج':'Mood','التغذية':'Nutrition','الإنجاز':'Completion','الجودة':'Quality',
'نمت 7 ساعات أو أكثر':'Slept 7+ hours','نمت أقل من 7 ساعات':'Slept under 7 hours','طاقة 7 أو أعلى':'Energy 7 or higher','طاقة 5 أو أقل':'Energy 5 or lower','مزاج جيد (4–5)':'Good mood (4–5)','مزاج منخفض (1–3)':'Low mood (1–3)','تركيز 7 أو أعلى':'Focus 7 or higher','تركيز أقل من 7':'Focus under 7',
'نسيان':'Forgot','كسل':'Laziness','إرهاق':'Fatigue','وقت غير مناسب':'Bad timing','المهمة كبيرة':'Task too big','بيئة سيئة':'Bad environment','موبايل':'Phone','نوم سيئ':'Poor sleep','طارئ':'Emergency','فقدان الدافع':'Lost motivation','خطة غير واقعية':'Unrealistic plan','أخرى':'Other'};
const SUGE={'اربطها بمحفز ثابت وضع تذكيرًا':'Tie it to a fixed trigger and set a reminder','ابدأ بدقيقتين فقط (الحد الأدنى)':'Start with just two minutes (the minimum)','انقلها لوقت طاقتك أعلى ونفّذ الأدنى':'Move it to a high-energy time and do the minimum','جرّب وقتًا آخر لمدة أسبوع':'Try a different time for a week','قسّمها وخفّض الطبيعي':'Split it up and lower the normal level','جهّز المكان من الليلة السابقة':'Prepare the place the night before','ضع الموبايل بعيدًا وقت التنفيذ':'Keep your phone away while doing it','ثبّت ميعاد النوم أولًا':'Fix your bedtime first','نفّذ نسخة الطوارئ فقط':'Do the emergency version only','ارجع لسبب العادة ونفّذ الأدنى':'Go back to the habit’s reason and do the minimum','خفّض الهدف 30–50%':'Lower the target by 30–50%'};
const dn=x=>DAYN[x]||x, lb=x=>LBL[x]||x, sg=x=>SUGE[x]||x;
const E={
'من 100':'of 100','أول فترة':'First period','خطة التحسين':'Improvement plan','اسأل المدرب':'Ask the Coach',
'نظرة عامة':'Overview','العادات':'Habits','الأنماط':'Patterns','الجسم والمزاج':'Body & mood','رؤى ذكية':'Smart insights','الخطة':'Plan',
'مقارنة بالفترة السابقة':'vs previous period','منحنى الإنجاز':'Completion curve','الحالية':'Current','المتوسط':'Average','الأفضل':'Best','لا توجد بيانات':'No data',
'قوي ٨٠+':'Strong 80+','متوسط ٦٠–٧٩':'Medium 60–79','ضعيف <٦٠':'Weak <60','متوسط متحرك ٣ أيام':'3-day moving average',
'أداء العادات':'Habit performance','الأنماط والتقويم':'Patterns & calendar','خريطة الإنجاز اليومي':'Daily completion map','أقل':'Less','أكثر':'More','أداؤك حسب أيام الأسبوع':'Your performance by weekday',
'سبت':'Sat','أحد':'Sun','اثنين':'Mon','ثلاثاء':'Tue','أربعاء':'Wed','خميس':'Thu','جمعة':'Fri',
'أقوى يوم:':'Best day:','أضعف يوم:':'Weakest day:','(آخر 12 أسبوعًا)':'(last 12 weeks)','سجّل أسبوعين على الأقل لتظهر لك أفضل أيامك.':'Log at least two weeks to see your best days.',
'وتأثيرها على إنجازك':'and how they affect your completion','سجّل النوم والطاقة والتركيز والمزاج من شاشة «اليوم» لتظهر هنا.':'Log sleep, energy, focus and mood from the “Today” screen to see them here.',
'تأثير النوم على إنجازك':'Effect of sleep on your completion','تأثير الطاقة على إنجازك':'Effect of energy on your completion','تأثير المزاج على إنجازك':'Effect of mood on your completion','تأثير التركيز على إنجازك':'Effect of focus on your completion',
'خطة الغد وتوقعاتك':'Tomorrow’s plan & forecast','أهم ما تفعله':'Top actions','سجّل 3 أسابيع على الأقل لنتمكن من توقع اتجاهك.':'Log at least 3 weeks so we can forecast your trend.',
'إذا حافظت على معدلك ستبقى قرابة':'If you keep your pace you’ll stay around','إذا استمر هذا الاتجاه متوقع أن تصل إلى':'If this trend continues you’re expected to reach','إذا استمر هذا الاتجاه قد تنزل إلى':'If this trend continues you may drop to',
'خلال 4 أسابيع.':'within 4 weeks.','خلال 4 أسابيع — تدخّل مبكرًا.':'within 4 weeks — step in early.',
'التفاصيل الكاملة (الرسوم والأهداف والتشخيص)':'Full details (charts, goals & diagnosis)',
'لا توجد بيانات كافية لهذه الفترة':'Not enough data for this period','سجّل عاداتك لعدة أيام وستظهر هنا درجتك واتجاهك ورؤى ذكية مخصصة لك.':'Log your habits for a few days and your score, trend and personalised insights will appear here.',
'ممتاز':'Excellent','جيد جدًا':'Very good','جيد':'Good','متوسط':'Fair','يحتاج تدخل':'Needs attention',
'أداؤك مستقر':'Your performance is steady','ثبات جيد — ارفع الجودة في عادة واحدة لتبدأ بالصعود.':'Good consistency — raise quality in one habit to start climbing.',
'استمر على نفس الطريقة وثبّت المكاسب قبل إضافة أي عادة جديدة.':'Keep going the same way and lock in the gains before adding any new habit.',
'راجع آخر أسبوع: ما الذي تغيّر في نومك أو جدولك؟ ابدأ بإصلاح أصغر سبب.':'Review the last week: what changed in your sleep or schedule? Start by fixing the smallest cause.',
'3 فترات صعود متتالية':'3 rising periods in a row','هذا اتجاه حقيقي وليس صدفة — حافظ على روتينك الحالي.':'This is a real trend, not luck — keep your current routine.',
'3 فترات هبوط متتالية':'3 falling periods in a row','الهبوط المتكرر علامة على نظام يحتاج تبسيطًا: قلّل عدد العادات أو صغّر الحد الأدنى.':'Repeated drops signal a system that needs simplifying: cut the number of habits or shrink the minimum.',
'تنفّذ لكن بجودة منخفضة':'You do them, but at low quality','ركّز على الجودة: اختر عادة واحدة وارفعها من «أدنى» إلى «طبيعي».':'Focus on quality: pick one habit and raise it from “Min” to “Normal”.',
'عندك عادات أولوية كثيرة':'You have many high-priority habits','أكثر من 7 عادات عالية الأولوية يضعف الالتزام. أجّل أو ادمج بعضها.':'More than 7 high-priority habits weakens commitment. Postpone or merge some.',
'سجّل بانتظام لتظهر لك رؤى أدق':'Log regularly to get sharper insights','كلما زادت الأيام المسجّلة زادت دقة التحليل والتوقعات.':'The more days you log, the more accurate the analysis and forecasts.',
'هذه أول فترة تُقاس لك — سجّل بانتظام لتبدأ المقارنات.':'This is the first period measured for you — log regularly to start comparisons.',
'ثبّت موعد نومك لمدة 3 أيام متتالية (نفس الساعة).':'Fix your bedtime for 3 days in a row (same hour).','اربط كل عادة بمحفز ثابت في يومك حتى لا تعتمد على المزاج.':'Tie each habit to a fixed trigger in your day so you don’t depend on mood.',
'ركّز على الجودة: اجعل عادة واحدة «طبيعي» بدل أربع «أدنى».':'Focus on quality: make one habit “Normal” instead of four at “Min”.','ضع أصعب عادة في وقت طاقتك الأعلى ونفّذ الباقي بالنسخة الدنيا عند التعب.':'Put your hardest habit at your peak-energy time and do the rest in the minimum version when tired.',
'احجز جلسة تركيز 25 دقيقة يوميًا بلا موبايل.':'Book a 25-minute focus session daily with no phone.','جهّز وجباتك مسبقًا وحدّد وقتًا ثابتًا لعادات التغذية.':'Prep your meals in advance and set a fixed time for nutrition habits.','ابدأ يومك بأسهل عادة لتكسب زخمًا مبكرًا.':'Start your day with the easiest habit to build early momentum.',
'نَم قبل الحادية عشرة مساءً — متوسط نومك أقل من 7 ساعات.':'Go to bed before 11 pm — your average sleep is under 7 hours.','حافظ على نظامك وارفع جودة التنفيذ في عادة واحدة فقط هذا الأسبوع.':'Keep your system and raise execution quality in just one habit this week.',
'صغّر الحد الأدنى واربطها بعادة ثابتة.':'Shrink the minimum and tie it to a fixed habit.'
};
for(const[k,v]of Object.entries(SUGE))E[k]=v;
const N=(a,f)=>[new RegExp(a),f];
const RX=[
N('^(\\d+) يوم مسجّل$','$1 days logged'),N('^(\\d+) ملاحظة$','$1 notes'),N('^(\\d+) عادة$','$1 habits'),N('^(\\d+) يوم$','$1 days'),
N('^عن الفترة السابقة \\((\\d+)\\)$','vs previous period ($1)'),N('^من (.+) إلى (.+)$','$1 to $2'),
N('^(\\d+) نقطة$','$1 pts'),N('^(\\d+) قوية$','$1 strong'),N('^(\\d+) متوسطة$','$1 medium'),N('^(\\d+) ضعيفة$','$1 weak'),N('^(\\d+) سلسلة حالية$','$1 current streak'),
N('^الكل \\((\\d+)\\)$','All ($1)'),N('^قوية \\((\\d+)\\)$','Strong ($1)'),N('^متوسطة \\((\\d+)\\)$','Medium ($1)'),N('^ضعيفة \\((\\d+)\\)$','Weak ($1)'),
N('^المتوسط (\\d+)%$','Average $1%'),N('^(\\d[\\d.]*) س$','$1 h'),N('^ر(\\d) (\\d\\d)$','Q$1 $2'),N('^الربع (\\d) · (\\d+)$','Q$1 · $2'),
N('^(\\d+) أيام مثالية في هذه الفترة$','$1 perfect days in this period'),
N('^أداؤك ارتفع (\\d+) نقطة$','Your performance rose $1 pts'),N('^أداؤك انخفض (\\d+) نقطة$','Your performance dropped $1 pts'),
[/^أفضل يوم لك (\S+) وأضعفهم (\S+)$/,(m,a,b)=>'Your best day is '+dn(a)+' and your weakest is '+dn(b)],
[/^الفرق (\d+) نقطة\. انقل عادة مهمة من (\S+) إلى يوم أقوى أو جهّز له نسخة أخف\.$/,(m,n,d)=>'The gap is '+n+' pts. Move an important habit off '+dn(d)+' to a stronger day, or prepare a lighter version for it.'],
[/^أكبر تحسن: «(.+)»$/,(m,a)=>'Biggest improvement: “'+a+'”'],[/^ارتفعت (\d+)% عن الفترة السابقة\.$/,(m,n)=>'Up '+n+'% from the previous period.'],
[/^أكبر تراجع: «(.+)»$/,(m,a)=>'Biggest decline: “'+a+'”'],[/^انخفضت (\d+)% — صغّرها للحد الأدنى واربطها بمحفز ثابت\.$/,(m,n)=>'Down '+n+'% — shrink it to the minimum and tie it to a fixed trigger.'],
[/^سلسلة «(.+)» في خطر$/,(m,a)=>'The “'+a+'” streak is at risk'],[/^عندك (\d+) يوم متتالي — نفّذها اليوم ولو بالحد الأدنى كي لا تنكسر\.$/,(m,n)=>'You have '+n+' days in a row — do it today, even at the minimum, so it doesn’t break.'],
[/^(.+): فرق (\d+) نقطة$/,(m,a,n)=>lb(a)+': '+n+' pts difference'],
[/^(.+): إنجازك (\d+)% مقابل (\d+)% عند «(.+)»\.$/,(m,h,a,b,l)=>lb(h)+': your completion is '+a+'% vs '+b+'% at “'+lb(l)+'”.'],
[/^ابدأ غدًا بالنسخة الدنيا من «(.+?)» قبل أي شيء(?: \(سبب التعثر الأكثر: (.+)\))?\.$/,(m,a,r)=>'Tomorrow, start with the minimum version of “'+a+'” before anything else'+(r?' (most common slip reason: '+lb(r)+')':'')+'.'],
[/^احمِ سلسلة «(.+)» 🔥(\d+) — هي أقوى ما عندك\.$/,(m,a,k)=>'Protect the “'+a+'” streak 🔥'+k+' — it’s your strongest asset.'],
[/^جهّز ليوم (\S+) من الليلة السابقة؛ هو أضعف أيامك\.$/,(m,d)=>'Prepare for '+dn(d)+' the night before; it’s your weakest day.'],
[/^أنت تتحسن \(\+(\d+)\)(?:، لكن نقطة الضعف الآن: (.+)\.|\.)$/,(m,d,w)=>'You’re improving (+'+d+')'+(w?', but the weak point now is: '+lb(w)+'.':'.')],
[/^هناك تراجع \((-?\d+)\) — لنصحّحه بسرعة(?:، وأضعف محور: (.+)\.|\.)$/,(m,d,w)=>'There’s a decline ('+d+') — let’s fix it quickly'+(w?', and the weakest area is: '+lb(w)+'.':'.')],
[/^أداؤك ثابت(?:، وأضعف محور: (.+)\.|\.)$/,(m,w)=>'Your performance is steady'+(w?', and the weakest area is: '+lb(w)+'.':'.')],
/* --- quick-diagnosis / insights block --- */
[/الثقة: (عالية|متوسطة|منخفضة)/g,(m,c)=>'Confidence: '+({'عالية':'high','متوسطة':'medium','منخفضة':'low'})[c]],
N('^حالتك السلوكية: (.+)$','Behavioral state: $1'),
[/^(⚪ )?بيانات غير كافية$/,()=>'⚪ Not enough data'],
[/^(🟢 )?مستقر$/,()=>'🟢 Stable'],[/^(🔵 )?يتحسن$/,()=>'🔵 Improving'],[/^(🟡 )?هش$/,()=>'🟡 Fragile'],[/^(🟠 )?حمل زائد$/,()=>'🟠 Overloaded'],[/^(🔴 )?يحتاج تخفيف$/,()=>'🔴 Needs relief']
];
const BST=[[/⚪ بيانات غير كافية/g,'⚪ Not enough data'],[/🟢 مستقر/g,'🟢 Stable'],[/🔵 يتحسن/g,'🔵 Improving'],[/🟡 هش/g,'🟡 Fragile'],[/🟠 حمل زائد/g,'🟠 Overloaded'],[/🔴 يحتاج تخفيف/g,'🔴 Needs relief']];
const RX2=[
[/^أيام مسجلة: (\d+) من 14 \(نحتاج 7 على الأقل\)\. الأيام غير المسجلة لا تُحتسب فشلًا\.$/,'Logged days: $1 of 14 (need at least 7). Unlogged days don’t count as failures.'],
[/^المتوسط (\d+)% · النصف الأول (\d+)% والثاني (\d+)% · أيام مسجلة (\d+)\/14 · العادات النشطة (\d+) · /,'Average $1% · first half $2% and second $3% · logged days $4/14 · active habits $5 · '],
[/هذا وصف لبياناتك وليس تشخيصًا\./,'This describes your data; it is not a diagnosis.'],
[/^سجّلت (\d+) من آخر 28 يومًا فقط\. الأيام غير المسجلة لا تُحتسب فشلًا، لكن التحليل أقل ثقة\. سجّل يوميًا ولو بالحد الأدنى\.$/,'You logged only $1 of the last 28 days. Unlogged days don’t count as failures, but the analysis is less reliable. Log daily, even at the minimum.'],
[/^اكتمال البيانات (\d+)% · /,'Data completeness $1% · '],
[/^التعثر يتجمع يوم (\S+) \((\d+)%\) مقابل (\d+)% يوم (\S+)\. خفّف الحمل أو اجعله يوم النسخة الدنيا\.$/,(m,a,p,q,b)=>'Slips cluster on '+dn(a)+' ('+p+'%) vs '+q+'% on '+dn(b)+'. Lighten the load or make it a minimum-version day.'],
[/^تخفيف يوم (\S+)$/,(m,d)=>'Lighten '+dn(d)],
[/^آخر 12 أسبوعًا · الأضعف (\d+)% والأقوى (\d+)% · أيام مسجلة (\d+) من آخر 28 يومًا · /,'Last 12 weeks · weakest $1% and strongest $2% · logged days $3 of the last 28 · '],
[/هذا ارتباط في بياناتك وليس إثباتًا للسببية\./,'This is a correlation in your data, not proof of causation.'],
[/^بعد نوم أقل من 6 ساعات يهبط إنجازك لـ (\d+)% مقابل (\d+)%\. النوم هو العادة الأساسية\.$/,'After under 6 hours of sleep your completion drops to $1% vs $2%. Sleep is the keystone habit.'],
[/^ثبّت ميعاد نوم لمدة 7 أيام$/,'Fix a bedtime for 7 days'],
[/^أيام نوم <6 ساعات: (\d+) · أيام ≥6: (\d+) · /,'Days with sleep <6 h: $1 · days ≥6 h: $2 · '],
[/ارتباط وليس سببية\./,'Correlation, not causation.'],
[/^أكثر سبب للتعثر: «(.+)» \((\d+) مرات\)\. (.+)\.$/,(m,r,n,s)=>'Most common slip reason: “'+lb(r)+'” ('+n+' times). '+sg(s)+'.'],
[/^معالجة: (.+)$/,(m,r)=>'Fix: '+lb(r)],
[/^تكرر هذا السبب (\d+) مرة خلال 28 يومًا · /,'This reason occurred $1 times in 28 days · '],
[/^أكثر سبب لنجاحك: «(.+)» \((\d+) مرات\)\. كرّره عمدًا\.$/,(m,r,n)=>'Your most common success reason: “'+lb(r)+'” ('+n+' times). Repeat it on purpose.'],
[/^«(.+)» هي الأضعف \((\d+)\/100\)\. قلّل الحد الطبيعي أو انقلها لوقت أنسب\.$/,'“$1” is the weakest ($2/100). Lower the normal level or move it to a better time.'],
[/^تبسيط (.+)$/,'Simplify $1'],
[/^«(.+)» ثابتة \((\d+)\/100\)\. استخدمها كمرساة لعادة جديدة\.$/,'“$1” is solid ($2/100). Use it as an anchor for a new habit.'],
[/^«(.+)» تتعثر غالبًا عندما تتعثر «(.+)»\. المشكلة قد تكون في الأصل\.$/,'“$1” usually slips when “$2” slips. The root problem may be the original one.'],
[/^عندك (\d+) عادة نشطة\. الزيادة قد تجعل النظام نفسه سبب الفشل؛ حوّل بعضها لاختيارية\.$/,'You have $1 active habits. Too many can make the system itself the cause of failure; make some optional.'],
[/^أضف أول عادة من تبويب العادات\.$/,'Add your first habit from the Habits tab.'],
[/^لا توجد أنماط كافية بعد\. سجّل 5–7 أيام وسيظهر التحليل\.$/,'Not enough patterns yet. Log 5–7 days and the analysis will appear.'],
[/^مراجعة أسبوعية$/,'Weekly review'],[/^آخر 7 أيام: $/,'Last 7 days: '],[/^\((▲|▼) (\d+) عن السابق\)$/,'($1 $2 vs previous)'],[/^\((▲|▼) (\d+) عن Previous\)$/,'($1 $2 vs previous)'],
[/^خريطة السنة$/,'Year map'],[/^أفضل وأسوأ فترة$/,'Best & worst period'],[/^بصمة وقتك$/,'Your time fingerprint'],
[/^الأيام غير المسجلة لا تُحتسب\. الأسبوع يحتاج 3 أيام مسجلة على الأقل، والشهر 7\.$/,'Unlogged days don’t count. A week needs at least 3 logged days, a month 7.'],
[/^منحنى الإنجاز$/,'Completion curve']
];
const hasCore=s=>s;
function ax(s){
 const m=s.match(/^([^\u0600-\u06FFA-Za-z0-9]*)([\s\S]*?)(\s*)$/),pre=m[1],core=m[2],post=m[3];
 if(!core)return s;
 if(Object.prototype.hasOwnProperty.call(E,core))return pre+E[core]+post;
 let r=core,hit=false;
 for(const[a,b]of RX){const n=r.replace(a,b);if(n!==r){r=n;hit=true;break}}
 if(!hit){for(const[a,b]of RX2){const n=r.replace(a,b);if(n!==r){r=n;hit=true;/* keep going: a second sentence part may follow */}}
  for(const[a,b]of BST)r=r.replace(a,b)}
 return pre+r+post}
const _tx=window.tx;
window.tx=function(s){s=String(s);try{if(en()&&AR.test(s)&&typeof tab!=='undefined'&&tab==='week')s=ax(s)}catch(e){}return _tx(s)};
window.__anEN={ax};
}catch(e){console.error('analysis EN layer',e)}})();
