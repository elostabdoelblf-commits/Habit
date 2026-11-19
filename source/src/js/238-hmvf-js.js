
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
