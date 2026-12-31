/* 333-hm-diag.js — تشخيص إغلاق/أعطال التطبيق (محلي بالكامل). بيقرا من Plugin اسمه HmDiag (بيتولّد في CI من diag_apply.py). */
(function(){try{
var T=function(a,e){return window.__hmTr?window.__hmTr(a,e):a};
function br(){try{var C=window.Capacitor;return C&&C.isPluginAvailable&&C.isPluginAvailable('HmDiag')?(C.Plugins.HmDiag||C.registerPlugin('HmDiag')):null}catch(e){return null}}
function fmt(t){try{return new Date(+t).toLocaleString('en-GB')}catch(e){return String(t)}}
window.hmDiagText=function(r){var L=[];L.push('Habit Mentality diag · v'+(r.version||'?')+' ('+(r.code||'?')+') · '+(r.device||'?')+' · SDK '+(r.sdk||'?'));
if(r.crash){L.push('','Last Java crash: '+fmt(r.crash.t)+' · thread '+(r.crash.thread||'?'),String(r.crash.stack||'').split('\n').slice(0,14).join('\n'))}else L.push('','Last Java crash: none');
var ex=r.exits||[];L.push('','Recent process exits ('+ex.length+'):');
ex.forEach(function(e){L.push('- '+fmt(e.t)+' · '+e.reason+(e.bad?' ⚠️':'')+(e.why?' · '+e.why:'')+' · '+(e.proc||'')+(e.desc?' · '+e.desc:''))});
if(!ex.length)L.push('- (none / Android < 11)');return L.join('\n')};
window.hmDiagOpen=async function(){var b=br();if(!b){if(window.toast)toast(T('التشخيص متاح في تطبيق الأندرويد بس','Diagnostics is available in the Android app only'));return}
try{var r=await b.report(),txt=window.hmDiagText(r);
var o=document.createElement('div');o.setAttribute('style','position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:14px');
var c=document.createElement('div');c.setAttribute('style','background:var(--card,#fff);color:var(--text,#111);max-width:520px;width:100%;max-height:80vh;overflow:auto;border-radius:14px;padding:14px');
var h=document.createElement('b');h.textContent='🩺 '+T('تشخيص التطبيق','App diagnostics');
var p=document.createElement('pre');p.setAttribute('style','white-space:pre-wrap;word-break:break-all;font-size:11px;direction:ltr;text-align:left;margin:10px 0');p.textContent=txt;
var row=document.createElement('div');row.setAttribute('style','display:flex;gap:8px;flex-wrap:wrap');
function btn(l,f){var x=document.createElement('button');x.textContent=l;x.onclick=f;row.appendChild(x)}
btn('📋 '+T('نسخ','Copy'),function(){try{navigator.clipboard.writeText(txt).then(function(){window.toast&&toast(T('اتنسخ','Copied'))},function(){window.toast&&toast(T('تعذّر النسخ','Copy failed'))})}catch(e){}});
btn('🧹 '+T('مسح السجل','Clear'),async function(){try{await b.clear();o.remove();window.toast&&toast(T('اتمسح','Cleared'))}catch(e){}});
btn(T('إغلاق','Close'),function(){o.remove()});
c.appendChild(h);c.appendChild(p);c.appendChild(row);o.appendChild(c);o.onclick=function(ev){if(ev.target===o)o.remove()};document.body.appendChild(o)}
catch(e){window.toast&&toast(T('تعذّر قراءة التشخيص','Could not read diagnostics'))}};
function card(){return '<div class="card"><h3>🩺 '+T('تشخيص التطبيق','App diagnostics')+'</h3><div class="mut">'+T('لو التطبيق قفل لوحده أو مفتحش من أول مرة: افتح التقرير وابعتلي النسخة. محلي بالكامل ومش بيتبعت لأي مكان.','If the app closed by itself or failed to open, open the report and send me the copy. Fully local, never uploaded.')+'</div><div class="row" style="margin-top:8px"><button data-hm-click="hmDiagOpen()">'+T('عرض التقرير','Show report')+'</button></div></div>'}
var vs=window.vSet;if(typeof vs==='function'&&!vs.__diag){var w=function(){var h=vs.apply(this,arguments);/* كارت «تشخيص التطبيق» اتشال من الإعدادات بطلب المستخدم (hmDiagOpen لسه موجودة) */return h};w.__diag=1;window.vSet=w}
}catch(x){console.error('hm-diag',x)}})();
