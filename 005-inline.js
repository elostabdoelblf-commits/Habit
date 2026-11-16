/* ---- inline ---- */
let tmr;function toast(m,u){let t=$('#tt');if(!t){t=document.createElement('div');t.id='tt';document.body.appendChild(t)}t.style.display='flex';t.innerHTML='<span>'+e(m)+'</span>'+(u?'<button class="pri" id="ud">تراجع</button>':'');if(u)$('#ud').onclick=()=>{u();t.style.display='none'};clearTimeout(tmr);tmr=setTimeout(()=>t.style.display='none',7000);setTimeout(i18n,0)}
window.alert=m=>toast(m);
function delH(id){const i=S.habits.findIndex(x=>x.id===id);if(i<0)return;const h=S.habits.splice(i,1)[0];save();render();toast('تم حذف «'+h.name+'»',()=>{S.habits.splice(i,0,h);save();render()})}
function dtask(i){const d=date,t=tl().splice(i,1)[0];save();render();toast('تم حذف المهمة',()=>{S.days[d].tasks.splice(i,0,t);save();render()})}
