/* لو التطبيق ما اشتغلش من أول مرة (شاشة فاضية أو خطأ مبكر) يعيد التحميل تلقائيًا مرة واحدة.
   مهم: البطء مش فشل. على الموبايل البطيء أول تشغيل (cold start) ممكن ياخد أكتر من 4.5 ثانية، وإعادة التحميل في نص الإقلاع
   كانت بتضيّع الوقت وتبان كإن التطبيق «مفتحش من أول مرة». دلوقتي مفيش إعادة تحميل طول ما الصفحة لسه بتتحمّل (readyState=loading)،
   ولا بعد خطأ بسيط لو التطبيق قام فعلاً. السقف الأقصى للانتظار 40 ثانية. */
(function(){var K='hm_wd_try',booted=false,t0=Date.now(),MAX=40000;
function ss(f){try{return f()}catch(e){return null}}
function tried(){return ss(function(){return sessionStorage.getItem(K)})==='1'}
function up(){if(/[?&]hmbg=1/.test(location.search))return true;var v=document.getElementById('v');return !!(v&&v.children.length&&typeof window.render==='function')}
function retry(){if(booted||tried())return;ss(function(){sessionStorage.setItem(K,'1')});location.reload()}
function splash(){var e=document.getElementById('hm-boot');if(e&&e.parentNode)e.parentNode.removeChild(e)}
/* شاشة التحميل: بتتشال أول ما أول رسم يظهر (أو بعد 20 ثانية كحد أقصى) */
(function p(){if(up()||Date.now()-t0>20000){splash();return}setTimeout(p,100)})();
window.__hmBootOk=function(){splash();if(booted)return;booted=true;setTimeout(function(){ss(function(){sessionStorage.removeItem(K)})},8000)};
/* بيتحقق: لو قام → تمام، لو لسه بيتحمّل → استنى، لو الصفحة خلصت تحميل وما قامتش → أعد التحميل مرة */
function check(){if(booted)return;if(up()){window.__hmBootOk();return}
  var el=Date.now()-t0;
  if(typeof window.render==='function'&&el<15000){setTimeout(check,1500);return} /* الكود اشتغل والرسم لسه async: استنى */
  if(document.readyState!=='complete'&&el<MAX){setTimeout(check,1500);return}
  retry()}
window.addEventListener('error',function(e){if(!booted&&!(e&&e.target&&e.target!==window))setTimeout(check,1500)});
setTimeout(check,4500);
})();
