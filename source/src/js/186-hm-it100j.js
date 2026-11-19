
/* 100 ترجمة إيطالية (الدفعة 8) — مطابقة كاملة للنص (تعمل فقط لما اللغة إيطالي) */
(function(){try{const S={"“Never give in, never, never, never, in nothing, great or small.”":"“Non arrenderti mai, mai, mai, mai, in nulla, grande o piccolo.”","Perseverance makes the difference in hard moments.":"La perseveranza fa la differenza nei momenti difficili.","«If a man does not know to which port he is sailing, no wind is favorable.»":"«Se un uomo non sa a quale porto è diretto, nessun vento è favorevole.»","A recurring activity with in-depth tracking and analytics.":"Un'attività ricorrente con monitoraggio e analisi approfondita."};
const DG=/\d+/g;
const find=v=>{const k0=v.trim();if(!k0||k0.length>400)return null;let tr=S[k0];if(tr!=null)return v.replace(k0,()=>tr);const nums=k0.match(DG);if(!nums)return null;tr=S[k0.replace(DG,'#')];if(tr==null)return null;let i=0;return v.replace(k0,()=>tr.replace(/#/g,()=>nums[i++]||''))};
const _p=window.i18n||i18n;
window.i18n=i18n=function(){_p.apply(this,arguments);
try{if(typeof LGR!=='function'||LGR()!=='it')return;
const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
while(n=w.nextNode()){const p=n.parentNode;if(!p||/^(SCRIPT|STYLE|TEXTAREA)$/.test(p.tagName)||(p.closest&&p.closest('[data-nt]')))continue;const v=n.nodeValue;if(!/[A-Za-z]/.test(v))continue;const r=find(v);if(r!=null&&r!==v)n.nodeValue=r}
['placeholder','title','aria-label'].forEach(a=>document.querySelectorAll('['+a+']').forEach(el=>{const x=el.getAttribute(a);if(/[A-Za-z]/.test(x)){const r=find(x);if(r!=null&&r!==x)el.setAttribute(a,r)}}));
}catch(e){}};
const _t=window.tx;window.tx=function(s){let r=_t?_t(s):s;try{if(typeof LGR==='function'&&LGR()==='it'){const k=String(r).trim();if(Object.prototype.hasOwnProperty.call(S,k))return String(r).replace(k,S[k])}}catch(e){}return r};
try{if(LGR()==='it')i18n()}catch(e){}
}catch(e){console.error('hm-it100j',e)}})();
