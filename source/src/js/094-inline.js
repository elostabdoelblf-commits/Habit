
/*v17.7: opening the habit form lands on the "إضافة / تعديل" heading (identities section stays above, reachable by scrolling up)*/
(function(){try{
var _r=render,last=null;
function goForm(){try{var v=document.getElementById('v');if(!v||tab!=='habits'||!ed)return;
 var hs=[].slice.call(v.querySelectorAll('h2')).filter(function(h){return /^(إضافة|تعديل)$/.test((h.textContent||'').trim())})[0];if(!hs)return;
 var bar=v.querySelector('.fbar'),off=bar?bar.getBoundingClientRect().height+(parseFloat(bar.style.top)||0):56;
 var y=hs.getBoundingClientRect().top+window.scrollY-off-6;window.scrollTo(0,Math.max(0,y))}catch(x){}}
window.render=render=function(){var r=_r.apply(this,arguments);try{if(tab==='habits'&&ed){if(last!==ed){last=ed;setTimeout(goForm,0);setTimeout(goForm,90);setTimeout(goForm,260)}}else last=null}catch(x){}return r};
}catch(x){console.error('v17.7',x)}})();
