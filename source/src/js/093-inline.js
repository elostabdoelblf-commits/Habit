
/* دخول: ضيف فوري + Google (مختار الحساب) + Facebook. يحتاج Client ID لـ Google وApp ID لـ Facebook */
(function(){
const LS=k=>{try{return localStorage.getItem(k)}catch(x){return null}},SS=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(x){}},
U=()=>{try{return JSON.parse(LS('hm_user')||'null')}catch(x){return null}},$x=i=>document.getElementById(i),inApk=()=>!!window.AndroidBridge,
esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function swBusy(){try{if($x('hmBusy'))return;const s=document.createElement('style');s.textContent='@keyframes hmSp{to{transform:rotate(360deg)}}';document.head.appendChild(s);const d=document.createElement('div');d.id='hmBusy';d.style.cssText='position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;background:var(--bg,#0d1117)';d.innerHTML='<div style="width:38px;height:38px;border-radius:50%;border:4px solid #8886;border-top-color:var(--ac,#2fbf71);animation:hmSp .7s linear infinite"></div>';document.body.appendChild(d)}catch(x){}}
function goReload(){swBusy();requestAnimationFrame(()=>setTimeout(()=>location.reload(),0))}
function closeAll(){['hmAuth','hmSheet'].forEach(i=>{const e=$x(i);if(e)e.remove()})}
function applyName(u){try{if(u&&u.n&&typeof S==='object'){S.set=S.set||{};if(!S.set.name){S.set.name=u.n.split(' ')[0];save();if(typeof render==='function')render()}}}catch(x){}}
function chip(){const u=U(),h=document.querySelector('header.top');if(!h||!u)return;const g=h.children[1]||h;let b=$x('hmChip');if(!b){b=document.createElement('button');b.id='hmChip';b.setAttribute('aria-label','حسابي');b.onclick=()=>window.hmProfile();g.insertBefore(b,g.firstChild)}
b.innerHTML=u.p?'<img src="'+esc(u.p)+'" alt="">':esc((u.n||'?').trim().charAt(0).toUpperCase())}
function done(u){try{const sfx=window.__sfxOf(u),k='pdos_v1'+sfx;if(!LS(k)&&LS('pdos_v1')&&!LS('pdos_legacy_owner')){localStorage.setItem(k,LS('pdos_v1'));localStorage.removeItem('pdos_v1');SS('pdos_legacy_owner',sfx);['pdos_snap','pdos_pre_import'].forEach(n=>{const v=LS(n);if(v){try{localStorage.setItem(n+sfx,v);localStorage.removeItem(n)}catch(x){}}})}}catch(x){}try{saveFlush()}catch(x){}SS('hm_user',JSON.stringify(u));goReload()}
function note(m){const n=$x('hmN');if(n)n.textContent=m}
function sheet(h){const o=$x('hmSheet');if(o)o.remove();const d=document.createElement('div');d.id='hmSheet';d.style.zIndex=100001;d.innerHTML='<div class="box">'+h+'</div>';d.addEventListener('click',e=>{if(e.target===d){if(window.hmCancelSheet)window.hmCancelSheet();else d.remove()}});document.body.appendChild(d)}
function login(){if($x('hmAuth'))return;const d=document.createElement('div');d.id='hmAuth';
d.innerHTML='<img src="icon-192.png" alt="" data-hm-error="hmHideEl(this)"><h1>HABIT MENTALITY</h1><p>سجّل دخولك أو ابدأ كضيف</p>'
+'<button class="hmb g" data-hm-click="hmSocial(\'google\')"><b style="font-family:Arial;font-size:1.3rem;color:#4285f4">G</b> المتابعة بحساب Google</button>'
+(gid('facebook')?'<button class="hmb f" data-hm-click="hmSocial(\'facebook\')"><b style="font-family:Arial;font-size:1.3rem">f</b> المتابعة بحساب Facebook</button>':'')
+'<button class="hmb o" data-hm-click="hmGuest()">المتابعة كضيف (بدون حساب)</button><div id="hmN"></div>'
+'<small>بياناتك محفوظة على جهازك. الدخول بحساب يضيف اسمك وصورتك، ويمهّد لمزامنة لاحقة.</small>';document.body.appendChild(d);setTimeout(()=>{try{window.__hmPreload&&window.__hmPreload()}catch(x){}},0)}
const DEF={google:'732643773595-3tnend1459q8pu2l2dg36a0e6rvk1iev.apps.googleusercontent.com',facebook:''}; /* اختياري: ضع Client ID / App ID هنا لو أردت تثبيتهما داخل الملف بدل إدخالهما في التطبيق */
const gid=p=>p==='google'?(LS('hm_gid')||DEF[p]||'').trim():''; /* Facebook متوقّف (جاهزية Google Play): مفيش زر ولا SDK */
/* فحص البيئة: Google وFacebook لا يعملان إلا من رابط https (أو localhost) مسجّل في لوحة المزوّد */
function envErr(p){const pr=location.protocol,h=location.hostname;
if(pr==='file:'||pr==='content:'||pr==='blob:'||pr==='about:'||location.origin==='null')return 'الملف مفتوح محليًا من الموبايل (بدون رابط)، وهذا يمنع الدخول بـ'+(p==='google'?'Google':'Facebook')+' تمامًا. ارفع الملف على استضافة مجانية بـ https (GitHub Pages أو Netlify Drop أو Cloudflare Pages) وافتحه من الرابط. حتى ذلك الحين استخدم «المتابعة كضيف».';
if(pr!=='https:'&&!(p==='google'&&(h==='localhost'||h==='127.0.0.1')))return 'الدخول بـ'+(p==='google'?'Google':'Facebook')+' يتطلب رابط https. الرابط الحالي: '+location.origin;
return ''}
const sdkP={};
const load=src=>sdkP[src]||(sdkP[src]=new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.async=true;s.onload=ok;s.onerror=()=>{delete sdkP[src];no(new Error('تعذر تحميل خدمة تسجيل الدخول. تأكد من الإنترنت وأن حاجب الإعلانات/الخصوصية لا يمنعها'))};document.head.appendChild(s)}));
const jwt=t=>{try{return JSON.parse(decodeURIComponent(escape(atob(t.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')))))}catch(x){return null}};
let fbReady=0;
let fbP=null;
function fbInit(){if(!(window.FB&&gid('facebook')))return false;if(!fbReady){try{FB.init({appId:gid('facebook'),cookie:true,xfbml:false,version:'v22.0'});fbReady=1}catch(x){return false}}return true}
function preload(){try{if(inApk())return;if(!envErr('google')&&gid('google'))load('https://accounts.google.com/gsi/client').catch(()=>{});
if(!envErr('facebook')&&gid('facebook')){fbP=load('https://connect.facebook.net/en_US/sdk.js').then(()=>{fbInit();return fbReady}).catch(()=>false)}}catch(x){}}
window.__hmPreload=preload;
function closeSheet(){const o=$x('hmSheet');if(o)o.remove()}
/* Google: نافذة اختيار الحساب مباشرة (قائمة حساباتك) من ضغطة واحدة؛ ولو تعذر فتحها نرجع لزر Google */
function gtoken(id){return new Promise((ok,no)=>{let tc;
try{tc=google.accounts.oauth2.initTokenClient({client_id:id,scope:'openid email profile',prompt:'select_account',
callback:async r=>{if(!r||r.error)return no(new Error(r&&r.error==='access_denied'?'تم إلغاء الدخول':'تعذر الدخول بـ Google ('+((r&&r.error)||'?')+')'));
try{const u=await (await fetch('https://www.googleapis.com/oauth2/v3/userinfo',{headers:{Authorization:'Bearer '+r.access_token}})).json();if(!u||!u.sub)throw 0;ok({t:'google',n:u.name||u.email||'مستخدم',e:u.email||'',p:u.picture||'',id:u.sub})}catch(x){no(new Error('تعذر قراءة بيانات الحساب'))}},
error_callback:e=>no(new Error(e&&e.type==='popup_closed'?'تم إلغاء الدخول':'FALLBACK'))});
tc.requestAccessToken({prompt:'select_account'})}catch(x){no(new Error('FALLBACK'))}})}
async function gweb(id){if(!(window.google&&google.accounts&&google.accounts.oauth2))await load('https://accounts.google.com/gsi/client');
if(window.google&&google.accounts&&google.accounts.oauth2){try{return await gtoken(id)}catch(e){if(!e||e.message!=='FALLBACK')throw e}}
return gbtn(id)}
/* Google: زر Google الرسمي (احتياطي) */
async function gbtn(id){await load('https://accounts.google.com/gsi/client');return new Promise((ok,no)=>{let fin=0;
const cb=r=>{if(fin)return;const j=jwt((r&&r.credential)||'');if(!j||!j.sub)return no(new Error('تعذر قراءة بيانات الحساب'));if(j.aud&&j.aud!==id)return no(new Error('الـClient ID غير مطابق'));fin=1;closeSheet();ok({t:'google',n:j.name||j.email||'مستخدم',e:j.email||'',p:j.picture||'',id:j.sub})};
try{google.accounts.id.initialize({client_id:id,callback:cb,auto_select:false,cancel_on_tap_outside:false,use_fedcm_for_prompt:true})}catch(x){return no(new Error('تعذر تهيئة Google'))}
sheet('<h3>اختر حساب Google</h3><div id="hmGB" style="display:flex;justify-content:center;margin:14px 0;min-height:44px"></div><div class="mut" style="font-size:.85rem;line-height:1.7">لو ظهر خطأ <b>origin_mismatch</b> أو <b>invalid_client</b>: أضف <b dir="ltr">'+esc(location.origin)+'</b> في Authorized JavaScript origins داخل Google Cloud، وتأكد أن Client ID صحيح، وأن حالة التطبيق «In production» أو أن حسابك ضمن Test users. بعد التعديل انتظر دقائق ثم أعد المحاولة.</div><button class="hmb o" style="max-width:none" data-hm-click="hmCancelSheet()">إلغاء</button>');
try{google.accounts.id.renderButton($x('hmGB'),{theme:'filled_blue',size:'large',text:'continue_with',shape:'pill',width:280,locale:'ar'})}catch(x){no(new Error('تعذر عرض زر Google'))}
window.__hmReject=no})}
window.hmCancelSheet=()=>{closeSheet();if(window.__hmReject){const r=window.__hmReject;window.__hmReject=null;r(new Error('تم إلغاء الدخول'))}};
/* Facebook: FB.login لازم يُستدعى مباشرة داخل ضغطة المستخدم (وإلا يحجبه المتصفح كنافذة منبثقة) لذلك يُحمَّل SDK مسبقًا */
function fweb(id){if(!(window.FB&&fbReady)&&!fbInit()){preload();const w=fbP||Promise.resolve(false);note('جارٍ تحميل Facebook…');w.then(ok=>note(ok?'✅ Facebook جاهز، اضغط الزر مرة أخرى.':'⚠️ تعذر تحميل Facebook. تأكد من الإنترنت وأوقف حاجب الإعلانات، وأن الرابط https مضاف في Allowed Domains.'));return new Promise(()=>{})}
return new Promise((ok,no)=>{FB.login(r=>{if(!r||!r.authResponse)return no(new Error('لم يكتمل الدخول بـ Facebook. تأكد أن التطبيق في وضع Live (أو أنك Tester/Admin فيه) وأن الدومين مضاف في Allowed Domains.'));FB.api('/me',{fields:'name,email,picture.width(200)'},u=>{if(!u||u.error)return no(new Error('تعذر قراءة الحساب'+(u&&u.error&&u.error.message?': '+u.error.message:'')));ok({t:'facebook',n:u.name||'مستخدم',e:u.email||'',p:(u.picture&&u.picture.data&&u.picture.data.url)||'',id:u.id})})},{scope:'public_profile,email'})})}
window.hmGuest=()=>done({t:'guest',n:'ضيف',id:'guest'});
window.hmSocial=async p=>{const id=gid(p),pe=envErr(p);
if(inApk()&&p==='facebook'){note('Facebook لا يعمل داخل تطبيق الأندرويد حاليًا. افتح الموقع في Chrome أو ابدأ كضيف.');return}
if(inApk()){if(!id)return idSheet(p);if('googleSignIn' in window.AndroidBridge){note('جارٍ فتح حسابات جوجل...');window.AndroidBridge.googleSignIn(id)}else note('الدخول بجوجل من داخل التطبيق يحتاج نسخة APK أحدث.');return}
if(pe){note('⚠️ '+pe);return}
if(!id)return idSheet(p);
try{note('');done(p==='google'?await gweb(id):await fweb(id))}catch(e){note('⚠️ '+(e.message||e))}};
window.hmNativeGoogle=j=>done({t:'google',n:j.n,e:j.e,p:j.p,id:j.id});window.hmNativeErr=m=>note('⚠️ '+m);
function idSheet(p){const g=p==='google',cur=gid(p),o=location.origin,pe=envErr(p);
if(pe&&!inApk()){note('⚠️ '+pe);return}
sheet('<h3>إعداد الدخول بحساب '+(g?'Google':'Facebook')+' (مرة واحدة)</h3>'+(g?
'<ol style="padding-inline-start:20px;margin:0;line-height:1.8"><li>افتح console.cloud.google.com وأنشئ مشروعًا.</li><li>APIs &amp; Services ← OAuth consent screen: اختر External واكتب اسم التطبيق وإيميلك، ثم <b>Publish app</b> (In production) وإلا يعمل لحسابات Test users فقط.</li><li>Credentials ← Create credentials ← OAuth client ID ← <b>Web application</b>.</li><li>في Authorized JavaScript origins أضف بالضبط (بدون / في النهاية): <b dir="ltr">'+esc(o)+'</b></li><li>انسخ Client ID والصقه هنا:</li></ol>'
:'<ol style="padding-inline-start:20px;margin:0;line-height:1.8"><li>افتح developers.facebook.com ← My Apps ← Create App (نوع Consumer/Authenticate).</li><li>أضف منتج <b>Facebook Login</b> ← Settings: فعّل <b>Login with the JavaScript SDK</b> وفي <b>Allowed Domains for the JavaScript SDK</b> اكتب: <b dir="ltr">'+esc(o)+'</b></li><li>App settings ← Basic: أضف الدومين في App Domains و Site URL: <b dir="ltr">'+esc(o)+'</b></li><li>بدّل التطبيق من Development إلى <b>Live</b> وإلا يعمل لك أنت فقط.</li><li>انسخ App ID والصقه هنا:</li></ol>')
+'<input id="hmId" dir="ltr" style="width:100%;box-sizing:border-box;padding:12px;border-radius:12px;margin-top:8px;font:inherit" value="'+esc(cur)+'" placeholder="'+(g?'xxxx.apps.googleusercontent.com':'123456789012345')+'"><button class="hmb s" style="max-width:none" data-hm-click="hmSaveId(\''+p+'\')">حفظ</button><div id="hmCe" style="color:#ff8a80"></div>')}
window.hmSaveId=p=>{let v=($x('hmId').value||'').replace(/[\s"'`]/g,'');if(p==='google'){const m=v.match(/\d+-[\w-]+\.apps\.googleusercontent\.com/i);if(m)v=m[0]}else{const m=v.match(/\d{8,20}/);if(m)v=m[0]}const ok=p==='google'?/^\d+-[\w-]+\.apps\.googleusercontent\.com$/i.test(v):/^\d{8,20}$/.test(v);
if(!ok){$x('hmCe').textContent=p==='google'?'الصيغة غير صحيحة: لازم تشبه 1234-abc.apps.googleusercontent.com':'الصيغة غير صحيحة: App ID أرقام فقط.';return}SS(p==='google'?'hm_gid':'hm_fbid',v);closeSheet();preload();if(p==='google'){window.hmSocial('google')}else{note('جارٍ تحميل Facebook…');(fbP||Promise.resolve(false)).then(ok=>note(ok?'✅ تم الحفظ وFacebook جاهز، اضغط الزر.':'⚠️ تم الحفظ لكن تعذر تحميل Facebook.'))}};
window.hmProfile=()=>{const u=U();if(!u)return login();const tp={guest:'حساب ضيف',google:'Google',facebook:'Facebook'}[u.t]||u.t;
sheet('<div style="text-align:center"><div style="font-size:2rem">'+(u.p?'<img src="'+esc(u.p)+'" style="width:72px;height:72px;border-radius:50%;object-fit:cover" alt="">':'👤')+'</div><h3 style="margin:6px 0">'+esc(u.n)+'</h3><div style="opacity:.75">'+tp+(u.e?' · '+esc(u.e):'')+'</div></div>'
+(u.t==='guest'?'<button class="hmb s" style="max-width:none" data-hm-click="hmRename()">تعديل الاسم</button>':'')
+'<button class="hmb d" style="max-width:none" data-hm-click="hmOut()">تسجيل الخروج / تبديل الحساب</button><div class="mut" style="font-size:.85rem;margin-top:8px">تسجيل الخروج لا يمسح بياناتك من هذا الجهاز.</div>')};
window.hmRename=()=>{const u=U(),n=prompt('اسمك:',u.n);if(n&&n.trim()){u.n=n.trim();SS('hm_user',JSON.stringify(u));try{S.set=S.set||{};S.set.name=u.n.split(' ')[0];save();render()}catch(x){}chip();window.hmProfile()}};
window.hmOut=()=>{try{saveFlush()}catch(x){}SS('hm_user',null);goReload()};
if(U()){chip();applyName(U())}else login();
})();
