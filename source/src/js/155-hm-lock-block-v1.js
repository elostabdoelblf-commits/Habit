
(function(){
try{
if(window.__hmLB)return;window.__hmLB=1;
const LK='hm_lock_v1',LF='hm_lock_f';
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const lsG=k=>{try{return localStorage.getItem(k)}catch(x){return null}},lsS=(k,v)=>{try{localStorage.setItem(k,v)}catch(x){}},lsD=k=>{try{localStorage.removeItem(k)}catch(x){}};
const nat=()=>{try{const C=window.Capacitor;return!!(C&&C.isNativePlatform&&C.isNativePlatform())}catch(x){return false}};
let _b;const BP=()=>{if(_b!==undefined)return _b;try{const C=window.Capacitor;_b=(C.Plugins&&C.Plugins.HabitBlock)||C.registerPlugin('HabitBlock')}catch(x){_b=null}return _b};
const B=(n,a)=>{const p=BP();if(!p||typeof p[n]!=='function')return Promise.reject(new Error('HabitBlock غير متاح'));return p[n](a||{})};
const cfg=()=>{try{return JSON.parse(lsG(LK)||'null')}catch(x){return null}};
const T_NAME={p4:'رقم سري من 4 أرقام',p6:'رقم سري من 6 أرقام',pat:'رسم نمط'};
const rnd=()=>{try{const a=new Uint8Array(12);crypto.getRandomValues(a);return Array.from(a).map(b=>b.toString(16).padStart(2,'0')).join('')}catch(x){return String(Math.random()).slice(2)+Date.now()}};
async function hsh(code,salt,v){const s=salt+':'+code;if(v===2){try{const e=new TextEncoder(),k=await crypto.subtle.importKey('raw',e.encode(code),'PBKDF2',false,['deriveBits']),b=await crypto.subtle.deriveBits({name:'PBKDF2',salt:e.encode(salt),iterations:210000,hash:'SHA-256'},k,256);return 'p2'+Array.from(new Uint8Array(b)).map(x=>x.toString(16).padStart(2,'0')).join('')}catch(x){}}try{if(window.crypto&&crypto.subtle){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return Array.from(new Uint8Array(b)).map(x=>x.toString(16).padStart(2,'0')).join('')}}catch(x){}let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))>>>0;return'f'+h.toString(16)}

/* ---------- تنسيق ---------- */
const st=document.createElement('style');st.id='hm-lock-css';st.textContent=`
#hmLock,.hmLkM{--hmA:var(--ac,#19b8a6);--hmBad:#ef4444;--hmOk:#22c55e;position:fixed;inset:0;display:flex;flex-direction:column;align-items:center;color:var(--ink,#e8eefc);direction:rtl;box-sizing:border-box;font-family:inherit;text-align:center;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}
#hmLock{z-index:2147483600;justify-content:space-between;overflow-y:auto;padding:calc(env(safe-area-inset-top,0px) + 7vh) 24px calc(env(safe-area-inset-bottom,0px) + 22px);background:radial-gradient(120% 55% at 50% -5%,color-mix(in srgb,var(--hmA) 22%,transparent),transparent 70%),radial-gradient(90% 40% at 50% 110%,color-mix(in srgb,var(--hmA) 10%,transparent),transparent 70%),var(--bg,#0b1220);animation:hmLkIn .35s ease both}
#hmLock.out{animation:hmLkOut .22s ease forwards;pointer-events:none}
@keyframes hmLkIn{from{opacity:0}to{opacity:1}}
@keyframes hmLkOut{to{opacity:0;transform:scale(1.03)}}
.hmLkHead{display:flex;flex-direction:column;align-items:center;gap:8px;flex:none}
.hmLkLogo{width:76px;height:76px;border-radius:26px;display:grid;place-items:center;color:#fff;background:linear-gradient(145deg,var(--hmA),color-mix(in srgb,var(--hmA) 55%,#000));box-shadow:0 10px 30px color-mix(in srgb,var(--hmA) 40%,transparent),inset 0 1px 0 #ffffff40;margin-bottom:6px}
.hmLkName{font-size:1.2rem;font-weight:800;letter-spacing:.18em;direction:ltr}
.hmLkSub{color:var(--mut,#8da0c0);font-size:.92rem}
.hmLkMid{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;width:100%;min-height:0;padding:14px 0}
.hmLkFoot{flex:none;min-height:44px;display:flex;align-items:center;justify-content:center}
.hmLkPad{display:flex;flex-direction:column;align-items:center;width:100%;transition:opacity .2s}
.hmLkPad.dis{opacity:.35;pointer-events:none}
.hmLkPad.shake .hmLkD,.hmLkPad.shake .hmLkP{animation:hmLkSh .45s}
@keyframes hmLkSh{0%,100%{transform:translateX(0)}20%{transform:translateX(-9px)}40%{transform:translateX(9px)}60%{transform:translateX(-6px)}80%{transform:translateX(6px)}}
.hmLkT{font-size:1.25rem;font-weight:800;margin:6px 0}
.hmLkS{color:var(--mut,#8da0c0);min-height:1.6em;margin:10px 0 2px;font-size:.9rem;line-height:1.6;transition:color .2s}
.hmLkS.bad{color:var(--hmBad);font-weight:600}
.hmLkD{display:flex;gap:16px;justify-content:center;margin:6px 0 26px;direction:ltr;height:16px}
.hmLkD i{width:14px;height:14px;border-radius:50%;border:2px solid color-mix(in srgb,var(--hmA) 70%,transparent);display:block;transition:transform .15s,background .15s,border-color .2s}
.hmLkD i.on{background:var(--hmA);border-color:var(--hmA);transform:scale(1.18)}
.err .hmLkD i{border-color:var(--hmBad)}.err .hmLkD i.on{background:var(--hmBad)}
.hmLkK{display:grid;grid-template-columns:repeat(3,1fr);gap:clamp(10px,2vh,16px) clamp(14px,5vw,24px);direction:ltr;width:min(300px,100%);margin:0 auto}
.hmLkK button{aspect-ratio:1;max-height:76px;width:100%;border-radius:50%;border:1px solid color-mix(in srgb,var(--ink,#fff) 10%,transparent);background:color-mix(in srgb,var(--ink,#fff) 6%,transparent);color:var(--ink,#e8eefc);font:inherit;font-size:1.65rem;font-weight:600;display:grid;place-items:center;padding:0;transition:transform .12s,background .12s;cursor:pointer}
.hmLkK button:active{background:color-mix(in srgb,var(--hmA) 35%,transparent);transform:scale(.92)}
.hmLkK button.ghost{background:none;border-color:transparent}
.hmLkK button svg{width:26px;height:26px}
.hmLkP{width:min(300px,78vw);height:min(300px,78vw);touch-action:none;margin:0 auto;display:block}
.hmLkP .pl{fill:none;stroke:var(--hmA);stroke-width:5;stroke-linecap:round;stroke-linejoin:round;opacity:.7}
.hmLkP .rg{fill:transparent;stroke:color-mix(in srgb,var(--ink,#fff) 18%,transparent);stroke-width:2;transition:all .15s}
.hmLkP .dt{fill:color-mix(in srgb,var(--ink,#fff) 45%,transparent);transition:all .15s}
.hmLkP .on .rg{stroke:var(--hmA);fill:color-mix(in srgb,var(--hmA) 18%,transparent)}
.hmLkP .on .dt{fill:var(--hmA)}
.err .hmLkP .pl{stroke:var(--hmBad)}.err .hmLkP .on .rg{stroke:var(--hmBad);fill:color-mix(in srgb,var(--hmBad) 18%,transparent)}.err .hmLkP .on .dt{fill:var(--hmBad)}
.hmLkAtt{display:flex;gap:6px;justify-content:center;margin-top:8px;direction:ltr;opacity:0;transition:opacity .25s}
.hmLkAtt.show{opacity:1}
.hmLkAtt i{width:22px;height:4px;border-radius:3px;background:color-mix(in srgb,var(--ink,#fff) 15%,transparent)}
.hmLkAtt i.on{background:var(--hmBad)}
.hmLkL{background:none;border:0;color:var(--mut,#8da0c0);font:inherit;font-size:.92rem;padding:10px 16px;border-radius:12px;cursor:pointer}
.hmLkL:active{background:color-mix(in srgb,var(--ink,#fff) 8%,transparent)}
.hmLkSheetBg{position:absolute;inset:0;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center;animation:hmLkIn .2s both}
.hmLkSheet{width:min(440px,100%);background:var(--card,#141c2e);border:1px solid var(--ln,#26324a);border-radius:26px 26px 0 0;padding:22px 20px calc(env(safe-area-inset-bottom,0px) + 20px);box-sizing:border-box;animation:hmLkUp .25s ease both}
@keyframes hmLkUp{from{transform:translateY(40px);opacity:0}to{transform:none;opacity:1}}
.hmLkSheet h3{margin:0 0 8px;font-size:1.1rem}
.hmLkSheet p{margin:0 0 16px;color:var(--mut,#8da0c0);font-size:.9rem;line-height:1.8}
.hmLkSheet .hmLkB{display:block;width:100%;margin:8px 0 0;padding:13px}
.hmLkB.dng{background:color-mix(in srgb,var(--hmBad) 16%,transparent);border-color:color-mix(in srgb,var(--hmBad) 50%,transparent);color:var(--hmBad)}
.hmLkM{z-index:2147483000;justify-content:center;padding:24px;background:rgba(5,8,16,.9);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
.hmLkC{width:min(360px,100%);background:var(--card,#141c2e);border:1px solid var(--ln,#26324a);border-radius:28px;padding:24px 18px 18px;max-height:92vh;overflow:auto;box-sizing:border-box;box-shadow:0 20px 60px #0008}
.hmLkC .hmLkK{width:min(270px,100%)}
.hmLkC .hmLkK button{font-size:1.45rem}
.hmLkB{border-radius:14px;border:1px solid var(--ln,#26324a);background:var(--card,#141c2e);color:var(--ink,#e8eefc);padding:10px 14px;font:inherit;margin:4px;cursor:pointer}
.hmLkB.pri{background:var(--ac,#19b8a6);color:#fff;border-color:transparent}
.hmLkApp{display:flex;align-items:center;gap:10px;padding:8px 6px;border-bottom:1px solid var(--ln,#26324a);text-align:right}
.hmLkApp img{width:36px;height:36px;border-radius:9px}
.hmLkApp span{flex:1}
.hmLkIn{width:100%;box-sizing:border-box;margin:6px 0;padding:10px;border-radius:12px;border:1px solid var(--ln,#26324a);background:var(--bg,#0b1220);color:var(--ink,#e8eefc);font:inherit}
@media (max-height:640px){#hmLock{padding-top:calc(env(safe-area-inset-top,0px) + 3vh)}.hmLkLogo{width:56px;height:56px;border-radius:19px}.hmLkK button{max-height:58px}.hmLkP{width:230px;height:230px}}
@media (prefers-reduced-motion:reduce){#hmLock,#hmLock *,.hmLkM *{animation:none!important;transition:none!important}}
`;document.head.appendChild(st);

const LOGO='<svg viewBox="0 0 48 48" width="36" height="36" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="10" y="21" width="28" height="20" rx="6"/><path d="M16 21v-5a8 8 0 0 1 16 0v5"/><circle cx="24" cy="30" r="2.6" fill="currentColor" stroke="none"/><path d="M24 32.5v3.5"/></svg>';
const BKS='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 5H9l-6 7 6 7h12a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1z"/><path d="M17 9.5l-5 5M12 9.5l5 5"/></svg>';
const vib=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(x){}};

