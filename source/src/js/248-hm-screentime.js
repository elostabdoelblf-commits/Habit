
/* الإعدادات > متقدم: وقت الشاشة — استخدام كل تطبيق + حد يومي/فترات قفل (التنفيذ في خدمة القفل الأصلية) */
(function(){try{
let CK=null;const NM={};
const nat=()=>{try{return !!(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform())}catch(e){return false}};
const pl=n=>{try{const C=window.Capacitor;return (C.Plugins&&C.Plugins[n])||C.registerPlugin(n)}catch(e){return null}};
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cfg=()=>{const c=(S.set&&S.set.st)||{};return{enabled:!!c.enabled,rules:Array.isArray(c.rules)?c.rules:[]}};
const put=c=>{S.set=S.set||{};S.set.st=c;try{save()}catch(e){}push(c)};
const push=c=>{try{pl('HmScreenTime').setRules({enabled:c.enabled,rules:c.rules.map(r=>({pkg:r.pkg,lim:r.lim||0,win:(r.win||[]).filter(w=>w.f>=0&&w.t>=0)}))})}catch(e){}};
const m2s=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
const s2m=v=>{const a=/^(\d{1,2}):(\d{2})$/.exec(v||'');return a?(+a[1])*60+(+a[2]):-1};
const fmt=m=>m>=60?Math.floor(m/60)+' س '+(m%60)+' د':m+' د';
const tag=r=>[r.lim>0?'حد '+fmt(r.lim):'',...(r.win||[]).filter(w=>w.f>=0&&w.t>=0).map(w=>'🔒 '+m2s(w.f)+'–'+m2s(w.t))].filter(Boolean).join(' · ')||'بدون قيود';
async function mount(){
  const root=document.getElementById('sdash');if(!root||document.getElementById('hm-st'))return;
  if(window.hmNativeMissing&&window.hmNativeMissing('HmScreenTime'))return;
  const body=root.children[1]||root,c=document.createElement('details');c.className='card';c.id='hm-st';c.open=!!(S.set&&S.set.stOpen);c.addEventListener('toggle',()=>{if(!!(S.set&&S.set.stOpen)!==c.open){S.set=S.set||{};S.set.stOpen=c.open;try{save()}catch(e){}}});
  const vp=document.getElementById('hm-vp');vp?vp.after(c):body.insertBefore(c,body.firstChild);
  c.innerHTML='<summary>⏱️ وقت الشاشة</summary>';
  if(!nat()){c.insertAdjacentHTML('beforeend','<div class="mut">متاح في تطبيق الأندرويد فقط.</div>');return}
  c.insertAdjacentHTML('beforeend','<div class="mut" style="margin:6px 0">شوف استخدامك النهاردة لكل تطبيق، وحدد حد يومي أو فترات قفل. لما التطبيق يتجاوز الحد أو يبقى في فترة القفل بيتقفل تمامًا (من غير تجاوز).</div><div id="st-s" class="mut"></div><div id="st-b" class="row" style="gap:6px;flex-wrap:wrap;margin:6px 0"></div><label class="r"><input type="checkbox" id="st-en"><span>تفعيل حدود الوقت</span></label><div id="st-l"></div><div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px"><select id="st-add" style="max-width:100%"><option value="">＋ إضافة تطبيق آخر…</option></select></div>');
  const q=id=>c.querySelector('#'+id),st=q('st-s'),bt=q('st-b'),L=q('st-l');
  let perm=CK?CK.perm:false,acc=CK?CK.acc:false,apps=CK?CK.apps.slice():[],names=NM;
  const en=q('st-en');en.checked=cfg().enabled;en.onchange=()=>{const x=cfg();x.enabled=en.checked;put(x)};
  function row(p,label,min){
    const x=cfg(),r=x.rules.find(z=>z.pkg===p),d=document.createElement('div');d.className='st-r';
    const lim=r?r.lim||0:0,pc=lim>0?Math.min(100,Math.round(min*100/lim)):0;
    d.innerHTML='<div class="st-h"><b>'+E(label)+'</b><span class="st-tag">'+(min!=null?fmt(min)+' النهاردة':'')+'</span><button class="st-e">⏱ تحديد</button></div>'+(lim>0?'<div class="st-bar"><i style="width:'+pc+'%"></i></div>':'')+(r?'<div class="st-tag" style="margin-top:4px">'+E(tag(r))+'</div>':'');
    const ed=document.createElement('div');ed.className='st-ed';ed.style.display='none';
    const w=(r&&r.win)||[],w1=w[0]||{f:-1,t:-1},w2=w[1]||{f:-1,t:-1},tv=v=>v>=0?m2s(v):'';
    ed.innerHTML='<label>الحد اليومي (دقيقة، 0 = بدون): <input type="number" min="0" max="1440" class="a" value="'+lim+'"></label><label>قفل من <input type="time" class="b" value="'+tv(w1.f)+'"> إلى <input type="time" class="c" value="'+tv(w1.t)+'"></label><label>قفل من <input type="time" class="d" value="'+tv(w2.f)+'"> إلى <input type="time" class="e" value="'+tv(w2.t)+'"></label><div class="row" style="gap:6px"><button class="pri st-sv">حفظ</button><button class="st-rm">إزالة القيود</button></div>';
    d.querySelector('.st-e').onclick=()=>{ed.style.display=ed.style.display==='none'?'grid':'none'};
    ed.querySelector('.st-sv').onclick=()=>{const y=cfg(),v=n=>ed.querySelector('.'+n).value,li=Math.max(0,Math.min(1440,parseInt(v('a'),10)||0)),win=[{f:s2m(v('b')),t:s2m(v('c'))},{f:s2m(v('d')),t:s2m(v('e'))}].filter(z=>z.f>=0&&z.t>=0&&z.f!==z.t);y.rules=y.rules.filter(z=>z.pkg!==p);if(li>0||win.length)y.rules.push({pkg:p,label:label,lim:li,win:win});if(y.rules.length)y.enabled=true;put(y);en.checked=y.enabled;draw()};
    ed.querySelector('.st-rm').onclick=()=>{const y=cfg();y.rules=y.rules.filter(z=>z.pkg!==p);put(y);draw()};
    d.appendChild(ed);return d}
  function draw(){
    L.innerHTML='';const seen={},x=cfg();
    apps.forEach(a=>{seen[a.pkg]=1;L.appendChild(row(a.pkg,a.label,a.min))});
    x.rules.filter(r=>!seen[r.pkg]).forEach(r=>L.appendChild(row(r.pkg,r.label||names[r.pkg]||r.pkg,0)));
    if(!L.children.length)L.innerHTML='<div class="mut">'+(perm?'لا يوجد استخدام مسجّل لحد دلوقتي.':'فعّل صلاحية الوصول لإحصائيات الاستخدام عشان تشوف الأرقام.')+'</div>'}
  function status(){
    st.innerHTML=(perm?'✅':'⚠️')+' الوصول لإحصائيات الاستخدام: '+(perm?'مفعّل':'غير مفعّل')+'<br>'+(acc?'✅':'⚠️')+' خدمة القفل: '+(acc?'مفعّلة':'غير مفعّلة (لازم تتفعّل عشان التطبيق يتقفل)');
    bt.innerHTML='';
    if(!perm){const b=document.createElement('button');b.textContent='السماح بإحصائيات الاستخدام';b.onclick=()=>{const go=()=>{try{pl('HmScreenTime').openSettings()}catch(e){}};window.hmGate?window.hmGate('use',go):go()};bt.appendChild(b)}
    if(!acc){const b=document.createElement('button');b.textContent='تفعيل خدمة القفل';b.onclick=()=>{const go=()=>{try{pl('HabitBlock').openAccessibility()}catch(e){}};window.hmGate?window.hmGate('blk',go):go()};bt.appendChild(b)}
    const r=document.createElement('button');r.textContent='🔄 تحديث';r.onclick=load;bt.appendChild(r)}
  async function load(){
    const y0=window.scrollY,prev=JSON.stringify(CK);
    try{const s=await pl('HmScreenTime').usage();perm=!!(s&&s.granted);apps=(s&&s.apps)||[]}catch(e){perm=false;apps=[]}
    try{const a=await pl('HabitBlock').status();acc=!!(a&&a.accessibility)}catch(e){acc=false}
    CK={perm:perm,acc:acc,apps:apps.slice()};
    if(prev&&JSON.stringify(CK)===prev){push(cfg());return}
    status();draw();push(cfg());
    try{if(Math.abs(window.scrollY-y0)>2)window.scrollTo(0,y0)}catch(e){}}
  const sel=q('st-add');
  sel.onfocus=async function(){if(sel.dataset.l)return;sel.dataset.l=1;try{const r=await pl('HabitBlock').getApps();(r.apps||[]).forEach(a=>{names[a.pkg]=a.label;const o=document.createElement('option');o.value=a.pkg;o.textContent=a.label;sel.appendChild(o)})}catch(e){}};
  sel.onchange=()=>{const p=sel.value;if(!p)return;const y=cfg();if(!y.rules.some(z=>z.pkg===p)&&!apps.some(z=>z.pkg===p))apps.push({pkg:p,label:names[p]||p,min:0});sel.value='';draw();const r=[...L.querySelectorAll('.st-r')].pop();if(r){r.querySelector('.st-e').click();r.scrollIntoView({block:'center'})}};
  if(CK){status();draw()}
  load()}
const _r=render;render=function(){const y=window.scrollY;_r.apply(this,arguments);try{if(tab==='set'&&window.__setSec==='adv'){mount();if(y>0&&Math.abs(window.scrollY-y)>2)window.scrollTo(0,y)}}catch(x){console.error('hm-screentime',x)}};
}catch(e){console.error('hm-screentime',e)}})();
