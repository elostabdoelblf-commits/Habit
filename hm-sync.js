/* HABIT MENTALITY — Cloud sync add-on v1
   مزامنة سحابية (Supabase) بتشفير AES-GCM من الجهاز. معطّل تمامًا لحد ما تملى SB_URL و SB_KEY.
   مفيش تعديل في أي كود قديم: بيقرا S/K/saveFlush الموجودين فقط. */
(function(){'use strict';
var SB_URL='';   // مثال: https://xxxx.supabase.co
var SB_KEY='';   // anon public key (مش سر)
var WEB='76267240668-35ue4m05g5dosejk31gnc0lhn0ui36fu.apps.googleusercontent.com';
if(!SB_URL||!SB_KEY||typeof K==='undefined')return;

var LS=localStorage,te=new TextEncoder(),td=new TextDecoder(),SK='hm_sb_session',PK='hm_sync_pass';
var memPass='',busy=false,lastStatus='',conflictOpen=false;
function jget(k){try{return JSON.parse(LS.getItem(k))}catch(e){return null}}
function jset(k,v){try{LS.setItem(k,JSON.stringify(v))}catch(e){}}
function $(id){return document.getElementById(id)}
function sess(){return jget(SK)}
function MK(){return 'hm_sync_meta_'+K}
function dev(){var d=LS.getItem('hm_sync_dev');if(!d){d=Math.random().toString(36).slice(2,10);LS.setItem('hm_sync_dev',d)}return d}
function getPass(){return memPass||LS.getItem(PK)||''}
function flushLocal(){try{saveFlush()}catch(e){}}
function hash(s){var h=2166136261,g=5381;for(var i=0;i<s.length;i++){var c=s.charCodeAt(i);h^=c;h=Math.imul(h,16777619);g=(Math.imul(g,33)+c)|0}return (h>>>0).toString(36)+'.'+(g>>>0).toString(36)+'.'+s.length}

/* ---------- تشفير ---------- */
function b64(u){var s='';for(var i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s)}
function unb64(s){var b=atob(s),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}
async function dkey(pass,salt){var m=await crypto.subtle.importKey('raw',te.encode(pass),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt:salt,iterations:210000,hash:'SHA-256'},m,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
async function enc(txt,pass){var s=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),k=await dkey(pass,s);var c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv:iv},k,te.encode(txt)));return JSON.stringify({v:1,s:b64(s),i:b64(iv),c:b64(c)})}
async function dec(blob,pass){try{var o=JSON.parse(blob),k=await dkey(pass,unb64(o.s));return td.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(o.i)},k,unb64(o.c)))}catch(e){throw new Error('BADPASS')}}

/* ---------- Supabase ---------- */
async function sbAuth(path,body){var r=await fetch(SB_URL+'/auth/v1/'+path,{method:'POST',headers:{apikey:SB_KEY,'Content-Type':'application/json'},body:JSON.stringify(body)});var j=await r.json();if(!r.ok)throw new Error(j.msg||j.error_description||j.message||('auth '+r.status));j.exp=Date.now()+(j.expires_in||3600)*1000-60000;return j}
async function token(){var s=sess();if(!s)throw new Error('NOAUTH');if(Date.now()<s.exp)return s;try{var n=await sbAuth('token?grant_type=refresh_token',{refresh_token:s.refresh_token});jset(SK,n);return n}catch(e){LS.removeItem(SK);throw new Error('NOAUTH')}}
async function rest(method,qs,body,prefer){var s=await token(),h={apikey:SB_KEY,Authorization:'Bearer '+s.access_token,'Content-Type':'application/json'};if(prefer)h.Prefer=prefer;var r=await fetch(SB_URL+'/rest/v1/hm_vault_v2'+qs,{method:method,headers:h,body:body?JSON.stringify(body):undefined});var t=await r.text();if(r.status===409)throw new Error('CONFLICT');if(!r.ok)throw new Error(t||String(r.status));return t?JSON.parse(t):null}
async function google(){var P=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.SocialLogin;if(!P)throw new Error('الدخول متاح داخل التطبيق فقط');
 try{await P.initialize({google:{webClientId:WEB}})}catch(e){}
 var r=await P.login({provider:'google',options:{}}),x=(r&&r.result)||r||{},t=x.idToken||(x.authentication&&x.authentication.idToken);
 if(!t)throw new Error('جوجل مرجّعش idToken');
 jset(SK,await sbAuth('token?grant_type=id_token',{provider:'google',id_token:t}))}

