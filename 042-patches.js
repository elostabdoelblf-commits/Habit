/* ---- inline ---- */
(function(){try{const R=render;let on=0;window.render=render=function(){if(on)return;on=1;try{return R.apply(this,arguments)}finally{on=0}};render()}catch(x){console.error('final render',x)}})();
