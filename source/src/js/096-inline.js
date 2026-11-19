
(function(){
window.pdfR=async function(kind,opt){opt=opt||{};
let dl;try{dl=await claude.use('downloads')}catch(x){}
const E=LG()==='en',L=(a,b)=>E?b:a,W=1240,H=1754,M=70,CW=W-2*M,F='Cairo,Arial,sans-serif',cs=getComputedStyle(document.documentElement),
A1=cs.getPropertyValue('--a1').trim()||'#0e7c7b',A2=cs.getPropertyValue('--a2').trim()||'#3a4db0',loc=LOC[LGR()]||'ar-EG',
PCc=['#e0546f','#e8a317','#0e9aa0','#7b8794'],GOOD='#0e9aa0',BAD='#e0546f',AMB='#e8a317',INK='#12232b',MUT='#5d7079',pg=[];
let cx,y;const sx=E?M:W-M,ex=E?W-M:M,oal=E?'right':'left',gen=new Date();
const safe=f=>{try{f()}catch(e){console.error('pdfR',e)}};
const rr=(x,yy,w,h,r,f,a=1)=>{cx.globalAlpha=a;cx.beginPath();cx.roundRect?cx.roundRect(x,yy,w,h,r):cx.rect(x,yy,w,h);cx.fillStyle=f;cx.fill();cx.globalAlpha=1};
const T_=(s,x,yy,z=28,c=INK,w='600',al,mw)=>{cx.font=w+' '+z+'px '+F;cx.fillStyle=c;cx.direction=E?'ltr':'rtl';cx.textAlign=al||(E?'left':'right');mw?cx.fillText(String(s),x,yy,mw):cx.fillText(String(s),x,yy)};
const a=opt.anchor||(typeof date==='string'&&date)||T,d0=new Date(a+'T12:00'),fmt=(d,o)=>new Date(d+'T12:00').toLocaleDateString(loc,o);
const title={d:L('تقرير يومي','Daily report'),w:L('تقرير أسبوعي','Weekly report'),m:L('تقرير شهري','Monthly report'),q:L('تقرير ربع سنوي','Quarterly report'),y:L('تقرير سنوي','Yearly report')}[kind];
const np=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;cx=c.getContext('2d');cx.fillStyle='#f4f7f8';cx.fillRect(0,0,W,H);pg.push(c);if(pg.length>1){const g=cx.createLinearGradient(0,0,W,0);g.addColorStop(0,A1);g.addColorStop(1,A2);cx.fillStyle=g;cx.fillRect(0,0,W,76);T_('Habit Mentality',sx,48,28,'#fff','800');T_(title,ex,48,24,'#ffffffcc','600',oal);y=116}};
const need=h=>{if(y+h>H-100)np()};
const sec=s=>{need(140);y+=24;rr(E?M:W-M-10,y,10,48,5,A1);T_(s,E?M+28:W-M-28,y+37,38,A1,'800');y+=80};
const wrap=(s,z,w,mx)=>{cx.font=w+' '+z+'px '+F;const ws=String(s).split(' '),o=[];let c='';ws.forEach(q=>{const t=c?c+' '+q:q;if(cx.measureText(t).width>mx&&c){o.push(c);c=q}else c=t});if(c)o.push(c);return o};
const kp=(l,v,c,i,sub)=>{const w=(CW-60)/4,x=E?M+i*(w+20):W-M-(i+1)*w-i*20;rr(x,y,w,sub?170:150,22,'#fff');rr(x,y,w,10,5,c);T_(v,x+w/2,y+88,46,c,'800','center',w-14);T_(l,x+w/2,y+128,22,MUT,'600','center',w-14);if(sub)T_(sub,x+w/2,y+158,18,'#8a9ba3','600','center',w-14)};
const bar=(x,yy,w,p,c)=>{rr(x,yy,w,10,5,'#dbe3e6');const k=w*Math.max(0,Math.min(100,p))/100;if(k>0)rr(E?x:x+w-k,yy,Math.max(8,k),10,5,c)};
const col=p=>p>=75?GOOD:p>=50?AMB:BAD,pc=n=>n==null?'—':n+'%';
const per=(k,a0)=>{const d=new Date(a0+'T12:00');if(k==='d')return[a0];if(k==='w')return rng(wStart(a0),7);if(k==='q'){const q0=Math.floor(d.getMonth()/3),y1=d.getFullYear(),s0=new Date(y1,q0*3,1),e0=new Date(y1,q0*3+3,0);return rng(iso(s0),Math.round((e0-s0)/864e5)+1)}if(k==='m'){const y0=d.getFullYear(),m0=d.getMonth();return rng(iso(new Date(y0,m0,1)),new Date(y0,m0+1,0).getDate())}const y0=d.getFullYear();return rng(y0+'-01-01',(y0%4===0&&(y0%100!==0||y0%400===0))?366:365)};
const pa0=kind==='d'?addD(a,-1):kind==='w'?addD(a,-7):kind==='q'?iso(new Date(d0.getFullYear(),Math.floor(d0.getMonth()/3)*3-2,15)):kind==='m'?iso(new Date(d0.getFullYear(),d0.getMonth()-1,15)):(d0.getFullYear()-1)+'-06-15';
const ds=per(kind,a),dsP=per(kind,pa0);
const info=d=>{const hs=d>T?[]:S.habits.map(h=>({h,v:ver(h,d),s:st(h,d)})).filter(x=>x.s!==null);const done=hs.filter(x=>x.s===1).length;return{d,hs,done,tot:hs.length,p:hs.length?Math.round(100*done/hs.length):null}};
const I=ds.map(info),IP=dsP.map(info);
const agg=Z=>{const tot=Z.reduce((n,x)=>n+x.tot,0),dn=Z.reduce((n,x)=>n+x.done,0),dw=Z.filter(x=>x.tot>0).length,w1=Z.reduce((n,x)=>n+x.hs.reduce((m,q)=>m+PW[q.v.prio],0),0),w2=Z.reduce((n,x)=>n+x.hs.filter(q=>q.s===1).reduce((m,q)=>m+PW[q.v.prio],0),0);return{tot,dn,dw,pct:tot?Math.round(100*dn/tot):null,wp:w1?Math.round(100*w2/w1):null,perf:Z.filter(x=>x.tot>0&&x.done===x.tot).length,zero:Z.filter(x=>x.tot>0&&x.done===0).length}};
const G=agg(I),GP=agg(IP),dlt=G.pct!=null&&GP.pct!=null?G.pct-GP.pct:null;
let pr=0,pb=0;I.forEach(x=>{if(x.tot>0&&x.done===x.tot){pr++;pb=Math.max(pb,pr)}else if(x.tot>0)pr=0});
const grade=p=>p==null?'—':p>=90?'A+':p>=80?'A':p>=70?'B':p>=60?'C':p>=50?'D':'E',gl=p=>p==null?'':p>=90?L('ممتاز','Excellent'):p>=80?L('جيد جدًا','Very good'):p>=70?L('جيد','Good'):p>=60?L('مقبول','Fair'):p>=50?L('يحتاج دفعة','Needs a push'):L('ابدأ من الصغير','Start small');
const ord=(typeof H_==='function'?H_():(typeof H==='function'?H():S.habits)).map(h=>h.id),oi=h=>{const i=ord.indexOf(h.id);return i<0?999:i};
const HMm=S.habits.map(h=>{const arr=I.map(x=>{const z=x.hs.find(q=>q.h===h);return z?z.s:null}),n=arr.filter(v=>v!==null).length;if(!n)return null;const s=arr.filter(v=>v===1).length;let run=0,best=0;arr.forEach(v=>{if(v===1){run++;best=Math.max(best,run)}else if(v!==null)run=0});
const parr=IP.map(x=>{const z=x.hs.find(q=>q.h===h);return z?z.s:null}),pn=parr.filter(v=>v!==null).length,ps=parr.filter(v=>v===1).length;let qs=0,qn=0;ds.forEach((d,i)=>{if(arr[i]===1){const l=lg(d,h.id)||{};if(+l.q){qs+=+l.q;qn++}}});
const p=Math.round(100*s/n);return{h,v:ver(h,ds[ds.length-1]>T?T:ds[ds.length-1]),arr,n,s,p,best,pp:pn?Math.round(100*ps/pn):null,q:qn?qs/qn:null}}).filter(Boolean).sort((p,q)=>oi(p.h)-oi(q.h));
const byRate=[...HMm].sort((p,q)=>q.p-p.p);
const WD=[...Array(7)].map(()=>({n:0,d:0}));I.forEach(x=>{if(x.tot){const k=wIdx(x.d);WD[k].n+=x.tot;WD[k].d+=x.done}});
const wdp=WD.map(z=>z.n?Math.round(100*z.d/z.n):null);
const RSN={};ds.forEach(d=>S.habits.forEach(h=>{const l=lg(d,h.id);if(l&&l.l===0&&l.r)RSN[l.r]=(RSN[l.r]||0)+1}));const rs=Object.entries(RSN).sort((p,q)=>q[1]-p[1]).slice(0,5);
const num=v=>{const n=parseFloat(v);return isFinite(n)?n:null},avg=arr=>{const z=arr.filter(v=>v!=null);return z.length?z.reduce((p,q)=>p+q,0)/z.length:null};
const sl=ds.map(d=>num((S.days[d]||{}).sleep)),en=ds.map(d=>num((S.days[d]||{}).energy)),fc=ds.map(d=>num((S.days[d]||{}).focus));
const focM=ds.reduce((n,d)=>n+(+((S.focus||{})[d])||0),0),tasks=ds.reduce((n,d)=>n+(((S.days[d]||{}).tasks)||[]).filter(t=>t.d).length,0);
const corr=(xs)=>{const pr=[];I.forEach((x,i)=>{if(x.p!=null&&xs[i]!=null)pr.push([xs[i],x.p])});if(pr.length<6)return null;const mx=avg(pr.map(q=>q[0])),my=avg(pr.map(q=>q[1]));let sxy=0,sxx=0,syy=0;pr.forEach(([p,q])=>{sxy+=(p-mx)*(q-my);sxx+=(p-mx)**2;syy+=(q-my)**2});return sxx&&syy?sxy/Math.sqrt(sxx*syy):null};
const cE=corr(en),cS=corr(sl);
// ---------- insights ----------
const IN=[];safe(()=>{
if(kind!=='d'&&G.tot){IN.push(['📊',L(`أنجزت ${G.dn} من ${G.tot} عادة مجدولة (${G.pct}%) بمتوسط ${(G.tot/G.dw).toFixed(1)} عادة في اليوم.`,`You completed ${G.dn} of ${G.tot} scheduled habits (${G.pct}%), averaging ${(G.tot/G.dw).toFixed(1)} habits per day.`)])}
if(dlt!=null)IN.push([dlt>0?'📈':dlt<0?'📉':'➖',dlt===0?L('أداؤك ثابت مقارنة بالفترة السابقة.','Same as the previous period.'):L(`${dlt>0?'تحسّن':'تراجع'} أداؤك ${Math.abs(dlt)} نقطة مئوية مقارنة بالفترة السابقة (${GP.pct}% ← ${G.pct}%).`,`Performance ${dlt>0?'improved':'dropped'} ${Math.abs(dlt)} pts vs the previous period (${GP.pct}% → ${G.pct}%).`)]);
if(kind==='d'&&G.tot&&G.perf)IN.push(['🏆',L('يوم مثالي: أنجزت كل عادات اليوم.','Perfect day: every habit done.')]);
if(kind!=='d'&&G.perf)IN.push(['🏆',L(`${G.perf} يوم مثالي، وأطول تتابع مثالي ${pb} يوم.`,`${G.perf} perfect day(s); longest perfect run ${pb} day(s).`)]);
if(kind!=='d'&&G.zero)IN.push(['⚠️',L(`${G.zero} يوم لم تنجز فيه أي عادة. اجعل «النسخة الدنيا» جاهزة لهذه الأيام.`,`${G.zero} day(s) with nothing done. Keep the minimum version ready for those days.`)]);
if(kind!=='d'&&kind!=='w'){const v=wdp.map((p,i)=>({p,i})).filter(q=>q.p!=null).sort((p,q)=>q.p-p.p);if(v.length>=3&&v[0].p-v[v.length-1].p>=15)IN.push(['📅',L(`أقوى أيامك ${DAYS[v[0].i]} (${v[0].p}%) وأضعفها ${DAYS[v[v.length-1].i]} (${v[v.length-1].p}%).`,`Strongest weekday ${DAYS[v[0].i]} (${v[0].p}%), weakest ${DAYS[v[v.length-1].i]} (${v[v.length-1].p}%).`)])}
if(HMm.length>1&&kind!=='d'){const b=byRate[0],w=byRate[byRate.length-1];IN.push(['🌟',L(`أقوى عادة: «${b.v.name}» ${b.p}% — أضعفها: «${w.v.name}» ${w.p}%.`,`Strongest: "${b.v.name}" ${b.p}% — weakest: "${w.v.name}" ${w.p}%.`)]);if(w.p<60)IN.push(['🎯',L(`«${w.v.name}» تحتاج تبسيطًا: صغّر الحد الأدنى أو اربطها بعادة ثابتة تفعلها أصلًا.`,`"${w.v.name}" needs simplifying: shrink the minimum or anchor it to an existing routine.`)])}
const imp=HMm.filter(z=>z.pp!=null&&z.p-z.pp>=15).sort((p,q)=>(q.p-q.pp)-(p.p-p.pp))[0];if(imp&&kind!=='d')IN.push(['🚀',L(`أكبر تحسّن: «${imp.v.name}» (+${imp.p-imp.pp} نقطة).`,`Biggest improvement: "${imp.v.name}" (+${imp.p-imp.pp} pts).`)]);
if(rs.length)IN.push(['🔎',L(`أكثر سبب للتعثر: «${rs[0][0]}» (${rs[0][1]} مرة). ${SUG[rs[0][0]]||''}`,`Top reason for misses: "${rs[0][0]}" (${rs[0][1]}x). ${SUG[rs[0][0]]?'Tip: address it first.':''}`)]);
if(cE!=null&&Math.abs(cE)>=.3)IN.push(['⚡',cE>0?L('أدائك يرتفع في الأيام ذات الطاقة الأعلى: رتّب العادات الصعبة وقت طاقتك العالية.','Your results rise with energy: schedule hard habits at high-energy times.'):L('أدائك لا يرتبط بالطاقة الأعلى، بل يتحسن في الأيام المنخفضة: نظامك قوي.','Performance does not depend on high energy: your system is robust.')]);
if(cS!=null&&cS>=.3)IN.push(['😴',L('النوم الأفضل يسبق الأيام الأقوى عندك: احمِ موعد نومك.','Better sleep goes with your stronger days: protect your bedtime.')]);
if(!IN.length)IN.push(['💡',L('سجّل بضعة أيام إضافية لتظهر ملاحظات مخصصة.','Log a few more days to unlock personalised insights.')])});
// ---------- cover ----------
np();{const g=cx.createLinearGradient(0,0,W,380);g.addColorStop(0,A1);g.addColorStop(1,A2);cx.fillStyle=g;cx.fillRect(0,0,W,380);cx.globalAlpha=.08;cx.fillStyle='#fff';cx.beginPath();cx.arc(E?W-120:120,60,220,0,7);cx.fill();cx.beginPath();cx.arc(E?200:W-200,380,180,0,7);cx.fill();cx.globalAlpha=1}
T_('HABIT MENTALITY',sx,76,24,'#ffffffb0','800');T_(title,sx,160,62,'#fff','800');
const sub=kind==='d'?fmt(a,{weekday:'long',day:'numeric',month:'long',year:'numeric'}):kind==='w'?fd(ds[0])+' → '+fd(ds[6])+' '+ds[6].slice(0,4):kind==='q'?L('الربع ','Q')+(Math.floor(d0.getMonth()/3)+1)+' · '+d0.getFullYear()+'  ('+fd(ds[0])+' → '+fd(ds[ds.length-1])+')':kind==='m'?fmt(a,{month:'long',year:'numeric'}):String(d0.getFullYear());
T_(sub,sx,222,34,'#ffffffe0','700',null,CW-300);T_(((S.set&&S.set.name)?S.set.name+(S.identity?' · ':''):'')+(S.identity||''),sx,274,28,'#fff','700',null,CW-300);
T_(L('أُنشئ: ','Generated: ')+gen.toLocaleString(loc),sx,336,22,'#ffffffa0','600',null,CW-300);
{const rx=E?W-M-120:M+120,ry=190,r=88,p=(G.pct||0)/100;cx.lineWidth=18;cx.lineCap='round';cx.strokeStyle='#ffffff40';cx.beginPath();cx.arc(rx,ry,r,0,7);cx.stroke();cx.strokeStyle='#ffd54f';cx.beginPath();cx.arc(rx,ry,r,-Math.PI/2,-Math.PI/2+2*Math.PI*Math.max(.005,p));cx.stroke();T_(grade(G.pct),rx,ry+14,60,'#fff','800','center');T_(gl(G.pct),rx,ry+r+54,24,'#ffd54f','800','center',260)}
y=420;
// ---------- KPIs ----------
if(kind==='d'){const x=I[0],pts=x.hs.filter(z=>z.s===1).reduce((n,z)=>n+hp(z.v),0);kp(L('عدد عادات اليوم','Habits today'),x.tot,A1,0);kp(L('المنفّذ','Done'),x.done,GOOD,1);kp(L('النسبة','Rate'),pc(x.p),AMB,2);kp(L('النقاط','Points'),pts,'#5468d4',3)}
else{kp(L('متوسط العادات يوميًا','Avg habits/day'),G.dw?(G.tot/G.dw).toFixed(1):'—',A1,0);kp(L('المنفّذ','Done'),G.dn,GOOD,1);kp(L('إجمالي المجدول','Scheduled'),G.tot,'#5468d4',2);kp(L('نسبة الإنجاز','Completion'),pc(G.pct),AMB,3)}
y+=(kind==='d'?170:170);
kp(L('الدرجة الموزونة','Weighted score'),pc(G.wp),A1,0,L('حسب أولوية العادة','by habit priority'));
kp(kind==='d'?L('عن أمس','vs yesterday'):L('عن الفترة السابقة','vs previous'),dlt==null?'—':(dlt>0?'▲ +':dlt<0?'▼ ':'= ')+dlt+'%',dlt==null?MUT:dlt>=0?GOOD:BAD,1,GP.pct!=null?L('السابق ','prev ')+GP.pct+'%':'');
kp(L('أيام مثالية','Perfect days'),kind==='d'?(G.perf?1:0):G.perf,GOOD,2,kind==='d'?'':L('أطول تتابع ','best run ')+pb);
kp(L('أيام صفرية','Zero days'),kind==='d'?(G.zero?1:0):G.zero,BAD,3);y+=210;
// ---------- insights ----------
sec(L('🧠 ملخص ذكي وتوصيات','🧠 Smart summary & advice'));
{const items=IN.map(q=>({ic:q[0],ln:wrap(q[1],27,'600',CW-130)})),h=items.reduce((n,q)=>n+q.ln.length*40+22,30);need(Math.min(h,H-260));rr(M,y,CW,h,22,'#fff');let yy=y+26;items.forEach(q=>{T_(q.ic,E?M+40:W-M-40,yy+30,34,INK,'600','center');q.ln.forEach((t,i)=>T_(t,E?M+86:W-M-86,yy+32+i*40,27,INK,'600'));yy+=q.ln.length*40+22});y+=h+24}
if(opt.ai){safe(()=>{sec(L('🤖 تحليل الذكاء الاصطناعي','🤖 AI analysis'));const raw=String(opt.ai).replace(/\*\*|`/g,'').split('\n').map(z=>z.trim()).filter(Boolean);raw.forEach(z=>{const hd=/^#{1,4}\s*/.test(z),t=z.replace(/^#{1,4}\s*/,'').replace(/^[-*]\s+/,'• '),fz=hd?30:24,ln=wrap(t,fz,hd?'800':'600',CW-70),lh=fz+14;need(ln.length*lh+(hd?50:30));if(hd){y+=16;ln.forEach((q,i)=>T_(q,sx,y+30+i*lh,fz,A1,'800'));y+=ln.length*lh+14}else{rr(M,y,CW,ln.length*lh+22,14,'#fff');ln.forEach((q,i)=>T_(q,E?M+30:W-M-30,y+36+i*lh,fz,INK,'600'));y+=ln.length*lh+34}})})}
// ---------- charts / matrices ----------
const bars=(t,vals,labels,avgv)=>{sec(t);need(420);rr(M,y,CW,380,22,'#fff');const n=vals.length,bw=(CW-60)/n,base=y+300,top=y+60;if(avgv!=null){const ay=base-(base-top)*avgv/100;cx.setLineDash([10,8]);cx.strokeStyle='#9aa8ae';cx.lineWidth=2;cx.beginPath();cx.moveTo(M+20,ay);cx.lineTo(W-M-20,ay);cx.stroke();cx.setLineDash([]);T_(L('المتوسط ','Avg ')+avgv+'%',sx===M?M+24:W-M-24,ay-8,18,MUT,'700')}
vals.forEach((v,i)=>{const x=E?M+30+i*bw:W-M-30-(i+1)*bw,hh=v==null?0:(base-top)*v/100;if(v!=null)rr(x+bw*.14,base-hh,bw*.72,Math.max(5,hh),Math.min(8,bw/3),col(v));else rr(x+bw*.14,base-4,bw*.72,4,2,'#d5dde0');if(n<=12&&v!=null)T_(v+'%',x+bw/2,base-hh-10,n>7?18:22,INK,'700','center');T_(labels[i],x+bw/2,base+(n>12?30:36),n>12?(n>20?15:18):22,MUT,'600','center',bw)});y+=410};
const matrix=(t,cols,rows,mode)=>{sec(t);const lw=300,n=cols.length,cw=(CW-lw-20)/n,rh=46,cxp=j=>E?M+lw+20+j*cw:W-M-lw-20-(j+1)*cw,hdr=()=>{cols.forEach((c,j)=>T_(c,cxp(j)+cw/2,y+22,n>12?16:20,MUT,'700','center',cw));y+=34};need(rh*3+60);hdr();let pgn=pg.length;
rows.forEach((r,i)=>{need(rh+10);if(pg.length!==pgn){pgn=pg.length;hdr()}rr(M,y,CW,rh,12,'#fff');T_((r.v.ic||'🎯')+' '+r.v.name,E?M+14:W-M-14,y+31,22,INK,'700',null,lw-20);r.c.forEach((v,j)=>{const x=cxp(j);if(mode==='pct'){if(v==null)rr(x+3,y+5,cw-6,rh-10,8,'#eef2f3');else{rr(x+3,y+5,cw-6,rh-10,8,col(v),.25+.75*v/100);if(cw>=60)T_(v+'%',x+cw/2,y+31,18,'#fff','800','center',cw)}}else{if(v==null)rr(x+3,y+5,cw-6,rh-10,8,'#eef2f3');else if(v==='f')rr(x+3,y+5,cw-6,rh-10,8,'#e6ecee');else if(v===1){rr(x+3,y+5,cw-6,rh-10,8,GOOD);if(cw>=40)T_('✓',x+cw/2,y+31,22,'#fff','800','center')}else{rr(x+3,y+5,cw-6,rh-10,8,BAD,.55);if(cw>=40)T_('✗',x+cw/2,y+31,20,'#fff','800','center')}}});y+=rh+8});y+=14};
const habitTable=()=>{sec(L('أداء كل عادة','Per-habit performance'));if(!byRate.length)T_(L('لا توجد بيانات','No data'),sx,y+20,28,MUT);byRate.forEach(r=>{need(150);const c=PCc[r.v.prio]||A1,d2=r.pp!=null?r.p-r.pp:null;rr(M,y,CW,134,20,'#fff');rr(E?M:W-M-12,y,12,134,6,c);
T_((r.v.ic||'🎯')+' '+r.v.name,E?M+36:W-M-36,y+46,32,INK,'800',null,CW-300);T_(r.p+'%',ex+(E?-30:30),y+54,46,c,'800',oal);
const bits=[r.s+'/'+r.n+' '+L('يوم','d'),L('أطول تتابع ','best run ')+r.best,r.q!=null?L('جودة ','quality ')+r.q.toFixed(1)+'/10':null,d2!=null?(d2>0?'▲ +':d2<0?'▼ ':'= ')+d2+'%':null,hp(r.v)+' '+L('نقطة','pts')].filter(Boolean).join('  ·  ');
T_(bits,E?M+36:W-M-36,y+88,22,MUT,'600',null,CW-70);bar(E?M+36:M+30,y+108,CW-66,r.p,c);y+=150})};
const reasons=()=>{if(!rs.length)return;sec(L('أسباب التعثر','Why habits were missed'));rs.forEach(([k,n])=>{const tips=wrap((SUG[k]||''),22,'600',CW-330),h=70+tips.length*30;need(h+14);rr(M,y,CW,h,18,'#fff');T_(k,E?M+30:W-M-30,y+44,30,INK,'800');T_(n+'×',ex+(E?-30:30),y+46,34,BAD,'800',oal);tips.forEach((t,i)=>T_(t,E?M+30:W-M-30,y+78+i*30,22,MUT,'600'));y+=h+14})};
const stateBlock=()=>{const A=[avg(sl),avg(en),avg(fc)];if(A.every(v=>v==null)&&!focM&&!tasks)return;sec(L('الحالة والإنتاجية','State & productivity'));need(180);const f=v=>v==null?'—':(+v).toFixed(1);kp(L('متوسط النوم (س)','Avg sleep (h)'),f(A[0]),'#5468d4',0);kp(L('متوسط الطاقة','Avg energy'),f(A[1]),AMB,1);kp(L('دقائق التركيز','Focus (min)'),focM,A1,2);kp(L('مهام منجزة','Tasks done'),tasks,GOOD,3);y+=170};
// ---------- per kind ----------
safe(()=>{
if(kind==='d'){const x=I[0],z=S.days[a]||{};sec(L('عادات اليوم (مرتبة ومرقّمة)','Today\'s habits (numbered)'));if(!x.tot)T_(L('لا عادات مجدولة لهذا اليوم','No habits scheduled'),sx,y+20,28,MUT);
x.hs.slice().sort((p,q)=>oi(p.h)-oi(q.h)).forEach((q,i)=>{const l=lg(a,q.h.id)||{},qt=q.v.kind==='quit',ok=q.s===1,miss=!ok&&(a<T||l.l===0),txt=ok?'✅ '+(qt?L('امتنعت','Resisted'):(LV[l.l]||L('تم','Done'))):miss?'❌ '+(qt?L('وقعت','Slipped'):L('لم تُنفَّذ','Missed')):'⏳ '+L('لم تُسجَّل بعد','Pending');
const bits=[l.ts?'⏰ '+l.ts:null,ok&&+l.q?L('جودة ','quality ')+l.q+'/10':null,ok&&+l.d?L('صعوبة ','difficulty ')+l.d+'/10':null,ok&&+l.e?L('طاقة ','energy ')+l.e+'/10':null,+l.dur?l.dur+' '+L('د','min'):null,miss&&l.r?L('السبب: ','Reason: ')+l.r:null].filter(Boolean).join('  ·  ');
need(150);rr(M,y,CW,bits?134:112,20,'#fff');rr(E?M:W-M-12,y,12,bits?134:112,6,ok?GOOD:miss?BAD:'#b8c4c9');rr(E?M+24:W-M-24-46,y+(bits?28:33),46,46,23,A1,.12);T_(i+1,E?M+47:W-M-47,y+(bits?62:67),26,A1,'800','center');
T_((q.v.ic||'🎯')+' '+q.v.name,E?M+92:W-M-92,y+48,32,INK,'800',null,CW-480);T_(hp(q.v)+' '+L('نقطة','pts')+' · '+(PR[q.v.prio]||''),E?M+92:W-M-92,y+(bits?84:88),22,MUT,'600');T_(txt,ex+(E?-30:30),y+68,30,ok?GOOD:miss?BAD:MUT,'800',oal,380);if(bits)T_(bits,E?M+92:W-M-92,y+118,20,MUT,'600',null,CW-130);y+=(bits?150:128)});
const tp=(z.top||[]).filter(Boolean);if(tp.length){sec(L('أهم المهام','Top tasks'));tp.forEach((t,i)=>{const ln=wrap(t,26,'600',CW-110);need(ln.length*38+40);rr(M,y,CW,ln.length*38+30,16,'#fff');T_(i+1,E?M+34:W-M-34,y+42,28,A1,'800','center');ln.forEach((s,k)=>T_(s,E?M+70:W-M-70,y+42+k*38,26,INK,'600'));y+=ln.length*38+44})}
const rv=S.rev&&S.rev['d'+a],Q=['ماذا أنجزت؟','ماذا لم أنجز ولماذا؟','ما أعظم إنجاز اليوم؟','أكبر خطأ','ما الذي سأحسّنه غدًا؟','ماذا تعلمت اليوم؟'],QE=['What did I achieve?','What did I miss and why?','Biggest achievement today?','Biggest mistake','What will I improve tomorrow?','What did I learn today?'];
if(rv&&Object.values(rv).some(Boolean)){sec(L('مراجعة اليوم','Daily review'));Q.forEach((q,i)=>{if(!rv[i])return;const ln=wrap(rv[i],24,'600',CW-60);need(ln.length*34+80);rr(M,y,CW,ln.length*34+66,16,'#fff');T_(E?QE[i]:q,E?M+28:W-M-28,y+36,22,A1,'800');ln.forEach((s,k)=>T_(s,E?M+28:W-M-28,y+72+k*34,24,INK,'600'));y+=ln.length*34+80})}
reasons();stateBlock()}
else if(kind==='w'){bars(L('الأداء اليومي','Daily performance'),I.map(x=>x.p),ds.map(d=>DAYS[wIdx(d)]),G.pct);matrix(L('خريطة العادات × الأيام','Habits × days'),ds.map(d=>DAYS[wIdx(d)]),HMm.map(r=>({v:r.v,c:r.arr.map((v,j)=>ds[j]>T?'f':v)})),'st');habitTable();reasons();stateBlock()}
else if(kind==='q'){const wk=[];for(let i=0;i<ds.length;i+=7)wk.push(I.slice(i,i+7));const wl=wk.map((_,i)=>(E?'W':'أ')+(i+1)),wpc=wk.map(z=>{const t=z.reduce((n,x)=>n+x.tot,0),dn=z.reduce((n,x)=>n+x.done,0);return t?Math.round(100*dn/t):null});
bars(L('الأداء الأسبوعي عبر الربع','Weekly performance across the quarter'),wpc,wl,G.pct);
const mk=[...new Set(ds.map(d=>d.slice(0,7)))];sec(L('تفاصيل الشهور','Month details'));mk.forEach(k=>{const z=I.filter(x=>x.d.slice(0,7)===k),t=z.reduce((n,x)=>n+x.tot,0),dn=z.reduce((n,x)=>n+x.done,0),dw=z.filter(x=>x.tot>0).length,p=t?Math.round(100*dn/t):null;need(100);rr(M,y,CW,84,18,'#fff');T_(fmt(k+'-01',{month:'long'}),E?M+28:W-M-28,y+40,28,INK,'800');T_(dw?L('متوسط ','avg ')+(t/dw).toFixed(1)+' '+L('عادة/يوم','/day'):'',E?M+28:W-M-28,y+68,19,MUT,'600');T_(t?dn+' / '+t:'—',W/2,y+54,36,A1,'800','center');T_(p==null?'':p+'%',ex+(E?-28:28),y+54,34,p==null?MUT:col(p),'800',oal);y+=98});
matrix(L('العادات × الأسابيع (نسبة الإنجاز)','Habits × weeks (%)'),wl,HMm.map(r=>({v:r.v,c:wk.map((_,i)=>{let s1=0,n1=0;r.arr.slice(i*7,i*7+7).forEach(v=>{if(v!==null){n1++;if(v===1)s1++}});return n1?Math.round(100*s1/n1):null})})),'pct');
sec(L('أيام الأسبوع: أين تقوى وأين تضعف','Weekday strength'));DAYS.forEach((n,i)=>{need(92);rr(M,y,CW,76,16,'#fff');T_(n,E?M+28:W-M-28,y+48,28,INK,'800');T_(wdp[i]==null?'—':wdp[i]+'%',ex+(E?-28:28),y+48,30,wdp[i]==null?MUT:col(wdp[i]),'800',oal);if(wdp[i]!=null)bar(E?M+240:M+200,y+34,CW-440,wdp[i],col(wdp[i]));y+=88});
habitTable();reasons();stateBlock()}
else if(kind==='m'){sec(L('تقويم الشهر (منفّذ / مجدول)','Calendar (done / scheduled)'));const hd=rng(wStart(ds[0]),7),cw=CW/7,ch=128,off=Math.round((new Date(ds[0]+'T12:00')-new Date(hd[0]+'T12:00'))/864e5),cxp=c=>E?M+c*cw:W-M-(c+1)*cw;
hd.forEach((d,c)=>T_(DAYS[wIdx(d)],cxp(c)+cw/2,y+24,22,MUT,'700','center',cw-8));y+=40;const rows=Math.ceil((off+ds.length)/7);need(rows*(ch+8)+20);
I.forEach((x,i)=>{const k=off+i,c=k%7,r=Math.floor(k/7),px=cxp(c),py=y+r*(ch+8);rr(px+3,py,cw-6,ch,16,'#fff');if(x.p!=null)rr(px+3,py,cw-6,ch,16,col(x.p),.12+.5*x.p/100);T_(+x.d.slice(8),px+cw-20,py+30,22,MUT,'700','center');T_(x.tot?x.done+'/'+x.tot:'—',px+cw/2,py+88,36,x.tot?INK:'#9aa8ae','800','center',cw-12)});y+=rows*(ch+8)+30;
bars(L('الأداء اليومي','Daily performance'),I.map(x=>x.p),ds.map(d=>+d.slice(8)),G.pct);
sec(L('أيام الأسبوع: أين تقوى وأين تضعف','Weekday strength'));DAYS.forEach((n,i)=>{need(92);rr(M,y,CW,76,16,'#fff');T_(n,E?M+28:W-M-28,y+48,28,INK,'800');T_(wdp[i]==null?'—':wdp[i]+'%',ex+(E?-28:28),y+48,30,wdp[i]==null?MUT:col(wdp[i]),'800',oal);if(wdp[i]!=null)bar(E?M+240:M+200,y+34,CW-440,wdp[i],col(wdp[i]));T_(WD[i].n?WD[i].d+'/'+WD[i].n:'',W/2+(E?150:-150),y+48,20,MUT,'600','center');y+=88});
matrix(L('خريطة العادات × الأيام','Habits × days'),ds.map(d=>+d.slice(8)),HMm.map(r=>({v:r.v,c:r.arr.map((v,j)=>ds[j]>T?'f':v)})),'st');habitTable();reasons();stateBlock()}
else{const mp=[...Array(12)].map((_,m)=>{const z=I.filter(x=>+x.d.slice(5,7)===m+1),t=z.reduce((n,x)=>n+x.tot,0),dn=z.reduce((n,x)=>n+x.done,0);return{t,dn,p:t?Math.round(100*dn/t):null,dw:z.filter(x=>x.tot>0).length}}),mn=m=>fmt(a.slice(0,4)+'-'+String(m+1).padStart(2,'0')+'-01',{month:'short'});
bars(L('الأداء الشهري','Monthly performance'),mp.map(z=>z.p),mp.map((_,m)=>mn(m)),G.pct);
sec(L('تفاصيل الشهور','Month details'));mp.forEach((z,m)=>{need(100);rr(M,y,CW,84,18,'#fff');T_(fmt(a.slice(0,4)+'-'+String(m+1).padStart(2,'0')+'-01',{month:'long'}),E?M+28:W-M-28,y+40,28,INK,'800');T_(z.dw?L('متوسط ','avg ')+(z.t/z.dw).toFixed(1)+' '+L('عادة/يوم','/day'):'',E?M+28:W-M-28,y+68,19,MUT,'600');T_(z.t?z.dn+' / '+z.t:'—',W/2,y+54,36,A1,'800','center');T_(z.p==null?'':z.p+'%',ex+(E?-28:28),y+54,34,z.p==null?MUT:col(z.p),'800',oal);y+=98});
sec(L('خريطة الالتزام (السنة كاملة)','Consistency heatmap (full year)'));{need(330);rr(M,y,CW,300,22,'#fff');const st0=wStart(ds[0]),cs2=19,gp=1.5,wks=Math.ceil((Math.round((new Date(ds[ds.length-1]+'T12:00')-new Date(st0+'T12:00'))/864e5)+1)/7);ds.forEach((d,i)=>{const k=Math.round((new Date(d+'T12:00')-new Date(st0+'T12:00'))/864e5),w=Math.floor(k/7),r=k%7,x=E?M+24+w*(cs2+gp+1):W-M-24-(w+1)*(cs2+gp+1),yy=y+36+r*(cs2+gp+14),p=I[i].p;rr(x,yy,cs2,cs2+12,4,p==null||d>T?'#e6ecee':col(p),p==null||d>T?1:.25+.75*p/100)});T_(L('الأغمق = التزام أعلى','Darker = higher'),sx===M?M+24:W-M-24,y+282,18,MUT,'600');y+=330}
matrix(L('العادات × الشهور (نسبة الإنجاز)','Habits × months (%)'),mp.map((_,m)=>mn(m)),HMm.map(r=>({v:r.v,c:mp.map((_,m)=>{let s=0,n=0;ds.forEach((d,i)=>{if(+d.slice(5,7)===m+1&&r.arr[i]!==null){n++;if(r.arr[i]===1)s++}});return n?Math.round(100*s/n):null})})),'pct');
sec(L('أيام الأسبوع: أين تقوى وأين تضعف','Weekday strength'));DAYS.forEach((n,i)=>{need(92);rr(M,y,CW,76,16,'#fff');T_(n,E?M+28:W-M-28,y+48,28,INK,'800');T_(wdp[i]==null?'—':wdp[i]+'%',ex+(E?-28:28),y+48,30,wdp[i]==null?MUT:col(wdp[i]),'800',oal);if(wdp[i]!=null)bar(E?M+240:M+200,y+34,CW-440,wdp[i],col(wdp[i]));y+=88});
habitTable();reasons();stateBlock()}});
// ---------- footer ----------
pg.forEach((c,i)=>{const k=c.getContext('2d');k.fillStyle='#e1e8ea';k.fillRect(M,H-78,CW,2);k.fillStyle='#8a9ba3';k.font='500 21px '+F;k.direction='ltr';k.textAlign='left';k.fillText('Habit Mentality · '+title,M,H-40);k.textAlign='right';k.fillText((i+1)+' / '+pg.length,W-M,H-40)});
const js=pg.map(c=>{const b=atob(c.toDataURL('image/jpeg',.92).split(',')[1]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return{d:u,w:c.width,h:c.height}});
const fn='habit-'+({d:'daily',w:'weekly',m:'monthly',q:'quarterly',y:'yearly'})[kind]+'-'+a+'.pdf',data=mkpdf(js);
try{if(dl)await dl.save({filename:fn,data});else{const u=URL.createObjectURL(new Blob([data],{type:'application/pdf'})),l=document.createElement('a');l.href=u;l.download=fn;document.body.appendChild(l);l.click();setTimeout(()=>{l.remove();URL.revokeObjectURL(u)},4000)}}catch(x){if(!x||x.code!=='declined')toast(L('تعذر التصدير','Export failed'))}};
})();

