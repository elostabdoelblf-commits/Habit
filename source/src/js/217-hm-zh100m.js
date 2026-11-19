
/* 100 ترجمة صينية — مطابقة كاملة للنص (تعمل فقط لما اللغة صيني) — الدفعة الثالثة عشرة */
(function(){try{const S={". Correlation, not causation.": "。这是相关性，而非因果关系。", ". Do the minimum today.": "。今天只做最低版本。", ". Lighten the load or make it a minimum-version day.": "。减轻负担，或把今天当作最低版本日。", ". This describes your data; it isn't a diagnosis.": "。这只是对你数据的描述，并非诊断。", ". This is a correlation, not proof of causation.": "。这是相关性，并不能证明因果关系。", "Action": "行动", "Alignment": "契合度", "Center": "居中", "Complete": "完成", "Current": "当前", "Friction": "阻力", "Ignored": "已忽略", "Left": "左", "Line": "线条", "Long": "长", "Meaning": "含义", "Message": "消息", "Momentum": "势头", "Right": "右", "Struggling": "吃力", "Style": "样式", "Time horizon": "时间跨度", "Update": "更新", "Value": "数值", "🔓 Unlocked — you did what was required": "🔓 已解锁 — 你完成了要求", "🔗 Link my habits": "🔗 关联我的习惯", "🔢 Sequential": "🔢 按顺序", "🔤 Font & Shape": "🔤 字体与形状", "🔵 Improving": "🔵 进步中", "🕌 Hadith": "🕌 圣训", "🖥️ Terminal": "🖥️ 终端", "🗑 Restore original": "🗑 恢复原样", "🙈 Hide any element": "🙈 隐藏任意元素", "🟠 Overloaded": "🟠 负荷过重", "🟢 Stable": "🟢 稳定", "🤖 Smart Coach": "🤖 智能教练", "🧊 Glass (Glassmorphism)": "🧊 玻璃（毛玻璃风格）", "🧑‍💻 Custom CSS (advanced)": "🧑‍💻 自定义 CSS（高级）", "🧠 Smart (based on your state today)": "🧠 智能（基于你今天的状态）", "🧭 Bottom bar": "🧭 底部栏", "🧭 Overview": "🧭 概览", "🪄 Generate a palette from the primary color": "🪄 根据主色生成配色"};
const find=v=>{const k0=v.trim();if(!k0||k0.length>400)return null;const tr=S[k0];if(tr==null)return null;return v.replace(k0,()=>tr)};
const _p=window.i18n||i18n;
window.i18n=i18n=function(){_p.apply(this,arguments);
try{if(typeof LGR!=='function'||LGR()!=='zh')return;
const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
while(n=w.nextNode()){const p=n.parentNode;if(!p||/^(SCRIPT|STYLE|TEXTAREA)$/.test(p.tagName)||(p.closest&&p.closest('[data-nt]')))continue;const v=n.nodeValue;if(!/[A-Za-z]/.test(v))continue;const r=find(v);if(r!=null&&r!==v)n.nodeValue=r}
['placeholder','title','aria-label'].forEach(a=>document.querySelectorAll('['+a+']').forEach(el=>{const x=el.getAttribute(a);if(/[A-Za-z]/.test(x)){const r=find(x);if(r!=null&&r!==x)el.setAttribute(a,r)}}));
}catch(e){}};
const _t=window.tx;window.tx=function(s){let r=_t?_t(s):s;try{if(typeof LGR==='function'&&LGR()==='zh'){const k=String(r).trim();if(Object.prototype.hasOwnProperty.call(S,k))return String(r).replace(k,S[k])}}catch(e){}return r};
try{if(LGR()==='zh')i18n()}catch(e){}
}catch(e){console.error('hm-zh100m',e)}})();
