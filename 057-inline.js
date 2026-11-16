/* ---- inline ---- */
(function(){
const cl=v=>+v>10?10:v;
window.__cp=function(){let ch=0;try{(S.habits||[]).forEach(h=>{if(+h.pts>10){h.pts=10;ch++}(h.vs||h.v||[]).forEach&&(h.vs||h.v||[]).forEach(x=>{if(x&&+x.pts>10){x.pts=10;ch++}})});
Object.keys(S.days||{}).forEach(d=>{((S.days[d]||{}).tasks||[]).forEach(t=>{if(+t.p>10){t.p=10;ch++}})})}catch(x){}return ch};
document.addEventListener('input',ev=>{const t=ev.target;if(t&&/^(f_pts|qe_pts|pr_p|pt_p|t_p|et_p)$/.test(t.id)&&+t.value>10)t.value=10},true);
try{if(__cp())save()}catch(x){}
})();
