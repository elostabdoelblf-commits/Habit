
/* تسريع تغيير اللغة: دمج مرات الترجمة المتكررة (كانت ~19 مرة لكل رسم) في تمريرة واحدة + تمريرة فورية عند اختيار لغة */
(function(){try{
if(typeof i18n!=='function'||window.__hmLF)return;window.__hmLF=1;
const base=i18n;let last=0,tm=null;
const fast=function(){const n=performance.now();if(n-last>80){last=n;clearTimeout(tm);return base.apply(this,arguments)}
clearTimeout(tm);tm=setTimeout(()=>{last=performance.now();try{base()}catch(x){}},60)};
window.i18n=i18n=fast;
const _s=window.sset;if(typeof _s==='function'){window.sset=sset=function(k,v){const r=_s.apply(this,arguments);if(k==='lang'){clearTimeout(tm);last=performance.now();try{base()}catch(x){}try{toast('🌐 '+(((LANGS||[]).find(x=>x[0]===v)||[])[1]||v))}catch(x){}}return r}}
}catch(x){console.error('hm-lang-fast',x)}})();
