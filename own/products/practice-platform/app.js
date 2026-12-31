{
const $=i=>document.getElementById(i),clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t;
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const TICK='<span class="tick"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 10.5l4 4 7.5-8.5"/></svg></span>';

/* The film: still pictures on a canvas, chosen by the scroll position.
   at = how far through the section, t = the second of film shown there.
   A still lies under the canvas, so there is always a picture: before the first one is drawn, when files don't come, and when a phone has emptied the canvas in the background. */
const film=$('top'),stick=$('stick'),cv=$('c'),cx=cv.getContext('2d'),caps=[...document.querySelectorAll('.cap')],under=document.querySelector('.stick .still');
const MAP=[[0,0],[.09,.45],[.31,3.8],[.42,4.45],[.52,5.62],[.64,7.0],[.81,10],[.85,10.15],[.97,12],[1,12]], SHOW=[[0,.135],[.27,.45],[.49,.68],[.78,1.1]];
const TOP=[.627,.465,.505,.47]; // how far down the phone picture the object starts, while each line is up
const paper=getComputedStyle(document.documentElement).getPropertyValue('--paper').trim();
let T=[],set='',blob=[],pics=new Map,busy=new Set,W=0,H=0,D=1,cur=0,raf=0,act=-1,last='',room=[0,0,0,0];
const along=(M,u)=>{for(let i=1;i<M.length;i++)if(u<=M[i][0])return mix(M[i-1][1],M[i][1],(u-M[i-1][0])/(M[i][0]-M[i-1][0]));return M.at(-1)[1]};
let wide=1; // 1 once the computer film is in film/ (film.json says so)
const wide1=()=>W<=600?W:W>H?Math.min(W*.5,H*.75):Math.min(W,H*.62), tall=()=>!wide||innerWidth/innerHeight<1.2;
const name=k=>`film/${set}-${String(k).padStart(3,'0')}.webp`;
const near=(k,has)=>{for(let d=0;d<T.length;d++){if(has(k-d))return k-d;if(has(k+d))return k+d}return -1};
const idx=t=>{let k=0;while(k<T.length-1&&T[k+1]<=t+.0005)k++;return k};
const viaImg=async b=>{const i=new Image,u=URL.createObjectURL(b);try{i.src=u;await i.decode();return i}finally{URL.revokeObjectURL(u)}}, toPic=async b=>{try{return await createImageBitmap(b)}catch{return viaImg(b)}};
// a picture stays decoded only while one of the two films is near it: a phone runs out of memory otherwise
let by=-99,on=-1,alt=-1; // the film: the picture it wants, the one it shows, and the nearest one there is when some are missing
const hold=q=>Math.abs(q-by)<=11||q===on||q===alt||fin.need(q), trim=()=>{for(const q of pics.keys())if(!hold(q)){pics.get(q).close?.();pics.delete(q)}};
async function decode(k,again){ if(busy.has(k)||pics.has(k)&&!again||!blob[k])return;busy.add(k);const s=set;
  try{const b=await toPic(blob[k]);if(s!==set||!hold(k))b.close?.();else{pics.get(k)?.close?.();pics.set(k,b);last='';kick();if(k===fin.first)fin.cue()}}catch(e){console.warn('picture',k,e)}busy.delete(k)}
function keep(k,shown){ by=k;on=shown;alt=-1;if(on<0||Math.abs(on-k)>9)alt=near(k,q=>!!blob[q]);trim();
  for(let d=0;d<10;d++){decode(k+d);if(d)decode(k-d)} if(alt>=0)decode(alt) }
async function get(k){ const s=set;if(blob[k])return;try{const r=await fetch(name(k),later());if(!r.ok)throw r.status;const b=await r.blob();if(s===set){blob[k]=b;if(by>=0&&near(by,q=>!!blob[q])===k)alt=k;if(hold(k))decode(k)}}catch(e){console.warn('film',k,e)} }
const later=()=>({signal:window.AbortSignal?.timeout?.(20000)});
async function load(){ set=tall()?'m':'w';blob=[];pics.forEach(b=>b.close?.());pics.clear();tries=0;await rest() }
let tries=0,going=0,again=0;
async function rest(){ if(going===set)return;const s=going=set,n=T.length; // whatever is still missing; tried again a few times, and when the phone is back online
  const q=[...new Set([0,1,2,3,...T.keys()].filter((k,i)=>i<4||k%8===0||k===n-1).concat([...T.keys()]))].filter(k=>k<n&&!blob[k]);
  await Promise.all([0,1,2,3].map(async()=>{while(q.length&&s===set)await get(q.shift())}));if(s!==set)return;going=0;
  clearTimeout(again);if([...T.keys()].some(k=>!blob[k])&&tries<4)again=setTimeout(rest,3000*2**tries++) }
function size(){ W=stick.clientWidth;H=stick.clientHeight;D=Math.min(devicePixelRatio||1,2);cv.width=Math.round(W*D);cv.height=Math.round(H*D);last='';
  // on a phone, move the object down when a line of words needs the space
  if(set==='m'){const h=wide1()*1950/900;room=caps.map((c,i)=>W>H?0:clamp(c.offsetTop+c.offsetHeight+14-(H-h+TOP[i]*h),0,h*.12))}
  stick.style.setProperty('--drop',(set==='m'?room[0]:0)+'px') }
function box(u){
  if(set==='m'){const w=wide1(),h=w*1950/900,m=SHOW.map(([a,b],i)=>[[a,room[i]],[Math.min(b,1),room[i]]]).flat();return{x:W-w-(W>600?(W>H?Math.max(24,W*.29-w/2):Math.min(76,W*.08))*clamp((u-.2)/.12):0),y:H-h+along(m,u),w,h}}
  const s=Math.max(W/1920,H/1080),w=1920*s,h=1080*s;return{x:(W-w)*mix(.34,.70,clamp((u-.09)/.22)),y:(H-h)*.35,w,h} }
let was=0;
function draw(n){
  const dt=n-was<250?Math.max(4,n-was):16.7;was=n; // the same glide at 30, 60 or 120 pictures a second
  raf=0;const r=film.getBoundingClientRect(),u=clamp(-r.top/Math.max(1,r.height-H)),goal=along(MAP,u);
  cur+=(goal-cur)*(1-.78**(dt/16.7));if(Math.abs(goal-cur)<.004)cur=goal;
  const close=r.bottom>-H&&r.top<2*H;if(!close)cur=goal; // more than a screen away it keeps no pictures, and gets them back just before it shows
  const want=idx(cur),k=near(want,q=>pics.has(q)),b=box(u),key=[k,b.x,b.y,W,H].join();if(close)keep(want,k);else{by=-99;on=alt=-1;trim()}
  if(k>=0&&key!==last&&r.bottom>0){last=key;cx.fillStyle=paper;cx.fillRect(0,0,cv.width,cv.height);cx.drawImage(pics.get(k),b.x*D,b.y*D,b.w*D,b.h*D);
    if(b.x>1){const g=cx.createLinearGradient(b.x*D,0,(b.x+b.w*.07)*D,0);g.addColorStop(0,paper);g.addColorStop(1,paper+'00');cx.fillStyle=g;cx.fillRect(b.x*D-1,0,b.w*.07*D+2,cv.height)}
    const e=b.x+b.w;if(set==='m'&&e<W-1){const g=cx.createLinearGradient((e-b.w*.07)*D,0,e*D,0);g.addColorStop(0,paper+'00');g.addColorStop(1,paper);cx.fillStyle=g;cx.fillRect((e-b.w*.07)*D,0,b.w*.07*D+2,cv.height)}
    stick.classList.add('go')}
  if(k<0)Object.assign(under.style,{left:b.x+'px',top:b.y+'px',right:'auto',bottom:'auto',width:b.w+'px',height:b.h+'px'}); // no picture yet: the still keeps clear of the words
  const a=SHOW.findIndex(([p,q])=>u>=p&&u<=q);if(u<.9)cv.dataset.daenaClear='';else delete cv.dataset.daenaClear;
  if(a!==act){act=a;caps.forEach((c,i)=>c.classList.toggle('on',i===a))}
  fin.look();if(cur!==goal)kick() }
const kick=()=>{if(!calm)raf||=requestAnimationFrame(draw)};

const WIDE=[727,62,820,820]; // where the mark lies in the computer pictures
/* the last small move, lower down: the hour drops in again and becomes the logo, which turns over once while the sand runs down again.
   It plays by itself each time it comes into view, from above or from below: 3.9 seconds by the clock, however slow the phone is. */
const fin={c:$('fin'),x:$('fin').getContext('2d'),first:0,end:0,near:0,visit:0,on:0,run:0,at:0,shown:0,
  still(v){this.c.parentNode.classList.toggle('live',!v)}, // the still under it shows whenever this canvas has nothing better
  need(k){return !!this.near&&(k===this.first||k===this.end||!!this.on&&(k===this.shown||k>=this.at&&k<=this.at+9))},
  crop(){return set==='m'?[0,922,900,900]:WIDE},
  paint(k){const b=pics.get(k);if(b){const[x,y,w,h]=this.crop();this.x.drawImage(b,x,y,w,h,0,0,900,900);return 1}},
  bare(){this.x.clearRect(0,0,900,900);this.still(1)},
  cue(){if(!this.visit&&this.near){if(this.paint(this.first))this.still(0);else decode(this.first)}}, // its first picture, laid down while it is out of sight
  look(){if(!T.length)return;const r=this.c.getBoundingClientRect(),near=r.top<H*1.7&&r.bottom>H*-.7; // called with every move of the page
    if(near!==!!this.near){this.near=near;if(near){decode(this.end);this.cue()}else trim()}
    if(r.top>=H||r.bottom<=0){if(this.visit)this.leave()}else if(r.top<H*.7&&r.bottom>H*.3)this.play()},
  leave(){this.run++;this.on=this.visit=0;trim();this.cue()},
  close(){this.on=0;if(!this.paint(this.end))this.x.clearRect(0,0,900,900);this.still(1);trim()},
  back(){if(this.on)return;if(this.visit)return this.close();this.bare();this.cue()},
  play(){if(this.visit||!T.length)return;this.visit=this.on=1;const run=++this.run;let from=0,t0=0;this.at=this.shown=this.first;const go=n=>{
    if(run!==this.run)return;trim();for(let k=this.at;k<=Math.min(this.end,this.at+9);k++)decode(k);decode(this.end);
    if(!t0){from||=n;if(!pics.has(this.first)||!pics.has(this.first+6))return n-from<5000?requestAnimationFrame(go):this.close(); // too late for this visit: the logo simply stands there
      this.still(0);t0=n}
    const t=7.7+(n-t0)/1000*1.1;if(t>=12)return this.close();
    this.at=idx(t);let k=this.at;while(k>this.shown&&!pics.has(k))k--;this.shown=k;this.paint(k);requestAnimationFrame(go)};requestAnimationFrame(go)}};

// back from the background, or online again: draw at once, also when nobody scrolls, then make the pictures in view anew
function back(){ if(calm||document.hidden)return;cancelAnimationFrame(raf);raf=0;last='';kick();fin.back();if(T.length){const k=idx(cur);for(const q of[k,k-1,k+1,fin.first,fin.end])if(hold(q))decode(q,1);tries=0;rest()}else list() }
let asked=0,tried=0;
async function list(){ if(asked||T.length)return;asked=1;try{const r=await fetch('film.json',later());if(!r.ok)throw r.status;const m=await r.json();wide=m.wide;T=m.times;fin.first=T.findIndex(t=>t>=7.7);fin.end=T.length-1;load();size();kick();}
  catch(e){console.warn('film list',e);if(tried<4)setTimeout(list,2000*2**tried++)}asked=0 }
if(calm){const p=document.querySelector('.poster');p.src=p.dataset.src;caps.forEach(c=>c.classList.add('on'))}
else{set=tall()?'m':'w';size();document.fonts?.ready.then(()=>{size();kick()});kick();list();
  addEventListener('scroll',kick,{passive:true});
  addEventListener('resize',()=>{if((tall()?'m':'w')!==set){if(T.length)load();else set=tall()?'m':'w';W=0}if(stick.clientWidth!==W||Math.abs(stick.clientHeight-H)>1)size();kick()});
  if(window.ResizeObserver)new ResizeObserver(kick).observe(document.documentElement); // something opened or closed and moved the rest
  document.addEventListener('visibilitychange',back);addEventListener('pageshow',e=>{if(e.persisted)back()});addEventListener('online',back);
  for(const c of[cv,fin.c])c.addEventListener('contextrestored',back)}

/* menu: the shared one, mas-menu.js. It gets a hairline once the film is past, and its dot while one of the parts it lists is on screen */
const bar=$('bar'),ids=[...bar.querySelectorAll('[slot=own]')].map(a=>a.hash.slice(1));let ready=0,at='';
function where(){ bar.classList.toggle('on',film.getBoundingClientRect().bottom<90);if(!ready)return;
  const m=innerHeight*.45,now=$(ids[0]).getBoundingClientRect().top<m&&$('stands').getBoundingClientRect().top>=m?'own':'';if(now!==at)bar.here=at=now }
addEventListener('scroll',where,{passive:true});customElements.whenDefined('mas-menu').then(()=>{ready=1;where()});
// away from mas-ai.co, a link to another site opens beside this page
document.addEventListener('click',e=>{const a=e.composedPath().find(n=>n.href);if(a&&a.origin!==location.origin&&/^http/.test(a.protocol))a.target='_blank'},true);

/* requests: the teacher's side, then the client's */
const req=$('req'),EX='<small class="ex">An example with invented data.</small>',head=(a,b)=>`<div class="t"><b>${a}</b><small>${b}</small></div>`;
const rows=[['Tue 11:00','Fits. 55 min of driving.','Tuesday, 11:00 to 12:00'],['Wed 10:30','Fits. 26 min of driving.','Wednesday, 10:30 to 11:30'],['Fri 11:00','Tight. 55 min of driving.','Friday, 11:00 to 12:00']];
const say={
  ask:()=>head('Maya asks for an hour','Request')+`<div class="ask"><p>In person, at home. Maya suggested Tuesday at 10:45, and you’d be late.</p><small>These times work:</small></div><div class="times">${rows.map((r,i)=>`<button type="button" data-go="sent" data-n="${i}"><span><b>${r[0]}</b><small>${r[1]}</small></span><em>Offer</em></button>`).join('')}</div><div class="links"><button type="button" data-go="no">Say no with a note</button></div>`+EX,
  sent:n=>head('Maya’s email','What the client gets')+`<h3>${rows[n][2]}</h3><p style="margin-top:8px">Your teacher can come to you then.</p><button class="btn l" type="button" data-go="yes" data-n="${n}">Yes, book it</button><div class="links"><button type="button" data-go="ask">Back to the request</button></div>`+EX,
  yes:n=>head('Booked','Your side')+`<div class="done">${TICK}<div><h3>${rows[n][2]}</h3><p style="margin-top:6px">Maya, at home. The drives and your break are kept free around it.</p></div></div><div class="links"><button type="button" data-go="ask">Start again</button></div>`+EX,
  no:()=>head('You said no','Maya’s email')+'<p>“I can’t make those times this week. Could you do a morning the week after?”</p><p style="margin-top:12px;color:var(--soft)">Nothing is booked, and Maya can ask again.</p><div class="links"><button type="button" data-go="ask">Start again</button></div>'+EX};
const step=(el,S,k)=>{el.innerHTML=S[k](0);el.onclick=e=>{const b=e.target.closest('[data-go]');if(!b)return;const h=el.offsetHeight;el.innerHTML=S[b.dataset.go](+b.dataset.n||0);(el.querySelector('[data-go]')||el).focus?.({preventScroll:true})}};
step(req,say,'ask');

/* classes: a full one */
const card=(m,b)=>head('Slow Flow','Tuesday, 1:15 PM')+m+b+EX;
step($('cls'),{full:()=>card('<h3>This class is full.</h3><p style="margin-top:6px;color:var(--soft)">You can wait for a place. You don’t need an account.</p>','<button class="btn l" type="button" data-go="wait">Join the waitlist</button>'),
  wait:()=>card(`<div class="done">${TICK}<div><h3>You’re on the list.</h3><p style="margin-top:6px;color:var(--soft)">If a place opens, the next person in line gets an email.</p></div></div>`,'<button class="btn q" type="button" data-go="open">Someone cancels</button>'),
  open:()=>card('<h3>A place has opened.</h3><p style="margin-top:6px;color:var(--soft)">It isn’t held for you, so book it soon if you still want it.</p>','<button class="btn l" type="button" data-go="in">Book my place</button>'),
  in:()=>card(`<div class="done">${TICK}<div><h3>You have a place.</h3><p style="margin-top:6px;color:var(--soft)">Your email has a link to cancel if you can’t come.</p></div></div>`,'<div class="links"><button type="button" data-go="full">Start again</button></div>')},'full');

/* who sees what */
const SAYS=['You see the whole day, with both drives and your break already counted.','Maya sees one hour. Clients can suggest up to three times, and they never see the rest of your day.','The studio sees that you’re busy. There’s no name and no address, and nothing for them to install.'];
const seg=[...$('seg').children],eye=[...$('eye').children];
seg.forEach((b,i)=>b.onclick=()=>{seg.forEach((q,n)=>q.setAttribute('aria-pressed',n===i));eye.forEach((q,n)=>q.classList.toggle('on',n===i));$('says').textContent=SAYS[i]});

/* connections: what each one adds to the day */
const sw=[...$('sw').querySelectorAll('button')];
function day(){const on=Object.fromEntries(sw.map(b=>[b.dataset.k,b.getAttribute('aria-pressed')==='true'])),L=[['9:00','Morning Flow']];
  L.push(['11:00','Maya, at home',on.map&&'25 min drive there, 30 to the next class',on.mail&&'Maya got a reminder yesterday']);L.push(['1:15','Slow Flow']);
  if(on.cal)L.push(['3:00','Busy','Read from your own calendar']);L.push(['5:00','Jo, online',on.meet&&'Meet link ready',on.mail&&'Jo got a confirmation']);
  $('wday').innerHTML=(on.ping?'<p class="nudge">A request is waiting for your answer.</p>':'')+head('Tuesday','Your day')+`<ul>${L.map(([t,n,...x])=>`<li><span>${t}</span><span><b>${n}</b>${x.filter(Boolean).map(e=>`<em>${e}</em>`).join('')}</span></li>`).join('')}</ul>`+EX}
sw.forEach(b=>b.onclick=()=>{b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true');day()});day();

/* drives: the same sums as the app. Class ends 10:15, next one starts 1:15, set-up 5, less than 5 spare is tight */
const clock=m=>{const h=Math.floor(m/60);return(h>12?h-12:h)+':'+String(m%60).padStart(2,'0')},A=540,Z=855,END=615,NEXT=795,SET5=5,LEN=60;
const check=(s,d1,d2,b)=>{const p=s-(END+b+d1+SET5),q=NEXT-SET5-d2-b-(s+LEN);return{p,q,k:Math.min(p,q)<0?'no':Math.min(p,q)<5?'tight':'fits'}};
const min=n=>n===1?'1 minute':n+' minutes';
function sums(){
  const d1=+$('d1').value,d2=+$('d2').value,b=+$('bk').value,R=[...document.querySelectorAll('#pick input')],s=+R.find(r=>r.checked).value;$('o1').textContent=d1+' min';$('o2').textContent=d2+' min';$('o3').textContent=b+' min';
  let n=0;R.forEach(r=>{const c=check(+r.value,d1,d2,b);r.parentElement.className=c.k==='no'?'':'ok';if(c.k!=='no')n++});
  const c=check(s,d1,d2,b),t=clock(s),more=n?`${['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine'][n]} of the nine start times ${n===1?'works':'work'}.`:'None of the nine start times works.';$('verdict').className='verdict '+c.k;
  $('verdict').innerHTML=c.k==='no'?`<b>${t} ${c.p<0&&c.q<0?'can’t work':c.p<0?'is too early':'is too late'}.</b><p>You’d be ${[c.p<0&&min(-c.p)+' late for Maya',c.q<0&&min(-c.q)+' late for Slow Flow'].filter(Boolean).join(' and ')}. ${more}</p>`:`<b>${t} ${c.k==='tight'?'is tight':'works'}.</b><p>You’d have ${c.p?min(c.p):'nothing'} to spare before Maya and ${c.q?min(c.q):'nothing'} before Slow Flow. ${more}</p>`;
  const pc=m=>(m-A)/(Z-A)*100,el=(c,a,z,t='')=>`<div class="${c}" style="left:${pc(a)}%;width:${Math.max(0,pc(z)-pc(a))}%">${t}</div>`;
  const I=[['m',s-SET5-d1-b,s,d1>=15?d1:''],['m',s+LEN,s+LEN+b+d2+SET5,d2>=15?d2:''],['c',A,END,'Morning Flow'],['c',NEXT,Z,'Slow Flow'],['h',s,s+LEN,'Maya']];
  if(s-SET5-d1-b<END)I.push(['x',Math.max(A,s-SET5-d1-b),END]);if(s+LEN+b+d2+SET5>NEXT)I.push(['x',NEXT,Math.min(Z,s+LEN+b+d2+SET5)]);
  $('day').innerHTML=I.map(i=>el(...i)).join('') }
$('try').addEventListener('input',sums);sums();

/* your week: the answers go into an email in the visitor's own email app. This page sends and keeps nothing. */
const form=$('form'),TO=form.getAttribute('action').slice(7),SUBJECT='Practice Platform: my week';
const ASK=[...form.querySelectorAll('fieldset')].map(f=>[f.querySelector('legend').textContent,()=>f.querySelector('input:checked')?.value||'']).concat([['What do you use for bookings now?',()=>$('tool').value.trim().replace(/\r\n?/g,'\n').replace(/[\ud800-\udfff]/gu,'')]]);
function mail(){ const got=ASK.map(([q,a])=>[q,a()]);if(!got.some(([,a])=>a))return;
  const body='My answers:\n\n'+got.map(([q,a])=>q+'\n'+(a||'(no answer)')).join('\n\n')+'\n';
  return{link:`mailto:${TO}?subject=${encodeURIComponent(SUBJECT)}&body=${encodeURIComponent(body.replace(/\n/g,'\r\n'))}`,text:`To: ${TO}\nSubject: ${SUBJECT}\n\n${body}`} }
function fill(){const m=mail();if(m){$('again').href=m.link;$('copy').value=m.text}return m}
form.onsubmit=e=>{e.preventDefault();$('need').textContent='';$('took').textContent='';
  if(!fill()){$('box').hidden=true;$('said').textContent='';setTimeout(()=>{$('need').textContent='Please answer at least one question first.'},50);return}
  $('box').hidden=false;setTimeout(()=>{$('said').textContent='Your email app should be open now. Press Send there. We get nothing until you do.'},150);$('again').click()};
form.addEventListener('input',e=>{if(e.target===$('copy'))return;$('need').textContent='';$('took').textContent='';if(!$('box').hidden)fill()}); // the copy below never falls behind the answers
$('take').onclick=async()=>{const c=$('copy'),say=t=>{$('took').textContent=t};say('');
  try{await navigator.clipboard.writeText(c.value);say('Copied. Paste it into a new email.')}catch{c.focus();c.setSelectionRange(0,c.value.length);let ok=false;try{ok=document.execCommand('copy')}catch{}say(ok?'Copied. Paste it into a new email.':'The text is selected. Copy it from there.')}};

where();
}
