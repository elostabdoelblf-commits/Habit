/* ---- inline ---- */
/* حماية البيانات: نسخة مرآة في IndexedDB + طلب تخزين دائم + اختبار حسابات */
(function(){if(__sfx==='_anon')return;const O=()=>new Promise((ok,no)=>{const r=indexedDB.open('pdos_idb',1);r.onupgradeneeded=()=>r.result.createObjectStore('s');r.onsuccess=()=>ok(r.result);r.onerror=()=>no()});
const put_=async v=>{try{const d=await O();d.transaction('s','readwrite').objectStore('s').put(v,K)}catch(x){}};
const get_=async()=>{try{const d=await O();return await new Promise(ok=>{const r=d.transaction('s').objectStore('s').get(K);r.onsuccess=()=>ok(r.result);r.onerror=()=>ok(null)})}catch(x){return null}};
let last='',lpv=-1;const flush=()=>{try{if(last&&window.__pv===lpv)return;lpv=window.__pv;const j=JSON.stringify(S);if(j!==last){last=j;put_(j)}}catch(x){}};
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(x){}
get_().then(j=>{try{if(j&&!localStorage.getItem(K)){localStorage.setItem(K,j);location.reload();return}}catch(x){}last=j||'';flush()});
setInterval(flush,15000);addEventListener('pagehide',flush);document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()})})();
window.pdosTest=()=>{const bk=S,r=[];try{const h={id:'t',name:'t',created:addD(T,-5),prio:1};S={habits:[h],logs:{},days:{},set:{}};
r.push(['يوم غير مسجل = غير معروف',st(h,addD(T,-3))===null]);S.logs[addD(T,-2)]={x:{l:2}};r.push(['يوم مُراجَع بدون تنفيذ = فشل',st(h,addD(T,-2))===0]);
S.logs[addD(T,-1)]={t:{l:2}};r.push(['منفّذ = 1',st(h,addD(T,-1))===1])}finally{S=bk}return r};
