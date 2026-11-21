
/* التقويم داخل «نسبة الإنجاز في الأيام» في تبويب التحليل */
(function(){
 const R=window.render;
 function inj(){
  if(tab!=='week'||(S.set||{}).lite||typeof window.vCal!=='function')return;
  const v=document.querySelector('#v');if(!v)return;
  v.querySelectorAll('#an2-pt,#anCal,#anTabs,#anCalBox,#anSeg').forEach(x=>x.remove());
  v.querySelectorAll('.an2-nav button').forEach(b=>{if((b.getAttribute('data-hm-click')||b.getAttribute('onclick')||'').indexOf('an2-pt')>-1)b.remove()});
  const ov=v.querySelector('#an2-ov');if(!ov)return;
  const h=window.vCal().replace(/<h2>[^<]*<\/h2>/,'');
  const BANDS=[[40,'#ef4444','#fff','أقل من 40%'],[70,'#fb923c','#1f2937','40–69%'],[90,'#86efac','#14532d','70–89%'],[101,'#15803d','#fff','90% فأكثر']];
  const band=p=>BANDS.find(b=>p<b[0]);
  const leg=BANDS.map(b=>'<span style="display:inline-flex;align-items:center;gap:4px"><i style="background:'+b[1]+'"></i>'+b[3]+'</span>').join('');
  const sg=window.__anSeg==='cal'?'cal':'an';v.dataset.seg=sg;v.insertAdjacentHTML('afterbegin','<div id="anSeg" class="anseg" role="tablist"><button role="tab" data-s="an" aria-selected="'+(sg==='an')+'" data-hm-click="__anSegSet(\'an\')">📊 التحليل</button><button role="tab" data-s="cal" aria-selected="'+(sg==='cal')+'" data-hm-click="__anSegSet(\'cal\')">📅 التقويم</button></div><div id="anCalBox" class="an2-box an-calbox"><div class="an-calh"><b style="font-size:.9rem">📅 نسبة الإنجاز في الأيام</b><small>اضغط يومًا لعرض تفاصيله</small></div><div class="an-leg">'+leg+'</div>'+h+'</div>');
  v.querySelectorAll('#anCalBox .cd').forEach(c=>{const m=((c.querySelector('small')||{}).textContent||'').match(/(\d+)%/);if(!m)return;const b=band(+m[1]);c.style.background=b[1];c.style.color=b[2];c.style.borderColor=b[1]});
  if(typeof i18n==='function')try{i18n()}catch(x){}
 }
 window.render=render=function(){
  if(tab==='cal')tab='week';
  const r=R.apply(this,arguments);
  try{inj()}catch(x){console.error('calendar merge',x)}
  return r;
 };
 window.__anSegSet=function(k){window.__anSeg=k==='cal'?'cal':'an';const v=document.querySelector('#v');if(!v)return;v.dataset.seg=window.__anSeg;v.querySelectorAll('#anSeg button').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.s===window.__anSeg)));scrollTo(0,0)};
 ['calsel','cmv'].forEach(n=>{const f=window[n];if(typeof f!=='function')return;window[n]=function(){const y=window.scrollY;const r=f.apply(this,arguments);window.scrollTo(0,y);return r}});
 if(tab==='cal')tab='week';
 try{render()}catch(x){}
})();
