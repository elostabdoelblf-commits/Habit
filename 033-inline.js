/* ---- inline ---- */
/*v13: instant refresh — any save re-renders the visible numbers immediately*/
(function(){
var KEY='pdos_v1',TABS=['today','habits','week','cal','coach','ach','exps','set'],dirty=0,busy=0,tm=null,last=null;
function idle(){var a=document.activeElement;return !document.hidden&&!(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))&&TABS.indexOf(tab)>-1}
function run(){tm=null;if(!dirty||!idle())return;busy=1;try{render()}catch(x){}busy=0;dirty=0}
function sched(delay){if(tm)clearTimeout(tm);tm=setTimeout(run,delay)}
var _s=Storage.prototype.setItem;
Storage.prototype.setItem=function(k,v){var r=_s.apply(this,arguments);try{if(k===KEY&&!busy&&v!==last){last=v;dirty=1;sched(0)}}catch(x){}return r};
var _R=render;window.render=render=function(){var r=_R.apply(this,arguments);if(!busy)dirty=0;return r};
addEventListener('focusout',function(){if(dirty)sched(400)});
document.addEventListener('change',function(){if(dirty)sched(400)});
})();
