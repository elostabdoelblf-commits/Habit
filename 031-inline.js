/* ---- inline ---- */
(function(){
/* ---------- helpers ---------- */
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const isAr=()=>{try{return LG()==='ar'}catch(x){return true}};
const loc=()=>isAr()?'ar-EG-u-nu-latn':'en-GB';
/* ---------- 1) date fields: show a clean formatted value, native picker underneath ---------- */
function fmtDP(i){const v=i.value;if(!v)return '';
try{if(i.type==='month'){return new Date(v+'-01T12:00').toLocaleDateString(loc(),{month:'long',year:'numeric'})}
return new Date(v+'T12:00').toLocaleDateString(loc(),{day:'numeric',month:'long',year:'numeric'})}catch(x){return v}}
function syncDP(i){const w=i.parentNode;if(!w||!w.classList.contains('dp'))return;const t=w.querySelector('.tx'),box=w.querySelector('.dpv'),f=fmtDP(i),show=f||(isAr()?'اختر التاريخ':'Pick a date');
if(t.textContent!==show)t.textContent=show;box.classList.toggle('em',!f);w.classList.toggle('hv',!!f&&i.id==='f_en')}
function enhDP(i){if(i.dataset.dp)return;i.dataset.dp='1';const w=document.createElement('span');w.className='dp';i.parentNode.insertBefore(w,i);
const box=document.createElement('span');box.className='dpv';box.setAttribute('aria-hidden','true');box.innerHTML='<span class="ci">📅</span><span class="tx"></span>';
w.appendChild(box);w.appendChild(i);
const lb=w.previousElementSibling;if(lb&&lb.tagName==='LABEL')i.setAttribute('aria-label',lb.textContent.trim());
if(i.id==='f_en'){const x=document.createElement('button');x.type='button';x.className='dpx';x.textContent='✕';x.setAttribute('aria-label',isAr()?'مسح التاريخ':'Clear date');
x.onclick=ev=>{ev.preventDefault();ev.stopPropagation();i.value='';i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}));syncDP(i)};w.appendChild(x)}
i.addEventListener('click',()=>{try{i.showPicker&&i.showPicker()}catch(x){}});
['input','change'].forEach(n=>i.addEventListener(n,()=>syncDP(i)));syncDP(i)}
let q=0;const scan=()=>{q=0;document.querySelectorAll('input[type=date],input[type=month]').forEach(i=>{enhDP(i);syncDP(i)})};
new MutationObserver(()=>{if(!q)q=requestAnimationFrame(scan)}).observe(document.body,{childList:true,subtree:true});scan();

