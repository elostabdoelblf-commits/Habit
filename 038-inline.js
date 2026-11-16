/* ---- inline ---- */
addEventListener('contextmenu',e=>{if(!/^(INPUT|TEXTAREA)$/.test((e.target||{}).tagName||''))e.preventDefault()});
/* ويدجت الأندرويد: يرسل ملخص اليوم للتطبيق الأصلي (يعمل فقط داخل الـAPK) */
setInterval(()=>{try{if(!window.AndroidBridge)return;const pp=pts([T]),due=S.habits.filter(h=>{const v=ver(h,T),f=v.freq||{};return !(h.ar||h.arch||h.archived)&&T>=h.created&&!(h.en&&T>h.en)&&!excl(h,T)&&!(window.__plHide&&window.__plHide(h,T))&&f.t!=='week'&&f.t!=='month'&&!(f.t==='days'&&!(f.days||[]).includes(wIdx(T)))}),pend=due.filter(h=>!((lg(T,h.id)||{}).l>0));
AndroidBridge.widget(JSON.stringify({p:pp[1]?Math.round(100*pp[0]/pp[1]):0,d:due.length-pend.length,n:due.length,s:(typeof bstate==='function'?bstate().s:''),t:pend.slice(0,3).map(h=>'• '+h.name).join('\n')||'✅ خلّصت عادات اليوم'}))}catch(x){}},10000);