/* ---------- لوحة إدخال: أرقام أو نمط ---------- */
function pad(type,onDone){
const n=type==='p6'?6:4,root=document.createElement('div');root.className='hmLkPad';let buf='',busy=false,draw=null,tm=0;
const msg=document.createElement('div');msg.className='hmLkS';
const api={el:root,
msg:(t,bad)=>{msg.textContent=t||'';msg.classList.toggle('bad',!!bad)},
err:t=>{api.msg(t,true);root.classList.remove('shake');void root.offsetWidth;root.classList.add('err','shake');vib([60,40,60]);clearTimeout(tm);tm=setTimeout(()=>{root.classList.remove('err','shake');api.clear()},700)},
disable:v=>root.classList.toggle('dis',!!v),
clear:()=>{buf='';draw&&draw()}};
const locked=()=>busy||root.classList.contains('err');
if(type==='pat'){
const NS='http://www.w3.org/2000/svg';
root.innerHTML='<svg class="hmLkP" viewBox="0 0 300 300"><polyline class="pl" points=""/></svg>';
const svg=root.firstChild,pl=svg.firstChild,pts=[],gs=[];
for(let i=0;i<9;i++)pts.push([50+(i%3)*100,50+Math.floor(i/3)*100]);
pts.forEach(p=>{const g=document.createElementNS(NS,'g');const r=document.createElementNS(NS,'circle'),d=document.createElementNS(NS,'circle');
r.setAttribute('class','rg');r.setAttribute('cx',p[0]);r.setAttribute('cy',p[1]);r.setAttribute('r',30);
d.setAttribute('class','dt');d.setAttribute('cx',p[0]);d.setAttribute('cy',p[1]);d.setAttribute('r',9);
g.appendChild(r);g.appendChild(d);svg.appendChild(g);gs.push(g)});
let seq=[],down=false,cur=null;
const upd=()=>{pl.setAttribute('points',seq.map(i=>pts[i].join(',')).concat(cur&&down?[cur.join(',')]:[]).join(' '));gs.forEach((g,i)=>g.classList.toggle('on',seq.indexOf(i)>=0))};
const loc=ev=>{const r=svg.getBoundingClientRect(),k=300/r.width;return[(ev.clientX-r.left)*k,(ev.clientY-r.top)*k]};
const hit=p=>{for(let i=0;i<9;i++){if(Math.hypot(p[0]-pts[i][0],p[1]-pts[i][1])<38)return i}return-1};
const mv=ev=>{if(!down||locked())return;const p=loc(ev);cur=p;const i=hit(p);if(i>=0&&seq.indexOf(i)<0){seq.push(i);vib(8)}upd()};
svg.addEventListener('pointerdown',ev=>{if(locked())return;down=true;seq=[];api.msg('');try{svg.setPointerCapture(ev.pointerId)}catch(x){}mv(ev);ev.preventDefault()});
svg.addEventListener('pointermove',mv);
const end=async()=>{if(!down)return;down=false;cur=null;upd();if(!seq.length)return;
if(seq.length<4){api.err('اربط 4 نقاط على الأقل');return}
busy=true;const code=seq.join('');try{await onDone(code)}catch(x){}busy=false;
if(!root.classList.contains('err')){seq=[];upd()}};
svg.addEventListener('pointerup',end);svg.addEventListener('pointercancel',end);
api.clear=()=>{seq=[];upd()};
}else{
root.innerHTML='<div class="hmLkD"></div><div class="hmLkK"></div>';
const dots=root.firstChild,kp=root.lastChild;
draw=()=>{dots.innerHTML=Array.from({length:n},(_,i)=>'<i class="'+(i<buf.length?'on':'')+'"></i>').join('')};
['1','2','3','4','5','6','7','8','9','','0','⌫'].forEach(k=>{const b=document.createElement('button');b.type='button';
if(!k){b.className='ghost';b.style.visibility='hidden';b.tabIndex=-1}
else{if(k==='⌫'){b.className='ghost';b.innerHTML=BKS;b.setAttribute('aria-label','حذف')}else b.textContent=k;
b.onclick=async()=>{if(locked())return;vib(6);if(k==='⌫'){buf=buf.slice(0,-1);draw();return}if(buf.length>=n)return;buf+=k;draw();
if(buf.length===n){busy=true;const c=buf;try{await onDone(c)}catch(x){}busy=false;if(!root.classList.contains('err')){buf='';draw()}}}}
kp.appendChild(b)});
draw();
}
root.appendChild(msg);return api}