/* ---------- 2) one step per day, tied to the quote shown ---------- */
const ST=[
['اختر مكانًا ووقتًا ثابتين لـ«{h}» ونفّذها فيهما اليوم.','اكتب بجملة واحدة: أين ومتى ستنفّذ «{h}» غدًا؟','نفّذ «{h}» في المكان نفسه الذي نفّذتها فيه أمس وبنفس التوقيت تقريبًا.'],
['سجّل رقم يومك الحالي في «{h}» ولا تنتظر نتيجة سريعة.','نفّذ «{h}» اليوم مهما كان مزاجك؛ الطريق أطول من يوم.','اكتب منذ كم يومًا تمارس «{h}»، وحدّد موعد مراجعتك بعد أسبوع.'],
['إن فاتك شيء بالأمس فنفّذ اليوم النسخة الصغيرة من «{h}» وكأن شيئًا لم يكن.','لا تعوّض ما فات؛ نفّذ «{h}» بحجمها الطبيعي فقط.','اكتب جملة تسامح بها نفسك على أي تعثر، ثم ابدأ «{h}».'],
['اختصر «{h}» إلى أصغر نسخة تستغرق دقيقتين ونفّذها الآن.','قلّل خطوات البدء في «{h}» إلى خطوتين فقط.','جهّز مسبقًا كل ما تحتاجه لـ«{h}» لتبدأ بحركة واحدة.'],
['اكتب: «إذا ...، فسأنفّذ {h}» وحدّد المحفز بدقة.','اربط «{h}» بحدث ثابت في يومك كالصلاة أو الغداء.','جرّب صيغة: «إذا شعرت بالتسويف فسأبدأ {h} لدقيقتين فقط».'],
['حدّد رقمًا واضحًا لـ«{h}» اليوم: كم دقيقة أو كم مرة؟','ارفع هدف «{h}» قليلًا عن أمس، بشرط أن يبقى ممكنًا.','اكتب هدف «{h}» لهذا الأسبوع كرقم مع معيار نجاح.'],
['سجّل «{h}» فور الانتهاء منها، لا في آخر اليوم.','دوّن في سطر واحد كيف سارت «{h}» اليوم.','راجع آخر 7 أيام من «{h}» وحدّد نقطة تحسين واحدة.'],
['إن تعثرت في «{h}» فكلّم نفسك كما تكلّم صديقًا، ثم أعد المحاولة.','اكتب ما تعلّمته من آخر تعثر في «{h}» بدل لوم نفسك.','اختر لـ«{h}» نسخة أخف اليوم إن كان يومك مرهقًا.'],
['غيّر شيئًا في بيئتك يسهّل «{h}» ولا تعتمد على الإرادة وحدها.','أبعد عن نظرك مشتتًا واحدًا قبل أن تبدأ «{h}».','ضع أدوات «{h}» في مكان ظاهر قريب منك.'],
['نم الليلة قبل موعدك المعتاد بنصف ساعة لتنفّذ «{h}» غدًا بتركيز أفضل.','أطفئ الشاشات قبل النوم بنصف ساعة لتنجح في «{h}» غدًا.','حدّد وقت نوم ثابتًا الليلة واكتبه.'],
['إن شعرت برغبة تعطّل «{h}» فانتظر 10 دقائق وراقبها دون استجابة.','حين تأتيك الرغبة قل: «هذه موجة وستمرّ»، ثم تابع «{h}».','جهّز بديلًا صغيرًا تفعله حين تشتد الرغبة.'],
['نفّذ «{h}» اليوم وقل لنفسك: «هذا ما يفعله الشخص الذي أريد أن أكونه».','اكتب هويتك في سطر، ثم نفّذ فعلًا صغيرًا من «{h}» يثبتها.','اختر فعلًا واحدًا اليوم يشبه الشخص الذي تريد أن تصبحه.'],
['تحرّك 10 دقائق اليوم: مشي أو تمارين خفيفة.','اجعل النشاط البدني جزءًا من «{h}» أو بعدها مباشرة.','اصعد الدرج أو امشِ بدل الركوب في مشوار قصير اليوم.'],
['اربط «{h}» بعادة تفعلها كل يوم، وبعدها احتفل فورًا.','احتفل بعد «{h}» بحركة أو كلمة إيجابية مثل «أحسنت!».','اكتب: «بعد أن ...، سأنفّذ {h}» ثم طبّقها.'],
['نفّذ «{h}» اليوم كأنها أمر اعتيادي لا يحتاج إلى قرار.','كرّر «{h}» اليوم دون تفاوض مع نفسك.','ارفع جودة «{h}» اليوم قليلًا بدل زيادة الكمية.'],
['نفّذ «{h}» ولو لخمس دقائق؛ الاستمرار أهم من الحجم.','اجعل «{h}» اليوم بحجم يمكنك الاستمرار عليه شهرًا.','اختر عادة واحدة وحافظ عليها بدل البدء بثلاث جديدة.'],
['اختر أنفع مهمة لك اليوم وابدأ بها قبل غيرها.','اسأل نفسك: أي عادة هي الأنفع لي الآن؟ ثم ابدأ بها.','احذف من قائمة اليوم مهمة واحدة لا تنفعك.'],
['خفّف «{h}» اليوم إلى مستوى تطيقه وتستمر عليه.','ضع حدًّا أعلى لـ«{h}» اليوم حتى لا ترهق نفسك.','اجعل راحة اليوم جزءًا من خطتك لا مكافأة على الإنجاز.'],
['اسعَ اليوم في «{h}» بقدر ما تستطيع، والنتائج تأتي لاحقًا.','اكتب ما سعيت إليه اليوم في «{h}» ولو كان صغيرًا.','ركّز اليوم على ما تفعله في «{h}» لا على النتيجة.'],
['بمجرد أن تنتهي من مهمة، ابدأ «{h}» مباشرة.','املأ أول فراغ في يومك بـ«{h}».','حدّد ما ستبدأ به فور انتهاء آخر مهمة اليوم.'],
['غيّر تفصيلة واحدة في روتينك اليوم تخدم «{h}».','ابدأ بنفسك: اختر سلوكًا واحدًا وعدّله اليوم.','اكتب عادة تريد تغييرها وأول خطوة صغيرة نحوها.'],
['جاهد نفسك دقائق في «{h}» حتى لو لم ترغب.','نفّذ «{h}» في الوقت الذي تميل فيه إلى التأجيل.','ابدأ «{h}» فور أن تتذكرها وقبل أن تفكر.'],
['ابدأ «{h}» الآن بأصغر خطوة ممكنة.','اكتب أول خطوة نحو هدفك الكبير ونفّذها اليوم.','قسّم «{h}» إلى ثلاث خطوات صغيرة وابدأ بالأولى.'],
['افعل اليوم شيئًا صغيرًا تؤجّله خوفًا منه.','ابدأ «{h}» الآن قبل أن تجد سببًا للتأجيل.','اكتب ما يخيفك في «{h}» ثم نفّذ منه جزءًا صغيرًا.'],
['حدّد عائقًا واحدًا أمام «{h}» وحوّله إلى خطوة تنفّذها.','إن واجهت عقبة اليوم فاسأل: ما الذي أتعلّمه منها؟','اكتب بديلًا جاهزًا لـ«{h}» إن تعطلت خطتك.'],
['امنح «{h}» اليوم وقتًا صغيرًا بصبر دون استعجال النتيجة.','لا تقارن نفسك بغيرك اليوم؛ قارن بنفسك أمس.','سجّل تحسنًا صغيرًا واحدًا في «{h}» منذ الأسبوع الماضي.'],
['افعل اليوم الفعل الذي تريده أن يصير طبعًا: «{h}».','كرّر «{h}» عمدًا ولو بلا حماس.','اختر صفة تريدها واكتب فعلًا يمارسها اليوم.'],
['إن أخفقت في «{h}» فاكتب الدرس وجرّب مجددًا.','اعتبر كل محاولة اليوم معلومة جديدة لا حكمًا عليك.','اكتب آخر إخفاق لك وما ستغيّره في المحاولة القادمة.'],
['حسّن نظامًا واحدًا اليوم: مكان «{h}» أو وقتها أو أدواتها.','اكتب نظام «{h}» في ثلاثة أسطر: متى وأين وماذا.','أزل خطوة زائدة بينك وبين «{h}».'],
['نفّذ «{h}» اليوم واعدّها صوتًا لهويتك الجديدة.','اكتب «أنا شخص ...» ثم صوّت لها بفعل صغير.','سجّل اليوم فعلًا واحدًا يؤكد هويتك.']];
const prevPhrase=window.dailyPhrase,prevStep=window.dailyStep;
window.dailyPhrase=function(d){const r=prevPhrase(d),n=Math.floor(Date.parse(d+'T12:00:00Z')/864e5),i=n%ST.length,v=Math.floor(n/ST.length)%3;
if(S.dq&&S.dq[d]&&S.dq[d].l==='ar')return r;
const H=S.habits.filter(h=>!h.ar).map(h=>h.name).filter(Boolean),h=H.length?H[n%H.length]:'عادتك الأهم';
return[r[0],r[1],'خطوتك اليوم: '+ST[i][v].split('{h}').join(h)]};
/* ---------- 3) today header + step card ---------- */
const WC=['#a855f7','#14b8a6','#6366f1','#f59e0b','#ec4899','#22c55e','#3b82f6']; /* Sun..Sat */
function dhStats(){try{const pp=pts([date]),pc=bp([date].filter(d=>d<=TE())),all=[...S.habits.filter(b=>(date>=b.created||date>=T||date>=addD(T,-400))&&inWin(ver(b,date),date)).map(b=>!!((lg(date,b.id)||{}).l>0)),...((S.days[date]||{}).tasks||[]).map(t=>!!t.d)],rem=all.filter(x=>!x).length;
return `<div class="dh-s"><div>${rem?`⏳ باقي <b>${rem}</b>`:'✅ <b>تم كله</b>'}</div><div>⭐ <b>${pp[0]}</b> / ${pp[1]} نقطة</div><div>📈 <b>${pc==null?'—':pc+'%'}</b> تقييم يومي</div></div>`}catch(x){return ''}}
function dateHeader(){const d=new Date(date+'T12:00'),ar=isAr(),L=loc(),isT=date===T;
const wd=d.toLocaleDateString(L,{weekday:'long'}),mon=d.toLocaleDateString(L,{month:'long'}),full=d.toLocaleDateString(L,{day:'numeric',month:'long',year:'numeric'});
let hj='';try{hj='🌙 '+new Intl.DateTimeFormat(ar?'ar-SA-u-ca-islamic-umalqura-nu-latn':'en-u-ca-islamic-umalqura',{day:'numeric',month:'long',year:'numeric'}).format(d)}catch(x){}
const y=d.getFullYear(),doy=Math.round((Date.UTC(y,d.getMonth(),d.getDate())-Date.UTC(y,0,0))/864e5),tot=((y%4===0&&y%100!==0)||y%400===0)?366:365;
const t0=new Date(Date.UTC(y,d.getMonth(),d.getDate())),dn=(t0.getUTCDay()+6)%7;t0.setUTCDate(t0.getUTCDate()-dn+3);const wk=1+Math.round(((t0-Date.UTC(t0.getUTCFullYear(),0,4))/864e5-3+((new Date(Date.UTC(t0.getUTCFullYear(),0,4)).getUTCDay()+6)%7))/7);
const hr=new Date().getHours(),nm=(S.set&&S.set.name)?'، '+esc(S.set.name):'';
const g=isT?(hr<5?'سهر موفق 🌙':hr<12?'صباح الخير ☀️':hr<17?'نهارك سعيد 🌤️':hr<20?'مساء الخير 🌇':'مساء النور 🌙')+nm:(date<T?'يوم سابق 🕘':'يوم قادم 🔮');
const pc=Math.round(100*doy/tot);
return `<div class="dh" style="--c:${dayColor(date)}"><div class="dh-r"><div class="dh-tile"><div class="dh-m">${esc(mon)}</div><div class="dh-d">${d.getDate()}</div></div><div class="dh-b"><div class="dh-g">${g}</div><div class="dh-w">${esc(wd)}</div><div class="dh-f">${esc(full)}</div>${hj?`<div class="dh-h">${esc(hj)}</div>`:''}</div><div class="dh-l">${dhStats()}<div class="dh-n"><button aria-label="اليوم السابق" onclick="date=addD(date,-1);render();scrollTo(0,0)"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3l5 5-5 5"/></svg></button><button aria-label="اليوم التالي" onclick="date=addD(date,1);render();scrollTo(0,0)"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3L5 8l5 5"/></svg></button></div></div></div><div class="dh-p"><span>يوم ${doy} من ${tot}</span><div class="bar"><i style="width:${pc}%"></i></div><span>الأسبوع ${wk}</span></div>${isT?'':`<button class="dh-t" onclick="date=T;render();scrollTo(0,0)">⤺ الرجوع إلى اليوم</button>`}</div>`}
function stepCard(v){return;const hero=v.querySelector(':scope>.hero');if(!hero)return;
const el=[...hero.children].find(c=>/^\s*💡/.test(c.textContent));if(!el||el.classList.contains('stp'))return;
const tx0=el.textContent.replace(/^\s*💡\s*/,'').replace(/^خطوتك اليوم:\s*/,'').trim();
const qt=[...hero.children].filter(c=>c!==el).map(c=>c.textContent).join(' '),qm=qt.match(/«([^»]+)»/),tf=qm?stepFor(qm[1],date):null,tx=tf?tf.s:tx0;
S.sdn=S.sdn||{};const dn=!!S.sdn[date];
el.removeAttribute('style');el.className='stp';
el.innerHTML=`<div class="stp-h"><span>💡 خطوة اليوم</span><span class="stp-k">من وحي العبارة${tf?" · "+tf.l:""}</span></div><div class="stp-t">${esc(tx)}</div><button class="stp-b${dn?' on':''}" onclick="S.sdn=S.sdn||{};S.sdn[date]=S.sdn[date]?0:1;save();render()">${dn?'✓ نفّذتها':'نفّذت الخطوة'}</button>`}

