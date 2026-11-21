
(function(){try{if(!window.__sa||!window.__ai)return;const A=window.__ai,PL={gemini:'Gemini',groq:'Groq',openrouter:'OpenRouter',openai:'OpenAI',anthropic:'Anthropic'};
const stx=x=>{const h=A.hth()[x.id]||{},c=A.cool(x);return x.off?'⚪ متوقف':h.bad?'🔴 مفتاح مرفوض':c?'⏳ تبريد '+Math.ceil((c.until-Date.now())/1000)+'ث':h.ok?'🟢 يعمل':'⚪ لم يُختبر'};
window.aiOn=()=>{try{return A.ents().some(x=>!x.off)}catch(x){return false}};
window.aiRot=()=>{const c=A.cfg();return `<div class="card" style="border-top:4px solid var(--a2)"><h3>🧠 المدرب</h3>
<div class="row" style="margin-top:4px"><label class="row" style="gap:6px"><input type="checkbox" style="width:auto" ${c.ca?'checked':''} data-hm-change="hmArSc('ca',this.checked)"> تخزين الإجابات المتكررة (Cache)</label></div>
<div class="row" style="margin-top:6px"><button data-hm-click="__ai.clearCache();arR('تم مسح الكاش')">مسح الكاش</button></div>
<label style="margin-top:10px">🧠 تعليمات الخبير (تُرسل لكل النماذج مع كل طلب)</label><textarea id="arPP" style="min-height:84px">${e(A.pp())}</textarea><div class="row" style="margin-top:6px"><button data-hm-click="arPS()">حفظ التعليمات</button><button data-hm-click="arPR()">الافتراضية</button></div></div>`};
window.arR=m=>{toast(m);render()};window.arPS=()=>{A.setPP($('#arPP').value);A.clearCache();arR('✅ تم حفظ التعليمات')};window.arPR=()=>{A.setPP('');A.clearCache();arR('تمت استعادة الافتراضية')};window.arA=()=>{const n=A.add($('#arK').value,$('#arP').value,$('#arM').value);arR(n?'✅ أُضيف '+n+' مفتاح':'لا مفاتيح جديدة صالحة')};
window.arD=id=>{A.del(id);arR('تم الحذف')};window.arG=id=>{A.tog(id);render()};window.arS=(k,v)=>A.set(k,v);
window.arT=async id=>{const r=$('#arr');r.textContent='⏳ جارٍ الاختبار…';try{r.textContent='✅ يعمل: '+await A.test(id)}catch(x){r.textContent='❌ '+(x.message||x.code)}setTimeout(()=>{const y=document.querySelectorAll('#v .card');},0)};
const _r=render;render=function(){_r.apply(this,arguments);try{if(tab==='set'){const o=$('#ak');if(o){const cd=o.closest('.card');cd.insertAdjacentHTML('beforebegin',aiRot());cd.remove()}}}catch(x){}};
if(tab==='set')render();
}catch(x){console.error('ai ui',x)}})();
