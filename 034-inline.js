/* ---- inline ---- */
/*v13: reset habit progress (today / week / month / all)*/
(function(){
var NM={d:'اليوم',w:'الأسبوع الحالي',m:'الشهر الحالي',a:'كل التقدم'};
function inScope(k,t){if(t==='a')return true;if(t==='d')return k===T;if(t==='m')return k.slice(0,7)===T.slice(0,7);var w=wStart(T);return k>=w&&k<=addD(w,6)}
window.rpGo=function(id,t){
 var h=hb(id);if(!h||!NM[t])return;
 var msg='إعادة تقدم «'+h.name+'» — '+NM[t]+'؟'+(t==='a'?'\nسيُحذف كل سجل العادة وتبدأ درجتها من الصفر.':'\nسيُحذف تسجيل هذه الفترة لهذه العادة فقط.');
 if(!confirm(msg))return;
 var prev={},created=h.created,n=0;
 Object.keys(S.logs).forEach(function(k){
  var L=S.logs[k];if(!L||!L[id]||!inScope(k,t))return;
  prev[k]=L[id];n++;
  if(t!=='a'&&k<T)L[id]={l:-1,r:'reset',rs:1};else delete L[id];
  if(!Object.keys(L).length)delete S.logs[k]});
 if(t==='a')h.created=T;
 save();render();
 toast('🔄 تمت إعادة التقدم ('+NM[t]+')'+(n?' · '+n+' تسجيل':''),function(){
  Object.keys(S.logs).forEach(function(k){var L=S.logs[k];if(L&&L[id]&&L[id].rs){delete L[id];if(!Object.keys(L).length)delete S.logs[k]}});
  Object.keys(prev).forEach(function(k){S.logs[k]=S.logs[k]||{};S.logs[k][id]=prev[k]});
  h.created=created;save();render()})};
function inj(){
 if(tab!=='habits'||!ed||ed==='new')return;
 var v=document.querySelector('#v');if(!v||v.querySelector('#rp-card'))return;
 var h=hb(ed),f=v.querySelector('#f_prio'),c=f&&f.closest('.card');if(!h||!c)return;
 var b=function(t,l){return '<button type="button" onclick="rpGo(\''+h.id+'\',\''+t+'\')">'+l+'</button>'};
 c.insertAdjacentHTML('afterend','<div class="card" id="rp-card"><h3>🔄 إعادة تقدم العادة</h3><div class="mut">اختر الفترة التي تريد البدء فيها من جديد. يمكنك التراجع من الإشعار بعد التنفيذ.</div><div class="row" style="flex-wrap:wrap;gap:6px;margin-top:8px">'+b('d','اليوم')+b('w','الأسبوع الحالي')+b('m','الشهر الحالي')+b('a','إعادة كلية ⚠️')+'</div></div>')}
var _R=render;window.render=render=function(){var r=_R.apply(this,arguments);try{inj()}catch(x){}return r};
})();
