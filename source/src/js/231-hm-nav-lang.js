
/* Instant bottom-nav labels: the nav is static Arabic HTML, so non-Arabic -> non-Arabic switches could not be translated. Sets the 4 tab labels directly from a fixed table, synchronously on language change and after every i18n pass. Only display text changes. */
(function(){try{
const NV={ar:['اليوم','التحليل','العادات','المدرب'],en:['Today','Analysis','Habits','Coach'],es:['Hoy','Análisis','Hábitos','Coach'],fr:['Aujourd’hui','Analyse','Habitudes','Coach'],it:['Oggi','Analisi','Abitudini','Coach'],de:['Heute','Analyse','Gewohnheiten','Coach'],zh:['今天','分析','习惯','教练']};
const KEYS=['today','week','habits','coach'];
const lang=()=>{try{const l=LGR();return NV[l]?l:'ar'}catch(e){return'ar'}};
function nav(){try{const t=NV[lang()];KEYS.forEach((k,i)=>{const b=document.querySelector('nav button[data-t="'+k+'"]');if(!b)return;let n=null;b.childNodes.forEach(c=>{if(c.nodeType===3&&c.nodeValue.trim())n=c});if(n&&n.nodeValue!==t[i])n.nodeValue=t[i]})}catch(e){}}
const _i=window.i18n;if(typeof _i==='function'){window.i18n=i18n=function(){const r=_i.apply(this,arguments);nav();return r}}
const _s=window.sset;if(typeof _s==='function'){window.sset=sset=function(k){const r=_s.apply(this,arguments);if(k==='lang')nav();return r}}
const _r=window.render;if(typeof _r==='function'){window.render=render=function(){const r=_r.apply(this,arguments);nav();return r}}
nav();
}catch(e){console.error('hm-nav-lang',e)}})();
