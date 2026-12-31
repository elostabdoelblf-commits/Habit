
/* ===== إشعارات تفاعلية بأزرار + بطاقة شاشة القفل (أندرويد) — تعتمد على HabitNotifPlugin.java ===== */
(function(){
try{
if(window.__hmNotif)return;window.__hmNotif=1;
const nat=()=>{try{const C=window.Capacitor;return!!(C&&C.isNativePlatform&&C.isNativePlatform())}catch(x){return false}};
let _p;const NP=()=>{if(_p!==undefined)return _p;try{const C=window.Capacitor;_p=(C.Plugins&&C.Plugins.HabitNotif)||C.registerPlugin('HabitNotif')}catch(x){_p=null}return _p};
const A=(n,a)=>{const p=NP();if(!p||typeof p[n]!=='function')return Promise.reject(new Error('HabitNotif غير متاح'));return p[n](a||{})};
const set=()=>S.set||{};
/* خطة الإشعارات القادمة (3 أيام): تذكيرات العادات + ملخص الصباح + المراجعة + تنبيه المساء (تصل والتطبيق مقفول) */
const PRC=['#ef4444','#f59e0b','#06b6d4','#94a3b8'];
const hasRev=d=>{try{const r=S.rev&&S.rev['d'+d];return!!(r&&Object.values(r).some(Boolean))}catch(x){return false}};
const pendOf=d=>{try{return H().filter(h=>{try{return dayCls(h,d)==='pend'}catch(e){return false}}).map(h=>({h,v:ver(h,d)})).sort((p,q)=>(p.v.prio||0)-(q.v.prio||0))}catch(x){return[]}};
const nmOf=v=>((v.ic||'')+' '+v.name).trim();
/* ===== إشعارات متنوعة: عدد يحدده المستخدم موزّع على 24 ساعة (تحفيز · تقدّم · سلسلة · نصيحة · مراجعة) ===== */
const VQ=['كل مرة تنفّذ فيها عادة، أنت بتصوّت لنفسك اللي عايز تبقاها.','الاستمرار الصغير كل يوم أقوى من الحماس الكبير مرة واحدة.','ابدأ بخطوة صغيرة جدًا — البداية هي أصعب جزء.','مش لازم يوم مثالي، المهم ما تفوّتش مرتين.','نسخة ناقصة من العادة أحسن بكتير من لا شيء.','انضباطك النهارده هو حرية بكرة.','التقدم البطيء برضه تقدم، كمّل.','اللي بتعمله دلوقتي بيبني اللي هتبقاه بعد سنة.','لا تنتظر الدافع، ابدأ والدافع هيلحقك.','يوم واحد كويس بيبدأ بقرار واحد صغير.','أنت أقوى من لحظة الكسل دي.','كل علامة صح بتقرّبك من هويتك الجديدة.','ركّز على اللي في إيدك دلوقتي، مش على كل اليوم.','الفشل معلومة مش نهاية — تعلّم وكمّل.','خمس دقايق دلوقتي أحسن من مثالية مؤجلة.','النتيجة الكبيرة هي مجموع أيام عادية صبرت فيها.'];
const VT=['💡 اربط العادة بحاجة بتعملها كل يوم (قهوة، صلاة، نوم) علشان تفتكرها.','💡 جهّز أدوات عادتك من الليل علشان تقلل الاحتكاك.','💡 لو العادة صعبة، صغّرها لدقيقتين بس وابدأ.','💡 كافئ نفسك بحاجة بسيطة بعد ما تنفّذ العادة مباشرة.','💡 سجّل العادة فور تنفيذها، متستناش آخر اليوم.','💡 شيل المشتتات (الموبايل) من مكان العادة وقت التنفيذ.','💡 لو اتعثرت، ارجع في أول فرصة — الرجوع السريع هو السر.','💡 النوم الكويس بيرفع التزامك بكل عاداتك.','💡 ابدأ يومك بأصعب عادة وهي طاقتك عالية.','💡 اكتب سبب كل عادة — السبب القوي بيصمد وقت التعب.','💡 قارن نفسك بنفسك امبارح مش بغيرك.','💡 راجع أسبوعك مرة وعدّل الخطة بدل ما تلوم نفسك.'];
const VC=['#f59e0b','#06b6d4','#8b5cf6','#34d399','#f97316','#ec4899','#6366f1'];
const vh=x=>{let h=2166136261;x=String(x);for(let i=0;i<x.length;i++){h^=x.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
const tmin=t=>{const m=/^(\d\d):(\d\d)$/.exec(t||'');return m?+m[1]*60+ +m[2]:null};
const hhmm=m=>{m=((Math.round(m)%1440)+1440)%1440;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
function vary(d,t0,pd,now,out){const st=set(),n=Math.max(0,Math.min(24,Math.floor(+st.vn||0)));if(!n)return;
let a=tmin(st.vs||'08:00'),b=tmin(st.ve||'22:00');if(a==null)a=480;if(b==null)b=1320;if(b<=a)b+=1440;
const base=new Date(d+'T00:00:00').getTime(),used={};
const left=pd.length;
const build={
n:i=>{if(!left)return null;const x=pd[i%left];return{t:'🎯 '+nmOf(x.v),b:(x.v.what||'حان وقت التنفيذ')+(x.v.min?' · الحد الأدنى: '+x.v.min:''),c:PRC[x.v.prio||0]}},
p:i=>{if(!left)return null;let due=0;if(d===t0){try{const q=dayStat(t0);due=q.due||0}catch(e){}}return{t:'📊 '+(due?'باقي '+left+' من '+due+' اليوم':'عندك '+left+(left>10?' عادة':' عادات')+' في اليوم ده'),b:'ابدأ بـ «'+pd[0].v.name+'» وخلّي الإيقاع مستمر.',c:'#06b6d4'}},
s:i=>{let best=null,bs=1;pd.forEach(x=>{try{const k=cur(x.h);if(k>bs){bs=k;best=x}}catch(e){}});if(!best)return null;return{t:'🔥 سلسلة «'+best.v.name+'» '+bs+' يوم',b:'نفّذها النهارده ولا تكسر السلسلة.',c:'#ef4444'}},
m:i=>{if(!left)return null;const x=pd[(i+1)%left];return{t:'🪶 النسخة الدنيا تكفي',b:'لو مش قادر، نفّذ «'+x.v.name+'» بأقل صورة'+(x.v.min?' ('+x.v.min+')':'')+' — الاستمرار أهم من الكمال.',c:'#34d399'}},
r:i=>{if(hasRev(d))return null;return{t:'📝 دقيقتان لمراجعة يومك',b:'ماذا أنجزت؟ وماذا ستحسّن غدًا؟',c:'#8b5cf6'}},
q:i=>{const k=(vh(d+'q'+i))%VQ.length;return{t:'✨ تحفيز',b:VQ[k],c:VC[k%VC.length]}},
t:i=>{const k=(vh(d+'t'+i))%VT.length;return{t:'💡 نصيحة',b:VT[k].replace(/^💡\s*/,''),c:VC[(k+2)%VC.length]}}};
const ks=['n','q','p','t','s','m','r'];
for(let i=0;i<n;i++){let m=a+(b-a)*(i+.5)/n;if(n>1)m+=(vh(d+'j'+i)%9)-4;
const ts=base+Math.round(m)*60000;if(!(ts>now+3000))continue;
const o=vh(d)%ks.length;let it=null;
for(let j=0;j<ks.length*2&&!it;j++){const kk=ks[(o+i+j)%ks.length];let c=null;try{c=build[kk](i+Math.floor(j/ks.length)*3)}catch(e){}
if(c&&!used[c.b]){it=c}}
if(!it){const k=(vh(d+'z'+i))%VQ.length;it={t:'✨ تحفيز',b:VQ[k],c:'#f59e0b'}}
used[it.b]=1;
out.push({id:'g:vn'+i+'|'+d+'|'+hhmm(m),hid:'',date:d,ts:ts,title:it.t,body:it.b,gen:1,color:it.c})}}
function plan(){const now=Date.now(),out=[];if(set().rem===false)return out;const t0=iso(new Date()),st=set();
for(let k=0;k<3;k++){const d=addD(t0,k);
S.habits.forEach(h=>{if(h.ar||d<h.created||(h.hid&&h.hid.n))return;const v=ver(h,d),r=v.rem;if(!r||!r.on||!inWin(v,d))return;
let c=null;try{c=dayCls(h,d)}catch(x){}if(c!=='pend')return;
let sk=0;try{sk=cur(h)}catch(x){}
const ex=[v.what||'',v.min?'الحد الأدنى: '+v.min:'',sk>=2?'🔥 سلسلة '+sk+' يوم':''].filter(Boolean).join(' · ');
rtimes(r).forEach(t=>{if(!t)return;if((d===v.sd&&v.st&&t<v.st)||(d===v.en&&v.et&&t>v.et))return;
const ts=new Date(d+'T'+t+':00').getTime();if(!(ts>now+3000))return;
out.push({id:h.id+'|'+d+'|'+t,hid:h.id,date:d,ts:ts,title:nmOf(v),body:r.m||('حان وقت «'+v.name+'»'+(ex?' — '+ex:'')),prio:v.prio||0,color:PRC[v.prio||0],streak:sk})})});
/* تنبيهات عامة */
const gen=(key,t,title,body,col)=>{if(!t)return;const ts=new Date(d+'T'+t+':00').getTime();if(!(ts>now+3000))return;out.push({id:'g:'+key+'|'+d+'|'+t,hid:'',date:d,ts:ts,title:title,body:body,gen:1,color:col})};
const pd=pendOf(d);
if(st.mb&&pd.length){const top=pd.slice(0,3).map(x=>x.v.name).join('، ');gen('mb',st.mb,'☀️ صباح الخير',(pd.length>1?'عندك '+pd.length+' عادات اليوم':'عندك عادة واحدة اليوم')+' — ابدأ بـ «'+pd[0].v.name+'»'+(pd.length>1?'\nالأهم: '+top:''),'#f59e0b')}
if(st.dr&&!hasRev(d)){let pct='';if(d===t0){try{const q=dayStat(t0);if(q.due)pct=' · تقدّمك اليوم '+q.pct+'%'}catch(x){}}gen('dr',st.dr,'📝 وقت مراجعة اليوم','دقيقتان: ماذا أنجزت؟ وماذا ستحسّن غدًا؟'+pct,'#8b5cf6')}
if(st.ev){if(d===t0){if(pd.length)gen('ev',st.ev,'⏳ باقي '+pd.length+(pd.length>10?' عادة':' عادات')+' اليوم',pd.slice(0,3).map(x=>nmOf(x.v)).join(' · ')+(pd.length>3?' …':'')+'\nنفّذ النسخة الدنيا قبل النوم، المهم ألا ينكسر الإيقاع.','#ef4444')}else gen('ev',st.ev,'🌙 راجع عادات اليوم','تأكد أنك سجّلت كل ما أنجزته قبل النوم.','#ef4444')}
try{vary(d,t0,pd,now,out)}catch(x){}}
try{if(window.nrmNextTs)(S.notes||[]).forEach(n=>{const ts=nrmNextTs(n,now);if(!ts||ts>now+2592e5)return;const dt=new Date(ts),d2=iso(dt),tt=String(dt.getHours()).padStart(2,'0')+':'+String(dt.getMinutes()).padStart(2,'0');out.push({id:'g:nt'+n.id+'|'+d2+'|'+tt,hid:'',date:d2,ts:ts,title:'🔔 '+(n.t||'ملاحظة'),body:nrmBody(n),gen:1,color:'#8b5cf6'})})}catch(x){}
let o2=out;try{if(window.__hmNtfX)o2=window.__hmNtfX(out,{t0:iso(new Date()),now:Date.now()})||out}catch(x){}return o2.sort((a,b)=>a.ts-b.ts).slice(0,150)}
/* بطاقة شاشة القفل: ذكية، ملوّنة، ومرتبة حسب الوقت والأولوية */
function card(){const t0=iso(new Date()),nw=new Date(),hr=nw.getHours(),hm=String(hr).padStart(2,'0')+':'+String(nw.getMinutes()).padStart(2,'0');let s={done:0,due:0,pct:0};try{s=dayStat(t0,'n')}catch(x){}
const pe=[],dn=[],pri=[0,1,2,3].map(()=>({d:0,t:0}));let k=0,wk=0;
try{H().forEach(h=>{if(h.hid&&h.hid.n)return;const c=dayCls(h,t0),v=ver(h,t0),pr=v.prio||0;let t='';try{const r=v.rem;t=(r&&r.on&&rtimes(r).filter(Boolean).sort()[0])||''}catch(e){}
let pt=0;try{pt=hp(v)}catch(e){}
if(c==='pend'||c==='done'||c==='fail'){pri[pr].t++;if(c==='done')pri[pr].d++}
if(c==='pend'){const f=v.freq||{},pdh=f.t==='perday'&&(f.n||1)>1,cn=pdh?((((S.logs||{})[t0]||{})[h.id]||{}).c||0):0,nm0=nmOf(v);pe.push({id:h.id,name:pdh?nm0+' ('+cn+'/'+f.n+')':nm0,t:t,p:pr,pts:pt,late:!!(t&&t<hm),c:PRC[pr]});if(pdh){const z=pe[pe.length-1];z.cn=cn;z.nn=f.n;z.bs=nm0}}else if(c==='done')dn.push({id:h.id,name:nmOf(v),p:pr,pts:pt})})}catch(x){}
const rk=x=>(x.t&&!x.late)?0:(!x.t?1:2);pe.sort((a,b)=>rk(a)-rk(b)||(a.t||'99').localeCompare(b.t||'99')||a.p-b.p);dn.sort((a,b)=>a.p-b.p);
let fl=[];try{fl=(window.__hmFlex?window.__hmFlex(t0,'n'):[]).map(x=>({id:x.h.id,name:'🗓 '+nmOf(x.v),t:'',p:x.v.prio||0,pts:0,late:false,c:PRC[x.v.prio||0],fx:1}))}catch(x){}
const nx=pe.concat(fl).slice(0,40),dl=dn.slice(0,8);
try{S.habits.forEach(h=>{if(!h.ar&&t0>=h.created)k=Math.max(k,cur(h))})}catch(x){}
try{const a=[];for(let i=1;i<=7;i++)a.push(__dpRaw(addD(t0,-i)));wk=Math.round(a.reduce((x,y)=>x+y,0)/7)}catch(x){}
const left=Math.max(0,s.due-s.done),p=s.pct,late=pe.filter(x=>x.late).length,dlt=s.due?p-wk:0;
const tone=!s.due?'idle':p>=100?'done':(hr>=20&&left>0&&p<50)?'urgent':p>=60?'good':p>=30?'mid':'low';
const n0=pe[0]?pe[0].name+(pe[0].t?' · '+pe[0].t:''):'';
const wkb=[];try{for(let i=6;i>=1;i--)wkb.push(__dpRaw(addD(t0,-i)));wkb.push(p)}catch(x){}
const hl={idle:hr<12?'☀️ صباح الخير — ابدأ بأول عادة':'ابدأ بأول عادة في يومك',
done:'🏆 يوم مثالي — أنجزت كل شيء'+(k>=2?' · 🔥 '+k+' يوم متتالي':''),
good:'🔥 قربت جدًا — باقي '+left+(n0?' · التالي: '+n0:''),
mid:'💪 كمّل — باقي '+left+(n0?' · التالي: '+n0:''),
low:(hr<12?'🌅 يومك لسه في أوله — باقي ':'⏰ لسه أمامك — باقي ')+left+(n0?' · ابدأ بـ '+n0:''),
urgent:'🚨 الوقت يداهمك — باقي '+left+(late?' ('+late+' فاتها موعدها)':'')+' · نفّذ النسخة الدنيا'}[tone];
const clr={idle:'#64748b',done:'#34d399',good:'#34d399',mid:'#fbbf24',low:'#f97316',urgent:'#ef4444'}[tone];
const cmp=s.due&&wk?(dlt>=5?'▲ أعلى من متوسط أسبوعك بـ '+dlt+'%':dlt<=-5?'▼ أقل من متوسط أسبوعك بـ '+(-dlt)+'%':'≈ في مستوى متوسط أسبوعك'):'';
return{date:t0,done:s.done,due:s.due,pct:p,next:nx,doneList:dl,left:left,late:late,streak:k,week:wk,wkb:wkb,delta:dlt,compare:cmp,pri:pri,tone:tone,headline:hl,summary:(n0?'⏭ التالي: '+n0:(s.due?'✅ لا شيء متبقٍ اليوم':'')),color:clr,title:'HABIT MENTALITY',sub:s.done+'/'+s.due+' · '+p+'%'+(k>=2?' · 🔥'+k:''),upd:hm}}
let tm=null,busy=0;
async function sync(){if(!nat()||busy)return;busy=1;try{const s=set();
await A('sync',{enabled:s.ntf!==false&&s.rem!==false,lock:s.lkc!==false,snooze:+s.nsz||10,items:(window.hmNtfX?hmNtfX(plan()):plan()),card:(window.hmNtfC?hmNtfC(card()):card())})}catch(x){}busy=0}
const sq=()=>{clearTimeout(tm);tm=setTimeout(sync,1500)};
/* تطبيق الأزرار التي ضغطها المستخدم والتطبيق مغلق */
function apply(a){const h=S.habits.find(x=>x.id===a.hid);if(!h||!a.date)return false;const f=(ver(h,a.date).freq||{}),o=(S.logs[a.date]||{})[h.id]||{};
if(a.act==='skip'){put(a.date,h.id,{l:-1});return true}
if(a.act==='fail'){put(a.date,h.id,{l:0});return true}
if(f.t==='perday'){const n=f.n||1,c=(o.c||0)+1;put(a.date,h.id,{l:c>=n?2:1,c:c,q:7,d:5,e:5,qd:1});return true}
try{if(h.q&&window.__hmQ&&__hmQ.mode(h.q)!=='max'&&!(o.l>0))__hmQ.set(a.date,h.id,h.q.t)}catch(x){}
if(!(o.l>0))put(a.date,h.id,{l:2,q:7,d:5,e:5,qd:1});return true}
window.__hmNtfApply=apply;
async function drain(){if(!nat())return;try{const r=await A('drain');const L=(r&&r.actions)||[];let n=0,nm='';
L.forEach(a=>{try{if(apply(a)){n++;const h=S.habits.find(x=>x.id===a.hid);nm=h?h.name:nm}}catch(x){}});
if(n){try{render()}catch(x){}try{toast((n>1?'✅ تم تسجيل '+n+' إجراءات من الإشعارات':'✅ تم تسجيل «'+nm+'» من الإشعار'))}catch(x){}}
sq()}catch(x){}}
window.hmNotifSync=sync;window.hmNtfPlan=()=>{const p=plan();try{return window.hmNtfX?(hmNtfX(p)||p):p}catch(x){return p}};window.hmNotifDrain=drain;
/* ربط بدورة الحفظ الحالية */
const _q=window.__wgq;window.__wgq=function(){try{_q&&_q.apply(this,arguments)}catch(x){}sq()};
document.addEventListener('visibilitychange',()=>{if(!document.hidden){drain();sq()}else sync()});
setTimeout(()=>{drain();sync();try{const p=NP();p&&p.addListener&&p.addListener('action',()=>drain())}catch(x){}},2200);
/* واجهة الإعدادات */
window.hmNtfSet=(k,v)=>{S.set=S.set||{};S.set[k]=v;save();sq();try{render()}catch(x){}};
window.hmNtfPerm=async()=>{if(!nat()){toast('متاح في تطبيق الموبايل فقط');return}try{const r=await A('requestPermission');toast(r&&r.granted?'✅ تم السماح بالإشعارات':'⚠️ الإشعارات غير مسموحة — فعّلها من إعدادات الموبايل');sq()}catch(x){toast('⚠️ الإضافة غير مثبّتة في هذا الـAPK — حدّث الـAPK')}};
window.hmNtfExact=async()=>{if(!nat()){toast('متاح في تطبيق الموبايل فقط');return}try{await A('openExactAlarmSettings')}catch(x){toast('⚠️ الإضافة غير مثبّتة في هذا الـAPK')}};
window.hmNtfTest=async()=>{if(!nat()){toast('متاح في تطبيق الموبايل فقط');return}try{const t0=iso(new Date()),h=(typeof H==='function'?H():[]).find(x=>{try{return dayCls(x,t0)==='pend'}catch(e){return false}})||S.habits[0];
await A('test',{hid:h?h.id:'',date:t0,title:h?((ver(h,t0).ic||'')+' '+ver(h,t0).name).trim():'تجربة',body:'جرّب الأزرار: تم ✅ / لم أنفذ ❌ / بعد دقائق ⏰'});toast('🔔 اتبعت إشعار تجريبي')}catch(x){toast('⚠️ الإضافة غير مثبّتة في هذا الـAPK — حدّث الـAPK')}};
function ui(){const s=set(),ck=(k,d)=>s[k]===undefined?d:s[k]!==false;
return`<h2>🔔 الإشعارات التفاعلية</h2><div class="card"><div class="mut">إشعارات بأزرار (✅ تم · ❌ لم أنفذ · ⏰ تأجيل) تصلك حتى والتطبيق مقفول، وبطاقة ثابتة على شاشة القفل بتقدّمك اليوم.</div>
<label class="chk" style="display:flex;margin-top:8px"><input type="checkbox" ${ck('ntf',true)?'checked':''} data-hm-change="hmNtfSet('ntf',this.checked)">إشعارات العادات بأزرار</label>
<label class="chk" style="display:flex;margin-top:6px"><input type="checkbox" ${ck('lkc',true)?'checked':''} data-hm-change="hmNtfSet('lkc',this.checked)">بطاقة شاشة القفل (تقدّم اليوم + زر «تم»)</label>
<div class="row" style="margin-top:8px"><span>مدة التأجيل (دقيقة)</span><select data-hm-change="hmNtfSet('nsz',+this.value)">${[5,10,15,30,60].map(m=>`<option value="${m}" ${(+s.nsz||10)===m?'selected':''}>${m}</option>`).join('')}</select></div>
<div class="mut" style="margin-top:10px">⏰ تنبيهات ذكية تصلك على الموبايل حتى والتطبيق مقفول (اتركها فارغة لإيقافها):</div>
<div class="row" style="margin-top:6px"><span>☀️ ملخص الصباح</span><input type="time" value="${e(s.mb||'')}" data-hm-change="hmNtfSet('mb',this.value)"></div>
<div class="row" style="margin-top:6px"><span>📝 تذكير المراجعة</span><input type="time" value="${e(s.dr||'')}" data-hm-change="hmNtfSet('dr',this.value)"></div>
<div class="row" style="margin-top:6px"><span>⏳ تنبيه المساء (لو بقيت عادات)</span><input type="time" value="${e(s.ev||'')}" data-hm-change="hmNtfSet('ev',this.value)"></div>
<div class="mut" style="margin-top:12px">🎲 إشعارات متنوعة (تحفيز · تقدّم · سلاسل · نصائح · مراجعة) موزّعة على اليوم:</div>
<div class="row" style="margin-top:6px"><span>عدد الإشعارات كل 24 ساعة</span><select data-hm-change="hmNtfSet('vn',+this.value)">${[0,1,2,3,4,5,6,8,10,12,16,20,24].map(m=>`<option value="${m}" ${(+s.vn||0)===m?'selected':''}>${m?m:'متوقف'}</option>`).join('')}</select></div>
<div class="row" style="margin-top:6px"><span>تبدأ من</span><input type="time" value="${e(s.vs||'08:00')}" data-hm-change="hmNtfSet('vs',this.value)"></div>
<div class="row" style="margin-top:6px"><span>وتنتهي عند</span><input type="time" value="${e(s.ve||'22:00')}" data-hm-change="hmNtfSet('ve',this.value)"></div>
<div class="mut" style="margin-top:4px;font-size:.78rem">بتتوزع بالتساوي بين الوقتين، ومحتواها بيتغير (حسب عاداتك المتبقية وسلاسلك) ومش بيتكرر في نفس اليوم.</div>
<div class="row" style="margin-top:8px"><button data-hm-click="hmNtfPerm()">السماح بالإشعارات</button><button data-hm-click="hmNtfExact()">منبّه دقيق</button><button data-hm-click="hmNtfTest()">جرّب إشعارًا</button></div></div>`}
try{const _v=vSet;vSet=function(){let h=_v.apply(this,arguments);try{const k='<h2>التذكيرات</h2>';const u2=ui()+(window.__hmNtfUiX?window.__hmNtfUiX():'');h=h.indexOf(k)>=0?h.replace(k,u2+k):h+u2}catch(x){}return h}}catch(x){console.error('hm-notif ui',x)}
}catch(x){console.error('hm-notif',x)}
})();
