
/* ===== استوديو التخصيص: كل مستخدم يظبط التطبيق على مزاجه ===== */
(function(){try{
const $$=(s,r)=>[...(r||document).querySelectorAll(s)],Z=()=>((S.set=S.set||{}).cz=S.set.cz||{}),R=document.documentElement,sv=()=>{try{save()}catch(x){}};
const FN=[['الافتراضي',''],['Cairo','Cairo'],['Tajawal','Tajawal'],['Almarai','Almarai'],['Amiri (كلاسيكي)','Amiri'],['Changa','Changa'],['خط النظام','sys'],['Mono','mono']];
const PS=[['⚫ أسود AMOLED','#00e5a8','#7c4dff','#00b0ff','#000000','#111111','#f2f2f2','dark'],['📜 ورقي دافئ','#b5651d','#8a4b0f','#d98e04','#f6efe2','#fffaf0','#3b2f1e','light'],['💜 نيون','#ff2bd6','#00e5ff','#7c4dff','#0a0a1a','#14142b','#eaeaff','dark'],['⚪ بسيط','#222222','#555555','#888888','#fafafa','#ffffff','#111111','light'],['🌸 مرجان','#ef5350','#ff8a65','#ec407a','#fff5f3','#ffffff','#3a1f1c','light'],['🌿 غابة ليلية','#4ade80','#22d3ee','#a3e635','#0b1a12','#12261b','#e6f4ea','dark']];
let OP=0;
const cv=n=>{const v=getComputedStyle(R).getPropertyValue(n).trim();return/^#[0-9a-f]{6}$/i.test(v)?v:'#888888'};
const FS={sys:'system-ui,-apple-system,"Segoe UI",Roboto,sans-serif',mono:'ui-monospace,Menlo,Consolas,monospace'};
function czApply(){const z=Z(),r=R.style,s=(k,v)=>v?r.setProperty(k,v):r.removeProperty(k);
if(z.c1){r.setProperty('--a1',z.c1);r.setProperty('--ac',z.c1)}if(z.c2)r.setProperty('--a2',z.c2);if(z.c3)r.setProperty('--a3',z.c3);
s('--bg',z.bg);s('--card',z.card);s('--ink',z.ink);
if(z.ink){s('--mut','color-mix(in srgb,'+z.ink+' 62%,'+(z.bg||'var(--bg)')+')');s('--ln','color-mix(in srgb,'+z.ink+' 15%,'+(z.card||'var(--card)')+')')}else{s('--mut','');s('--ln','')}
if(z.fz)r.fontSize=z.fz+'px';
const f=z.f?(FS[z.f]||'"'+z.f+'",system-ui,sans-serif'):'';
if(z.f&&!FS[z.f]&&!document.getElementById('czGF')){}
let g=document.getElementById('czGF');if(z.f&&!FS[z.f]){const u='https://fonts.googleapis.com/css2?family='+z.f.replace(/ /g,'+')+'&display=swap';if(!g){g=document.createElement('link');g.id='czGF';g.rel='stylesheet';document.head.appendChild(g)}if(g.href!==u)g.href=u}else if(g)g.remove();
let c='';if(f)c+='body,button,input,select,textarea{font-family:'+f+'!important}';
if(z.rd!=null)c+=':root{--r:'+z.rd+'px}.card{border-radius:'+z.rd+'px!important}';
if(z.ns)c+='.card{box-shadow:none!important}';if(z.na)c+='*{animation:none!important;transition:none!important}';
if(z.cp)c+='.card{padding:10px!important;margin-block:6px!important}';
if(z.dl&&z.dl.length){z.hd=(z.hd||[]).concat(z.dl.map(x=>({s:x.s,t:x.t,d:1})));z.dl=[]}const hd=(z.hd||[]).map(x=>x.s).filter(Boolean);if(hd.length)c+=hd.join(',')+'{display:none!important}';
c+=z.css||'';
let st=document.getElementById('czCss');if(!st){st=document.createElement('style');st.id='czCss';document.head.appendChild(st)}st.textContent=c}
const _at=window.applyTheme||(typeof applyTheme==='function'?applyTheme:null);
if(_at){applyTheme=function(){const x=_at.apply(this,arguments);try{czApply()}catch(e){}return x}}
function navL(){return $$('nav button').map((b,i)=>({b,i,k:b.dataset.t||(b.classList.contains('fab')?'fab':'b'+i)}))}
const NAR={today:'اليوم',week:'التحليل',habits:'العادات',coach:'المدرب'};
function czNav(){const n=Z().nav||{};navL().forEach(({b,i,k})=>{const sp=b.querySelector('span'),tn=[...b.childNodes].find(x=>x.nodeType===3&&x.nodeValue.trim());if(b._ol===undefined){b._ol=NAR[k]||(tn?tn.nodeValue:'');b._oi=sp?sp.textContent:''}const c=n[k]||{};if(sp)sp.textContent=c.i||b._oi;if(tn){if(c.l){tn.nodeValue=c.l;b._cl=1}else if(b._cl){tn.nodeValue=b._ol;b._cl=0}else if(typeof LG!=='function'||LG()==='ar')tn.nodeValue=b._ol}b.style.display=c.h?'none':'';b.style.order=c.o!=null?c.o:''})}
function czTitle(){const z=Z(),t=document.getElementById('ttl');if(t){if(window.__czT0===undefined)window.__czT0=t.textContent;t.textContent=z.t||window.__czT0}if(z.t)document.title=z.t}
window.czTitle=czTitle;
function czTx(){const p=(Z().tx||[]).filter(x=>x[0]&&!String(x[1]).includes(x[0]));if(!p.length)return;const w=document.createTreeWalker(document.body,4,{acceptNode:n=>{const P=n.parentNode;return!P||/^(SCRIPT|STYLE|TEXTAREA|INPUT|OPTION)$/.test(P.nodeName)||(P.closest&&P.closest('#czP,#czBar'))?2:1}}),ns=[];while(w.nextNode())ns.push(w.currentNode);ns.forEach(n=>{let v=n.nodeValue,o=v;p.forEach(([a,b])=>{if(v.includes(a))v=v.split(a).join(b)});if(v!==o)n.nodeValue=v})}
function czHb(){const h=document.querySelector('header.top>span:last-child');if(h&&!h.querySelector('.czHb')){const b=document.createElement('button');b.className='czHb';b.textContent='🎛️';b.setAttribute('aria-label','التخصيص');b.style.cssText='background:#ffffff30;border:0;color:#fff;padding:2px 10px';b.onclick=()=>czOpen();h.appendChild(b)}}
let mo,tm;function czPost(){mo.disconnect();try{czHb();czNav();czTitle();czTx()}catch(x){}mo.observe(document.body,{childList:1,subtree:1,characterData:1})}
mo=new MutationObserver(()=>{clearTimeout(tm);tm=setTimeout(czPost,40)});
window.czS=(k,v,rb)=>{const z=Z();if(v===''||v==null||v===false)delete z[k];else z[k]=v;sv();applyTheme();if(rb)czP()};
window.czN=(k,f,v)=>{const z=Z(),n=(z.nav=z.nav||{});(n[k]=n[k]||{})[f]=v;sv();czNav()};
window.czMv=(k,d)=>{const n=(Z().nav=Z().nav||{}),ks=navL().sort((a,b)=>((n[a.k]||{}).o??a.i)-((n[b.k]||{}).o??b.i)).map(x=>x.k),i=ks.indexOf(k),j=i+d;if(j<0||j>=ks.length)return;[ks[i],ks[j]]=[ks[j],ks[i]];ks.forEach((x,q)=>{(n[x]=n[x]||{}).o=q});sv();czNav();czP()};
window.czPre=i=>{const p=PS[i],z=Z();Object.assign(z,{c1:p[1],c2:p[2],c3:p[3],bg:p[4],card:p[5],ink:p[6]});S.set.mode=p[7];sv();applyTheme();czP()};
window.czTxA=()=>{const a=document.getElementById('czA'),b=document.getElementById('czB');if(!a.value.trim())return;const z=Z();(z.tx=z.tx||[]).push([a.value.trim(),b.value.trim()]);sv();render();czP()};
window.czTxD=i=>{Z().tx.splice(i,1);sv();render();czP()};
window.czHD=i=>{Z().hd.splice(i,1);sv();applyTheme();try{render()}catch(x){}czP()};
window.czRs=()=>{if(!confirm('رجّع كل التخصيصات للوضع الأصلي؟'))return;S.set.cz={};sv();applyTheme();czNav();czTitle();render();czP()};
window.czEx=()=>{const j=JSON.stringify(Z());if(navigator.clipboard)navigator.clipboard.writeText(j).then(()=>toast('✅ اتنسخ كود تصميمك'),()=>prompt('انسخ الكود',j));else prompt('انسخ الكود',j)};
window.czIm=()=>{const t=prompt('الصق كود التصميم');if(!t)return;try{S.set.cz=JSON.parse(t);sv();applyTheme();czNav();czTitle();render();czP();toast('✅ اتطبّق التصميم')}catch(x){toast('⚠️ الكود مش صحيح')}};
window.czPick=()=>{const p=document.getElementById('czP');if(p)p.style.display='none';const bar=document.createElement('div');bar.id='czBar';bar.innerHTML='<span>اضغط أي عنصر لإخفائه</span><button id="czU">↩ تراجع</button><button id="czD" class="pri">تم</button>';document.body.appendChild(bar);const z=Z();z.hd=z.hd||[];let n=0;
const sel=el=>{const a=[];while(el&&el!==document.body&&el!==R){if(el.id&&!/^cz/.test(el.id)){a.unshift('#'+CSS.escape(el.id));break}const P=el.parentNode;a.unshift(el.nodeName.toLowerCase()+':nth-child('+([...P.children].indexOf(el)+1)+')');el=P}return(a[0]&&a[0][0]==='#'?'':'body>')+a.join('>')};
const h=ev=>{const t=ev.target;if(t.closest('#czBar'))return;ev.preventDefault();ev.stopPropagation();const v=document.getElementById('v');if(t===v||t.contains(v)||t.querySelector('.czHb')||t===document.body||t===R){toast('⚠️ العنصر ده مينفعش يتخفّى');return}z.hd.push({s:sel(t),t:(t.textContent||'').trim().slice(0,26)||t.nodeName});n++;sv();applyTheme()};
document.addEventListener('click',h,true);
bar.querySelector('#czU').onclick=()=>{if(n){z.hd.pop();n--;sv();applyTheme()}};
bar.querySelector('#czD').onclick=()=>{document.removeEventListener('click',h,true);bar.remove();if(p)p.style.display='';czP()}};
function czP(){const p=document.getElementById('czP');if(!p)return;const z=Z(),o=(i,t,b)=>'<details data-i="'+i+'"'+(OP===i?' open':'')+'><summary>'+t+'</summary><div class="czS">'+b+'</div></details>',
cr=(l,k,v)=>'<div class="czR"><span>'+l+'</span><span style="display:flex;gap:6px"><input type="color" value="'+(z[k]||v)+'" data-hm-input="czS(\''+k+'\',this.value)"><button class="czB2" data-hm-click="czS(\''+k+'\',\'\',1)">✕</button></span></div>',
tg=(l,k)=>'<label class="czR"><span>'+l+'</span><input type="checkbox" style="width:auto" '+(z[k]?'checked':'')+' data-hm-change="czS(\''+k+'\',this.checked)"></label>',
n=z.nav||{},nv=navL().sort((a,b)=>((n[a.k]||{}).o??a.i)-((n[b.k]||{}).o??b.i));
p.querySelector('.czB').innerHTML=
o(1,'🎨 الألوان والثيمات','<div class="czG">'+PS.map((x,i)=>'<button class="czPs" style="background:'+x[4]+';color:'+x[6]+';border-color:'+x[1]+'" data-hm-click="czPre('+i+')">'+x[0]+'</button>').join('')+'</div>'+cr('اللون الأساسي','c1',cv('--a1'))+cr('لون ثانوي','c2',cv('--a2'))+cr('لون ثالث','c3',cv('--a3'))+cr('الخلفية','bg',cv('--bg'))+cr('لون الكروت','card',cv('--card'))+cr('لون النص','ink',cv('--ink')))+
o(2,'🔤 الخط والشكل','<label class="czR"><span>نوع الخط</span><select style="width:auto" data-hm-change="czS(\'f\',this.value)">'+FN.map(x=>'<option value="'+x[1]+'"'+((z.f||'')===x[1]?' selected':'')+'>'+x[0]+'</option>').join('')+'</select></label><div class="czR"><span>حجم الخط</span><input type="range" min="12" max="24" value="'+(z.fz||16)+'" data-hm-input="czS(\'fz\',+this.value);hmNextVal(this)"><b>'+(z.fz||16)+'</b></div><div class="czR"><span>استدارة الكروت</span><input type="range" min="0" max="32" value="'+(z.rd??20)+'" data-hm-input="czS(\'rd\',+this.value);hmNextVal(this)"><b>'+(z.rd??20)+'</b></div>'+tg('بدون ظلال','ns')+tg('بدون حركات وانتقالات','na')+tg('عرض مضغوط','cp'))+
o(3,'🏷️ اسم التطبيق','<input placeholder="اسم التطبيق في الشريط العلوي" value="'+e(z.t||'')+'" data-hm-input="czS(\'t\',this.value);czTitle()">')+
o(4,'🧭 الشريط السفلي','<div class="mut">غيّر الأيقونة والاسم، أخفِ أو رتّب الأزرار</div>'+nv.map(({k,b})=>{const c=n[k]||{};return'<div class="czR" style="gap:5px"><input style="width:48px;text-align:center;flex:none" value="'+e(c.i||b._oi||'')+'" data-hm-input="czN(\''+k+'\',\'i\',this.value)"><input value="'+e(c.l||b._ol||'')+'" data-hm-input="czN(\''+k+'\',\'l\',this.value)"><input type="checkbox" style="width:auto;flex:none" '+(c.h?'':'checked')+' data-hm-change="czN(\''+k+'\',\'h\',!this.checked)"><button class="czB2" data-hm-click="czMv(\''+k+'\',-1)">↑</button><button class="czB2" data-hm-click="czMv(\''+k+'\',1)">↓</button></div>'}).join(''))+
o(5,'✏️ غيّر أي كلمة في التطبيق','<div class="mut">اكتب الكلمة الأصلية وبدّلها بالكلمة اللي تعجبك — تتطبّق في كل الشاشات</div><div class="czR" style="gap:6px"><input id="czA" placeholder="الكلمة الحالية"><input id="czB" placeholder="الكلمة الجديدة"><button class="czB2" data-hm-click="czTxA()">＋</button></div>'+(z.tx||[]).map((x,i)=>'<div class="czR"><span>'+e(x[0])+' ← '+e(x[1])+'</span><button class="czB2" data-hm-click="czTxD('+i+')">🗑</button></div>').join(''))+
o(6,'🙈 إخفاء أي عنصر','<div class="mut">اضغط على أي عنصر في أي شاشة لتحديده، وبعدين اضغط «إخفاء». وتقدر تتنقّل بين الشاشات من زر 🧭</div><button class="czB2" data-hm-click="czPick()">🎯 ابدأ اختيار العناصر</button>'+(z.hd||[]).map((x,i)=>'<div class="czR"><span>'+(x.d?'🗑️ ':'🙈 ')+e(x.t)+'</span><button class="czB2" data-hm-click="czHD('+i+')">↩ إظهار</button></div>').join(''))+
o(7,'🧑‍💻 CSS مخصص (متقدّم)','<textarea rows="6" dir="ltr" placeholder=".card{border:2px solid gold}" data-hm-input="czS(\'css\',this.value)">'+e(z.css||'')+'</textarea>')+
(window.__czX?window.__czX(o):'')+
o(9,'💾 حفظ ومشاركة','<button class="czB2" data-hm-click="czEx()">📋 نسخ كود تصميمي</button><button class="czB2" data-hm-click="czIm()">📥 استيراد كود تصميم</button><button class="czB2" style="color:var(--bad)" data-hm-click="czRs()">🗑 رجوع للأصلي</button>');
p.querySelectorAll('details').forEach(d=>d.addEventListener('toggle',()=>{if(d.open)OP=+d.dataset.i}))}
window.czP=czP;window.czOpen=()=>{if(document.getElementById('czP'))return;const p=document.createElement('div');p.id='czP';p.innerHTML='<div class="czH"><button class="czX" data-hm-click="hmRm(\'czP\')" aria-label="رجوع">→</button><b>🎛️ استوديو التخصيص</b></div><input id="czQ" class="czQ" placeholder="🔍 ابحث في الإعدادات…" data-hm-input="czQf(this.value)"><div class="czB"></div>';document.body.appendChild(p);czP()};
const css=document.createElement('style');css.textContent='#czP{position:fixed;inset:0;z-index:100003;background:var(--bg);color:var(--ink);overflow:auto;padding:calc(env(safe-area-inset-top,0px) + 12px) 14px 40px;direction:rtl;font-family:inherit}#czP .czH{display:flex;align-items:center;gap:10px;margin-bottom:8px}#czP .czH b{flex:1;font-size:1.25rem}#czP .czX{width:40px;height:40px;border-radius:12px;border:1px solid var(--ln);background:var(--card);color:var(--ink);font-size:1.2rem}#czP details{background:var(--card);border:1px solid var(--ln);border-radius:16px;margin:8px 0;padding:0 12px}#czP summary{padding:13px 0;font-weight:700;cursor:pointer}#czP .czS{padding:0 0 12px;display:flex;flex-direction:column;gap:10px}#czP .czR{display:flex;align-items:center;justify-content:space-between;gap:10px}#czP .czR input[type=color]{width:46px;height:34px;padding:0;border:1px solid var(--ln);border-radius:8px;background:none}#czP .czR input[type=range]{flex:1;padding:0}#czP .czB2{border:1px solid var(--ln);background:var(--bg);color:var(--ink);border-radius:10px;padding:7px 12px;font:inherit;flex:none}#czP .czG{display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:8px}#czP .czPs{border:2px solid;border-radius:12px;padding:10px 6px;font:inherit;font-weight:700}#czBar{position:fixed;left:12px;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 14px);z-index:100004;display:flex;align-items:center;gap:8px;background:var(--card);color:var(--ink);border:1px solid var(--ac);border-radius:16px;padding:10px 12px;box-shadow:0 8px 28px #0004;direction:rtl}#czBar span{flex:1}#czBar button{border-radius:10px;padding:7px 14px;font:inherit}';document.head.appendChild(css);
try{const _v=vSet;vSet=function(){const h=_v.apply(this,arguments);return'<div class="card"><button class="pri" data-hm-click="czOpen()">🎛️ استوديو التخصيص — خلّي التطبيق على مزاجك</button></div>'+h}}catch(x){}
applyTheme();czPost();
}catch(x){console.error('hm-custom',x)}})();
