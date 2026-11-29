/* إخفاء عادة من أماكن محدّدة (من غير أرشفتها): الإشعارات / الودجت / داخل التطبيق (شاشة اليوم). h.hid={n,w,a}
   الأرشفة الكاملة = «الكل». العادة بتفضل تتسجّل وتظهر في تبويب العادات عشان ترجّعها. */
(function(){
var dc=window.dayCls;if(typeof dc==='function'&&!dc.__hid){var w=function(h,d){if(h&&h.hid&&h.hid.a)return null;return dc.apply(this,arguments)};w.__hid=1;try{dayCls=w}catch(e){}window.dayCls=w}
var K=[['n','🔔 الإشعارات'],['w','🧩 الودجت'],['a','📱 شاشة اليوم']];
function H1(id){return S.habits.find(function(x){return x.id===id})}
function body(id){var h=H1(id);if(!h)return'';var o=h.hid||{};
return '<h3>🙈 إخفاء «'+String(h.name).replace(/[<>&"]/g,'')+'»</h3><div class="mut">اختار الأماكن اللي مش عايزها تظهر فيها. العادة بتفضل موجودة في تبويب العادات.</div>'+
K.map(function(k){return '<button class="'+(o[k[0]]?'dn':'')+'" style="display:block;width:100%;margin-top:8px;text-align:start" data-hm-click="hmHideSet(\''+id+'\',\''+k[0]+'\')">'+(o[k[0]]?'✅ مخفية من ':'⬜ إخفاء من ')+k[1]+'</button>'}).join('')+
'<div class="g2" style="margin-top:12px"><button data-hm-click="hmHideSet(\''+id+'\',\'all\')">🙈 إخفاء من الكل</button><button data-hm-click="closeSh();arch(\''+id+'\',1)">🗄️ أرشفة كاملة</button></div><button style="margin-top:8px" data-hm-click="closeSh()">تم</button>'}
window.hmHideSheet=function(id){try{closeSh()}catch(e){}if(!H1(id))return;setTimeout(function(){try{sheet(body(id))}catch(e){}},60)};
window.hmHideSet=function(id,k){var h=H1(id);if(!h)return;var o=h.hid=h.hid||{};
if(k==='all'){var on=!(o.n&&o.w&&o.a);o.n=o.w=o.a=on?1:0}else o[k]=o[k]?0:1;
if(!o.n&&!o.w&&!o.a)delete h.hid;else{['n','w','a'].forEach(function(x){if(!o[x])delete o[x]})}
try{save()}catch(e){}try{window.__pv++}catch(e){}try{render()}catch(e){}try{window.hmNotifSync&&hmNotifSync()}catch(e){}
try{closeSh()}catch(e){}setTimeout(function(){try{sheet(body(id))}catch(e){}},60)};
})();
