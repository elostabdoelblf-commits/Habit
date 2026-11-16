/* ---- inline ---- */
(function(){
const SECS=[['acc','👤','الحساب والملف الشخصي'],['ai','🧠','الذكاء الاصطناعي'],['hab','🎯','العادات والأهداف'],['wdg','🧩','الودجات'],['ntf','🔔','الإشعارات'],['app','🎨','المظهر والتخصيص'],['ana','📊','التحليلات'],['prv','🔒','الخصوصية والبيانات'],['sys','⚡','النظام والأداء'],['adv','🧪','متقدم']];
const RX=[['wdg',/الودجات|ويدجت|widget/i],['prv',/نسخة احتياطية|البيانات|PDF|تصدير|استيراد|مسح كل|JSON|backup|\bdata\b|export|import|erase all|clear all|delete all/i],['ai',/ذكاء|\bAI\b|مزود|مفتاح|مدرب|prompt|تدوير|artificial|intelligence|provider|api key|\bkeys?\b|\bcoach\b|rotat/i],['ntf',/تذكير|تنبيه|إشعار|صوت|remind|alert|notification|\bsound\b/i],['app',/المظهر|تصميم|تخصيص|شريط|لون|اللغة|الخط|الشاشة الرئيسية|عين|appearance|design|customi[sz]e|customi[sz]ation|strip|colou?r|language|font size|home screen|theme/i],['ana',/تحليل|إحصائ|تقرير|تقدم|analy|statistic|report|progress/i],['hab',/نقاط|هوية|الهدف|سلسلة|عادة|أسبوع|درجة|points|identity|\bgoals?\b|streak|habit|\bweek\b|score/i],['acc',/اسمك|النسخة|الاسم|your name|\bversion\b|\bname\b/i],['sys',/أداء|كاش|cache|بطارية|offline|performance|battery/i]];
const st=document.createElement('style');
st.textContent='.sd-row{display:flex;align-items:center;gap:12px;width:100%;text-align:start;padding:14px;margin:0 0 8px;border:1px solid #8884;border-radius:14px;background:var(--card,#8881);color:inherit;font:inherit;font-size:1rem}.sd-row b{flex:1;font-weight:600}.sd-row i{font-style:normal;opacity:.6;font-size:.85rem}.sd-row s{text-decoration:none;opacity:.5;font-size:1.3rem}.sd-ic{font-size:1.4rem}.sd-back{background:none;border:0;color:inherit;font:inherit;font-size:1rem;padding:6px 0;margin-bottom:6px;opacity:.8}.sd-q{width:100%;margin:0 0 12px}.sd-foot{text-align:center;opacity:.55;margin:22px 0 10px;line-height:1.7;font-size:.8rem}';
document.head.appendChild(st);
window.__setSec=null;
/* تصنيف أقسام الإعدادات على النص العربي الأصلي (قبل الترجمة) كي لا يتغير مكان أي بطاقة عند تغيير اللغة */
function secOf(n,ctx){const h=n.querySelector&&n.querySelector('h2,h3');const key=h?h.textContent:ctx+' '+(n.textContent||'').slice(0,120);if(/قفل التطبيق/.test(ctx||'')||/قفل التطبيق/.test(h?h.textContent:''))return 'adv';let id='adv';for(const [k,r] of RX)if(r.test(key)){id=k;break}return id}
function tagSecs(v){try{let ctx='';[...v.children].forEach(n=>{if(n.tagName==='H2'){ctx=n.textContent;n.dataset.sec='';return}n.dataset.sec=secOf(n,ctx)})}catch(x){}}
try{const v0=document.getElementById('v'),D=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML');
if(v0&&D&&D.set&&!v0.__secTag)Object.defineProperty(v0,'innerHTML',{configurable:true,get(){return D.get.call(this)},set(h){D.set.call(this,h);try{if(tab==='set'&&String(h).indexOf('sdash')<0)tagSecs(this)}catch(x){}}}),v0.__secTag=1}catch(x){console.error('sec tag',x)}
function build(){
 if(tab!=='set'){window.__setSec=null;return}
 const v=document.getElementById('v');if(!v||v.querySelector('#sdash'))return;
 const G={};let ctx='',last='adv';
 [...v.children].forEach(n=>{
  if(n.tagName==='H2'){ctx=n.textContent;return}
  /* عنصر أُضيف بعد الرسم (غير موسوم): يأخذ قسم أقرب جار موسوم قبله، وإلا يُصنَّف بالنص */
  let id=n.dataset&&n.dataset.sec;if(!id){id=secOf(n,ctx);if(id==='adv'&&last&&!n.querySelector('h2,h3'))id=last}else last=id;
  (G[id]=G[id]||[]).push(n);
 });
 v.innerHTML='<div id="sdash"></div>';
 const root=v.firstChild,sec=window.__setSec;
 const head=document.createElement('div'),body=document.createElement('div');
 root.append(head,body);
 const open=id=>{window.__setSec=id;render();scrollTo(0,0)};
 if(sec&&G[sec]){
  const b=document.createElement('button');b.className='sd-back';b.textContent='› الإعدادات';b.onclick=()=>open(null);
  const t=SECS.find(x=>x[0]===sec),h=document.createElement('h2');h.textContent=t[1]+' '+t[2];
  head.append(b,h);G[sec].forEach(n=>body.appendChild(n));return;
 }
 window.__setSec=null;
 head.innerHTML='<h2>⚙️ الإعدادات</h2>';
 const q=document.createElement('input');q.className='sd-q';q.type='search';q.placeholder='🔍 ابحث في الإعدادات…';head.appendChild(q);
 const dash=()=>{
  body.innerHTML='';const s=q.value.trim().toLowerCase();
  if(s){const all=[].concat(...Object.values(G)).filter(n=>(n.textContent||'').toLowerCase().includes(s));
   if(!all.length)body.innerHTML='<div class="mut">لا نتائج.</div>';all.forEach(n=>body.appendChild(n));return}
  SECS.forEach(([id,ic,name])=>{if(!G[id])return;
   const r=document.createElement('button');r.className='sd-row';
   r.innerHTML='<span class="sd-ic">'+ic+'</span><b>'+name+'</b><i>'+G[id].length+'</i><s>‹</s>';
   r.onclick=()=>open(id);body.appendChild(r)});
  const f=document.createElement('div');f.className='sd-foot';f.innerHTML='────────────<br><b>HABIT MENTALITY</b><br>Discipline Today.<br>Greatness Tomorrow.<br>v1.0.0';body.appendChild(f);
 };
 q.oninput=dash;dash();
}
const _r0=render;
render=function(){_r0.apply(this,arguments);try{build()}catch(x){console.error('settings dashboard',x)}};
if(tab==='set')render();
})();
