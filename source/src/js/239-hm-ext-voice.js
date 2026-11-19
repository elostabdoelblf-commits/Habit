
/* صوتي من خارج التطبيق: اختصار الأيقونة (habitmentality://voice) → يفتح ويسمع ويعمل ويبعت إشعار ويرجع للشاشة الرئيسية */
(function(){try{
const $=id=>document.getElementById(id);
const AP=()=>{try{const C=window.Capacitor;return C&&((C.Plugins&&C.Plugins.App)||(C.registerPlugin&&C.registerPlugin('App')))}catch(e){return null}};
let ext=false,busy=false;
const ready=()=>typeof window.voiceOpen==='function'&&$('v')&&!$('lk')&&!document.documentElement.hasAttribute('hm-locked');
const home=()=>{try{const a=AP();a&&a.minimizeApp&&a.minimizeApp()}catch(e){}};
async function run(){
  if(busy)return;busy=true;ext=true;
  for(let i=0;i<75&&!ready();i++)await new Promise(r=>setTimeout(r,200));
  if(!ready()){busy=false;ext=false;return}   /* التطبيق مقفول: افتحه بالبصمة/الرمز وهيفضل مفتوح عادي */
  try{await window.voiceOpen()}catch(e){}
  const PH='🎙️ اتكلم…';let last='',t=Date.now(),t0=Date.now();
  const w=setInterval(()=>{
    const bar=$('vbar');
    if(!bar){clearInterval(w);busy=false;if(!$('vres')){ext=false}return}
    const l=$('vlv'),tx=l?l.textContent:'';
    if(tx!==last){last=tx;t=Date.now()}
    if(tx&&tx!==PH&&Date.now()-t>1800){clearInterval(w);try{window.voiceSend()}catch(e){}return}
    if((!tx||tx===PH)&&Date.now()-t0>12000){clearInterval(w);busy=false;ext=false;try{window.voiceClose()}catch(e){}home()}
  },300);
}
new MutationObserver(ms=>ms.forEach(r=>r.addedNodes.forEach(n=>{
  if(!(ext&&n.nodeType===1&&n.id==='vres'))return;
  setTimeout(()=>{busy=false;if(n.isConnected&&!n.querySelector('button:not(.vc)')){ext=false;home()}},3000)
}))).observe(document.body,{childList:true});
const chk=u=>{if(u&&/^habitmentality:\/\/voice/i.test(u))run()};
const a=AP();
if(a){try{a.getLaunchUrl().then(r=>r&&chk(r.url)).catch(()=>{})}catch(e){}try{a.addListener('appUrlOpen',e=>chk(e&&e.url))}catch(e){}}
window.hmExtVoice=run;
}catch(e){console.error('hm-ext-voice',e)}})();
