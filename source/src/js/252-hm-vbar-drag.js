
/* شريط الصوت (🎙️ / ⏳ بنفّذ…) قابل للسحب في أي مكان على الشاشة */
(function(){try{
let ox=0,oy=0;
try{const s=JSON.parse(sessionStorage.getItem('hm_vbar_off')||'null');if(s){ox=+s.x||0;oy=+s.y||0}}catch(e){}
function clamp(el){try{el.style.translate=ox+'px '+oy+'px';const r=el.getBoundingClientRect(),W=innerWidth,H=innerHeight;
 let dx=0,dy=0;if(r.left<4)dx=4-r.left;else if(r.right>W-4)dx=W-4-r.right;if(r.top<4)dy=4-r.top;else if(r.bottom>H-4)dy=H-4-r.bottom;
 if(dx||dy){ox+=dx;oy+=dy;el.style.translate=ox+'px '+oy+'px'}}catch(e){}}
function att(el){if(el.__drg)return;el.__drg=1;el.style.touchAction='none';el.style.cursor='grab';clamp(el);
 let sx,sy,bx,by,on=0,pid=null;
 el.addEventListener('pointerdown',e=>{if(e.button&&e.button!==0)return;sx=e.clientX;sy=e.clientY;bx=ox;by=oy;on=0;pid=e.pointerId});
 el.addEventListener('pointermove',e=>{if(pid!==e.pointerId)return;const dx=e.clientX-sx,dy=e.clientY-sy;
  if(!on&&Math.hypot(dx,dy)>8){on=1;try{el.setPointerCapture(pid)}catch(x){}}
  if(on){ox=bx+dx;oy=by+dy;clamp(el);e.preventDefault()}});
 const end=e=>{if(pid!==e.pointerId)return;pid=null;if(on){try{sessionStorage.setItem('hm_vbar_off',JSON.stringify({x:ox,y:oy}))}catch(x){}
  const k=ev=>{ev.stopPropagation();ev.preventDefault()};el.addEventListener('click',k,{capture:true,once:true});setTimeout(()=>el.removeEventListener('click',k,true),300)}on=0};
 el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end)}
function scan(){const b=document.getElementById('vbar');if(b)att(b)}
new MutationObserver(scan).observe(document.body,{childList:true});scan();
}catch(e){console.error('hm-vbar-drag',e)}})();