/* ---------- التحقق مع تأخير بعد المحاولات الخاطئة ---------- */
const fl=()=>{try{return JSON.parse(lsG(LF)||'{}')}catch(x){return{}}};
async function check(code,c){
const f=fl(),now=Date.now();
if(f.u&&f.u>now)return{ok:false,locked:true,n:f.n||0};
const h=await hsh(c.t+code,c.s,c.v);
if(h===c.h){lsD(LF);if(c.v!==2){try{const h2=await hsh(c.t+code,c.s,2);if(h2&&h2.indexOf('p2')===0){c.h=h2;c.v=2;lsS(LK,JSON.stringify(c))}}catch(x){}}return{ok:true}}
const n=(f.n||0)+1,o={n:n};if(n>=5)o.u=now+Math.min(900000,30000*Math.pow(2,n-5));
lsS(LF,JSON.stringify(o));
return n>=5?{ok:false,locked:true,n:n}:{ok:false,n:n,msg:'رمز خاطئ · المحاولة '+n+' من 5'}}
const lkMsg=u=>{const s=Math.max(0,Math.ceil((u-Date.now())/1000)),m=Math.floor(s/60),r=s%60;return 'محاولات كتير — جرّب بعد '+m+':'+String(r).padStart(2,'0')};

/* ---------- شاشة القفل ---------- */
let lockEl=null,hiddenAt=0;
function unlock(){const d=lockEl;lockEl=null;document.documentElement.removeAttribute('hm-locked');if(d){clearInterval(d._iv);d.classList.add('out');setTimeout(()=>d.remove(),230)}}
function showLock(){
const c=cfg();if(!c||lockEl)return;
document.documentElement.setAttribute('hm-locked','1');
setTimeout(function(){try{window.hmBioTry&&window.hmBioTry()}catch(e){}},350);
const d=document.createElement('div');d.id='hmLock';
d.innerHTML='<div class="hmLkHead"><div class="hmLkLogo">'+LOGO+'</div><div class="hmLkName">HABIT MENTALITY</div><div class="hmLkSub"></div></div><div class="hmLkMid"></div><div class="hmLkFoot"></div>';
d.querySelector('.hmLkSub').textContent=c.t==='pat'?'ارسم النمط لفتح التطبيق':'أدخل الرمز السري للمتابعة';
const att=document.createElement('div');att.className='hmLkAtt';att.innerHTML='<i></i><i></i><i></i><i></i><i></i>';
const setAtt=n=>{att.classList.toggle('show',n>0);[...att.children].forEach((x,i)=>x.classList.toggle('on',i<n))};
const p=pad(c.t,async code=>{const r=await check(code,c);
if(r.ok){vib(20);unlock();return}
setAtt(r.n||0);
if(r.locked){p.err('');startTick()}else p.err(r.msg)});
const tick=()=>{const f=fl();if(f.u&&f.u>Date.now()){p.disable(true);p.msg(lkMsg(f.u),true)}else{clearInterval(d._iv);d._iv=0;p.disable(false);p.msg('');setAtt(Math.min(4,(fl().n||0)>=5?0:(fl().n||0)))}};
const startTick=()=>{clearInterval(d._iv);d._iv=setInterval(tick,1000);setTimeout(tick,0)};
const mid=d.querySelector('.hmLkMid');mid.appendChild(p.el);mid.appendChild(att);
const f0=fl();setAtt(f0.u&&f0.u>Date.now()?5:(f0.n||0));if(f0.u&&f0.u>Date.now())startTick();
const fg=document.createElement('button');fg.className='hmLkL';fg.textContent='نسيت الرمز؟';
fg.onclick=()=>{
const bg=document.createElement('div');bg.className='hmLkSheetBg';
bg.innerHTML='<div class="hmLkSheet"><h3>نسيت الرمز؟</h3><p>مفيش طريقة لاسترجاع الرمز. الحل الوحيد مسح بيانات التطبيق وإعادة الضبط، وهتفقد أي بيانات ملهاش نسخة احتياطية.</p><button class="hmLkB dng" id="hmRs">مسح البيانات وإعادة الضبط</button><button class="hmLkB" id="hmCn">رجوع</button></div>';
const rb=bg.querySelector('#hmRs');let armed=false;
rb.onclick=()=>{if(!armed){armed=true;rb.textContent='⚠️ اضغط مرة تانية للتأكيد النهائي';return}try{localStorage.clear()}catch(x){}try{sessionStorage.clear()}catch(x){}location.reload()};
bg.querySelector('#hmCn').onclick=()=>bg.remove();
bg.addEventListener('click',e=>{if(e.target===bg)bg.remove()});
d.appendChild(bg)};
d.querySelector('.hmLkFoot').appendChild(fg);
document.body.appendChild(d);lockEl=d}
document.addEventListener('visibilitychange',()=>{
const c=cfg();
if(document.hidden){hiddenAt=Date.now();if(c&&c.g===0&&!lockEl)showLock()}
else{if(c&&!lockEl&&hiddenAt&&Date.now()-hiddenAt>=(c.g==null?30:c.g)*1000)showLock();hiddenAt=0}});