/* ---------- دمج (اتحاد، والجهاز يكسب في القيم البسيطة) ---------- */
function merge(a,b){
 if(Array.isArray(a)&&Array.isArray(b)){
  var all=a.concat(b);if(!all.length||!all.every(function(x){return x&&typeof x==='object'&&x.id!==undefined}))return b;
  var m={},seen={},out=[];a.forEach(function(x){m[x.id]=x});b.forEach(function(x){m[x.id]=m[x.id]?merge(m[x.id],x):x});
  b.forEach(function(x){out.push(m[x.id]);seen[x.id]=1});a.forEach(function(x){if(!seen[x.id])out.push(m[x.id])});return out}
 if(a&&b&&typeof a==='object'&&typeof b==='object'&&!Array.isArray(a)&&!Array.isArray(b)){var o={};Object.keys(a).forEach(function(k){o[k]=a[k]});Object.keys(b).forEach(function(k){o[k]=(k in a)?merge(a[k],b[k]):b[k]});return o}
 return b}

/* ---------- المزامنة ---------- */
function apply(txt,ver){flushLocal();LS.setItem(K,txt);jset(MK(),{ver:ver,hash:hash(txt)});status('تم تنزيل بياناتك… بيعيد التشغيل');setTimeout(function(){location.reload()},600)}
async function upload(uid,txt,base,pass){
 var blob=await enc(txt,pass),row;
 if(base===0)row=await rest('POST','',{user_id:uid,blob:blob,version:1,device:dev()},'return=representation');
 else row=await rest('PATCH','?user_id=eq.'+uid+'&version=eq.'+base,{blob:blob,version:base+1,device:dev(),updated_at:new Date().toISOString()},'return=representation');
 if(!row||!row.length)throw new Error('CONFLICT');
 jset(MK(),{ver:row[0].version,hash:hash(txt)});return row[0].version}
async function sync(manual,retry){
 if(busy)return;busy=true;
 try{
  var s=sess();if(!s){if(manual)ui();return}
  var pass=getPass();if(!pass){if(manual)ui();status('اكتب كلمة سر التشفير');return}
  flushLocal();
  var local=LS.getItem(K)||'',lh=hash(local),meta=jget(MK())||{ver:0,hash:''},uid=s.user.id;
  status('بيزامن…');
  var rows=await rest('GET','?select=blob,version,device,updated_at&user_id=eq.'+uid),rem=rows&&rows[0];
  if(!rem){if(!local){status('مفيش بيانات للرفع');return}await upload(uid,local,0,pass);status('تم الرفع ✓ '+new Date().toLocaleTimeString());return}
  var cl=lh!==meta.hash,cr=rem.version!==meta.ver;
  if(!cr){if(cl){await upload(uid,local,rem.version,pass);status('تم الرفع ✓ '+new Date().toLocaleTimeString())}else status('محدّث ✓ '+new Date().toLocaleTimeString());return}
  var rtxt=await dec(rem.blob,pass);
  if(!cl||!local){apply(rtxt,rem.version);return}
  conflict(rem,rtxt,local,pass,uid);
 }catch(e){
  if(e.message==='CONFLICT'&&!retry){busy=false;return sync(manual,true)}
  status(e.message==='BADPASS'?'كلمة السر غلط':e.message==='NOAUTH'?'سجّل دخول تاني':'تعذّرت المزامنة: '+e.message);
 }finally{busy=false}}

