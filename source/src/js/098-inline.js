
(function(){
const clamp=(v,a=0,b=100)=>Math.max(a,Math.min(b,v)),num=v=>{const n=parseFloat(v);return isFinite(n)?n:null},avg=a=>a.reduce((x,y)=>x+y,0)/a.length;
const NUT=/تغذ|أكل|طعام|ماء|مياه|سكر|دايت|water|diet|food|eat/i,WGT={discipline:.35,consistency:.15,sleep:.12,focus:.1,quality:.1,energy:.08,nutrition:.1};
const wavg=(r,f)=>{const w=r.reduce((s,x)=>s+PW[x.b.prio],0);return w?r.reduce((s,x)=>s+PW[x.b.prio]*f(x.s),0)/w:null};
const sleepScore=h=>h>=7&&h<=9?100:h<7?clamp(100-(7-h)*20):clamp(100-(h-9)*15);
const col=v=>v>=80?'var(--hm-ok)':v>=60?'var(--hm-gold)':'var(--hm-bad)',dot=v=>v>=80?'🟢':v>=60?'🟡':'🔴';
const scoreOf=ds=>{const r=H().map(b=>({b,s:hs(b,ds)})).filter(x=>x.s!=null);if(!r.length)return null;const C={};
C.discipline={l:'الانضباط',v:Math.round(wavg(r,s=>s.rate)*100)};C.consistency={l:'الاستمرارية',v:Math.round(avg(r.map(x=>x.s.cons))*100)};
const qs=r.filter(x=>x.s.q>0);if(qs.length)C.quality={l:'جودة التنفيذ',v:Math.round(avg(qs.map(x=>x.s.q))*10)};
const ens=r.filter(x=>x.s.en>0);if(ens.length)C.energy={l:'الطاقة',v:Math.round(avg(ens.map(x=>x.s.en))*10)};
const dd=ds.filter(d=>d<=T),sl=dd.map(d=>num((S.days[d]||{}).sleep)).filter(v=>v!=null);if(sl.length>=2){const m=avg(sl);C.sleep={l:'النوم',v:Math.round(sleepScore(m)),raw:m}}
const fr=dd.map(d=>num((S.days[d]||{}).focus)).filter(v=>v!=null);let fv=null;if(fr.length>=2)fv=avg(fr)*10;else{const fm=dd.map(d=>+((S.focus||{})[d])||0);if(fm.some(x=>x>0))fv=clamp(avg(fm)/60*100)}if(fv!=null)C.focus={l:'التركيز',v:Math.round(fv)};
const nr=r.filter(x=>NUT.test(x.b.name));if(nr.length)C.nutrition={l:'التغذية',v:Math.round(wavg(nr,s=>s.rate)*100)};
let sw=0,ss=0,due=0,done=0;for(const k in C){sw+=WGT[k];ss+=WGT[k]*C[k].v}ds.forEach(d=>{if(d>T)return;const q=dayStat(d);due+=q.due;done+=q.done});try{const fp=window.__hmFlexProg(ds);due+=fp.due;done+=fp.done}catch(e){}const completion=due?Math.round(done*100/due):null;return{score:completion,performance:sw?Math.round(ss/sw):null,completion,due,done,C,r}};
const ACT={sleep:'ثبّت موعد نومك لمدة 3 أيام متتالية (نفس الساعة).',consistency:'اربط كل عادة بمحفز ثابت في يومك حتى لا تعتمد على المزاج.',quality:'ركّز على جودة التنفيذ: اجعل عادة واحدة «طبيعي» بدل أربع «أدنى».',energy:'ضع أصعب عادة في وقت طاقتك الأعلى ونفّذ الباقي بالنسخة الدنيا عند التعب.',focus:'احجز جلسة تركيز 25 دقيقة يوميًا بلا موبايل.',nutrition:'جهّز وجباتك مسبقًا وحدّد وقتًا ثابتًا لعادات التغذية.',discipline:null};
let cache={k:'',v:null};
const compute=P=>{const key=[P.ds[0],P.ds.length,T,((()=>{let n=0,t=0;for(const d in S.logs){const o=S.logs[d];for(const k in o){n++;t+=(o[k]&&o[k].l)||0}}return n+'|'+t})()),S.habits.map(h=>h.id+(h.ar?'x':'')).join(',')].join('~');if(cache.k===key)return cache.v;
const n=P.ds.length,pd=rng(addD(P.ds[0],-n),n),p2=rng(addD(P.ds[0],-2*n),n),cur_=scoreOf(P.ds);if(!cur_){cache={k:key,v:null};return null}
const prev=scoreOf(pd),prev2=scoreOf(p2),w0=wStart(T),wk=[];for(let i=5;i>=0;i--){const ds=rng(addD(w0,-7*i),7),sc=scoreOf(ds);wk.push({d:ds[0],s:sc?sc.score:null})}
const pts_=wk.map((x,i)=>[i,x.s]).filter(x=>x[1]!=null);let slope=0;if(pts_.length>=3){const mx=avg(pts_.map(p=>p[0])),my=avg(pts_.map(p=>p[1]));let a=0,b=0;pts_.forEach(([x,y])=>{a+=(x-mx)*(y-my);b+=(x-mx)**2});slope=b?a/b:0}slope=clamp(slope,-6,6);
const last=pts_.length?pts_[pts_.length-1][1]:cur_.score,fc=[last];for(let k=1;k<=4;k++)fc.push(Math.round(clamp(last+slope*k*.8)));
const v={P,cur:cur_,prev,prev2,wk,slope,fc,nfc:pts_.length};cache={k:key,v};return v};
const build=P=>{const D=compute(P);if(!D)return null;const{cur:c,prev,prev2,wk,slope,fc,nfc}=D,d=prev?c.score-prev.score:null,d2=prev&&prev2?prev.score-prev2.score:null;
const comps=Object.entries(c.C).map(([k,o])=>({k,...o,pv:prev&&prev.C[k]?prev.C[k].v:null})).sort((a,b)=>b.v-a.v),weak=[...comps].sort((a,b)=>a.v-b.v);const lowest=weak[0];
const rr=c.r,byRate=[...rr].sort((a,b)=>a.s.rate-b.s.rate),dif=rr.map(x=>{const ps=prev?hs(x.b,rng(addD(P.ds[0],-P.ds.length),P.ds.length)):null;return{x,d:ps?Math.round((x.s.rate-ps.rate)*100):null}}).filter(z=>z.d!=null).sort((a,b)=>b.d-a.d);
const reasonsOf=h=>{const o={};P.ds.forEach(dd=>{const l=lg(dd,h.id);if(l&&l.l===0&&l.r)o[l.r]=(o[l.r]||0)+1});const k=Object.keys(o).sort((a,b)=>o[b]-o[a])[0];return k?{k,n:o[k]}:null};
let verdict=d==null?'هذه أول فترة تُقاس لك — سجّل بانتظام لتبدأ المقارنات.':d>0?`أنت تتحسن${d2!=null&&d>d2?' أسرع من الفترة الماضية':''}`:d<0?'هناك تراجع — لنصحّحه بسرعة':'أداؤك ثابت';
if(d!=null&&lowest&&lowest.v<75)verdict+=`، لكن نقطة الضعف الرئيسية الآن: ${lowest.l}.`;else if(d!=null)verdict+='.';
const acts=[];if(lowest&&lowest.k!=='discipline'&&lowest.v<80)acts.push(ACT[lowest.k]);const wh=byRate[0];if(wh&&wh.s.rate<.8){const rs=reasonsOf(wh.b);acts.push(`ابدأ غدًا بالنسخة الدنيا من «${wh.b.name}» قبل أي شيء${rs?` (سبب التعثر: ${rs.k})`:''}.`)}
if(!acts.length)acts.push('حافظ على نظامك وارفع جودة التنفيذ في عادة واحدة فقط هذا الأسبوع.');
const bd=lowest&&lowest.pv!=null?lowest.v-lowest.pv:null,im=dif[0]&&dif[0].d>=5?dif[0]:null;
const ins=[d==null?'':`${d>0?'أداؤك ارتفع':d<0?'أداؤك انخفض':'أداؤك ثابت'} ${d?Math.abs(d)+(Math.abs(d)>=3&&Math.abs(d)<=10?' نقاط':' نقطة'):''} ${d>0?'🔥':''}`.trim(),im?`أقوى تحسن: «${im.x.b.name}» +${im.d}%`:'',lowest?`أكبر نقطة ضعف: ${lowest.l} ${lowest.v}${bd!=null&&bd!==0?` (${bd>0?'+':'−'}${Math.abs(bd)}%)`:''}`:'',`توصيتي: ${acts[0]}`].filter(Boolean);
const why=weak.filter(z=>z.v<80).slice(0,2).map(z=>z.l);
const bars=wk.map((z,i)=>{const x=10+i*54,h=z.s==null?3:Math.max(4,z.s*.6),cc=z.s==null?'#7b879933':col(z.s);return`<rect x="${x}" y="${70-h}" width="36" height="${h}" rx="7" fill="${cc}"/><text x="${x+18}" y="${70-h-4}" text-anchor="middle" font-size="10" fill="currentColor">${z.s==null?'':z.s}</text><text x="${x+18}" y="86" text-anchor="middle" font-size="9" fill="currentColor" opacity=".6">${+z.d.slice(8)}/${+z.d.slice(5,7)}</text>`}).join('');
const chain=fc.map((v,i)=>`<span class="an-fc ${i===0?'now':''}">${v}</span>`).join('<span class="an-ar">←</span>');
const stk=S.habits.filter(h=>!h.ar&&T>=h.created).map(h=>({h:ver(h,T),c:cur(h),m:streak(h)})).sort((a,b)=>b.c-a.c).slice(0,5);
const wk3=byRate.filter(x=>x.s.rate<1).slice(0,3);
const html=`<div id="an-top">
<div class="an-hero"><div class="an-sc"><b>${c.score}</b><span>/100</span></div><div class="an-meta">${d==null?'<span class="an-pill">—</span>':`<span class="an-pill ${d>=0?'up':'dn'}">${d>0?'▲ +':d<0?'▼ ':'= '}${d}</span> <small>عن الفترة السابقة (${prev.score})</small>`}</div><div class="an-vd">🧠 ${e(verdict)}</div><div class="an-btns"><button data-hm-click="hmScr('an-next','','start')">⚡ خطة التحسين</button><button class="alt" data-hm-click="hmGo('coach')">اسأل المدرب 🧠</button></div></div>
<section class="hm-sec"><div class="hm-h"><span>📈 PROGRESS</span><small>آخر 6 أسابيع</small></div><div class="hm-box"><svg viewBox="0 0 340 92" width="100%" style="display:block">${bars}</svg>${d==null?'':`<div class="an-cmp"><span>هذه الفترة <b>${c.score}</b></span><span>السابقة <b>${prev.score}</b></span><span class="${d>=0?'up':'dn'}">${d>=0?'📈 +':'📉 '}${d}</span></div>`}</div></section>
<section class="hm-sec"><div class="hm-h"><span>🧠 MENTALITY INSIGHT</span><button class="hm-lnk" data-hm-click="hmGo('coach')">اسأل المدرب ›</button></div><div class="hm-box coach">${ins.map(t=>`<div>${e(t)}</div>`).join('')}</div></section>
<section class="hm-sec"><div class="hm-h"><span>📊 PERFORMANCE</span><small>سبب النتيجة</small></div><div class="hm-box">${comps.map(z=>`<div class="an-row"><span>${dot(z.v)} ${z.l}</span><div class="hm-bar"><i style="width:${z.v}%;background:${col(z.v)}"></i></div><b>${z.v}</b></div>`).join('')}<div class="hm-sub" style="margin-top:8px">${why.length?`سبب انخفاض نتيجتك: <b>${why.join(' و')}</b>.`:'كل المحاور قوية. استمر. 👏'}</div></div>
<div class="hm-box" style="margin-top:8px">${rr.slice().sort((a,b)=>b.s.score-a.s.score).map(x=>`<div class="an-row"><span>${e(x.b.ic||'🎯')} ${e(x.b.name)}</span><div class="hm-bar"><i style="width:${x.s.score}%;background:${col(x.s.score)}"></i></div><b>${x.s.score}</b></div>`).join('')}</div></section>
<section class="hm-sec"><div class="hm-h"><span>🔥 HABIT STREAKS</span></div><div class="hm-box">${stk.map(z=>`<div class="an-row"><span>${e(z.h.ic||'🎯')} ${e(z.h.name)}</span><b>🔥 ${z.c}</b><small class="hm-sub">الأطول ${z.m}</small></div>`).join('')||'<span class="hm-sub">لا بيانات بعد</span>'}</div></section>
<section class="hm-sec"><div class="hm-h"><span>🎯 WEAK HABITS</span><small>أكثر 3 تحتاج تدخل</small></div>${wk3.map(x=>{const rs=reasonsOf(x.b),tip=rs&&SUG[rs.k]?SUG[rs.k]:'صغّر الحد الأدنى واربطها بعادة ثابتة.';return`<div class="hm-box" style="margin-bottom:8px;border-inline-start:4px solid ${col(Math.round(x.s.rate*100))}"><div class="row sp"><b>${e(x.b.name)}</b><b>${Math.round(x.s.rate*100)}%</b></div><div class="hm-sub">${rs?`أكثر سبب: ${e(rs.k)} (${rs.n}×) · `:''}${e(tip)}</div></div>`}).join('')||'<div class="hm-box hm-sub">لا توجد عادات ضعيفة في هذه الفترة 👏</div>'}</section>
<section class="hm-sec"><div class="hm-h"><span>🔮 FORECAST</span><small>${nfc>=3?'تقدير من اتجاهك':'يحتاج 3 أسابيع'}</small></div><div class="hm-box">${nfc>=3?`<div class="an-chain">${chain}</div><div class="hm-sub" style="margin-top:8px">${Math.abs(slope)<.3?`إذا حافظت على معدلك الحالي ستبقى قرابة <b>${fc[4]}/100</b>.`:slope>0?`إذا حافظت على معدلك الحالي، متوقع تصل إلى <b>${fc[4]}/100</b> خلال 4 أسابيع.`:`إذا استمر هذا الاتجاه قد تنزل إلى <b>${fc[4]}/100</b> خلال 4 أسابيع — تدخّل مبكرًا.`}</div>`:'<div class="hm-sub">سجّل 3 أسابيع على الأقل لنتمكن من توقع اتجاهك.</div>'}</div></section>
<section class="hm-sec" id="an-next"><div class="hm-h"><span>⚡ NEXT ACTION</span><small>أهم شيء تفعله غدًا</small></div><div class="hm-box an-next"><b>${e(acts[0])}</b>${acts.slice(1).map(t=>`<div class="hm-sub" style="margin-top:6px">• ${e(t)}</div>`).join('')}</div></section></div>`;return html};
window.an=function(){try{const v=document.getElementById('v');if(!v)return;if(tab!=='week'||(S.set&&S.set.lite)||v.querySelector('#an-top'))return;
const nav=[...v.children].find(c=>c.classList.contains('row')&&c.classList.contains('sp')&&c.querySelector('h3')&&c.querySelectorAll('button').length===2);if(!nav)return;
const B=build(pr());if(!B)return;nav.insertAdjacentHTML('afterend',B);const top=v.querySelector('#an-top'),seg=v.querySelector(':scope>.seg'),keep=new Set([seg,nav,top].filter(Boolean));
const rv=[...v.children].find(c=>c.tagName==='H2'&&/^\s*(المراجعة|مراجعة)/.test(c.textContent));if(rv){keep.add(rv);const nx=rv.nextElementSibling;if(nx&&nx.classList.contains('card'))keep.add(nx)}
const rest=[...v.children].filter(c=>!keep.has(c));if(rest.length){const d=document.createElement('details');d.className='an-all';d.innerHTML='<summary>📚 التفاصيل الكاملة (الرسوم والأهداف والتشخيص)</summary>';rest.forEach(c=>d.appendChild(c));top.after(d)}}catch(x){console.error('an',x)}};
window.__an={scoreOf,compute,build};
})();

