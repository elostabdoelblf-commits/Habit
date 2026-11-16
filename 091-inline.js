/* ---- inline ---- */
/* النسخة المبسطة: إخفاء الصوت والكتابة الفورية من قائمة + */
(function(){const strip=m=>{try{if(!(window.S&&S.set&&S.set.lite)&&!document.documentElement.classList.contains('lite'))return;m.querySelectorAll('.adr').forEach(b=>{const o=b.getAttribute('onclick')||'';if(/^(voiceOpen|instantOpen)\(/.test(o))b.remove()})}catch(x){}};
new MutationObserver(ms=>{ms.forEach(r=>r.addedNodes.forEach(n=>{if(n.nodeType===1&&n.id==='addm')strip(n)}))}).observe(document.body||document.documentElement,{childList:true});})();
