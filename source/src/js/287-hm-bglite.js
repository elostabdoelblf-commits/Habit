/* وضع صوتي خارج التطبيق (?hmbg=1): الصفحة مخفية، فمفيش داعي لإعادة رسم الواجهة بعد كل أمر.
   البيانات والتنفيذ شغّالين زي ما هم؛ بس render بقت فاضية بعد ما التحميل يخلص. */
(function(){if(!window.__hmBg)return;var f=function(){};try{render=f}catch(e){}window.render=f;try{window.hmNotifSync=f;window.hmNotifDrain=f}catch(e){}})();
