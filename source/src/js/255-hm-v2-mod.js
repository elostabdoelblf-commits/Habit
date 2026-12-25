
/* v2: تجميد السلسلة · ربط العادات · توقع الانتكاس · نسخ مشفّر · تصدير تقويم */
(function(){try{
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const act=()=>S.habits.filter(h=>!h.ar);
const done=(h,d)=>st(h,d)===1;
/* ---------- 1) تجميد السلسلة / أيام الراحة (٢ شهريًا) ---------- */
const FZ=2,mo=d=>d.slice(0,7);
const fzLeft=()=>FZ-Object.keys(S.frz||{}).filter(k=>mo(k)===mo(T)).length;
window.hmFreeze=function(){S.frz=S.frz||{};if(S.frz[date]){delete S.frz[date]}else{if(mo(date)!==mo(T)&&fzLeft()<=0){}if(Object.keys(S.frz).filter(k=>mo(k)===mo(date)).length>=FZ){toast('استهلكت أيام الراحة لهذا الشهر ('+FZ+')');return}S.frz[date]=1}save();render()};
function frzCard(){const on=!!(S.frz&&S.frz[date]);return `<div style="margin-bottom:10px"><b>🧊 تجميد السلسلة</b><div class="mut">يوم راحة مخطط لا يكسر سلاسلك. المتبقي هذا الشهر: ${Math.max(0,fzLeft())} من ${FZ}</div><button class="${on?'pri':''}" style="margin-top:6px" data-hm-click="hmFreeze()">${on?'✅ هذا اليوم مجمّد — إلغاء':'🧊 جمّد هذا اليوم'}</button></div>`}
/* ---------- 2) ربط العادات (Habit Stacking) ---------- */
window.hmStkAdd=function(){const a=document.getElementById('stkA').value,b=document.getElementById('stkB').value;if(!a||!b||a===b){toast('اختر عادتين مختلفتين');return}S.stk=S.stk||[];if(S.stk.some(x=>x.a===a&&x.b===b)){toast('الربط موجود');return}S.stk.push({a,b});save();render()};
window.hmStkDel=function(i){(S.stk||[]).splice(i,1);save();render()};
function nudges(){return(S.stk||[]).map(x=>({a:hb(x.a),b:hb(x.b)})).filter(x=>x.a&&x.b&&!x.a.ar&&!x.b.ar&&done(x.a,date)&&st(x.b,date)===null?false:x.a&&x.b&&done(x.a,date)&&st(x.b,date)!==1&&st(x.b,date)!==null||(x.a&&x.b&&done(x.a,date)&&st(x.b,date)===null&&dayCls(x.b,date)==='pend'))}
function stkCard(){const opt=act().map(h=>`<option value="${h.id}">${esc(h.name)}</option>`).join('');const L=(S.stk||[]).map((x,i)=>{const a=hb(x.a),b=hb(x.b);if(!a||!b)return'';return `<div class="row sp"><span>بعد <b>${esc(a.name)}</b> ← <b>${esc(b.name)}</b> ${done(a,date)?'✅':''}${done(b,date)?'✅':''}</span><button data-hm-click="hmStkDel(${i})">✕</button></div>`}).join('');
return `<div style="margin-bottom:10px"><b>🔗 ربط العادات</b><div class="mut">اربط عادة جديدة بعادة ثابتة: «بعد ... سأفعل ...»</div>${L}<div class="row" style="gap:6px;margin-top:6px"><select id="stkA">${opt}</select><span>←</span><select id="stkB">${opt}</select></div><button style="margin-top:6px" data-hm-click="hmStkAdd()">➕ ربط</button></div>`}
/* ---------- 3) توقع الانتكاس (محلي، بدون إنترنت) ---------- */
function risk(h,d){const s0=[],wd=wIdx(d);let wf=0,wn=0,rf=0,rn=0;
for(let i=1;i<=84;i++){const x=addD(d,-i);if(x<h.created)break;const s=st(h,x);if(s===null||(S.frz&&S.frz[x]))continue;if(wIdx(x)===wd){wn++;if(s===0)wf++}if(i<=7){rn++;if(s===0)rf++}}
if(wn+rn<4)return null;const y=st(h,addD(d,-1)),p=.5*(wn?wf/wn:.3)+.35*(rn?rf/rn:.3)+.15*(y===0?1:0);return{p:Math.round(p*100),wf,wn,rf,rn,y:y===0}}
function riskCard(){if(date!==T)return'';const L=act().filter(h=>st(h,T)===null?dayCls(h,T)==='pend':st(h,T)!==1).map(h=>({h,r:risk(h,T)})).filter(x=>x.r&&x.r.p>=40).sort((a,b)=>b.r.p-a.r.p).slice(0,3);
if(!L.length)return'';const w=DAYS[wIdx(T)];
return `<div class="card" style="border-top:4px solid #e0546f"><h3>⚠️ عادات معرّضة للتعثّر اليوم</h3>${L.map(({h,r})=>{const why=[r.wn>=3&&r.wf/r.wn>=.4?`تتعثر غالبًا يوم ${w} (${r.wf} من ${r.wn})`:'',r.y?'فاتتك أمس':'',r.rn>=3&&r.rf/r.rn>=.4?`تعثرت ${r.rf} من آخر ${r.rn} أيام`:''].filter(Boolean).join(' · ');
const tiny=h.min?`ابدأ بالحد الأدنى: «${esc(h.min)}»`:'ابدأ بنسخة دقيقتين فقط';const c=typeof cur==='function'?cur(h):0;
return `<div style="margin:8px 0"><div class="row sp"><b>${esc(h.name)}</b><span class="tag">خطر ${r.p}%</span></div><div class="mut">${why||'نمطك الأخير يشير لاحتمال تعثر'}${c>=3?` · 🔥 سلسلة ${c}`:''}</div><div>💡 ${tiny}${h.em?` أو نسخة الطوارئ: «${esc(h.em)}»`:''}</div></div>`}).join('')}</div>`}
function stackNudgeCard(){if(date!==T)return'';const L=(S.stk||[]).map(x=>({a:hb(x.a),b:hb(x.b)})).filter(x=>x.a&&x.b&&!x.a.ar&&!x.b.ar&&done(x.a,T)&&st(x.b,T)!==1);if(!L.length)return'';return `<div class="card" style="border-top:4px solid var(--a2)"><h3>🔗 دورك الآن</h3>${L.map(x=>`<div>خلصت <b>${esc(x.a.name)}</b> ✅ ← ابدأ <b>${esc(x.b.name)}</b></div>`).join('')}</div>`}
/* ---------- 4) نسخة احتياطية مشفّرة (AES-GCM) + تقويم .ics ---------- */
const b64=u=>btoa(String.fromCharCode.apply(null,u)),ub=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function key(pw,salt){const m=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:210000,hash:'SHA-256'},m,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
function dl(name,blob){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000)}
window.hmEncExport=async function(){try{const pw=prompt('اختر كلمة سر للنسخة (لا يمكن استرجاعها لو نسيتها):');if(!pw||pw.length<6){toast('كلمة السر 6 أحرف على الأقل');return}try{saveFlush()}catch(x){}
const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),k=await key(pw,salt),ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},k,new TextEncoder().encode(JSON.stringify(S))));
dl('pdos-backup-'+T+'.enc.json',new Blob([JSON.stringify({v:1,s:b64(salt),i:b64(iv),c:b64(ct)})],{type:'application/json'}));toast('🔐 تم إنشاء نسخة مشفّرة')}catch(x){toast('تعذّر التشفير')}};
window.hmEncImport=function(){const f=document.createElement('input');f.type='file';f.accept='.json';f.onchange=async()=>{try{const o=JSON.parse(await f.files[0].text());const pw=prompt('كلمة سر النسخة:');if(!pw)return;const k=await key(pw,ub(o.s));const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:ub(o.i)},k,ub(o.c));const j=new TextDecoder().decode(pt);JSON.parse(j);if(!confirm('سيتم استبدال بياناتك الحالية بالنسخة. (تُحفظ نسخة من الحالية تلقائيًا). متابعة؟'))return;try{localStorage.setItem('pdos_pre_import',JSON.stringify(S))}catch(x){}localStorage.setItem(K,j);location.reload()}catch(x){toast('كلمة السر خاطئة أو الملف تالف')}};f.click()};
window.hmIcs=function(){const BY=['SA','SU','MO','TU','WE','TH','FR'],z=n=>String(n).padStart(2,'0'),d0=T.replace(/-/g,'');let o=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//PDOS//AR//EN','CALSCALE:GREGORIAN'];let n=0;
act().forEach(h=>{const r=(ver(h,T).rem)||{},ts=[r.t1,r.t2].filter(Boolean);if(!ts.length)return;const f=h.freq||{t:'daily'};if(f.t==='week'||f.t==='month')return;ts.forEach((t,i)=>{const hh=t.slice(0,2),mm=t.slice(3,5),em=(+hh*60+ +mm+15),rule=f.t==='days'&&(f.days||[]).length?'FREQ=WEEKLY;BYDAY='+f.days.map(x=>BY[x]).join(','):'FREQ=DAILY';
o.push('BEGIN:VEVENT','UID:'+h.id+'-'+i+'@pdos','DTSTAMP:'+d0+'T000000Z','DTSTART:'+d0+'T'+hh+mm+'00','DTEND:'+d0+'T'+z(Math.min(23,em/60|0))+z(em%60)+'00','RRULE:'+rule,'SUMMARY:'+String(h.name).replace(/[,;\n]/g,' '),'DESCRIPTION:'+String(h.min?'الحد الأدنى: '+h.min:'').replace(/[,;\n]/g,' '),'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+String(h.name).replace(/[,;\n]/g,' '),'TRIGGER:-PT0M','END:VALARM','END:VEVENT');n++})});
o.push('END:VCALENDAR');if(!n){toast('لا توجد عادات بتذكير لتصديرها');return}dl('habits.ics',new Blob([o.join('\r\n')],{type:'text/calendar'}));toast('📅 تم تصدير '+n+' موعد')};
function dataCard(){return `<div class="card"><h3>🔐 نسخ ومزامنة (متقدم)</h3><div class="mut">نسخة مشفّرة بكلمة سر (AES-256) تقدر ترفعها على Google Drive أو iCloud بأمان، وتستوردها على أي جهاز. وتصدير مواعيد التذكير لتقويم الهاتف.</div><div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px"><button data-hm-click="hmEncExport()">🔒 نسخة مشفّرة</button><button data-hm-click="hmEncImport()">📥 استعادة مشفّرة</button><button data-hm-click="hmIcs()">📅 تصدير للتقويم (.ics)</button></div><div class="mut" style="margin-top:10px">${(window.hmCloudInfo?hmCloudInfo():'')} — نسخة سحابية مشفّرة على Worker بتاعك (انظر مجلد cloud).</div><div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px"><button data-hm-click="hmCloudSet()">⚙️ إعداد السحابة</button><button data-hm-click="hmCloudUp()">☁️ رفع الآن</button><button data-hm-click="hmCloudDown()">⬇️ استعادة من السحابة</button><button data-hm-click="hmCloudDel()">${window.__hmTr?window.__hmTr('🗑️ حذف نسخة السحابة','🗑️ Delete cloud backup'):'🗑️'}</button></div></div>`}
/* ---------- ربط الواجهة ---------- */
function wrapToday(n){const f=window[n];if(typeof f!=='function'||f.__v2)return;const w=function(){let h=f.apply(this,arguments);try{h=riskCard()+stackNudgeCard()+h+`<div class="card"><details><summary><b>🧠 أدوات ذكية</b> (ربط العادات)</summary><div style="margin-top:10px">${stkCard()}</div></details></div>`}catch(x){console.error('hm-v2',x)}return h};w.__v2=1;try{window[n]=w}catch(x){}}
wrapToday('vTodayN');
const vs=window.vSet;if(typeof vs==='function'&&!vs.__v2){const w=function(){let h=vs.apply(this,arguments);try{h+=dataCard()}catch(x){}return h};w.__v2=1;window.vSet=w;}
__hmRq()
}catch(x){console.error('hm-v2',x)}})();
