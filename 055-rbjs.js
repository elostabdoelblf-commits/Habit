/* ---- rbjs ---- */
(function(){
const R=window.render;
function lab(){const en=(typeof LG==='function'&&LG()==='en'),df=Math.round((new Date(date+'T12:00')-new Date(T+'T12:00'))/864e5),n=Math.abs(df);
  const dd=n>=3&&n<=10?n+' أيام':n+' يومًا',ar=df<0?(n===1?'أمس':n===2?'قبل يومين':'قبل '+dd):(n===1?'غدًا':n===2?'بعد يومين':'بعد '+dd);
  const e2=df<0?(n===1?'yesterday':n+' days ago'):(n===1?'tomorrow':'in '+n+' days');
  return en?'<span>⤺ Back to today</span><small>('+e2+')</small>':'<span>⤺ الرجوع إلى اليوم الحالي</span><small>('+ar+')</small>'}
function fix(){
  try{
    if(tab!=='today')return;const v=document.getElementById('v');if(!v)return;
    const old=v.querySelector(':scope>.rb-today');
    if(date===T){if(old)old.remove();return}
    const rb=v.querySelector(':scope>.ribbon');if(!rb)return;
    if(old){old.innerHTML=lab();if(old.previousElementSibling!==rb)rb.after(old);return}
    const b=document.createElement('button');b.type='button';b.className='rb-today';b.innerHTML=lab();
    b.onclick=function(){date=T;render();scrollTo(0,0)};rb.after(b);
  }catch(x){console.error('rb-today',x)}
}
window.render=render=function(){const r=R.apply(this,arguments);fix();requestAnimationFrame(fix);setTimeout(fix,400);return r};
try{fix()}catch(x){}
})();
