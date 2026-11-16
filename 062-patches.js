/* ---- inline ---- */
/* بطاقة الحساب في الإعدادات: الصورة + الاسم + الإيميل + تبديل الحساب / تسجيل الخروج */
(function(){try{
const st=document.createElement('style');
st.textContent='#hmAcc{display:flex;flex-direction:column;gap:12px;padding:16px;margin:0 0 14px;border:1px solid #8884;border-radius:18px;background:var(--card,#8881);color:inherit}#hmAcc .ha-top{display:flex;align-items:center;gap:14px}#hmAcc .ha-av{width:64px;height:64px;border-radius:50%;flex:none;display:flex;align-items:center;justify-content:center;font-size:1.7rem;font-weight:800;background:linear-gradient(135deg,#1f8a8a,#3f51b5);color:#fff;overflow:hidden}#hmAcc .ha-av img{width:100%;height:100%;object-fit:cover}#hmAcc .ha-in{min-width:0;flex:1}#hmAcc .ha-n{font-weight:800;font-size:1.1rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#hmAcc .ha-e{opacity:.75;font-size:.85rem;direction:ltr;text-align:start;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#hmAcc .ha-t{display:inline-block;margin-top:4px;padding:2px 10px;border-radius:999px;font-size:.75rem;background:#ffffff1a;border:1px solid #ffffff2a}#hmAcc .ha-b{display:flex;gap:8px;flex-wrap:wrap}#hmAcc .ha-b button{flex:1;min-width:130px;padding:12px;border-radius:14px;border:1px solid #8886;background:transparent;color:inherit;font:inherit;font-weight:700}#hmAcc .ha-b .out{border-color:#ff6b6b88;color:#ff8a80}#hmAcc .ha-m{opacity:.6;font-size:.78rem;line-height:1.6}';
document.head.appendChild(st);
const E=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const GU=()=>{try{return JSON.parse(localStorage.getItem('hm_user')||'null')}catch(x){return null}};
function mk(u){
 const tp={guest:'حساب ضيف',google:'Google',facebook:'Facebook'}[u.t]||u.t||'';
 const d=document.createElement('div');d.id='hmAcc';
 d.innerHTML='<div class="ha-top"><div class="ha-av">'+(u.p?'<img src="'+E(u.p)+'" alt="" referrerpolicy="no-referrer">':E((u.n||'?').trim().charAt(0).toUpperCase()))+'</div><div class="ha-in"><div class="ha-n">'+E(u.n||'مستخدم')+'</div>'+(u.e?'<div class="ha-e">'+E(u.e)+'</div>':'')+'<span class="ha-t">'+E(tp)+'</span></div></div>'
 +'<div class="ha-b"><button type="button" class="sw">'+(u.t==='guest'?'🔑 تسجيل الدخول بحساب':'🔄 تبديل الحساب')+'</button><button type="button" class="out">🚪 تسجيل الخروج</button></div>'
 +'<div class="ha-m">تسجيل الخروج أو تبديل الحساب لا يمسح بياناتك من هذا الجهاز.</div>';
 d.querySelector('.sw').onclick=()=>{if(window.hmOut)window.hmOut()};
 d.querySelector('.out').onclick=()=>{if(confirm('هل تريد تسجيل الخروج؟\nبياناتك ستبقى على هذا الجهاز.')&&window.hmOut)window.hmOut()};
 return d}
function inject(){
 if(typeof tab==='undefined'||tab!=='set')return;
 const root=document.getElementById('sdash');if(!root||document.getElementById('hmAcc'))return;
 const u=GU();if(!u)return;
 const head=root.children[0],body=root.children[1];if(!head||!body)return;
 if(window.__setSec==='acc')body.insertBefore(mk(u),body.firstChild);
 else if(!window.__setSec){const h=head.querySelector('h2');if(h)h.after(mk(u))}
}
const _ra=render;
render=function(){const r=_ra.apply(this,arguments);try{inject()}catch(x){console.error('account card',x)}return r};
window.render=render;
if(typeof tab!=='undefined'&&tab==='set')render();
}catch(x){console.error('account card init',x)}})();
;
/* ---- inline ---- */
/* ملاحظات لكل عادة: اليوم الحالي / الأسبوع الحالي / الشهر الحالي — مطوية افتراضيًا */
(function(){try{
const st=document.createElement('style');
st.textContent='.hn-d{margin-top:10px;border:1px solid #8884;border-radius:14px;background:#ffffff0a;overflow:hidden}.hn-d>summary{cursor:pointer;list-style:none;padding:11px 14px;font-weight:700;display:flex;align-items:center;gap:8px}.hn-d>summary::-webkit-details-marker{display:none}.hn-d>summary::after{content:"‹";margin-inline-start:auto;opacity:.6;transition:transform .2s}.hn-d[open]>summary::after{transform:rotate(-90deg)}.hn-c{background:#3f51b5;color:#fff;border-radius:999px;font-size:.72rem;padding:1px 8px;min-width:18px;text-align:center}.hn-c.z{background:#8886}.hn-in{padding:0 14px 14px}.hn-sc{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px}.hn-sc button{flex:1;min-width:90px;padding:8px 6px;border-radius:12px;border:1px solid #8886;background:transparent;color:inherit;font:inherit;font-size:.85rem}.hn-sc button.on{background:linear-gradient(135deg,#1f8a8a,#3f51b5);color:#fff;border-color:transparent;font-weight:700}.hn-in textarea{width:100%;min-height:70px;box-sizing:border-box;border-radius:12px;padding:10px;font:inherit}.hn-add{margin-top:8px;width:100%;padding:11px;border-radius:12px;border:0;background:linear-gradient(135deg,#1f8a8a,#3f51b5);color:#fff;font:inherit;font-weight:700}.hn-it{display:flex;gap:8px;align-items:flex-start;padding:9px 10px;margin-top:8px;border-radius:12px;background:#ffffff0f;border:1px solid #8883}.hn-it .t{flex:1;white-space:pre-wrap;word-break:break-word;line-height:1.6}.hn-it small{display:block;opacity:.6;font-size:.72rem;margin-bottom:2px}.hn-it .x{flex:none;border:0;background:transparent;color:#ff8a80;font-size:1.1rem;padding:2px 6px}.hn-old{margin-top:10px;border:1px dashed #8884;border-radius:12px}.hn-old>summary{cursor:pointer;padding:9px 12px;font-size:.85rem;opacity:.8}.hn-old .hn-it{margin:0 10px 10px}.hn-e{opacity:.6;font-size:.85rem;margin-top:8px}';
document.head.appendChild(st);
const E=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LB={d:'اليوم الحالي',w:'الأسبوع الحالي',m:'الشهر الحالي'},SH={d:'يوم',w:'أسبوع',m:'شهر'};
const key=sc=>{const t=T;return sc==='d'?t:sc==='w'?wStart(t):t.slice(0,7)};
const fmt=(sc,k)=>{try{return sc==='m'?k:(SH[sc]+' '+fd(k))}catch(x){return SH[sc]+' '+k}};
const open=window.__hnOpen=window.__hnOpen||{},scs=window.__hnSc=window.__hnSc||{};
const list=h=>(S.hn=S.hn||[]).filter(n=>n.h===h);
function item(n,cur){const d=document.createElement('div');d.className='hn-it';
 d.innerHTML='<div class="t"><small>'+E(cur?LB[n.sc]:fmt(n.sc,n.k))+'</small>'+E(n.x)+'</div><button type="button" class="x" aria-label="حذف">✕</button>';
 d.querySelector('.x').onclick=()=>{const i=S.hn.findIndex(y=>y.id===n.id);if(i<0)return;const r=S.hn.splice(i,1)[0];save();refresh(n.h);try{toast('تم حذف الملاحظة',()=>{S.hn.splice(i,0,r);save();refresh(n.h)})}catch(x){}};return d}
function build(h){
 const all=list(h),cur=all.filter(n=>n.k===key(n.sc)).sort((a,b)=>b.ts-a.ts),old=all.filter(n=>n.k!==key(n.sc)).sort((a,b)=>b.ts-a.ts);
 const sc=scs[h]||'d',d=document.createElement('details');d.className='hn-d';d.dataset.h=h;if(open[h])d.open=true;
 d.innerHTML='<summary>📝 ملاحظات <span class="hn-c'+(cur.length?'':' z')+'">'+cur.length+'</span></summary><div class="hn-in"><div class="hn-sc">'+['d','w','m'].map(k=>'<button type="button" data-s="'+k+'" class="'+(k===sc?'on':'')+'">'+LB[k]+'</button>').join('')+'</div><textarea placeholder="اكتب ملاحظة لهذه العادة…"></textarea><button type="button" class="hn-add">إضافة ملاحظة</button><div class="hn-l"></div></div>';
 d.addEventListener('toggle',()=>{open[h]=d.open?1:0});
 const ta=d.querySelector('textarea'),l=d.querySelector('.hn-l');
 d.querySelectorAll('.hn-sc button').forEach(b=>b.onclick=()=>{scs[h]=b.dataset.s;d.querySelectorAll('.hn-sc button').forEach(x=>x.classList.toggle('on',x===b))});
 d.querySelector('.hn-add').onclick=()=>{const x=ta.value.trim();if(!x)return;const s2=scs[h]||'d';(S.hn=S.hn||[]).push({id:'hn'+Date.now()+Math.floor(Math.random()*1e3),h,sc:s2,k:key(s2),x,ts:Date.now()});save();open[h]=1;refresh(h)};
 if(!cur.length)l.innerHTML='<div class="hn-e">لا توجد ملاحظات للفترة الحالية.</div>';
 cur.forEach(n=>l.appendChild(item(n,true)));
 if(old.length){const o=document.createElement('details');o.className='hn-old';o.innerHTML='<summary>ملاحظات سابقة ('+old.length+')</summary>';old.forEach(n=>o.appendChild(item(n,false)));l.appendChild(o)}
 return d}
function refresh(h){document.querySelectorAll('.hn-d[data-h="'+h+'"]').forEach(o=>{const n=build(h);if(o.open)n.open=true;o.replaceWith(n)})}
function inject(){
 if(typeof tab==='undefined'||tab!=='habits')return;
 const v=document.getElementById('v');if(!v)return;
 if(typeof ed!=='undefined'&&ed&&S.habits.some(b=>b.id===ed)){
  if(!v.querySelector('.hn-d')){const sb=v.querySelector('[onclick^="sv("]'),c=sb&&sb.closest('.card');
   if(c){const w=document.createElement('div');w.className='card';w.appendChild(build(ed));c.after(w)}}
  return}
 v.querySelectorAll('button[onclick^="ed=\'"]').forEach(b=>{
  const m=(b.getAttribute('onclick')||'').match(/^ed='([^']+)'/);if(!m||!S.habits.some(x=>x.id===m[1]))return;
  const c=b.closest('.card');if(!c||c.querySelector('.hn-d'))return;c.appendChild(build(m[1]))})}
const _rh=render;
render=function(){const r=_rh.apply(this,arguments);try{inject()}catch(x){console.error('habit notes',x)}return r};
window.render=render;
if(typeof tab!=='undefined'&&tab==='habits')render();
}catch(x){console.error('habit notes init',x)}})();
;
/* ---- inline ---- */
/*keep optional-details panels open across re-renders until the user closes them*/
(function(){try{
function keys(cb){var v=document.getElementById('v');if(!v)return;var cnt={};v.querySelectorAll('details').forEach(function(d){var c=d.closest('.card'),h=c&&c.querySelector('h3'),sm=d.querySelector('summary'),b=(h?h.textContent:'')+'|'+(sm?sm.textContent:''),n=cnt[b]=(cnt[b]||0)+1;cb(d,b+'#'+n)})}
var _R=render;window.render=render=function(){var o={};try{keys(function(d,k){if(d.open)o[k]=1})}catch(x){}var r=_R.apply(this,arguments);try{keys(function(d,k){if(o[k])d.open=true})}catch(x){}return r};
}catch(x){console.error('details keep',x)}})();
;
/* ---- inline ---- */
/* English polish for the Today screen: whole-phrase translation (runs before the legacy substring replacer), final i18n pass after all render hooks, aria/title attrs */
(function(){try{
if(typeof window.tx!=='function'||typeof render!=='function')return;
const A='\\u0600-\\u06FF',B=(w)=>new RegExp('(^|[^'+A+'])'+w+'(?![' + A + '])','g');
/* dynamic sentences first (specific -> generic) */
const R=[
[/نفّذت «(.+?)» بالمستوى المثالي/g,'Did “$1” at the ideal level'],
[/سلسلة «(.+?)» وصلت (\d+) يومًا/g,'“$1” streak reached $2 days'],
[/أعلى من متوسط أسبوعك \((\d+)%\)/g,'Above your weekly average ($1%)'],
[/أنجزت (\d+) من (\d+) عادة/g,'Completed $1 of $2 habits'],
[/يوم قوي: (\d+) من (\d+) عادة/g,'Strong day: $1 of $2 habits'],
[/يوم متوسط: (\d+) عادات محتاجة تعويض/g,'Average day: $1 habits need a make-up'],
[/حقّقت (\d+) من (\d+) نقطة/g,'Earned $1 of $2 points'],
[/ بجودة تنفيذ /g,' with execution quality '],
[/التزام آخر 7 أيام /g,'Last-7-day adherence '],
[/نمت ([\d.]+) ساعات/g,'You slept $1 hours'],
[/اليوم (\d+)% مقابل متوسط 7 أيام (\d+)%( ومتوسط (\S+) (\d+)%)?/g,(m,a,b,c,d,e)=>'Today '+a+'% vs 7-day average '+b+'%'+(c?' and '+d+' average '+e+'%':'')],
[/سجّلت معظم إنجازك حوالي /g,'You logged most of your progress around '],
[/أسبوع بالنسخة الدنيا: «(.+?)»/g,'A week on the minimum version: “$1”'],
[/التزامها (\d+)% في 7 أيام/g,'Adherence $1% over 7 days'],
[/يوم (\S+) أضعف أيامك \((\d+)%\): خفّف الحمل وجهّز النسخة الدنيا\./g,'$1 is your weakest day ($2%): lighten the load and prepare the minimum version.'],
[/نوم ([\d.—]+)س/g,'Sleep $1h'],
[/من (\d+) نقطة/g,'of $1 pts'],
[/طاقة ([\d.—]+)/g,'Energy $1'],
[/^(\s*)منجز(\s*)$/,'$1Done$2'],[/المنجز (\d+)/g,'Done $1'],[/المتبقي (\d+)/g,'Remaining $1'],[/الكل (\d+)/g,'All $1'],[/بالنقاط/g,'By points'],
[/(\d)س(?![\u0600-\u06FF])/g,'$1h'],[/أفضل سلسلة/g,'Best streak'],[/دقيقة تركيز/g,'Focus min']
];
const P=Object.entries({
'لا خطر واضح غدًا. حافظ على نفس الروتين.':'No clear risk tomorrow. Keep the same routine.',
'إيه أكبر عقبة النهاردة، وإيه أصغر خطوة تتخطاها بكرة؟':'What was the biggest obstacle today, and what is the smallest step to get past it tomorrow?',
'إيه اللي عمل الفرق النهاردة وتقدر تكرره بكرة؟':'What made the difference today, and can you repeat it tomorrow?',
'اليوم لسه ما انتهاش، فالمتبقي مش محسوب فشل.':'The day is not over yet, so what remains is not counted as failure.',
'سجّل نومك وطاقتك ومزاجك ليظهر ارتباطها بأدائك.':'Log your sleep, energy and mood to see how they relate to your performance.',
'يتحدّث تلقائيًا مع تقدّمك خلال اليوم.':'Updates automatically as you progress through the day.',
'اضغط «＋ إضافة» لتبدأ.':'Tap “＋ Add” to start.',
'أقل من 6 ساعات يضعف الالتزام عادة':'Under 6 hours usually weakens adherence',
'جاري تحليل يومك بعمق…':'Analyzing your day in depth…',
'تحليل محلي بدون إنترنت':'Local analysis, offline',
'عادات ومهام اليوم':'Habits & tasks today',
'مزاجي وتقييم اليوم':'Mood & rating today',
'توصيات قابلة للتطبيق':'Actionable recommendations',
'النوم والطاقة والمزاج':'Sleep, energy & mood',
'ما تعثّر وسببه':'What stumbled and why',
'الخطر والوقاية':'Risk & prevention',
'وقت إنجازك اليوم':'When you got things done today',
'مقارنة بأسبوعك':'Compared to your week',
'لم يُسجَّل سبب':'No reason logged',
'إجابتك (اختياري)':'Your answer (optional)',
'اتجاه درجاتك':'Your score trend',
'ملاحظات اليوم':'Today’s notes',
'التقرير اليومي':'Daily report',
'تحليل محلي':'Local analysis','تحليل ذكي':'AI analysis',
'إعادة التحليل':'Re-analyze',
'أولوية عالية':'High priority','حسب جدولك':'Per your schedule','تثبيت التعلم':'Locks in learning',
'يحتاج تحسين':'Needs improvement','جيد جدًا':'Very good','استثنائي':'Exceptional','ممتاز':'Excellent','جيد 👍':'Good 👍',
'أهلاً بسهرك':'Up late tonight','صباح الخير':'Good morning','طاب يومك':'Good afternoon','مساء الخير':'Good evening','مساء هادئ':'Have a calm evening',
'🧠 حلّل بالذكاء الاصطناعي':'🧠 Analyze with AI','يوم صعب':'Tough day','يوم هادئ':'Quiet day',
'قلة النوم':'Too little sleep','آخر 7 أيام':'Last 7 days',
'خطة غد':'Tomorrow’s plan','سؤال تأملي':'Reflection question','ما نجح':'What worked',
'ابدأ بالنسخة الدنيا':'Start with the minimum version','تقييم النظام':'System rating','من تبويب العادات أضف أول عادة.':'Add your first habit from the Habits tab.','📝 احفظ':'📝 Save','💡 رؤى':'💡 Insights','🧠 حلّل يومي':'🧠 Analyze my day','غدًا:':'Tomorrow:','المزاج: ':'Mood: '
}).sort((a,b)=>b[0].length-a[0].length);
/* ===== Full English strings for Today + Habits (exact-text map, dynamic patterns, ideas) ===== */
const QX={
'لا تفوّت مرتين':'Never miss twice',
'🧊 جمّد أمس':'🧊 Freeze yesterday',
'متبقية':'Remaining','التقييم اليومي':'Daily rating','المتبقية:':'Remaining:',
'💡 فكرة اليوم':'💡 Idea of the day','🔄 أخرى':'🔄 Another','تطبيق اليوم:':'Apply today:',
'✓ تم':'✓ Done','✗ لم أنفذ':'✗ Not done','تفاصيل ▾':'Details ▾','تفاصيل':'Details',
'🔴 لم أنفذ':'🔴 Not done','🟠 أدنى':'🟠 Minimum','🟡 طبيعي':'🟡 Normal','🟢 مثالي':'🟢 Ideal','✓ 🟢 مثالي':'✓ 🟢 Ideal','✓ 🟡 طبيعي':'✓ 🟡 Normal','✓ 🟠 أدنى':'✓ 🟠 Minimum',
'كيف حُسبت أولويتها؟':'How was its priority calculated?','أهمية العادة (النقاط)':'Habit importance (points)','فئة الأولوية':'Priority class',
'ارتباط بهوية':'Linked to an identity','ارتباط بهدف':'Linked to a goal','الصعوبة':'Difficulty','عادات تعتمد عليها':'Habits that depend on it',
'ضعيفة':'Weak','✅ تم':'✅ Done',
'تفاصيل اختيارية (جودة · صعوبة · طاقة)':'Optional details (quality · difficulty · energy)',
'المدة (دقيقة)':'Duration (min)','لماذا نجحت؟':'Why did it work?','اختر السبب':'Choose a reason',
'الحماس':'Enthusiasm','محفز ثابت':'Steady trigger','بيئة مناسبة':'Supportive environment','نوم جيد':'Good sleep','وقت مناسب':'Right timing','خطة سهلة':'Easy plan','التزام بالروتين':'Sticking to routine','دعم الآخرين':'Support from others','مكافأة بعد التنفيذ':'Reward after doing it','هدف واضح':'Clear goal','طاقة عالية':'High energy','حد أدنى بسيط':'Tiny minimum','أخرى':'Other',
'📈 ملخص العادات':'📈 Habits summary','اليوم':'Today','مكتملة':'Completed','الإنجاز':'Completion',
'📊 مؤشرات الأداء':'📊 Performance indicators','🏆 النتيجة اليومية':'🏆 Daily score','أمس':'Yesterday','متوسط الأسبوع':'Weekly average',
'✅ إنجاز العادات':'✅ Habit completion','🎯 التركيز':'🎯 Focus','⚡ الطاقة':'⚡ Energy','😊 المزاج':'😊 Mood','😴 النوم':'😴 Sleep','س':'h',
'💪 أقوى نقطة اليوم':'💪 Strongest point today','⚠️ أكبر مشكلة':'⚠️ Biggest issue','💡 اقتراح عملي':'💡 Practical suggestion',
'ثبّت موعد نومك الليلة قبل 11:00 م؛ النوم يرفع كل عاداتك.':'Fix your bedtime tonight before 11:00 PM; sleep lifts all your habits.',
'التحليل الكامل':'Full analysis','🎯 عادة للتركيز':'🎯 Habit to focus on','🔮 توقع الغد':'🔮 Tomorrow’s forecast','🧭 خطة مختصرة':'🧭 Quick plan',
'3. راجع يومك بسؤالين قبل النوم.':'3. Review your day with two questions before bed.',
'تحليل أعمق':'Deeper analysis','حل مشكلة':'Solve a problem','خطة شخصية':'Personal plan',
'🏆 الإنجازات':'🏆 Achievements','عرض الكل ›':'View all ›','🌙 تقييم اليوم':'🌙 Rate your day','🙂 مزاجي وتقييم اليوم':'🙂 My mood & rating today',
'😴 النوم والطاقة':'😴 Sleep & energy','🌙 وقت النوم':'🌙 Bedtime','☀️ وقت الاستيقاظ':'☀️ Wake-up time','نوم (ساعة)':'Sleep (h)','طاقة 1-10':'Energy 1-10','تركيز 1-10':'Focus 1-10','وقت متاح (د)':'Free time (min)',
'ماذا أنجزت؟':'What did I accomplish?','ماذا لم أنجز ولماذا؟':'What didn’t I finish, and why?','ما أعظم إنجاز اليوم؟':'Biggest achievement today?','أكبر خطأ':'Biggest mistake','ما الذي سأحسّنه غدًا؟':'What will I improve tomorrow?','ماذا تعلمت اليوم؟':'What did I learn today?',
'📅 خطة الغد':'📅 Tomorrow’s plan','🌙 مساءً':'🌙 Evening','🌤️ طاب يومك':'🌤️ Have a great day','منجز':'Done','أفضل سلسلة':'Best streak','دقيقة تركيز':'Focus min',
'🧠 التقرير اليومي':'🧠 Daily report','📊 تحليل محلي':'📊 Local analysis','استثنائي 🏆':'Exceptional 🏆','ممتاز 🏆':'Excellent 🏆',
'✅ ما نجح':'✅ What worked','💡 رؤى':'💡 Insights','مقارنة بأسبوعك':'Compared to your week','ثقة متوسطة':'Medium confidence','ثقة عالية':'High confidence','ثقة منخفضة':'Low confidence',
'🌤️ النوم والطاقة والمزاج':'🌤️ Sleep, energy & mood','🗓️ خطة غد':'🗓️ Tomorrow’s plan','أولوية عالية':'High priority','📝 مراجعة اليوم':'📝 Daily review','تثبيت التعلم':'Locks in learning',
'🛡️ الخطر والوقاية':'🛡️ Risk & prevention','❓ سؤال تأملي':'❓ Reflection question','🧠 حلّل بالذكاء الاصطناعي':'🧠 Analyze with AI','إجابتك (اختياري)':'Your answer (optional)',
'الإشعارات':'Notifications','إعدادات العادة':'Habit settings',
/* Habits tab */
'🧬 الهويات':'🧬 Identities','🎯 العادات':'🎯 Habits','🗂️ الأهداف والتصنيفات':'🗂️ Goals & categories',
'أضف هويتك الأساسية (مثل «رجل منضبط») لتظهر لوحة الهوية، ثم اربط بها عاداتك.':'Add your core identity (e.g. “a disciplined man”) to show the Identity board, then link your habits to it.',
'الهويات':'Identities',
'أضف هويتك الأساسية (مثل «لاعب محترف منضبط») ثم هواياتك، واربط كل عادة بهوية من نموذج العادة.':'Add your core identity (e.g. “a disciplined pro athlete”), then your other identities, and link each habit to one from the habit form.',
'+ هوية جديدة':'+ New identity','+ إضافة عادة':'+ Add habit','تفاصيل القوة':'Strength details','الالتزام (30 يومًا)':'Adherence (30 days)','معدل النجاح الكلي':'Overall success rate','الاستمرارية':'Consistency','عدد الأيام':'Days count','آخر تنفيذ':'Last done','الأوتوماتيكية':'Automaticity','الصعوبة (الاحتكاك)':'Difficulty (friction)',
'تعديل':'Edit','أرشفة':'Archive','حذف':'Delete','📝 ملاحظات':'📝 Notes','اليوم الحالي':'Current day','الأسبوع الحالي':'Current week','الشهر الحالي':'Current month','إضافة ملاحظة':'Add note','لا توجد ملاحظات للفترة الحالية.':'No notes for the current period.',
'تتكوّن':'Forming','نسخة احتياطية':'Backup','تصدير':'Export','استعادة':'Restore','البيانات محفوظة في متصفحك فقط.':'Data is stored in your browser only.',
'🎯 الأهداف':'🎯 Goals','+ هدف جديد':'+ New goal','اربط عادات بهدف (مثل «تحسين اللياقة») لتظهر لك نسبة تقدمه.':'Link habits to a goal (e.g. “improve fitness”) to see its progress.','🗂️ التصنيفات':'🗂️ Categories',
'الصحة واللياقة':'Health & fitness','التغذية':'Nutrition','النوم والتعافي':'Sleep & recovery','الروحانيات':'Spirituality','التعلم والمعرفة':'Learning & knowledge','الإنتاجية والعمل':'Productivity & work','المال':'Money','العلاقات':'Relationships','عام':'General',
'اكتب ملاحظة لهذه العادة…':'Write a note for this habit…','الصق النسخة هنا للاستعادة':'Paste the backup here to restore',
'إنشاء':'Create','إنشاء عادة':'Create habit','إضافة':'Add','🧬 الهوية التي تبنيها هذه العادة':'🧬 The identity this habit builds','➕ هوية جديدة':'➕ New identity','— بدون —':'— None —','ستكون هويتك الأساسية':'Will be your core identity',
'النوع':'Type','بناء عادة / مهمة':'Build a habit / task','ترك عادة':'Quit a habit','اسم العادة / المهمة':'Habit / task name','الوصف':'Description','(اختياري)':'(optional)','السبب (لماذا؟)':'Reason (why?)','متى / المحفز':'When / trigger','أين':'Where','ماذا أفعل':'What I do','نسخة الطوارئ':'Emergency version','مستويات التنفيذ':'Completion levels',
'الأدنى':'Minimum','الطبيعي':'Normal','المثالي':'Ideal','ملاحظات':'Notes','الأيقونة':'Icon',
'تطوير الذات':'Self-development','تعلّم':'Learning','تدريب':'Training','عبادة':'Worship','رياضة':'Sports','تأمل':'Meditation','نوم':'Sleep','استيقاظ مبكر':'Early rising','ماء':'Water','أكل صحي':'Healthy eating','أسنان':'Teeth','قراءة':'Reading','دراسة':'Study','كتابة':'Writing','لغة':'Language','ادخار':'Saving','هدف':'Goal','ترتيب':'Tidying','أسرة':'Family','ترك التدخين':'Quit smoking','ترك الموبايل':'Quit phone','ترك السكر':'Quit sugar','تواصل':'Socializing','ترك الإباحية':'Quit porn','تخطيط':'Planning','عناية بالبشرة':'Skincare','ترك الغازيات':'Quit soda','ترك الوجبات السريعة':'Quit fast food','ترك الألعاب':'Quit gaming','ترك الإسراف':'Quit overspending','رسم':'Drawing','عمل':'Work','طبيعة':'Nature','إدارة الوقت':'Time management','مهام المنزل':'Household chores',
'التكرار':'Repeat','يوميًا':'Daily','أيام محددة في الأسبوع':'Specific days of the week','عدد مرات في الأسبوع':'Times per week','عدد مرات في الشهر':'Times per month','عدة مرات في اليوم':'Several times a day','العدد':'Count','كل كم ساعة (للمرات اليومية)':'Every how many hours (for daily repeats)',
'الأولوية':'Priority','أساسية':'Core','مهمة':'Important','داعمة':'Supporting','اختيارية':'Optional','النقاط (أهمية العادة)':'Points (habit importance)','تعتمد على':'Depends on','لا شيء':'None',
'الأهداف (عدد مرات التنفيذ)':'Targets (number of completions)','أسبوعي':'Weekly','شهري':'Monthly','ربع':'Quarterly','سنوي':'Yearly','بداية العادة':'Habit start','وقت البداية':'Start time','وقت النهاية (اختياري)':'End time (optional)','نهاية العادة (اختياري)':'Habit end (optional)',
'🔔 التذكيرات':'🔔 Reminders','⚙️ متقدم':'⚙️ Advanced','تفعيل التذكير':'Enable reminder','الوقت الأول':'First time','الوقت الثاني (اختياري)':'Second time (optional)','كرّر كل كم ساعة (1–24، اختياري)':'Repeat every N hours (1–24, optional)','رسالة التذكير (اختياري)':'Reminder message (optional)',
'رجوع':'Back','اسم الهوية (مثال: قارئ للقرآن) — يُترك فارغًا ليأخذ اسم العادة':'Identity name (e.g. a Quran reader) — leave empty to use the habit name',
'مثال: قراءة 10 صفحات':'Example: read 10 pages','ماذا تعني هذه العادة؟':'What does this habit mean?','ما الذي يدفعك لها؟':'What drives you to do it?','بعد القهوة…':'After coffee…','المكان':'Place','الفعل بالتحديد':'The exact action','لأسوأ يوم':'For the worst day','أقل نسخة':'Smallest version','المعتاد':'Usual','الأفضل':'Best','أي شيء آخر…':'Anything else…',
'حفظ':'Save','تعديل العادة':'Edit habit','تطبيق التعديل من':'Apply the change from','الأسبوع القادم (لا يمس ما قبله)':'Next week (doesn’t touch the past)','من اليوم فصاعدًا':'From today onward','اليوم المحدد فقط':'Selected day only','هذا الأسبوع فقط':'This week only','هذا الشهر فقط':'This month only','كل الفترات (تصحيح)':'All periods (correction)',
'🔄 إعادة تقدم العادة':'🔄 Reset habit progress','اختر الفترة التي تريد البدء فيها من جديد. يمكنك التراجع من الإشعار بعد التنفيذ.':'Choose the period you want to restart. You can undo from the notification after it runs.','إعادة كلية ⚠️':'Full reset ⚠️',
'🔁 مهمة دورية جديدة':'🔁 New recurring task','كل يوم':'Every day','أيام محددة من الأسبوع':'Specific days of the week','اسم المهمة':'Task name','مرات في الأسبوع':'Times per week','النقاط':'Points','✅ مهمة جديدة':'✅ New task','وصف / ملاحظات (اختياري)':'Description / notes (optional)',
'مهمة دورية':'Recurring task','مهمة جديدة':'New task', 'مرة واحدة':'Once', 'التكرار':'Repeat',
'إخفاء ▴':'Hide ▴','هذا الأسبوع':'This week','هذا الشهر':'This month',"⚙️ الإعدادات":"⚙️ Settings","الحساب والملف الشخصي":"Account & profile","الذكاء الاصطناعي":"Artificial intelligence","الصوت بدون إنترنت":"Offline voice","🎙️ الصوت بدون إنترنت":"🎙️ Offline voice","إعداد الصوت بدون نت":"Set up offline voice","العادات والأهداف":"Habits & goals","المظهر والتخصيص":"Appearance & customization","الخصوصية والبيانات":"Privacy & data","متقدم":"Advanced","💾 نسخة احتياطية":"💾 Backup","مر أسبوع بدون نسخة.":"A week has passed without a backup.","صدّر الآن":"Export now","💾 البيانات":"💾 Data","تصدير JSON":"Export JSON","استيراد":"Import","استرجاع تلقائي":"Auto-restore","نسخة تلقائية يوميًا على الجهاز. للتثبيت كتطبيق: افتح الصفحة من رابط https ثم «إضافة للشاشة الرئيسية».":"Daily automatic copy on the device. To install as an app: open the page from an https link, then “Add to Home Screen”.","🔍 ابحث في الإعدادات…":"🔍 Search settings…","⚡ تعديل سريع":"⚡ Quick edit","وقت التذكير":"Reminder time","الحد الأدنى":"Minimum","🗒️ ملاحظات (حسب الفترة المختارة بالأسفل)":"🗒️ Notes (by the period selected below)","يسري التعديل على":"Apply the change to","من الأسبوع القادم":"From next week","💾 حفظ التعديل":"💾 Save changes","✏️ تعديل كامل (كل التفاصيل)":"✏️ Full edit (all details)","🏖️ إجازة / تخطّي بدون عقوبة":"🏖️ Leave / skip without penalty","بقية الأسبوع":"Rest of the week","بقية الشهر":"Rest of the month","🔄 إعادة بدء العادة":"🔄 Restart habit","اليوم فقط":"Today only","🗑️ حذف":"🗑️ Delete","⚠️ حذف نهائي (مع كل السجل)":"⚠️ Permanent delete (with all history)","🧰 المزيد":"🧰 More","🗄️ أرشفة":"🗄️ Archive","📄 نسخ العادة":"📄 Duplicate habit","حفظ الملاحظة":"Save note","إغلاق":"Close","ملاحظة لهذا اليوم / الأسبوع / الشهر…":"Note for this day / week / month…","📝 ملاحظة على هذه العادة…":"📝 A note on this habit…","التقدم كليًا ⚠️":"Total progress ⚠️","بيمسح تسجيل الفترة دي لهذه العادة فقط. «التقدم كليًا» بيصفّر الرسوخ والسلسلة ويبدأ من اليوم. تقدر تتراجع من الإشعار.":"Clears this period’s records for this habit only. “Total progress” resets the strength and streak and starts from today. You can undo from the notification.","⭐ الهوية الأساسية":"⭐ Core identity","لا عادات مرتبطة بعد — اربط عادات من «تعديل الهوية».":"No linked habits yet — link habits from “Edit identity”.","⚙️ تعديل الهوية وربط العادات والتحليل":"⚙️ Edit identity, link habits & analysis","العادات التي تبني هذه الهوية:":"Habits that build this identity:","🔍 تحليل شامل للهوية":"🔍 Full identity analysis","اربط عادات بهذه الهوية من نموذج العادة أو الأزرار أعلاه.":"Link habits to this identity from the habit form or the buttons above.","مثال: لاعب محترف منضبط":"Example: a disciplined pro athlete","لا تذكيرات مجدولة اليوم. يمكنك إضافتها من تعديل العادة › التذكيرات.":"No reminders scheduled today. You can add them from Edit habit › Reminders.","🎉 أنجزت كل عادات اليوم":"🎉 You completed all of today’s habits","🎉 كل العادات اتنفذت!":"🎉 All habits done!","🧊 تم تجميد أمس بدون كسر السلسلة":"🧊 Yesterday frozen without breaking your streak","تمت الأرشفة":"Archived","النسخة غير صالحة":"Invalid backup","لا عادات مستحقة غدًا.":"No habits due tomorrow.","🟠 الأدنى":"🟠 Minimum","🟡 الطبيعي":"🟡 Normal","🟢 المثالي":"🟢 Ideal","لماذا؟ (الفشل معلومة)":"Why? (failure is information)","نسيان":"Forgot","كسل":"Laziness","إرهاق":"Exhaustion","وقت غير مناسب":"Bad timing","المهمة كبيرة":"Task too big","بيئة سيئة":"Bad environment","موبايل":"Phone","نوم سيئ":"Poor sleep","طارئ":"Emergency","فقدان الدافع":"Lost motivation","خطة غير واقعية":"Unrealistic plan","⚠️ ما تعثّر وسببه":"⚠️ What stumbled and why","لم يُسجَّل سبب":"No reason logged","⚡ توصيات قابلة للتطبيق":"⚡ Actionable recommendations","طبّق":"Apply","تجاهل":"Dismiss","🔄 إعادة التحليل":"🔄 Re-analyze","آخر 7 أيام":"Last 7 days","جيد جدًا 👏":"Very good 👏","جيد 👍":"Good 👍","درجة اليوم، وما نجح وما تعثّر وسببه الجذري، ورؤى مقارنة بأسبوعك، وخطة غد بساعات، وتوصيات تطبّقها بضغطة. (تحليل محلي بدون إنترنت)":"Today’s score, what worked and what stumbled with the root cause, insights compared to your week, an hour-by-hour plan for tomorrow, and one-tap recommendations. (Local analysis, offline)","🧠 حلّل يومي":"🧠 Analyze my day",'سجّل دخولك أو ابدأ كضيف':'Sign in or continue as a guest','المتابعة بحساب Google':'Continue with Google','المتابعة بحساب Facebook':'Continue with Facebook','المتابعة كضيف (بدون حساب)':'Continue as a guest (no account)','بياناتك محفوظة على جهازك. الدخول بحساب يضيف اسمك وصورتك، ويمهّد لمزامنة لاحقة.':'Your data is saved on your device. Signing in adds your name and photo and prepares for future sync.','لم تُسجَّل عادة بعد — ابدأ بأول واحدة.':'No habit logged yet — start with the first one.','أضف عادات ليبدأ المدرب بالتحليل.':'Add habits so the coach can start analyzing.','لا مشاكل — كل العادات منفّذة 👏':'No issues — all habits are done 👏','حافظ على نفس الإيقاع وارفع جودة عادة واحدة فقط.':'Keep the same rhythm and raise the quality of just one habit.','📉 لماذا انخفض الأداء؟':'📉 Why did performance drop?','1. ابدأ غدًا بأعلى عادة في الأولوية.':'1. Start tomorrow with your highest-priority habit.','2. حافظ على موعد نومك.':'2. Keep to your bedtime.'
};
const LVW={'لم أنفذ':'Not done','أدنى':'Minimum','طبيعي':'Normal','مثالي':'Ideal'},GRW={'ممتاز':'Excellent','جيد جدًا':'Very good','جيد':'Good','مقبول':'Fair','ضعيف':'Weak','يحتاج تحسين':'Needs improvement','استثنائي':'Exceptional'};
const JN=a=>a.replace(/،/g,',');
const RX=[
[/^فاتك أمس: (.+)\. نفّذ اليوم الحد الأدنى\.$/,(m,a)=>'You missed yesterday: '+JN(a)+'. Do the minimum today.'],
[/^أدنى: (.+)$/,'Minimum: $1'],
[/^🧊 جمّد أمس \((\d+) متبقي\)$/,'🧊 Freeze yesterday ($1 left)'],
[/^✅ (\d+) من (\d+) مكتملة$/,'✅ $1 of $2 completed'],
[/^✅ (\d+) من (\d+) مكتملة · المتبقية:$/,'✅ $1 of $2 completed · Remaining:'],
[/^ابدأ اليوم بـ(.+) — دقيقتان تكفي لكسر الجمود\.$/,'Start today with $1 — two minutes is enough to break the inertia.'],
[/^لا تحاسب نفسك على الأمس؛ نفّذ النسخة الدنيا من (.+) الآن لتستعيد الإيقاع\.$/,'Don’t judge yourself for yesterday; do the minimum version of $1 now to get your rhythm back.'],
[/^سلسلتك (\d+) يومًا — احمِها بتنفيذ (.+) مبكرًا اليوم\.$/,'Your streak is $1 days — protect it by doing $2 early today.'],
[/^جسدك يحتاج تعافيًا: نفّذ الأساسي فقط \((.+)\) ونَم مبكرًا الليلة\.$/,'Your body needs recovery: do only the essentials ($1) and sleep early tonight.'],
[/^الاستمرار أهم من الكمال: أنجز (.+) ثم التي بعدها بنفس الهدوء\.$/,'Consistency beats perfection: finish $1, then the next one, at the same calm pace.'],
[/^جهّز (.+) الآن: افتح ما تحتاجه وابدأ، والباقي يسهل بعدها\.$/,'Set up $1 now: open what you need and begin; the rest gets easier.'],
[/^لا تنتظر الحماس؛ ابدأ بـ(.+) لخمس دقائق فقط\.$/,'Don’t wait for motivation; start $1 for just five minutes.'],
[/^اجعل (.+) أول إنجاز في يومك، وستشعر بالزخم يتبعه\.$/,'Make $1 your first win of the day and feel the momentum follow.'],
[/^خطوة صغيرة اليوم تكفي: افتح (.+) ونفّذ أول جزء منها\.$/,'One small step is enough today: open $1 and do its first part.'],
[/^ابدأ بالأسهل في (.+) — البداية هي نصف المهمة\.$/,'Start with the easiest part of $1 — beginning is half the task.'],
[/^قبل أي شيء آخر اليوم، خصّص دقيقتين لـ(.+)\.$/,'Before anything else today, give $1 two minutes.'],
[/^قل لنفسك «أبدأ فقط» ثم نفّذ (.+) بدون تفكير زائد\.$/,'Tell yourself “just start,” then do $1 without overthinking.'],
[/^الصباح فرصتك: نفّذ (.+) الآن فهو أخف من تأجيله لآخر اليوم\.$/,'The morning is your chance: do $1 now; it’s lighter than leaving it for the end of the day.'],
[/^ضع (.+) أمام عينيك واختر لها وقتًا محددًا اليوم\.$/,'Put $1 in front of you and pick a fixed time for it today.'],
[/^تعثر الأمس لا يعني شيئًا؛ ابدأ من جديد بـ(.+) بأبسط صورة\.$/,'Yesterday’s slip means nothing; start again with $1 in its simplest form.'],
[/^ارجع بهدوء: (.+) لدقيقتين فقط تعيد لك الثقة\.$/,'Come back gently: two minutes of $1 will rebuild your confidence.'],
[/^لا تعوّض ما فات دفعة واحدة؛ نفّذ (.+) اليوم بالحد الأدنى\.$/,'Don’t make up for everything at once; do the minimum of $1 today.'],
[/^الإيقاع يعود بخطوة صغيرة، فابدأ بـ(.+) الآن\.$/,'Rhythm returns with one small step, so start $1 now.'],
[/^اعتبر اليوم صفحة جديدة، وافتتحها بـ(.+)\.$/,'Treat today as a fresh page and open it with $1.'],
[/^خفّف الحِمل: (.+) بنسختها الأسهل أفضل من لا شيء\.$/,'Lighten the load: the easiest version of $1 beats nothing.'],
[/^لا تجلد نفسك؛ كل عودة تُحسب، فابدأ بـ(.+)\.$/,'Don’t beat yourself up; every comeback counts, so begin with $1.'],
[/^اختر أصغر جزء من (.+) ونفّذه الآن لتكسر الانقطاع\.$/,'Pick the smallest piece of $1 and do it now to break the gap.'],
[/^الانقطاع يومًا لا يمحو تقدمك؛ واصل مع (.+) اليوم\.$/,'One missed day doesn’t erase your progress; continue with $1 today.'],
[/^أنت في اندفاع جيد — استغله وأنجز (.+) الآن قبل أي مشتتات\.$/,'You’re on a roll — use it and finish $1 now before any distractions.'],
[/^سلسلة (\d+) يومًا تستحق الحماية؛ ابدأ بـ(.+) أولًا\.$/,'A $1-day streak deserves protection; start with $2 first.'],
[/^الزخم معك اليوم: أنجز (.+) ثم أضف خطوة إضافية بسيطة\.$/,'Momentum is with you today: finish $1, then add one small extra step.'],
[/^(\d+) يومًا من الالتزام — لا تكسرها، ونفّذ (.+) مبكرًا\.$/,'$1 days of commitment — don’t break it; do $2 early.'],
[/^استثمر طاقتك العالية في (.+) أولًا، فهي الأثقل\.$/,'Invest your high energy in $1 first; it’s the heaviest.'],
[/^كل يوم يضيف لسلسلتك قوة: نفّذ (.+) وثبّتها\.$/,'Every day adds strength to your streak: do $1 and lock it in.'],
[/^تقدّم بثقة: (.+) الآن ثم راجع يومك مساءً\.$/,'Move forward with confidence: $1 now, then review your day tonight.'],
[/^استمر على هذا الإيقاع العالي: (.+) اليوم ثم الباقي بنفس الحماس\.$/,'Keep up this high pace: $1 today, then the rest with the same energy.'],
[/^ارفع السقف قليلًا اليوم: أنجز (.+) بأفضل مستوى لديك\.$/,'Raise the bar a little today: do $1 at your best level.'],
[/^خذ الأمر بهدوء اليوم: (.+) فقط ثم استرح دون شعور بالذنب\.$/,'Take it easy today: just $1, then rest without guilt.'],
[/^طاقتك تحتاج شحنًا؛ نفّذ (.+) بالحد الأدنى وخصّص وقتًا للراحة\.$/,'Your energy needs recharging; do the minimum of $1 and set aside time to rest.'],
[/^النوم الجيد أهم عادة الليلة؛ أنجز (.+) فقط واسترح\.$/,'Good sleep is tonight’s key habit; do only $1 and rest.'],
[/^الراحة جزء من الخطة: اكتفِ بـ(.+) اليوم ولا تضغط نفسك\.$/,'Rest is part of the plan: settle for $1 today and don’t push yourself.'],
[/^خفّف الجدول: (.+) أولًا وما بعدها اختياري\.$/,'Lighten the schedule: $1 first, and everything else is optional.'],
[/^اشرب ماءً، وتحرّك قليلًا، ثم نفّذ (.+) بهدوء\.$/,'Drink some water, move a little, then do $1 calmly.'],
[/^جسدك يتكلم فاستمع إليه؛ (.+) بنسختها الخفيفة تكفي اليوم\.$/,'Your body is speaking, so listen; the light version of $1 is enough today.'],
[/^اجعل المساء هادئًا: أنهِ (.+) وابتعد عن الشاشات قبل النوم\.$/,'Make the evening calm: finish $1 and stay off screens before bed.'],
[/^التعافي إنجاز أيضًا؛ حافظ على (.+) واترك الباقي لغد\.$/,'Recovery is an achievement too; keep $1 and leave the rest for tomorrow.'],
[/^حافظ على الإيقاع: (.+) اليوم كما فعلت بالأمس، بلا تعقيد\.$/,'Keep the rhythm: $1 today just like yesterday, no complications.'],
[/^التكرار الهادئ يصنع النتيجة؛ ابدأ بـ(.+) وتابع\.$/,'Calm repetition builds results; start with $1 and carry on.'],
[/^لا تبحث عن الاستثنائي؛ (.+) بانتظام تكفي\.$/,'Don’t chase the extraordinary; $1 done regularly is enough.'],
[/^رتّب يومك حول (.+) واجعلها ثابتة في وقت محدد\.$/,'Arrange your day around $1 and fix it at a set time.'],
[/^أنت على الطريق الصحيح، فواصل مع (.+) بنفس الوتيرة\.$/,'You’re on the right track, so continue with $1 at the same pace.'],
[/^اجعل (.+) تلقائية: نفس الوقت، نفس المكان، دون مفاوضة\.$/,'Make $1 automatic: same time, same place, no negotiating.'],
[/^خطوة اليوم صغيرة ومتكررة: أنجز (.+) ثم انتقل لما بعدها\.$/,'Today’s step is small and repeatable: finish $1, then move on.'],
[/^الثبات يتفوق على الحماس المؤقت؛ أنجز (.+) الآن\.$/,'Steadiness beats temporary enthusiasm; do $1 now.'],
[/^قيّم تقدمك كل مساء بسطر واحد بعد إنجاز (.+)\.$/,'Rate your progress each evening in one line after finishing $1.'],
[/^أول عادة في قائمتك$/,'the first habit on your list'],
[/عادات اليوم · (\d+)/,'Habits today · $1'],
[/^(\d+) نقطة$/,'$1 pts'],
[/^من (\d+) نقطة$/,'of $1 pts'],
[/^نفّذتها (\d+) مرة · كل يوم تنفّذه \+1\.5 · كل يوم يفوتك −0\.5 \(الإجازة بدون خصم\)$/,'Done $1 times · each day you do it +1.5 · each day you miss −0.5 (leave days: no penalty)'],
[/^(✓ )?(🔴|🟠|🟡|🟢) (لم أنفذ|أدنى|طبيعي|مثالي)(: ?[\d.]+)?$/,(m,a,b,c,d)=>(a||'')+b+' '+LVW[c]+(d||'')],
[/^الجودة: (.+)$/,'Quality: $1'],[/^الصعوبة: (.+)$/,'Difficulty: $1'],[/^الطاقة: (.+)$/,'Energy: $1'],
[/^⚙️ بنيتَ ([\d.]+)% من العادة$/,'⚙️ You built $1% of the habit'],
[/^▲ \+([\d.]+)% اليوم$/,'▲ +$1% today'],
[/^▼ −?([\d.]+)% اليوم$/,'▼ −$1% today'],
[/^«([^«»]+)» — منفّذة \(أولوية (\d+)\)\.$/,'“$1” — done (priority $2).'],
[/^«([^«»]+)» \(أولوية (\d+)\) لم تُنفَّذ بعد\.$/,'“$1” (priority $2) is not done yet.'],
[/^حوالي (\d+)\/100 إذا حافظت على إيقاعك \(تقدير إحصائي\)\.$/,'About $1/100 if you keep your rhythm (statistical estimate).'],
[/^1\. ابدأ غدًا بـ«([^«»]+)» في أول وقت\.$/,'1. Start tomorrow with “$1” at the first opportunity.'],
[/^2\. نَم قبل (.+?)\.?$/,(m,a)=>'2. Sleep before '+a.replace(/ م$/,' PM')+'.'],
[/^🔥 (\d+) يوم$/,'🔥 $1 days'],[/^باقي ([\d,]+)$/,'$1 to go'],
[/^تقييمي لليوم: (.+)$/,'My rating today: $1'],
[/^تقييم النظام: (.+)$/,(m,a)=>'System rating: '+(GRW[a.replace(/\s*\S*$/u,'').trim()]?GRW[a.replace(/\s*\S*$/u,'').trim()]+' '+(a.match(/\S*$/u)||[''])[0]:a)],
[/^(\d+)\/100$/,'$1/100'],
[/^أهم 3 أولويات غدًا \((\d+) عادة مستحقة\)$/,'Top 3 priorities tomorrow ($1 habits due)'],
[/^⏳ متأخرة من اليوم: (.+)$/,(m,a)=>'⏳ Overdue from today: '+JN(a)],
[/^حقّقت (\d+) من (\d+) نقطة \((\d+)%\)\. اليوم لسه ما انتهاش، فالمتبقي مش محسوب فشل\.$/,'Earned $1 of $2 points ($3%). The day isn’t over yet, so what remains isn’t counted as failure.'],
[/^حقّقت (\d+) من (\d+) نقطة \((\d+)%\)\.$/,'Earned $1 of $2 points ($3%).'],
[/^المزاج: (.+) · طاقة (\d+) · نوم ([\d.]+)س$/,'Mood: $1 · Energy $2 · Sleep $3h'],
[/^كل العادات \((\d+)\)$/,'All habits ($1)'],
[/^(\d+) عادات · متوسط القوة (\d+)$/,'$1 habits · Avg strength $2'],
[/^لم تُنفّذ «([^«»]+)» \(أولوية (\d+)\)$/,'Didn’t do “$1” (priority $2)'],[/^النوم ([\d.]+) ساعات فقط$/,'Only $1 hours of sleep'],[/^الطاقة منخفضة \((\d+)\/10\)$/,'Low energy ($1/10)'],[/^نفّذ النسخة الدنيا من «([^«»]+)» (قبل نهاية اليوم|في أقرب فرصة)(?: \((.+)\))?\.$/,(m,a,b,c)=>'Do the minimum version of “'+a+'” '+(b==='في أقرب فرصة'?'at the first opportunity':'before the end of today')+(c?' ('+c+')':'')+'.'],[/^🗄️ المؤرشفة \((\d+)\)$/,'🗄️ Archived ($1)'],[/^🛡️ إنجاز جديد! (\d+) درع$/,'🛡️ New achievement! $1 shield'],[/^👑 لقب جديد: (.+)$/,(m,a)=>'👑 New title: '+(TTLE[a.trim()]||a)],[/^تم حذف «([^«»]+)»$/,'Deleted “$1”'],[/^✗ (\d+) لم تُنفَّذ$/,'✗ $1 not done'],[/^([▲▼]) ([+\-−][\d.]+)% في هذا اليوم$/,'$1 $2% on this day'],[/^⏳ باقي (\d+) عادات لم تتم$/,'⏳ $1 habits left'],[/^هويتك الأساسية «([^«»]*)» بلا عادات — اربط عادة بها لتبدأ\.$/,'Your core identity “$1” has no habits — link a habit to start.'],
[/^بناء عادة$/,'Build habit'],[/^بناء$/,'Build'],[/^ترك$/,'Quit'],[/^يوميًا · أساسية$/,'Daily · Core'],[/^يوميًا · مهمة$/,'Daily · Important']
];
/* idea-of-the-day content (translated per source item) */
const IDEA_EN=[
['“And that man will have nothing but what he strives for.”','Qur’an 53:39','Everyone gets the fruit of their own effort.'],
['“Indeed, with hardship comes ease.”','Qur’an 94:6','After difficulty comes relief; don’t stop.'],
['“So when you have finished, strive on.”','Qur’an 94:7','When you finish one task, put effort into another; don’t leave your time empty.'],
['“Indeed, God will not change the condition of a people until they change what is in themselves.”','Qur’an 13:11','Real change starts from within.'],
['“And seek help through patience and prayer.”','Qur’an 2:45','Patience and prayer are two supports for steadiness.'],
['“So race to [all that is] good.”','Qur’an 2:148','Hurry toward good deeds; don’t delay them.'],
['“And say: My Lord, increase me in knowledge.”','Qur’an 20:114','Always seek more knowledge.'],
['“God does not burden a soul beyond its capacity.”','Qur’an 2:286','You aren’t asked for more than you can bear; start with what you can.'],
['“So whoever does an atom’s weight of good will see it.”','Qur’an 99:7','Even a little good counts.'],
['“Indeed, God is with the patient.”','Qur’an 2:153','Patience is the path of God’s company and steadfastness.'],
['“The most beloved deeds to God are the most consistent, even if small.”','Agreed upon (Bukhari & Muslim)','Small and continuous beats large and interrupted.'],
['“Two blessings that many people lose out on: health and free time.”','Sahih al-Bukhari','Health and free time are blessings many waste; invest them.'],
['“The strong believer is better and more beloved to God than the weak believer.”','Sahih Muslim (part of a hadith)','Strength of body and resolve is valued together with sincerity.'],
['“Strive for what benefits you, seek God’s help, and do not give up.”','Sahih Muslim','Choose what benefits you, seek help, and don’t surrender to helplessness.'],
['“Actions are judged by intentions.”','Agreed upon (Bukhari & Muslim)','A sincere intention is the foundation of every action.'],
['“Do not belittle any good deed.”','Sahih Muslim','Don’t look down on any good, however small.'],
null,null,null,
['“So remain upright as you have been commanded.”','Qur’an 11:112','Uprightness: staying steady on the right path without wavering.'],
['“And be patient, and your patience is only through God.”','Qur’an 16:127','Patience itself is a grace; ask for help and keep going.'],
['“And say: Do [as you will], for God will see your deeds, and so will His Messenger and the believers.”','Qur’an 9:105','Action is the measure; start and don’t wait for perfection.'],
['“Indeed, We do not waste the reward of whoever does good work.”','Qur’an 18:30','Excellence in your work is never lost.'],
['“By time. Indeed, mankind is in loss, except those who believe, do righteous deeds, advise each other to truth, and advise each other to patience.”','Qur’an 103:1–3','Time passes; salvation lies in good work and encouraging truth and patience.'],
['“O you who believe, persevere, outdo all others in perseverance, remain stationed, and fear God, that you may succeed.”','Qur’an 3:200','Be patient, add to your patience, and keep being steady.'],
['“And worship your Lord until there comes to you the certainty.”','Qur’an 15:99','Continuing is required until the end of life.'],
['“Indeed, the patient will be given their reward without account.”','Qur’an 39:10','The reward of patience is immense and uncounted.'],
['“So do not weaken and do not grieve, and you will be superior if you are [true] believers.”','Qur’an 3:139','Don’t lose heart or grieve; rise again.'],
['“And when you have decided, then rely upon God.”','Qur’an 3:159','Take the means and start, then trust.'],
['“And whoever fears God — He will make for him a way out.”','Qur’an 65:2','Every difficulty has a way out for those who stay mindful and steadfast.'],
['“Those who are constant in their prayer.”','Qur’an 70:23','Constancy in good deeds is a trait of the believers.'],
['“And those who strive for Us — We will surely guide them to Our ways.”','Qur’an 29:69','Whoever strives and struggles with themselves, God opens the way for them.'],
['“And whoever strives only strives for [the benefit of] himself.”','Qur’an 29:6','The fruit of struggling with yourself is yours.'],
['“And God loves the steadfast.”','Qur’an 3:146','Patience is beloved; keep going and don’t despair.'],
['“Guard strictly the prayers.”','Qur’an 2:238','Keeping up your worship is the basis of daily discipline.'],
['“His deeds were continuous.”','Aisha (may God be pleased with her), Sahih al-Bukhari','Meaning: his work was constant and never stopped.'],
['“When he did a deed, he made it lasting.”','Aisha (may God be pleased with her), Sahih Muslim','If he started something, he kept at it.'],
['“O servant of God, don’t be like so-and-so: he used to pray at night, then gave it up.”','Agreed upon (Bukhari & Muslim)','Don’t abandon a good habit you used to keep.'],
['“When a servant falls ill or travels, he is credited with the like of what he used to do when resident and healthy.”','Sahih al-Bukhari','If an excuse stops something you were used to, its reward is still written; don’t despair at a break.'],
['“Fear God wherever you are, and follow a bad deed with a good one to erase it.”','Narrated by al-Tirmidhi','After every slip, follow it with a good deed, and don’t stop.'],
['“Moderation, moderation — you will arrive.”','Sahih al-Bukhari','Balance and moderation get you there, not excess followed by quitting.'],
['“Be right, be close [to right], and rejoice.”','Sahih al-Bukhari','Aim for what’s right; if you can’t reach perfection, come close and be glad.'],
['“This religion is ease, and no one burdens himself with it except that it overcomes him.”','Sahih al-Bukhari','Don’t load yourself beyond what you can bear, or you’ll quit.'],
['“Whoever takes a path seeking knowledge, God makes easy for him a path to Paradise.”','Sahih Muslim','Whoever steps onto the path of learning, God makes it easy for them.'],
['“Be mindful of God and He will protect you.”','Narrated by al-Tirmidhi','Whoever keeps God’s limits and stays disciplined, God protects them.'],
['“Take advantage of five before five: your youth before old age, your health before sickness, your wealth before poverty, your free time before being busy, and your life before death.”','Narrated by al-Hakim','Invest your time and health before the chance slips away.'],
['“A servant’s feet will not move on the Day of Judgment until he is asked about his life — how he spent it — and his youth — how he used it.”','Narrated by al-Tirmidhi (part of a hadith)','Your life is your capital; ask yourself how you spend your day.'],
['“In the morning, when you find it hard to get up, say: I am rising to do the work of a human being.”','Marcus Aurelius, Meditations (5.1)','Getting up starts with a decision, not a mood.'],
['“What stands in the way becomes the way.”','Marcus Aurelius, Meditations (5.20)','The obstacle itself can be the path forward.'],
['“The first and best victory is to conquer self.”','Plato, Laws (Book I)','Discipline is victory over yourself before anything else.'],
['“The unexamined life is not worth living.”','Socrates, Apology (38a)','Review your day: what worked, and what will you change tomorrow?'],
['“We become just by doing just acts, temperate by doing temperate acts.”','Aristotle, Nicomachean Ethics (Book II)','Virtue is a habit built by repetition.'],
['“One swallow does not make a spring, nor does one day make a man happy.”','Aristotle, Nicomachean Ethics (1098a)','Big results come from accumulated days, not a single day.'],
['“It is not because things are difficult that we do not dare; it is because we do not dare that they are difficult.”','Seneca, Letters to Lucilius (104)','Difficulty is usually before starting, not after.'],
['“No great thing is created suddenly; even a bunch of grapes or a fig needs time.”','Epictetus, Discourses (1.15)','Great things take patience and time.'],
['“A journey of a thousand miles begins with a single step.”','Lao Tzu, Tao Te Ching (Chapter 64)','Start with the smallest step today.'],
['“What good shall I do this day?”','Benjamin Franklin, Autobiography (morning question)','Begin your day with one clear question.'],
['“Lost time is never found again.”','Benjamin Franklin, Poor Richard’s Almanack (1748)','Your time is the most valuable thing you own; use it now.'],
['“Never give in, never, never, never, in nothing, great or small.”','Winston Churchill, Harrow School speech (1941)','Perseverance makes the difference in hard moments.'],
['“I’ve failed over and over and over again in my life. And that is why I succeed.”','Michael Jordan, Nike ad (1997)','Stumbling is part of the path, not its end.'],
['“Hold yourselves to account before you are held to account; weigh yourselves before you are weighed.”','Attributed to Umar ibn al-Khattab (may God be pleased with him)','Daily self-accounting is the basis of discipline.'],
['“O son of Adam, you are but days; whenever a day goes, a part of you goes.”','Attributed to al-Hasan al-Basri','Each passing day is part of your life; invest it.'],
['“Patience is to faith as the head is to the body.”','Attributed to Ali ibn Abi Talib (may God be pleased with him)','Patience is the root of steadfastness.'],
['“Don’t put off today’s work until tomorrow.”','Attributed to Umar ibn Abd al-Aziz (may God have mercy on him)','Procrastination piles up tasks and weighs on the soul.'],
['“It always seems impossible until it’s done.”','Attributed to Nelson Mandela','The impossible is often a mental barrier before it is a fact.'],
['“Genius is one percent inspiration and ninety-nine percent perspiration.”','Attributed to Thomas Edison','Steady hard work makes the difference.'],
['“It does not matter how slowly you go as long as you do not stop.”','Attributed to Confucius','Slow and steady beats fast and intermittent.'],
['“And whoever relies upon Allah — then He is sufficient for him.”','Qur’an 65:3','Do your part, then let go of the worry.'],
['“So remember Me; I will remember you.”','Qur’an 2:152','Reach out first; the connection begins with you.'],
['“And your Lord is going to give you, and you will be satisfied.”','Qur’an 93:5','Good is coming; keep going patiently.'],
['“Verily, in the remembrance of Allah do hearts find rest.”','Qur’an 13:28','Peace comes from closeness, not from being busier.'],
['“And do not despair of relief from Allah.”','Qur’an 12:87','Never give up on relief, however long the road.'],
['“For indeed, with hardship will be ease.”','Qur’an 94:5','Ease travels together with difficulty.'],
['“And speak to people good words.”','Qur’an 2:83','Kind speech is a habit built daily.'],
['“Indeed, Allah loves the doers of good.”','Qur’an 2:195','Do even small things well; excellence matters.'],
['“And take provisions, but indeed, the best provision is fear of Allah.”','Qur’an 2:197','Prepare yourself; the best provision is God-consciousness.'],
['“And hasten to forgiveness from your Lord.”','Qur’an 3:133','Act on the good now; don’t postpone it.'],
['“Perhaps you hate a thing and it is good for you.”','Qur’an 2:216','What you dislike today may hide a good you can’t see yet.'],
['“And keep yourself patient with those who call upon their Lord morning and evening.”','Qur’an 18:28','Choose company that helps you stay consistent.'],
['“He has succeeded who purifies it.”','Qur’an 91:9','Real success is refining yourself, day after day.'],
['“And my success is only through Allah.”','Qur’an 11:88','Give your best and ask for help; the outcome is not yours alone.'],
['“My Lord, expand for me my chest and ease my task for me.”','Qur’an 20:25–26','A fitting prayer before any hard task.'],
['“And that his effort is going to be seen.”','Qur’an 53:40','Your effort is seen, even when no one notices.'],
['“Every soul, for what it has earned, is held in pledge.”','Qur’an 74:38','Everyone answers for their own actions; start with yourself.'],
['“Whoever does wrong or wrongs himself, then seeks forgiveness of Allah will find Allah Forgiving and Merciful.”','Qur’an 4:110','The way back after a slip is always open.'],
['“Say: O My servants who have transgressed against themselves, do not despair of the mercy of Allah.”','Qur’an 39:53','However far you slipped, don’t despair; begin again.'],
['“And We have certainly made the Qur’an easy for remembrance, so is there any who will remember?”','Qur’an 54:17','Good is made easy for those who intend it; take one step.'],
['“And what is with Allah is better and more lasting.”','Qur’an 28:60','Don’t trade what lasts for what fades.'],
['“And cooperate in righteousness and piety.”','Qur’an 5:2','Staying consistent is easier with someone who shares your goal.'],
['“So be patient with gracious patience.”','Qur’an 70:5','Be patient without complaint: calm and steady.'],
['“And do not make your hand shackled to your neck, nor extend it completely.”','Qur’an 17:29','Balance in everything: neither too much nor too little.'],
['“Religion is sincere advice.”','Sahih Muslim','Seek honest counsel, and offer it.'],
['“Whoever believes in Allah and the Last Day, let him speak good or remain silent.”','Agreed upon (Bukhari & Muslim)','Cut the talk that adds nothing; silence is a habit too.'],
['“Part of a person’s good practice is leaving what does not concern him.”','Tirmidhi (hasan)','Focus on what matters; drop what distracts.'],
['“None of you truly believes until he loves for his brother what he loves for himself.”','Agreed upon (Bukhari & Muslim)','Wish others what you wish yourself.'],
['“Cleanliness is half of faith.”','Sahih Muslim','Cleanliness and order start every well-run day.'],
['“A good word is charity.”','Agreed upon (Bukhari & Muslim)','A kind word today: small act, big reward.'],
['“Your smile in the face of your brother is charity.”','Tirmidhi (hasan)','The smallest habits can be the finest.'],
['“The best of you are those who learn the Qur’an and teach it.”','Sahih al-Bukhari','Learn and teach; teaching locks in what you know.'],
['“Whoever guides to good will have a reward like the one who does it.”','Sahih Muslim','Share the good and its impact multiplies.'],
['“Allah has prescribed excellence in everything.”','Sahih Muslim','Make excellence your standard in every habit.'],
['“A Muslim is one from whose tongue and hand people are safe.”','Agreed upon (Bukhari & Muslim)','Your worth lies in the good effect you have on others.'],
['“The strong one is not the wrestler; the strong one is who controls himself in anger.”','Agreed upon (Bukhari & Muslim)','Real strength is self-control, not victory.'],
['“If good comes to him he is grateful, and that is good for him; if hardship comes he is patient, and that is good for him.”','Sahih Muslim','Gratitude in ease, patience in hardship — both are gain.'],
['“No Muslim plants a tree except that what is eaten from it is charity for him.”','Sahih Muslim','What you plant today feeds you and others later.'],
['“Allah loves that when one of you does a task, he does it with excellence.”','Bayhaqi (graded sahih by al-Albani)','Quality matters more than quantity.'],
['“The believer is not stung from the same hole twice.”','Agreed upon (Bukhari & Muslim)','Learn from the slip so you don’t repeat it.'],
['“Every son of Adam errs, and the best of those who err are those who repent.”','Tirmidhi (graded hasan by al-Albani)','Mistakes are human; what counts is returning quickly.'],
['“Whoever sleeps through a prayer or forgets it, let him pray it when he remembers.”','Agreed upon (Bukhari & Muslim)','If you miss something, make it up the moment you remember.'],
['“The upper hand is better than the lower hand.”','Agreed upon (Bukhari & Muslim)','Be a giver and initiator, not a waiter.'],
['“Whoever does not thank people has not thanked Allah.”','Abu Dawud & Tirmidhi (sahih)','Gratitude is a habit that starts with a thank-you.'],
['“Your self has a right over you, your Lord has a right over you, and your family has a right over you; give each its due.”','Sahih al-Bukhari','Balance yourself, your work and your family.'],
['“No human has filled a vessel worse than the stomach.”','Tirmidhi (sahih)','Moderation in eating protects your energy.'],
['“O Allah, bless my nation in its early mornings.”','Abu Dawud & Tirmidhi (sahih)','There is blessing in starting the day early.'],
['“Whoever Allah wants good for, He grants him understanding of the religion.”','Agreed upon (Bukhari & Muslim)','Deep understanding beats shallow memorizing.'],
['“Among those dearest to me are those with the best character.”','Sahih al-Bukhari','Good character is the most valuable thing you build.'],
['“I was sent only to perfect good character.”','Ahmad (graded sahih by al-Albani)','Building character is a lifelong project.'],
['“The two rak‘ahs of Fajr are better than the world and all it contains.”','Sahih Muslim','What you do first thing sets the tone of your day.'],
['“Do not become angry.”','Sahih al-Bukhari','Calm down first, then decide.'],
['“Allah does not look at your appearance or wealth, but at your hearts and deeds.”','Sahih Muslim','What counts is a sincere heart and good deeds, not appearances.'],
['“Be in this world as if you were a stranger or a traveler.”','Sahih al-Bukhari','Hold distractions loosely and work for what lasts.'],
['“The believer to the believer is like a building, each part strengthening the other.”','Agreed upon (Bukhari & Muslim)','Strength comes from mutual support.'],
['“Whoever stands in prayer during Ramadan with faith and seeking reward will have past sins forgiven.”','Agreed upon (Bukhari & Muslim)','Consistency with sincere intention changes a lot.'],
['“Whoever strives, finds; whoever sows, reaps.”','Arab proverb','Effort bears fruit, even if late.'],
['“It is not things that disturb people, but their judgments about them.”','Epictetus, Enchiridion 5','Change how you see the event, not the event itself.'],
['“While we are postponing, life speeds by.”','Seneca, Letters to Lucilius 1','Delay steals your time; start now.'],
['“It is not that we have a short time to live, but that we waste much of it.”','Seneca, On the Shortness of Life 1.3','What matters is how you use your time.'],
['“He who knows others is wise; he who knows himself is enlightened.”','Lao Tzu, Tao Te Ching 33','Knowing yourself is the first step of change.'],
['“Difficult things are done while they are still easy; great things while they are still small.”','Lao Tzu, Tao Te Ching 63','Begin the task before it grows.'],
['“A sign of success at the end is turning to God at the beginning.”','Ibn Ata’illah, Al-Hikam','A good start shapes a good ending.'],
['“Whoever doesn’t taste the bitterness of learning for an hour will taste the humiliation of ignorance for life.”','Attributed to Imam al-Shafi‘i','Today’s effort is lighter than tomorrow’s regret.'],
['“A person’s worth is what they do well.”','Attributed to Ali ibn Abi Talib','Master something and your worth grows.'],
['“Gain understanding before you take the lead.”','Attributed to Umar ibn al-Khattab','Learn before you lead.'],
['“Habit is the enormous fly-wheel of society, its most precious conservative agent.”','William James, The Principles of Psychology (1890)','Once rooted, habits carry your life effortlessly.'],
['“Nothing is so fatiguing as the eternal hanging on of an uncompleted task.”','William James, The Principles of Psychology (1890)','Finish the small lingering task and feel lighter.'],
['“We suffer more often in imagination than in reality.”','Seneca, Letters to Lucilius 13','Much worry is bigger than the reality.'],
['“Every habit and faculty is strengthened by the corresponding actions.”','Epictetus, Discourses 2.18','Walking strengthens walking; doing strengthens doing.'],
['“Virtue is a mean between two extremes: excess and deficiency.”','Aristotle, Nicomachean Ethics (Book II)','Balance outlasts extreme enthusiasm.'],
['“The mind is not a vessel to be filled, but a fire to be kindled.”','Attributed to Plutarch','Kindle motivation instead of piling up information.'],
['“Nothing is softer than water, yet nothing surpasses it in overcoming the hard.”','Lao Tzu, Tao Te Ching 78','Quiet persistence beats intermittent force.'],
['“A tree that fills a man’s embrace grows from a tiny shoot.”','Lao Tzu, Tao Te Ching 64','Every big achievement began small.'],
['“He who has a why to live for can bear almost any how.”','Nietzsche, Twilight of the Idols','A clear purpose makes hard things bearable.'],
['“Fall seven times, get up eight.”','Japanese proverb','What matters is getting back up and trying again.'],
['“What cannot be achieved in full should not be abandoned in full.”','A saying of the scholars','If you can’t do all of it, do what you can.'],
['“The world is three days: yesterday is gone with all it held, tomorrow has not come, and today is yours — so act in it.”','Attributed to Hasan al-Basri','Today is the only thing you truly own.'],
['“I know of no more encouraging fact than the unquestionable ability of man to elevate his life by a conscious endeavor.”','Henry David Thoreau, Walden (1854)','Change through conscious effort is possible.'],
['“Don’t talk much about principles; do what follows from them.”','Epictetus, Enchiridion 46','Action says more than words.'],
['“What is not good for the hive is not good for the bee.”','Marcus Aurelius, Meditations 6.54','Your own good is tied to the good of those around you.'],
['“If you seek tranquility, do less — do only what is essential.”','Marcus Aurelius, Meditations 4.24','A few right tasks beat many scattered ones.'],
['“Laziness travels so slowly that poverty soon overtakes it.”','Benjamin Franklin, Poor Richard’s Almanack','Procrastination costs more than you think.']
];
const QIDEA_SRC=[
['ترجمة: لا ترتقي إلى مستوى أهدافك، بل تهبط إلى مستوى أنظمتك.','James Clear, Atomic Habits (2018)','Meaning: you don’t rise to the level of your goals; you fall to the level of your systems.'],
['ترجمة: كل فعل تقوم به هو تصويت للشخص الذي تريد أن تصبحه.','James Clear, Atomic Habits (2018)','Meaning: every action you take is a vote for the person you want to become.'],
['ترجمة: نحن ما نكرره؛ فالتميز ليس فعلًا واحدًا بل عادة.','Will Durant, The Story of Philosophy (1926) — summarizing Aristotle','Meaning: we are what we repeat; excellence is not one act but a habit.']
];
const IDEAS_AR=[["ayah", "﴿وَأَن لَّيْسَ لِلْإِنسَانِ إِلَّا مَا سَعَىٰ﴾", "سورة النجم: 39", "لكل إنسان ثمرة سعيه وعمله."], ["ayah", "﴿إِنَّ مَعَ الْعُسْرِ يُسْرًا﴾", "سورة الشرح: 6", "بعد الصعوبة يأتي التيسير؛ لا تتوقف."], ["ayah", "﴿فَإِذَا فَرَغْتَ فَانصَبْ﴾", "سورة الشرح: 7", "إذا فرغت من عمل فاجتهد في غيره؛ لا تترك وقتك فارغًا."], ["ayah", "﴿إِنَّ اللَّهَ لَا يُغَيِّرُ مَا بِقَوْمٍ حَتَّىٰ يُغَيِّرُوا مَا بِأَنفُسِهِمْ﴾", "سورة الرعد: 11", "التغيير الحقيقي يبدأ من داخل الإنسان."], ["ayah", "﴿وَاسْتَعِينُوا بِالصَّبْرِ وَالصَّلَاةِ﴾", "سورة البقرة: 45", "الصبر والصلاة عونان على الثبات."], ["ayah", "﴿فَاسْتَبِقُوا الْخَيْرَاتِ﴾", "سورة البقرة: 148", "سارعوا إلى الخيرات ولا تؤجلوها."], ["ayah", "﴿وَقُل رَّبِّ زِدْنِي عِلْمًا﴾", "سورة طه: 114", "اطلب الزيادة في العلم دائمًا."], ["ayah", "﴿لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا﴾", "سورة البقرة: 286", "لا يُطلب منك فوق طاقتك؛ ابدأ بما تستطيع."], ["ayah", "﴿فَمَن يَعْمَلْ مِثْقَالَ ذَرَّةٍ خَيْرًا يَرَهُ﴾", "سورة الزلزلة: 7", "حتى القليل من الخير محسوب."], ["ayah", "﴿إِنَّ اللَّهَ مَعَ الصَّابِرِينَ﴾", "سورة البقرة: 153", "الصبر طريق المعية والثبات."], ["hadith", "«أَحَبُّ الأَعْمَالِ إِلَى اللَّهِ أَدْوَمُهَا وَإِنْ قَلَّ»", "متفق عليه (البخاري ومسلم)", "القليل المستمر أفضل من الكثير المنقطع."], ["hadith", "«نِعْمَتَانِ مَغْبُونٌ فِيهِمَا كَثِيرٌ مِنَ النَّاسِ: الصِّحَّةُ وَالْفَرَاغُ»", "صحيح البخاري", "الصحة والفراغ نعمتان يضيعهما كثيرون؛ استثمرهما."], ["hadith", "«الْمُؤْمِنُ الْقَوِيُّ خَيْرٌ وَأَحَبُّ إِلَى اللَّهِ مِنَ الْمُؤْمِنِ الضَّعِيفِ»", "صحيح مسلم (جزء من الحديث)", "القوة في الجسد والعزيمة مطلوبة مع الإخلاص."], ["hadith", "«احْرِصْ عَلَى مَا يَنْفَعُكَ وَاسْتَعِنْ بِاللَّهِ وَلَا تَعْجَزْ»", "صحيح مسلم", "اختر ما ينفعك، واستعن بالله، ولا تستسلم للعجز."], ["hadith", "«إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ»", "متفق عليه (البخاري ومسلم)", "النية الصادقة أساس كل عمل."], ["hadith", "«لَا تَحْقِرَنَّ مِنَ الْمَعْرُوفِ شَيْئًا»", "صحيح مسلم", "لا تستصغر أي خير مهما قلّ."], ["quote", "\"You do not rise to the level of your goals. You fall to the level of your systems.\"", "جيمس كلير، «العادات الذرية» (2018)", "ترجمة: لا ترتقي إلى مستوى أهدافك، بل تهبط إلى مستوى أنظمتك."], ["quote", "\"Every action you take is a vote for the type of person you wish to become.\"", "جيمس كلير، «العادات الذرية» (2018)", "ترجمة: كل فعل تقوم به هو تصويت للشخص الذي تريد أن تصبحه."], ["quote", "\"We are what we repeatedly do. Excellence, then, is not an act, but a habit.\"", "ويل ديورانت، «قصة الفلسفة» (1926) — تلخيص لفكر أرسطو", "ترجمة: نحن ما نكرره؛ فالتميز ليس فعلًا واحدًا بل عادة."], ["ayah", "﴿فَاسْتَقِمْ كَمَا أُمِرْتَ﴾", "سورة هود: 112", "الاستقامة: الثبات على الطريق الصحيح بلا تذبذب."], ["ayah", "﴿وَاصْبِرْ وَمَا صَبْرُكَ إِلَّا بِاللَّهِ﴾", "سورة النحل: 127", "الصبر نفسه توفيق؛ اطلب العون وواصل."], ["ayah", "﴿وَقُلِ اعْمَلُوا فَسَيَرَى اللَّهُ عَمَلَكُمْ وَرَسُولُهُ وَالْمُؤْمِنُونَ﴾", "سورة التوبة: 105", "العمل هو الميزان؛ ابدأ ولا تنتظر الكمال."], ["ayah", "﴿إِنَّا لَا نُضِيعُ أَجْرَ مَنْ أَحْسَنَ عَمَلًا﴾", "سورة الكهف: 30", "الإحسان في العمل لا يضيع."], ["ayah", "﴿وَالْعَصْرِ ۝ إِنَّ الْإِنسَانَ لَفِي خُسْرٍ ۝ إِلَّا الَّذِينَ آمَنُوا وَعَمِلُوا الصَّالِحَاتِ وَتَوَاصَوْا بِالْحَقِّ وَتَوَاصَوْا بِالصَّبْرِ﴾", "سورة العصر: 1–3", "الوقت يمضي؛ والنجاة بالعمل والتواصي بالحق والصبر."], ["ayah", "﴿يَا أَيُّهَا الَّذِينَ آمَنُوا اصْبِرُوا وَصَابِرُوا وَرَابِطُوا وَاتَّقُوا اللَّهَ لَعَلَّكُمْ تُفْلِحُونَ﴾", "سورة آل عمران: 200", "اصبر، وزد على صبرك، وداوم على الثبات."], ["ayah", "﴿وَاعْبُدْ رَبَّكَ حَتَّىٰ يَأْتِيَكَ الْيَقِينُ﴾", "سورة الحجر: 99", "الاستمرار مطلوب إلى آخر العمر."], ["ayah", "﴿إِنَّمَا يُوَفَّى الصَّابِرُونَ أَجْرَهُم بِغَيْرِ حِسَابٍ﴾", "سورة الزمر: 10", "الصبر أجره عظيم بلا عدّ."], ["ayah", "﴿وَلَا تَهِنُوا وَلَا تَحْزَنُوا وَأَنتُمُ الْأَعْلَوْنَ إِن كُنتُم مُّؤْمِنِينَ﴾", "سورة آل عمران: 139", "لا تضعف ولا تحزن؛ انهض من جديد."], ["ayah", "﴿فَإِذَا عَزَمْتَ فَتَوَكَّلْ عَلَى اللَّهِ﴾", "سورة آل عمران: 159", "خذ بالأسباب وابدأ، ثم توكل."], ["ayah", "﴿وَمَن يَتَّقِ اللَّهَ يَجْعَل لَّهُ مَخْرَجًا﴾", "سورة الطلاق: 2", "لكل ضيق مخرج لمن اتقى وثبت."], ["ayah", "﴿الَّذِينَ هُمْ عَلَىٰ صَلَاتِهِمْ دَائِمُونَ﴾", "سورة المعارج: 23", "الدوام على العمل الصالح صفة المؤمنين."], ["ayah", "﴿وَالَّذِينَ جَاهَدُوا فِينَا لَنَهْدِيَنَّهُمْ سُبُلَنَا﴾", "سورة العنكبوت: 69", "من اجتهد وجاهد نفسه فتح الله له الطريق."], ["ayah", "﴿وَمَن جَاهَدَ فَإِنَّمَا يُجَاهِدُ لِنَفْسِهِ﴾", "سورة العنكبوت: 6", "مجاهدة النفس ثمرتها لك أنت."], ["ayah", "﴿وَاللَّهُ يُحِبُّ الصَّابِرِينَ﴾", "سورة آل عمران: 146", "الصبر محبوب؛ استمر ولا تيأس."], ["ayah", "﴿حَافِظُوا عَلَى الصَّلَوَاتِ﴾", "سورة البقرة: 238", "المحافظة على العبادة أساس الانضباط اليومي."], ["hadith", "«كَانَ عَمَلُهُ دِيمَةً»", "عائشة رضي الله عنها، صحيح البخاري", "أي: كان عمله متواصلًا لا ينقطع."], ["hadith", "«كَانَ إِذَا عَمِلَ عَمَلًا أَثْبَتَهُ»", "عائشة رضي الله عنها، صحيح مسلم", "إذا بدأ عملًا داوم عليه."], ["hadith", "«يَا عَبْدَ اللَّهِ، لَا تَكُنْ مِثْلَ فُلَانٍ؛ كَانَ يَقُومُ مِنَ اللَّيْلِ فَتَرَكَ قِيَامَ اللَّيْلِ»", "متفق عليه (البخاري ومسلم)", "لا تترك عادة خير كنت مواظبًا عليها."], ["hadith", "«إِذَا مَرِضَ الْعَبْدُ أَوْ سَافَرَ كُتِبَ لَهُ مِثْلُ مَا كَانَ يَعْمَلُ مُقِيمًا صَحِيحًا»", "صحيح البخاري", "من اعتاد عملًا فمنعه عذر يُكتب له أجره؛ لا تيأس عند الانقطاع."], ["hadith", "«اتَّقِ اللَّهَ حَيْثُمَا كُنْتَ، وَأَتْبِعِ السَّيِّئَةَ الْحَسَنَةَ تَمْحُهَا»", "رواه الترمذي", "بعد كل زلّة اتبعها بعمل صالح؛ ولا تتوقف."], ["hadith", "«الْقَصْدَ الْقَصْدَ تَبْلُغُوا»", "صحيح البخاري", "التوسط والاعتدال يوصلان، لا الإفراط ثم الانقطاع."], ["hadith", "«سَدِّدُوا وَقَارِبُوا وَأَبْشِرُوا»", "صحيح البخاري", "اطلب الصواب، وإن لم تبلغ الكمال فاقترب وأبشر."], ["hadith", "«إِنَّ هَذَا الدِّينَ يُسْرٌ وَلَنْ يُشَادَّ الدِّينَ أَحَدٌ إِلَّا غَلَبَهُ»", "صحيح البخاري", "لا تُحمّل نفسك ما لا تطيق فتنقطع."], ["hadith", "«مَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا سَهَّلَ اللَّهُ لَهُ بِهِ طَرِيقًا إِلَى الْجَنَّةِ»", "صحيح مسلم", "من خطا في طريق التعلم يسّر الله له."], ["hadith", "«احْفَظِ اللَّهَ يَحْفَظْكَ»", "رواه الترمذي", "من حفظ حدود ربه وانضبط حفظه الله."], ["hadith", "«اغْتَنِمْ خَمْسًا قَبْلَ خَمْسٍ: شَبَابَكَ قَبْلَ هَرَمِكَ، وَصِحَّتَكَ قَبْلَ سَقَمِكَ، وَغِنَاكَ قَبْلَ فَقْرِكَ، وَفَرَاغَكَ قَبْلَ شُغْلِكَ، وَحَيَاتَكَ قَبْلَ مَوْتِكَ»", "رواه الحاكم", "استثمر وقتك وصحتك قبل أن تفوتك الفرصة."], ["hadith", "«لَا تَزُولُ قَدَمَا عَبْدٍ يَوْمَ الْقِيَامَةِ حَتَّى يُسْأَلَ عَنْ عُمُرِهِ فِيمَ أَفْنَاهُ، وَعَنْ شَبَابِهِ فِيمَ أَبْلَاهُ»", "رواه الترمذي (جزء من الحديث)", "عمرك رأس مالك؛ اسأل نفسك فيم تقضي يومك."], ["saying", "«في الصباح، إذا ثقُل عليك النهوض فقل: أنا نهضت لأقوم بعمل إنسان.»", "ماركوس أوريليوس، «التأملات» (5.1)", "النهوض يبدأ بقرار لا بمزاج."], ["saying", "«ما يعترض الطريق يصبح هو الطريق.»", "ماركوس أوريليوس، «التأملات» (5.20)", "العقبة نفسها قد تكون سبيل التقدم."], ["saying", "«أول الانتصارات وأفضلها أن ينتصر المرء على نفسه.»", "أفلاطون، «القوانين» (الكتاب الأول)", "الانضباط انتصار على النفس قبل أي شيء."], ["saying", "«الحياة التي لا تُفحص لا تستحق أن تُعاش.»", "سقراط، «دفاع سقراط» (38a)", "راجع يومك: ماذا نجح وماذا تغيّر غدًا؟"], ["saying", "«نصير عادلين بفعل العدل، ومعتدلين بفعل الاعتدال.»", "أرسطو، «الأخلاق إلى نيقوماخوس» (الكتاب الثاني)", "الفضيلة عادة تُبنى بالتكرار."], ["saying", "«السنونوة الواحدة لا تصنع ربيعًا، ولا يومٌ واحد يصنع السعادة.»", "أرسطو، «الأخلاق إلى نيقوماخوس» (1098a)", "النتائج الكبيرة تأتي من تراكم الأيام لا من يوم واحد."], ["saying", "«لسنا نتجرأ على الأمور لأنها صعبة؛ بل هي صعبة لأننا لا نتجرأ عليها.»", "سينيكا، «رسائل إلى لوكيليوس» (104)", "الصعوبة غالبًا قبل البدء لا بعده."], ["saying", "«لا يُصنع شيء عظيم فجأة؛ حتى عنقود العنب والتينة يحتاجان إلى وقت.»", "أبيكتيتوس، «المحاضرات» (1.15)", "العظائم تحتاج صبرًا وزمنًا."], ["saying", "«رحلة الألف ميل تبدأ بخطوة واحدة.»", "لاو تزو، «داو دي جينغ» (الفصل 64)", "ابدأ بأصغر خطوة اليوم."], ["saying", "«ما الخير الذي سأفعله اليوم؟»", "بنجامين فرانكلين، «السيرة الذاتية» (سؤال الصباح)", "ابدأ يومك بسؤال واحد واضح."], ["saying", "«الوقت الضائع لا يُسترد.»", "بنجامين فرانكلين، «تقويم ريتشارد الفقير» (1748)", "وقتك أغلى ما تملك؛ استعمله الآن."], ["saying", "«لا تستسلم أبدًا، أبدًا، أبدًا، في أي أمر، كبيرًا كان أو صغيرًا.»", "ونستون تشرشل، خطاب مدرسة هارو (1941)", "الثبات هو الفرق في اللحظات الصعبة."], ["saying", "«فشلتُ مرارًا في حياتي، ولهذا أنجح.»", "مايكل جوردان، إعلان نايك (1997)", "التعثر جزء من الطريق، لا نهايته."], ["saying", "«حاسبوا أنفسكم قبل أن تُحاسبوا، وزنوا أنفسكم قبل أن تُوزنوا.»", "يُروى عن عمر بن الخطاب رضي الله عنه", "المحاسبة اليومية أساس الانضباط."], ["saying", "«يا ابن آدم، إنما أنت أيام؛ كلما ذهب يوم ذهب بعضك.»", "يُروى عن الحسن البصري", "كل يوم يمضي جزء من عمرك؛ استثمره."], ["saying", "«الصبر من الإيمان كالرأس من الجسد.»", "يُروى عن علي بن أبي طالب رضي الله عنه", "الصبر أصل الثبات."], ["saying", "«لا تؤخّر عمل اليوم إلى الغد.»", "يُنسب إلى عمر بن عبد العزيز رحمه الله", "التأجيل يُراكم الأعمال ويُثقل النفس."], ["saying", "«يبدو الأمر مستحيلًا دائمًا حتى يتحقق.»", "يُنسب إلى نيلسون مانديلا", "المستحيل غالبًا حاجز نفسي قبل أن يكون حقيقة."], ["saying", "«العبقرية واحد بالمئة إلهام وتسعة وتسعون بالمئة عرق.»", "يُنسب إلى توماس إديسون", "الاجتهاد المنتظم يصنع الفرق."], ["saying", "«لا يهم كم تمشي ببطء ما دمت لا تتوقف.»", "يُنسب إلى كونفوشيوس", "البطء المستمر يتفوق على السرعة المتقطعة."], ["ayah", "﴿وَمَن يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ﴾", "سورة الطلاق: 3", "خذ بالأسباب ثم اترك القلق؛ الله كافيك."], ["ayah", "﴿فَاذْكُرُونِي أَذْكُرْكُمْ﴾", "سورة البقرة: 152", "اذكر ربك يذكرك؛ الصلة تبدأ منك."], ["ayah", "﴿وَلَسَوْفَ يُعْطِيكَ رَبُّكَ فَتَرْضَىٰ﴾", "سورة الضحى: 5", "العطاء قادم؛ اصبر حتى ترضى."], ["ayah", "﴿أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ﴾", "سورة الرعد: 28", "الطمأنينة تأتي من القرب من الله لا من كثرة الانشغال."], ["ayah", "﴿وَلَا تَيْأَسُوا مِن رَّوْحِ اللَّهِ﴾", "سورة يوسف: 87", "لا تيأس من الفرج مهما طال الطريق."], ["ayah", "﴿فَإِنَّ مَعَ الْعُسْرِ يُسْرًا﴾", "سورة الشرح: 5", "اليسر مصاحب للعسر؛ لا ينفصلان."], ["ayah", "﴿وَقُولُوا لِلنَّاسِ حُسْنًا﴾", "سورة البقرة: 83", "الكلمة الطيبة عادة تُبنى كل يوم."], ["ayah", "﴿إِنَّ اللَّهَ يُحِبُّ الْمُحْسِنِينَ﴾", "سورة البقرة: 195", "الإحسان في العمل ولو صغر؛ الإتقان عبادة."], ["ayah", "﴿وَتَزَوَّدُوا فَإِنَّ خَيْرَ الزَّادِ التَّقْوَىٰ﴾", "سورة البقرة: 197", "جهّز نفسك دائمًا؛ أفضل زاد هو الوعي بالله."], ["ayah", "﴿وَسَارِعُوا إِلَىٰ مَغْفِرَةٍ مِّن رَّبِّكُمْ﴾", "سورة آل عمران: 133", "بادر بالخير ولا تسوّف."], ["ayah", "﴿وَعَسَىٰ أَن تَكْرَهُوا شَيْئًا وَهُوَ خَيْرٌ لَّكُمْ﴾", "سورة البقرة: 216", "قد يكون فيما تكره اليوم خير لا تراه بعد."], ["ayah", "﴿وَاصْبِرْ نَفْسَكَ مَعَ الَّذِينَ يَدْعُونَ رَبَّهُم بِالْغَدَاةِ وَالْعَشِيِّ﴾", "سورة الكهف: 28", "اختر صحبة تعينك على الثبات."], ["ayah", "﴿قَدْ أَفْلَحَ مَن زَكَّاهَا﴾", "سورة الشمس: 9", "النجاح الحقيقي في تهذيب النفس يومًا بعد يوم."], ["ayah", "﴿وَمَا تَوْفِيقِي إِلَّا بِاللَّهِ﴾", "سورة هود: 88", "اجتهد واطلب التوفيق؛ النتيجة بيد الله."], ["ayah", "﴿رَبِّ اشْرَحْ لِي صَدْرِي ۝ وَيَسِّرْ لِي أَمْرِي﴾", "سورة طه: 25–26", "دعاء مناسب قبل أي مهمة صعبة."], ["ayah", "﴿وَأَنَّ سَعْيَهُ سَوْفَ يُرَىٰ﴾", "سورة النجم: 40", "جهدك محفوظ ومرئي ولو لم يلحظه أحد."], ["ayah", "﴿كُلُّ نَفْسٍ بِمَا كَسَبَتْ رَهِينَةٌ﴾", "سورة المدثر: 38", "كل إنسان مسؤول عن أفعاله؛ ابدأ بنفسك."], ["ayah", "﴿وَمَن يَعْمَلْ سُوءًا أَوْ يَظْلِمْ نَفْسَهُ ثُمَّ يَسْتَغْفِرِ اللَّهَ يَجِدِ اللَّهَ غَفُورًا رَّحِيمًا﴾", "سورة النساء: 110", "باب العودة بعد التعثر مفتوح دائمًا."], ["ayah", "﴿قُلْ يَا عِبَادِيَ الَّذِينَ أَسْرَفُوا عَلَىٰ أَنفُسِهِمْ لَا تَقْنَطُوا مِن رَّحْمَةِ اللَّهِ﴾", "سورة الزمر: 53", "مهما أخطأت لا تقنط؛ ابدأ من جديد."], ["ayah", "﴿وَلَقَدْ يَسَّرْنَا الْقُرْآنَ لِلذِّكْرِ فَهَلْ مِن مُّدَّكِرٍ﴾", "سورة القمر: 17", "الخير ميسّر لمن أراد؛ ابدأ بخطوة."], ["ayah", "﴿وَمَا عِندَ اللَّهِ خَيْرٌ وَأَبْقَىٰ﴾", "سورة القصص: 60", "لا تبدّل الباقي بالفاني."], ["ayah", "﴿وَتَعَاوَنُوا عَلَى الْبِرِّ وَالتَّقْوَىٰ﴾", "سورة المائدة: 2", "الاستمرار أسهل مع من يشاركك الهدف."], ["ayah", "﴿فَاصْبِرْ صَبْرًا جَمِيلًا﴾", "سورة المعارج: 5", "اصبر دون شكوى؛ الصبر الجميل ثبات وهدوء."], ["ayah", "﴿وَلَا تَجْعَلْ يَدَكَ مَغْلُولَةً إِلَىٰ عُنُقِكَ وَلَا تَبْسُطْهَا كُلَّ الْبَسْطِ﴾", "سورة الإسراء: 29", "التوازن في كل شيء: لا إفراط ولا تفريط."], ["hadith", "«الدِّينُ النَّصِيحَةُ»", "صحيح مسلم", "اطلب من يصدقك القول، وكن كذلك لغيرك."], ["hadith", "«مَنْ كَانَ يُؤْمِنُ بِاللَّهِ وَالْيَوْمِ الآخِرِ فَلْيَقُلْ خَيْرًا أَوْ لِيَصْمُتْ»", "متفق عليه (البخاري ومسلم)", "قلّل الكلام الذي لا يفيد؛ فالصمت عادة تُبنى."], ["hadith", "«مِنْ حُسْنِ إِسْلَامِ الْمَرْءِ تَرْكُهُ مَا لَا يَعْنِيهِ»", "رواه الترمذي (حسن)", "ركّز على ما يهمك واترك ما يشتتك."], ["hadith", "«لَا يُؤْمِنُ أَحَدُكُمْ حَتَّى يُحِبَّ لِأَخِيهِ مَا يُحِبُّ لِنَفْسِهِ»", "متفق عليه (البخاري ومسلم)", "أحبّ للناس ما تحب لنفسك تصفُ نفسك."], ["hadith", "«الطُّهُورُ شَطْرُ الْإِيمَانِ»", "صحيح مسلم", "النظافة والترتيب بداية كل يوم منظم."], ["hadith", "«الْكَلِمَةُ الطَّيِّبَةُ صَدَقَةٌ»", "متفق عليه (البخاري ومسلم)", "كلمة طيبة اليوم عمل صغير بأجر كبير."], ["hadith", "«تَبَسُّمُكَ فِي وَجْهِ أَخِيكَ لَكَ صَدَقَةٌ»", "رواه الترمذي (حسن)", "أصغر العادات قد تكون أجملها."], ["hadith", "«خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ»", "صحيح البخاري", "تعلّم وعلّم؛ التعليم يثبّت ما تعلمته."], ["hadith", "«مَنْ دَلَّ عَلَى خَيْرٍ فَلَهُ مِثْلُ أَجْرِ فَاعِلِهِ»", "صحيح مسلم", "شارك الخير مع غيرك فيتضاعف أثره."], ["hadith", "«إِنَّ اللَّهَ كَتَبَ الْإِحْسَانَ عَلَى كُلِّ شَيْءٍ»", "صحيح مسلم", "اجعل الإتقان معيارك في كل عادة."], ["hadith", "«الْمُسْلِمُ مَنْ سَلِمَ الْمُسْلِمُونَ مِنْ لِسَانِهِ وَيَدِهِ»", "متفق عليه (البخاري ومسلم)", "قيمتك في أثرك الطيب على من حولك."], ["hadith", "«لَيْسَ الشَّدِيدُ بِالصُّرَعَةِ، إِنَّمَا الشَّدِيدُ الَّذِي يَمْلِكُ نَفْسَهُ عِنْدَ الْغَضَبِ»", "متفق عليه (البخاري ومسلم)", "القوة الحقيقية في ضبط النفس لا في الغلبة."], ["hadith", "«إِنْ أَصَابَتْهُ سَرَّاءُ شَكَرَ فَكَانَ خَيْرًا لَهُ، وَإِنْ أَصَابَتْهُ ضَرَّاءُ صَبَرَ فَكَانَ خَيْرًا لَهُ»", "صحيح مسلم", "في الفرح شكر وفي الشدة صبر؛ كلاهما مكسب."], ["hadith", "«مَا مِنْ مُسْلِمٍ يَغْرِسُ غَرْسًا إِلَّا كَانَ مَا أُكِلَ مِنْهُ لَهُ صَدَقَةً»", "صحيح مسلم", "ما تزرعه اليوم ينفعك وينفع غيرك لاحقًا."], ["hadith", "«إِنَّ اللَّهَ يُحِبُّ إِذَا عَمِلَ أَحَدُكُمْ عَمَلًا أَنْ يُتْقِنَهُ»", "رواه البيهقي (صححه الألباني)", "الإتقان أهم من الكثرة."], ["hadith", "«لَا يُلْدَغُ الْمُؤْمِنُ مِنْ جُحْرٍ وَاحِدٍ مَرَّتَيْنِ»", "متفق عليه (البخاري ومسلم)", "تعلّم من عثرتك كي لا تكررها."], ["hadith", "«كُلُّ ابْنِ آدَمَ خَطَّاءٌ، وَخَيْرُ الْخَطَّائِينَ التَّوَّابُونَ»", "رواه الترمذي (حسّنه الألباني)", "الخطأ بشري؛ المهم أن تعود سريعًا."], ["hadith", "«مَنْ نَامَ عَنْ صَلَاةٍ أَوْ نَسِيَهَا فَلْيُصَلِّهَا إِذَا ذَكَرَهَا»", "متفق عليه (البخاري ومسلم)", "إن فاتك شيء فتدارك فور تذكرك ولا تؤجل."], ["hadith", "«الْيَدُ الْعُلْيَا خَيْرٌ مِنَ الْيَدِ السُّفْلَى»", "متفق عليه (البخاري ومسلم)", "كن مُعطيًا مبادرًا لا منتظرًا."], ["hadith", "«مَنْ لَا يَشْكُرُ النَّاسَ لَا يَشْكُرُ اللَّهَ»", "رواه أبو داود والترمذي (صحيح)", "الامتنان عادة تبدأ بكلمة شكر."], ["hadith", "«إِنَّ لِنَفْسِكَ عَلَيْكَ حَقًّا، وَإِنَّ لِرَبِّكَ عَلَيْكَ حَقًّا، وَإِنَّ لِأَهْلِكَ عَلَيْكَ حَقًّا، فَأَعْطِ كُلَّ ذِي حَقٍّ حَقَّهُ»", "صحيح البخاري", "وازن بين نفسك وعملك وأهلك."], ["hadith", "«مَا مَلَأَ آدَمِيٌّ وِعَاءً شَرًّا مِنْ بَطْنٍ»", "رواه الترمذي (صحيح)", "الاعتدال في الأكل يحفظ طاقتك."], ["hadith", "«اللَّهُمَّ بَارِكْ لِأُمَّتِي فِي بُكُورِهَا»", "رواه أبو داود والترمذي (صحيح)", "البركة في بدء اليوم مبكرًا."], ["hadith", "«مَنْ يُرِدِ اللَّهُ بِهِ خَيْرًا يُفَقِّهْهُ فِي الدِّينِ»", "متفق عليه (البخاري ومسلم)", "الفهم العميق أثمن من الحفظ السطحي."], ["hadith", "«إِنَّ مِنْ أَحَبِّكُمْ إِلَيَّ أَحْسَنَكُمْ أَخْلَاقًا»", "صحيح البخاري", "الخُلق الحسن أثمن ما تبنيه."], ["hadith", "«إِنَّمَا بُعِثْتُ لِأُتَمِّمَ صَالِحَ الْأَخْلَاقِ»", "رواه أحمد (صححه الألباني)", "بناء الأخلاق مشروع عمر كامل."], ["hadith", "«رَكْعَتَا الْفَجْرِ خَيْرٌ مِنَ الدُّنْيَا وَمَا فِيهَا»", "صحيح مسلم", "أول ما تفعله بعد الفجر يحدد يومك."], ["hadith", "«لَا تَغْضَبْ»", "صحيح البخاري", "اهدأ أولًا ثم قرر."], ["hadith", "«إِنَّ اللَّهَ لَا يَنْظُرُ إِلَى صُوَرِكُمْ وَأَمْوَالِكُمْ، وَلَكِنْ يَنْظُرُ إِلَى قُلُوبِكُمْ وَأَعْمَالِكُمْ»", "صحيح مسلم", "العبرة بصدق القلب وصلاح العمل لا بالمظهر."], ["hadith", "«كُنْ فِي الدُّنْيَا كَأَنَّكَ غَرِيبٌ أَوْ عَابِرُ سَبِيلٍ»", "صحيح البخاري", "خفّف تعلقك بالمشتتات واعمل لما يبقى."], ["hadith", "«الْمُؤْمِنُ لِلْمُؤْمِنِ كَالْبُنْيَانِ يَشُدُّ بَعْضُهُ بَعْضًا»", "متفق عليه (البخاري ومسلم)", "القوة في التعاون والسند."], ["hadith", "«مَنْ قَامَ رَمَضَانَ إِيمَانًا وَاحْتِسَابًا غُفِرَ لَهُ مَا تَقَدَّمَ مِنْ ذَنْبِهِ»", "متفق عليه (البخاري ومسلم)", "الاستمرار بنية صادقة يغيّر الكثير."], ["saying", "«من جدّ وجد، ومن زرع حصد.»", "من أمثال العرب", "الجهد يثمر ولو تأخر."], ["saying", "«ليست الأشياء هي ما يزعج الناس، بل أحكامهم عليها.»", "أبيكتيتوس، «الدليل» (5)", "غيّر نظرتك للحدث لا الحدث نفسه."], ["saying", "«بينما نؤجل، تمرّ الحياة.»", "سينيكا، «رسائل إلى لوكيليوس» (1)", "التأجيل يسرق العمر؛ ابدأ الآن."], ["saying", "«ليست الحياة قصيرة، بل نحن نُضيّع منها الكثير.»", "سينيكا، «في قصر الحياة» (1.3)", "قيمة وقتك في كيف تستعمله."], ["saying", "«من يعرف الآخرين حكيم، ومن يعرف نفسه مستنير.»", "لاو تزو، «داو دي جينغ» (الفصل 33)", "معرفة نفسك أول التغيير."], ["saying", "«الأمور الصعبة تُنجز وهي ما تزال سهلة، والعظيمة وهي ما تزال صغيرة.»", "لاو تزو، «داو دي جينغ» (الفصل 63)", "ابدأ المهمة قبل أن تتضخم."], ["saying", "«من علامات النجاح في النهايات الرجوع إلى الله في البدايات.»", "ابن عطاء الله السكندري، «الحِكَم العطائية»", "حسن البداية يصنع حسن النهاية."], ["saying", "«من لم يذق مرّ التعلم ساعةً تجرّع ذلّ الجهل طول حياته.»", "يُنسب إلى الإمام الشافعي", "تعب اليوم أخف من ندم الغد."], ["saying", "«قيمة كل امرئ ما يُحسنه.»", "يُروى عن علي بن أبي طالب رضي الله عنه", "أتقن شيئًا فتكبر قيمتك."], ["saying", "«تفقّهوا قبل أن تسودوا.»", "يُروى عن عمر بن الخطاب رضي الله عنه", "تعلّم قبل أن تتصدر."], ["saying", "«العادة هي الحدّافة الهائلة للمجتمع، وأثمن عوامله الحافظة.»", "ويليام جيمس، «مبادئ علم النفس» (1890)", "العادات تحمل حياتك بلا جهد حين تترسخ."], ["saying", "«لا شيء يُرهق مثل بقاء مهمة غير مكتملة معلّقة.»", "ويليام جيمس، «مبادئ علم النفس» (1890)", "أنجز الصغيرة العالقة فتخفّ عليك."], ["saying", "«نعاني في خيالنا أكثر مما نعاني في الواقع.»", "سينيكا، «رسائل إلى لوكيليوس» (13)", "كثير من القلق أكبر من حقيقته."], ["saying", "«كل عادة وكل مَلَكة تتقوّى بالأفعال المقابلة لها.»", "أبيكتيتوس، «المحاضرات» (2.18)", "من يمشي يقوى مشيه، ومن يعمل يقوى عمله."], ["saying", "«الفضيلة وسطٌ بين طرفين: الإفراط والتفريط.»", "أرسطو، «الأخلاق إلى نيقوماخوس» (الكتاب الثاني)", "التوازن أطول عمرًا من الحماس المتطرف."], ["saying", "«العقل ليس وعاءً يُملأ، بل نارًا تُشعل.»", "يُنسب إلى بلوتارخ", "اهتم بإشعال الحافز لا بتكديس المعلومات."], ["saying", "«الماء ألين الأشياء، ومع ذلك لا شيء يغلبه في قهر الصلب.»", "لاو تزو، «داو دي جينغ» (الفصل 78)", "الاستمرار الهادئ يغلب القوة المتقطعة."], ["saying", "«الشجرة التي يحيط بها ذراعان نبتت من برعم صغير.»", "لاو تزو، «داو دي جينغ» (الفصل 64)", "كل إنجاز كبير بدأ صغيرًا."], ["saying", "«من له غاية يعيش من أجلها يحتمل أي كيفية.»", "نيتشه، «أفول الأصنام»", "الغاية الواضحة تهوّن الصعب."], ["saying", "«اسقط سبع مرات وانهض ثماني.»", "مثل ياباني", "المهم أن تعود وتحاول من جديد."], ["saying", "«ما لا يُدرك كله لا يُترك كله.»", "قاعدة مأثورة عند العلماء", "لو لم تستطع الكامل فنفّذ ما تقدر عليه."], ["saying", "«الدنيا ثلاثة أيام: أمس ذهب بما فيه، وغدًا لم يأتِ، واليوم لك فاعمل فيه.»", "يُروى عن الحسن البصري", "اليوم هو ما تملكه فعلًا."], ["saying", "«لا أعرف حقيقة أكثر تشجيعًا من قدرة الإنسان الأكيدة على الارتقاء بحياته بجهد واعٍ.»", "هنري ديفيد ثورو، «والدن» (1854)", "التغيير بقرار واعٍ ممكن."], ["saying", "«لا تتحدث كثيرًا عن المبادئ، بل افعل ما يترتب عليها.»", "أبيكتيتوس، «الدليل» (46)", "الفعل أبلغ من الكلام."], ["saying", "«ما لا ينفع الخلية لا ينفع النحلة.»", "ماركوس أوريليوس، «التأملات» (6.54)", "خيرك الشخصي مرتبط بخير من حولك."], ["saying", "«إن أردت الطمأنينة فافعل أقل، أي افعل ما هو ضروري فقط.»", "ماركوس أوريليوس، «التأملات» (4.24)", "قليل من المهام الصحيحة أفضل من كثير مشتّت."], ["saying", "«الكسل يسير ببطء حتى تدركه الفاقة.»", "بنجامين فرانكلين، «تقويم ريتشارد الفقير»", "التسويف يكلف أكثر مما تظن."]];

(IDEA_EN.forEach((x,i)=>{const o=IDEAS_AR[i];if(!o)return;if(x){QX[o[1]]=x[0];QX[o[2]]=x[1];QX[o[3]]=x[2]}else{const q=QIDEA_SRC[i-16];if(q){QX[o[2]]=q[1];QX[o[3]]=q[2]}}}));
const TTLE={'مبتدئ 🌱':'Beginner 🌱','متحمس ⚡':'Enthusiast ⚡','ملتزم 💪':'Committed 💪','منضبط 🎯':'Disciplined 🎯','محترف 🥈':'Pro 🥈','خبير 🥇':'Expert 🥇','بطل 🏆':'Champion 🏆','أسطورة 👑':'Legend 👑'};
const qx=t=>{const k=t.trim();if(!k)return null;if(Object.prototype.hasOwnProperty.call(QX,k))return QX[k];for(const[a,b]of RX)if(a.test(k))return k.replace(a,b);if(k.startsWith('📖 ')){const v=qx(k.slice(3));if(v!=null)return '📖 '+v}if(k.includes(' · ')){let ch=0;const v=k.split(' · ').map(x=>{const y=qx(x);if(y!=null){ch=1;return y}return x}).join(' · ');return ch?v:null}return null};
const qxs=t=>{const k=t.trim(),v=qx(t);return v==null?t:t.replace(k,v)};
const _tx=window.tx;
window.tx=function(s){let r=qxs(String(s));for(const[a,b]of R)r=r.replace(a,b);for(const[a,b]of P)if(r.includes(a))r=r.split(a).join(b);return _tx(r)};
const AR=/[\u0600-\u06FF]/,AM={'التركيز':'Focus','المزيد':'More','إضافة':'Add','التجارب':'Experiments','الملاحظات':'Notes','الإنجازات':'Achievements','الإعدادات':'Settings'};
function fin(){try{if(typeof LG!=='function'||LG()!=='en')return;
 if(typeof i18n==='function')i18n();
 document.querySelectorAll('[aria-label],[title]').forEach(el=>['aria-label','title'].forEach(a=>{const v=el.getAttribute(a);if(v&&AR.test(v))el.setAttribute(a,AM[v.trim()]||window.tx(v))}));
 document.querySelectorAll('.ribbon .dy small').forEach(s=>{const t=s.textContent.trim();if(/^[A-Za-z]{4,}$/.test(t))s.textContent=t.slice(0,3)})
}catch(x){console.error('en polish',x)}}
const _R=render;window.render=render=function(){const r=_R.apply(this,arguments);fin();return r};
setTimeout(()=>{try{if(typeof LG==='function'&&LG()==='en')render();else fin()}catch(x){fin()}},0);
let _fq=0;try{new MutationObserver(()=>{if(_fq||typeof LG!=='function'||LG()!=='en')return;_fq=requestAnimationFrame(()=>{_fq=0;fin()})}).observe(document.body,{childList:true,subtree:true})}catch(x){}
}catch(x){console.error('en polish init',x)}})();
;
/* ---- inline ---- */
/* ===== Coach English layer (v1) — touches only the coach tab when language = English; Arabic mode and all data are unchanged ===== */
(function(){try{
const D={"X": {"مدربك الذكي": "Your Smart Coach", "يعرفك": "Knows you", "معلومة عنك": "Facts about you", "رسالة": "Messages", "توصية مطبّقة": "Applied tips", "ملفك يتطور": "Your profile is growing", "عادة محتاجة دعم": "A habit that needs support", "التزام آخر 14 يومًا:": "14-day adherence:", "حلّل السبب وأصلحها": "Find the cause and fix it", "ما فهمه المدرب عنك": "What your coach understands about you", "🧩 عايز أعرفك أكتر": "🧩 I want to know you better", "اختر موضوعًا وسأسألك عنه": "Pick a topic and I'll ask you about it", "✨ اقتراحات سريعة": "✨ Quick prompts", "💬 المحادثة": "💬 Conversation", "📈 نتائج التوصيات": "📈 Recommendation results", "🧠 الذاكرة والتعلم": "🧠 Memory & learning", "تلقائي": "Auto", "بناء": "Build", "محلل": "Analyst", "ترك": "Quit", "مخطط": "Planner", "هوية": "Identity", "مراجعة": "Review", "مدرب": "Coach", "يطوّر هوياتك ويقيس بناءها": "Develops your identities and tracks their growth", "مراجعة أسبوعية أو شهرية منظمة": "A structured weekly or monthly review", "أهلًا، أنا مدربك الشخصي": "Hi, I'm your personal coach", "كل ما نتكلم أكتر بفهمك أحسن وأخصّص ردودي ليك. جرّب:": "The more we talk, the better I understand you and tailor my answers. Try:", "أبني معاك عادة خطوة بخطوة": "Build a habit with you, step by step", "أحلل أدائك وأوقاتك": "Analyze your performance and timing", "أساعدك تترك عادة سيئة": "Help you quit a bad habit", "أرتّب يومك وأسبوعك": "Plan your day and week", "أنا الآن في وضع المدرب المحلي (بدون إنترنت). لمحادثة حرة أكثر، فعّل الذكاء الاصطناعي من الإعدادات.": "I'm in local coach mode (offline). For free conversation, enable AI in Settings.", "سجل المدرب": "Coach history", "محادثة سابقة": "Previous chat", "🧬 ملف المدرب عنك (بيتطور مع الوقت)": "🧬 Your coach's profile of you (grows over time)", "🔄 تحديث الآن": "🔄 Update now", "مسح الملف": "Clear profile", "لسه بيتعرّف عليك — كل ما تتكلم معاه أكتر بيبني فهم أدق.": "Still getting to know you — the more you talk, the sharper the understanding.", "🧭 مدربك الذكي": "🧭 Your Smart Coach", "🕘 السجل": "🕘 History", "🕘 سجل المدرب": "🕘 Coach history", "🕘 محادثة سابقة": "🕘 Previous chat", "رجوع ›": "Back ›", "‹ السجل": "‹ History", "السجل": "History", "إرسال": "Send", "متصل بالذكاء الاصطناعي": "Connected to AI", "وضع المدرب المحلي": "Local coach mode", "يختار التخصص المناسب لسؤالك": "Picks the right specialist for your question", "يبني لك عادة جديدة خطوة بخطوة": "Builds a new habit with you, step by step", "يحلل أرقامك وأسباب تعثرك": "Analyzes your numbers and the reasons you slip", "يساعدك على ترك عادة سيئة ومنع الانتكاس": "Helps you quit a bad habit and prevent relapse", "يبني لك جدولًا بساعات محددة": "Builds you a schedule with specific hours", "تحفيز وتوجيه عام": "General motivation and guidance", "تلقائي": "Auto", "بناء": "Build", "محلل": "Analyst", "ترك": "Quit", "مخطط": "Planner", "هوية": "Identity", "مراجعة": "Review", "مدرب": "Coach", "أهلًا، أنا مدربك": "Hi, I’m your coach", "اسألني أو اختر سؤالًا جاهزًا من الأعلى. أقدر:": "Ask me anything or pick a ready-made question above. I can:", "أبني معاك عادة جديدة خطوة بخطوة": "Build a new habit with you, step by step", "أحلل أدائك وأفضل وأسوأ أوقاتك": "Analyze your performance and your best and worst times", "أساعدك تترك عادة سيئة وتتجنب الانتكاس": "Help you quit a bad habit and avoid relapse", "أرتّب يومك وأسبوعك بساعات محددة": "Organize your day and week with specific hours", "أنا الآن في وضع المدرب المحلي (بدون إنترنت). لمحادثة حرة أكثر، فعّل الذكاء الاصطناعي من الإعدادات.": "I’m in local coach mode right now (works offline). For a freer conversation, turn on AI in Settings.", "🧹 مسح الشاشة": "🧹 Clear screen", "تفعيل الذاكرة": "Enable memory", "مسح الذاكرة": "Clear memory", "لسه فاضية. بتتعبّى تلقائيًا بالحقائق الثابتة عنك.": "Empty for now. It fills automatically with stable facts about you.", "اسأل مدربك…": "Ask your coach…", "أضف معلومة عنك (مثال: أنشط بعد الفجر)": "Add a fact about you (e.g. I’m most energetic after dawn)", "📈 نتائج التوصيات": "📈 Recommendation results", "لا توجد محادثات سابقة بعد. كل سؤال جديد تُحفظ قبله المحادثة هنا.": "No previous chats yet. Before each new question, the current chat is saved here.", "فتح": "Open", "متابعة": "Continue", "مسح السجل كله": "Clear all history", "طبّق من الأسبوع القادم": "Apply from next week", "طبّق": "Apply", "من اليوم": "From today", "تجاهل": "Ignore", "تم التجاهل": "Ignored", "مفيد؟": "Helpful?", "📝 احفظ الخطة كملاحظة": "📝 Save plan as a note", "✅ تم التطبيق": "✅ Applied", "📝 اتحفظت في الملاحظات": "📝 Saved to Notes", "✅ طُبّق": "✅ Applied", "ثقة عالية": "High confidence", "ثقة متوسطة": "Medium confidence", "ثقة منخفضة": "Low confidence", "متى بتكون أنشط في يومك؟": "When are you most energetic during your day?", "إيه المحفز الأكبر عندك (وقت/مكان/شعور)؟": "What’s your biggest trigger (time, place, or feeling)?", "أي وقت في اليوم بتحس إن طاقتك فيه أعلى؟": "What time of day do you feel your energy is highest?", "عايزني أبني لك خطة على النتائج دي؟": "Want me to build you a plan based on these results?", "إيه أصعب لحظة في أسبوعك؟": "What’s the hardest moment of your week?", "أي عادة تحسها أثقل عليك؟": "Which habit feels heaviest to you?", "تحب هوية تخص أي مجال؟": "Which area would you like an identity for?", "عايز نبدأ بإيه: بناء عادة، ولا تحليل، ولا جدول؟": "Where shall we start: building a habit, an analysis, or a schedule?", "أي هوية تحب نركز عليها الأسبوع ده؟": "Which identity would you like to focus on this week?", "إيه اللي حصل آخر مرة وقفت فيها؟": "What happened the last time you stopped?", "تحب أتعمق في أي جزء؟": "Which part should I go deeper on?", "🏗️ مدرب البناء": "🏗️ Build coach", "🏗️ مدرب البناء يفكر…": "🏗️ Build coach is thinking…", "📊 المحلل": "📊 Analyst", "📊 المحلل يفكر…": "📊 Analyst is thinking…", "🚫 مدرب الترك": "🚫 Quit coach", "🚫 مدرب الترك يفكر…": "🚫 Quit coach is thinking…", "🗓️ المخطط": "🗓️ Planner", "🗓️ المخطط يفكر…": "🗓️ Planner is thinking…", "🧭 المدرب": "🧭 Coach", "🧭 المدرب يفكر…": "🧭 Coach is thinking…", "🧬 مدرب الهوية": "🧬 Identity coach", "🧬 مدرب الهوية يفكر…": "🧬 Identity coach is thinking…", "🔁 المراجع": "🔁 Reviewer", "🔁 المراجع يفكر…": "🔁 Reviewer is thinking…", "خطة اليوم": "Day plan"}, "P": [["مدرب البناء", "Build coach"], ["مدرب الترك", "Quit coach"], ["مدرب الهوية", "Identity coach"], ["المحلل", "Analyst"], ["المخطط", "Planner"], ["المراجع", "Reviewer"], ["يفكر…", "is thinking…"], ["جارٍ التفكير…", "Thinking…"], ["⚠️ تعذّر الاتصال بالذكاء الاصطناعي", "⚠️ Couldn’t reach the AI provider"], ["رد المدرب المحلي:", "Local coach reply:"], ["المفتاح غير صالح أو ملغي؛ اعمل مفتاحًا جديدًا من aistudio.google.com/apikey (يبدأ بـ AIza).", "The key is invalid or revoked; create a new one at aistudio.google.com/apikey (starts with AIza)."], ["المفتاح مرفوض أو الخدمة غير متاحة في بلدك.", "The key was rejected or the service isn’t available in your country."], ["وصلت لحد الاستخدام؛ جرّب بعد قليل.", "You hit the usage limit; try again shortly."], ["لا يوجد اتصال بخادم المزوّد (إنترنت ضعيف أو محجوب، أو الملف مفتوح من مجلد التنزيلات؛ جرّبه من الرابط على GitHub).", "Can’t reach the provider’s server (weak or blocked internet, or the file is opened from the Downloads folder; try it from the GitHub link)."], ["للمدرب الذكي (محادثة حرة وتوصيات مخصصة) أضف مفتاح الذكاء الاصطناعي من الإعدادات.", "For the smart coach (free chat and personalized recommendations), add your AI key in Settings."], ["اسمح بصلاحية الذكاء الاصطناعي.", "Allow AI permission."], ["✅ تحسّن", "✅ Improved"], ["❌ تراجع", "❌ Declined"], ["⚖️ بدون تغيير يُذكر", "⚖️ No notable change"], ["ثقة منخفضة (بيانات قليلة)", "Low confidence (little data)"], ["ثقة عالية", "High confidence"], ["ثقة متوسطة", "Medium confidence"], [" ≈ ثابت عن الفترة السابقة", " ≈ steady vs the previous period"], ["### 🎯 الإجابة المباشرة", "### 🎯 Direct answer"], ["### 📊 الصورة الكاملة", "### 📊 Full picture"], ["### 🗓️ نمط الأسبوع", "### 🗓️ Weekly pattern"], ["### ✅ خلاصة وخطوة لـ24 ساعة", "### ✅ Summary and 24-hour step"], ["### 🧠 الأسباب الجذرية", "### 🧠 Root causes"], ["### ⚖️ الأولويات والحمل", "### ⚖️ Priorities and load"], ["### 📈 التوقعات", "### 📈 Forecasts"], ["## 🧩 خطة جاهزة تناسب طلبك", "## 🧩 A ready-made plan for your request"], ["### 🚫 خطة ترك عادة سيئة", "### 🚫 Plan to quit a bad habit"], ["### 🗓️ جدول يومك المقترح", "### 🗓️ Suggested daily schedule"], ["### 📊 قراءة سريعة لأدائك", "### 📊 Quick read of your performance"], ["### 🧭 نظرة سريعة", "### 🧭 Quick overview"], ["### 🧬 مدرب الهوية", "### 🧬 Identity coach"], ["### 🔁 مراجعة سريعة", "### 🔁 Quick review"], ["### ✂️ تبسيط الحمل", "### ✂️ Simplifying your load"], ["### 🔄 بروتوكول العودة بعد التعثر", "### 🔄 Comeback protocol after a slip"], ["**الأرقام:**", "**Numbers:**"], ["**الأيام:**", "**Days:**"], ["**الوقت:**", "**Time:**"], ["**الجودة:**", "**Quality:**"], ["**التوقع:**", "**Forecast:**"], ["**الخطوة القادمة:**", "**Next step:**"], ["**الأداء العام:**", "**Overall:**"], ["**الهويات:**", "**Identities:**"], ["**ما فعلت:**", "**What you did:**"], ["**ما بنيت:**", "**What you built:**"], ["**لماذا تعثرت:**", "**Why you slipped:**"], ["**خطوة التطوير:**", "**Growth step:**"], ["**الانتصار:**", "**Win:**"], ["**العقبة:**", "**Obstacle:**"], ["**ابدأ:**", "**Start:**"], ["**أوقف:**", "**Stop:**"], ["**استمر:**", "**Continue:**"], ["**هدف الأسبوع:**", "**Goal for the week:**"], ["متوسط جودة التنفيذ", "average execution quality"], [" وصعوبة ", " and difficulty "], [" — الصعوبة مرتفعة فاخفض النسخة الطبيعية.", " — difficulty is high, so lower the normal version."], [" — الجودة منخفضة فاجعل الهدف أصغر وأكثر ثباتًا.", " — quality is low, so make the goal smaller and steadier."], ["رسوخ", "strength"], ["التزام 30 يومًا", "30-day adherence"], ["آخر 7 أيام", "last 7 days"], ["عمر العادة", "habit age"], ["التزام", "adherence"], ["سلسلة", "streak"], ["أيام مسجلة", "days logged"], ["بمعدل التزامك الحالي ", "At your current adherence you "], ["وصلت لـ«قوية» و", "have reached “Strong” and "], ["«راسخة» (90) بعد ~", "“Solid” (90) in ~"], ["راسخة بالفعل، حافظ على المحفز.", "Already solid — keep the trigger."], ["— بمعدلك الحالي الرسوخ لا يرتفع فعليًا (تحتاج التزامًا فوق 25%+ ليتراكم)؛ ارفع التزامك أولًا.", "— at your current rate strength doesn’t really rise (you need adherence above 25%+ for it to build); raise your adherence first."], ["أوقات تنفيذك المسجّلة: ", "Your logged completion times: "], ["لا توجد أوقات مسجّلة كافية بعد (سجّل وقت التنفيذ لتتضح الصورة).", "Not enough logged times yet (log completion times to see the picture)."], ["الأضعف في هذا اليوم: ", "Weakest on this day: "], [" — والأقوى: ", " — and strongest: "], [" — يوم أضعف من المعتاد.", " — a weaker day than usual."], [" — يوم أقوى من المعتاد.", " — a stronger day than usual."], [" — قريب من معدلك.", " — close to your average."], [" وهي ", " and it is "], ["في تحسن", "improving"], ["في تراجع", "declining"], ["ثابتة", "steady"], ["تتكوّن", "Forming"], ["ضعيفة", "Weak"], ["قوية", "Strong"], ["راسخة", "Solid"], [" — قلة النوم ترتبط بفوات العادة (ارتباط وليس سببية مؤكدة).", " — less sleep is linked to missing the habit (correlation, not proven causation)."], [" — لا يظهر النوم عاملًا مانعًا هنا.", " — sleep doesn’t appear to be a blocker here."], [" — لا فارق ملحوظ.", " — no notable difference."], [" — كرّر هذه الشروط عمدًا.", " — repeat these conditions on purpose."], ["نفّذ **النسخة الدنيا", "Do the **minimum version"], ["** لمدة 7 أيام فقط", "** for just 7 days"], ["حدّد محفزًا ثابتًا بصيغة «عندما…في…سأفعل…»", "Set a fixed trigger in the form “When… at… I will…”"], ["أسبوعك الأخير أضعف من السابق — راجع ما تغيّر في جدولك", "Your last week was weaker than the one before — review what changed in your schedule"], ["ارفع النسخة تدريجيًا أو اربط بها عادة جديدة", "Raise the version gradually or attach a new habit to it"], ["اربطها بمحفز ثابت وفعّل تذكيرًا قبل الوقت بـ10 دقائق", "Tie it to a fixed trigger and set a reminder 10 minutes before"], ["صغّرها لنسخة دقيقتين وابدأ بها فقط", "Shrink it to a two-minute version and just start with that"], ["انقلها لوقت طاقتك الأعلى أو جهّز نسخة طوارئ", "Move it to your highest-energy time or prepare an emergency version"], ["انقلها لوقت طاقتك الأعلى", "Move it to your highest-energy time"], ["ضع الهاتف خارج الغرفة أثناءها", "Keep your phone out of the room while you do it"], ["ثبّت موعد النوم أولًا فهو أساس بقية العادات", "Fix your bedtime first — it’s the foundation of your other habits"], ["غيّر وقتها لفترة أهدأ", "Change its time to a calmer period"], ["جهّز نسخة طوارئ من دقيقة", "Prepare a one-minute emergency version"], ["جرّب النسخة الدنيا أسبوعًا وراقب الفرق", "Try the minimum version for a week and watch the difference"], ["نسيان", "Forgetting"], ["كسل", "Laziness"], ["إرهاق", "Exhaustion"], ["تعب", "Tiredness"], ["موبايل", "Phone"], ["طارئ", "Emergency"], ["ضغط", "Stress"], ["- لا توجد أسباب فشل مسجّلة كفاية. سجّل «لماذا لم أنفّذ؟» عند كل فوات لأعطيك تشخيصًا أدق.", "- Not enough slip reasons are logged. Log “Why didn’t I do it?” each time you miss, so I can diagnose more precisely."], ["— ثبّت موعد النوم قبل أي إضافة أخرى.", "— fix your bedtime before adding anything else."], ["- لا توجد عادة بالغة الضعف؛ المشكلة غالبًا في التوقيت وليس في الحمل.", "- No habit is extremely weak; the problem is usually timing, not load."], ["تحتاج رفع الالتزام ليتراكم الرسوخ", "needs higher adherence for strength to build"], ["جرّب: **ابنِ لي عادة القراءة**، أو **إزاي أترك عادة سيئة؟**، أو **اعمل لي جدول يوم بالساعة**.", "Try: **Build me a reading habit**, or **How do I quit a bad habit?**, or **Make me an hourly schedule for my day**."], ["- لسه ما اخترتش هوية. افتح «العادات» ← أضف هوية، واربط بها عاداتك.", "- You haven’t chosen an identity yet. Open “Habits” → add an identity, and link your habits to it."], ["- أمثلة: «أنا شخص منضبط صحيًا»، «أنا قارئ»، «أنا شخص يحفظ وعده لنفسه».", "- Examples: “I’m someone who’s disciplined about health”, “I’m a reader”, “I’m someone who keeps promises to myself”."], ["هوية راسخة.", "A solid identity."], ["هوية قوية وتتثبّت.", "A strong identity that’s taking hold."], ["تتكوّن، التكرار هو المفتاح.", "Forming — repetition is the key."], ["في بدايتها، كل تنفيذ يحسب.", "Just beginning — every completion counts."], ["لا توجد عادة ضعيفة جدًا، التعثر غالبًا في اليوم الفائت.", "No habit is very weak; slips are mostly on missed days."], ["لا عادات مرتبطة بها بعد.", "No habits linked to it yet."], ["ثبّت المحفز نفسه وأضف عادة صغيرة داعمة.", "Keep the same trigger and add a small supporting habit."], ["ابدأ بتسجيل أول عادة.", "Start by logging your first habit."], ["نسخة دقيقتين من أضعف عادة.", "A two-minute version of your weakest habit."], ["إضافة عادات جديدة قبل ما تثبت الضعيفة.", "Adding new habits before the weak one is stable."], ["نفس محفز أقوى عادة.", "The same trigger as your strongest habit."], ["> للمراجعة الأعمق مع مقارنة الفترات أضف مفتاح الذكاء الاصطناعي.", "> For a deeper review with period comparisons, add your AI key."], ["النسخة الدنيا في وقتها المعتاد.", "the minimum version at its usual time."], ["- سجّل عاداتك اليوم فور تنفيذها لتتحسن دقة التحليل.", "- Log your habits today right after doing them to improve the analysis accuracy."], ["- ⚠️ هذا تحليل إحصائي على بياناتك المسجلة (الارتباط ليس سببية)، وليس بديلًا عن مختص عند الحاجة.", "- ⚠️ This is a statistical analysis of your logged data (correlation is not causation); it isn’t a substitute for a professional when needed."], ["- أضف عاداتك أولًا لأبني الجدول.", "- Add your habits first so I can build the schedule."], ["🍅 جلسة تركيز 2×25 دقيقة", "🍅 Focus session 2×25 min"], ["📝 مراجعة اليوم وتجهيز بكرة", "📝 Daily review and prep for tomorrow"], ["**قواعد الجدول:** العادات الأساسية أولًا، وفاصل 5 دقائق بعد كل جلسة، وفي يوم الزحمة نفّذ النسخة الدنيا بس.", "**Schedule rules:** core habits first, a 5-minute break after each session, and on a busy day do only the minimum version."], ["- **الجاذبية والمكافأة:** اربطها بشيء تحبه، واحتفل فورًا بعد التنفيذ (✓ وجملة تشجيع).", "- **Make it attractive and rewarding:** Pair it with something you enjoy and celebrate right after (a ✓ and an encouraging sentence)."], ["- **تصميم البيئة:** جهّز مستلزماتها من الليلة السابقة وخلّيها قدام عينك، وشيل أي مشتت.", "- **Environment design:** Prepare what you need the night before, keep it in sight, and remove any distraction."], ["بعد قهوة الصباح أو صلاة ثابتة", "after your morning coffee or a fixed prayer"], ["- **1️⃣ المحفز:** حدّد امتى وفين ومع مين وبتحس بإيه قبلها. سجّل 3 مرات حصلت فيها.", "- **1️⃣ Trigger:** Identify when, where, with whom, and what you feel beforehand. Log 3 times it happened."], ["- **2️⃣ البديل الفوري:** نفس الإحساس بسلوك تاني: ماء بارد، مشي 5 دقائق، مضغ لبان، تنفس عميق.", "- **2️⃣ Instant replacement:** Get the same feeling from another behavior: cold water, a 5-minute walk, chewing gum, deep breathing."], ["- **3️⃣ موجة الرغبة:** بتوصل قمتها وتنزل خلال حوالي 10 دقائق. أجّل 10 دقائق وراقب بدون تنفيذ.", "- **3️⃣ Craving wave:** It peaks and fades within about 10 minutes. Delay 10 minutes and observe without acting."], ["- **4️⃣ زوّد الاحتكاك:** شيل المثير من متناولك (تطبيق/علبة/حلويات) وخلّي البديل قدام عينك.", "- **4️⃣ Add friction:** Remove the trigger from your reach (app, pack, sweets) and keep the replacement in sight."], ["- **5️⃣ خطة الانتكاسة:** «لو وقعت، أسجّل السبب وأرجع في نفس اليوم». زلّة واحدة مش فشل، والمهم ما تتكررش مرتين.", "- **5️⃣ Relapse plan:** “If I slip, I log the reason and get back on track the same day.” One slip isn’t failure; what matters is not repeating it twice."], ["- **6️⃣ القياس:** سجّل «امتنعت/وقعت» يوميًا، ومقياسك أيام الامتناع.", "- **6️⃣ Measure:** Log “abstained / slipped” daily; your metric is days abstained."], ["⚠️ لو العادة إدمان أو مؤذية جدًا فاستعن بمختص، وده مش ضعف.", "⚠️ If the habit is an addiction or very harmful, seek a professional — that’s not weakness."], ["- **قاعدة الأولوية:** أساسية ← مهمة ← داعمة ← اختيارية. اللي ما بتتنفذش 3 أسابيع حوّلها اختيارية أو أرشفها.", "- **Priority rule:** core → important → supporting → optional. Whatever isn’t done for 3 weeks, make optional or archive."], ["- **خفّف بدل ما تلغي:** النسخة الدنيا أو 3 مرات أسبوعيًا أفضل من الصفر.", "- **Reduce instead of cancelling:** the minimum version or 3 times a week beats zero."], ["- **عادة واحدة جديدة كل مرة** وبس بعد ثبات اللي قبلها أسبوعين.", "- **One new habit at a time**, only after the previous one has held for two weeks."], ["- **1️⃣ بدون جلد للذات:** التعثر معلومة مش حكم عليك.", "- **1️⃣ No self-blame:** A slip is information, not a verdict on you."], ["- **3️⃣ ارجع بأدنى نسخة اليوم:** حتى دقيقتين. لا تفوّت مرتين.", "- **3️⃣ Come back today with the minimum version:** even two minutes. Never miss twice."], ["- **4️⃣ أصلح المحفز أو البيئة** بدل ما تعتمد على الإرادة.", "- **4️⃣ Fix the trigger or the environment** instead of relying on willpower."], ["- **5️⃣ جرّب أسبوعًا واحدًا** وقيّم النتيجة.", "- **5️⃣ Try it for just one week** and evaluate the result."], ["شرب الماء", "Drinking water"], ["النوم المبكر", "Early sleep"], ["الاستيقاظ المبكر", "Waking early"], ["ورد القرآن", "Daily Quran portion"], ["أكل صحي", "Healthy eating"], ["عادة جديدة", "New habit"], ["قراءة", "Reading"], ["تمرين", "Exercise"], ["تأمل", "Meditation"], ["كتابة", "Writing"], ["برمجة", "Coding"], ["دراسة", "Studying"], ["ادخار", "Saving"], ["أقرأ القرآن", "I read the Quran"], ["أشرب ماء", "I drink water"], ["آكل صحي", "I eat healthy"], ["أقرأ", "I read"], ["أتمرن", "I exercise"], ["أنام", "I go to bed"], ["أستيقظ", "I wake up"], ["أتأمل", "I meditate"], ["أكتب", "I write"], ["أبرمج", "I code"], ["أذاكر", "I study"], ["أدّخر", "I save"], ["أنفّذ", "I do it"], ["الجيم أو البيت", "the gym or home"], ["غرفة النوم", "the bedroom"], ["مكان هادئ", "a quiet place"], ["مكان ثابت", "a fixed place"], ["تطبيق البنك", "the banking app"], ["المطبخ", "the kitchen"], ["المكتب", "the office"], ["شخص يعتني بجسمه", "someone who takes care of their body"], ["شخص ينام جيدًا", "someone who sleeps well"], ["شخص صباحي", "a morning person"], ["شخص هادئ", "a calm person"], ["شخص منضبط", "a disciplined person"], ["شخص صحي", "a healthy person"], ["صاحب ورد", "someone with a daily Quran portion"], ["متعلم دائم", "a lifelong learner"], ["قارئ", "a reader"], ["رياضي", "an athlete"], ["كاتب", "a writer"], ["مبرمج", "a programmer"], ["مدّخر", "a saver"], ["5 دقائق حركة", "5 minutes of movement"], ["10 تمارين ضغط", "10 push-ups"], ["كوب بعد الاستيقاظ", "a glass after waking"], ["كوب واحد", "one glass"], ["8 أكواب", "8 glasses"], ["10 أكواب", "10 glasses"], ["إطفاء الشاشات 10 دقائق قبل النوم", "screens off 10 minutes before bed"], ["إطفاء الشاشة فقط", "just turning the screen off"], ["النوم قبل 10:30", "sleep before 10:30"], ["النوم قبل 11", "sleep before 11"], ["الاستيقاظ ولو 10 دقائق أبكر", "waking even 10 minutes earlier"], ["الاستيقاظ 10 دقائق أبكر", "waking 10 minutes earlier"], ["الاستيقاظ 6:00", "waking at 6:00"], ["الاستيقاظ 5:30", "waking at 5:30"], ["دقيقة تنفس", "one minute of breathing"], ["3 أنفاس عميقة", "3 deep breaths"], ["10 دقائق كود", "10 minutes of code"], ["سطر كود واحد", "one line of code"], ["10 دقائق مذاكرة", "10 minutes of studying"], ["فتح الكتاب 5 دقائق", "opening the book for 5 minutes"], ["تحويل مبلغ صغير", "transferring a small amount"], ["نسبة ثابتة من الدخل", "a fixed share of income"], ["ضعف النسبة", "double the share"], ["أي مبلغ صغير", "any small amount"], ["آية واحدة", "one verse"], ["وجبة صحية واحدة", "one healthy meal"], ["وجبتان صحيتان", "two healthy meals"], ["3 وجبات صحية", "3 healthy meals"], ["حبة فاكهة", "one piece of fruit"], ["صفحة واحدة", "one page"], ["10 صفحات", "10 pages"], ["30 صفحة", "30 pages"], ["3 صفحات", "3 pages"], ["جملة واحدة", "one sentence"], ["أقل نسخة ممكنة", "the smallest possible version"], ["ساعتان", "two hours"], ["دقيقتان", "two minutes"], ["45 دقيقة", "45 minutes"], ["30 دقيقة", "30 minutes"], ["60 دقيقة", "60 minutes"], ["20 دقيقة", "20 minutes"], ["10 دقائق", "10 minutes"], ["يبدأ التتبع اليومي (امتنعت/وقعت) ويقيس أيام الامتناع", "Starts daily tracking (abstained / slipped) and measures days abstained"], ["أنفّذ البديل الفوري", "I do the instant replacement"], ["عند ظهور الرغبة", "When the craving appears"], ["تأجيل 10 دقائق", "Delay 10 minutes"], ["يوم كامل بدون", "A full day without"], ["أسبوع كامل", "A full week"], ["بديل فوري", "Instant replacement"], ["قالب جاهز", "Ready template"], ["أي مكان", "Anywhere"], ["ترك عادة سيئة", "Quit a bad habit"], ["(خطة بناء)", "(build plan)"], ["نسخة صغيرة مربوطة بمرساة قوية", "A tiny version tied to a strong anchor"], ["قالب علمي", "Science-based template"], ["بناء هوية: ", "Identity building: "], ["جلسة تركيز 25 دقيقة", "Focus session 25 min"], ["أهم كتلة عمق في يومك", "The most important deep-work block of your day"], ["استعادة الزخم بأقل مقاومة", "Regain momentum with the least resistance"], ["آخر 30 يومًا", "Last 30 days"]], "RX": [["### 🔬 تحليل «(.+?)»", "g", "### 🔬 Analysis: “$1”"], ["- \\*\\*(.+?)\\*\\*: رسوخها \\*\\*(\\d+)\\/100\\*\\* \\((.+?)\\)، والتزامك آخر 30 يومًا \\*\\*(\\d+)%\\*\\*(.*?)، وسلسلتك الحالية (\\d+) يوم \\(أفضل سلسلة (\\d+)\\)\\.", "g", "- **$1**: strength **$2/100** ($3), your 30-day adherence is **$4%**$5, current streak $6 days (best streak $7)."], ["أداؤك العام آخر 30 يومًا \\*\\*(\\d+)%\\*\\*(.*?)، وآخر 7 أيام \\*\\*(\\d+)%\\*\\*\\. ", "g", "Your overall performance over the last 30 days is **$1%**$2, and over the last 7 days **$3%**. "], ["أقوى عادة: «([^»]*)» \\((\\d+)%\\)", "g", "Strongest habit: “$1” ($2%)"], ["، وأضعفها «([^»]*)» \\((\\d+)%\\)\\.", "g", ", and the weakest is “$1” ($2%)."], [" ▲ \\+(\\d+) نقطة عن الفترة السابقة", "g", " ▲ +$1 pts vs the previous period"], [" ▼ (-?\\d+) نقطة عن الفترة السابقة", "g", " ▼ $1 pts vs the previous period"], ["- \\*\\*الأيام:\\*\\* أقوى يوم \\*\\*(.+?)\\*\\* \\((\\d+)%\\) وأضعف يوم \\*\\*(.+?)\\*\\* \\((\\d+)%\\) — الفارق (\\d+) نقطة، فخفّف حمل اليوم الضعيف أو انقل العادة منه\\.", "g", "- **Days:** strongest day **$1** ($2%), weakest day **$3** ($4%) — a gap of $5 points, so lighten the load on the weak day or move the habit away from it."], ["- أقوى يوم \\*\\*(.+?)\\*\\* \\((\\d+)%\\) وأضعف يوم \\*\\*(.+?)\\*\\* \\((\\d+)%\\)\\.", "g", "- Strongest day **$1** ($2%) and weakest day **$3** ($4%)."], ["يوم \\*\\*(.+?)\\*\\*: متوسط التزامك فيه \\*\\*(\\d+)%\\*\\* مقابل \\*\\*(\\d+)%\\*\\* لباقي الأسبوع", "g", "**$1**: your average adherence is **$2%** versus **$3%** for the rest of the week"], ["- \\*\\*الوقت:\\*\\* تنجح غالبًا وقت \\*\\*(.+?)\\*\\* — ثبّت محفزها هناك\\.", "g", "- **Time:** you usually succeed at **$1** — anchor its trigger there."], ["- \\*\\*أسباب التعثر المسجلة:\\*\\* (.+?)\\. العلاج: (.+?)\\.", "g", "- **Logged slip reasons:** $1. Fix: $2."], ["- \\*\\*ما ينجحها معك:\\*\\* (.+?) — كرّر هذه الشروط عمدًا\\.", "g", "- **What works for you:** $1 — repeat these conditions on purpose."], ["- \\*\\*النوم:\\*\\* تنفّذها بمتوسط نوم ([\\d.]+) ساعة وتفوّتها عند ([\\d.]+) ساعة", "g", "- **Sleep:** you do it at an average of $1 h of sleep and miss it at $2 h"], ["تصل لـ«قوية» \\(75\\) بعد ~(\\d+) يوم و", "g", "reach “Strong” (75) in ~$1 days and "], ["- «(.+?)» تكرر \\*\\*(\\d+)\\*\\* مرة \\((\\d+)% من الأسباب المسجلة\\): (.+?)\\.", "g", "- “$1” occurred **$2** times ($3% of logged reasons): $4."], ["- \\*\\*النوم عامل مشترك:\\*\\* في (\\d+) عادات تنجح في أيام نومك فيها أطول \\((.+?)\\)", "g", "- **Sleep is a shared factor:** $1 habits succeed on days when you sleep longer ($2)"], ["- عندك \\*\\*(\\d+)\\*\\* عادة نشطة، ومتوسط التزامك (\\d+)%\\.", "g", "- You have **$1** active habits, and your average adherence is $2%."], ["- «(.+?)» التزامها (\\d+)% بعد (\\d+) يوم قياس: خفّفها لنسخة دقيقتين أو أجّلها حتى تثبت الأقوى\\.", "g", "- “$1” has $2% adherence after $3 measured days: reduce it to a two-minute version or postpone it until the stronger ones are stable."], ["- \\*\\*ابدأ بـ«(.+?)»\\*\\* لأنها أضعف حلقة وتحسينها يرفع المتوسط أكثر\\.", "g", "- **Start with “$1”** because it’s the weakest link and improving it raises your average the most."], ["- \\*\\*استثمر قوة «(.+?)»\\*\\*: اربط بها عادة ضعيفة \\(بعد (.+?) أفعل…\\)\\.", "g", "- **Leverage the strength of “$1”**: attach a weak habit to it (after $2, I do…)."], ["- اعمل اليوم خطوة واحدة فقط على «(.+?)»: ", "g", "- Do just one step today on “$1”: "], ["نفّذها في وقتها الأقوى وسجّل جودتها\\.", "g", "do it at its strongest time and log its quality."], ["- ابدأ اليوم بأضعف عادة «(.+?)» بنسخة دقيقتين، ثم سجّلها فورًا\\.", "g", "- Start today with your weakest habit “$1” using a two-minute version, then log it right away."], ["> ℹ️ بياناتك لسه قليلة \\((\\d+) يومًا مسجّلًا\\)\\. كل ما سجّلت أكتر بقت نصائحي أدق\\.", "g", "> ℹ️ You don’t have much data yet ($1 days logged). The more you log, the sharper my advice gets."], ["- بيانات قليلة \\((\\d+) يومًا\\)\\. سجّل 7 أيام على الأقل لتحليل موثوق\\.", "g", "- Not much data ($1 days). Log at least 7 days for a reliable analysis."], ["- أيام مسجلة: \\*\\*(\\d+)\\*\\*", "g", "- Days logged: **$1**"], ["- الأضعف حاليًا: «(.+?)» \\((\\d+)%\\)", "g", "- Weakest right now: “$1” ($2%)"], ["- الأقوى: «(.+?)» \\((\\d+)%\\) — استخدمها مرساة لعادة جديدة", "g", "- Strongest: “$1” ($2%) — use it as an anchor for a new habit"], ["- كل تنفيذ بيضيف \\*\\*\\+1\\.5\\*\\* لهويتك وكل يوم فوات بينقص \\*\\*0\\.5\\*\\*\\.", "g", "- Each completion adds **+1.5** to your identity and each missed day subtracts **0.5**."], ["### 🧬 «(.+?)» — (\\d+)\\/100 \\((.+?)\\)", "g", "### 🧬 “$1” — $2/100 ($3)"], ["عاداتها المرتبطة (\\d+)، وأقواها «(.+?)» \\((\\d+)\\)\\.", "g", "linked habits: $1, strongest is “$2” ($3)."], ["«(.+?)» \\((\\d+)\\) تسحب الهوية للأسفل\\.", "g", "“$1” ($2) is pulling the identity down."], ["صغّر «(.+?)» لنسخة دقيقتين لأسبوع\\.", "g", "Shrink “$1” to a two-minute version for a week."], ["«(.+?)» رسوخها (\\d+)\\.", "g", "“$1” strength $2."], ["ارفع رسوخ «(.+?)» 5 نقاط \\(4 أيام تنفيذ تقريبًا\\)\\.", "g", "Raise the strength of “$1” by 5 points (about 4 days of completion)."], ["\\*\\*من بياناتك:\\*\\* عندك (\\d+) عادة ترك", "g", "**From your data:** you have $1 quit habit(s)"], ["، وأكتر سبب وقوع: «(.+?)» \\((\\d+) مرات\\)\\.", "g", ", and your most common slip reason: “$1” ($2 times)."], ["\\*\\*من بياناتك:\\*\\* الأضعف «(.+?)» \\((\\d+)%\\)(?:، سلسلتها (\\d+))?\\.", "g", "**From your data:** weakest is “$1” ($2%), streak $3."], ["- \\*\\*2️⃣ اعرف السبب:\\*\\* سجّله بصراحة \\(أكتر سبب عندك: «(.+?)»\\)\\.", "g", "- **2️⃣ Know the cause:** log it honestly (your most common reason: “$1”)."], ["- \\*\\*2️⃣ اعرف السبب:\\*\\* سجّله بصراحة", "g", "- **2️⃣ Know the cause:** log it honestly"], ["### 🏗️ خطة بناء «(.+?)»", "g", "### 🏗️ Plan to build “$1”"], ["- \\*\\*الهوية:\\*\\* «أنا (.+?)»\\. كل تنفيذ صغير تصويت لهذه الهوية\\.", "g", "- **Identity:** “I am $1.” Every small completion is a vote for this identity."], ["- \\*\\*المحفز:\\*\\* (.+?) ← في (.+?) ← (.+?)\\.$", "g", "- **Trigger:** $1 → at $2 → $3."], ["- \\*\\*النسخة الصغيرة \\(أقل من دقيقتين\\):\\*\\* (.+?)\\. الطبيعي: (.+?)\\. المثالي: (.+?)\\.", "g", "- **Tiny version (under 2 minutes):** $1. Normal: $2. Ideal: $3."], ["- \\*\\*خطة المعوقات:\\*\\* لو زحمة أو تعبان ← أنفّذ «(.+?)» بس\\. لا أفوّت مرتين\\.", "g", "- **Obstacle plan:** If I’m busy or tired → I do just “$1”. Never miss twice."], ["- \\*\\*8 أسابيع:\\*\\* أسبوعان بالنسخة الصغيرة ← أسبوعان بالطبيعية ← ثم رفع تدريجي\\. تكوين العادة بيختلف من شخص لآخر \\(متوسط تقريبي (\\d+) يومًا\\)\\.", "g", "- **8 weeks:** two weeks on the tiny version → two weeks on the normal version → then a gradual increase. Habit formation varies from person to person (rough average: $1 days)."], ["\\*\\*الأداء العام:\\*\\*", "g", "**Overall:**"], ["🧠 ذاكرة المدرب \\((\\d+)\\)", "g", "🧠 Coach memory ($1)"], ["⏳ باقي (\\d+) أيام للقياس", "g", "⏳ $1 days left to measure"], ["التزام (\\d+)% ← (\\d+)% (.*)", "g", "Adherence $1% → $2% $3"], ["✅ تم التطبيق من (.+)", "g", "✅ Applied from $1"], ["✅ طُبّق من (.+)", "g", "✅ Applied from $1"], ["^(?:التكرار): ", "g", "Frequency: "], ["مفتاح الذكاء الاصطناعي", "g", "AI key"], ["^بعد «(.+?)»$", "g", "After “$1”"], ["خفّف «(.+?)» لـ3 مرات أسبوعيًا", "g", "Reduce “$1” to 3 times a week"], ["التزامها (\\d+)% في آخر 30 يومًا", "g", "Its adherence is $1% over the last 30 days"], ["أسبوع بالنسخة الدنيا: «(.+?)»", "g", "A week on the minimum version: “$1”"]], "KL": {"الاسم": "Name", "الأيقونة": "Icon", "الطوارئ": "Emergency", "الاحتكاك": "Friction", "البيئة": "Environment", "السبب": "Reason", "الأدنى": "Minimum", "الطبيعي": "Normal", "المثالي": "Ideal", "النقاط": "Points", "المحفز": "Trigger", "المكان": "Place", "الفعل": "Action", "الأولوية": "Priority"}, "GEN": [["([a-z])\\.\\.(\\s|$)", "g", "$1.$2"], ["(\\d+) يومًا", "g", "$1 days"], ["(\\d+) يوم(?![\\u0600-\\u06FF])", "g", "$1 days"], ["\\((\\d+) مرة\\)", "g", "($1 times)"], ["\\((\\d+) مرات\\)", "g", "($1 times)"], ["\\((\\d+) تنفيذ\\)", "g", "($1 completions)"], ["«([^»]*)»", "g", "“$1”"]], "CHIPS": [["حلّل أدائي بالكامل", "Analyze my full performance"], ["أفضل وأسوأ وقت عندي وليه؟", "What are my best and worst times, and why?"], ["إزاي أترك عادة سيئة؟", "How do I quit a bad habit?"], ["اعمل لي خطة الأسبوع", "Make me a plan for the week"], ["أي عادة أبسّطها أو أحذفها؟", "Which habit should I simplify or drop?"], ["اعمل لي جدول يوم بالساعة", "Make me an hourly schedule for my day"], ["حلّل هوياتي: عملت وبنيت وفشلت فين؟", "Analyze my identity: what I did, built, and where I failed"], ["راجع أسبوعي: ابدأ/أوقف/استمر", "Review my week: start, stop, continue"], ["ابنِ لي عادة جديدة خطوة بخطوة", "Build me a new habit step by step"], ["عادة القراءة اليومية", "A daily reading habit"], ["عادة التمرين", "An exercise habit"], ["عادة الاستيقاظ المبكر", "An early waking habit"], ["عادة شرب الماء", "A water drinking habit"], ["اربط عادة جديدة بعادة قوية عندي", "Link a new habit to one of my strong habits"], ["عادتي بتتعثر، شخّص المرحلة", "My habit keeps slipping, diagnose the stage"]]};
const DS={"P": [["مدرب البناء", "Coach de construcción"], ["مدرب الترك", "Coach para dejar hábitos"], ["مدرب الهوية", "Coach de identidad"], ["المحلل", "Analista"], ["المخطط", "Planificador"], ["المراجع", "Revisor"], ["يفكر…", "está pensando…"], ["جارٍ التفكير…", "Pensando…"], ["⚠️ تعذّر الاتصال بالذكاء الاصطناعي", "⚠️ No se pudo conectar con el proveedor de IA"], ["رد المدرب المحلي:", "Respuesta del coach local:"], ["المفتاح غير صالح أو ملغي؛ اعمل مفتاحًا جديدًا من aistudio.google.com/apikey (يبدأ بـ AIza).", "La clave no es válida o fue revocada; crea una nueva en aistudio.google.com/apikey (empieza por AIza)."], ["المفتاح مرفوض أو الخدمة غير متاحة في بلدك.", "La clave fue rechazada o el servicio no está disponible en tu país."], ["وصلت لحد الاستخدام؛ جرّب بعد قليل.", "Alcanzaste el límite de uso; inténtalo de nuevo en unos minutos."], ["لا يوجد اتصال بخادم المزوّد (إنترنت ضعيف أو محجوب، أو الملف مفتوح من مجلد التنزيلات؛ جرّبه من الرابط على GitHub).", "No se puede conectar con el servidor del proveedor (internet débil o bloqueado, o el archivo se abrió desde la carpeta Descargas; pruébalo desde el enlace de GitHub)."], ["للمدرب الذكي (محادثة حرة وتوصيات مخصصة) أضف مفتاح الذكاء الاصطناعي من الإعدادات.", "Para el coach inteligente (chat libre y recomendaciones personalizadas), añade tu clave de IA en Ajustes."], ["اسمح بصلاحية الذكاء الاصطناعي.", "Permite el acceso a la IA."], ["✅ تحسّن", "✅ Mejoró"], ["❌ تراجع", "❌ Empeoró"], ["⚖️ بدون تغيير يُذكر", "⚖️ Sin cambios notables"], ["ثقة منخفضة (بيانات قليلة)", "Confianza baja (pocos datos)"], ["ثقة عالية", "Confianza alta"], ["ثقة متوسطة", "Confianza media"], [" ≈ ثابت عن الفترة السابقة", " ≈ estable respecto al periodo anterior"], ["### 🎯 الإجابة المباشرة", "### 🎯 Respuesta directa"], ["### 📊 الصورة الكاملة", "### 📊 Panorama completo"], ["### 🗓️ نمط الأسبوع", "### 🗓️ Patrón semanal"], ["### ✅ خلاصة وخطوة لـ24 ساعة", "### ✅ Resumen y paso para 24 horas"], ["### 🧠 الأسباب الجذرية", "### 🧠 Causas de fondo"], ["### ⚖️ الأولويات والحمل", "### ⚖️ Prioridades y carga"], ["### 📈 التوقعات", "### 📈 Proyecciones"], ["## 🧩 خطة جاهزة تناسب طلبك", "## 🧩 Un plan listo para tu petición"], ["### 🚫 خطة ترك عادة سيئة", "### 🚫 Plan para dejar un mal hábito"], ["### 🗓️ جدول يومك المقترح", "### 🗓️ Horario diario sugerido"], ["### 📊 قراءة سريعة لأدائك", "### 📊 Lectura rápida de tu rendimiento"], ["### 🧭 نظرة سريعة", "### 🧭 Vistazo rápido"], ["### 🧬 مدرب الهوية", "### 🧬 Coach de identidad"], ["### 🔁 مراجعة سريعة", "### 🔁 Revisión rápida"], ["### ✂️ تبسيط الحمل", "### ✂️ Cómo aligerar tu carga"], ["### 🔄 بروتوكول العودة بعد التعثر", "### 🔄 Protocolo para volver tras un tropiezo"], ["**الأرقام:**", "**Números:**"], ["**الأيام:**", "**Días:**"], ["**الوقت:**", "**Hora:**"], ["**الجودة:**", "**Calidad:**"], ["**التوقع:**", "**Proyección:**"], ["**الخطوة القادمة:**", "**Siguiente paso:**"], ["**الأداء العام:**", "**En general:**"], ["**الهويات:**", "**Identidades:**"], ["**ما فعلت:**", "**Lo que hiciste:**"], ["**ما بنيت:**", "**Lo que construiste:**"], ["**لماذا تعثرت:**", "**Por qué tropezaste:**"], ["**خطوة التطوير:**", "**Paso de crecimiento:**"], ["**الانتصار:**", "**Victoria:**"], ["**العقبة:**", "**Obstáculo:**"], ["**ابدأ:**", "**Empezar:**"], ["**أوقف:**", "**Parar:**"], ["**استمر:**", "**Continuar:**"], ["**هدف الأسبوع:**", "**Meta de la semana:**"], ["متوسط جودة التنفيذ", "calidad media de ejecución"], [" وصعوبة ", " y dificultad "], [" — الصعوبة مرتفعة فاخفض النسخة الطبيعية.", " — la dificultad es alta, así que baja la versión normal."], [" — الجودة منخفضة فاجعل الهدف أصغر وأكثر ثباتًا.", " — la calidad es baja, así que haz la meta más pequeña y más constante."], ["رسوخ", "arraigo"], ["التزام 30 يومًا", "cumplimiento de 30 días"], ["آخر 7 أيام", "últimos 7 días"], ["عمر العادة", "antigüedad del hábito"], ["التزام", "cumplimiento"], ["سلسلة", "racha"], ["أيام مسجلة", "días registrados"], ["بمعدل التزامك الحالي ", "Con tu cumplimiento actual "], ["وصلت لـ«قوية» و", "ya alcanzaste “Fuerte” y "], ["«راسخة» (90) بعد ~", "“Sólida” (90) en ~"], ["راسخة بالفعل، حافظ على المحفز.", "Ya es sólida: mantén el disparador."], ["— بمعدلك الحالي الرسوخ لا يرتفع فعليًا (تحتاج التزامًا فوق 25%+ ليتراكم)؛ ارفع التزامك أولًا.", "— con tu ritmo actual el arraigo no sube de verdad (necesitas un cumplimiento superior al 25 % para que se acumule); sube primero tu cumplimiento."], ["أوقات تنفيذك المسجّلة: ", "Tus horas de ejecución registradas: "], ["لا توجد أوقات مسجّلة كافية بعد (سجّل وقت التنفيذ لتتضح الصورة).", "Aún no hay suficientes horas registradas (anota la hora de ejecución para ver el panorama)."], ["الأضعف في هذا اليوم: ", "Más débil este día: "], [" — والأقوى: ", " — y más fuerte: "], [" — يوم أضعف من المعتاد.", " — un día más flojo de lo habitual."], [" — يوم أقوى من المعتاد.", " — un día más fuerte de lo habitual."], [" — قريب من معدلك.", " — cerca de tu promedio."], [" وهي ", " y es "], ["في تحسن", "mejorando"], ["في تراجع", "en descenso"], ["ثابتة", "estable"], ["تتكوّن", "En formación"], ["ضعيفة", "Débil"], ["قوية", "Fuerte"], ["راسخة", "Sólida"], [" — قلة النوم ترتبط بفوات العادة (ارتباط وليس سببية مؤكدة).", " — dormir menos se asocia con saltarse el hábito (correlación, no causalidad comprobada)."], [" — لا يظهر النوم عاملًا مانعًا هنا.", " — el sueño no parece ser un obstáculo aquí."], [" — لا فارق ملحوظ.", " — sin diferencia notable."], [" — كرّر هذه الشروط عمدًا.", " — repite estas condiciones a propósito."], ["نفّذ **النسخة الدنيا", "Haz la **versión mínima"], ["** لمدة 7 أيام فقط", "** durante solo 7 días"], ["حدّد محفزًا ثابتًا بصيغة «عندما…في…سأفعل…»", "Fija un disparador concreto con la forma “Cuando… en… haré…”"], ["أسبوعك الأخير أضعف من السابق — راجع ما تغيّر في جدولك", "Tu última semana fue más floja que la anterior: revisa qué cambió en tu horario"], ["ارفع النسخة تدريجيًا أو اربط بها عادة جديدة", "Sube la versión poco a poco o engancha a este un hábito nuevo"], ["اربطها بمحفز ثابت وفعّل تذكيرًا قبل الوقت بـ10 دقائق", "Asócialo a un disparador fijo y pon un recordatorio 10 minutos antes"], ["صغّرها لنسخة دقيقتين وابدأ بها فقط", "Redúcelo a una versión de dos minutos y limítate a empezar con eso"], ["انقلها لوقت طاقتك الأعلى أو جهّز نسخة طوارئ", "Pásalo a tu hora de más energía o prepara una versión de emergencia"], ["انقلها لوقت طاقتك الأعلى", "Pásalo a tu hora de más energía"], ["ضع الهاتف خارج الغرفة أثناءها", "Deja el teléfono fuera de la habitación mientras lo haces"], ["ثبّت موعد النوم أولًا فهو أساس بقية العادات", "Fija primero tu hora de dormir: es la base de tus otros hábitos"], ["غيّر وقتها لفترة أهدأ", "Cambia su horario a un momento más tranquilo"], ["جهّز نسخة طوارئ من دقيقة", "Prepara una versión de emergencia de un minuto"], ["جرّب النسخة الدنيا أسبوعًا وراقب الفرق", "Prueba la versión mínima durante una semana y observa la diferencia"], ["نسيان", "Olvido"], ["كسل", "Pereza"], ["إرهاق", "Agotamiento"], ["تعب", "Cansancio"], ["موبايل", "Móvil"], ["طارئ", "Emergencia"], ["ضغط", "Estrés"], ["- لا توجد أسباب فشل مسجّلة كفاية. سجّل «لماذا لم أنفّذ؟» عند كل فوات لأعطيك تشخيصًا أدق.", "- No hay suficientes motivos de tropiezo registrados. Anota “¿Por qué no lo hice?” cada vez que falles para que pueda diagnosticar con más precisión."], ["— ثبّت موعد النوم قبل أي إضافة أخرى.", "— fija tu hora de dormir antes de añadir cualquier otra cosa."], ["- لا توجد عادة بالغة الضعف؛ المشكلة غالبًا في التوقيت وليس في الحمل.", "- Ningún hábito es extremadamente débil; el problema suele ser el momento, no la carga."], ["تحتاج رفع الالتزام ليتراكم الرسوخ", "necesita más cumplimiento para que el arraigo se acumule"], ["جرّب: **ابنِ لي عادة القراءة**، أو **إزاي أترك عادة سيئة؟**، أو **اعمل لي جدول يوم بالساعة**.", "Prueba: **Constrúyeme el hábito de leer**, o **¿Cómo dejo un mal hábito?**, o **Hazme un horario por horas para mi día**."], ["- لسه ما اخترتش هوية. افتح «العادات» ← أضف هوية، واربط بها عاداتك.", "- Aún no has elegido una identidad. Abre “Hábitos” → añade una identidad y vincula tus hábitos a ella."], ["- أمثلة: «أنا شخص منضبط صحيًا»، «أنا قارئ»، «أنا شخص يحفظ وعده لنفسه».", "- Ejemplos: “Soy alguien disciplinado con su salud”, “Soy lector”, “Soy alguien que cumple las promesas que se hace”."], ["هوية راسخة.", "Una identidad sólida."], ["هوية قوية وتتثبّت.", "Una identidad fuerte que se está afianzando."], ["تتكوّن، التكرار هو المفتاح.", "En formación: la repetición es la clave."], ["في بدايتها، كل تنفيذ يحسب.", "Recién empieza: cada ejecución cuenta."], ["لا توجد عادة ضعيفة جدًا، التعثر غالبًا في اليوم الفائت.", "Ningún hábito es muy débil; los tropiezos se dan sobre todo en los días fallidos."], ["لا عادات مرتبطة بها بعد.", "Aún no hay hábitos vinculados."], ["ثبّت المحفز نفسه وأضف عادة صغيرة داعمة.", "Mantén el mismo disparador y añade un pequeño hábito de apoyo."], ["ابدأ بتسجيل أول عادة.", "Empieza registrando tu primer hábito."], ["نسخة دقيقتين من أضعف عادة.", "Una versión de dos minutos de tu hábito más débil."], ["إضافة عادات جديدة قبل ما تثبت الضعيفة.", "Añadir hábitos nuevos antes de que el débil esté estable."], ["نفس محفز أقوى عادة.", "El mismo disparador que tu hábito más fuerte."], ["> للمراجعة الأعمق مع مقارنة الفترات أضف مفتاح الذكاء الاصطناعي.", "> Para una revisión más profunda con comparación de periodos, añade tu clave de IA."], ["النسخة الدنيا في وقتها المعتاد.", "la versión mínima a su hora habitual."], ["- سجّل عاداتك اليوم فور تنفيذها لتتحسن دقة التحليل.", "- Registra tus hábitos hoy justo después de hacerlos para mejorar la precisión del análisis."], ["- ⚠️ هذا تحليل إحصائي على بياناتك المسجلة (الارتباط ليس سببية)، وليس بديلًا عن مختص عند الحاجة.", "- ⚠️ Este es un análisis estadístico de tus datos registrados (correlación no es causalidad); no sustituye a un profesional cuando hace falta."], ["- أضف عاداتك أولًا لأبني الجدول.", "- Añade primero tus hábitos para que pueda armar el horario."], ["🍅 جلسة تركيز 2×25 دقيقة", "🍅 Sesión de enfoque 2×25 min"], ["📝 مراجعة اليوم وتجهيز بكرة", "📝 Revisión del día y preparación para mañana"], ["**قواعد الجدول:** العادات الأساسية أولًا، وفاصل 5 دقائق بعد كل جلسة، وفي يوم الزحمة نفّذ النسخة الدنيا بس.", "**Reglas del horario:** primero los hábitos esenciales, 5 minutos de descanso tras cada sesión y, en un día cargado, haz solo la versión mínima."], ["- **الجاذبية والمكافأة:** اربطها بشيء تحبه، واحتفل فورًا بعد التنفيذ (✓ وجملة تشجيع).", "- **Hazlo atractivo y gratificante:** Combínalo con algo que disfrutes y celebra justo después (un ✓ y una frase de ánimo)."], ["- **تصميم البيئة:** جهّز مستلزماتها من الليلة السابقة وخلّيها قدام عينك، وشيل أي مشتت.", "- **Diseño del entorno:** Prepara lo que necesites la noche anterior, déjalo a la vista y elimina cualquier distracción."], ["بعد قهوة الصباح أو صلاة ثابتة", "después de tu café de la mañana o de una oración fija"], ["- **1️⃣ المحفز:** حدّد امتى وفين ومع مين وبتحس بإيه قبلها. سجّل 3 مرات حصلت فيها.", "- **1️⃣ Disparador:** Identifica cuándo, dónde, con quién y qué sientes antes. Anota 3 veces que ocurrió."], ["- **2️⃣ البديل الفوري:** نفس الإحساس بسلوك تاني: ماء بارد، مشي 5 دقائق، مضغ لبان، تنفس عميق.", "- **2️⃣ Sustituto inmediato:** Consigue la misma sensación con otra conducta: agua fría, una caminata de 5 minutos, masticar chicle, respiración profunda."], ["- **3️⃣ موجة الرغبة:** بتوصل قمتها وتنزل خلال حوالي 10 دقائق. أجّل 10 دقائق وراقب بدون تنفيذ.", "- **3️⃣ Ola de ansia:** Llega a su punto máximo y se apaga en unos 10 minutos. Espera 10 minutos y observa sin actuar."], ["- **4️⃣ زوّد الاحتكاك:** شيل المثير من متناولك (تطبيق/علبة/حلويات) وخلّي البديل قدام عينك.", "- **4️⃣ Añade fricción:** Aleja el disparador de tu alcance (app, cajetilla, dulces) y deja el sustituto a la vista."], ["- **5️⃣ خطة الانتكاسة:** «لو وقعت، أسجّل السبب وأرجع في نفس اليوم». زلّة واحدة مش فشل، والمهم ما تتكررش مرتين.", "- **5️⃣ Plan de recaída:** “Si tropiezo, anoto el motivo y retomo el mismo día.” Un tropiezo no es un fracaso; lo importante es no repetirlo dos veces seguidas."], ["- **6️⃣ القياس:** سجّل «امتنعت/وقعت» يوميًا، ومقياسك أيام الامتناع.", "- **6️⃣ Medición:** Anota “me abstuve / recaí” cada día; tu métrica son los días de abstinencia."], ["⚠️ لو العادة إدمان أو مؤذية جدًا فاستعن بمختص، وده مش ضعف.", "⚠️ Si el hábito es una adicción o es muy dañino, busca a un profesional: eso no es debilidad."], ["- **قاعدة الأولوية:** أساسية ← مهمة ← داعمة ← اختيارية. اللي ما بتتنفذش 3 أسابيع حوّلها اختيارية أو أرشفها.", "- **Regla de prioridad:** esencial → importante → de apoyo → opcional. Lo que no se cumpla en 3 semanas, pásalo a opcional o archívalo."], ["- **خفّف بدل ما تلغي:** النسخة الدنيا أو 3 مرات أسبوعيًا أفضل من الصفر.", "- **Reduce en vez de cancelar:** la versión mínima o 3 veces por semana es mejor que cero."], ["- **عادة واحدة جديدة كل مرة** وبس بعد ثبات اللي قبلها أسبوعين.", "- **Un hábito nuevo a la vez**, y solo cuando el anterior se haya mantenido durante dos semanas."], ["- **1️⃣ بدون جلد للذات:** التعثر معلومة مش حكم عليك.", "- **1️⃣ Sin culpa:** Un tropiezo es información, no un veredicto sobre ti."], ["- **3️⃣ ارجع بأدنى نسخة اليوم:** حتى دقيقتين. لا تفوّت مرتين.", "- **3️⃣ Vuelve hoy con la versión mínima:** aunque sean dos minutos. Nunca falles dos veces seguidas."], ["- **4️⃣ أصلح المحفز أو البيئة** بدل ما تعتمد على الإرادة.", "- **4️⃣ Arregla el disparador o el entorno** en lugar de depender de la fuerza de voluntad."], ["- **5️⃣ جرّب أسبوعًا واحدًا** وقيّم النتيجة.", "- **5️⃣ Pruébalo solo una semana** y evalúa el resultado."], ["شرب الماء", "Beber agua"], ["النوم المبكر", "Dormir temprano"], ["الاستيقاظ المبكر", "Despertar temprano"], ["ورد القرآن", "Porción diaria del Corán"], ["أكل صحي", "Alimentación saludable"], ["عادة جديدة", "Nuevo hábito"], ["قراءة", "Lectura"], ["تمرين", "Ejercicio"], ["تأمل", "Meditación"], ["كتابة", "Escritura"], ["برمجة", "Programación"], ["دراسة", "Estudio"], ["ادخار", "Ahorro"], ["أقرأ القرآن", "Leo el Corán"], ["أشرب ماء", "Bebo agua"], ["آكل صحي", "Como saludable"], ["أقرأ", "Leo"], ["أتمرن", "Hago ejercicio"], ["أنام", "Me acuesto"], ["أستيقظ", "Me despierto"], ["أتأمل", "Medito"], ["أكتب", "Escribo"], ["أبرمج", "Programo"], ["أذاكر", "Estudio"], ["أدّخر", "Ahorro"], ["أنفّذ", "Lo hago"], ["الجيم أو البيت", "el gimnasio o la casa"], ["غرفة النوم", "el dormitorio"], ["مكان هادئ", "un lugar tranquilo"], ["مكان ثابت", "un lugar fijo"], ["تطبيق البنك", "la app del banco"], ["المطبخ", "la cocina"], ["المكتب", "la oficina"], ["شخص يعتني بجسمه", "alguien que cuida su cuerpo"], ["شخص ينام جيدًا", "alguien que duerme bien"], ["شخص صباحي", "una persona madrugadora"], ["شخص هادئ", "una persona serena"], ["شخص منضبط", "una persona disciplinada"], ["شخص صحي", "una persona saludable"], ["صاحب ورد", "alguien con una porción diaria del Corán"], ["متعلم دائم", "un aprendiz de por vida"], ["قارئ", "un lector"], ["رياضي", "un deportista"], ["كاتب", "un escritor"], ["مبرمج", "un programador"], ["مدّخر", "un ahorrador"], ["5 دقائق حركة", "5 minutos de movimiento"], ["10 تمارين ضغط", "10 flexiones"], ["كوب بعد الاستيقاظ", "un vaso al despertar"], ["كوب واحد", "un vaso"], ["8 أكواب", "8 vasos"], ["10 أكواب", "10 vasos"], ["إطفاء الشاشات 10 دقائق قبل النوم", "pantallas apagadas 10 minutos antes de dormir"], ["إطفاء الشاشة فقط", "solo apagar la pantalla"], ["النوم قبل 10:30", "dormir antes de las 22:30"], ["النوم قبل 11", "dormir antes de las 23:00"], ["الاستيقاظ ولو 10 دقائق أبكر", "despertar aunque sea 10 minutos antes"], ["الاستيقاظ 10 دقائق أبكر", "despertar 10 minutos antes"], ["الاستيقاظ 6:00", "despertar a las 6:00"], ["الاستيقاظ 5:30", "despertar a las 5:30"], ["دقيقة تنفس", "un minuto de respiración"], ["3 أنفاس عميقة", "3 respiraciones profundas"], ["10 دقائق كود", "10 minutos de código"], ["سطر كود واحد", "una línea de código"], ["10 دقائق مذاكرة", "10 minutos de estudio"], ["فتح الكتاب 5 دقائق", "abrir el libro 5 minutos"], ["تحويل مبلغ صغير", "transferir una cantidad pequeña"], ["نسبة ثابتة من الدخل", "una parte fija de los ingresos"], ["ضعف النسبة", "el doble de esa parte"], ["أي مبلغ صغير", "cualquier cantidad pequeña"], ["آية واحدة", "un versículo"], ["وجبة صحية واحدة", "una comida saludable"], ["وجبتان صحيتان", "dos comidas saludables"], ["3 وجبات صحية", "3 comidas saludables"], ["حبة فاكهة", "una pieza de fruta"], ["صفحة واحدة", "una página"], ["10 صفحات", "10 páginas"], ["30 صفحة", "30 páginas"], ["3 صفحات", "3 páginas"], ["جملة واحدة", "una frase"], ["أقل نسخة ممكنة", "la versión más pequeña posible"], ["ساعتان", "dos horas"], ["دقيقتان", "dos minutos"], ["45 دقيقة", "45 minutos"], ["30 دقيقة", "30 minutos"], ["60 دقيقة", "60 minutos"], ["20 دقيقة", "20 minutos"], ["10 دقائق", "10 minutos"], ["يبدأ التتبع اليومي (امتنعت/وقعت) ويقيس أيام الامتناع", "Inicia el seguimiento diario (me abstuve / recaí) y mide los días de abstinencia"], ["أنفّذ البديل الفوري", "Hago el sustituto inmediato"], ["عند ظهور الرغبة", "Cuando aparece el ansia"], ["تأجيل 10 دقائق", "Esperar 10 minutos"], ["يوم كامل بدون", "Un día completo sin"], ["أسبوع كامل", "Una semana completa"], ["بديل فوري", "Sustituto inmediato"], ["قالب جاهز", "Plantilla lista"], ["أي مكان", "En cualquier lugar"], ["ترك عادة سيئة", "Dejar un mal hábito"], ["(خطة بناء)", "(plan de construcción)"], ["نسخة صغيرة مربوطة بمرساة قوية", "Una versión mínima ligada a un ancla sólida"], ["قالب علمي", "Plantilla basada en la ciencia"], ["بناء هوية: ", "Construcción de identidad: "], ["جلسة تركيز 25 دقيقة", "Sesión de enfoque de 25 min"], ["أهم كتلة عمق في يومك", "El bloque de trabajo profundo más importante de tu día"], ["استعادة الزخم بأقل مقاومة", "Recupera el impulso con la mínima resistencia"], ["آخر 30 يومًا", "Últimos 30 días"], ["اربطها بمحفز ثابت وضع تذكيرًا", "Asócialo a un disparador fijo y pon un recordatorio"], ["ابدأ بدقيقتين فقط (الحد الأدنى)", "Empieza con solo dos minutos (el mínimo)"], ["انقلها لوقت طاقتك أعلى ونفّذ الأدنى", "Pásalo a una hora de más energía y haz el mínimo"], ["جرّب وقتًا آخر لمدة أسبوع", "Prueba otro horario durante una semana"], ["قسّمها وخفّض الطبيعي", "Divídelo y baja el nivel normal"], ["جهّز المكان من الليلة السابقة", "Prepara el lugar la noche anterior"], ["ضع الموبايل بعيدًا وقت التنفيذ", "Mantén el móvil lejos mientras lo haces"], ["ثبّت ميعاد النوم أولًا", "Fija primero tu hora de dormir"], ["نفّذ نسخة الطوارئ فقط", "Haz solo la versión de emergencia"], ["ارجع لسبب العادة ونفّذ الأدنى", "Vuelve al motivo del hábito y haz el mínimo"], ["خفّض الهدف 30–50%", "Baja la meta entre un 30 y un 50 %"]], "RX": [["### 🔬 تحليل «(.+?)»", "g", "### 🔬 Análisis: “$1”"], ["- \\*\\*(.+?)\\*\\*: رسوخها \\*\\*(\\d+)\\/100\\*\\* \\((.+?)\\)، والتزامك آخر 30 يومًا \\*\\*(\\d+)%\\*\\*(.*?)، وسلسلتك الحالية (\\d+) يوم \\(أفضل سلسلة (\\d+)\\)\\.", "g", "- **$1**: arraigo **$2/100** ($3), tu cumplimiento de 30 días es **$4%**$5, racha actual de $6 días (mejor racha: $7)."], ["أداؤك العام آخر 30 يومًا \\*\\*(\\d+)%\\*\\*(.*?)، وآخر 7 أيام \\*\\*(\\d+)%\\*\\*\\. ", "g", "Tu rendimiento general en los últimos 30 días es **$1%**$2, y en los últimos 7 días **$3%**. "], ["أقوى عادة: «([^»]*)» \\((\\d+)%\\)", "g", "Hábito más fuerte: “$1” ($2%)"], ["، وأضعفها «([^»]*)» \\((\\d+)%\\)\\.", "g", ", y el más débil es “$1” ($2%)."], [" ▲ \\+(\\d+) نقطة عن الفترة السابقة", "g", " ▲ +$1 pts respecto al periodo anterior"], [" ▼ (-?\\d+) نقطة عن الفترة السابقة", "g", " ▼ $1 pts respecto al periodo anterior"], ["- \\*\\*الأيام:\\*\\* أقوى يوم \\*\\*(.+?)\\*\\* \\((\\d+)%\\) وأضعف يوم \\*\\*(.+?)\\*\\* \\((\\d+)%\\) — الفارق (\\d+) نقطة، فخفّف حمل اليوم الضعيف أو انقل العادة منه\\.", "g", "- **Días:** día más fuerte **$1** ($2%), día más débil **$3** ($4%): una brecha de $5 puntos, así que aligera la carga del día débil o aparta el hábito de ese día."], ["- أقوى يوم \\*\\*(.+?)\\*\\* \\((\\d+)%\\) وأضعف يوم \\*\\*(.+?)\\*\\* \\((\\d+)%\\)\\.", "g", "- Día más fuerte **$1** ($2%) y día más débil **$3** ($4%)."], ["يوم \\*\\*(.+?)\\*\\*: متوسط التزامك فيه \\*\\*(\\d+)%\\*\\* مقابل \\*\\*(\\d+)%\\*\\* لباقي الأسبوع", "g", "**$1**: tu cumplimiento medio es **$2%** frente a **$3%** del resto de la semana"], ["- \\*\\*الوقت:\\*\\* تنجح غالبًا وقت \\*\\*(.+?)\\*\\* — ثبّت محفزها هناك\\.", "g", "- **Hora:** sueles lograrlo en **$1**: ancla ahí su disparador."], ["- \\*\\*أسباب التعثر المسجلة:\\*\\* (.+?)\\. العلاج: (.+?)\\.", "g", "- **Motivos de tropiezo registrados:** $1. Solución: $2."], ["- \\*\\*ما ينجحها معك:\\*\\* (.+?) — كرّر هذه الشروط عمدًا\\.", "g", "- **Lo que te funciona:** $1: repite estas condiciones a propósito."], ["- \\*\\*النوم:\\*\\* تنفّذها بمتوسط نوم ([\\d.]+) ساعة وتفوّتها عند ([\\d.]+) ساعة", "g", "- **Sueño:** lo cumples con un promedio de $1 h de sueño y lo fallas con $2 h"], ["تصل لـ«قوية» \\(75\\) بعد ~(\\d+) يوم و", "g", "llegas a “Fuerte” (75) en ~$1 días y "], ["- «(.+?)» تكرر \\*\\*(\\d+)\\*\\* مرة \\((\\d+)% من الأسباب المسجلة\\): (.+?)\\.", "g", "- “$1” ocurrió **$2** veces ($3% de los motivos registrados): $4."], ["- \\*\\*النوم عامل مشترك:\\*\\* في (\\d+) عادات تنجح في أيام نومك فيها أطول \\((.+?)\\)", "g", "- **El sueño es un factor común:** $1 hábitos se cumplen en los días en que duermes más ($2)"], ["- عندك \\*\\*(\\d+)\\*\\* عادة نشطة، ومتوسط التزامك (\\d+)%\\.", "g", "- Tienes **$1** hábitos activos y tu cumplimiento medio es del $2%."], ["- «(.+?)» التزامها (\\d+)% بعد (\\d+) يوم قياس: خفّفها لنسخة دقيقتين أو أجّلها حتى تثبت الأقوى\\.", "g", "- “$1” tiene un cumplimiento del $2% tras $3 días medidos: redúcelo a una versión de dos minutos o pospónlo hasta que los más fuertes estén estables."], ["- \\*\\*ابدأ بـ«(.+?)»\\*\\* لأنها أضعف حلقة وتحسينها يرفع المتوسط أكثر\\.", "g", "- **Empieza por “$1”** porque es el eslabón más débil y mejorarlo sube más tu promedio."], ["- \\*\\*استثمر قوة «(.+?)»\\*\\*: اربط بها عادة ضعيفة \\(بعد (.+?) أفعل…\\)\\.", "g", "- **Aprovecha la fuerza de “$1”**: engancha a él un hábito débil (después de $2, hago…)."], ["- اعمل اليوم خطوة واحدة فقط على «(.+?)»: ", "g", "- Da hoy un solo paso en “$1”: "], ["نفّذها في وقتها الأقوى وسجّل جودتها\\.", "g", "hazlo en su mejor momento y anota su calidad."], ["- ابدأ اليوم بأضعف عادة «(.+?)» بنسخة دقيقتين، ثم سجّلها فورًا\\.", "g", "- Empieza hoy con tu hábito más débil, “$1”, con una versión de dos minutos y anótalo enseguida."], ["> ℹ️ بياناتك لسه قليلة \\((\\d+) يومًا مسجّلًا\\)\\. كل ما سجّلت أكتر بقت نصائحي أدق\\.", "g", "> ℹ️ Aún tienes pocos datos ($1 días registrados). Cuanto más registres, más precisos serán mis consejos."], ["- بيانات قليلة \\((\\d+) يومًا\\)\\. سجّل 7 أيام على الأقل لتحليل موثوق\\.", "g", "- Pocos datos ($1 días). Registra al menos 7 días para un análisis fiable."], ["- أيام مسجلة: \\*\\*(\\d+)\\*\\*", "g", "- Días registrados: **$1**"], ["- الأضعف حاليًا: «(.+?)» \\((\\d+)%\\)", "g", "- Más débil ahora: “$1” ($2%)"], ["- الأقوى: «(.+?)» \\((\\d+)%\\) — استخدمها مرساة لعادة جديدة", "g", "- Más fuerte: “$1” ($2%): úsalo como ancla para un hábito nuevo"], ["- كل تنفيذ بيضيف \\*\\*\\+1\\.5\\*\\* لهويتك وكل يوم فوات بينقص \\*\\*0\\.5\\*\\*\\.", "g", "- Cada ejecución suma **+1,5** a tu identidad y cada día perdido resta **0,5**."], ["### 🧬 «(.+?)» — (\\d+)\\/100 \\((.+?)\\)", "g", "### 🧬 “$1” — $2/100 ($3)"], ["عاداتها المرتبطة (\\d+)، وأقواها «(.+?)» \\((\\d+)\\)\\.", "g", "hábitos vinculados: $1, el más fuerte es “$2” ($3)."], ["«(.+?)» \\((\\d+)\\) تسحب الهوية للأسفل\\.", "g", "“$1” ($2) está arrastrando la identidad hacia abajo."], ["صغّر «(.+?)» لنسخة دقيقتين لأسبوع\\.", "g", "Reduce “$1” a una versión de dos minutos durante una semana."], ["«(.+?)» رسوخها (\\d+)\\.", "g", "“$1” arraigo $2."], ["ارفع رسوخ «(.+?)» 5 نقاط \\(4 أيام تنفيذ تقريبًا\\)\\.", "g", "Sube el arraigo de “$1” 5 puntos (unos 4 días de ejecución)."], ["\\*\\*من بياناتك:\\*\\* عندك (\\d+) عادة ترك", "g", "**Según tus datos:** tienes $1 hábito(s) para dejar"], ["، وأكتر سبب وقوع: «(.+?)» \\((\\d+) مرات\\)\\.", "g", ", y tu motivo de recaída más frecuente: “$1” ($2 veces)."], ["\\*\\*من بياناتك:\\*\\* الأضعف «(.+?)» \\((\\d+)%\\)(?:، سلسلتها (\\d+))?\\.", "g", "**Según tus datos:** el más débil es “$1” ($2%), racha $3."], ["- \\*\\*2️⃣ اعرف السبب:\\*\\* سجّله بصراحة \\(أكتر سبب عندك: «(.+?)»\\)\\.", "g", "- **2️⃣ Conoce la causa:** anótala con honestidad (tu motivo más frecuente: “$1”)."], ["- \\*\\*2️⃣ اعرف السبب:\\*\\* سجّله بصراحة", "g", "- **2️⃣ Conoce la causa:** anótala con honestidad"], ["### 🏗️ خطة بناء «(.+?)»", "g", "### 🏗️ Plan para construir “$1”"], ["- \\*\\*الهوية:\\*\\* «أنا (.+?)»\\. كل تنفيذ صغير تصويت لهذه الهوية\\.", "g", "- **Identidad:** “Soy $1.” Cada pequeña ejecución es un voto a favor de esta identidad."], ["- \\*\\*المحفز:\\*\\* (.+?) ← في (.+?) ← (.+?)\\.$", "g", "- **Disparador:** $1 → en $2 → $3."], ["- \\*\\*النسخة الصغيرة \\(أقل من دقيقتين\\):\\*\\* (.+?)\\. الطبيعي: (.+?)\\. المثالي: (.+?)\\.", "g", "- **Versión mínima (menos de 2 minutos):** $1. Normal: $2. Ideal: $3."], ["- \\*\\*خطة المعوقات:\\*\\* لو زحمة أو تعبان ← أنفّذ «(.+?)» بس\\. لا أفوّت مرتين\\.", "g", "- **Plan para obstáculos:** Si estoy ocupado o cansado → hago solo “$1”. No fallo dos veces seguidas."], ["- \\*\\*8 أسابيع:\\*\\* أسبوعان بالنسخة الصغيرة ← أسبوعان بالطبيعية ← ثم رفع تدريجي\\. تكوين العادة بيختلف من شخص لآخر \\(متوسط تقريبي (\\d+) يومًا\\)\\.", "g", "- **8 semanas:** dos semanas con la versión mínima → dos semanas con la normal → luego un aumento gradual. La formación de un hábito varía de una persona a otra (promedio aproximado: $1 días)."], ["\\*\\*الأداء العام:\\*\\*", "g", "**En general:**"], ["🧠 ذاكرة المدرب \\((\\d+)\\)", "g", "🧠 Memoria del coach ($1)"], ["⏳ باقي (\\d+) أيام للقياس", "g", "⏳ Quedan $1 días para medir"], ["التزام (\\d+)% ← (\\d+)% (.*)", "g", "Cumplimiento $1% → $2% $3"], ["✅ تم التطبيق من (.+)", "g", "✅ Aplicado desde $1"], ["✅ طُبّق من (.+)", "g", "✅ Aplicado desde $1"], ["^(?:التكرار): ", "g", "Frecuencia: "], ["مفتاح الذكاء الاصطناعي", "g", "clave de IA"], ["^بعد «(.+?)»$", "g", "Después de “$1”"], ["خفّف «(.+?)» لـ3 مرات أسبوعيًا", "g", "Reduce “$1” a 3 veces por semana"], ["التزامها (\\d+)% في آخر 30 يومًا", "g", "Su cumplimiento es del $1% en los últimos 30 días"], ["أسبوع بالنسخة الدنيا: «(.+?)»", "g", "Una semana con la versión mínima: “$1”"]], "KL": {"الاسم": "Nombre", "الأيقونة": "Icono", "الطوارئ": "Emergencia", "الاحتكاك": "Fricción", "البيئة": "Entorno", "السبب": "Motivo", "الأدنى": "Mínimo", "الطبيعي": "Normal", "المثالي": "Ideal", "النقاط": "Puntos", "المحفز": "Disparador", "المكان": "Lugar", "الفعل": "Acción", "الأولوية": "Prioridad"}, "GEN": [["([a-z])\\.\\.(\\s|$)", "g", "$1.$2"], ["(\\d+) يومًا", "g", "$1 días"], ["(\\d+) يوم(?![\\u0600-\\u06FF])", "g", "$1 días"], ["\\((\\d+) مرة\\)", "g", "($1 veces)"], ["\\((\\d+) مرات\\)", "g", "($1 veces)"], ["\\((\\d+) تنفيذ\\)", "g", "($1 ejecuciones)"], ["«([^»]*)»", "g", "“$1”"]], "X": [["مدربك الذكي", "Tu coach inteligente"], ["يعرفك", "Te conoce"], ["معلومة عنك", "Datos sobre ti"], ["رسالة", "Mensajes"], ["توصية مطبّقة", "Consejos aplicados"], ["ملفك يتطور", "Tu perfil está creciendo"], ["عادة محتاجة دعم", "Un hábito que necesita apoyo"], ["التزام آخر 14 يومًا:", "Cumplimiento de 14 días:"], ["حلّل السبب وأصلحها", "Encuentra la causa y arréglalo"], ["ما فهمه المدرب عنك", "Lo que tu coach entiende de ti"], ["🧩 عايز أعرفك أكتر", "🧩 Quiero conocerte mejor"], ["اختر موضوعًا وسأسألك عنه", "Elige un tema y te preguntaré sobre él"], ["✨ اقتراحات سريعة", "✨ Preguntas rápidas"], ["💬 المحادثة", "💬 Conversación"], ["📈 نتائج التوصيات", "📈 Resultados de las recomendaciones"], ["🧠 الذاكرة والتعلم", "🧠 Memoria y aprendizaje"], ["تلقائي", "Automático"], ["بناء", "Crear"], ["محلل", "Analista"], ["ترك", "Dejar"], ["مخطط", "Planificador"], ["هوية", "Identidad"], ["مراجعة", "Revisión"], ["مدرب", "Coach"], ["يطوّر هوياتك ويقيس بناءها", "Desarrolla tus identidades y mide su crecimiento"], ["مراجعة أسبوعية أو شهرية منظمة", "Una revisión semanal o mensual estructurada"], ["أهلًا، أنا مدربك الشخصي", "Hola, soy tu coach personal"], ["كل ما نتكلم أكتر بفهمك أحسن وأخصّص ردودي ليك. جرّب:", "Cuanto más hablamos, mejor te entiendo y más personalizo mis respuestas. Prueba:"], ["أبني معاك عادة خطوة بخطوة", "Construir un hábito contigo, paso a paso"], ["أحلل أدائك وأوقاتك", "Analizar tu rendimiento y tus horarios"], ["أساعدك تترك عادة سيئة", "Ayudarte a dejar un mal hábito"], ["أرتّب يومك وأسبوعك", "Organizar tu día y tu semana"], ["أنا الآن في وضع المدرب المحلي (بدون إنترنت). لمحادثة حرة أكثر، فعّل الذكاء الاصطناعي من الإعدادات.", "Ahora estoy en modo coach local (funciona sin conexión). Para una conversación más libre, activa la IA en Ajustes."], ["سجل المدرب", "Historial del coach"], ["محادثة سابقة", "Conversación anterior"], ["🧬 ملف المدرب عنك (بيتطور مع الوقت)", "🧬 El perfil que tu coach tiene de ti (crece con el tiempo)"], ["🔄 تحديث الآن", "🔄 Actualizar ahora"], ["مسح الملف", "Borrar perfil"], ["لسه بيتعرّف عليك — كل ما تتكلم معاه أكتر بيبني فهم أدق.", "Aún te estoy conociendo: cuanto más hablas, mejor te entiendo."], ["🧭 مدربك الذكي", "🧭 Tu coach inteligente"], ["🕘 السجل", "🕘 Historial"], ["🕘 سجل المدرب", "🕘 Historial del coach"], ["🕘 محادثة سابقة", "🕘 Conversación anterior"], ["رجوع ›", "Volver ›"], ["‹ السجل", "‹ Historial"], ["السجل", "Historial"], ["إرسال", "Enviar"], ["متصل بالذكاء الاصطناعي", "Conectado a la IA"], ["وضع المدرب المحلي", "Modo coach local"], ["يختار التخصص المناسب لسؤالك", "Elige al especialista adecuado para tu pregunta"], ["يبني لك عادة جديدة خطوة بخطوة", "Te ayuda a construir un hábito nuevo paso a paso"], ["يحلل أرقامك وأسباب تعثرك", "Analiza tus números y los motivos por los que tropiezas"], ["يساعدك على ترك عادة سيئة ومنع الانتكاس", "Te ayuda a dejar un mal hábito y a prevenir recaídas"], ["يبني لك جدولًا بساعات محددة", "Te arma un horario con horas concretas"], ["تحفيز وتوجيه عام", "Motivación y orientación general"], ["أهلًا، أنا مدربك", "Hola, soy tu coach"], ["اسألني أو اختر سؤالًا جاهزًا من الأعلى. أقدر:", "Pregúntame lo que quieras o elige una pregunta lista arriba. Puedo:"], ["أبني معاك عادة جديدة خطوة بخطوة", "Construir un nuevo hábito contigo, paso a paso"], ["أحلل أدائك وأفضل وأسوأ أوقاتك", "Analizar tu rendimiento y tus mejores y peores momentos"], ["أساعدك تترك عادة سيئة وتتجنب الانتكاس", "Ayudarte a dejar un mal hábito y evitar recaídas"], ["أرتّب يومك وأسبوعك بساعات محددة", "Organizar tu día y tu semana con horas concretas"], ["🧹 مسح الشاشة", "🧹 Limpiar pantalla"], ["تفعيل الذاكرة", "Activar memoria"], ["مسح الذاكرة", "Borrar memoria"], ["لسه فاضية. بتتعبّى تلقائيًا بالحقائق الثابتة عنك.", "Vacío por ahora. Se llena automáticamente con datos estables sobre ti."], ["اسأل مدربك…", "Pregunta a tu coach…"], ["أضف معلومة عنك (مثال: أنشط بعد الفجر)", "Añade un dato sobre ti (p. ej., tengo más energía después del amanecer)"], ["لا توجد محادثات سابقة بعد. كل سؤال جديد تُحفظ قبله المحادثة هنا.", "Aún no hay conversaciones anteriores. Antes de cada pregunta nueva, la conversación actual se guarda aquí."], ["فتح", "Abrir"], ["متابعة", "Continuar"], ["مسح السجل كله", "Borrar todo el historial"], ["طبّق من الأسبوع القادم", "Aplicar desde la próxima semana"], ["طبّق", "Aplicar"], ["من اليوم", "Desde hoy"], ["تجاهل", "Ignorar"], ["تم التجاهل", "Ignorado"], ["مفيد؟", "¿Te sirvió?"], ["📝 احفظ الخطة كملاحظة", "📝 Guardar el plan como nota"], ["✅ تم التطبيق", "✅ Aplicado"], ["📝 اتحفظت في الملاحظات", "📝 Guardado en Notas"], ["✅ طُبّق", "✅ Aplicado"], ["ثقة عالية", "Confianza alta"], ["ثقة متوسطة", "Confianza media"], ["ثقة منخفضة", "Confianza baja"], ["متى بتكون أنشط في يومك؟", "¿Cuándo tienes más energía durante el día?"], ["إيه المحفز الأكبر عندك (وقت/مكان/شعور)؟", "¿Cuál es tu mayor disparador (momento, lugar o sensación)?"], ["أي وقت في اليوم بتحس إن طاقتك فيه أعلى؟", "¿A qué hora del día sientes que tu energía es más alta?"], ["عايزني أبني لك خطة على النتائج دي؟", "¿Quieres que te arme un plan con base en estos resultados?"], ["إيه أصعب لحظة في أسبوعك؟", "¿Cuál es el momento más difícil de tu semana?"], ["أي عادة تحسها أثقل عليك؟", "¿Qué hábito sientes más pesado?"], ["تحب هوية تخص أي مجال؟", "¿Para qué área te gustaría una identidad?"], ["عايز نبدأ بإيه: بناء عادة، ولا تحليل، ولا جدول؟", "¿Por dónde empezamos: construir un hábito, un análisis o un horario?"], ["أي هوية تحب نركز عليها الأسبوع ده؟", "¿En qué identidad quieres enfocarte esta semana?"], ["إيه اللي حصل آخر مرة وقفت فيها؟", "¿Qué pasó la última vez que lo dejaste?"], ["تحب أتعمق في أي جزء؟", "¿En qué parte quieres que profundice?"], ["🏗️ مدرب البناء", "🏗️ Coach de construcción"], ["🏗️ مدرب البناء يفكر…", "🏗️ El coach de construcción está pensando…"], ["📊 المحلل", "📊 Analista"], ["📊 المحلل يفكر…", "📊 El analista está pensando…"], ["🚫 مدرب الترك", "🚫 Coach para dejar hábitos"], ["🚫 مدرب الترك يفكر…", "🚫 El coach para dejar hábitos está pensando…"], ["🗓️ المخطط", "🗓️ Planificador"], ["🗓️ المخطط يفكر…", "🗓️ El planificador está pensando…"], ["🧭 المدرب", "🧭 Coach"], ["🧭 المدرب يفكر…", "🧭 El coach está pensando…"], ["🧬 مدرب الهوية", "🧬 Coach de identidad"], ["🧬 مدرب الهوية يفكر…", "🧬 El coach de identidad está pensando…"], ["🔁 المراجع", "🔁 Revisor"], ["🔁 المراجع يفكر…", "🔁 El revisor está pensando…"], ["خطة اليوم", "Plan del día"]], "U": [["Analyze my full performance", "Analiza todo mi rendimiento"], ["What are my best and worst times, and why?", "¿Cuáles son mis mejores y peores momentos, y por qué?"], ["How do I quit a bad habit?", "¿Cómo dejo un mal hábito?"], ["Make me a plan for the week", "Hazme un plan para la semana"], ["Which habit should I simplify or drop?", "¿Qué hábito debería simplificar o dejar?"], ["Make me an hourly schedule for my day", "Hazme un horario por horas para mi día"], ["Analyze my identity: what I did, built, and where I failed", "Analiza mi identidad: lo que hice, construí y dónde fallé"], ["Review my week: start, stop, continue", "Revisa mi semana: empezar, parar, continuar"], ["Build me a new habit step by step", "Constrúyeme un hábito nuevo paso a paso"], ["A daily reading habit", "Un hábito de lectura diaria"], ["An exercise habit", "Un hábito de ejercicio"], ["An early waking habit", "Un hábito de despertar temprano"], ["A water drinking habit", "Un hábito de beber agua"], ["Link a new habit to one of my strong habits", "Vincula un hábito nuevo a uno de mis hábitos fuertes"], ["My habit keeps slipping, diagnose the stage", "Mi hábito sigue fallando: diagnostica la etapa"]]};
const AR=/[\u0600-\u06FF]/,X=new Map(Object.entries(D.X)),
RX=D.RX.map(r=>[new RegExp(r[0],r[1]),r[2]]),GEN=D.GEN.map(r=>[new RegExp(r[0],r[1]),r[2]]),
KLR=new RegExp('^('+Object.keys(D.KL).join('|')+'): '),
P=D.P.slice().sort((a,b)=>b[0].length-a[0].length),
en=()=>{try{return LG()==='en'}catch(e){return false}},
rb=window.__rb||((r,a,b)=>r.split(a).join(b));
const RXs=DS.RX.map(r=>[new RegExp(r[0],r[1]),r[2]]),GENs=DS.GEN.map(r=>[new RegExp(r[0],r[1]),r[2]]),KLRs=new RegExp('^('+Object.keys(DS.KL).join('|')+'): '),Ps=DS.P.slice().sort((a,b)=>b[0].length-a[0].length),XS=new Map(DS.X),isEs=()=>{try{return LGR()==='es'}catch(e){return false}};
const UM=new Map(DS.U);window.__cUES=s=>{try{if(isEs()){const v=UM.get(String(s).trim());if(v)return v}}catch(e){}return s};
/* all=true: full phrase table (used on the local coach's own output); all=false: only long, unambiguous phrases (safe for on-screen nodes that may hold the user's own text) */
function cx(s,all){
 s=String(s);if(!AR.test(s))return s;
 const k=s.trim(),XM=isEs()?XS:X;if(XM.has(k))return s.replace(k,XM.get(k));
 const E=isEs();let r=s.replace(E?KLRs:KLR,(m,a)=>(E?DS.KL:D.KL)[a]+': ');
 for(const[a,b]of (E?RXs:RX))r=r.replace(a,b);
 for(const[a,b]of (E?Ps:P))if((all||a.length>=10)&&r.includes(a))r=rb(r,a,b);
 for(const[a,b]of (E?GENs:GEN))r=r.replace(a,b);
 return r}
const cm=s=>String(s).split('\n').map(l=>_tx(cx(l,true))).join('\n').replace(/←/g,'→').replace(/، /g,', ');
/* 1) on-screen text nodes, placeholders and aria-labels inside the coach tab */
const _tx=window.tx;
window.tx=function(s){s=String(s);try{if(en()&&AR.test(s)&&typeof tab!=='undefined'&&tab==='coach')s=cx(s,false)}catch(e){}return _tx(s)};
/* 2) English quick-question chips (Arabic text is also the onclick argument, so swap it in the HTML itself) */
const _vc=window.vCoach;
if(typeof _vc==='function')window.vCoach=vCoach=function(){let h=_vc.apply(this,arguments);try{if(en())for(const[a,b]of D.CHIPS)if(h.includes(a))h=h.split(a).join(b)}catch(e){}return h};
/* 3) offline (local) coach replies come out in English instead of mixed Arabic/English */
const _lc=window.localCoach,KW=[[/read|book|\bleer\b|lectura|libro/i,'قراءة'],[/exercis|workout|gym|fitness|jog|run|ejercicio|entrenar|gimnasio|correr/i,'تمرين'],[/water|hydrat|\bagua\b|hidrat/i,'ماء'],[/sleep|bedtime|sue[ñn]o|dormir/i,'نوم'],[/wak(e|ing)|early|despert|temprano|madrug/i,'استيقاظ'],[/meditat|mindful|meditar|meditaci/i,'تأمل'],[/writ|journal|diary|escrib|diario/i,'كتابة'],[/cod(e|ing)|program|c[oó]digo/i,'برمجة'],[/stud(y|ying)|learn|estudi|aprend/i,'دراسة'],[/saving|save money|budget|ahorr|presupuesto/i,'ادخار'],[/quran|qur.an|cor[aá]n/i,'قرآن'],[/diet|eat|nutrition|healthy|dieta|comer|aliment|saludable/i,'أكل']];
if(typeof _lc==='function')window.localCoach=localCoach=function(){let ar=arguments;try{if(en()&&typeof ar[0]==='string'&&!AR.test(ar[0])){const k=KW.find(x=>x[0].test(ar[0]));if(k)ar=[ar[0]+' '+k[1]].concat([].slice.call(ar,1))}}catch(e){}const o=_lc.apply(this,ar);try{if(en()&&o){if(o.c)o.c=cm(o.c);if(o.f)o.f=cm(o.f);
 /* recommendation cards created by this reply: translate their stored text too, so \"Apply\" creates an English habit/task (existing data is never touched) */
 (o.acts||[]).forEach(id=>{const r=(S.recs||[]).find(x=>x&&x.id===id);if(!r||!r.a)return;const a=r.a;['title','why','basis'].forEach(k=>{if(typeof a[k]==='string')a[k]=cm(a[k])});const c=a.change;if(c&&typeof c==='object')['name','when','where','what','min','std','max','em','why'].forEach(k=>{if(typeof c[k]==='string')c[k]=cm(c[k])})})}}catch(e){}return o};
window.__coachEN={cx,cm};
}catch(e){console.error('coach EN layer',e)}})();
;
/* ---- inline ---- */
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
;
/* ---- inline ---- */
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
;
/* ---- inline ---- */
/* English completion layer 2 — additive only. Handles the whole-phrase / pattern strings that were
   still showing Arabic (or half Arabic / half English) in English mode. Runs BEFORE the older layers.
   Nothing stored is changed; this only affects what is displayed when the language is English. */
