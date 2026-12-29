/* 334-hm-bg-fresh.js — حماية من الكتابة بحالة قديمة: الـWebView المخفي لسايرون بيفضل شغّال مدة (45 دقيقة) وبيحتفظ بنسخة S قديمة؛
   لو نفّذ أمر بعد ما التطبيق الأساسي سجّل عادات، كان بيكتب النسخة القديمة فوق ويمسح الإنجاز. دلوقتي: قبل أي أمر (وقبل أي حفظ) بيقرا آخر نسخة من التخزين. */
(function(){try{
if(!window.__hmBg)return;
window.__hmFresh=function(){try{const raw=localStorage.getItem(K);if(raw==null||raw===window.__lr)return false;let n=JSON.parse(raw);try{n=window.__nzNorm?window.__nzNorm(n):n}catch(e){}if(!n||typeof n!=='object')return false;
Object.keys(S).forEach(k=>{delete S[k]});Object.assign(S,n);window.__lr=raw;window.__lw=raw;try{window.__pv++}catch(e){}return true}catch(e){return false}};
['hmBgRun','hmBgLocal'].forEach(function(nm){var o=window[nm];if(typeof o!=='function'||o.__fresh)return;var w=function(){try{window.__hmFresh()}catch(e){}return o.apply(this,arguments)};w.__fresh=1;window[nm]=w});
}catch(x){console.error('hm-bg-fresh',x)}})();
