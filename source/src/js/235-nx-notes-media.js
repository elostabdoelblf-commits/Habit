(function(){try{
const DBN='hm_notes_media',ST='m',MAX=300*1048576,PAL=['#111827','#ffffff','#dc2626','#f59e0b','#16a34a','#2563eb','#9333ea','#ec4899'],HL=['#fde047','#86efac','#93c5fd','#f9a8d4','#fdba74'],PAPER={w:['#ffffff','#cbd5e1'],c:['#fbf5e3','#e3d6ae'],d:['#1e293b','#475569']},SH=/^(line|arrow|rect|oval)$/;
const TOOLS=[['pen','✏️','قلم'],['hl','🖍️','هايلايتر'],['er','🧽','ممحاة'],['line','╱','خط'],['arrow','➜','سهم'],['rect','▭','مربع'],['oval','◯','دائرة'],['txt','🔤','نص'],['hand','✋','تحريك']];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let _db;
const idb=()=>_db||(_db=new Promise((ok,no)=>{try{const r=indexedDB.open(DBN,1);r.onupgradeneeded=()=>r.result.createObjectStore(ST,{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}catch(x){no(x)}}));
const tx=(mode,fn)=>idb().then(d=>new Promise((ok,no)=>{const t=d.transaction(ST,mode),q=fn(t.objectStore(ST));t.oncomplete=()=>ok(q&&q.result);t.onerror=()=>no(t.error);t.onabort=()=>no(t.error)}));
const mPut=(id,blob,n)=>tx('readwrite',s=>s.put({id,blob,n:n||'',t:blob.type||''}));
const mGet=id=>tx('readonly',s=>s.get(id));
const mDel=id=>tx('readwrite',s=>s.delete(id)).catch(()=>{});
const uid=()=>'m'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const urls=new Map();
const mUrl=async id=>{if(urls.has(id))return urls.get(id);const r=await mGet(id);if(!r||!r.blob)return null;const u=URL.createObjectURL(r.blob);urls.set(id,u);return u};
const ids=n=>[...(n.att||[]).map(a=>a.id),n.dr,n.di].filter(Boolean);
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(x){}

/* ---------- نص منسّق: ترميز آمن (يتحمّل تنقية الاستيراد) + تنقية صارمة ---------- */
const ENC={'<':'\uE000','>':'\uE001','"':'\uE002',"'":'\uE003','&':'\uE004'};
const enc=h=>String(h||'').replace(/[<>"'&]/g,c=>ENC[c]);
const dec=h=>String(h||'').replace(/[\uE000-\uE004]/g,c=>'<>"\'&'[c.charCodeAt(0)-0xE000]);
const OKT={B:'b',STRONG:'b',I:'i',EM:'i',U:'u',S:'s',STRIKE:'s',DEL:'s',BR:'br',DIV:'div',P:'div',UL:'ul',OL:'ol',LI:'li',H1:'h3',H2:'h3',H3:'h3',MARK:'span',SPAN:'span',FONT:'span'},SKIP=/^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|TEMPLATE|NOSCRIPT)$/,CRE=/^(#[0-9a-f]{3,8}|rgba?\([\d\s.,%]+\))$/i;
function clean(node,out){node.childNodes.forEach(n=>{if(n.nodeType===3){out.appendChild(document.createTextNode(n.nodeValue));return}if(n.nodeType!==1||SKIP.test(n.tagName))return;const t=OKT[n.tagName];if(!t){clean(n,out);return}
const el=document.createElement(t),s=n.style||{};let st='';
if(t==='span'||t==='div'||t==='h3'||t==='li'||t==='ul'||t==='ol'){let c=s.color||(n.getAttribute&&n.getAttribute('color'))||'';if(CRE.test(c))st+='color:'+c+';';if(CRE.test(s.backgroundColor||''))st+='background-color:'+s.backgroundColor+';';if(n.tagName==='MARK'&&!s.backgroundColor)st+='background-color:#fde047;'}
if(t==='span'){if(/^(bold|[6-9]00)$/.test(s.fontWeight))st+='font-weight:700;';if(s.fontStyle==='italic')st+='font-style:italic;';const td=(s.textDecorationLine||s.textDecoration||'')+'',d=[/underline/.test(td)&&'underline',/line-through/.test(td)&&'line-through'].filter(Boolean).join(' ');if(d)st+='text-decoration:'+d+';'}
else if(/^(left|right|center|justify)$/.test(s.textAlign||''))st+='text-align:'+s.textAlign+';';
if(st)el.setAttribute('style',st);else if(t==='span'){clean(n,out);return}
if(t==='ul'&&n.classList.contains('ck'))el.className='ck';
if(t==='li'&&n.parentNode&&n.parentNode.classList&&n.parentNode.classList.contains('ck'))el.setAttribute('data-d',n.getAttribute('data-d')==='1'?'1':'0');
clean(n,el);out.appendChild(el)})}
const san=h=>{const d=new DOMParser().parseFromString('<body>'+String(h||'')+'</body>','text/html'),o=document.createElement('div');clean(d.body,o);return o.innerHTML};
function plain(el){let r='';const B=/^(DIV|UL|OL|LI|H3)$/;el.childNodes.forEach(n=>{if(n.nodeType===3){r+=n.nodeValue;return}if(n.nodeType!==1)return;if(n.tagName==='BR'){r+='\n';return}const b=B.test(n.tagName),p=n.tagName==='LI'?(n.parentNode.classList.contains('ck')?(n.getAttribute('data-d')==='1'?'☑ ':'☐ '):'• '):'';if(b&&r&&!r.endsWith('\n'))r+='\n';r+=p+plain(n);if(b&&!r.endsWith('\n'))r+='\n'});return r}
const rxOf=n=>n.rx?san(dec(n.rx)):(n.x||'').split('\n').map(l=>'<div>'+(esc(l)||'<br>')+'</div>').join('');

/* ---------- حالة المسودّة ---------- */
let D=null,PENSEEN=false,ED=null;
function ensure(){const key=ne||'new';if(!D||D.key!==key){const n=ne&&(S.notes||[]).find(x=>x.id===ne)||null;
D={key,t:n?n.t||'':'',rx:n?rxOf(n):'',att:[],rm:[],orig:new Set(),dr:'',di:'',pp:'blank',pc:'w',w:1240,h:1754,st:[],rd:[],base:null,inkLoaded:false,dirty:false,bg:null,ik:null,lv:null,tool:'pen',col:PAL[0],z:8};
if(n){D.att=(n.att||[]).map(a=>Object.assign({},a));D.orig=new Set(ids(n));D.dr=n.dr||'';D.di=n.di||'';D.pp=n.pp||'blank';D.pc=n.pc||'w'}}return D}
window.nxD=()=>ensure();

/* ---------- الورقة: رسم متجهي (تراجع/إعادة) ---------- */
function bgDraw(d){const x=d.bg.getContext('2d'),P=PAPER[d.pc]||PAPER.w,W=d.w,H=d.h;x.fillStyle=P[0];x.fillRect(0,0,W,H);x.strokeStyle=x.fillStyle=P[1];x.lineWidth=2;x.beginPath();
if(d.pp==='lines')for(let y=110;y<H;y+=64){x.moveTo(0,y);x.lineTo(W,y)}
else if(d.pp==='grid'){for(let y=64;y<H;y+=64){x.moveTo(0,y);x.lineTo(W,y)}for(let v=64;v<W;v+=64){x.moveTo(v,0);x.lineTo(v,H)}}
x.stroke();if(d.pp==='dots')for(let y=64;y<H;y+=64)for(let v=64;v<W;v+=64){x.beginPath();x.arc(v,y,3,0,7);x.fill()}}
function pathAll(x,p){x.beginPath();x.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length-1;i++)x.quadraticCurveTo(p[i][0],p[i][1],(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2);const l=p[p.length-1];x.lineTo(l[0],l[1]);x.stroke()}
function shape(x,s){const a=s.p[0],b=s.p[s.p.length-1];x.lineWidth=s.z;x.beginPath();
if(s.k==='rect')x.rect(a[0],a[1],b[0]-a[0],b[1]-a[1]);
else if(s.k==='oval')x.ellipse((a[0]+b[0])/2,(a[1]+b[1])/2,Math.abs(b[0]-a[0])/2,Math.abs(b[1]-a[1])/2,0,0,7);
else{x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);if(s.k==='arrow'){const g=Math.atan2(b[1]-a[1],b[0]-a[0]),L=Math.max(26,s.z*4);x.moveTo(b[0],b[1]);x.lineTo(b[0]-L*Math.cos(g-.45),b[1]-L*Math.sin(g-.45));x.moveTo(b[0],b[1]);x.lineTo(b[0]-L*Math.cos(g+.45),b[1]-L*Math.sin(g+.45))}}x.stroke()}
function drawStroke(x,s,from){if(s.k==='clr'){x.clearRect(0,0,x.canvas.width,x.canvas.height);return}if(s.k==='txt'){drawText(x,s);return}
x.save();x.lineCap=x.lineJoin='round';const er=s.k==='er',p=s.p;x.globalCompositeOperation=er?'destination-out':'source-over';x.strokeStyle=x.fillStyle=s.c;
if(SH.test(s.k))shape(x,s);
else if(s.k==='hl'){x.globalAlpha=.35;x.lineWidth=s.z*3;if(p.length===1){x.beginPath();x.arc(p[0][0],p[0][1],s.z*1.5,0,7);x.fill()}else pathAll(x,p)}
else{const w=q=>er?s.z*3:s.z*(s.v?(.35+1.3*q):1);
if(p.length===1){x.beginPath();x.arc(p[0][0],p[0][1],w(p[0][2])/2,0,7);x.fill()}
for(let i=Math.max(1,from||1);i<p.length;i++){const c=p[i-1],a=i>1?[(p[i-2][0]+c[0])/2,(p[i-2][1]+c[1])/2]:p[0],b=[(c[0]+p[i][0])/2,(c[1]+p[i][1])/2];x.lineWidth=w((c[2]+p[i][2])/2);x.beginPath();x.moveTo(a[0],a[1]);x.quadraticCurveTo(c[0],c[1],b[0],b[1]);x.stroke()}}
x.restore()}
function redraw(d){const x=d.ik.getContext('2d');x.clearRect(0,0,d.w,d.h);if(d.base)x.drawImage(d.base,0,0,d.w,d.h);d.st.forEach(s=>drawStroke(x,s))}
function initCanv(d){const mk=()=>{const c=document.createElement('canvas');c.width=d.w;c.height=d.h;return c};d.bg=mk();d.ik=mk();d.lv=mk();bgDraw(d);redraw(d)}
async function loadInk(d){d.inkLoaded=true;if(!d.di)return;const u=await mUrl(d.di);if(!u)return;await new Promise(r=>{const im=new Image();im.onload=()=>{d.base=im;d.w=im.naturalWidth;d.h=im.naturalHeight;r()};im.onerror=r;im.src=u})}
function hasInk(d){if(!d.ik)return false;const a=d.ik.getContext('2d').getImageData(0,0,d.w,d.h).data;for(let i=3;i<a.length;i+=4)if(a[i])return true;return false}
const toBlob=c=>new Promise(r=>c.toBlob(r,'image/png'));
async function exportPaper(d){const c=document.createElement('canvas');c.width=d.w;c.height=d.h;const x=c.getContext('2d');x.drawImage(d.bg,0,0);x.drawImage(d.ik,0,0);return{comp:await toBlob(c),ink:await toBlob(d.ik)}}

/* ---------- أداة النص: كتابة بالكيبورد + تحريك الصندوق ---------- */
const TXF='system-ui,-apple-system,"Segoe UI",Tahoma,Arial,sans-serif',TPAD=8,TLH=1.35;
const isRtl=t=>{const m=String(t).match(/[A-Za-z\u0590-\u08FF]/);return !!m&&/[\u0590-\u08FF]/.test(m[0])};
function drawText(x,s){x.save();x.fillStyle=s.c;x.font=s.z+'px '+TXF;x.textBaseline='top';const mw=Math.max(40,s.w-2*TPAD);let y=s.y+TPAD;
String(s.t).split('\n').forEach(par=>{const rt=isRtl(par);x.direction=rt?'rtl':'ltr';x.textAlign=rt?'right':'left';const ax=rt?s.x+s.w-TPAD:s.x+TPAD,out=[];let line='';
par.split(' ').forEach(w=>{const t=line?line+' '+w:w;if(line&&x.measureText(t).width>mw){out.push(line);line=w}else line=t});out.push(line);
out.forEach(l=>{x.fillText(l,ax,y);y+=s.z*TLH})});x.restore()}
let TB=null,TI=0;
const tScale=()=>{const d=ED&&ED.d;if(!d||!d.ik)return 1;return d.ik.getBoundingClientRect().width/d.w||1};
const tFont=()=>Math.max(16,Math.round(ED.d.z*5));
function txtKeep(){if(!TB)return;const k=1/tScale(),b=TB.b;b.style.setProperty('--k',k);const top=parseFloat(b.style.top)*tScale();b.classList.toggle('low',top<64)}
function txtMake(o){txtCommit();if(!ED)return;const b=document.createElement('div');b.className='nxt';b.style.cssText='left:'+o.x+'px;top:'+o.y+'px;width:'+o.w+'px';
b.innerHTML='<div class="nxt-bar"><span class="nxt-h">✥</span><button type="button" class="nxt-ok">✓</button><button type="button" class="nxt-x">✕</button></div><div class="nxt-t" contenteditable="true" dir="auto" spellcheck="false"></div>';
const t=b.querySelector('.nxt-t');t.textContent=o.t||'';t.setAttribute('data-ph',(typeof LG==='function'&&LG()==='ar')?'اكتب هنا…':'Type here…');
t.style.cssText='font:'+o.z+'px/'+TLH+' '+TXF+';color:'+o.c+';padding:'+TPAD+'px';
ED.st.appendChild(b);TB={b,t,o:Object.assign({},o)};
['pointerdown','pointerup','pointermove','wheel'].forEach(e=>b.addEventListener(e,ev=>{if(e==='wheel')return;ev.stopPropagation()}));
b.querySelector('.nxt-ok').onclick=()=>txtCommit();b.querySelector('.nxt-x').onclick=()=>txtDrop();
t.addEventListener('keydown',ev=>{if(ev.key==='Escape'){ev.preventDefault();txtCommit()}else if(ev.key==='Enter'&&(ev.ctrlKey||ev.metaKey)){ev.preventDefault();txtCommit()}});
const h=b.querySelector('.nxt-h');let g=null;
h.addEventListener('pointerdown',ev=>{ev.preventDefault();ev.stopPropagation();try{h.setPointerCapture(ev.pointerId)}catch(_){}g={x:ev.clientX,y:ev.clientY,l:parseFloat(b.style.left),t:parseFloat(b.style.top)}});
h.addEventListener('pointermove',ev=>{if(!g)return;const d=ED.d,sc=tScale(),w=b.offsetWidth,hh=b.offsetHeight;b.style.left=Math.max(0,Math.min(d.w-w,g.l+(ev.clientX-g.x)/sc))+'px';b.style.top=Math.max(0,Math.min(d.h-hh,g.t+(ev.clientY-g.y)/sc))+'px';txtKeep()});
const up=()=>{g=null};h.addEventListener('pointerup',up);h.addEventListener('pointercancel',up);
clearInterval(TI);TI=setInterval(txtKeep,150);txtKeep();setTimeout(()=>{try{t.focus();const r=document.createRange();r.selectNodeContents(t);r.collapse(false);const q=getSelection();q.removeAllRanges();q.addRange(r)}catch(_){}},30)}
function txtDrop(){if(!TB)return;clearInterval(TI);TB.b.remove();TB=null}
function txtStyle(){if(!TB||!ED)return;const d=ED.d;TB.o.c=d.col;TB.o.z=tFont();TB.t.style.color=d.col;TB.t.style.fontSize=TB.o.z+'px'}
function txtCommit(){if(!TB)return;const{b,t,o}=TB;clearInterval(TI);TB=null;const txt=(t.innerText||'').replace(/\u00a0/g,' ').replace(/\n+$/,''),ed=ED,x=parseFloat(b.style.left),y=parseFloat(b.style.top),w=b.offsetWidth;b.remove();
if(!txt.trim()||!ed)return;const d=ed.d,s={k:'txt',t:txt,x,y,w,z:o.z,c:o.c};d.st.push(s);d.rd=[];drawStroke(d.ik.getContext('2d'),s);d.dirty=true;eSync()}
function txtAt(cx,cy){const d=ED&&ED.d;if(!d)return;const r=d.ik.getBoundingClientRect(),z=tFont();let x=(cx-r.left)*d.w/r.width,y=(cy-r.top)*d.h/r.height;const w=Math.min(d.w-20,Math.max(420,Math.round(d.w*.5)));x=Math.max(0,Math.min(d.w-w,x-20));y=Math.max(0,Math.min(d.h-z*2,y-z/2));txtMake({x,y,w,t:'',c:d.col,z})}
function txtInstall(vp){if(!document.getElementById('nxt-css')){const c=document.createElement('style');c.id='nxt-css';c.textContent='.nxt{position:absolute;z-index:6;--k:1}.nxt-t{min-height:1.4em;outline:calc(2px*var(--k)) dashed #2563eb;background:rgba(255,255,255,.3);white-space:pre-wrap;word-break:break-word;-webkit-user-select:text;user-select:text;touch-action:auto;box-sizing:border-box;text-align:start}.nxt-t:empty::before{content:attr(data-ph);opacity:.45}.nxt-bar{position:absolute;bottom:100%;left:0;display:flex;gap:calc(6px*var(--k));margin-bottom:calc(6px*var(--k));direction:ltr}.nxt.low .nxt-bar{bottom:auto;top:100%;margin:calc(6px*var(--k)) 0 0}.nxt-bar>*{width:calc(44px*var(--k))!important;height:calc(44px*var(--k))!important;min-width:0!important;padding:0!important;margin:0!important;font-size:calc(22px*var(--k))!important;line-height:1!important;border-radius:calc(10px*var(--k))!important;border:0!important;background:#2563eb!important;color:#fff!important;display:grid!important;place-items:center;cursor:pointer;box-shadow:0 2px 8px #0005}.nxt-h{cursor:grab;touch-action:none;user-select:none}.nxt-ok{background:#16a34a!important}.nxt-x{background:#dc2626!important}';document.head.appendChild(c)}
const ids=new Set();let pend=null;
vp.addEventListener('pointerdown',ev=>{ids.add(ev.pointerId);if(ids.size>1){pend=null;return}pend=(ED&&ED.d.tool==='txt')?{x:ev.clientX,y:ev.clientY}:null});
vp.addEventListener('pointermove',ev=>{if(pend&&Math.hypot(ev.clientX-pend.x,ev.clientY-pend.y)>10)pend=null});
const fin=ev=>{ids.delete(ev.pointerId);if(ev.type==='pointercancel'){pend=null;return}if(pend&&!ids.size&&ED&&ED.d.tool==='txt'){const p=pend;pend=null;if(TB)txtCommit();else txtAt(p.x,p.y)}};
vp.addEventListener('pointerup',fin);vp.addEventListener('pointercancel',fin)}

/* ---------- محرر الورقة بملء الشاشة ---------- */
window.nxOpenPaper=async()=>{const d=ensure();if(!d.inkLoaded)await loadInk(d);if(!d.bg)initCanv(d);openEd(d)};
function openEd(d){if(document.getElementById('nxe'))return;const o=document.createElement('div');o.id='nxe';
o.innerHTML=`<div class="nxe-top"><b>🎨 ورقة</b><span class="sp"></span><button id="nxe_u" data-hm-click="nxEU()">↩️</button><button id="nxe_r" data-hm-click="nxER()">↪️</button><button data-hm-click="nxEFit()">⤢</button><button data-hm-click="nxEClr()">🗑️</button><button class="pri" data-hm-click="nxEClose()">تم ✓</button></div><div class="nxe-vp"><div class="nxe-st"></div></div><div class="nxe-bt"><div class="nxe-r">${TOOLS.map(t=>`<button data-t="${t[0]}" data-hm-click="nxETool('${t[0]}')">${t[1]} ${t[2]}</button>`).join('')}<button id="nxe_g" data-hm-click="nxEG()">⚙️ الورقة</button></div><div class="nxe-r">${PAL.map(c=>`<button class="nxe-c" data-c="${c}" style="background:${c}" aria-label="لون" data-hm-click="nxECol('${c}')"></button>`).join('')}<input type="color" id="nxe_cc" value="#2563eb" data-hm-input="nxECol(this.value)"><input type="range" id="nxe_z" min="2" max="48" value="${d.z}" data-hm-input="nxEZ(this.value)"><i id="nxe_dot"></i></div><div class="nxe-r" id="nxe_g2" style="display:none"><select data-hm-change="nxEP(this.value)"><option value="blank">⬜ فاضية</option><option value="lines">📝 مسطّرة</option><option value="grid">▦ مربعات</option><option value="dots">⁝⁝ نقاط</option></select><select data-hm-change="nxEPC(this.value)"><option value="w">أبيض</option><option value="c">كريمي</option><option value="d">داكن</option></select><button data-hm-click="nxELand()">↔️ طولي/عرضي</button></div></div>`;
document.body.appendChild(o);document.body.style.overflow='hidden';
const vp=o.querySelector('.nxe-vp'),st=o.querySelector('.nxe-st'),v={s:1,x:0,y:0},P=new Map();let cur=null,pan=null,pin=null;
ED={d,o,st,v};const sels=o.querySelectorAll('select');sels[0].value=d.pp;sels[1].value=d.pc;
const apply=()=>{st.style.transform=`translate(${v.x}px,${v.y}px) scale(${v.s})`};
const mount=()=>{st.style.width=d.w+'px';st.style.height=d.h+'px';st.replaceChildren(d.bg,d.ik,d.lv);fit()};
const fit=()=>{const r=vp.getBoundingClientRect();v.s=Math.min(r.width/d.w,r.height/d.h)*.96;v.x=(r.width-d.w*v.s)/2;v.y=(r.height-d.h*v.s)/2;apply()};
ED.fit=fit;ED.mount=mount;mount();eSync();
const pt=ev=>{const r=d.ik.getBoundingClientRect();return[(ev.clientX-r.left)*d.w/r.width,(ev.clientY-r.top)*d.h/r.height,ev.pointerType==='pen'?(ev.pressure||.5):.5]};
const abort=()=>{if(cur){d.st.pop();cur=null;redraw(d);d.lv.getContext('2d').clearRect(0,0,d.w,d.h)}pan=null};
const live=()=>{const s=cur;if(s.k==='pen'||s.k==='er'){drawStroke(d.ik.getContext('2d'),s,s.n);s.n=s.p.length}else{const l=d.lv.getContext('2d');l.clearRect(0,0,d.w,d.h);drawStroke(l,s)}};
vp.onpointerdown=ev=>{ev.preventDefault();if(ev.pointerType==='pen')PENSEEN=true;if(ev.pointerType==='touch'&&PENSEEN&&cur)return;try{vp.setPointerCapture(ev.pointerId)}catch(_){}
P.set(ev.pointerId,[ev.clientX,ev.clientY]);
if(P.size===2){abort();const a=[...P.values()];pin={d:Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1])||1,c:[(a[0][0]+a[1][0])/2,(a[0][1]+a[1][1])/2],s:v.s,x:v.x,y:v.y};return}
if(P.size>2)return;
if(d.tool==='txt')return;
if(d.tool==='hand'||(ev.pointerType==='touch'&&PENSEEN)){pan=[ev.clientX,ev.clientY,v.x,v.y];return}
const s={k:d.tool,c:d.col,z:d.z,v:ev.pointerType==='pen',p:[pt(ev)],n:1};cur=s;d.st.push(s);d.rd=[];if(s.k==='pen'||s.k==='er')drawStroke(d.ik.getContext('2d'),s,1)};
vp.onpointermove=ev=>{const q=P.get(ev.pointerId);if(!q)return;q[0]=ev.clientX;q[1]=ev.clientY;
if(pin&&P.size>=2){const a=[...P.values()],dd=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]),c=[(a[0][0]+a[1][0])/2,(a[0][1]+a[1][1])/2],r=vp.getBoundingClientRect(),ns=Math.max(.15,Math.min(6,pin.s*dd/pin.d)),k=ns/pin.s;v.s=ns;v.x=c[0]-r.left-(pin.c[0]-r.left-pin.x)*k;v.y=c[1]-r.top-(pin.c[1]-r.top-pin.y)*k;apply();return}
if(pan){v.x=pan[2]+ev.clientX-pan[0];v.y=pan[3]+ev.clientY-pan[1];apply();return}
if(cur){(ev.getCoalescedEvents?ev.getCoalescedEvents():[ev]).forEach(e2=>cur.p.push(pt(e2)));if(SH.test(cur.k)&&cur.p.length>2)cur.p.splice(1,cur.p.length-2);live()}};
const end=ev=>{P.delete(ev.pointerId);if(P.size<2)pin=null;if(!P.size)pan=null;
if(cur){const s=cur;cur=null;if(SH.test(s.k)&&s.p.length<2)d.st.pop();else{if(s.k==='hl'||SH.test(s.k)){drawStroke(d.ik.getContext('2d'),s);d.lv.getContext('2d').clearRect(0,0,d.w,d.h)}d.dirty=true}eSync()}};
vp.onpointerup=vp.onpointercancel=end;
vp.addEventListener('wheel',ev=>{ev.preventDefault();const r=vp.getBoundingClientRect(),ns=Math.max(.15,Math.min(6,v.s*(ev.deltaY<0?1.12:1/1.12))),f=ns/v.s;v.x=ev.clientX-r.left-(ev.clientX-r.left-v.x)*f;v.y=ev.clientY-r.top-(ev.clientY-r.top-v.y)*f;v.s=ns;apply()},{passive:false});txtInstall(vp)}
function eSync(){if(!ED)return;const d=ED.d,o=ED.o;o.querySelectorAll('[data-t]').forEach(b=>b.classList.toggle('on',b.dataset.t===d.tool));o.querySelectorAll('.nxe-c').forEach(b=>b.classList.toggle('on',b.dataset.c===d.col));
const dot=o.querySelector('#nxe_dot'),z=Math.min(30,Math.max(6,d.z));dot.style.width=dot.style.height=z+'px';dot.style.background=d.tool==='er'?'#94a3b8':d.col;
o.querySelector('#nxe_u').style.opacity=d.st.length?1:.4;o.querySelector('#nxe_r').style.opacity=d.rd.length?1:.4;o.querySelector('.nxe-vp').style.cursor=d.tool==='hand'?'grab':d.tool==='txt'?'text':'crosshair'}
window.nxETool=t=>{if(t!=='txt')txtCommit();ED.d.tool=t;eSync()};
window.nxECol=c=>{const d=ED.d;d.col=c;if(d.tool==='er'||d.tool==='hand')d.tool='pen';txtStyle();eSync()};
window.nxEZ=v=>{ED.d.z=+v;txtStyle();eSync()};
window.nxEU=()=>{if(TB){txtDrop();return}const d=ED.d,s=d.st.pop();if(s){if(s.k==='txt'){redraw(d);d.dirty=true;d.tool='txt';txtMake({x:s.x,y:s.y,w:s.w,t:s.t,c:s.c,z:s.z})}else{d.rd.push(s);redraw(d);d.dirty=true}}eSync()};
window.nxER=()=>{txtCommit();const d=ED.d,s=d.rd.pop();if(s){d.st.push(s);redraw(d);d.dirty=true}eSync()};
window.nxEClr=()=>{txtCommit();const d=ED.d;d.st.push({k:'clr'});d.rd=[];redraw(d);d.dirty=true;eSync()};
window.nxEFit=()=>ED.fit();
window.nxEG=()=>{const g=ED.o.querySelector('#nxe_g2');g.style.display=g.style.display==='none'?'flex':'none'};
window.nxEP=v=>{const d=ED.d;d.pp=v;bgDraw(d);d.dirty=true};
window.nxEPC=v=>{const d=ED.d;d.pc=v;if(v==='d'&&d.col===PAL[0])d.col=PAL[1];else if(v!=='d'&&d.col===PAL[1])d.col=PAL[0];bgDraw(d);d.dirty=true;eSync()};
window.nxELand=()=>{const d=ED.d;if(d.st.length||d.base)return toast('غيّر الاتجاه قبل الرسم');const t=d.w;d.w=d.h;d.h=t;initCanv(d);ED.mount();d.dirty=true};
window.nxEClose=()=>{txtCommit();if(ED){ED.o.remove();ED=null}document.body.style.overflow='';nxPv()};
window.nxPaperDel=()=>{const d=ensure();if(!d.bg)initCanv(d);d.st=[];d.rd=[];d.base=null;d.inkLoaded=true;redraw(d);d.dirty=true;nxPv()};
function nxPv(){const h=document.getElementById('nx_pv');if(!h||!D)return;const d=D;h.innerHTML='';
if(d.bg&&d.dirty){if(!hasInk(d))return;const c=document.createElement('canvas');c.width=460;c.height=Math.round(d.h*460/d.w);const x=c.getContext('2d');x.drawImage(d.bg,0,0,c.width,c.height);x.drawImage(d.ik,0,0,c.width,c.height);c.onclick=nxOpenPaper;h.appendChild(c)}
else if(d.dr){const im=document.createElement('img');im.dataset.mid=d.dr;im.alt='';im.onclick=nxOpenPaper;h.appendChild(im);hydrate(h)}
else return;
const b=document.createElement('button');b.type='button';b.textContent='✕ إزالة الورقة';b.onclick=nxPaperDel;b.style.marginTop='6px';h.appendChild(b)}

/* ---------- المرفقات ---------- */
const KB=n=>n>1048576?(n/1048576).toFixed(1)+' MB':Math.max(1,Math.round((n||0)/1024))+' KB';
const kind=a=>/^image\//.test(a.t)?'i':/^video\//.test(a.t)?'v':/^audio\//.test(a.t)?'a':'f';
const ext=n=>(String(n).indexOf('.')>0?String(n).split('.').pop():'').slice(0,4).toUpperCase();
function hydrate(root){(root||document).querySelectorAll('[data-mid]').forEach(async el=>{if(el.getAttribute('src'))return;const u=await mUrl(el.dataset.mid);if(u)el.src=u+(el.dataset.t?'#t=0.1':'');else el.style.display='none'})}
function tile(a,i){const k=kind(a),m=k==='i'?`<img data-mid="${a.id}" alt="">`:k==='v'?`<video data-mid="${a.id}" data-t="1" muted playsinline preload="metadata"></video><i class="pl">▶</i>`:`<div class="fi"><b>${k==='a'?'🎵':esc(ext(a.n))||'📄'}</b></div>`;
return `<div class="nx-t" data-hm-click="nxOpen(${i})">${m}<span class="nm">${esc(a.n)} · ${KB(a.s)}</span><button type="button" class="x" aria-label="حذف" onclick="event.stopPropagation();nxRm(${i})">✕</button></div>`}
function nxList(){const h=document.getElementById('nx_at');if(!h||!D)return;h.innerHTML=D.att.map(tile).join('');hydrate(h)}
async function addFiles(fs){const d=ensure(),b=document.getElementById('nx_busy');if(b)b.style.display='block';
for(const f of fs){if(f.size>MAX){toast('⚠️ '+f.name+' أكبر من 300MB');continue}try{const id=uid();await mPut(id,f,f.name);d.att.push({id,n:f.name||'ملف',t:f.type||'',s:f.size});nxList()}catch(x){toast('⚠️ تعذر حفظ '+(f.name||'الملف')+' (المساحة ممتلئة؟)')}}
if(b)b.style.display='none';nxList()}
window.nxAdd=async inp=>{const fs=[...inp.files];inp.value='';await addFiles(fs)};
window.nxRm=i=>{const d=ensure(),a=d.att.splice(i,1)[0];if(a){if(d.orig.has(a.id))d.rm.push(a.id);else mDel(a.id)}nxList()};
window.nxCancel=()=>{const d=D;if(d)d.att.forEach(a=>{if(!d.orig.has(a.id))mDel(a.id)});D=null;ne=null;render()};
window.nxFile=async id=>{const r=await mGet(id);if(!r)return toast('الملف غير موجود');try{const f=new File([r.blob],r.n||'file',{type:r.t});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f]});return}}catch(x){}
const u=URL.createObjectURL(r.blob),a=document.createElement('a');a.href=u;a.download=r.n||'file';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000)};
function viewer(list,i){let k=i;const o=document.createElement('div');o.id='nxv';
o.innerHTML='<div class="bar"><span></span><button class="s">⬇️</button><button class="c">✕</button></div><div class="mid"></div>';document.body.appendChild(o);
const m=o.querySelector('.mid'),nm=o.querySelector('span'),show=async()=>{const a=list[k],u=await mUrl(a.id);m.innerHTML='';nm.textContent=(k+1)+'/'+list.length+' · '+a.n;if(!u)return;const el=document.createElement(kind(a)==='v'?'video':'img');el.src=u;if(el.tagName==='VIDEO'){el.controls=true;el.autoplay=true;el.playsInline=true}m.appendChild(el);
if(list.length>1)['‹','›'].forEach((t,j)=>{const b=document.createElement('button');b.textContent=t;b.className='nv '+(j?'r':'l');b.onclick=()=>{k=(k+(j?1:-1)+list.length)%list.length;show()};m.appendChild(b)})};
o.querySelector('.c').onclick=()=>o.remove();o.querySelector('.s').onclick=()=>nxFile(list[k].id);show()}
window.nxOpen=i=>{const d=ensure(),a=d.att[i];if(!a)return;const k=kind(a);if(k==='i'||k==='v'){const L=d.att.filter(z=>/^(image|video)\//.test(z.t));viewer(L,L.indexOf(a))}else nxFile(a.id)};
const allOf=x=>(x.dr?[{id:x.dr,t:'image/png',n:'ورقة.png',s:0}]:[]).concat(x.att||[]);
window.nxCV=(nid,id)=>{const n=(S.notes||[]).find(y=>y.id===nid);if(!n)return;const L=allOf(n).filter(z=>/^(image|video)\//.test(z.t));viewer(L,Math.max(0,L.findIndex(z=>z.id===id)))};
const _nd=window.nd;window.nd=nd=function(id){const n=(S.notes||[]).find(y=>y.id===id);_nd.apply(this,arguments);if(n)setTimeout(()=>{if(!(S.notes||[]).some(y=>y.id===id))ids(n).forEach(mDel)},12000)};

/* ---------- محرر النص ---------- */
function curEl(){const s=getSelection();let n=s&&s.anchorNode;return n&&(n.nodeType===3?n.parentNode:n)}
function ckOn(ed){const m=curEl(),u=m&&m.closest&&m.closest('ul');if(u&&ed.contains(u)){u.classList.add('ck');u.querySelectorAll('li').forEach(l=>l.setAttribute('data-d','0'))}}
window.nxCmd=c=>{const ed=document.getElementById('n_rx');if(!ed)return;ed.focus();try{document.execCommand('styleWithCSS',false,true)}catch(_){}
if(c==='h'){const e1=curEl();document.execCommand('formatBlock',false,e1&&e1.closest&&e1.closest('h3')?'div':'h3')}
else if(c==='ck'){const e1=curEl(),u=e1&&e1.closest&&e1.closest('ul');if(u&&ed.contains(u)&&!u.classList.contains('ck'))ckOn(ed);else{document.execCommand('insertUnorderedList');ckOn(ed)}}
else document.execCommand(c);nxIn()};
window.nxCp=()=>{const p=document.getElementById('nx_cp');if(p)p.style.display=p.style.display==='none'?'block':'none'};
window.nxClr2=(k,c)=>{const ed=document.getElementById('n_rx');if(!ed)return;ed.focus();try{document.execCommand('styleWithCSS',false,true);document.execCommand(k==='fg'?'foreColor':'hiliteColor',false,c)}catch(_){}nxIn()};
window.nxIn=()=>{const ed=document.getElementById('n_rx');if(!ed)return;if(!ed.textContent&&!ed.querySelector('li'))ed.innerHTML='';ensure().rx=ed.innerHTML};
window.nxKey=ev=>{if(ev.key==='Enter')setTimeout(()=>{const e1=curEl(),li=e1&&e1.closest&&e1.closest('ul.ck>li');if(li)li.setAttribute('data-d','0')},0)};
window.nxPaste=ev=>{const cd=ev.clipboardData;if(!cd)return;const fs=[...(cd.files||[])];ev.preventDefault();if(fs.length){addFiles(fs);return}document.execCommand('insertText',false,cd.getData('text/plain'))};
document.addEventListener('click',ev=>{const li=ev.target.closest&&ev.target.closest('ul.ck>li');if(!li)return;const r=li.getBoundingClientRect(),rtl=getComputedStyle(li).direction==='rtl',dx=rtl?r.right-ev.clientX:ev.clientX-r.left;if(dx>36||dx<0)return;ev.preventDefault();li.setAttribute('data-d',li.getAttribute('data-d')==='1'?'0':'1');
const box=li.closest('[data-nid]');if(box){const n=(S.notes||[]).find(y=>y.id===box.dataset.nid);if(n){n.rx=enc(box.innerHTML);n.x=plain(box).trim();save()}}else if(li.closest('#n_rx'))nxIn()},true);

/* ---------- بطاقة الملاحظة + شاشة الملاحظات ---------- */
window.ncard=ncard=function(x){const c=/^#[0-9a-fA-F]{3,8}$/.test(x.c)?x.c:NC8[0];
const body=x.rx?`<div class="nx-rx" data-nid="${x.id}">${san(dec(x.rx))}</div>`:`<div style="white-space:pre-wrap;margin-top:4px">${e(x.x)}</div>`;
const media=allOf(x).map(a=>{const k=kind(a);return k==='i'?`<img data-mid="${a.id}" data-hm-click="nxCV('${x.id}','${a.id}')" alt="">`:k==='v'?`<video data-mid="${a.id}" controls playsinline preload="metadata"></video>`:k==='a'?`<audio data-mid="${a.id}" controls preload="metadata"></audio>`:`<button class="tag" data-hm-click="nxFile('${a.id}')">📄 ${esc(a.n)} · ${KB(a.s)}</button>`}).join('')+(x.img?`<img class="nimg" src="${x.img}" alt="" data-hm-click="pdView('${x.id}')">`:'');
return `<div class="nt" style="--nc:${c}"><div class="row sp" style="flex-wrap:nowrap"><b>${x.pin?'📌 ':''}${e(x.t)}</b><span class="mut" style="white-space:nowrap">${(x.sc&&x.sc!=='d')?(x.sc==='p'?'♾️ ':'🗓️ ')+NSC[x.sc]:fd(x.d)}</span></div>${x.h&&hb(x.h)?`<span class="tag" style="background:#fff9">${e(hb(x.h).name)}</span>`:''}${window.nrmTag?nrmTag(x):''}${body}${media?`<div class="nx-cm">${media}</div>`:''}<div class="row" style="margin-top:6px"><button onclick="ne='${x.id}';tab='notes';render();scrollTo(0,0)">تعديل</button><button onclick="npin('${x.id}')">${x.pin?'إلغاء التثبيت':'تثبيت'}</button><button data-hm-click="nd('${x.id}')">حذف</button></div></div>`};

window.vNotes=vNotes=function(){const N=S.notes=S.notes||[],nt=ne?N.find(x=>x.id===ne)||{}:{};if(ne&&nt.c)nco=nt.c;const d=ensure();
const L=N.filter(x=>nvis(x,date)&&(!nq||((x.t||'')+(x.x||'')).includes(nq))).sort((a,b)=>(b.pin||0)-(a.pin||0)||(a.d<b.d?1:-1));
const B=[['bold','<b>B</b>','عريض'],['italic','<i>I</i>','مائل'],['underline','<u>U</u>','تحته خط'],['strikeThrough','<s>S</s>','يتوسطه خط'],['h','H','عنوان'],['insertUnorderedList','•','نقاط'],['insertOrderedList','1.','ترقيم'],['ck','☑','قائمة مهام']].map(a=>`<button type="button" title="${a[2]}" aria-label="${a[2]}" onmousedown="event.preventDefault()" data-hm-click="nxCmd('${a[0]}')">${a[1]}</button>`).join('')+`<button type="button" aria-label="ألوان" onmousedown="event.preventDefault()" data-hm-click="nxCp()">🎨</button><button type="button" title="مسح التنسيق" onmousedown="event.preventDefault()" data-hm-click="nxCmd('removeFormat')">🧹</button>`;
const sw=(k,c)=>`<button type="button" class="sw" style="background:${c}" onmousedown="event.preventDefault()" data-hm-click="nxClr2('${k}','${c}')"></button>`;
const cp=`<div id="nx_cp" class="nx-cp" style="display:none"><div>${PAL.filter(c=>c!==PAL[1]).map(c=>sw('fg',c)).join('')}<span>لون الخط</span></div><div>${HL.map(c=>sw('bg',c)).join('')}<button type="button" class="sw" onmousedown="event.preventDefault()" data-hm-click="nxClr2('bg','transparent')">∅</button><span>تمييز</span></div></div>`;
return `<h2>📝 ملاحظات ${date===T?'اليوم':fd(date)}</h2><div class="row sp"><button onclick="date=addD(date,-1);render()">اليوم السابق</button><button onclick="date=T;render()">اليوم</button><button onclick="date=addD(date,1);render()">اليوم التالي</button></div>
<div class="card" id="nx_card" style="margin-top:8px" ondragover="event.preventDefault();this.classList.add('nx-dz')" ondragleave="this.classList.remove('nx-dz')" ondrop="event.preventDefault();this.classList.remove('nx-dz');nxAdd({files:event.dataTransfer.files,value:''})">
<input id="n_t" placeholder="العنوان" value="${e(d.t)}" oninput="nxD().t=this.value">
<div class="nx-tbr">${B}</div>${cp}
<div id="n_rx" class="nx-ed" contenteditable="true" dir="auto" data-ph="اكتب ملاحظتك…" data-hm-input="nxIn()" onkeydown="nxKey(event)" onpaste="nxPaste(event)">${d.rx}</div>
<div class="row" style="margin-top:8px"><button type="button" data-hm-click="nxOpenPaper()">🎨 ورقة كتابة / رسم</button><button type="button" onclick="document.getElementById('nx_f0').click()">📷 كاميرا</button><button type="button" onclick="document.getElementById('nx_f1').click()">🖼️ صور / فيديو</button><button type="button" onclick="document.getElementById('nx_f2').click()">📎 ملفات</button></div>
<input id="nx_f0" type="file" accept="image/*" capture="environment" style="display:none" data-hm-change="nxAdd(this)"><input id="nx_f1" type="file" accept="image/*,video/*" multiple style="display:none" data-hm-change="nxAdd(this)"><input id="nx_f2" type="file" multiple style="display:none" data-hm-change="nxAdd(this)">
<div id="nx_pv" class="nx-pv"></div><div id="nx_busy" class="mut" style="display:none;margin-top:6px">⏳ جارٍ حفظ المرفقات…</div><div id="nx_at" class="nx-at"></div>
<select id="n_h" style="margin-top:6px"><option value="">بدون ربط بعادة</option>${S.habits.map(b=>`<option value="${b.id}" ${nt.h===b.id?'selected':''}>${e(b.name)}</option>`).join('')}</select>${nscSel('n_sc',nt.sc)}${window.nrmUI?nrmUI(nt):''}
<div class="row sp" style="margin-top:8px">${dots()}<div class="row"><button class="pri" data-hm-click="ns()">${ne?'حفظ':'إضافة'}</button>${ne?'<button data-hm-click="nxCancel()">إلغاء</button>':''}</div></div></div>
<input placeholder="بحث في الملاحظات" value="${e(nq)}" onchange="nq=this.value;render()"><div class="ng" style="margin-top:10px">${L.map(ncard).join('')||'<div class="card mut">لا توجد ملاحظات لهذا اليوم.</div>'}</div>`};

window.ns=ns=async function(){try{const N=S.notes=S.notes||[],d=ensure(),t=($('#n_t').value||'').trim(),ed=document.getElementById('n_rx'),html=san(ed?ed.innerHTML:d.rx),tmp=document.createElement('div');tmp.innerHTML=html;const x=plain(tmp).trim();
let dr=d.dr,di=d.di,ink=null;if(d.bg&&d.dirty)ink=hasInk(d);const hasPaper=ink===null?!!d.di:ink;
if(!t&&!x&&!d.att.length&&!hasPaper)return toast('اكتب شيئًا');
if(ink===true){const b=await exportPaper(d),a=uid(),c=uid();await mPut(a,b.comp,'ورقة.png');await mPut(c,b.ink,'ink.png');if(d.dr)d.rm.push(d.dr);if(d.di)d.rm.push(d.di);dr=a;di=c}
else if(ink===false){if(d.dr)d.rm.push(d.dr);if(d.di)d.rm.push(d.di);dr='';di=''}
const o={t,x,rx:enc(html),h:$('#n_h').value,c:nco,sc:($('#n_sc')||{}).value||'d',att:d.att,dr,di,pp:d.pp,pc:d.pc,rm:(($('#n_rm')||{}).value||''),rr:(($('#n_rr')||{}).value||'')};
if(o.rm&&!o.rr&&new Date(o.rm).getTime()<Date.now()-60000)return toast(window.nrmT?nrmT('⏰ وقت التذكير فات — اختر وقتًا قادمًا','⏰ Reminder time has passed — pick a future time'):'⏰ وقت التذكير فات');
try{if(o.rm&&window.Notification&&Notification.permission==='default')Notification.requestPermission()}catch(x){}
if(ne){const ex=N.find(y=>y.id===ne);o.rd=(ex&&ex.rm===o.rm&&ex.rr===o.rr)?ex.rd:'';Object.assign(ex,o);ne=null}else{o.rd='';N.unshift(Object.assign({id:'n'+Date.now(),d:date},o))}
d.rm.forEach(mDel);D=null;save();render()}catch(x){console.error(x);toast('⚠️ تعذر حفظ الملاحظة')}};

const R=window.render;window.render=render=function(){const r=R.apply(this,arguments);mount();return r};
function mount(){try{if(typeof tab!=='undefined'&&tab==='notes'){ensure();nxPv();nxList()}hydrate(document)}catch(x){console.error('nx',x)}}

const st=document.createElement('style');st.id='nx-css';st.textContent=`
.nx-tbr{display:flex;gap:4px;flex-wrap:wrap;margin-top:6px}.nx-tbr button{min-width:34px;padding:5px 8px;font-size:.9rem}
.nx-ed{min-height:140px;max-height:55vh;overflow:auto;padding:10px;border:1px solid var(--ln);border-radius:12px;line-height:1.9;outline:none;margin-top:6px;word-break:break-word}.nx-ed:focus{border-color:var(--ac)}.nx-ed:empty::before{content:attr(data-ph);opacity:.5}
.nx-cp{margin-top:6px;padding:6px 8px;border:1px dashed var(--ln);border-radius:12px}.nx-cp>div{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin:4px 0}.nx-cp span{font-size:.75rem;opacity:.7}
.sw{width:24px;height:24px;min-width:24px;border-radius:50%;border:2px solid #0003;padding:0!important;font-size:.7rem}
.nx-rx{margin-top:4px;line-height:1.8;word-break:break-word}.nx-rx h3,.nx-ed h3{margin:.3em 0;font-size:1.15rem}.nx-rx ul,.nx-rx ol,.nx-ed ul,.nx-ed ol{margin:.2em 0;padding-inline-start:1.4em}
ul.ck{list-style:none;padding-inline-start:0!important}ul.ck>li{position:relative;padding-inline-start:30px;min-height:24px;margin:3px 0}
ul.ck>li::before{content:'';position:absolute;inset-inline-start:2px;top:.35em;width:18px;height:18px;border:2px solid #64748b;border-radius:6px;box-sizing:border-box;cursor:pointer}
ul.ck>li[data-d="1"]::before{content:'✓';background:#16a34a;border-color:#16a34a;color:#fff;font-size:12px;line-height:14px;text-align:center}ul.ck>li[data-d="1"]{opacity:.65;text-decoration:line-through}
.nx-pv canvas,.nx-pv img{width:100%;max-width:340px;display:block;margin-top:8px;border-radius:10px;box-shadow:0 0 0 1px var(--ln);cursor:pointer;background:#fff}
.nx-at{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px;margin-top:8px}
.nx-t{position:relative;aspect-ratio:1;border-radius:12px;overflow:hidden;background:#0001;border:1px solid var(--ln);display:flex;align-items:center;justify-content:center;cursor:pointer}.nx-t img,.nx-t video{width:100%;height:100%;object-fit:cover}
.nx-t .fi b{display:block;font-size:.95rem;padding:6px 10px;border-radius:8px;background:var(--ac);color:#fff}
.nx-t .nm{position:absolute;inset-inline:0;bottom:0;font-size:.62rem;padding:2px 4px;background:#000a;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.nx-t .pl{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#fff;font-size:1.4rem;text-shadow:0 1px 6px #000;font-style:normal;pointer-events:none}
.nx-t .x{position:absolute;top:3px;inset-inline-start:3px;background:#000b;color:#fff;border:0;border-radius:50%;width:22px;height:22px;min-width:22px;padding:0;font-size:.7rem;line-height:22px}
.nx-dz{outline:2px dashed var(--ac);outline-offset:2px}
.nx-cm img,.nx-cm video{width:100%;border-radius:10px;display:block;margin-top:6px;background:#fff;cursor:zoom-in}.nx-cm audio{width:100%;margin-top:6px}.nx-cm .tag{margin:4px 0 0 4px}
#nxe{position:fixed;inset:0;z-index:100001;background:#0f172a;display:flex;flex-direction:column;color:#fff;padding-top:env(safe-area-inset-top)}
.nxe-top{display:flex;gap:6px;align-items:center;padding:8px 10px}.nxe-top .sp{flex:1}
.nxe-vp{flex:1;position:relative;overflow:hidden;touch-action:none;background:#1e293b}.nxe-st{position:absolute;left:0;top:0;transform-origin:0 0;box-shadow:0 4px 24px #0008}.nxe-st canvas{position:absolute;left:0;top:0;width:100%;height:100%}
.nxe-bt{padding:6px 8px calc(6px + env(safe-area-inset-bottom));background:#111827;display:flex;flex-direction:column;gap:6px}.nxe-r{display:flex;gap:6px;align-items:center;overflow-x:auto;flex-wrap:nowrap}
#nxe button,#nxe select{flex:none;padding:6px 10px;font-size:.9rem;border-radius:10px;border:1px solid #334155;background:#1f2937;color:#fff}#nxe .on{background:var(--ac,#2563eb);border-color:var(--ac,#2563eb)}
#nxe .nxe-c{width:28px;height:28px;min-width:28px;padding:0;border-radius:50%;border:2px solid #fff6}#nxe .nxe-c.on{outline:3px solid #fff}
#nxe input[type=color]{width:34px;height:30px;padding:0;border:0;background:none;flex:none}#nxe input[type=range]{flex:1;min-width:90px}#nxe_dot{flex:none;display:inline-block;border-radius:50%;background:#fff}
#nxv{position:fixed;inset:0;background:#000e;z-index:100002;display:flex;flex-direction:column}#nxv .bar{display:flex;gap:8px;align-items:center;padding:calc(8px + env(safe-area-inset-top)) 12px 8px;color:#fff}#nxv .bar span{flex:1;font-size:.85rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#nxv .mid{flex:1;display:flex;align-items:center;justify-content:center;min-height:0;position:relative}#nxv .mid img,#nxv .mid video{max-width:100%;max-height:100%;background:#fff}
#nxv .nv{position:absolute;top:50%;transform:translateY(-50%);font-size:1.6rem;background:#0008;color:#fff;border:0;border-radius:50%;width:42px;height:42px;padding:0}#nxv .nv.l{left:8px}#nxv .nv.r{right:8px}`;
document.head.appendChild(st);
try{mount()}catch(x){}
}catch(x){console.error('hm-notes-media',x)}})();