(function(){try{
const AR=/[\u0600-\u06FF]/;
const prev=window.tx;
if(typeof prev!=='function')return;
const nm=a=>a==='بلا اسم'?'Unnamed':a;           /* habit/identity names: same display as elsewhere */
const D={
'⚡ الخطوة التالية':'⚡ Next step',
'✅ ماذا فعلت؟':'✅ What did you do?',
'🏗️ ماذا بنيت؟':'🏗️ What did you build?',
'⚠️ لماذا فشلت؟':'⚠️ Why did you fail?',
'🚀 كيف تطوّرها؟':'🚀 How do you improve it?',
'🌟 تحليل شامل لشخصيتك':'🌟 Comprehensive analysis of your personality',
'🔍 ليه النظام قال كده؟':'🔍 Why did the system say that?',
'🎯 هوية / هواية':'🎯 Identity / hobby',
'اجعلها الأساسية':'Make it primary',
'لا أسباب فشل مسجّلة.':'No failure reasons logged.',
'لا عادة وصلت 50/100 بعد، وهذا طبيعي في البداية.':'No habit has reached 50/100 yet, which is normal at the start.',
'أضف عادة صغيرة تدعم الهوية؛ الهوية تُبنى بالتصويت المتكرر.':'Add a small habit that supports the identity; identity is built by repeated votes.',
'💡 ملاحظات ذكية':'💡 Smart insights',
'🍅 تركيز (د)':'🍅 Focus (min)',
'😴 النوم (س)':'😴 Sleep (h)',
'المزاج':'Mood',
'🥇 الأقوى':'🥇 Strongest',
'🔻 الأضعف':'🔻 Weakest',
'الانضباط':'Discipline',
'(آخر 12 أسبوعًا)':'(last 12 weeks)',
'العودة':'Back',
'الأسبوع':'Week',
'الأغمق = التزام أعلى':'Darker = higher commitment',
'لا توجد تفاصيل مسجلة':'No details logged',
'التزام 30 يومًا':'Commitment · 30 days',
'⚡ سجّل طاقتك يوميًا ليظهر ارتباطها بأدائك':'⚡ Log your energy daily to see how it relates to your performance',
'الشهر: بيانات غير كافية بعد':'Month: not enough data yet',
'بيانات الوقت غير كافية بعد (نحتاج 6 تسجيلات على الأقل في كل فترة). حدّد وقت التذكير أو حقل «متى» لكل عادة، وسجّل لحظة التنفيذ.':'Time data is not sufficient yet (we need at least 6 logs in each period). Set a reminder time or the “when” field for each habit, and log the moment of completion.',
'الأعلى حاليًا:':'Currently highest:',
'🔒 وضع القفل · ركّز':'🔒 Lock mode · Focus',
'جلسة تركيز':'Focus session',
'إنهاء مبكر':'Finish early',
'اكتب شيئًا':'Write something',
'🕐 بالوقت':'🕐 Timed',
'🗂️ بدون وقت محدد':'🗂️ No set time',
'لا يوجد شيء في هذا الفلتر ✨':'Nothing in this filter ✨',
'📊 تحليل اليوم':'📊 Today’s analysis',
'لتحليل أعمق بالذكاء الاصطناعي:':'For deeper AI analysis:',
'فعّله من الإعدادات':'Enable it in Settings',
'🎉 أنجزت كل شيء اليوم. أحسنت!':'🎉 You finished everything today. Well done!',
'🧠 الذكاء الاصطناعي':'🧠 Artificial intelligence',
'🔁 تدوير مزوّدي الذكاء الاصطناعي':'🔁 AI provider rotation',
'أضف أكثر من مفتاح (Gemini · Groq · OpenRouter · OpenAI · Anthropic). يوزّع التطبيق الطلبات بينها، وعند خطأ أو انتهاء الحد ينتقل للتالي تلقائيًا، وإن فشلت كلها يجيب المدرب المحلي بدون إنترنت. كل شيء محفوظ على جهازك فقط.':'Add more than one key (Gemini · Groq · OpenRouter · OpenAI · Anthropic). The app spreads requests across them, moves to the next one automatically on an error or rate limit, and if all of them fail the local offline coach answers. Everything is stored on your device only.',
'لا مفاتيح بعد — التطبيق يعمل بالمدرب المحلي.':'No keys yet — the app runs with the local coach.',
'أضف مفتاحًا أو عدة مفاتيح (واحد في كل سطر)':'Add one or several keys (one per line)',
'المزوّد':'Provider',
'تلقائي من شكل المفتاح':'Auto-detect from key format',
'نموذج (اختياري)':'Model (optional)',
'توزيع الحمل بالتدوير (وإلا بالترتيب)':'Round-robin load balancing (otherwise in order)',
'تخزين الإجابات المتكررة (Cache)':'Cache repeated answers',
'🧠 تعليمات الخبير (تُرسل لكل النماذج مع كل طلب)':'🧠 Expert instructions (sent to all models with every request)',
'حفظ التعليمات':'Save instructions',
'الافتراضية':'Default',
'الافتراضي':'Default',
'مسح الكاش':'Clear cache',
'تصفير الحالة':'Reset status',
'لا مفاتيح جديدة صالحة':'No valid new keys',
'✅ تم حفظ التعليمات':'✅ Instructions saved',
'تمت استعادة الافتراضية':'Default restored',
'تم تصدير النسخة':'Version exported',
'لون الواجهة':'Interface color',
'حسب التصميم':'By design',
'لون محدد':'Fixed color',
'عشوائي يوميًا':'Random daily',
'استدارة الأركان':'Corner radius',
'إظهار في الواجهة':'Show in interface',
'نسبة الأيام في الشريط':'Day percentage in the strip',
'إخفاء':'Hide',
'إظهار':'Show',
'📅 شريط التاريخ':'📅 Date strip',
'لون الشريط':'Strip color',
'التاريخ الهجري':'Hijri date',
'التحية':'Greeting',
'📈 درجة العادة والهوية':'📈 Habit & identity score',
'كل تنفيذ +1.5، وكل يوم لا تُنفَّذ فيه العادة −0.5، وتتحدث الأرقام فورًا مع كل تسجيل — حتى لو سجّلت في يوم سابق أو قادم (تُحتسب في العادة والهوية فورًا، وإن سبق اليوم تاريخ إنشاء العادة يُرجَع تاريخ بدايتها لهذا اليوم تلقائيًا).':'Each completion is +1.5 and each day the habit is not done is −0.5. Numbers update instantly with every log — even if you log on a past or future day (counted in the habit and identity immediately; if that day is before the habit’s creation date, its start date moves back to that day automatically).',
'بعد انتهاء اليوم (الافتراضي: التنفيذ = +1.5 بالضبط)':'After the day ends (default: a completion = exactly +1.5)',
'خصم اليوم الحالي فورًا':'Deduct for the current day immediately',
'🎯 نقاط اليوم':'🎯 Today’s points',
'اختر طريقة حساب رقم نقاط اليوم والشريط والنسبة. «يبدأ بالحد الأقصى»: اليوم يبدأ كاملًا وكل عادة تفوتك أو تنفّذها بنسخة أدنى تنقص منه، وما لم تسجّله اليوم يظل محفوظًا حتى ينتهي اليوم.':'Choose how the day’s points, strip and percentage are calculated. “Starts at maximum”: the day starts full, and every habit you miss or do in a lower version reduces it; whatever you haven’t logged today stays reserved until the day ends.',
'يبدأ من 0 ويزيد':'Starts at 0 and increases',
'يبدأ بالحد الأقصى وينقص':'Starts at maximum and decreases',
'المبسطة: عادات ومتابعة يومية فقط بدون تعقيد.':'Simple: habits and daily tracking only, no complexity.',
'تحميل تقرير: العادات + الإحصائيات + الإنجازات':'Download report: habits + statistics + achievements',
'تقارير حسب الفترة (تعتمد على اليوم المحدد في الشاشة الرئيسية)، وفيها عدد العادات في كل يوم':'Reports by period (based on the day selected on the home screen), including the number of habits each day',
'إظهار العادات المتبقية بعد كل إنجاز':'Show remaining habits after each achievement',
'العناصر الظاهرة في شاشة اليوم:':'Elements shown on the Today screen:',
'الاقتباس واللقب':'Quote and title',
'شريط الأسبوع':'Week strip',
'المزاج والتقييم':'Mood & rating',
'تحليل الذكاء الاصطناعي':'AI analysis',
'🖼️ صورة خلفية':'🖼️ Background image',
'👤 صورة شخصية':'👤 Profile picture',
'إزالة الصور':'Remove images',
'اسمك':'Your name',
'أصوات الإنجاز (نجاح / عدم تنفيذ)':'Achievement sounds (success / not done)',
'التذكيرات تعمل والتطبيق مفتوح. لتنبيه والتطبيق مقفول اطلب مني في الشات أضبط لك منبهًا. حدّد وقت التذكير لكل عادة من شاشة تعديلها.':'Reminders work while the app is open. For an alert when the app is closed, ask me in the chat to set an alarm for you. Set each habit’s reminder time from its edit screen.',
'النسخة الاحتياطية (تصدير واستعادة) في تبويب العادات.':'Backup (export and restore) is in the Habits tab.',
'الأسبوع يبدأ يوم السبت وينتهي يوم الجمعة. البيانات محفوظة في متصفحك فقط.':'The week starts on Saturday and ends on Friday. Data is stored in your browser only.',
'يظهر في أعلى الشاشة':'Shown at the top of the screen',
'اسم الخطة':'Plan name',
'الهدف الرئيسي (اختياري)':'Main goal (optional)',
'وصف (اختياري)':'Description (optional)',
'تصنيف':'Category',
'رمز':'Icon',
'البداية':'Start',
'المدة بالأيام (أي رقم)':'Duration in days (any number)',
'بدون':'None',
'يدوي':'Manual',
'تقسيم غير متساوٍ مناسب للطول. يمكن تعديله لاحقًا.':'Uneven split suited to the length. You can edit it later.',
'أيام الراحة':'Rest days',
'الحد اليومي للعناصر (للتنبيه)':'Daily item limit (for alerts)',
'الوقت المتاح يوميًا بالدقائق (اختياري، لا نفترضه إن تُرك فارغًا)':'Available time per day in minutes (optional; not assumed if left empty)',
'الاستثناء اليدوي ممكن دائمًا من عنصر في يوم راحة.':'A manual exception is always possible from an item on a rest day.',
'من عاداتك الحالية (ربط، دون نسخ السجلات)':'From your current habits (link, without copying logs)',
'أو اكتب سطرًا لكل عنصر: «عادة | 3» (3 مرات أسبوعيًا)، «م: مهمة | 2026-12-01»، «هـ: هدف | 20»':'Or write one line per item: “habit | 3” (3 times a week), “م: task | 2026-12-01” (م: = task), “هـ: goal | 20” (هـ: = goal)',
'يمكن تخطي هذه الخطوة وإنشاء خطة فارغة.':'You can skip this step and create an empty plan.',
'أدخل تاريخًا ومدة صحيحة':'Enter a valid date and duration',
'اعتماد الخطة':'Approve plan',
'حفظ كمسودة':'Save as draft',
'رجوع للتعديل':'Back to edit',
'خططي':'My plans',
'لا خطط بعد.':'No plans yet.',
'الشهر':'Month',
'المزيد ▾':'More ▾',
'ربع السنة':'Quarter',
'نصف السنة':'Half-year',
'السنة':'Year',
'الفترة كاملة':'Whole period',
'الأهداف':'Goals',
'العناصر':'Items',
'لا عناصر مستحقة في هذه الفترة بعد.':'No items due in this period yet.',
'🔗 من عاداتي':'🔗 From my habits',
'اقتراح توزيع':'Suggest distribution',
'🚀 ابدأ خطتك':'🚀 Start your plan',
'خطوة واحدة':'One step',
'الخطة فارغة. اربطها بعاداتك الحالية أو أضف مهام جديدة.':'The plan is empty. Link it to your current habits or add new tasks.',
'🔗 من عاداتي ومهامي':'🔗 From my habits & tasks',
'＋ مهمة جديدة':'＋ New task',
'📊 نظرة عامة':'📊 Overview',
'متأخر':'Late',
'يوم متبقٍ':'days left',
'📋 مهام اليوم':'📋 Today’s tasks',
'☰ قائمة':'☰ List',
'🕘 جدول زمني':'🕘 Timeline',
'الخطة فارغة. أضف عادة أو مهمة أو هدفًا.':'The plan is empty. Add a habit, task or goal.',
'تم اعتماد الخطة':'Plan approved',
'أيام محددة':'Specific days',
'مرات أسبوعيًا':'times per week',
'مرات شهريًا':'times per month',
'مرات خلال الفترة':'times during the period',
'كل عدة أيام':'Every few days',
'— بدون هدف —':'— No goal —',
'— كل الخطة —':'— Whole plan —',
'التأسيس':'Foundation',
'التنفيذ':'Execution',
'خيارات متقدمة':'Advanced options',
'🔒 قفل المواعيد (لا يلمسها التوزيع)':'🔒 Lock dates (distribution won’t touch them)',
'⏸ إيقاف مؤقت':'⏸ Pause',
'دقائق':'Minutes',
'إجراءات الخطة':'Plan actions',
'✏️ تعديل الخطة':'✏️ Edit plan',
'📄 نسخ الخطة':'📄 Copy plan',
'➡️ خطة مشتقة للفترة التالية':'➡️ Derived plan for the next period',
'ℹ️ كيف تُحسب الأرقام؟':'ℹ️ How are the numbers calculated?',
'🗑️ حذف الخطة':'🗑️ Delete plan',
'⏰ متأخر':'⏰ Late',
'🗓️ جدول الأسبوع':'🗓️ Week schedule',
'📅 تقويم الشهر':'📅 Month calendar',
'أقل':'Less',
'قادم':'Upcoming',
'كل الخطة':'Whole plan',
'لا عناصر مجدولة في هذه الفترة':'No items scheduled in this period',
'أضف عادات أو مهام للخطة ليظهر التحليل.':'Add habits or tasks to the plan to see the analysis.',
'🔗 أضف من عاداتي ومهامي':'🔗 Add from my habits & tasks',
'إضافة للخطة':'Add to plan',
'عادة':'Habit',
'عدة عناصر':'Several items',
'توزيع':'Distribution',
'مرحلة':'Phase',
'مراجعة':'Review',
'إضافة هدف':'Add goal',
'طريقة القياس':'Measurement method',
'نسبة %':'Percent %',
'مرات':'Times',
'صفحات':'Pages',
'ساعات':'Hours',
'كم':'km',
'كمية':'Quantity',
'بإكمال العناصر':'By completing items',
'هدف أعلى (اختياري)':'Parent goal (optional)',
'— مستقل —':'— Independent —',
'نشط':'Active',
'مكتمل':'Completed',
'متوقف':'Paused',
'اسم الهدف':'Goal name',
'القيمة المستهدفة':'Target value',
'الحالية':'Current',
'الوحدة (اختياري)':'Unit (optional)',
'أدخل اسم الهدف':'Enter the goal name',
'ملخص من بياناتك':'Summary from your data',
'ما الذي أنجزته؟':'What did you accomplish?',
'ما الذي لم أنجزه؟':'What did I not accomplish?',
'ما أسباب التعثر؟':'What caused the setbacks?',
'ما الذي سار بصورة جيدة؟':'What went well?',
'ما الذي استهلك وقتًا أكثر من المتوقع؟':'What took more time than expected?',
'ما أهم درس تعلمته؟':'What is the most important lesson I learned?',
'ما الذي ينبغي تغييره؟':'What should be changed?',
'ما أولوياتي للفترة القادمة؟':'What are my priorities for the next period?',
'الإجابات تُحفظ تلقائيًا. لا يُملأ شيء نيابة عنك.':'Answers are saved automatically. Nothing is filled in for you.',
'تخصيص الأسئلة':'Customize questions',
'تسجيل':'Log',
'◐ جزئي':'◐ Partial',
'⏭ تخطي':'⏭ Skip',
'🚫 ملغى':'🚫 Cancelled',
'⏩ غدًا':'⏩ Tomorrow',
'نقل لتاريخ آخر':'Move to another date',
'نقل إلى خطة أخرى':'Move to another plan',
'إلغاء التسجيل':'Undo log',
'تعديل العنصر':'Edit item',
'حُذف الهدف (العناصر بقيت)':'Goal deleted (items kept)',
'ابحث في العناصر':'Search items',
'إخفاء المكتمل':'Hide completed',
'المتأخر فقط':'Overdue only',
'الأولوية العالية':'High priority',
'آخر التغييرات':'Recent changes',
'لا تغييرات مسجلة.':'No changes logged.',
'سبت':'Sat','أحد':'Sun','اثنين':'Mon','ثلاثاء':'Tue','أربعاء':'Wed','خميس':'Thu','جمعة':'Fri',
'ابدأ بأصغر عنصر متبقٍ الآن.':'Start with the smallest remaining item now.',
'⭐ أهم 3 خطوات اليوم':'⭐ Top 3 steps today',
'حسب الأولوية والهدف والتأخير':'By priority, goal and lateness',
'إنجاز اليوم · ابدأ الآن':'Today’s progress · Start now',
'النسبة = (المنجز + نصف الجزئي) ÷ المخطط لهذا اليوم':'Rate = (done + half of partial) ÷ planned for today',
'🕘 بدون وقت':'🕘 No time',
'🌙 مراجعة اليوم وإعادة التخطيط':'🌙 Review today and replan',
'ما لم يتم: انقله للغد، أو اضغط ⋯ لتسجيل السبب أو تخطيه. غدًا مجدول له':'What wasn’t done: move it to tomorrow, or tap ⋯ to log the reason or skip it. Tomorrow has',
'عنصر.':'items scheduled.',
'← غدًا':'← Tomorrow',
'ملخص اليوم':'Today’s summary',
'تسجيل إنجاز':'Log progress',
'إنجاز':'Progress',
'🚨 متعثر':'🚨 Struggling',
'لا توجد فترة سابقة للمقارنة بعد.':'No previous period to compare yet.',
'🧠 اسأل المدرب':'🧠 Ask the coach',
'⚡ خطة التحسين':'⚡ Improvement plan',
'🎯 العناصر':'🎯 Items',
'🗓️ الأنماط':'🗓️ Patterns',
'🏁 الأهداف':'🏁 Goals',
'🧠 رؤى ذكية':'🧠 Smart insights',
'⚡ الخطة':'⚡ Plan',
'مقارنة بالفترة السابقة':'Compared with the previous period',
'الالتزام بالمواعيد':'On-time commitment',
'تقدم الأهداف':'Goal progress',
'عناصر متأخرة':'Late items',
'📈 منحنى الإنجاز':'📈 Completion curve',
'قوي +80':'Strong 80+',
'ضعيف <60':'Weak <60',
'المتوسطة':'Medium',
'🎯 أداء العناصر':'🎯 Item performance',
'🗓️ الأنماط والتقويم':'🗓️ Patterns & calendar',
'🔥 خريطة الإنجاز اليومي':'🔥 Daily completion map',
'أكثر':'More',
'📅 أداؤك حسب أيام الأسبوع':'📅 Your performance by weekday',
'🏁 أهداف الخطة':'🏁 Plan goals',
'أهم ما تفعله':'Most important things to do',
'أعد جدولة المتأخرات من «اقتراح توزيع».':'Reschedule the late items from “Suggest distribution”.',
'سجّل المراجعة الأسبوعية لتثبيت ما تعلمته.':'Log the weekly review to lock in what you learned.',
'أعد جدولتها أو ألغِ ما لم يعد مهمًا حتى لا تتراكم.':'Reschedule them or cancel what no longer matters so they don’t pile up.',
'اثن':'Mon','ثلا':'Tue','أرب':'Wed','خمي':'Thu','جمع':'Fri'
};
/* Theme / color names — only on the Settings tab so a habit with the same name is never touched */
const COL={'المحيط':'Ocean','الغروب':'Sunset','الغابة':'Forest','الأرجوان':'Purple','الياقوت':'Ruby','الذهب':'Gold','الوردي':'Pink','النعناع':'Mint','الفحم':'Charcoal','النار':'Fire','السماء':'Sky','الزيتون':'Olive','العنبر':'Amber','الليلك':'Lilac','المرجان':'Coral','الصحراء':'Desert','الفيروز':'Turquoise','النيلي':'Indigo','الكرز':'Cherry','الملكي':'Royal','البرتقال':'Orange','العاصفة':'Storm','الخزامى':'Lavender','الشمس':'Sun','العمق':'Deep','التوت':'Berry','الربيع':'Spring','القهوة':'Coffee','الفجر':'Dawn','الثلج':'Snow','الكوبالت':'Cobalt','الزمرد':'Emerald','الحمم':'Magma','اللافندر':'Lavender','الرمال':'Sand','الكهرمان':'Amber','الأوركيد':'Orchid','الصنوبر':'Pine','الجليد':'Ice','الشفق':'Twilight','النحاس':'Copper','الياسمين':'Jasmine','البركان':'Volcano','المجرة':'Galaxy','الحرير':'Silk','العشب':'Grass','الغيم':'Cloud','الجمر':'Ember','الكحلي':'Navy','قوس قزح':'Rainbow'};
const BS={'⚪ بيانات غير كافية':'⚪ Not enough data','🟢 مستقر':'🟢 Stable','🔵 يتحسن':'🔵 Improving','🟡 هش':'🟡 Fragile','🟠 حمل زائد':'🟠 Overloaded','🔴 يحتاج تخفيف':'🔴 Needs relief'};
const CF={'عالية':'high','متوسطة':'medium','منخفضة':'low'};
const LV={'ضعيفة':'Weak','تتكوّن':'Forming','قوية':'Strong','راسخة':'Solid','أوتوماتيكية راسخة 🔥':'Automatic & solid 🔥'};
const days=n=>n==='1'?' day':' days';
/* Pattern rules (global, order matters). Names inside «» / “” are shown exactly as they are elsewhere. */
const RG=[
[/^([^\u0600-\u06FF]*)التخطيط$/g,'$1Planning'],
[/^([^\u0600-\u06FF]*)التركيز$/g,'$1Focus'],
[/^✓ (\d+) من (\d+) منجزة$/g,'✓ $1 of $2 done'],
[/^◷ (\d+) متبقية$/g,'◷ $1 left'],
[/✓ سجّل الآن: (.+)$/g,'✓ Log now: $1'],
[/^(\d+) لم تكتمل$/g,'$1 not completed'],
[/^الإنجاز (\d+)%$/g,'Completion $1%'],
[/^⏰ (\d+) متأخر$/g,'⏰ $1 late'],
[/^(✅ قوية|🟡 متوسطة|🔴 ضعيفة|🔥 سلسلة حالية) (\d+)$/g,(m,a,n)=>({'✅ قوية':'✅ Strong','🟡 متوسطة':'🟡 Medium','🔴 ضعيفة':'🔴 Weak','🔥 سلسلة حالية':'🔥 Current streak'})[a]+' '+n],
[/^(\d+) يوم$/g,(m,n)=>n+(n==='1'?' day':' days')],
[/^(\d+) عنصر$/g,(m,n)=>n+(n==='1'?' item':' items')],
[/^(\d+) عنصر متأخر$/g,(m,n)=>n+' late item'+(n==='1'?'':'s')],
[/^الكل \((\d+)\)$/g,'All ($1)'],
[/^(🟢 قوية|🟡 متوسطة|🔴 ضعيفة) \((\d+)\)$/g,(m,a,n)=>({'🟢 قوية':'🟢 Strong','🟡 متوسطة':'🟡 Medium','🔴 ضعيفة':'🔴 Weak'})[a]+' ('+n+')'],
[/^المتوسط (\d+)%$/g,'Average $1%'],
[/🏆 أقوى يوم:/g,'🏆 Strongest day:'],
[/⚠️ أضعف يوم:/g,'⚠️ Weakest day:'],
[/«(.+?)» يحتاج تدخلًا/g,'“$1” needs attention'],
[/^(\d+)% فقط\. صغّر المدة أو انقله لوقت أنسب\.$/g,'$1% only. Shorten the duration or move it to a better time.'],
[/خفّف «(.+?)»: ابدأ بنسخة أقصر لمدة أسبوع\./g,'Lighten “$1”: start with a shorter version for a week.'],
[/خفّف جدول يوم (.+?)\./g,(m,d)=>'Lighten the schedule on '+(({'السبت':'Saturday','الأحد':'Sunday','الاثنين':'Monday','الثلاثاء':'Tuesday','الأربعاء':'Wednesday','الخميس':'Thursday','الجمعة':'Friday','سبت':'Saturday','أحد':'Sunday','اثنين':'Monday','ثلاثاء':'Tuesday','أربعاء':'Wednesday','خميس':'Thursday','جمعة':'Friday'})[d]||d)+'.'],
[/^تأخرت: (.+)$/g,'Late: $1'],
[/^خطة جديدة · (\d)\/(\d)$/g,'New plan · $1/$2'],
[/تنتهي في (.+?) \((\d{4})\) · (\d+) يومًا/g,'Ends on $1 ($2) · $3 days'],
[/ · تبدأ بتاريخ سابق/g,' · starts on a past date'],
[/ · تبدأ مستقبلًا/g,' · starts in the future'],
[/^(التأسيس|التنفيذ): (.+)$/g,(m,a,d)=>(a==='التأسيس'?'Foundation: ':'Execution: ')+d],
[/\((\d+) يومًا\)/g,'($1 days)'],
[/ · بلا بيانات/g,' · no data'],
[/المراحل: (\d+) · الأهداف: (\d+) · العناصر: (\d+) · مرات التنفيذ: (\d+)/g,'Phases: $1 · Goals: $2 · Items: $3 · Completions: $4'],
[/الوقت المتوقع: (.+)$/g,(m,v)=>'Expected time: '+(v==='غير محدد'?'not set':v)],
[/^(سبت|أحد|اثنين|ثلاثاء|أربعاء|خميس|جمعة) (.+)$/g,(m,d,r)=>({'سبت':'Sat','أحد':'Sun','اثنين':'Mon','ثلاثاء':'Tue','أربعاء':'Wed','خميس':'Thu','جمعة':'Fri'})[d]+' '+r],
[/اليوم (\d+) من (\d+)/g,'Day $1 of $2'],
[/✓ (\d+)\/(\d+) منجز/g,'✓ $1/$2 done'],
[/أُنجز (\d+) من (\d+) · جزئي (\d+) · متأخر (\d+)/g,'Done $1 of $2 · Partial $3 · Late $4'],
[/^من (\d+)$/g,'of $1'],
[/^([٠-٩]+) (?:أيام|يومًا|يوم)$/g,(m,n)=>n.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632)+' days'],
[/الأيام الماضية تتلوّن بنسبة الإنجاز، والقادمة بكثافة العناصر مقارنة بالحد اليومي \((\d+)\)\./g,'Past days are colored by completion rate; upcoming days by item density compared with the daily limit ($1).'],
[/🔁 عاداتي \((\d+)\)/g,'🔁 My habits ($1)'],
[/التكرار: كل يوم/g,'Repeat: every day'],
[/^(\d+) مرات أسبوعيًا$/g,'$1 times a week'],
[/^مرة أسبوعيًا$/g,'once a week'],
[/^مرتين أسبوعيًا$/g,'twice a week'],
[/^🔁 (.+)$/g,(m,a)=>'🔁 '+nm(a)],
[/^(يناير|فبراير|مارس|أبريل|مايو|يونيو|يوليو|أغسطس|سبتمبر|أكتوبر|نوفمبر|ديسمبر)(?: ([٠-٩]+))?(?: · (.+))?$/g,(m,mo,y,r)=>({'يناير':'January','فبراير':'February','مارس':'March','أبريل':'April','مايو':'May','يونيو':'June','يوليو':'July','أغسطس':'August','سبتمبر':'September','أكتوبر':'October','نوفمبر':'November','ديسمبر':'December'})[mo]+(y?' '+y.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632):'')+(r?' · '+r.replace(/اليوم (\d+) من (\d+)/,'Day $1 of $2'):'')],
[/^سنة (\d{4})$/g,'Year $1'],
[/AQ\.… أو AIza…/g,'AQ.… or AIza…'],
[/نفّذت «([^»]+)» بالمستوى المثالي/g,(m,a)=>'Did “'+nm(a)+'” at the ideal level'],
[/سلسلتك (\d+) يومًا — احمِها بتنفيذ «([^»]+)» مبكرًا اليوم\./g,(m,n,a)=>'Your streak is '+n+' days — protect it by doing «'+nm(a)+'» early today.'],
[/«([^»]+)» — منفّذة \(أولوية (\d+)\)\./g,(m,a,p)=>'“'+nm(a)+'” — done (priority '+p+').'],
[/«([^»]+)» \(أولوية (\d+)\) لم تُنفَّذ بعد\./g,(m,a,p)=>'“'+nm(a)+'” (priority '+p+') is not done yet.'],
[/لم تُنفّذ «([^»]+)» \(أولوية (\d+)\)/g,(m,a,p)=>'Didn’t do “'+nm(a)+'” (priority '+p+')'],
[/نفّذ النسخة الدنيا من «([^»]+)» قبل نهاية اليوم\./g,(m,a)=>'Do the minimum version of “'+nm(a)+'” before the end of today.'],
[/نفّذ النسخة الدنيا من «([^»]+)» في أقرب فرصة\./g,(m,a)=>'Do the minimum version of “'+nm(a)+'” at the first opportunity.'],
[/(\d+)\. ابدأ غدًا بـ«([^»]+)» في أول وقت\./g,(m,n,a)=>n+'. Start tomorrow with “'+nm(a)+'” at the first opportunity.'],
[/لا تحاسب نفسك على الأمس؛ نفّذ النسخة الدنيا من «([^»]+)» الآن لتستعيد الإيقاع\./g,(m,a)=>'Don’t judge yourself for yesterday; do the minimum version of «'+nm(a)+'» now to get your rhythm back.'],
[/ابدأ غدًا بالنسخة الدنيا من «([^»]+)» قبل أي شيء\./g,(m,a)=>'Tomorrow, start with the minimum version of “'+nm(a)+'” before anything else.'],
[/⏳ متأخرة من اليوم: (.+)$/g,(m,l)=>'⏳ Overdue from today: '+l.split('،').map(x=>nm(x.trim())).join(', ')],
[/⏳ المتبقي: (.+)$/g,(m,l)=>'⏳ Remaining: '+l.split('،').map(x=>nm(x.trim())).join(', ')],
[/أكبر تحسن: «([^»]+)»/g,(m,a)=>'Biggest improvement: “'+nm(a)+'”'],
[/📈 تحسّنت «([^»]+)» \(\+(\d+)% عن الفترة السابقة\)/g,(m,a,p)=>'📈 “'+nm(a)+'” improved (+'+p+'% vs previous period)'],
[/«([^»]+)»: (\d+)\/(\d+) · سلسلة (\d+)/g,(m,a,x,y,s)=>'«'+nm(a)+'»: '+x+'/'+y+' · Streak '+s],
[/قوِّ «([^»]+)» أولًا بنسختها الدنيا — أضعف حلقة \((\d+)%\)\./g,(m,a,p)=>'Strengthen “'+nm(a)+'” first with its minimum version — weakest link ('+p+'%).'],
[/تحتاج (\d+) تنفيذًا إضافيًا لتبلغ (\d+)% خلال (\d+) يومًا\./g,(m,n,p,d)=>'You need '+n+' more completions to reach '+p+'% within '+d+' days.'],
[/🧬 هوية «([^»]*)»: ([\d.]+)\/100(?: \(من (\d+) عادات\))?/g,(m,a,v,n)=>'🧬 Identity “'+nm(a)+'”: '+v+'/100'+(n?' (from '+n+' habits)':'')],
[/هويتك الأساسية «([^»]*)» عند ([\d.]+)\/100 — ركّز عاداتك عليها قبل الهوايات\./g,(m,a,v)=>'Your core identity “'+nm(a)+'” is at '+v+'/100 — focus your habits on it before hobbies.'],
[/الأقوى «([^»]*)» \(([\d.]+)\) والأضعف «([^»]*)» \(([\d.]+)\) — خصّص للأضعف عادة صغيرة يوميًا\./g,(m,a,x,b,y)=>'Strongest “'+nm(a)+'” ('+x+') and weakest “'+nm(b)+'” ('+y+') — give the weakest a small daily habit.'],
[/هوية «([^»]*)» بلا عادات — اربط بها عادة لتبدأ تتشكل\./g,(m,a)=>'Identity “'+nm(a)+'” has no habits — link a habit to it so it starts to form.'],
[/(\d+) تصويتًا لهذه الهوية من (\d+) فرصة \((\d+) يومًا\)/g,(m,a,b,c)=>a+' votes for this identity out of '+b+' chances ('+c+' days)'],
[/أنت هذه الهوية بنسبة \(([^)]+)\)/g,(m,l)=>'You are this identity at ('+(LV[l]||l)+')'],
[/^(.+?) · بدأت (.+)$/g,(m,a,d)=>nm(a)+' · started '+d],
[/(🌅) صباحًا \(طاقتك الأعلى\)/g,'$1 Morning (your peak energy)'],
[/▲ \+([\d.]+) في هذا اليوم/g,'▲ +$1 on this day'],
[/▼ (\d+) عن الفترة السابقة/g,'▼ $1 vs previous period'],
[/\(▲ (\d+) عن السابق\)/g,'(▲ $1 vs previous)'],
[/\(▼ (\d+) عن السابق\)/g,'(▼ $1 vs previous)'],
[/^من (\d+) مخطط(?: · \+(\d+) إضافية)?$/g,(m,a,b)=>'of '+a+' planned'+(b?' · +'+b+' extra':'')],
[/🏆 أفضل:/g,'🏆 Best:'],
[/⚠️ أسوأ:/g,'⚠️ Worst:'],
[/🏆 الأطول (\d+) (?:يومًا|يوم|أيام)/g,(m,n)=>'🏆 Longest '+n+days(n)],
[/أسبوع (\d+)/g,'Week $1'],
[/شفافية طبقة الخلفية: (\d+)%/g,'Background layer opacity: $1%'],
[/تشتتات: (\d+)/g,'Distractions: $1'],
[/📊 طلبات: (\d+) · من الكاش: (\d+) · فشل الكل: (\d+) · إجابات محلية: (\d+)/g,'📊 Requests: $1 · From cache: $2 · All failed: $3 · Local answers: $4'],
[/المزاج: (.+?) · التقييم (.+)$/g,'Mood: $1 · Rating $2'],
[/حالتك السلوكية: (.+)$/g,(m,s)=>'Your behavioral state: '+(BS[s.trim()]||s)],
[/المتوسط (\d+)% · النصف الأول (\d+)% والثاني (\d+)% · أيام مسجلة (\d+)\/(\d+) · العادات النشطة (\d+) · الثقة: (عالية|متوسطة|منخفضة)\. هذا وصف لبياناتك وليس تشخيصًا\./g,(m,a,b,c,x,y,n,cf)=>'Average '+a+'% · First half '+b+'% and second '+c+'% · Logged days '+x+'/'+y+' · Active habits '+n+' · Confidence: '+CF[cf]+'. This describes your data; it is not a diagnosis.'],
[/اكتمال البيانات (\d+)% · الثقة: (عالية|متوسطة|منخفضة)/g,(m,a,cf)=>'Data completeness '+a+'% · Confidence: '+CF[cf]],
[/سجّلت (\d+) من آخر (\d+) يومًا فقط\. الأيام غير المسجلة لا تُحتسب فشلًا، لكن التحليل أقل ثقة\. سجّل يوميًا ولو بالحد الأدنى\./g,(m,a,b)=>'You logged only '+a+' of the last '+b+' days. Unlogged days are not counted as failures, but the analysis is less reliable. Log daily, even at the minimum.']
];
window.tx=function(s){
 s=String(s);
 try{
  if(AR.test(s)&&typeof LG==='function'&&LG()==='en'){
   const k=s.trim();
   let v=D[k];
   if(v==null&&typeof tab!=='undefined'&&tab==='set')v=COL[k];
   if(v==null){let r=k;for(const[re,f]of RG){re.lastIndex=0;r=r.replace(re,f)}if(r!==k)v=r}
   if(v!=null)return s.replace(k,()=>v);
  }
 }catch(e){}
 return prev(s);
};
setTimeout(()=>{try{if(typeof LG==='function'&&LG()==='en')render()}catch(e){}},0);
}catch(e){console.error('EN completion layer 2',e)}})();
;
/* ---- hm-en-layer3 ---- */
/* English completion layer 3 — additive only. Whole-phrase translations for strings that still showed Arabic (or half Arabic / half English)
   in English mode: Customization Studio, week/coach/notes leftovers, favorites/pin labels. A translation from an earlier layer always wins;
   this only fills what is still Arabic. Nothing stored is changed; it only affects what is displayed when the language is English. */
