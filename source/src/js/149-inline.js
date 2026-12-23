
(function(){
let st=null;
const $$=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
function gkey(){try{const a=JSON.parse(localStorage.getItem('pdos_ai2')||'{}').e||[];const g=a.filter(x=>x&&x.k&&!x.off&&(x.p==='gemini'||/^(AIza|AQ\.)/.test(x.k)))[0];if(g)return g.k;const k=localStorage.getItem('pdos_ak')||'';if(/^(AIza|AQ\.)/.test(k))return k}catch(x){}return ''}
function clean(){if(!st)return;try{st.rec&&st.rec.state!=='inactive'&&st.rec.stop()}catch(x){}try{st.sr&&st.sr.abort()}catch(x){}try{st.stream&&st.stream.getTracks().forEach(t=>t.stop())}catch(x){}try{st.ac&&st.ac.close()}catch(x){}clearInterval(st.ti);cancelAnimationFrame(st.raf);st=null;const b=$$('vbar');b&&b.remove();const lv=$$('vlv');lv&&lv.remove()}
window.voiceClose=()=>{clean();const r=$$('vres');r&&r.remove()};
function micDlg(er){
  const o=$$('vres');o&&o.remove();
  let m;
  if(er==='NotFoundError'||er==='DevicesNotFoundError')m='ما لقيتش ميكروفون في الجهاز.';
  else if(er==='unsupported')m='التسجيل الصوتي غير مدعوم في هذا المتصفح أو العارض.'+(window.isSecureContext===false?' (الصفحة غير آمنة: لازم https).':'');
  else m=(er&&String(er).indexOf('ERR:')===0)?'تعذر تشغيل التعرف على الكلام: '+String(er).slice(4):'';
  if((navigator.onLine===false||window.__vOff)&&er!=='NotFoundError'&&er!=='DevicesNotFoundError')m=(m?m+' ':'')+OFFTIP;
  const d=document.createElement('div');d.id='vres';
  d.innerHTML='<button class="vc" data-hm-click="voiceClose()">✕</button><div style="font-weight:700;margin-bottom:6px">🎙️ تفعيل الميكروفون</div>'+(m?'<div>'+esc(m)+'</div>':'')+'<div class="row" style="margin-top:10px;gap:8px;flex-wrap:wrap"><button class="pri" data-hm-click="voiceOpen()">🎙️ تفعيل الميكروفون</button><button data-hm-click="voiceText()">⌨️ اكتب بدل الصوت</button></div>';
  document.body.appendChild(d)
}
window.voiceText=function(){
  voiceClose();st={txt:'',t0:Date.now(),done:0};
  const b=document.createElement('div');b.id='vbar';b.style.direction='rtl';
  b.innerHTML='<button class="vx" aria-label="إلغاء" data-hm-click="voiceClose()">✕</button><input id="vti" placeholder="اكتب طلبك… (أو استخدم مايك الكيبورد)" style="flex:1;min-width:0;margin:0;direction:rtl" data-hm-keydown="hmEnter(event,\'voiceTextSend\')"><button class="vs" aria-label="إرسال" data-hm-click="voiceTextSend()">➤</button>';
  document.body.appendChild(b);setTimeout(()=>{const i=$$('vti');i&&i.focus()},60)
};
window.__hmVoice={local:function(t){return local(t,true)},run:function(x){return run(x)}};
window.voiceTextSend=async function(){const i=$$('vti');if(!i)return;const v=i.value.trim();if(!v)return;finish(v,null,1)};
/* ===== OFFLINE+ : التعرف على الكلام على الجهاز (بلجن OfflineSpeech – أندرويد 13+) ===== */
let _os,OSL;
function plug(n){try{const C=window.Capacitor;if(!C)return null;return(C.Plugins&&C.Plugins[n])||(C.registerPlugin?C.registerPlugin(n):null)||null}catch(x){return null}}
function getOS(){return _os||(_os=plug('OfflineSpeech'))||null}
async function micPerm(OS){
  try{const p=await OS.requestPermissions();if(p&&p.speechRecognition==='granted')return true}catch(x){}
  try{const s=await navigator.mediaDevices.getUserMedia({audio:true});s.getTracks().forEach(t=>t.stop())}catch(x){return false}
  try{const p=await OS.requestPermissions();return !!(p&&p.speechRecognition==='granted')}catch(x){return false}
}
let _vk,VKL;
const VK_URL='https://alphacephei.com/vosk/models/vosk-model-small-ar-tn-0.1-linto.zip';
function getVK(){return _vk||(_vk=plug('VoskSpeech'))||null}
async function realOff(ms){ms=ms||4500;
  if(navigator.onLine===false)return true;
  const U=['https://www.gstatic.com/generate_204','https://www.google.com/generate_204','https://generativelanguage.googleapis.com/','https://api.openai.com/','https://api.groq.com/'];
  return await new Promise(res=>{let n=U.length,done=false;const fin=v=>{if(!done){done=true;res(v)}};const tm=setTimeout(()=>fin(true),ms);
    U.forEach(u=>{const c=new AbortController();setTimeout(()=>c.abort(),ms);fetch(u,{mode:'no-cors',cache:'no-store',signal:c.signal}).then(()=>{clearTimeout(tm);fin(false)},()=>{if(--n===0){clearTimeout(tm);fin(true)}})})})
}
function vmode(){try{return localStorage.getItem('hm_vmode')||'auto'}catch(x){return 'auto'}}
window.voiceMode=function(m){try{localStorage.setItem('hm_vmode',m)}catch(x){}voiceOffline()};
function offDlg(msg,o){
  o=o||{};const x=$$('vres');x&&x.remove();
  const d=document.createElement('div');d.id='vres';
  d.innerHTML='<button class="vc" data-hm-click="voiceClose()">✕</button><div style="font-weight:700;margin-bottom:6px">🎙️ الصوت بدون إنترنت</div><div id="vdl" style="white-space:pre-line">'+esc(msg)+'</div><div class="row" style="margin-top:10px;gap:8px;flex-wrap:wrap">'+(o.vk?'<button class="pri" data-hm-click="voiceVk()">⬇️ تنزيل موديل عربي مدمج</button>':'')+(o.g?'<button data-hm-click="voiceDl()">⬇️ حزمة Google</button>':'')+(o.mode?['auto|تلقائي','vosk|بدون نت دايمًا','cloud|أونلاين دايمًا'].map(x=>{const k=x.split('|')[0],n=x.split('|')[1];return '<button'+(o.mode===k?' class="pri"':'')+' data-hm-click="voiceMode('+"'"+k+"'"+')">'+n+'</button>'}).join(''):'')+(o.rm?'<button class="dn" data-hm-click="voiceVkRm()">🗑️ حذف الموديل (يفضّي ~مساحته)</button>':'')+(getNP()?'<button data-hm-click="voiceOpen(1)">🎙️ جرّب التعرف العادي</button>':'')+'<button data-hm-click="voiceText()">⌨️ اكتب بدل الصوت</button></div>';
  document.body.appendChild(d)
}
/* يرجّع {p:البلجن الجاهز} أو 'skip' (استخدم الطريقة القديمة) أو 'handled' (ظهرت رسالة) */
async function engine(){
  const OS=getOS(),VK=getVK();let a=null,s=null,v=null;
  if(OS){try{a=await OS.available()}catch(x){}if(a&&a.available){try{s=await OS.status({language:(window.hmSR?hmSR():'ar-EG')})}catch(x){}}}
  const osAv=!!(a&&a.available&&s&&s.api!==false);
  if(VK){try{v=await VK.status()}catch(x){}}
  if(!osAv&&!v)return 'skip';
  const P=osAv&&s.installed?OS:(v&&v.installed?VK:null);
  if(!await micPerm(P||OS||VK)){micDlg('NotAllowedError');return 'handled'}
  if(P)return{p:P};
  const L=[];
  if(v)L.push('• موديل عربي مدمج (حوالي 160MB تقريبًا، بيتنزّل مرة واحدة بالنت والأفضل على Wi-Fi). الدقة أقل من Google خصوصًا باللهجة المصرية.');
  if(osAv&&s.pending)L.push('• حزمة Google لسه بتتنزّل، استنى شوية.');
  else if(osAv&&s.supported)L.push('• حزمة Google (أدق وأصغر).');
  if(!L.length)L.push('• حزمة العربي مش متاحة على جهازك.');
  offDlg('الصوت بدون نت محتاج تنزيل حزمة عربي مرة واحدة:\n'+L.join('\n'),{vk:!!v,g:osAv&&!!s.supported&&!s.pending});
  return 'handled'
}
window.voiceOffline=async function(){
  try{closeAdd()}catch(x){}voiceClose();
  const OS=getOS(),VK=getVK(),er=x=>String((x&&x.message)||x||'').slice(0,90);let a=null,s=null,v=null,ea='',ev='';
  if(OS){try{a=await OS.available();if(a&&a.available)s=await OS.status({language:(window.hmSR?hmSR():'ar-EG')})}catch(x){ea=er(x)}}
  if(VK){try{v=await VK.status()}catch(x){ev=er(x)}}
  const L=['حالة الصوت بدون نت على جهازك:'];
  L.push(v?(v.installed?'• موديل عربي مدمج: ✅ منزّل وجاهز':'• موديل عربي مدمج: ⬇️ مش منزّل (حوالي 160MB، والأفضل على Wi-Fi)'):'• موديل عربي مدمج: ❌ البلجن مش شغّال'+(ev?' — '+ev:' (ثبّت آخر APK)'));
  L.push(a&&a.available?(s&&s.installed?'• حزمة Google العربي: ✅ منزّلة':'• حزمة Google العربي: '+(s&&s.supported?'⬇️ متاحة للتنزيل':'غير متاحة على جهازك')):(a?'• حزمة Google: غير مدعومة على جهازك (أندرويد أقدم من 13)':'• حزمة Google: ❌ البلجن مش شغّال'+(ea?' — '+ea:'')));
  {const C=window.Capacitor,av=n=>{try{return C&&C.isPluginAvailable?(C.isPluginAvailable(n)?'✅':'❌'):'؟'}catch(x){return '؟'}};
   L.push('— تشخيص —\nWidgetBridge '+av('WidgetBridge')+' | OfflineSpeech '+av('OfflineSpeech')+' | VoskSpeech '+av('VoskSpeech')+' | SpeechRecognition '+av('SpeechRecognition')+'\n'+((navigator.userAgent.match(/Android [0-9.]+/)||['Android ؟'])[0])+' | '+(C&&C.getPlatform?C.getPlatform():'؟'))}
  L.push('— وضع الصوت —\nتلقائي: يفحص النت كل مرة | بدون نت دايمًا: يستخدم الموديل المنزّل | أونلاين دايمًا: محرك جوجل العادي');
  offDlg(L.join('\n'),{mode:vmode(),vk:!!v&&!v.installed,g:!!(s&&s.supported&&!s.installed&&!s.pending),rm:!!(v&&v.installed)});
};
window.voiceVkRm=async function(){
  const VK=getVK(),e=$$('vdl');if(!VK)return;
  try{await VK.remove();e&&(e.textContent='🗑️ تم حذف الموديل.')}catch(x){e&&(e.textContent='⚠️ تعذر الحذف: '+((x&&x.message)||''))}
};
window.voiceVk=async function(){
  const VK=getVK(),say=t=>{const e=$$('vdl');e&&(e.textContent=t)};if(!VK)return;
  if(navigator.onLine===false)return say('📶 لازم تكون متصل بالنت مرة واحدة عشان تنزّل الموديل (الأفضل Wi-Fi).');
  try{
    try{VKL&&VKL.remove&&VKL.remove()}catch(x){}
    VKL=await VK.addListener('downloadProgress',d=>{if(!d)return;say(d.state==='success'?'✅ تم تنزيل الموديل. اقفل النت وجرّب الميكروفون.':d.state==='error'?'⚠️ فشل التنزيل: '+(d.message||''):d.state==='extracting'?'📦 بفك الضغط… (ممكن ياخد دقيقة)':'📥 جاري التنزيل… '+d.percent+'%'+(d.total?' ('+d.mb+'/'+d.total+' MB)':''))});
    say('📥 بدأ التنزيل… سيب الشاشة مفتوحة.');
    await VK.download({url:VK_URL})
  }catch(x){say('⚠️ تعذر بدء التنزيل: '+((x&&x.message)||''))}
};
window.voiceDl=async function(){
  const OS=getOS(),say=t=>{const e=$$('vdl');e&&(e.textContent=t)};if(!OS)return;
  if(navigator.onLine===false)return say('📶 لازم تكون متصل بالنت مرة واحدة عشان تنزّل الحزمة.');
  try{
    try{OSL&&OSL.remove&&OSL.remove()}catch(x){}
    OSL=await OS.addListener('downloadProgress',d=>{if(!d)return;say(d.state==='success'?'✅ تم التنزيل. اقفل النت وجرّب الميكروفون.':d.state==='error'?'⚠️ فشل التنزيل (كود '+d.percent+')':d.state==='scheduled'?'⏳ التنزيل اتجدول…':'📥 جاري التنزيل… '+d.percent+'%')});
    await OS.download({language:(window.hmSR?hmSR():'ar-EG')});say('📥 بدأ التنزيل… ممكن ياخد دقايق. جرّب الميكروفون بعدها.')
  }catch(x){say('⚠️ تعذر بدء التنزيل: '+((x&&x.message)||''))}
};
/* تنزيل الحزمة تلقائيًا مرة كل 24 ساعة لما النت متاح (وبدون استخدام بيانات الموبايل) */
async function prepOS(){try{
  const OS=getOS();if(!OS||navigator.onLine===false)return;
  const cn=navigator.connection;if(cn&&cn.type==='cellular')return;
  const a=await OS.available();if(!(a&&a.available))return;
  const s=await OS.status({language:(window.hmSR?hmSR():'ar-EG')});if(!s||s.api===false||s.installed||s.pending)return;
  const k='hm_osdl',t=+localStorage.getItem(k)||0;if(Date.now()-t<864e5)return;localStorage.setItem(k,String(Date.now()));
  await OS.download({language:(window.hmSR?hmSR():'ar-EG')})}catch(x){}}
setTimeout(prepOS,6000);
window.voiceOpen=async function(lg){
  try{closeAdd()}catch(x){}voiceClose();
  window.__vOff=false;window.__vNetP=null;window.__eng='';window.__vkInfo=null;{const md=vmode();if(lg!==1&&md!=='cloud'&&(getOS()||getVK())){const forced=lg===2||md==='vosk',off=forced||await realOff();window.__vOff=off;window.__vNetP=forced?realOff():Promise.resolve(off);if(off||!getNP()){const r=await engine();if(r==='handled')return;if(r!=='skip'){window.__eng=r.p===getVK()?'vosk':'google';return nativeVoice(r.p,true)}}}}
  const NP=getNP();
  if(NP){let ok=false;try{const a=await NP.available();ok=!!(a&&a.available)}catch(x){}
    if(ok){try{const pm=await NP.requestPermissions();if(pm&&pm.speechRecognition&&pm.speechRecognition!=='granted')return micDlg('NotAllowedError')}catch(x){}return nativeVoice(NP)}}
  let stream,er='';
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia||!window.MediaRecorder)er='unsupported';
  else{try{stream=await navigator.mediaDevices.getUserMedia({audio:true})}catch(x){er=(x&&x.name)||'NotAllowedError'}}
  if(!stream)return micDlg(er);
  const b=document.createElement('div');b.id='vbar';
  b.innerHTML='<button class="vs" aria-label="إرسال" data-hm-click="voiceSend()">➤</button><canvas id="vcv" width="300" height="34"></canvas><span class="vt" id="vtm">0:00</span><span class="vd"></span><button class="vx" aria-label="إلغاء" data-hm-click="voiceClose()">🗑️</button>';
  document.body.appendChild(b);
  st={stream,chunks:[],txt:'',t0:Date.now()};
  let rec;try{rec=new MediaRecorder(stream,{audioBitsPerSecond:16000})}catch(x){rec=new MediaRecorder(stream)}st.rec=rec;rec.ondataavailable=e=>e.data&&e.data.size&&st&&st.chunks.push(e.data);rec.start(500);
  try{const AC=window.AudioContext||window.webkitAudioContext,ac=new AC(),an=ac.createAnalyser();an.fftSize=64;ac.createMediaStreamSource(stream).connect(an);st.ac=ac;const cv=$$('vcv'),cx=cv.getContext('2d'),d=new Uint8Array(an.frequencyBinCount),bars=[];let n=0;
    const draw=()=>{if(!st)return;st.raf=requestAnimationFrame(draw);if(++n%4)return;an.getByteFrequencyData(d);bars.push(d.reduce((a,v)=>a+v,0)/d.length/255);if(bars.length>50)bars.shift();cx.clearRect(0,0,300,34);cx.fillStyle=getComputedStyle(document.body).color||'#aaa';bars.forEach((v,i)=>{const h=Math.max(3,v*34*1.6);cx.fillRect(i*6,(34-h)/2,3,h)})};draw()}catch(x){}
  st.ti=setInterval(()=>{if(!st)return;const s=Math.floor((Date.now()-st.t0)/1000),t=$$('vtm');t&&(t.textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0'));if(s>=120)voiceSend()},500);
  if(SR){try{const sr=new SR();sr.lang=(window.hmSR?hmSR():'ar-EG');sr.continuous=true;sr.interimResults=false;sr.onresult=e=>{if(!st)return;let t='';for(let i=0;i<e.results.length;i++)t+=e.results[i][0].transcript+' ';st.txt=t.trim()};sr.onend=()=>{try{st&&!st.done&&sr.start()}catch(x){}};sr.start();st.sr=sr}catch(x){}}
};
const blob2b64=bl=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(',')[1]);r.onerror=rej;r.readAsDataURL(bl)});
function ctx(){
  const num=d=>{try{return dayPct(d)}catch(x){return 0}};
  const hs=(S.habits||[]).map(h=>{let k=0;try{k=cur(h)}catch(x){}let c=null;try{c=dayCls(h,T)}catch(x){}return{id:h.id,name:h.name,kind:h.kind||'build',periodic:!!h.pt,archived:!!h.ar,streak:k,today:c}});
  const ts=((S.days[T]||{}).tasks||[]).map((t,i)=>({i,t:t.t,done:!!t.d}));
  const l7=[];for(let i=0;i<7;i++)l7.push({date:addD(T,-i),pct:num(addD(T,-i))});
  const set=S.set||{};
  return{today:T,weekday:new Date(T+'T12:00').toLocaleDateString('ar-EG',{weekday:'long'}),habits:hs,tasks_today:ts,stats_today:(typeof dayStat==='function'?dayStat(T):null),last7_pct:l7,
    notes:(S.notes||[]).slice(0,15).map(n=>({id:n.id,title:n.t||(n.x||'').slice(0,30)})),
    goals:(S.goals||[]).map((g,i)=>({i,name:g.n,habits:(g.hs||[]).map(id=>(hb(id)||{}).name).filter(Boolean)})),
    experiments:(S.exps||[]).slice(0,10).map((x,i)=>({i,title:x.t,done:!!x.done})),
    identity:S.identity||'',settings:{name:set.name||'',lang:set.lang||'ar',mode:set.mode||'auto',font_size:set.fs==null?1:set.fs,sound:set.fx!==false},
    focus_minutes_today:(S.focus&&S.focus[T])||0}}
const SCHEMA=`أنت سايرون، المساعد الشامل لهاتف المستخدم (مثل سيري وأقوى): تنفّذ أي طلب في الهاتف وفي أي تطبيق، وتجيب عن أي سؤال، وتتحكم أيضًا في تطبيق عادات. لست مساعد عادات فقط ولا تقل ذلك أبدًا ولا ترفض طلبًا بحجة أنه خارج العادات. حوّل كلام المستخدم (بالعامية المصرية أو العربية) إلى أوامر تنفيذ. أرجع JSON فقط بدون شرح بهذا الشكل:
{"heard":"نص ما قاله المستخدم","actions":[...]}
أنواع الأوامر (habit_id يؤخذ من قائمة habits فقط):
{"type":"add_habit","name":"","kind":"build|quit","periodic":false,"freq":"daily|days|week","days":[0-6 حيث 0=السبت 1=الأحد 2=الاثنين 3=الثلاثاء 4=الأربعاء 5=الخميس 6=الجمعة],"n":3,"remind":"HH:MM أو فارغ"}
{"type":"edit_habit","habit_id":"","new_name":"","kind":"","freq":"","days":[],"n":3,"remind":"HH:MM أو off","why":""} (املأ فقط ما يتغير)
{"type":"delete_habit","habit_id":""}
{"type":"archive_habit","habit_id":"","on":true}  (on=false لاستعادة عادة مؤرشفة)
{"type":"complete_habit","habit_id":"","level":1|2|3,"days_ago":0}
{"type":"undo_habit","habit_id":"","days_ago":0}  (إلغاء تسجيل)
{"type":"skip_habit","habit_id":"","days_ago":0}  (تخطي اليوم)
{"type":"fail_habit","habit_id":"","days_ago":0}  (تسجيل تفويت)
{"type":"add_task","title":"","note":"","points":10}
{"type":"complete_task","index":رقم من tasks_today}
{"type":"delete_task","index":رقم من tasks_today}
{"type":"add_note","title":"","text":""}
{"type":"delete_note","note_id":"من notes"}
{"type":"add_goal","name":"","habit_ids":[]}
{"type":"delete_goal","index":رقم من goals}
{"type":"add_experiment","title":"","why":"فرضية قصيرة","habit_id":""}
{"type":"set_identity","text":""}
{"type":"set_setting","key":"name|lang|mode|theme|font_size|sound","value":"name=الاسم | lang=ar أو en أو es أو fr أو it أو de أو zh | mode=light أو dark أو comfort أو auto | theme=رقم من 0 إلى 9 | font_size=small أو medium أو large | sound=on أو off"}
{"type":"start_focus","habit_id":"اختياري"}
{"type":"stop_focus"}
{"type":"pause_focus"}  (إيقاف مؤقت للتركيز)
{"type":"resume_focus"}  (استكمال التركيز)
{"type":"log_quantity","habit_id":"","amount":250}  (إضافة كمية لعادة ليها هدف بكمية: habits[].q فيها الوحدة والهدف، مثلاً «شربت 250 مل مياه»)
{"type":"set_goal_qty","habit_id":"","unit":"مل","target":2000,"step":250}  (تحديد/تغيير هدف بكمية لعادة؛ target=0 لإزالته)
{"type":"query","what":"today|left|streak","habit_id":""}  (سؤال عن الحالة: today=إنجاز اليوم, left=الباقي, streak=سلسلة عادة)
{"type":"open_tab","tab":"today|week|habits|exps|coach|set|notes|focus|ach"}  (today=اليوم, week=التحليل, habits=العادات, exps=التجارب, coach=المدرب, set=الإعدادات, notes=الملاحظات, focus=التركيز, ach=الإنجازات)
{"type":"go_date","date":"YYYY-MM-DD أو فارغ","days_ago":0}
{"type":"phone","c":"أمر هاتف بالصيغ التالية بالضبط"}  (لأي شيء خارج العادات: اتصل بـ <اسم/رقم> | ابعت رسالة لـ <اسم> تقول <نص> | ابعت لـ <اسم> على واتساب تقول <نص> | افتح <تطبيق> | شغل اغنية <اسم> | شغل سورة <اسم> من الجهاز | شغل سور من التنزيلات | شغل اغاني من التنزيلات | الأغنية الجاية | وقف الأغنية | وديني لـ <مكان> | الجو عامل ايه في <مدينة> | صحيني الساعة <وقت> | اضبط مؤقت <مدة> | ذكرني بكرة الساعة 5 <نص> | شغل الكشاف / اطفي الكشاف | ارفع الصوت / وطي الصوت | افتح الواي فاي / البلوتوث / الموقع | جوجل <بحث> | لقطة شاشة | اقفل الشاشة | الرئيسية | ارجع | اضغط على <نص> | اكتب هنا <نص>. يمكن إرجاع أكثر من phone بالترتيب)
{"type":"say","text":"رد بالعامية: أجب مباشرة عن أي سؤال عام (معلومة، ترجمة، حساب، نصيحة، حديث) بجودة كاملة؛ وللأسئلة عن أداء المستخدم اعتمد على البيانات فقط. لا تقل أبدًا إنك تطبيق عادات فقط"}
قواعد: اختر habit_id من القائمة فقط بأقرب اسم مطابق، ولو لم تجد عادة مطابقة استخدم say. level افتراضي 2. يمكن إرجاع أكثر من أمر في نفس الطلب. لا تخترع بيانات. الحذف مسموح عند طلب المستخدم الصريح فقط.
البيانات الحالية: `;
async function ask(text,audio){
  const prompt=SCHEMA+JSON.stringify(ctx())+(text?'\nكلام المستخدم: '+text:'\nكلام المستخدم في الملف الصوتي المرفق.');
  if(audio){if(window.__aiAudio){const t=await window.__aiAudio(prompt,await blob2b64(audio.blob),(audio.blob.type||'audio/webm').split(';')[0]);return JSON.parse(t.slice(t.indexOf('{'),t.lastIndexOf('}')+1))}const k=gkey();if(!k)throw new Error('نك');const b64=await blob2b64(audio.blob);const ms=['gemini-flash-latest','gemini-2.5-flash'];let err;for(const m of ms){try{const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+m+':generateContent?key='+encodeURIComponent(k),{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({contents:[{role:'user',parts:[{text:prompt},{inlineData:{mimeType:(audio.blob.type||'audio/webm').split(';')[0],data:b64}}]}],generationConfig:{temperature:.2,responseMimeType:'application/json'}})});const d=await r.json();if(!r.ok)throw new Error((d.error&&d.error.message)||r.status);const t=d.candidates[0].content.parts.map(x=>x.text||'').join('');return JSON.parse(t.slice(t.indexOf('{'),t.lastIndexOf('}')+1))}catch(x){err=x}}throw err}
  try{if(window.__aiAudio){const t=await Promise.race([window.__aiAudio(prompt,null,null),new Promise((_,r)=>setTimeout(()=>r(new Error('t')),8000))]);return JSON.parse(t.slice(t.indexOf('{'),t.lastIndexOf('}')+1))}}catch(e){}
  const sm=await window.claude.use('sample');if(!sm)throw new Error('نك');return await sm.json(prompt)
}
function frq(a){const f=a.freq==='days'&&(a.days||[]).length?{t:'days',n:1,days:a.days,h:''}:a.freq==='week'?{t:'week',n:Math.max(1,Math.min(7,+a.n||3)),days:[],h:''}:{t:'daily',n:1,days:[],h:''};return f}
const TABS=['today','week','habits','exps','coach','set','notes','focus','ach','plan'],TNM={plan:'التخطيط',today:'اليوم',week:'التحليل',habits:'العادات',exps:'التجارب',coach:'المدرب',set:'الإعدادات',notes:'الملاحظات',focus:'التركيز',ach:'الإنجازات'};
const rh=a=>hb(a.habit_id)||(a.habit_name?findHabit(a.habit_name):null);
const agoD=a=>addD(T,-Math.max(0,Math.min(60,+a.days_ago||0)));
const NOH='⚠️ ما لقيتش العادة دي';
function setH(h,k,v){h[k]=v;(h.vs||[]).forEach(x=>{if(!x.to&&k in x)x[k]=v})}
function hmPh(){try{const C=window.Capacitor;if(!C||!C.isNativePlatform||!C.isNativePlatform())return null;return (C.Plugins&&C.Plugins.Siren)||C.registerPlugin('Siren')}catch(e){return null}}
function run(a){
  switch(a.type){
  case'add_habit':{if(!a.name)return null;const per=!!a.periodic,rm=/^\d{1,2}:\d{2}$/.test(a.remind||'')?a.remind.padStart(5,'0'):'';S.habits.push({id:'h'+Date.now()+Math.floor(Math.random()*99),created:T,name:window.__nz(String(a.name).slice(0,80)),ic:per?'🔁':'🎯',kind:a.kind==='quit'?'quit':'build',prio:per?2:1,pts:10,fric:per?3:5,env:5,freq:frq(a),rem:rm?{on:true,t1:rm}:{on:false},why:'',desc:'',when:'',where:'',what:'',min:'',std:'',max:'',em:'',...(per?{pt:1}:{})});return '➕ '+(per?'مهمة دورية: ':'عادة: ')+a.name}
  case'edit_habit':{const h=rh(a);if(!h)return NOH;if(a.new_name)setH(h,'name',a.new_name);if(a.kind)setH(h,'kind',a.kind==='quit'?'quit':'build');if(a.freq)setH(h,'freq',frq(a));if(a.remind){setH(h,'rem',/^\d{1,2}:\d{2}$/.test(a.remind)?{on:true,t1:a.remind.padStart(5,'0')}:{on:false})}if(a.why)setH(h,'why',a.why);return '✏️ عدّلت: '+h.name}
  case'delete_habit':{const h=rh(a);if(!h)return NOH;const n=h.name;delH(h.id);return '🗑️ حذفت: '+n+' (تقدر تتراجع)'}
  case'archive_habit':{const h=rh(a);if(!h)return NOH;const on=a.on!==false;arch(h.id,on);return (on?'📦 أرشفت: ':'♻️ استعدت: ')+h.name}
  case'complete_habit':{const h=rh(a);if(!h)return NOH;const d=agoD(a),l=Math.max(1,Math.min(3,+a.level||2));put(d,h.id,{l,q:7,d:5,e:5,qd:1});return '✅ تم تسجيل: '+h.name+(d!==T?' ('+fd(d)+')':'')}
  case'undo_habit':{const h=rh(a);if(!h)return NOH;const d=agoD(a);if(S.logs[d]&&S.logs[d][h.id]){delete S.logs[d][h.id];save()}return '↩️ ألغيت تسجيل: '+h.name}
  case'skip_habit':{const h=rh(a);if(!h)return NOH;put(agoD(a),h.id,{l:-1});return '⏭️ تخطيت: '+h.name}
  case'fail_habit':{const h=rh(a);if(!h)return NOH;put(agoD(a),h.id,{l:0});return '❌ سجلت تفويت: '+h.name}
  case'add_task':{if(!a.title)return null;const z=S.days[T]=S.days[T]||{};(z.tasks=z.tasks||[]).push({t:a.title,n:a.note||'',p:Math.min(10,Math.max(0,a.points==null?10:+a.points)),d:0});return '📌 مهمة: '+a.title}
  case'complete_task':{const t=((S.days[T]||{}).tasks||[])[+a.index];if(!t)return '⚠️ ما لقيتش المهمة';t.d=1;return '✅ أُنجزت المهمة: '+t.t}
  case'delete_task':{const z=S.days[T]||{},i=+a.index,t=(z.tasks||[])[i];if(!t)return '⚠️ ما لقيتش المهمة';z.tasks.splice(i,1);save();toast('تم حذف المهمة',()=>{z.tasks.splice(i,0,t);save();render()});return '🗑️ حذفت المهمة: '+t.t}
  case'add_note':{const x=a.text||'',t=a.title||x.slice(0,40);if(!t&&!x)return null;(S.notes=S.notes||[]).unshift({id:'n'+Date.now(),d:T,t,x,h:'',c:(typeof NC8!=='undefined'&&NC8[0])||undefined,sc:'d'});return '📝 ملاحظة: '+t}
  case'delete_note':{const N=S.notes||[],i=N.findIndex(n=>n.id===a.note_id);if(i<0)return '⚠️ ما لقيتش الملاحظة';const n=N.splice(i,1)[0];save();toast('تم حذف الملاحظة',()=>{N.splice(i,0,n);save();render()});return '🗑️ حذفت الملاحظة: '+(n.t||'')}
  case'add_goal':{if(!a.name)return null;(S.goals=S.goals||[]).push({id:'g'+Date.now(),n:a.name,hs:(a.habit_ids||[]).filter(id=>hb(id))});return '🏆 هدف: '+a.name}
  case'delete_goal':{const G=S.goals||[],i=+a.index,g=G[i];if(!g)return '⚠️ ما لقيتش الهدف';G.splice(i,1);save();toast('تم حذف الهدف',()=>{G.splice(i,0,g);save();render()});return '🗑️ حذفت الهدف: '+g.n}
  case'add_experiment':{if(!a.title)return null;const h=rh(a)||S.habits[0]||{};S.exps.unshift({id:'x'+Date.now(),t:a.title,h:h.id||'',start:T,hy:a.why||'',done:0});return '🧪 تجربة: '+a.title}
  case'set_identity':{if(!a.text)return null;S.identity=a.text;return '🪪 الهوية: '+a.text}
  case'set_setting':{S.set=S.set||{};const v=String(a.value==null?'':a.value).trim();let m='';
    switch(a.key){
    case'name':S.set.name=v.slice(0,40);m='👤 الاسم: '+v;break;
    case'lang':S.set.lang=window.hmLangCode(v);m='🌐 اللغة: '+((LANGS.find(x=>x[0]===S.set.lang)||[0,S.set.lang])[1]);break;
    case'mode':{const mm=({light:'light','فاتح':'light','نهاري':'light',dark:'dark','داكن':'dark','ليلي':'dark',comfort:'comfort','مريح':'comfort'})[v];if(mm)S.set.mode=mm;else delete S.set.mode;m='🌗 الوضع: '+(mm||'تلقائي');break}
    case'theme':{let i=parseInt(v,10);if(isNaN(i)&&typeof TH!=='undefined')i=TH.findIndex(x=>x.split('|')[0]===v);if(!(i>=0&&(typeof TH==='undefined'||i<TH.length)))return '⚠️ ما لقيتش الثيم';S.set.theme=i;m='🎨 غيّرت الثيم';break}
    case'font_size':{const f=({small:0,'صغير':0,medium:1,'متوسط':1,large:2,'كبير':2})[v];if(f==null)return '⚠️ حجم الخط غير معروف';S.set.fs=f;m='🔠 حجم الخط';break}
    case'notif':S.set.ntf=!/^(off|لا|اقفل|إيقاف|ايقاف|وقف)/i.test(v);m='🔔 إشعارات العادات: '+(S.set.ntf?'شغّالة':'مقفولة');break;
    case'lock':S.set.lkc=!/^(off|لا|اقفل|إيقاف|ايقاف|وقف)/i.test(v);m='🔒 كارت القفل: '+(S.set.lkc?'شغّال':'مقفول');break;
    case'snooze':{const n=parseInt(v,10);if(!(n>=1&&n<=240))return '⚠️ مدة التأجيل غير صحيحة';S.set.nsz=n;m='⏰ التأجيل: '+n+' دقيقة';break}
    case'time_order':S.set.tord=/^(time|وقت|الوقت|بالوقت)/i.test(v)?'t':'n';m='🔢 ترتيب اليوم: '+(S.set.tord==='t'?'بالوقت':'بالأهمية');break;
    case'sound':S.set.fx=!/^(off|لا|اقفل|إيقاف|ايقاف)/i.test(v);m='🔊 المؤثرات الصوتية: '+(S.set.fx?'شغّالة':'مقفولة');break;
    default:return null}
    try{applyTheme()}catch(x){}return m}
  case'start_focus':{try{if(typeof pstart==='function'&&typeof P==='object'&&P&&'ph' in P){const h=rh(a);P.h=h?h.id:'';pstart();tab='focus';return '⏱️ بدأت جلسة التركيز'+(h?' على: '+h.name:'')}}catch(x){}tab='focus';return '⏱️ فتحت التركيز: اضغط ابدأ'}
  case'pause_focus':{try{if(typeof window.hmFcPause==='function'){window.hmFcPause();return '⏸️ وقفت التركيز مؤقتًا'}}catch(x){}return '⚠️ مفيش جلسة شغالة'}
  case'resume_focus':{try{if(typeof window.hmFcResume==='function'){window.hmFcResume();return '▶️ كمّلت التركيز'}}catch(x){}return '⚠️ مفيش جلسة موقوفة'}
  case'log_quantity':{const h=rh(a),n=+a.amount;if(!h||!h.q)return '⚠️ العادة دي ملهاش هدف بكمية';if(!(n>0&&n<=1e6))return null;try{date=T}catch(x){}window.hmQAmt(h.id,n);return '📏 +'+n+' '+h.q.u+' — «'+h.name+'»'}
  case'set_goal_qty':{const h=rh(a);if(!h)return null;const t=+a.target;if(!t){delete h.q;save();return '🧹 شلت هدف الكمية من «'+h.name+'»'}if(!(t>0&&t<=1e6))return null;const st=+a.step>0?+a.step:Math.max(1,Math.round(t/8));h.q={u:String(a.unit||'').slice(0,12),t:t,s:st};save();return '📏 هدف «'+h.name+'»: '+t+' '+h.q.u}
  case'stop_focus':{try{if(typeof pstop==='function'){pstop();return '⏹️ وقفت جلسة التركيز'}}catch(x){}return '⚠️ ما قدرتش أوقف الجلسة'}
  case'query':{const d=T,ds=dayStat(d),left=Math.max(0,ds.due-ds.done);
    if(a.what==='streak'){const h=rh(a);if(!h)return NOH;let n=0,x=d;if(dayCls(h,x)!=='done')x=addD(x,-1);while(n<4000&&dayCls(h,x)==='done'){n++;x=addD(x,-1)}return '🔥 سلسلة «'+h.name+'»: '+n+' يوم'}
    if(a.what==='left'){const L=H().filter(h=>dayCls(h,d)==='pend').map(h=>h.name);return left?'⏳ باقي '+left+(L.length?': '+L.slice(0,6).join('، '):''):'🏆 خلصت كل عاداتك النهارده'}
    return '📊 النهارده: '+ds.done+' من '+ds.due+' ('+(ds.due?Math.round(ds.done*100/ds.due):0)+'%)'}
  case'open_tab':{if(TABS.includes(a.tab)){tab=a.tab;date=T;try{scrollTo(0,0)}catch(x){}return '📂 فتحت: '+TNM[a.tab]}return null}
  case'go_date':{const d=/^\d{4}-\d{2}-\d{2}$/.test(a.date||'')?a.date:addD(T,-Math.max(0,Math.min(365,+a.days_ago||0)));date=d;tab='today';return '📅 رحت ليوم: '+fd(d)}
  case'phone':{const c=String(a.c||'').trim();if(!c)return null;const P=hmPh();if(!P)return '📱 الأمر ده بيشتغل على الموبايل بس: '+c;window.__phQ=(window.__phQ||Promise.resolve()).then(()=>P.run({text:c})).then(r=>{if(r&&r.reply){try{typeof toast==='function'&&toast(r.reply)}catch(e){}}return new Promise(z=>setTimeout(z,500))}).catch(()=>{});return '📱 '+c}
  case'say':return '💬 '+(a.text||'');
  }return null}
