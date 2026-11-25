
/* ES/IT fix layer — additive. Translates dynamic English sentence templates (with habit names / numbers) and a few static phrases
   that stayed in English or were half-translated in Spanish / Italian modes. Runs only when the language is es or it. */
(function(){try{
const IX={es:1,it:2};
const A="[’']";
/* dynamic templates: [regex, es, it]  (string = $n template, function = custom) */
const PAT=[
[/Do the (?:minimum version|mínimo versión|minimo versione) (?:of|de|di) [“"](.+?)[”"] before the end (?:of today|de hoy|di oggi)\./g,'Haz la versión mínima de «$1» antes de que termine el día.','Svolgi la versione minima di “$1” prima della fine della giornata.'],
[/Do the (?:minimum version|mínimo versión|minimo versione) (?:of|de|di) [“"](.+?)[”"] at the (?:first opportunity|primera oportunidad|prima occasione)\./g,'Haz la versión mínima de «$1» en la primera oportunidad.','Svolgi la versione minima di “$1” alla prima occasione.'],
[/(?:System rating|Valoración del sistema|Valutazione del sistema): (?:Start with the minimum version|Iniciar with the mínimo versión|Avvia with the minimo versione)/g,'Valoración del sistema: Empieza con la versión mínima','Valutazione del sistema: Inizia con la versione minima'],
[/Don[’']t judge yourself for yesterday; do the minimum version of the first habit on your list now to get your rhythm back\./g,'No te juzgues por ayer; haz la versión mínima del primer hábito de tu lista ahora para recuperar tu ritmo.','Non giudicarti per ieri; svolgi la versione minima della prima abitudine della tua lista adesso per ritrovare il tuo ritmo.'],
[/1\. Start tomorrow with [“"](.+?)[”"] at the first opportunity\./g,'1. Empieza mañana con «$1» en la primera oportunidad.','1. Inizia domani con “$1” alla prima occasione.'],
[/After under 6 hours of sleep your completion drops to (\d+)% vs (\d+)%\. Sleep is the keystone habit\./g,'Tras dormir menos de 6 horas, tu cumplimiento baja a $1% frente a $2%. El sueño es el hábito clave.','Dopo meno di 6 ore di sonno, il tuo completamento scende al $1% rispetto al $2%. Il sonno è l\'abitudine chiave.'],
[/Average (\d+)% · first half (\d+)% and second (\d+)% · logged days (\d+)\/14 · active habits (\d+) · /g,'Promedio $1% · primera mitad $2% y segunda $3% · días registrados $4/14 · hábitos activos $5 · ','Media $1% · prima metà $2% e seconda $3% · giorni registrati $4/14 · abitudini attive $5 · '],
[/Consistency beats perfection: finish (.+?), then the next one, at the same calm pace\./g,'La constancia supera a la perfección: termina $1 y luego la siguiente, con la misma calma.','La costanza batte la perfezione: completa $1 e poi la successiva, con la stessa calma.'],
[/Did [“"](.+?)[”"] at the ideal level/g,'Hiciste «$1» en el nivel ideal','Hai fatto “$1” al livello ideale'],
[/Lighten [“"](.+?)[”"]: start with a shorter version for a week\./g,'Aligera «$1»: empieza con una versión más corta durante una semana.','Alleggerisci “$1”: inizia con una versione più breve per una settimana.'],
[/(\S+) is your weakest day \((\d+)%\): lighten the load and prepare the minimum version\./g,'$1 es tu día más débil ($2%): aligera la carga y prepara la versión mínima.','$1 è il tuo giorno più debole ($2%): alleggerisci il carico e prepara la versione minima.'],
[/(\d+)% only\. Shorten the duration or move it to a better time\./g,'Solo $1%. Acorta la duración o muévelo a un mejor momento.','Solo $1%. Accorcia la durata o spostalo in un momento migliore.'],
[/Start today with (.+?) — two minutes is enough to break the inertia\./g,'Empieza hoy con $1: dos minutos bastan para romper la inercia.','Inizia oggi con $1: bastano due minuti per rompere l\'inerzia.'],
[/You logged only (\d+) of the last (\d+) days\. Unlogged days (?:don[’']t count as failures|are not counted as failures), but the analysis is less reliable\. Log daily, even at the minimum\./g,'Solo registraste $1 de los últimos $2 días. Los días sin registrar no cuentan como fallos, pero el análisis es menos fiable. Registra a diario, aunque sea lo mínimo.','Hai registrato solo $1 degli ultimi $2 giorni. I giorni non registrati non contano come fallimenti, ma l\'analisi è meno affidabile. Registra ogni giorno, anche solo il minimo.'],
[/You slept ([\d.]+) hours/g,'Dormiste $1 horas','Hai dormito $1 ore'],
[/Your body needs recovery: do only the essentials \((.+?)\) and sleep early tonight\./g,'Tu cuerpo necesita recuperarse: haz solo lo esencial ($1) y duerme temprano esta noche.','Il tuo corpo ha bisogno di recuperare: fai solo l\'essenziale ($1) e vai a dormire presto stasera.'],
[/[“"](.+?)[”"] \(priority (\d+)\) is not done yet\./g,'«$1» (prioridad $2) aún está pendiente.','“$1” (priorità $2) è ancora da fare.'],
[/[“"](.+?)[”"] is solid \((\d+)\/100\)\. Use it as an anchor for a new habit\./g,'«$1» es sólido ($2/100). Úsalo como ancla para un nuevo hábito.','“$1” è solida ($2/100). Usala come àncora per una nuova abitudine.'],
[/[“"](.+?)[”"] is the weakest \((\d+)\/100\)\. Lower the normal level or move it to a better time\./g,'«$1» es el punto más débil ($2/100). Baja el nivel normal o muévelo a un mejor momento.','“$1” è il punto più debole ($2/100). Abbassa il livello normale o spostala in un momento migliore.'],
[/[“"](.+?)[”"] usually slips when [“"](.+?)[”"] slips\. The root problem may be the original one\./g,'«$1» suele fallar cuando falla «$2». El problema de fondo puede estar en el origen.','“$1” di solito salta quando salta “$2”. Il problema di fondo potrebbe essere all\'origine.'],
[/^✗ (\d+) not done$/g,'✗ $1 sin hacer','✗ $1 non fatte'],
[/Your weakest weekday is (.+?) \((\d+)%\): prepare the emergency version in advance\./g,'Tu día más débil de la semana es $1 ($2%): prepara la versión de emergencia con antelación.','Il tuo giorno della settimana più debole è $1 ($2%): prepara in anticipo la versione di emergenza.'],
[/Momentum is fading: 2nd half is (\d+) pts below the 1st\. Go back to the minimum version\./g,'El impulso se debilita: la segunda mitad está $1 pts por debajo de la primera. Vuelve a la versión mínima.','Lo slancio cala: la seconda metà è di $1 punti sotto la prima. Torna alla versione minima.'],
[/Most important not done: [“"](.+?)[”"](?: — do the minimum: (.+?))?\./g,(m,a,b)=>'Lo más importante sin hacer: «'+a+'»'+(b?' — haz lo mínimo: '+b:'')+'.',(m,a,b)=>'Il più importante non fatto: “'+a+'”'+(b?' — fai il minimo: '+b:'')+'.'],
[/(\d+) day\(s\) with nothing done\. Keep the minimum version ready for those days\./g,'$1 día(s) sin ningún hábito hecho. Ten lista la versión mínima para esos días.','$1 giorno/i senza alcuna abitudine completata. Tieni pronta la versione minima per quei giorni.'],
[/Tackle the top reason for misses: [“"](.+?)[”"]\./g,'Aborda el principal motivo de los fallos: «$1».','Affronta il motivo principale dei fallimenti: “$1”.'],
[/You completed (\d+) of (\d+) scheduled habits \((\d+)%\), (?:about|averaging) ([\d.]+)(?: habits)? per day\./g,'Completaste $1 de $2 hábitos programados ($3%), unos $4 por día.','Hai completato $1 abitudini programmate su $2 ($3%), circa $4 al giorno.'],
[/At the end of (.+?), review the numbers and write a short review: what worked, what to change\./g,'Al final de $1, revisa los números y escribe una breve reseña: qué funcionó y qué cambiar.','Alla fine di $1, rivedi i numeri e scrivi una breve revisione: cosa ha funzionato e cosa cambiare.']
];
/* static phrases: [english, es, it] — replaced as whole words/phrases, longest first */
const FR=[
['starts in the future','empieza en el futuro','inizia nel futuro'],
['Correlation, not causation.','Correlación, no causalidad.','Correlazione, non causalità.'],
['This is a correlation in your data, not proof of causation.','Esto es una correlación en tus datos, no una prueba de causalidad.','Questa è una correlazione nei tuoi dati, non una prova di causalità.'],
['Habits that build this identity','Hábitos que construyen esta identidad','Abitudini che costruiscono questa identità'],
['Link habits to this identity from the habit form or the buttons above.','Vincula hábitos a esta identidad desde el formulario del hábito o los botones de arriba.','Collega le abitudini a questa identità dal modulo dell\'abitudine o dai pulsanti qui sopra.'],
['No reminders scheduled today. You can add them from Edit habit › Reminders.','No hay recordatorios programados para hoy. Puedes añadirlos desde Editar hábito › Recordatorios.','Nessun promemoria programmato per oggi. Puoi aggiungerli da Modifica abitudine › Promemoria.'],
['Not enough patterns yet. Log 5–7 days and the analysis will appear.','Aún no hay suficientes patrones. Registra de 5 a 7 días y aparecerá el análisis.','Non ci sono ancora abbastanza schemi. Registra 5–7 giorni e apparirà l\'analisi.'],
['Why? (failure is information)','¿Por qué? (el fallo es información)','Perché? (il fallimento è informazione)'],
['Will Durant, The Story of Philosophy (1926) — summarizing Aristotle','Will Durant, La historia de la filosofía (1926) — resumiendo a Aristóteles','Will Durant, La storia della filosofia (1926) — riassumendo Aristotele'],
['You logged most of your progress around','Registraste la mayor parte de tu progreso alrededor de','Hai registrato la maggior parte dei tuoi progressi intorno a'],
['What wasn’t done: move it to tomorrow, or tap ⋯ to log the reason or skip it. Tomorrow has','Lo que no se hizo: pásalo a mañana o toca ⋯ para registrar el motivo u omitirlo. Mañana hay','Ciò che non è stato fatto: spostalo a domani oppure tocca ⋯ per registrare il motivo o saltarlo. Domani ci sono'],
['Clears this period’s records for this habit only. “Total progress” resets the strength and streak and starts from today. You can undo from the notification.','Borra los registros de este periodo solo de este hábito. «Progreso total» reinicia la fuerza y la racha y empieza desde hoy. Puedes deshacerlo desde la notificación.','Cancella i registri di questo periodo solo per questa abitudine. “Progresso totale” azzera la forza e la serie e riparte da oggi. Puoi annullare dalla notifica.'],
['Total progress','Progreso total','Progresso totale'],
['Permanent delete (with all history)','Eliminar definitivamente (con todo el historial)','Elimina definitivamente (con tutta la cronologia)'],
['Today’s score, what worked and what stumbled with the root cause, insights compared to your week, an hour-by-hour plan for tomorrow, and one-tap recommendations. (Local analysis, offline)','La puntuación de hoy, qué funcionó y qué falló con su causa raíz, ideas comparadas con tu semana, un plan por horas para mañana y recomendaciones con un toque. (Análisis local, sin conexión)','Il punteggio di oggi, cosa ha funzionato e cosa no con la causa di fondo, spunti a confronto con la tua settimana, un piano orario per domani e consigli con un tocco. (Analisi locale, offline)'],
['"Every action you take is a vote for the type of person you wish to become."','“Cada acción que realizas es un voto por el tipo de persona en la que quieres convertirte.”','“Ogni azione che compi è un voto per il tipo di persona che desideri diventare.”'],
['"We are what we repeatedly do. Excellence, then, is not an act, but a habit."','“Somos lo que hacemos repetidamente. La excelencia, entonces, no es un acto, sino un hábito.”','“Siamo ciò che facciamo ripetutamente. L\'eccellenza, quindi, non è un atto, ma un\'abitudine.”'],
['"You do not rise to the level of your goals. You fall to the level of your systems."','“No te elevas al nivel de tus metas. Caes al nivel de tus sistemas.”','“Non ti alzi al livello dei tuoi obiettivi. Cadi al livello dei tuoi sistemi.”'],
['A habits & behavior expert who sees your last 30 days. Pick a quick mode or ask anything.','Un experto en hábitos y comportamiento que ve tus últimos 30 días. Elige un modo rápido o pregunta lo que quieras.','Un esperto di abitudini e comportamento che vede i tuoi ultimi 30 giorni. Scegli una modalità rapida o chiedi qualsiasi cosa.'],
['Control the whole app with your voice: add, edit, delete, log, open any page, change Settings and ask about your performance.','Controla toda la app con tu voz: añade, edita, elimina, registra, abre cualquier página, cambia los ajustes y pregunta por tu rendimiento.','Controlla tutta l\'app con la voce: aggiungi, modifica, elimina, registra, apri qualsiasi pagina, cambia le impostazioni e chiedi del tuo rendimento.'],
['Type your command and it runs instantly, even offline: add a task, finish a habit, open a page.','Escribe tu comando y se ejecuta al instante, incluso sin conexión: añade una tarea, completa un hábito, abre una página.','Scrivi il tuo comando e viene eseguito subito, anche offline: aggiungi un\'attività, completa un\'abitudine, apri una pagina.'],
['Popular ready-made Habits: prayer, Quran, water, exercise, reading and more.','Hábitos populares ya preparados: oración, Corán, agua, ejercicio, lectura y más.','Abitudini popolari già pronte: preghiera, Corano, acqua, esercizio, lettura e altro.'],
['the first habit on your list','el primer hábito de tu lista','la prima abitudine della tua lista'],
/* previously missing in Spanish (already present in Italian) */
['Others’ support','Apoyo de los demás','Sostegno degli altri'],
['of today’s points','de los puntos de hoy','dei punti di oggi'],
['The fix you’ll try','La solución que probarás','La soluzione che proverai'],
['What’s the pattern?','¿Cuál es el patrón?','Qual è lo schema?'],
['What didn’t I do, and why?','¿Qué no hice y por qué?','Cosa non ho fatto, e perché?'],
['Brush your teeth','Cepillarse los dientes','Lavarsi i denti']
];
const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const FRX=FR.map(x=>[new RegExp('(?<![A-Za-z])'+esc(x[0]).replace(/[’']/g,A)+'(?![A-Za-z])','g'),x[1],x[2]]).sort((a,b)=>b[0].source.length-a[0].source.length);
function T(v,L){
  const j=IX[L];if(!j||typeof v!=='string'||!/[A-Za-z]{3}/.test(v))return v;
  let r=v;
  for(const p of PAT){const t=p[j];r=r.replace(p[0],t)}
  for(const f of FRX)r=r.replace(f[0],()=>f[j]);
  return r;
}
window.hmTplFix=T;
const _t=window.tx;
window.tx=function(s){let r=_t?_t(s):s;try{const L=typeof LGR==='function'?LGR():'';if(IX[L])r=T(String(r),L)}catch(e){}return r};
const _p=window.i18n||i18n;
window.i18n=i18n=function(){
  try{
    const L=LGR();
    if(IX[L]){
      const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
      while(n=w.nextNode()){const p=n.parentNode;if(!p||/^(SCRIPT|STYLE|TEXTAREA)$/.test(p.tagName)||(p.closest&&p.closest('[data-nt]')))continue;const v=n.nodeValue;if(!/[A-Za-z]{3}/.test(v))continue;const r=T(v,L);if(r!==v)n.nodeValue=r}
      ['placeholder','title','aria-label'].forEach(a=>document.querySelectorAll('['+a+']').forEach(el=>{const x=el.getAttribute(a);if(x&&/[A-Za-z]{3}/.test(x)){const r=T(x,L);if(r!==x)el.setAttribute(a,r)}}));
    }
  }catch(e){}
  return _p.apply(this,arguments);
};
try{if(IX[LGR()])i18n()}catch(e){}
}catch(e){console.error('hm-tpl-fix',e)}})();
