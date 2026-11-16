/* ---- inline ---- */
(function(){
function hideRest(){try{if(tab!=='habits'||!ed)return;const v=document.getElementById('v');if(!v)return;
const nm=document.getElementById('f_name');if(!nm)return;const card=nm.closest('#v>*');if(!card)return;
const keep=new Set([card]);const pr=card.previousElementSibling;if(pr&&pr.tagName==='H2')keep.add(pr);
[...v.children].forEach(c=>{const k=keep.has(c)||c.classList.contains('fbar')||c.id==='rp-card';c.classList.toggle('hb-hide',!k)})}catch(x){}}
const R=render;render=function(){const r=R.apply(this,arguments);hideRest();return r};
let q=0;const v=document.getElementById('v');if(v)new MutationObserver(()=>{if(q||tab!=='habits'||!ed)return;q=requestAnimationFrame(()=>{q=0;hideRest()})}).observe(v,{childList:true});
hideRest();
})();
