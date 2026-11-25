
/*v15: day-points mode — 'up' (start 0, rises) or 'down' (start at max, drops on misses)*/
(function(){try{
var _p0=pts;
pts=function(ds){
 var m=(S.set&&S.set.dayMode)||'up';
 if(m!=='down'||!ds||ds.length!==1)return _p0.apply(this,arguments);
 var d=ds[0],a=0,b=0,past=d<T;
 S.habits.forEach(function(h){
  if(h.ar)return;
  var v=ver(h,d),f=v.freq||{},l=lg(d,h.id);
  if(f.t==='week'||f.t==='month'){
   if(d>=v.created&&d<=TE()&&inWin(v,d))b+=hp(v)*f.n/(f.t==='week'?7:30.4);
   if(l&&l.l>0)a+=hp(v)*FA[l.l];
   return}
  if(l&&l.l===-1)return;
  if(d<h.created&&d<T&&!(l&&l.l!=null))return;
  if(!inWin(v,d))return;
  if(f.t==='days'&&!(f.days||[]).includes(wIdx(d))&&!(l&&l.l>0))return;
  var w=hp(v);b+=w;
  if(l&&l.l>0)a+=w*Math.min(1,FA[l.l]);
  else if(!(l&&l.l===0)&&!past)a+=w;
 });
 ((S.days[d]||{}).tasks||[]).forEach(function(t){var q=+t.p||0;b+=q;if(t.d||!past)a+=q});
 return[Math.round(a),Math.round(b)]};
}catch(x){console.error('v15 mode',x)}})();
