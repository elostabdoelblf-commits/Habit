
/* ملاحظات لكل عادة: اليوم الحالي / الأسبوع الحالي / الشهر الحالي — مطوية افتراضيًا */
(function(){try{
const st=document.createElement('style');
st.textContent='.hn-d{margin-top:10px;border:1px solid #8884;border-radius:14px;background:#ffffff0a;overflow:hidden}.hn-d>summary{cursor:pointer;list-style:none;padding:11px 14px;font-weight:700;display:flex;align-items:center;gap:8px}.hn-d>summary::-webkit-details-marker{display:none}.hn-d>summary::after{content:"‹";margin-inline-start:auto;opacity:.6;transition:transform .2s}.hn-d[open]>summary::after{transform:rotate(-90deg)}.hn-c{background:#3f51b5;color:#fff;border-radius:999px;font-size:.72rem;padding:1px 8px;min-width:18px;text-align:center}.hn-c.z{background:#8886}.hn-in{padding:0 14px 14px}.hn-sc{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px}.hn-sc button{flex:1;min-width:90px;padding:8px 6px;border-radius:12px;border:1px solid #8886;background:transparent;color:inherit;font:inherit;font-size:.85rem}.hn-sc button.on{background:linear-gradient(135deg,#1f8a8a,#3f51b5);color:#fff;border-color:transparent;font-weight:700}.hn-in textarea{width:100%;min-height:70px;box-sizing:border-box;border-radius:12px;padding:10px;font:inherit}.hn-add{margin-top:8px;width:100%;padding:11px;border-radius:12px;border:0;background:linear-gradient(135deg,#1f8a8a,#3f51b5);color:#fff;font:inherit;font-weight:700}.hn-it{display:flex;gap:8px;align-items:flex-start;padding:9px 10px;margin-top:8px;border-radius:12px;background:#ffffff0f;border:1px solid #8883}.hn-it .t{flex:1;white-space:pre-wrap;word-break:break-word;line-height:1.6}.hn-it small{display:block;opacity:.6;font-size:.72rem;margin-bottom:2px}.hn-it .x{flex:none;border:0;background:transparent;color:#ff8a80;font-size:1.1rem;padding:2px 6px}.hn-old{margin-top:10px;border:1px dashed #8884;border-radius:12px}.hn-old>summary{cursor:pointer;padding:9px 12px;font-size:.85rem;opacity:.8}.hn-old .hn-it{margin:0 10px 10px}.hn-e{opacity:.6;font-size:.85rem;margin-top:8px}';
document.head.appendChild(st);
const E=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LB={d:'اليوم الحالي',w:'الأسبوع الحالي',m:'الشهر الحالي'},SH={d:'يوم',w:'أسبوع',m:'شهر'};
const key=sc=>{const t=T;return sc==='d'?t:sc==='w'?wStart(t):t.slice(0,7)};
const fmt=(sc,k)=>{try{return sc==='m'?k:(SH[sc]+' '+fd(k))}catch(x){return SH[sc]+' '+k}};
const open=window.__hnOpen=window.__hnOpen||{},scs=window.__hnSc=window.__hnSc||{};
const list=h=>(S.hn=S.hn||[]).filter(n=>n.h===h);
function item(n,cur){const d=document.createElement('div');d.className='hn-it';
 d.innerHTML='<div class="t"><small>'+E(cur?LB[n.sc]:fmt(n.sc,n.k))+'</small>'+E(n.x)+'</div><button type="button" class="x" aria-label="حذف">✕</button>';
 d.querySelector('.x').onclick=()=>{const i=S.hn.findIndex(y=>y.id===n.id);if(i<0)return;const r=S.hn.splice(i,1)[0];save();refresh(n.h);try{toast('تم حذف الملاحظة',()=>{S.hn.splice(i,0,r);save();refresh(n.h)})}catch(x){}};return d}
function build(h){
 const all=list(h),cur=all.filter(n=>n.k===key(n.sc)).sort((a,b)=>b.ts-a.ts),old=all.filter(n=>n.k!==key(n.sc)).sort((a,b)=>b.ts-a.ts);
 const sc=scs[h]||'d',d=document.createElement('details');d.className='hn-d';d.dataset.h=h;if(open[h])d.open=true;
 d.innerHTML='<summary>📝 ملاحظات <span class="hn-c'+(cur.length?'':' z')+'">'+cur.length+'</span></summary><div class="hn-in"><div class="hn-sc">'+['d','w','m'].map(k=>'<button type="button" data-s="'+k+'" class="'+(k===sc?'on':'')+'">'+LB[k]+'</button>').join('')+'</div><textarea placeholder="اكتب ملاحظة لهذه العادة…"></textarea><button type="button" class="hn-add">إضافة ملاحظة</button><div class="hn-l"></div></div>';
 d.addEventListener('toggle',()=>{open[h]=d.open?1:0});
 const ta=d.querySelector('textarea'),l=d.querySelector('.hn-l');
 d.querySelectorAll('.hn-sc button').forEach(b=>b.onclick=()=>{scs[h]=b.dataset.s;d.querySelectorAll('.hn-sc button').forEach(x=>x.classList.toggle('on',x===b))});
 d.querySelector('.hn-add').onclick=()=>{const x=ta.value.trim();if(!x)return;const s2=scs[h]||'d';(S.hn=S.hn||[]).push({id:'hn'+Date.now()+Math.floor(Math.random()*1e3),h,sc:s2,k:key(s2),x,ts:Date.now()});save();open[h]=1;refresh(h)};
 if(!cur.length)l.innerHTML='<div class="hn-e">لا توجد ملاحظات للفترة الحالية.</div>';
 cur.forEach(n=>l.appendChild(item(n,true)));
 if(old.length){const o=document.createElement('details');o.className='hn-old';o.innerHTML='<summary>ملاحظات سابقة ('+old.length+')</summary>';old.forEach(n=>o.appendChild(item(n,false)));l.appendChild(o)}
 return d}
function refresh(h){document.querySelectorAll('.hn-d[data-h="'+h+'"]').forEach(o=>{const n=build(h);if(o.open)n.open=true;o.replaceWith(n)})}
function inject(){
 if(typeof tab==='undefined'||tab!=='habits')return;
 const v=document.getElementById('v');if(!v)return;
 if(typeof ed!=='undefined'&&ed&&S.habits.some(b=>b.id===ed)){
  if(!v.querySelector('.hn-d')){const sb=v.querySelector('[onclick^="sv("],[data-hm-click^="sv("]'),c=sb&&sb.closest('.card');
   if(c){const w=document.createElement('div');w.className='card';w.appendChild(build(ed));c.after(w)}}
  return}
 v.querySelectorAll('button[onclick^="ed=\'"],button[data-hm-click^="hmEd(\'"]').forEach(b=>{
  const m=(b.getAttribute('data-hm-click')||b.getAttribute('onclick')||'').match(/^(?:ed=|hmEd\()'([^']+)'/);if(!m||!S.habits.some(x=>x.id===m[1]))return;
  const c=b.closest('.card');if(!c||c.querySelector('.hn-d'))return;c.appendChild(build(m[1]))})}
const _rh=render;
render=function(){const r=_rh.apply(this,arguments);try{inject()}catch(x){console.error('habit notes',x)}return r};
window.render=render;
if(typeof tab!=='undefined'&&tab==='habits')render();
}catch(x){console.error('habit notes init',x)}})();