/* ---------- نوافذ الإعداد ---------- */
function modal(inner){const m=document.createElement('div');m.className='hmLkM';const c=document.createElement('div');c.className='hmLkC';c.appendChild(inner);m.appendChild(c);document.body.appendChild(m);return m}
function ask(type,title,sub,cb){
const w=document.createElement('div');w.innerHTML='<div class="hmLkT"></div><div class="hmLkS"></div>';
w.firstChild.textContent=title;w.lastChild.textContent=sub;
let m;const p=pad(type,async code=>{await cb(code,p,()=>m.remove())});w.appendChild(p.el);
const x=document.createElement('button');x.className='hmLkL';x.textContent='إلغاء';x.onclick=()=>m.remove();w.appendChild(x);
m=modal(w);return m}
function verifyThen(fn){const c=cfg();if(!c){fn();return}
ask(c.t,'تأكيد هويتك',c.t==='pat'?'ارسم النمط الحالي':'أدخل الرمز الحالي',async(code,p,close)=>{const r=await check(code,c);if(r.ok){close();fn()}else p.err(r.msg||(r.locked?lkMsg((fl().u)||0):''))})}
window.hmLkSetup=function(t){
ask(t,'رمز جديد',t==='pat'?'ارسم نمطًا (4 نقاط على الأقل)':'أدخل '+(t==='p6'?'6':'4')+' أرقام',(c1,p1,close1)=>{
close1();
ask(t,'تأكيد الرمز',t==='pat'?'ارسم نفس النمط مرة تانية':'أعد إدخال نفس الرمز',async(c2,p2,close2)=>{
if(c2!==c1){p2.err('غير متطابق — جرّب من جديد');return}
const salt=rnd(),h=await hsh(t+c2,salt,2);
lsS(LK,JSON.stringify({t:t,s:salt,h:h,g:30,v:h.indexOf('p2')===0?2:undefined}));lsD(LF);close2();
try{toast('🔐 تم تفعيل القفل')}catch(x){}try{render()}catch(x){}})})};
window.hmLkChg=t=>verifyThen(()=>window.hmLkSetup(t));
window.hmLkOff=()=>verifyThen(()=>{lsD(LK);lsD(LF);try{toast('تم إيقاف القفل')}catch(x){}try{render()}catch(x){}});
window.hmLkGrace=v=>{const c=cfg();if(!c)return;c.g=+v;lsS(LK,JSON.stringify(c))};

