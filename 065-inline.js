/* ---- inline ---- */
/* TURBO: instant tab switching (keeps already-built tab views alive and swaps them in).
   Safe by design: any data save, any non-navigation render(), or 45s of age discards the cached views,
   so a cached view is only ever shown when it is identical to what a fresh render would produce. */
(function(){
const OK={today:1,week:1,habits:1,coach:1},TTL=45000;
let C={},rt=null,rpv=-1,rT=0,inNav=false;
const V=()=>document.getElementById('v');
const _r=render;
window.render=render=function(){
  if(!inNav)C={};
  const r=_r.apply(this,arguments);
  rt=tab;
  Promise.resolve().then(()=>{rpv=window.__pv;rT=performance.now()});
  return r};
function fresh(){return rt!=null&&OK[rt]&&rpv===window.__pv&&!ed&&performance.now()-rT<TTL}
function stash(){
  const v=V();if(!v||!fresh())return;
  const fr=document.createDocumentFragment();
  const e={fr,pv:window.__pv,t:rT,cls:v.className,seg:v.getAttribute('data-seg'),today:document.documentElement.classList.contains('t-today')};
  while(v.firstChild)fr.appendChild(v.firstChild);
  C[rt]=e}
window.__navHit=function(){
  const to=tab,e=C[to],v=V();
  if(!v||!e||!OK[to]||ed||to===rt||!fresh()||e.pv!==window.__pv||performance.now()-e.t>TTL)return false;
  stash();
  v.className=e.cls;if(e.seg==null)v.removeAttribute('data-seg');else v.setAttribute('data-seg',e.seg);
  document.documentElement.classList.toggle('t-today',e.today);
  if(v.replaceChildren)v.replaceChildren(e.fr);else{while(v.firstChild)v.removeChild(v.firstChild);v.appendChild(e.fr)}delete C[to];
  rt=to;rT=e.t;rpv=window.__pv;
  scrollTo(0,0);return true};
window.__navMiss=function(){
  if(tab!==rt)stash();
  inNav=true;try{render()}finally{inNav=false}};
})();
