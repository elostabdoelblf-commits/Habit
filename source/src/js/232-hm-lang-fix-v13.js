
/* v13 language fixes — additive, display text only. 1) login subtitle that was mangled by word-level replacement ("Start كضيف"),
   2) fr/de/zh translations for English leftovers (coach tips, identity texts, "New title" toast). */
(function(){try{
const AUTH={en:'Sign in or continue as a guest',es:'Inicia sesión o continúa como invitado',fr:'Connecte-toi ou continue en invité',it:'Accedi o continua come ospite',de:'Melde dich an oder fahre als Gast fort',zh:'登录或以访客身份继续'};
const M={fr:{},de:{},zh:{}};
const add=(k,fr,de,zh)=>{M.fr[k]=fr;M.de[k]=de;M.zh[k]=zh};
add('Repeated drops signal a system that needs simplifying: cut the number of habits or shrink the minimum.',
 'Les baisses répétées montrent un système à simplifier : réduis le nombre d’habitudes ou le minimum.',
 'Wiederholte Einbrüche zeigen ein System, das vereinfacht werden muss: Reduziere die Zahl der Gewohnheiten oder das Minimum.',
 '反复中断说明系统需要简化：减少习惯数量或降低最低标准。');
add('Start your day with the easiest habit to build early momentum.',
 'Commence ta journée par l’habitude la plus facile pour créer de l’élan.',
 'Beginne den Tag mit der einfachsten Gewohnheit, um früh in Schwung zu kommen.',
 '从最容易的习惯开始新的一天，尽早建立动力。');
add('Habits that build this identity:',
 'Habitudes qui construisent cette identité :',
 'Gewohnheiten, die diese Identität aufbauen:',
 '塑造这一身份的习惯：');
add('Link habits to this identity from the habit form or the buttons above.',
 'Associe des habitudes à cette identité depuis le formulaire de l’habitude ou les boutons ci-dessus.',
 'Verknüpfe Gewohnheiten mit dieser Identität über das Gewohnheitsformular oder die Schaltflächen oben.',
 '可在习惯表单或上方按钮中将习惯与此身份关联。');
const TT={'Beginner 🌱':['Débutant 🌱','Anfänger 🌱','初学者 🌱'],'Enthusiast ⚡':['Passionné ⚡','Begeistert ⚡','热情者 ⚡'],'Committed 💪':['Engagé 💪','Engagiert 💪','坚持者 💪'],'Disciplined 🎯':['Discipliné 🎯','Diszipliniert 🎯','自律者 🎯'],'Pro 🥈':['Pro 🥈','Profi 🥈','专业 🥈'],'Expert 🥇':['Expert 🥇','Experte 🥇','专家 🥇'],'Champion 🏆':['Champion 🏆','Champion 🏆','冠军 🏆'],'Legend 👑':['Légende 👑','Legende 👑','传奇 👑']};
const LI={fr:0,de:1,zh:2},PF={fr:'👑 Nouveau titre : ',de:'👑 Neuer Titel: ',zh:'👑 新头衔：'};
function tr(L,v){const k=v.trim();if(!k)return v;
 if(M[L]&&M[L][k])return v.replace(k,M[L][k]);
 const m=k.match(/^👑 New title: (.+)$/);
 if(m&&PF[L]){const t=TT[m[1].trim()];return v.replace(k,PF[L]+(t?t[LI[L]]:m[1]))}
 return v}
function fix(){
 let L='ar';try{L=LGR()}catch(e){}
 try{document.querySelectorAll('#hmAuth p').forEach(p=>{if(AUTH[L]&&/^\s*سجّل دخولك أو [A-Za-zÀ-ÿ]/.test(p.textContent))p.textContent=AUTH[L]})}catch(e){}
 if(!M[L])return;
 const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
 while(n=w.nextNode()){const p=n.parentNode;if(!p||/^(SCRIPT|STYLE|TEXTAREA)$/.test(p.tagName))continue;const v=n.nodeValue;if(!/[A-Za-z]{3}/.test(v))continue;const r=tr(L,v);if(r!==v)n.nodeValue=r}
 document.querySelectorAll('[placeholder],[title],[aria-label]').forEach(el=>['placeholder','title','aria-label'].forEach(at=>{const a=el.getAttribute(at);if(a&&/[A-Za-z]{3}/.test(a)){const r=tr(L,a);if(r!==a)el.setAttribute(at,r)}}))}
const _p=window.i18n||i18n;
window.i18n=i18n=function(){_p.apply(this,arguments);try{fix()}catch(e){}};
try{i18n()}catch(e){}
}catch(e){console.error('hm-lang-fix-v13',e)}})();
