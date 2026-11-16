/* ---- inline ---- */
(function(){
const CAT=['a Prophet (authentic hadith of Prophet Muhammad ﷺ, or a verse/story of another prophet about steadfastness)','a Companion of the Prophet or early righteous Muslim (Abu Bakr, Umar, Ali, Hasan al-Basri...)','a philosopher/thinker (Aristotle, Seneca, Marcus Aurelius, Epictetus, Ibn Khaldun...)','a famous athlete (Muhammad Ali, Jordan, Kobe, Messi, Salah, Federer, Bruce Lee...)','a writer/author on habits or discipline (James Clear, Covey, Hemingway, Gibran, Mahfouz...)','a scientist, inventor or historic leader (Edison, Einstein, Curie, Mandela, Lincoln...)','an explorer, general or artist (Michelangelo, Beethoven, Salah al-Din...)','an entrepreneur or modern thinker (Jobs, Jim Rohn, Angela Duckworth...)'];
window.fetchQ=async function(){const L=LG();S.dq=S.dq||{};const ds=rng(T,30).filter(d=>!(S.dq[d]&&S.dq[d].l===L));if(!ds.length||window.__qb||Date.now()<(window.__qn||0))return;window.__qb=1;
try{window.__qn=Date.now()+864e5;return;
const nz=s=>String(s).toLowerCase().replace(/[^\p{L}\p{N}]/gu,''),used=new Set(Object.values(S.dq).map(x=>nz(x.q))),au=new Set(),prev=Object.values(S.dq).slice(-120).map(x=>x.a).join('; '),need=ds.slice(0,20),
doy=d=>Math.floor((new Date(d+'T12:00')-new Date(d.slice(0,4)+'-01-01T12:00'))/864e5);
const r=await sm.json('Return a JSON array of exactly '+need.length+' DIFFERENT short real quotes about discipline, consistency, perseverance or commitment, one per item, item i from the category given: '+need.map((d,i)=>(i+1)+') '+CAT[doy(d)%8]).join(' ; ')+'. Each element {"q":"quote","a":"author","s":"specific verifiable source: book, speech or hadith collection (with number) - same language"}. Language: '+(L==='en'?(window.hmLN?hmLN():'English'):'Arabic')+'. All quotes AND all authors must be different from each other and from these recently used authors: '+prev+'. Must be authentic and well-attested; if the exact wording is uncertain give the well-known meaning and write the attribution as '+(L==='en'?'"Attributed to X"':'"يُنسب إلى X"')+'. Never fabricate sayings of prophets or companions. Omit any item you cannot tie to a specific source. Output ONLY the JSON array.',{cache:false});
const arr=Array.isArray(r)?r:(r&&r.quotes)||[];let k=0;
need.forEach((d,i)=>{const x=arr[i];if(x&&x.q&&x.a&&x.s&&!used.has(nz(x.q))&&!au.has(nz(x.a))){used.add(nz(x.q));au.add(nz(x.a));S.dq[d]={q:String(x.q).slice(0,300),a:String(x.a).slice(0,60)+' · '+String(x.s).slice(0,60),l:L};k++}});
if(!k)window.__qn=Date.now()+12e4;const ks=Object.keys(S.dq).sort();while(ks.length>800)delete S.dq[ks.shift()];save();if(k)render()}catch(x){window.__qn=Date.now()+3e5}finally{window.__qb=0}};
const _h2=hcard;
hcard=function(h0){let c=_h2(h0);const h=ver(h0,date),l=lg(date,h.id)||{};
if(h.kind==='quit'&&l.l>0&&!c.includes('<details')){const s=[['q','الجودة'],['d','الصعوبة'],['e','الطاقة']].map(([k,n])=>`<div><label>${n}: ${l[k]||7}/10</label><input type="range" min="1" max="10" value="${l[k]||7}" oninput="this.previousElementSibling.textContent='${n}: '+this.value+'/10'" onchange="fld('${h.id}','${k}',+this.value)"></div>`).join(''),
blk=`<details style="margin-top:8px"><summary class="mut">تفاصيل اختيارية (جودة · صعوبة · طاقة)</summary><div class="g2" style="margin-top:8px">${s}<div><label>المدة (دقيقة)</label><input type="number" value="${e(l.dur)}" onchange="fld('${h.id}','dur',this.value)"></div></div></details>`,m='<div style="margin-top:8px"><label>لماذا نجحت في الترك؟';
c=c.includes(m)?c.replace(m,blk+m):c}
return c};
})();
