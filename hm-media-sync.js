/* HABIT MENTALITY — Media sync add-on v1
   بيزامن مرفقات الملاحظات (صور/صوت/فيديو/ملفات/رسم) من قاعدة hm_notes_media إلى Supabase Storage،
   مشفّرة AES-GCM من الجهاز بكلمة سر المزامنة نفسها (السيرفر مبيشوفش الاسم ولا النوع ولا المحتوى).
   بيشتغل بعد كل مزامنة ناجحة للحالة، وبيعتمد على hm-sync.js (لازم يتحمّل قبله). معطّل لو المزامنة معطّلة.
   - بيرفع بس المرفقات المشار ليها من S.notes (المسودات اللي لسه ما اتحفظتش مش بتترفع).
   - بيحمّل المفقود محليًا. مبيمسحش أي ملف محلي أبدًا.
   - بيمسح من السحابة اليتيم (ملاحظة اتمسحت) بعد 3 أيام بس.
   - الحد الأقصى للملف الواحد 15MB افتراضيًا (localStorage: hm_media_max_mb). الأكبر بيتخطّى ويتسجّل في hmMedia.skipped */
(function(){'use strict';
if(!window.hmSync||typeof window.hmSync.attach!=='function')return;
window.hmSync.attach(function(C){
var BUCKET='hm-media',DBN='hm_notes_media',ST='m',te=new TextEncoder(),td=new TextDecoder(),ORPHAN_MS=3*24*3600*1000,RECHECK=60000,lastSig=null;
var busy=false,last=0,keyCache={},stat={up:0,down:0,del:0,skipped:[],err:'',at:0};
function maxBytes(){var v=parseFloat(localStorage.getItem('hm_media_max_mb'));return (v>0?v:15)*1048576}
function say(t){try{C.status(t)}catch(e){}}

/* ---------- IndexedDB المحلي (نفس شكل السجلات اللي التطبيق بيكتبها: {id,blob,n,t}) ---------- */
var _db=null;
function db(){return _db||(_db=new Promise(function(res,rej){try{var r=indexedDB.open(DBN,1);r.onupgradeneeded=function(){if(!r.result.objectStoreNames.contains(ST))r.result.createObjectStore(ST,{keyPath:'id'})};r.onsuccess=function(){res(r.result)};r.onerror=function(){rej(r.error)}}catch(e){rej(e)}}))}
function tx(mode,fn){return db().then(function(d){return new Promise(function(res,rej){var t=d.transaction(ST,mode),q=fn(t.objectStore(ST));t.oncomplete=function(){res(q&&q.result)};t.onerror=t.onabort=function(){rej(t.error)}})})}
function localKeys(){return tx('readonly',function(s){return s.getAllKeys()}).then(function(k){var o={};(k||[]).forEach(function(x){o[x]=1});return o})}
function localGet(id){return tx('readonly',function(s){return s.get(id)})}
function localPut(rec){return tx('readwrite',function(s){return s.put(rec)})}

/* ---------- تشفير: مفتاح واحد للجلسة (PBKDF2 مرة واحدة) + IV عشوائي لكل ملف + AAD = id ---------- */
async function key(pass,uid){var ck=uid+'|'+pass;if(keyCache[ck])return keyCache[ck];
 var m=await crypto.subtle.importKey('raw',te.encode(pass),'PBKDF2',false,['deriveKey']);
 return keyCache[ck]=await crypto.subtle.deriveKey({name:'PBKDF2',salt:te.encode('hm-media-v1|'+uid),iterations:210000,hash:'SHA-256'},m,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
async function seal(rec,k){var meta=te.encode(JSON.stringify({n:rec.n||'',t:rec.t||(rec.blob&&rec.blob.type)||''})),body=new Uint8Array(await rec.blob.arrayBuffer());
 var pt=new Uint8Array(4+meta.length+body.length);new DataView(pt.buffer).setUint32(0,meta.length);pt.set(meta,4);pt.set(body,4+meta.length);
 var iv=crypto.getRandomValues(new Uint8Array(12)),ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv:iv,additionalData:te.encode(rec.id)},k,pt));
 var out=new Uint8Array(12+ct.length);out.set(iv,0);out.set(ct,12);return new Blob([out],{type:'application/octet-stream'})}
async function open(id,buf,k){var u=new Uint8Array(buf),pt=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.subarray(0,12),additionalData:te.encode(id)},k,u.subarray(12)));
 var ml=new DataView(pt.buffer,pt.byteOffset).getUint32(0),meta=JSON.parse(td.decode(pt.subarray(4,4+ml)));
 var type=meta.t||'';return{id:id,n:meta.n||'',t:type,blob:new Blob([pt.subarray(4+ml)],{type:type})}}

