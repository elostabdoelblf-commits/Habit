
/* بطاقة الحساب في الإعدادات: الصورة + الاسم + الإيميل + تبديل الحساب / تسجيل الخروج */
(function(){try{
const st=document.createElement('style');
st.textContent='#hmAcc{display:flex;flex-direction:column;gap:12px;padding:16px;margin:0 0 14px;border:1px solid #8884;border-radius:18px;background:var(--card,#8881);color:inherit}#hmAcc .ha-top{display:flex;align-items:center;gap:14px}#hmAcc .ha-av{width:64px;height:64px;border-radius:50%;flex:none;display:flex;align-items:center;justify-content:center;font-size:1.7rem;font-weight:800;background:linear-gradient(135deg,#1f8a8a,#3f51b5);color:#fff;overflow:hidden}#hmAcc .ha-av img{width:100%;height:100%;object-fit:cover}#hmAcc .ha-in{min-width:0;flex:1}#hmAcc .ha-n{font-weight:800;font-size:1.1rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#hmAcc .ha-e{opacity:.75;font-size:.85rem;direction:ltr;text-align:start;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#hmAcc .ha-t{display:inline-block;margin-top:4px;padding:2px 10px;border-radius:999px;font-size:.75rem;background:#ffffff1a;border:1px solid #ffffff2a}#hmAcc .ha-b{display:flex;gap:8px;flex-wrap:wrap}#hmAcc .ha-b button{flex:1;min-width:130px;padding:12px;border-radius:14px;border:1px solid #8886;background:transparent;color:inherit;font:inherit;font-weight:700}#hmAcc .ha-b .out{border-color:#ff6b6b88;color:var(--hm-bad-ink,#ff8a80)}#hmAcc .ha-m{opacity:.6;font-size:.78rem;line-height:1.6}';
document.head.appendChild(st);
const E=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const GU=()=>{try{return JSON.parse(localStorage.getItem('hm_user')||'null')}catch(x){return null}};
function mk(u){
 const tp={guest:'حساب ضيف',google:'Google',facebook:'Facebook'}[u.t]||u.t||'';
 const d=document.createElement('div');d.id='hmAcc';
 d.innerHTML='<div class="ha-top"><div class="ha-av">'+(u.p?'<img src="'+E(u.p)+'" alt="" referrerpolicy="no-referrer">':E((u.n||'?').trim().charAt(0).toUpperCase()))+'</div><div class="ha-in"><div class="ha-n">'+E(u.n||'مستخدم')+'</div>'+(u.e?'<div class="ha-e">'+E(u.e)+'</div>':'')+'<span class="ha-t">'+E(tp)+'</span></div></div>'
 +'<div class="ha-b"><button type="button" class="sw">'+(u.t==='guest'?'🔑 تسجيل الدخول بحساب':'🔄 تبديل الحساب')+'</button><button type="button" class="out">🚪 تسجيل الخروج</button></div>'
 +'<div class="ha-m">تسجيل الخروج أو تبديل الحساب لا يمسح بياناتك من هذا الجهاز.</div>';
 d.querySelector('.sw').onclick=()=>{if(window.hmOut)window.hmOut()};
 d.querySelector('.out').onclick=()=>{if(confirm('هل تريد تسجيل الخروج؟\nبياناتك ستبقى على هذا الجهاز.')&&window.hmOut)window.hmOut()};
 return d}
function inject(){
 if(typeof tab==='undefined'||tab!=='set')return;
 const root=document.getElementById('sdash');if(!root||document.getElementById('hmAcc'))return;
 const u=GU();if(!u)return;
 const head=root.children[0],body=root.children[1];if(!head||!body)return;
 if(window.__setSec==='acc')body.insertBefore(mk(u),body.firstChild);
 else if(!window.__setSec){const h=head.querySelector('h2');if(h)h.after(mk(u))}
}
const _ra=render;
render=function(){const r=_ra.apply(this,arguments);try{inject()}catch(x){console.error('account card',x)}return r};
window.render=render;
if(typeof tab!=='undefined'&&tab==='set')render();
}catch(x){console.error('account card init',x)}})();
