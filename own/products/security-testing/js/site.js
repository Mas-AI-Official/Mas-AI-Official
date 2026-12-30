// menu, "you are here", the step that waits for an answer, and the stop control
{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const bar=$('.bar'),btn=$('.open'),menu=$('#menu'),here=$('.here');
const show=o=>{menu.hidden=!o;btn.setAttribute('aria-expanded',o);document.documentElement.style.overflow=o&&innerWidth<=900?'hidden':''};
btn.onclick=()=>show(menu.hidden);
addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){show(false);btn.focus()}});
document.addEventListener('click',e=>{if(!menu.hidden&&(!bar.contains(e.target)||e.target.closest('.menu a')))show(false)});
const pic=e=>{const a=e.target.closest('[data-pic]');if(a)$$('.pic img').forEach(i=>i.classList.toggle('on',i.dataset.pic===a.dataset.pic))};
menu.addEventListener('pointerover',pic);menu.addEventListener('focusin',pic);
// jump to where a held film is already under way, not to its empty start
$$('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const t=document.getElementById(a.hash.slice(1));if(!t)return;e.preventDefault();show(false);
  const y=t.id==='top'?0:t.getBoundingClientRect().top+scrollY-(t.classList.contains('pair')?-innerHeight*.12:t.classList.contains('film')?0:bar.offsetHeight-2);
  scrollTo({top:y,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});try{history.replaceState(null,'',a.hash)}catch(_){}}));
const secs=$$('[data-name]');let last='';
const mark=()=>{bar.classList.toggle('on',scrollY>8);let n='';for(const s of secs)if(s.getBoundingClientRect().top<innerHeight*.5)n=s.dataset.name;if($('.end').getBoundingClientRect().top<innerHeight*.5)n='';if(n!==last){last=n;if(n)here.textContent=n;here.classList.toggle('on',!!n)}};
addEventListener('scroll',mark,{passive:true});mark();
// a step that waits for an answer
const acts=$('#askcard .acts'),res=$('#askcard .res');
const start='Nothing is sent until you answer.';
acts.onclick=e=>{const a=e.target.dataset.a;if(!a)return;acts.hidden=true;res.innerHTML=(a==='yes'?'<b>Allowed, this one time.</b> The next step like it will ask you again.':'<b>Refused.</b> Nothing was sent, and the finding stays open.')+' <button>Ask again</button>';res.querySelector('button').onclick=()=>{acts.hidden=false;res.textContent=start;acts.firstElementChild.focus()}};
const sw=$('.sw');sw.onclick=()=>{const s=sw.getAttribute('aria-pressed')!=='true';sw.setAttribute('aria-pressed',s);sw.querySelector('span').textContent=s?'Everything stopped':'Three agents working'};
}