const dn=d=>Math.floor(Date.parse(d+'T12:00:00Z')/864e5);
function dayColor(d){if(window.pmDayColor)return pmDayColor(d);return 'hsl('+Math.round((dn(d)*137.508)%360)+',68%,52%)'}
const TH=[
[/هوية|أنا شخص|شخصية|تصبح|تصير/,'الهوية',['نفّذ «{h}» اليوم واعدّها صوتًا لهويتك الجديدة.','اكتب «أنا شخص …» ثم صوّت لها بفعل صغير في «{h}».','اسأل نفسك قبل «{h}»: ماذا يفعل الشخص الذي أريد أن أكونه؟','سجّل اليوم فعلًا واحدًا يؤكد هويتك في «{h}».']],
[/فشل|إخفاق|تعثر|سقط|سقوط|خطأ|أخطاء|انهض/,'التعثّر',['إن تعثرت في «{h}» فاكتب السبب في سطر وجرّب مجددًا الآن.','اعتبر تعثر الأمس معلومة لا حكمًا: ما الذي سيتغيّر اليوم في «{h}»؟','نفّذ نسخة دقيقتين من «{h}» ولا تفوّت مرتين.','اكتب بديلًا جاهزًا لـ«{h}» إن تعطلت خطتك.']],
[/عادة|تلقائي|تكرار|تتشكل|تتكون|سلوك/,'التلقائية',['نفّذ «{h}» اليوم في نفس الوقت والمكان؛ التكرار في سياق ثابت يصنع التلقائية.','سجّل تنفيذ «{h}» فور الانتهاء؛ كل تكرار يقرّبك من التلقائية.','اكتب محفز «{h}»: بعد (ماذا) سأفعل (ماذا).','اربط «{h}» بعادة ثابتة عندك ونفّذهما معًا اليوم.']],
[/صبر|ببطء|الزمن|الوقت|تدريج|النتائج/,'الصبر',['امنح «{h}» اليوم وقتًا صغيرًا بصبر دون استعجال النتيجة.','قارن «{h}» اليوم بنفسك أمس لا بغيرك.','سجّل تحسنًا صغيرًا واحدًا في «{h}» منذ الأسبوع الماضي.','نفّذ «{h}» لأجل التكرار لا لأجل النتيجة.']],
[/ابدأ|بداية|خطوة|صغير|بسيط|رحلة/,'البداية',['ابدأ «{h}» الآن بأصغر نسخة ممكنة: دقيقتان فقط.','اجعل أول خطوة في «{h}» أسهل من الرفض.','جهّز أدوات «{h}» أمامك ثم ابدأ فورًا.','ابدأ «{h}» قبل فتح الهاتف.']],
[/استمرار|المداومة|داوم|الثبات|كل يوم|يومي|بانتظام/,'الاستمرار',['نفّذ «{h}» اليوم مهما كان مزاجك؛ الاستمرار أهم من الكمال.','إن فاتتك «{h}» أمس فنفّذها اليوم دون نقاش.','احمِ سلسلتك: نفّذ «{h}» ولو بنسختها الدنيا.','ثبّت موعدًا واحدًا لـ«{h}» وضع له تذكيرًا.']],
[/نظام|بيئة|خطة|روتين|مكان|محفز|ترتيب/,'النظام',['حسّن نظامًا واحدًا اليوم: مكان «{h}» أو وقتها أو أدواتها.','اكتب نظام «{h}» في ثلاثة أسطر: متى وأين وماذا.','أزل خطوة زائدة بينك وبين «{h}».','حضّر ما يلزم لـ«{h}» قبل النوم.']],
[/انضباط|إرادة|عزيمة|كسل|مقاومة|حماس|دافع|مزاج/,'الانضباط',['نفّذ «{h}» رغم الكسل؛ الانضباط يُبنى حين لا تشعر بالرغبة.','ابدأ «{h}» بقاعدة الخمس دقائق ثم قرّر.','اكتب سبب «{h}» أمامك قبل البدء.','كافئ نفسك بشيء بسيط فور إنهاء «{h}».']],
[/تركيز|انتباه|تشتت|أولوي|هدف/,'التركيز',['خصّص 25 دقيقة بلا مشتتات لـ«{h}».','أغلق الإشعارات أثناء «{h}» حتى تنتهي.','اكتب هدفًا صغيرًا واضحًا لـ«{h}» قبل البدء.','ركّز على جودة «{h}» لا كميتها اليوم.']]];
const TG=[/./,'اليوم',['نفّذ «{h}» اليوم بالحد الأدنى على الأقل.','اختر وقتًا الآن لـ«{h}» والتزم به.','سجّل «{h}» فور الانتهاء منها.','اكتب جملة تذكّرك لماذا تبدأ «{h}».']];
function stepFor(q,d){const t=TH.find(x=>x[0].test(q))||TG,n=dn(d),H=S.habits.filter(h=>!h.ar).map(h=>h.name).filter(Boolean),h=H.length?H[n%H.length]:'عادتك الأهم';
return{l:t[1],s:t[2][n%t[2].length].split('{h}').join(h)}}
function ribbonX(v){const r=v.querySelector('.ribbon');if(!r||r.dataset.sx)return;const df=dn(date)-dn(T),B=i=>{const x=addD(T,i);return `<button class="dy${x===date?' on':''}${x===T?' tdy':''}" onclick="go('${x}')"><small>${DAYS[wIdx(x)]}</small><i style="background:conic-gradient(var(--ac) ${dayPct(x)*3.6}deg,var(--ln) 0)"><span>${dayPct(x)}</span></i><small>${new Date(x+'T12:00').getDate()}</small></button>`},mk=(a,b)=>{let o='';for(let i=a;i<=b;i++)o+=B(i);return o};
let lo=df-20,hi=df+20;r.className='ribbon card sx';r.dir='rtl';r.dataset.sx=1;r.innerHTML=mk(lo,hi);
requestAnimationFrame(()=>{const a=r.querySelector('.on');if(a){const c=r.getBoundingClientRect(),q=a.getBoundingClientRect();r.scrollLeft+=(q.left+q.width/2)-(c.left+c.width/2)}});
let busy=0;const ab=()=>Math.abs(r.scrollLeft);r.addEventListener('scroll',()=>{if(busy)return;if(ab()<250){busy=1;const w=r.scrollWidth;r.insertAdjacentHTML('afterbegin',mk(lo-30,lo-1));lo-=30;r.scrollLeft-=r.scrollWidth-w;busy=0}else if(r.scrollWidth-r.clientWidth-ab()<250){busy=1;r.insertAdjacentHTML('beforeend',mk(hi+1,hi+30));hi+=30;busy=0}},{passive:true})}
const sxs=document.createElement('style');sxs.textContent='.ribbon.sx{display:flex;overflow-x:auto;gap:6px;scroll-snap-type:x proximity;-webkit-overflow-scrolling:touch;scrollbar-width:none}.ribbon.sx::-webkit-scrollbar{display:none}.ribbon.sx .dy{flex:0 0 56px;scroll-snap-align:center}';document.head.appendChild(sxs);
const rbCss=document.createElement('style');rbCss.textContent='.fbar{position:sticky;z-index:25;display:flex;align-items:center;gap:10px;background:color-mix(in srgb,var(--bg) 82%,transparent);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);padding:8px 2px;margin:0 0 6px}.fbar .fb-t{flex:1;font-size:1.05rem;text-align:start}.fbar .fb-ok{border-radius:999px;padding:9px 26px;font-weight:800;font-size:1rem;box-shadow:0 2px 8px #0003}.fbar .fb-back{border:0;background:none;padding:6px;display:grid;place-items:center}.dh-l{margin-inline-start:auto;display:flex;flex-direction:column;align-items:flex-start;gap:5px;flex:none}.dh-l .dh-n{display:flex;gap:6px}.dh-l .dh-n button{width:30px!important;height:30px!important;min-height:0!important;padding:0!important}.dh-s{display:flex;flex-direction:column;gap:3px;font-size:.68rem;line-height:1.25;text-align:start}.dh-s div{background:color-mix(in srgb,var(--c,var(--ac)) 14%,transparent);border-radius:8px;padding:2px 8px;white-space:nowrap}.dh-s b{font-size:.82rem}.dh-r{gap:8px}.ribbon.sx{padding:4px 6px;gap:3px;margin:0 0 10px;border-radius:14px}.ribbon.sx .dy{flex:0 0 38px;padding:3px 0;gap:1px;border-radius:10px}.ribbon.sx .dy small{font-size:.56rem;line-height:1.1}.ribbon.sx .dy i{width:21px;height:21px;font-size:.48rem}.ribbon.sx .dy i::after{inset:3px}';document.head.appendChild(rbCss);
function ribbonUp(v){const r=v.querySelector(':scope>.ribbon'),d=v.querySelector(':scope>.dh');if(!r)return;const ok=d?d.nextElementSibling===r:v.firstElementChild===r;if(ok)return;if(d)d.after(r);else v.prepend(r);requestAnimationFrame(()=>{const a=r.querySelector('.on');if(a){const c=r.getBoundingClientRect(),q=a.getBoundingClientRect();r.scrollLeft+=(q.left+q.width/2)-(c.left+c.width/2)}});}
const _R=render;
window.render=render=function(){_R.apply(this,arguments);try{if(tab!=='today')return;const v=document.querySelector('#v');if(!v)return;try{ribbonX(v)}catch(x){console.error('rb',x)}if(isAr()){if(!v.querySelector(':scope>.dh')){v.insertAdjacentHTML('afterbegin',dateHeader())}const top=()=>{const d=v.querySelector(':scope>.dh');if(d&&v.firstElementChild!==d)v.prepend(d);ribbonUp(v)};top();requestAnimationFrame(top);setTimeout(top,350)}else ribbonUp(v)}catch(x){console.error('v9',x)}};
})();
