
(function(){
const P=()=>((S.set=S.set||{}).pm=S.set.pm||{});
const hash=str=>{let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0)};
const salt=()=>{const p=P();if(!p.salt){p.salt=String(Math.random()).slice(2);save()}return p.salt};
const rnd=d=>'hsl('+(hash(salt()+d)%360)+',68%,52%)';
window.pmDayColor=d=>{const p=P(),m=p.dhMode||'auto';if(m==='fixed'&&p.dhColor)return p.dhColor;if(m==='random')return rnd(d);return 'hsl('+Math.round((Math.floor(new Date(d+'T12:00').getTime()/864e5)*137.508)%360)+',68%,52%)'};
function applyPM(){const p=P(),r=document.documentElement,m=p.accMode||'theme';
 if(m!=='theme'){const c=m==='fixed'?(p.accColor||'#0e7c7b'):rnd('ui'+T);r.style.setProperty('--ac',c);r.style.setProperty('--a1',c);r.style.setProperty('--a2',`color-mix(in srgb,${c} 70%,#3a4db0)`);r.style.setProperty('--a3',`color-mix(in srgb,${c} 55%,#8a56c9)`)}
 let s=document.getElementById('pm-css');if(!s){s=document.createElement('style');s.id='pm-css';document.head.appendChild(s)}
 const rad=p.rad==null?null:+p.rad;
 s.textContent=(rad!=null?`.card,.dh{border-radius:${rad}px!important}.dh-tile{border-radius:${Math.round(rad*.7)}px!important}`:'')+(p.hj===0?'.dh-h{display:none!important}':'')+(p.gr===0?'.dh-g{display:none!important}':'')+(p.ring===0?'.dy i{display:none!important}':'')}
const _at=window.applyTheme;window.applyTheme=function(){_at.apply(this,arguments);applyPM()};
window.pmSet=(k,v)=>{const p=P();p[k]=v;save();applyTheme();render()};
window.pmReroll=()=>{P().salt=String(Math.random()).slice(2);save();applyTheme();render()};
window.vSetP=function(){const p=P(),seg=(k,o,c)=>`<div class="seg" style="grid-template-columns:repeat(${o.length},1fr);margin:4px 0">${o.map(([v,n])=>`<button class="${String(c)===String(v)?'on':''}" data-hm-click="pmSet('${k}',${typeof v==='number'?v:`'${v}'`})">${n}</button>`).join('')}</div>`;
 const am=p.accMode||'theme',dm=p.dhMode||'auto';
 return `<div class="card"><h3>🎨 تخصيص الواجهة</h3>
 <label>لون الواجهة</label>${seg('accMode',[['theme','حسب التصميم'],['fixed','لون محدد'],['random','عشوائي يوميًا']],am)}
 ${am==='fixed'?`<div class="pmrow"><input type="color" value="${p.accColor||'#0e7c7b'}" data-hm-change="pmSet('accColor',this.value)" aria-label="لون الواجهة"></div>`:''}
 ${am==='random'?`<div class="pmrow"><button data-hm-click="pmReroll()">🎲 غيّر الآن</button><span class="mut">لون جديد كل يوم</span></div>`:''}
 <label>استدارة الأركان</label><div class="pmrow"><input type="range" min="4" max="34" value="${p.rad==null?18:p.rad}" data-hm-change="pmSet('rad',+this.value)"></div>
 <label>إظهار في الواجهة</label>
 ${seg('ring',[[1,'نسبة الأيام في الشريط'],[0,'إخفاء']],p.ring===0?0:1)}
 </div>
 <div class="card"><h3>📅 شريط التاريخ</h3>
 <label>لون الشريط</label>${seg('dhMode',[['auto','تلقائي'],['fixed','لون محدد'],['random','عشوائي يوميًا']],dm)}
 ${dm==='fixed'?`<div class="pmrow"><input type="color" value="${p.dhColor||'#14b8a6'}" data-hm-change="pmSet('dhColor',this.value)" aria-label="لون شريط التاريخ"></div>`:''}
 ${dm==='random'?`<div class="pmrow"><button data-hm-click="pmReroll()">🎲 غيّر الآن</button><span class="mut">لون مختلف لكل يوم</span></div>`:''}
 <label>التاريخ الهجري</label>${seg('hj',[[1,'إظهار'],[0,'إخفاء']],p.hj===0?0:1)}
 <label>التحية</label>${seg('gr',[[1,'إظهار'],[0,'إخفاء']],p.gr===0?0:1)}
 </div>
 <div class="card"><h3>📈 درجة العادة والهوية</h3><div class="mut">كل تنفيذ +1.5، وكل يوم لا تُنفَّذ فيه العادة −0.5، وتتحدث الأرقام فورًا مع كل تسجيل — حتى لو سجّلت في يوم سابق أو قادم (تُحتسب في العادة والهوية فورًا، وإن سبق اليوم تاريخ إنشاء العادة يُرجَع تاريخ بدايتها لهذا اليوم تلقائيًا).</div>
 ${seg('liveDec',[[0,'بعد انتهاء اليوم (الافتراضي: التنفيذ = +1.5 بالضبط)'],[1,'خصم اليوم الحالي فورًا']],(S.set&&S.set.liveDec===true)?1:0).replace(/pmSet\('liveDec',(\d)\)/g,(m,v)=>`sset('liveDec',${v==='1'?'true':'false'})`)}</div>
 <div class="card"><h3>🎯 نقاط اليوم</h3><div class="mut">اختر طريقة حساب رقم نقاط اليوم والشريط والنسبة. «يبدأ بالحد الأقصى»: اليوم يبدأ كاملًا وكل عادة تفوتك أو تنفّذها بنسخة أدنى تنقص منه، وما لم تسجّله اليوم يظل محفوظًا حتى ينتهي اليوم.</div>
 ${seg('dayMode',[['up','يبدأ من 0 ويزيد'],['down','يبدأ بالحد الأقصى وينقص']],(S.set&&S.set.dayMode)||'up').replace(/pmSet\('dayMode','(\w+)'\)/g,(m,v)=>`sset('dayMode','${v}')`)}</div>`};
var __hAt=0;document.addEventListener('visibilitychange',()=>{try{if(document.hidden)__hAt=Date.now();else if(Date.now()-__hAt>300000)render()}catch(x){}});
applyPM();__hmRq();
})();
