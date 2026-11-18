/* HABIT MENTALITY — Smart add-on v3: محلي بالكامل · إضافة فقط (مفيش حذف ولا تعديل لأي ميزة قديمة)
   1) 🛡️ حارس البيانات: نسخ يومية تلقائية في IndexedDB + كشف فقدان البيانات + استرجاع
   2) 💪 قوة العادة (Habit Strength): درجة 0-100 بتتحمّل الغلطة الواحدة بدل ما السلسلة تتصفّر
   3) 🗝️ العادة المحورية: أي عادة بتجرّ باقي عاداتك للنجاح
   4) ⏰ ساعات قوتك: توزيع أوقات إنجازك على اليوم ونافذتك الذهبية
   5) 🔄 خطة العودة: لو وقعت كم يوم، تدّيك أصغر خطوة تبدأ منها بدل الجلد */
(function(){'use strict';try{
if(window.__hmV3)return;
var G=function(f,fb){try{var r=f();return r===undefined?fb:r}catch(_){return fb}};
var X=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var isAr=function(){var l=document.documentElement.getAttribute('lang')||'ar';return /^ar/i.test(l)};
var DAY=function(n){return addD(T,-n)};
var gap=function(a,b){return Math.round((new Date(b+'T12:00')-new Date(a+'T12:00'))/864e5)};
var live=function(){return(S.habits||[]).filter(function(h){return h&&!h.ar&&h.created&&h.created<=T})};
var mean=function(a){return a.length?a.reduce(function(x,y){return x+y},0)/a.length:null};

/* ---------- 2) قوة العادة (تنعيم أسّي زي Loop) ---------- */
function strength(h){
 var f=h.freq||{},k=f.t==='days'?Math.max(1,(f.days||[]).length):7,m=Math.pow(.5,Math.sqrt(k/7)/13),
  start=h.created>DAY(150)?h.created:DAY(150),s=0,n=0,ser=[],i,v;
 for(i=gap(start,T);i>=0;i--){v=G(function(){return st(h,DAY(i))},null);
  if(v!==null&&v!==undefined){s=s*m+(v?1:0)*(1-m);n++}ser.push(s)}
 var p=ser.length>8?ser[ser.length-8]:null;
 return{s:Math.round(s*100),n:n,d7:p===null?0:Math.round((s-p)*100)}}
function strengthAll(){var rows=[];live().forEach(function(h){var r=strength(h);if(r.n>=3)rows.push({id:h.id,name:h.name,s:r.s,d7:r.d7,n:r.n})});
 rows.sort(function(a,b){return b.s-a.s});
 var all=mean(rows.map(function(r){return r.s})),pv=mean(rows.map(function(r){return r.s-r.d7}));
 return{rows:rows,all:all===null?null:Math.round(all),d7:all===null?0:Math.round(all-pv)}}

/* ---------- 3) العادة المحورية ---------- */
function keystone(){
 var H=live(),ds=[],i,out=[];for(i=1;i<=60;i++)ds.push(DAY(i));
 H.forEach(function(a){var lifts=[];
  H.forEach(function(b){if(a===b)return;var A=[],N=[];
   ds.forEach(function(d){var sa=G(function(){return st(a,d)},null),sb=G(function(){return st(b,d)},null);
    if(sa===null||sb===null)return;(sa?A:N).push(sb?1:0)});
   if(A.length>=8&&N.length>=8)lifts.push(mean(A)-mean(N))});
  if(lifts.length>=2){var l=mean(lifts);if(l>=.12)out.push({id:a.id,n:a.name,lift:Math.round(l*100),k:lifts.length})}});
 out.sort(function(a,b){return b.lift-a.lift});return out.slice(0,2)}

/* ---------- 4) ساعات قوتك ---------- */
function hours(){
 var bins=[],i,tot=0;for(i=0;i<24;i++)bins.push(0);
 live().forEach(function(h){for(var j=0;j<90;j++){var l=G(function(){return lg(DAY(j),h.id)},null);
  if(l&&l.l>0&&/^\d\d:\d\d$/.test(l.at||'')){bins[+l.at.slice(0,2)]++;tot++}}});
 var best=-1,bs=0;for(i=0;i<24;i++){var w=bins[i]+bins[(i+1)%24]+bins[(i+2)%24];if(w>bs){bs=w;best=i}}
 return{bins:bins,tot:tot,best:best,share:tot?Math.round(bs/tot*100):0}}

/* ---------- 5) خطة العودة ---------- */
function pct(d){var due=0,done=0;live().forEach(function(h){var v=G(function(){return st(h,d)},null);if(v===null)return;due++;if(v)done++});return due>=1?done/due:null}
function comeback(){
 if(G(function(){return localStorage.getItem('hm3_cb')},'')===T)return null;
 var rec=[],base=[],i,p;for(i=1;i<=3;i++){p=pct(DAY(i));if(p!==null)rec.push(p)}
 for(i=4;i<=17;i++){p=pct(DAY(i));if(p!==null)base.push(p)}
 if(rec.length<2||base.length<7)return null;
 var r=mean(rec),b=mean(base);if(!(b>=.55&&r<.5&&b-r>=.25))return null;
 var hs=live().filter(function(h){var c=G(function(){return dayCls(h,T)},'pend');return c==='pend'})
  .sort(function(a,b){return(a.prio==null?9:a.prio)-(b.prio==null?9:b.prio)}).slice(0,3);
 return{r:Math.round(r*100),b:Math.round(b*100),hs:hs}}

/* ---------- 1) حارس البيانات ---------- */
function idb(){return new Promise(function(res,rej){var r=indexedDB.open('hm_guard',1);r.onupgradeneeded=function(){r.result.createObjectStore('snaps',{keyPath:'day'})};r.onsuccess=function(){res(r.result)};r.onerror=function(){rej(r.error)}})}
function tx(mode,fn){return idb().then(function(db){return new Promise(function(res,rej){var t=db.transaction('snaps',mode),o=fn(t.objectStore('snaps'));t.oncomplete=function(){res(o&&o.result)};t.onabort=t.onerror=function(){rej(t.error)}})})}
function list(){return tx('readonly',function(s){return s.getAll()}).then(function(a){return(a||[]).filter(function(x){return x.k===K}).sort(function(a,b){return b.t-a.t})})}
var nLogs=function(){return Object.keys(S.logs||{}).length};
function snap(){
 var j=G(function(){var o=JSON.parse(JSON.stringify(S));delete o.chat;return JSON.stringify(o)},null);if(!j)return Promise.resolve(false);
 var rec={day:T,t:Date.now(),k:K,n:nLogs(),h:(S.habits||[]).length,j:j};
 return list().then(function(all){
  var mx=0,today=null;all.forEach(function(x){if(x.n>mx)mx=x.n;if(x.day===T)today=x});
  if(rec.n===0&&mx>0)return false;                       /* حالة فاضية: متكتبش فوق نسخة سليمة */
  if(today&&today.n>=5&&rec.n<today.n*.5)return false;  /* هبوط مفاجئ في السجلات: احتفظ بالأقدم */
  return tx('readwrite',function(s){return s.put(rec)}).then(function(){
   var keep=all.filter(function(x){return /^\d{4}-/.test(x.day)&&x.day!==T}).slice(0,6).map(function(x){return x.day});keep.push(T);
   return tx('readwrite',function(s){all.forEach(function(x){if(/^\d{4}-/.test(x.day)&&keep.indexOf(x.day)<0)s.delete(x.day)});return s.count()})}).then(function(){return true})})}
function restore(day){
 return tx('readonly',function(s){return s.get(day)}).then(function(r){
  if(!r||r.k!==K||!r.j)throw new Error('نسخة غير صالحة');
  var o=JSON.parse(r.j);if(!o||!Array.isArray(o.habits)||typeof o.logs!=='object')throw new Error('نسخة تالفة');
  var cur=G(function(){var c=JSON.parse(JSON.stringify(S));delete c.chat;return JSON.stringify(c)},null);
  return(cur?tx('readwrite',function(s){return s.put({day:'pre-restore',t:Date.now(),k:K,n:nLogs(),h:(S.habits||[]).length,j:cur})}):Promise.resolve()).then(function(){
   if(S.chat&&!o.chat)o.chat=S.chat;
   try{S=o}catch(_){}try{localStorage.setItem(K,JSON.stringify(o))}catch(_){}try{save()}catch(_){}
   setTimeout(function(){location.reload()},400)})})}
function lost(){return list().then(function(a){var best=null;a.forEach(function(x){if(/^\d{4}-/.test(x.day)&&x.n>=3&&(!best||x.n>best.n))best=x});return nLogs()===0&&best?best:null})}

/* ---------- واجهة ---------- */
var CSS='.hm3 h3{margin:0 0 8px}.hm3 .b{height:8px;border-radius:6px;background:rgba(127,127,127,.2);overflow:hidden}.hm3 .b i{display:block;height:100%;border-radius:6px;background:linear-gradient(90deg,var(--a1,#0e9aa0),var(--a2,#7b8794))}'
 +'.hm3 .r{display:flex;align-items:center;gap:8px;margin:6px 0;font-size:14px}.hm3 .r span:first-child{flex:0 0 38%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.hm3 .r .b{flex:1}.hm3 .r b{flex:0 0 52px;text-align:end;font-size:13px}'
 +'.hm3 .hr{display:flex;align-items:flex-end;gap:2px;height:64px;margin:8px 0 2px}.hm3 .hr i{flex:1;border-radius:3px 3px 0 0;background:rgba(127,127,127,.35);min-height:2px}.hm3 .hr i.on{background:var(--a1,#0e9aa0)}.hm3 .tk{display:flex;justify-content:space-between;font-size:11px;opacity:.7;direction:ltr}';
function css(){if(document.getElementById('hm3-css'))return;var s=document.createElement('style');s.id='hm3-css';s.textContent=CSS;document.head.appendChild(s)}
function arrow(d){return d>0?'<b style="color:#2e9e5b">▲'+d+'</b>':d<0?'<b style="color:#e0546f">▼'+(-d)+'</b>':'<b>•</b>'}
function cStrength(){var R=strengthAll();
 if(!R.rows.length)return'<div class="card hm3"><h3>💪 قوة العادات</h3><div class="mut">محتاج 3 أيام تسجيل على الأقل للعادة الواحدة.</div></div>';
 var rows=R.rows.slice(0,8).map(function(r){return'<div class="r"><span>'+X(r.name)+'</span><div class="b"><i style="width:'+r.s+'%"></i></div>'+'<b>'+r.s+' '+arrow(r.d7)+'</b></div>'}).join('');
 var weak=R.rows.filter(function(r){return r.s<40}).length;
 return'<div class="card hm3"><h3>💪 قوة العادات: '+R.all+'/100 '+arrow(R.d7)+'</h3><div class="mut">درجة بتبني نفسها بالتدريج وبتنزل ببطء لو غلطت يوم، مش بتتصفّر زي السلسلة.</div>'+rows
  +(weak?'<div class="mut" style="margin-top:6px">⚠️ '+weak+' عادة تحت 40: ابدأ بنسختها الدنيا بس.</div>':'')+'</div>'}
function cKey(){var K2=keystone();if(!K2.length)return'';
 return'<div class="card hm3"><h3>🗝️ العادة المحورية</h3>'+K2.map(function(k){return'<div class="r" style="display:block">لما بتنجح في «<b>'+X(k.n)+'</b>» باقي عاداتك بتنجح أكتر بـ <b>'+k.lift+'</b> نقطة مئوية في المتوسط.</div>'}).join('')
  +'<div class="mut">ارتباط مش سببية: لكن ابدأ بيومك بيها وشوف.</div></div>'}
function cHours(){var H=hours();
 if(H.tot<10)return'<div class="card hm3"><h3>⏰ ساعات قوتك</h3><div class="mut">لسه بنجمع البيانات: '+H.tot+'/10 تسجيل بوقت.</div></div>';
 var mx=Math.max.apply(null,H.bins),i,bars='';for(i=0;i<24;i++){var on=(i>=H.best&&i<H.best+3);bars+='<i class="'+(on?'on':'')+'" style="height:'+Math.max(4,Math.round(H.bins[i]/mx*100))+'%"></i>'}
 var a=('0'+H.best).slice(-2),b=('0'+((H.best+3)%24)).slice(-2);
 return'<div class="card hm3"><h3>⏰ ساعات قوتك</h3><div class="hr">'+bars+'</div><div class="tk"><span>0</span><span>6</span><span>12</span><span>18</span><span>23</span></div>'
  +'<div style="margin-top:6px">نافذتك الذهبية: <b>'+a+':00 – '+b+':00</b> ('+H.share+'% من إنجازك). حط أصعب عادة فيها.</div></div>'}
function cBack(){var c=comeback();if(!c)return'';
 return'<div class="card hm3" id="hm3-cb"><h3>🔄 خطة العودة (3 أيام)</h3><div class="mut">التزامك نزل من '+c.b+'% لـ '+c.r+'% آخر 3 أيام. ده طبيعي، وبدل ما تعوّض كله ابدأ بأصغر خطوة:</div>'
  +(c.hs.length?c.hs.map(function(h){return'<div class="r" style="display:block">• <b>'+X(h.name)+'</b>: '+X(h.em||h.min||'أصغر نسخة ممكنة')+'</div>'}).join(''):'')
  +'<div class="row"><button onclick="hmV3.cbHide()">تمام، فاهم</button></div></div>'}
function cGuard(){return'<div class="card hm3" id="hm3-gd"><h3>🛡️ حماية البيانات</h3><div class="mut" id="hm3-gs">جارٍ الفحص...</div><div id="hm3-gl"></div></div>'}
function paintGuard(){var s=document.getElementById('hm3-gs'),l=document.getElementById('hm3-gl');if(!s)return;
 list().then(function(a){var real=a.filter(function(x){return /^\d{4}-/.test(x.day)});
  s.textContent=real.length?'نسخ تلقائية يومية محفوظة على الجهاز: '+real.length+' (آخر 7 أيام).':'لسه مفيش نسخة. هتتعمل تلقائيًا النهاردة.';
  if(l)l.innerHTML=a.map(function(x){return'<div class="r"><span>'+(x.day==='pre-restore'?'قبل آخر استرجاع':X(x.day))+'</span><span class="mut" style="flex:1">'+x.n+' يوم · '+x.h+' عادة</span><button onclick="hmV3.restore(\''+X(x.day)+'\')">استرجاع</button></div>'}).join('')}).catch(function(){s.textContent='التخزين المحلي للنسخ مش متاح على الجهاز ده.'})}

function inject(){try{if(!isAr())return;var v=document.getElementById('v');if(!v)return;css();
 if(tab==='week'){if(v.querySelector('#hm3-w'))return;var h=cStrength()+cKey()+cHours()+'<i id="hm3-w" hidden></i>',h2=v.querySelector('h2');if(h2)h2.insertAdjacentHTML('afterend',h);else v.insertAdjacentHTML('afterbegin',h);return}
 if(tab==='set'){if(v.querySelector('#hm3-gd'))return;var g=cGuard(),t=v.querySelector('h2');if(t)t.insertAdjacentHTML('afterend',g);else v.insertAdjacentHTML('afterbegin',g);paintGuard();return}
 if(tab==='today'&&date===T){if(v.querySelector('#hm3-t'))return;v.insertAdjacentHTML('afterbegin','<i id="hm3-t" hidden></i>');
  var cb=cBack();if(cb)v.insertAdjacentHTML('afterbegin',cb);
  lost().then(function(b){if(!b||document.getElementById('hm3-lost'))return;var vv=document.getElementById('v');if(vv&&tab==='today')vv.insertAdjacentHTML('afterbegin','<div class="card hm3" id="hm3-lost"><h3>🛡️ لقيت نسخة محفوظة</h3><div class="mut">بياناتك الحالية فاضية، وفي نسخة بتاريخ '+X(b.day)+' فيها '+b.n+' يوم مسجّل.</div><div class="row"><button onclick="hmV3.restore(\''+X(b.day)+'\')">استرجعها</button></div></div>')}).catch(function(){})}
}catch(_){console.error('hm-v3',_)}}

window.hmV3={restore:function(day){if(!confirm('هترجّع نسخة '+day+'؟ بياناتك الحالية هتتحفظ في «قبل آخر استرجاع».'))return;
  restore(day).catch(function(e){toast('❌ '+(e&&e.message||'فشل الاسترجاع'))})},
 cbHide:function(){try{localStorage.setItem('hm3_cb',T)}catch(_){}var e=document.getElementById('hm3-cb');if(e)e.remove()}};
window.__hmV3={strength:strength,strengthAll:strengthAll,keystone:keystone,hours:hours,comeback:comeback,snap:snap,list:list,lost:lost};

try{if(typeof window.render==='function'&&!window.render.__hmV3){var _r=window.render,w=function(){var r=_r.apply(this,arguments);inject();return r};
 Object.keys(_r).forEach(function(k){w[k]=_r[k]});w.__hmV3=1;window.render=w}}catch(_){}
try{var vv=document.getElementById('v');if(vv)new MutationObserver(function(){inject()}).observe(vv,{childList:true})}catch(_){}
try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(_){}
setTimeout(function(){snap().catch(function(){})},4000);
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden')snap().catch(function(){})});
setTimeout(inject,700);setTimeout(inject,2000);
}catch(_){console.error('hm-v3',_)}})();
