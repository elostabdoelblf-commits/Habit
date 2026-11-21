(function(){window.hmNativeMissing=function(n){try{var C=window.Capacitor;return!!(C&&C.isNativePlatform&&C.isNativePlatform()&&typeof C.isPluginAvailable==='function'&&!C.isPluginAvailable(n))}catch(e){return false}}})();

/* طلبات render اللي بتتعمل في آخر كل موديول أثناء تحميل الصفحة بتتجمّع في render واحد في الآخر (257-hm-bootdone) بدل ~10 إعادة رسم. */
window.__hmBootDone=false;window.__hmPend=0;window.__hmRq=function(){if(window.__hmBootDone){try{render()}catch(e){}}else window.__hmPend=1};
