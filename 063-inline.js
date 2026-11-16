/* ---- inline ---- */
/* منحنى الإنجاز تفاعلي: المس/اسحب لرؤية اليوم، وارفع إصبعك لفتحه في التقويم */
(function(){
 const W=340,H=232,WD=['السبت','الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة'];
 let cur=null,down=false;
 const col=v=>v>=80?'#2fbf71':v>=60?'#f5b83d':'#ef5b5b';
 function pts(svg){if(!svg.__p){try{svg.__p=JSON.parse(svg.dataset.pts)}catch(x){svg.__p=[]}}return svg.__p}
 function show(svg,ev){
  const P=pts(svg);if(!P.length)return;
  const r=svg.getBoundingClientRect(),x=(ev.clientX-r.left)/r.width*W;
  let b=P[0];for(const p of P)if(Math.abs(p[0]-x)<Math.abs(b[0]-x))b=p;
  cur=b;
  const box=svg.closest('.an2-ch'),tip=box.querySelector('.an2-tip'),br=box.getBoundingClientRect(),ns='http://www.w3.org/2000/svg';
  let g=svg.querySelector('#an2-hv');
  if(!g){g=document.createElementNS(ns,'g');g.id='an2-hv';g.innerHTML='<line y1="26" y2="190" stroke="currentColor" stroke-width="1.2" stroke-dasharray="3 3" opacity=".5"/><circle r="7" fill="none" stroke-width="2.5"/>';svg.appendChild(g)}
  const hasValue=b[2]!=null, c=hasValue?col(b[2]):'var(--mut)';
  g.firstChild.setAttribute('x1',b[0]);g.firstChild.setAttribute('x2',b[0]);
  const ci=g.lastChild;ci.setAttribute('cx',b[0]);ci.setAttribute('cy',b[1]);ci.setAttribute('stroke',c);
  let wd='';if(b[4]){const dt=new Date(b[4]+'T12:00:00');if(!isNaN(dt))wd=WD[(dt.getDay()+1)%7]}
  tip.style.setProperty('--tc',c);
  tip.innerHTML='<b>'+(hasValue?b[2]+'%':'—')+'</b>'+(wd?wd+' · ':'')+b[3]+(b[4]?'<small>'+(hasValue?'ارفع إصبعك لفتح اليوم في التقويم':'لا توجد بيانات لهذا اليوم · ارفع إصبعك لفتحه في التقويم')+'</small>':'');
  tip.hidden=false;
  const px=r.left-br.left+b[0]/W*r.width,py=r.top-br.top+b[1]/H*r.height,tw=tip.offsetWidth;
  tip.style.left=Math.max(tw/2+2,Math.min(br.width-tw/2-2,px))+'px';
  tip.style.top=Math.max(0,py-tip.offsetHeight-14)+'px';
 }
 function hide(svg){const t=svg.closest('.an2-ch').querySelector('.an2-tip');if(t)t.hidden=true;const g=svg.querySelector('#an2-hv');if(g)g.remove();cur=null}
 const S_=e=>e.target.closest&&e.target.closest('.an2-chart[data-pts]');
 let activeSvg=null,activePointer=null;
 document.addEventListener('pointerdown',e=>{
  const s=S_(e);if(!s)return;
  down=true;activeSvg=s;activePointer=e.pointerId;
  try{s.setPointerCapture(e.pointerId)}catch(x){}
  show(s,e);
 },true);
 document.addEventListener('pointermove',e=>{
  const s=(down&&e.pointerId===activePointer)?activeSvg:S_(e);
  if(s)show(s,e);
 },true);
 document.addEventListener('pointerup',e=>{
  const s=(down&&e.pointerId===activePointer)?activeSvg:S_(e);
  if(!s||!down)return;
  /* Resolve the exact point under the finger at release, then open its date. */
  show(s,e);
  const selected=cur;
  down=false;activeSvg=null;activePointer=null;
  hide(s);
  if(selected&&selected[4]&&typeof window.calsel==='function'){
   window.__anSegSet('cal');
   window.calsel(selected[4]);
   requestAnimationFrame(()=>{
    const box=document.querySelector('#anCalBox');
    if(box)box.scrollIntoView({behavior:'auto',block:'start'});
   });
  }
 },true);
 document.addEventListener('pointercancel',e=>{
  const s=(down&&e.pointerId===activePointer)?activeSvg:S_(e);
  if(e.pointerId===activePointer){down=false;activeSvg=null;activePointer=null;}
  if(s)hide(s);
 },true);
 document.addEventListener('pointerleave',e=>{
  const s=S_(e);if(s&&!down)hide(s);
 },true);
})();
