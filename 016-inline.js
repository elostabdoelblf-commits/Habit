/* ---- inline ---- */
/* مدرب وقت أذكى + محلل يوم أعمق + أفضل/أسوأ فترة + بصمة الوقت */
(function(){
const zTB=['فجر (4–7)','صباحًا (7–12)','ظهرًا (12–3)','عصرًا (3–6)','مساءً (6–10)','ليلًا (10–4)'],zTE=[4,7,12,15,18,22,28];
const zavg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null,zhrm=t=>t&&/^\d\d:\d\d/.test(t)?+t.slice(0,2)+ +t.slice(3,5)/60:null;
const zn=v=>v!=null&&v!==''&&!isNaN(+v)?+v:null;
function zbkt(h,l){let x=l&&l.ts?zhrm(l.ts):null,src=x!=null?1:0;
if(x==null){const rm=Object.values(h).find(v=>v&&typeof v==='object'&&typeof v.t1==='string');x=zhrm(rm&&rm.t1);
if(x==null){const w=String(h.when||''),k=[['فجر',5],['صباح',9],['ظهر',13],['عصر',16],['مغرب',18],['عشاء',20],['مساء',20],['ليل',23],['نوم',23]].find(a=>w.includes(a[0]));x=k?k[1]:null}}
if(x==null)return null;if(x<4)x+=24;return{i:zTE.findIndex((a,i)=>x>=a&&x<zTE[i+1]),src}}
function ztimeStats(){const ds=rng(addD(T,-55),56).filter(d=>d<=TE()&&touched(d)),B=zTB.map(()=>({n:0,ok:0,a:0,rs:{},nm:{},oe:[],ke:[],os:[],ks:[]}));
ds.forEach(d=>{const z=S.days[d]||{},e_=zn(z.energy),sl=zn(z.sleep);S.habits.forEach(h=>{const s=st(h,d);if(s===null)return;const l=lg(d,h.id),b=zbkt(h,l);if(!b)return;const o=B[b.i];o.n++;o.a+=b.src;
if(s){o.ok++;if(e_!=null)o.oe.push(e_);if(sl!=null)o.os.push(sl)}else{if(l&&l.r)o.rs[l.r]=(o.rs[l.r]||0)+1;o.nm[h.name]=(o.nm[h.name]||0)+1;if(e_!=null)o.ke.push(e_);if(sl!=null)o.ks.push(sl)}})});
const top=o=>Object.entries(o).sort((a,b)=>b[1]-a[1])[0];
return B.map((o,i)=>({name:zTB[i],n:o.n,pct:o.n?Math.round(100*o.ok/o.n):null,actual:o.n?Math.round(100*o.a/o.n):0,reason:top(o.rs),habit:top(o.nm),en:[zavg(o.oe),zavg(o.ke)],sl:[zavg(o.os),zavg(o.ks)]}))}
function ztimeLines(){const t=ztimeStats().filter(x=>x.n>=6);if(t.length<2)return['- بيانات الوقت غير كافية بعد (نحتاج 6 تسجيلات على الأقل في كل فترة). حدّد وقت التذكير أو حقل «متى» لكل عادة، وسجّل لحظة التنفيذ.'];
const hi=t.reduce((a,b)=>b.pct>a.pct?b:a),lo=t.reduce((a,b)=>b.pct<a.pct?b:a),o=[`- أكثر وقت تنجز فيه: ${hi.name} (${hi.pct}% من ${hi.n}) · الثقة ${CONF(hi.n)}`];
if(lo!==hi){const w=[];if(lo.reason)w.push(`أكثر سبب مسجّل «${lo.reason[0]}» (${lo.reason[1]} مرات)`);if(lo.habit)w.push(`أكثر عادة تتعثر فيه «${lo.habit[0]}»`);
if(lo.en[0]!=null&&lo.en[1]!=null&&lo.en[0]-lo.en[1]>=1)w.push(`طاقتك في أيام التعثر ${lo.en[1].toFixed(1)} مقابل ${lo.en[0].toFixed(1)} في أيام النجاح`);
if(lo.sl[0]!=null&&lo.sl[1]!=null&&lo.sl[0]-lo.sl[1]>=.7)w.push(`نومك أقل (${lo.sl[1].toFixed(1)} س مقابل ${lo.sl[0].toFixed(1)})`);
o.push(`- أكثر وقت تفشل فيه: ${lo.name} (${lo.pct}% نجاح فقط من ${lo.n}) · الثقة ${CONF(lo.n)}`,`- ليه؟ ${w.length?w.join(' · '):'لا يوجد سبب مسجّل كافٍ؛ سجّل سبب التعثر لتظهر الإجابة'}. هذا ارتباط وليس إثباتًا للسببية.`)}
const N=t.reduce((s,x)=>s+x.n,0);o.push(`- مصدر الوقت: ${Math.round(t.reduce((s,x)=>s+x.actual*x.n,0)/N)}% من التسجيلات بوقت تنفيذ فعلي، والباقي مقدّر من موعد العادة. التسجيلات الجديدة تحفظ وقتها تلقائيًا.`);return o}
function zwhy(ds){const rs={};ds.forEach(d=>S.habits.forEach(h=>{const l=lg(d,h.id);if(l&&l.l===0&&l.r)rs[l.r]=(rs[l.r]||0)+1}));
const r=Object.entries(rs).sort((a,b)=>b[1]-a[1])[0],sl=zavg(ds.map(d=>zn((S.days[d]||{}).sleep)).filter(x=>x>0)),en=zavg(ds.map(d=>zn((S.days[d]||{}).energy)).filter(x=>x>0));
return[r?`أكثر تعثر: ${r[0]} (${r[1]})`:'',sl?`النوم ${sl.toFixed(1)} س`:'',en?`الطاقة ${en.toFixed(1)}/10`:''].filter(Boolean).join(' · ')||'لا توجد تفاصيل مسجلة'}
function zbw(){const P=rng(addD(T,-364),365).filter(d=>d<=TE()&&touched(d)&&S.habits.some(h=>st(h,d)!==null)).map(d=>({d,p:dayPct(d)}));
const ex=(a,min)=>{a=a.filter(x=>x.n>=min);return a.length<2?null:[a.reduce((x,y)=>y.p>=x.p?y:x),a.reduce((x,y)=>y.p<=x.p?y:x)]};
const grp=f=>{const m={};P.forEach(x=>(m[f(x.d)]=m[f(x.d)]||[]).push(x));return Object.entries(m).map(([k,v])=>({k,ds:v.map(x=>x.d),p:Math.round(v.reduce((s,x)=>s+x.p,0)/v.length),n:v.length}))};
const L=(x,f)=>x&&x.map(y=>({l:f(y),p:y.p,w:zwhy(y.ds)})),loc=LOC[LGR()]||'ar-EG';
return{'اليوم':P.length>=3?[P.reduce((x,y)=>y.p>=x.p?y:x),P.reduce((x,y)=>y.p<=x.p?y:x)].map(x=>({l:fd(x.d),p:x.p,w:zwhy([x.d])})):null,
'الأسبوع':L(ex(grp(wStart),3),y=>fd(y.k)+' ← '+fd(addD(y.k,6))),'الشهر':L(ex(grp(d=>d.slice(0,7)),7),y=>new Date(y.k+'-01T12:00').toLocaleDateString(loc,{month:'long',year:'numeric'}))}}
function zbwHTML(){const b=zbw(),R=(t,a)=>a?`<div style="margin:10px 0"><b>${t}</b><div>🏆 أفضل: ${e(a[0].l)} — <b>${a[0].p}%</b><div class="mut">${e(a[0].w)}</div></div><div style="margin-top:4px">⚠️ أسوأ: ${e(a[1].l)} — <b>${a[1].p}%</b><div class="mut">${e(a[1].w)}</div></div></div>`:`<div class="mut" style="margin:8px 0">${t}: بيانات غير كافية بعد</div>`;
const ts=ztimeStats().filter(x=>x.n>0);
return`<h2>أفضل وأسوأ فترة</h2><div class="card">${Object.entries(b).map(([k,v])=>R(k,v)).join('')}<div class="mut">الأيام غير المسجلة لا تُحتسب. الأسبوع يحتاج 3 أيام مسجلة على الأقل، والشهر 7.</div></div><h2>⏱ بصمة وقتك</h2><div class="card">${ztimeLines().map(x=>`<div style="margin:4px 0">${e(x.replace(/^- /,''))}</div>`).join('')}<div style="margin-top:8px">${ts.map(x=>`<div class="mut">${x.name} · ${x.pct}% (${x.n})</div><div class="bar"><i style="width:${x.pct}%"></i></div>`).join('')}</div></div>`}
const zbwSum=()=>{const b=zbw(),o={};Object.entries(b).forEach(([k,v])=>{if(v)o[k]={أفضل:v[0].l+' '+v[0].p+'%',أسوأ:v[1].l+' '+v[1].p+'%'}});return o};
const ZSD='أنت مدرب تنظيم وقت وسلوك على مستوى عالمي (Deep Work، Time Blocking، مصفوفة أيزنهاور، المهمة الأهم MIT، قانون باريتو، قانون باركنسون، دورات الطاقة 90 دقيقة، النمط الزمني الشخصي، نوايا التنفيذ، قاعدة الدقيقتين). حلّل يوم المستخدم بالعربية المصرية المبسطة. القواعد: اعتمد على الأرقام المرفقة فقط ولا تخترع بيانات؛ فرّق صراحةً بين حقيقة مسجّلة وفرضية؛ الارتباط ليس سببية؛ اذكر عدد الأيام ومستوى الثقة؛ الأيام غير المسجلة ليست فشلًا؛ لو البيانات قليلة قل ذلك. التنسيق ## ثم نقاط قصيرة: ## قراءة اليوم (الرقم + حكم في سطر) ## أفضل لحظة وأسوأ لحظة ولماذا ## مقارنة بآخر 7 أيام ## ما الذي أثّر (نوم/طاقة/وقت/حمل) ## قرار واحد لبكرة ## جدول مقترح لبكرة بساعات محددة يتوافق مع فترات نجاحه وطاقته، فيه أهم مهمة واحدة وبلوك تعافي ## تجربة صغيرة 7 أيام بمقياس نجاح. اختم بسؤال واحد فقط.';
const ZSC='أنت مدرب تنظيم وقت وانضباط على مستوى عالمي، تتحدث بالعربية المصرية المبسطة، مباشر وعملي وأقل من 12 سطرًا. استخدم بيانات المستخدم وبصمة الوقت المرفقة فقط ولا تخترع. فرّق بين الحقيقة والفرضية، واذكر الثقة وعدد الأيام، والارتباط ليس سببية. لو سُئل عن أفضل وقت أو سبب الفشل فاعتمد على بصمة الوقت. لو طلب جدولًا فأعطه جدولًا بساعات محددة حسب طاقته ومواعيد عاداته مع مهمة أولى واحدة وبلوك راحة ووقت احتياطي. لو كان مثقلًا فاقترح ما يُؤجَّل أو يُختصر بمنطق أيزنهاور وباريتو. اختم بخطوة واحدة تنفّذها خلال 24 ساعة.';
const ZT=()=>'بصمة الوقت (آخر 56 يومًا؛ الوقت الفعلي للتسجيلات الجديدة فقط والباقي مقدّر من موعد العادة): '+JSON.stringify(ztimeStats().filter(x=>x.n>=3).map(x=>({فترة:x.name,نجاح:x.pct,عدد:x.n,أكثر_سبب:x.reason&&x.reason[0],أكثر_عادة_تتعثر:x.habit&&x.habit[0]})))+'\nأفضل/أسوأ: '+JSON.stringify(zbwSum());
const _ai=ai;ai=function(sys,u,box){try{if(sys===SYS&&/نوع التحليل: يومي/.test(u))sys=ZSD;else if(sys===SYSC)sys=ZSC;if(sys===ZSD||sys===ZSC)u=ZT()+'\n'+u}catch(x){}return _ai(sys,u,box)};
const _LC=window.LC;window.LC=u=>{const b=_LC(u);try{return/سؤال المستخدم|يومي/.test(u)?b+'\n## بصمة الوقت (محلي)\n'+ztimeLines().join('\n'):b}catch(x){return b}};
const _put=put;put=function(d,id,p){try{if(p&&p.l!=null&&p.l>=0&&d===T&&!((S.logs[d]||{})[id]||{}).ts){const n=new Date();p.ts=String(n.getHours()).padStart(2,'0')+':'+String(n.getMinutes()).padStart(2,'0')}}catch(x){}return _put(d,id,p)};
const _vA=vAn;vAn=function(){return _vA()+zbwHTML()};
const _vc=vCoach;vCoach=function(){return _vc().replace('<div id="cl">','<div class="row" style="margin:0 0 8px">'+['متى أنجز أكتر؟','ليه بفشل في وقت معين؟','اعمل لي جدول بكرة حسب طاقتي','أهم 3 مهام لبكرة؟','عليّ شغل متراكم، أبدأ منين؟'].map(q=>`<button class="tag" onclick="ask('${q}')">${q}</button>`).join('')+'</div><div id="cl">')};
})();
