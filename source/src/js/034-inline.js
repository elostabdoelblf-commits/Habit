
/* ===== v2 add-on ===== */
(function(){
const ls=(k,v)=>{try{return v===undefined?localStorage.getItem(k):localStorage.setItem(k,v)}catch(x){}};
const SS=()=>(S.set=S.set||{});
S.v=2;
try{navigator.serviceWorker&&navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(x){}
/* قائمة المزيد بدل 5 أيقونات */
const hd=document.querySelector('.top>span:last-child');
if(hd){hd.style.display='none';const b=document.createElement('button');b.textContent='⋯';b.setAttribute('aria-label','المزيد');b.style.cssText='background:#ffffff30;border:0;color:#fff;padding:2px 14px;font-size:1.2rem';b.onclick=()=>{let m=document.getElementById('mm');if(m){m.remove();return}m=document.createElement('div');m.id='mm';m.innerHTML=[['focus','⏱ التركيز'],['notes','📝 الملاحظات'],['ach','🏆 الإنجازات'],['set','⚙️ الإعدادات']].filter(x=>!(x[0]==='plan'&&document.documentElement.classList.contains('lite'))).map(x=>`<button onclick="${x[0]==='wdg'?'hmWidgets();':'tab=\''+x[0]+'\';render();scrollTo(0,0);'}document.getElementById('mm').remove()">${x[1]}</button>`).join('');document.body.appendChild(m)};document.querySelector('.top').appendChild(b)}
/* نسخ احتياطي */
window.bkX=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download='pdos-'+T+'.json';a.click();SS().lb=T;save();toast('تم تصدير النسخة')};
window.bkCSV=()=>{const r=['date,habit,level,quality,reason'];Object.keys(S.logs).sort().forEach(d=>Object.entries(S.logs[d]).forEach(([id,l])=>{const h=hb(id);r.push([d,'"'+(h?h.name:id).replace(/"/g,'""')+'"',l.l,l.q??'','"'+(l.r||'')+'"'].join(','))}));const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+r.join('\n')],{type:'text/csv'}));a.download='pdos-logs.csv';a.click()};
window.bkI=()=>{const i=document.createElement('input');i.type='file';i.accept='.json';i.onchange=()=>{const f=i.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const o=JSON.parse(r.result);if(!Array.isArray(o.habits)||typeof o.logs!=='object')throw 0;if(String(r.result).length>8e6)throw 0;const o2=window.__nzNorm(window.__nzDeep(o));if(!Array.isArray(o2.habits)||!o2.habits.every(h=>h&&typeof h==='object'&&/^[\w.-]{1,64}$/.test(String(h.id))))throw 0;if(!confirm('سيتم استبدال بياناتك الحالية (تُحفظ نسخة قبل الاستبدال). متابعة؟'))return;ls('pdos_pre_import'+__sfx,JSON.stringify(S));localStorage.setItem(K,JSON.stringify(o2));location.reload()}catch(x){toast('ملف غير صالح')}};r.readAsText(f)};i.click()};
window.bkR=()=>{const s=ls('pdos_snap'+__sfx)||ls('pdos_pre_import'+__sfx);if(!s)return toast('لا توجد نسخة تلقائية');if(confirm('استرجاع آخر نسخة تلقائية؟')){localStorage.setItem(K,s);location.reload()}};
const snap=()=>{try{ls('pdos_snap'+__sfx,JSON.stringify(Object.assign({},S,{set:Object.assign({},S.set,{bg:'',av:''})})))}catch(x){}};
/* مدرب محلي */
window.LC=u=>{const q=(u.split('سؤال المستخدم الحالي:')[1]||'').trim(),I=insights().map(x=>'- '+x.m);let o='## مدرب محلي (يعمل بدون إنترنت)\n';
if(/خطة|الأسبوع/.test(q)){const w=S.habits.filter(h=>!h.ar).map(h=>[h,hs(h,rng(addD(T,-27),28))]).filter(x=>x[1]).sort((a,b)=>a[1].score-b[1].score);o+='## خطة الأسبوع\n'+(w.map(([h,s])=>`- ${h.name} (${s.score}/100): ${s.score<60?'الحد الأدنى فقط ('+(h.min||'نسخة صغيرة')+') وثبّت المحفز':'حافظ على الطبيعي'+(s.score>=80?' وجرّب المثالي مرة':'')}`).join('\n')||'- سجّل أيامًا أولًا')+'\n'}
else if(/ازاي|أبني|جديدة/.test(q))o+='- اجعلها دقيقتين\n- اربطها بمحفز ثابت: بعد X أفعل Y\n- جهّز البيئة الليلة السابقة\n- احتفل فور التنفيذ\n- زوّد الحد بعد 7 أيام ثبات\n';
return o+'## من بياناتك\n'+I.join('\n')};
/* تجميد + لا تفوّت مرتين + خطة تكيّفية + نسخ احتياطي */
const frz=()=>Object.keys(S.logs).filter(d=>d.startsWith(T.slice(0,7))).reduce((n,d)=>n+Object.values(S.logs[d]).filter(l=>l.fz).length,0);
window.fzY=id=>{if(frz()>=2)return toast('استنفدت تجميدين هذا الشهر');put(addD(T,-1),id,{l:-1,r:'freeze',fz:1});render();toast('🧊 تم تجميد أمس بدون كسر السلسلة')};
window.minT=id=>{put(T,id,{l:1,q:7,d:5,e:5,qd:1});render()};
const todayX=()=>{const y=addD(T,-1),act=S.habits.filter(h=>!h.ar),miss=act.filter(h=>st(h,y)===0&&st(h,T)===null&&!lg(T,h.id)),z=S.days[T]||{},sl=+z.sleep,en=+z.energy;let h='';
if(miss.length)h+=`<div class="card ins"><b>لا تفوّت مرتين</b><div class="mut">فاتك أمس: ${miss.map(x=>e(x.name)).join('، ')}. نفّذ اليوم الحد الأدنى.</div>`+miss.map(x=>`<div class="row" style="margin-top:6px"><button class="pri" data-hm-click="minT('${x.id}')">أدنى: ${e(x.name)}</button><button data-hm-click="fzY('${x.id}')">🧊 جمّد أمس (${2-frz()} متبقي)</button></div>`).join('')+'</div>';
return h};
const yearX=()=>{const a=wStart(addD(T,-364)),n=Math.round((new Date(T+'T12:00')-new Date(a+'T12:00'))/864e5)+1,c=rng(a,n).map(d=>{const p=bp([d]);return`<i title="${d}: ${p==null?'-':p+'%'}" style="background:${p==null?'var(--ln)':`color-mix(in srgb,var(--ac) ${Math.max(15,p)}%,var(--ln))`}"></i>`}).join('');
const a1=bp(rng(addD(T,-6),7)),b1=bp(rng(addD(T,-13),7)),I=insights().slice(0,2).map(x=>`<div class="mut">• ${e(x.m)}</div>`).join('');
return`<div class="card"><h3>🔥 خريطة السنة</h3><div class="hm" dir="ltr">${c}</div></div>`+(a1==null?'':`<div class="card ins good"><h3>مراجعة أسبوعية</h3><div>آخر 7 أيام: <b>${a1}%</b>${b1==null?'':` (${a1>=b1?'▲':'▼'} ${Math.abs(a1-b1)} عن السابق)`}</div>${I}</div>`)};
const setX=()=>((!SS().lb||(new Date(T)-new Date(SS().lb))/864e5>=7)?`<div class="card ins"><b>💾 نسخة احتياطية</b><div class="mut">مر أسبوع بدون نسخة.</div><button class="pri" data-hm-click="bkX();render()">صدّر الآن</button></div>`:'')+`<div class="card"><h3>💾 البيانات</h3><div class="row" style="margin-top:6px"><button class="pri" data-hm-click="bkX()">تصدير JSON</button><button data-hm-click="bkI()">استيراد</button><button data-hm-click="bkCSV()">CSV</button><button data-hm-click="bkR()">استرجاع تلقائي</button><button data-hm-click="hmSecureBackup()">🔒 مشفّرة</button><button data-hm-click="hmHistOpen()">🕘 آخر 14 يوم</button></div><div class="mut" style="margin-top:6px">نسخة تلقائية يوميًا على الجهاز. للتثبيت كتطبيق: افتح الصفحة من رابط https ثم «إضافة للشاشة الرئيسية».</div></div>`;
const cf=()=>{if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;const w=document.createElement('div');w.className='cf';w.setAttribute('aria-hidden','true');w.innerHTML=Array.from({length:26},(_,i)=>`<b style="left:${Math.random()*100}%;animation-delay:${Math.random()*.4}s">${['🎉','✨','🎯','⭐'][i%4]}</b>`).join('');document.body.appendChild(w);setTimeout(()=>w.remove(),2200)};
let busy=0;
const inj=()=>{const v=document.getElementById('v');if(!v||busy||v.querySelector('#x2'))return;busy=1;try{let h='';if(tab==='today'&&date===T){h=todayX();if(S.habits.length&&dayPct(T)===100&&SS().cf!==T){SS().cf=T;save();cf()}v.insertAdjacentHTML('afterbegin',`<div id="x2">${h}</div>`)}else if(tab==='week')v.insertAdjacentHTML('beforeend',`<div id="x2">${yearX()}</div>`);else if(tab==='set')v.insertAdjacentHTML('beforeend',`<div id="x2">${setX()}</div>`)}catch(x){}busy=0};
new MutationObserver(inj).observe(document.getElementById('v'),{childList:true});inj();snap();
addEventListener('error',()=>{try{toast('حدث خطأ. صدّر نسخة احتياطية من الإعدادات')}catch(x){}});
})();
