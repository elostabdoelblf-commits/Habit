/* HABIT MENTALITY — Smart add-on v1: محلي بالكامل، مفيش حذف ولا تعديل لأي ميزة قديمة */
(function(){'use strict';
var AR=function(s){return String(s||'').replace(/[\u064B-\u065F\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[٠-٩]/g,function(c){return c.charCodeAt(0)-1632}).toLowerCase()};
var X=function(s){return typeof esc==='function'?esc(s):String(s).replace(/[&<>"]/g,'')};
function past(n,o){var a=[],i;for(i=(o||0)+1;i<=n+(o||0);i++)a.push(addD(T,-i));return a}
function rate(h,ds){var a=0,b=0;ds.forEach(function(d){var s=st(h,d);if(s===null||s===undefined)return;b++;a+=s});return b?a/b:null}
function streak(h){var n=0,d=addD(T,-1),i,s;for(i=0;i<400;i++,d=addD(d,-1)){s=st(h,d);if(s===null||s===undefined)continue;if(s)n++;else break}return n}
var WD=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
function dw(d){return new Date(d+'T12:00').getDay()}
function insights(){
 var H=S.habits||[],risks=[],pat=[],cor=[],d56=past(56),d7=past(7),d21=past(21,7),dn=dw(T);
 H.forEach(function(h){
  var td=st(h,T),l=(lg(T,h.id)||{}).l;if(td===null||td===undefined||l>0)return;
  var same=d56.filter(function(d){return dw(d)===dn}),wr=rate(h,same),r7=rate(h,d7),r21=rate(h,d21),why=[];
  if(wr!==null&&same.length>=3&&wr<.5)why.push('نجاحك فيها يوم '+WD[dn]+' '+Math.round(wr*100)+'% بس');
  if(r7!==null&&r21!==null&&r21-r7>=.25)why.push('نزلت من '+Math.round(r21*100)+'% لـ '+Math.round(r7*100)+'% آخر أسبوع');
  if(why.length)risks.push({n:h.name,w:why.join(' · ')})});
 H.forEach(function(h){
  var by=[0,1,2,3,4,5,6].map(function(k){var ds=d56.filter(function(d){return dw(d)===k});return{k:k,c:ds.filter(function(d){var s=st(h,d);return s!==null&&s!==undefined}).length,r:rate(h,ds)}}).filter(function(x){return x.c>=3&&x.r!==null});
  if(by.length<3)return;by.sort(function(a,b){return b.r-a.r});var b=by[0],w=by[by.length-1];
  if(b.r-w.r>=.3)pat.push({n:h.name,w:w.k,t:'أقوى يوم: '+WD[b.k]+' ('+Math.round(b.r*100)+'%) · أضعف يوم: '+WD[w.k]+' ('+Math.round(w.r*100)+'%)'})});
 var d60=past(60);
 H.forEach(function(a){H.forEach(function(b){if(a===b)return;var A=[],N=[];
  d60.forEach(function(d){var sa=st(a,d),sb=st(b,d);if(sa===null||sa===undefined||sb===null||sb===undefined)return;(sa?A:N).push(sb)});
  if(A.length<8||N.length<8)return;var pa=A.reduce(function(x,y){return x+y},0)/A.length,pn=N.reduce(function(x,y){return x+y},0)/N.length;
  if(pa-pn>=.25)cor.push({d:pa-pn,t:'لما بتنجح في «'+a.name+'» نجاحك في «'+b.name+'» '+Math.round(pa*100)+'% مقابل '+Math.round(pn*100)+'% لما بتفوتها'})})});
 cor.sort(function(x,y){return y.d-x.d});
 var tm=[];H.forEach(function(h){var a=past(90).map(function(d){var l=lg(d,h.id);return l&&l.l>0&&/^\d\d:\d\d$/.test(l.at||'')?(+l.at.slice(0,2))*60+(+l.at.slice(3)):null}).filter(function(x){return x!==null}).sort(function(x,y){return x-y});
  if(a.length>=5){var m=a[Math.floor(a.length/2)];tm.push({n:h.name,t:('0'+Math.floor(m/60)).slice(-2)+':'+('0'+m%60).slice(-2),c:a.length})}});
 return{risks:risks,pat:pat,cor:cor.slice(0,3),times:tm}}
function summary(){
 var H=S.habits||[],d7=past(7),rows=H.map(function(h){return{n:h.name,r:rate(h,d7),s:streak(h)}}).filter(function(x){return x.r!==null}).sort(function(a,b){return b.r-a.r});
 if(!rows.length)return'مفيش بيانات كفاية للأسبوع ده.';
 var avg=Math.round(rows.reduce(function(a,x){return a+x.r},0)/rows.length*100),top=rows[0],low=rows[rows.length-1],bs=rows.slice().sort(function(a,b){return b.s-a.s})[0];
 return'ملخصي الأسبوعي — HABIT MENTALITY\nمتوسط الالتزام: '+avg+'%\nالأقوى: '+top.n+' ('+Math.round(top.r*100)+'%)\nالأحوج للتركيز: '+low.n+' ('+Math.round(low.r*100)+'%)'+(bs.s>1?'\nأطول سلسلة: '+bs.n+' ('+bs.s+' يوم)':'')}
var STOP={و:1,في:1,من:1,علي:1,ال:1,كوب:1,اكواب:1,مره:1,مرات:1,ساعه:1,دقيقه:1};
function tok(s){return AR(s).replace(/[^\u0600-\u06FFa-z0-9\s]/g,' ').split(/\s+/).map(function(w){w=w.replace(/^ال/,'');if(w.length>3&&/[تن]$/.test(w))w=w.slice(0,-1);return w}).filter(function(w){return w.length>=2&&!STOP[w]&&!/^\d+$/.test(w)})}
function quick(txt){
 var out=[],parts=String(txt||'').split(/\s+و\s+|[،,؛;\n]+/);
 parts.forEach(function(p){p=p.trim();if(!p)return;var t=tok(p),m=AR(p).match(/\d+/),cnt=m?Math.min(+m[0],99):0,best=null,bs=0,tie=false;
  (S.habits||[]).forEach(function(h){var ht=tok(h.name),sc=0;t.forEach(function(w){if(ht.some(function(x){return x===w||(w.length>=3&&x.length>=3&&(x.indexOf(w)===0||w.indexOf(x)===0))}))sc++});
   if(sc>bs){bs=sc;best=h;tie=false}else if(sc&&sc===bs)tie=true});
  if(!best||tie){out.push({p:p,ok:false});return}
  var dd=(typeof date==='string'&&date)||T,f=best.freq||{},o=lg(dd,best.id)||{},patch={l:Math.max(2,o.l||0)};
  if(f.t==='perday')patch.c=cnt?(o.c||0)+cnt:(o.c||0)+1;
  put(dd,best.id,patch);out.push({p:p,ok:true,n:best.name})});
 return out}
function stacks(){S.stacks=S.stacks||[];return S.stacks}
var _put=null;try{_put=put;put=function(d,id,p){if(p&&p.l>0&&d===T&&!(lg(d,id)||{}).at){var nw=new Date();p=Object.assign({},p,{at:('0'+nw.getHours()).slice(-2)+':'+('0'+nw.getMinutes()).slice(-2)})}var r=_put.call(this,d,id,p);try{if(p&&p.l>0&&d===T)stacks().forEach(function(s){if(s.a===id){var h=hb(s.b);if(h&&!(lg(T,s.b)||{}).l)toast('🔗 الخطوة الجاية: '+h.name)}})}catch(x){}return r}}catch(x){}


/* ---------- مزامنة سحابية مشفرة (Supabase، تشفير من جهة المستخدم، دمج بالإضافة فقط) ---------- */
function b64(u){var r='';u.forEach(function(x){r+=String.fromCharCode(x)});return btoa(r)}
function ub64(t){var b=atob(t),u=new Uint8Array(b.length),i;for(i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}
function dk(pw,salt){return crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveKey']).then(function(m){return crypto.subtle.deriveKey({name:'PBKDF2',salt:salt,iterations:210000,hash:'SHA-256'},m,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])})}
function vid(pw){return crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveBits']).then(function(m){return crypto.subtle.deriveBits({name:'PBKDF2',salt:new TextEncoder().encode('hm-vault-id-v1'),iterations:210000,hash:'SHA-256'},m,256)}).then(function(d){return Array.from(new Uint8Array(d)).map(function(x){return('0'+x.toString(16)).slice(-2)}).join('')})}
function seal(o,pw){var salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));return dk(pw,salt).then(function(k){return crypto.subtle.encrypt({name:'AES-GCM',iv:iv},k,new TextEncoder().encode(JSON.stringify(o)))}).then(function(c){return JSON.stringify({v:1,s:b64(salt),i:b64(iv),c:b64(new Uint8Array(c))})})}
function unseal(t,pw){var o=JSON.parse(t);return dk(pw,ub64(o.s)).then(function(k){return crypto.subtle.decrypt({name:'AES-GCM',iv:ub64(o.i)},k,ub64(o.c))}).then(function(b){return JSON.parse(new TextDecoder().decode(b))})}
var TXT=['name','why','desc','when','where','what','ic','min','std','max','em','cue','note'];
function sx(v){return typeof v==='string'?v.replace(/[<>]/g,''):v}
function cleanHabit(h){var o={};Object.keys(h).forEach(function(k){o[k]=TXT.indexOf(k)>-1?sx(h[k]):h[k]});if(typeof o.id!=='string'||!/^[\w-]{1,40}$/.test(o.id))return null;return o}
function merge(r){var n=0;(r.habits||[]).forEach(function(h){var c=h&&typeof h==='object'?cleanHabit(h):null;if(c&&!hb(c.id)){S.habits.push(c);n++}});
 Object.keys(r.logs||{}).forEach(function(d){S.logs[d]=S.logs[d]||{};Object.keys(r.logs[d]||{}).forEach(function(id){if(!S.logs[d][id]){S.logs[d][id]=r.logs[d][id];n++}})});
 S.days=S.days||{};Object.keys(r.days||{}).forEach(function(d){if(!S.days[d]){S.days[d]=r.days[d];n++}});
 (r.challenges||[]).forEach(function(c){if(c&&typeof c.hid==='string'&&!challenges().some(function(z){return z.hid===c.hid})){S.challenges.push({ch:vch(c.ch),hid:c.hid,start:String(c.start).slice(0,10),days:Math.min(365,Math.max(1,Math.round(+c.days)||1)),n:sx(String(c.n||'')).slice(0,60),w:sx(String(c.w||'')).slice(0,120)});n++}});
 (r.stacks||[]).forEach(function(c){if(c&&!stacks().some(function(z){return z.a===c.a&&z.b===c.b})){S.stacks.push(c);n++}});return n}
function cfg(){try{return JSON.parse(localStorage.getItem('hm_sync_cfg')||'{}')}catch(x){return{}}}
function sync(c){c=c||cfg();if(!/^https:\/\/[\w-]+\.supabase\.co$/.test(c.url||'')||!c.key||!c.pw||c.pw.length<10)return Promise.reject(new Error('إعدادات ناقصة (الباسفريز 10 حروف على الأقل)'));
 var H={apikey:c.key,Authorization:'Bearer '+c.key,'Content-Type':'application/json'},base=c.url+'/rest/v1/hm_vault',id,got=0;
 return vid(c.pw).then(function(v){id=v;return fetch(base+'?id=eq.'+id+'&select=blob',{headers:H})}).then(function(r){if(!r.ok)throw new Error('فشل القراءة '+r.status);return r.json()})
 .then(function(rows){return rows.length?unseal(rows[0].blob,c.pw).then(function(o){got=merge(o)}):0})
 .then(function(){var snap=JSON.parse(JSON.stringify(S));delete snap.chat;return seal(snap,c.pw)})
 .then(function(b){return fetch(base,{method:'POST',headers:Object.assign({Prefer:'resolution=merge-duplicates'},H),body:JSON.stringify({id:id,blob:b,updated_at:new Date().toISOString()})})})
 .then(function(r){if(!r.ok)throw new Error('فشل الكتابة '+r.status);if(got)save();return got})}
/* ---------- تحديات بدون سيرفر + كارت تقرير ---------- */
function clean(t,n){return String(t||'').replace(/[<>"'&]/g,'').trim().slice(0,n)}
function enc(o){return'HMC1.'+btoa(unescape(encodeURIComponent(JSON.stringify(o))))}
function vch(i){return typeof i==='string'&&/^[a-z0-9]{8,16}$/.test(i)?i:''}
function dec(c){try{c=String(c||'').trim();if(c.indexOf('HMC1.')!==0)return null;var o=JSON.parse(decodeURIComponent(escape(atob(c.slice(5)))));var n=clean(o.n,60),d=Math.round(+o.d);if(!n||!(d>=1&&d<=365))return null;return{n:n,d:d,w:clean(o.w,120),i:vch(o.i)}}catch(x){return null}}
function challenges(){S.challenges=S.challenges||[];return S.challenges}
function startChallenge(o){var id='h'+Date.now();S.habits.push({id:id,created:T,name:o.n,ic:'🏆',kind:'',prio:2,pts:10,fric:5,env:5,freq:{t:'daily',days:[],n:1,h:''},rem:{on:false,t1:''},why:o.w||'',desc:'',when:'',where:'',what:'',min:'',std:'',max:'',em:'',gw:0,gm:0,gq:0,gy:0});challenges().push({hid:id,start:T,days:o.d,n:o.n,w:o.w||'',ch:o.i||rid()});save();return id}
function cprog(c){var h=hb(c.hid);if(!h)return null;var done=0,i;for(i=0;i<c.days;i++){var d=addD(c.start,i);if(d>T)break;if((lg(d,c.hid)||{}).l>0)done++}var el=Math.min(c.days,Math.max(0,Math.round((new Date(T+'T12:00')-new Date(c.start+'T12:00'))/864e5)+1));return{done:done,days:c.days,el:el}}
function card(){var cv=document.createElement('canvas');cv.width=1080;cv.height=1350;var g=cv.getContext('2d'),H=S.habits||[],d7=past(7),rows=H.map(function(h){return{n:h.name,r:rate(h,d7),s:streak(h)}}).filter(function(x){return x.r!==null}).sort(function(a,b){return b.r-a.r}),avg=rows.length?Math.round(rows.reduce(function(a,x){return a+x.r},0)/rows.length*100):0;
 var gr=g.createLinearGradient(0,0,1080,1350);gr.addColorStop(0,'#1b1464');gr.addColorStop(1,'#0d8f86');g.fillStyle=gr;g.fillRect(0,0,1080,1350);g.direction='rtl';g.textAlign='center';g.fillStyle='#fff';
 g.font='bold 56px sans-serif';g.fillText('HABIT MENTALITY',540,120);g.font='34px sans-serif';g.fillText('تقريري الأسبوعي · '+T,540,180);
 g.font='bold 220px sans-serif';g.fillText(avg+'%',540,430);g.font='38px sans-serif';g.fillText('متوسط الالتزام',540,490);
 rows.slice(0,6).forEach(function(r,i){var y=580+i*100;g.textAlign='right';g.font='36px sans-serif';g.fillText(r.n.slice(0,24),1000,y);g.fillStyle='rgba(255,255,255,.22)';g.fillRect(80,y+16,920,22);g.fillStyle='#ffd54a';g.fillRect(80,y+16,920*r.r,22);g.fillStyle='#fff'});
 g.textAlign='center';g.font='28px sans-serif';g.globalAlpha=.7;g.fillText('تم إنشاؤه بواسطة HABIT MENTALITY',540,1290);return cv}
function shareCard(){try{card().toBlob(function(b){var f=new File([b],'weekly-report.png',{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[f]}))navigator.share({files:[f],text:summary()}).catch(function(){});else if(navigator.share)navigator.share({text:summary()}).catch(function(){});else toast('المشاركة مش متاحة هنا')},'image/png')}catch(x){toast('تعذر إنشاء الكارت')}}

/* ---------- المدرب الذكي يشوف الرؤى المحلية ---------- */
try{var _ctx=ctx;ctx=function(){var r=_ctx.apply(this,arguments);try{var o=JSON.parse(r),I=insights();o['رؤى_محلية']={'عادات_معرضة_للانقطاع_اليوم':I.risks.slice(0,5),'أنماط_أسبوعية':I.pat.slice(0,5).map(function(x){return x.n+': '+x.t}),'علاقات_بين_العادات':I.cor.map(function(x){return x.t}),'أوقات_الإنجاز_المعتادة':(I.times||[]).map(function(x){return x.n+': '+x.t}),'ربط_العادات':stacks().map(function(z){var a=hb(z.a),b=hb(z.b);return a&&b?a.name+' ← '+b.name:null}).filter(Boolean),'تحديات':challenges().map(function(c){var p=cprog(c);return p?c.n+': '+p.done+'/'+c.days:null}).filter(Boolean)};return JSON.stringify(o)}catch(x){return r}}}catch(x){}

/* ---------- تعديلات مقترحة + تنبيه يوم الضعف + لوحة ترتيب التحديات ---------- */
function reasons(h){var c={};past(30).forEach(function(d){var l=lg(d,h.id);if(l&&l.r){var k=(l.r==='أخرى'&&l.ro)?sx(String(l.ro)).slice(0,30):String(l.r);c[k]=(c[k]||0)+1}});var a=Object.keys(c).sort(function(x,y){return c[y]-c[x]});return a.length?{t:a[0],n:c[a[0]]}:null}
function advice(){var out=[],I=insights(),tm={},d14=past(14),best=null;I.times.forEach(function(x){tm[x.n]=x.t});
 (S.habits||[]).forEach(function(h){var r=rate(h,d14);if(r!==null&&(!best||r>best.r))best={h:h,r:r}});
 (S.habits||[]).forEach(function(h){var n=d14.filter(function(d){var s=st(h,d);return s!==null&&s!==undefined}).length,r=rate(h,d14);if(n<7||r===null||r>=.5)return;
  var rs=reasons(h),tips=[];tips.push(h.min?'نفّذ النسخة الدنيا ('+h.min+') بس لمدة أسبوع':'صغّرها لنسخة دقيقتين — المهم الاستمرار مش الحجم');
  if(rs)tips.push('أكتر سبب مسجّل: «'+rs.t+'» ('+rs.n+' مرات) — عالجه الأول');
  if(tm[h.name])tips.push('بتنجزها غالبًا حوالي '+tm[h.name]+' — ثبّت وقتها');
  if(best&&best.h!==h&&best.r>=.7&&!stacks().some(function(z){return z.b===h.id}))tips.push('اربطها بعد «'+best.h.name+'» (عادتك الأقوى) من قسم ربط العادات');
  out.push({n:h.name,p:Math.round(r*100),tips:tips})});return out}
function heads(){try{var k='hm_head_'+T;if(localStorage.getItem(k))return;var tom=dw(addD(T,1)),nm=insights().pat.filter(function(x){return x.w===tom}).map(function(x){return x.n});
 if(nm.length){localStorage.setItem(k,'1');toast('⏰ بكرة '+WD[tom]+' أضعف أيامك في «'+nm.slice(0,2).join('» و«')+'» — جهّزلها من النهارده')}}catch(x){}}
function rid(){var a=new Uint8Array(8);crypto.getRandomValues(a);return Array.from(a).map(function(x){return(x%36).toString(36)}).join('')}
function bcfg(){var c=cfg();return /^https:\/\/[\w-]+\.supabase\.co$/.test(c.url||'')&&c.key?c:null}
function nick(){try{return clean(localStorage.getItem('hm_nick')||'',20)}catch(x){return''}}
function board(c){var k=bcfg(),nk=nick();if(!k)return Promise.reject(new Error('اضبط رابط ومفتاح Supabase في قسم المزامنة الأول'));if(!nk)return Promise.reject(new Error('اكتب اسمك المستعار الأول'));if(!c.ch||!/^[a-z0-9]{8,16}$/.test(c.ch))return Promise.reject(new Error('التحدي ده مالوش لوحة ترتيب (اعمل تحدي جديد أو انضم بكود حديث)'));
 var p=cprog(c)||{done:0},H={apikey:k.key,Authorization:'Bearer '+k.key,'Content-Type':'application/json'},base=k.url+'/rest/v1/hm_board';
 return fetch(base,{method:'POST',headers:Object.assign({Prefer:'resolution=merge-duplicates'},H),body:JSON.stringify({ch:c.ch,nick:nk,done:p.done,days:c.days,updated_at:new Date().toISOString()})})
 .then(function(r){if(!r.ok)throw new Error('فشل الإرسال '+r.status);return fetch(base+'?ch=eq.'+c.ch+'&select=nick,done,days&order=done.desc&limit=30',{headers:H})}).then(function(r){if(!r.ok)throw new Error('فشل القراءة '+r.status);return r.json()})}
/* ---------- UI ---------- */
function opts(sel){return (S.habits||[]).map(function(h){return'<option value="'+X(h.id)+'"'+(h.id===sel?' selected':'')+'>'+X(h.name)+'</option>'}).join('')}
function sec(t,b){return'<div class="card" style="margin:8px 0"><h3 style="margin:0 0 6px">'+t+'</h3>'+b+'</div>'}
function list(a,f,none){return a.length?'<ul style="margin:0;padding-inline-start:18px;line-height:1.9">'+a.map(function(x){return'<li>'+f(x)+'</li>'}).join('')+'</ul>':'<div class="mut">'+none+'</div>'}
var box=null,last=null;
function open(){last=document.activeElement;if(box)box.remove();var I;try{I=insights()}catch(x){I={risks:[],pat:[],cor:[]}}
 box=document.createElement('div');box.id='hm-smart';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label','المساعد الذكي');
 box.style.cssText='position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.6);display:flex;align-items:flex-end;justify-content:center';
 var st_=stacks().map(function(s,i){var a=hb(s.a),b=hb(s.b);return a&&b?'<div class="row sp" style="margin:4px 0"><span>بعد «'+X(a.name)+'» ← «'+X(b.name)+'»</span><button data-del="'+i+'" aria-label="حذف القاعدة">×</button></div>':''}).join('');
 box.innerHTML='<div style="background:var(--bg,#0b1020);color:var(--tx,#fff);width:100%;max-width:560px;max-height:88vh;overflow:auto;border-radius:20px 20px 0 0;padding:14px;box-sizing:border-box" dir="rtl">'
 +'<div class="row sp"><h2 style="margin:0">✨ المساعد الذكي</h2><button id="hs-x" aria-label="إغلاق">✕</button></div>'
 +sec('⚡ إدخال سريع','<div class="mut">اكتب اللي عملته: «شربت 3 أكواب مياه وخلصت الرياضة»</div><div class="row" style="margin-top:6px;flex-wrap:nowrap"><input id="hs-q" placeholder="عملت إيه النهارده؟" aria-label="إدخال سريع"><button class="pri" id="hs-go">سجّل</button></div><div id="hs-r" role="status" aria-live="polite"></div>')
 +sec('⚠️ عادات معرّضة للانقطاع النهارده',list(I.risks,function(r){return'<b>'+X(r.n)+'</b> — '+X(r.w)},'مفيش خطر واضح دلوقتي 👌'))
 +sec('🛠️ تعديلات مقترحة',list(advice(),function(a){return'<b>'+X(a.n)+'</b> (التزامك '+a.p+'% آخر أسبوعين)<ul style="margin:2px 0;padding-inline-start:18px">'+a.tips.map(function(t){return'<li>'+X(t)+'</li>'}).join('')+'</ul>'},'مفيش عادة محتاجة تعديل دلوقتي 👌'))
 +sec('📈 أنماطك الأسبوعية',list(I.pat,function(r){return'<b>'+X(r.n)+'</b>: '+X(r.t)},'محتاج بيانات أكتر (3 أسابيع على الأقل).'))
 +sec('⏰ أنسب وقت تذكير',list(I.times||[],function(r){return'<b>'+X(r.n)+'</b>: بتخلصها غالبًا حوالي '+r.t+' (من '+r.c+' مرة) — ذكّر نفسك قبلها بنص ساعة'},'بنسجّل وقت إنجازك من دلوقتي؛ بعد 5 مرات لكل عادة هيظهر الوقت الأنسب.'))
 +sec('🔗 علاقات بين عاداتك',list(I.cor,function(r){return X(r.t)},'مفيش علاقة قوية بعد.'))
 +sec('🧩 ربط العادات (Habit stacking)',(st_||'<div class="mut">مفيش قواعد.</div>')+'<div class="row" style="margin-top:6px;flex-wrap:nowrap"><select id="hs-a" aria-label="بعد عادة">'+opts()+'</select><select id="hs-b" aria-label="ذكّرني بعادة">'+opts()+'</select><button id="hs-add">＋</button></div>')
 +sec('☁️ مزامنة مشفرة بين الأجهزة','<div class="mut">بياناتك بتتشفر على جهازك قبل الرفع. الدمج بالإضافة فقط (مش بيمسح حاجة). استخدم نفس الإعدادات والباسفريز (10 حروف+) على كل جهاز.</div><input id="hs-su" placeholder="https://xxxx.supabase.co" value="'+X(cfg().url||'')+'" aria-label="رابط Supabase" dir="ltr"><input id="hs-sk" placeholder="anon key" value="'+X(cfg().key||'')+'" aria-label="مفتاح anon" dir="ltr"><input id="hs-sp" type="password" placeholder="باسفريز التشفير" value="'+X(cfg().pw||'')+'" aria-label="باسفريز التشفير"><div class="row" style="margin-top:6px"><button class="pri" id="hs-sy">زامن الآن</button></div><div id="hs-sr" role="status" aria-live="polite"></div>')
 +sec('🏆 تحديات (بدون سيرفر)',(challenges().map(function(c){var p=cprog(c);return p?'<div style="margin:6px 0"><b>'+X(c.n)+'</b> — '+p.done+'/'+p.days+' يوم (مضى '+p.el+')<div class="row" style="margin-top:4px"><button data-sc="'+X(c.hid)+'">انسخ كود التحدي</button><button data-bd="'+X(c.hid)+'">🏁 الترتيب</button></div><div id="bd-'+X(c.hid)+'" role="status" aria-live="polite"></div></div>':''}).join('')||'<div class="mut">مفيش تحديات.</div>')+'<div class="row" style="margin-top:6px;flex-wrap:nowrap"><input id="hs-nk" placeholder="اسمك المستعار في لوحة الترتيب" maxlength="20" value="'+X(nick())+'" aria-label="الاسم المستعار"></div><div class="row" style="margin-top:6px;flex-wrap:nowrap"><input id="hs-cn" placeholder="اسم التحدي (مثلًا: 21 يوم رياضة)" aria-label="اسم التحدي"><input id="hs-cd" type="number" min="1" max="365" value="21" style="width:78px" aria-label="عدد الأيام"><button id="hs-cs">ابدأ</button></div><div class="row" style="margin-top:6px;flex-wrap:nowrap"><input id="hs-ci" placeholder="الصق كود تحدي من صديق" aria-label="كود تحدي"><button id="hs-cj">انضم</button></div>')
 +sec('📤 تقرير الأسبوع','<pre style="white-space:pre-wrap;margin:0 0 6px;font-family:inherit">'+X(summary())+'</pre><button id="hs-sh">شارك نص</button> <button id="hs-img">شارك كارت صورة</button>')+'</div>';
 document.body.appendChild(box);var q=box.querySelector('#hs-q');
 box.addEventListener('click',function(ev){var t=ev.target;if(t===box||t.id==='hs-x')return close();
  if(t.id==='hs-go'){var res=quick(q.value);box.querySelector('#hs-r').innerHTML=res.length?res.map(function(r){return'<div>'+(r.ok?'✅ '+X(r.n):'❓ مش متأكد من: '+X(r.p))+'</div>'}).join(''):'<div>اكتب حاجة الأول</div>';if(res.some(function(r){return r.ok}))try{render()}catch(x){}q.value=''}
  if(t.id==='hs-add'){var a=box.querySelector('#hs-a').value,b=box.querySelector('#hs-b').value;if(a&&b&&a!==b&&!stacks().some(function(s){return s.a===a&&s.b===b})){stacks().push({a:a,b:b});save();open()}}
  if(t.dataset&&t.dataset.del!==undefined){stacks().splice(+t.dataset.del,1);save();open()}
  if(t.id==='hs-sy'){var c={url:box.querySelector('#hs-su').value.trim(),key:box.querySelector('#hs-sk').value.trim(),pw:box.querySelector('#hs-sp').value},o=box.querySelector('#hs-sr');try{localStorage.setItem('hm_sync_cfg',JSON.stringify(c))}catch(x){}o.textContent='⏳ جاري المزامنة…';sync(c).then(function(n){o.textContent='✅ تمت المزامنة'+(n?' · اتضاف '+n+' عنصر من الأجهزة التانية':'');if(n)try{render()}catch(x){}}).catch(function(x){o.textContent='❌ '+(x&&x.message||'فشل')})}
  if(t.dataset&&t.dataset.bd){var bc=challenges().filter(function(z){return z.hid===t.dataset.bd})[0],bo=box.querySelector('[id="bd-'+t.dataset.bd+'"]'),nk=box.querySelector('#hs-nk');try{localStorage.setItem('hm_nick',clean(nk.value,20))}catch(x){}if(bc&&bo){bo.textContent='⏳…';board(bc).then(function(rows){bo.innerHTML=rows.length?'<ol style="margin:4px 0;padding-inline-start:20px">'+rows.map(function(r){return'<li>'+X(clean(r.nick,20))+' — '+(+r.done||0)+'/'+(+r.days||0)+'</li>'}).join('')+'</ol>':'<div class="mut">مفيش حد لسه.</div>'}).catch(function(x){bo.textContent='❌ '+(x&&x.message||'فشل')})}}
  if(t.id==='hs-img')shareCard();
  if(t.id==='hs-cs'){var cn=clean(box.querySelector('#hs-cn').value,60),cd=Math.round(+box.querySelector('#hs-cd').value);if(cn&&cd>=1&&cd<=365){startChallenge({n:cn,d:cd});try{render()}catch(x){}open()}}
  if(t.id==='hs-cj'){var o=dec(box.querySelector('#hs-ci').value);if(o){startChallenge(o);try{render()}catch(x){}open()}else toast('كود غير صالح')}
  if(t.dataset&&t.dataset.sc){var c=challenges().filter(function(z){return z.hid===t.dataset.sc})[0];if(c){var code=enc({n:c.n,d:c.days,w:c.w,i:c.ch||''});if(navigator.share)navigator.share({text:'اتحداك في «'+c.n+'» '+c.days+' يوم 💪\nالصق الكود في HABIT MENTALITY ← ✨ ← تحديات:\n'+code}).catch(function(){});else if(navigator.clipboard)navigator.clipboard.writeText(code).then(function(){toast('تم نسخ الكود')})}}
  if(t.id==='hs-sh'){var s=summary();if(navigator.share)navigator.share({text:s}).catch(function(){});else if(navigator.clipboard)navigator.clipboard.writeText(s).then(function(){toast('تم النسخ')})}});
 q.addEventListener('keydown',function(ev){if(ev.key==='Enter')box.querySelector('#hs-go').click()});
 box.addEventListener('keydown',function(ev){if(ev.key==='Escape')close()});box.querySelector('#hs-x').focus()}
function close(){if(box){box.remove();box=null;if(last&&last.focus)last.focus()}}
function fab(){if(document.getElementById('hm-fab'))return;var b=document.createElement('button');b.id='hm-fab';b.type='button';b.textContent='✨';b.setAttribute('aria-label','المساعد الذكي');
 b.style.cssText='position:fixed;left:14px;bottom:18px;z-index:9999;width:52px;height:52px;border-radius:50%;border:0;font-size:1.4rem;background:linear-gradient(135deg,var(--a1,#7c5cff),var(--a2,#18c5b3));color:#fff;box-shadow:0 4px 14px rgba(0,0,0,.35)';b.onclick=open;document.body.appendChild(b)}
/* ---------- إمكانية الوصول ---------- */
function a11y(){try{var n=document.querySelector('nav');if(n){n.setAttribute('role','navigation');n.setAttribute('aria-label','التنقل الرئيسي')}
 var t=document.getElementById('tt');if(t){t.setAttribute('role','status');t.setAttribute('aria-live','polite')}
 document.querySelectorAll('button:not([aria-label]),[role=button]:not([aria-label])').forEach(function(b){if(!(b.textContent||'').trim().replace(/[^\u0600-\u06FFa-zA-Z0-9]/g,''))b.setAttribute('aria-label',b.title||(b.textContent||'').trim()||'زر')});
 document.querySelectorAll('input:not([aria-label]),textarea:not([aria-label]),select:not([aria-label])').forEach(function(i){if(!i.id||!document.querySelector('label[for="'+i.id+'"]')){var l=i.placeholder||i.title;if(l)i.setAttribute('aria-label',l)}});
 document.querySelectorAll('[onclick]:not(button):not(a):not(input):not([role]),[data-hm-click]:not(button):not(a):not(input):not([role])').forEach(function(el){el.setAttribute('role','button');el.tabIndex=0});
 document.querySelectorAll('img:not([alt])').forEach(function(i){i.alt=''})}catch(x){}}
document.addEventListener('keydown',function(ev){var el=ev.target;if((ev.key==='Enter'||ev.key===' ')&&el&&el.getAttribute&&el.getAttribute('role')==='button'&&el.tagName!=='BUTTON'){ev.preventDefault();el.click()}});
var st1=document.createElement('style');st1.textContent=':focus-visible{outline:3px solid #ffd54a!important;outline-offset:2px}';document.head.appendChild(st1);
var tm=null,sch=function(){clearTimeout(tm);tm=setTimeout(function(){(window.requestIdleCallback||function(f){f()})(a11y)},900)};try{var mo=new MutationObserver(sch);var vv=document.getElementById('v');if(vv)mo.observe(vv,{childList:true});mo.observe(document.body,{childList:true})}catch(x){}
a11y();setTimeout(heads,3500);
window.__hmSmart={advice:advice,heads:heads,board:board,rid:rid,sync:sync,seal:seal,unseal:unseal,merge:merge,enc:enc,dec:dec,startChallenge:startChallenge,cprog:cprog,challenges:challenges,card:card,insights:insights,quick:quick,summary:summary,tok:tok,open:open,cfg:cfg,bcfg:bcfg,nick:nick,clean:clean};
})();

/* ---------- التقييم اليومي والمراجعة: قسم قابل للطي ---------- */
(function(){try{
var K='hm_close_open';
function get(){try{return localStorage.getItem(K)==='1'}catch(e){return false}}
function put(v){try{localStorage.setItem(K,v?'1':'0')}catch(e){}}
if(!document.getElementById('hm-fold-css')){var st=document.createElement('style');st.id='hm-fold-css';
st.textContent='#td-close.hm-fold>.hm-h{cursor:pointer;-webkit-user-select:none;user-select:none;padding:12px 14px;border-radius:16px;background:var(--card);box-shadow:0 3px 12px #12232b14}'
+'#td-close.hm-fold>.hm-h::after{content:"\\203A";font-weight:800;transform:rotate(90deg);transition:transform .2s}'
+'#td-close.hm-fold.open>.hm-h::after{transform:rotate(-90deg)}'
+'#td-close.hm-fold:not(.open)>#td-cbox{display:none}'
+'#td-close.hm-fold.open>#td-cbox{margin-top:8px}';
document.head.appendChild(st)}
function fold(){try{
var sec=document.getElementById('td-close');if(!sec||sec.getAttribute('data-hmf'))return;
var h=sec.querySelector('.hm-h');if(!h)return;
sec.setAttribute('data-hmf','1');sec.classList.add('hm-fold');
var sp=h.querySelector('span');
if(sp&&document.documentElement.lang==='ar')sp.textContent='\uD83C\uDF19 التقييم اليومي والمراجعة';
var o=get();if(o)sec.classList.add('open');
h.setAttribute('role','button');h.tabIndex=0;h.setAttribute('aria-expanded',o?'true':'false');
function tg(){var n=sec.classList.toggle('open');put(n);h.setAttribute('aria-expanded',n?'true':'false')}
h.addEventListener('click',tg);
h.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();tg()}});
}catch(e){console.error('hm-fold',e)}}
try{if(typeof window.render==='function'&&!window.render.__hmFold){var _r=window.render;var w=function(){var r=_r.apply(this,arguments);fold();return r};w.__hmFold=1;window.render=w}}catch(e){}
try{var vv=document.getElementById('v');if(vv)new MutationObserver(function(){fold()}).observe(vv,{childList:true})}catch(e){}
fold();[400,1200,3000].forEach(function(t){setTimeout(fold,t)});
}catch(e){console.error('hm-fold',e)}})();

/* ---------- أدوات اليوم الذكية: سلاسل في خطر · يوم راحة · ملخص 7 أيام ---------- */
(function(){try{
if(window.__hmPro)return;window.__hmPro=1;
function ar(){return document.documentElement.lang==='ar'}
function esc(x){try{return e(x)}catch(_){return String(x==null?'':x).replace(/[&<>"']/g,'')}}
function nm(h){return ((h.ic||'')+' '+h.name).trim()}
function risk(){var o=[];try{if(date!==T||new Date().getHours()<16)return o;
H().forEach(function(h){if(h.ar)return;var c=null;try{c=dayCls(h,T)}catch(_){}if(c!=='pend')return;var k=0;try{k=cur(h)}catch(_){}if(k>=3)o.push({h:h,k:k})});
o.sort(function(a,b){return b.k-a.k})}catch(_){}return o.slice(0,4)}
function restUsed(){try{for(var i=0;i<7;i++){var d=addD(T,-i),L=S.logs[d]||{};for(var k in L){if(L[k]&&L[k].r==='rest')return d}}}catch(_){}return null}
function pend(){var a=[];try{H().forEach(function(h){if(h.ar)return;if(dayCls(h,T)==='pend')a.push(h.id)})}catch(_){}return a}
function pc(ds){try{var p=pts(ds);return p[1]?Math.round(100*p[0]/p[1]):null}catch(_){return null}}
function days(from,n){var a=[];for(var i=0;i<n;i++)a.push(addD(T,from+i));return a}
function summary(){try{
var c7=days(-7,7),p7=days(-14,7),a=pc(c7),b=pc(p7);if(a==null)return null;
var best=null,worst=null;c7.forEach(function(d){var v=pc([d]);if(v==null)return;var o={d:d,v:v};if(!best||v>best.v)best=o;if(!worst||v<worst.v)worst=o});
var rows=[];S.habits.forEach(function(h){if(h.ar)return;var dn=0,fl=0;c7.forEach(function(d){var c=null;try{c=dayCls(h,d)}catch(_){}if(c==='done')dn++;else if(c==='fail')fl++});if(dn+fl>=3)rows.push({h:h,r:dn/(dn+fl),dn:dn,t:dn+fl})});
rows.sort(function(x,y){return y.r-x.r});
var top=rows[0],low=rows.length>1?rows[rows.length-1]:null,dl=(b==null)?null:a-b,tip;
if(low&&low.r<.5)tip='صغّر «'+low.h.name+'» لنسخة دقيقتين واربطها بعادة ثابتة بتعملها كل يوم.';
else if(dl!=null&&dl>=10)tip='تحسّن واضح عن الأسبوع اللي قبله — ثبّت نفس الروتين.';
else if(dl!=null&&dl<=-10)tip='الأداء نزل عن الأسبوع اللي قبله'+(worst?'؛ أضعف يوم كان '+DAYS[wIdx(worst.d)]+' — خفّف حمله.':'.');
else tip='ثبات كويس؛ ارفع عادة واحدة بس درجة هذا الأسبوع.';
return{a:a,dl:dl,best:best,worst:worst,top:top,low:low,tip:tip}}catch(_){return null}}
function build(){
var r=risk(),rh='';
if(r.length)rh='<section class="hm-sec" id="hm-pro-risk"><div class="hm-h"><span>🔥 سلاسل في خطر</span></div><div class="card">'+r.map(function(x){return '<div class="row sp" style="margin:6px 0;align-items:center"><span>'+esc(nm(x.h))+' · '+x.k+' يوم</span><button class="pri" data-hm-click="hmProMin(\''+esc(x.h.id)+'\')">الحد الأدنى ✅</button></div>'}).join('')+'</div></section>';
var m=summary(),can=(date===T)&&!restUsed()&&pend().length>0,mh='';
if(m||can){mh='<section class="hm-sec" id="hm-pro">';
if(m){var arrow=m.dl==null?'':(m.dl>0?' ▲ '+m.dl:(m.dl<0?' ▼ '+Math.abs(m.dl):' ='));
mh+='<details class="dt" '+(window.__hmProO?'open':'')+' data-hm-toggle="hmWinSet(\'__hmProO\',this.open)"><summary><span>📊 ملخص آخر 7 أيام · '+m.a+'%'+arrow+'</span></summary><div class="card">'
+'<div>الإنجاز: <b>'+m.a+'%</b>'+(m.dl==null?'':' <span class="mut">('+(m.dl>=0?'+':'')+m.dl+' عن الأسبوع السابق)</span>')+'</div>'
+(m.best?'<div class="mut" style="margin-top:6px">أقوى يوم: '+DAYS[wIdx(m.best.d)]+' ('+m.best.v+'%)'+(m.worst&&m.worst.d!==m.best.d?' · أضعف يوم: '+DAYS[wIdx(m.worst.d)]+' ('+m.worst.v+'%)':'')+'</div>':'')
+(m.top?'<div class="mut" style="margin-top:6px">أنجح عادة: '+esc(nm(m.top.h))+' ('+m.top.dn+'/'+m.top.t+')'+(m.low&&m.low!==m.top?' · تحتاج انتباه: '+esc(nm(m.low.h))+' ('+m.low.dn+'/'+m.low.t+')':'')+'</div>':'')
+'<div style="margin-top:8px">💡 '+esc(m.tip)+'</div></div></details>'}
if(can)mh+='<button class="pri" style="width:100%;margin-top:8px" data-hm-click="hmProRest()">🛌 يوم راحة اليوم — بدون كسر السلاسل (مرة كل 7 أيام)</button>';
mh+='</section>'}
return{risk:rh,main:mh}}
window.hmProMin=function(id){try{if(typeof window.minT==='function')window.minT(id);else{put(T,id,{l:1});render()}}catch(_){console.error(_)}};
window.hmProRest=function(){try{var u=restUsed();if(u)return toast('يوم الراحة اتستخدم قبل كده خلال آخر 7 أيام');
var ids=pend();if(!ids.length)return toast('مفيش عادات متبقية النهارده');
var prev={};ids.forEach(function(id){var o=S.logs[T]&&S.logs[T][id];prev[id]=o?JSON.parse(JSON.stringify(o)):null;put(T,id,{l:-1,r:'rest'})});
render();toast('🛌 يوم راحة: ما اتكسرتش أي سلسلة',function(){ids.forEach(function(id){try{if(prev[id])S.logs[T][id]=prev[id];else delete S.logs[T][id]}catch(_){}});save();render()})}catch(_){console.error(_)}};
function extras(){try{
if(!ar()||tab!=='today'||date!==T)return;
var v=document.getElementById('v');if(!v||v.querySelector('#hm-pro-done'))return;
var b=build();
var hd=v.querySelector('#td-head'),cl=v.querySelector('#td-close');
if(b.risk){if(hd)hd.insertAdjacentHTML('afterend',b.risk);else if(cl)cl.insertAdjacentHTML('beforebegin',b.risk)}
if(b.main){if(cl)cl.insertAdjacentHTML('beforebegin',b.main);else v.insertAdjacentHTML('beforeend',b.main)}
v.insertAdjacentHTML('beforeend','<i id="hm-pro-done" hidden></i>')
}catch(_){console.error('hm-pro',_)}}
window.__hmProT={build:build,summary:summary,risk:risk};
try{if(typeof window.render==='function'&&!window.render.__hmPro){var _r=window.render;var w=function(){var r=_r.apply(this,arguments);extras();return r};w.__hmPro=1;if(window.render.__hmFold)w.__hmFold=1;window.render=w}}catch(_){}
try{var vv=document.getElementById('v');if(vv)new MutationObserver(function(){extras()}).observe(vv,{childList:true})}catch(_){}
setTimeout(extras,500);setTimeout(extras,1500);
}catch(_){console.error('hm-pro',_)}})();

/* ---------- توقيت تذكير متعلَّم + شريك مساءلة + مدخل المساعد الذكي ---------- */
(function(){try{
if(window.__hmPro2)return;window.__hmPro2=1;
var PC={};
function ar(){return document.documentElement.lang==='ar'}
function esc(x){try{return e(x)}catch(_){return String(x==null?'':x).replace(/[&<>"']/g,'')}}
function pad(n){return String(n).padStart(2,'0')}
function mins(t){var m=/^(\d\d):(\d\d)$/.exec(t||'');return m?+m[1]*60+ +m[2]:null}
function fmt(m){m=((Math.round(m)%1440)+1440)%1440;return pad(Math.floor(m/60))+':'+pad(m%60)}
function dstr(t){var d=new Date(t);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function ago(t){var s=(Date.now()-new Date(t).getTime())/1000;if(!(s>=0))return'';if(s<3600)return'قبل '+Math.max(1,Math.round(s/60))+' د';if(s<86400)return'قبل '+Math.round(s/3600)+' س';return'قبل '+Math.round(s/86400)+' يوم'}
function SM(){return window.__hmSmart||{}}
function chs(){try{return(SM().challenges?SM().challenges():[]).filter(function(c){return c&&c.ch&&hb(c.hid)})}catch(_){return[]}}
/* ===== 4) تسجيل وقت الإنجاز + تعلّم أنسب وقت تذكير ===== */
function stamp(id,d){try{if(d!==T)return;var o=S.logs[d]&&S.logs[d][id];if(o&&o.l>0&&!o.tm){var n=new Date();o.tm=pad(n.getHours())+':'+pad(n.getMinutes());save()}
 if(o&&o.l>0){chs().forEach(function(c){if(c.hid===id)setTimeout(function(){sync2(c,true).then(repaint)},1500)})}}catch(_){}}
try{var _put=put;put=function(d,id,p){var r=_put.apply(this,arguments);try{if(p&&p.l>0)stamp(id,d)}catch(_){}return r}}catch(_){}
try{var _lvl=lvl;lvl=function(id,l){var r=_lvl.apply(this,arguments);try{stamp(id,date)}catch(_){}return r}}catch(_){}
function dis(){try{return JSON.parse(localStorage.getItem('hm_lt_dis')||'{}')}catch(_){return{}}}
function learn(){var out=[],D=dis();try{S.habits.forEach(function(h){if(h.ar)return;var v=ver(h,T),r=v.rem||{};if(r.t2||(+r.ev>=1))return;
 var a=[];for(var i=1;i<=30;i++){var l=S.logs[addD(T,-i)];l=l&&l[h.id];if(l&&l.l>0&&l.tm){var m=mins(l.tm);if(m!=null)a.push(m)}}
 if(a.length<(r.on?6:8))return;a.sort(function(x,y){return x-y});
 var q=function(p){return a[Math.min(a.length-1,Math.floor(p*(a.length-1)))]};
 var med=q(.5);if(q(.75)-q(.25)>120)return;
 var target=Math.max(0,Math.round(med/5)*5-15),ts=fmt(target),cu=r.on?mins(r.t1):null;
 if(r.on&&cu!=null&&Math.abs(cu-target)<45)return;if(D[h.id]===ts)return;
 out.push({h:h,ts:ts,med:fmt(med),n:a.length,on:!!r.on,old:r.on?r.t1:'',gap:cu==null?999:Math.abs(cu-target)})})}catch(_){}
 out.sort(function(x,y){return y.gap-x.gap});return out.slice(0,2)}
window.hmLtApply=function(id,ts){try{var h=hb(id);if(!h||!/^\d\d:\d\d$/.test(ts))return;
 h.rem=Object.assign({},h.rem||{},{on:true,t1:ts});(h.vs||[]).forEach(function(v){if(!v.to&&v.rem)v.rem=Object.assign({},v.rem,{on:true,t1:ts})});
 save();try{if(window.hmNotifSync)window.hmNotifSync()}catch(_){}render();toast('⏰ اتضبط تذكير «'+h.name+'» على '+ts)}catch(_){console.error(_)}};
window.hmLtSkip=function(id,ts){try{var D=dis();D[id]=ts;localStorage.setItem('hm_lt_dis',JSON.stringify(D))}catch(_){}render()};
function ltHtml(){var L=learn();if(!L.length)return'';
 return'<section class="hm-sec" id="hm-lt"><div class="hm-h"><span>⏰ توقيت تذكير أذكى</span></div><div class="card">'+L.map(function(x){
 return'<div style="margin:8px 0"><b>'+esc(((x.h.ic||'')+' '+x.h.name).trim())+'</b><div class="mut">بتنفّذها غالبًا حوالي '+x.med+' (من آخر '+x.n+' مرة)'+(x.on?' · تذكيرك الحالي '+esc(x.old):' · مفيش تذكير عليها')+'</div>'
 +'<div class="row" style="margin-top:6px"><button class="pri" data-hm-click="hmLtApply(\''+esc(x.h.id)+'\',\''+x.ts+'\')">'+(x.on?'غيّر التذكير إلى ':'فعّل تذكير ')+x.ts+'</button><button data-hm-click="hmLtSkip(\''+esc(x.h.id)+'\',\''+x.ts+'\')">مش دلوقتي</button></div></div>'}).join('')+'</div></section>'}
/* ===== 6) شريك مساءلة (فوق لوحة الترتيب الموجودة) ===== */
function cfg2(){try{var c=JSON.parse(localStorage.getItem('hm_sync_cfg')||'{}');return /^https:\/\/[\w-]+\.supabase\.co$/.test(c.url||'')&&c.key?c:null}catch(_){return null}}
function nick2(){try{return String(localStorage.getItem('hm_nick')||'').replace(/[<>"'&]/g,'').trim().slice(0,20)}catch(_){return''}}
function myStats(c){var p=(SM().cprog&&SM().cprog(c))||{done:0},k=0;try{k=cur(hb(c.hid))}catch(_){}return{done:p.done,k:k,td:((S.logs[T]||{})[c.hid]||{}).l>0}}
function sync2(c,force){var k=cfg2(),nk=nick2();if(!k||!nk||!c.ch)return Promise.resolve(null);
 var e0=PC[c.ch]=PC[c.ch]||{rows:null,at:0,err:'',ext:false};
 if(!force&&Date.now()-e0.at<600000)return Promise.resolve(e0);e0.at=Date.now();
 var m=myStats(c),H={apikey:k.key,Authorization:'Bearer '+k.key,'Content-Type':'application/json'},base=k.url+'/rest/v1/hm_board';
 var basic={ch:c.ch,nick:nk,done:m.done,days:c.days,updated_at:new Date().toISOString()},ext=Object.assign({},basic,{streak:m.k,today_done:m.td});
 var useExt;try{useExt=localStorage.getItem('hm_pt_ext')!=='0'}catch(_){useExt=true}
 function post(b){return fetch(base,{method:'POST',headers:Object.assign({Prefer:'resolution=merge-duplicates'},H),body:JSON.stringify(b)})}
 var p=useExt?post(ext).then(function(r){if(r.ok){e0.ext=true;return r}if(r.status===400){e0.ext=false;try{localStorage.setItem('hm_pt_ext','0')}catch(_){}return post(basic)}return r}):(e0.ext=false,post(basic));
 return p.then(function(r){if(!r.ok)throw new Error('فشل الإرسال '+r.status);return fetch(base+'?ch=eq.'+c.ch+'&select='+(e0.ext?'nick,done,days,updated_at,streak,today_done':'nick,done,days,updated_at')+'&order=done.desc&limit=30',{headers:H})})
 .then(function(r){if(!r.ok)throw new Error('فشل القراءة '+r.status);return r.json()}).then(function(rows){e0.rows=Array.isArray(rows)?rows:[];e0.err='';return e0}).catch(function(x){e0.err=(x&&x.message)||'فشل';return e0})}
function ptBody(){var cs=chs(),nk=nick2(),k=cfg2(),h='';
 if(!cs.length)return'<div class="mut">مفيش شريك لسه.</div>';
 if(!k)return'<div class="mut">اضبط المزامنة (Supabase) الأول من ✨ المساعد الذكي.</div><div class="row" style="margin-top:6px"><button data-hm-click="hmSmartOpen()">فتح المساعد الذكي</button></div>';
 if(!nk)return'<div class="mut">اكتب اسمك المستعار الأول.</div><div class="row" style="margin-top:6px"><button data-hm-click="hmPtOpen()">🤝 إعداد الشريك</button></div>';
 cs.forEach(function(c){var m=myStats(c),e0=PC[c.ch],rows=e0&&e0.rows?e0.rows.filter(function(r){return String(r.nick||'')!==nk}):null,lag=false,hint='';
 h+='<div style="margin:10px 0"><b>'+esc(c.n)+'</b> · أنا '+m.done+'/'+c.days+(m.k>=2?' · 🔥 '+m.k:'')+' '+(m.td?'✅':'⏳');
 if(!e0||!e0.rows)h+='<div class="mut">'+(e0&&e0.err?'❌ '+esc(e0.err):'⏳ بحدّث…')+'</div>';
 else if(!rows.length)h+='<div class="mut">لسه مفيش شريك انضم — ابعتله الكود.</div>';
 else rows.forEach(function(r){var fresh=r.updated_at&&dstr(r.updated_at)===T,done=+r.done||0,st;
  if(e0.ext){st=fresh?(r.today_done?'✅ خلّص النهارده':'⏳ لسه'):'⏳ لسه ما فتحش النهارده';if(!(fresh&&r.today_done))lag=true;if(fresh&&r.today_done&&!m.td)hint=String(r.nick||'')}
  else{st=r.updated_at?'آخر ظهور '+ago(r.updated_at):'';if(!r.updated_at||Date.now()-new Date(r.updated_at).getTime()>72e6)lag=true}
  h+='<div class="row sp" style="margin:4px 0"><span>👤 '+esc(String(r.nick||'').slice(0,20))+(r.streak>=2?' · 🔥 '+(+r.streak):'')+'</span><span class="mut">'+done+'/'+(+r.days||c.days)+' · '+st+'</span></div>'});
 if(hint)h+='<div style="margin:6px 0">💪 '+esc(hint)+' خلّص «'+esc(c.n)+'» النهارده — دورك!</div>'+(m.td?'':'<div class="row"><button class="pri" data-hm-click="hmProMin(\''+esc(c.hid)+'\')">الحد الأدنى ✅</button></div>');
 h+='<div class="row" style="margin-top:6px"><button data-hm-click="hmPtRef(\''+esc(c.ch)+'\')">🔄 تحديث</button>'+(lag&&e0&&e0.rows&&rows.length?'<button data-hm-click="hmPtNudge(\''+esc(c.ch)+'\')">📲 ذكّره</button>':'')+'</div></div>'});
 return h}
function ptHtml(){var cs=chs();
 if(!cs.length)return'<section class="hm-sec" id="hm-pt"><div class="row"><button data-hm-click="hmPtOpen()">🤝 شريك مساءلة</button></div></section>';
 return'<section class="hm-sec" id="hm-pt"><div class="hm-h"><span>🤝 شركاء المساءلة</span><small><button data-hm-click="hmPtOpen()" style="padding:2px 10px">➕</button></small></div><div class="card" id="hm-pt-body">'+ptBody()+'</div></section>'}
function repaint(){try{var b=document.getElementById('hm-pt-body');if(b)b.innerHTML=ptBody()}catch(_){}}
window.hmPtRef=function(ch){var c=chs().filter(function(z){return z.ch===ch})[0];if(c)sync2(c,true).then(repaint)};
function shareTxt(t){if(navigator.share)navigator.share({text:t}).catch(function(){});else if(navigator.clipboard)navigator.clipboard.writeText(t).then(function(){toast('تم النسخ')})}
window.hmPtNudge=function(ch){var c=chs().filter(function(z){return z.ch===ch})[0];if(c)shareTxt('يلا نكمل «'+c.n+'» النهارده 💪 ما تكسرش السلسلة!')};
window.hmSmartOpen=function(){try{if(SM().open)SM().open();else toast('حدّث الملف hm-smart-addon.js')}catch(_){}};
function mclose(){var m=document.getElementById('hm-pt-m');if(m)m.remove()}
window.hmPtClose=mclose;
window.hmPtOpen=function(){try{mclose();var hs=(S.habits||[]).filter(function(h){return !h.ar}),m=document.createElement('div');m.id='hm-pt-m';m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');
 m.style.cssText='position:fixed;inset:0;z-index:99998;background:rgba(0,0,0,.6);display:flex;align-items:flex-end;justify-content:center';
 m.innerHTML='<div style="background:var(--bg,#0f1a1f);color:var(--ink,#fff);width:100%;max-width:560px;max-height:88vh;overflow:auto;border-radius:20px 20px 0 0;padding:16px">'
 +'<div class="row sp"><h3 style="margin:0">🤝 شريك مساءلة</h3><button data-hm-click="hmPtClose()" aria-label="إغلاق">✕</button></div>'
 +'<label>اسمك المستعار (يظهر لشريكك)</label><input id="hmpt-n" maxlength="20" value="'+esc(nick2())+'" data-hm-change="hmPtNick(this.value)">'
 +'<div class="card" style="margin:10px 0"><b>ابدأ شراكة على عادة موجودة</b><div class="row" style="margin-top:6px;flex-wrap:nowrap"><select id="hmpt-h">'+hs.map(function(h){return'<option value="'+esc(h.id)+'">'+esc(h.name)+'</option>'}).join('')+'</select><select id="hmpt-d" style="width:90px">'+[7,14,21,30,60,90].map(function(d){return'<option value="'+d+'"'+(d===30?' selected':'')+'>'+d+' يوم</option>'}).join('')+'</select></div><div class="row" style="margin-top:6px"><button class="pri" data-hm-click="hmPtCreate()">إنشاء وإرسال الكود</button></div></div>'
 +'<div class="card" style="margin:10px 0"><b>انضم لشريك</b><div class="row" style="margin-top:6px;flex-wrap:nowrap"><input id="hmpt-c" placeholder="الصق كود الشراكة"><button class="pri" data-hm-click="hmPtJoin()">انضم</button></div></div>'
 +'<div class="mut" style="font-size:.8rem">بيتشارك مع شريكك: اسمك المستعار وعدد أيام إنجازك فقط. محتاج إعداد المزامنة (Supabase) من ✨ المساعد الذكي.</div>'
 +'<details style="margin-top:8px"><summary class="mut">تفعيل حالة اليوم والسلسلة للشريك (اختياري)</summary><div class="mut" style="font-size:.8rem;margin:6px 0">شغّل الأمر ده مرة واحدة في SQL Editor بتاع Supabase:</div><pre style="white-space:pre-wrap;font-size:.75rem;direction:ltr;text-align:left" id="hmpt-sql">alter table hm_board add column if not exists streak int default 0, add column if not exists today_done boolean default false;</pre><div class="row"><button data-hm-click="hmPtSql()">نسخ الأمر</button><button data-hm-click="hmPtRetry()">أضفته — جرّب تاني</button></div></details>'
 +'<div class="row" style="margin-top:10px"><button data-hm-click="hmSmartOpen()">✨ المساعد الذكي (تحديات · مزامنة)</button></div></div>';
 m.addEventListener('click',function(ev){if(ev.target===m)mclose()});document.body.appendChild(m)}catch(_){console.error(_)}};
window.hmPtNick=function(v){try{localStorage.setItem('hm_nick',String(v||'').replace(/[<>"'&]/g,'').trim().slice(0,20))}catch(_){}};
window.hmPtSql=function(){var t=document.getElementById('hmpt-sql');if(t&&navigator.clipboard)navigator.clipboard.writeText(t.textContent).then(function(){toast('تم نسخ الأمر')})};
window.hmPtRetry=function(){try{localStorage.removeItem('hm_pt_ext')}catch(_){}Object.keys(PC).forEach(function(k){PC[k].at=0});chs().forEach(function(c){sync2(c,true).then(repaint)});toast('بحاول تاني…')};
window.hmPtCreate=function(){try{var m=document.getElementById('hm-pt-m');hmPtNick(m.querySelector('#hmpt-n').value);if(!nick2())return toast('اكتب اسمك المستعار الأول');
 var hid=m.querySelector('#hmpt-h').value,d=Math.round(+m.querySelector('#hmpt-d').value),h=hb(hid);if(!h||!SM().challenges)return;
 var c=chs().filter(function(z){return z.hid===hid})[0];if(!c){c={hid:hid,start:T,days:d,n:h.name,w:'',ch:SM().rid()};SM().challenges().push(c);save()}
 var code=SM().enc({n:c.n,d:c.days,w:c.w||'',i:c.ch});shareTxt('أنا وأنت شركاء في «'+c.n+'» '+c.days+' يوم 💪\nافتح HABIT MENTALITY ← 🤝 شريك مساءلة ← انضم، والصق الكود:\n'+code);
 sync2(c,true).then(repaint);mclose();render()}catch(_){console.error(_)}};
window.hmPtJoin=function(){try{var m=document.getElementById('hm-pt-m');hmPtNick(m.querySelector('#hmpt-n').value);if(!nick2())return toast('اكتب اسمك المستعار الأول');
 var o=SM().dec&&SM().dec(m.querySelector('#hmpt-c').value);if(!o)return toast('كود غير صالح');if(!o.i)return toast('الكود ده قديم وبدون لوحة مشتركة');
 if(SM().challenges().some(function(z){return z.ch===o.i}))return toast('انت منضم بالفعل');
 var ex=(S.habits||[]).filter(function(h){return !h.ar&&h.name===o.n})[0];
 if(ex){SM().challenges().push({hid:ex.id,start:T,days:o.d,n:o.n,w:o.w||'',ch:o.i});save()}else SM().startChallenge(o);
 chs().forEach(function(c){if(c.ch===o.i)sync2(c,true).then(repaint)});mclose();render();toast('🤝 انضممت للشراكة')}catch(_){console.error(_)}};
/* ===== الحقن في الشاشات ===== */
function extras2(){try{if(!ar())return;var v=document.getElementById('v');if(!v)return;
 if(tab==='set'){if(v.querySelector('#hm-pro-set'))return;var h2=v.querySelector('h2'),c='<div class="card" id="hm-pro-set"><h3>🤝 الشركاء والمساعد الذكي</h3><div class="row"><button data-hm-click="hmPtOpen()">🤝 شريك مساءلة</button><button data-hm-click="hmSmartOpen()">✨ المساعد الذكي (تحديات · مزامنة)</button></div></div>';if(h2)h2.insertAdjacentHTML('afterend',c);else v.insertAdjacentHTML('afterbegin',c);return}
 if(tab!=='today'||date!==T||v.querySelector('#hm-p2m'))return;
 var cl=v.querySelector('#td-close'),h=ltHtml()+ptHtml();
 if(h){if(cl)cl.insertAdjacentHTML('beforebegin',h);else v.insertAdjacentHTML('beforeend',h)}
 v.insertAdjacentHTML('beforeend','<i id="hm-p2m" hidden></i>');
 chs().forEach(function(c){sync2(c,false).then(repaint)})}catch(_){console.error('hm-pro2',_)}}
try{if(typeof window.render==='function'&&!window.render.__hmPro2){var _r=window.render;var w=function(){var r=_r.apply(this,arguments);extras2();return r};w.__hmPro2=1;if(window.render.__hmFold)w.__hmFold=1;if(window.render.__hmPro)w.__hmPro=1;window.render=w}}catch(_){}
try{var vv=document.getElementById('v');if(vv)new MutationObserver(function(){extras2()}).observe(vv,{childList:true})}catch(_){}
setTimeout(extras2,600);setTimeout(extras2,1800);
window.__hmPro2T={learn:learn,ptBody:ptBody,ptHtml:ptHtml,ltHtml:ltHtml,sync2:sync2,PC:PC};
}catch(_){console.error('hm-pro2',_)}})();
