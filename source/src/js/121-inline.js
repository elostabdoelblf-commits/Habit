
(function(){
const LN=['','الأدنى','الطبيعي','المثالي'],SH=['','أدنى','طبيعي','مثالي'],EMJ=['🔴','🟠','🟡','🟢'];
const esc=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function curOf(lv){if(lv.querySelector('.on0'))return 0;const o=lv.querySelector('.on');if(!o)return null;const m=/lvl\('[^']+',(\d)\)/.exec(o.getAttribute('data-hm-click')||o.getAttribute('onclick')||'');return m?+m[1]:null}
function texts(id){try{const h=S.habits.find(x=>x.id===id);if(!h)return[];let v=h;try{if(typeof ver==='function')v=ver(h,date)||h}catch(x){}return['',v.min,v.std,v.max]}catch(x){return[]}}
function togglePick(c,id,cur){
 let p=c.querySelector('.cz-pick');if(p){p.remove();return}
 const tx=texts(id);p=document.createElement('div');p.className='cz-pick';
 [1,2,3].forEach(n=>{const b=document.createElement('button');b.type='button';b.className='cz-l'+n+(cur===n?' on':'');
  b.innerHTML='<b>'+EMJ[n]+' '+LN[n]+'</b>'+(tx[n]?'<small>'+esc(tx[n])+'</small>':'');
  b.onclick=ev=>{ev.stopPropagation();lvl(id,n)};p.appendChild(b)});
 c.firstElementChild.after(p)}
function build(c){
 const id=c.dataset.id,lv=c.querySelector('.lv'),hdr=c.firstElementChild;
 if(!id||!lv||!hdr)return;
 c.classList.add('cz');
 const quit=lv.classList.contains('g2'),cur=curOf(lv);
 const act=document.createElement('div');act.className='cz-act';
 const ok=document.createElement('button');ok.type='button';ok.className='cz-ok'+(cur>0?' on':'');
 ok.textContent=quit?'✓ امتنعت':(cur>0?'✓ '+EMJ[cur]+' '+SH[cur]:'✓ تم');
 const no=document.createElement('button');no.type='button';no.className='cz-no'+(cur===0?' on':'');
 no.textContent=quit?'✗ وقعت':'✗ لم أنفذ';
 const mo=document.createElement('button');mo.type='button';mo.className='cz-mo';mo.textContent=c.classList.contains('open')?'إخفاء ▴':'تفاصيل ▾';mo.setAttribute('aria-label','تفاصيل');
 ok.onclick=ev=>{ev.stopPropagation();if(quit)lvl(id,2);else togglePick(c,id,cur)};
 no.onclick=ev=>{ev.stopPropagation();lvl(id,0)};
 mo.onclick=ev=>{ev.stopPropagation();const m=c.querySelector('.hm-more');if(m)m.click();const op=c.classList.contains('open');mo.textContent=op?'إخفاء ▴':'تفاصيل ▾';if(op)c.querySelectorAll('.hm-det details').forEach(d=>{const sm=d.querySelector('summary');if(sm&&/اختيارية|تحليل العادة/.test(sm.textContent))d.open=true})};
 act.append(ok,no,mo);hdr.appendChild(act)}
function rmFix(){const o=document.getElementById('rm');if(!o||o.style.display==='none'||!/اتنفذت/.test(o.textContent))return;let p=0,a=0;try{S.habits.forEach(h=>{if(h.ar||date<h.created)return;const v=ver(h,date),f=v.freq||{};if(!(inWin(v,date)&&f.t!=='week'&&f.t!=='month'&&(f.t!=='days'||(f.days||[]).includes(wIdx(date)))))return;((lg(date,h.id)||{}).l>0)?a++:p++})}catch(x){return}if(p>0||!a)o.style.display='none'}
try{const _lz=lvl;lvl=function(id){try{(window.__hmOpen=window.__hmOpen||{})[id]=false}catch(x){}const r=_lz.apply(this,arguments);setTimeout(rmFix,0);return r}}catch(x){}
let q=0;
function run(){q=0;try{document.querySelectorAll('.td-card:not(.cz)').forEach(build);rmFix()}catch(x){console.error('cz',x)}}
function sched(){if(!q){q=1;requestAnimationFrame(run)}}
const v=document.getElementById('v');
if(v)new MutationObserver(sched).observe(v,{childList:true,subtree:true});
sched();
})();