/* ---------- واجهة ---------- */
var BTN='display:block;width:100%;margin-top:8px;padding:12px;border-radius:12px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.07);color:inherit;font:inherit;font-weight:700;cursor:pointer',
    PRI=BTN+';background:var(--ac,#19b8a6);color:#04120f;border:0';
function status(t){lastStatus=t;var e=$('hmsSt');if(e)e.textContent=t;var f=$('hmSyncFab');if(f)f.style.opacity=sess()?'1':'.55'}
function modal(html){var m=$('hmSyncM');if(m)m.remove();m=document.createElement('div');m.id='hmSyncM';
 m.style.cssText='position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.6);display:flex;align-items:flex-end;justify-content:center';
 m.innerHTML='<div style="width:100%;max-width:480px;box-sizing:border-box;padding:18px 18px calc(18px + env(safe-area-inset-bottom,0px));background:#0b1220;color:#e8eefc;border-radius:20px 20px 0 0;direction:rtl;font-family:inherit">'+html+'</div>';
 m.addEventListener('click',function(e){if(e.target===m)m.remove()});document.body.appendChild(m);return m}
function on(id,fn){var e=$(id);if(e)e.addEventListener('click',fn)}
function close(){var m=$('hmSyncM');if(m)m.remove()}
function ui(){
 var s=sess();
 if(!s){modal('<div style="font-weight:800;font-size:17px">☁️ المزامنة السحابية</div><p style="opacity:.8;font-size:13px;line-height:1.8">بياناتك بتتشفّر على جهازك بكلمة سر بتاعتك قبل الرفع. السيرفر مبيشوفش غير نص مشفّر.</p><button id="hmsG" style="'+PRI+'">دخول بحساب جوجل</button><button id="hmsX" style="'+BTN+'">إغلاق</button><div id="hmsSt" style="margin-top:10px;font-size:12px;opacity:.8"></div>');
  on('hmsX',close);on('hmsG',async function(){status('بيفتح جوجل…');try{await google();ui()}catch(e){status('تعذّر الدخول: '+(e.message||e))}});return}
 modal('<div style="font-weight:800;font-size:17px">☁️ المزامنة السحابية</div><div style="font-size:12px;opacity:.7;margin-top:2px" id="hmsEm"></div>'+
  '<input id="hmsP" type="password" autocomplete="off" placeholder="كلمة سر التشفير" style="width:100%;box-sizing:border-box;margin-top:12px;padding:12px;border-radius:12px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.06);color:inherit;font:inherit">'+
  '<label style="display:flex;gap:8px;align-items:center;margin-top:8px;font-size:13px;opacity:.85"><input id="hmsR" type="checkbox"'+(LS.getItem(PK)?' checked':'')+'> افتكرها على الجهاز ده</label>'+
  '<p style="font-size:12px;opacity:.7;line-height:1.7;margin:8px 0 0">⚠️ لو نسيت كلمة السر مفيش طريقة لاسترجاع البيانات من السحابة.</p>'+
  '<button id="hmsS" style="'+PRI+'">مزامنة الآن</button><button id="hmsD" style="'+BTN+'">استعادة من السحابة (يستبدل بيانات الجهاز)</button><button id="hmsO" style="'+BTN+'">تسجيل خروج</button><button id="hmsX" style="'+BTN+'">إغلاق</button><div id="hmsSt" style="margin-top:10px;font-size:12px;opacity:.85"></div>');
 var em=$('hmsEm');if(em)em.textContent=(s.user&&s.user.email)||'';var st=$('hmsSt');if(st)st.textContent=lastStatus;
 function readPass(){var v=($('hmsP').value||'').trim();if(v&&v.length<10){status('كلمة السر لازم 10 حروف على الأقل (الأفضل جملة طويلة)');return false}if(v){memPass=v;if($('hmsR').checked)LS.setItem(PK,v);else LS.removeItem(PK)}else if(!$('hmsR').checked)LS.removeItem(PK);return true}
 on('hmsX',close);
 on('hmsS',function(){if(!readPass())return;sync(true)});
 on('hmsO',function(){LS.removeItem(SK);LS.removeItem(PK);memPass='';status('تم الخروج');ui()});
 on('hmsD',async function(){if(!readPass())return;var p=getPass();if(!p){status('اكتب كلمة السر');return}
  if(!confirm('هيتم استبدال بيانات الجهاز ببيانات السحابة. متأكد؟'))return;
  try{var s2=sess(),rows=await rest('GET','?select=blob,version&user_id=eq.'+s2.user.id);if(!rows||!rows[0]){status('مفيش نسخة في السحابة');return}apply(await dec(rows[0].blob,p),rows[0].version)}catch(e){status(e.message==='BADPASS'?'كلمة السر غلط':'تعذّر: '+e.message)}})}
