
/* ===== شاشة الترحيب الذكية عند فتح التطبيق ===== */
(function(){try{
if(window.__hmWc)return;window.__hmWc=1;
const AR=()=>{try{return LG()==='ar'}catch(e){return true}},t=(a,b)=>AR()?a:b,esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let el=null,iv=0,tmo=0,ty=0,hid=0;
function info(){
 const o={pct:0,done:0,due:0,pend:[],best:0,bestN:'',wk:0,miss:[]};
 try{const s=dayStat(T);o.pct=s.pct;o.done=s.done;o.due=s.due}catch(e){}
 try{o.pend=H().filter(h=>!h.ar&&dayCls(h,T)==='pend')}catch(e){}
 try{const y=addD(T,-1);o.miss=o.pend.filter(h=>st(h,y)===0)}catch(e){}
 try{S.habits.forEach(h=>{if(!h.ar&&T>=h.created){const c=cur(h);if(c>o.best){o.best=c;o.bestN=h.name}}})}catch(e){}
 try{let a=0,n=0;for(let i=0;i<7;i++){const d=addD(T,-i);if(S.habits.some(h=>!h.ar&&st(h,d)!==null)){a+=dayPct(d);n++}}o.wk=n?Math.round(a/n):0}catch(e){}
 return o}
function line(o){
 const q=o.pend[0],hr=new Date().getHours();
 if(o.due&&!o.pend.length)return t('🏆 أنجزت كل عادات اليوم. اختم يومك بمراجعة سريعة.','🏆 Every habit is done today. Close the day with a quick review.');
 if(o.best>=3&&q)return t('🔥 سلسلتك '+o.best+' يوم في «'+o.bestN+'». باقي '+o.pend.length+' اليوم، ابدأ بـ «'+q.name+'».','🔥 '+o.best+'-day streak on "'+o.bestN+'". '+o.pend.length+' left today, start with "'+q.name+'".');
 if(q)return t('📋 عندك '+o.pend.length+' عادات اليوم. أفضل بداية: «'+q.name+'» — خطوة صغيرة الآن.','📋 '+o.pend.length+' habits today. Best start: "'+q.name+'", one small step now.');
 try{const k=QT[(new Date().getDate()+new Date().getMonth())%QT.length];if(AR())return '«'+k[0]+'» — '+k[1]}catch(e){}
 return hr<12?t('يوم جديد، وبداية جديدة. أضف عادة واحدة صغيرة.','New day, fresh start. Add one small habit.'):t('كل يوم فرصة جديدة لبناء نسخة أفضل منك.','Every day is a chance to build a better you.')}
function hello(){const h=new Date().getHours(),n=(S.set&&S.set.name)||'';
 const g=h<5?t('ليلة هادئة','Late night'):h<12?t('صباح الخير','Good morning'):h<17?t('نهارك سعيد','Good afternoon'):h<21?t('مساء الخير','Good evening'):t('مساء النور','Good night');
 return esc(g)+(n?'، '+esc(n):'')+' 👋'}
function tick(){const e=el&&el.querySelector('.clk');if(!e)return;const d=new Date();let h='';try{h=window.hjFmt?hjFmt(T):''}catch(x){}
 e.innerHTML='<b>'+d.toLocaleTimeString(AR()?'ar-EG':'en-US',{hour:'2-digit',minute:'2-digit'})+'</b><span>'+d.toLocaleDateString(AR()?'ar-EG':'en-US',{weekday:'long',day:'numeric',month:'long'})+(h?' · '+h:'')+'</span>'}
function close(){if(hid||!el)return;hid=1;clearInterval(iv);clearTimeout(tmo);clearInterval(ty);const e=el;e.classList.add('out');setTimeout(()=>{e.remove();if(el===e)el=null},560)}
function show(force){
 if(el)return;if(!force&&S.set&&S.set.nowc)return;hid=0;const o=info(),C=2*Math.PI*92,nx=o.pend[0],L=line(o);
 el=document.createElement('div');el.id='hmw';el.setAttribute('data-nt','1');el.setAttribute('role','dialog');el.setAttribute('aria-label','Welcome');
 el.innerHTML='<div class="bg"><div class="o o1"></div><div class="o o2"></div><div class="o o3"></div><div class="gr"></div><div class="sc"></div></div>'
 +'<div class="top"><div class="br"><i></i>HABIT MENTALITY</div><div class="clk"></div></div>'
 +'<div class="mid"><div class="rg"><svg viewBox="0 0 220 220"><defs><linearGradient id="hmwG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--a1)"/><stop offset=".55" stop-color="var(--a3)"/><stop offset="1" stop-color="#fff"/></linearGradient></defs>'
 +'<circle class="spin" cx="110" cy="110" r="106" fill="none" stroke="rgba(255,255,255,.22)" stroke-width="1.5" stroke-dasharray="2 9" stroke-linecap="round"/>'
 +'<circle cx="110" cy="110" r="92" fill="none" stroke="rgba(255,255,255,.09)" stroke-width="10"/>'
 +'<circle class="pr" cx="110" cy="110" r="92" fill="none" stroke="url(#hmwG)" stroke-width="10" stroke-linecap="round" stroke-dasharray="'+C+'" stroke-dashoffset="'+C+'" transform="rotate(-90 110 110)"/></svg>'
 +'<div class="rc"><b><span id="hmwN">0</span><small>%</small></b><span>'+(o.due?o.done+' / '+o.due+' '+t('اليوم','today'):t('يوم جديد','NEW DAY'))+'</span></div></div>'
 +'<h1>'+hello()+'</h1><p class="ins"></p>'
 +'<div class="ch"><div class="g"><b>🔥 '+o.best+'</b><span>'+t('أطول سلسلة حالية','Best streak')+'</span></div><div class="g"><b>✅ '+o.done+'/'+o.due+'</b><span>'+t('إنجاز اليوم','Done today')+'</span></div><div class="g"><b>📈 '+o.wk+'%</b><span>'+t('معدل الأسبوع','Week avg')+'</span></div></div>'
 +(function(){let L=[];try{L=H().filter(h=>!h.ar).map(h=>({h,c:dayCls(h,T)})).filter(x=>x.c==='pend'||x.c==='done'||x.c==='fail'||x.c==='skip')}catch(e){}
  if(!L.length)return '';const dn=x=>{try{return x.c==='done'&&(!window.__hmDn||window.__hmDn(x.h,T))}catch(e){return x.c==='done'}},ord=x=>dn(x)?1:0;
  L=L.map((x,i)=>({x,i,d:dn(x)})).sort((a,b)=>(a.d-b.d)||(a.i-b.i)).map(z=>z.x);
  return '<div class="hl" id="hmwL"><small>'+t('عادات اليوم','TODAY')+' · '+L.length+'</small>'+L.map(x=>{const d=dn(x),w=x.h.when||(x.h.rem&&x.h.rem.on&&x.h.rem.t)||'';return '<div class="r'+(d?' d':'')+'"><i>'+esc(x.h.ic||'🎯')+'</i><b>'+esc(x.h.name)+'</b>'+(w?'<em>⏰ '+esc(w)+'</em>':'')+'<span>'+(d?'✅':x.c==='fail'?'✗':x.c==='skip'?'⏭':'○')+'</span></div>'}).join('')+'</div>'})()+'</div>'
 +'<div class="bot"><button class="go" id="hmwGo">'+t('ابدأ يومك ←','Start your day →')+'</button><div class="tm"><i></i></div><button class="nv" id="hmwNv">'+t('لا تُظهر هذه الشاشة مرة أخرى','Don\'t show this again')+'</button></div>';
 document.body.appendChild(el);tick();iv=setInterval(tick,1000);
 const hl=el.querySelector('#hmwL');if(hl){const stop=()=>{clearTimeout(tmo)};hl.addEventListener('touchstart',stop,{passive:true});hl.addEventListener('scroll',stop,{passive:true});hl.addEventListener('wheel',stop,{passive:true})}
 el.addEventListener('click',e=>{if(e.target.id==='hmwNv'){S.set=S.set||{};S.set.nowc=1;save()}close()});
 requestAnimationFrame(()=>requestAnimationFrame(()=>{const p=el&&el.querySelector('.pr');if(p)p.style.strokeDashoffset=C*(1-o.pct/100);
  const n=el&&el.querySelector('#hmwN'),t0=performance.now(),f=x=>{if(!el||!n)return;const k=Math.min(1,(x-t0)/1200);n.textContent=Math.round(o.pct*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)}));
 let i=0;const p=el.querySelector('.ins');ty=setInterval(()=>{if(!el){clearInterval(ty);return}p.textContent=L.slice(0,++i);if(i>=L.length)clearInterval(ty)},AR()?26:18);
 tmo=setTimeout(close,hl?20000:10000)}
function ready(){return!document.getElementById('hmLock')&&!document.getElementById('hmAuth')&&!document.documentElement.hasAttribute('hm-locked')}
function boot(force){if(ready()){show(force);return}let n=0;const w=setInterval(()=>{if(ready()){clearInterval(w);show(force)}else if(++n>150)clearInterval(w)},400)}
window.hmWelcome=()=>{close();setTimeout(()=>{el=null;show(true)},el?600:0)};
boot();
let away=0;document.addEventListener('visibilitychange',()=>{if(document.hidden)away=Date.now();else if(away&&Date.now()-away>72e5){away=0;boot()}});
/* خيار التحكم من الإعدادات */
var _r=render;render=function(){const r=_r.apply(this,arguments);try{if(tab==='set'){const v=document.getElementById('v');if(v&&!document.getElementById('hmwSet')){v.insertAdjacentHTML('afterbegin','<div class="card" id="hmwSet"><h3>👋 '+t('شاشة الترحيب','Welcome screen')+'</h3><label class="chk" style="display:flex"><input type="checkbox" id="hmwChk" '+((S.set&&S.set.nowc)?'':'checked')+'>'+t('إظهار شاشة الترحيب عند فتح التطبيق','Show the welcome screen when the app opens')+'</label><div class="row" style="margin-top:8px"><button id="hmwPv">'+t('👁️ معاينة','👁️ Preview')+'</button></div></div>')}}}catch(x){}return r};window.render=render;
document.addEventListener('change',e=>{if(e.target&&e.target.id==='hmwChk'){S.set=S.set||{};S.set.nowc=e.target.checked?0:1;save()}});
document.addEventListener('click',e=>{if(e.target&&e.target.id==='hmwPv')window.hmWelcome()});
}catch(x){console.error('hm-welcome',x)}})();
