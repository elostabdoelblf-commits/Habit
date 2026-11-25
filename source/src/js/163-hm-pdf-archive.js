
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
function openRecExt(r){try{const u=URL.createObjectURL(new Blob([r.blob],{type:'application/pdf'}));let w=null;try{w=window.open(u,'_blank')}catch(x){}
if(!w){const a=document.createElement('a');a.href=u;a.target='_blank';a.rel='noopener';document.body.appendChild(a);a.click();a.remove()}
setTimeout(()=>URL.revokeObjectURL(u),120000)}catch(x){toast(T('تعذّر فتح الملف','Could not open the file'))}}
async function pdfPages(r){const buf=new Uint8Array(await new Response(r.blob).arrayBuffer());const txt=new TextDecoder('latin1').decode(buf);const re=/\/Subtype\/Image\/Width (\d+)\/Height (\d+)[^>]*?\/Length (\d+)>>\nstream\n/g;const out=[];let m;while((m=re.exec(txt))){const st=m.index+m[0].length,len=+m[3];out.push(new Blob([buf.subarray(st,st+len)],{type:'image/jpeg'}));re.lastIndex=st+len}return out}
async function viewRec(r){const pg=await pdfPages(r);if(!pg.length)throw new Error('no pages');const urls=pg.map(b=>URL.createObjectURL(b));
const old=document.getElementById('hm-pv');if(old)old.remove();
const ov=document.createElement('div');ov.id='hm-pv';ov.style.cssText='position:fixed;top:0;left:0;right:0;bottom:0;z-index:2147483000;background:#1b1f23;display:flex;flex-direction:column;direction:rtl';
const kd=e=>{if(e.key==='Escape')close()};
const close=()=>{try{ov.remove()}catch(x){}urls.forEach(u=>{try{URL.revokeObjectURL(u)}catch(x){}});document.removeEventListener('keydown',kd)};
const bar=document.createElement('div');bar.style.cssText='display:flex;align-items:center;gap:8px;padding:10px 12px;padding-top:calc(10px + env(safe-area-inset-top,0px));background:#000;color:#fff;flex:0 0 auto';
const mkb=(t,f)=>{const b=document.createElement('button');b.textContent=t;b.style.cssText='padding:8px 12px;border-radius:10px;border:1px solid #fff4;background:#fff2;color:#fff;font:inherit;white-space:nowrap';b.onclick=f;return b};
const ti=document.createElement('div');ti.style.cssText='flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:700;direction:ltr;text-align:center';ti.textContent=r.name+(urls.length>1?' · '+urls.length:'');
bar.append(mkb('✕ '+T('إغلاق','Close'),close),ti,mkb(T('مشاركة / حفظ','Share / Save'),()=>shareRec(r)));
const body=document.createElement('div');body.style.cssText='flex:1 1 auto;overflow:auto;-webkit-overflow-scrolling:touch;touch-action:pan-x pan-y pinch-zoom;padding:10px 8px calc(16px + env(safe-area-inset-bottom,0px))';
urls.forEach(u=>{const im=document.createElement('img');im.src=u;im.alt='';im.style.cssText='display:block;width:100%;max-width:900px;height:auto;margin:0 auto 12px;background:#fff;box-shadow:0 2px 10px #0008';body.appendChild(im)});
ov.append(bar,body);document.body.appendChild(ov);document.addEventListener('keydown',kd)}
function openRec(r){viewRec(r).catch(()=>openRecExt(r))}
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
