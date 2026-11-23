
/* ===== effects: sound + visuals + transitions ===== */
(function(){
const on=()=>(S.set||{}).fx!==false,rm=matchMedia('(prefers-reduced-motion:reduce)').matches;let AX;
const tn=(f,t,d,ty,v)=>{const o=AX.createOscillator(),g=AX.createGain(),z=AX.currentTime+t;o.type=ty||'sine';o.frequency.value=f;g.gain.setValueAtTime(.0001,z);g.gain.exponentialRampToValueAtTime(v||.16,z+.015);g.gain.exponentialRampToValueAtTime(.0001,z+d);o.connect(g);g.connect(AX.destination);o.start(z);o.stop(z+d+.03)};
const SQ={1:[[523,0,.14],[659,.08,.14],[784,.16,.26]],0:[[330,0,.18,'triangle'],[247,.14,.3,'triangle']],2:[[660,0,.12]],3:[[523,0,.16],[659,.1,.16],[784,.2,.16],[1047,.3,.5],[1319,.42,.5,'sine',.08]],4:[[880,0,.05,'sine',.05]]};
snd=function(k){if(!on())return;try{AX=AX||new(window.AudioContext||window.webkitAudioContext)();if(AX.state==='suspended')AX.resume();(SQ[k]||[]).forEach(a=>tn(a[0],a[1],a[2],a[3],a[4]))}catch(x){}
try{if(navigator.vibrate)navigator.vibrate(k===0?[40,40,40]:k===3?[30,30,60]:k===4?0:15)}catch(x){}
if(rm||k===4)return;if(k===1){if(!window.__hmFxOwn)burst(26,0)}else if(k===0)miss();else if(k===3)burst(80,1);else if(k===2)pulse()};
const cs=['#0e9aa0','#e8a317','#e0546f','#5468d4','#3cc2bd','#f0b13a'];
function layer(){const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:200;overflow:hidden';document.body.appendChild(d);setTimeout(()=>d.remove(),2400);return d}
function burst(n,big){const L=layer(),W=innerWidth,H=innerHeight,x0=W/2,y0=big?H*.38:H*.62;
for(let i=0;i<n;i++){const p=document.createElement('i'),a=Math.random()*Math.PI*2,v=(big?260:150)+Math.random()*(big?380:200),s=6+Math.random()*7,em=i%7===0;
p.style.cssText='position:absolute;left:'+x0+'px;top:'+y0+'px;width:'+(em?'auto':s+'px')+';height:'+(em?'auto':s*1.4+'px')+';border-radius:'+(i%2?'50%':'2px')+';background:'+(em?'none':cs[i%6])+';font-style:normal;font-size:16px';if(em)p.textContent=big?'⭐':'✨';
const dx=Math.cos(a)*v,dy=Math.sin(a)*v-120;p.animate([{transform:'translate(0,0) rotate(0)',opacity:1},{transform:'translate('+dx*.7+'px,'+dy+'px) rotate('+(Math.random()*540)+'deg)',opacity:1,offset:.45},{transform:'translate('+dx+'px,'+(dy+H*.6)+'px) rotate(720deg)',opacity:0}],{duration:(big?1700:1100)+Math.random()*400,easing:'cubic-bezier(.2,.7,.4,1)',fill:'forwards'});L.appendChild(p)}
if(big){const b=document.createElement('div');b.textContent='🏆';b.style.cssText='position:absolute;left:50%;top:38%;font-size:84px;margin:-50px 0 0 -50px;filter:drop-shadow(0 8px 24px #e8a317)';b.animate([{transform:'scale(.2)',opacity:0},{transform:'scale(1.25)',opacity:1,offset:.35},{transform:'scale(1)',opacity:1,offset:.7},{transform:'scale(1.1)',opacity:0}],{duration:1800,easing:'ease-out'});L.appendChild(b)}
const r=document.createElement('div');r.style.cssText='position:absolute;left:'+(x0-20)+'px;top:'+(y0-20)+'px;width:40px;height:40px;border-radius:50%;border:3px solid '+cs[big?1:0];r.animate([{transform:'scale(.3)',opacity:.9},{transform:'scale('+(big?14:7)+')',opacity:0}],{duration:800,easing:'ease-out'});L.appendChild(r)}
function miss(){const L=layer(),v=document.createElement('div');v.style.cssText='position:absolute;inset:0;box-shadow:inset 0 0 90px 10px #c2415aaa';v.animate([{opacity:0},{opacity:1,offset:.25},{opacity:0}],{duration:650});L.appendChild(v);const m=$('#v');if(m)m.animate([{transform:'translateX(0)'},{transform:'translateX(-7px)'},{transform:'translateX(7px)'},{transform:'translateX(-5px)'},{transform:'translateX(5px)'},{transform:'translateX(0)'}],{duration:380})}
function pulse(){const L=layer(),r=document.createElement('div');r.style.cssText='position:absolute;left:50%;top:60%;width:50px;height:50px;margin:-25px;border-radius:50%;border:3px solid '+cs[1];r.animate([{transform:'scale(.4)',opacity:.9},{transform:'scale(5)',opacity:0}],{duration:600,easing:'ease-out'});L.appendChild(r)}
/* tab transitions */
let LT=tab;const _r=render;
render=function(){_r();if(tab!==LT){LT=tab;setTimeout(()=>{try{snd(4)}catch(x){}},140);if(rm)return;const v=$('#v');v&&v.animate([{opacity:.35},{opacity:1}],{duration:140,easing:'ease-out'});const s=document.querySelector('nav button.on span');s&&s.animate([{transform:'scale(.85)'},{transform:'scale(1.2)',offset:.5},{transform:'none'}],{duration:220,easing:'ease-out'})}};
})();
