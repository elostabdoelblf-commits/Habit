/* ---- hm-notify-pro ---- */
/* إشعارات برو: أنواع متنوعة + تصميم جديد + إشعارات نظام + مركز إشعارات */
(function(){try{
if(window.__hmNP)return;window.__hmNP=1;
const EN=()=>{try{return LG()==='en'}catch(x){return false}};
const T=(a,b)=>{let L='ar';try{L=LGR()}catch(x){}return L==='ar'?a:(L==='en'?b:((window.HM_NT&&HM_NT[L]&&HM_NT[L][b])||b))};
const last={};
const R=(a,k)=>{k=k||a[0];let i,n=0;do{i=Math.floor(Math.random()*a.length)}while(a.length>1&&i===last[k]&&n++<6);last[k]=i;return a[i]};
const fxOn=()=>{try{return !(typeof S!=='undefined'&&S.set&&S.set.fx===false)}catch(x){return true}};
const sndOn=()=>{try{return !(typeof S!=='undefined'&&S.set&&S.set.snd===false)}catch(x){return true}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- الأنواع: ألوان + أيقونات + عناوين متنوعة ---------- */
const COL={ok:['#10b981','#059669'],err:['#f43f5e','#e11d48'],warn:['#f59e0b','#ea580c'],remind:['#0ea5e9','#6366f1'],focus:['#8b5cf6','#6366f1'],win:['#fbbf24','#f59e0b'],review:['#6366f1','#8b5cf6'],undo:['#64748b','#475569'],del:['#fb7185','#e11d48'],fire:['#fb923c','#ef4444'],info:['#3b82f6','#6366f1']};
const ICO={ok:'✅',err:'⛔',warn:'⚠️',remind:'🔔',focus:'🎯',win:'🏆',review:'📝',undo:'↩️',del:'🗑️',fire:'🔥',info:'💡'};
const TI={
ok:['تمام كده ✨','عاش يا وحش','اتعمل!','ممتاز 👌','كمّل كده','حلو أوي'],
err:['استنى لحظة','حصلت مشكلة','مش تمام','معلش'],
warn:['خد بالك','تنبيه سريع','لسه فيه حاجة','انتبه شوية'],
remind:['جه الميعاد!','فكّرتك 👀','يلا بينا','التذكير بتاعك','وقتها بالظبط'],
focus:['وضع التركيز','ركّز معايا','جلسة التركيز','وقت الشغل الجاد'],
win:['إنجاز جديد!','بطل بجد','مبروك 🎉','كسرتها!','فخر ليك'],
review:['مراجعة اليوم','لحظة تأمل','خلّينا نراجع'],
undo:['اتنفّذ','تم','حاجة اتغيّرت'],
del:['اتمسح','اتشال','اتحذف'],
fire:['السلسلة شغالة 🔥','نار نار','ماتقطعش!'],
info:['للعلم','معلومة','تحديث','لمحة سريعة']};
const TIE={ok:['Nice!','Done ✨','Got it'],err:['Hold on','Oops','Something went wrong'],warn:['Heads up','Quick alert'],remind:["It's time!",'Reminder','Your cue'],focus:['Focus mode','Stay locked in'],win:['Achievement!','Well done 🎉'],review:['Daily review','Reflect'],undo:['Done','Changed'],del:['Removed','Deleted'],fire:['Streak on 🔥','Keep it up'],info:['FYI','Update']};
const RT=[n=>`${n} مستنيك — خطوة صغيرة وتخلّصها`,n=>`جه ميعاد ${n}. ابدأ دلوقتي وبلاش تأجّل`,n=>`${n}... انت قدّها 💪`,n=>`متنساش ${n} النهارده`,n=>`${n} دلوقتي هيخلّي بكرة أسهل`,n=>`دقيقتين على ${n} وتفرق معاك`];
const GEN=['جه الميعاد، ابدأ دلوقتي','خطوة صغيرة وتخلّصها','يلا بينا، انت قدّها 💪','فكّرتك قبل ما الوقت يفوت','الاستمرارية أهم من الكمال','اللي يبدأ دلوقتي يكسب'];

function kind(m,u){
 if(/🏆|🎖|👑|🛡|إنجاز|ميدالية|لقب|درع/.test(m))return'win';
 if(/^\s*🔔|تذكير/.test(m))return'remind';
 if(/📝|المراجعة/.test(m))return'review';
 if(/🎯|⏰|جلسة التركيز|الاستراحة/.test(m))return'focus';
 if(/🔥|ستريك|سلسلة/.test(m))return'fire';
 if(/❌|⛔|🚫|تعذ|فشل|خطأ|غير متاح|لم يتم/.test(m))return'err';
 if(/⏳|⚠|باقي/.test(m))return'warn';
 if(/🗑|حذف|اتشالت|اتمسح/.test(m))return'del';
 if(u||/↩/.test(m))return'undo';
 if(/✅|✔|(^|\s)تم(\s|$)|اتسجّل|اتضاف|اتحفظ|اتعمل|اتنسخ|اتصدّر|نجح/.test(m))return'ok';
 return'info';
}
const rxI=/^\s*((?:\p{Extended_Pictographic}\uFE0F?(?:\u200D\p{Extended_Pictographic}\uFE0F?)*)|[✅✔❌⚠])\s*/u;
const DUR={ok:3300,info:4300,err:6200,warn:5600,remind:9500,win:6800,undo:7000,del:7000,focus:6500,review:6500,fire:5000};

/* ---------- اهتزاز ---------- */
const VIB={ok:[18],err:[60,40,60],warn:[40,30,40],remind:[90,50,90,50,160],focus:[30,30,30],review:[40,40],fire:[20,30,20],del:[25],undo:[15]};
const vibe=k=>{try{if(!fxOn()||!VIB[k])return;if(navigator.userActivation&&!navigator.userActivation.hasBeenActive)return;navigator.vibrate&&navigator.vibrate(VIB[k])}catch(x){}};

/* ---------- حاوية + سجل ---------- */
let host,LAST=null,lastMsg='',lastAt=0;
const getHost=()=>{if(host&&host.isConnected)return host;host=document.createElement('div');host.id='hmN';host.setAttribute('aria-live','polite');document.body.appendChild(host);return host};
const HK='hm_nh';
const hist=()=>{try{return JSON.parse(localStorage.getItem(HK)||'[]')||[]}catch(x){return[]}};
const saveH=a=>{try{localStorage.setItem(HK,JSON.stringify(a.slice(0,40)))}catch(x){}};
const rec=o=>{const a=hist();a.unshift({k:o.k,ic:o.ic,ti:o.ti,tx:o.tx,ts:Date.now()});saveH(a)};

function kill(card){if(!card||card.__gone)return;card.__gone=1;clearTimeout(card.__tm);card.style.animation='';card.classList.add('out');setTimeout(()=>card.remove(),290)}

function show(o){
 const box=getHost(),k=COL[o.k]?o.k:'info',c=COL[k];
 const card=document.createElement('div');
 card.className='hn k-'+k+(/^(remind|win|fire)$/.test(k)?' pulse':'');
 card.style.setProperty('--c',c[0]);card.style.setProperty('--c2',c[1]);card.setAttribute('role','status');
 const ic=document.createElement('div');ic.className='ic';ic.textContent=o.ic||ICO[k];
 const bd=document.createElement('div');bd.className='bd';
 const ti=document.createElement('div');ti.className='ti';const tb=document.createElement('b');tb.textContent=o.ti;const sm=document.createElement('small');sm.textContent=T('الآن','now');ti.append(tb,sm);
 const tx=document.createElement('div');tx.className='tx';tx.textContent=o.tx||'';
 bd.append(ti);if(o.tx)bd.append(tx);
 card.append(ic,bd);
 if(o.u){const b=document.createElement('button');b.className='hb';b.textContent=T('تراجع','Undo');b.onclick=ev=>{ev.stopPropagation();try{o.u()}catch(x){console.error(x)}kill(card)};card.append(b)}
 const d=Math.min(14000,(o.d||DUR[k]||4500)+Math.max(0,(o.tx||'').length-60)*35);
 const pg=document.createElement('div');pg.className='pg';pg.style.setProperty('--d',d+'ms');card.append(pg);
 box.prepend(card);LAST=card;
 {const live=[...box.querySelectorAll('.hn:not(.out)')];while(live.length>3)kill(live.pop())}
 /* مؤقت + إيقاف مؤقت عند اللمس */
 let left=d,t0=Date.now();
 card.__tm=setTimeout(()=>kill(card),left);
 const hold=()=>{clearTimeout(card.__tm);left-=Date.now()-t0;card.classList.add('hold')};
 const rel=()=>{if(card.__gone)return;t0=Date.now();card.__tm=setTimeout(()=>kill(card),Math.max(1200,left));card.classList.remove('hold')};
 /* سحب للإخفاء */
 let sx=0,sy=0,dx=0,dy=0,drag=false;
 card.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;drag=true;sx=e.clientX;sy=e.clientY;dx=dy=0;try{card.setPointerCapture(e.pointerId)}catch(x){}hold()});
 card.addEventListener('pointermove',e=>{if(!drag)return;dx=e.clientX-sx;dy=Math.min(0,e.clientY-sy);card.style.animation='none';card.style.transform='translate('+dx+'px,'+dy+'px)';card.style.opacity=String(Math.max(.2,1-Math.abs(dx)/280-Math.abs(dy)/130))});
 const end=()=>{if(!drag)return;drag=false;const moved=Math.abs(dx)>6||dy<-6;if(!moved||Math.abs(dx)>90||dy<-36){card.style.transform='';card.style.opacity='';kill(card)}else{card.style.transition='transform .22s,opacity .22s';card.style.transform='';card.style.opacity='';setTimeout(()=>{card.style.transition=''},240);rel()}};
 card.addEventListener('pointerup',end);card.addEventListener('pointercancel',end);
 if(!o.nohist)rec({k,ic:ic.textContent,ti:o.ti,tx:o.tx});
 vibe(k);
 setTimeout(()=>{try{i18n()}catch(x){}},30);
 return card;
}

/* ---------- استبدال toast ---------- */
const prev=window.toast;
function ntoast(m,u){
 try{if(typeof prev==='function')prev.apply(this,arguments)}catch(x){}
 try{
  let s=String(m==null?'':m).trim();if(!s)return;
  const now=Date.now();if(s===lastMsg&&now-lastAt<500)return;lastMsg=s;lastAt=now;
  const k=kind(s,u);let ic='';const mm=s.match(rxI);if(mm){ic=mm[1];s=s.slice(mm[0].length)}
  if(ic==='✅'&&k!=='ok')ic='';
  if(k==='remind'&&!EN()){const q=s.match(/^وقت\s+(.+)$/);if(q)s=R(RT,'rt')(q[1])}
  const ti=R((EN()?((window.HM_TIE&&HM_TIE[LGR()]&&HM_TIE[LGR()][k])||TIE[k]):TI[k]),'t'+k);
  show({k,ic:ic||ICO[k],ti,tx:s,u});
  /* مرّر أي زر يضيفه كود آخر على #tt القديم (مثل زر فتح التقرير) */
  const old=document.getElementById('tt');
  if(old&&!old.__mo&&!old.classList.contains('hn')){old.__mo=new MutationObserver(ms=>ms.forEach(r=>r.addedNodes.forEach(n=>{if(n.nodeType===1&&n.tagName==='BUTTON'&&n.id!=='ud'&&LAST&&LAST.isConnected){const L=LAST;n.className='hb';n.addEventListener('click',()=>kill(L));L.appendChild(n)}})));old.__mo.observe(old,{childList:true})}
 }catch(x){console.error('hm-notify',x)}
}
window.toast=toast=ntoast;

/* ---------- أصوات تنبيه متنوعة (بدل البيب الواحد) ---------- */
let AC2;
const CH=[[[880,0],[1175,.12]],[[660,0],[880,.1],[1320,.2]],[[988,0],[784,.14],[988,.28]],[[523,0],[659,.1],[784,.2],[1047,.3]],[[740,0],[740,.16],[988,.32]],[[1047,0],[880,.13],[1047,.26],[1319,.4]]];
function chime(){
 try{AC2=AC2||new(window.AudioContext||window.webkitAudioContext)();if(AC2.state==='suspended')AC2.resume();
 const set=R(CH,'ch'),t=AC2.currentTime;
 set.forEach(([f,d])=>{const o=AC2.createOscillator(),g=AC2.createGain();o.type=Math.random()<.5?'sine':'triangle';o.frequency.value=f;o.connect(g);g.connect(AC2.destination);g.gain.setValueAtTime(.0001,t+d);g.gain.exponentialRampToValueAtTime(.16,t+d+.02);g.gain.exponentialRampToValueAtTime(.0001,t+d+.42);o.start(t+d);o.stop(t+d+.45)});
 }catch(x){}
}
window.beep=beep=chime;

/* ---------- أيقونات الإشعار (تتولّد تلقائيًا) ---------- */
let _ic,_bd;
function mkIcon(badge){
 try{const z=badge?96:192,s=z/24,c=document.createElement('canvas');c.width=c.height=z;const x=c.getContext('2d');
 /* الدماغ على طبقة منفصلة (مفرغ منه الخطوط) */
 const t=document.createElement('canvas');t.width=t.height=z;const y=t.getContext('2d');
 y.fillStyle='#fff';y.scale(s,s);
 y.fill(new Path2D('M12 4.6C11.2 3.3 9.2 3.1 8 4.1C6.4 3.8 5 5.1 5.2 6.6C3.8 7.2 3.2 8.9 4 10.1C3 11.1 3.1 12.8 4.1 13.7C3.9 15.3 5 16.5 6.5 16.6C7.1 17.9 8.6 18.6 9.9 18.1C10.5 19 11.3 19.2 12 19.2C12.7 19.2 13.5 19 14.1 18.1C15.4 18.6 16.9 17.9 17.5 16.6C19 16.5 20.1 15.3 19.9 13.7C20.9 12.8 21 11.1 20 10.1C20.8 8.9 20.2 7.2 18.8 6.6C19 5.1 17.6 3.8 16 4.1C14.8 3.1 12.8 3.3 12 4.6Z'));
 y.globalCompositeOperation='destination-out';y.lineWidth=.9;y.lineCap='round';y.strokeStyle='#000';
 y.stroke(new Path2D('M12 5.2V18.6M5.4 10C7 10 8.5 9.4 9.5 8.1M4.4 13.6C6.5 13.3 8.4 12.5 9.7 11M18.6 10C17 10 15.5 9.4 14.5 8.1M19.6 13.6C17.5 13.3 15.6 12.5 14.3 11M8.2 16.6C9 15.6 9.8 15 10.8 14.8M15.8 16.6C15 15.6 14.2 15 13.2 14.8'));
 if(!badge){const g=x.createLinearGradient(0,0,z,z);g.addColorStop(0,'#34d399');g.addColorStop(1,'#6366f1');x.fillStyle=g;x.beginPath();x.arc(z/2,z/2,z/2,0,7);x.fill();x.drawImage(t,z*.1,z*.1,z*.8,z*.8)}
 else x.drawImage(t,0,0);
 return c.toDataURL('image/png')}catch(e){return undefined}
}
const ICON=()=>_ic||(_ic=mkIcon(0)),BADGE=()=>_bd||(_bd=mkIcon(1));
window.hmIcon=ICON;window.hmBadge=BADGE;

/* ---------- إشعارات النظام (الجرس في شريط الحالة) ---------- */
const NN=window.Notification;
const NVIB={remind:[200,100,200,100,300],focus:[150,80,150],review:[100,60,100],warn:[250,100,250],ok:[120],info:[100,60,100]};
function sys(title,body,k,tag){
 try{
  if(!NN||NN.permission!=='granted')return false;
  const opt={body,icon:ICON(),badge:BADGE(),dir:EN()?'ltr':'rtl',lang:EN()?'en':'ar',tag:tag||('hm-'+k),renotify:true,vibrate:NVIB[k]||[120,60,120],timestamp:Date.now(),data:{k}};
  const f=()=>{try{new NN(title,opt)}catch(x){}};
  if(navigator.serviceWorker&&navigator.serviceWorker.getRegistration)navigator.serviceWorker.getRegistration().then(r=>r&&r.showNotification?r.showNotification(title,opt):f()).catch(f);else f();
  return true;
 }catch(x){return false}
}
/* يحوّل رسائل النظام العامة لرسائل متنوعة */
function smart(ti,bo){
 ti=String(ti||'');bo=String(bo||'');
 if(/انتهت جلسة التركيز/.test(bo))return{ti:R(['🎯 جلسة التركيز خلصت','🏅 برافو! الجلسة اكتملت','🧠 ركّزت كويس'],'n1'),bo:R(['خد استراحة تستاهلها ☕','جلسة كاملة من غير تشتت — عاش','ريّح عينيك شوية وارجع أقوى'],'n1b'),k:'focus'};
 if(/انتهت الاستراحة/.test(bo))return{ti:R(['⏰ الاستراحة خلصت','⚡ الشحن اتملّى'],'n2'),bo:R(['جاهز نرجع نركّز؟','يلا بينا نكمّل'],'n2b'),k:'focus'};
 if(/وقت المراجعة/.test(bo))return{ti:R(['📝 وقت المراجعة','🌙 خلّينا نقفل اليوم'],'n3'),bo:R(['دقيقة تراجع فيها يومك تفرق','إيه اللي نجح النهارده؟ سجّله'],'n3b'),k:'review'};
 const q=bo.match(/باقي\s*(\d+)\s*عادات/);
 if(q)return{ti:R(['⏳ لسه فيه عادات','🔔 اليوم لسه ماخلصش','💪 كمّل اللي بدأته'],'n4'),bo:'باقي '+q[1]+' عادات — '+R(['لسه فيه وقت تلحقها','واحدة واحدة وتخلص','انت أقرب مما تتخيل'],'n4b'),k:'warn'};
 if(!bo||bo==='حان وقت التنفيذ')return{ti:R(['⏰','🔔','💪','⚡','🔥'],'n5')+' '+ti,bo:R(GEN,'n5b'),k:'remind'};
 return{ti,bo,k:'info'};
}
if(NN&&!NN.__hm){
 const P=new Proxy(NN,{
  construct(t,a){const m=smart(a[0],a[1]&&a[1].body);const ok=sys(m.ti,m.bo,m.k,a[1]&&a[1].tag);if(!ok){try{return new t(m.ti,Object.assign({},a[1],{body:m.bo}))}catch(x){}}return{close(){},addEventListener(){}}},
  get(t,p){const v=Reflect.get(t,p,t);return typeof v==='function'?v.bind(t):v}
 });
 try{Object.defineProperty(P,'__hm',{value:1});window.Notification=P}catch(x){}
}
window.ntf=ntf=function(b){const m=smart('🎯',b);sys(m.ti,m.bo,m.k)};

/* ---------- API عام ---------- */
window.hmNotify=function(o){o=o||{};const k=COL[o.k||o.type]?(o.k||o.type):'info';show({k,ic:o.icon,ti:o.title||R((EN()?((window.HM_TIE&&HM_TIE[LGR()]&&HM_TIE[LGR()][k])||TIE[k]):TI[k]),'t'+k),tx:o.text||'',u:o.undo,d:o.duration,nohist:o.nohist});if(o.system)sys((o.icon||ICO[k])+' '+(o.title||''),o.text||'',k)};

/* ---------- مركز الإشعارات ---------- */
const ago=ts=>{const s=(Date.now()-ts)/1000;if(s<45)return T('دلوقتي','now');if(s<3600)return T('من '+Math.round(s/60)+' د',Math.round(s/60)+'m');if(s<86400)return T('من '+Math.round(s/3600)+' س',Math.round(s/3600)+'h');return new Date(ts).toLocaleDateString(EN()?'en-GB':'ar-EG',{day:'numeric',month:'short'})};
function closeC(){const n=document.getElementById('hmNC');if(n)n.remove()}
function openC(cap){
 closeC();
 const perm=NN?NN.permission:'unsupported';
 const o=document.createElement('div');o.id='hmNC';o.onclick=e=>{if(e.target===o)closeC()};
 const sh=document.createElement('div');sh.className='sh';o.appendChild(sh);
 const stTxt=perm==='granted'?T('إشعارات الجهاز شغّالة — هتوصلك التذكيرات حتى والتطبيق مقفول','Device notifications are on — reminders reach you even when the app is closed'):perm==='denied'?T('إشعارات الجهاز مقفولة من إعدادات المتصفح. فعّلها من إعدادات الموقع.','Device notifications are blocked. Enable them in site settings.'):perm==='unsupported'?T('الإشعارات غير متاحة هنا — هتظهر جوّه التطبيق بس','Notifications are unavailable here — in-app only'):T('فعّل إشعارات الجهاز عشان توصلك التذكيرات في شريط الحالة','Enable device notifications to get reminders in your status bar');
 const h=hist();
 sh.innerHTML='<div class="gr"></div><div class="hd"><h3>🔔 '+T('مركز الإشعارات','Notification center')+'</h3><button class="x" aria-label="close">✕</button></div>'
 +'<div class="st'+(perm==='granted'?' ok':'')+'"><i>'+(perm==='granted'?'✅':'📲')+'</i><span>'+esc(stTxt)+'</span>'+(perm==='default'?'<button class="bt" data-a="perm">'+T('فعّل','Enable')+'</button>':'')+'</div>'
 +(cap&&/\n/.test(cap)?'<div class="lb">'+T('تذكيرات النهارده','TODAY')+'</div><div class="tdy">'+esc(cap.replace(/^[^\n]*\n/,''))+'</div>':'')
 +'<div class="rw"><button class="bt" data-a="demo">🎨 '+T('جرّب الأنواع','Preview styles')+'</button>'+(perm==='granted'?'<button class="bt g" data-a="sys">📲 '+T('جرّب إشعار جهاز','Test device alert')+'</button>':'')+(h.length?'<button class="bt g" data-a="clr">🧹 '+T('مسح السجل','Clear')+'</button>':'')+'</div>'
 +'<div class="lb">'+T('آخر الإشعارات','RECENT')+'</div><div id="hmNL"></div>';
 const L=sh.querySelector('#hmNL');
 if(!h.length)L.innerHTML='<div class="em"><b>🌿</b>'+T('مفيش إشعارات لسه. هتظهر هنا أول ما يحصل حاجة.','Nothing yet. New alerts will show up here.')+'</div>';
 else h.forEach((x,i)=>{const c=COL[x.k]||COL.info,d=document.createElement('div');d.className='ci';d.style.setProperty('--c',c[0]);d.style.setProperty('--c2',c[1]);d.style.animationDelay=Math.min(i,8)*30+'ms';d.innerHTML='<div class="ic">'+esc(x.ic||ICO[x.k]||'🔔')+'</div><div class="bd"><div class="ti">'+esc(x.ti)+'<small>'+esc(ago(x.ts))+'</small></div>'+(x.tx?'<div class="tx">'+esc(x.tx)+'</div>':'')+'</div>';L.appendChild(d)});
 sh.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.classList.contains('x'))return closeC();const a=b.dataset.a;
  if(a==='perm'){try{NN.requestPermission().then(p=>{closeC();if(p==='granted'){sys('🎉 '+T('الإشعارات اشتغلت','Notifications are on'),T('من دلوقتي هتوصلك التذكيرات في شريط الحالة','Reminders will now reach your status bar'),'ok');toast(T('✅ تم تفعيل إشعارات الجهاز','✅ Device notifications enabled'))}else toast(T('⚠️ لم يتم السماح بالإشعارات','⚠️ Notifications were not allowed'))})}catch(x){toast(T('❌ الإشعارات غير متاحة هنا','❌ Notifications unavailable'))}}
  else if(a==='sys'){const m=smart('🎯','');sys(m.ti+' (تجربة)',m.bo,'remind','hm-test')}
  else if(a==='clr'){saveH([]);openC(cap)}
  else if(a==='demo'){closeC();demo()}
 });
 document.body.appendChild(o);
 document.addEventListener('keydown',function f(e){if(e.key==='Escape'){closeC();document.removeEventListener('keydown',f)}});
}
function demo(){
 const S1=[['🔔 وقت القراءة'],['✅ اتسجّلت العادة'],['🏆 إنجاز جديد! درع الأسبوع'],['⏳ باقي 3 عادات لم تُنفَّذ اليوم'],['🔥 سلسلة 7 أيام — ماتقطعش!'],['⚠️ اكتب نص الفكرة'],['🎯 انتهت جلسة التركيز. استرح!'],['📝 وقت المراجعة اليومية']];
 S1.forEach((a,i)=>setTimeout(()=>{const s=a[0],k=kind(s),mm=s.match(rxI);let t=mm?s.slice(mm[0].length):s;if(k==='remind'&&!EN()){const q=t.match(/^وقت\s+(.+)$/);if(q)t=R(RT,'rt')(q[1])}show({k,ic:(mm&&mm[1])||ICO[k],ti:R((EN()?((window.HM_TIE&&HM_TIE[LGR()]&&HM_TIE[LGR()][k])||TIE[k]):TI[k]),'t'+k),tx:t,nohist:true})},i*1100));
}
/* الجرس: يفتح مركز الإشعارات بدل التوست */
const ob=window.tdBell;
window.tdBell=function(){let cap='';const t=window.toast;window.toast=m=>{cap=String(m||'')};try{if(typeof ob==='function')ob()}catch(x){}finally{window.toast=t}openC(cap)};
window.hmNotifCenter=()=>openC('');

/* ---------- دعوة لتفعيل إشعارات الجهاز (مرة واحدة) ---------- */
setTimeout(()=>{try{if(!NN||NN.permission!=='default'||localStorage.getItem('hm_npq'))return;localStorage.setItem('hm_npq','1');
 const c=show({k:'remind',ic:'📲',ti:T('خلّي التذكيرات توصلك','Get reminders on your phone'),tx:T('فعّل إشعارات الجهاز وهتظهر في شريط الحالة حتى لو التطبيق مقفول.','Turn on device notifications to see reminders in your status bar.'),d:12000,nohist:true});
 const b=document.createElement('button');b.className='hb';b.textContent=T('فعّل','Enable');b.onclick=ev=>{ev.stopPropagation();try{NN.requestPermission().then(p=>{kill(c);if(p==='granted'){sys('🎉 '+T('الإشعارات اشتغلت','Notifications are on'),T('من دلوقتي هتوصلك التذكيرات في شريط الحالة','Reminders will now reach your status bar'),'ok');toast(T('✅ تم تفعيل إشعارات الجهاز','✅ Device notifications enabled'))}})}catch(x){}};c.appendChild(b)}catch(x){}},7000);

}catch(x){console.error('hm-notify-pro',x)}})();
