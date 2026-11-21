
/* ===== v+: رسم بياني للإنجازات (يومي ← شهري / ربع سنوي / سنوي) + الكؤوس والأوسمة القادمة ===== */
(function(){
const TIERS=[['Bronze','برونزي','🥉','#cd7f32',0],['Silver','فضي','🥈','#c4ccd8',700],['Gold','ذهبي','🥇','#f5b83d',3000],['Elite','النخبة','💎','#4c8dff',6000],['Legend','أسطورة','👑','#b06bff',12000]];
const tierOf=p=>{let i=0;TIERS.forEach((t,k)=>{if(p>=t[4])i=k});return i};
const pad=n=>String(n).padStart(2,'0'),isoD=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const loc=()=>{try{return LOC[LGR()]||'ar-EG'}catch(x){return'ar-EG'}};
const st0={k:'m',o:0,sel:null};window.__ach=st0;
const Hh=()=>{try{return __td.heavy()}catch(x){return{pp:0,V:{s:0,c:0,h:0,p:0},ds:0}}};
/* معلومات يوم واحد */
function dInfo(d){let n=0,dn=0,xp=0;const hs=[];try{S.habits.forEach(h=>{const s=st(h,d);if(s!==null){n++;if(s===1)dn++;hs.push({h:ver(h,d),ok:s===1})}});xp=n?(pts([d])[0]||0):0}catch(x){}
let tk=0;try{tk=(((S.days[d]||{}).tasks)||[]).filter(t=>t.d).length}catch(x){}
return{d,n,dn,xp,pct:n?Math.round(100*dn/n):0,perf:n>0&&dn===n,hs,tk,fut:d>T}}
/* حدود الفترة */
function period(k,o){const t=new Date(T+'T12:00');let y=t.getFullYear(),m=t.getMonth(),a,b,lab;
if(k==='m'){m-=o;a=new Date(y,m,1,12);b=new Date(y,m+1,0,12);lab=a.toLocaleDateString(loc(),{month:'long',year:'numeric'})}
else if(k==='q'){let q=Math.floor(m/3)-o;y+=Math.floor(q/4);q=((q%4)+4)%4;a=new Date(y,q*3,1,12);b=new Date(y,q*3+3,0,12);lab='الربع '+(q+1)+' · '+y+' ('+a.toLocaleDateString(loc(),{month:'short'})+' – '+b.toLocaleDateString(loc(),{month:'short'})+')'}
else{a=new Date(y-o,0,1,12);b=new Date(y-o,11,31,12);lab=String(y-o)}
const s=isoD(a),n=Math.round((b-a)/864e5)+1;return{s,n,lab}}
const firstDay=()=>{let m=T;try{S.habits.forEach(h=>{if(h.created<m)m=h.created})}catch(x){}return m};
const SLOT={m:14,q:7,y:4};
function chart(k,o){const P=period(k,o),ds=rng(P.s,P.n),inf=ds.map(dInfo),mx=Math.max(1,...inf.map(i=>i.xp)),w=SLOT[k],W=P.n*w,Hc=150,base=128;
let bars='',lbl='';
inf.forEach((i,ix)=>{const x=ix*w,bw=Math.max(1.5,w-(k==='y'?1:2.5));
if(i.fut){bars+=`<rect x="${x+.5}" y="${base-2}" width="${bw}" height="2" rx="1" style="fill:var(--ln)"/>`;return}
if(!i.n){bars+=`<rect x="${x+.5}" y="${base-2}" width="${bw}" height="2" rx="1" style="fill:var(--mut);opacity:.35"/>`;return}
const h=i.xp>0?Math.max(6,i.xp/mx*118):4,c=i.perf?'var(--hm-gold,#f5b83d)':i.pct>=50?'var(--hm-ok,#2fbf71)':'var(--hm-bad,#ef5b5b)';
bars+=`<rect x="${x+.5}" y="${base-h}" width="${bw}" height="${h}" rx="${Math.min(3,bw/2)}" style="fill:${c}"/>`});
inf.forEach((i,ix)=>{const dt=new Date(i.d+'T12:00'),x=ix*w+w/2;
if(k==='m'){if(dt.getDate()===1||dt.getDate()%5===0)lbl+=`<text x="${x}" y="${Hc-6}" text-anchor="middle" style="fill:var(--mut);font-size:9px">${dt.getDate()}</text>`}
else if(dt.getDate()===1){lbl+=`<text x="${ix*w+2}" y="${Hc-6}" style="fill:var(--mut);font-size:9px">${dt.toLocaleDateString(loc(),{month:'short'})}</text>`}});
return{P,inf,svg:`<svg id="acSvg" width="${W}" height="${Hc}" viewBox="0 0 ${W} ${Hc}" data-hm-click="achPick(event)" style="display:block;touch-action:pan-x"><line x1="0" y1="${base}" x2="${W}" y2="${base}" style="stroke:var(--ln)"/>${bars}${lbl}<rect id="acSel" x="-50" y="2" width="${w}" height="${base+2}" rx="3" style="fill:none;stroke:var(--a1,#4c8dff);stroke-width:1.5"/></svg>`}}
let CUR=null;
function dayBox(i){if(!i)return'<div class="ac-d mut">اضغط على أي عمود لعرض تفاصيل اليوم 👆</div>';
if(i.fut)return`<div class="ac-d"><b>${DAYS[wIdx(i.d)]} · ${fd(i.d)}</b><div class="mut">لم يأتِ بعد</div></div>`;
if(!i.n)return`<div class="ac-d"><b>${DAYS[wIdx(i.d)]} · ${fd(i.d)}</b><div class="mut">لا توجد عادات مجدولة في هذا اليوم.</div></div>`;
return`<div class="ac-d"><div class="row sp" style="flex-wrap:nowrap"><b>${DAYS[wIdx(i.d)]} · ${fd(i.d)}</b>${i.perf?'<span class="ac-pf">🌟 يوم مثالي</span>':''}</div><div style="margin:4px 0"><b>${i.dn}/${i.n}</b> عادات · <b>${i.pct}%</b> · <b style="color:var(--hm-gold,#f5b83d)">+${i.xp} XP</b>${i.tk?` · 📌 ${i.tk} مهام`:''}</div><div class="ac-hl">${i.hs.slice(0,14).map(x=>`<span class="${x.ok?'ok':'no'}">${x.ok?'✅':'❌'} ${e(x.h.name||'')}</span>`).join('')}</div></div>`}
function lad(pp){const ti=tierOf(pp);return`<div class="ac-lad">${TIERS.map((t,i)=>{const on=i<=ti,nx=i===ti+1,pr=nx?Math.min(100,Math.round(100*(pp-TIERS[ti][4])/(t[4]-TIERS[ti][4]))):0;return`<div class="${on?'on':'lk'}${i===ti?' cur':''}${nx?' nx':''}" style="--tc:${t[3]}"><b>${on?t[2]:'🔒'}</b><span>${t[0]}</span><small>${t[4].toLocaleString('en')} XP</small>${nx?`<i style="width:${pr}%"></i>`:''}</div>`}).join('')}</div>`}
function meds(){const V=Hh().V;return MD.map(([i,n,k,v])=>({i,n,k,v,c:Math.min(V[k]||0,v),ok:(V[k]||0)>=v,pr:Math.min(1,(V[k]||0)/v)}))}
function upc(){return meds().filter(m=>!m.ok).sort((a,b)=>b.pr-a.pr)}
function upHTML(list){return list.map(m=>`<div class="ac-up"><b>${m.i}</b><div style="flex:1;min-width:0"><div class="row sp" style="flex-wrap:nowrap"><span>${e(m.n)}</span><small class="mut">${m.c}/${m.v}</small></div><div class="ac-pb"><i style="width:${Math.round(m.pr*100)}%"></i></div></div></div>`).join('')}
function body(){const k=st0.k,o=st0.o,C=chart(k,o);CUR=C;const act=C.inf.filter(i=>!i.fut&&i.n>0),xp=act.reduce((s,i)=>s+i.xp,0),pf=act.filter(i=>i.perf).length,av=act.length?Math.round(act.reduce((s,i)=>s+i.pct,0)/act.length):0,best=act.slice().sort((a,b)=>b.xp-a.xp)[0],f0=firstDay(),canBack=C.P.s>f0,pp=Hh().pp;
const end=C.inf[C.inf.length-1].d,sh=(()=>{try{return shields().filter(x=>x.d>=C.P.s&&x.d<=end).sort((a,b)=>a.d<b.d?1:-1)}catch(x){return[]}})();
if(st0.sel&&!(st0.sel>=C.P.s&&st0.sel<=end))st0.sel=null;
if(!st0.sel){const td=C.inf.find(i=>i.d===T);st0.sel=td?T:(act.length?act[act.length-1].d:null)}
const selI=st0.sel?C.inf.find(i=>i.d===st0.sel):null;
const tab=(kk,n)=>`<span class="ac-t ${k===kk?'on':''}" data-hm-click="achSheet('${kk}',0)">${n}</span>`;
return`<div class="ac-w"><div class="row sp" style="flex-wrap:nowrap"><h3 style="margin:0">📈 مسار الإنجازات</h3><span class="ac-x" data-hm-click="closeSh()">✕</span></div>
<div class="ac-tabs">${tab('m','شهري')}${tab('q','ربع سنوي')}${tab('y','سنوي')}</div>
<div class="ac-nav"><span class="ac-ar ${canBack?'':'off'}" data-hm-click="${canBack?`achSheet('${k}',${o+1})`:''}">‹</span><b>${e(C.P.lab)}</b><span class="ac-ar ${o>0?'':'off'}" data-hm-click="${o>0?`achSheet('${k}',${o-1})`:''}">›</span></div>
<div class="ac-sum"><div><b>+${xp}</b><small>XP</small></div><div><b>${pf}</b><small>أيام مثالية</small></div><div><b>${av}%</b><small>متوسط الإنجاز</small></div><div><b>${best?'+'+best.xp:'—'}</b><small>أفضل يوم</small></div></div>
<div class="ac-sc" id="acSc" dir="ltr">${C.svg}</div>
<div class="ac-lg"><span><i style="background:var(--hm-gold,#f5b83d)"></i>مثالي</span><span><i style="background:var(--hm-ok,#2fbf71)"></i>50%+</span><span><i style="background:var(--hm-bad,#ef5b5b)"></i>أقل</span><span><i style="background:var(--mut);opacity:.4"></i>بلا عادات</span></div>
<div id="acDay">${dayBox(selI)}</div>
<h4 class="ac-h">🛡️ دروع هذه الفترة (${sh.length})</h4>${sh.length?`<div class="ac-hl">${sh.slice(0,12).map(x=>`<span class="ok">🛡️ ${e((window.hmShLbl&&hmShLbl(x.t))||SL[x.t]||'')} · ${fd(x.d)}${x.h?' · '+e(x.h.name||''):''}</span>`).join('')}</div>`:'<div class="mut" style="font-size:.8rem">لا دروع في هذه الفترة.</div>'}
<h4 class="ac-h">🏆 الكؤوس</h4>${lad(pp)}
<h4 class="ac-h">⏭️ الأوسمة القادمة</h4>${upHTML(upc().slice(0,6))||'<div class="mut">🎉 حصلت على كل الأوسمة!</div>'}
</div>`}
window.achSheet=function(k,o){if(k)st0.k=k;if(o!=null){st0.o=o;if(k||o===0)st0.sel=null}
let sc=0;try{sc=document.getElementById('acSc').scrollLeft}catch(x){}
window.sheet(body());
const el=document.getElementById('acSc');if(el){setTimeout(()=>{try{if(st0.o===0)el.scrollLeft=el.scrollWidth;else el.scrollLeft=0;if(sc&&k==null)el.scrollLeft=sc;const ix=CUR.inf.findIndex(i=>i.d===st0.sel);if(ix>=0)selMove(ix);const w=SLOT[st0.k];if(ix>=0){const px=ix*w;if(px<el.scrollLeft||px>el.scrollLeft+el.clientWidth-w)el.scrollLeft=Math.max(0,px-el.clientWidth/2)}}catch(x){}},30)}};
function selMove(ix){const r=document.getElementById('acSel');if(r)r.setAttribute('x',ix*SLOT[st0.k])}
window.achPick=function(ev){try{const sv=document.getElementById('acSvg'),r=sv.getBoundingClientRect(),w=SLOT[st0.k],ix=Math.max(0,Math.min(CUR.inf.length-1,Math.floor((ev.clientX-r.left)/w))),i=CUR.inf[ix];st0.sel=i.d;selMove(ix);document.getElementById('acDay').innerHTML=dayBox(i)}catch(x){console.error(x)}};
/* ---- تحسين كارت الإنجازات في الشاشة الرئيسية ---- */
function enhHome(){const sec=document.getElementById('td-ach');if(!sec||sec.dataset.ac)return;sec.dataset.ac=1;const box=sec.querySelector('.hm-box');if(!box)return;
const H=Hh(),V=H.V,all=meds(),got=all.filter(m=>m.ok),up=upc();

const bd=box.querySelector('.hm-badges'),html=`${lad(H.pp)}`;
if(bd)bd.outerHTML=html;else box.insertAdjacentHTML('beforeend',html)}
/* ---- تبويب «عرض الكل» ---- */
function enhTab(){const v=document.getElementById('v');if(!v)return;const hero=v.querySelector('.hero');if(!hero||v.querySelector('.ac-lad'))return;
hero.insertAdjacentHTML('afterend',`<div class="card"><h3 style="margin:0 0 6px">🏆 الكؤوس</h3>${lad(Hh().pp)}</div>`);
const ms=meds();v.querySelectorAll('.mg .md').forEach((el,i)=>{const m=ms[i];if(m&&!m.ok)el.insertAdjacentHTML('beforeend',`<div class="ac-pb" style="margin-top:4px"><i style="width:${Math.round(m.pr*100)}%"></i></div><small class="mut" style="font-size:.66rem">${m.c}/${m.v}</small>`)})}
const _r=render;render=function(){window.__pvSync();const r=_r.apply(this,arguments);try{if(tab==='today')enhHome();else if(tab==='ach')enhTab()}catch(x){console.error('ach',x)}return r};
const css=document.createElement('style');css.textContent=`.ac-w{max-height:84vh;overflow:auto;overscroll-behavior:contain}.ac-x{padding:6px 10px;border-radius:10px;background:var(--ln);cursor:pointer}
.ac-tabs{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:10px 0}.ac-t{text-align:center;padding:9px 4px;border-radius:12px;border:1px solid var(--ln);font-size:.85rem;cursor:pointer}.ac-t.on{background:var(--a1,#4c8dff);color:#fff;border-color:transparent;font-weight:800}
.ac-nav{display:flex;justify-content:space-between;align-items:center;margin:4px 0 8px}.ac-ar{width:38px;height:34px;display:grid;place-items:center;border-radius:10px;border:1px solid var(--ln);font-size:1.3rem;cursor:pointer}.ac-ar.off{opacity:.25;pointer-events:none}
.ac-sum{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:8px}.ac-sum div{background:color-mix(in srgb,var(--a1,#4c8dff) 10%,transparent);border-radius:12px;padding:6px 2px;text-align:center}.ac-sum b{display:block;font-size:1rem}.ac-sum small{font-size:.66rem;opacity:.75}
.ac-sc{overflow-x:auto;border:1px solid var(--ln);border-radius:14px;padding:6px 6px 0;scrollbar-width:thin}.ac-lg{display:flex;gap:10px;flex-wrap:wrap;font-size:.7rem;opacity:.8;margin:6px 2px}.ac-lg i{display:inline-block;width:9px;height:9px;border-radius:3px;margin-inline-end:4px}
.ac-d{background:var(--card);border:1px solid var(--ln);border-radius:14px;padding:10px;margin:6px 0}.ac-pf{font-size:.75rem;background:#f5b83d33;color:#f5b83d;border-radius:99px;padding:2px 9px;white-space:nowrap}
.ac-hl{display:flex;flex-wrap:wrap;gap:5px}.ac-hl span{font-size:.74rem;border-radius:99px;padding:3px 9px;border:1px solid var(--ln)}.ac-hl .ok{background:#2fbf7122}.ac-hl .no{background:#ef5b5b1c}
.ac-h{margin:14px 0 6px}.ac-lad{display:grid;grid-template-columns:repeat(5,1fr);gap:5px}.ac-lad>div{position:relative;overflow:hidden;text-align:center;border:1px solid var(--ln);border-radius:12px;padding:6px 2px;display:flex;flex-direction:column;gap:1px}.ac-lad b{font-size:1.4rem}.ac-lad span{font-size:.68rem;font-weight:800;color:var(--tc)}.ac-lad small{font-size:.58rem;opacity:.7}
.ac-lad .lk{opacity:.5}.ac-lad .cur{border-color:var(--tc);box-shadow:0 0 0 1px var(--tc) inset;opacity:1}.ac-lad .nx{opacity:.9;border-style:dashed;border-color:var(--tc)}.ac-lad i{position:absolute;inset:auto 0 0 0;height:3px;background:var(--tc)}
.ac-up{display:flex;gap:10px;align-items:center;padding:6px 0}.ac-up>b{font-size:1.4rem;width:30px;text-align:center;opacity:.7}.ac-pb{height:6px;border-radius:99px;background:var(--ln);overflow:hidden;margin-top:3px}.ac-pb i{display:block;height:100%;background:var(--a1,#4c8dff);border-radius:99px}
.ac-go{margin-top:10px;text-align:center;padding:10px;border-radius:14px;border:1px dashed var(--hm-info,#4c8dff);color:var(--hm-info,#4c8dff);font-weight:700;cursor:pointer}`;
document.head.appendChild(css);
try{render()}catch(x){}
})();
