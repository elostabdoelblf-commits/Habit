
(function(){try{let l=0;addEventListener('scroll',()=>{const y=scrollY>16;if(y!==l){l=y;document.body.classList.toggle('sc',y)}},{passive:true});
document.addEventListener('click',e=>{if(navigator.vibrate&&e.target.closest&&e.target.closest('.lv button,nav button,.pri'))navigator.vibrate(8)},true);
const m=document.querySelector('meta[name=theme-color]'),u=()=>{const c=getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();if(m&&c)m.content=c};window.__tc=u;u();
new MutationObserver(u).observe(document.documentElement,{attributes:true,attributeFilter:['style','data-theme']})}catch(x){}})();
