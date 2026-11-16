/* ---- inline ---- */
(function(){try{
const R=render;let on=0;
const arrange=()=>{try{if(tab!=='today')return;const v=document.getElementById('v');if(!v)return;const rb=v.querySelector(':scope>.ribbon');if(!rb)return;
const kids=[...v.children],nav=kids.find(c=>c.classList.contains('row')&&c.classList.contains('sp')&&c.querySelector('h3')&&c.querySelectorAll('button').length===2);
if(nav)nav.classList.add('dnav-row');
const stop=nav?kids.indexOf(nav):kids.indexOf(rb),pre=kids.slice(0,stop).filter(c=>!c.classList.contains('dh'));
let ref=rb;pre.forEach(c=>{ref.after(c);ref=c})}catch(x){}};
const numb=()=>{try{if(tab!=='today')return;const v=document.getElementById('v');if(!v||v.querySelector('#td-head'))return;const cards=[...v.querySelectorAll('.card')].filter(c=>/(^|\s)p[0-3](\s|$)/.test(c.className));let dn=0;cards.forEach((c,i)=>{const h=c.querySelector('h3');if(h&&!h.querySelector('.hn')){const b=document.createElement('b');b.className='hn';b.textContent=i+1;h.prepend(b)}if(c.querySelector('.lv button.on'))dn++});const h2=[...v.querySelectorAll('h2')].find(x=>/^\s*(العادات|Habits)/.test(x.textContent));if(h2&&cards.length&&!h2.querySelector('.hn-c')){const sp=document.createElement('span');sp.className='hn-c';sp.textContent=' · '+dn+'/'+cards.length;h2.appendChild(sp)}}catch(x){}};
window.render=render=function(){if(on)return;on=1;try{const r=R.apply(this,arguments);arrange();hm();an();hab();numb();return r}finally{on=0}};
const _l=lvl;
lvl=function(id,l){try{const c=(lg(date,id)||{}).l;if(c!=null&&c===l){const d=S.logs[date];if(d){delete d[id];if(!Object.keys(d).length)delete S.logs[date]}save();try{snd(0)}catch(x){}render();return}}catch(x){console.error(x)}return _l.apply(this,arguments)};
render();
}catch(x){console.error('final',x)}})();
