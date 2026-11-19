
/*keep optional-details panels open across re-renders until the user closes them*/
(function(){try{
function keys(cb){var v=document.getElementById('v');if(!v)return;var cnt={};v.querySelectorAll('details').forEach(function(d){var c=d.closest('.card'),h=c&&c.querySelector('h3'),sm=d.querySelector('summary'),b=(h?h.textContent:'')+'|'+(sm?sm.textContent:''),n=cnt[b]=(cnt[b]||0)+1;cb(d,b+'#'+n)})}
var _R=render;window.render=render=function(){var o={};try{keys(function(d,k){if(d.open)o[k]=1})}catch(x){}var r=_R.apply(this,arguments);try{keys(function(d,k){if(o[k])d.open=true})}catch(x){}return r};
}catch(x){console.error('details keep',x)}})();