function lockUI(){
const c=cfg(),NM={p4:'4 أرقام',p6:'6 أرقام',pat:'نمط'};
const bs=(pre,fn)=>['p4','p6','pat'].map(t=>'<button class="hmLkB" data-hm-click="'+fn+'(\''+t+'\')">'+pre+NM[t]+'</button>').join('');
const gr=c?(c.g==null?30:c.g):30;
return '<h2>🔐 قفل التطبيق</h2><div class="card"><div class="mut">'+(c?'القفل مفعّل — '+T_NAME[c.t]:'اقفل التطبيق برقم سري أو نمط، وهيتطلب كل ما تفتحه.')+'</div>'
+(c?'<div style="margin-top:8px">'+bs('تغيير إلى ','hmLkChg')+'</div>'+(window.__hmBioAvail?'<div class="row" style="margin-top:8px"><span>👆 فتح بالبصمة</span><button class="hmLkB" data-hm-click="hmBioToggle()">'+(window.hmBioOn&&hmBioOn()?'إيقاف':'تفعيل')+'</button></div>':'')+'<div class="row" style="margin-top:8px"><span>إعادة القفل بعد الخروج</span><select data-hm-change="hmLkGrace(this.value)">'+[[0,'فورًا'],[30,'30 ثانية'],[60,'دقيقة'],[300,'5 دقائق']].map(o=>'<option value="'+o[0]+'"'+(gr===o[0]?' selected':'')+'>'+o[1]+'</option>').join('')+'</select></div><div style="margin-top:8px"><button class="hmLkB" data-hm-click="hmLkOff()">إيقاف القفل</button></div>'
:'<div style="margin-top:8px">'+bs('','hmLkSetup')+'</div>')
+'<div class="mut" style="margin-top:8px">⚠️ لو نسيت الرمز الحل الوحيد مسح بيانات التطبيق، فخد نسخة احتياطية بشكل دوري.</div></div>'}