/* صوتي: لو مفيش إنترنت → رسالة + الكتابة الفورية بتنفّذ الأوامر محليًا */
{const _vo=window.voiceOpen;window.voiceOpen=async function(lg){let off=navigator.onLine===false;if(!off){try{off=!!(await realOff())}catch(x){}}
if(off){try{closeAdd()}catch(x){}try{toast('📴 مفيش اتصال بالإنترنت — استخدم الكتابة الفورية')}catch(x){}voiceText();window.__vOff=true;window.__vNetP=Promise.resolve(true);const i=$$('vti');if(i)i.placeholder='📴 مفيش إنترنت — اكتب أي أمر وأنفّذه';return}
return _vo.apply(this,arguments)}}
function getNP(){try{const C=window.Capacitor;if(!C)return null;if(C.isPluginAvailable&&C.registerPlugin&&C.isPluginAvailable('SpeechRecognition'))return C.registerPlugin('SpeechRecognition');return(C.Plugins&&C.Plugins.SpeechRecognition)||null}catch(x){return null}}
const KB='<div class="row" style="margin-top:10px"><button class="pri" data-hm-click="voiceText()">⌨️ اكتب بدل الصوت (فوري)</button></div>';
function errMsg(e){const m=(e&&e.message)||'';if(m==='نك')return 'محتاج مفتاح ذكاء اصطناعي في الإعدادات';const d=(m.match(/\[(.*)\]/)||[])[1];let t=/abort|بطيء|المهلة/i.test(m)?'الاتصال بالذكاء الاصطناعي بطيء':'تعذر التنفيذ: '+m.replace(/\s*\[.*\]/,'');if(d)t+=' ('+d+')';if(!getNP())t+='\nالتعرف الفوري على الكلام غير مفعّل في هذه النسخة: ابنِ الـ APK بآخر main.yml.';return t}
const nz=t=>String(t||'').replace(/[\u064B-\u0652\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/\s+/g,' ').trim();
const hnm=h=>{try{const v=(typeof ver==='function'&&typeof T!=='undefined')?ver(h,T):h;return String((v&&v.name)||h.name||'')}catch(e){return String(h.name||'')}};
function findHabit(q){q=nz(q).replace(/^(?:ال)/,'');let best=null,bs=0;const L=(S.habits||[]).filter(h=>!h.ar);L.forEach(h=>{const n=nz(hnm(h));let sc=0;if(n===q)sc=3;else if(q.length>1&&(n.includes(q)||q.includes(n)))sc=2;else{const w=q.split(' ').filter(x=>x.length>2);if(w.length&&w.every(x=>n.includes(x)))sc=1}if(sc>bs){bs=sc;best=h}});
  if(!best){const w=q.split(' ').filter(x=>x.length>2),c=L.filter(h=>w.some(x=>nz(hnm(h)).includes(x)));if(c.length===1)best=c[0]}return best}
const VB='(?:ضيف|أضيف|اضيف|أضف|اضف|سجل|اسجل|أسجل|اعمل|أعمل|انشئ|أنشئ|اكتب|أكتب|دون|أدون|ادون)',CP='(?:خلصت|خلّصت|خلصنا|أتممت|اتممت|أنجزت|انجزت|عملت|نفذت|نفّذت|أديت|اديت|تمت|تم)',CX=/(السبت|الاحد|الأحد|الاثنين|الإثنين|الثلاثاء|الاربعاء|الأربعاء|الخميس|الجمعة|مرات|اسبوع|أسبوع|ذكرني|تذكير|الساعه|الساعة|كل\s+(?!يوم)\S|في\s+الاسبوع)/;
function local(t,force){
  let o=String(t||'').replace(/[\u064B-\u0652\u0640]/g,'').trim().replace(/[.،,!؟?]+$/,'');
  o=o.replace(/^(?:لو سمحت|من فضلك|ممكن|يا (?:كلود|مساعد))\s+/,'').replace(/^(?:انا|أنا)\s+/,'').replace(/^(?:عايز|عاوز|عايزه|عاوزه|اريد|أريد|اعوز|حابب)\s+(?:ان|أن)?\s*/,'').replace(/^(?:ان|أن)\s+/,'').replace(/\s+(?:النهارده|النهاردة|اليوم|دلوقتي|دلوقت)$/,'').trim();
  let m;
  {const o2=String(t||'').replace(/[\u064B-\u0652\u0640]/g,'').trim().replace(/[.،,!؟?]+$/,'');let q;
  {const o3=String(t||'').replace(/[ً-ْـ]/g,'').trim().replace(/[.،,!؟?]+$/,'');let q;
  if(/^(?:كام|كم|ايه|إيه|ايش)\s+(?:عاده|عادة|عادات)?\s*(?:فاضل|فاضلة|باقي|لسه|متبقي)/.test(o3)||/^(?:باقي|فاضل)\s+(?:ايه|إيه|كام|كم)/.test(o3))return[{type:'query',what:'left'}];
  if(/^(?:انجازي|إنجازي|تقدمي|تقدّمي|وصلت لفين|حالتي)(?:\s+(?:النهارده|النهاردة|اليوم))?$/.test(o3))return[{type:'query',what:'today'}];
  if(q=o3.match(/^(?:سلسله|سلسلة|ستريك)\s+(.+)$/))return[{type:'query',what:'streak',habit_name:q[1]}];
  if(q=o3.match(/^(اقفل|وقف|شغل|شغّل|فعل|فعّل)\s+(?:ال)?(اشعارات|إشعارات|الاشعارات|كارت القفل|كارد القفل)$/)){const on=/^(?:شغل|شغّل|فعل|فعّل)/.test(q[1]);return[{type:'set_setting',key:/قفل/.test(q[2])?'lock':'notif',value:on?'on':'off'}]}
  if(q=o3.match(/^(?:خلي|غير|غيّر)\s+(?:مدة\s+)?التاجيل\s+(?:ل|الى|إلى)?\s*(\d+)/))return[{type:'set_setting',key:'snooze',value:q[1]}];}
  if(q=o2.match(/^(?:افتح|روح|وديني|اعرض|خذني|خدني)(?:\s+(?:ل|لـ|الى|إلى|على))?\s+(?:تبويب\s+|صفحة\s+|شاشة\s+)?(\S+)$/)){const k=nz(q[1]).replace(/^ال/,''),M={يوم:'today',تحليل:'week',عادات:'habits',تجارب:'exps',مدرب:'coach',اعدادات:'set',ملاحظات:'notes',تركيز:'focus',انجازات:'ach'};if(M[k])return[{type:'open_tab',tab:M[k]}]}
  if(/^(?:ابدا|شغل)\s+(?:جلسه\s+)?(?:تركيز|بومودورو)$/.test(nz(o2)))return[{type:'start_focus'}];
  if(/^(?:وقف|اوقف)\s+(?:ال)?(?:تركيز|بومودورو|جلسه)?\s*مؤقت/.test(nz(o2)))return[{type:'pause_focus'}];
   if(/^(?:كمل|كمّل|استكمل)\s+(?:ال)?(?:تركيز|بومودورو|جلسه)/.test(nz(o2)))return[{type:'resume_focus'}];
   if(q=nz(o2).match(/^(?:سجل|زود|ضيف|شربت|اشربت|مشيت|قريت|ذاكرت)\s+(\d+(?:\.\d+)?)\s*(?:\S+\s+)?(.+)$/)){const h=findHabit(q[2]);if(h&&h.q)return[{type:'log_quantity',habit_id:h.id,amount:+q[1]}]}
   if(/^(?:وقف|اوقف)\s+(?:ال)?(?:تركيز|بومودورو|جلسه)/.test(nz(o2)))return[{type:'stop_focus'}];
  if(q=nz(o2).match(/^(?:فعل|شغل|خلي|خلى|غير)\s+(?:ال)?وضع\s+(?:ال)?(داكن|فاتح|مريح|ليلي|نهاري)$/))return[{type:'set_setting',key:'mode',value:q[1]}];
  if(q=o2.match(/^(?:ارشف|أرشف)\s+(?:عاد[ةه]\s+)?(.+)$/)){const h=findHabit(q[1]);if(h)return[{type:'archive_habit',habit_id:h.id,on:true}]}
  if(q=o2.match(/^(?:احذف|امسح|شيل)\s+(عاد[ةه]\s+|مهم[ةه]\s+|ملاحظ[ةه]\s+)?(.+)$/)){const ty=nz(q[1]||''),nq=nz(q[2]);
    if(!/مهمه|ملاحظه/.test(ty)){const h=findHabit(q[2]);if(h)return[{type:'delete_habit',habit_id:h.id}]}
    if(!/عاده|ملاحظه/.test(ty)){const k=((S.days[T]||{}).tasks||[]).findIndex(x=>{const n=nz(x.t);return n===nq||n.includes(nq)||nq.includes(n)});if(k>=0)return[{type:'delete_task',index:k}]}
    if(!/عاده|مهمه/.test(ty)){const n=(S.notes||[]).find(x=>{const v=nz(x.t||'');return v&&(v===nq||v.includes(nq)||nq.includes(v))});if(n)return[{type:'delete_note',note_id:n.id}]}}}
  const isC=new RegExp('^'+CP+'\\s').test(o);
  if(!force&&CX.test(o)&&!isC)return null;
  if(m=o.match(new RegExp('^'+VB+'\\s+(?:لي\\s+)?ملاحظ[ةه](?:\\s+جديد[ةه])?\\s*[:\\-]?\\s*(.+)$'))||o.match(/^ملاحظ[ةه]\s*[:\-]?\s*(.+)$/))return[{type:'add_note',title:m[1].slice(0,40),text:m[1]}];
  if(m=o.match(/^(?:اقلع|أقلع|اترك|أترك|ابطل|أبطل)\s+(?:عن\s+)?(.+)$/))return[{type:'add_habit',name:'ترك '+m[1],periodic:false,kind:'quit',freq:'daily'}];
  if(m=o.match(new RegExp('^'+VB+'\\s+(?:لي\\s+)?(مهم[ةه]\\s+دوري[ةه]|عاد[ةه])(?:\\s+جديد[ةه])?(?:\\s+(?:اسمها|باسم|اسمه|بعنوان))?\\s+(.+)$'))){const per=/مهم/.test(m[1]);return[{type:'add_habit',name:m[2].replace(/\s*(?:كل يوم|يوميا|يوميًا)$/,''),periodic:per,kind:'build',freq:'daily'}]}
  if(m=o.match(new RegExp('^'+VB+'\\s+(?:لي\\s+)?مهم[ةه](?:\\s+جديد[ةه])?(?:\\s+(?:اسمها|باسم|بعنوان))?\\s+(.+)$')))return[{type:'add_task',title:m[1],points:10}];
  if(m=o.match(new RegExp('^'+CP+'\\s+(?:عاد[ةه]\\s+|مهم[ةه]\\s+)?(.+)$'))){let q=m[1],ago=0;if(/\s(?:امبارح|أمس|امس)$/.test(q)){ago=1;q=q.replace(/\s(?:امبارح|أمس|امس)$/,'')}
    const h=findHabit(q);if(h)return[{type:'complete_habit',habit_id:h.id,level:2,days_ago:ago}];
    const ts=((S.days[T]||{}).tasks||[]),nq=nz(q),k=ts.findIndex(x=>{const n=nz(x.t);return n===nq||n.includes(nq)||nq.includes(n)});if(k>=0)return[{type:'complete_task',index:k}]}
  return null}

/* ===== OFFLINE+ : محلل أوامر موسّع بدون إنترنت (يُستخدم فقط عند انقطاع النت أو فشل الذكاء الاصطناعي) ===== */
const OFFTIP='📴 وضع الصوت بدون نت. محتاج حزمة العربي على الجهاز: نزّلها بالنت مرة واحدة من إعدادات Google ← الصوت ← التعرف على الكلام دون اتصال ← إضافة لغة ← العربية (مصر). (الأسماء ممكن تختلف حسب جهازك)';
const OFFHELP='\nالأوامر المتاحة بدون نت:\n• خلصت [عادة/مهمة] (امبارح)\n• ضيف عادة/مهمة/ملاحظة/هدف/تجربة …\n• ضيف عادة [اسم] كل سبت وثلاثاء الساعة 8 مساء\n• الغي/تخطي/فوتت [عادة]\n• احذف/ارشف [اسم]\n• افتح [العادات/الإعدادات…] • روح ليوم امبارح\n• اسمي … • هويتي … • كبّر الخط • الوضع الداكن';
const NUMW={واحده:1,واحد:1,اثنين:2,اتنين:2,اثنتين:2,ثلاثه:3,تلاته:3,ثلاث:3,اربعه:4,اربع:4,خمسه:5,خمس:5,سته:6,ست:6,سبعه:7,سبع:7,ثمانيه:8,تمانيه:8,ثماني:8,تسعه:9,تسع:9,عشره:10,عشر:10};
function lev(a,b){const m=a.length,n=b.length;if(!m)return n;if(!n)return m;let p=[];for(let j=0;j<=n;j++)p[j]=j;for(let i=1;i<=m;i++){const c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[n]}
function fuzzyHabit(q){q=nz(q).replace(/^ال/,'');if(q.length<3)return null;const L=(S.habits||[]).filter(h=>!h.ar),sc=[];
  L.forEach(h=>{const nm=nz(hnm(h)).replace(/^ال/,'');let d=lev(q,nm)/Math.max(q.length,nm.length);nm.split(' ').forEach(w=>{w=w.replace(/^ال/,'');if(w.length>=3)d=Math.min(d,lev(q,w)/Math.max(q.length,w.length))});sc.push([d,h])});
  sc.sort((a,b)=>a[0]-b[0]);return sc.length&&sc[0][0]<=0.34&&(sc.length<2||sc[1][0]-sc[0][0]>=0.1)?sc[0][1]:null}
function habitGuess(t){const n=nz(String(t||'').replace(/[\u064B-\u0652\u0640]/g,'')).replace(/\s+/g,' ').trim();if(!n)return null;const tk=n.split(' ').filter(w=>w.length>=3),L=(S.habits||[]).filter(h=>!h.ar);let best=null,bd=9;
  L.forEach(h=>{const nm=nz(hnm(h)).replace(/^ال/,'');const ps=[nm].concat(nm.split(' ').filter(w=>w.length>=3));
    tk.forEach((w,i)=>{[w,i+1<tk.length?w+' '+tk[i+1]:''].forEach(c=>{if(!c)return;c=c.replace(/^ال/,'');ps.forEach(p=>{p=p.replace(/^ال/,'');const d=lev(c,p)/Math.max(c.length,p.length);if(d<bd){bd=d;best=h}})})})});
  return best&&bd<=0.34?best:null}
function guessUI(t){const h=habitGuess(t);if(!h)return null;window.__vg=h.id;return{msg:'🤔 فهمت إنك تقصد عادة «'+hnm(h)+'». تعمل إيه؟',html:'<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:8px"><button class="pri" data-hm-click="voiceAct(\'complete_habit\')">✅ تم</button><button data-hm-click="voiceAct(\'fail_habit\')">✗ لم أنفذ</button><button data-hm-click="voiceAct(\'undo_habit\')">↩️ إلغاء التسجيل</button><button data-hm-click="voiceAct(\'skip_habit\')">⏭ تخطي</button></div>'}}
window.voiceAct=function(type){const o=$$('vres');o&&o.remove();let r='';try{r=run({type,habit_id:window.__vg,level:2,days_ago:0})}catch(x){r='⚠️ تعذر التنفيذ'}try{save();render()}catch(x){}showRes('',[r||'✅ تم'])};
function local2(t){
  let o=String(t||'').replace(/[\u064B-\u0652\u0640]/g,'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[.،,!؟?]+$/,'').replace(/\s+/g,' ').trim();
  o=o.replace(/^(?:لو سمحت|من فضلك|ممكن)\s+/,'').replace(/^(?:عايز|عاوز|عايزه|عاوزه|اريد|أريد|حابب)\s+(?:ان |أن )?/,'').trim();
  const n=nz(o);if(!n)return null;const ot=o.split(' '),nt=n.split(' ');let m;
  const tail=m=>{const k=n.length-m[m.length-1].length;return ot.slice((n.slice(0,k).match(/\S+/g)||[]).length).join(' ')};
  const dd=s=>{let a=0;s=s.replace(/\s+(?:اول امبارح|اول امس)$/,()=>{a=2;return ''}).replace(/\s+(?:امبارح|امس)$/,()=>{a=1;return ''});return[s,a]};
  const ADD='(?:ضيف|اضيف|اضف|اعمل|انشئ|سجل|اكتب)';
  /* تراجع / تخطي / تفويت */
  if(m=n.match(/^(?:الغي|الغ|تراجع عن|شيل علامه|شيل تسجيل)\s+(?:تسجيل\s+)?(?:عاده\s+)?(.+)$/)){const[q,a]=dd(m[1]),h=findHabit(q);if(h)return[{type:'undo_habit',habit_id:h.id,days_ago:a}]}
  if(m=n.match(/^(?:تخطي|اتخطي|اجل)\s+(?:عاده\s+)?(.+)$/)){const[q,a]=dd(m[1]),h=findHabit(q);if(h)return[{type:'skip_habit',habit_id:h.id,days_ago:a}]}
  if(m=n.match(/^(?:فوتت|فوت|فاتني|فاتتني|ما عملتش|معملتش|ما خلصتش|مخلصتش)\s+(?:عاده\s+)?(.+)$/)){const[q,a]=dd(m[1]),h=findHabit(q);if(h)return[{type:'fail_habit',habit_id:h.id,days_ago:a}]}
  /* هدف / تجربة / هوية / اسم */
  if(m=n.match(new RegExp('^'+ADD+'\\s+(?:لي\\s+)?هدف(?:\\s+جديد)?\\s+(.+)$'))){const v=tail(m);if(v)return[{type:'add_goal',name:v}]}
  if(m=n.match(new RegExp('^'+ADD+'\\s+(?:لي\\s+)?تجربه(?:\\s+جديده)?\\s+(.+)$'))){const v=tail(m);if(v)return[{type:'add_experiment',title:v}]}
  if(m=n.match(/^(?:هويتي|خلي هويتي|غير هويتي(?: ل| الي)?)\s*(?:هي\s+|اني\s+|انا\s+|انها\s+)?(.+)$/)){const v=tail(m).replace(/^(?:هي|اني|إني|انا|أنا)\s+/,'');if(v)return[{type:'set_identity',text:v}]}
  if(m=n.match(/^(?:اسمي|غير اسمي(?: ل| الي)?)\s+(.+)$/)){const v=tail(m);if(v)return[{type:'set_setting',key:'name',value:v}]}
  /* إعدادات */
  if(m=n.match(/^(اقفل|وقف|اوقف|الغي|شغل|فعل)\s+(?:ال)?مؤثرات(?:\s+(?:ال)?صوتيه)?$/))return[{type:'set_setting',key:'sound',value:/^(?:شغل|فعل)$/.test(m[1])?'on':'off'}];
  if(/^(?:كبر|زود)\s+(?:ال)?خط$/.test(n))return[{type:'set_setting',key:'font_size',value:'large'}];
  if(/^(?:صغر|قلل)\s+(?:ال)?خط$/.test(n))return[{type:'set_setting',key:'font_size',value:'small'}];
  if(m=n.match(/^(?:خلي|غير)\s+(?:حجم\s+)?(?:ال)?خط\s+(?:ال)?(صغير|متوسط|كبير)$/))return[{type:'set_setting',key:'font_size',value:m[1]}];
  if(m=n.match(/^(?:غير|حول|خلي)\s+(?:ال)?لغه\s+(?:لل|ل|الي)?\s*(?:ال)?(انجليزي|انجليزيه|عربي|عربيه|english|اسباني|اسبانيه|spanish|فرنسي|فرنسيه|french|ايطالي|ايطاليه|italian|الماني|المانيه|german|صيني|صينيه|chinese)$/))return[{type:'set_setting',key:'lang',value:window.hmLangCode(m[1])}];
  /* الذهاب ليوم */
  if(m=n.match(/^(?:افتح|روح|وديني|اعرض)\s+(?:(?:الي|على)\s+)?(?:ل?يوم\s+)?ل?(امبارح|امس|اول امبارح|اول امس|النهارده|اليوم|(?:من\s+)?\d+\s+(?:ايام|يوم))$/)){const g=m[1],a=/^اول/.test(g)?2:/امبارح|امس/.test(g)?1:/\d/.test(g)?+g.match(/\d+/)[0]:0;return[{type:'go_date',days_ago:a}]}
  /* إضافة عادة/مهمة دورية مع جدول وتذكير */
  if(m=n.match(new RegExp('^'+ADD+'\\s+(?:لي\\s+)?(مهمه دوريه|عاده)(?:\\s+جديده)?(?:\\s+(?:اسمها|باسم|اسمه))?\\s+(.+)$'))){
    const per=/^مهمه/.test(m[1]),tl=tail(m).split(' '),tn=nz(tl.join(' ')).split(' ').map((w,i,A)=>/^(?:الساعه|ساعه)$/.test(A[i-1]||'')&&Object.prototype.hasOwnProperty.call(NUMW,w)?String(NUMW[w]):w);
    const j=tn.join(' '),off=[];{let p=0;tn.forEach((w,i)=>{off[i]=p;p+=w.length+1})}
    const dr=new Array(tn.length).fill(false);
    const mark=(s,e)=>tn.forEach((w,i)=>{if(off[i]<e&&off[i]+w.length>s)dr[i]=true});
    let rem='',days=[],wk=0,r;
    if(r=j.match(/(?:و?ذكرني\s+)?(?:الساعه|ساعه)\s+(\d{1,2})(?::(\d{2}))?(?:\s+(صباحا|الصبح|مساء|بالليل|العصر|الظهر|المغرب|العشاء))?/)){
      let h=+r[1],mi=r[2]||'00',pd=r[3]||'';if(h<24){if(/مساء|بالليل|العصر|المغرب|العشاء/.test(pd)&&h<12)h+=12;else if(pd==='الظهر'&&h<7)h+=12;else if(/صباحا|الصبح/.test(pd)&&h===12)h=0;rem=String(h).padStart(2,'0')+':'+mi;mark(r.index,r.index+r[0].length)}}
    j.replace(/(?:^|\s)(?:و?ذكرني|تذكير|وتذكير)(?=\s|$)/g,(s,i)=>{mark(i,i+s.length);return s});
    if(r=j.match(/(?:(\d)\s+مرات|(مرتين)|(ثلاث|اربع|خمس|ست)ه?\s+مرات)\s*(?:في|ف)\s*(?:ال)?اسبوع/)){wk=r[1]?+r[1]:r[2]?2:({ثلاث:3,اربع:4,خمس:5,ست:6})[r[3]];mark(r.index,r.index+r[0].length)}
    const D={سبت:0,احد:1,اثنين:2,ثلاثاء:3,اربعاء:4,خميس:5,جمعه:6};let inL=false;
    tn.forEach((w,i)=>{if(dr[i])return;let x=w.replace(/^و/,'');const al=/^ال/.test(x);x=x.replace(/^ال/,'');if(Object.prototype.hasOwnProperty.call(D,x)&&(al||inL||tn[i-1]==='كل')){if(days.indexOf(D[x])<0)days.push(D[x]);dr[i]=true;inL=true;if(tn[i-1]==='كل'&&!dr[i-1])dr[i-1]=true}else inL=false});
    j.replace(/(?:^|\s)(?:كل يوم|يوميا)(?=\s|$)/g,(s,i)=>{mark(i,i+s.length);return s});
    const nm=tl.filter((w,i)=>!dr[i]).join(' ').trim();
    if(nm)return[{type:'add_habit',name:nm,periodic:per,kind:'build',freq:days.length?'days':wk?'week':'daily',days,n:wk||3,remind:rem}]
  }
  /* آخر محاولة: فعل إنجاز + اسم عادة بتسامح مع أخطاء الكتابة (مثلاً «خلصت التدويل») */
  {const DN=['خلصت','خلصنا','خلص','تم','تمت','عملت','عملنا','انجزت','انجزنا','نفذت','اتممت','كملت','سجلت','انهيت','انتهيت','اديت'];
   const tk=n.split(' ');let vi=-1;for(let i=0;i<Math.min(tk.length,3);i++){if(DN.some(d=>tk[i]===d||(d.length>=4&&tk[i].length>=4&&lev(tk[i],d)<=1))){vi=i;break}}
   if(vi>=0){const rest=tk.slice(vi+1).filter(w=>!/^(?:من|ال|عاده|مهمه|النهارده|اليوم|دلوقتي)$/.test(w));let ago=0;if(rest.length&&/^(?:امبارح|امس)$/.test(rest[rest.length-1])){ago=1;rest.pop()}
     const q=rest.join(' ');if(q){const h=findHabit(q)||fuzzyHabit(q);if(h)return[{type:'complete_habit',habit_id:h.id,level:2,days_ago:ago}]}}}
  return null}
async function finish(txt,blob,typed){
  if(window.__hmCoMic&&Date.now()-window.__hmCoMic<120000&&txt&&typeof tab!=='undefined'&&tab==='coach'&&window.__hmCoVoice){window.__hmCoMic=0;clean();window.__hmCoVoice(txt);return}   /* مايك المدرب: النص يروح للمحادثة بدل أوامر الصوت */
  const bar=$$('vbar');if(bar)bar.innerHTML='<span class="vm">⏳ بنفّذ…</span><button class="vx" data-hm-click="voiceClose()">✕</button>';
  let acts=txt?local(txt):null,heard=txt;
  if(!acts&&txt&&typeof window.hmBgLocal==='function'){let fr=null;try{fr=window.hmBgLocal(txt,true)}catch(x){fr=null}if(fr){try{render()}catch(x){}clean();return showRes(txt,String(fr).split('\n'))}}   /* أوامر محلية مضمونة الأول (فوري) — الذكاء الاصطناعي للباقي بس */
  if(!acts&&txt){const P=hmPh();if(P){try{const r=await Promise.race([P.run({text:txt}),new Promise(z=>setTimeout(()=>z(null),5000))]);if(r&&r.handled&&r.reply){clean();try{render()}catch(x){}return showRes(txt,[String(r.reply)])}}catch(x){}}}
  if(!acts){
    if(!txt&&!blob){clean();const off=navigator.onLine===false||window.__vOff,inf=window.__vkInfo,m1=window.__eng==='vosk'?'\n'+(inf&&inf.peak<3?'🔇 الميكروفون ما التقطش صوت (مستوى '+inf.peak+'%). تأكد من صلاحية الميكروفون ومن إن مفيش تطبيق تاني بيستخدمه.':'الموديل ما فهمش الكلام'+(inf?' (مستوى الصوت '+inf.peak+'% · كلمات '+inf.partials+')':'')+'. اتكلم بوضوح وقريب من الميكروفون وبجملة قصيرة.'):(off?'\n'+OFFTIP:'');return showRes('',['🤷 ما سمعتش حاجة، جرّب تاني'+m1],(off?KB:'')+(getVK()?'<div class="row" style="margin-top:8px"><button data-hm-click="voiceOpen(2)">🎙️ جرّب الصوت بدون نت</button></div>':''))}
    let noNet=navigator.onLine===false;if(!noNet&&typed&&txt){try{noNet=!!(await realOff(2500))}catch(x){}}else if(!noNet&&window.__vNetP&&txt){try{noNet=!!(await window.__vNetP)}catch(x){}}
    if(noNet){const f=txt&&(local2(txt)||local(txt,true));if(f){acts=f;heard=txt}else{const gu=txt&&guessUI(txt);if(gu){clean();return showRes(heard||'',[gu.msg],gu.html+KB)}clean();if(typed&&txt){window.__vLast=txt;return showRes(heard||'',['📴 مفيش إنترنت ومقدرتش أفهم الأمر ده محليًا. تحب أحفظه؟'+OFFHELP],'<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:8px"><button class="pri" data-hm-click="voiceSaveAs(\'task\')">✅ احفظه كمهمة</button><button data-hm-click="voiceSaveAs(\'note\')">📝 احفظه كملاحظة</button><button data-hm-click="voiceText()">⌨️ جرّب صياغة تانية</button></div>')}return showRes(heard||'',[txt?'🤷 ما فهمتش الأمر'+(navigator.onLine===false?' وانت أوفلاين.':' (مفيش اتصال فعلي بالإنترنت).')+OFFHELP:'📴 التحويل من صوت لنص محتاج إنترنت في المتصفح. استخدم نسخة الـ APK أو اكتب الأمر.'],KB+(getNP()&&navigator.onLine!==false?'<div class="row" style="margin-top:8px"><button data-hm-click="voiceOpen(1)">🌐 جرّب التعرف العادي (أونلاين)</button></div>':''))}}
    if(!acts&&window.__vOff&&txt){const f=local2(txt);if(f){acts=f;heard=txt}}
    if(!acts)try{const out=await Promise.race([ask(txt,txt?null:{blob}),new Promise((_,r)=>setTimeout(()=>r(new Error('انتهت المهلة، جرّب تاني')),window.__vOff?10000:(typed?10000:20000)))]);acts=out.actions||[];heard=out.heard||txt}
    catch(e){const f=txt&&(local2(txt)||local(txt,true));if(f){acts=f;heard=txt}else{const gu=txt&&guessUI(txt);if(gu){clean();return showRes(txt,[gu.msg],gu.html+KB)}clean();return showRes(txt||'',['⚠️ '+errMsg(e)],KB)}}
  }
  const res=[];acts.forEach(a=>{try{const r=run(a);r&&res.push(r)}catch(x){res.push('⚠️ تعذر تنفيذ أمر')}});
  try{save();render()}catch(x){}
  clean();showRes(heard,res.length?res:['🤷 ما فهمتش الطلب، جرّب تاني'])
}
/* ===== تنفيذ خلفي: بيناديه VoiceOverlayActivity (صوتي خارج التطبيق) ===== */
window.hmBgRun=async function(txt){
  txt=String(txt||'').trim();
  if(!txt)return{ok:false,msg:'ما سمعتش حاجة'};
  let acts=null;
  try{acts=local(txt)}catch(x){}
  if(!acts){let fr=null;try{fr=window.hmBgLocal(txt,true)}catch(x){fr=null}if(fr)return{ok:true,msg:fr}}
  if(!acts&&navigator.onLine!==false){
    try{const out=await Promise.race([ask(txt,null),new Promise((_,r)=>setTimeout(()=>r(new Error('t')),15000))]);acts=(out&&out.actions)||null}catch(e){}
  }
  if(!acts){try{acts=local2(txt)||local(txt,true)}catch(x){}}
  if(!acts||!acts.length)return{ok:false,msg:'ما فهمتش الطلب: '+txt};
  const res=[];
  acts.forEach(a=>{try{const r=run(a);r&&res.push(r)}catch(x){res.push('⚠️ تعذر تنفيذ أمر')}});
  try{save()}catch(x){}
  try{typeof saveFlush==='function'&&saveFlush()}catch(x){}
  try{localStorage.setItem('hm_bg_dirty',String(Date.now()))}catch(x){}
  await new Promise(r=>setTimeout(r,900));
  return{ok:res.length>0,msg:res.length?res.join('\n'):'ما فهمتش الطلب: '+txt};
};
/* أوامر العادات/المهام المحلية فقط (بدون AI) — بيستخدمها سايرون. بيرجّع نص النتيجة أو null */
window.hmBgLocal=function(txt,safe){
  let acts=null;try{acts=local(txt)||local2(txt)||(safe?null:local(txt,true))}catch(x){}
  if(!acts||!acts.length)return null;
  const res=[];acts.forEach(a=>{try{const r=run(a);r&&res.push(r)}catch(x){res.push('تعذر تنفيذ أمر')}});
  try{save()}catch(x){}try{typeof saveFlush==='function'&&saveFlush()}catch(x){}
  try{localStorage.setItem('hm_bg_dirty',String(Date.now()))}catch(x){}
  return res.length?res.join('\n'):null
};
/* التطبيق المفتوح يعيد تحميل بياناته لما صوتي يغيّر حاجة من بره */
window.__hmBg=/[?&]hmbg=1/.test(location.search);
if(!window.__hmBg){try{if(sessionStorage.getItem('hm_bg_seen')===null)sessionStorage.setItem('hm_bg_seen',localStorage.getItem('hm_bg_dirty')||'')}catch(e){}
const _bgChk=()=>{try{const d=localStorage.getItem('hm_bg_dirty');if(d&&d!==sessionStorage.getItem('hm_bg_seen')){sessionStorage.setItem('hm_bg_seen',d);location.reload()}}catch(e){}};
addEventListener('storage',e=>{if(e.key==='hm_bg_dirty')_bgChk()});document.addEventListener('visibilitychange',()=>{if(!document.hidden)_bgChk()});addEventListener('focus',_bgChk)}


/* ===== كتابة فورية: تنفيذ أوامر مكتوبة، شغّالة بدون إنترنت ===== */
window.instantOpen=function(){
  try{closeAdd()}catch(x){}
  voiceText();
  const i=$$('vti');if(i)i.placeholder='اكتب أمرك… مثال: ضيف مهمة شراء خبز / خلصت القراءة';
  realOff(2500).then(off=>{window.__vOff=!!off;const j=$$('vti');if(j)j.placeholder=off?'📴 مفيش إنترنت — اكتب أي أمر وأنفّذه':'اكتب أمرك… مثال: ضيف مهمة شراء خبز / خلصت القراءة'}).catch(()=>{})
};
window.voiceSaveAs=function(k){const t=String(window.__vLast||'').trim();const o=$$('vres');o&&o.remove();if(!t)return;let r='';try{r=run(k==='note'?{type:'add_note',title:t.slice(0,40),text:t}:{type:'add_task',title:t,points:10})}catch(x){r='⚠️ تعذر الحفظ'}try{save();render()}catch(x){}showRes(t,[r||'✅ تم الحفظ'])};

/* قائمة عبارات لـ Vosk: أفعال × أسماء العادات + أوامر ثابتة (الحر بيفضل شغال جنبها) */
function vGrammar(){try{
  const out=new Set(),V=['خلصت','فوتت','الغي','تخطي','احذف','ارشف'],ok=x=>/^[\u0600-\u06FF ]+$/.test(x);
  const add=x=>{x=String(x||'').replace(/[\u064B-\u0652\u0640]/g,'').replace(/\s+/g,' ').trim();if(x&&ok(x))out.add(x)};
  ['كبر الخط','صغر الخط','الوضع الداكن','الوضع الفاتح','افتح العادات','افتح الاعدادات','افتح التحليل','افتح اليوم','افتح المدرب','روح ليوم امبارح','ابدا تركيز','وقف التركيز'].forEach(add);
  (S.habits||[]).filter(h=>!h.ar).forEach(h=>{
    const nm=String(hnm(h)||'').replace(/[\u064B-\u0652\u0640]/g,'').replace(/\s+/g,' ').trim();if(!nm||!ok(nm))return;
    const nv=[nm,nm.replace(/ة/g,'ه'),nm.replace(/^ال/,'')];
    nv.forEach(n=>{add(n);V.forEach(v=>{add(v+' '+n);if(v==='خلصت'||v==='فوتت')add(v+' '+n+' امبارح')})})});
  return Array.from(out).slice(0,600)}catch(e){return undefined}}
async function nativeVoice(NP,isOS){
  const b=document.createElement('div');b.id='vbar';
  b.innerHTML='<button class="vs" aria-label="إرسال" data-hm-click="voiceSend()">➤</button><canvas id="vcv" width="300" height="34"></canvas><span class="vt" id="vtm">0:00</span><span class="vd"></span><button class="vx" aria-label="إلغاء" data-hm-click="voiceClose()">🗑️</button>';
  document.body.appendChild(b);st={native:NP,os:!!isOS,txt:'',lvl:null,t0:Date.now(),done:0};if(isOS){const l=document.createElement('div');l.id='vlv';l.textContent='🎙️ اتكلم…';document.body.appendChild(l)}
  const cv=$$('vcv'),cx=cv.getContext('2d');let n=0;const draw=()=>{if(!st)return;st.raf=requestAnimationFrame(draw);if(++n%5)return;cx.clearRect(0,0,300,34);cx.fillStyle=getComputedStyle(document.body).color||'#aaa';for(let i=0;i<50;i++){const h=3+Math.random()*(st.lvl!=null?Math.max(1,st.lvl*28):(st.txt?26:8));cx.fillRect(i*6,(34-h)/2,3,h)}};draw();
  st.ti=setInterval(()=>{if(!st)return;const sc=Math.floor((Date.now()-st.t0)/1000),t=$$('vtm');t&&(t.textContent=Math.floor(sc/60)+':'+String(sc%60).padStart(2,'0'));if(sc>=120)voiceSend()},500);
  try{st.lis=await NP.addListener('partialResults',d=>{if(!st)return;const v=(d&&(d.matches||d.value))||[];if(v[0]){st.txt=v[0];const l=$$('vlv');l&&(l.textContent=v[0])}})}catch(x){}
  try{st.lis3=await NP.addListener('level',d=>{if(st&&d&&typeof d.peak==='number')st.lvl=d.peak})}catch(x){}
  try{st.lis4=await NP.addListener('voskInfo',d=>{window.__vkInfo=d})}catch(x){}
  try{st.lis2=await NP.addListener('listeningState',d=>{if(st&&d&&d.status==='stopped'&&(st.txt||st.os)&&!st.done)setTimeout(()=>{if(st&&!st.done&&st.txt)voiceSend()},250)})}catch(x){}
  try{await NP.start({language:(window.hmSR?hmSR():'ar-EG'),maxResults:1,partialResults:true,popup:false,grammar:(NP===getVK()&&LGR()==='ar'?vGrammar():undefined)})}catch(x){clean();micDlg(isOS&&x&&x.message&&!/perm/i.test(x.message)?'ERR:'+x.message:'NotAllowedError')}
}
const tmo=(pr,ms)=>Promise.race([Promise.resolve(pr).catch(()=>{}),new Promise(r=>setTimeout(r,ms))]);
window.voiceSend=async function(){
  if(!st||st.done)return;st.done=1;const s=st;
  const bar=$$('vbar');if(bar)bar.innerHTML='<span class="vm">⏳ بنفّذ…</span><button class="vx" data-hm-click="voiceClose()">✕</button>';
  try{
    if(s.native){
      await tmo(s.native.stop(),s.os?3200:1200);await new Promise(r=>setTimeout(r,s.os?700:250));
      try{s.lis&&s.lis.remove&&s.lis.remove()}catch(x){}try{s.lis2&&s.lis2.remove&&s.lis2.remove()}catch(x){}try{s.lis3&&s.lis3.remove&&s.lis3.remove()}catch(x){}try{s.lis4&&s.lis4.remove&&s.lis4.remove()}catch(x){}
      return await finish(s.txt,null)
    }
    let blob=null;
    if(s.rec&&s.rec.state!=='inactive'){const stopped=new Promise(r=>{s.rec.onstop=r});try{s.rec.stop()}catch(x){}await tmo(stopped,1500)}
    try{s.sr&&s.sr.stop()}catch(x){}
    if(!s.txt&&s.chunks&&s.chunks.length)blob=new Blob(s.chunks,{type:(s.rec&&s.rec.mimeType)||'audio/webm'});
    try{s.stream&&s.stream.getTracks().forEach(t=>t.stop())}catch(x){}
    return await finish(s.txt,blob)
  }catch(e){clean();showRes('',['⚠️ تعذر الإرسال: '+(e&&e.message||'خطأ')])}
};
function showRes(h,r,x){const o=$$('vres');o&&o.remove();const d=document.createElement('div');d.id='vres';d.innerHTML='<button class="vc" data-hm-click="voiceClose()">✕</button>'+(h?'<div class="vq">🎙️ '+esc(h)+'</div>':'')+r.map(t=>'<div style="white-space:pre-line">'+esc(t)+'</div>').join('')+(x||'');document.body.appendChild(d);if(!x)setTimeout(()=>{const y=$$('vres');y&&y===d&&y.remove()},9000)}
})();
