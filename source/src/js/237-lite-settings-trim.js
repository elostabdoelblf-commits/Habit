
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
