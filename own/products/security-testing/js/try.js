// five things to try, all with made-up data; nothing leaves the page. Each plays a short example by itself, and a tap takes over
{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,wait=t=>new Promise(r=>setTimeout(r,calm?0:t));

// starts an example once most of it is on the screen, coming from above or from below, and waits while it is not. Once it has been right off the screen, it starts
// again on the next visit. After a tap it stays as the visitor left it. With reduced motion it goes straight to the end, once
const watch=(el,play)=>{let on=false,mode='ready',n=0,q=[],late;
  const turn=()=>{const me=++n;return()=>me!==n};
  if(typeof IntersectionObserver!=='undefined')new IntersectionObserver(l=>{const e=l.at(-1);
    if(!e.intersectionRatio){on=false;clearTimeout(late);if(mode==='plays'||mode==='done'&&!calm){n++;mode='ready'}return}
    on=e.intersectionRatio>=.55||(e.intersectionRect?.height||0)>=.55*(e.rootBounds?.height||1e9);if(!on)return;q.forEach(f=>f());q=[];
    if(mode==='ready'){clearTimeout(late);late=setTimeout(async()=>{if(!on||mode!=='ready')return;mode='plays';const off=turn();await play(off);if(!off())mode='done'},calm?0:700)}},{threshold:[0,.1,.2,.3,.4,.55,.7,.85,1]}).observe(el);
  return{seen:()=>on?Promise.resolve():new Promise(r=>q.push(r)),take(){mode='mine';clearTimeout(late);return turn()}}};
// the button beside a longer example: Stop while it plays, Watch it again afterwards
const player=(b,live,el,tour)=>{let auto=false;const set=a=>{auto=a;b.textContent=a?'Stop':'Watch it again';live.forEach(e=>e.setAttribute('aria-live',a?'off':'polite'))};
  const run=async off=>{set(true);await tour(off);if(!off())set(false)},show=watch(el,run);
  b.onclick=()=>{const off=show.take();if(auto)set(false);else return run(off)};
  return{seen:show.seen,take(){const off=show.take();set(false);return off}}};

// 1. the list, and what the testing tools ask for
const T=$('#try-limits');
if(T){const log=$('.log',T),say=$('.tell',T),rows=$$('.adr li',T);
  const listed=r=>$('.pick',r).getAttribute('aria-pressed')==='true';
  const paint=r=>{const on=listed(r);r.classList.toggle('on',on);$('.pick span',r).textContent=on?'On your list':'Not on your list'};
  const go=async(r,off)=>{const ok=listed(r),name=r.dataset.adr,li=document.createElement('li');rows.forEach(q=>q.classList.toggle('now',q===r));
    li.className='wait';li.innerHTML=`<i></i><b>${name}</b><span>Asking</span>`;log.append(li);while(log.children.length>4)log.children[0].remove();await wait(620);
    li.className=ok?'in':'out';li.innerHTML=`<i></i><b>${name}</b><span>${ok?'Let through':'Refused and logged'}</span>`;if(off())return;
    say.innerHTML=ok?`<b>Let through.</b> ${name} is on your list.`:`<b>Refused and logged.</b> ${name} isn’t on your list.`};
  const take=()=>{say.setAttribute('aria-live','polite');return show.take()};
  rows.forEach(r=>{paint(r);$('.pick',r).onclick=()=>{const off=take();$('.pick',r).setAttribute('aria-pressed',!listed(r));paint(r);return go(r,off)};$('.send',r).onclick=()=>go(r,take())});
  const show=watch(log,async off=>{say.setAttribute('aria-live','off');for(const k of[0,1,3]){await show.seen();if(off())return;await go(rows[k],off);await wait(900)}if(!off()){rows.forEach(q=>q.classList.remove('now'));say.setAttribute('aria-live','polite')}})}

// doors: an agent tries them one by one. Most hold, one opens, it is fixed, tried again, and holds
const W=$('#try-doors');
if(W){const say=$('.tell',W),wall=$('.doors',W),ds=$$('.door',W),box=$('.found',W),tag=$('.tag',box),ag=$('.ag',W),odd=ds.find(d=>'opens' in d.dataset);let fixed=false;
  const card=(k,t,c)=>{box.className='found '+k;tag.textContent=t;tag.className='tag '+c};
  const walk=async d=>{ag.classList.add('on');ag.style.transform=`translate(${d.offsetLeft+d.offsetWidth*.5}px,${d.offsetTop+d.offsetHeight}px)`;ag.classList.remove('hop');void ag.offsetWidth;ag.classList.add('hop');await wait(400)};
  const aside=()=>{const d=odd;ag.style.transform=`translate(${d.offsetLeft+d.offsetWidth*1.5}px,${d.offsetTop+d.offsetHeight}px)`};
  const knock=async d=>{for(const k of[0,1]){d.classList.remove('nudge');ag.classList.remove('push');await wait(20);d.classList.add('nudge');ag.classList.add('push');await wait(170)}d.classList.remove('nudge');ag.classList.remove('push')};
  const hold=(d,t)=>{d.classList.add('held');if(t)say.innerHTML=t};
  const open=()=>{odd.classList.remove('out');odd.classList.add('open');odd.setAttribute('aria-expanded','true');aside();card('up','High','t-high');say.innerHTML='<b>“orders” opens.</b> Anyone could read past orders. You get the finding with its proof.'};
  const shut=()=>{fixed=true;odd.classList.add('out');setTimeout(()=>{if(fixed)odd.classList.remove('open')},calm?0:320);odd.setAttribute('aria-expanded','false');card('up done','Fixed, retesting','t-wait');say.textContent='The door is shut, and an agent tries it again.'};
  const held=()=>{hold(odd,'<b>“orders” holds now.</b> The retest marks the finding as fixed.');card('up done','Fixed','t-fix')};
  const reset=()=>{fixed=false;ds.forEach(d=>d.classList.remove('held'));odd.classList.remove('open','out');odd.setAttribute('aria-expanded','false');card('empty','Looking','t-low')};
  const tour=async off=>{reset();say.textContent='An agent goes from door to door.';
    for(const d of ds){await show.seen();if(off())return;await walk(d);if(off())return;await knock(d);if(off())return;
      if(d!==odd){hold(d,fixed?'':`<b>“${d.dataset.door}” holds.</b>`);await wait(130);continue}
      open();await wait(5600);await show.seen();if(off())return;shut();await wait(900);if(off())return;await walk(d);if(off())return;await knock(d);if(off())return;held();await wait(1500);if(off())return}
    say.innerHTML='<b>One of the nine opened.</b> It’s fixed, and it held when the agent tried again.'};
  const show=player($('.again',W),[say],wall,tour);
  ds.forEach(d=>d.onclick=async()=>{const off=show.take(),n=d.dataset.door;if(d.classList.contains('open'))return;await walk(d);if(off())return;await knock(d);if(off())return;
    if(d===odd&&!fixed)open();else if(d===odd)held();else hold(d,`<b>“${n}” holds.</b> ${fixed||odd.classList.contains('open')?'':ds.filter(q=>q.classList.contains('held')).length>2?'Keep going. One of them opens.':'Try another one.'}`)});
  $('.shut',W).onclick=async()=>{const off=show.take();shut();await wait(700);if(off())return;await walk(odd);if(off())return;await knock(odd);if(off())return;held();odd.focus({preventScroll:true})}}

// 2. the shared map: by itself it follows one line of notes, from the goal to the finding
const M=$('#try-map');
if(M){const say=$('.tell',M),dots=$$('.dot',M),pick=d=>{dots.forEach(q=>q.setAttribute('aria-pressed',q===d));$$('line',M).forEach(l=>l.classList.toggle('lit',l.dataset.l.split(' ').includes(d.dataset.id)));
    say.innerHTML=`<b>${d.dataset.kind}</b><span>${d.dataset.by}</span><p>${d.dataset.say}</p>`};
  const show=player($('.again',M),[say],$('.map',M),async off=>{for(const id of['g','s1','f2','s2','x']){await show.seen();if(off())return;pick(dots.find(d=>d.dataset.id===id));if(id!=='x')await wait(3000);if(off())return}});
  dots.forEach((d,i)=>{d.onclick=()=>{show.take();pick(d)};d.onkeydown=e=>{const k={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(!k)return;e.preventDefault();show.take();const n=dots[(i+k+dots.length)%dots.length];n.focus();pick(n)}});pick(dots[0])}

// 3. proof: all three or nothing. By itself it loses one, is refused, and gets it back
const P=$('.slots');
if(P){const slots=$$('button',P),say=$('.verdict p'),text=b=>$('span',b),was=slots.map(b=>text(b).textContent),has=b=>b.getAttribute('aria-pressed')==='true';
  const flip=i=>{const b=slots[i],on=!has(b);b.setAttribute('aria-pressed',on);text(b).textContent=on?was[i]:'Missing. Tap to put it back';
    const m=slots.filter(x=>!has(x)).map(x=>x.dataset.n);
    say.textContent=m.length?`Finding not saved, evidence incomplete: ${m.join(' and ')} ${m.length>1?'are':'is'} missing.`:'Finding saved. Anyone on your team can repeat it.'};
  const show=watch(P,async off=>{say.setAttribute('aria-live','off');slots.forEach((b,i)=>{if(!has(b))flip(i)});flip(1);await wait(3400);if(off())return;flip(1);say.setAttribute('aria-live','polite')});
  slots.forEach((b,i)=>b.onclick=()=>{show.take();say.setAttribute('aria-live','polite');flip(i)})}

// 4. fix something, then retest it. By itself the first one is fixed and the second is not, which leaves one for the visitor
const R=$('#try-report');
if(R){const all=$$('[data-retest]',R).map(li=>({li,b:$('button',li),tag:$('.state',li),note:$('.why',li),ends:li.dataset.retest.split(','),n:0,turn:0}));
  const set=(r,t,c,w)=>{r.tag.textContent=t;r.tag.className='tag state '+c;r.note.textContent=w};
  const reset=r=>{r.turn++;r.n=0;r.li.classList.remove('busy','now');r.b.disabled=false;r.b.classList.remove('gone');r.b.textContent='Fix it and retest';set(r,'Open','t-open','Not retested yet.')};
  const test=async(r,hand)=>{const me=++r.turn;r.b.disabled=true;r.li.classList.add('busy');set(r,'Retesting','t-wait','An agent repeats the saved steps.');await wait(1500);if(me!==r.turn)return;r.li.classList.remove('busy');r.b.disabled=false;
    if(r.ends[Math.min(r.n++,r.ends.length-1)]==='fixed'){set(r,'Fixed','t-fix','The saved steps no longer work.');r.b.classList.add('gone');if(hand){r.li.tabIndex=-1;r.li.focus({preventScroll:true})}}
    else{set(r,'Still reproducible','t-open','The saved steps still work, so it stays on the list.');r.b.textContent='Fix it again and retest';if(hand)r.b.focus({preventScroll:true})}};
  const show=player($('.again',$('#report')),all.map(r=>r.note),R,async off=>{all.forEach(reset);await wait(500);for(const r of all){await show.seen();if(off())return;r.li.classList.add('now');await wait(450);r.li.classList.remove('now');if(off())return;await test(r);if(off())return;await wait(1300);if(off())return}});
  all.forEach(r=>r.b.onclick=()=>{show.take();r.li.classList.remove('now');return test(r,true)})}
}
