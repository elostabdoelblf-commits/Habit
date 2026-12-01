
/* الإعدادات > متقدم: تثبيت اختصار «سايرون» على الشاشة الرئيسية (خارج التطبيق) */
(function(){try{
const nat=()=>{try{return !!(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform())}catch(e){return false}};
const plug=()=>{try{const C=window.Capacitor;return (C.Plugins&&C.Plugins.HmVoicePin)||C.registerPlugin('HmVoicePin')}catch(e){return null}};
const say=m=>{try{toast(m)}catch(e){alert(m)}};
window.hmVoicePin=async function(){
  if(!nat()){say('الميزة متاحة في تطبيق الأندرويد فقط');return}
  try{const P=plug(),r=await P.pin();
    if(r&&r.supported===false)say('الشاشة الرئيسية عندك ما بتدعمش التثبيت التلقائي — اضغط مطولًا على أيقونة التطبيق واسحب «سايرون» لأي مكان');
    else if(r&&r.requested===false)say('تعذر طلب التثبيت — جرّب تاني أو اسحب «سايرون» من ضغطة الأيقونة المطولة');
    else say('وافق على إضافة «سايرون» في النافذة اللي ظهرت')
  }catch(e){say('تعذر الإضافة — حدّث التطبيق لآخر نسخة')}
};
function mount(){const root=document.getElementById('sdash');if(!root||document.getElementById('hm-vp'))return;const body=root.children[1]||root;
  const c=document.createElement('div');c.className='card';c.id='hm-vp';
  c.innerHTML='<h3>🎙️ سايرون — اطلب أي حاجة</h3><div class="mut" style="margin:6px 0 10px">أضف أيقونة «سايرون» في أي مكان على شاشة الموبايل. اضغطها من بره التطبيق، اتكلم بطلبك، وتختفي النافذة وبعد التنفيذ يوصلك إشعار.</div><button class="pri" data-hm-click="hmVoicePin()">📌 أضف «سايرون» للشاشة الرئيسية</button>';
  body.insertBefore(c,body.firstChild)}
const _r=render;render=function(){_r.apply(this,arguments);try{if(tab==='set'&&window.__setSec==='adv')mount()}catch(x){console.error('hm-voice-pin',x)}};
}catch(e){console.error('hm-voice-pin',e)}})();
