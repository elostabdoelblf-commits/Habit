
/* ===== HM · تقرير PDF شامل واحترافي (يستبدل زر «تحميل تقرير: العادات + الإحصائيات + الإنجازات») ===== */
(function(){try{
const en=()=>{try{return LG()==='en'}catch(x){return false}},L=(a,b)=>en()?b:a;
window.pdf=async function(){
if(window.__pdfPro)return;window.__pdfPro=1;
try{
let dl;try{dl=await claude.use('downloads')}catch(x){}
try{await document.fonts.ready}catch(x){}
try{toast(L('جارٍ إعداد التقرير…','Preparing the report…'))}catch(x){}
const E=en(),W=1240,H=1754,M=64,CW=W-2*M,F='Cairo,Arial,sans-serif';
const cs=getComputedStyle(document.documentElement),A1=cs.getPropertyValue('--a1').trim()||'#0e7c7b',A2=cs.getPropertyValue('--a2').trim()||'#3a4db0';
const C={ink:'#0f1b2d',mut:'#5b6b80',bg:'#f2f5fa',ok:'#10b981',warn:'#f59e0b',bad:'#ef4444',blue:'#3b82f6',vio:'#8b5cf6'},PC=['#ef4444','#f59e0b','#06b6d4','#94a3b8'];
const PN=[L('أساسية','Critical'),L('مهمة','Important'),L('داعمة','Supporting'),L('اختيارية','Optional')];
const loc=(typeof LOC!=='undefined'&&LOC[LGR()])||'ar-EG',pg=[],gen=new Date();let cx,y;
const sx=E?M:W-M,ex=E?W-M:M,oal=E?'right':'left';
const rr=(x,yy,w,h,r,f,a=1)=>{cx.globalAlpha=a;cx.beginPath();cx.roundRect?cx.roundRect(x,yy,w,h,r):cx.rect(x,yy,w,h);cx.fillStyle=f;cx.fill();cx.globalAlpha=1};
const T_=(s,x,yy,z=28,c=C.ink,w='600',al,mw)=>{cx.font=w+' '+z+'px '+F;cx.fillStyle=c;cx.direction=E?'ltr':'rtl';cx.textAlign=al||(E?'left':'right');mw?cx.fillText(String(s),x,yy,mw):cx.fillText(String(s),x,yy)};
const wrap=(s,z,w,mx)=>{cx.font=w+' '+z+'px '+F;const o=[];let c='';String(s).split(/\s+/).forEach(q=>{const t=c?c+' '+q:q;if(cx.measureText(t).width>mx&&c){o.push(c);c=q}else c=t});if(c)o.push(c);return o};
const np=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;cx=c.getContext('2d');cx.fillStyle=C.bg;cx.fillRect(0,0,W,H);pg.push(c);
if(pg.length>1){const g=cx.createLinearGradient(0,0,W,0);g.addColorStop(0,A1);g.addColorStop(1,A2);cx.fillStyle=g;cx.fillRect(0,0,W,74);T_('HABIT MENTALITY',sx,48,26,'#fff','800');T_(L('تقرير الانضباط الشامل','Complete Discipline Report'),ex,48,22,'#ffffffcc','600',oal);y=116}};
const need=h=>{if(y+h>H-100)np()};
const sec=(t,c,hh_)=>{need(hh_||160);y+=18;rr(M,y,CW,64,20,c,.13);rr(E?M:W-M-12,y,12,64,6,c);T_(t,E?M+36:W-M-36,y+44,32,c,'800');y+=86};
const kp=(l,v,c,i,sub,n=4)=>{const w=(CW-(n-1)*20)/n,x=E?M+i*(w+20):W-M-(i+1)*w-i*20;rr(x,y+4,w,168,24,C.ink,.06);rr(x,y,w,168,24,'#fff');rr(x,y,w,12,6,c);T_(v,x+w/2,y+86,50,c,'800','center',w-16);T_(l,x+w/2,y+124,22,C.mut,'700','center',w-14);if(sub)T_(sub,x+w/2,y+152,18,sub[0]==='▼'?C.bad:sub[0]==='▲'?C.ok:'#8a9ba3','700','center',w-14)};
const colp=p=>p==null?C.mut:p>=75?C.ok:p>=50?C.warn:C.bad,pc=n=>n==null?'—':n+'%';
const grade=p=>p==null?'—':p>=90?'A+':p>=80?'A':p>=70?'B':p>=60?'C':p>=50?'D':'E';
const gl=p=>p==null?'':p>=90?L('ممتاز','Excellent'):p>=80?L('جيد جدًا','Very good'):p>=70?L('جيد','Good'):p>=60?L('مقبول','Fair'):p>=50?L('يحتاج دفعة','Needs a push'):L('ابدأ من الصغير','Start small');
const dlt=n=>n==null?'':(n>0?'▲ +':n<0?'▼ ':'● ')+n+'%';
/* ---------- البيانات ---------- */
const hh=S.habits.filter(h=>!h.ar),all=allDs(),sh=shields(),pp=pts(all)[0];
const d30=rng(addD(T,-29),30),d60=rng(addD(T,-59),30),d7=rng(addD(T,-6),7),p7=rng(addD(T,-13),7);
const ti=TTL.reduce((a,t,i)=>pp>=t[1]?i:a,0),ttl=TTL[ti][0].replace(/\s*\S*$/,'');
const ds=(h,a)=>{let d=0,t=0;a.forEach(x=>{if(x>T)return;const s=st(h,x);if(s!==null){t++;d+=s}});return{d,t,r:t?Math.round(100*d/t):null}};
const cur=h=>{let c=0,d=T;if(st(h,d)!==1)d=addD(d,-1);while(d>=h.created){const s=st(h,d);if(s===1)c++;else if(s===0)break;d=addD(d,-1)}return c};
const rows=hh.map(h0=>{const h=ver(h0,T),a=ds(h0,d30),f=ds(h0,d30.slice(15)),p=ds(h0,d30.slice(0,15));return{h0,h,a,cu:cur(h0),bs:streak(h0),tr:(f.r!=null&&p.r!=null)?f.r-p.r:null}}).sort((a,b)=>hp(b.h)-hp(a.h));
const o30=bp(d30),o7=bp(d7),q7=bp(p7),dT=(o7!=null&&q7!=null)?o7-q7:null;
let w1=0,w2=0;rows.forEach(r=>{w1+=PW[r.h.prio]*r.a.t;w2+=PW[r.h.prio]*r.a.d});const wsc=w1?Math.round(100*w2/w1):null;
const hasD=d=>hh.filter(h=>st(h,d)!==null);
const perf=d30.filter(d=>{const a=hasD(d);return a.length&&a.every(h=>st(h,d)===1)}).length,strong=d30.filter(d=>hasD(d).length&&dayPct(d)>=80).length;
const wa=[0,0,0,0,0,0,0],wb=[0,0,0,0,0,0,0];rng(addD(T,-83),84).forEach(d=>{if(d>T)return;const k=new Date(d+'T12:00').getDay();hh.forEach(h=>{const s=st(h,d);if(s!==null){wb[k]++;wa[k]+=s}})});
const wd=wa.map((a,i)=>wb[i]?Math.round(100*a/wb[i]):null),ord=E?[1,2,3,4,5,6,0]:[6,0,1,2,3,4,5],wn=i=>new Date(2024,0,7+i).toLocaleDateString(loc,{weekday:'short'});
const okw=ord.filter(i=>wd[i]!=null),bestW=okw.reduce((m,i)=>m==null||wd[i]>wd[m]?i:m,null),worstW=okw.reduce((m,i)=>m==null||wd[i]<wd[m]?i:m,null);
const rk=rows.filter(r=>r.a.t>=5),top=rk.slice().sort((a,b)=>b.a.r-a.a.r)[0],low=rk.slice().sort((a,b)=>a.a.r-b.a.r)[0],lng=rows.slice().sort((a,b)=>b.bs-a.bs)[0];
const wn2=n=>new Date(2024,0,7+n).toLocaleDateString(loc,{weekday:'long'});
/* ---------- الغلاف ---------- */
np();{const g=cx.createLinearGradient(0,0,W,430);g.addColorStop(0,A1);g.addColorStop(1,A2);cx.fillStyle=g;cx.fillRect(0,0,W,440);
cx.globalAlpha=.09;cx.fillStyle='#fff';cx.beginPath();cx.arc(E?W-100:100,40,230,0,7);cx.fill();cx.beginPath();cx.arc(E?240:W-240,440,200,0,7);cx.fill();cx.globalAlpha=1;
rr(E?M:W-M-300,64,300,46,23,'#fff',.18);T_('HABIT MENTALITY',E?M+150:W-M-150,96,22,'#fff','800','center');
T_(L('تقرير الانضباط الشامل','Complete Discipline Report'),sx,200,62,'#fff','800',null,CW-340);
T_(new Date().toLocaleDateString(loc,{weekday:'long',day:'numeric',month:'long',year:'numeric'}),sx,262,30,'#ffffffe6','700',null,CW-340);
T_(((S.set&&S.set.name)||'')+((S.set&&S.set.name&&S.identity)?' · ':'')+(S.identity?L('الهوية: ','Identity: ')+S.identity:''),sx,314,26,'#fff','700',null,CW-340);
T_(L('اللقب: ','Rank: ')+(E?tx(ttl):ttl)+' · '+pp+' '+L('نقطة','pts'),sx,366,28,'#ffd54f','800',null,CW-340);
T_(L('أُنشئ: ','Generated: ')+gen.toLocaleString(loc),sx,412,20,'#ffffffa6','600',null,CW-340);
const rx=E?W-M-130:M+130,ry=210,r=96,p=(wsc||0)/100;cx.lineWidth=20;cx.lineCap='round';cx.strokeStyle='#ffffff40';cx.beginPath();cx.arc(rx,ry,r,0,7);cx.stroke();cx.strokeStyle='#ffd54f';cx.beginPath();cx.arc(rx,ry,r,-Math.PI/2,-Math.PI/2+2*Math.PI*Math.max(.006,p));cx.stroke();
T_(grade(wsc),rx,ry+6,58,'#fff','800','center');T_(pc(wsc),rx,ry+50,26,'#ffd54f','800','center');T_(gl(wsc),rx,ry+r+54,24,'#ffd54f','800','center',280)}
y=480;
/* ---------- ملخص تنفيذي ---------- */
sec(L('📊 الملخص التنفيذي','📊 Executive summary'),A1);
kp(L('التزام 30 يومًا','30-day completion'),pc(o30),colp(o30),0,L('وزني: ','Weighted: ')+pc(wsc));
kp(L('آخر 7 أيام','Last 7 days'),pc(o7),colp(o7),1,dT==null?'':dlt(dT)+L(' عن الأسبوع السابق',' vs prev week'));
kp(L('أيام مثالية (30)','Perfect days (30)'),perf,C.vio,2,L('أيام ≥80%: ','Days ≥80%: ')+strong);
kp(L('أطول سلسلة','Longest streak'),Math.max(0,...rows.map(r=>r.bs)),C.warn,3,lng&&lng.bs?lng.h.name:'');
y+=196;
/* ---------- مقارنة الفترات + أفضل/أضعف العادات ---------- */
{const per=[[7,L('آخر 7 أيام','Last 7 days')],[30,L('آخر 30 يومًا','Last 30 days')],[90,L('آخر 90 يومًا','Last 90 days')]].map(([n,l])=>{const a=rng(addD(T,-(n-1)),n).filter(d=>d<=T),b=rng(addD(T,-(2*n-1)),n);return{l,c:a.length?bp(a):null,p:b.length?bp(b):null}});
sec(L('🔁 مقارنة الفترات','🔁 Period comparison'),C.blue,86+3*92+40);rr(M,y,CW,3*92+16,22,'#fff');
per.forEach((q,i)=>{const yy=y+14+i*92,bx=E?M+330:M+40,bw=CW-390;T_(q.l,sx===M?M+30:W-M-30,yy+40,26,C.ink,'800');
rr(bx,yy+16,bw,26,13,'#e6ecee');if(q.c!=null)rr(bx,yy+16,Math.max(26,bw*q.c/100),26,13,colp(q.c));
T_(pc(q.c),E?M+30:W-M-30,yy+78,26,colp(q.c),'800');const d=(q.c!=null&&q.p!=null)?q.c-q.p:null;
T_(q.p==null?L('لا توجد فترة سابقة','No prior period'):L('الفترة السابقة: ','Previous: ')+pc(q.p)+(d==null?'':'  '+dlt(d)),bx,yy+78,20,d==null?C.mut:d>0?C.ok:d<0?C.bad:C.mut,'700',E?'left':'left')});
y+=3*92+44}
{const rk2=rows.filter(r=>r.a.t>=5).slice().sort((a,b)=>b.a.r-a.a.r),bt=rk2.slice(0,3),ws=rk2.slice(-3).reverse().filter(r=>!bt.includes(r));
if(bt.length){const hh2=70+Math.max(bt.length,ws.length)*64+20;sec(L('🏅 أفضل وأضعف العادات (30 يومًا)','🏅 Best & weakest habits (30 days)'),C.ok,86+hh2+30);
const cw=(CW-24)/2,col=(x,t,c,arr)=>{rr(x,y,cw,hh2,22,'#fff');rr(x,y,cw,10,5,c);T_(t,x+cw/2,y+48,24,c,'800','center');arr.forEach((r,i)=>{const yy=y+72+i*64;T_((r.h.ic||'')+' '+r.h.name,E?x+24:x+cw-24,yy+30,22,C.ink,'700',null,cw-150);T_(pc(r.a.r),E?x+cw-24:x+24,yy+30,26,colp(r.a.r),'800',E?'right':'left')})};
const xa=E?M:M+cw+24,xb=E?M+cw+24:M;col(xa,L('الأقوى','Strongest'),C.ok,bt);col(xb,L('تحتاج اهتمامًا','Needs attention'),C.bad,ws);y+=hh2+30}}
sec(L('🧠 رؤى ذكية','🧠 Smart insights'),C.vio);
const ins=[];
if(dT!=null)ins.push([dT>=5?C.ok:dT<=-5?C.bad:C.blue,dT>=5?L('أداؤك في تحسّن: الأسبوع الأخير أعلى بـ ','Improving: last week is up ')+dT+'%':dT<=-5?L('تراجع الأسبوع الأخير بمقدار ','Last week dropped by ')+Math.abs(dT)+'%'+L(' — راجع الأسباب وخفّف الحمل مؤقتًا.',' — review why and lighten the load briefly.'):L('أداؤك مستقر مقارنة بالأسبوع السابق.','Your performance is steady vs last week.')]);
if(bestW!=null)ins.push([C.ok,L('أقوى يوم عندك: ','Strongest day: ')+wn2(bestW)+' ('+wd[bestW]+'%)']);
if(worstW!=null&&worstW!==bestW)ins.push([C.warn,L('أضعف يوم: ','Weakest day: ')+wn2(worstW)+' ('+wd[worstW]+'%) — '+L('خطّط له بشكل أخف أو بتذكير إضافي.','plan it lighter or add an extra reminder.')]);
if(top)ins.push([C.ok,L('أكثر عادة ثباتًا: ','Most consistent habit: ')+top.h.name+' ('+top.a.r+'%)']);
if(low&&low!==top)ins.push([C.bad,L('تحتاج اهتمامًا: ','Needs attention: ')+low.h.name+' ('+low.a.r+'%)']);
if(lng&&lng.bs>1)ins.push([C.vio,L('أطول سلسلة: ','Longest streak: ')+lng.h.name+' — '+lng.bs+L(' يوم',' days')]);
if(!ins.length)ins.push([C.blue,L('سجّل عادات لعدة أيام لتظهر الرؤى هنا.','Log your habits for a few days to see insights here.')]);
ins.forEach(q=>{const ls=wrap(q[1],26,'600',CW-110),h=34*ls.length+40;need(h+16);rr(M,y,CW,h,18,'#fff');rr(E?M:W-M-10,y,10,h,5,q[0]);ls.forEach((t,i)=>T_(t,E?M+40:W-M-40,y+44+i*34,26,C.ink,'600'));y+=h+14});
/* ---------- العادات ---------- */
;sec(L('🎯 تفاصيل العادات (آخر 30 يومًا)','🎯 Habit details (last 30 days)'),A1);
rows.forEach(r=>{need(214);const h=r.h,col=PC[h.prio]||PC[3];rr(M,y,CW,196,22,'#fff');rr(E?M:W-M-12,y,12,196,6,col);
const tx0=E?M+38:W-M-38,rx0=E?W-M-32:M+32;
T_((h.ic||'🎯')+' '+h.name,tx0,y+52,32,C.ink,'800',null,CW-300);
T_((h.kind==='quit'?L('ترك','Quit'):L('بناء','Build'))+' · '+PN[h.prio]+' · '+hp(h)+' '+L('نقطة','pts'),tx0,y+88,22,C.mut,'600',null,CW-300);
T_(pc(r.a.r),rx0,y+66,50,colp(r.a.r),'800',oal);T_(r.tr==null?'':dlt(r.tr),rx0,y+98,22,r.tr>0?C.ok:r.tr<0?C.bad:C.mut,'800',oal);
T_(L('السلسلة الحالية ','Current streak ')+r.cu+' · '+L('الأفضل ','Best ')+r.bs+' · '+r.a.d+'/'+r.a.t+' '+L('يوم','days'),tx0,y+128,22,C.mut,'600',null,CW-60);
const sw=Math.floor((CW-76)/30),x0=E?M+38:W-M-38-30*sw;d30.forEach((d,i)=>{const s=d>T?null:st(r.h0,d);rr(x0+i*sw,y+148,sw-4,30,6,s===1?C.ok:s===0?C.bad:'#e2e8f0',s===0?.55:1)});y+=216});
if(!rows.length){T_(L('لا توجد عادات بعد','No habits yet'),sx,y+30,28,C.mut)}
/* ---------- حسب الأولوية ---------- */
sec(L('⚖️ الالتزام حسب الأولوية','⚖️ Completion by priority'),C.warn,470);need(380);rr(M,y,CW,350,22,'#fff');
[0,1,2,3].forEach(k=>{const rs=rows.filter(r=>r.h.prio===k),a=rs.reduce((n,r)=>n+r.a.d,0),b=rs.reduce((n,r)=>n+r.a.t,0),v=b?Math.round(100*a/b):null,yy=y+32+k*78,bw=CW-420,bx=E?M+240:W-M-240-bw;
T_(PN[k]+' ('+rs.length+')',E?M+28:W-M-28,yy+40,26,C.ink,'700');rr(bx,yy+16,bw,26,13,'#e2e8f0');if(v!=null){const w=Math.max(26,bw*v/100);rr(E?bx:bx+bw-w,yy+16,w,26,13,PC[k])}T_(pc(v),E?W-M-28:M+28,yy+42,28,PC[k],'800',oal)});
y+=380;
/* ---------- التحليل الزمني ---------- */
;sec(L('📈 الأداء عبر الأسابيع (آخر 12 أسبوعًا)','📈 Weekly performance (last 12 weeks)'),A1);rr(M,y,CW,380,22,'#fff');
{const st0=wStart(T),bw=(CW-60)/12,gy=y+300;cx.strokeStyle=C.ok;cx.globalAlpha=.5;cx.setLineDash([10,8]);cx.lineWidth=3;cx.beginPath();cx.moveTo(M+20,gy-220*.8);cx.lineTo(W-M-20,gy-220*.8);cx.stroke();cx.setLineDash([]);cx.globalAlpha=1;T_('80%',E?W-M-24:M+24,gy-220*.8-10,18,C.ok,'700',oal);
for(let i=0;i<12;i++){const a=rng(addD(st0,-7*(11-i)),7).filter(d=>d<=T),v=a.length?bp(a):null,bh=220*(v||0)/100,x=E?M+30+i*bw:W-M-30-(i+1)*bw;rr(x+8,gy-bh,bw-16,Math.max(6,bh),10,colp(v),.3+.7*(v||0)/100);if(v!=null)T_(v+'%',x+bw/2,gy-bh-10,18,C.ink,'700','center');T_(fd(a.length?a[0]:addD(st0,-7*(11-i))),x+bw/2,gy+34,17,C.mut,'600','center')}}
y+=410;
sec(L('📅 الأداء حسب أيام الأسبوع (آخر 12 أسبوعًا)','📅 Performance by weekday (last 12 weeks)'),C.blue,440);rr(M,y,CW,330,22,'#fff');
{const bw=(CW-60)/7;ord.forEach((k,i)=>{const v=wd[k],bh=200*(v||0)/100,x=E?M+30+i*bw:W-M-30-(i+1)*bw;rr(x+14,y+250-bh,bw-28,Math.max(6,bh),12,k===bestW?C.ok:k===worstW?C.bad:C.blue,k===bestW||k===worstW?1:.45);T_(v==null?'—':v+'%',x+bw/2,y+238-bh,22,C.ink,'700','center');T_(wn(k),x+bw/2,y+296,22,C.mut,'700','center')})}
y+=360;
/* ---------- مصفوفة العادات × أيام الأسبوع ---------- */
if(rows.length){const rh=62;for(let c0=0;c0<rows.length;c0+=10){const R=rows.slice(c0,c0+10),bh=R.length*rh+96;sec(c0?L('🔥 مصفوفة العادات (تابع)','🔥 Habit matrix (cont.)'):L('🔥 مصفوفة العادات × الأيام (آخر 12 أسبوعًا)','🔥 Habit × weekday matrix (last 12 weeks)'),C.vio,bh+120);rr(M,y,CW,bh,22,'#fff');
const lw=380,cw=(CW-lw-30)/7,r84=rng(addD(T,-83),84);ord.forEach((k,i)=>{const x=E?M+lw+i*cw:W-M-lw-(i+1)*cw;T_(wn(k),x+cw/2,y+48,20,C.mut,'700','center')});
R.forEach((r,j)=>{const yy=y+68+j*rh;T_((r.h.ic||'🎯')+' '+r.h.name,E?M+26:W-M-26,yy+36,23,C.ink,'700',null,lw-44);
ord.forEach((k,i)=>{let a=0,b=0;r84.forEach(d=>{if(d>T||new Date(d+'T12:00').getDay()!==k)return;const q=st(r.h0,d);if(q!==null){b++;a+=q}});const v=b?Math.round(100*a/b):null,x=E?M+lw+i*cw:W-M-lw-(i+1)*cw;rr(x+4,yy+4,cw-8,52,13,v==null?'#e6ecee':colp(v),v==null?1:.22+.78*v/100);if(v!=null)T_(v,x+cw/2,yy+38,21,v>=60?'#fff':C.ink,'800','center')})});
y+=bh+24}}
sec(L('🗓️ خريطة الالتزام (13 أسبوعًا)','🗓️ Consistency map (13 weeks)'),A2,545);need(470);rr(M,y,CW,430,22,'#fff');
{const hs0=addD(wStart(T),-84);for(let w=0;w<13;w++)for(let d=0;d<7;d++){const dd=addD(hs0,w*7+d),has=dd<=T&&hh.some(h=>dd>=h.created),p=has?dayPct(dd):null,x=E?M+40+w*80:W-M-40-(w+1)*80,yy=y+30+d*52;rr(x+4,yy,70,44,10,p==null?'#e6ecee':A1,p==null?1:Math.max(.15,p/100))}}
T_(L('الأغمق = التزام أعلى','Darker = higher completion'),sx,y+414,20,C.mut,'600');y+=460;
/* ---------- اتجاه 6 فترات (كل 30 يومًا) ---------- */
{const pts6=[0,1,2,3,4,5].map(i=>{const a=rng(addD(T,-(29+30*(5-i))),30).filter(d=>d<=T);return{v:a.length?bp(a):null,l:fd(a[0]||T)}});
if(pts6.filter(q=>q.v!=null).length>=2){sec(L('📉 الاتجاه العام (6 فترات × 30 يومًا)','📉 Overall trend (6 × 30-day periods)'),A1,500);rr(M,y,CW,380,22,'#fff');
const bw=(CW-120)/5,gy=y+300,ph=220,X=i=>E?M+60+i*bw:W-M-60-i*bw,Y=v=>gy-ph*v/100;
cx.strokeStyle='#e2e8f0';cx.lineWidth=2;[0,50,100].forEach(g=>{cx.beginPath();cx.moveTo(M+30,Y(g));cx.lineTo(W-M-30,Y(g));cx.stroke();T_(g+'%',E?M+26:W-M-26,Y(g)-8,16,C.mut,'600',E?'left':'right')});
const vs=pts6.map((q,i)=>q.v==null?null:[X(i),Y(q.v)]).filter(Boolean);
const gr=cx.createLinearGradient(0,y+60,0,gy);gr.addColorStop(0,A1+'66');gr.addColorStop(1,A1+'05');cx.beginPath();cx.moveTo(vs[0][0],gy);vs.forEach(q=>cx.lineTo(q[0],q[1]));cx.lineTo(vs[vs.length-1][0],gy);cx.closePath();cx.fillStyle=gr;cx.fill();
cx.beginPath();vs.forEach((q,i)=>i?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1]));cx.strokeStyle=A1;cx.lineWidth=6;cx.lineJoin='round';cx.stroke();
pts6.forEach((q,i)=>{if(q.v!=null)T_(q.l,X(i),gy+36,17,C.mut,'600','center');if(q.v!=null){cx.beginPath();cx.arc(X(i),Y(q.v),11,0,7);cx.fillStyle='#fff';cx.fill();cx.lineWidth=5;cx.strokeStyle=colp(q.v);cx.stroke();T_(q.v+'%',X(i),Y(q.v)-24,20,C.ink,'800','center')}});y+=410}}
/* ---------- الإنجازات والتوصيات ---------- */
;sec(L('🏆 الإنجازات','🏆 Achievements'),C.warn);
const tk=all.reduce((n,d)=>n+((S.days[d]||{}).tasks||[]).filter(t=>t.d).length,0);
kp(L('أيام مثالية (الكل)','Perfect days (all)'),sh.filter(x=>x.t==='d').length,C.ok,0);kp(L('مهام منجزة','Tasks done'),tk,C.warn,1);kp(L('أيام التتبّع','Tracked days'),all.length,C.blue,2);kp(L('دروع','Shields'),sh.filter(x=>x.t!=='d').length,C.vio,3);y+=196;
sec(L('✅ خطة العمل المقترحة','✅ Suggested action plan'),C.ok);
const rec=[];
if(low&&low.a.r<70)rec.push(L('ابدأ بتصغير عادة «'+low.h.name+'» إلى نسخة دقيقتين، واربطها بعادة ثابتة عندك بالفعل.','Shrink “'+low.h.name+'” to a 2-minute version and attach it to a habit you already keep.'));
if(worstW!=null&&wd[worstW]<70)rec.push(L('يوم '+wn2(worstW)+' هو الأضعف: خفّف جدوله أو ضع تذكيرًا إضافيًا فيه.',wn2(worstW)+' is your weakest day: lighten it or add an extra reminder.'));
if(dT!=null&&dT<=-5)rec.push(L('الأداء في تراجع: ركّز على العادات الأساسية فقط لأسبوع واحد ثم ارجع تدريجيًا.','Performance is dropping: focus only on critical habits for a week, then ramp back up.'));
if(o30!=null&&o30>=85)rec.push(L('التزامك ممتاز: ارفع التحدي بعادة جديدة صغيرة أو زيادة مدة عادة قائمة.','Excellent consistency: raise the bar with a small new habit or a longer existing one.'));
if(lng&&lng.cu>=3)rec.push(L('حافظ على سلسلة «'+lng.h.name+'» الحالية ولا تكسرها — يومان بدون عذر أخطر من يوم.','Protect your current “'+lng.h.name+'” streak — never miss twice in a row.'));
rec.push(L('راجع هذا التقرير أسبوعيًا، واختر عادة واحدة فقط لتحسينها في الأسبوع القادم.','Review this report weekly and pick just one habit to improve next week.'));
rec.forEach((t,i)=>{const ls=wrap(t,26,'600',CW-130),h=34*ls.length+40;need(h+16);rr(M,y,CW,h,18,'#fff');rr(E?M+22:W-M-22-52,y+(h-52)/2,52,52,26,C.ok,.15);T_(i+1,E?M+48:W-M-48,y+h/2+11,30,C.ok,'800','center');ls.forEach((q,j)=>T_(q,E?M+98:W-M-98,y+44+j*34,26,C.ink,'600'));y+=h+14});
/* ---------- التذييل ---------- */
pg.forEach((c,i)=>{const k=c.getContext('2d');k.fillStyle='#8a9ba3';k.font='600 20px '+F;k.direction='ltr';k.textAlign='center';k.fillText('Habit Mentality · '+(i+1)+' / '+pg.length+' · '+gen.toLocaleDateString(loc),W/2,H-36)});
const js=pg.map(c=>{const b=atob(c.toDataURL('image/jpeg',.92).split(',')[1]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return{d:u,w:c.width,h:c.height}});
const fn='habit-full-report-'+T+'.pdf',data=mkpdf(js);
if(dl){try{await dl.save({filename:fn,data})}catch(x){if(x&&x.code!=='declined')toast(L('تعذر التصدير','Export failed'))}}
else{const u=URL.createObjectURL(new Blob([data],{type:'application/pdf'})),l=document.createElement('a');l.href=u;l.download=fn;document.body.appendChild(l);l.click();setTimeout(()=>{l.remove();URL.revokeObjectURL(u)},4000)}
}catch(x){console.error('hm-pdf-pro',x);try{toast(L('تعذّر إنشاء التقرير','Report failed'))}catch(y){}}
finally{window.__pdfPro=0}};
}catch(x){console.error('hm-pdf-pro',x)}})();
