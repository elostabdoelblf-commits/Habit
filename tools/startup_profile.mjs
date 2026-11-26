import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('playwright');
import fs from 'fs'; import path from 'path';
// tools/startup_profile.mjs [index.html] — بيقيس وقت تنفيذ JS وقت الإقلاع (CPU 4x) ويرتّب الوحدات الأتقل. للمقارنة قبل/بعد أي تعديل أداء.
const f=path.resolve(process.argv[2]||'index.html');const html=fs.readFileSync(f,'utf8').split('\n');
// map line -> module label via manifest comments? use script start lines + manifest order
const man=JSON.parse(fs.readFileSync(path.resolve(path.dirname(f),'source/manifest.json'),'utf8'));
const starts=[];html.forEach((l,i)=>{if(/<script\b/.test(l)&&!/src=/.test(l))starts.push(i)});
const js=man.filter(e=>e.type==='js');
const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:844}});const p=await c.newPage();
const cdp=await c.newCDPSession(p);await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
await cdp.send('Profiler.enable');await cdp.send('Profiler.setSamplingInterval',{interval:300});await cdp.send('Profiler.start');
await p.goto('file://'+f);await p.waitForTimeout(4000);
const {profile}=await cdp.send('Profiler.stop');
const dt=profile.timeDeltas,self=new Map();profile.samples.forEach((id,i)=>self.set(id,(self.get(id)||0)+dt[i]));
const by={};let tot=0;
for(const n of profile.nodes){const t=self.get(n.id)||0;if(!t)continue;tot+=t;const cf=n.callFrame;let key='('+cf.functionName+')';
 if(cf.url&&cf.url.endsWith('index.html')||cf.url===''&&false){}
 if(cf.url.includes('index.html')){const ln=cf.lineNumber;let k=-1;for(let i=0;i<starts.length;i++)if(starts[i]<=ln)k=i;key='inline#'+k}
 else key=cf.url.split('/').pop()||key;
 by[key]=(by[key]||0)+t}
const top=Object.entries(by).sort((a,b)=>b[1]-a[1]).slice(0,25).map(([k,v])=>{let lab=k;if(k.startsWith('inline#')){const i=+k.slice(7);lab=js[i]?js[i].file:k}return (v/1000).toFixed(0)+'ms '+lab});
console.log('total',(tot/1000).toFixed(0),'ms');console.log(top.join('\n'));
await b.close();
