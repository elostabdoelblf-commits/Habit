
/* 100 ترجمة إيطالية (الدفعة 8) — مطابقة كاملة للنص (تعمل فقط لما اللغة إيطالي) */
(function(){try{const S={"“Never give in, never, never, never, in nothing, great or small.”":"“Nunca te rindas, nunca, nunca, nunca, en nada, grande o pequeño.”","Perseverance makes the difference in hard moments.":"La perseverancia marca la diferencia en los momentos difíciles.","«If a man does not know to which port he is sailing, no wind is favorable.»":"«Si un hombre no sabe a qué puerto se dirige, ningún viento le es favorable.»","A recurring activity with in-depth tracking and analytics.":"Una actividad recurrente con seguimiento y análisis en profundidad."};
const DG=/\d+/g;
const find=v=>{const k0=v.trim();if(!k0||k0.length>400)return null;let tr=S[k0];if(tr!=null)return v.replace(k0,()=>tr);const nums=k0.match(DG);if(!nums)return null;tr=S[k0.replace(DG,'#')];if(tr==null)return null;let i=0;return v.replace(k0,()=>tr.replace(/#/g,()=>nums[i++]||''))};
const _p=window.i18n||i18n;
window.i18n=i18n=function(){_p.apply(this,arguments);
try{if(typeof LGR!=='function'||LGR()!=='es')return;
const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
while(n=w.nextNode()){const p=n.parentNode;if(!p||/^(SCRIPT|STYLE|TEXTAREA)$/.test(p.tagName)||(p.closest&&p.closest('[data-nt]')))continue;const v=n.nodeValue;if(!/[A-Za-z]/.test(v))continue;const r=find(v);if(r!=null&&r!==v)n.nodeValue=r}
['placeholder','title','aria-label'].forEach(a=>document.querySelectorAll('['+a+']').forEach(el=>{const x=el.getAttribute(a);if(/[A-Za-z]/.test(x)){const r=find(x);if(r!=null&&r!==x)el.setAttribute(a,r)}}));
}catch(e){}};
const _t=window.tx;window.tx=function(s){let r=_t?_t(s):s;try{if(typeof LGR==='function'&&LGR()==='es'){const k=String(r).trim();if(Object.prototype.hasOwnProperty.call(S,k))return String(r).replace(k,S[k])}}catch(e){}return r};
try{if(LGR()==='es')i18n()}catch(e){}
}catch(e){console.error('hm-es100g',e)}})();
