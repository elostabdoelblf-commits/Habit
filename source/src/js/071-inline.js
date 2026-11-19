
/*v15: logging any past day counts instantly in habit + identity (auto-backdates habit start)*/
(function(){try{
var _put=put;
put=function(d,id,p){try{var b=hb(id);if(b&&d<T&&p&&(p.l===0||p.l>0)){if(d<b.created)b.created=d;if(b.sd&&d<b.sd)b.sd=d}}catch(x){}return _put.apply(this,arguments)};
}catch(x){console.error('v15',x)}})();
