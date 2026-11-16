/* ---- inline ---- */
(function(){
const t=(a,b)=>LG()==='en'?b:a;
const pend=d=>S.habits.filter(h=>{const v=ver(h,d),f=v.freq||{},l=lg(d,h.id)||{};return !h.ar&&d>=h.created&&inWin(v,d)&&f.t!=='week'&&f.t!=='month'&&(f.t!=='days'||(f.days||[]).includes(wIdx(d)))&&!(l.l>0)&&l.l!==-1&&!(typeof excl==='function'&&excl(h,d))});
const rows=(h,d0,n)=>{const o=[];for(let i=1;i<=n;i++){const d=addD(d0,-i),s=st(h,d);if(s!==null)o.push({d,s,i})}return o};
function prob(h,d0){const r=rows(h,d0,56);if(r.length<5)return null;let w=0,u=0;r.forEach(x=>{const k=Math.pow(.97,x.i);w+=k;u+=k*x.s});let p=(u+1)/(w+2);
const wd=r.filter(x=>wIdx(x.d)===wIdx(d0));if(wd.length>=3)p=.6*p+.4*((wd.reduce((a,x)=>a+x.s,0)+1)/(wd.length+2));
const sl=+((S.days[d0]||{}).sleep);if(sl>0){const g=[[],[]];r.forEach(x=>{const z=+((S.days[x.d]||{}).sleep);if(z>0)g[z<6?0:1].push(x.s)});const m=g[sl<6?0:1];if(m.length>=4)p=.6*p+.4*m.reduce((a,b)=>a+b,0)/m.length}
return Math.max(.02,Math.min(.98,p))}
function strength(h){if(window.HM&&window.HM.sU)return window.HM.sU(h);let s=0,d=h.created>addD(T,-400)?h.created:addD(T,-400);for(;d<T;d=addD(d,1)){const v=st(h,d);if(v!==null)s=s*.94+.06*v}return Math.round(s*100)}
const lab=s=>s<25?t('ضعيفة','Weak'):s<50?t('تتكوّن','Forming'):s<75?t('قوية','Strong'):t('راسخة','Solid');
})();
