
/* ===== قسم الإشعارات: تصميم رقمي احترافي وذكي (يستبدل بطاقتي التذكيرات والإشعارات التفاعلية) ===== */
(function(){try{
if(window.__hmNx)return;window.__hmNx=1;
const st=document.createElement('style');st.id='hm-nx-css';
st.textContent=`
.nx{position:relative;overflow:hidden;padding:0!important;border-radius:20px;border:1px solid color-mix(in srgb,var(--ac) 35%,transparent);background:linear-gradient(160deg,color-mix(in srgb,var(--ac) 14%,var(--card)),var(--card) 55%)}
.nx::before{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(120% 60% at 100% 0,color-mix(in srgb,var(--ac) 22%,transparent),transparent 60%),repeating-linear-gradient(0deg,transparent 0 3px,rgba(128,128,128,.035) 3px 4px)}
.nx>*{position:relative}
.nx-sec{padding:14px 14px 4px}
.nx-t{font-size:.72rem;letter-spacing:.14em;opacity:.65;margin:0 0 8px;font-weight:700;display:flex;align-items:center;gap:6px}
.nx-t::after{content:"";flex:1;height:1px;background:linear-gradient(90deg,var(--ln),transparent)}
.nx-hd{display:flex;align-items:center;gap:12px;padding:16px 14px 6px}
.nx-orb{width:46px;height:46px;border-radius:14px;display:grid;place-items:center;font-size:1.4rem;background:color-mix(in srgb,var(--ac) 20%,transparent);box-shadow:0 0 18px color-mix(in srgb,var(--ac) 45%,transparent),inset 0 0 0 1px color-mix(in srgb,var(--ac) 50%,transparent)}
.nx-hd b{display:block;font-size:1.05rem}
.nx-hd small{opacity:.65;font-size:.78rem}
.nx-pill{margin-inline-start:auto;font:700 .7rem ui-monospace,Menlo,Consolas,monospace;padding:5px 10px;border-radius:99px;border:1px solid currentColor;display:flex;align-items:center;gap:6px;white-space:nowrap}
.nx-pill::before{content:"";width:7px;height:7px;border-radius:50%;background:currentColor;box-shadow:0 0 8px currentColor}
.nx-ok{color:#19b36b}.nx-off{color:#e0a100}.nx-na{color:var(--mut)}
.nx-next{margin:10px 14px 0;padding:12px 14px;border-radius:16px;background:rgba(0,0,0,.18);border:1px solid var(--ln);display:flex;align-items:center;gap:12px}
.nx-clk{font:800 1.9rem/1 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.04em;color:var(--ac);text-shadow:0 0 14px color-mix(in srgb,var(--ac) 60%,transparent);direction:ltr}
.nx-next span{font-size:.82rem;opacity:.85;line-height:1.5}
.nx-pre{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.nx-pre button{padding:10px 4px;border-radius:14px;border:1px solid var(--ln);background:transparent;color:inherit;font:inherit;font-size:.82rem;line-height:1.35}
.nx-pre button b{display:block;font-size:1.15rem}
.nx-pre button.on{border-color:var(--ac);background:color-mix(in srgb,var(--ac) 18%,transparent);box-shadow:0 0 14px color-mix(in srgb,var(--ac) 35%,transparent)}
.nx-sw{display:flex;align-items:center;gap:12px;padding:11px 0;border-bottom:1px solid var(--ln);cursor:pointer;position:relative}
.nx-sw:last-child{border-bottom:0}
.nx-sw .tx{flex:1;min-width:0}.nx-sw b{display:block;font-size:.93rem;font-weight:600}.nx-sw small{display:block;opacity:.6;font-size:.76rem;margin-top:2px;line-height:1.4}
.nx-sw input{position:absolute;opacity:0;width:1px;height:1px}
.nx-sw i{width:46px;height:26px;border-radius:99px;background:rgba(128,128,128,.35);position:relative;flex:none;direction:ltr;transition:.2s}
.nx-sw i::after{content:"";position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.35);transition:.2s}
.nx-sw input:checked+i{background:var(--ac);box-shadow:0 0 12px color-mix(in srgb,var(--ac) 55%,transparent)}
.nx-sw input:checked+i::after{left:23px}
.nx-sw input:focus-visible+i{outline:2px solid var(--ac);outline-offset:2px}
.nx-tl{direction:ltr;margin:4px 0 2px}
.nx-bar{position:relative;height:46px;border-radius:12px;background:rgba(128,128,128,.14);border:1px solid var(--ln);overflow:hidden}
.nx-win{position:absolute;top:0;bottom:0;background:linear-gradient(180deg,color-mix(in srgb,var(--ac) 30%,transparent),color-mix(in srgb,var(--ac) 12%,transparent))}
.nx-dot{position:absolute;bottom:7px;width:8px;height:8px;margin-left:-4px;border-radius:50%;background:var(--ac);box-shadow:0 0 8px var(--ac)}
.nx-mk{position:absolute;top:3px;width:22px;margin-left:-11px;text-align:center;font-size:.95rem;line-height:1}
.nx-ax{display:flex;justify-content:space-between;font:600 .66rem ui-monospace,Menlo,Consolas,monospace;opacity:.55;margin-top:5px}
.nx-tm{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}
.nx-tm label{display:block;padding:9px 10px;border-radius:14px;border:1px solid var(--ln);background:rgba(0,0,0,.1);font-size:.76rem;opacity:1;margin:0}
.nx-tm label span{display:block;opacity:.75;margin-bottom:4px}
.nx-tm input,.nx-sel select{font:700 1.05rem ui-monospace,Menlo,Consolas,monospace!important;background:transparent!important;border:0!important;color:var(--ac)!important;padding:0!important;width:100%;direction:ltr;text-align:start;outline:0}
.nx-sel{display:flex;align-items:center;gap:10px;padding:9px 0}
.nx-sel>span{flex:1;font-size:.9rem}
.nx-sel select{width:auto;padding:6px 10px!important;border:1px solid var(--ln)!important;border-radius:10px!important;text-align:center}
.nx-ch{display:flex;gap:6px}.nx-ch button{flex:1;padding:8px 0;border-radius:10px;border:1px solid var(--ln);background:transparent;color:inherit;font:700 .85rem ui-monospace,Menlo,monospace}
.nx-ch button.on{border-color:var(--ac);color:var(--ac);background:color-mix(in srgb,var(--ac) 15%,transparent)}
.nx-ai{margin:12px 14px 0;padding:12px 14px;border-radius:16px;border:1px dashed color-mix(in srgb,var(--ac) 55%,transparent);background:color-mix(in srgb,var(--ac) 8%,transparent);font-size:.84rem;line-height:1.7}
.nx-ai b{color:var(--ac)}
.nx-act{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding:14px}
.nx-act button{padding:12px 6px;border-radius:14px;border:1px solid var(--ln);background:rgba(0,0,0,.12);color:inherit;font:inherit;font-size:.8rem;line-height:1.4}
.nx-act button b{display:block;font-size:1.2rem}
.nx-act button.pri{background:var(--ac);color:#fff;border-color:transparent;box-shadow:0 0 16px color-mix(in srgb,var(--ac) 50%,transparent)}
`;
document.head.appendChild(st);

const esc=x=>String(x==null?'':x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tm=v=>{const m=/^(\d{1,2}):(\d{2})/.exec(v||'');return m?(+m[1]*60+ +m[2]):null};
const fm=n=>{n=((Math.round(n)%1440)+1440)%1440;return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')};
const PRE=[
 ['mute','🔕','صامت',{vn:0,mb:'',dr:'',ev:''}],
 ['calm','🌙','هادئ',{vn:3,vs:'09:00',ve:'20:00',mb:'07:30',dr:'21:30',ev:''}],
 ['bal','⚖️','متوازن',{vn:6,vs:'08:00',ve:'22:00',mb:'07:00',dr:'21:30',ev:'19:00'}],
 ['pro','🚀','مكثّف',{vn:12,vs:'07:00',ve:'23:00',mb:'06:30',dr:'22:00',ev:'18:00'}]
];
const same=(s,p)=>Object.keys(p).every(k=>String(s[k]==null?(k==='vn'?0:''):s[k])===String(p[k]));
window.hmNxPre=id=>{const p=PRE.find(x=>x[0]===id);if(!p)return;S.set=S.set||{};Object.assign(S.set,p[3]);if(id!=='mute'){S.set.ntf=true}try{save()}catch(x){}window.hmNtfSet('vn',p[3].vn)};

function ui(){
 const s=S.set||{},ck=(k,d)=>s[k]===undefined?d:s[k]!==false;
 const vn=+s.vn||0,vs=tm(s.vs||'08:00'),ve=tm(s.ve||'22:00'),mb=tm(s.mb),dr=tm(s.dr),ev=tm(s.ev);
 /* الحالة */
 let pm='na';try{if(typeof Notification!=='undefined'&&Notification.permission)pm=Notification.permission}catch(x){}
 const nativeApp=!!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform());
 const pill=pm==='granted'?['nx-ok','مفعّلة']:pm==='denied'?['nx-off','محظورة']:nativeApp?['nx-na','تحقق من السماح']:pm==='default'?['nx-off','بانتظار السماح']:['nx-na','غير معروف'];
 /* الأوقات المتوقعة */
 const ev_=[];
 if(mb!=null)ev_.push([mb,'☀️','ملخص الصباح']);
 if(dr!=null)ev_.push([dr,'📝','تذكير المراجعة']);
 if(ev!=null)ev_.push([ev,'⏳','تنبيه المساء']);
 const dist=[];
 if(vn>0&&vs!=null&&ve!=null){let e2=ve<=vs?ve+1440:ve;for(let i=0;i<vn;i++){dist.push(vn===1?(vs+e2)/2:vs+i*(e2-vs)/(vn-1))}}
 const now=new Date(),nm=now.getHours()*60+now.getMinutes();
 const all=ev_.map(x=>[x[0],x[1]+' '+x[2],0]).concat(dist.map(d=>[((d%1440)+1440)%1440,'🎲 إشعار متنوع',1]));
 all.sort((a,b)=>a[0]-b[0]);
 const nx=ntfOn()&&all.length?(all.find(x=>x[0]>nm)||all[0]):null;
 function ntfOn(){return ck('ntf',true)||vn>0}
 const total=ev_.length+vn;
 /* شريط الـ24 ساعة */
 const P=v=>(v/1440*100).toFixed(2)+'%';
 let win='';
 if(vn>0&&vs!=null&&ve!=null){if(ve>vs)win=`<span class="nx-win" style="left:${P(vs)};width:${((ve-vs)/1440*100).toFixed(2)}%"></span>`;else win=`<span class="nx-win" style="left:${P(vs)};width:${((1440-vs)/1440*100).toFixed(2)}%"></span><span class="nx-win" style="left:0;width:${P(ve)}"></span>`}
 const dots=dist.map(d=>`<span class="nx-dot" style="left:${P(((d%1440)+1440)%1440)}"></span>`).join('');
 const mks=ev_.map(x=>`<span class="nx-mk" style="left:${P(x[0])}">${x[1]}</span>`).join('');
 /* نصيحة ذكية */
 const tips=[];
 if(pm==='denied')tips.push('الإشعارات <b>محظورة</b> من إعدادات الجهاز — فعّلها عشان التذكيرات توصلك والتطبيق مقفول.');
 else if(pm==='default')tips.push('لسه ماسمحتش بالإشعارات — دوس «السماح» تحت.');
 if(total===0&&!ck('ntf',true))tips.push('كل الإشعارات متوقفة حاليًا. اختر نمطًا جاهزًا من فوق لو عايز تبدأ بسرعة.');
 if(total>10)tips.push(`عدد الإشعارات اليومي <b>${total}</b> — كتير؛ غالبًا 4 إلى 6 كفاية من غير إزعاج.`);
 if(vn>0&&vs!=null&&ve!=null){const w=(ve>vs?ve-vs:ve+1440-vs);if(w/Math.max(vn-1,1)<45&&vn>1)tips.push('الإشعارات المتنوعة متقاربة جدًا (أقل من 45 دقيقة بين كل واحد) — وسّع النافذة أو قلّل العدد.')}
 if(ev_.length&&ev!=null&&dr!=null&&Math.abs(ev-dr)<30)tips.push('تنبيه المساء وتذكير المراجعة قريبين من بعض — باعد بينهم شوية.');
 if(!tips.length)tips.push('إعدادك <b>متوازن</b> ✅ — الإشعارات موزّعة بشكل مريح على يومك.');
 const sw=(t,d,ch,fn)=>`<label class="nx-sw"><span class="tx"><b>${t}</b><small>${d}</small></span><input type="checkbox" ${ch?'checked':''} data-hm-change="${fn}"><i></i></label>`;
 const nsz=+s.nsz||10;
 return `<h2>🔔 الإشعارات</h2><div class="card nx">
<div class="nx-hd"><div class="nx-orb">🔔</div><div><b>مركز التحكم بالإشعارات</b><small>ذكية · تفاعلية · بتوصلك والتطبيق مقفول</small></div><span class="nx-pill ${pill[0]}">${pill[1]}</span></div>
${nx?`<div class="nx-next"><div class="nx-clk">${fm(nx[0])}</div><span><b>الإشعار القادم</b><br>${nx[1]}${nx[2]?' <small style="opacity:.6">(تقريبًا)</small>':''}</span></div>`:''}
<div class="nx-sec"><div class="nx-t">⚡ أنماط جاهزة</div><div class="nx-pre">${PRE.map(p=>`<button class="${same(s,p[3])?'on':''}" data-hm-click="hmNxPre('${p[0]}')"><b>${p[1]}</b>${p[2]}</button>`).join('')}</div></div>
<div class="nx-sec"><div class="nx-t">🎛 التحكم الأساسي</div>
${sw('التذكيرات داخل التطبيق','تنبيه وقت العادة والتطبيق مفتوح',s.rem!==false,"sset('rem',this.checked)")}
${sw('إشعارات العادات بأزرار','✅ تم · ❌ لم أنفذ · ⏰ تأجيل من الإشعار نفسه',ck('ntf',true),"hmNtfSet('ntf',this.checked)")}
${sw('بطاقة شاشة القفل','تقدّم يومك + زر «تم» ثابت',ck('lkc',true),"hmNtfSet('lkc',this.checked)")}
${sw('قائمة العادات في الإشعارات','✅ تم · ❌ لم أنفذ بجانب كل عادة معلّقة',ck('ckl',true),"hmNtfSet('ckl',this.checked)")}
${sw('صوت التنبيه','نغمة عند وصول التذكير',s.snd!==false,"sset('snd',this.checked)")}
${sw('أصوات الإنجاز','صوت للنجاح وعدم التنفيذ',s.fx!==false,"sset('fx',this.checked)")}
<div class="nx-sel"><span>⏱ مدة التأجيل</span><div class="nx-ch" style="flex:none;min-width:200px">${[5,10,15,30,60].map(m=>`<button class="${nsz===m?'on':''}" data-hm-click="hmNtfSet('nsz',${m})">${m}</button>`).join('')}</div></div>
</div>
<div class="nx-sec"><div class="nx-t">🧠 التنبيهات الذكية اليومية</div>
<div class="nx-tm">
<label><span>☀️ ملخص الصباح</span><input type="time" value="${esc(s.mb||'')}" data-hm-change="hmNtfSet('mb',this.value)"></label>
<label><span>📝 تذكير المراجعة</span><input type="time" value="${esc(s.dr||'')}" data-hm-change="hmNtfSet('dr',this.value)"></label>
<label style="grid-column:1/-1"><span>⏳ تنبيه المساء (لو بقيت عادات)</span><input type="time" value="${esc(s.ev||'')}" data-hm-change="hmNtfSet('ev',this.value)"></label>
</div><div style="font-size:.74rem;opacity:.6;margin-top:6px">اترك الوقت فارغًا لإيقاف التنبيه.</div></div>
<div class="nx-sec"><div class="nx-t">🎲 إشعارات متنوعة (تحفيز · تقدّم · سلاسل · نصائح)</div>
<div class="nx-sel"><span>العدد كل 24 ساعة</span><select data-hm-change="hmNtfSet('vn',+this.value)">${[0,1,2,3,4,5,6,8,10,12,16,20,24].map(m=>`<option value="${m}" ${vn===m?'selected':''}>${m?m:'متوقف'}</option>`).join('')}</select></div>
<div class="nx-tm" style="margin-top:2px"><label><span>تبدأ من</span><input type="time" value="${esc(s.vs||'08:00')}" data-hm-change="hmNtfSet('vs',this.value)"></label><label><span>وتنتهي عند</span><input type="time" value="${esc(s.ve||'22:00')}" data-hm-change="hmNtfSet('ve',this.value)"></label></div>
<div class="nx-t" style="margin-top:14px">🗓 خريطة يومك</div>
<div class="nx-tl"><div class="nx-bar">${win}${dots}${mks}</div><div class="nx-ax"><span>00</span><span>06</span><span>12</span><span>18</span><span>24</span></div></div>
<div style="font-size:.74rem;opacity:.6;margin-top:6px">الشريط الملوّن = نافذة الإشعارات المتنوعة، والنقاط = توزيعها بالتساوي، والرموز = تنبيهاتك الذكية. المحتوى بيتغير حسب عاداتك وسلاسلك وما بيتكررش في نفس اليوم.</div></div>
<div class="nx-ai">🧠 <b>تحليل ذكي</b> — ≈ <b style="font-family:ui-monospace,monospace">${total}</b> إشعار يوميًا (غير تذكيرات العادات).<br>${tips.join('<br>')}</div>
<div class="nx-act"><button class="pri" data-hm-click="hmNtfPerm()"><b>✅</b>السماح</button><button data-hm-click="hmNtfTest()"><b>🧪</b>جرّب إشعارًا</button><button data-hm-click="hmNtfExact()"><b>⏰</b>منبّه دقيق</button></div>
<div style="padding:0 14px 14px"><button style="width:100%" data-hm-click="beep();toast('🔔 تجربة التنبيه')">🔊 جرّب صوت التنبيه</button><div class="mut" style="margin-top:8px;font-size:.76rem">حدّد وقت التذكير لكل عادة من شاشة تعديلها. إشعارات المتصفح في الموقع تحتاج السماح من «السماح»، وفي تطبيق الأندرويد تعمل والتطبيق مقفول.</div></div>
</div>`}

const _v=vSet;
vSet=function(){let h=_v.apply(this,arguments);try{
 const a=h.indexOf('<h2>🔔 الإشعارات التفاعلية</h2>'),a2=h.indexOf('<h2>التذكيرات</h2>'),b=h.indexOf('<h2>البيانات</h2>');
 const st0=a>=0?a:a2;
 if(st0>=0&&b>st0)h=h.slice(0,st0)+ui()+h.slice(b);
}catch(x){console.error('hm-nx',x)}return h};
}catch(x){console.error('hm-nx',x)}})();
