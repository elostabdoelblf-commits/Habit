/* ---- inline ---- */
/* التحليل مفتوح دائمًا: عرض الهيكل الكامل حتى بدون عادات/بيانات */
(function(){
const _an=window.an;
const sec=(id,c,t,sub,inner)=>`<section class="an2-s" id="an2-${id}" style="--c:${c}"><div class="an2-h"><i></i><b>${t}</b><small>${sub||''}</small></div>${inner}</section>`;
const note=t=>`<div class="an2-note">${t}</div>`;
function skeleton(){
 let ds=[];try{ds=pr().ds||[]}catch(_){}
 const gc='#8892a6',C=2*Math.PI*52;
 const nav=[['ov','📊 نظرة عامة','#4c8dff'],['hb','🎯 العادات','#2fbf71'],['pt','🗓️ الأنماط','#9b6bff'],['bd','💤 الجسم والمزاج','#ff6fa8'],['in','🧠 رؤى ذكية','#ff9a3c'],['pl','⚡ الخطة','#f5c542']]
  .map(([k,l,c])=>`<button style="--c:${c}" onclick="document.getElementById('an2-${k}').scrollIntoView({behavior:'smooth',block:'start'})">${l}</button>`).join('');
 const k=[['🎯','—','نسبة الإنجاز','#2fbf71'],['🔥','—','أفضل سلسلة','#ff9a3c'],['✅','—','أيام مكتملة','#4c8dff'],['⭐','—','النقاط','#f5c542']]
  .map(([ic,v,l,c])=>`<div class="an2-k" style="--c:${c}"><span class="ic">${ic}</span><b>${v}</b><small>${l}</small></div>`).join('');
 const cells=ds.map(()=>`<span style="flex:1;min-width:10px;height:26px;border-radius:6px;background:var(--ln,#8882);opacity:.5"></span>`).join('');
 const wd=['س','ح','ن','ث','ر','خ','ج'].map(d=>`<div style="flex:1;text-align:center"><div style="height:46px;display:flex;align-items:flex-end"><i style="display:block;width:100%;height:4px;border-radius:3px;background:var(--ln,#8882)"></i></div><small>${d}</small></div>`).join('');
 const body=[['😴','النوم'],['⚡','الطاقة'],['🎯','التركيز'],['🙂','المزاج']].map(([i,l])=>`<div class="an2-k" style="--c:#ff6fa8"><span class="ic">${i}</span><b>—</b><small>${l}</small></div>`).join('');
 const tips=['أضف عادة واحدة بسيطة تبدأ بها اليوم.','سجّل إنجازك يوميًا ولو لعادة واحدة.','بعد 3 أيام تظهر لك الاتجاهات والمقارنات.','بعد أسبوع تظهر الرؤى الذكية وخطة التحسين.'];
 return `<div class="an2-hero" style="--hc:${gc}"><div class="an2-top"><div class="an2-ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" fill="none" stroke="#ffffff22" stroke-width="10"/><circle cx="60" cy="60" r="52" fill="none" stroke="${gc}" stroke-width="10" stroke-linecap="round" stroke-dasharray="0 ${C.toFixed(1)}"/></svg><div class="n"><b style="color:${gc}">0</b><small>من 100</small></div></div>
<div class="an2-gr"><div class="g">🌱 البداية</div><div class="pv">لا توجد بيانات بعد</div></div></div>
<div class="an2-vd">🧠 ابدأ بتسجيل أول عادة لتظهر درجتك وتحليلك هنا.</div>
<div class="an2-chips"><span>✅ 0 قوية</span><span>🟡 0 متوسطة</span><span>🔴 0 ضعيفة</span><span>🔥 0 سلسلة</span></div>
<div class="an2-btns"><button onclick="tab='habits';ed='new';render();scrollTo(0,0)">＋ أضف عادة</button><button class="alt" onclick="tab='coach';render();scrollTo(0,0)">اسأل المدرب 🧠</button></div></div>
<div class="an2-nav">${nav}</div>
${sec('ov','#4c8dff','📊','نظرة عامة','في انتظار بياناتك',`<div class="an2-kpi">${k}</div>`)}
${sec('hb','#2fbf71','🎯','العادات','لا توجد عادات بعد',`<div class="an2-box">${note('أضف عادات من تبويب «العادات» وسيظهر هنا ترتيبها وأداء كل واحدة.')}</div>`)}
${sec('pt','#9b6bff','🗓️','الأنماط','خريطة الفترة وأيام الأسبوع',`<div class="an2-box"><div style="display:flex;gap:3px;flex-wrap:wrap">${cells}</div><div style="display:flex;gap:6px;margin-top:14px">${wd}</div></div>`)}
${sec('bd','#ff6fa8','💤','الجسم والمزاج','غير مسجّل',`<div class="an2-kpi">${body}</div>`)}
${sec('in','#ff9a3c','🧠','رؤى ذكية','تظهر بعد التسجيل',`<div class="an2-box">${note('ستظهر هنا رؤى مخصصة: أقوى عاداتك، أضعف أيامك، وما يؤثر على إنجازك.')}</div>`)}
${sec('pl','#f5c542','⚡','الخطة','كيف تبدأ',`<div class="an2-box"><div class="an2-pl">${tips.map(t=>`<div class="an2-st"><span>${t}</span></div>`).join('')}</div></div>`)}`;
}
window.an=function(){
 const r=_an.apply(this,arguments);
 try{const t=document.getElementById('an-top');if(t&&t.querySelector('.an2-empty'))t.innerHTML=skeleton()}catch(x){console.error('an-skel',x)}
 return r;
};
})();
