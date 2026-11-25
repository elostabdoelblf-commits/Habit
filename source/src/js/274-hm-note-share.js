
/* ===== نسخ ومشاركة الملاحظات (ملاحظة واحدة أو كل ملاحظات القائمة) ===== */
(function(){try{
if(window.__hmNS)return;window.__hmNS=1;
const st=document.createElement('style');
st.textContent='.nt .ns-r{display:flex;gap:6px;margin-top:6px}.nt .ns-r button{flex:1;padding:7px 4px;font-size:.8rem;border-radius:10px}.ns-all{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}.ns-all button{padding:10px 6px;border-radius:12px;font-size:.85rem;font-weight:600}';
document.head.appendChild(st);
const T=m=>{try{toast(m)}catch(x){}};
const dt=x=>{try{return fd(x.d)}catch(e){return x.d||''}};
function one(x){
 let hn='';try{if(x.h&&hb(x.h))hn=hb(x.h).name}catch(e){}
 const meta=[dt(x),hn].filter(Boolean).join(' · ');
 const body=String(x.x||'').trim();
 return [(x.t||'').trim()?('📝 '+x.t.trim()):'📝 ملاحظة',meta,body].filter(Boolean).join('\n')+(x.img&&!body?'\n(ملاحظة بخط اليد)':'');
}
async function copy(t){
 try{if(navigator.clipboard&&navigator.clipboard.writeText){await navigator.clipboard.writeText(t);return true}}catch(e){}
 try{const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0;top:0;left:0';document.body.appendChild(a);a.focus();a.select();const ok=document.execCommand('copy');a.remove();return ok}catch(e){return false}
}
async function share(t,img){
 try{
  if(img&&navigator.canShare){const b=await (await fetch(img)).blob(),f=new File([b],'note.png',{type:b.type||'image/png'});if(navigator.canShare({files:[f]})){await navigator.share({files:[f],text:t});return 1}}
  if(navigator.share){await navigator.share({text:t});return 1}
 }catch(e){if(e&&e.name==='AbortError')return 2}
 if(await copy(t)){T('📋 المشاركة مش متاحة هنا — اتنسخ النص بدلها');return 2}
 T('⚠️ تعذّرت المشاركة');return 0;
}
const get=id=>(S.notes||[]).find(y=>y.id===id);
const vis=()=>{try{return (S.notes||[]).filter(x=>nvis(x,date)&&(!nq||((x.t||'')+(x.x||'')).includes(nq))).sort((a,b)=>(b.pin||0)-(a.pin||0)||(a.d<b.d?1:-1))}catch(e){return(S.notes||[])}};
const SEP='\n\n─ ─ ─\n\n';
window.hmNtCopy=async id=>{const x=get(id);if(!x)return;T(await copy(one(x))?'✅ اتنسخت الملاحظة':'⚠️ تعذّر النسخ')};
window.hmNtShare=id=>{const x=get(id);if(x)share(one(x),x.img)};
window.hmNtCopyAll=async()=>{const L=vis();if(!L.length)return T('مفيش ملاحظات');T(await copy(L.map(one).join(SEP))?'✅ اتنسخت '+L.length+' ملاحظة':'⚠️ تعذّر النسخ')};
window.hmNtShareAll=()=>{const L=vis();if(!L.length)return T('مفيش ملاحظات');share(L.map(one).join(SEP))};

const _n=ncard;
window.ncard=ncard=function(x){let h=_n.apply(this,arguments);try{
 const k='<button data-hm-click="hmNe(\''+x.id+'\')';
 const i=h.indexOf(k);
 if(i>=0)h=h.slice(0,i)+'<button data-hm-click="hmNtCopy(\''+x.id+'\')">📋 نسخ</button><button data-hm-click="hmNtShare(\''+x.id+'\')">📤 مشاركة</button>'+h.slice(i);
}catch(e){}return h};
const _vn=vNotes;
window.vNotes=vNotes=function(){let h=_vn.apply(this,arguments);try{
 const k='<div class="ng" style="margin-top:10px">',i=h.indexOf(k);
 if(i>=0)h=h.slice(0,i)+'<div class="ns-all"><button data-hm-click="hmNtCopyAll()">📋 نسخ كل الملاحظات</button><button data-hm-click="hmNtShareAll()">📤 مشاركة الكل</button></div>'+h.slice(i);
}catch(e){}return h};
}catch(x){console.error('hm-note-share',x)}})();
