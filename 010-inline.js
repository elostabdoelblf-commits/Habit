/* ---- inline ---- */
(function(){
const _hc=hcard;
hcard=function(h0){let c=_hc(h0);const h=ver(h0,date),l=lg(date,h.id)||{},G='<div class="g2" style="margin-top:8px"><div><label>الجودة';
if(c.includes(G))c=c.replace(G,'<details style="margin-top:8px"><summary class="mut">تفاصيل اختيارية (جودة · صعوبة · طاقة)</summary>'+G).replace(/(<div style="margin-top:8px"><label>لماذا نجحت)/,'</details>$1');
const sk=l.l===-1;
return c.replace(/<\/div>$/,`<div class="row" style="margin-top:8px"><button onclick="skp('${h.id}')">${sk?'↩ إلغاء التخطّي':'🏖️ إجازة / تخطّي (بدون عقوبة)'}</button>${sk?'<span class="tag">متخطّاة اليوم</span>':''}</div></div>`)};
window.skp=function(id){const o=lg(date,id);if(o&&o.l===-1)delete S.logs[date][id];else put(date,id,{l:-1});save();render()};
const _vt=vTodayN;
vTodayN=function(){let nm='';if(date===T){const y=addD(T,-1),m=S.habits.filter(h=>{const v=ver(h,T),f=v.freq||{};return !h.ar&&st(h,y)===0&&!((lg(T,h.id)||{}).l>0)&&(f.t!=='days'||(f.days||[]).includes(wIdx(T)))});
if(m.length)nm=`<div class="card ins"><b>⚠️ قاعدة «لا تفوّتها مرتين»</b><div class="mut">فاتتك أمس: ${m.map(h=>e(h.name)).join('، ')}. اليوم نفّذ النسخة الدنيا فقط، المهم ألا ينكسر الإيقاع.</div></div>`}
return nm+_vt()};
const _va=vAn;
vAn=function(){const ds=rng(addD(wStart(T),-84),91),c=ds.map(d=>{const has=d<=TE()&&S.habits.some(h=>!h.ar&&d>=h.created),p=has?dayPct(d):null;return `<i title="${d} · ${p==null?'—':p+'%'}" style="background:${p==null?'var(--ln)':`color-mix(in srgb,var(--a1) ${Math.max(14,p)}%,var(--card))`}"></i>`}).join('');
return _va()+`<h2>🗓️ خريطة آخر 13 أسبوعًا</h2><div class="card"><div class="hm13">${c}</div><div class="mut">الأغمق = التزام أعلى</div></div>`};
const _vs=vSet;
vSet=function(){return _vs()+`<h2>💾 نسخة احتياطية</h2><div class="card"><button class="pri" onclick="expJ()">تنزيل نسخة JSON كاملة</button><div class="mut">للاستعادة: الصق محتوى الملف في تبويب العادات ← استعادة. أنصح بنسخة أسبوعية.</div></div>`};
window.expJ=async function(){let dl;try{dl=await claude.use('downloads')}catch(x){}if(!dl)return toast('التصدير غير متاح في هذا العرض');try{await dl.save({filename:'habits-backup-'+T+'.json',data:new TextEncoder().encode(JSON.stringify(S))})}catch(x){if(x&&x.code!=='declined')toast('تعذر التصدير')}};
function dayChk(){const n=iso(new Date());if(n!==T){const was=date===T;T=n;if(was)date=T;wk=wStart(T);anc=T;render()}}
setInterval(dayChk,30000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)dayChk()});
})();
