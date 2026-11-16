/* ---- inline ---- */
window.pdfPer=async function(b){const en=LG()==='en',old=b&&b.textContent;try{if(b){b.disabled=true;b.textContent='⏳ '+(en?'Building report…':'جارٍ إنشاء التقرير…')}const k={week:'w',month:'m',quarter:'q',year:'y'}[per]||'w',bx=document.getElementById('aiP'),tx=bx?(bx.innerText||'').trim():'',ok=tx&&!/جارٍ التحليل|Analyzing|⏳|تعذر التحليل|Analysis failed/.test(tx);await pdfR(k,{anchor:anc,ai:ok?tx:''})}catch(x){console.error('pdfPer',x)}finally{if(b){b.disabled=false;b.textContent=old}}};
(function(){
function fix(){try{if(typeof tab==='undefined'||tab!=='week')return;const v=document.getElementById('v');if(!v)return;const d=v.querySelector(':scope>details.an-all');if(!d)return;
 const kids=[...d.children],w=kids.find(c=>c.classList&&c.classList.contains('card')&&/بالذكاء الاصطناعي مع التوصيات/.test(c.textContent)),fh=kids.find(c=>c.tagName==='H2'&&/بصمة وقتك/.test(c.textContent)),fc=fh&&fh.nextElementSibling;
 const h=document.createElement('h2');const pw=w&&(/حلّل\s+(.+?)\s+بالذكاء/.exec(w.textContent)||[])[1];h.textContent='🧠 تحليل '+(pw||'الفترة')+' بالذكاء الاصطناعي';h.id='an-bot-h';
 if(fh&&fc){v.appendChild(fh);v.appendChild(fc)}
 if(w){const rvh=[...v.children].find(c=>c.tagName==='H2'&&/^\s*(المراجعة|مراجعة)/.test(c.textContent));if(rvh){v.insertBefore(h,rvh);v.insertBefore(w,rvh)}else{v.appendChild(h);v.appendChild(w)}
 const pc=document.createElement('div');pc.className='card';pc.id='an-pdf';const en=LG()==='en',nm=en?{week:'weekly',month:'monthly',quarter:'quarterly',year:'yearly'}[per]:{week:'أسبوعي',month:'شهري',quarter:'ربع سنوي',year:'سنوي'}[per];
 pc.innerHTML='<div class="mut" style="margin-bottom:8px">'+(en?'A colourful, complete PDF report for this period, including the AI analysis if you generated it above.':'تقرير PDF ملوّن وشامل لهذه الفترة، ويتضمن تحليل الذكاء الاصطناعي لو ولّدته بالأعلى.')+'</div><button class="pri" style="width:100%" onclick="pdfPer(this)">📄 '+(en?'Download '+nm+' PDF report':'تحميل تقرير PDF '+nm)+'</button>';
 w.after(pc)}
 d.remove()}catch(e){console.error('anfix',e)}}
let q=0;new MutationObserver(()=>{cancelAnimationFrame(q);q=requestAnimationFrame(fix)}).observe(document.getElementById('v'),{childList:true});
const _R=render;window.render=render=function(){_R.apply(this,arguments);fix();setTimeout(fix,450)};fix()})();