(function(){try{
const AR=/[\u0600-\u06FF]/,prev=window.tx;
if(typeof prev!=='function')return;
const M={"🗓️ الأسبوع الحالي": "🗓️ Current week", "📆 الشهر الحالي": "📆 Current month", "♾️ دائمة": "♾️ Permanent", "الودجات": "Widgets", "📍 ثبّت": "📍 Pin", "📌 مثبّتة": "📌 Pinned", "لم أنفذها": "Not done", "⭐ اتضافت للمفضلة": "⭐ Added to favorites", "اتضافت للمفضلة": "Added to favorites", "اتشالت من المفضلة": "Removed from favorites", "السابقة": "Previous", "📅 نسبة الإنجاز في الأيام": "📅 Daily completion rate", "اضغط يومًا لعرض تفاصيله": "Tap a day to see its details", "أقل من 40%": "Under 40%", "90% فأكثر": "90% or more", "🧠 ما تعلمه المدرب من تفاعلاتك": "🧠 What the Coach learned from your interactions", "🧠 ما تعلمه Coach من تفاعلاتك": "🧠 What the Coach learned from your interactions", "ستظهر هنا تفضيلاتك وتصحيحاتك المفيدة التي يتعلمها من المحادثات.": "Your preferences and useful corrections learned from conversations will appear here.", "مسح ما تعلمه عني": "Clear what it learned about me", "🎛️ استوديو التخصيص": "🎛️ Customization Studio", "🎨 الألوان والثيمات": "🎨 Colors & Themes", "⚫ أسود AMOLED": "⚫ AMOLED Black", "📜 ورقي دافئ": "📜 Warm Paper", "💜 نيون": "💜 Neon", "⚪ بسيط": "⚪ Simple", "🌸 مرجان": "🌸 Coral", "🌿 غابة ليلية": "🌿 Night Forest", "اللون الأساسي": "Primary color", "لون ثانوي": "Secondary color", "لون ثالث": "Third color", "الخلفية": "Background", "لون الكروت": "Card color", "لون النص": "Text color", "🔤 الخط والشكل": "🔤 Font & Shape", "نوع الخط": "Font type", "Amiri (كلاسيكي)": "Amiri (Classic)", "خط النظام": "System font", "استدارة الكروت": "Card roundness", "بدون ظلال": "No shadows", "بدون حركات وانتقالات": "No animations or transitions", "عرض مضغوط": "Compact view", "🏷️ اسم التطبيق": "🏷️ App name", "🧭 الشريط السفلي": "🧭 Bottom bar", "غيّر الأيقونة والاسم، أخفِ أو رتّب الأزرار": "Change icons and names, hide or reorder buttons", "✏️ غيّر أي كلمة في التطبيق": "✏️ Change any word in the app", "اكتب الكلمة الأصلية وبدّلها بالكلمة اللي تعجبك — تتطبّق في كل الشاشات": "Type the original word and replace it with the one you like — it applies on every screen", "🙈 إخفاء أي عنصر": "🙈 Hide any element", "اضغط على أي عنصر في أي شاشة لتحديده، وبعدين اضغط «إخفاء». وتقدر تتنقّل بين الشاشات من زر 🧭": "Tap any element on any screen to select it, then tap “Hide”. You can move between screens with the 🧭 button.", "🎯 ابدأ اختيار العناصر": "🎯 Start selecting elements", "🧑‍💻 CSS مخصص (متقدّم)": "🧑‍💻 Custom CSS (advanced)", "✨ مظهر رقمي ذكي": "✨ Smart digital look", "باليتات جاهزة + توليد ألوان ذكي + وضع تلقائي": "Ready-made palettes + smart color generation + Auto mode", "🧊 زجاجي": "🧊 Glass", "🌅 غروب": "🌅 Sunset", "🍃 نعناع": "🍃 Mint", "🖥️ تيرمنال": "🖥️ Terminal", "🌊 محيط": "🌊 Ocean", "🍇 عنب": "🍇 Grape", "🪄 ولّد باليت من اللون الأساسي": "🪄 Generate a palette from the primary color", "🎲 عشوائي": "🎲 Random", "👁️ لون نص تلقائي (تباين مناسب للخلفية)": "👁️ Auto text color (suitable contrast with the background)", "🌗 الوضع التلقائي": "🌗 Auto mode", "حسب النظام": "Follow system", "حسب الوقت (نهار/ليل)": "By time (day/night)", "🧊 زجاجي (Glassmorphism)": "🧊 Glass (Glassmorphism)", "💡 توهّج نيون": "💡 Neon glow", "🌈 خلفية متدرجة": "🌈 Gradient background", "▦ خلفية شبكة نقطية": "▦ Dot-grid background", "سُمك الخط": "Font weight", "تباعد الأسطر": "Line spacing", "الألوان الأساسية وباقي الخط والشكل في الأقسام اللي فوق.": "The main colors and the rest of font and shape are in the sections above.", "💡 فكرة اليوم — التحكم الكامل": "💡 Idea of the day — full control", "أنت اللي بتقرر إيه يظهر وإزاي ومتى.": "You decide what shows up, how, and when.", "إظهار فكرة اليوم": "Show idea of the day", "المصادر": "Sources", "✅ 📖 آيات": "✅ 📖 Verses", "✅ 🕌 أحاديث": "✅ 🕌 Hadiths", "✅ 💬 حِكم وأقوال": "✅ 💬 Wisdom & sayings", "✅ ✍️ أفكاري": "✅ ✍️ My ideas", "طريقة الاختيار": "Selection method", "🧠 ذكي (حسب حالتك اليوم)": "🧠 Smart (based on your state today)", "🔢 تسلسلي": "🔢 Sequential", "بتتغيّر": "It changes", "كل مرة أفتح التطبيق": "Every time I open the app", "من مفضلتي ⭐ بس": "From my ⭐ favorites only", "📌 فيه فكرة مثبّتة": "📌 There is a pinned idea", "قالب «تطبيق اليوم»": "Template “Apply today”", "«تطبيق اليوم»": "“Apply today”", "{عادة} و{سلسلة} بيتبدلوا تلقائي. سيبه فاضي للنص الذكي الأصلي.": "The tags {عادة} (habit) and {سلسلة} (streak) are replaced automatically. Leave it empty for the original smart text.", "↩ رجّع إعدادات الفكرة للأصل": "↩ Reset idea settings to default", "🎨 شكل فكرة اليوم": "🎨 Idea of the day style", "الأجزاء الظاهرة": "Visible parts", "المصدر": "Source", "المعنى": "Meaning", "حجم النص": "Text size", "المحاذاة": "Alignment", "يمين": "Right", "وسط": "Center", "شمال": "Left", "الخط": "Font", "النظام": "System", "النمط": "Style", "💡 متوهج": "💡 Glowing", "🌈 متدرج": "🌈 Gradient", "⬜ بسيط": "⬜ Simple", "لون الإطار والمصدر": "Border & source color", "✍️ أفكاري ومكتبة الأفكار": "✍️ My ideas & idea library", "ضيف فكرتك (حكمة، هدف، اقتباس) وهتدخل في الدوران.": "Add your idea (wisdom, goal, quote) and it joins the rotation.", "💬 حكمة": "💬 Wisdom", "❝ اقتباس": "❝ Quote", "📖 آية": "📖 Verse", "🕌 حديث": "🕌 Hadith", "كل الحالات": "All states", "ثبات": "Steady", "اندفاع": "Momentum", "راحة": "Rest", "💾 حفظ ومشاركة": "💾 Save & share", "📋 نسخ كود تصميمي": "📋 Copy design code", "📥 استيراد كود تصميم": "📥 Import design code", "🗑 رجوع للأصلي": "🗑 Restore original", "اسم التطبيق في الشريط العلوي": "App name in the top bar", "الكلمة الحالية": "Current word", "الكلمة الجديدة": "New word", "نص الفكرة": "Idea text", "مثال: ابدأ بـ{عادة} الآن — سلسلتك {سلسلة} يوم": "Example: Start {عادة} now — your streak is {سلسلة} days", "المصدر (اختياري: اسمك / كتاب)": "Source (optional: your name / a book)", "المعنى أو التوضيح (اختياري)": "Meaning or explanation (optional)", "🔍 ابحث في كل الأفكار (للتفضيل والتثبيت)": "🔍 Search all ideas (to favorite and pin)", "نظام تخطيط حياتك": "Your life planning system", "🧭 نظرة": "🧭 Overview", "📊 التحليل الشامل": "📊 Full analysis", "إنجاز اليوم": "Today's progress", "التغيّر عن الأسبوع السابق": "Change from last week", "أيام متتالية فوق 70%": "Consecutive days above 70%", "عجلة الحياة": "Wheel of life", "اضغط مجالًا لفتح خطته": "Tap an area to open its plan", "＋ ابدأ خطة": "＋ Start a plan", "العبادة والروح": "Worship & spirit", "العمل والمهنة": "Work & career", "التعلم والمهارات": "Learning & skills", "الأسرة والعلاقات": "Family & relationships", "الراحة والمتعة": "Rest & fun", "المدى الزمني": "Time horizon", "ربع سنة": "Quarter", "نصف سنة": "Half a year", "🤖 المدرب الذكي": "🤖 Smart Coach", "🔗 ربط عاداتي": "🔗 Link my habits", "اكتب الاسم": "Enter a name", "لا عادات بعد.": "No habits yet.", "👤 الحساب والملف الشخصي": "👤 Account & profile", "مثال: تحسين اللياقة": "Example: improve fitness", "📅 التقويم": "📅 Calendar", "فتح هذا اليوم": "Open this day", "🔥 خريطة السنة": "🔥 Year map"};
const OUT=new Set(Object.values(M));
const FB='أول عادة في قائمتك',FBE='the first habit on your list';
const PER={'الأسبوع':'Weekly','الشهر':'Monthly','الفترة':'Period','اليوم':'Daily','الأسبوعي':'Weekly','الشهري':'Monthly','أسبوعي':'Weekly','شهري':'Monthly','ربع سنوي':'Quarterly','سنوي':'Yearly','الربع':'Quarterly','السنة':'Yearly','Weekly':'Weekly','Monthly':'Monthly','Quarter':'Quarterly','Yearly':'Yearly'};
const RG=[
 [/^ابدأ اليوم بـ(.+?) — دقيقتان تكفي لكسر الجمود\.$/,(m,n)=>'Start today with '+(n===FB?FBE:n.replace(/^«(.*)»$/,'“$1”'))+' — two minutes is enough to break the inertia.'],
 [/^(\d+) خطة نشطة · (\d+) من (\d+) مجالات مفعّلة$/,(m,a,b,c)=>a+(a==='1'?' active plan':' active plans')+' · '+b+' of '+c+' areas enabled'],
 [/^(?:متوسط|Medium) (\d+) (?:أيام|يوم|days)$/,'Average $1 days'],
 [/^تقدم الهدف: (\d+)%$/,'Goal progress: $1%'],
 [/^🧠 (?:تحليل )?(.+?) (?:بالذكاء الاصطناعي|AI analysis)$/,(m,p)=>PER[p]?'🧠 '+PER[p]+' AI analysis':null]
];
window.tx=function(s){
 s=String(s);
 if(AR.test(s)&&OUT.has(s.trim()))return s;
 let r;
 try{r=prev(s)}catch(e){r=s}
 try{
  if(AR.test(r)&&typeof LG==='function'&&LG()==='en'){
   const k=s.trim();let v=M[k];
   if(v==null)for(const[re,f]of RG){const m=k.match(re);if(m){v=typeof f==='string'?k.replace(re,f):f.apply(null,m);if(v!=null)break}}
   if(v!=null)return s.replace(k,()=>v);
   if(s.includes(FB)){const q=s.split(FB).join(FBE);const q2=prev(q);return AR.test(q2)?q:q2}
  }
 }catch(e){}
 return r;
};
setTimeout(()=>{try{if(typeof LG==='function'&&LG()==='en')render()}catch(e){}},0);
}catch(e){console.error('EN completion layer 3',e)}})();
