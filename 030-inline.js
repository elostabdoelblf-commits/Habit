/* ---- inline ---- */
(function(){let q=0;const f=()=>{q=0;document.querySelectorAll('input[type=date],input[type=month]').forEach(i=>{if(i.lang!=='en-GB'){i.lang='en-GB';i.dir='ltr';i.style.textAlign='center'}})};
new MutationObserver(()=>{if(!q)q=requestAnimationFrame(f)}).observe(document.body,{childList:true,subtree:true});f()})();
