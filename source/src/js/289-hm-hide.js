/* أرشفة عادة من أماكن محدّدة (إخفاء جزئي بدون حذف السجل): الإشعارات / الودجت / داخل التطبيق (شاشة اليوم). h.hid={n,w,a}
   الأرشفة الكاملة = «الكل». العادة بتفضل تتسجّل وتظهر في تبويب العادات عشان ترجّعها. */
(function(){
var dc=window.dayCls;if(typeof dc==='function'&&!dc.__hid){var w=function(h,d){if(h&&h.hid&&h.hid.a)return null;return dc.apply(this,arguments)};w.__hid=1;try{dayCls=w}catch(e){}window.dayCls=w}
var K=[['n','🔔 الإشعارات'],['w','🧩 الودجت'],['a','📱 شاشة اليوم']];
function H1(id){return S.habits.find(function(x){return x.id===id})}
function body(id){var h=H1(id);if(!h)return'';var o=h.hid||{};
return '<h3>🗄️ أرشفة «'+String(h.name).replace(/[<>&"]/g,'')+'»</h3><div class="mut">اختار الأماكن اللي تتأرشف منها. العادة وسجلّها بيفضلوا محفوظين وتقدر تستعيدها من تبويب العادات › المؤرشفة.</div>'+
K.map(function(k){return '<button class="'+(o[k[0]]?'dn':'')+'" style="display:block;width:100%;margin-top:8px;text-align:start" data-hm-click="hmHideSet(\''+id+'\',\''+k[0]+'\')">'+(o[k[0]]?'✅ مؤرشفة من ':'⬜ أرشفة من ')+k[1]+'</button>'}).join('')+
'<div class="g2" style="margin-top:12px"><button data-hm-click="hmHideSet(\''+id+'\',\'all\')">🗄️ كل الأماكن دي مع بعض</button><button data-hm-click="closeSh();__archFull(\''+id+'\',1)">🗄️ أرشفة كاملة (إنهاء العادة)</button></div><button style="margin-top:8px" data-hm-click="closeSh()">تم</button>'}
window.hmHideSheet=function(id){try{closeSh()}catch(e){}if(!H1(id))return;setTimeout(function(){try{sheet(body(id))}catch(e){}},60)};
window.hmHideSet=function(id,k){var h=H1(id);if(!h)return;var o=h.hid=h.hid||{};
if(k==='all'){var on=!(o.n&&o.w&&o.a);o.n=o.w=o.a=on?1:0}else o[k]=o[k]?0:1;
if(!o.n&&!o.w&&!o.a)delete h.hid;else{['n','w','a'].forEach(function(x){if(!o[x])delete o[x]})}
try{save()}catch(e){}try{window.__pv++}catch(e){}try{render()}catch(e){}try{window.hmNotifSync&&hmNotifSync()}catch(e){}
try{closeSh()}catch(e){}setTimeout(function(){try{sheet(body(id))}catch(e){}},60)};
/* زرار «أرشفة» في أي مكان يفتح اختيار الأماكن؛ الأرشفة الكاملة = __archFull. الاستعادة بتمسح كل الإخفاءات. */
var oa=window.arch;
if(typeof oa==='function'&&!oa.__sc){
  window.__archFull=function(id,on){var h=H1(id);if(on&&h)delete h.hid;if(!on&&h)delete h.hid;return oa.apply(this,arguments)};
  var na=function(id,on){if(on)return window.hmHideSheet(id);return window.__archFull(id,0)};na.__sc=1;
  try{arch=na}catch(e){}window.arch=na;
}
window.hmHideRestore=function(id,k){var h=H1(id);if(!h||!h.hid)return;
if(k==='all')delete h.hid;else{delete h.hid[k];if(!h.hid.n&&!h.hid.w&&!h.hid.a)delete h.hid}
try{save()}catch(e){}try{window.__pv++}catch(e){}try{render()}catch(e){}try{window.hmNotifSync&&hmNotifSync()}catch(e){}try{toast('تمت الاستعادة')}catch(e){}};
/* تبويب العادات › «المؤرشفة جزئيًا»: عادات مخفية من مكان أو أكتر، مع استعادة من كل مكان أو من الكل */
var OA=window.ARCH;
if(typeof OA==='function'&&!OA.__sc){
  var NA=function(){
    var base='';try{base=OA.apply(this,arguments)||''}catch(e){}
    var list=S.habits.filter(function(h){return !h.ar&&h.hid});
    if(!list.length)return base;
    var esc=function(x){return String(x).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
    return base+'<h2>🗄️ مؤرشفة جزئيًا ('+list.length+')</h2>'+list.map(function(h){
      var o=h.hid||{};
      return '<div class="card" style="opacity:.92"><div class="row sp"><b>'+(h.ic||'')+' '+esc(h.name)+'</b><button data-hm-click="hmHideRestore(\''+h.id+'\',\'all\')" aria-label="استعادة من كل الأماكن">♻️ استعادة من الكل</button></div><div class="row" style="flex-wrap:wrap;gap:6px;margin-top:6px">'+
      K.filter(function(k){return o[k[0]]}).map(function(k){return '<button class="dn" data-hm-click="hmHideRestore(\''+h.id+'\',\''+k[0]+'\')">♻️ استعادة '+k[1]+'</button>'}).join('')+'</div></div>'}).join('');
  };
  NA.__sc=1;try{ARCH=NA}catch(e){}window.ARCH=NA;
}
})();
