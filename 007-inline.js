/* ---- inline ---- */
const SR=['الحماس','محفز ثابت','بيئة مناسبة','نوم جيد','وقت مناسب','خطة سهلة','التزام بالروتين','دعم الآخرين','مكافأة بعد التنفيذ','هدف واضح','طاقة عالية','حد أدنى بسيط','أخرى'];
let AC;function snd(k){if((S.set||{}).fx===false)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();
const N=k===1?[[523.25,0],[659.25,.12],[783.99,.24],[1046.5,.38]]:k===2?[[659.25,0]]:k===3?[[523.25,0],[659.25,.09],[783.99,.18],[1046.5,.27],[1318.5,.4]]:[[392,0],[311.13,.18]];
N.forEach(([f,t])=>{const o=AC.createOscillator(),g=AC.createGain(),a=AC.currentTime+t;o.type=k===0?'triangle':'sine';o.frequency.value=f;g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(k===0?.1:.16,a+.02);g.gain.exponentialRampToValueAtTime(.001,a+(k===2?.3:.55));o.connect(g);g.connect(AC.destination);o.start(a);o.stop(a+.6)})}catch(x){}}
const TTL=[['مبتدئ 🌱',0],['متحمس ⚡',100],['ملتزم 💪',300],['منضبط 🎯',700],['محترف 🥈',1500],['خبير 🥇',3000],['بطل 🏆',6000],['أسطورة 👑',12000]];
const MD=[['🔥','أسبوع متواصل','s',7],['🔥','شهر متواصل','s',30],['🔥','100 يوم متواصل','s',100],['🔥','سنة متواصلة','s',365],['✅','10 تنفيذات','c',10],['✅','100 تنفيذ','c',100],['✅','500 تنفيذ','c',500],['✅','1000 تنفيذ','c',1000],['🛡️','أول درع','h',1],['🛡️','10 دروع','h',10],['🛡️','50 درعًا','h',50],['🌟','يوم مثالي','p',1],['🌟','7 أيام مثالية','p',7],['🌟','30 يومًا مثاليًا','p',30]];
const SL={d:'يوم مثالي',w:'هدف أسبوعي',m:'هدف شهري',q:'هدف ربع سنوي',y:'هدف سنوي'};
function allDs(){let m=T;S.habits.forEach(h=>{if(h.created<m)m=h.created});Object.keys(S.days).forEach(k=>{if(k<m)m=k});const n=Math.round((new Date(T+'T12:00')-new Date(m+'T12:00'))/864e5)+1;return rng(m,Math.min(n,1500))}
function cur(h){let c=0,d=T,g=0;while(d>=h.created&&g++<4000){const s=st(h,d);if(s===1)c++;else if(s===0&&!(S.frz&&S.frz[d]))break;d=addD(d,-1)}return c}
function tkS(){const ks=Object.keys(S.days).filter(k=>(S.days[k].tasks||[]).length).sort();let m=0,c=0,cu=0;ks.forEach(k=>{if(S.days[k].tasks.every(t=>t.d)){c++;m=Math.max(m,c)}else c=0});for(let i=ks.length-1;i>=0;i--){if(S.days[ks[i]].tasks.every(t=>t.d))cu++;else if(ks[i]!==T)break}return{c:cu,m}}
function shields(){const o=[],bx=(a,b)=>rng(iso(a),Math.round((b-a)/864e5)+1);
S.habits.forEach(h0=>{const h=ver(h0,T),f=h.freq||{t:'daily'},wt=h.gw>0?h.gw:f.t==='week'?f.n:f.t==='days'?(f.days||[]).length:f.t==='month'?0:7,mt=h.gm>0?h.gm:f.t==='month'?f.n:0,P=(t,d,c)=>o.push({k:h0.id+'|'+t+'|'+d,t,h,d,c});
if(wt>0)for(let a=wStart(h0.created);a<=T;a=addD(a,7))if(cnt(h0,rng(a,7))>=wt)P('w',a,wt);
for(let a=new Date(new Date(h0.created+'T12:00').getFullYear(),0,1);iso(a)<=T;a=new Date(a.getFullYear(),a.getMonth()+1,1)){const mo=a.getMonth(),fy=a.getFullYear(),d=iso(a);
if(mt>0&&cnt(h0,bx(a,new Date(fy,mo+1,0)))>=mt)P('m',d,mt);
if(h.gq>0&&mo%3===0&&cnt(h0,bx(a,new Date(fy,mo+3,0)))>=h.gq)P('q',d,h.gq);
if(h.gy>0&&mo===0&&cnt(h0,bx(a,new Date(fy,11,31)))>=h.gy)P('y',d,h.gy)}});
allDs().forEach(d=>{const ap=S.habits.filter(h=>{const v=ver(h,d),f=v.freq||{};return d>=h.created&&f.t!=='week'&&f.t!=='month'&&(f.t!=='days'||(f.days||[]).includes(wIdx(d)))});if(ap.length&&ap.every(h=>(lg(d,h.id)||{}).l>0))o.push({k:'all|d|'+d,t:'d',d,c:ap.length})});
return o}
function chkAch(){try{const sh=shields(),pp=pts(allDs())[0],ti=TTL.reduce((a,t,i)=>pp>=t[1]?i:a,0);S.sh=S.sh||{};let nw=0;sh.forEach(x=>{if(!S.sh[x.k]){S.sh[x.k]=1;nw++}});
if(!S.shI){S.shI=1;S.ti=ti;save();return}
if(ti>S.ti){S.ti=ti;save();toast((window.hmTitleToast&&hmTitleToast(ti))||('👑 لقب جديد: '+TTL[ti][0]));snd(3);return}
if(nw){save();toast('🛡️ إنجاز جديد! '+nw+(nw>1?' دروع':' درع'));snd(3)}}catch(x){}}
function vAch(){const all=allDs(),pp=pts(all)[0],ti=TTL.reduce((a,t,i)=>pp>=t[1]?i:a,0),nx=TTL[ti+1],sh=shields().sort((a,b)=>a.d<b.d?1:-1),by=t=>sh.filter(x=>x.t===t).length;
const ct=S.habits.reduce((n,h)=>n+cnt(h,all),0)+all.reduce((n,d)=>n+((S.days[d]||{}).tasks||[]).filter(t=>t.d).length,0),sk=S.habits.map(h=>({h:ver(h,T),c:cur(h),m:streak(h)})).sort((a,b)=>b.c-a.c),tk=tkS();
const V={s:Math.max(0,tk.m,...sk.map(x=>x.m)),c:ct,h:sh.filter(x=>x.t!=='d').length,p:by('d')};
let h=`<div class="hero"><div style="opacity:.85;font-size:.85rem">لقبك الحالي</div><div style="font-size:1.6rem;font-weight:800;margin:4px 0">${TTL[ti][0]}</div><div>${(window.hmPtsLine&&hmPtsLine(pp,nx,ti))||`${pp} نقطة إجمالًا${nx?` · باقي ${nx[1]-pp} للقب «${nx[0]}»`:''}`}</div><div class="bar" style="margin-top:8px"><i style="width:${nx?Math.min(100,100*(pp-TTL[ti][1])/(nx[1]-TTL[ti][1])):100}%"></i></div></div>`;
h+=`<div class="g2">${tile('أيام مثالية',by('d'))}${tile('دروع أسبوعية',by('w'))}${tile('دروع شهرية',by('m'))}${tile('ربع / سنوية',by('q')+by('y'))}</div>`;
h+=`<h2>الأوسمة</h2><div class="mg">${MD.map(([i,n,k,v])=>`<div class="md ${V[k]>=v?'':'lk'}"><b>${i}</b>${n}</div>`).join('')}</div>`;
h+=`<h2>السلاسل 🔥</h2>`+(sk.length?sk.map(x=>`<div class="card p${x.h.prio}"><div class="row sp" style="flex-wrap:nowrap"><div class="row" style="flex-wrap:nowrap"><div class="ic">${x.h.ic||'🎯'}</div><b>${e(x.h.name)}</b></div><div style="text-align:end"><b>🔥 ${x.c}</b><div class="mut">الأطول ${x.m}</div></div></div></div>`).join(''):'<div class="card mut">أضف عادات لتبدأ سلاسلك.</div>')+`<div class="card p2"><div class="row sp"><b>📌 المهام</b><div style="text-align:end"><b>🔥 ${tk.c}</b><div class="mut">الأطول ${tk.m} (أيام اكتملت فيها كل المهام)</div></div></div></div>`;
h+=`<h2>الدروع 🛡️ (${sh.length})</h2>`+(sh.length?sh.slice(0,30).map(x=>`<div class="card p1"><div class="row" style="flex-wrap:nowrap"><div class="ic">🛡️</div><div><b>${x.h?(x.h.ic||'')+' '+e(x.h.name):'كل عادات اليوم'}</b><div class="mut">${(window.hmShLine&&hmShLine(x,fd))||`${SL[x.t]} · ${x.c}${x.t==='d'?' عادات':' مرات'} · ${fd(x.d)}`}</div></div></div></div>`).join(''):'<div class="card mut">أكمل هدفًا يوميًا أو أسبوعيًا أو شهريًا لتحصل على أول درع. حدّد الأهداف من إعداد العادة.</div>');
return h}
function render(){$('#v').innerHTML={today:vTodayN,week:vAn,habits:vHabits,exps:vExps,coach:vCoach,set:vSet,ach:vAch}[tab]();document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.t===tab));$('#ttl').textContent=(S.set&&S.set.name)?'🎯 أهلاً '+S.set.name:'🎯 نظام الانضباط الشخصي';chkAch()}
render();
