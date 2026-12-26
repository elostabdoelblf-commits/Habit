/* نسخة احتياطية سحابية مشفّرة (اختيارية): بتشفّر بياناتك جوه الجهاز بكلمة سر وترفعها على Worker بتاعك (cloud/worker.js).
   الخادم مبيشوفش غير نص مشفّر. الـ id مشتق من كلمة السر. الإعدادات في localStorage (مش جزء من النسخة). */
(function(){
var LK='hm_cloud',st=function(){try{return JSON.parse(localStorage.getItem(LK)||'{}')}catch(e){return{}}},sv=function(o){try{localStorage.setItem(LK,JSON.stringify(o))}catch(e){}};
var b64=function(u){return btoa(String.fromCharCode.apply(null,u))},ub=function(s){return Uint8Array.from(atob(s),function(c){return c.charCodeAt(0)})};
var enc=new TextEncoder();
async function base(pw){return crypto.subtle.importKey('raw',enc.encode(pw),'PBKDF2',false,['deriveKey','deriveBits'])}
async function cid(pw){var b=await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode('hm-cloud-id-v1'),iterations:100000,hash:'SHA-256'},await base(pw),256);return Array.from(new Uint8Array(b)).map(function(x){return('0'+x.toString(16)).slice(-2)}).join('')}
async function ckey(pw,salt){return crypto.subtle.deriveKey({name:'PBKDF2',salt:salt,iterations:210000,hash:'SHA-256'},await base(pw),{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
var DEF='https://habit-cloud.nour-adel1070.workers.dev';
function url(c){return String(c.url||DEF).replace(/\/+$/,'')}
function ready(){var c=st();if(!/^https:\/\//.test(c.url||DEF)||!c.pw||c.pw.length<8){try{toast('اضبط كلمة سر (8 أحرف+) الأول')}catch(e){}return null}return c}
window.hmCloudSet=function(){var c=st(),u=prompt('رابط الخادم (سيبه كما هو لاستخدام الخادم الافتراضي، أو حط رابط Worker بتاعك https://…):',c.url||DEF);if(u===null)return;u=u.trim();if(u&&!/^https:\/\/[^\s]+$/.test(u)){toast('الرابط لازم يبدأ بـ https://');return}
var p=prompt('كلمة سر النسخة (8 أحرف+). لو نسيتها مفيش استرجاع، ونفس الكلمة لازم على كل جهاز:','');if(p===null)return;if(p&&p.length<8){toast('كلمة السر 8 أحرف على الأقل');return}
sv({url:u,pw:p||c.pw||'',last:c.last||0});toast('✅ تم حفظ إعدادات السحابة');try{render()}catch(e){}};
async function up(silent){var c=ready();if(!c)return false;try{try{saveFlush()}catch(e){}
var salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),k=await ckey(c.pw,salt),ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv:iv},k,enc.encode(JSON.stringify(S))));
var r=await fetch(url(c)+'/b/'+await cid(c.pw),{method:'PUT',headers:{'content-type':'application/json'},body:JSON.stringify({v:1,t:Date.now(),s:b64(salt),i:b64(iv),c:b64(ct)})});
if(!r.ok)throw new Error(r.status);c.last=Date.now();sv(c);if(!silent)toast('☁️ تم رفع نسخة مشفّرة');return true}catch(e){if(!silent)toast('⚠️ تعذّر الرفع (تأكد من الرابط والإنترنت)');return false}}
window.hmCloudUp=function(){return up(false)};
window.hmCloudDown=async function(){var c=ready();if(!c)return;try{var r=await fetch(url(c)+'/b/'+await cid(c.pw));if(r.status===404){toast('مفيش نسخة على السحابة بكلمة السر دي');return}if(!r.ok)throw new Error(r.status);
var o=await r.json(),k=await ckey(c.pw,ub(o.s)),j=new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:ub(o.i)},k,ub(o.c)));JSON.parse(j);
if(!confirm('هيتم استبدال بياناتك الحالية بنسخة السحابة'+(o.t?' ('+new Date(o.t).toLocaleString('ar-EG')+')':'')+'. هتتحفظ نسخة من الحالية تلقائيًا. متابعة؟'))return;
try{localStorage.setItem('pdos_pre_import',JSON.stringify(S))}catch(e){}localStorage.setItem(K,j);location.reload()}catch(e){toast('⚠️ تعذّرت الاستعادة (كلمة سر خاطئة أو خطأ شبكة)')}};
window.__hmTr=function(a,b){var L='ar';try{L=LGR()}catch(e){}return L==='ar'?a:b};
/* حذف النسخة المشفّرة من السحابة نهائيًا (DELETE /b/<id>) — بيانات الجهاز نفسها مش بتتأثر */
window.hmCloudDel=async function(){var T=window.__hmTr,c=ready();if(!c)return;
if(!confirm(T('هتتحذف نسخة السحابة المشفّرة نهائيًا من الخادم (بيانات جهازك مش هتتأثر). متابعة؟','The encrypted cloud backup will be permanently deleted from the server (your on-device data is not affected). Continue?')))return;
try{var r=await fetch(url(c)+'/b/'+await cid(c.pw),{method:'DELETE'});
if(r.status===404||r.ok){c.last=0;sv(c);toast(T('🗑️ تم حذف نسخة السحابة','🗑️ Cloud backup deleted'));try{render()}catch(e){}}
else if(r.status===405)toast(T('⚠️ الخادم قديم: حدّث الـ Worker (cloud/worker.js) لدعم الحذف','⚠️ Old server: update the Worker (cloud/worker.js) to support deletion'));
else throw new Error(r.status)}catch(e){toast(T('⚠️ تعذّر الحذف (تأكد من الرابط والإنترنت)','⚠️ Could not delete (check the URL and connection)'))}};
window.hmCloudInfo=function(){var c=st();return c.pw?('☁️ مفعّلة'+(c.last?' · آخر رفع '+new Date(c.last).toLocaleString('ar-EG'):' · لسه مفيش رفع')):'☁️ غير مضبوطة'};
/* رفع تلقائي (صامت) لما التطبيق يتخبّى، بحد أقصى مرة كل 6 ساعات */
document.addEventListener('visibilitychange',function(){if(!document.hidden||window.__hmBg)return;var c=st();if(c.url&&c.pw&&Date.now()-(c.last||0)>216e5)up(true)});
})();
