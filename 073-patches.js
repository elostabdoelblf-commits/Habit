/* ---- hm-lang-fast ---- */
/* تسريع تغيير اللغة: دمج مرات الترجمة المتكررة (كانت ~19 مرة لكل رسم) في تمريرة واحدة + تمريرة فورية عند اختيار لغة */
(function(){try{
if(typeof i18n!=='function'||window.__hmLF)return;window.__hmLF=1;
const base=i18n;let last=0,tm=null;
const fast=function(){const n=performance.now();if(n-last>80){last=n;clearTimeout(tm);return base.apply(this,arguments)}
clearTimeout(tm);tm=setTimeout(()=>{last=performance.now();try{base()}catch(x){}},60)};
window.i18n=i18n=fast;
const _s=window.sset;if(typeof _s==='function'){window.sset=sset=function(k,v){const r=_s.apply(this,arguments);if(k==='lang'){clearTimeout(tm);last=performance.now();try{base()}catch(x){}try{toast('🌐 '+(((LANGS||[]).find(x=>x[0]===v)||[])[1]||v))}catch(x){}}return r}}
}catch(x){console.error('hm-lang-fast',x)}})();
;
/* ---- hm-pdf-archive ---- */
/* أرشيف تقارير PDF: زر «فتح» بعد كل تحميل + قائمة بكل التقارير في الخصوصية والبيانات */
(function(){try{
if(window.__hmPA)return;window.__hmPA=1;
const DB='hm_pdfs',ST='f',MAX=40,en=()=>{try{return LG()==='en'}catch(x){return false}},T=(a,b)=>en()?b:a;
const idb=()=>new Promise((ok,no)=>{try{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore(ST,{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}catch(x){no(x)}});
const tx=async(m,f)=>{const d=await idb();return new Promise((ok,no)=>{const t=d.transaction(ST,m);let r;try{r=f(t.objectStore(ST))}catch(x){d.close();no(x);return}t.oncomplete=()=>{d.close();ok(r&&r.result)};t.onerror=t.onabort=()=>{d.close();no(t.error)}})};
const all=async()=>((await tx('readonly',s=>s.getAll()))||[]).sort((a,b)=>b.ts-a.ts);
const add=async rec=>{await tx('readwrite',s=>s.put(rec));const a=await all();if(a.length>MAX)await tx('readwrite',s=>{a.slice(MAX).forEach(r=>s.delete(r.id))})};
const del=id=>tx('readwrite',s=>s.delete(id));
const clr=()=>tx('readwrite',s=>s.clear());
function openRec(r){try{const u=URL.createObjectURL(new Blob([r.blob],{type:'application/pdf'}));let w=null;try{w=window.open(u,'_blank')}catch(x){}
if(!w){const a=document.createElement('a');a.href=u;a.target='_blank';a.rel='noopener';document.body.appendChild(a);a.click();a.remove()}
setTimeout(()=>URL.revokeObjectURL(u),120000)}catch(x){toast(T('تعذّر فتح الملف','Could not open the file'))}}
async function shareRec(r){try{const f=new File([r.blob],r.name,{type:'application/pdf'});if(navigator.canShare&&navigator.canShare({files:[f]}))await navigator.share({files:[f],title:r.name});else{const u=URL.createObjectURL(r.blob),a=document.createElement('a');a.href=u;a.download=r.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)}}catch(x){if(!x||x.name!=='AbortError')toast(T('تعذّرت المشاركة','Share failed'))}}
function toastOpen(rec){try{toast(T('✅ تم إنشاء التقرير','✅ Report ready'));const t=document.getElementById('tt');if(!t)return;const b=document.createElement('button');b.className='pri';b.textContent=T('فتح','Open');b.onclick=()=>{openRec(rec);t.style.display='none'};t.appendChild(b);try{clearTimeout(tmr);tmr=setTimeout(()=>t.style.display='none',12000)}catch(x){}}catch(x){}}
const fmtS=n=>n>1048576?(n/1048576).toFixed(1)+' MB':Math.max(1,Math.round(n/1024))+' KB';
async function refresh(){const box=document.getElementById('hm-pa-l');if(!box)return;let a=[];try{a=await all()}catch(x){}
box.textContent='';if(!a.length){const m=document.createElement('div');m.className='mut';m.textContent=T('لا توجد تقارير محفوظة بعد. أي PDF تنشئه سيظهر هنا.','No saved reports yet. Any PDF you create will appear here.');box.appendChild(m);return}
a.forEach(r=>{const row=document.createElement('div');row.style.cssText='padding:10px 0;border-bottom:1px solid #8883';
const n=document.createElement('div');n.style.cssText='font-weight:700;word-break:break-all';n.textContent='📄 '+r.name;
const d=document.createElement('div');d.className='mut';d.textContent=new Date(r.ts).toLocaleString(en()?'en-GB':'ar-EG',{dateStyle:'medium',timeStyle:'short'})+' · '+fmtS(r.size);
const bs=document.createElement('div');bs.className='row';bs.style.cssText='gap:6px;flex-wrap:wrap;margin-top:6px';
const mk=(t,f,c)=>{const b=document.createElement('button');if(c)b.className=c;b.textContent=t;b.onclick=f;bs.appendChild(b)};
mk(T('فتح','Open'),()=>openRec(r),'pri');mk(T('مشاركة / حفظ','Share / Save'),()=>shareRec(r));
mk(T('حذف','Delete'),async()=>{if(confirm(T('حذف هذا التقرير؟','Delete this report?'))){try{await del(r.id)}catch(x){}refresh()}});
row.append(n,d,bs);box.appendChild(row)});
const c=document.createElement('button');c.style.marginTop='10px';c.textContent=T('🗑️ مسح كل التقارير','🗑️ Clear all reports');c.onclick=async()=>{if(confirm(T('مسح كل التقارير المحفوظة؟ (لا يؤثر على بياناتك)','Delete all saved reports? (Your data is not affected)'))){try{await clr()}catch(x){}refresh()}};box.appendChild(c)}
function mount(){const root=document.getElementById('sdash');if(!root||document.getElementById('hm-pa'))return;const body=root.children[1]||root;const c=document.createElement('div');c.className='card';c.id='hm-pa';
const h=document.createElement('h3');h.textContent=T('📁 تقارير PDF المحفوظة','📁 Saved PDF reports');
const m=document.createElement('div');m.className='mut';m.textContent=T('كل تقرير PDF تنشئه يُحفظ هنا لتفتحه أو تشاركه لاحقًا.','Every PDF report you create is kept here to open or share later.');
const l=document.createElement('div');l.id='hm-pa-l';c.append(h,m,l);body.appendChild(c);refresh()}
const cl=window.claude;if(cl&&typeof cl.use==='function'){const ou=cl.use;
try{cl.use=async function(n){const r=await ou.apply(this,arguments);if(n!=='downloads'||!r||typeof r.save!=='function'||r.__hm)return r;const os=r.save.bind(r);
return Object.assign({},r,{__hm:1,save:async function(o){const res=await os(o);
try{const nm=String((o&&o.filename)||'');if(/\.pdf$/i.test(nm)&&o.data){const blob=new Blob([o.data],{type:'application/pdf'}),rec={id:Date.now()+'-'+Math.random().toString(36).slice(2,7),name:nm,ts:Date.now(),size:blob.size,blob};await add(rec);setTimeout(()=>{toastOpen(rec);refresh()},400)}}catch(x){console.error('pdf-archive',x)}
return res}})}}catch(x){console.error('pdf-archive hook',x)}}
const _r=render;render=function(){_r.apply(this,arguments);try{if(tab==='set'&&window.__setSec==='prv')mount()}catch(x){console.error('pdf-archive mount',x)}};
}catch(x){console.error('hm-pdf-archive',x)}})();
