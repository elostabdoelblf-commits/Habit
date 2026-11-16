/* ---- coach-output-sanitize-v4 ---- */
(function(){
 const escRe=s=>String(s).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 function currentHabitPairs(){try{return (window.S&&S.habits||[]).flatMap(h=>{let v=h;try{if(typeof ver==='function')v=ver(h,typeof T!=='undefined'?T:undefined)||h}catch(e){};return h.id&&((v&&v.name)||h.name)?[{id:String(h.id),name:String((v&&v.name)||h.name)}]:[]})}catch(e){return []}}
 function scrub(s){s=String(s==null?'':s);const pairs=currentHabitPairs();
   // Replace exact internal habit/task identifiers with the human-readable habit name.
   pairs.sort((a,b)=>b.id.length-a.id.length).forEach(p=>{s=s.replace(new RegExp('(?<![A-Za-z0-9_-])'+escRe(p.id)+'(?![A-Za-z0-9_-])','gi'),p.name)});
   // Remove machine identifiers, request IDs, UUIDs, and long opaque numeric tokens.
   s=s.replace(/\b(?:h|r|x|n|c|task|habit)[_-]?\d{7,}\b/gi,'');
   s=s.replace(/\b(?:habit|task|record|request|trace|event)[_-](?:id)?[_-]?[A-Za-z0-9-]{6,}\b/gi,'');
   s=s.replace(/\b[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}\b/gi,'');
   s=s.replace(/\b(?:turn\d+(?:search|news|reddit|file|image|business|product)\d+|chatcmpl-[A-Za-z0-9_-]+|ref_[A-Za-z0-9_-]{8,})\b/gi,'');
   s=s.replace(/\b\d{9,}\b/g,'');
   // Strip exposed metadata / serialized fields, but preserve normal explanatory numbers.
   s=s.replace(/^\s*["']?(?:id|habit_id|task_id|request_id|trace_id|tool_call_id|finish_reason|model_id|usage|metadata)["']?\s*[:=].*$/gim,'');
   s=s.replace(/\b(?:undefined|null|NaN)\b/g,'');
   s=s.replace(/[ \t]{2,}/g,' ').replace(/\s+([،؛,.!?])/g,'$1');
   s=s.replace(/(?:^|\n)\s*[|·•,;:_-]{2,}\s*(?=\n|$)/g,'\n');
   s=s.replace(/\n{3,}/g,'\n\n');
   return s.trim();
 }
 function scrubBubble(el){if(!el||!el.classList||!el.classList.contains('a'))return;
   // Never display fenced code or serialized payload blocks in a coach answer.
   el.querySelectorAll('pre,code').forEach(n=>n.remove());
   const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),nodes=[];while(w.nextNode())nodes.push(w.currentNode);
   nodes.forEach(n=>{if(n.nodeValue){const z=scrub(n.nodeValue);if(z!==n.nodeValue)n.nodeValue=z}});
   el.querySelectorAll('p,li,h2,h3,h4,strong,b,blockquote').forEach(n=>{if(!n.children.length&&n.textContent){const z=scrub(n.textContent);if(z!==n.textContent)n.textContent=z}});
   // Remove empty fragments left behind by internal identifiers.
   el.querySelectorAll('p,li').forEach(n=>{if(!n.textContent.trim())n.remove()});
 }
 function run(){document.querySelectorAll('#cl .msg.a,#cl #tb').forEach(scrubBubble)}
 const cl=document.getElementById('cl');if(cl)new MutationObserver(()=>run()).observe(cl,{childList:true,subtree:true,characterData:true});
 const oldRender=window.render;if(typeof oldRender==='function')window.render=function(){const r=oldRender.apply(this,arguments);setTimeout(run,0);return r};
 window.__coachScrub=scrub;setTimeout(run,0);
})();
