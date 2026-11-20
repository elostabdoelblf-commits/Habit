
/* ===== HM · تحليل يومي بالذكاء الاصطناعي + تقرير PDF يومي ذكي (أسفل بطاقة AI MENTALITY COACH) ===== */
(function(){try{
const EN=()=>{try{return LG()==='en'}catch(x){return false}},L=(a,b)=>EN()?b:a;
if(!document.getElementById('dai-css')){const s=document.createElement('style');s.id='dai-css';s.textContent=
'.dai{margin-top:16px;padding-top:14px;border-top:1px dashed rgba(127,150,200,.45)}'+
'.dai-h{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px}'+
'.dai-h b{font-size:.98rem}.dai-h small{opacity:.65;font-size:.72rem}'+
'.dai-bx{background:rgba(127,127,127,.09);border-radius:14px;padding:10px 12px;line-height:1.9;font-size:.9rem;max-height:440px;overflow:auto}'+
'.dai-b{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}'+
'.dai-b button{padding:13px 8px;border-radius:14px;font-weight:800;font-family:inherit;font-size:.9rem;border:1.5px solid var(--hm-info,#4f8cff);background:transparent;color:var(--hm-info,#4f8cff)}'+
'.dai-b button.p{background:linear-gradient(135deg,var(--a1,#0e7c7b),var(--a2,#3a4db0));color:#fff;border-color:transparent}'+
'.dai-b button:disabled{opacity:.55}'+
'#v #td-list .td-card.cz .td-rk{display:inline-flex!important;align-items:center;justify-content:center;width:26px;height:26px;min-width:26px;border-radius:50%;font-size:.8rem;font-weight:800;margin:0!important;transform:none;background:rgba(127,150,200,.22);color:inherit}'+
'#v #td-list .td-card .td-rk.r1{background:#f5b301;color:#1b1400}#v #td-list .td-card .td-rk.r2{background:#cbd5e1;color:#111827}#v #td-list .td-card .td-rk.r3{background:#d4895a;color:#1a0d00}';document.head.appendChild(s)}
const ago=ts=>{try{return new Date(ts).toLocaleString((typeof LOC!=='undefined'&&LOC[LGR()])||'ar-EG',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}catch(x){return''}};

/* ---------- الكتلة داخل البطاقة ---------- */
const block=()=>{const a=(S.days[date]||{}).aiD,busy=!!window.__daiP;
return '<div class="dai"><div class="dai-h"><b>'+L('📊 التحليل اليومي بالذكاء الاصطناعي','📊 Daily AI analysis')+'</b><small>'+(a?e(ago(a.ts))+(a.src==='local'?' · '+L('تحليل محلي','local analysis'):''):'')+'</small></div>'+
'<div id="dai-box" class="dai-bx"'+((busy||(a&&a.t))?'':' style="display:none"')+'>'+(busy?'<div class="mut">'+L('جارٍ التحليل…','Analyzing…')+'</div>':(a&&a.t?md(a.t):''))+'</div>'+
'<div class="dai-b"><button class="p" id="dai-go" data-hm-click="tdAI()"'+(busy?' disabled':'')+'>'+(busy?L('⏳ جارٍ التحليل…','⏳ Analyzing…'):(a?L('🔄 إعادة التحليل','🔄 Re-analyze'):L('🧠 حلّل يومي بالذكاء الاصطناعي','🧠 Analyze my day with AI')))+'</button>'+
'<button id="dai-pdf" data-hm-click="tdPDF()">📄 '+L('تقرير يومي PDF','Daily report PDF')+'</button></div></div>'};
const inject=()=>{try{if(typeof tab==='undefined'||tab!=='today')return;const bx=document.querySelector('#td-coach .hm-box.coach');if(!bx||bx.querySelector('.dai'))return;bx.insertAdjacentHTML('beforeend',block())}catch(x){console.error('dai inject',x)}};

/* ---------- التحليل ---------- */
window.tdAI=function(quiet){
if(window.__daiP)return window.__daiP;
const d0=date,setB=b=>{const g=document.getElementById('dai-go'),p=document.getElementById('dai-pdf');if(g){g.disabled=b;g.textContent=b?L('⏳ جارٍ التحليل…','⏳ Analyzing…'):L('🔄 إعادة التحليل','🔄 Re-analyze')}};
window.__daiP=(async()=>{let txt='';
try{let sm=null;try{sm=await claude.use('sample')}catch(x){}
const box=document.getElementById('dai-box')||document.createElement('div');box.style.display='';setB(true);
const u='نوع التحليل: يومي ليوم '+d0+' مع مقارنته بآخر 7 أيام. البيانات: '+ctx(rng(addD(d0,-6),7));
const t=await ai(SYS,u,box);txt=String(t||'').trim();
if(txt){const z=S.days[d0]=S.days[d0]||{};z.aiD={t:txt,ts:Date.now(),src:sm?'ai':'local'};save()}
}catch(x){console.error('tdAI',x)}
finally{window.__daiP=null;setB(false);if(!quiet&&typeof tab!=='undefined'&&tab==='today'&&date===d0){try{render()}catch(x){}}}
return txt})();
return window.__daiP};

/* ---------- التقرير ---------- */
window.tdPDF=async function(){
if(window.__daiPdf)return;window.__daiPdf=1;const d0=date;
try{toast(L('جارٍ إعداد التقرير…','Preparing the report…'));
const a=(S.days[d0]||{}).aiD;
await buildPdf(d0,a&&a.t?a:null);
}catch(x){console.error('tdPDF',x);try{toast(L('تعذّر إنشاء التقرير','Report failed'))}catch(y){}}
finally{window.__daiPdf=0}};

async function buildPdf(d0,A){
let dl;try{dl=await claude.use('downloads')}catch(x){}
try{await document.fonts.ready}catch(x){}
const E=EN(),W=1240,PH=1754,M=64,CW=W-2*M,F='Cairo,Arial,sans-serif';
const cs=getComputedStyle(document.documentElement),A1=cs.getPropertyValue('--a1').trim()||'#0e7c7b',A2=cs.getPropertyValue('--a2').trim()||'#3a4db0';
const C={ink:'#0f1b2d',mut:'#5b6b80',bg:'#f2f5fa',ok:'#10b981',warn:'#f59e0b',bad:'#ef4444',blue:'#3b82f6',vio:'#8b5cf6',cy:'#06b6d4',pk:'#ec4899'},CY=[C.ok,C.blue,C.vio,C.warn,C.cy,C.pk,C.bad];
const loc=(typeof LOC!=='undefined'&&LOC[LGR()])||'ar-EG',pg=[];let cx,y;
const sx=E?M:W-M,ex=E?W-M:M,oal=E?'right':'left',gen=new Date();
const title=L('التقرير اليومي الذكي','Smart Daily Report');
const dateTxt=new Date(d0+'T12:00').toLocaleDateString(loc,{weekday:'long',day:'numeric',month:'long',year:'numeric'});
const rr=(x,yy,w,h,r,f,al=1)=>{cx.globalAlpha=al;cx.beginPath();cx.roundRect?cx.roundRect(x,yy,w,h,r):cx.rect(x,yy,w,h);cx.fillStyle=f;cx.fill();cx.globalAlpha=1};
const T_=(s,x,yy,z=28,c=C.ink,w='600',al,mw)=>{cx.font=w+' '+z+'px '+F;cx.fillStyle=c;cx.direction=E?'ltr':'rtl';cx.textAlign=al||(E?'left':'right');mw?cx.fillText(String(s),x,yy,mw):cx.fillText(String(s),x,yy)};
const wrap=(s,z,w,mx)=>{cx.font=w+' '+z+'px '+F;const ws=String(s).split(/\s+/),o=[];let c='';ws.forEach(q=>{const t=c?c+' '+q:q;if(cx.measureText(t).width>mx&&c){o.push(c);c=q}else c=t});if(c)o.push(c);return o};
const np=()=>{const c=document.createElement('canvas');c.width=W;c.height=PH;cx=c.getContext('2d');cx.fillStyle=C.bg;cx.fillRect(0,0,W,PH);pg.push(c);
if(pg.length>1){const g=cx.createLinearGradient(0,0,W,0);g.addColorStop(0,A1);g.addColorStop(1,A2);cx.fillStyle=g;cx.fillRect(0,0,W,78);T_('HABIT MENTALITY',sx,50,26,'#fff','800');T_(title+' · '+dateTxt,ex,50,22,'#ffffffcc','600',oal,CW-380);y=118}};
const need=h=>{if(y+h>PH-110)np()};
const sec=(t,c)=>{need(150);y+=20;rr(M,y,CW,66,20,c,.13);rr(E?M:W-M-12,y,12,66,6,c);T_(t,E?M+36:W-M-36,y+45,34,c,'800');y+=88};
const kp=(l,v,c,i,sub)=>{const w=(CW-60)/4,x=E?M+i*(w+20):W-M-(i+1)*w-i*20;rr(x,y+4,w,sub?172:152,24,'#0f1b2d',.06);rr(x,y,w,sub?172:152,24,'#fff');rr(x,y,w,12,6,c);T_(v,x+w/2,y+92,48,c,'800','center',w-16);T_(l,x+w/2,y+130,22,C.mut,'700','center',w-14);if(sub)T_(sub,x+w/2,y+160,18,'#8a9ba3','600','center',w-14)};
const colp=p=>p>=75?C.ok:p>=50?C.warn:C.bad,pc=n=>n==null?'—':n+'%';
const grade=p=>p==null?'—':p>=90?'A+':p>=80?'A':p>=70?'B':p>=60?'C':p>=50?'D':'E',gl=p=>p==null?'':p>=90?L('ممتاز','Excellent'):p>=80?L('جيد جدًا','Very good'):p>=70?L('جيد','Good'):p>=60?L('مقبول','Fair'):p>=50?L('يحتاج دفعة','Needs a push'):L('ابدأ من الصغير','Start small');
const info=d=>{const hs=d>T?[]:S.habits.map(h=>({h,v:ver(h,d),s:st(h,d)})).filter(x=>x.s!==null);const done=hs.filter(x=>x.s===1).length;return{d,hs,done,tot:hs.length,p:hs.length?Math.round(100*done/hs.length):null}};
const X=info(d0),Y=info(addD(d0,-1)),w7=[6,5,4,3,2,1,0].map(i=>info(addD(d0,-i)));
const prev=w7.slice(0,6).map(x=>x.p).filter(p=>p!=null),avg7=prev.length?Math.round(prev.reduce((a,b)=>a+b,0)/prev.length):null;
const w1=X.hs.reduce((m,q)=>m+PW[q.v.prio],0),w2=X.hs.filter(q=>q.s===1).reduce((m,q)=>m+PW[q.v.prio],0),wp=w1?Math.round(100*w2/w1):null;
const pts=X.hs.filter(q=>q.s===1).reduce((n,q)=>n+hp(q.v),0);
let ord=[];try{ord=H_().map(h=>h.id)}catch(x){}const oi=h=>{const i=ord.indexOf(h.id);return i<0?999:i};
const z=S.days[d0]||{},num=v=>{const n=parseFloat(v);return isFinite(n)?n:null};
let cd=null;try{if(date===d0&&window.__tdL&&window.__tdL.length&&window.__td)cd=window.__td.coachData(window.__tdL)}catch(x){}
const dY=(X.p!=null&&Y.p!=null)?X.p-Y.p:null;

/* ===== الغلاف ===== */
np();{const g=cx.createLinearGradient(0,0,W,420);g.addColorStop(0,A1);g.addColorStop(1,A2);cx.fillStyle=g;cx.fillRect(0,0,W,430);
cx.globalAlpha=.09;cx.fillStyle='#fff';cx.beginPath();cx.arc(E?W-100:100,40,230,0,7);cx.fill();cx.beginPath();cx.arc(E?240:W-240,430,200,0,7);cx.fill();cx.globalAlpha=1;
rr(sx===M?M:W-M-300,64,300,46,23,'#ffffff',.18);T_('HABIT MENTALITY',sx===M?M+150:W-M-150,96,22,'#fff','800','center');
T_(title,sx,200,64,'#fff','800',null,CW-340);T_(dateTxt,sx,262,32,'#ffffffe6','700',null,CW-340);
T_(((S.set&&S.set.name)?S.set.name:'')+((S.set&&S.set.name&&S.identity)?' · ':'')+(S.identity||''),sx,314,26,'#fff','700',null,CW-340);
T_(L('أُنشئ: ','Generated: ')+gen.toLocaleString(loc),sx,372,21,'#ffffffa6','600',null,CW-340);
const rx=E?W-M-130:M+130,ry=206,r=96,p=((X.p==null?0:X.p))/100;cx.lineWidth=20;cx.lineCap='round';cx.strokeStyle='#ffffff40';cx.beginPath();cx.arc(rx,ry,r,0,7);cx.stroke();
cx.strokeStyle='#ffd54f';cx.beginPath();cx.arc(rx,ry,r,-Math.PI/2,-Math.PI/2+2*Math.PI*Math.max(.006,p));cx.stroke();
T_(grade(X.p),rx,ry+6,58,'#fff','800','center');T_(pc(X.p),rx,ry+50,26,'#ffd54f','800','center');T_(gl(X.p),rx,ry+r+52,24,'#ffd54f','800','center',280)}
y=462;

/* ===== مؤشرات ===== */
kp(L('عادات اليوم','Habits today'),X.tot,A1,0);kp(L('المنفّذ','Done'),X.done,C.ok,1);kp(L('نسبة الإنجاز','Completion'),pc(X.p),C.warn,2);kp(L('النقاط','Points'),pts,C.vio,3);y+=172;
kp(L('الدرجة الموزونة','Weighted score'),pc(wp),A1,0,L('حسب أولوية العادة','by habit priority'));
kp(L('عن أمس','vs yesterday'),dY==null?'—':(dY>0?'▲ +':dY<0?'▼ ':'= ')+dY+'%',dY==null?C.mut:dY>=0?C.ok:C.bad,1,Y.p!=null?L('أمس ','yesterday ')+Y.p+'%':'');
kp(L('عن متوسط 6 أيام','vs 6-day avg'),(avg7==null||X.p==null)?'—':(X.p-avg7>0?'▲ +':X.p-avg7<0?'▼ ':'= ')+(X.p-avg7)+'%',(avg7==null||X.p==null)?C.mut:X.p>=avg7?C.ok:C.bad,2,avg7!=null?L('المتوسط ','avg ')+avg7+'%':'');
kp(L('توقع الغد','Tomorrow forecast'),cd&&cd.pred!=null?cd.pred+'/100':'—',C.blue,3,cd&&cd.pred!=null?L('تقدير إحصائي','statistical estimate'):'');y+=192;

/* ===== ملخص سريع ===== */
{const IN=[];
if(X.tot)IN.push(['📊',L(`أنجزت ${X.done} من ${X.tot} عادة اليوم (${X.p}%).`,`You completed ${X.done} of ${X.tot} habits today (${X.p}%).`)]);
if(dY!=null)IN.push([dY>0?'📈':dY<0?'📉':'➖',dY===0?L('أداؤك مطابق لأمس.','Same as yesterday.'):L(`${dY>0?'تحسّن':'تراجع'} أداؤك ${Math.abs(dY)} نقطة مئوية عن أمس (${Y.p}% ← ${X.p}%).`,`Performance ${dY>0?'improved':'dropped'} ${Math.abs(dY)} pts vs yesterday (${Y.p}% → ${X.p}%).`)]);
if(avg7!=null&&X.p!=null){const dd=X.p-avg7;IN.push(['📅',Math.abs(dd)<3?L(`قريب من متوسط الأيام الستة السابقة (${avg7}%).`,`Close to the previous 6-day average (${avg7}%).`):L(`${dd>0?'أعلى':'أقل'} من متوسط الأيام الستة السابقة (${avg7}%) بـ ${Math.abs(dd)} نقطة.`,`${Math.abs(dd)} pts ${dd>0?'above':'below'} the previous 6-day average (${avg7}%).`)])}
const bs=X.hs.filter(q=>q.s===1).sort((a,b)=>hp(b.v)-hp(a.v))[0],bm=X.hs.filter(q=>q.s!==1).sort((a,b)=>hp(b.v)-hp(a.v))[0];
if(bs)IN.push(['💪',L(`أقوى إنجاز: «${bs.v.name}» (${hp(bs.v)} نقطة).`,`Strongest win: “${bs.v.name}” (${hp(bs.v)} pts).`)]);
if(bm)IN.push(['⚠️',L(`الأهم غير المنفّذ: «${bm.v.name}»${bm.v.min?' — نفّذ النسخة الدنيا: '+bm.v.min:''}.`,`Most important not done: “${bm.v.name}”${bm.v.min?' — do the minimum: '+bm.v.min:''}.`)]);
else if(X.tot&&X.done===X.tot)IN.push(['🏆',L('يوم مثالي: أنجزت كل عادات اليوم.','Perfect day: every habit done.')]);
if(!IN.length)IN.push(['💡',L('لا توجد عادات مجدولة لهذا اليوم.','No habits scheduled for this day.')]);
sec(L('🧠 ملخص سريع','🧠 Quick summary'),A1);
const items=IN.map(q=>({ic:q[0],ln:wrap(q[1],27,'600',CW-130)})),h=items.reduce((n,q)=>n+q.ln.length*40+22,30);need(Math.min(h,PH-260));rr(M,y,CW,h,22,'#fff');let yy=y+26;
items.forEach(q=>{T_(q.ic,E?M+42:W-M-42,yy+32,34,C.ink,'600','center');q.ln.forEach((t,i)=>T_(t,E?M+88:W-M-88,yy+34+i*40,27,C.ink,'600'));yy+=q.ln.length*40+22});y+=h+22}

/* ===== اتجاه 7 أيام ===== */
{sec(L('📈 اتجاه آخر 7 أيام','📈 Last 7 days'),C.blue);need(400);rr(M,y,CW,370,24,'#fff');const n=7,bw=(CW-60)/n,base=y+290,top=y+56;
w7.forEach((q,i)=>{const v=q.p,x=E?M+30+i*bw:W-M-30-(i+1)*bw,hh=v==null?0:(base-top)*v/100,today=i===6;
if(v!=null){rr(x+bw*.16,base-hh,bw*.68,Math.max(6,hh),12,colp(v),today?1:.55);if(today){cx.lineWidth=4;cx.strokeStyle=C.ink;cx.beginPath();cx.roundRect?cx.roundRect(x+bw*.16,base-hh,bw*.68,Math.max(6,hh),12):cx.rect(x+bw*.16,base-hh,bw*.68,Math.max(6,hh));cx.stroke()}T_(v+'%',x+bw/2,base-hh-12,22,C.ink,'800','center')}else rr(x+bw*.16,base-5,bw*.68,5,2,'#d5dde0');
T_(new Date(q.d+'T12:00').toLocaleDateString(loc,{weekday:'short'}),x+bw/2,base+38,21,today?C.ink:C.mut,today?'800':'600','center',bw)});y+=396}

/* ===== عادات اليوم ===== */
sec(L('🎯 عادات اليوم (مرتبة بالأولوية)','🎯 Today’s habits (by priority)'),C.ok);
if(!X.tot){need(80);T_(L('لا عادات مجدولة لهذا اليوم','No habits scheduled'),sx,y+30,28,C.mut);y+=70}
const PCc=[C.bad,C.warn,C.cy,'#7b8794'];
X.hs.slice().sort((p,q)=>oi(p.h)-oi(q.h)).forEach((q,i)=>{const l=lg(d0,q.h.id)||{},qt=q.v.kind==='quit',ok=q.s===1,miss=!ok&&(d0<T||l.l===0);
const txt=ok?'✅ '+(qt?L('امتنعت','Resisted'):(LV[l.l]||L('تم','Done'))):miss?'❌ '+(qt?L('وقعت','Slipped'):L('لم تُنفَّذ','Missed')):'⏳ '+L('لم تُسجَّل بعد','Pending');
const bits=[l.ts?'⏰ '+l.ts:null,ok&&+l.q?L('جودة ','quality ')+l.q+'/10':null,ok&&+l.d?L('صعوبة ','difficulty ')+l.d+'/10':null,ok&&+l.e?L('طاقة ','energy ')+l.e+'/10':null,+l.dur?l.dur+' '+L('د','min'):null,miss&&l.r?L('السبب: ','Reason: ')+l.r:null].filter(Boolean).join('  ·  ');
const h=bits?136:112;need(h+16);const sc=ok?C.ok:miss?C.bad:'#b8c4c9';
rr(M,y+4,CW,h,22,'#0f1b2d',.05);rr(M,y,CW,h,22,'#fff');rr(E?M:W-M-14,y,14,h,7,sc);rr(E?M+26:W-M-26-48,y+(bits?26:32),48,48,24,PCc[q.v.prio]||A1,.16);T_(i+1,E?M+50:W-M-50,y+(bits?61:67),26,PCc[q.v.prio]||A1,'800','center');
T_((q.v.ic||'🎯')+' '+q.v.name,E?M+94:W-M-94,y+48,31,C.ink,'800',null,CW-520);T_(hp(q.v)+' '+L('نقطة','pts')+' · '+(PR[q.v.prio]||''),E?M+94:W-M-94,y+(bits?86:90),21,C.mut,'600');
T_(txt,ex+(E?-30:30),y+68,29,sc,'800',oal,400);if(bits)T_(bits,E?M+94:W-M-94,y+120,20,C.mut,'600',null,CW-130);y+=h+16});

/* ===== الحالة والإنتاجية ===== */
{const sl=num(z.sleep),en=num(z.energy),fc=num(z.focus),fm=+((S.focus||{})[d0])||0,tk=(z.tasks||[]).filter(t=>t.d).length;
if(sl!=null||en!=null||fc!=null||fm||tk){sec(L('⚡ الحالة والإنتاجية','⚡ State & productivity'),C.warn);need(190);const f=v=>v==null?'—':String(v);
kp(L('النوم (ساعة)','Sleep (h)'),f(sl),C.blue,0);kp(L('الطاقة /10','Energy /10'),f(en),C.warn,1);kp(L('التركيز /10','Focus /10'),f(fc),C.vio,2);kp(L('دقائق تركيز · مهام','Focus min · tasks'),fm+' · '+tk,C.ok,3);y+=176}}

/* ===== أسباب التعثر ===== */
{const rs=[];X.hs.forEach(q=>{const l=lg(d0,q.h.id);if(l&&l.l===0&&l.r)rs.push([q.v.name,l.r])});
if(rs.length){sec(L('🔎 أسباب التعثر','🔎 Why habits were missed'),C.bad);rs.forEach(([n,r])=>{const tip=wrap(SUG[r]||'',22,'600',CW-120),h=82+tip.length*30;need(h+14);rr(M,y,CW,h,20,'#fff');rr(E?M:W-M-12,y,12,h,6,C.bad);
T_(n,E?M+36:W-M-36,y+42,28,C.ink,'800',null,CW-420);T_(r,ex+(E?-30:30),y+44,26,C.bad,'800',oal,360);tip.forEach((t,i)=>T_('💡 '+t,E?M+36:W-M-36,y+76+i*30,22,C.mut,'600'));y+=h+14})}}

/* ===== مراجعة اليوم ===== */
{const rv=S.rev&&S.rev['d'+d0],Q=['ماذا أنجزت؟','ماذا لم أنجز ولماذا؟','ما أعظم إنجاز اليوم؟','أكبر خطأ','ما الذي سأحسّنه غدًا؟','ماذا تعلمت اليوم؟'],QE=['What did I achieve?','What did I miss and why?','Biggest achievement today?','Biggest mistake','What will I improve tomorrow?','What did I learn today?'];
if(rv&&Object.values(rv).some(Boolean)){sec(L('📝 مراجعة اليوم','📝 Daily review'),C.vio);Q.forEach((q,i)=>{if(!rv[i])return;const ln=wrap(rv[i],24,'600',CW-70);need(ln.length*34+84);rr(M,y,CW,ln.length*34+70,18,'#fff');rr(E?M:W-M-12,y,12,ln.length*34+70,6,C.vio);T_(E?QE[i]:q,E?M+36:W-M-36,y+38,22,C.vio,'800');ln.forEach((s,k)=>T_(s,E?M+36:W-M-36,y+76+k*34,24,C.ink,'600'));y+=ln.length*34+84})}}

/* ===== تحليل الذكاء الاصطناعي ===== */
if(A&&A.t){sec(A.src==='local'?L('🧠 التحليل الذكي (محلي)','🧠 Smart analysis (local)'):L('🤖 تحليل الذكاء الاصطناعي','🤖 AI analysis'),C.cy);
const P=[];String(A.t).slice(0,7000).split('\n').forEach(r=>{let s=r.replace(/\*\*|__|`/g,'').trim(),m;if(!s||/^[-=_*]{3,}$/.test(s)||/^\|?\s*:?-{2,}/.test(s))return;
if((m=s.match(/^#{1,6}\s*(.+)$/)))P.push({k:'h',t:m[1].trim()});else if((m=s.match(/^[-*•▪]\s+(.+)$/)))P.push({k:'b',t:m[1]});else if((m=s.match(/^(\d+)[.)]\s+(.+)$/)))P.push({k:'n',n:m[1],t:m[2]});else if(s[0]==='|')P.push({k:'p',t:s.split('|').map(x=>x.trim()).filter(Boolean).join(' · ')});else P.push({k:'p',t:s.replace(/^>\s*/,'')})});
let ci=-1;P.forEach(it=>{if(it.k==='h'){ci++;const c=CY[ci%CY.length];need(130);rr(M,y,CW,60,18,c,.14);T_(it.t,sx===M?M+26:W-M-26,y+41,29,c,'800',null,CW-60);y+=76;return}
const c=CY[Math.max(0,ci)%CY.length],ln=wrap(it.t,25,'600',CW-120),h=ln.length*38+30;need(h+12);rr(M,y,CW,h,18,'#fff');rr(E?M:W-M-10,y,10,h,5,c);
if(it.k==='b')rr(E?M+34:W-M-46,y+30,12,12,6,c);else if(it.k==='n')T_(it.n,E?M+40:W-M-40,y+42,24,c,'800','center');
ln.forEach((t,k)=>T_(t,E?M+66:W-M-66,y+42+k*38,25,C.ink,'600'));y+=h+12})}

/* ===== خطة الغد ===== */
{let due=[];try{const tm=addD(d0,1),mx=Math.max(1,...S.habits.map(h=>hp(ver(h,T))));if(window.__td)due=H().filter(h=>window.__td.dueDay(h,tm)).map(h=>({b:ver(h,tm),ps:window.__td.prioScore(h,mx)})).sort((a,b)=>b.ps.s-a.ps.s).slice(0,3)}catch(x){}
const plan=cd&&cd.plan?cd.plan:[];
if(due.length||plan.length){sec(L('🧭 خطة الغد','🧭 Tomorrow’s plan'),C.pk);
due.forEach((q,i)=>{need(112);rr(M,y,CW,92,20,'#fff');rr(E?M:W-M-12,y,12,92,6,C.pk);T_(['🥇','🥈','🥉'][i],E?M+56:W-M-56,y+60,40,C.ink,'600','center');T_((q.b.ic||'🎯')+' '+q.b.name,E?M+104:W-M-104,y+58,29,C.ink,'800',null,CW-420);T_(q.ps.s+'/100',ex+(E?-30:30),y+58,28,C.pk,'800',oal);y+=106});
plan.forEach((p,i)=>{const ln=wrap(p,25,'600',CW-120),h=ln.length*38+30;need(h+12);rr(M,y,CW,h,18,'#fff');rr(E?M:W-M-10,y,10,h,5,C.vio);T_(i+1,E?M+40:W-M-40,y+42,24,C.vio,'800','center');ln.forEach((t,k)=>T_(t,E?M+66:W-M-66,y+42+k*38,25,C.ink,'600'));y+=h+12})}}

/* ===== تذييل ===== */
pg.forEach((c,i)=>{const k=c.getContext('2d');k.fillStyle='#d9e1ea';k.fillRect(M,PH-82,CW,2);k.fillStyle='#8a9ba3';k.font='600 21px '+F;k.direction='ltr';k.textAlign='left';k.fillText('Habit Mentality · '+(E?'Daily report':'تقرير يومي')+' · '+d0,M,PH-40);k.textAlign='right';k.fillText((i+1)+' / '+pg.length,W-M,PH-40)});
const js=pg.map(c=>{const b=atob(c.toDataURL('image/jpeg',.92).split(',')[1]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return{d:u,w:c.width,h:c.height}});
const fn='habit-daily-smart-'+d0+'.pdf',data=mkpdf(js);
try{if(dl)await dl.save({filename:fn,data});else{const u=URL.createObjectURL(new Blob([data],{type:'application/pdf'})),l=document.createElement('a');l.href=u;l.download=fn;document.body.appendChild(l);l.click();setTimeout(()=>{l.remove();URL.revokeObjectURL(u)},4000)}
toast(L('✅ تم إنشاء التقرير','✅ Report ready'))}catch(x){if(!x||x.code!=='declined')toast(L('تعذّر التصدير','Export failed'))}}

/* ---------- التقارير الذكية للفترات (أسبوعي / شهري / ربع سنوي / سنوي) بنفس تصميم التقرير اليومي ---------- */
async function buildPeriod(kind,anchor,AI){
let dl;try{dl=await claude.use('downloads')}catch(x){}
try{await document.fonts.ready}catch(x){}
const E=EN(),W=1240,PH=1754,M=64,CW=W-2*M,F='Cairo,Arial,sans-serif';
const cs=getComputedStyle(document.documentElement),A1=cs.getPropertyValue('--a1').trim()||'#0e7c7b',A2=cs.getPropertyValue('--a2').trim()||'#3a4db0';
const C={ink:'#0f1b2d',mut:'#5b6b80',bg:'#f2f5fa',ok:'#10b981',warn:'#f59e0b',bad:'#ef4444',blue:'#3b82f6',vio:'#8b5cf6',cy:'#06b6d4',pk:'#ec4899'},CY=[C.ok,C.blue,C.vio,C.warn,C.cy,C.pk,C.bad];
const loc=(typeof LOC!=='undefined'&&LOC[LGR()])||'ar-EG',pg=[];let cx,y;
const sx=E?M:W-M,ex=E?W-M:M,oal=E?'right':'left',gen=new Date();
const a=anchor||((typeof date==='string'&&date)||T),d0=new Date(a+'T12:00');
const NM={w:[L('التقرير الأسبوعي الذكي','Smart Weekly Report'),L('تقرير أسبوعي','Weekly report'),'weekly',L('الأسبوع القادم','next week'),L('الأسبوع','the week')],m:[L('التقرير الشهري الذكي','Smart Monthly Report'),L('تقرير شهري','Monthly report'),'monthly',L('الشهر القادم','next month'),L('الشهر','the month')],q:[L('التقرير الربع سنوي الذكي','Smart Quarterly Report'),L('تقرير ربع سنوي','Quarterly report'),'quarterly',L('الربع القادم','next quarter'),L('الربع','the quarter')],y:[L('التقرير السنوي الذكي','Smart Yearly Report'),L('تقرير سنوي','Yearly report'),'yearly',L('السنة القادمة','next year'),L('السنة','the year')]}[kind];
const title=NM[0];
const pds=(k,a0)=>{const d=new Date(a0+'T12:00'),y0=d.getFullYear(),m0=d.getMonth();if(k==='w')return rng(wStart(a0),7);if(k==='m')return rng(iso(new Date(y0,m0,1)),new Date(y0,m0+1,0).getDate());if(k==='q'){const s0=new Date(y0,Math.floor(m0/3)*3,1),e0=new Date(y0,Math.floor(m0/3)*3+3,0);return rng(iso(s0),Math.round((e0-s0)/864e5)+1)}return rng(y0+'-01-01',(y0%4===0&&(y0%100!==0||y0%400===0))?366:365)};
const pa0=kind==='w'?addD(a,-7):kind==='m'?iso(new Date(d0.getFullYear(),d0.getMonth()-1,15)):kind==='q'?iso(new Date(d0.getFullYear(),Math.floor(d0.getMonth()/3)*3-2,15)):(d0.getFullYear()-1)+'-06-15';
const ds=pds(kind,a),dsP=pds(kind,pa0);
const dateTxt=kind==='w'?fd(ds[0])+' → '+fd(ds[6])+' '+ds[6].slice(0,4):kind==='m'?d0.toLocaleDateString(loc,{month:'long',year:'numeric'}):kind==='q'?L('الربع ','Q')+(Math.floor(d0.getMonth()/3)+1)+' · '+d0.getFullYear():String(d0.getFullYear());
const rr=(x,yy,w,h,r,f,al=1)=>{cx.globalAlpha=al;cx.beginPath();cx.roundRect?cx.roundRect(x,yy,w,h,r):cx.rect(x,yy,w,h);cx.fillStyle=f;cx.fill();cx.globalAlpha=1};
const T_=(s,x,yy,z=28,c=C.ink,w='600',al,mw)=>{cx.font=w+' '+z+'px '+F;cx.fillStyle=c;cx.direction=E?'ltr':'rtl';cx.textAlign=al||(E?'left':'right');mw?cx.fillText(String(s),x,yy,mw):cx.fillText(String(s),x,yy)};
const wrap=(s,z,w,mx)=>{cx.font=w+' '+z+'px '+F;const ws=String(s).split(/\s+/),o=[];let c='';ws.forEach(q=>{const t=c?c+' '+q:q;if(cx.measureText(t).width>mx&&c){o.push(c);c=q}else c=t});if(c)o.push(c);return o};
const np=()=>{const c=document.createElement('canvas');c.width=W;c.height=PH;cx=c.getContext('2d');cx.fillStyle=C.bg;cx.fillRect(0,0,W,PH);pg.push(c);
if(pg.length>1){const g=cx.createLinearGradient(0,0,W,0);g.addColorStop(0,A1);g.addColorStop(1,A2);cx.fillStyle=g;cx.fillRect(0,0,W,78);T_('HABIT MENTALITY',sx,50,26,'#fff','800');T_(title+' · '+dateTxt,ex,50,22,'#ffffffcc','600',oal,CW-380);y=118}};
const need=h=>{if(y+h>PH-110)np()};
const sec=(t,c)=>{need(150);y+=20;rr(M,y,CW,66,20,c,.13);rr(E?M:W-M-12,y,12,66,6,c);T_(t,E?M+36:W-M-36,y+45,34,c,'800');y+=88};
const kp=(l,v,c,i,sub)=>{const w=(CW-60)/4,x=E?M+i*(w+20):W-M-(i+1)*w-i*20;rr(x,y+4,w,sub?172:152,24,'#0f1b2d',.06);rr(x,y,w,sub?172:152,24,'#fff');rr(x,y,w,12,6,c);T_(v,x+w/2,y+92,48,c,'800','center',w-16);T_(l,x+w/2,y+130,22,C.mut,'700','center',w-14);if(sub)T_(sub,x+w/2,y+160,18,'#8a9ba3','600','center',w-14)};
const bar=(x,yy,w,p,c)=>{rr(x,yy,w,12,6,'#dbe3e6');const k=w*Math.max(0,Math.min(100,p))/100;if(k>0)rr(E?x:x+w-k,yy,Math.max(10,k),12,6,c)};
const colp=p=>p>=75?C.ok:p>=50?C.warn:C.bad,pc=n=>n==null?'—':n+'%',sg=n=>n==null?'—':(n>0?'▲ +':n<0?'▼ ':'= ')+n+'%';
const grade=p=>p==null?'—':p>=90?'A+':p>=80?'A':p>=70?'B':p>=60?'C':p>=50?'D':'E',gl=p=>p==null?'':p>=90?L('ممتاز','Excellent'):p>=80?L('جيد جدًا','Very good'):p>=70?L('جيد','Good'):p>=60?L('مقبول','Fair'):p>=50?L('يحتاج دفعة','Needs a push'):L('ابدأ من الصغير','Start small');
const fmtD=(d,o)=>new Date(d+'T12:00').toLocaleDateString(loc,o);
const info=d=>{const hs=d>T?[]:S.habits.map(h=>({h,v:ver(h,d),s:st(h,d)})).filter(x=>x.s!==null);const done=hs.filter(x=>x.s===1).length;return{d,hs,done,tot:hs.length,p:hs.length?Math.round(100*done/hs.length):null}};
const I=ds.map(info),IP=dsP.map(info);
const agg=Z=>{const tot=Z.reduce((n,x)=>n+x.tot,0),dn=Z.reduce((n,x)=>n+x.done,0),dw=Z.filter(x=>x.tot>0).length,w1=Z.reduce((n,x)=>n+x.hs.reduce((m,q)=>m+PW[q.v.prio],0),0),w2=Z.reduce((n,x)=>n+x.hs.filter(q=>q.s===1).reduce((m,q)=>m+PW[q.v.prio],0),0),pts=Z.reduce((n,x)=>n+x.hs.filter(q=>q.s===1).reduce((m,q)=>m+hp(q.v),0),0);return{tot,dn,dw,pts,pct:tot?Math.round(100*dn/tot):null,wp:w1?Math.round(100*w2/w1):null,perf:Z.filter(x=>x.tot>0&&x.done===x.tot).length,zero:Z.filter(x=>x.tot>0&&x.done===0).length}};
const G=agg(I),GP=agg(IP),dlt=(G.pct!=null&&GP.pct!=null)?G.pct-GP.pct:null;
let rn=0,pb=0;I.forEach(x=>{if(x.tot>0&&x.done===x.tot){rn++;pb=Math.max(pb,rn)}else if(x.tot>0)rn=0});
const hf=Math.ceil(I.length/2),T1=agg(I.slice(0,hf)).pct,T2=agg(I.slice(hf)).pct,tr=(T1!=null&&T2!=null)?T2-T1:null;
const chunk=(arr,n)=>{const o=[];for(let i=0;i<arr.length;i+=n)o.push(arr.slice(i,i+n));return o};
const pctOf=Z=>{const t=Z.reduce((n,x)=>n+x.tot,0),dn=Z.reduce((n,x)=>n+x.done,0);return t?Math.round(100*dn/t):null};
let ord=[];try{ord=H_().map(h=>h.id)}catch(x){}const oi=h=>{const i=ord.indexOf(h.id);return i<0?999:i};
const HM=S.habits.map(h=>{const arr=I.map(x=>{const z=x.hs.find(q=>q.h===h);return z?z.s:null}),n=arr.filter(v=>v!==null).length;if(!n)return null;const s=arr.filter(v=>v===1).length;let run=0,best=0;arr.forEach(v=>{if(v===1){run++;best=Math.max(best,run)}else if(v!==null)run=0});
const parr=IP.map(x=>{const z=x.hs.find(q=>q.h===h);return z?z.s:null}),pn=parr.filter(v=>v!==null).length,ps=parr.filter(v=>v===1).length;let qs=0,qn=0;ds.forEach((d,i)=>{if(arr[i]===1){const l=lg(d,h.id)||{};if(+l.q){qs+=+l.q;qn++}}});
const p=Math.round(100*s/n);return{h,v:ver(h,ds[ds.length-1]>T?T:ds[ds.length-1]),arr,n,s,p,best,pp:pn?Math.round(100*ps/pn):null,q:qn?qs/qn:null}}).filter(Boolean).sort((p,q)=>oi(p.h)-oi(q.h));
const byRate=[...HM].sort((p,q)=>q.p-p.p);
const WD=[...Array(7)].map(()=>({n:0,d:0}));I.forEach(x=>{if(x.tot){const k=wIdx(x.d);WD[k].n+=x.tot;WD[k].d+=x.done}});const wdp=WD.map(z=>z.n?Math.round(100*z.d/z.n):null);
const RSN={};ds.forEach(d=>S.habits.forEach(h=>{const l=lg(d,h.id);if(l&&l.l===0&&l.r)RSN[l.r]=(RSN[l.r]||0)+1}));const rs=Object.entries(RSN).sort((p,q)=>q[1]-p[1]).slice(0,5);
const num=v=>{const n=parseFloat(v);return isFinite(n)?n:null},avg=arr=>{const z=arr.filter(v=>v!=null);return z.length?z.reduce((p,q)=>p+q,0)/z.length:null};
const sl=ds.map(d=>num((S.days[d]||{}).sleep)),en=ds.map(d=>num((S.days[d]||{}).energy)),fc=ds.map(d=>num((S.days[d]||{}).focus));
const focM=ds.reduce((n,d)=>n+(+((S.focus||{})[d])||0),0),tasks=ds.reduce((n,d)=>n+(((S.days[d]||{}).tasks)||[]).filter(t=>t.d).length,0);
const corr=xs=>{const pr=[];I.forEach((x,i)=>{if(x.p!=null&&xs[i]!=null)pr.push([xs[i],x.p])});if(pr.length<6)return null;const mx=avg(pr.map(q=>q[0])),my=avg(pr.map(q=>q[1]));let sxy=0,sxx=0,syy=0;pr.forEach(([p,q])=>{sxy+=(p-mx)*(q-my);sxx+=(p-mx)**2;syy+=(q-my)**2});return sxx&&syy?sxy/Math.sqrt(sxx*syy):null};
const cE=corr(en),cS=corr(sl);
const wdOrd=wdp.map((p,i)=>({p,i})).filter(q=>q.p!=null).sort((p,q)=>q.p-p.p);

/* ===== الغلاف ===== */
np();{const g=cx.createLinearGradient(0,0,W,420);g.addColorStop(0,A1);g.addColorStop(1,A2);cx.fillStyle=g;cx.fillRect(0,0,W,430);
cx.globalAlpha=.09;cx.fillStyle='#fff';cx.beginPath();cx.arc(E?W-100:100,40,230,0,7);cx.fill();cx.beginPath();cx.arc(E?240:W-240,430,200,0,7);cx.fill();cx.globalAlpha=1;
rr(sx===M?M:W-M-300,64,300,46,23,'#ffffff',.18);T_('HABIT MENTALITY',sx===M?M+150:W-M-150,96,22,'#fff','800','center');
T_(title,sx,200,64,'#fff','800',null,CW-340);T_(dateTxt,sx,262,32,'#ffffffe6','700',null,CW-340);
T_(((S.set&&S.set.name)?S.set.name:'')+((S.set&&S.set.name&&S.identity)?' · ':'')+(S.identity||''),sx,314,26,'#fff','700',null,CW-340);
T_(L('أُنشئ: ','Generated: ')+gen.toLocaleString(loc),sx,372,21,'#ffffffa6','600',null,CW-340);
const rx=E?W-M-130:M+130,ry=206,r=96,p=((G.pct==null?0:G.pct))/100;cx.lineWidth=20;cx.lineCap='round';cx.strokeStyle='#ffffff40';cx.beginPath();cx.arc(rx,ry,r,0,7);cx.stroke();
cx.strokeStyle='#ffd54f';cx.beginPath();cx.arc(rx,ry,r,-Math.PI/2,-Math.PI/2+2*Math.PI*Math.max(.006,p));cx.stroke();
T_(grade(G.pct),rx,ry+6,58,'#fff','800','center');T_(pc(G.pct),rx,ry+50,26,'#ffd54f','800','center');T_(gl(G.pct),rx,ry+r+52,24,'#ffd54f','800','center',280)}
y=462;

/* ===== مؤشرات ===== */
kp(L('متوسط العادات يوميًا','Avg habits/day'),G.dw?(G.tot/G.dw).toFixed(1):'—',A1,0);kp(L('المنفّذ','Done'),G.dn,C.ok,1);kp(L('نسبة الإنجاز','Completion'),pc(G.pct),C.warn,2);kp(L('النقاط','Points'),G.pts,C.vio,3);y+=172;
kp(L('الدرجة الموزونة','Weighted score'),pc(G.wp),A1,0,L('حسب أولوية العادة','by habit priority'));
kp(L('عن الفترة السابقة','vs previous'),sg(dlt),dlt==null?C.mut:dlt>=0?C.ok:C.bad,1,GP.pct!=null?L('السابق ','prev ')+GP.pct+'%':'');
kp(L('أيام مثالية','Perfect days'),G.perf,C.ok,2,L('أطول تتابع ','best run ')+pb);
kp(L('اتجاه الفترة','Period trend'),sg(tr),tr==null?C.mut:tr>=0?C.ok:C.bad,3,L('النصف الثاني مقابل الأول','2nd half vs 1st'));y+=192;

/* ===== ملخص سريع ===== */
{const IN=[];
if(G.tot)IN.push(['📊',L(`أنجزت ${G.dn} من ${G.tot} عادة مجدولة (${G.pct}%) بمتوسط ${(G.tot/G.dw).toFixed(1)} عادة في اليوم.`,`You completed ${G.dn} of ${G.tot} scheduled habits (${G.pct}%), about ${(G.tot/G.dw).toFixed(1)} per day.`)]);
if(dlt!=null)IN.push([dlt>0?'📈':dlt<0?'📉':'➖',dlt===0?L('أداؤك مطابق للفترة السابقة.','Same as the previous period.'):L(`${dlt>0?'تحسّن':'تراجع'} أداؤك ${Math.abs(dlt)} نقطة مئوية عن الفترة السابقة (${GP.pct}% ← ${G.pct}%).`,`Performance ${dlt>0?'improved':'dropped'} ${Math.abs(dlt)} pts vs the previous period (${GP.pct}% → ${G.pct}%).`)]);
if(tr!=null&&Math.abs(tr)>=5)IN.push([tr>0?'🚀':'🧭',tr>0?L(`الزخم يتصاعد: النصف الثاني أعلى من الأول بـ ${tr} نقطة.`,`Momentum is rising: 2nd half is ${tr} pts above the 1st.`):L(`الزخم يتراجع: النصف الثاني أقل من الأول بـ ${Math.abs(tr)} نقطة، فعُد للنسخة الدنيا.`,`Momentum is fading: 2nd half is ${Math.abs(tr)} pts below the 1st. Go back to the minimum version.`)]);
if(G.perf)IN.push(['🏆',L(`${G.perf} يوم مثالي، وأطول تتابع مثالي ${pb} يوم.`,`${G.perf} perfect day(s); longest perfect run ${pb} day(s).`)]);
if(G.zero)IN.push(['⚠️',L(`${G.zero} يوم لم تنجز فيه أي عادة. جهّز «النسخة الدنيا» لهذه الأيام.`,`${G.zero} day(s) with nothing done. Keep the minimum version ready for those days.`)]);
if(kind!=='w'&&wdOrd.length>=3&&wdOrd[0].p-wdOrd[wdOrd.length-1].p>=15)IN.push(['📅',L(`أقوى أيامك ${DAYS[wdOrd[0].i]} (${wdOrd[0].p}%) وأضعفها ${DAYS[wdOrd[wdOrd.length-1].i]} (${wdOrd[wdOrd.length-1].p}%).`,`Strongest weekday ${DAYS[wdOrd[0].i]} (${wdOrd[0].p}%), weakest ${DAYS[wdOrd[wdOrd.length-1].i]} (${wdOrd[wdOrd.length-1].p}%).`)]);
if(HM.length>1){const b=byRate[0],w=byRate[byRate.length-1];IN.push(['🌟',L(`أقوى عادة: «${b.v.name}» ${b.p}% — أضعفها: «${w.v.name}» ${w.p}%.`,`Strongest: “${b.v.name}” ${b.p}% — weakest: “${w.v.name}” ${w.p}%.`)]);if(w.p<60)IN.push(['🎯',L(`«${w.v.name}» تحتاج تبسيطًا: صغّر الحد الأدنى أو اربطها بعادة ثابتة.`,`“${w.v.name}” needs simplifying: shrink the minimum or anchor it to a solid habit.`)])}
const imp=HM.filter(z=>z.pp!=null&&z.p-z.pp>=15).sort((p,q)=>(q.p-q.pp)-(p.p-p.pp))[0];if(imp)IN.push(['💪',L(`أكبر تحسّن: «${imp.v.name}» (+${imp.p-imp.pp} نقطة).`,`Biggest improvement: “${imp.v.name}” (+${imp.p-imp.pp} pts).`)]);
if(rs.length)IN.push(['🔎',L(`أكثر سبب للتعثر: «${rs[0][0]}» (${rs[0][1]} مرة). ${SUG[rs[0][0]]||''}`,`Top reason for misses: “${rs[0][0]}” (${rs[0][1]}×).`)]);
if(cE!=null&&Math.abs(cE)>=.3)IN.push(['⚡',cE>0?L('أداؤك يرتفع في الأيام ذات الطاقة الأعلى: ضع العادات الصعبة وقت طاقتك العالية.','Results rise with energy: schedule hard habits at high-energy times.'):L('أداؤك لا يعتمد على ارتفاع الطاقة: نظامك قوي.','Performance does not depend on high energy: your system is robust.')]);
if(cS!=null&&cS>=.3)IN.push(['😴',L('النوم الأفضل يسبق أيامك الأقوى: احمِ موعد نومك.','Better sleep goes with your stronger days: protect your bedtime.')]);
if(!IN.length)IN.push(['💡',L('سجّل بضعة أيام إضافية لتظهر ملاحظات مخصصة.','Log a few more days to unlock personalised insights.')]);
sec(L('🧠 ملخص سريع','🧠 Quick summary'),A1);
const items=IN.map(q=>({ic:q[0],ln:wrap(q[1],27,'600',CW-130)})),h=items.reduce((n,q)=>n+q.ln.length*40+22,30);need(Math.min(h,PH-260));rr(M,y,CW,h,22,'#fff');let yy=y+26;
items.forEach(q=>{T_(q.ic,E?M+42:W-M-42,yy+32,34,C.ink,'600','center');q.ln.forEach((t,i)=>T_(t,E?M+88:W-M-88,yy+34+i*40,27,C.ink,'600'));yy+=q.ln.length*40+22});y+=h+22}

/* ===== مخطط الاتجاه ===== */
const mk=[...new Set(ds.map(d=>d.slice(0,7)))],mp=mk.map(k=>{const z=I.filter(x=>x.d.slice(0,7)===k),t=z.reduce((n,x)=>n+x.tot,0),dn=z.reduce((n,x)=>n+x.done,0);return{k,t,dn,p:t?Math.round(100*dn/t):null,dw:z.filter(x=>x.tot>0).length}});
const wk=chunk(I,7),wkL=wk.map((_,i)=>(E?'W':'أ')+(i+1)),mnm=(k,f)=>fmtD(k+'-01',{month:f});
{const T_t={w:L('📈 الأداء اليومي خلال الأسبوع','📈 Daily performance this week'),m:L('📈 الأداء اليومي خلال الشهر','📈 Daily performance this month'),q:L('📈 الأداء الأسبوعي خلال الربع','📈 Weekly performance this quarter'),y:L('📈 الأداء الشهري خلال السنة','📈 Monthly performance this year')}[kind];
const vals=kind==='w'||kind==='m'?I.map(x=>x.p):kind==='q'?wk.map(pctOf):mp.map(z=>z.p);
const labs=kind==='w'?ds.map(d=>fmtD(d,{weekday:'short'})):kind==='m'?ds.map(d=>+d.slice(8)):kind==='q'?wkL:mk.map(k=>mnm(k,'short'));
sec(T_t,C.blue);need(400);rr(M,y+4,CW,370,24,'#0f1b2d',.05);rr(M,y,CW,370,24,'#fff');
const n=vals.length,bw=(CW-60)/n,base=y+290,top=y+56,av=G.pct;
if(av!=null){const ay=base-(base-top)*av/100;cx.setLineDash([10,8]);cx.strokeStyle='#9aa8ae';cx.lineWidth=2;cx.beginPath();cx.moveTo(M+20,ay);cx.lineTo(W-M-20,ay);cx.stroke();cx.setLineDash([]);T_(L('المتوسط ','Avg ')+av+'%',E?M+26:W-M-26,ay-10,19,C.mut,'700')}
const mxv=Math.max(-1,...vals.map(v=>v==null?-1:v)),stp=Math.ceil(n/15);
vals.forEach((v,i)=>{const x=E?M+30+i*bw:W-M-30-(i+1)*bw,hh=v==null?0:(base-top)*v/100,best=v!=null&&v===mxv;
if(v!=null){const bx=x+bw*.16,bwid=bw*.68,rad=Math.min(12,bwid/3);rr(bx,base-hh,bwid,Math.max(6,hh),rad,colp(v),best?1:.6);if(best){cx.lineWidth=4;cx.strokeStyle=C.ink;cx.beginPath();cx.roundRect?cx.roundRect(bx,base-hh,bwid,Math.max(6,hh),rad):cx.rect(bx,base-hh,bwid,Math.max(6,hh));cx.stroke()}if(n<=14)T_(v+'%',x+bw/2,base-hh-12,n>8?19:22,C.ink,'800','center')}else rr(x+bw*.16,base-5,bw*.68,5,2,'#d5dde0');
if(i%stp===0)T_(labs[i],x+bw/2,base+38,n>14?19:21,C.mut,'700','center',bw*stp)});
y+=396}

/* ===== مصفوفات وتفاصيل حسب نوع التقرير ===== */
const matrix=(t,cols,rows,mode,c0)=>{sec(t,c0);const lw=300,n=cols.length,cw=(CW-lw-20)/n,rh=46,cxp=j=>E?M+lw+20+j*cw:W-M-lw-20-(j+1)*cw,hdr=()=>{cols.forEach((c,j)=>T_(c,cxp(j)+cw/2,y+22,n>12?16:20,C.mut,'700','center',cw));y+=34};need(rh*3+60);hdr();let pgn=pg.length;
rows.forEach(r=>{need(rh+10);if(pg.length!==pgn){pgn=pg.length;hdr()}rr(M,y,CW,rh,12,'#fff');T_((r.v.ic||'🎯')+' '+r.v.name,E?M+14:W-M-14,y+31,22,C.ink,'700',null,lw-20);
r.c.forEach((v,j)=>{const x=cxp(j);if(mode==='pct'){if(v==null)rr(x+3,y+5,cw-6,rh-10,8,'#eef2f3');else{rr(x+3,y+5,cw-6,rh-10,8,colp(v),.25+.75*v/100);if(cw>=60)T_(v+'%',x+cw/2,y+31,18,'#fff','800','center',cw)}}else{if(v==null)rr(x+3,y+5,cw-6,rh-10,8,'#eef2f3');else if(v==='f')rr(x+3,y+5,cw-6,rh-10,8,'#e6ecee');else if(v===1){rr(x+3,y+5,cw-6,rh-10,8,C.ok);if(cw>=40)T_('✓',x+cw/2,y+31,22,'#fff','800','center')}else{rr(x+3,y+5,cw-6,rh-10,8,C.bad,.55);if(cw>=40)T_('✗',x+cw/2,y+31,20,'#fff','800','center')}}});y+=rh+8});y+=14};
const wkRows=()=>HM.map(r=>({v:r.v,c:wk.map((_,i)=>{let s1=0,n1=0;r.arr.slice(i*7,i*7+7).forEach(v=>{if(v!==null){n1++;if(v===1)s1++}});return n1?Math.round(100*s1/n1):null})}));
const monthCards=()=>{sec(L('🗓️ تفاصيل الشهور','🗓️ Month details'),C.blue);mp.forEach(z=>{need(100);rr(M,y+4,CW,84,20,'#0f1b2d',.05);rr(M,y,CW,84,20,'#fff');rr(E?M:W-M-12,y,12,84,6,z.p==null?'#b8c4c9':colp(z.p));T_(mnm(z.k,'long'),E?M+36:W-M-36,y+40,28,C.ink,'800');T_(z.dw?L('متوسط ','avg ')+(z.t/z.dw).toFixed(1)+' '+L('عادة/يوم','/day'):'',E?M+36:W-M-36,y+68,19,C.mut,'600');T_(z.t?z.dn+' / '+z.t:'—',W/2,y+54,36,A1,'800','center');T_(z.p==null?'':z.p+'%',ex+(E?-30:30),y+54,34,z.p==null?C.mut:colp(z.p),'800',oal);y+=98})};
const wdSec=()=>{if(!wdp.some(v=>v!=null))return;sec(L('📅 أيام الأسبوع: أين تقوى وأين تضعف','📅 Weekday strength'),C.vio);DAYS.forEach((n,i)=>{need(92);rr(M,y,CW,76,18,'#fff');T_(n,E?M+28:W-M-28,y+48,28,C.ink,'800');T_(wdp[i]==null?'—':wdp[i]+'%',ex+(E?-28:28),y+48,30,wdp[i]==null?C.mut:colp(wdp[i]),'800',oal);if(wdp[i]!=null)bar(E?M+240:M+200,y+32,CW-440,wdp[i],colp(wdp[i]));T_(WD[i].n?WD[i].d+'/'+WD[i].n:'',W/2+(E?150:-150),y+48,20,C.mut,'600','center');y+=88})};
const calendar=()=>{const hd=rng(wStart(ds[0]),7),cw=CW/7,ch=128,off=Math.round((new Date(ds[0]+'T12:00')-new Date(hd[0]+'T12:00'))/864e5),cxp=c=>E?M+c*cw:W-M-(c+1)*cw,rows=Math.ceil((off+ds.length)/7);
sec(L('🗓️ تقويم الشهر (منفّذ / مجدول)','🗓️ Calendar (done / scheduled)'),C.blue);need(rows*(ch+8)+50);hd.forEach((d,c)=>T_(DAYS[wIdx(d)],cxp(c)+cw/2,y+24,22,C.mut,'700','center',cw-8));y+=40;
I.forEach((x,i)=>{const k=off+i,c=k%7,r=Math.floor(k/7),px=cxp(c),py=y+r*(ch+8);rr(px+3,py,cw-6,ch,16,'#fff');if(x.p!=null)rr(px+3,py,cw-6,ch,16,colp(x.p),.12+.5*x.p/100);T_(+x.d.slice(8),px+cw-20,py+30,22,C.mut,'700','center');T_(x.tot?x.done+'/'+x.tot:'—',px+cw/2,py+88,36,x.tot?C.ink:'#9aa8ae','800','center',cw-12)});y+=rows*(ch+8)+20};
const heat=()=>{sec(L('🔥 خريطة الالتزام (السنة كاملة)','🔥 Consistency heatmap (full year)'),C.warn);need(330);rr(M,y,CW,300,22,'#fff');const st0=wStart(ds[0]),cs2=19,gp=1.5;ds.forEach((d,i)=>{const k=Math.round((new Date(d+'T12:00')-new Date(st0+'T12:00'))/864e5),w=Math.floor(k/7),r=k%7,x=E?M+24+w*(cs2+gp+1):W-M-24-(w+1)*(cs2+gp+1),yy=y+36+r*(cs2+gp+14),p=I[i].p;rr(x,yy,cs2,cs2+12,4,p==null||d>T?'#e6ecee':colp(p),p==null||d>T?1:.25+.75*p/100)});T_(L('الأغمق = التزام أعلى','Darker = higher'),sx===M?M+24:W-M-24,y+282,18,C.mut,'600');y+=330};
safeRun(()=>{
if(kind==='w'){matrix(L('🗺️ خريطة العادات × الأيام','🗺️ Habits × days'),ds.map(d=>fmtD(d,{weekday:'short'})),HM.map(r=>({v:r.v,c:r.arr.map((v,j)=>ds[j]>T?'f':v)})),'st',C.vio)}
else if(kind==='m'){calendar();matrix(L('🗺️ العادات × الأسابيع (نسبة الإنجاز)','🗺️ Habits × weeks (%)'),wkL,wkRows(),'pct',C.vio);wdSec()}
else if(kind==='q'){monthCards();matrix(L('🗺️ العادات × الأسابيع (نسبة الإنجاز)','🗺️ Habits × weeks (%)'),wkL,wkRows(),'pct',C.vio);wdSec()}
else{monthCards();heat();matrix(L('🗺️ العادات × الشهور (نسبة الإنجاز)','🗺️ Habits × months (%)'),mk.map(k=>mnm(k,'short')),HM.map(r=>({v:r.v,c:mk.map(k=>{let s1=0,n1=0;ds.forEach((d,i)=>{if(d.slice(0,7)===k&&r.arr[i]!==null){n1++;if(r.arr[i]===1)s1++}});return n1?Math.round(100*s1/n1):null})})),'pct',C.vio);wdSec()}});

/* ===== أداء كل عادة ===== */
sec(L('🎯 أداء كل عادة (مرتبة بالأولوية)','🎯 Per-habit performance'),C.ok);
if(!HM.length){need(80);T_(L('لا توجد بيانات كافية لهذه الفترة','Not enough data for this period'),sx,y+30,28,C.mut);y+=70}
const PCc=[C.bad,C.warn,C.cy,'#7b8794'];
HM.forEach((r,i)=>{const sc=colp(r.p),d2=r.pp!=null?r.p-r.pp:null,h=140;need(h+16);
rr(M,y+4,CW,h,22,'#0f1b2d',.05);rr(M,y,CW,h,22,'#fff');rr(E?M:W-M-14,y,14,h,7,sc);rr(E?M+26:W-M-26-48,y+24,48,48,24,PCc[r.v.prio]||A1,.16);T_(i+1,E?M+50:W-M-50,y+59,26,PCc[r.v.prio]||A1,'800','center');
T_((r.v.ic||'🎯')+' '+r.v.name,E?M+94:W-M-94,y+48,31,C.ink,'800',null,CW-330);T_(r.p+'%',ex+(E?-30:30),y+56,46,sc,'800',oal);
const bits=[r.s+'/'+r.n+' '+L('يوم','d'),L('أطول تتابع ','best run ')+r.best,r.q!=null?L('جودة ','quality ')+r.q.toFixed(1)+'/10':null,d2!=null?(d2>0?'▲ +':d2<0?'▼ ':'= ')+d2+'%':null,hp(r.v)+' '+L('نقطة','pts')].filter(Boolean).join('  ·  ');
T_(bits,E?M+94:W-M-94,y+90,21,C.mut,'600',null,CW-130);bar(E?M+94:M+30,y+108,CW-124,r.p,sc);y+=h+16});

/* ===== الحالة والإنتاجية ===== */
safeRun(()=>{if(sl.every(v=>v==null)&&en.every(v=>v==null)&&fc.every(v=>v==null)&&!focM&&!tasks)return;sec(L('⚡ الحالة والإنتاجية','⚡ State & productivity'),C.warn);need(190);const f=v=>v==null?'—':(+v).toFixed(1);
kp(L('متوسط النوم (ساعة)','Avg sleep (h)'),f(avg(sl)),C.blue,0);kp(L('متوسط الطاقة /10','Avg energy /10'),f(avg(en)),C.warn,1);kp(L('متوسط التركيز /10','Avg focus /10'),f(avg(fc)),C.vio,2);kp(L('دقائق تركيز · مهام','Focus min · tasks'),focM+' · '+tasks,C.ok,3);y+=176});

/* ===== أسباب التعثر ===== */
safeRun(()=>{if(!rs.length)return;sec(L('🔎 أسباب التعثر','🔎 Why habits were missed'),C.bad);rs.forEach(([k,n])=>{const tip=wrap(SUG[k]||'',22,'600',CW-120),h=82+tip.length*30;need(h+14);rr(M,y,CW,h,20,'#fff');rr(E?M:W-M-12,y,12,h,6,C.bad);T_(k,E?M+36:W-M-36,y+42,28,C.ink,'800',null,CW-420);T_(n+'×',ex+(E?-30:30),y+44,30,C.bad,'800',oal);tip.forEach((t,i)=>T_('💡 '+t,E?M+36:W-M-36,y+76+i*30,22,C.mut,'600'));y+=h+14})});

/* ===== مراجعة الفترة ===== */
safeRun(()=>{const key=kind==='w'?'w'+wStart(a):({m:'month',q:'quarter',y:'year'}[kind])+ds[0],rv=S.rev&&S.rev[key],Q=['ماذا حدث؟','ماذا نجح؟','ماذا فشل ولماذا؟','ما النمط؟','ماذا نغير؟','ماذا نختبر؟'],QE=['What happened?','What worked?','What failed and why?','What is the pattern?','What to change?','What to test?'];
if(rv&&Object.values(rv).some(Boolean)){sec(L('📝 مراجعة الفترة','📝 Period review'),C.vio);Q.forEach((q,i)=>{if(!rv[i])return;const ln=wrap(rv[i],24,'600',CW-70);need(ln.length*34+84);rr(M,y,CW,ln.length*34+70,18,'#fff');rr(E?M:W-M-12,y,12,ln.length*34+70,6,C.vio);T_(E?QE[i]:q,E?M+36:W-M-36,y+38,22,C.vio,'800');ln.forEach((s,k)=>T_(s,E?M+36:W-M-36,y+76+k*34,24,C.ink,'600'));y+=ln.length*34+84})}});

/* ===== تحليل الذكاء الاصطناعي ===== */
safeRun(()=>{if(!AI)return;sec(L('🤖 تحليل الذكاء الاصطناعي','🤖 AI analysis'),C.cy);
const P=[];String(AI).slice(0,7000).split('\n').forEach(r=>{let s=r.replace(/\*\*|__|`/g,'').trim(),m;if(!s||/^[-=_*]{3,}$/.test(s)||/^\|?\s*:?-{2,}/.test(s))return;
if((m=s.match(/^#{1,6}\s*(.+)$/)))P.push({k:'h',t:m[1].trim()});else if((m=s.match(/^[-*•▪]\s+(.+)$/)))P.push({k:'b',t:m[1]});else if((m=s.match(/^(\d+)[.)]\s+(.+)$/)))P.push({k:'n',n:m[1],t:m[2]});else if(s[0]==='|')P.push({k:'p',t:s.split('|').map(x=>x.trim()).filter(Boolean).join(' · ')});else P.push({k:'p',t:s.replace(/^>\s*/,'')})});
let ci=-1;P.forEach(it=>{if(it.k==='h'){ci++;const c=CY[ci%CY.length];need(130);rr(M,y,CW,60,18,c,.14);T_(it.t,sx===M?M+26:W-M-26,y+41,29,c,'800',null,CW-60);y+=76;return}
const c=CY[Math.max(0,ci)%CY.length],ln=wrap(it.t,25,'600',CW-120),h=ln.length*38+30;need(h+12);rr(M,y,CW,h,18,'#fff');rr(E?M:W-M-10,y,10,h,5,c);
if(it.k==='b')rr(E?M+34:W-M-46,y+30,12,12,6,c);else if(it.k==='n')T_(it.n,E?M+40:W-M-40,y+42,24,c,'800','center');
ln.forEach((t,k)=>T_(t,E?M+66:W-M-66,y+42+k*38,25,C.ink,'600'));y+=h+12})});

/* ===== خطة الفترة القادمة ===== */
safeRun(()=>{const weak=HM.filter(r=>r.p<100).sort((p,q)=>p.p-q.p).slice(0,3),strong=byRate[0],plan=[];
if(weak[0])plan.push(L(`ابدأ بإصلاح «${weak[0].v.name}» (${weak[0].p}%): ${weak[0].v.min?'نفّذ النسخة الدنيا «'+weak[0].v.min+'» أولًا.':'صغّر الحد الأدنى واربطها بعادة ثابتة.'}`,`Start by fixing “${weak[0].v.name}” (${weak[0].p}%): ${weak[0].v.min?'do the minimum version “'+weak[0].v.min+'” first.':'shrink the minimum and anchor it to a solid habit.'}`));
if(strong&&HM.length>1&&strong.p>=70)plan.push(L(`استخدم «${strong.v.name}» (${strong.p}%) كمرساة واربط بها عادة أضعف.`,`Use “${strong.v.name}” (${strong.p}%) as an anchor and link a weaker habit to it.`));
if(wdOrd.length>=3&&wdOrd[wdOrd.length-1].p<70)plan.push(L(`أضعف أيامك ${DAYS[wdOrd[wdOrd.length-1].i]} (${wdOrd[wdOrd.length-1].p}%): جهّز نسخة الطوارئ مسبقًا لهذا اليوم.`,`Your weakest weekday is ${DAYS[wdOrd[wdOrd.length-1].i]} (${wdOrd[wdOrd.length-1].p}%): prepare the emergency version in advance.`));
if(rs[0])plan.push(L(`عالج أكثر سبب للتعثر: «${rs[0][0]}». ${SUG[rs[0][0]]||''}`,`Tackle the top reason for misses: “${rs[0][0]}”.`));
plan.push(L(`في نهاية ${NM[4]} راجع الأرقام وسجّل مراجعة قصيرة: ماذا نجح وماذا نغيّر.`,`At the end of ${NM[4]}, review the numbers and write a short review: what worked, what to change.`));
sec(L('🧭 خطة ','🧭 Plan for ')+NM[3],C.pk);
weak.forEach((q,i)=>{need(112);rr(M,y+4,CW,92,20,'#0f1b2d',.05);rr(M,y,CW,92,20,'#fff');rr(E?M:W-M-12,y,12,92,6,C.pk);T_(['🥇','🥈','🥉'][i],E?M+56:W-M-56,y+60,40,C.ink,'600','center');T_((q.v.ic||'🎯')+' '+q.v.name,E?M+104:W-M-104,y+58,29,C.ink,'800',null,CW-420);T_(L('ركّز · ','Focus · ')+q.p+'%',ex+(E?-30:30),y+58,26,C.pk,'800',oal);y+=106});
plan.forEach((p,i)=>{const ln=wrap(p,25,'600',CW-120),h=ln.length*38+30;need(h+12);rr(M,y,CW,h,18,'#fff');rr(E?M:W-M-10,y,10,h,5,C.vio);T_(i+1,E?M+40:W-M-40,y+42,24,C.vio,'800','center');ln.forEach((t,k)=>T_(t,E?M+66:W-M-66,y+42+k*38,25,C.ink,'600'));y+=h+12})});

/* ===== تذييل وحفظ ===== */
pg.forEach((c,i)=>{const k=c.getContext('2d');k.fillStyle='#d9e1ea';k.fillRect(M,PH-82,CW,2);k.fillStyle='#8a9ba3';k.font='600 21px '+F;k.direction='ltr';k.textAlign='left';k.fillText('Habit Mentality · '+NM[1]+' · '+a,M,PH-40);k.textAlign='right';k.fillText((i+1)+' / '+pg.length,W-M,PH-40)});
const js=pg.map(c=>{const b=atob(c.toDataURL('image/jpeg',.92).split(',')[1]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return{d:u,w:c.width,h:c.height}});
const fn='habit-'+NM[2]+'-smart-'+a+'.pdf',data=mkpdf(js);
try{if(dl)await dl.save({filename:fn,data});else{const u=URL.createObjectURL(new Blob([data],{type:'application/pdf'})),l=document.createElement('a');l.href=u;l.download=fn;document.body.appendChild(l);l.click();setTimeout(()=>{l.remove();URL.revokeObjectURL(u)},4000)}
toast(L('✅ تم إنشاء التقرير','✅ Report ready'))}catch(x){if(!x||x.code!=='declined')toast(L('تعذّر التصدير','Export failed'))}}
function safeRun(f){try{f()}catch(e){console.error('period pdf',e)}}

/* التقارير الأسبوعية/الشهرية/الربع سنوية/السنوية تستخدم التصميم الذكي الجديد، واليومي كما هو */
{const _old=window.pdfR;window.pdfR=async function(kind,opt){opt=opt||{};if(!({w:1,m:1,q:1,y:1})[kind])return _old?_old.apply(this,arguments):undefined;
if(window.__perPdf)return;window.__perPdf=1;try{toast(L('جارٍ إعداد التقرير…','Preparing the report…'));await buildPeriod(kind,opt.anchor,opt.ai)}catch(x){console.error('pdfR',x);try{toast(L('تعذّر إنشاء التقرير','Report failed'))}catch(y){}}finally{window.__perPdf=0}}}

/* ---------- ربط الرسم ---------- */
const R=window.render||render;
window.render=render=function(){const r=R.apply(this,arguments);try{inject()}catch(x){}return r};
inject();

/* ---------- تفاصيل اختيارية داخل «تفاصيل ▾» لكل عادة (حتى قبل التسجيل) ---------- */
window.hmPre=function(id,k,v){try{S.pre=S.pre||{};const key=date+'|'+id;(S.pre[key]=S.pre[key]||{})[k]=v;save()}catch(x){}};
const optPanel=id=>{const pre=(S.pre||{})[date+'|'+id]||{},dv={q:7,d:5,e:5},v=k=>pre[k]!=null?pre[k]:dv[k],SRl=(typeof SR!=='undefined'&&Array.isArray(SR))?SR:[];
return '<details class="dai-opt" style="margin-top:8px"><summary class="mut">تفاصيل اختيارية (جودة · صعوبة · طاقة)</summary><div class="g2" style="margin-top:8px">'+
[['q','الجودة'],['d','الصعوبة'],['e','الطاقة']].map(([k,n])=>'<div><label>'+n+': '+v(k)+'/10</label><input type="range" min="1" max="10" value="'+v(k)+'" oninput="this.previousElementSibling.textContent=\''+n+': \'+this.value+\'/10\'" onchange="hmPre(\''+id+'\',\''+k+'\',+this.value)"></div>').join('')+
'<div><label>المدة (دقيقة)</label><input type="number" value="'+e(pre.dur)+'" onchange="hmPre(\''+id+'\',\'dur\',this.value)"></div></div>'+
'<div style="margin-top:8px"><label>لماذا نجحت؟</label><select onchange="hmPre(\''+id+'\',\'sr\',this.value)"><option value="">اختر السبب</option>'+SRl.map(r=>'<option'+(pre.sr===r?' selected':'')+'>'+e(r)+'</option>').join('')+'</select></div></details>'};
let oq=0;
const addOpt=()=>{oq=0;try{if(typeof tab==='undefined'||tab!=='today')return;
document.querySelectorAll('#v .td-card[data-id]').forEach(c=>{const det=c.querySelector('.hm-det');if(!det||det.querySelector('.dai-opt'))return;
if([...det.querySelectorAll('summary')].some(x=>/تفاصيل اختيارية/.test(x.textContent)))return;
const id=c.dataset.id,h=S.habits.find(x=>x.id===id);if(!h)return;const b=ver(h,date),f=b.freq||{},l=lg(date,id)||{};
if(b.kind==='quit'||f.t==='perday'||l.l===-1||l.l>0)return;
const d0=det.querySelector('details.td-dt'),html=optPanel(id);d0?d0.insertAdjacentHTML('afterend',html):det.insertAdjacentHTML('afterbegin',html)})}catch(x){console.error('dai opt',x)}};
const schedOpt=()=>{if(!oq){oq=1;requestAnimationFrame(addOpt)}};
{const vv=document.getElementById('v');if(vv)new MutationObserver(schedOpt).observe(vv,{childList:true,subtree:true});schedOpt()}
/* عند تسجيل العادة كمنفّذة تُطبَّق القيم المحفوظة مسبقًا */
try{const _l0=lvl;lvl=function(id,l){const key=date+'|'+id,pre=(S.pre||{})[key],r=_l0.apply(this,arguments);
try{if(pre&&(lg(date,id)||{}).l>0){const p={};['q','d','e','dur','sr'].forEach(k=>{if(pre[k]!=null&&pre[k]!=='')p[k]=pre[k]});delete S.pre[key];if(Object.keys(p).length){p.qd=0;put(date,id,p)}save();render()}}catch(x){console.error(x)}return r}}catch(x){}
}catch(x){console.error('dai module',x)}})();

