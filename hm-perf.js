/* HABIT MENTALITY — Boot cover: يخفي الشاشة القديمة اللي بتظهر لثواني أول ما التطبيق يفتح، ويظهر التطبيق لما الشاشة النهائية تجهز (أو بعد 4 ثواني كحد أقصى) */
(function(){try{
var d=document,h=d.documentElement;if(!h||h.classList.contains('hm-ok'))return;
var st=d.createElement('style');st.id='hm-cover-css';
st.textContent='html:not(.hm-ok){background:#0f1a1f!important}html:not(.hm-ok) body{opacity:0!important;visibility:hidden!important}';
(d.head||h).appendChild(st);
var done=false;function ok(){if(done)return;done=true;h.classList.add('hm-ok');try{clearInterval(iv)}catch(e){}}
function ready(){try{return !!d.querySelector('#v .hm-stats')}catch(e){return false}}
var iv=setInterval(function(){if(ready())setTimeout(ok,60)},40);
setTimeout(ok,4000);
}catch(e){try{document.documentElement.classList.add('hm-ok')}catch(x){}}})();

/* HABIT MENTALITY — Perf guard: يشتغل قبل باقي السكربتات. بيجمّع (throttle) مراقبات DOM الثقيلة اللي على كل الصفحة
   عشان تشتغل مرة كل ~150ms بدل مع كل تغيير. التعطيل: localStorage.setItem('hm_noperf','1') */
(function(){'use strict';try{
if(window.__hmPerf)return;try{if(localStorage.getItem('hm_noperf')==='1')return}catch(x){}
var MO=window.MutationObserver;if(!MO)return;window.__hmPerf=1;
function P(cb){var heavy=false,pend=[],t=0,last=0,self=this;
 var inner=new MO(function(recs,o){
  if(!heavy){cb.call(self,recs,o);return}
  pend=pend.concat(recs);if(pend.length>3000)pend=pend.slice(-3000);if(t)return;
  t=setTimeout(function(){t=0;last=Date.now();var r=pend;pend=[];try{cb.call(self,r,o)}catch(e){console.error('hm-perf',e)}},Math.max(40,150-(Date.now()-last)))});
 this.observe=function(n,o){if(o&&o.subtree&&(n===document.body||n===document.documentElement))heavy=true;return inner.observe(n,o)};
 this.disconnect=function(){clearTimeout(t);t=0;pend=[];return inner.disconnect()};
 this.takeRecords=function(){var r=pend.concat(inner.takeRecords());pend=[];return r}}
P.prototype=MO.prototype;window.MutationObserver=P;
}catch(e){}})();