/* ---------- Supabase Storage ---------- */
async function call(method,path,body,extra){var s=await C.token(),h={apikey:C.SB_KEY,Authorization:'Bearer '+s.access_token};
 if(extra)for(var k in extra)h[k]=extra[k];if(body&&!(body instanceof Blob))h['Content-Type']='application/json';
 return fetch(C.SB_URL+'/storage/v1/'+path,{method:method,headers:h,body:body instanceof Blob?body:(body?JSON.stringify(body):undefined)})}
async function listRemote(uid){var out={},off=0;for(;;){var r=await call('POST','object/list/'+BUCKET,{prefix:uid,limit:1000,offset:off,sortBy:{column:'name',order:'asc'}});
 if(!r.ok)throw new Error('list '+r.status);var a=await r.json();a.forEach(function(o){if(o&&o.name&&o.metadata)out[o.name]={at:Date.parse(o.created_at||o.updated_at)||0,size:(o.metadata&&o.metadata.size)||0}});if(a.length<1000)break;off+=1000}return out}
async function put(uid,id,blob){var r=await call('POST','object/'+BUCKET+'/'+uid+'/'+id,blob,{'x-upsert':'false','Content-Type':'application/octet-stream'});
 if(r.ok)return true;var t='';try{t=await r.text()}catch(e){}if(r.status===409||/duplicate|already exists/i.test(t))return true;throw new Error('upload '+r.status+' '+t.slice(0,80))}
async function getObj(uid,id){var r=await call('GET','object/authenticated/'+BUCKET+'/'+uid+'/'+id);if(!r.ok)throw new Error('download '+r.status);return r.arrayBuffer()}
async function del(uid,id){var r=await call('DELETE','object/'+BUCKET+'/'+uid+'/'+id);if(!r.ok&&r.status!==404)throw new Error('delete '+r.status)}

/* ---------- المراجع: كل id مستخدم في ملاحظة محفوظة ---------- */
function refs(){var o={};try{(S.notes||[]).forEach(function(n){(n.att||[]).forEach(function(a){if(a&&a.id)o[a.id]=1});if(n.dr)o[n.dr]=1;if(n.di)o[n.di]=1})}catch(e){}return o}

async function run(force){
 if(busy)return;var now=Date.now(),R=refs(),sig=Object.keys(R).sort().join(',');
 if(!force&&sig===lastSig&&now-last<RECHECK)return;   /* نفس المرفقات ومر أقل من دقيقة: مفيش جديد */
 if(typeof navigator!=='undefined'&&navigator.onLine===false)return;
 var s=C.sess(),pass=C.getPass();if(!s||!pass)return;busy=true;last=now;lastSig=sig;stat.up=stat.down=stat.del=0;stat.skipped=[];stat.err='';
 try{var uid=s.user.id,k=await key(pass,uid),L=await localKeys(),Rm=await listRemote(uid),lim=maxBytes();
  var upIds=Object.keys(R).filter(function(id){return L[id]&&!Rm[id]}),dnIds=Object.keys(R).filter(function(id){return !L[id]&&Rm[id]});
  for(var i=0;i<upIds.length;i++){var id=upIds[i],rec=await localGet(id);if(!rec||!rec.blob)continue;
   if(rec.blob.size>lim){stat.skipped.push({id:id,n:rec.n||'',size:rec.blob.size});continue}
   say('وسائط: رفع '+(i+1)+'/'+upIds.length);await put(uid,id,await seal(rec,k));stat.up++}
  for(var j=0;j<dnIds.length;j++){var d=dnIds[j];say('وسائط: تنزيل '+(j+1)+'/'+dnIds.length);
   try{await localPut(await open(d,await getObj(uid,d),k));stat.down++}catch(e){if(e&&e.name==='OperationError')stat.err='كلمة السر لا تفك تشفير بعض الوسائط';else throw e}}
  var orphans=Object.keys(Rm).filter(function(n){return !R[n]&&Rm[n].at&&now-Rm[n].at>ORPHAN_MS});
  for(var m=0;m<orphans.length;m++){await del(uid,orphans[m]);stat.del++}
  stat.at=Date.now();
  if(stat.down){try{if(typeof render==='function')render()}catch(e){}}
  say('الوسائط ✓ ↑'+stat.up+' ↓'+stat.down+(stat.skipped.length?' · '+stat.skipped.length+' أكبر من الحد':'')+(stat.err?' · '+stat.err:''))
 }catch(e){stat.err=e.message||String(e);say('تعذّرت مزامنة الوسائط: '+stat.err)}finally{busy=false}}

C.onSynced(function(){run(false)});
window.hmMedia={sync:function(){return run(true)},stat:function(){return stat},skipped:function(){return stat.skipped.slice()}};
})})();
