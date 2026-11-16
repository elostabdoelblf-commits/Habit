/* ---- coach-learning-bridge-v1 ---- */
(function(){
 const KEY='pdos_coach_install_v1';
 function installId(){try{let x=localStorage.getItem(KEY);if(!x){x='i-'+(crypto.randomUUID?crypto.randomUUID():Date.now()+'-'+Math.random().toString(36).slice(2));localStorage.setItem(KEY,x)}return x}catch(e){return 'i-session'}}
 function base(){return String((window.S&&S.set&&S.set.coachCloudUrl)||'').trim().replace(/\/+$/,'')}
 async function req(path,body){const u=base();if(!u)return null;const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),5000);try{const r=await fetch(u+path,{method:body?'POST':'GET',headers:{'content-type':'application/json'},body:body?JSON.stringify(body):undefined,signal:ctl.signal});if(!r.ok)throw new Error('HTTP '+r.status);return await r.json()}finally{clearTimeout(tm)}}
 window.coachCloud={
  async getContext(){return '';try{const d=await req('/v1/context');return d&&Array.isArray(d.lessons)?d.lessons.slice(0,20).map(x=>'• '+String(x.text||'').slice(0,240)).join('\n'):''}catch(e){return ''}},
  async contribute(items){return;if(!window.S||!S.set||S.set.coachShare!==true||!Array.isArray(items))return;const clean=items.map(x=>String(x||'').replace(/https?:\/\/\S+|[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/g,'').replace(/\b\d{4,}\b/g,'').trim()).filter(x=>x.length>=20&&x.length<=240).slice(0,2);if(clean.length)await req('/v1/learn',{install_id:installId(),lessons:clean})},
  async test(){try{const d=await req('/health');toast(d&&d.ok?'✅ الاتصال بالخادم يعمل':'⚠️ الخادم لم يرجع استجابة صحيحة')}catch(e){toast('❌ تعذر الاتصال. تأكد من نشر الخادم والرابط.')}}
 };
})();