/* ---------- قفل تطبيقات الموبايل لحد ما تنفّذ ---------- */
const set=()=>S.set||{};
function calc(){
const s=set(),t0=iso(new Date());let rem=[];
try{const pick=s.blm==='pick'?new Set(s.blh||[]):null;
H().forEach(h=>{try{if(h.ar||t0<h.created)return;if(dayCls(h,t0)!=='pend')return;if(pick&&!pick.has(h.id))return;const v=ver(h,t0);rem.push(((v.ic||'')+' '+v.name).trim())}catch(x){}})}catch(x){}
return{enabled:!!s.blk&&(s.blp||[]).length>0,pkgs:s.blp||[],locked:rem.length>0,date:t0,from:s.blf||'',remaining:rem.slice(0,8),total:rem.length}}
let tb=null;
const sqB=()=>{clearTimeout(tb);tb=setTimeout(syncB,1000)};
async function syncB(){if(!nat())return;try{const k=calc();await B('sync',{enabled:k.enabled,locked:k.locked,date:k.date,from:k.from,pkgs:k.pkgs,remaining:k.remaining,total:k.total,allowPass:!!set().blx})}catch(x){}}
window.hmBlkSet=(k,v)=>{S.set=S.set||{};S.set[k]=v;save();sqB();try{render()}catch(x){}};
async function goTo(){if(!nat())return;try{const r=await B('consumeGoto');if(r&&r.go){tab='today';date=iso(new Date());try{render()}catch(x){}try{scrollTo(0,0)}catch(x){}}}catch(x){}}
const _q2=window.__wgq;window.__wgq=function(){try{_q2&&_q2.apply(this,arguments)}catch(x){}sqB()};
document.addEventListener('visibilitychange',()=>{if(!document.hidden){sqB();goTo()}else syncB()});
setInterval(()=>{if(!document.hidden)syncB()},300000);
setTimeout(syncB,2500);

