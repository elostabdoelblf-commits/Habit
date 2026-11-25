
/* Coach + PDF fix for es/it/en: real language directive for the AI (LNX), clean offline-coach text, protected bubbles, translated PDF labels. */
(function(){try{
window.LNX={en:'English',es:'Spanish (Español)',it:'Italian (Italiano)',fr:'French (Français)',de:'German (Deutsch)',zh:'Chinese (中文)'};
const lg=()=>{try{return LGR()}catch(e){return'ar'}},EI=()=>{const l=lg();return l==='es'||l==='it'},ix=()=>lg()==='es'?1:2;
const mk=s=>s.trim().split('\n').map(l=>l.split('~')).sort((a,b)=>b[0].length-a[0].length);
/* ---- coach table: source(~es~it) ---- */
const CD=mk(`Days logged:~Días registrados:~Giorni registrati:
لا يوجد اتصال بخادم المزوّد (إنترنت ضعيف أو محجوب، أو الملف مفتوح من مجلد التنزيلات؛ جرّبه من الرابط على GitHub).~No se puede conectar con el servidor del proveedor (internet débil o bloqueado, o el archivo se abrió desde la carpeta Descargas; pruébalo desde el enlace de GitHub).~Impossibile raggiungere il server del provider (internet debole o bloccato, oppure il file è aperto dalla cartella Download; provalo dal link GitHub).
⚠️ تعذّر الاتصال بالذكاء الاصطناعي~⚠️ No se pudo conectar con la IA~⚠️ Impossibile connettersi all’IA
**رد المدرب المحلي:**~**Respuesta del coach local:**~**Risposta del coach locale:**
[Tried:~[Probados:~[Provati:
Failed to fetch~Error de red~Errore di rete
Can’t reach the provider’s server (weak or blocked internet, or the file is opened from the Downloads folder; try it from the GitHub link).~No se puede conectar con el servidor del proveedor (internet débil o bloqueado, o el archivo se abrió desde la carpeta Descargas; pruébalo desde el enlace de GitHub).~Impossibile raggiungere il server del provider (internet debole o bloccato, oppure il file è aperto dalla cartella Download; provalo dal link GitHub).
You hit the usage limit; try again shortly.~Alcanzaste el límite de uso; inténtalo de nuevo en un momento.~Hai raggiunto il limite di utilizzo; riprova tra poco.
The key was rejected or the service isn’t available in your country.~La clave fue rechazada o el servicio no está disponible en tu país.~La chiave è stata rifiutata o il servizio non è disponibile nel tuo paese.
The key is invalid or revoked; create a new one at aistudio.google.com/apikey (starts with AIza).~La clave no es válida o fue revocada; crea una nueva en aistudio.google.com/apikey (empieza por AIza).~La chiave non è valida o è stata revocata; creane una nuova su aistudio.google.com/apikey (inizia con AIza).
Try: **Build me a reading habit**, or **How do I quit a bad habit?**, or **Make me an hourly schedule for my day**.~Prueba: **Constrúyeme el hábito de leer**, o **¿Cómo dejo un mal hábito?**, o **Hazme un horario por horas para mi día**.~Prova: **Costruiscimi l’abitudine della lettura**, oppure **Come abbandono una cattiva abitudine?**, oppure **Fammi un programma orario per la mia giornata**.
Where shall we start: building a habit, an analysis, or a schedule?~¿Por dónde empezamos: construir un hábito, un análisis o un horario?~Da dove cominciamo: costruire un’abitudine, un’analisi o un programma?
### 🧭 Quick overview~### 🧭 Resumen rápido~### 🧭 Panoramica rapida
### 🎯 Direct answer~### 🎯 Respuesta directa~### 🎯 Risposta diretta
### 📊 Full picture~### 📊 Panorama completo~### 📊 Quadro completo
### 🗓️ Weekly pattern~### 🗓️ Patrón semanal~### 🗓️ Andamento settimanale
### ✅ Summary and 24-hour step~### ✅ Resumen y paso para 24 horas~### ✅ Riepilogo e passo per le 24 ore
### 🧠 Root causes~### 🧠 Causas de fondo~### 🧠 Cause profonde
### ⚖️ Priorities and load~### ⚖️ Prioridades y carga~### ⚖️ Priorità e carico
### 📈 Forecasts~### 📈 Previsiones~### 📈 Previsioni
### 🚫 Plan to quit a bad habit~### 🚫 Plan para dejar un mal hábito~### 🚫 Piano per smettere una cattiva abitudine
### 🗓️ Suggested daily schedule~### 🗓️ Horario diario sugerido~### 🗓️ Programma giornaliero suggerito
### 📊 Quick read of your performance~### 📊 Lectura rápida de tu rendimiento~### 📊 Lettura rapida del tuo rendimento
### 🧬 Identity coach~### 🧬 Coach de identidad~### 🧬 Coach dell’identità
### 🔁 Quick review~### 🔁 Revisión rápida~### 🔁 Revisione rapida
### ✂️ Simplifying your load~### ✂️ Simplificar tu carga~### ✂️ Semplificare il carico
### 🔄 Comeback protocol after a slip~### 🔄 Protocolo de regreso tras un tropiezo~### 🔄 Protocollo di ripresa dopo un passo falso
**Numbers:**~**Cifras:**~**Numeri:**
**Days:**~**Días:**~**Giorni:**
**Time:**~**Tiempo:**~**Tempo:**
**Quality:**~**Calidad:**~**Qualità:**
**Forecast:**~**Previsión:**~**Previsione:**
**Next step:**~**Siguiente paso:**~**Prossimo passo:**
**Overall:**~**En general:**~**In generale:**
**Win:**~**Logro:**~**Vittoria:**
**Obstacle:**~**Obstáculo:**~**Ostacolo:**
**Start:**~**Empieza:**~**Inizia:**
**Stop:**~**Para:**~**Smetti:**
**Continue:**~**Continúa:**~**Continua:**
**Goal for the week:**~**Meta de la semana:**~**Obiettivo della settimana:**`);
const RG=[[/> ℹ️ You don[’']t have much data yet \((\d+) days logged\)\. The more you log, the sharper my advice gets\./g,'> ℹ️ Aún tienes pocos datos ($1 días registrados). Cuanto más registres, más precisos serán mis consejos.','> ℹ️ Hai ancora pochi dati ($1 giorni registrati). Più registri, più precisi saranno i miei consigli.']];
const CT=t=>{if(!EI())return t;const i=ix();t=String(t);for(const r of CD)if(t.includes(r[0]))t=t.split(r[0]).join(r[i]);t=t.replace(/،/g,',');for(const r of RG)t=t.replace(r[0],r[i]);return t};
window.__CT=CT;
/* offline coach: translate reply + follow-up question at the source */
const _lc=window.localCoach;if(typeof _lc==='function')window.localCoach=localCoach=function(){const o=_lc.apply(this,arguments);try{if(o&&EI()){if(o.c)o.c=CT(o.c);if(o.f)o.f=CT(o.f)}}catch(e){}return o};
/* coach bubbles: translate stored text, then protect the reply body from the word-level dictionary (data-nt) */
const _v=window.vCoach;if(typeof _v==='function')window.vCoach=vCoach=function(){try{if(EI())(S.chat||[]).forEach(m=>{if(m&&m.r==='a'){if(typeof m.c==='string')m.c=CT(m.c);if(typeof m.f==='string')m.f=CT(m.f)}})}catch(e){}return _v.apply(this,arguments)};
const _i=window.i18n||i18n;window.i18n=i18n=function(){const hold=[];try{if(EI())document.querySelectorAll('#cl .msg').forEach(m=>{const u=m.classList.contains('u');(u?[m]:[...m.childNodes]).forEach(c=>{const el=c.nodeType===1;if(u||!el||(!c.classList.contains('mut')&&c.tagName!=='BUTTON'&&!c.classList.contains('card')&&!c.querySelector('button'))){const ph=document.createComment('');c.replaceWith(ph);hold.push([ph,c])}})})}catch(e){}try{return _i.apply(this,arguments)}finally{hold.forEach(([ph,c])=>ph.replaceWith(c))}};
/* ---- PDF labels (all PDF builders draw through canvas fillText) ---- */
const PD=mk(`Smart Weekly Report~Informe semanal inteligente~Report settimanale intelligente
Smart Daily Report~Informe diario inteligente~Report giornaliero intelligente
Smart Monthly Report~Informe mensual inteligente~Report mensile intelligente
Smart Quarterly Report~Informe trimestral inteligente~Report trimestrale intelligente
Smart Yearly Report~Informe anual inteligente~Report annuale intelligente
Daily report~Informe diario~Report giornaliero
Weekly report~Informe semanal~Report settimanale
Monthly report~Informe mensual~Report mensile
Quarterly report~Informe trimestral~Report trimestrale
Yearly report~Informe anual~Report annuale
Avg habits/day~Hábitos/día (media)~Abitudini/giorno (media)
Weighted score~Puntuación ponderada~Punteggio ponderato
by habit priority~según prioridad del hábito~per priorità dell’abitudine
vs previous~vs anterior~vs precedente
Perfect days~Días perfectos~Giorni perfetti
best run~mejor racha~miglior serie
Period trend~Tendencia del periodo~Tendenza del periodo
2nd half vs 1st~2.ª mitad vs 1.ª~2ª metà vs 1ª
Quick summary~Resumen rápido~Riepilogo rapido
Log a few more days to unlock personalised insights.~Registra unos días más para desbloquear análisis personalizados.~Registra qualche giorno in più per sbloccare analisi personalizzate.
Daily performance this week~Rendimiento diario de esta semana~Rendimento giornaliero di questa settimana
Habits × days~Hábitos × días~Abitudini × giorni
Per-habit performance~Rendimiento por hábito~Rendimento per abitudine
Not enough data for this period~No hay datos suficientes para este periodo~Dati insufficienti per questo periodo
Plan for next week~Plan para la próxima semana~Piano per la prossima settimana
Generated:~Generado:~Generato:
Completion~Cumplimiento~Completamento
Points~Puntos~Punti
Done~Hechos~Fatte`);
const _ft=CanvasRenderingContext2D.prototype.fillText;let _nat=null;const nat=()=>{if(_nat)return _nat;try{const f=document.createElement('iframe');f.style.display='none';document.body.appendChild(f);_nat=f.contentWindow.CanvasRenderingContext2D.prototype.fillText;f.remove()}catch(e){}return _nat||_ft};
CanvasRenderingContext2D.prototype.fillText=function(s,...a){try{if(EI()&&typeof s==='string'&&/[A-Za-z]/.test(s)){const i=ix();let ch=0;for(const r of PD)if(s.includes(r[0])){s=s.split(r[0]).join(r[i]);ch=1}if(ch)return nat().call(this,s,...a)}}catch(e){}return _ft.call(this,s,...a)};
}catch(e){console.error('hm-coach-pdf-i18n-fix',e)}})();
