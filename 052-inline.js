/* ---- inline ---- */
(function(){
const A=window.__an;if(!A||!A.compute)return;
const OLD=window.an;
const clamp=(v,a=0,b=100)=>Math.max(a,Math.min(b,v)),avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0,num=v=>{const n=parseFloat(v);return isFinite(n)&&v!==''&&v!=null?n:null};
const OK='var(--hm-ok)',GD='var(--hm-gold)',BD='var(--hm-bad)',IN='var(--hm-info)',PU='var(--an-pu)',TE_='var(--an-te)',PK='var(--an-pk)',OR='var(--an-or)';
const col=v=>v>=80?OK:v>=60?GD:BD,gcls=v=>v>=80?'good':v>=60?'mid':'bad';
const grade=v=>v>=85?['ممتاز','🏆']:v>=70?['جيد جدًا','💪']:v>=55?['جيد','👍']:v>=40?['متوسط','⚖️']:['يحتاج تدخل','🚨'];
const loc=()=>(typeof LOC!=='undefined'&&LOC[LGR()])||'ar-EG';
const dpill=(d,suf='')=>d==null?'':`<i class="an2-d ${d>0?'up':d<0?'dn':'eq'}">${d>0?'▲ +':d<0?'▼ ':'= '}${Math.abs(d)===0?'0':d>0?d:Math.abs(d)}${suf}</i>`.replace('▼ ','▼ ');
const sleepSc=h=>h>=7&&h<=9?100:h<7?clamp(100-(7-h)*20):clamp(100-(h-9)*15);
const WS=()=>(S.set&&S.set.ws!=null)?S.set.ws:6;
const hasData=d=>d<=T&&S.habits.some(h=>st(h,d)!==null);
const pctOf=d=>hasData(d)?dayPct(d):null;
/* ---------- trend series ---------- */
function series(){const n=per==='week'?8:per==='month'?6:per==='quarter'?4:3,out=[];
for(let i=n-1;i>=0;i--){let ds,lab;
if(per==='week'){const s=addD(wStart(anc),-7*i);ds=rng(s,7);lab=fd(s)}
else{const d=new Date(anc+'T12:00');d.setDate(1);d.setMonth(d.getMonth()-i*({month:1,quarter:3,year:12})[per]);const y=d.getFullYear(),m=d.getMonth();let a,b;
if(per==='month'){a=new Date(y,m,1);b=new Date(y,m+1,0);lab=a.toLocaleDateString(loc(),{month:'short'})}
else if(per==='quarter'){const q=Math.floor(m/3);a=new Date(y,q*3,1);b=new Date(y,q*3+3,0);lab='ر'+(q+1)+' '+String(y).slice(2)}
else{a=new Date(y,0,1);b=new Date(y,11,31);lab=''+y}
ds=rng(iso(a),Math.round((b-a)/864e5)+1)}
out.push({lab,v:bp(ds)})}
return out}
function tseries(P){if(per==='year')return series().map(x=>({v:x.v,lab:x.lab,m:1}));
const n={week:14,month:30,quarter:90}[per]||30,lastDay=P.ds[P.ds.length-1],end=lastDay>T?T:lastDay,out=[];
if(P.ds[0]>T)return out;
for(let i=n-1;i>=0;i--){const d=addD(end,-i);out.push({d,v:pctOf(d),lab:fd(d)})}
return out}
function chart(sr){const W=340,Hh=232,L=38,R=22,top=26,bot=42,pw=W-L-R,ph=Hh-top-bot,G='#2fbf71',A='#f5b83d',Rd='#ef5b5b',cc=v=>v>=80?G:v>=60?A:Rd,Y=v=>top+ph*(1-v/100),N=sr.length,
X=i=>L+(N>1?i*pw/(N-1):pw/2),raw=sr.map((s,i)=>({i,v:s.v,lab:s.lab,d:s.d,x:X(i)})).filter(p=>p.v!=null);
if(!raw.length)return '';
const smoothOn=N>=30,pts=raw.map((p,k)=>{let v=p.v;if(smoothOn){const a=[raw[k-1],p,raw[k+1]].filter(Boolean).map(z=>z.v);v=a.reduce((x,y)=>x+y,0)/a.length}return{...p,rv:p.v,v:Math.round(v*10)/10,y:Y(v)}}),
ok=pts;
const sm=P=>{const n=P.length;if(n<2)return '';const f=v=>v.toFixed(1);if(n===2)return `M${f(P[0].x)} ${f(P[0].y)}L${f(P[1].x)} ${f(P[1].y)}`;
const dx=[],m=[],t=[];for(let i=0;i<n-1;i++){dx[i]=P[i+1].x-P[i].x;m[i]=(P[i+1].y-P[i].y)/dx[i]}
t[0]=m[0];t[n-1]=m[n-2];for(let i=1;i<n-1;i++)t[i]=m[i-1]*m[i]<=0?0:(m[i-1]+m[i])/2;
for(let i=0;i<n-1;i++){if(m[i]===0){t[i]=t[i+1]=0}else{const a=t[i]/m[i],b=t[i+1]/m[i],q=a*a+b*b;if(q>9){const k=3/Math.sqrt(q);t[i]=k*a*m[i];t[i+1]=k*b*m[i]}}}
let d=`M${f(P[0].x)} ${f(P[0].y)}`;for(let i=0;i<n-1;i++){const h=dx[i]/3;d+=`C${f(P[i].x+h)} ${f(P[i].y+t[i]*h)} ${f(P[i+1].x-h)} ${f(P[i+1].y-t[i+1]*h)} ${f(P[i+1].x)} ${f(P[i+1].y)}`}return d};
const line=sm(ok),base=Y(0),first=ok[0],last=ok[ok.length-1],area=ok.length>1?`${line}L${last.x.toFixed(1)} ${base}L${first.x.toFixed(1)} ${base}Z`:'',
mean=Math.round(raw.reduce((a,p)=>a+p.v,0)/raw.length),my=Y(mean),best=ok.reduce((a,p)=>p.v>a.v?p:a,ok[0]),worst=ok.reduce((a,p)=>p.v<a.v?p:a,ok[0]),
bands=[[80,100,G,'.09'],[60,80,A,'.09'],[0,60,Rd,'.06']].map(([a,b,c,o])=>`<rect x="${L}" y="${Y(b)}" width="${pw}" height="${Y(a)-Y(b)}" fill="${c}" opacity="${o}"/>`).join(''),
grid=[0,25,50,75,100].map(v=>`<line x1="${L}" x2="${W-R}" y1="${Y(v)}" y2="${Y(v)}" stroke="currentColor" opacity="${v===0?.28:.13}" ${v?'stroke-dasharray="3 4"':''}/><text x="${L-6}" y="${Y(v)+3}" text-anchor="end" font-size="8.5" opacity=".62">${v}%</text>`).join(''),
stops=ok.length>1?ok.map(p=>`<stop offset="${((p.x-L)/pw).toFixed(3)}" stop-color="${cc(p.v)}"/>`).join(''):'',
many=ok.length>16,showVal=p=>!many||p===best||p===worst||p===last,
LB=(()=>{const st=new Set();let lx=-99,pl=null;ok.forEach(p=>{if((ok.length<=9||p===best||p===worst||p===last)&&p.x-lx>=19){st.add(p);lx=p.x;pl=p}});if(!st.has(last)){if(pl&&last.x-pl.x<19)st.delete(pl);st.add(last)}return st})(),
nodes=ok.filter(p=>!many||showVal(p)).map(p=>{const py=p.y,up=py-14>=8,ly=up?py-10:py+19,vl=Math.round(p.v);return `<g class="an2-pt"><circle cx="${p.x.toFixed(1)}" cy="${py.toFixed(1)}" r="${p===last?5.5:many?4:4.2}" fill="${cc(p.v)}" stroke="var(--card)" stroke-width="2.2"/>${LB.has(p)?`<text x="${p.x.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" font-size="10" font-weight="800" stroke="var(--card)" stroke-width="3" paint-order="stroke" style="fill:${cc(p.v)}">${vl}</text>`:''}<title>${p.lab}: ${vl}%</title></g>`}).join(''),
dots=!many&&ok.length>10?ok.map(p=>`<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="2.6" fill="${cc(p.v)}" stroke="var(--card)" stroke-width="1.4"/>`).join(''):'',
star=ok.length>2?`<circle cx="${best.x.toFixed(1)}" cy="${best.y.toFixed(1)}" r="9" fill="none" stroke="${G}" stroke-width="1.6" opacity=".55"/>`:'',
pulse=`<circle class="an2-pl" cx="${last.x.toFixed(1)}" cy="${last.y.toFixed(1)}" r="5.5" fill="none" stroke="${cc(last.v)}" stroke-width="2"/>`,
gap=first.x-L>60?`<rect x="${L}" y="${top}" width="${(first.x-L-4).toFixed(1)}" height="${ph}" fill="url(#an2h)" rx="6"/><text x="${(L+(first.x-L-4)/2).toFixed(1)}" y="${top+ph/2+3}" text-anchor="middle" font-size="9" opacity=".55">لا توجد بيانات</text>`:'',
stp=Math.max(1,Math.ceil(N/6)),xl=sr.map((s,i)=>{if((N-1-i)%stp)return '';const pr=String(s.lab).split(' '),x=X(i).toFixed(1),lst=i===N-1,at=lst?'font-weight="800" opacity=".95"':'opacity=".6"';return pr.length>1?`<text text-anchor="middle" font-size="8.5" ${at}><tspan x="${x}" y="${Hh-22}">${pr[0]}</tspan><tspan x="${x}" y="${Hh-11}">${pr.slice(1).join(' ')}</tspan></text>`:`<text x="${x}" y="${Hh-14}" text-anchor="middle" font-size="9" ${at}>${s.lab}</text>`}).join(''),
dl=raw.length>1?Math.round(raw[raw.length-1].v-raw[0].v):null,
chip=dl==null?'':`<span class="an2-tc ${dl>0?'up':dl<0?'dn':'eq'}">${dl>0?'▲ +':dl<0?'▼ ':'= '}${Math.abs(dl)} نقطة</span>`,
rng_=`من ${sr[0].lab} إلى ${sr[N-1].lab}`,DP=JSON.stringify(sr.map((s,i)=>{
 let yv=ok.find(p=>p.i===i)?.y;
 if(yv==null){
  const before=[...ok].reverse().find(p=>p.i<i),after=ok.find(p=>p.i>i);
  if(before&&after){const t=(i-before.i)/(after.i-before.i);yv=before.y+(after.y-before.y)*t}
  else if(before)yv=before.y;else if(after)yv=after.y;else yv=Y(0);
 }
 return [+X(i).toFixed(1),+yv.toFixed(1),s.v==null?null:Math.round(s.v),s.lab,s.d||''];
})).replace(/"/g,'&quot;');
return `<div class="an2-ch"><div class="an2-ct"><span class="an2-cs">${rng_}</span>${chip}</div>`+
`<svg class="an2-chart" data-pts="${DP}" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="منحنى الإنجاز"><defs><linearGradient id="an2a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${G}" stop-opacity=".62"/><stop offset=".6" stop-color="${G}" stop-opacity=".22"/><stop offset="1" stop-color="${G}" stop-opacity=".02"/></linearGradient>${stops?`<linearGradient id="an2l" gradientUnits="userSpaceOnUse" x1="${L}" x2="${W-R}" y1="0" y2="0">${stops}</linearGradient>`:''}<pattern id="an2h" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="7" stroke="currentColor" stroke-width="1.2" opacity=".12"/></pattern></defs>`+
bands+grid+gap+(area?`<path class="an2-ar" d="${area}" fill="url(#an2a)"/>`:'')+
(line?`<path class="an2-ln" pathLength="1" d="${line}" fill="none" stroke="${stops?'url(#an2l)':G}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/>`:'')+
`<line x1="${L}" x2="${W-R}" y1="${my}" y2="${my}" stroke="#4c8dff" stroke-width="1.4" stroke-dasharray="5 4" opacity=".85"/>`+star+dots+nodes+pulse+xl+`</svg><div class="an2-tip" hidden></div>`+
`<div class="an2-lg"><span><i style="background:${G}"></i>قوي ٨٠+</span><span><i style="background:${A}"></i>متوسط ٦٠–٧٩</span><span><i style="background:${Rd}"></i>ضعيف &lt;٦٠</span><span><i class="dsh"></i>المتوسط ${mean}%</span>${smoothOn?'<span>〰️ متوسط متحرك ٣ أيام</span>':''}</div></div>`}
/* ---------- heatmap ---------- */
const cellBg=p=>`background:color-mix(in srgb,${col(p)} ${Math.round(24+p*.66)}%,var(--card))`;
function heat(P){const ds=P.ds;
if(per==='week')return `<div class="an2-dn">${ds.map(d=>`<span>${DAYS[wIdx(d)]}</span>`).join('')}</div><div class="an2-hmg cal">${ds.map(d=>{const p=pctOf(d);return `<div class="an2-c ${p==null?'e':''} ${d===T?'t':''}" style="${p==null?'':cellBg(p)};aspect-ratio:1/1.15" title="${d}">${p==null?'·':p+'%'}</div>`}).join('')}</div>`;
if(per==='month'){const w0=wStart(ds[0]),off=(new Date(ds[0]+'T12:00').getDay()-WS()+7)%7;
return `<div class="an2-dn">${[0,1,2,3,4,5,6].map(c=>`<span>${DAYS[wIdx(addD(w0,c))]}</span>`).join('')}</div><div class="an2-hmg cal">${'<div></div>'.repeat(off)}${ds.map(d=>{const p=pctOf(d);return `<div class="an2-c ${p==null?'e':''} ${d===T?'t':''}" style="${p==null?'':cellBg(p)}" title="${d} · ${p==null?'—':p+'%'}">${+d.slice(8)}</div>`}).join('')}</div>`}
const w0=wStart(ds[0]),cells=[];let d=w0;const end=ds[ds.length-1];while(d<=end){cells.push(d);d=addD(d,1)}
while(cells.length%7)cells.push(addD(cells[cells.length-1],1));
return `<div class="an2-hmg gh">${cells.map(d=>{if(d<ds[0]||d>end)return '<div></div>';const p=pctOf(d);return `<div class="an2-c ${p==null?'e':''} ${d===T?'t':''}" style="${p==null?'':cellBg(p)}" title="${d} · ${p==null?'—':p+'%'}"></div>`}).join('')}</div>`}
/* ---------- weekday ---------- */
function weekday(){const by=[[],[],[],[],[],[],[]],a=addD(T,-83);rng(a,84).forEach(d=>{const p=pctOf(d);if(p!=null)by[wIdx(d)].push(p)});
const r=by.map((x,i)=>({i,n:x.length,v:x.length?Math.round(avg(x)):null})),ok=r.filter(x=>x.n>=2);if(ok.length<3)return null;
const best=ok.reduce((m,x)=>x.v>m.v?x:m),worst=ok.reduce((m,x)=>x.v<m.v?x:m);return{r,best,worst}}
/* ---------- body & mind ---------- */
function body(P){const dd=P.ds.filter(d=>d<=T),g=k=>dd.map(d=>num((S.days[d]||{})[k])).filter(v=>v!=null);
const sl=g('sleep'),en=g('energy'),fo=g('focus'),mo=g('mood');
const cards=[];
if(sl.length)cards.push({ic:'😴',l:'النوم',v:avg(sl).toFixed(1)+' س',p:Math.round(sleepSc(avg(sl))),c:PU,n:sl.length});
if(en.length)cards.push({ic:'⚡',l:'الطاقة',v:avg(en).toFixed(1)+'/10',p:Math.round(avg(en)*10),c:OR,n:en.length});
if(fo.length)cards.push({ic:'🎯',l:'التركيز',v:avg(fo).toFixed(1)+'/10',p:Math.round(avg(fo)*10),c:IN,n:fo.length});
if(mo.length)cards.push({ic:'🙂',l:'المزاج',v:avg(mo).toFixed(1)+'/5',p:Math.round(avg(mo)*20),c:PK,n:mo.length});
const days=rng(addD(T,-89),90).filter(d=>d<=T&&hasData(d)),cor=[];
const grp=(k,test,hiL,loL,hi,lo,title,ic)=>{const A1=[],B1=[];days.forEach(d=>{const x=num((S.days[d]||{})[k]);if(x==null)return;(hi(x)?A1:lo(x)?B1:null)&&(hi(x)?A1:B1).push(dayPct(d))});
if(A1.length>=3&&B1.length>=3){const a=Math.round(avg(A1)),b=Math.round(avg(B1));cor.push({title,ic,hiL,loL,a,b,d:a-b,na:A1.length,nb:B1.length})}};
grp('sleep',0,'نمت 7 ساعات أو أكثر','نمت أقل من 7 ساعات',x=>x>=7,x=>x<7,'تأثير النوم على إنجازك','😴');
grp('energy',0,'طاقة 7 أو أعلى','طاقة 5 أو أقل',x=>x>=7,x=>x<=5,'تأثير الطاقة على إنجازك','⚡');
grp('mood',0,'مزاج جيد (4–5)','مزاج منخفض (1–3)',x=>x>=4,x=>x<=3,'تأثير المزاج على إنجازك','🙂');
grp('focus',0,'تركيز 7 أو أعلى','تركيز أقل من 7',x=>x>=7,x=>x<7,'تأثير التركيز على إنجازك','🎯');
return{cards,cor,sleepAvg:sl.length?avg(sl):null}}
/* ---------- helpers for habits ---------- */
const reasonOf=(h,ds)=>{const o={};ds.forEach(d=>{const l=lg(d,h.id);if(l&&l.l===0&&l.r)o[l.r]=(o[l.r]||0)+1});const k=Object.keys(o).sort((a,b)=>o[b]-o[a])[0];return k?{k,n:o[k]}:null};
const tipOf=r=>(r&&typeof SUG!=='undefined'&&SUG[r.k])||'صغّر الحد الأدنى واربطها بعادة ثابتة.';
const ACT={sleep:'ثبّت موعد نومك لمدة 3 أيام متتالية (نفس الساعة).',consistency:'اربط كل عادة بمحفز ثابت في يومك حتى لا تعتمد على المزاج.',quality:'ركّز على الجودة: اجعل عادة واحدة «طبيعي» بدل أربع «أدنى».',energy:'ضع أصعب عادة في وقت طاقتك الأعلى ونفّذ الباقي بالنسخة الدنيا عند التعب.',focus:'احجز جلسة تركيز 25 دقيقة يوميًا بلا موبايل.',nutrition:'جهّز وجباتك مسبقًا وحدّد وقتًا ثابتًا لعادات التغذية.',discipline:'ابدأ يومك بأسهل عادة لتكسب زخمًا مبكرًا.'};
/* ---------- build ---------- */
function build(P){const D=A.compute(P);if(!D)return null;const {cur:c,prev,fc,slope,nfc}=D,sc=c.score,d=prev?sc-prev.score:null,gr=grade(sc),gc=sc>=80?'#2fbf71':sc>=60?'#f5b83d':'#ef5b5b';
const rr=c.r,pds=rng(addD(P.ds[0],-P.ds.length),P.ds.length),pv=h=>{const ps=prev&&prev.r.find(z=>z.b.id===h.id);return ps?ps.s:null};
const byRate=[...rr].sort((a,b)=>a.s.rate-b.s.rate);
const dd=P.ds.filter(d=>d<=T),pcs=dd.map(pctOf).filter(v=>v!=null),perfect=pcs.filter(v=>v===100).length;
const bestStreak=Math.max(0,...S.habits.filter(h=>!h.ar&&T>=h.created).map(h=>{try{return cur(h)}catch(x){return 0}}));
const maxStreak=Math.max(0,...rr.map(x=>{try{return streak(x.b)}catch(e){return 0}}));
const kv=(k)=>c.C[k]?c.C[k].v:null,pk=k=>prev&&prev.C[k]?prev.C[k].v:null,dl=k=>kv(k)!=null&&pk(k)!=null?kv(k)-pk(k):null;
const rec=Math.round(avg(rr.map(x=>x.s.r))*100),precv=prev?Math.round(avg(prev.r.map(x=>x.s.r))*100):null;
const kpis=[
 {ic:'🎯',l:'الانضباط',v:kv('discipline')!=null?kv('discipline')+'%':'—',c:col(kv('discipline')||0),d:dl('discipline')},
 {ic:'🔁',l:'الاستمرارية',v:kv('consistency')!=null?kv('consistency')+'%':'—',c:col(kv('consistency')||0),d:dl('consistency')},
 {ic:'✨',l:'جودة التنفيذ',v:kv('quality')!=null?(kv('quality')/10).toFixed(1)+'/10':'—',c:col(kv('quality')||0),d:dl('quality')!=null?Math.round(dl('quality')/10*10)/10:null},
 {ic:'💪',l:'العودة بعد التعثر',v:rec+'%',c:col(rec),d:precv!=null?rec-precv:null},
 {ic:'🌟',l:'أيام مثالية',v:perfect+'/'+pcs.length,c:PU,d:null},
 {ic:'🔥',l:'أطول سلسلة',v:maxStreak+' يوم',c:OR,d:null}];
/* insights */
const ins=[],sr=series(),sv=sr.filter(x=>x.v!=null).map(x=>x.v);const wdY=weekday(),bd=body(P);
const pushI=(t,ic,title,body)=>ins.push({t,ic,title,body});
if(d!=null)pushI(d>=3?'good':d<=-3?'bad':'info',d>=3?'📈':d<=-3?'📉':'➖',d>=3?`أداؤك ارتفع ${d} نقطة`:d<=-3?`أداؤك انخفض ${Math.abs(d)} نقطة`:'أداؤك مستقر',d>=3?'استمر على نفس الطريقة وثبّت المكاسب قبل إضافة أي عادة جديدة.':d<=-3?'راجع آخر أسبوع: ما الذي تغيّر في نومك أو جدولك؟ ابدأ بإصلاح أصغر سبب.':'ثبات جيد — ارفع الجودة في عادة واحدة لتبدأ بالصعود.');
if(sv.length>=3){const s3=sv.slice(-3);if(s3[2]>s3[1]&&s3[1]>s3[0])pushI('good','🚀','3 فترات صعود متتالية','هذا اتجاه حقيقي وليس صدفة — حافظ على روتينك الحالي.');else if(s3[2]<s3[1]&&s3[1]<s3[0])pushI('bad','⚠️','3 فترات هبوط متتالية','الهبوط المتكرر علامة على نظام يحتاج تبسيطًا: قلّل عدد العادات أو صغّر الحد الأدنى.')}
if(wdY&&wdY.best.v-wdY.worst.v>=15)pushI('info','🗓️',`أفضل يوم لك ${DAYS[wdY.best.i]} وأضعفهم ${DAYS[wdY.worst.i]}`,`الفرق ${wdY.best.v-wdY.worst.v} نقطة. انقل عادة مهمة من ${DAYS[wdY.worst.i]} إلى يوم أقوى أو جهّز له نسخة أخف.`);
const dif=rr.map(x=>({x,dv:pv(x.b)?Math.round((x.s.rate-pv(x.b).rate)*100):null})).filter(z=>z.dv!=null).sort((a,b)=>b.dv-a.dv);
if(dif[0]&&dif[0].dv>=8)pushI('good','🌱',`أكبر تحسن: «${dif[0].x.b.name}»`,`ارتفعت ${dif[0].dv}% عن الفترة السابقة.`);
const lastD=dif[dif.length-1];if(lastD&&lastD.dv<=-10)pushI('bad','📉',`أكبر تراجع: «${lastD.x.b.name}»`,`انخفضت ${Math.abs(lastD.dv)}% — صغّرها للحد الأدنى واربطها بمحفز ثابت.`);
const risk=S.habits.filter(h=>!h.ar&&T>=h.created).map(h=>{let k=0;try{k=cur(h)}catch(x){}return{h,k}}).filter(z=>z.k>=5&&st(z.h,T)!==1).sort((a,b)=>b.k-a.k)[0];
if(risk)pushI('warn','🔥',`سلسلة «${risk.h.name}» في خطر`,`عندك ${risk.k} يوم متتالي — نفّذها اليوم ولو بالحد الأدنى كي لا تنكسر.`);
if(kv('discipline')>=75&&kv('quality')!=null&&kv('quality')<60)pushI('warn','✨','تنفّذ لكن بجودة منخفضة','ركّز على الجودة: اختر عادة واحدة وارفعها من «أدنى» إلى «طبيعي».');
const cor=bd.cor.find(z=>z.d>=10);if(cor)pushI('info',cor.ic,cor.title.replace('تأثير','').trim()+': فرق '+cor.d+' نقطة',`${cor.hiL}: إنجازك ${cor.a}% مقابل ${cor.b}% عند «${cor.loL}».`);
if(S.habits.filter(h=>!h.ar&&h.prio<3).length>7)pushI('warn','🧩','عندك عادات أولوية كثيرة','أكثر من 7 عادات عالية الأولوية يضعف الالتزام. أجّل أو ادمج بعضها.');
if(perfect>=3)pushI('good','🌟',`${perfect} أيام مثالية في هذه الفترة`,'أنجزت كل عاداتك في هذه الأيام — اسأل نفسك ما الذي جعلها سهلة؟');
if(!ins.length)pushI('info','🧠','سجّل بانتظام لتظهر لك رؤى أدق','كلما زادت الأيام المسجّلة زادت دقة التحليل والتوقعات.');
/* plan */
const plan=[],weakC=Object.entries(c.C).map(([k,o])=>({k,...o})).sort((a,b)=>a.v-b.v)[0];
if(weakC&&weakC.v<80)plan.push(ACT[weakC.k]);
const wh=byRate[0];if(wh&&wh.s.rate<.8){const rs=reasonOf(wh.b,P.ds);plan.push(`ابدأ غدًا بالنسخة الدنيا من «${wh.b.name}» قبل أي شيء${rs?` (سبب التعثر الأكثر: ${rs.k})`:''}.`)}
if(bd.sleepAvg!=null&&bd.sleepAvg<7)plan.push('نَم قبل الحادية عشرة مساءً — متوسط نومك أقل من 7 ساعات.');
if(wdY&&wdY.worst.v<60)plan.push(`جهّز ليوم ${DAYS[wdY.worst.i]} من الليلة السابقة؛ هو أضعف أيامك.`);
const sb=S.habits.filter(h=>!h.ar&&T>=h.created).map(h=>{let k=0;try{k=cur(h)}catch(x){}return{h,k}}).sort((a,b)=>b.k-a.k)[0];if(sb&&sb.k>=3)plan.push(`احمِ سلسلة «${sb.h.name}» 🔥${sb.k} — هي أقوى ما عندك.`);
if(!plan.length)plan.push('حافظ على نظامك وارفع جودة التنفيذ في عادة واحدة فقط هذا الأسبوع.');
const verdict=d==null?'هذه أول فترة تُقاس لك — سجّل بانتظام لتبدأ المقارنات.':d>0?`أنت تتحسن (+${d})`+(weakC&&weakC.v<75?`، لكن نقطة الضعف الآن: ${weakC.l}.`:'.'):d<0?`هناك تراجع (${d}) — لنصحّحه بسرعة`+(weakC&&weakC.v<75?`، وأضعف محور: ${weakC.l}.`:'.'):'أداؤك ثابت'+(weakC&&weakC.v<75?`، وأضعف محور: ${weakC.l}.`:'.');
const C=2*Math.PI*52,dash=(C*sc/100).toFixed(1);
const sec=(id,cl,ic,title,sub,inner)=>`<section class="an2-s" id="an2-${id}" style="--c:${cl}"><div class="an2-h"><i></i><b>${ic} ${title}</b><small>${sub||''}</small></div>${inner}</section>`;
const strong=rr.filter(x=>x.s.rate>=.8).length,mid=rr.filter(x=>x.s.rate<.8&&x.s.rate>=.6).length,weak=rr.length-strong-mid;
const hrows=[...rr].sort((a,b)=>b.s.score-a.s.score).map(x=>{const h=x.b,s=x.s,rate=Math.round(s.rate*100),ps=pv(h),dv=ps?Math.round((s.rate-ps.rate)*100):null,g=gcls(rate);let k=0;try{k=cur(h)}catch(e){}
const dots=rng(addD(T,-6),7).map(dy=>{const z=st(h,dy);return `<i class="${z===1?'y':z===0?'n':''}"></i>`}).join('');
return `<div class="an2-hr" data-g="${g}"><div class="r1"><span>${e(h.ic||'🎯')}</span><span class="nm">${e(h.name)}</span>${dv==null?'':dpill(dv,'%')}<span class="sc" style="color:${col(s.score)}">${s.score}</span></div><div class="r2"><div class="an2-bar"><i style="width:${clamp(rate)}%;background:${col(rate)}"></i></div><b style="font-size:.8rem">${rate}%</b></div><div class="r3"><span>✅ ${s.done}/${s.n}</span><span>🔥 ${k}</span><span>↩️ ${Math.round(s.r*100)}%</span><span class="an2-dots">${dots}</span></div></div>`}).join('');
const wdHTML=wdY?`<div class="an2-wd">${wdY.r.map(x=>`<div class="${x.i===wdY.best.i?'bst':x.i===wdY.worst.i?'wst':''}"><b>${x.v==null?'—':x.v}</b><i style="height:${x.v==null?4:Math.max(6,x.v*.82)}px;background:${x.v==null?'var(--ln)':col(x.v)}"></i><span>${DAYS[x.i].replace('ال','')}</span></div>`).join('')}</div><div class="an2-note">🏆 أقوى يوم: <b>${DAYS[wdY.best.i]} ${wdY.best.v}%</b> · ⚠️ أضعف يوم: <b>${DAYS[wdY.worst.i]} ${wdY.worst.v}%</b> <small>(آخر 12 أسبوعًا)</small></div>`:'<div class="an2-note">سجّل أسبوعين على الأقل لتظهر لك أفضل أيامك.</div>';
const bodyHTML=bd.cards.length?`<div class="an2-bm">${bd.cards.map(z=>`<div class="an2-g" style="--c:${z.c}"><small>${z.ic} ${z.l}</small><b>${z.v}</b><div class="an2-bar"><i style="width:${z.p}%"></i></div><small style="display:block;margin-top:5px;font-weight:600">${z.n} يوم مسجّل</small></div>`).join('')}</div>`:`<div class="an2-note">سجّل النوم والطاقة والتركيز والمزاج من شاشة «اليوم» لتظهر هنا.</div>`;
const corHTML=bd.cor.length?bd.cor.map(z=>`<div class="an2-cr"><div class="t">${z.ic} ${z.title} ${dpill(z.d,'')}</div><div class="an2-duo"><span>${z.hiL}</span><div class="an2-bar"><i style="width:${z.a}%;background:${OK}"></i></div><b>${z.a}%</b></div><div class="an2-duo"><span>${z.loL}</span><div class="an2-bar"><i style="width:${z.b}%;background:${BD}"></i></div><b>${z.b}%</b></div></div>`).join(''):'';
const chain=fc.map((v,i)=>`<span class="${i===0?'now':''}">${v}</span>`).join('<em>←</em>');
const fcHTML=nfc>=3?`<div class="an2-fc">${chain}</div><div class="an2-note" style="text-align:center">${Math.abs(slope)<.3?`إذا حافظت على معدلك ستبقى قرابة <b>${fc[4]}/100</b>.`:slope>0?`إذا استمر هذا الاتجاه متوقع أن تصل إلى <b>${fc[4]}/100</b> خلال 4 أسابيع.`:`إذا استمر هذا الاتجاه قد تنزل إلى <b>${fc[4]}/100</b> خلال 4 أسابيع — تدخّل مبكرًا.`}</div>`:'<div class="an2-note" style="text-align:center">سجّل 3 أسابيع على الأقل لنتمكن من توقع اتجاهك.</div>';
const insCol={good:OK,warn:GD,bad:BD,info:IN};
const TS=tseries(P),tsv=TS.filter(x=>x.v!=null).map(x=>x.v),trendAvg=tsv.length?Math.round(avg(tsv)):null,bestT=tsv.length?Math.round(Math.max(...tsv)):null,lastT=tsv.length?Math.round(tsv[tsv.length-1]):null;
return `<div id="an-top">
<div class="an2-hero" style="--hc:${gc}"><div class="an2-top"><div class="an2-ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" fill="none" stroke="#ffffff22" stroke-width="10"/><circle cx="60" cy="60" r="52" fill="none" stroke="${gc}" stroke-width="10" stroke-linecap="round" stroke-dasharray="${dash} ${C.toFixed(1)}"/></svg><div class="n"><b style="color:${gc}">${sc}</b><small>من 100</small></div></div>
<div class="an2-gr"><div class="g">${gr[1]} ${gr[0]}</div><div style="margin-top:6px">${d==null?'<i class="an2-d eq">أول فترة</i>':dpill(d)}</div><div class="pv">${d==null?'':`عن الفترة السابقة (${prev.score})`}</div><div class="pv">${P.l}</div></div></div>
<div class="an2-vd">🧠 ${e(verdict)}</div>
<div class="an2-chips"><span>✅ ${strong} قوية</span><span>🟡 ${mid} متوسطة</span><span>🔴 ${weak} ضعيفة</span><span>🔥 ${bestStreak} سلسلة حالية</span></div>
<div class="an2-btns"><button onclick="document.getElementById('an2-pl').scrollIntoView({behavior:'smooth',block:'start'})">⚡ خطة التحسين</button><button class="alt" onclick="tab='coach';render();scrollTo(0,0)">اسأل المدرب 🧠</button></div></div>
<div class="an2-nav">${[['ov','📊 نظرة عامة',IN],['hb','🎯 العادات',OK],['pt','🗓️ الأنماط',PU],['bd','💤 الجسم والمزاج',PK],['in','🧠 رؤى ذكية',OR],['pl','⚡ الخطة',GD]].map(([k,l,cc])=>`<button style="--c:${cc}" onclick="document.getElementById('an2-${k}').scrollIntoView({behavior:'smooth',block:'start'})">${l}</button>`).join('')}</div>
${sec('ov',IN,'📊','نظرة عامة','مقارنة بالفترة السابقة',`<div class="an2-kpi">${kpis.map(k=>`<div class="an2-k" style="--c:${k.c}"><span class="ic">${k.ic}</span>${k.d==null?'':dpill(k.d)}<b>${k.v}</b><small>${k.l}</small></div>`).join('')}</div>
<div class="an2-box" style="margin-top:10px"><div class="an2-h" style="margin-bottom:4px"><i style="--c:${IN};background:${IN}"></i><b style="font-size:.9rem">📈 منحنى الإنجاز</b></div>${chart(TS)}<div class="an2-sum"><span><b>${lastT==null?'—':lastT+'%'}</b>الحالية</span><span><b>${trendAvg==null?'—':trendAvg+'%'}</b>المتوسط</span><span><b>${bestT==null?'—':bestT+'%'}</b>الأفضل</span></div></div>`)}
${sec('hb',OK,'🎯','أداء العادات',rr.length+' عادة',`<div class="an2-box"><div class="an2-flt" onclick="anF(event)"><button class="on" data-f="all">الكل (${rr.length})</button><button data-f="good">🟢 قوية (${strong})</button><button data-f="mid">🟡 متوسطة (${mid})</button><button data-f="bad">🔴 ضعيفة (${weak})</button></div><div class="an2-hl" data-f="all">${hrows}</div></div>`)}
${sec('pt',PU,'🗓️','الأنماط والتقويم',PL[per]||'',`<div class="an2-box"><b style="font-size:.88rem">🔥 خريطة الإنجاز اليومي</b><div style="margin-top:10px">${heat(P)}</div><div class="an2-leg"><span>أقل</span>${[10,40,60,85].map(p=>`<i style="${cellBg(p)}"></i>`).join('')}<span>أكثر</span></div></div><div class="an2-box" style="margin-top:10px"><b style="font-size:.88rem">📅 أداؤك حسب أيام الأسبوع</b><div style="margin-top:12px">${wdHTML}</div></div>`)}
${sec('bd',PK,'💤','الجسم والمزاج','وتأثيرها على إنجازك',`<div class="an2-box">${bodyHTML}${corHTML}</div>`)}
${sec('in',OR,'🧠','رؤى ذكية',ins.length+' ملاحظة',ins.slice(0,7).map(i=>`<div class="an2-ins" style="--c:${insCol[i.t]}"><span class="ic">${i.ic}</span><div><b>${e(i.title)}</b><div>${e(i.body)}</div></div></div>`).join(''))}
${sec('pl',GD,'⚡','خطة الغد وتوقعاتك','أهم ما تفعله',`<div class="an2-box"><div class="an2-pl">${plan.slice(0,4).map(t=>`<div class="an2-st"><span>${e(t)}</span></div>`).join('')}</div>${fcHTML}</div>`)}
</div>`}
window.anF=function(ev){const b=ev.target.closest&&ev.target.closest('button');if(!b)return;const w=b.closest('.an2-box');w.querySelectorAll('.an2-flt button').forEach(x=>x.classList.toggle('on',x===b));w.querySelector('.an2-hl').dataset.f=b.dataset.f};
window.an=function(){try{const v=document.getElementById('v');if(!v)return;if(tab!=='week'||(S.set&&S.set.lite)||v.querySelector('#an-top'))return;
const nav=[...v.children].find(c=>c.classList.contains('row')&&c.classList.contains('sp')&&c.querySelector('h3')&&c.querySelectorAll('button').length===2);if(!nav)return;
let B=null;try{B=build(pr())}catch(x){console.error('an2',x);return OLD&&OLD()}
if(!B)B=`<div id="an-top"><div class="an2-empty"><div style="font-size:2.2rem">📊</div><b>لا توجد بيانات كافية لهذه الفترة</b><span>سجّل عاداتك لعدة أيام وستظهر هنا درجتك واتجاهك ورؤى ذكية مخصصة لك.</span></div></div>`;
nav.insertAdjacentHTML('afterend',B);const top=v.querySelector('#an-top'),seg=v.querySelector(':scope>.seg'),keep=new Set([seg,nav,top].filter(Boolean));
const rv=[...v.children].find(c=>c.tagName==='H2'&&/^\s*(المراجعة|مراجعة)/.test(c.textContent));if(rv){keep.add(rv);const nx=rv.nextElementSibling;if(nx&&nx.classList.contains('card'))keep.add(nx)}
const rest=[...v.children].filter(c=>!keep.has(c));if(rest.length){const d=document.createElement('details');d.className='an-all';d.innerHTML='<summary>📚 التفاصيل الكاملة (الرسوم والأهداف والتشخيص)</summary>';rest.forEach(c=>d.appendChild(c));top.after(d)}}catch(x){console.error('an2',x)}};
})();