window.hmBlkApps=async function(){
if(!nat()){try{toast('متاح في تطبيق الموبايل فقط')}catch(x){}return}
const w=document.createElement('div');
w.innerHTML='<div class="hmLkT">اختر التطبيقات المقفولة</div><input class="hmLkIn" id="hmQ" placeholder="بحث…"><div id="hmAL" style="max-height:48vh;overflow:auto"><div class="hmLkS">جاري التحميل…</div></div><div style="margin-top:10px"><button class="hmLkB pri" id="hmOk">حفظ</button><button class="hmLkB" id="hmNo">إلغاء</button></div>';
const m=modal(w),sel=new Set(set().blp||[]);let apps=[];
const paint=()=>{const q=(w.querySelector('#hmQ').value||'').toLowerCase(),L=w.querySelector('#hmAL');
L.innerHTML=apps.filter(a=>!q||a.label.toLowerCase().indexOf(q)>=0).map(a=>'<label class="hmLkApp"><img src="data:image/png;base64,'+a.icon+'"><span>'+esc(a.label)+'</span><input type="checkbox" data-p="'+esc(a.pkg)+'" '+(sel.has(a.pkg)?'checked':'')+'></label>').join('')||'<div class="hmLkS">لا نتائج</div>';
L.querySelectorAll('input').forEach(i=>i.onchange=()=>{i.checked?sel.add(i.dataset.p):sel.delete(i.dataset.p)})};
w.querySelector('#hmQ').oninput=paint;w.querySelector('#hmNo').onclick=()=>m.remove();
w.querySelector('#hmOk').onclick=()=>{window.hmBlkSet('blp',Array.from(sel));m.remove()};
try{const r=await B('getApps');apps=(r&&r.apps)||[];paint()}catch(x){w.querySelector('#hmAL').innerHTML='<div class="hmLkS">⚠️ تعذّر تحميل التطبيقات — حدّث الـAPK</div>'}};

window.hmBlkHabs=function(){
const w=document.createElement('div');
w.innerHTML='<div class="hmLkT">القفل يتفك لما تنفّذ:</div><div id="hmHL" style="max-height:52vh;overflow:auto"></div><div style="margin-top:10px"><button class="hmLkB pri" id="hmOk">حفظ</button><button class="hmLkB" id="hmNo">إلغاء</button></div>';
const m=modal(w),sel=new Set(set().blh||[]);
let hs=[];try{hs=H().filter(h=>!h.ar)}catch(x){}
const L=w.querySelector('#hmHL');
L.innerHTML=hs.map(h=>{let v={name:h.name,ic:''};try{v=ver(h,iso(new Date()))}catch(x){}return'<label class="hmLkApp"><span>'+esc(((v.ic||'')+' '+v.name).trim())+'</span><input type="checkbox" data-p="'+esc(h.id)+'" '+(sel.has(h.id)?'checked':'')+'></label>'}).join('')||'<div class="hmLkS">لا عادات بعد</div>';
L.querySelectorAll('input').forEach(i=>i.onchange=()=>{i.checked?sel.add(i.dataset.p):sel.delete(i.dataset.p)});
w.querySelector('#hmNo').onclick=()=>m.remove();
w.querySelector('#hmOk').onclick=()=>{window.hmBlkSet('blh',Array.from(sel));m.remove()}};

