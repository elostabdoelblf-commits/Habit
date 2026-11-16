/* ---- hm-enc-backup-v1 ---- */
/* نسخة احتياطية مشفّرة: AES-256-GCM + PBKDF2-SHA256 (600k). لا يتم تخزين أو إرسال كلمة السر. */
(function(){
const ar=()=>{try{return LG()==='ar'}catch(x){return true}},T_=(a,e)=>ar()?a:e;
const b64=u=>{let s='';for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s)};
const unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const IT=600000;
async function key(pw,salt,it){const m=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:it,hash:'SHA-256'},m,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
async function enc(txt,pw){const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),k=await key(pw,salt,IT);const ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},k,new TextEncoder().encode(txt)));return JSON.stringify({hm:'enc-backup',v:1,alg:'AES-256-GCM',kdf:'PBKDF2-SHA256',it:IT,salt:b64(salt),iv:b64(iv),data:b64(ct)})}
async function dec(pkg,pw){if(!pkg||pkg.hm!=='enc-backup'||pkg.v!==1||!(pkg.it>=100000&&pkg.it<=5000000))throw new Error('format');const k=await key(pw,unb64(pkg.salt),pkg.it);return new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(pkg.iv)},k,unb64(pkg.data)))}
const msg=m=>{try{toast(m)}catch(x){alert(m)}};
window.hmEncExport=async function(){
 if(!(window.crypto&&crypto.subtle))return msg(T_('التشفير غير مدعوم في هذا المتصفح','Encryption is not supported in this browser'));
 const p1=prompt(T_('اختر كلمة سر للنسخة (8 أحرف على الأقل). لا يمكن استرجاعها إذا نسيتها.','Choose a backup password (min 8 chars). It cannot be recovered if forgotten.'));
 if(p1===null)return;if(p1.length<8)return msg(T_('كلمة السر قصيرة (8 أحرف على الأقل)','Password too short (min 8 chars)'));
 const p2=prompt(T_('أعد كتابة كلمة السر للتأكيد','Re-enter the password to confirm'));if(p2===null)return;if(p1!==p2)return msg(T_('كلمتا السر غير متطابقتين','Passwords do not match'));
 try{typeof saveFlush==='function'&&saveFlush();msg(T_('جاري التشفير…','Encrypting…'));
  const out=await enc(JSON.stringify(S),p1),a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([out],{type:'application/octet-stream'}));a.download='habits-backup-'+(typeof T!=='undefined'?T:new Date().toISOString().slice(0,10))+'.hmenc';
  document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500);
  msg(T_('تم تنزيل النسخة المشفّرة','Encrypted backup downloaded'));
 }catch(x){msg(T_('تعذر التصدير المشفّر','Encrypted export failed'))}
};
window.hmEncImport=function(){
 const i=document.createElement('input');i.type='file';i.accept='.hmenc,application/json';
 i.onchange=async()=>{const f=i.files[0];if(!f)return;
  try{const pkg=JSON.parse(await f.text());
   const pw=prompt(T_('أدخل كلمة سر النسخة','Enter the backup password'));if(pw===null)return;
   let d;try{d=JSON.parse(await dec(pkg,pw))}catch(x){return alert(T_('كلمة السر خاطئة أو الملف تالف','Wrong password or corrupted file'))}
   if(!d||typeof d!=='object'||!Array.isArray(d.habits))return alert(T_('النسخة غير صالحة','Invalid backup'));
   if(!confirm(T_('سيتم استبدال بياناتك الحالية (تُحفظ نسخة تلقائية قبل ذلك). متابعة؟','This will replace your current data (an automatic snapshot is kept). Continue?')))return;
   try{localStorage.setItem('pdos_pre_import'+__sfx,JSON.stringify(S))}catch(x){}
   S=d;save();saveFlush();render();msg(T_('تمت الاستعادة','Restored'));
  }catch(x){alert(T_('الملف غير صالح','Invalid file'))}
 };i.click();
};
const _old=window.vSet;
if(typeof _old==='function'){window.vSet=vSet=function(){return _old.apply(this,arguments)+'<div class="card"><h3>🔐 '+T_('نسخة احتياطية مشفّرة','Encrypted backup')+'</h3><div class="row"><button class="pri" onclick="hmEncExport()">'+T_('تصدير مشفّر','Export encrypted')+'</button><button onclick="hmEncImport()">'+T_('استعادة من ملف مشفّر','Restore from encrypted file')+'</button></div><div class="mut">'+T_('AES-256 بكلمة سر منك. لا تُرسل البيانات لأي خادم، ومفتاح الـ API لا يدخل النسخة.','AES-256 with your password. Nothing is sent to any server; your API key is never included.')+'</div></div>'}}
})();
