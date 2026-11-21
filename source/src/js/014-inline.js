
RS.push('أخرى');SUG['أخرى']='اكتب السبب الحقيقي لنتعلّم منه';F.push(['pts','النقاط (أهمية العادة، مثلًا 10)']);S.chat=S.chat||[];
const QT=[['رحلة الألف ميل تبدأ بخطوة واحدة.','لاو تزو'],['لا يهم كم تمشي ببطء، المهم ألا تتوقف.','كونفوشيوس'],['كرهت كل دقيقة من التدريب، لكنني قلت: لا تستسلم، تألّم الآن وعِش بقية حياتك بطلًا.','محمد علي كلاي'],['العبقرية واحد بالمئة إلهام وتسعة وتسعون بالمئة عرق.','توماس إديسون'],['لا توجد رياح مواتية لمن لا يعرف إلى أين يتجه.','سينيكا'],['فشلت مرارًا في حياتي، ولهذا نجحت.','مايكل جوردان'],['النجاح ليس صدفة، إنه عمل شاق ومثابرة وتعلّم وتضحية.','بيليه'],['الانضباط هو الجسر بين الأهداف والإنجاز.','جيم رون'],['أحبّ الأعمال إلى الله أدومها وإن قلّ.','النبي محمد ﷺ'],['نحن ما نفعله باستمرار، فالتميّز ليس فعلًا بل عادة.','ول ديورانت'],['لا أخشى من تدرّب على ألف ركلة مرة، بل من تدرّب على ركلة واحدة ألف مرة.','بروس لي (تُنسب إليه)'],['الموهبة تكسب المباريات، أما العمل الجماعي والذكاء فيكسبان البطولات.','مايكل جوردان']];
const FA=[0,.5,1,1.25],hp=h=>+h.pts>0?Math.min(10,+h.pts):10;
function pts(ds){let a=0,b=0;S.habits.forEach(h=>ds.forEach(d=>{if(st(h,d)===null)return;b+=hp(h);const l=lg(d,h.id);if(l&&l.l)a+=hp(h)*FA[l.l]}));ds.forEach(d=>((S.days[d]||{}).tasks||[]).forEach(t=>{const tp=Math.min(10,Math.max(0,Number(t.p)||0));b+=tp;if(t.d)a+=tp}));return[Math.round(a),Math.round(b)]}
const tl=()=>{const z=S.days[date]=S.days[date]||{};return z.tasks=z.tasks||[]};
function ta(){const t=$('#t_n').value.trim();if(!t)return;tl().push({t,p:Math.min(10,Math.max(0,+$('#t_p').value||0)),d:0});save();render()}
const tg=i=>{tl()[i].d^=1;snd(tl()[i].d?1:0);save();render()},td=i=>{tl().splice(i,1);save();render()};
function tasksHTML(){const ts=(S.days[date]||{}).tasks||[];return `<div class="card"><div class="row sp"><h3>المهام</h3><span class="tag">${ts.filter(x=>x.d).length}/${ts.length}</span></div>`+ts.map((x,i)=>`<div class="row" style="margin-top:6px;flex-wrap:nowrap"><input type="checkbox" style="width:22px;height:22px;flex:none" ${x.d?'checked':''} data-hm-change="tg(${i})"><span style="flex:1;${x.d?'text-decoration:line-through;opacity:.6':''}">${e(x.t)}</span><span class="tag">${x.p} نقطة</span><button class="dn" data-hm-click="td(${i})">×</button></div>`).join('')+`<div class="row" style="margin-top:8px;flex-wrap:nowrap"><input id="t_n" placeholder="مهمة جديدة"><input id="t_p" type="number" min="0" max="10" value="10" style="width:78px" aria-label="النقاط"><button class="pri" data-hm-click="ta()">إضافة</button></div></div>`}
const oldToday=vToday;
function vTodayN(){const q=QT[Math.floor(new Date(date+'T12:00')/864e5)%QT.length],pp=pts([date]);
const hero=`<div class="hero"><div style="font-size:.85rem;opacity:.85">${e(S.identity)||'حدّد هويتك من تبويب العادات'}</div><div style="font-size:1.08rem;font-weight:700;line-height:1.7;margin:6px 0">«${q[0]}»</div><div style="opacity:.85;font-size:.85rem">— ${q[1]}</div><div class="row sp" style="margin-top:10px"><b>${pp[0]} / ${pp[1]} نقطة اليوم</b></div><div class="bar"><i style="width:${pp[1]?Math.min(100,100*pp[0]/pp[1]):0}%"></i></div></div>`;
return hero+oldToday().replace(/<div class="card"><h3>أهم 3 مهام<\/h3>[\s\S]*?<\/div>(?=<h2>العادات)/,tasksHTML()).replace('<h2>العادات</h2>','<div class="row sp"><h2>العادات</h2><button data-hm-click="hmEd(\'new\');hmGo(\'habits\')">+ عادة</button></div>')+`<div class="card sec-ai"><button class="pri" data-hm-click="aiDay()">حلّل يومي بالذكاء الاصطناعي</button><div id="aiD" class="ai"></div></div>`}
let per='week',anc=T;const PL={week:'أسبوعي',month:'شهري',quarter:'ربع سنوي',year:'سنوي'};
function pr(){const d=new Date(anc+'T12:00'),y=d.getFullYear(),m=d.getMonth(),MN=x=>new Date(y,x,1).toLocaleDateString((LOC[LGR()]||'ar-EG'),{month:'long'});
if(per==='week'){const s=wStart(anc),ds=rng(s,7);return{ds,k:'w'+s,l:fd(s)+' ← '+fd(ds[6]),bk:ds.map(x=>[DAYS[wIdx(x)],[x]])}}
let a,b,l;if(per==='month'){a=new Date(y,m,1);b=new Date(y,m+1,0);l=MN(m)+' '+y}else if(per==='quarter'){const q=Math.floor(m/3);a=new Date(y,q*3,1);b=new Date(y,q*3+3,0);l='الربع '+(q+1)+' · '+y}else{a=new Date(y,0,1);b=new Date(y,11,31);l=''+y}
const s=iso(a),ds=rng(s,Math.round((b-a)/864e5)+1);let bk=[];
if(per==='month')for(let i=0;i<ds.length;i+=7)bk.push(['أسبوع '+(i/7+1),ds.slice(i,i+7)]);
else{const g={};ds.forEach(x=>(g[x.slice(5,7)]=g[x.slice(5,7)]||[]).push(x));bk=Object.entries(g).map(([k,v])=>[MN(+k-1),v])}
return{ds,k:per+s,l,bk}}
function mv(n){if(per==='week')anc=addD(anc,7*n);else{const d=new Date(anc+'T12:00');d.setDate(1);d.setMonth(d.getMonth()+n*{month:1,quarter:3,year:12}[per]);anc=iso(d)}render()}
function bp(ds){let a=0,b=0;S.habits.forEach(h=>ds.forEach(d=>{const s=st(h,d);if(s!==null){b++;a+=s}}));return b?Math.round(100*a/b):null}
function vAn(){const P=pr(),hh=H();
let h=`<div class="seg">${Object.entries(PL).map(([k,v])=>`<button class="${per===k?'on':''}" data-hm-click="hmPer('${k}');hmAncT();render()">${v}</button>`).join('')}</div><div class="row sp" style="margin-top:8px"><button data-hm-click="mv(-1)">السابق</button><h3>${P.l}</h3><button data-hm-click="mv(1)">التالي</button></div>`;
const r=hh.map(b=>({b,s:hs(b,P.ds)})).filter(x=>x.s);
if(!r.length)return h+`<div class="card mut" style="margin-top:10px">لا توجد بيانات لهذه الفترة بعد.</div>`+`<div class="card"><button class="pri" data-hm-click="aiPer()">حلّل ${PL[per]} بالذكاء الاصطناعي مع التوصيات</button><div id="aiP" class="ai"></div></div><h2>المراجعة</h2><div class="card">${rev(P.k,['ماذا حدث؟','ماذا نجح؟','ماذا فشل ولماذا؟','ما النمط؟','ماذا نغير؟','ماذا نختبر؟'])}</div>`;
const m=f=>r.reduce((s,x)=>s+f(x.s),0)/r.length,p=x=>Math.round(x)+'%',pp=pts(P.ds);
const ws=r.reduce((s,x)=>s+PW[x.b.prio],0),idn=r.reduce((s,x)=>s+PW[x.b.prio]*x.s.rate,0)/ws;
const best=r.reduce((a,b)=>b.s.rate>a.s.rate?b:a),worst=r.reduce((a,b)=>b.s.rate<a.s.rate?b:a);
h+=`<div class="g2" style="margin-top:10px">${tile('النقاط',pp[0]+' / '+pp[1])}${tile('إجمالي الإنجاز',p(m(x=>x.rate)*100))}${tile('الاتساق',p(m(x=>x.cons)*100))}${tile('جودة التنفيذ',m(x=>x.q).toFixed(1)+'/10')}${tile('متوسط الطاقة',m(x=>x.en).toFixed(1)+'/10')}${tile('العودة بعد التعثر',p(m(x=>x.r)*100))}${tile('درجة الهوية',(window.HM&&HM.idAll()!=null)?HM.idAll()+'/100':p(idn*100))}${tile('أطول سلسلة',Math.max(...r.map(x=>streak(x.b)))+' يوم')}${tile('أقوى عادة',e(best.b.name)+' '+p(best.s.rate*100))}${tile('أضعف عادة',e(worst.b.name)+' '+p(worst.s.rate*100))}</div>`;
h+=`<div class="card"><h3>الالتزام عبر الفترة (%)</h3><div class="chart">${P.bk.map(([l,ds])=>{const v=bp(ds);return `<div class="bc"><span>${v==null?'—':v}</span><i style="height:${v||0}%"></i><small>${l}</small></div>`}).join('')}</div></div>`;
h+=`<h2>درجة كل عادة (0–100)</h2>`+r.map(x=>`<div class="card p${x.b.prio}"><div class="row sp"><h3>${e(x.b.name)}</h3><b>${x.s.score}</b></div><div class="bar"><i style="width:${x.s.score}%"></i></div><div class="mut">نُفذت ${x.s.done}/${x.s.n} · سلسلة ${streak(x.b)} · عودة ${Math.round(x.s.r*100)}%</div></div>`).join('');
h+=goalsHTML(P)+`<h2>التشخيص السريع</h2>`+insHTML(insights());
h+=`<div class="card"><button class="pri" data-hm-click="aiPer()">حلّل ${PL[per]} بالذكاء الاصطناعي مع التوصيات</button><div id="aiP" class="ai"></div></div><h2>المراجعة</h2><div class="card">${rev(P.k,['ماذا حدث؟','ماذا نجح؟','ماذا فشل ولماذا؟','ما النمط؟','ماذا نغير؟','ماذا نختبر؟'])}</div>`;
return h}
const md=t=>{let src=String(t||'');
/* Remove code blocks, code-like payloads and transport/debug artefacts without deleting meaningful statistics. */
src=src.replace(/```[\s\S]*?(?:```|$)/g,'').replace(/~~~[\s\S]*?(?:~~~|$)/g,'');
src=src.replace(/\[?(?:turn\d+(?:search|news|reddit|file|image|business|product)\d+|ref_[A-Za-z0-9_-]{8,}|chatcmpl-[A-Za-z0-9_-]{8,})\]?/gi,'');
src=src.replace(/\b[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}\b/gi,'');
src=src.replace(/\b(?:0x[0-9a-f]+|[A-Za-z0-9_-]{20,})\b/g,'');
src=src.replace(/(?:^|\n)\s*(?:id|ref|token|trace|request_id|finish_reason|usage)\s*[:=].*$/gim,'');
src=src.replace(/(?:^|\n)\s*(?:[0-9a-f]{16,}|\d{9,})\s*(?=\n|$)/gim,'');
src=src.replace(/\\u[0-9a-f]{4}|\\x[0-9a-f]{2}/gi,'');
src=src.replace(/\b(?:undefined|null|NaN)\b/g,'');
src=src.replace(/\s+([،؛,.!?])/g,'$1');
const esc0=e(src).replace(/&lt;br\s*\/?&gt;/gi,'\n'),lines=esc0.split(/\r?\n/);let out='',ul=false,ol=false,para=[];
const codeLine=x=>{const z=x.trim();if(!z)return false;
 if(/^(?:\{\s*["'`]?[\w-]+["'`]?:|\}\s*[,;]?\s*$|\[\s*\{|\]\s*[,;]?\s*$)/.test(z))return true;
 if(/^(?:const|let|var|function|async function|return\b|import\b|export\b|class\s+|console\.|document\.|window\.|fetch\(|await\s|try\s*\{|catch\s*\(|<\/?(?:script|style|html|body|div|span)\b)/i.test(z))return true;
 if(/^(?:Traceback \(|\s*at [\w.$]+\s*\(|SyntaxError:|TypeError:|ReferenceError:|RangeError:|Error:|HTTP\s+\d{3}\b)/.test(z))return true;
 if(/^[\w$.[\]"'-]+\s*:\s*(?:\{|\[|"|\d|true\b|false\b|null\b)/.test(z)&&/[{},;]/.test(z))return true;
 if(/^[{}\[\](),;:=<>/\\|]+$/.test(z))return true;
 if(/[{};]{2,}/.test(z)&&/[=()]/.test(z))return true;
 if(/^(?:"?(?:reply|actions|followup|memory|role|content|model|choices|finish_reason|usage)"?)\s*:/i.test(z))return true;
 return false};
const close=()=>{if(ul){out+='</ul>';ul=false}if(ol){out+='</ol>';ol=false}},flush=()=>{if(para.length){close();out+='<p>'+para.join('<br>')+'</p>';para=[]}};
for(const raw of lines){const x=raw.trim();if(!x){flush();close();continue}if(codeLine(x)){flush();close();continue}let m;
if((m=x.match(/^#{1,2}\s+(.+)$/))){flush();close();out+='<h3>'+m[1]+'</h3>';continue}
if((m=x.match(/^#{3,6}\s+(.+)$/))){flush();close();out+='<h4>'+m[1]+'</h4>';continue}
if(/^[-*_]{3,}$/.test(x)){flush();close();out+='<hr>';continue}
if((m=x.match(/^>\s?(.*)$/))){flush();close();out+='<blockquote>'+m[1]+'</blockquote>';continue}
if((m=x.match(/^[-•*]\s+(.+)$/))){flush();if(ol){out+='</ol>';ol=false}if(!ul){out+='<ul>';ul=true}out+='<li>'+m[1]+'</li>';continue}
if((m=x.match(/^\d+[.)]\s+(.+)$/))){flush();if(ul){out+='</ul>';ul=false}if(!ol){out+='<ol>';ol=true}out+='<li>'+m[1]+'</li>';continue}
close();para.push(x)}flush();close();return out.replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/(?<!\*)\*([^*\n]+)\*(?!\*)/g,'<em>$1</em>').replace(/`([^`]+)`/g,'$1').replace(/\s{2,}/g,' ')};
function ctx(ds){ds=ds.filter(d=>d<=TE());const rs={};S.habits.forEach(h=>ds.forEach(d=>{const l=lg(d,h.id);if(l&&l.l===0&&l.r){const k=h.name+': '+(l.r==='أخرى'?l.ro||l.r:l.r);rs[k]=(rs[k]||0)+1}}));
return JSON.stringify({اليوم:T,الفترة:[ds[0],ds[ds.length-1]],الهوية:S.identity,النقاط:pts(ds),أسباب_الفشل:rs,أسباب_النجاح:(()=>{const o={};S.habits.forEach(h=>ds.forEach(d=>{const l=lg(d,h.id);if(l&&l.l>0&&l.sr){const k=h.name+': '+(l.sr==='أخرى'?l.sro||l.sr:l.sr);o[k]=(o[k]||0)+1}}));return o})(),عادات:S.habits.map(h=>{const s=hs(h,ds);return{اسم:h.name,أولوية:PR[h.prio],نقاط:hp(h),لماذا:h.why,نوع:h.kind,تكرار:JSON.stringify(h.freq),أهداف:[h.gw,h.gm,h.gq,h.gy].join("/"),وصف:h.desc,محفز:[h.when,h.where,h.what].join('/'),أدنى:h.min,طبيعي:h.std,مثالي:h.max,احتكاك:h.fric,بيئة:h.env,اعتماد:(hb(h.dep)||{}).name,نتيجة:s&&{التزام:Math.round(s.rate*100),درجة:s.score,نُفذ:s.done,من:s.n,جودة:+s.q.toFixed(1),سلسلة:streak(h)}}}),تفاصيل:ds.slice(-31).map(d=>{const z=S.days[d]||{};return{d,نوم:z.sleep,طاقة:z.energy,تركيز:z.focus,مزاج:z.mood,تقييم_اليوم:z.rate,مهام:(z.tasks||[]).map(t=>t.t+(t.d?'✓':'✗')+t.p),عادات:S.habits.map(h=>h.name+':'+(lg(d,h.id)?lg(d,h.id).l:'-')).join(' ')}})})}
const SYS='أنت أكبر خبير في علم العادات وتصميم السلوك (Atomic Habits، نموذج فوج B=MAP، نوايا التنفيذ، نظرية تقرير المصير). حلّل بيانات المستخدم بدقة وبالعربية المصرية المبسطة والمنظمة. لا تخترع بيانات؛ لو البيانات قليلة قل ذلك صراحة. التنسيق: عناوين ## ثم نقاط قصيرة تبدأ بـ - . الأقسام بالترتيب: ## الخلاصة ## نقاط القوة ## المشاكل وأسبابها ## ماذا أضيف ## ماذا أعدّل ## ماذا أخفّف أو أحذف ## خطة الفترة القادمة (خطوات محددة) ## تجربة مقترحة. كن محددًا وعمليًا واذكر أسماء العادات واربط التوصيات بالنقاط والأولويات.';
const SYSC='أنت مدرب شخصي أعلى خبير في العادات والسلوك والانضباط. ردّ بالعربية المصرية المبسطة، مباشرًا وعمليًا ومختصرًا، ومبنيًا على بيانات المستخدم المرفقة. لا تخترع بيانات. اقترح خطوات صغيرة قابلة للتنفيذ، وسؤالًا واحدًا فقط عند الحاجة.';
async function ai(sys,u,box){box.innerHTML='<div class="mut">جارٍ التحليل…</div>';try{const sm=await claude.use('sample');if(!sm){const t0=LC(u);box.innerHTML=md(t0);return t0}
const r=await sm([{role:'user',content:sys+'\n\n'+u+(LG()!=='ar'?'\n\nاكتب الرد كاملًا باللغة: '+(window.LNX&&LNX[LGR()]||LN[LG()]):'')}],{onText:x=>{box.innerHTML=md(x.text)},cache:false});box.innerHTML=md(r.text);return r.text}catch(x){const t1=LC(u);box.innerHTML=md(t1);return t1}}
const aiDay=()=>ai(SYS,'نوع التحليل: يومي ليوم '+date+' مع مقارنته بآخر 7 أيام. البيانات: '+ctx(rng(addD(date,-6),7)),$('#aiD'));
const aiPer=()=>{const P=pr();return ai(SYS,'نوع التحليل: '+PL[per]+' للفترة '+P.l+'. البيانات: '+ctx(P.ds),$('#aiP'))};
function vCoach(){return `<h2>مدرب العادات الذكي</h2><div class="mut">اسأل عن أي عادة أو مشكلة أو خطة. يرى بياناتك آخر 30 يومًا.</div><div class="row" style="margin:8px 0">${['ليه بتعثر؟','إيه أضيف وإيه أعدّل؟','اعمل لي خطة الأسبوع الجاي','ازاي أبني عادة جديدة؟'].map(q=>`<button class="tag" data-hm-click="ask('${q}')">${q}</button>`).join('')}</div><div id="cl">${S.chat.map(m=>`<div class="msg ${m.r}">${m.r==='u'?e(m.c):md(m.c)}</div>`).join('')}</div><textarea id="cq" placeholder="اكتب سؤالك…"></textarea><div class="row" style="margin-top:6px"><button class="pri" data-hm-click="ask()">إرسال</button><button data-hm-click="hmChatClear();save();render()">مسح المحادثة</button></div>`}
async function ask(q){q=q||$('#cq').value.trim();if(!q)return;S.chat.push({r:'u',c:q});render();const box=document.createElement('div');box.className='msg a';$('#cl').appendChild(box);const hist=prev.map(m=>(m.r==='u'?'المستخدم: ':'المدرب: ')+String(m.c).slice(0,500)).join('\n');
const t=await ai(SYSC,'بيانات المستخدم (آخر 30 يومًا): '+ctx(rng(addD(T,-29),30))+'\nالمحادثة السابقة:\n'+hist+'\nسؤال المستخدم الحالي: '+q,box);if(t){S.chat.push({r:'a',c:t});S.chat=S.chat.slice(-30);save()}}
function render(){$('#v').innerHTML={today:vTodayN,week:vAn,habits:vHabits,exps:vExps,coach:vCoach}[tab]();document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.t===tab))}
