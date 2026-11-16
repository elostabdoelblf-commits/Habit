/* ---- inline ---- */
/*v17.7: opening the habit form lands on the "إضافة / تعديل" heading (identities section stays above, reachable by scrolling up)*/
(function(){try{
var _r=render,last=null;
function goForm(){try{var v=document.getElementById('v');if(!v||tab!=='habits'||!ed)return;
 var hs=[].slice.call(v.querySelectorAll('h2')).filter(function(h){return /^(إضافة|تعديل)$/.test((h.textContent||'').trim())})[0];if(!hs)return;
 var bar=v.querySelector('.fbar'),off=bar?bar.getBoundingClientRect().height+(parseFloat(bar.style.top)||0):56;
 var y=hs.getBoundingClientRect().top+window.scrollY-off-6;window.scrollTo(0,Math.max(0,y))}catch(x){}}
window.render=render=function(){var r=_r.apply(this,arguments);try{if(tab==='habits'&&ed){if(last!==ed){last=ed;setTimeout(goForm,0);setTimeout(goForm,90);setTimeout(goForm,260)}}else last=null}catch(x){}return r};
}catch(x){console.error('v17.7',x)}})();
;
/* ---- inline ---- */
/*v17.8: icon set — remove requested icons, add تعلّم / عبادة / رياضة / تدريب*/
(function(){try{
var N=function(t){return String(t||'').replace(/[\u064B-\u0652\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').trim()};
var RM=['جري','مشي','اطاله','دراجه','فيتامينات','صلاه','قران','دعاء','استحمام','فاكهه','طبخ صحي','ترك القهوه','برمجه','استماع','ترتيب السرير','كره','سباحه','موسيقي'].map(N);
var keep=IC.filter(function(x){var l=N(x[1]);return !RM.some(function(k){return l.indexOf(k)>-1})});
var ADD=[['🧠','تعلّم'],['🕌','عبادة'],['🏅','رياضة'],['🏋️','تدريب']];
var front=[];ADD.forEach(function(a){if(!keep.some(function(x){return N(x[1])===N(a[1])}))front.push(a)});
var kept=ADD.map(function(a){return keep.filter(function(x){return N(x[1])===N(a[1])})[0]}).filter(Boolean);
var rest=keep.filter(function(x){return kept.indexOf(x)<0});
IC.length=0;kept.concat(front).forEach(function(a){IC.push(a)});rest.forEach(function(a){IC.push(a)});
window.__icRefresh=function(){try{if(typeof render==='function')render()}catch(x){}};
}catch(x){console.error('v17.8 icons',x)}})();
