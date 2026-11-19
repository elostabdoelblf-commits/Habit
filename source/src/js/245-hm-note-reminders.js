
/* 🔔 تذكيرات (إشعارات) للملاحظات: وقت + تكرار اختياري، تصل داخل التطبيق وعلى الجهاز، وعلى الموبايل حتى والتطبيق مقفول */
(function(){try{
const LG=()=>{try{return LGR()}catch(e){return 'ar'}};
window.nrmT=(a,b)=>LG()==='ar'?a:b;
const T=window.nrmT,STEP={d:1,w:7};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const okRm=v=>/^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(v||'');
function occ(d0,step,k){return new Date(d0.getFullYear(),d0.getMonth(),d0.getDate()+k*step,d0.getHours(),d0.getMinutes()).getTime()}
function latest(n,now){const d0=new Date(n.rm),step=STEP[n.rr];if(isNaN(d0)||!step||now<d0.getTime())return-1;
 let k=Math.floor((now-d0.getTime())/(step*864e5));while(k>=0&&occ(d0,step,k)>now)k--;while(occ(d0,step,k+1)<=now)k++;return k}
/* أقرب موعد قادم (للجدولة على الموبايل) */
window.nrmNextTs=function(n,now){if(!n||!okRm(n.rm))return 0;now=now||Date.now();const d0=new Date(n.rm);if(isNaN(d0))return 0;
 if(!STEP[n.rr]){const ts=d0.getTime();return(!n.rd&&ts>now)?ts:0}
 return occ(d0,STEP[n.rr],latest(n,now)+1)};
/* موعد استحق الآن ولم يُرسل بعد */
function dueTs(n,now){if(!n||!okRm(n.rm))return 0;const d0=new Date(n.rm);if(isNaN(d0))return 0;
 if(!STEP[n.rr]){const ts=d0.getTime();return(!n.rd&&ts<=now)?ts:0}
 const k=latest(n,now);if(k<0)return 0;const ts=occ(d0,STEP[n.rr],k);return ts>(+n.rd||0)?ts:0}
window.nrmBody=function(n){const t=String((n&&n.x)||'').replace(/\s+/g,' ').trim();return t?t.slice(0,140):T('حان موعد تذكير الملاحظة','Time for your note reminder')};
window.nrmUI=function(nt){nt=nt||{};const v=okRm(nt.rm)?nt.rm.slice(0,16):'';
 return `<div class="nrm" style="margin-top:8px"><label>🔔 ${T('تذكير بالملاحظة (إشعار)','Note reminder (notification)')} <span class="mut" style="font-weight:400">${T('اختياري','optional')}</span></label>
<div class="row" style="margin-top:4px"><input type="datetime-local" id="n_rm" value="${esc(v)}" style="flex:1;min-width:180px"><select id="n_rr"><option value="">${T('مرة واحدة','Once')}</option><option value="d" ${nt.rr==='d'?'selected':''}>${T('يوميًا','Daily')}</option><option value="w" ${nt.rr==='w'?'selected':''}>${T('أسبوعيًا','Weekly')}</option></select><button type="button" onclick="var a=document.getElementById('n_rm');if(a)a.value=''">✕</button></div></div>`};
window.nrmTag=function(x){if(!x||!okRm(x.rm))return'';const d0=new Date(x.rm);if(isNaN(d0))return'';
 let s='';try{s=d0.toLocaleString(LG()==='ar'?'ar-EG':undefined,{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}catch(e){s=x.rm.replace('T',' ')}
 const rp=x.rr==='d'?' · '+T('يوميًا','daily'):x.rr==='w'?' · '+T('أسبوعيًا','weekly'):'';const dn=(!x.rr&&x.rd)?' ✓':'';
 return `<span class="tag" style="background:#fff9;margin-inline-end:4px">🔔 ${esc(s)}${rp}${dn}</span>`};
const nat=()=>{try{const C=window.Capacitor;return!!(C&&C.isNativePlatform&&C.isNativePlatform())}catch(e){return false}};
function fire(n,late){const title='🔔 '+(n.t||T('تذكير بملاحظة','Note reminder')),body=(late?T('(فاتك الموعد) ','(missed) '):'')+nrmBody(n);
 try{if(typeof hmNotify==='function')hmNotify({k:'info',icon:'🔔',title:title,text:body,system:!nat()});else if(typeof toast==='function')toast(title+' — '+body)}catch(e){try{toast(title+' — '+body)}catch(x){}}
 try{if(!(S.set&&S.set.snd===false)&&typeof beep==='function')beep()}catch(e){}
 try{if(typeof tab!=='undefined'&&tab==='notes'&&typeof render==='function'&&!document.activeElement.closest('#nx_card'))render()}catch(e){}}
let busy=0;
function chk(){if(busy)return;busy=1;try{if(typeof S==='undefined'||!S||!Array.isArray(S.notes)){busy=0;return}
 if(S.set&&S.set.rem===false){busy=0;return}
 const now=Date.now();let ch=0;
 S.notes.forEach(n=>{const ts=dueTs(n,now);if(!ts)return;if(nat()&&now-ts<15e4)return;n.rd=ts;ch=1;
  if(!STEP[n.rr]||now-ts<6*36e5)fire(n,now-ts>3*60000)});
 if(ch){try{save()}catch(e){}}}catch(e){console.error('nrm',e)}busy=0}
setInterval(chk,15000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)chk()});window.addEventListener('focus',chk);
setTimeout(chk,3000);
}catch(e){console.error('hm-note-reminders',e)}})();