function conflict(rem,rtxt,local,pass,uid){
 if(conflictOpen)return;conflictOpen=true;
 modal('<div style="font-weight:800;font-size:17px">⚠️ تعارض بين الجهاز والسحابة</div><p style="font-size:13px;opacity:.85;line-height:1.8">اتعدّلت بيانات على جهاز تاني ('+String(rem.device||'?').replace(/[<>&"]/g,'')+') وعلى الجهاز ده كمان. اختار:</p>'+
  '<button id="hmcM" style="'+PRI+'">دمج الاتنين (مُوصى به)</button><button id="hmcL" style="'+BTN+'">احتفظ ببيانات الجهاز</button><button id="hmcC" style="'+BTN+'">احتفظ ببيانات السحابة</button><button id="hmcX" style="'+BTN+'">لاحقًا</button><p style="font-size:11px;opacity:.65;line-height:1.7">الدمج بيجمع العادات والسجلات من الاتنين. أي حاجة اتمسحت من جهاز ممكن ترجع.</p>');
 function done(){conflictOpen=false;close()}
 on('hmcX',done);
 on('hmcC',function(){done();apply(rtxt,rem.version)});
 on('hmcL',async function(){done();try{await upload(uid,local,rem.version,pass);status('تم الرفع ✓')}catch(e){status('تعذّر: '+e.message)}});
 on('hmcM',async function(){done();try{var m=JSON.stringify(merge(JSON.parse(rtxt),JSON.parse(local)));await upload(uid,m,rem.version,pass);LS.setItem(K,m);jset(MK(),{ver:(jget(MK())||{}).ver,hash:hash(m)});status('تم الدمج ✓… بيعيد التشغيل');setTimeout(function(){location.reload()},600)}catch(e){status('تعذّر: '+e.message)}})}

function fab(){if($('hmSyncFab')||!document.body)return;var b=document.createElement('button');b.id='hmSyncFab';b.textContent='☁️';b.setAttribute('aria-label','المزامنة');
 b.style.cssText='position:fixed;left:10px;bottom:calc(92px + env(safe-area-inset-bottom,0px));z-index:9990;width:38px;height:38px;border-radius:50%;border:1px solid rgba(255,255,255,.2);background:rgba(11,18,32,.85);color:#fff;font-size:18px;line-height:1;padding:0;opacity:'+(sess()?'1':'.55');
 b.addEventListener('click',ui);document.body.appendChild(b)}

/* ---------- تشغيل تلقائي ---------- */
var lastPv=-2;
setInterval(function(){if(!sess()||!getPass()||window.__pv===lastPv)return;lastPv=window.__pv;sync(false)},45000);
document.addEventListener('visibilitychange',function(){if(document.hidden&&sess()&&getPass())sync(false)});
setTimeout(function(){fab();if(sess()&&getPass())sync(false)},3000);
window.hmSync={sync:function(){return sync(true)},open:ui};
})();
