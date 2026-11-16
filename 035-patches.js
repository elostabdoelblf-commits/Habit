/* ---- inline ---- */
/*v15: logging any past day counts instantly in habit + identity (auto-backdates habit start)*/
(function(){try{
var _put=put;
put=function(d,id,p){try{var b=hb(id);if(b&&d<T&&p&&(p.l===0||p.l>0)){if(d<b.created)b.created=d;if(b.sd&&d<b.sd)b.sd=d}}catch(x){}return _put.apply(this,arguments)};
}catch(x){console.error('v15',x)}})();
;
/* ---- inline ---- */
/*v15: day-points mode — 'up' (start 0, rises) or 'down' (start at max, drops on misses)*/
(function(){try{
var _p0=pts;
pts=function(ds){
 var m=(S.set&&S.set.dayMode)||'up';
 if(m!=='down'||!ds||ds.length!==1)return _p0.apply(this,arguments);
 var d=ds[0],a=0,b=0,past=d<T;
 S.habits.forEach(function(h){
  if(h.ar)return;
  var v=ver(h,d),f=v.freq||{},l=lg(d,h.id);
  if(f.t==='week'||f.t==='month'){
   if(d>=v.created&&d<=TE()&&inWin(v,d))b+=hp(v)*f.n/(f.t==='week'?7:30.4);
   if(l&&l.l>0)a+=hp(v)*FA[l.l];
   return}
  if(l&&l.l===-1)return;
  if(d<h.created&&d<T&&!(l&&l.l!=null))return;
  if(!inWin(v,d))return;
  if(f.t==='days'&&!(f.days||[]).includes(wIdx(d))&&!(l&&l.l>0))return;
  var w=hp(v);b+=w;
  if(l&&l.l>0)a+=w*Math.min(1,FA[l.l]);
  else if(!(l&&l.l===0)&&!past)a+=w;
 });
 ((S.days[d]||{}).tasks||[]).forEach(function(t){var q=+t.p||0;b+=q;if(t.d||!past)a+=q});
 return[Math.round(a),Math.round(b)]};
}catch(x){console.error('v15 mode',x)}})();
;
/* ---- inline ---- */
/*v16: AI context (rooting + identities), offline identity/review coach*/
(function(){try{
window.__rc=function(){try{if(!window.HM)return null;
 var hs=S.habits.filter(function(h){return !h.ar}).map(function(h){var v=ver(h,T),r=HM.sU(h),i=(S.ids||[]).find(function(x){return x.id===h.iid});return{اسم:v.name,رسوخ:r,مرحلة:HM.lab(r),هوية:i?i.n:null}});
 var ids=(S.ids||[]).map(function(I){var x=HM.iS(I);return{اسم:I.n,أساسية:!!I.main,درجة:x.s,تغير_اليوم:x.d,مرحلة:HM.lab(x.s),عادات:x.hs.map(function(h){return ver(h,T).name})}});
 return{عادات:hs,هويات:ids,متوسط_الهويات:HM.idAll()}}catch(x){return null}};
var _lc=window.localCoach;
window.localCoach=function(q,sp){q=String(q||'');
 var isId=sp==='id'||/هويت|هوية|هويات/.test(q),isRv=sp==='rv'||/مراجعة|راجع/.test(q);
 if(!isId&&!isRv)return _lc.apply(this,arguments);
 var R=window.__rc()||{عادات:[],هويات:[]};
 if(isId){
  if(!R.هويات.length)return{sp:'id',c:'### 🧬 مدرب الهوية\n- لسه ما اخترتش هوية. افتح «العادات» ← أضف هوية، واربط بها عاداتك.\n- أمثلة: «أنا شخص منضبط صحيًا»، «أنا قارئ»، «أنا شخص يحفظ وعده لنفسه».\n- كل تنفيذ بيضيف **+1.5** لهويتك وكل يوم فوات بينقص **0.5**.',f:'تحب هوية تخص أي مجال؟',acts:[]};
  var out=R.هويات.map(function(I){var hs=R.عادات.filter(function(h){return h.هوية===I.اسم}).sort(function(a,b){return b.رسوخ-a.رسوخ}),st=hs[0],wk=hs[hs.length-1];
   return '### 🧬 «'+I.اسم+'» — '+I.درجة+'/100 ('+I.مرحلة+')\n- **ما فعلت:** عاداتها المرتبطة '+hs.length+(st?'، وأقواها «'+st.اسم+'» ('+st.رسوخ+')':'')+'.\n- **ما بنيت:** '+(I.درجة>=75?'هوية راسخة.':I.درجة>=50?'هوية قوية وتتثبّت.':I.درجة>=25?'تتكوّن، التكرار هو المفتاح.':'في بدايتها، كل تنفيذ يحسب.')+'\n- **لماذا تعثرت:** '+(wk&&hs.length>1&&wk.رسوخ<30?'«'+wk.اسم+'» ('+wk.رسوخ+') تسحب الهوية للأسفل.':hs.length?'لا توجد عادة ضعيفة جدًا، التعثر غالبًا في اليوم الفائت.':'لا عادات مرتبطة بها بعد.')+'\n- **خطوة التطوير:** '+(wk&&wk.رسوخ<30?'صغّر «'+wk.اسم+'» لنسخة دقيقتين لأسبوع.':'ثبّت المحفز نفسه وأضف عادة صغيرة داعمة.')}).join('\n\n');
  return{sp:'id',c:out,f:'أي هوية تحب نركز عليها الأسبوع ده؟',acts:[]}}
 var low=R.عادات.slice().sort(function(a,b){return a.رسوخ-b.رسوخ}),hi=R.عادات.slice().sort(function(a,b){return b.رسوخ-a.رسوخ});
 return{sp:'rv',c:'### 🔁 مراجعة سريعة\n- **الانتصار:** '+(hi[0]?'«'+hi[0].اسم+'» رسوخها '+hi[0].رسوخ+'.':'ابدأ بتسجيل أول عادة.')+'\n- **العقبة:** '+(low[0]?'«'+low[0].اسم+'» رسوخها '+low[0].رسوخ+'.':'—')+'\n- **ابدأ:** نسخة دقيقتين من أضعف عادة.\n- **أوقف:** إضافة عادات جديدة قبل ما تثبت الضعيفة.\n- **استمر:** نفس محفز أقوى عادة.\n- **هدف الأسبوع:** ارفع رسوخ «'+(low[0]?low[0].اسم:'عادتك')+'» 5 نقاط (4 أيام تنفيذ تقريبًا).\n\n> للمراجعة الأعمق مع مقارنة الفترات أضف مفتاح الذكاء الاصطناعي.',f:'إيه أصعب لحظة في أسبوعك؟',acts:[]}};
}catch(x){console.error('v16 ai',x)}})();
;
/* ---- inline ---- */
/*v16.1: deep local analysis engine — answers the actual question from the user's data*/
(function(){try{
var WD=['السبت','الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة'];
var TB=[['فجر',3,6],['صباح',6,12],['ظهر',12,15],['عصر',15,18],['مساء',18,22],['ليل',22,27]];
function ds(n,end){var o=[];for(var i=n-1;i>=0;i--)o.push(addD(end||T,-i));return o}
function avg(a){return a.length?a.reduce(function(x,y){return x+y},0)/a.length:null}
function pc(x){return x==null?null:Math.round(x*100)}
function rate(h,days){var n=0,k=0;days.forEach(function(d){if(d<h.created)return;var v=st(h,d);if(v!==null){n++;k+=v}});return{n:n,r:n?k/n:null}}
function top(o,m){return Object.keys(o).map(function(k){return[k,o[k]]}).sort(function(a,b){return b[1]-a[1]}).slice(0,m||3)}
function hstat(h){var v=ver(h,T),all=ds(90),a30=rate(h,ds(30)),p30=rate(h,ds(30,addD(T,-30))),a7=rate(h,ds(7)),p7=rate(h,ds(7,addD(T,-7)));
 var wd={},tb={},fr={},su={},qs=[],dfs=[],es=[],slD=[],slM=[],mD=[],mM=[],n=0;
 all.forEach(function(d){if(d<h.created)return;var s=st(h,d);if(s===null)return;var l=lg(d,h.id)||{},w=wIdx(d);(wd[w]=wd[w]||[0,0]);wd[w][0]+=s;wd[w][1]++;n++;
  var dy=S.days[d]||{};
  if(s===1){if(+l.q)qs.push(+l.q);if(+l.d)dfs.push(+l.d);if(+l.e)es.push(+l.e);if(/^\d\d:/.test(l.ts||'')){var hh=+l.ts.slice(0,2),hh2=hh<3?hh+24:hh;TB.forEach(function(b){if(hh2>=b[1]&&hh2<b[2]){tb[b[0]]=tb[b[0]]||[0];tb[b[0]][0]++}})}
   if(l.sr){var k=l.sr==='أخرى'?(l.sro||l.sr):l.sr;su[k]=(su[k]||0)+1}if(+dy.sleep)slD.push(+dy.sleep);if(+dy.mood)mD.push(+dy.mood)}
  else{if(l.r){var k2=l.r==='أخرى'?(l.ro||l.r):l.r;fr[k2]=(fr[k2]||0)+1}if(+dy.sleep)slM.push(+dy.sleep);if(+dy.mood)mM.push(+dy.mood)}});
 var wl=Object.keys(wd).filter(function(k){return wd[k][1]>=3}).map(function(k){return{i:+k,r:wd[k][0]/wd[k][1],n:wd[k][1]}}).sort(function(a,b){return b.r-a.r});
 return{h:h,v:v,id:h.id,name:v.name,quit:v.kind==='quit',root:window.HM?HM.sU(h):null,r30:a30.r,n30:a30.n,p30:p30.r,r7:a7.r,p7:p7.r,cur:cur(h),best:streak(h),wl:wl,best_wd:wl[0],worst_wd:wl[wl.length-1],fr:top(fr),su:top(su),tb:top(Object.keys(tb).reduce(function(o,k){o[k]=tb[k][0];return o},{}),2),q:avg(qs),d:avg(dfs),e:avg(es),slD:avg(slD),slM:avg(slM),nSl:Math.min(slD.length,slM.length),mD:avg(mD),mM:avg(mM),n:n,age:Math.round((new Date(T)-new Date(h.created))/864e5)}}
function eta(s,r,g){if(s>=g)return 0;var dl=2*(r==null?.5:r)-.5;return dl>0.05?Math.ceil((g-s)/dl):null}
function fix(k){var m={'نسيان':'اربطها بمحفز ثابت وفعّل تذكيرًا قبل الوقت بـ10 دقائق','كسل':'صغّرها لنسخة دقيقتين وابدأ بها فقط','إرهاق':'انقلها لوقت طاقتك الأعلى أو جهّز نسخة طوارئ','تعب':'انقلها لوقت طاقتك الأعلى','موبايل':'ضع الهاتف خارج الغرفة أثناءها','نوم':'ثبّت موعد النوم أولًا فهو أساس بقية العادات','وقت':'غيّر وقتها لفترة أهدأ','طارئ':'جهّز نسخة طوارئ من دقيقة'};for(var x in m)if(String(k).indexOf(x)>-1)return m[x];return 'جرّب النسخة الدنيا أسبوعًا وراقب الفرق'}
function arrow(a,b){if(a==null||b==null)return '';var d=Math.round((a-b)*100);return d>=3?' ▲ +'+d+' نقطة عن الفترة السابقة':d<=-3?' ▼ '+d+' نقطة عن الفترة السابقة':' ≈ ثابت عن الفترة السابقة'}
function conf(n){return n>=45?'ثقة عالية':n>=20?'ثقة متوسطة':'ثقة منخفضة (بيانات قليلة)'}
window.__hstats=function(){return S.habits.filter(function(h){return !h.ar}).map(function(x){var t=hstat(x);return{اسم:t.name,نوع:t.quit?'ترك':'بناء',رسوخ:t.root,التزام30:pc(t.r30),التزام_قبلها:pc(t.p30),التزام7:pc(t.r7),سلسلة:t.cur,أفضل_سلسلة:t.best,أفضل_يوم:t.best_wd?WD[t.best_wd.i]+' '+pc(t.best_wd.r)+'%':null,أضعف_يوم:t.worst_wd?WD[t.worst_wd.i]+' '+pc(t.worst_wd.r)+'%':null,أسباب_الفشل:t.fr,أسباب_النجاح:t.su,متوسط_جودة:t.q&&+t.q.toFixed(1),متوسط_صعوبة:t.d&&+t.d.toFixed(1),نوم_أيام_النجاح:t.slD&&+t.slD.toFixed(1),نوم_أيام_الفشل:t.slM&&+t.slM.toFixed(1),أيام_بيانات:t.n}})};
function findHabits(q){var sc=[];S.habits.filter(function(h){return !h.ar}).forEach(function(h){var nm=ver(h,T).name||'',n=0;if(nm&&(nm.length>=3?q.indexOf(nm)>-1:q.split(/[\s،,.؟?!:؛]+/).indexOf(nm)>-1))n=100;else{nm.split(/\s+/).filter(function(w){return w.length>=3&&!/^(ترك|عادة|قبل|بعد)$/.test(w)}).forEach(function(w){if(q.indexOf(w.replace(/^ال/,''))>-1)n++})}if(n)sc.push([n,h])});sc.sort(function(a,b){return b[0]-a[0]});var m=sc.length?sc[0][0]:0;return sc.filter(function(x){return x[0]===m}).map(function(x){return x[1]})}
function deep(q,sp){var H=S.habits.filter(function(h){return !h.ar});if(!H.length)return null;
 var st_=H.map(hstat),sel=findHabits(q).map(hstat),ql=q;
 var wdq=WD.map(function(n,i){return ql.indexOf(n)>-1?i:-1}).filter(function(i){return i>-1});
 var tq=TB.filter(function(b){return ql.indexOf(b[0])>-1}).map(function(b){return b[0]});
 var why=/ليه|لماذا|سبب|ازاي|إزاي|كيف|مش قادر|بتعثر|فشل|وقعت/.test(ql),fc=/هوصل|هتحسن|توقع|امتى|إمتى|متى|كام يوم|هبقى|هتبقى|راسخ|أوتوماتيك|اوتوماتيك/.test(ql),slp=/نوم|طاقة|مزاج|تركيز/.test(ql),cmp=/أحسن|افضل|أفضل|أضعف|اضعف|أسوأ|قارن|مقارنة/.test(ql),lite=/أحذف|احذف|أبسط|ابسط|زحمة|كتير|حمل/.test(ql),start=/أبدأ|ابدأ|اشتغل على|أولوية|اولوية|أركز|اركز/.test(ql);
 var days=all_days(),o=[],dA=[];
 // overall
 var D=ds(30),D0=ds(30,addD(T,-30)),dr=function(DD){var a=[];DD.forEach(function(d){var x=[];H.forEach(function(h){if(d<h.created)return;var s=st(h,d);if(s!==null)x.push(s)});if(x.length)a.push(avg(x))});return avg(a)};
 var o30=dr(D),p30=dr(D0),o7=dr(ds(7)),logged=D.filter(function(d){return H.some(function(h){var l=lg(d,h.id);return l&&l.l!=null})}).length;
 var ranked=st_.filter(function(t){return t.r30!=null}).sort(function(a,b){return b.r30-a.r30}),strong=ranked[0],weak=ranked[ranked.length-1];
 var ids=window.__rc&&window.__rc(),idLine=ids&&ids.هويات&&ids.هويات.length?ids.هويات.map(function(I){return '«'+I.اسم+'» '+I.درجة+'/100'}).join('، '):null;
 o.push('### 🎯 الإجابة المباشرة');
 var direct=[];
 if(sel.length){sel.slice(0,3).forEach(function(t){var tr=t.r30!=null&&t.p30!=null?(t.r30-t.p30>.05?'في تحسن':t.r30-t.p30<-.05?'في تراجع':'ثابتة'):'';direct.push('**'+t.name+'**: رسوخها **'+t.root+'/100** ('+HM.lab(t.root)+')، والتزامك آخر 30 يومًا **'+pc(t.r30)+'%**'+(tr?' وهي '+tr:'')+'، وسلسلتك الحالية '+t.cur+' يوم (أفضل سلسلة '+t.best+').')})}
 else if(wdq.length){wdq.forEach(function(i){var rs=H.map(function(h){var r=0,n=0;ds(90).forEach(function(d){if(wIdx(d)===i&&d>=h.created){var s=st(h,d);if(s!==null){n++;r+=s}}});return n>=3?r/n:null}).filter(function(x){return x!=null}),a=avg(rs);var per=H.map(function(h){var r=0,n=0;ds(90).forEach(function(d){if(wIdx(d)===i&&d>=h.created){var s2=st(h,d);if(s2!==null){n++;r+=s2}}});return n>=3?[ver(h,T).name,r/n]:null}).filter(Boolean).sort(function(x,y){return x[1]-y[1]});direct.push((per.length?'الأضعف في هذا اليوم: '+per.slice(0,3).map(function(x){return '«'+x[0]+'» '+pc(x[1])+'%'}).join('، ')+' — والأقوى: '+per.slice(-2).reverse().map(function(x){return '«'+x[0]+'» '+pc(x[1])+'%'}).join('، ')+'.\n  ':'')+'يوم **'+WD[i]+'**: متوسط التزامك فيه **'+pc(a)+'%** مقابل **'+pc(o30)+'%** لباقي الأسبوع'+(a!=null&&o30!=null?(a<o30-.08?' — يوم أضعف من المعتاد.':a>o30+.08?' — يوم أقوى من المعتاد.':' — قريب من معدلك.'):'.'))})}
 else if(tq.length){direct.push('أوقات تنفيذك المسجّلة: '+(timeSummary(st_)||'لا توجد أوقات مسجّلة كافية بعد (سجّل وقت التنفيذ لتتضح الصورة).'))}
 else direct.push('أداؤك العام آخر 30 يومًا **'+pc(o30)+'%**'+arrow(o30,p30)+'، وآخر 7 أيام **'+pc(o7)+'%**. '+(strong?'أقوى عادة: «'+strong.name+'» ('+pc(strong.r30)+'%)':'')+(weak&&weak!==strong?'، وأضعفها «'+weak.name+'» ('+pc(weak.r30)+'%).':'.'));
 o.push(direct.map(function(x){return '- '+x}).join('\n'));
 // focus habit deep dive
 var foc=sel.length?sel.slice(0,2):((wdq.length||tq.length)?[]:(why||start||lite||cmp||fc?[weak].filter(Boolean):[]));
 foc.forEach(function(t){var L=['### 🔬 تحليل «'+t.name+'»'];
  L.push('- **الأرقام:** رسوخ '+t.root+'/100 · التزام 30 يومًا '+pc(t.r30)+'%'+arrow(t.r30,t.p30)+' · آخر 7 أيام '+pc(t.r7)+'%'+arrow(t.r7,t.p7)+' · عمر العادة '+t.age+' يوم · '+conf(t.n)+'.');
  if(t.best_wd&&t.worst_wd&&t.best_wd.i!==t.worst_wd.i)L.push('- **الأيام:** أقوى يوم **'+WD[t.best_wd.i]+'** ('+pc(t.best_wd.r)+'%) وأضعف يوم **'+WD[t.worst_wd.i]+'** ('+pc(t.worst_wd.r)+'%) — الفارق '+Math.round((t.best_wd.r-t.worst_wd.r)*100)+' نقطة، فخفّف حمل اليوم الضعيف أو انقل العادة منه.');
  if(t.tb.length)L.push('- **الوقت:** تنجح غالبًا وقت **'+t.tb.map(function(x){return x[0]+' ('+x[1]+' مرة)'}).join(' و')+'** — ثبّت محفزها هناك.');
  if(t.fr.length)L.push('- **أسباب التعثر المسجلة:** '+t.fr.map(function(x){return '«'+x[0]+'» ('+x[1]+')'}).join('، ')+'. العلاج: '+fix(t.fr[0][0])+'.');
  if(t.su.length)L.push('- **ما ينجحها معك:** '+t.su.map(function(x){return '«'+x[0]+'» ('+x[1]+')'}).join('، ')+' — كرّر هذه الشروط عمدًا.');
  if(t.nSl>=4&&t.slD!=null&&t.slM!=null){var df=t.slD-t.slM;L.push('- **النوم:** تنفّذها بمتوسط نوم '+t.slD.toFixed(1)+' ساعة وتفوّتها عند '+t.slM.toFixed(1)+' ساعة'+(Math.abs(df)>=.5?(df>0?' — قلة النوم ترتبط بفوات العادة (ارتباط وليس سببية مؤكدة).':' — لا يظهر النوم عاملًا مانعًا هنا.'):' — لا فارق ملحوظ.'))}
  if(t.q!=null)L.push('- **الجودة:** متوسط جودة التنفيذ '+t.q.toFixed(1)+'/10'+(t.d!=null?' وصعوبة '+t.d.toFixed(1)+'/10':'')+(t.d>=7?' — الصعوبة مرتفعة فاخفض النسخة الطبيعية.':t.q<6?' — الجودة منخفضة فاجعل الهدف أصغر وأكثر ثباتًا.':'')+'.');
  var e75=eta(t.root,t.r30,75),e90=eta(t.root,t.r30,90);
  L.push('- **التوقع:** '+(t.root>=90?'راسخة بالفعل، حافظ على المحفز.':'بمعدل التزامك الحالي '+(e75===0?'وصلت لـ«قوية» و':e75?'تصل لـ«قوية» (75) بعد ~'+e75+' يوم و':'')+(e90?'«راسخة» (90) بعد ~'+e90+' يوم.':(e75===null||e90===null?'— بمعدلك الحالي الرسوخ لا يرتفع فعليًا (تحتاج التزامًا فوق 25%+ ليتراكم)؛ ارفع التزامك أولًا.':'.'))));
  var a=[];if(t.r30!=null&&t.r30<.6)a.push('نفّذ **النسخة الدنيا'+(t.v.min?' ('+t.v.min+')':'')+'** لمدة 7 أيام فقط');if(!t.v.when&&!t.quit)a.push('حدّد محفزًا ثابتًا بصيغة «عندما…في…سأفعل…»');if(t.fr.length)a.push(fix(t.fr[0][0]));if(t.r7!=null&&t.p7!=null&&t.r7<t.p7-.1)a.push('أسبوعك الأخير أضعف من السابق — راجع ما تغيّر في جدولك');if(!a.length)a.push('ارفع النسخة تدريجيًا أو اربط بها عادة جديدة');
  L.push('- **الخطوة القادمة:** '+a.slice(0,3).join(' ← ')+'.');o.push(L.join('\n'))});
 // causal/sleep
 if(why||slp){var cc=window.__rc?null:null,fl={},tot=0;st_.forEach(function(t){t.fr.forEach(function(x){fl[x[0]]=(fl[x[0]]||0)+x[1];tot+=x[1]})});var tf=top(fl,3);
  o.push('### 🧠 الأسباب الجذرية\n'+(tf.length?tf.map(function(x){return '- «'+x[0]+'» تكرر **'+x[1]+'** مرة ('+Math.round(x[1]/tot*100)+'% من الأسباب المسجلة): '+fix(x[0])+'.'}).join('\n'):'- لا توجد أسباب فشل مسجّلة كفاية. سجّل «لماذا لم أنفّذ؟» عند كل فوات لأعطيك تشخيصًا أدق.')+(function(){var ps=st_.filter(function(t){return t.nSl>=4&&t.slD!=null&&t.slM!=null&&t.slD-t.slM>=.6});return ps.length?'\n- **النوم عامل مشترك:** في '+ps.length+' عادات تنجح في أيام نومك فيها أطول ('+ps.map(function(t){return '«'+t.name+'»'}).slice(0,3).join('، ')+') — ثبّت موعد النوم قبل أي إضافة أخرى.':''})());}
 // forecast generic
 if(fc&&!sel.length){o.push('### 📈 التوقعات\n'+st_.filter(function(t){return t.root!=null}).sort(function(a,b){return b.root-a.root}).slice(0,6).map(function(t){var e90=eta(t.root,t.r30,90);return '- «'+t.name+'»: '+t.root+'/100 → '+(t.root>=90?'راسخة':e90?'«راسخة» بعد ~'+e90+' يوم بمعدلك':'تحتاج رفع الالتزام ليتراكم الرسوخ')}).join('\n'))}
 // load / simplify / start
 if(lite||start||cmp){var sorted=ranked.slice();var ls=sorted.filter(function(t){return t.r30<.4&&t.n>=14});
  o.push('### ⚖️ الأولويات والحمل\n- عندك **'+H.length+'** عادة نشطة، ومتوسط التزامك '+pc(o30)+'%.\n'+(ls.length?ls.slice(0,3).map(function(t){return '- «'+t.name+'» التزامها '+pc(t.r30)+'% بعد '+t.n+' يوم قياس: خفّفها لنسخة دقيقتين أو أجّلها حتى تثبت الأقوى.'}).join('\n')+'\n':'- لا توجد عادة بالغة الضعف؛ المشكلة غالبًا في التوقيت وليس في الحمل.\n')+(weak?'- **ابدأ بـ«'+weak.name+'»** لأنها أضعف حلقة وتحسينها يرفع المتوسط أكثر.':'')+(strong?'\n- **استثمر قوة «'+strong.name+'»**: اربط بها عادة ضعيفة (بعد '+strong.name+' أفعل…).':''));}
 // overview table
 o.push('### 📊 الصورة الكاملة\n- **الأداء العام:** 30 يومًا '+pc(o30)+'%'+arrow(o30,p30)+' · أيام مسجلة '+logged+'/30 · '+conf(logged*3)+'.\n'+(idLine?'- **الهويات:** '+idLine+'.\n':'')+st_.filter(function(t){return t.r30!=null}).sort(function(a,b){return b.r30-a.r30}).map(function(t){return '- '+(t.quit?'🚫':'✅')+' «'+t.name+'» — التزام '+pc(t.r30)+'% · رسوخ '+t.root+' · سلسلة '+t.cur}).join('\n'));
 var wk=wkSummary(H);if(wk)o.push('### 🗓️ نمط الأسبوع\n'+wk);
 // question-specific coaching close
 o.push('### ✅ خلاصة وخطوة لـ24 ساعة\n- '+(foc[0]?'اعمل اليوم خطوة واحدة فقط على «'+foc[0].name+'»: '+(foc[0].r30<.6?'النسخة الدنيا في وقتها المعتاد.':'نفّذها في وقتها الأقوى وسجّل جودتها.'):weak?'ابدأ اليوم بأضعف عادة «'+weak.name+'» بنسخة دقيقتين، ثم سجّلها فورًا.':'سجّل عاداتك اليوم فور تنفيذها لتتحسن دقة التحليل.')+'\n- ⚠️ هذا تحليل إحصائي على بياناتك المسجلة (الارتباط ليس سببية)، وليس بديلًا عن مختص عند الحاجة.');
 return o.join('\n\n')}
function all_days(){return 0}
function timeSummary(L){var t={};L.forEach(function(x){x.tb.forEach(function(b){t[b[0]]=(t[b[0]]||0)+b[1]})});var r=top(t,3);return r.length?r.map(function(x){return x[0]+' ('+x[1]+' تنفيذ)'}).join('، '):''}
function wkSummary(H){var w=[0,1,2,3,4,5,6].map(function(i){var a=[];ds(90).forEach(function(d){if(wIdx(d)!==i)return;H.forEach(function(h){if(d<h.created)return;var s=st(h,d);if(s!==null)a.push(s)})});return a.length>=6?{i:i,r:avg(a),n:a.length}:null}).filter(Boolean).sort(function(a,b){return b.r-a.r});if(w.length<3)return '';return '- أقوى يوم **'+WD[w[0].i]+'** ('+pc(w[0].r)+'%) وأضعف يوم **'+WD[w[w.length-1].i]+'** ('+pc(w[w.length-1].r)+'%).'}
var _lc2=window.localCoach;
window.localCoach=function(q,sp){q=String(q||'');var base=null;try{base=_lc2.apply(this,arguments)}catch(x){}
 var d=null;try{d=deep(q,sp)}catch(x){console.error('deep',x)}
 if(!d)return base;
 var isPlan=base&&base.c&&/^###\s*(🚫 خطة|🏗️ خطة|🗓️ جدول)/.test(base.c);
 var c=d+(isPlan?'\n\n---\n## 🧩 خطة جاهزة تناسب طلبك\n'+base.c:'');
 return Object.assign({},base||{},{sp:(base&&base.sp)||sp||'co',c:c,acts:(base&&base.acts)||[],f:(base&&base.f)||'تحب أتعمق في أي جزء؟'})};
var _rc0=window.__rc;window.__rc=function(){var r=_rc0&&_rc0();if(r){try{r.تفاصيل_العادات=window.__hstats()}catch(x){}}return r};
}catch(x){console.error('v16.1',x)}})();
