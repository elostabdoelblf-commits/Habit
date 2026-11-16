/* ---- hm-lang-voice ---- */
window.hmLangCode=function(v){v=String(v||'').toLowerCase();
if(/^es\b|spanish|espa|اسبان|إسبان/.test(v))return'es';
if(/^fr\b|french|fran|فرنس/.test(v))return'fr';
if(/^it\b|italian|ital|ايطال|إيطال/.test(v))return'it';
if(/^de\b|german|deutsch|الماني|ألماني|المان/.test(v))return'de';
if(/^zh\b|chinese|中文|صيني/.test(v))return'zh';
if(/^en\b|english|انجليز|إنجليز/.test(v))return'en';
return'ar'};
window.hmSR=function(){try{return({ar:'ar-EG',en:'en-US',es:'es-ES',fr:'fr-FR',it:'it-IT',de:'de-DE',zh:'zh-CN'})[LGR()]||'ar-EG'}catch(e){return'ar-EG'}};
