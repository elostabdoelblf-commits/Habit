
/* ===== استوديو التخصيص 2: مظهر رقمي ذكي + تحكم كامل في فكرة اليوم ===== */
(function(){try{
const Z=()=>((S.set=S.set||{}).cz=S.set.cz||{}),X=()=>(Z().ix=Z().ix||{}),sv=()=>{try{save()}catch(x){}},
esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),
TD=()=>new Date().toISOString().slice(0,10),DT=()=>typeof date!=='undefined'?date:TD(),
hs=s=>{let h=0;for(const c of String(s))h=(h*31+c.charCodeAt(0))|0;return Math.abs(h)},SEED=Math.floor(Math.random()*1e6),
GR={ayah:'ayah',hadith:'hadith',saying:'saying',quote:'saying'},GN={ayah:'📖 آيات',hadith:'🕌 أحاديث',saying:'💬 حِكم وأقوال',mine:'✍️ أفكاري'},
ST={'':'كل الحالات',start:'ابدأ',steady:'ثبات',recover:'استعادة',push:'اندفاع',rest:'راحة'},
FT=[['الافتراضي',''],['Amiri (كلاسيكي)','Amiri,serif'],['Cairo','Cairo,sans-serif'],['Tajawal','Tajawal,sans-serif'],['Georgia','Georgia,serif'],['النظام','system-ui']];
const all=()=>{const a=((window.__td&&__td.IDEAS)||[]).map((it,i)=>({id:'b'+i,g:GR[it[0]]||'saying',it}));(X().cu||[]).forEach(c=>a.push({id:'c'+c.id,g:'mine',it:[c.t||'saying',c.x,c.s||'فكرتي',c.m||'',c.st?[c.st]:[]]}));return a};
/* ---- محرك الاختيار ---- */
window.__ideaX=(b,L,top)=>{const o=X(),off=o.off||{};let p=all().filter(x=>!off[x.g]);if(!p.length)return b;
if(o.pin){const f=p.find(x=>x.id===o.pin)||all().find(x=>x.id===o.pin);if(f)return fin(b,f,top,o)}
const io=S.io||0,dn=Math.floor((new Date(DT()+'T12:00')-new Date(new Date(DT()+'T12:00').getFullYear(),0,0,12))/864e5),sd=o.rot==='open'?SEED:0,m=o.mode||'smart';let f;
if(o.fav&&(o.favs||[]).length){const q=p.filter(x=>o.favs.includes(x.id));if(q.length)p=q}
if(m==='smart'){const q=p.filter(x=>!x.it[4]||!x.it[4].length||x.it[4].includes(b.k));const r=q.length?q:p;f=r[(dn+b.k.length+io+sd)%r.length]}
else if(m==='seq')f=p[(dn+io+sd)%p.length];else f=p[hs(DT()+'|'+io+'|'+sd)%p.length];
return fin(b,f,top,o)};
function fin(b,f,top,o){let ap=b.apply;if(o.tpl){let sk='';try{sk=__td.heavy().ds}catch(x){}ap=o.tpl.replace(/\{(?:عادة|habit|h\u00e1bito|habitude|abitudine|gewohnheit|\u4e60\u60ef)\}/gi,top?'«'+top+'»':'أول عادة في قائمتك').replace(/\{(?:سلسلة|streak|racha|serie|série)\}/gi,sk)}return{it:f.it,apply:ap,k:b.k,id:f.id}}
window.__ideaBtns=I=>{const o=X(),fv=(o.favs||[]).includes(I.id),pn=o.pin===I.id;return'<div class="ixA"><button data-hm-click="ix.go(-1)" aria-label="السابقة">⏮</button><button data-hm-click="ix.go(1)">🔄 أخرى</button><button data-hm-click="ix.fav(\''+I.id+'\')">'+(fv?'⭐':'☆')+'</button><button data-hm-click="ix.pin(\''+I.id+'\')">'+(pn?'📌 مثبّتة':'📍 ثبّت')+'</button><button data-hm-click="ix.cfg()">⚙️</button></div>'};
/* ---- أوامر ---- */
const rr=()=>{try{render()}catch(x){}},pn=()=>{if(window.czP)czP()};
window.ix={
s:(k,v,rb,r)=>{const o=X();if(v===''||v==null||v===false)delete o[k];else o[k]=v;sv();fx();if(r)rr();if(rb)pn()},
off:g=>{const o=X();(o.off=o.off||{})[g]=!o.off[g];if(!o.off[g])delete o.off[g];sv();rr();pn()},
go:d=>{S.io=(S.io||0)+d;delete X().pin;sv();rr()},
fav:id=>{const o=X(),a=(o.favs=o.favs||[]),i=a.indexOf(id);i<0?a.push(id):a.splice(i,1);sv();rr();if(typeof toast==='function')toast(i<0?'⭐ اتضافت للمفضلة':'اتشالت من المفضلة')},
pin:id=>{const o=X();o.pin=o.pin===id?'':id;if(!o.pin)delete o.pin;sv();rr();pn()},
cfg:()=>{if(typeof czOpen==='function')czOpen();setTimeout(()=>{const d=document.querySelector('#czP details[data-i="11"]');if(d){d.open=true;d.scrollIntoView()}},60)},
add:()=>{const g=i=>document.getElementById(i).value.trim(),x=g('ixX');if(!x){if(typeof toast==='function')toast('⚠️ اكتب نص الفكرة');return}
const o=X();(o.cu=o.cu||[]).push({id:Date.now().toString(36),t:g('ixT'),x,s:g('ixS'),m:g('ixM'),st:g('ixG')});sv();rr();pn()},
del:i=>{const o=X(),c=o.cu[i];if(!c)return;if(o.pin==='c'+c.id)delete o.pin;o.favs=(o.favs||[]).filter(x=>x!=='c'+c.id);o.cu.splice(i,1);sv();rr();pn()},
lib:q=>{const o=X(),el=document.getElementById('ixL');if(!el)return;q=(q||'').trim();const r=all().filter(x=>!q||(x.it[1]+x.it[2]+x.it[3]).includes(q)).slice(0,30);
el.innerHTML=r.map(x=>'<div class="ixI"><div><b>'+esc(x.it[1])+'</b><small>'+esc(x.it[2])+'</small></div><span><button data-hm-click="ix.fav(\''+x.id+'\');hmIxLib()">'+((o.favs||[]).includes(x.id)?'⭐':'☆')+'</button><button data-hm-click="ix.pin(\''+x.id+'\')">'+(o.pin===x.id?'📌':'📍')+'</button></span></div>').join('')||'<div class="mut">مفيش نتائج</div>'},
rst:()=>{if(!confirm('رجّع إعدادات فكرة اليوم للأصل؟ (أفكارك الخاصة هتتحفظ)'))return;const o=X(),cu=o.cu,fv=o.favs;Z().ix={};if(cu)Z().ix.cu=cu;if(fv)Z().ix.favs=fv;sv();fx();rr();pn()}};
/* ---- مظهر رقمي ذكي ---- */
const h2=(h,s,l)=>{l/=100;const a=s*Math.min(l,1-l)/100,f=n=>{const k=(n+h/30)%12,c=l-a*Math.max(Math.min(k-3,9-k,1),-1);return Math.round(255*c).toString(16).padStart(2,'0')};return'#'+f(0)+f(8)+f(4)},
rgb=hx=>{const n=parseInt(hx.slice(1),16);return[n>>16,n>>8&255,n&255]},hsl=hx=>{let[r,g,b]=rgb(hx).map(v=>v/255);const M=Math.max(r,g,b),m=Math.min(r,g,b),d=M-m,l=(M+m)/2;let h=0,s=0;if(d){s=d/(1-Math.abs(2*l-1));h=M===r?((g-b)/d)%6:M===g?(b-r)/d+2:(r-g)/d+4;h=(h*60+360)%360}return[h,s*100,l*100]},
lum=hx=>{const[r,g,b]=rgb(hx).map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*r+.7152*g+.0722*b};
const PX=[['🧊 زجاجي','#38bdf8','#818cf8','#22d3ee','#0b1220','#111a2e','#e6f0ff','dark'],['🌅 غروب','#fb7185','#f59e0b','#c084fc','#1a0f1f','#271629','#ffeef2','dark'],['🍃 نعناع','#10b981','#06b6d4','#84cc16','#f0fdf4','#ffffff','#052e16','light'],['🖥️ تيرمنال','#22ff88','#00d0ff','#ffd400','#030803','#08130a','#b6ffc9','dark'],['🌊 محيط','#0ea5e9','#6366f1','#14b8a6','#eff8ff','#ffffff','#0c2340','light'],['🍇 عنب','#a855f7','#ec4899','#6366f1','#140a22','#1e1033','#f3e8ff','dark']];
window.cz2={
pal:()=>{const z=Z(),b=z.c1||'#6366f1',[h,s,l]=hsl(/^#[0-9a-f]{6}$/i.test(b)?b:'#6366f1');Object.assign(z,{c2:h2((h+35)%360,s,l),c3:h2((h+325)%360,s,l)});sv();applyTheme();pn()},
rnd:()=>{const z=Z(),h=Math.random()*360;Object.assign(z,{c1:h2(h,75,58),c2:h2((h+40)%360,70,55),c3:h2((h+320)%360,70,60)});sv();applyTheme();pn()},
ink:()=>{const z=Z(),bg=z.bg||'#ffffff';if(!/^#[0-9a-f]{6}$/i.test(bg))return;z.ink=lum(bg)>.4?'#111111':'#f5f5f5';sv();applyTheme();pn()},
pre:i=>{const p=PX[i],z=Z();Object.assign(z,{c1:p[1],c2:p[2],c3:p[3],bg:p[4],card:p[5],ink:p[6]});S.set.mode=p[7];sv();applyTheme();pn()},
au:v=>{if(v)Z().auto=v;else delete Z().auto;sv();au();pn()}};
function au(){const a=Z().auto;if(!a)return;const m=a==='sys'?(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'):((h=>h>=6&&h<18)(new Date().getHours())?'light':'dark');if(S.set.mode!==m){S.set.mode=m;sv();applyTheme()}}
function fx(){const z=Z(),o=X(),f=z.fx||{};let c='',bi=[];
if(f.glass)c+='.card,.hm-box{backdrop-filter:blur(14px) saturate(150%);-webkit-backdrop-filter:blur(14px) saturate(150%);background:color-mix(in srgb,var(--card) 68%,transparent)!important;border:1px solid color-mix(in srgb,var(--ac) 28%,transparent)!important}';
if(f.glow)c+='.card,.hm-box{box-shadow:0 0 20px color-mix(in srgb,var(--ac) 32%,transparent)!important}';
if(f.grid)bi.push('radial-gradient(color-mix(in srgb,var(--ink) 16%,transparent) 1px,transparent 1px) 0 0/22px 22px');
if(f.grad)bi.push('linear-gradient(160deg,var(--bg),color-mix(in srgb,var(--a2) 20%,var(--bg)))');
if(bi.length)c+='body{background:'+bi.join(',')+',var(--bg)!important;background-attachment:fixed!important}';
if(z.fw)c+='body{font-weight:'+z.fw+'}';if(z.lh)c+='body{line-height:'+z.lh+'}';
if(o.on===false)c+='#td-idea{display:none!important}';
if(o.hs)c+='#td-idea .td-src{display:none!important}';if(o.hm)c+='#td-idea .hm-sub{display:none!important}';if(o.ha)c+='#td-idea .td-ap{display:none!important}';
if(o.fz)c+='#td-idea .td-tx{font-size:'+o.fz+'px!important;line-height:1.8!important}';
if(o.ft)c+='#td-idea .td-tx{font-family:'+o.ft+'!important}';
if(o.al)c+='#td-idea .hm-box{text-align:'+o.al+'!important}#td-idea .td-tx{text-align:'+o.al+'!important}';
if(o.cl)c+='#td-idea .hm-box{border:1.5px solid '+o.cl+'!important}#td-idea .td-src{color:'+o.cl+'!important}';
const sy=o.sty;if(sy==='glass')c+='#td-idea .hm-box{backdrop-filter:blur(14px);background:color-mix(in srgb,var(--card) 60%,transparent)!important}';
if(sy==='glow')c+='#td-idea .hm-box{box-shadow:0 0 22px color-mix(in srgb,'+(o.cl||'var(--ac)')+' 45%,transparent)!important}';
if(sy==='grad')c+='#td-idea .hm-box{background:linear-gradient(135deg,color-mix(in srgb,var(--a1) 22%,var(--card)),color-mix(in srgb,var(--a2) 22%,var(--card)))!important}';
if(sy==='plain')c+='#td-idea .hm-box{background:transparent!important;border:0!important;box-shadow:none!important}';
let st=document.getElementById('czFx');if(!st){st=document.createElement('style');st.id='czFx';document.head.appendChild(st)}st.textContent=c}
const _a=applyTheme;applyTheme=function(){const r=_a.apply(this,arguments);try{fx()}catch(e){}return r};
/* ---- واجهة الأقسام ---- */
const tg=(l,get,on)=>'<label class="czR"><span>'+l+'</span><input type="checkbox" style="width:auto" '+(get?'checked':'')+' data-hm-change="'+on+'"></label>',
sl=(l,k,op,cur,r)=>'<label class="czR"><span>'+l+'</span><select style="width:auto" data-hm-change="ix.s(\''+k+'\',this.value,0,'+(r?1:0)+')">'+op.map(x=>'<option value="'+esc(x[1])+'"'+((cur||'')===x[1]?' selected':'')+'>'+x[0]+'</option>').join('')+'</select></label>',
fxT=(l,k)=>tg(l,(Z().fx||{})[k],'cz2.fx(\''+k+'\',this.checked)'),
rg=(l,k,mn,mx,st,v,fn)=>'<div class="czR"><span>'+l+'</span><input type="range" min="'+mn+'" max="'+mx+'" step="'+st+'" value="'+v+'" data-hm-input="'+fn+'(\''+k+'\',+this.value);hmNextVal(this)"><b>'+v+'</b></div>';
cz2.fx=(k,v)=>{const z=Z(),f=(z.fx=z.fx||{});if(v)f[k]=1;else delete f[k];sv();fx()};
cz2.n=(k,v)=>{Z()[k]=v;sv();fx()};
window.__czX=o=>{const z=Z(),x=X(),off=x.off||{},m=x.mode||'smart',fx_=z.fx||{};
const s1=o(10,'✨ مظهر رقمي ذكي','<div class="mut">باليتات جاهزة + توليد ألوان ذكي + وضع تلقائي</div><div class="czG">'+PX.map((p,i)=>'<button class="czPs" style="background:'+p[4]+';color:'+p[6]+';border-color:'+p[1]+'" data-hm-click="cz2.pre('+i+')">'+p[0]+'</button>').join('')+'</div><div class="czR"><button class="czB2" data-hm-click="cz2.pal()">🪄 ولّد باليت من اللون الأساسي</button><button class="czB2" data-hm-click="cz2.rnd()">🎲 عشوائي</button></div><button class="czB2" data-hm-click="cz2.ink()">👁️ لون نص تلقائي (تباين مناسب للخلفية)</button>'+
sl0('🌗 الوضع التلقائي',[['يدوي',''],['حسب النظام','sys'],['حسب الوقت (نهار/ليل)','time']],z.auto)+
fxT('🧊 زجاجي (Glassmorphism)','glass')+fxT('💡 توهّج نيون','glow')+fxT('🌈 خلفية متدرجة','grad')+fxT('▦ خلفية شبكة نقطية','grid')+
rg('سُمك الخط','fw',300,800,100,z.fw||400,'cz2.n')+rg('تباعد الأسطر','lh',1.2,2.2,.1,z.lh||1.5,'cz2.n')+'<div class="mut">الألوان الأساسية وباقي الخط والشكل في الأقسام اللي فوق.</div>');
const s2=o(11,'💡 فكرة اليوم — التحكم الكامل','<div class="mut">أنت اللي بتقرر إيه يظهر وإزاي ومتى.</div>'+tg('إظهار فكرة اليوم',x.on!==false,'ix.s(\'on\',this.checked?\'\':false,0,1)')+
'<div class="czR"><span>المصادر</span></div><div class="czG">'+Object.keys(GN).map(g=>'<button class="czPs" style="border-color:'+(off[g]?'#8884':'var(--ac)')+';opacity:'+(off[g]?.5:1)+'" data-hm-click="ix.off(\''+g+'\')">'+(off[g]?'⬜ ':'✅ ')+GN[g]+'</button>').join('')+'</div>'+
sl('طريقة الاختيار','mode',[['🧠 ذكي (حسب حالتك اليوم)','smart'],['🎲 عشوائي','rnd'],['🔢 تسلسلي','seq']],m,1)+sl('بتتغيّر','rot',[['كل يوم',''],['كل مرة أفتح التطبيق','open']],x.rot,1)+
tg('من مفضلتي ⭐ بس',x.fav,'ix.s(\'fav\',this.checked,0,1)')+(x.pin?'<div class="czR"><span>📌 فيه فكرة مثبّتة</span><button class="czB2" data-hm-click="ix.pin(\''+x.pin+'\')">إلغاء التثبيت</button></div>':'')+
'<div class="czR"><span>قالب «تطبيق اليوم»</span></div><textarea rows="2" placeholder="مثال: ابدأ بـ{عادة} الآن — سلسلتك {سلسلة} يوم" data-hm-input="ix.s(\'tpl\',this.value,0,1)">'+esc(x.tpl||'')+'</textarea><div class="mut">{عادة} و{سلسلة} بيتبدلوا تلقائي. سيبه فاضي للنص الذكي الأصلي.</div>'+
'<button class="czB2" data-hm-click="ix.rst()">↩ رجّع إعدادات الفكرة للأصل</button>');
const s3=o(12,'🎨 شكل فكرة اليوم','<div class="czR"><span>الأجزاء الظاهرة</span></div>'+tg('المصدر',!x.hs,'ix.s(\'hs\',!this.checked)')+tg('المعنى',!x.hm,'ix.s(\'hm\',!this.checked)')+tg('«تطبيق اليوم»',!x.ha,'ix.s(\'ha\',!this.checked)')+
rg('حجم النص','fz',12,34,1,x.fz||18,'ix.s')+sl('المحاذاة','al',[['تلقائي',''],['يمين','right'],['وسط','center'],['شمال','left']],x.al)+sl('الخط','ft',FT,x.ft)+sl('النمط','sty',[['الافتراضي',''],['🧊 زجاجي','glass'],['💡 متوهج','glow'],['🌈 متدرج','grad'],['⬜ بسيط','plain']],x.sty)+
'<div class="czR"><span>لون الإطار والمصدر</span><span style="display:flex;gap:6px"><input type="color" value="'+(x.cl||'#10b981')+'" data-hm-input="ix.s(\'cl\',this.value)"><button class="czB2" data-hm-click="ix.s(\'cl\',\'\',1)">✕</button></span></div>');
const cu=(x.cu||[]).map((c,i)=>'<div class="ixI"><div><b>'+esc(c.x)+'</b><small>'+esc(c.s||'')+'</small></div><span><button data-hm-click="ix.pin(\'c'+c.id+'\')">📍</button><button data-hm-click="ix.del('+i+')">🗑</button></span></div>').join('');
const s4=o(13,'✍️ أفكاري ومكتبة الأفكار','<div class="mut">ضيف فكرتك (حكمة، هدف، اقتباس) وهتدخل في الدوران.</div><textarea id="ixX" rows="2" placeholder="نص الفكرة"></textarea><input id="ixS" placeholder="المصدر (اختياري: اسمك / كتاب)"><input id="ixM" placeholder="المعنى أو التوضيح (اختياري)"><div class="czR"><select id="ixT" style="width:auto"><option value="saying">💬 حكمة</option><option value="quote">❝ اقتباس</option><option value="ayah">📖 آية</option><option value="hadith">🕌 حديث</option></select><select id="ixG" style="width:auto">'+Object.keys(ST).map(k=>'<option value="'+k+'">'+ST[k]+'</option>').join('')+'</select><button class="czB2" data-hm-click="ix.add()">＋ إضافة</button></div>'+cu+
'<input id="ixQ" class="czQ" placeholder="🔍 ابحث في كل الأفكار (للتفضيل والتثبيت)" data-hm-input="ix.lib(this.value)"><div id="ixL"></div>');
setTimeout(()=>ix.lib(''),0);return s1+s2+s3+s4};
function sl0(l,op,cur){return'<label class="czR"><span>'+l+'</span><select style="width:auto" data-hm-change="cz2.au(this.value)">'+op.map(x=>'<option value="'+x[1]+'"'+((cur||'')===x[1]?' selected':'')+'>'+x[0]+'</option>').join('')+'</select></label>'}
window.czQf=q=>{q=(q||'').trim();document.querySelectorAll('#czP details').forEach(d=>{d.style.display=!q||d.textContent.includes(q)?'':'none';if(q&&d.style.display==='')d.open=true})};
/* ---- تحسين شكل الاستوديو + أزرار الفكرة ---- */
const css=document.createElement('style');css.textContent='#czP{background:radial-gradient(1200px 500px at 100% -10%,color-mix(in srgb,var(--a1) 18%,transparent),transparent),var(--bg)!important}#czP .czH b{color:var(--ac)}#czBar{flex-wrap:wrap}#czBar .czBr{display:flex;gap:6px;flex-wrap:wrap;width:100%}#czBar button{border:1px solid var(--ln);background:var(--bg);color:var(--ink)}#czBar button.pri{background:#ef4444;color:#fff;border-color:#ef4444;font-weight:700}.czSel{outline:3px dashed #ef4444!important;outline-offset:2px;background:#ef444422!important}#czP details{border-radius:18px;box-shadow:0 4px 18px #0002;transition:border-color .2s}#czP details[open]{border-color:var(--ac)}#czP .czQ{width:100%;box-sizing:border-box;border:1px solid var(--ln);background:var(--card);color:var(--ink);border-radius:14px;padding:10px 14px;font:inherit;margin:4px 0 8px}#czP textarea,#czP input:not([type=color]):not([type=range]):not([type=checkbox]){width:100%;box-sizing:border-box;border:1px solid var(--ln);background:var(--bg);color:var(--ink);border-radius:10px;padding:8px 10px;font:inherit}#czP .ixI{display:flex;justify-content:space-between;align-items:center;gap:8px;border:1px solid var(--ln);border-radius:12px;padding:8px 10px;margin:4px 0}#czP .ixI small{display:block;opacity:.65}#czP .ixI button{border:0;background:none;font-size:1.1rem}#td-idea .ixA{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}#td-idea .ixA button{border:1px solid var(--ln);background:color-mix(in srgb,var(--card) 80%,transparent);color:var(--ink);border-radius:999px;padding:4px 11px;font:inherit;font-size:.78rem}';document.head.appendChild(css);
try{[...document.querySelectorAll('#czP')].forEach(x=>x.remove())}catch(e){}
/* ---- اختيار وإخفاء أي عنصر في التطبيق: حدّد ثم اضغط إخفاء ---- */
window.czPick=()=>{const p=document.getElementById('czP');if(p)p.style.display='none';const z=Z();z.hd=z.hd||[];let cur=null,nav=true,n=0,ud=[],lpT=null,lpX=0,lpY=0,sw=0;
const bar=document.createElement('div');bar.id='czBar';bar.innerHTML='<div id="czGp" style="width:100%;text-align:center;font-size:1.3rem;line-height:.6;letter-spacing:4px;opacity:.6;cursor:grab;touch-action:none;padding:2px 0 4px">⠿⠿⠿⠿</div><span id="czBt" style="touch-action:none">تنقّل براحتك في التطبيق — اضغط مطولًا على أي عنصر لتحديده</span><div class="czBr"><button id="czUp">⬆ أكبر</button><button id="czDn">⬇ أصغر</button><button id="czNv">🎯 تحديد بالنقر</button><button id="czHd" class="pri">🙈 إخفاء</button><button id="czDl">🗑️ حذف</button><button id="czU">↩ تراجع</button><button id="czD">تم</button></div>';document.body.appendChild(bar);bar.style.touchAction='none';
{let dg=null;bar.addEventListener('pointerdown',ev=>{if(ev.target.closest('button'))return;const r=bar.getBoundingClientRect();dg={x:ev.clientX-r.left,y:ev.clientY-r.top,id:ev.pointerId};bar.style.width=r.width+'px';bar.style.left=r.left+'px';bar.style.top=r.top+'px';bar.style.right='auto';bar.style.bottom='auto';try{bar.setPointerCapture(ev.pointerId)}catch(x){}ev.preventDefault()});
bar.addEventListener('pointermove',ev=>{if(!dg)return;const w=bar.offsetWidth,h2=bar.offsetHeight;bar.style.left=Math.max(0,Math.min(innerWidth-w,ev.clientX-dg.x))+'px';bar.style.top=Math.max(0,Math.min(innerHeight-h2,ev.clientY-dg.y))+'px'});
const en=()=>{dg=null};bar.addEventListener('pointerup',en);bar.addEventListener('pointercancel',en)}
const $=i=>bar.querySelector('#'+i),T=m=>{$('czBt').textContent=m},R_=document.documentElement,
ok=el=>el&&el!==document.body&&el!==R_&&!el.contains(document.getElementById('v'))&&!el.closest('#czBar,#czP'),
nm=el=>((el.textContent||'').trim().slice(0,22)||el.nodeName.toLowerCase()),
sel=el=>{const a=[];while(el&&el!==document.body&&el!==R_){if(el.id&&!/^cz/.test(el.id)){a.unshift('#'+CSS.escape(el.id));break}const P=el.parentNode;a.unshift(el.nodeName.toLowerCase()+':nth-child('+([...P.children].indexOf(el)+1)+')');el=P}return(a[0]&&a[0][0]==='#'?'':'body>')+a.join('>')},
pk=el=>{if(cur)cur.classList.remove('czSel');if(!ok(el)){cur=null;T('⚠️ العنصر ده مينفعش يتخفّى — جرّب ⬇ أصغر أو اختار غيره');return}cur=el;el.classList.add('czSel');T('المحدّد: «'+nm(el)+'» — اضغط 🙈 إخفاء للتأكيد')},
h=ev=>{if(ev.target.closest('#czBar'))return;if(sw){sw=0;ev.preventDefault();ev.stopPropagation();return}if(nav)return;ev.preventDefault();ev.stopPropagation();pk(ev.target)},
pd=ev=>{if(!nav||ev.target.closest('#czBar'))return;lpX=ev.clientX;lpY=ev.clientY;const tg=ev.target;clearTimeout(lpT);lpT=setTimeout(()=>{lpT=null;sw=1;setTimeout(()=>{sw=0},1500);pk(tg);try{navigator.vibrate&&navigator.vibrate(15)}catch(x){}},450)},
pm=ev=>{if(lpT&&(Math.abs(ev.clientX-lpX)>10||Math.abs(ev.clientY-lpY)>10)){clearTimeout(lpT);lpT=null}},
pe=()=>{if(lpT){clearTimeout(lpT);lpT=null}},
cm=ev=>{if(nav&&!ev.target.closest('#czBar')&&(sw||lpT))ev.preventDefault()},
setNav=v=>{nav=v;if(!v&&cur){}$('czNv').textContent=nav?'🎯 تحديد بالنقر':'🧭 تنقّل'};
document.addEventListener('click',h,true);document.addEventListener('pointerdown',pd,true);document.addEventListener('pointermove',pm,true);document.addEventListener('pointerup',pe,true);document.addEventListener('pointercancel',pe,true);document.addEventListener('contextmenu',cm,true);
$('czUp').onclick=()=>{if(cur&&ok(cur.parentElement))pk(cur.parentElement);else T('مفيش أكبر من كده')};
$('czDn').onclick=()=>{if(cur&&cur.firstElementChild)pk(cur.firstElementChild);else T('مفيش أصغر من كده')};
$('czNv').onclick=()=>{setNav(!nav);T(nav?'تنقّل براحتك — اضغط مطولًا على أي عنصر لتحديده':'وضع التحديد: اضغط على أي عنصر لتحديده')};
$('czHd').onclick=()=>{if(!cur){T('حدّد عنصر الأول بالضغط عليه');return}const s=sel(cur),t=nm(cur);cur.classList.remove('czSel');z.hd.push({s,t});cur=null;n++;ud.push(null);sv();applyTheme();setNav(true);T('✅ اتخفى «'+t+'» — تنقّل براحتك، أو اضغط مطولًا على عنصر آخر')};
$('czDl').onclick=()=>{if(!cur){T('حدّد عنصر الأول بالضغط المطوّل عليه');return}const el=cur,s=sel(el),t=nm(el);el.classList.remove('czSel');cur=null;z.hd.push({s,t,d:1});n++;ud.push(()=>{try{render()}catch(x){}});try{el.remove()}catch(x){}sv();applyTheme();setNav(true);T('🗑️ اتحذف «'+t+'» — تقدر تسترجعه من «إظهار» أو «تراجع»')};
$('czU').onclick=()=>{if(n){z.hd.pop();n--;{const f=ud.pop();if(f)f()}sv();applyTheme();T('↩ اتراجع')}else T('مفيش حاجة تتراجع عنها')};
$('czD').onclick=()=>{clearTimeout(lpT);document.removeEventListener('click',h,true);document.removeEventListener('pointerdown',pd,true);document.removeEventListener('pointermove',pm,true);document.removeEventListener('pointerup',pe,true);document.removeEventListener('pointercancel',pe,true);document.removeEventListener('contextmenu',cm,true);if(cur)cur.classList.remove('czSel');bar.remove();if(p)p.style.display='';pn()}};
au();setInterval(au,3e5);fx();
}catch(x){console.error('hm-cz2',x)}})();
