
/* لو التطبيق ما اشتغلش من أول مرة (شاشة فاضية أو خطأ مبكر) يعيد التحميل تلقائيًا مرة واحدة */
(function(){var K='hm_wd_try',booted=false;
function ss(f){try{return f()}catch(e){return null}}
function tried(){return ss(function(){return sessionStorage.getItem(K)})==='1'}
function retry(){if(booted||tried())return;ss(function(){sessionStorage.setItem(K,'1')});location.reload()}
window.__hmBootOk=function(){if(booted)return;booted=true;setTimeout(function(){ss(function(){sessionStorage.removeItem(K)})},8000)};
window.addEventListener('error',function(e){if(!booted&&!(e&&e.target&&e.target!==window))setTimeout(retry,400)});
setTimeout(function(){var v=document.getElementById('v');if(v&&v.children.length&&typeof window.render==='function'){window.__hmBootOk()}else retry()},4500);
})();