window.hmBlkAcc=()=>{if(!nat()){try{toast('متاح في تطبيق الموبايل فقط')}catch(x){}return}B('openAccessibility').catch(()=>{try{toast('⚠️ الإضافة غير مثبّتة في هذا الـAPK — حدّث الـAPK')}catch(x){}})};
window.hmBlkInfo=()=>{if(!nat())return;B('openAppInfo').catch(()=>{})};
async function refSt(){
const el=document.getElementById('hmBlkSt');if(!el)return;
if(!nat()){el.textContent='متاح في تطبيق الموبايل فقط';return}
try{const r=await B('status');el.textContent=r&&r.accessibility?'✅ خدمة القفل شغّالة':'⚠️ خدمة القفل مش مفعّلة — اضغط «تفعيل خدمة القفل» وفعّل Habit Mentality من «إمكانية الوصول»'}
catch(x){el.textContent='⚠️ الإضافة غير مثبّتة في هذا الـAPK — حدّث الـAPK'}}

function blockUI(){
const s=set(),k=calc();
setTimeout(refSt,500);setTimeout(refSt,1500);
return `<h2>⛔ قفل التطبيقات لحد ما تنفّذ</h2><div class="card"><div class="mut">اختار تطبيقات (زي انستجرام ويوتيوب) تتقفل على الموبايل لحد ما تنفّذ عاداتك ومهامك المطلوبة النهاردة.</div>
<label class="chk" style="display:flex;margin-top:8px"><input type="checkbox" ${s.blk?'checked':''} data-hm-change="hmBlkSet('blk',this.checked)">تفعيل قفل التطبيقات</label>
<div class="row" style="margin-top:8px"><span>القفل يتفك لما تنفّذ</span><select data-hm-change="hmBlkSet('blm',this.value)"><option value="all"${s.blm!=='pick'?' selected':''}>كل عادات ومهام اليوم</option><option value="pick"${s.blm==='pick'?' selected':''}>عادات محددة</option></select></div>
${s.blm==='pick'?`<div style="margin-top:8px"><button class="hmLkB" data-hm-click="hmBlkHabs()">اختر العادات (${(s.blh||[]).length})</button></div>`:''}
<div class="row" style="margin-top:8px"><span>يبدأ القفل من الساعة</span><input type="time" value="${esc(s.blf||'')}" data-hm-change="hmBlkSet('blf',this.value)"></div>
<div style="margin-top:8px"><button class="hmLkB" data-hm-click="hmBlkApps()">📱 التطبيقات المقفولة (${(s.blp||[]).length})</button></div>
<label class="chk" style="display:flex;margin-top:8px"><input type="checkbox" ${s.blx?'checked':''} data-hm-change="hmBlkSet('blx',this.checked)">السماح بتجاوز طارئ 5 دقائق (مرة في اليوم)</label>
<div class="mut" id="hmBlkSt" style="margin-top:10px">…</div>
<div style="margin-top:8px"><button class="hmLkB" data-hm-click="hmPermWizard('block')">${window.__hmTr?window.__hmTr('🧭 إعداد القفل خطوة بخطوة','🧭 Set up blocking step by step'):'🧭 إعداد القفل خطوة بخطوة'}</button><button class="hmLkB" data-hm-click="hmBlkInfo()">إعدادات التطبيق</button></div>
<div class="mut" style="margin-top:8px">الحالة الآن: ${k.enabled?(k.locked?'🔒 مقفول — باقي '+k.total+': '+esc(k.remaining.slice(0,3).join('، ')):'🔓 مفتوح — خلّصت المطلوب'):'متوقف'}</div>
<div class="mut" style="margin-top:6px">لو أندرويد منع تفعيل الخدمة: من «إعدادات التطبيق» اضغط ⋮ ثم «السماح بالإعدادات المقيّدة»، وبعدها فعّلها من «إمكانية الوصول».</div></div>`}

/* ---------- ربط بالإعدادات ---------- */
window.__hmLockUiX=function(){return lockUI()+(window.hmNativeMissing('HabitBlock')?'':blockUI())};
try{const _v2=vSet;vSet=function(){let h=_v2.apply(this,arguments);try{const k='<h2>التذكيرات</h2>',u=lockUI()+(window.hmNativeMissing('HabitBlock')?'':blockUI());h=h.indexOf(k)>=0?h.replace(k,()=>u+k):h+u}catch(x){}return h}}catch(x){console.error('hm-lock ui',x)}

/* ---------- تشغيل ---------- */
window.__hmUnlock=unlock;
if(cfg())showLock();
window.__hmLkReady=1;
}catch(x){console.error('hm-lock',x);window.__hmLkReady=1}
})();
