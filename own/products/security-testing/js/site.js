// links inside the page, the line under the bar, the step that waits for an answer, and the stop control
{
const $=s=>document.querySelector(s),bar=$('mas-menu');
// jump to where a held film is already under way, not to its empty start. The shared menu's own links come through here too
document.addEventListener('click',e=>{const a=e.composedPath().find(n=>n.tagName==='A'),h=a&&a.getAttribute('href');
  if(!h||h[0]!=='#'||e.defaultPrevented||e.button||e.ctrlKey||e.metaKey||e.shiftKey)return;const t=document.getElementById(h.slice(1));if(!t)return;e.preventDefault();
  if(self.masMenu&&masMenu.close)masMenu.close();
  const y=t.id==='top'?0:t.getBoundingClientRect().top+scrollY-(t.classList.contains('pair')?-innerHeight*.12:t.classList.contains('film')?0:bar.offsetHeight-2);
  scrollTo({top:y,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
  t.tabIndex=-1;t.focus({preventScroll:true});try{history.replaceState(null,'',h)}catch(_){}});
const mark=()=>bar.classList.toggle('on',scrollY>8);
addEventListener('scroll',mark,{passive:true});mark();
// a step that waits for an answer
const acts=$('#askcard .acts'),res=$('#askcard .res');
const start='Nothing is sent until you answer.';
acts.onclick=e=>{const a=e.target.dataset.a;if(!a)return;acts.hidden=true;res.innerHTML=(a==='yes'?'<b>Allowed, this one time.</b> The next step like it will ask you again.':'<b>Refused.</b> Nothing was sent, and the finding stays open.')+' <button>Ask again</button>';res.querySelector('button').onclick=()=>{acts.hidden=false;res.textContent=start;acts.firstElementChild.focus()}};
const sw=$('.sw');sw.onclick=()=>{const s=sw.getAttribute('aria-pressed')!=='true';sw.setAttribute('aria-pressed',s);sw.querySelector('span').textContent=s?'Everything stopped':'Three agents working'};
}
