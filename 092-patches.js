/* ---- lite-settings-trim ---- */
(function(){try{
const BAD=['الذكاء الاصطناعي','مزوّدي','الشاشة الرئيسية','استوديو التخصيص','فكرة اليوم','التخطيط','تخطيط'];
function sweep(){try{
 if(!document.documentElement.classList.contains('lite'))return;
 if(typeof tab==='undefined'||tab!=='set')return;
 const v=document.getElementById('v');if(!v)return;
 v.querySelectorAll('.card').forEach(c=>{
  const h=c.querySelector('h2,h3'),b=c.querySelector('button.pri'),
  t=((h&&h.textContent)||'')+' '+((b&&b.textContent)||'');
  if(BAD.some(k=>t.indexOf(k)>-1))c.style.display='none';
 });
}catch(x){}}
function init(){const v=document.getElementById('v');if(!v)return;new MutationObserver(sweep).observe(v,{childList:true});sweep()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
}catch(x){console.error('lite-settings-trim',x)}})();
;
/* ---- hmvf-js ---- */
/* إشعار عند اكتمال الطلب الصوتي */
(function(){try{
/* ===== إشعار عند اكتمال الطلب ===== */
const OK=/^(✅|➕|✏️|🗑️|📌|📝|🏆|🧪|🪪|👤|🌐|🌗|🎨|🔠|🔊|⏱️|⏹️|📂|📅|📦|♻️|↩️|⏭️|❌|💬)/;
let last=0;
const isNat=()=>{try{return !!(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform())}catch(e){return false}};
function natPlug(){try{const C=window.Capacitor;return (C.Plugins&&C.Plugins.HabitNotif)||C.registerPlugin('HabitNotif')}catch(e){return null}}
function notify(title,body){
  let ok=false;
  /* نسخة الـ APK: إشعار أصلي عبر HabitNotif (يجرب notify الأول ثم test) */
  if(isNat()){const P=natPlug();if(P){
    const o={hid:'',date:'',title:'✅ '+title,body:body};
    Promise.resolve().then(()=>P.notify?P.notify(o):Promise.reject()).catch(()=>P.test&&P.test(o)).catch(()=>{});
    try{if(typeof hmNotify==='function')hmNotify({k:'ok',icon:'✅',title,text:body});else toast(title+' — '+body)}catch(e){}
    return}}
  try{if(typeof hmNotify==='function'){hmNotify({k:'ok',icon:'✅',title,text:body,system:true});ok=true}}catch(e){}
  if(ok)return;
  try{if(window.Notification&&Notification.permission==='granted'){
    const o={body,tag:'hmvf',renotify:true,vibrate:[120,60,120],icon:window.hmIcon&&window.hmIcon(),badge:window.hmBadge&&window.hmBadge()};
    const f=()=>{try{new Notification(title,o)}catch(x){}};
    navigator.serviceWorker&&navigator.serviceWorker.getRegistration?navigator.serviceWorker.getRegistration().then(r=>r&&r.showNotification?r.showNotification(title,o):f()).catch(f):f()}}catch(e){}
  try{toast(title+' — '+body)}catch(e){}
}
function done(n){
  if(!n.isConnected||n.querySelector('button:not(.vc)'))return;
  const lines=[...n.children].filter(c=>!c.classList.contains('vc')&&!c.classList.contains('vq')).map(c=>c.textContent.trim()).filter(Boolean);
  const good=lines.filter(l=>OK.test(l));if(!good.length)return;
  if(Date.now()-last<800)return;last=Date.now();
  const say=good.length===1&&/^💬/.test(good[0]);
  notify(say?'💬 رد المساعد الصوتي':(good.length>1?'تم تنفيذ '+good.length+' أوامر':'تم تنفيذ طلبك'),good.join(' • ').slice(0,160));
}
new MutationObserver(ms=>ms.forEach(r=>r.addedNodes.forEach(n=>{if(n.nodeType===1&&n.id==='vres')setTimeout(()=>done(n),0)}))).observe(document.body,{childList:true});
}catch(e){console.error('hmvf',e)}})();
;
/* ---- hm-ext-voice ---- */
/* صوتي من خارج التطبيق: اختصار الأيقونة (habitmentality://voice) → يفتح ويسمع ويعمل ويبعت إشعار ويرجع للشاشة الرئيسية */
(function(){try{
const $=id=>document.getElementById(id);
const AP=()=>{try{const C=window.Capacitor;return C&&((C.Plugins&&C.Plugins.App)||(C.registerPlugin&&C.registerPlugin('App')))}catch(e){return null}};
let ext=false,busy=false;
const ready=()=>typeof window.voiceOpen==='function'&&$('v')&&!$('lk')&&!document.documentElement.hasAttribute('hm-locked');
const home=()=>{try{const a=AP();a&&a.minimizeApp&&a.minimizeApp()}catch(e){}};
async function run(){
  if(busy)return;busy=true;ext=true;
  for(let i=0;i<75&&!ready();i++)await new Promise(r=>setTimeout(r,200));
  if(!ready()){busy=false;ext=false;return}   /* التطبيق مقفول: افتحه بالبصمة/الرمز وهيفضل مفتوح عادي */
  try{await window.voiceOpen()}catch(e){}
  const PH='🎙️ اتكلم…';let last='',t=Date.now(),t0=Date.now();
  const w=setInterval(()=>{
    const bar=$('vbar');
    if(!bar){clearInterval(w);busy=false;if(!$('vres')){ext=false}return}
    const l=$('vlv'),tx=l?l.textContent:'';
    if(tx!==last){last=tx;t=Date.now()}
    if(tx&&tx!==PH&&Date.now()-t>1800){clearInterval(w);try{window.voiceSend()}catch(e){}return}
    if((!tx||tx===PH)&&Date.now()-t0>12000){clearInterval(w);busy=false;ext=false;try{window.voiceClose()}catch(e){}home()}
  },300);
}
new MutationObserver(ms=>ms.forEach(r=>r.addedNodes.forEach(n=>{
  if(!(ext&&n.nodeType===1&&n.id==='vres'))return;
  setTimeout(()=>{busy=false;if(n.isConnected&&!n.querySelector('button:not(.vc)')){ext=false;home()}},3000)
}))).observe(document.body,{childList:true});
const chk=u=>{if(u&&/^habitmentality:\/\/voice/i.test(u))run()};
const a=AP();
if(a){try{a.getLaunchUrl().then(r=>r&&chk(r.url)).catch(()=>{})}catch(e){}try{a.addListener('appUrlOpen',e=>chk(e&&e.url))}catch(e){}}
window.hmExtVoice=run;
}catch(e){console.error('hm-ext-voice',e)}})();
;
/* ---- hm-voice-pin ---- */
/* الإعدادات > متقدم: تثبيت اختصار «صوتي» على الشاشة الرئيسية (خارج التطبيق) */
(function(){try{
const nat=()=>{try{return !!(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform())}catch(e){return false}};
const plug=()=>{try{const C=window.Capacitor;return (C.Plugins&&C.Plugins.HmVoicePin)||C.registerPlugin('HmVoicePin')}catch(e){return null}};
const say=m=>{try{toast(m)}catch(e){alert(m)}};
window.hmVoicePin=async function(){
  if(!nat()){say('الميزة متاحة في تطبيق الأندرويد فقط');return}
  try{const P=plug(),r=await P.pin();
    if(r&&r.supported===false)say('الشاشة الرئيسية عندك ما بتدعمش التثبيت التلقائي — اضغط مطولًا على أيقونة التطبيق واسحب «صوتي» لأي مكان');
    else if(r&&r.requested===false)say('تعذر طلب التثبيت — جرّب تاني أو اسحب «صوتي» من ضغطة الأيقونة المطولة');
    else say('وافق على إضافة «صوتي» في النافذة اللي ظهرت')
  }catch(e){say('تعذر الإضافة — حدّث التطبيق لآخر نسخة')}
};
function mount(){const root=document.getElementById('sdash');if(!root||document.getElementById('hm-vp'))return;const body=root.children[1]||root;
  const c=document.createElement('div');c.className='card';c.id='hm-vp';
  c.innerHTML='<h3>🎙️ صوتي — اطلب أي حاجة</h3><div class="mut" style="margin:6px 0 10px">أضف أيقونة «صوتي» في أي مكان على شاشة الموبايل. اضغطها من بره التطبيق، اتكلم بطلبك، وتختفي النافذة وبعد التنفيذ يوصلك إشعار.</div><button class="pri" onclick="hmVoicePin()">📌 أضف «صوتي» للشاشة الرئيسية</button>';
  body.insertBefore(c,body.firstChild)}
const _r=render;render=function(){_r.apply(this,arguments);try{if(tab==='set'&&window.__setSec==='adv')mount()}catch(x){console.error('hm-voice-pin',x)}};
}catch(e){console.error('hm-voice-pin',e)}})();
;
/* ---- hm-screentime ---- */
/* الإعدادات > متقدم: وقت الشاشة — استخدام كل تطبيق + حد يومي/فترات قفل (التنفيذ في خدمة القفل الأصلية) */
(function(){try{
let CK=null;const NM={};
const nat=()=>{try{return !!(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform())}catch(e){return false}};
const pl=n=>{try{const C=window.Capacitor;return (C.Plugins&&C.Plugins[n])||C.registerPlugin(n)}catch(e){return null}};
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cfg=()=>{const c=(S.set&&S.set.st)||{};return{enabled:!!c.enabled,rules:Array.isArray(c.rules)?c.rules:[]}};
const put=c=>{S.set=S.set||{};S.set.st=c;try{save()}catch(e){}push(c)};
const push=c=>{try{pl('HmScreenTime').setRules({enabled:c.enabled,rules:c.rules.map(r=>({pkg:r.pkg,lim:r.lim||0,win:(r.win||[]).filter(w=>w.f>=0&&w.t>=0)}))})}catch(e){}};
const m2s=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
const s2m=v=>{const a=/^(\d{1,2}):(\d{2})$/.exec(v||'');return a?(+a[1])*60+(+a[2]):-1};
const fmt=m=>m>=60?Math.floor(m/60)+' س '+(m%60)+' د':m+' د';
const tag=r=>[r.lim>0?'حد '+fmt(r.lim):'',...(r.win||[]).filter(w=>w.f>=0&&w.t>=0).map(w=>'🔒 '+m2s(w.f)+'–'+m2s(w.t))].filter(Boolean).join(' · ')||'بدون قيود';
async function mount(){
  const root=document.getElementById('sdash');if(!root||document.getElementById('hm-st'))return;
  const body=root.children[1]||root,c=document.createElement('details');c.className='card';c.id='hm-st';c.open=!!(S.set&&S.set.stOpen);c.addEventListener('toggle',()=>{if(!!(S.set&&S.set.stOpen)!==c.open){S.set=S.set||{};S.set.stOpen=c.open;try{save()}catch(e){}}});
  const vp=document.getElementById('hm-vp');vp?vp.after(c):body.insertBefore(c,body.firstChild);
  c.innerHTML='<summary>⏱️ وقت الشاشة</summary>';
  if(!nat()){c.insertAdjacentHTML('beforeend','<div class="mut">متاح في تطبيق الأندرويد فقط.</div>');return}
  c.insertAdjacentHTML('beforeend','<div class="mut" style="margin:6px 0">شوف استخدامك النهاردة لكل تطبيق، وحدد حد يومي أو فترات قفل. لما التطبيق يتجاوز الحد أو يبقى في فترة القفل بيتقفل تمامًا (من غير تجاوز).</div><div id="st-s" class="mut"></div><div id="st-b" class="row" style="gap:6px;flex-wrap:wrap;margin:6px 0"></div><label class="r"><input type="checkbox" id="st-en"><span>تفعيل حدود الوقت</span></label><div id="st-l"></div><div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px"><select id="st-add" style="max-width:100%"><option value="">＋ إضافة تطبيق آخر…</option></select></div>');
  const q=id=>c.querySelector('#'+id),st=q('st-s'),bt=q('st-b'),L=q('st-l');
  let perm=CK?CK.perm:false,acc=CK?CK.acc:false,apps=CK?CK.apps.slice():[],names=NM;
  const en=q('st-en');en.checked=cfg().enabled;en.onchange=()=>{const x=cfg();x.enabled=en.checked;put(x)};
  function row(p,label,min){
    const x=cfg(),r=x.rules.find(z=>z.pkg===p),d=document.createElement('div');d.className='st-r';
    const lim=r?r.lim||0:0,pc=lim>0?Math.min(100,Math.round(min*100/lim)):0;
    d.innerHTML='<div class="st-h"><b>'+E(label)+'</b><span class="st-tag">'+(min!=null?fmt(min)+' النهاردة':'')+'</span><button class="st-e">⏱ تحديد</button></div>'+(lim>0?'<div class="st-bar"><i style="width:'+pc+'%"></i></div>':'')+(r?'<div class="st-tag" style="margin-top:4px">'+E(tag(r))+'</div>':'');
    const ed=document.createElement('div');ed.className='st-ed';ed.style.display='none';
    const w=(r&&r.win)||[],w1=w[0]||{f:-1,t:-1},w2=w[1]||{f:-1,t:-1},tv=v=>v>=0?m2s(v):'';
    ed.innerHTML='<label>الحد اليومي (دقيقة، 0 = بدون): <input type="number" min="0" max="1440" class="a" value="'+lim+'"></label><label>قفل من <input type="time" class="b" value="'+tv(w1.f)+'"> إلى <input type="time" class="c" value="'+tv(w1.t)+'"></label><label>قفل من <input type="time" class="d" value="'+tv(w2.f)+'"> إلى <input type="time" class="e" value="'+tv(w2.t)+'"></label><div class="row" style="gap:6px"><button class="pri st-sv">حفظ</button><button class="st-rm">إزالة القيود</button></div>';
    d.querySelector('.st-e').onclick=()=>{ed.style.display=ed.style.display==='none'?'grid':'none'};
    ed.querySelector('.st-sv').onclick=()=>{const y=cfg(),v=n=>ed.querySelector('.'+n).value,li=Math.max(0,Math.min(1440,parseInt(v('a'),10)||0)),win=[{f:s2m(v('b')),t:s2m(v('c'))},{f:s2m(v('d')),t:s2m(v('e'))}].filter(z=>z.f>=0&&z.t>=0&&z.f!==z.t);y.rules=y.rules.filter(z=>z.pkg!==p);if(li>0||win.length)y.rules.push({pkg:p,label:label,lim:li,win:win});if(y.rules.length)y.enabled=true;put(y);en.checked=y.enabled;draw()};
    ed.querySelector('.st-rm').onclick=()=>{const y=cfg();y.rules=y.rules.filter(z=>z.pkg!==p);put(y);draw()};
    d.appendChild(ed);return d}
  function draw(){
    L.innerHTML='';const seen={},x=cfg();
    apps.forEach(a=>{seen[a.pkg]=1;L.appendChild(row(a.pkg,a.label,a.min))});
    x.rules.filter(r=>!seen[r.pkg]).forEach(r=>L.appendChild(row(r.pkg,r.label||names[r.pkg]||r.pkg,0)));
    if(!L.children.length)L.innerHTML='<div class="mut">'+(perm?'لا يوجد استخدام مسجّل لحد دلوقتي.':'فعّل صلاحية الوصول لإحصائيات الاستخدام عشان تشوف الأرقام.')+'</div>'}
  function status(){
    st.innerHTML=(perm?'✅':'⚠️')+' الوصول لإحصائيات الاستخدام: '+(perm?'مفعّل':'غير مفعّل')+'<br>'+(acc?'✅':'⚠️')+' خدمة القفل: '+(acc?'مفعّلة':'غير مفعّلة (لازم تتفعّل عشان التطبيق يتقفل)');
    bt.innerHTML='';
    if(!perm){const b=document.createElement('button');b.textContent='السماح بإحصائيات الاستخدام';b.onclick=()=>{try{pl('HmScreenTime').openSettings()}catch(e){}};bt.appendChild(b)}
    if(!acc){const b=document.createElement('button');b.textContent='تفعيل خدمة القفل';b.onclick=()=>{try{pl('HabitBlock').openAccessibility()}catch(e){}};bt.appendChild(b)}
    const r=document.createElement('button');r.textContent='🔄 تحديث';r.onclick=load;bt.appendChild(r)}
  async function load(){
    const y0=window.scrollY,prev=JSON.stringify(CK);
    try{const s=await pl('HmScreenTime').usage();perm=!!(s&&s.granted);apps=(s&&s.apps)||[]}catch(e){perm=false;apps=[]}
    try{const a=await pl('HabitBlock').status();acc=!!(a&&a.accessibility)}catch(e){acc=false}
    CK={perm:perm,acc:acc,apps:apps.slice()};
    if(prev&&JSON.stringify(CK)===prev){push(cfg());return}
    status();draw();push(cfg());
    try{if(Math.abs(window.scrollY-y0)>2)window.scrollTo(0,y0)}catch(e){}}
  const sel=q('st-add');
  sel.onfocus=async function(){if(sel.dataset.l)return;sel.dataset.l=1;try{const r=await pl('HabitBlock').getApps();(r.apps||[]).forEach(a=>{names[a.pkg]=a.label;const o=document.createElement('option');o.value=a.pkg;o.textContent=a.label;sel.appendChild(o)})}catch(e){}};
  sel.onchange=()=>{const p=sel.value;if(!p)return;const y=cfg();if(!y.rules.some(z=>z.pkg===p)&&!apps.some(z=>z.pkg===p))apps.push({pkg:p,label:names[p]||p,min:0});sel.value='';draw();const r=[...L.querySelectorAll('.st-r')].pop();if(r){r.querySelector('.st-e').click();r.scrollIntoView({block:'center'})}};
  if(CK){status();draw()}
  load()}
const _r=render;render=function(){const y=window.scrollY;_r.apply(this,arguments);try{if(tab==='set'&&window.__setSec==='adv'){mount();if(y>0&&Math.abs(window.scrollY-y)>2)window.scrollTo(0,y)}}catch(x){console.error('hm-screentime',x)}};
}catch(e){console.error('hm-screentime',e)}})();
;
/* ---- hm-back-nav ---- */
/* زرار الرجوع: يقفل النافذة المفتوحة أو يرجع للتبويب اللي كنت فيه، ومايخرجش من التطبيق إلا من الرئيسية (ضغطتين) */
(function(){try{
const OV=['hmWdg','hmSheet','nxv','nxe','plm','addm','czP','hmAcc','mm','sh','rm'];
const vis=el=>{if(!el||!el.isConnected)return false;const c=getComputedStyle(el);return c.display!=='none'&&c.visibility!=='hidden'};
const openOv=()=>OV.filter(i=>vis(document.getElementById(i)));
const closeOne=id=>{const el=document.getElementById(id);if(!el)return;
 try{
  if(id==='sh'&&typeof closeSh==='function')closeSh();
  else if(id==='hmSheet'){if(window.hmCancelSheet)window.hmCancelSheet();else el.remove()}
  else if(id==='plm'&&window.PLN&&PLN.cl)PLN.cl();
  else if(id==='addm'&&typeof closeAdd==='function')closeAdd();
  else if(id==='rm')el.style.display='none';
  else el.remove();
 }catch(x){try{el.remove()}catch(y){}}};
const AP=()=>{try{const C=window.Capacitor;return C&&((C.Plugins&&C.Plugins.App)||(C.registerPlugin&&C.registerPlugin('App')))}catch(e){return null}};
const leave=()=>{try{const a=AP();if(a&&a.minimizeApp){a.minimizeApp();return}if(a&&a.exitApp){a.exitApp();return}}catch(e){}};
let curTab=(typeof tab!=='undefined')?tab:'today',silent=false,lastBack=0;const tabStack=[];

/* سجل التبويبات: كل تغيير تبويب يتسجّل عشان الرجوع يرجّعك للي قبله بالظبط */
const _r=window.render;
window.render=render=function(){const r=_r.apply(this,arguments);
 try{if(typeof tab!=='undefined'&&tab!==curTab&&!silent){
  if(tab==='today')tabStack.length=0;
  else if(tabStack.length&&tabStack[tabStack.length-1]===tab)tabStack.pop();
  else{tabStack.push(curTab);if(tabStack.length>30)tabStack.shift()}
  curTab=tab}}catch(x){}
 return r};
const goTab=t=>{silent=true;try{tab=t;curTab=t;render()}finally{silent=false}try{scrollTo(0,0)}catch(e){}};

/* خطوة رجوع واحدة بس */
function onBack(){
 try{
  if(document.getElementById('hmLock')||document.documentElement.hasAttribute('hm-locked'))return;
  const ov=openOv();
  if(ov.length){closeOne(ov[0]);return}
  if(typeof tab!=='undefined'&&tab==='set'&&window.__setSec){window.__setSec=null;silent=true;try{render()}finally{silent=false}try{scrollTo(0,0)}catch(e){}return}
  if(typeof tab!=='undefined'&&tab!=='today'){goTab(tabStack.length?tabStack.pop():'today');return}
  if(Date.now()-lastBack<2200){leave();return}
  lastBack=Date.now();try{toast('اضغط رجوع مرة تانية للخروج')}catch(x){}
 }catch(x){console.error('hm-back',x)}
}
window.__hmBack=onBack;

/* حارس في تاريخ المتصفح: أي رجوع من النظام يتحوّل لخطوة داخل التطبيق ومش بيخرّجك */
/* كروم/أندرويد بيتخطى أي خطوة تاريخ اتضافت من غير لمسة من المستخدم، فبنضيف الحارس عند اللمس */
let armed=false;
const arm=()=>{try{if(armed)return;armed=true;history.pushState({hm:'cur'},'')}catch(e){}};
try{history.replaceState({hm:'base'},'');history.pushState({hm:'cur'},'');armed=true}catch(e){}
['touchstart','pointerdown','click','keydown'].forEach(ev=>document.addEventListener(ev,()=>{if(!armed||(history.state&&history.state.hm!=='cur')){armed=false;arm()}},{capture:true,passive:true}));
window.addEventListener('popstate',()=>{armed=false;try{history.pushState({hm:'cur'},'');armed=true}catch(e){}onBack()});

/* زرار/إيماءة الرجوع في أندرويد (Capacitor) */
let bound=false;const bind=()=>{if(bound)return;try{const a=AP();if(a&&a.addListener){a.addListener('backButton',()=>onBack());bound=true}}catch(e){}};
bind();[800,2500,6000].forEach(t=>setTimeout(bind,t));
window.__hmBootOk&&setTimeout(()=>{try{const v=document.getElementById('v');if(v&&v.children.length)window.__hmBootOk()}catch(e){}},300);
}catch(x){console.error('hm-back-nav',x)}})();
;
/* ---- hm-lang-fix-v15 ---- */
/* v15 language fix — notes editor buttons + toolbar tooltips, habit-template names, level labels, reminder label, habit-state labels, "top step" sentences. Display text only (never touches saved data). */
(function(){try{
const LI={en:0,es:1,fr:2,it:3,de:4,zh:5};
const R=(a,b)=>[a,...b.split('|')];
// [arabic, en, es, fr, it, de, zh]
const TXT=[
R('🎨 ورقة كتابة / رسم','🎨 Writing / drawing sheet|🎨 Hoja de escritura / dibujo|🎨 Feuille d’écriture / dessin|🎨 Foglio di scrittura / disegno|🎨 Schreib- / Zeichenblatt|🎨 书写 / 绘图页'),
R('📷 كاميرا','📷 Camera|📷 Cámara|📷 Appareil photo|📷 Fotocamera|📷 Kamera|📷 相机'),
R('🖼️ صور / فيديو','🖼️ Photos / video|🖼️ Fotos / vídeo|🖼️ Photos / vidéo|🖼️ Foto / video|🖼️ Fotos / Video|🖼️ 照片 / 视频'),
R('📎 ملفات','📎 Files|📎 Archivos|📎 Fichiers|📎 File|📎 Dateien|📎 文件'),
R('🔤 نص','🔤 Text|🔤 Texto|🔤 Texte|🔤 Testo|🔤 Text|🔤 文字')
];
const ATTR=[
R('عريض','Bold|Negrita|Gras|Grassetto|Fett|加粗'),
R('مائل','Italic|Cursiva|Italique|Corsivo|Kursiv|斜体'),
R('تحته خط','Underline|Subrayado|Souligné|Sottolineato|Unterstrichen|下划线'),
R('يتوسطه خط','Strikethrough|Tachado|Barré|Barrato|Durchgestrichen|删除线'),
R('عنوان','Heading|Título|Titre|Titolo|Überschrift|标题'),
R('نقاط','Bullets|Viñetas|Puces|Elenco puntato|Aufzählung|项目符号'),
R('ترقيم','Numbering|Numeración|Numérotation|Numerazione|Nummerierung|编号'),
R('قائمة مهام','Checklist|Lista de tareas|Liste de tâches|Lista di attività|Aufgabenliste|待办清单'),
R('ألوان','Colors|Colores|Couleurs|Colori|Farben|颜色'),
R('مسح التنسيق','Clear formatting|Borrar formato|Effacer la mise en forme|Cancella formattazione|Formatierung löschen|清除格式')
];
const OPT=[
R('تطوير الذات','Self-development|Desarrollo personal|Développement personnel|Crescita personale|Selbstentwicklung|自我提升'),
R('تعلّم','Learning|Aprendizaje|Apprentissage|Apprendimento|Lernen|学习'),
R('تدريب','Training|Entrenamiento|Entraînement|Allenamento|Training|训练'),
R('عبادة','Worship|Devoción|Dévotion|Devozione|Andacht|礼拜'),
R('رياضة','Sports|Deporte|Sport|Sport|Sport|运动'),
R('تأمل','Meditation|Meditación|Méditation|Meditazione|Meditation|冥想'),
R('نوم','Sleep|Sueño|Sommeil|Sonno|Schlaf|睡眠'),
R('استيقاظ مبكر','Early rising|Madrugar|Lever tôt|Sveglia presto|Früh aufstehen|早起'),
R('ماء','Water|Agua|Eau|Acqua|Wasser|喝水'),
R('أكل صحي','Healthy eating|Alimentación saludable|Alimentation saine|Alimentazione sana|Gesunde Ernährung|健康饮食'),
R('أسنان','Teeth|Dientes|Dents|Denti|Zähne|牙齿护理'),
R('دراسة','Study|Estudio|Études|Studio|Studium|学业'),
R('كتابة','Writing|Escritura|Écriture|Scrittura|Schreiben|写作'),
R('لغة','Language|Idiomas|Langues|Lingue|Sprache|语言'),
R('ادخار','Saving|Ahorro|Épargne|Risparmio|Sparen|储蓄'),
R('هدف','Goal|Meta|Objectif|Obiettivo|Ziel|目标'),
R('ترتيب','Tidying|Orden|Rangement|Ordine|Aufräumen|整理'),
R('أسرة','Family|Familia|Famille|Famiglia|Familie|家庭'),
R('ترك التدخين','Quit smoking|Dejar de fumar|Arrêter de fumer|Smettere di fumare|Rauchen aufgeben|戒烟'),
R('ترك الموبايل','Cut phone use|Dejar el móvil|Réduire le téléphone|Meno smartphone|Weniger Handy|少看手机'),
R('ترك السكر','Quit sugar|Dejar el azúcar|Arrêter le sucre|Niente zucchero|Zucker meiden|戒糖'),
R('تواصل','Connecting|Contacto social|Contacts|Contatti|Kontakte pflegen|社交联系'),
R('ترك الإباحية','Quit porn|Dejar la pornografía|Arrêter la pornographie|Smettere con la pornografia|Pornografie aufgeben|戒除色情'),
R('تخطيط','Planning|Planificación|Planification|Pianificazione|Planung|规划'),
R('عناية بالبشرة','Skincare|Cuidado de la piel|Soin de la peau|Cura della pelle|Hautpflege|护肤'),
R('ترك الغازيات','Quit soda|Dejar los refrescos|Arrêter les sodas|Niente bibite gassate|Softdrinks meiden|戒汽水'),
R('ترك الوجبات السريعة','Quit fast food|Dejar la comida rápida|Arrêter le fast-food|Niente fast food|Fast Food meiden|戒快餐'),
R('ترك الألعاب','Quit gaming|Dejar los videojuegos|Arrêter les jeux vidéo|Smettere con i videogiochi|Gaming reduzieren|戒游戏'),
R('ترك الإسراف','Stop overspending|Dejar de gastar de más|Arrêter les dépenses excessives|Smettere di spendere troppo|Weniger verschwenden|杜绝浪费'),
R('رسم','Drawing|Dibujo|Dessin|Disegno|Zeichnen|绘画'),
R('عمل','Work|Trabajo|Travail|Lavoro|Arbeit|工作'),
R('طبيعة','Nature|Naturaleza|Nature|Natura|Natur|大自然'),
R('إدارة الوقت','Time management|Gestión del tiempo|Gestion du temps|Gestione del tempo|Zeitmanagement|时间管理'),
R('مهام المنزل','Household chores|Tareas del hogar|Tâches ménagères|Faccende domestiche|Haushalt|家务')
];
const LVL=[
R('الأدنى','Minimum|Mínimo|Minimum|Minimo|Minimum|最低'),
R('الطوارئ','Emergency|Emergencia|Urgence|Emergenza|Notfall|应急')
];
const PH=[ // phrases replaced inside longer text (boundary-checked)
R('يحتاج تدخل','Needs attention|Requiere atención|Demande de l’attention|Richiede attenzione|Braucht Aufmerksamkeit|需要关注'),
R('بدأ يتراجع','Starting to slip|Empieza a decaer|Commence à fléchir|Inizia a calare|Lässt nach|开始下滑'),
R('الأداء يتحسن','Improving|Mejorando|En progrès|In miglioramento|Wird besser|表现在提升'),
R('عن الأسبوع الماضي','vs last week|vs. la semana pasada|vs la semaine dernière|rispetto alla settimana scorsa|ggü. Vorwoche|较上周')
];
const TAGX=['The tags {عادة} (habit) and {سلسلة} (streak) are replaced automatically. Leave it empty for the original smart text.','Las etiquetas {عادة} (hábito) y {سلسلة} (racha) se sustituyen automáticamente. Déjalo vacío para el texto inteligente original.','Les balises {عادة} (habitude) et {سلسلة} (série) sont remplacées automatiquement. Laisse vide pour le texte intelligent d’origine.','I tag {عادة} (abitudine) e {سلسلة} (serie) vengono sostituiti automaticamente. Lascia vuoto per il testo intelligente originale.','Die Platzhalter {عادة} (Gewohnheit) und {سلسلة} (Serie) werden automatisch ersetzt. Leer lassen für den ursprünglichen Smart-Text.','标签 {عادة}（习惯）和 {سلسلة}（连续天数）会自动替换。留空则使用原始智能文本。'];
const TAGP=['Example: Start {عادة} now — your streak is {سلسلة} days','Ejemplo: empieza {عادة} ahora — tu racha es de {سلسلة} días','Exemple : commence {عادة} maintenant — ta série est de {سلسلة} jours','Esempio: inizia {عادة} ora — la tua serie è di {سلسلة} giorni','Beispiel: Starte jetzt {عادة} — deine Serie beträgt {سلسلة} Tage','示例：现在开始 {عادة} — 你已连续 {سلسلة} 天'];
const TAGA='{عادة} و{سلسلة} بيتبدلوا تلقائي. سيبه فاضي للنص الذكي الأصلي.',TAGB='مثال: ابدأ بـ{عادة} الآن — سلسلتك {سلسلة} يوم';
const REM='Reminder|Recordatorio|Rappel|Promemoria|Erinnerung|提醒'.split('|'),OPTW='optional|opcional|facultatif|facoltativo|optional|可选'.split('|');
const TOP='Top step|Paso clave|Étape clé|Passo chiave|Wichtigster Schritt|关键一步'.split('|');
const S1=['Do “$1” for just two minutes tomorrow to keep the rhythm.','Haz «$1» solo dos minutos mañana para mantener el ritmo.','Fais « $1 » seulement deux minutes demain pour garder le rythme.','Fai «$1» solo per due minuti domani per mantenere il ritmo.','Mach „$1“ morgen nur zwei Minuten, um im Rhythmus zu bleiben.','明天只做两分钟“$1”，保持节奏。'];
const S2=['Do the minimum version of “$1” tomorrow: ','Haz la versión mínima de «$1» mañana: ','Fais la version minimale de « $1 » demain : ','Fai la versione minima di «$1» domani: ','Mach morgen die Minimalversion von „$1“: ','明天做“$1”的最低版本：'];
const AR=/[\u0600-\u06FF]/,AL=/[\u0600-\u06FF]/;
const map=a=>{const m=new Map();a.forEach(r=>m.set(r[0],r));return m};
const mT=map(TXT),mA=map(ATTR),mO=map(OPT),mL=map(LVL);
const lead=/^[^\u0600-\u06FF]+/;
function cut(t,m,ix){const k0=t.trim();if(!k0)return null;const pre=(k0.match(lead)||[''])[0],key=k0.slice(pre.length);const r=m.get(key)||m.get(k0);if(!r)return null;const tr=r[ix+1];const had=m.get(k0);return t.replace(k0,had?tr:pre+tr)}
function swap(r,a,b){let i=r.indexOf(a);if(i<0)return r;let o='',k=0;while(i>=0){const Lb=i===0||!AL.test(r[i-1]),Rb=i+a.length>=r.length||!AL.test(r[i+a.length]);if(Lb&&Rb){o+=r.slice(k,i)+b;k=i+a.length;i=r.indexOf(a,k)}else i=r.indexOf(a,i+1)}return o+r.slice(k)}
function fix(){let L='ar';try{L=LGR()}catch(e){}if(L==='ar')return;const ix=LI[L];if(ix==null)return;
 const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;const ns=[];while(n=w.nextNode())ns.push(n);
 ns.forEach(n=>{const p=n.parentNode;if(!p||/^(SCRIPT|STYLE|TEXTAREA)$/.test(p.tagName))return;let v=n.nodeValue;if(!AR.test(v))return;const o=v;
  if(p.closest&&p.closest('[data-nt]'))return;
  let x=cut(v,mT,ix);if(x!=null){n.nodeValue=x;return}
  if(p.tagName==='OPTION'){x=cut(v,mO,ix);if(x!=null){n.nodeValue=x;return}}
  if(p.tagName==='LABEL'||p.tagName==='SPAN'||p.tagName==='DIV'){x=cut(v,mL,ix);if(x!=null){n.nodeValue=x;return}}
  if(v.trim()===TAGA){n.nodeValue=v.replace(TAGA,TAGX[ix]);return}
  let m=v.match(/^(\s*)تذكير \(([^)]*)\)(\s*)$/);if(m){n.nodeValue=m[1]+REM[ix]+' ('+OPTW[ix]+')'+m[3];return}
  m=v.match(/^(\s*🎯\s*)أهم خطوة:\s*نفّذ «([^»]*)» لدقيقتين غدًا لتحافظ على الإيقاع\.(\s*)$/);if(m){n.nodeValue=m[1]+TOP[ix]+': '+S1[ix].replace('$1',m[2])+m[3];return}
  m=v.match(/^(\s*🎯\s*)أهم خطوة:\s*نفّذ (?:النسخة الدنيا|Version الدنيا) من «([^»]*)» غدًا:\s*([\s\S]*)$/);if(m){n.nodeValue=m[1]+TOP[ix]+': '+S2[ix].replace('$1',m[2])+m[3];return}
  if(v.indexOf('🎯 أهم خطوة:')>=0)v=v.replace('أهم خطوة:',TOP[ix]+':');
  for(const r of PH)if(v.indexOf(r[0])>=0)v=swap(v,r[0],r[ix+1]);
  if(v!==o)n.nodeValue=v});
 document.querySelectorAll('[placeholder]').forEach(el=>{const t=el.getAttribute('placeholder');if(t&&t.trim()===TAGB)el.setAttribute('placeholder',TAGP[ix])});
 document.querySelectorAll('[title],[aria-label]').forEach(el=>['title','aria-label'].forEach(a=>{const t=el.getAttribute(a);if(t&&AR.test(t)){const r=mA.get(t.trim());if(r)el.setAttribute(a,r[ix+1])}}));
}
const _p=window.i18n||i18n;
window.i18n=i18n=function(){try{fix()}catch(e){}_p.apply(this,arguments);try{fix()}catch(e){}};
let tm=0;try{new MutationObserver(()=>{clearTimeout(tm);tm=setTimeout(()=>{try{fix()}catch(e){}},120)}).observe(document.body,{childList:true,subtree:true})}catch(e){}
try{i18n()}catch(e){}
}catch(e){console.error('hm-lang-fix-v15',e)}})();
;
/* ---- hm-note-reminders ---- */
/* 🔔 تذكيرات (إشعارات) للملاحظات: وقت + تكرار اختياري، تصل داخل التطبيق وعلى الجهاز، وعلى الموبايل حتى والتطبيق مقفول */
(function(){try{
const LG=()=>{try{return LGR()}catch(e){return 'ar'}};
window.nrmT=(a,b)=>LG()==='ar'?a:b;
const T=window.nrmT,STEP={d:1,w:7};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const okRm=v=>/^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(v||'');
function occ(d0,step,k){return new Date(d0.getFullYear(),d0.getMonth(),d0.getDate()+k*step,d0.getHours(),d0.getMinutes()).getTime()}
function latest(n,now){const d0=new Date(n.rm),step=STEP[n.rr];if(isNaN(d0)||!step||now<d0.getTime())return-1;
 let k=Math.floor((now-d0.getTime())/(step*864e5));while(k>=0&&occ(d0,step,k)>now)k--;while(occ(d0,step,k+1)<=now)k++;return k}
/* أقرب موعد قادم (للجدولة على الموبايل) */
window.nrmNextTs=function(n,now){if(!n||!okRm(n.rm))return 0;now=now||Date.now();const d0=new Date(n.rm);if(isNaN(d0))return 0;
 if(!STEP[n.rr]){const ts=d0.getTime();return(!n.rd&&ts>now)?ts:0}
 return occ(d0,STEP[n.rr],latest(n,now)+1)};
/* موعد استحق الآن ولم يُرسل بعد */
function dueTs(n,now){if(!n||!okRm(n.rm))return 0;const d0=new Date(n.rm);if(isNaN(d0))return 0;
 if(!STEP[n.rr]){const ts=d0.getTime();return(!n.rd&&ts<=now)?ts:0}
 const k=latest(n,now);if(k<0)return 0;const ts=occ(d0,STEP[n.rr],k);return ts>(+n.rd||0)?ts:0}
window.nrmBody=function(n){const t=String((n&&n.x)||'').replace(/\s+/g,' ').trim();return t?t.slice(0,140):T('حان موعد تذكير الملاحظة','Time for your note reminder')};
window.nrmUI=function(nt){nt=nt||{};const v=okRm(nt.rm)?nt.rm.slice(0,16):'';
 return `<div class="nrm" style="margin-top:8px"><label>🔔 ${T('تذكير بالملاحظة (إشعار)','Note reminder (notification)')} <span class="mut" style="font-weight:400">${T('اختياري','optional')}</span></label>
<div class="row" style="margin-top:4px"><input type="datetime-local" id="n_rm" value="${esc(v)}" style="flex:1;min-width:180px"><select id="n_rr"><option value="">${T('مرة واحدة','Once')}</option><option value="d" ${nt.rr==='d'?'selected':''}>${T('يوميًا','Daily')}</option><option value="w" ${nt.rr==='w'?'selected':''}>${T('أسبوعيًا','Weekly')}</option></select><button type="button" onclick="var a=document.getElementById('n_rm');if(a)a.value=''">✕</button></div></div>`};
window.nrmTag=function(x){if(!x||!okRm(x.rm))return'';const d0=new Date(x.rm);if(isNaN(d0))return'';
 let s='';try{s=d0.toLocaleString(LG()==='ar'?'ar-EG':undefined,{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}catch(e){s=x.rm.replace('T',' ')}
 const rp=x.rr==='d'?' · '+T('يوميًا','daily'):x.rr==='w'?' · '+T('أسبوعيًا','weekly'):'';const dn=(!x.rr&&x.rd)?' ✓':'';
 return `<span class="tag" style="background:#fff9;margin-inline-end:4px">🔔 ${esc(s)}${rp}${dn}</span>`};
const nat=()=>{try{const C=window.Capacitor;return!!(C&&C.isNativePlatform&&C.isNativePlatform())}catch(e){return false}};
function fire(n,late){const title='🔔 '+(n.t||T('تذكير بملاحظة','Note reminder')),body=(late?T('(فاتك الموعد) ','(missed) '):'')+nrmBody(n);
 try{if(typeof hmNotify==='function')hmNotify({k:'info',icon:'🔔',title:title,text:body,system:!nat()});else if(typeof toast==='function')toast(title+' — '+body)}catch(e){try{toast(title+' — '+body)}catch(x){}}
 try{if(!(S.set&&S.set.snd===false)&&typeof beep==='function')beep()}catch(e){}
 try{if(typeof tab!=='undefined'&&tab==='notes'&&typeof render==='function'&&!document.activeElement.closest('#nx_card'))render()}catch(e){}}
let busy=0;
function chk(){if(busy)return;busy=1;try{if(typeof S==='undefined'||!S||!Array.isArray(S.notes)){busy=0;return}
 if(S.set&&S.set.rem===false){busy=0;return}
 const now=Date.now();let ch=0;
 S.notes.forEach(n=>{const ts=dueTs(n,now);if(!ts)return;if(nat()&&now-ts<15e4)return;n.rd=ts;ch=1;
  if(!STEP[n.rr]||now-ts<6*36e5)fire(n,now-ts>3*60000)});
 if(ch){try{save()}catch(e){}}}catch(e){console.error('nrm',e)}busy=0}
setInterval(chk,15000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)chk()});window.addEventListener('focus',chk);
setTimeout(chk,3000);
}catch(e){console.error('hm-note-reminders',e)}})();
;
/* ---- hm-vbar-drag ---- */
/* شريط الصوت (🎙️ / ⏳ بنفّذ…) قابل للسحب في أي مكان على الشاشة */
(function(){try{
let ox=0,oy=0;
try{const s=JSON.parse(sessionStorage.getItem('hm_vbar_off')||'null');if(s){ox=+s.x||0;oy=+s.y||0}}catch(e){}
function clamp(el){try{el.style.translate=ox+'px '+oy+'px';const r=el.getBoundingClientRect(),W=innerWidth,H=innerHeight;
 let dx=0,dy=0;if(r.left<4)dx=4-r.left;else if(r.right>W-4)dx=W-4-r.right;if(r.top<4)dy=4-r.top;else if(r.bottom>H-4)dy=H-4-r.bottom;
 if(dx||dy){ox+=dx;oy+=dy;el.style.translate=ox+'px '+oy+'px'}}catch(e){}}
function att(el){if(el.__drg)return;el.__drg=1;el.style.touchAction='none';el.style.cursor='grab';clamp(el);
 let sx,sy,bx,by,on=0,pid=null;
 el.addEventListener('pointerdown',e=>{if(e.button&&e.button!==0)return;sx=e.clientX;sy=e.clientY;bx=ox;by=oy;on=0;pid=e.pointerId});
 el.addEventListener('pointermove',e=>{if(pid!==e.pointerId)return;const dx=e.clientX-sx,dy=e.clientY-sy;
  if(!on&&Math.hypot(dx,dy)>8){on=1;try{el.setPointerCapture(pid)}catch(x){}}
  if(on){ox=bx+dx;oy=by+dy;clamp(el);e.preventDefault()}});
 const end=e=>{if(pid!==e.pointerId)return;pid=null;if(on){try{sessionStorage.setItem('hm_vbar_off',JSON.stringify({x:ox,y:oy}))}catch(x){}
  const k=ev=>{ev.stopPropagation();ev.preventDefault()};el.addEventListener('click',k,{capture:true,once:true});setTimeout(()=>el.removeEventListener('click',k,true),300)}on=0};
 el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end)}
function scan(){const b=document.getElementById('vbar');if(b)att(b)}
new MutationObserver(scan).observe(document.body,{childList:true});scan();
}catch(e){console.error('hm-vbar-drag',e)}})();
;
/* ---- hm-ask-notif ---- */
/* أي مكان تفعّل فيه الإشعارات/التذكيرات: يطلب إذن الإشعارات الأول، ولو مفيش وقت يحط وقت افتراضي، ولو الإشعارات متقفلة من الإعدادات يفتحها */
(function(){try{
const nat=()=>{try{const C=window.Capacitor;return!!(C&&C.isNativePlatform&&C.isNativePlatform())}catch(e){return false}};
const LG=()=>{try{return LGR()}catch(e){return 'ar'}},T=(a,b)=>LG()==='ar'?a:b;
const say=m=>{try{toast(m)}catch(e){}};
const BLK=()=>say(T('⚠️ الإشعارات غير مسموحة — فعّلها من إعدادات الموبايل','⚠️ Notifications are blocked — enable them in your phone settings'));
window.hmAskNotif=async function(){
 try{
  if(nat()){let P;try{const C=window.Capacitor;P=(C.Plugins&&C.Plugins.HabitNotif)||C.registerPlugin('HabitNotif')}catch(e){}
   if(!P||typeof P.requestPermission!=='function')return;
   const r=await P.requestPermission();const ok=!!(r&&r.granted);if(!ok)BLK();return ok}
  if(window.Notification){
   if(Notification.permission==='granted')return true;
   if(Notification.permission==='denied'){BLK();return false}
   const p=await Notification.requestPermission();if(p!=='granted')BLK();return p==='granted'}
 }catch(e){}};
const pad=n=>String(n).padStart(2,'0');
document.addEventListener('change',e=>{try{
 const t=e.target;if(!t)return;const id=t.id||'',oc=(t.getAttribute&&t.getAttribute('onchange'))||'';
 const isTog=t.type==='checkbox'&&t.checked&&(id==='f_ro'||/sset\('rem'|hmNtfSet\('ntf'/.test(oc));
 if(isTog){
  if(id==='f_ro'){
   const r1=document.getElementById('f_r1');
   if(r1&&!r1.value){const d=new Date();d.setHours(d.getHours()+1,0,0,0);r1.value=pad(d.getHours())+':00'}
   try{if(S&&S.set&&(S.set.rem===false||S.set.ntf===false)){S.set.rem=true;S.set.ntf=true;save()}}catch(x){}}
  window.hmAskNotif();return}
 if((id==='f_r1'||id==='f_r2'||id==='qe_rt'||id==='n_rm')&&t.value){
  if(id==='f_r1'||id==='f_r2'){const ro=document.getElementById('f_ro');if(ro&&!ro.checked)ro.checked=true;
   try{if(S&&S.set&&(S.set.rem===false||S.set.ntf===false)){S.set.rem=true;S.set.ntf=true;save()}}catch(x){}}
  window.hmAskNotif()}
}catch(x){}},true);
}catch(e){console.error('hm-ask-notif',e)}})();
;
/* ---- hm-i18n-extra ---- */
/* ترجمة نصوص كانت بتفضل بالعربي في اللغات التانية (ورقة الرسم، تمييز/لون الخط، تقارير سابقة، المدرب المحلي...) */
(function(){try{
const IX={en:0,es:1,fr:2,it:3,de:4,zh:5};
const D={
'مدرب محلي (يعمل بدون إنترنت)':['Local coach (works offline)','Entrenador local (funciona sin conexión)','Coach local (fonctionne hors ligne)','Coach locale (funziona offline)','Lokaler Coach (funktioniert offline)','本地教练（离线可用）'],
'من بياناتك':['From your data','De tus datos','À partir de vos données','Dai tuoi dati','Aus deinen Daten','来自你的数据'],
'بصمة الوقت (محلي)':['Time fingerprint (local)','Huella de tiempo (local)','Empreinte horaire (locale)','Impronta oraria (locale)','Zeit-Fingerabdruck (lokal)','时间指纹（本地）'],
'فتح':['Open','Abrir','Ouvrir','Apri','Öffnen','打开'],
'🎨 ورقة':['🎨 Sheet','🎨 Hoja','🎨 Feuille','🎨 Foglio','🎨 Blatt','🎨 画布'],
'⚙️ الورقة':['⚙️ Sheet','⚙️ Hoja','⚙️ Feuille','⚙️ Foglio','⚙️ Blatt','⚙️ 画布'],
'تم ✓':['Done ✓','Listo ✓','Terminé ✓','Fatto ✓','Fertig ✓','完成 ✓'],
'✏️ قلم':['✏️ Pen','✏️ Lápiz','✏️ Stylo','✏️ Penna','✏️ Stift','✏️ 画笔'],
'🖍️ هايلايتر':['🖍️ Highlighter','🖍️ Resaltador','🖍️ Surligneur','🖍️ Evidenziatore','🖍️ Textmarker','🖍️ 荧光笔'],
'🧽 ممحاة':['🧽 Eraser','🧽 Borrador','🧽 Gomme','🧽 Gomma','🧽 Radierer','🧽 橡皮擦'],
'╱ خط':['╱ Line','╱ Línea','╱ Ligne','╱ Linea','╱ Linie','╱ 直线'],
'➜ سهم':['➜ Arrow','➜ Flecha','➜ Flèche','➜ Freccia','➜ Pfeil','➜ 箭头'],
'▭ مربع':['▭ Square','▭ Cuadrado','▭ Carré','▭ Quadrato','▭ Quadrat','▭ 方形'],
'◯ دائرة':['◯ Circle','◯ Círculo','◯ Cercle','◯ Cerchio','◯ Kreis','◯ 圆形'],
'✋ تحريك':['✋ Move','✋ Mover','✋ Déplacer','✋ Sposta','✋ Verschieben','✋ 移动'],
'⬜ فاضية':['⬜ Blank','⬜ En blanco','⬜ Vierge','⬜ Vuota','⬜ Leer','⬜ 空白'],
'📝 مسطّرة':['📝 Ruled','📝 Rayada','📝 Lignée','📝 A righe','📝 Liniert','📝 横线'],
'▦ مربعات':['▦ Grid','▦ Cuadrícula','▦ Quadrillée','▦ A quadretti','▦ Kariert','▦ 方格'],
'⁝⁝ نقاط':['⁝⁝ Dotted','⁝⁝ Punteada','⁝⁝ Pointillée','⁝⁝ Puntinata','⁝⁝ Gepunktet','⁝⁝ 点阵'],
'أبيض':['White','Blanco','Blanc','Bianco','Weiß','白色'],
'كريمي':['Cream','Crema','Crème','Crema','Creme','米色'],
'↔️ طولي/عرضي':['↔️ Portrait/Landscape','↔️ Vertical/Horizontal','↔️ Portrait/Paysage','↔️ Verticale/Orizzontale','↔️ Hoch-/Querformat','↔️ 竖向/横向'],
'لون':['Color','Color','Couleur','Colore','Farbe','颜色'],
'تمييز':['Highlight','Resaltado','Surlignage','Evidenziazione','Hervorhebung','高亮'],
'لون الخط':['Text color','Color del texto','Couleur du texte','Colore del testo','Textfarbe','字体颜色']
};
const PR=['🕘 Previous reports (#)','🕘 Informes anteriores (#)','🕘 Rapports précédents (#)','🕘 Report precedenti (#)','🕘 Frühere Berichte (#)','🕘 以往报告 (#)'];
const SV=['⏳ Saving attachments…','⏳ Guardando adjuntos…','⏳ Enregistrement des pièces jointes…','⏳ Salvataggio degli allegati…','⏳ Anhänge werden gespeichert…','⏳ 正在保存附件…'];
const AR=/[\u0600-\u06FF]/;
function tr(v,i){const t=v.trim();if(!t||!AR.test(t))return v;let r=null;const e=D[t];
 if(e)r=e[i];else{const m=t.match(/^🕘 تقارير سابقة \((\d+)\)$/);if(m)r=PR[i].replace('#',m[1]);else if(/^⏳ جارٍ .*المرفقات…$/.test(t))r=SV[i]}
 return r==null?v:v.replace(t,r)}
function run(){try{const L=LGR();if(L==='ar')return;const i=IX[L];if(i==null)return;
 const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
 while(n=w.nextNode()){const p=n.parentNode;if(!p||/^(SCRIPT|STYLE|TEXTAREA)$/.test(p.tagName))continue;const v=n.nodeValue;if(!AR.test(v))continue;const r=tr(v,i);if(r!==v)n.nodeValue=r}
 ['placeholder','title','aria-label'].forEach(a=>document.querySelectorAll('['+a+']').forEach(el=>{const v=el.getAttribute(a);if(v&&AR.test(v)){const r=tr(v,i);if(r!==v)el.setAttribute(a,r)}}))}catch(e){}}
let tm=0;const q=()=>{if(tm)return;tm=setTimeout(()=>{tm=0;run()},250)};
new MutationObserver(q).observe(document.body,{childList:true,subtree:true});
setTimeout(run,1500);
}catch(e){console.error('hm-i18n-extra',e)}})();
;
/* ---- hm-v2-mod ---- */
/* v2: تجميد السلسلة · ربط العادات · توقع الانتكاس · نسخ مشفّر · تصدير تقويم */
(function(){try{
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const act=()=>S.habits.filter(h=>!h.ar);
const done=(h,d)=>st(h,d)===1;
/* ---------- 1) تجميد السلسلة / أيام الراحة (٢ شهريًا) ---------- */
const FZ=2,mo=d=>d.slice(0,7);
const fzLeft=()=>FZ-Object.keys(S.frz||{}).filter(k=>mo(k)===mo(T)).length;
window.hmFreeze=function(){S.frz=S.frz||{};if(S.frz[date]){delete S.frz[date]}else{if(mo(date)!==mo(T)&&fzLeft()<=0){}if(Object.keys(S.frz).filter(k=>mo(k)===mo(date)).length>=FZ){toast('استهلكت أيام الراحة لهذا الشهر ('+FZ+')');return}S.frz[date]=1}save();render()};
function frzCard(){const on=!!(S.frz&&S.frz[date]);return `<div style="margin-bottom:10px"><b>🧊 تجميد السلسلة</b><div class="mut">يوم راحة مخطط لا يكسر سلاسلك. المتبقي هذا الشهر: ${Math.max(0,fzLeft())} من ${FZ}</div><button class="${on?'pri':''}" style="margin-top:6px" onclick="hmFreeze()">${on?'✅ هذا اليوم مجمّد — إلغاء':'🧊 جمّد هذا اليوم'}</button></div>`}
/* ---------- 2) ربط العادات (Habit Stacking) ---------- */
window.hmStkAdd=function(){const a=document.getElementById('stkA').value,b=document.getElementById('stkB').value;if(!a||!b||a===b){toast('اختر عادتين مختلفتين');return}S.stk=S.stk||[];if(S.stk.some(x=>x.a===a&&x.b===b)){toast('الربط موجود');return}S.stk.push({a,b});save();render()};
window.hmStkDel=function(i){(S.stk||[]).splice(i,1);save();render()};
function nudges(){return(S.stk||[]).map(x=>({a:hb(x.a),b:hb(x.b)})).filter(x=>x.a&&x.b&&!x.a.ar&&!x.b.ar&&done(x.a,date)&&st(x.b,date)===null?false:x.a&&x.b&&done(x.a,date)&&st(x.b,date)!==1&&st(x.b,date)!==null||(x.a&&x.b&&done(x.a,date)&&st(x.b,date)===null&&dayCls(x.b,date)==='pend'))}
function stkCard(){const opt=act().map(h=>`<option value="${h.id}">${esc(h.name)}</option>`).join('');const L=(S.stk||[]).map((x,i)=>{const a=hb(x.a),b=hb(x.b);if(!a||!b)return'';return `<div class="row sp"><span>بعد <b>${esc(a.name)}</b> ← <b>${esc(b.name)}</b> ${done(a,date)?'✅':''}${done(b,date)?'✅':''}</span><button onclick="hmStkDel(${i})">✕</button></div>`}).join('');
return `<div style="margin-bottom:10px"><b>🔗 ربط العادات</b><div class="mut">اربط عادة جديدة بعادة ثابتة: «بعد ... سأفعل ...»</div>${L}<div class="row" style="gap:6px;margin-top:6px"><select id="stkA">${opt}</select><span>←</span><select id="stkB">${opt}</select></div><button style="margin-top:6px" onclick="hmStkAdd()">➕ ربط</button></div>`}
/* ---------- 3) توقع الانتكاس (محلي، بدون إنترنت) ---------- */
function risk(h,d){const s0=[],wd=wIdx(d);let wf=0,wn=0,rf=0,rn=0;
for(let i=1;i<=84;i++){const x=addD(d,-i);if(x<h.created)break;const s=st(h,x);if(s===null||(S.frz&&S.frz[x]))continue;if(wIdx(x)===wd){wn++;if(s===0)wf++}if(i<=7){rn++;if(s===0)rf++}}
if(wn+rn<4)return null;const y=st(h,addD(d,-1)),p=.5*(wn?wf/wn:.3)+.35*(rn?rf/rn:.3)+.15*(y===0?1:0);return{p:Math.round(p*100),wf,wn,rf,rn,y:y===0}}
function riskCard(){if(date!==T)return'';const L=act().filter(h=>st(h,T)===null?dayCls(h,T)==='pend':st(h,T)!==1).map(h=>({h,r:risk(h,T)})).filter(x=>x.r&&x.r.p>=40).sort((a,b)=>b.r.p-a.r.p).slice(0,3);
if(!L.length)return'';const w=DAYS[wIdx(T)];
return `<div class="card" style="border-top:4px solid #e0546f"><h3>⚠️ عادات معرّضة للتعثّر اليوم</h3>${L.map(({h,r})=>{const why=[r.wn>=3&&r.wf/r.wn>=.4?`تتعثر غالبًا يوم ${w} (${r.wf} من ${r.wn})`:'',r.y?'فاتتك أمس':'',r.rn>=3&&r.rf/r.rn>=.4?`تعثرت ${r.rf} من آخر ${r.rn} أيام`:''].filter(Boolean).join(' · ');
const tiny=h.min?`ابدأ بالحد الأدنى: «${esc(h.min)}»`:'ابدأ بنسخة دقيقتين فقط';const c=typeof cur==='function'?cur(h):0;
return `<div style="margin:8px 0"><div class="row sp"><b>${esc(h.name)}</b><span class="tag">خطر ${r.p}%</span></div><div class="mut">${why||'نمطك الأخير يشير لاحتمال تعثر'}${c>=3?` · 🔥 سلسلة ${c}`:''}</div><div>💡 ${tiny}${h.em?` أو نسخة الطوارئ: «${esc(h.em)}»`:''}</div></div>`}).join('')}</div>`}
function stackNudgeCard(){if(date!==T)return'';const L=(S.stk||[]).map(x=>({a:hb(x.a),b:hb(x.b)})).filter(x=>x.a&&x.b&&!x.a.ar&&!x.b.ar&&done(x.a,T)&&st(x.b,T)!==1);if(!L.length)return'';return `<div class="card" style="border-top:4px solid var(--a2)"><h3>🔗 دورك الآن</h3>${L.map(x=>`<div>خلصت <b>${esc(x.a.name)}</b> ✅ ← ابدأ <b>${esc(x.b.name)}</b></div>`).join('')}</div>`}
/* ---------- 4) نسخة احتياطية مشفّرة (AES-GCM) + تقويم .ics ---------- */
const b64=u=>btoa(String.fromCharCode.apply(null,u)),ub=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function key(pw,salt){const m=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:210000,hash:'SHA-256'},m,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
function dl(name,blob){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000)}
window.hmEncExport=async function(){try{const pw=prompt('اختر كلمة سر للنسخة (لا يمكن استرجاعها لو نسيتها):');if(!pw||pw.length<6){toast('كلمة السر 6 أحرف على الأقل');return}try{saveFlush()}catch(x){}
const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),k=await key(pw,salt),ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},k,new TextEncoder().encode(JSON.stringify(S))));
dl('pdos-backup-'+T+'.enc.json',new Blob([JSON.stringify({v:1,s:b64(salt),i:b64(iv),c:b64(ct)})],{type:'application/json'}));toast('🔐 تم إنشاء نسخة مشفّرة')}catch(x){toast('تعذّر التشفير')}};
window.hmEncImport=function(){const f=document.createElement('input');f.type='file';f.accept='.json';f.onchange=async()=>{try{const o=JSON.parse(await f.files[0].text());const pw=prompt('كلمة سر النسخة:');if(!pw)return;const k=await key(pw,ub(o.s));const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:ub(o.i)},k,ub(o.c));const j=new TextDecoder().decode(pt);JSON.parse(j);if(!confirm('سيتم استبدال بياناتك الحالية بالنسخة. (تُحفظ نسخة من الحالية تلقائيًا). متابعة؟'))return;try{localStorage.setItem('pdos_pre_import',JSON.stringify(S))}catch(x){}localStorage.setItem(K,j);location.reload()}catch(x){toast('كلمة السر خاطئة أو الملف تالف')}};f.click()};
window.hmIcs=function(){const BY=['SA','SU','MO','TU','WE','TH','FR'],z=n=>String(n).padStart(2,'0'),d0=T.replace(/-/g,'');let o=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//PDOS//AR//EN','CALSCALE:GREGORIAN'];let n=0;
act().forEach(h=>{const r=(ver(h,T).rem)||{},ts=[r.t1,r.t2].filter(Boolean);if(!ts.length)return;const f=h.freq||{t:'daily'};if(f.t==='week'||f.t==='month')return;ts.forEach((t,i)=>{const hh=t.slice(0,2),mm=t.slice(3,5),em=(+hh*60+ +mm+15),rule=f.t==='days'&&(f.days||[]).length?'FREQ=WEEKLY;BYDAY='+f.days.map(x=>BY[x]).join(','):'FREQ=DAILY';
o.push('BEGIN:VEVENT','UID:'+h.id+'-'+i+'@pdos','DTSTAMP:'+d0+'T000000Z','DTSTART:'+d0+'T'+hh+mm+'00','DTEND:'+d0+'T'+z(Math.min(23,em/60|0))+z(em%60)+'00','RRULE:'+rule,'SUMMARY:'+String(h.name).replace(/[,;\n]/g,' '),'DESCRIPTION:'+String(h.min?'الحد الأدنى: '+h.min:'').replace(/[,;\n]/g,' '),'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+String(h.name).replace(/[,;\n]/g,' '),'TRIGGER:-PT0M','END:VALARM','END:VEVENT');n++})});
o.push('END:VCALENDAR');if(!n){toast('لا توجد عادات بتذكير لتصديرها');return}dl('habits.ics',new Blob([o.join('\r\n')],{type:'text/calendar'}));toast('📅 تم تصدير '+n+' موعد')};
function dataCard(){return `<div class="card"><h3>🔐 نسخ ومزامنة (متقدم)</h3><div class="mut">نسخة مشفّرة بكلمة سر (AES-256) تقدر ترفعها على Google Drive أو iCloud بأمان، وتستوردها على أي جهاز. وتصدير مواعيد التذكير لتقويم الهاتف.</div><div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px"><button onclick="hmEncExport()">🔒 نسخة مشفّرة</button><button onclick="hmEncImport()">📥 استعادة مشفّرة</button><button onclick="hmIcs()">📅 تصدير للتقويم (.ics)</button></div></div>`}
/* ---------- ربط الواجهة ---------- */
function wrapToday(n){const f=window[n];if(typeof f!=='function'||f.__v2)return;const w=function(){let h=f.apply(this,arguments);try{h=riskCard()+stackNudgeCard()+h+`<div class="card"><details><summary><b>🧠 أدوات ذكية</b> (تجميد · ربط العادات)</summary><div style="margin-top:10px">${frzCard()}${stkCard()}</div></details></div>`}catch(x){console.error('hm-v2',x)}return h};w.__v2=1;try{window[n]=w}catch(x){}}
wrapToday('vTodayN');
const vs=window.vSet;if(typeof vs==='function'&&!vs.__v2){const w=function(){let h=vs.apply(this,arguments);try{h+=dataCard()}catch(x){}return h};w.__v2=1;window.vSet=w;}
try{render()}catch(x){}
}catch(x){console.error('hm-v2',x)}})();
;
/* ---- hm-v3 ---- */
/* ===== v13: XP + تحديات + صعوبة تكيفية + عدادات رقمية + مشاركة + حماية البيانات + سجل أخطاء + وصولية ===== */
(function(){try{
const css=document.createElement('style');css.textContent=':focus-visible{outline:3px solid #6366f1!important;outline-offset:2px}button,select,input{min-height:40px}@media(prefers-contrast:more){.mut{opacity:1!important}.card{border:2px solid currentColor}}.v3bar{height:8px;border-radius:6px;background:rgba(128,128,128,.25);overflow:hidden;margin:6px 0}.v3bar>i{display:block;height:100%;background:linear-gradient(90deg,#34d399,#6366f1)}';document.head.appendChild(css);
const days=n=>{const a=[];for(let i=n-1;i>=0;i--)a.push(addD(T,-i));return a};
const frz=d=>!!(S.frz&&S.frz[d]);
const act=()=>S.habits.filter(h=>!h.ar);
const dayPct=d=>{if(frz(d))return null;const L=act().filter(h=>d>=h.created&&st(h,d)!==null);return L.length?L.filter(h=>st(h,d)===1).length/L.length:null};
/* 1) XP + مستويات + تحدي أسبوعي */
function xpTotal(){let n=0;(S.habits||[]).forEach(h=>{let d=h.created||T;for(let i=0;i<400&&d<=T;i++){if(st(h,d)===1)n++;d=addD(d,1)}});return n*10}
function xpCard(){if(date!==T)return'';const xp=xpTotal(),l=Math.floor(Math.sqrt(xp/100))+1,lo=(l-1)*(l-1)*100,hi=l*l*100,p=Math.round(100*(xp-lo)/(hi-lo));
const pc=days(7).map(dayPct),ok=pc.filter(x=>x!==null&&x>=.8).length,pf=pc.filter(x=>x!==null&&x>=.999).length;
const ch=Math.floor(Date.parse(T)/6048e5)%2?{t:'3 أيام مثالية (100%)',v:pf,g:3}:{t:'5 أيام بإنجاز 80% فأكثر',v:ok,g:5};
return `<div class="card" style="border-top:4px solid #6366f1"><div class="row sp"><b>🏅 المستوى ${l}</b><span class="tag">${xp} XP</span></div><div class="v3bar"><i style="width:${p}%"></i></div><div class="mut">باقي ${hi-xp} XP للمستوى ${l+1}</div><div style="margin-top:8px"><b>🎯 تحدي الأسبوع:</b> ${ch.t} — ${Math.min(ch.v,ch.g)}/${ch.g} ${ch.v>=ch.g?'✅':''}</div><div class="v3bar"><i style="width:${Math.min(100,100*ch.v/ch.g)}%"></i></div><button onclick="hmShare()">📤 شارك إنجازك</button></div>`}
/* 2) صعوبة تكيفية + أفضل/أسوأ يوم */
function adaptCard(){if(date!==T)return'';const o=[];act().forEach(h=>{let n=0,k=0;days(14).forEach(d=>{const s=st(h,d);if(s===null||frz(d)||d<h.created)return;n++;if(s===1)k++});if(n<10)return;const r=k/n;if(r>=.9)o.push([h,r,'🚀 ثابتة — جرّب ترفع الصعوبة'+(h.std?' إلى «'+esc(h.std)+'»':'')]);else if(r<=.4)o.push([h,r,'🪜 قلّلها للحد الأدنى'+(h.min?' «'+esc(h.min)+'»':'')+' أسبوع']) });
const w=[0,0,0,0,0,0,0],c=[0,0,0,0,0,0,0];days(56).forEach(d=>{const p=dayPct(d);if(p===null)return;w[wIdx(d)]+=p;c[wIdx(d)]++});const r=w.map((x,i)=>c[i]>=3?[x/c[i],i]:null).filter(Boolean).sort((a,b)=>a[0]-b[0]);
if(!o.length&&r.length<2)return'';return `<div class="card"><h3>🧭 اقتراحات ذكية</h3>${o.slice(0,3).map(x=>`<div style="margin:6px 0"><b>${esc(x[0].name)}</b> (${Math.round(x[1]*100)}%)<div class="mut">${x[2]}</div></div>`).join('')}${r.length>=2?`<div class="mut">أضعف يوم عندك: <b>${DAYS[r[0][1]]}</b> (${Math.round(r[0][0]*100)}%) · أقوى يوم: <b>${DAYS[r[r.length-1][1]]}</b> (${Math.round(r[r.length-1][0]*100)}%)</div>`:''}</div>`}
/* 3) عدادات رقمية */
const SP='▁▂▃▄▅▆▇█';
window.hmCntAdd=function(){const n=prompt('اسم العداد (مثلاً: مية)');if(!n)return;const u=prompt('الوحدة (كوب، صفحة، دقيقة)')||'',g=+prompt('الهدف اليومي (رقم)')||1;S.cnt=S.cnt||[];S.cnt.push({n:n.slice(0,40),u:u.slice(0,20),g,l:{}});save();render()};
window.hmCntInc=function(i,v){const c=(S.cnt||[])[i];if(!c)return;c.l[date]=Math.max(0,(c.l[date]||0)+v);save();render()};
window.hmCntDel=function(i){if(confirm('حذف العداد؟')){S.cnt.splice(i,1);save();render()}};
function cntCard(){const L=(S.cnt||[]).map((c,i)=>{const v=c.l[date]||0,sp=days(7).map(d=>SP[Math.min(7,Math.round(7*(c.l[d]||0)/c.g))]).join('');return `<div style="margin:8px 0"><div class="row sp"><b>${esc(c.n)}</b><span>${v}/${c.g} ${esc(c.u)} ${v>=c.g?'✅':''}</span></div><div class="v3bar"><i style="width:${Math.min(100,100*v/c.g)}%"></i></div><div class="row" style="gap:6px"><button onclick="hmCntInc(${i},-1)">−1</button><button onclick="hmCntInc(${i},1)">+1</button><button onclick="hmCntInc(${i},5)">+5</button><button onclick="hmCntDel(${i})">✕</button><span class="mut" style="letter-spacing:2px">${sp}</span></div></div>`}).join('');return `<div style="margin-top:8px">${L}<button onclick="hmCntAdd()">➕ عداد جديد</button></div>`}
/* 4) مشاركة إنجاز كصورة */
window.hmShare=async function(){try{const xp=xpTotal(),l=Math.floor(Math.sqrt(xp/100))+1,p=dayPct(T),best=Math.max(0,...act().map(h=>typeof cur==='function'?cur(h):0));const c=document.createElement('canvas');c.width=c.height=1080;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,1080,1080);g.addColorStop(0,'#34d399');g.addColorStop(1,'#6366f1');x.fillStyle=g;x.fillRect(0,0,1080,1080);x.fillStyle='#fff';x.textAlign='center';x.direction='rtl';x.font='bold 96px sans-serif';x.fillText('المستوى '+l,540,330);x.font='64px sans-serif';x.fillText(xp+' XP',540,430);x.font='bold 150px sans-serif';x.fillText((p===null?0:Math.round(p*100))+'%',540,640);x.font='56px sans-serif';x.fillText('إنجاز اليوم',540,720);x.fillText('🔥 أطول سلسلة: '+best+' يوم',540,860);x.font='40px sans-serif';x.fillText(T,540,990);
const b=await new Promise(r=>c.toBlob(r,'image/png')),f=new File([b],'habits-'+T+'.png',{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[f]}))await navigator.share({files:[f]});else{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=f.name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000)}}catch(e){toast('تعذّرت المشاركة')}};
/* 5) تذكير النسخ الاحتياطي (لحد ما تتوفر مزامنة سحابية) */
const eo=window.hmEncExport;if(typeof eo==='function'&&!eo.__v3){window.hmEncExport=async function(){const r=await eo.apply(this,arguments);try{localStorage.setItem('hm_bk_t',String(Date.now()))}catch(e){}return r};window.hmEncExport.__v3=1}
function bkCard(){if(date!==T)return'';let t=0;try{t=+localStorage.getItem('hm_bk_t')||0}catch(e){}if(Date.now()-t<12096e5||xpTotal()<200)return'';return `<div class="card" style="border-top:4px solid #f59e0b"><b>💾 خد نسخة احتياطية</b><div class="mut">بياناتك على الجهاز بس، ومفيش مزامنة سحابية. آخر نسخة مشفّرة: ${t?new Date(t).toLocaleDateString('ar'):'لم تُنشأ بعد'}</div><button onclick="hmEncExport()">🔒 نسخة مشفّرة الآن</button></div>`}
/* 6) سجل أخطاء محلي */
const lg=e=>{try{const a=JSON.parse(localStorage.getItem('hm_errlog')||'[]');a.push({t:new Date().toISOString(),m:String(e.message||e.reason||'').slice(0,200),l:e.lineno||0});localStorage.setItem('hm_errlog',JSON.stringify(a.slice(-20)))}catch(x){}};
addEventListener('error',lg);addEventListener('unhandledrejection',lg);
window.hmErrCopy=function(){try{navigator.clipboard.writeText(localStorage.getItem('hm_errlog')||'[]');toast('تم نسخ سجل الأخطاء')}catch(e){toast('تعذّر النسخ')}};
const errCard=()=>`<div class="card"><h3>🛠️ تشخيص</h3><div class="mut">سجل أخطاء محلي يساعد في إصلاح المشاكل.</div><button onclick="hmErrCopy()">📋 نسخ سجل الأخطاء</button></div>`;
/* ربط الواجهة */
function wrap(n,fn){const f=window[n];if(typeof f!=='function'||f.__v3)return;const w=function(){let h=f.apply(this,arguments);try{h=fn(h)}catch(x){console.error('hm-v3',x)}return h};w.__v3=1;try{window[n]=w}catch(x){}}
wrap('vTodayN',h=>bkCard()+xpCard()+h+adaptCard()+`<div class="card"><details><summary><b>📊 عدّادات رقمية</b> (مية · صفحات · دقائق)</summary>${cntCard()}</details></div>`);
wrap('vSet',h=>h+errCard());
try{render()}catch(x){}
}catch(x){console.error('hm-v3',x)}})();
