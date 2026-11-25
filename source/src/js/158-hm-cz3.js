
/* ===== استوديو التخصيص 3: معاينة حية، تراجع/إعادة، أشكال محفوظة، ترتيب الشاشات، شكل متقدم، سلوك التطبيق ===== */
(function(){try{
const R=document.documentElement,Z=()=>((S.set=S.set||{}).cz=S.set.cz||{}),K=()=>(Z().k3=Z().k3||{}),sv=()=>{try{save()}catch(x){}},nz=x=>window.__nz?__nz(x):x,
esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),
EN=()=>{try{return LG()==='en'}catch(x){return false}},
D={};('👁️ معاينة حية|👁️ Live preview;القراءة|Reading;تم ✓|Done ✓;تخطّي|Skip;تباين النص|Text contrast;📐 ترتيب وإخفاء أقسام الشاشات|📐 Reorder & hide screen sections;زُر أي شاشة مرة وستظهر أقسامها هنا.|Visit a screen once and its sections appear here.;↺ رجّع ترتيب هذه الشاشة|↺ Reset this screen;لا أقسام بعد — افتح هذه الشاشة مرة.|No sections yet — open this screen once.;🧩 شكل متقدم|🧩 Advanced look;شكل الأزرار|Button shape;الافتراضي|Default;كبسولة|Pill;حادة|Sharp;سمك حدود الكروت|Card border width;المسافات|Spacing;حجم العناوين|Heading size;إخفاء أسماء الشريط السفلي|Hide bottom-bar labels;شريط علوي شفاف|Transparent top bar;🚀 البداية والسلوك|🚀 Start & behavior;الشاشة الأولى عند الفتح|Screen on launch;شاشة الترحيب عند الفتح|Welcome screen on launch;تأثير الاحتفال بعد الإنجاز|Celebration effect;💾 أشكالي المحفوظة|💾 My saved looks;اسم الشكل|Look name;حفظ الشكل الحالي|Save current look;تطبيق|Apply;مشاركة|Share;لا أشكال محفوظة.|No saved looks.;↩ رجوع للاستوديو|↩ Back to studio;اتحفظ الشكل ✅|Look saved ✅;مفيش حاجة تتراجع عنها|Nothing to undo;مفيش حاجة تُعاد|Nothing to redo;اتنسخ كود الشكل ✅|Look code copied ✅;شكل|Look').split(';').forEach(p=>{const a=p.split('|');D[a[0]]=a[1]});
const tr=s=>EN()&&D[s]||s,pn=()=>{if(window.czP)czP()},rr=()=>{try{render()}catch(x){}},
tn=k=>typeof tab!=='undefined'?(k===undefined?tab:k):'';
/* ---------- معاينة حية + تباين ---------- */
const pv=()=>'<div class="czPv"><div class="czPt"><b>'+tr('👁️ معاينة حية')+'</b><span id="czCt"></span></div><div class="card"><b>📖 '+tr('القراءة')+'</b><div class="bar"><i style="width:70%"></i></div><div class="row" style="gap:6px;margin-top:6px"><button class="pri">'+tr('تم ✓')+'</button><button>'+tr('تخطّي')+'</button><span class="tag">🔥 5</span></div></div></div>',
col=v=>{const t=document.createElement('i');t.style.cssText='position:absolute;visibility:hidden;color:'+v;document.body.appendChild(t);const c=getComputedStyle(t).color;t.remove();return(c.match(/[\d.]+/g)||[0,0,0]).slice(0,3).map(Number)},
lm=c=>{const[r,g,b]=c.map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*r+.7152*g+.0722*b};
function ct(){const e=document.getElementById('czCt');if(!e)return;const a=lm(col('var(--ink)')),b=lm(col('var(--card)')),r=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);e.textContent=(r>=7?'✅ ':r>=4.5?'🟢 ':'⚠️ ')+tr('تباين النص')+' '+r.toFixed(1)}
const _o=window.czOpen;window.czOpen=function(){_o.apply(this,arguments);const p=document.getElementById('czP'),h=p&&p.querySelector('.czH');if(!h||p.querySelector('.czPv'))return;
h.insertAdjacentHTML('beforeend','<button class="czX" data-cz3u="1" data-hm-click="cz3.un()" aria-label="Undo">↩</button><button class="czX" data-cz3u="1" data-hm-click="cz3.re()" aria-label="Redo">↪</button><button class="czX" data-cz3u="1" data-hm-click="cz3.pk()" aria-label="Peek">👁️</button>');h.insertAdjacentHTML('afterend',pv());setTimeout(ct,60)};
/* ---------- تراجع / إعادة ---------- */
const H={u:[],r:[],t:0};
function snap(ev){const t=ev.target;if(!t.closest||!t.closest('#czP'))return;setTimeout(ct,120);if(t.closest('[data-cz3u]'))return;const n=Date.now();if(n-H.t>900){const j=JSON.stringify(Z());if(H.u[H.u.length-1]!==j){H.u.push(j);if(H.u.length>40)H.u.shift();H.r=[]}}H.t=n}
['input','change','click'].forEach(e=>document.addEventListener(e,snap,true));
function ap(){sv();applyTheme();rr();pn();setTimeout(ct,80)}
/* ---------- أقسام الشاشات ---------- */
function blocks(){const v=document.getElementById('v');if(!v)return[];let r=v;while(r.children.length===1&&r.firstElementChild.children.length>1)r=r.firstElementChild;const sn={};return[...r.children].filter(e=>!/^(SCRIPT|STYLE|LINK)$/.test(e.nodeName)).map(e=>{const h=e.querySelector('h1,h2,h3,h4,summary,.gh,b'),t=nz(((h&&h.textContent)||e.textContent||'').replace(/[\d٠-٩%+\-:.،,\/\\]+/g,' ').replace(/\s+/g,' ').trim().slice(0,22));return{e,r,t}}).filter(x=>x.t).map(x=>{const n=sn[x.t]=(sn[x.t]||0)+1;x.k=n>1?x.t+' #'+n:x.t;return x})}
function rec(){const t=tn();if(!t)return;const b=blocks();if(!b.length)return;const m=(S.set.czk=S.set.czk||{}),a=m[t]||[];let c=0;b.forEach(x=>{if(!a.includes(x.k)){a.push(x.k);c=1}});if(c){m[t]=a.slice(0,60);sv()}}
function lay(){const t=tn();if(!t)return;const c=(Z().ly||{})[t]||{},o=c.o||[],h=c.h||{},b=blocks();let od=0;b.forEach(x=>{const e=x.e,i=o.indexOf(x.k);if(h[x.k]){e.style.display='none';e.dataset.czh=1}else if(e.dataset.czh){e.style.display='';delete e.dataset.czh}if(i>-1){e.style.order=i;od=1}else if(e.style.order)e.style.order=''});
if(b[0]){const r=b[0].r;if(od){r.style.display='flex';r.style.flexDirection='column';r.dataset.czo=1}else if(r.dataset.czo){r.style.display='';r.style.flexDirection='';delete r.dataset.czo}}}
const NV=()=>[...document.querySelectorAll('nav button[data-t]')].map(b=>{const t=[...b.childNodes].find(n=>n.nodeType===3&&n.nodeValue.trim());return{k:b.dataset.t,l:((b.querySelector('span')||{}).textContent||'')+' '+(t?t.nodeValue.trim():'')}});
let LT='',NM='';const lt=()=>LT||(NV()[0]||{}).k||tn();
function full(t){const a=(S.set.czk||{})[t]||[],c=((Z().ly||{})[t]||{}),o=(c.o||[]).filter(k=>a.includes(k));return o.concat(a.filter(k=>!o.includes(k)))}
function cfg(t){const ly=(Z().ly=Z().ly||{});return(ly[t]=ly[t]||{})}
/* ---------- شكل متقدم ---------- */
function sty(){const o=K();let c='';
if(o.bs==='pill')c+='button:not(.czX):not(.fab){border-radius:999px!important}';if(o.bs==='sq')c+='button,input,select,textarea{border-radius:3px!important}';
if(o.bw!=null)c+='.card{border:'+o.bw+'px solid var(--ln)!important}';
if(o.nl)c+='nav button{font-size:0!important}nav button span{font-size:1.45rem!important}';
if(o.ht)c+='header.top{background:transparent!important;box-shadow:none!important;color:var(--ink)!important;backdrop-filter:none!important}';
if(o.sp)c+='.card{padding:calc(14px*'+o.sp+')!important;margin-block:calc(8px*'+o.sp+')!important}';
if(o.hs)c+='h2{font-size:calc(1.08rem*'+o.hs+')!important}h3{font-size:calc(1.02rem*'+o.hs+')!important}';
if(o.cf)c+='.cf{display:none!important}';
let s=document.getElementById('czK3');if(!s){s=document.createElement('style');s.id='czK3';document.head.appendChild(s)}s.textContent=c}
const cp=j=>{if(navigator.clipboard)navigator.clipboard.writeText(j).then(()=>toast(tr('اتنسخ كود الشكل ✅')),()=>prompt('Copy',j));else prompt('Copy',j)};
window.cz3={
un:()=>{if(!H.u.length)return toast(tr('مفيش حاجة تتراجع عنها'));H.r.push(JSON.stringify(Z()));S.set.cz=JSON.parse(H.u.pop());H.t=Date.now()+1500;ap()},
re:()=>{if(!H.r.length)return toast(tr('مفيش حاجة تُعاد'));H.u.push(JSON.stringify(Z()));S.set.cz=JSON.parse(H.r.pop());H.t=Date.now()+1500;ap()},
pk:()=>{const p=document.getElementById('czP');if(!p)return;p.style.display='none';const b=document.createElement('button');b.id='czPkB';b.textContent=tr('↩ رجوع للاستوديو');b.onclick=()=>{b.remove();p.style.display=''};document.body.appendChild(b)},
k:(a,v)=>{const o=K();if(v===''||v==null||v===false||(typeof v==='number'&&!isFinite(v)))delete o[a];else o[a]=v;sv();sty()},
wc:v=>{S.set.nowc=v?0:1;sv()},
lt:v=>{LT=v;pn()},
lh:i=>{const t=lt(),k=full(t)[i],c=cfg(t);c.h=c.h||{};if(c.h[k])delete c.h[k];else c.h[k]=1;sv();lay();pn()},
lm:(i,d)=>{const t=lt(),f=full(t),j=i+d;if(j<0||j>=f.length)return;[f[i],f[j]]=[f[j],f[i]];cfg(t).o=f;sv();lay();pn()},
lr:()=>{const l=Z().ly;if(l)delete l[lt()];sv();rr();pn()},
nm:v=>{NM=v},
ss:()=>{const l=(S.set.looks=S.set.looks||[]);l.push({n:nz((NM||'').trim()||(tr('شكل')+' '+(l.length+1))),m:S.set.mode||'',z:JSON.parse(JSON.stringify(Z()))});NM='';sv();toast(tr('اتحفظ الشكل ✅'));pn()},
sa:i=>{const l=(S.set.looks||[])[i];if(!l)return;S.set.cz=JSON.parse(JSON.stringify(l.z));if(l.m)S.set.mode=l.m;ap()},
sd:i=>{(S.set.looks||[]).splice(i,1);sv();pn()},
sh:i=>{const l=(S.set.looks||[])[i];if(!l)return;const j=JSON.stringify(l.z);if(navigator.share)navigator.share({title:l.n,text:j}).catch(()=>cp(j));else cp(j)}};
/* ---------- أقسام الواجهة ---------- */
const sel=(l,k,op,cur)=>'<label class="czR"><span>'+tr(l)+'</span><select style="width:auto" data-hm-change="cz3.k(\''+k+'\',this.value)">'+op.map(x=>'<option value="'+esc(x[1])+'"'+(String(cur||'')===x[1]?' selected':'')+'>'+tr(x[0])+'</option>').join('')+'</select></label>',
rg=(l,k,mn,mx,st,v)=>'<div class="czR"><span>'+tr(l)+'</span><input type="range" min="'+mn+'" max="'+mx+'" step="'+st+'" value="'+v+'" data-hm-input="cz3.k(\''+k+'\',+this.value);hmNextVal(this)"><b>'+v+'</b></div>',
tg=(l,on,fn)=>'<label class="czR"><span>'+tr(l)+'</span><input type="checkbox" style="width:auto" '+(on?'checked':'')+' data-hm-change="'+fn+'"></label>',
bt=(l,fn,x)=>'<button class="czB2" '+(x||'')+' data-hm-click="'+fn+'">'+tr(l)+'</button>';
const _x=window.__czX;window.__czX=function(o){const k=K(),t=lt(),f=full(t),c=((Z().ly||{})[t]||{}),h=c.h||{},lk=S.set.looks||[];let s='';
s+=o(14,tr('📐 ترتيب وإخفاء أقسام الشاشات'),'<div class="mut">'+tr('زُر أي شاشة مرة وستظهر أقسامها هنا.')+'</div><select data-hm-change="cz3.lt(this.value)">'+NV().map(n=>'<option value="'+esc(n.k)+'"'+(n.k===t?' selected':'')+'>'+esc(n.l)+'</option>').join('')+'</select>'+(f.length?f.map((q,i)=>'<div class="czR"><label style="flex:1;display:flex;gap:8px;align-items:center"><input type="checkbox" style="width:auto" '+(h[q]?'':'checked')+' data-hm-change="cz3.lh('+i+')">'+esc(q)+'</label><button class="czB2" data-hm-click="cz3.lm('+i+',-1)">↑</button><button class="czB2" data-hm-click="cz3.lm('+i+',1)">↓</button></div>').join(''):'<div class="mut">'+tr('لا أقسام بعد — افتح هذه الشاشة مرة.')+'</div>')+bt('↺ رجّع ترتيب هذه الشاشة','cz3.lr()'));
s+=o(15,tr('🧩 شكل متقدم'),sel('شكل الأزرار','bs',[['الافتراضي',''],['كبسولة','pill'],['حادة','sq']],k.bs)+rg('سمك حدود الكروت','bw',0,4,1,k.bw==null?1:k.bw)+rg('المسافات','sp',.6,1.6,.1,k.sp||1)+rg('حجم العناوين','hs',.8,1.6,.1,k.hs||1)+tg('إخفاء أسماء الشريط السفلي',k.nl,'cz3.k(\'nl\',this.checked)')+tg('شريط علوي شفاف',k.ht,'cz3.k(\'ht\',this.checked)'));
s+=o(16,tr('🚀 البداية والسلوك'),sel('الشاشة الأولى عند الفتح','st',[['الافتراضي','']].concat(NV().map(n=>[n.l,n.k])),k.st)+tg('شاشة الترحيب عند الفتح',!S.set.nowc,'cz3.wc(this.checked)')+tg('تأثير الاحتفال بعد الإنجاز',!k.cf,'cz3.k(\'cf\',!this.checked)'));
s+=o(17,tr('💾 أشكالي المحفوظة'),'<input placeholder="'+tr('اسم الشكل')+'" data-hm-input="cz3.nm(this.value)">'+bt('حفظ الشكل الحالي','cz3.ss()')+(lk.length?lk.map((l,i)=>'<div class="czR"><b style="flex:1">'+esc(l.n)+'</b>'+bt('تطبيق','cz3.sa('+i+')')+bt('مشاركة','cz3.sh('+i+')')+'<button class="czB2" data-hm-click="cz3.sd('+i+')">🗑</button></div>').join(''):'<div class="mut">'+tr('لا أشكال محفوظة.')+'</div>'));
return(_x?_x.apply(this,arguments):'')+s};
const css=document.createElement('style');css.textContent='#czP .czPv{position:sticky;top:-4px;z-index:3;margin:0 0 6px;padding:8px;border:1px dashed var(--ln);border-radius:16px;background:var(--bg)}#czP .czPt{display:flex;justify-content:space-between;font-size:.78rem;margin-bottom:4px}#czP .czPv .card{margin:0!important;padding:8px 10px!important}#czP .czH{flex-wrap:nowrap}#czP .czH .czX{flex:none}#czP select{width:100%;box-sizing:border-box}#czPkB{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 84px);z-index:100005;border:0;border-radius:99px;padding:10px 18px;font:inherit;font-weight:700;background:var(--ac);color:#fff;box-shadow:0 8px 24px #0005}';document.head.appendChild(css);
const _a=applyTheme;applyTheme=function(){const r=_a.apply(this,arguments);try{sty()}catch(e){}return r};
let mo,tm;const post=()=>{mo.disconnect();try{rec();lay()}catch(x){}mo.observe(document.body,{childList:1,subtree:1})};mo=new MutationObserver(()=>{clearTimeout(tm);tm=setTimeout(post,60)});mo.observe(document.body,{childList:1,subtree:1});
setTimeout(()=>{const s=K().st;if(s&&typeof tab!=='undefined'&&tab!==s&&NV().some(n=>n.k===s)&&!document.getElementById('czP')){tab=s;rr()}},900);
sty();post();
}catch(x){console.error('hm-cz3',x)}})();
