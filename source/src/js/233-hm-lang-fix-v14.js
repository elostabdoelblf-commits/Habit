
/* v14 language fix — habit goal lines ("هدف الأسبوع: 0/3" etc.) were never translated in any language. Display text only. */
(function(){try{
const G={
 w:{en:'Week goal',es:'Meta de la semana',fr:'Objectif de la semaine',it:'Obiettivo della settimana',de:'Wochenziel',zh:'本周目标'},
 m:{en:'Month goal',es:'Meta del mes',fr:'Objectif du mois',it:'Obiettivo del mese',de:'Monatsziel',zh:'本月目标'},
 q:{en:'Quarter goal',es:'Meta del trimestre',fr:'Objectif du trimestre',it:'Obiettivo del trimestre',de:'Quartalsziel',zh:'本季度目标'},
 y:{en:'Year goal',es:'Meta del año',fr:'Objectif de l’année',it:'Obiettivo dell’anno',de:'Jahresziel',zh:'本年目标'}};
const K={'الأسبوع':'w','الشهر':'m','الربع':'q','السنة':'y'};
function fix(){let L='ar';try{L=LGR()}catch(e){}if(L==='ar')return;
 const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
 while(n=w.nextNode()){const v=n.nodeValue;if(v.indexOf('هدف ')<0)continue;
  const m=v.match(/^(\s*)هدف (الأسبوع|الشهر|الربع|السنة):(\s*\d+\/\d+\s*)$/);
  if(m)n.nodeValue=m[1]+G[K[m[2]]][L]+':'+m[3]}}
const _p=window.i18n||i18n;
window.i18n=i18n=function(){_p.apply(this,arguments);try{fix()}catch(e){}};
try{i18n()}catch(e){}
}catch(e){console.error('hm-lang-fix-v14',e)}})();
