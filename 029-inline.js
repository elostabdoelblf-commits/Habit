/* ---- inline ---- */
(function(){const n=document.querySelector('nav');if(!n)return;
n.addEventListener('pointerdown',ev=>{const b=ev.target.closest('button[data-t]');if(!b||ev.button>0||b.dataset.t===tab)return;b.__pd=Date.now();tab=b.dataset.t;n.querySelectorAll('button[data-t]').forEach(x=>x.classList.toggle('on',x===b));const tk=window.__nvT=(window.__nvT||0)+1;if(window.__navHit&&window.__navHit())return;requestAnimationFrame(()=>setTimeout(()=>{if(tk!==window.__nvT)return;if(window.__navMiss)window.__navMiss();else render();scrollTo(0,0)},0))},{passive:true});
n.addEventListener('click',ev=>{const b=ev.target.closest('button[data-t]');if(b&&Date.now()-(b.__pd||0)<700){ev.stopImmediatePropagation();ev.preventDefault()}},true);
document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&typeof closeSheet==='function')try{closeSheet()}catch(x){}});
})();
