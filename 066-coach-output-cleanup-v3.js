/* ---- coach-output-cleanup-v3 ---- */
(function(){
 const internalId=/^(?:h|r|x|n|c|task|habit)[-_]?[a-z0-9]{5,}$/i;
 function habitNames(){try{return (window.S&&S.habits||[]).flatMap(h=>{const v=typeof ver==='function'?ver(h,typeof T!=='undefined'?T:undefined):h;return h.id?[{id:String(h.id),name:String((v&&v.name)||h.name||'').trim()}]:[]}).filter(x=>x.name)}catch(e){return []}}
 function cleanText(input){let t=String(input||'');const hs=habitNames();
   hs.forEach(h=>{if(h.id&&h.name)t=t.replace(new RegExp('(?<![\\w-])'+h.id.replace(/[.*+?^${}()|[\\]\\]/g,'\\$&')+'(?![\\w-])','gi'),h.name)});
   t=t.replace(/\b(?:turn\d+(?:search|news|reddit|file|image|business|product)\d+|ref_[A-Za-z0-9_-]{8,}|chatcmpl-[A-Za-z0-9_-]{8,})\b/gi,'');
   t=t.replace(/\b[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}\b/gi,'');
   t=t.replace(/\b(?:h|r|x|n|c|task|habit)[_-]?(?=[a-z0-9]*\d)[a-z0-9]{5,}\b/gi,'');
   t=t.replace(/\b(?:0x[0-9a-f]{6,}|(?=[A-Za-z0-9_-]*\d)[A-Za-z0-9_-]{24,})\b/gi,'');
   t=t.replace(/(?:^|\n)\s*(?:id|habit_id|ref|token|trace|request_id|finish_reason|usage|model_id|tool_call_id)\s*[:=].*$/gim,'');
   t=t.replace(/(?:^|\n)\s*\d{9,}\s*(?=\n|$)/gm,'');
   t=t.replace(/\s+([،؛,.!?])/g,'$1').replace(/[ \t]{2,}/g,' ');
   t=t.replace(/(?:\s*[|·•-]\s*){2,}/g,' · ').replace(/^[\s|·•-]+|[\s|·•-]+$/gm,'');
   return t;
 }
 function cleanBubble(el){if(!el||!el.classList||!el.classList.contains('a'))return;
   el.querySelectorAll('pre,code').forEach(n=>n.remove());
   const walk=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),nodes=[];while(walk.nextNode())nodes.push(walk.currentNode);
   nodes.forEach(n=>{if(n.nodeValue){const v=cleanText(n.nodeValue);if(v!==n.nodeValue)n.nodeValue=v}});
   el.querySelectorAll('.tag,.mut,b,strong,h3,h4,li,p').forEach(n=>{if(n.children.length===0&&n.textContent){const v=cleanText(n.textContent);if(v!==n.textContent)n.textContent=v}});
 }
 const run=()=>document.querySelectorAll('#cl .msg.a').forEach(cleanBubble);
 const r=window.render;if(typeof r==='function')window.render=function(){const x=r.apply(this,arguments);setTimeout(run,0);return x};
 if(document.getElementById('cl'))run();
 const cl=document.getElementById('cl');if(cl)new MutationObserver(()=>run()).observe(cl,{childList:true,subtree:true,characterData:true});
 window.__coachCleanText=cleanText;
})();
