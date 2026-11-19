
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
