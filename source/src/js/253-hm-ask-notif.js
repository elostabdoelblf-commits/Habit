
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
 const t=e.target;if(!t)return;const id=t.id||'',oc=(t.getAttribute&&t.getAttribute('data-hm-change')||t.getAttribute('onchange'))||'';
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
