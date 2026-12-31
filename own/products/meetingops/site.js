{
const $=i=>document.getElementById(i),all=(q,r=document)=>[...r.querySelectorAll(q)],cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,isTall=()=>innerWidth/innerHeight<=1.05;
const make=(t,c,s)=>{const e=document.createElement(t);if(c)e.className=c;if(s)e.textContent=s;return e};
const picked=(id,f)=>{const e=$(id);if(!e)return;const go=()=>f(e.querySelector('input:checked').value);e.addEventListener('change',go);go()};
if(!calm)document.documentElement.classList.add('moves');
const N=120,KEEP=8,film=$('film'),cv=$('c'),cx=cv.getContext('2d'),says=['s0','s1','s2','s3'].map($);
let tall=isTall(),set=0,blobs=[],pics=new Map,busy=new Set,W=0,H=0,cur=0,shown=-1,raf=0,t0=0;
function load(){const mine=++set,dir=`film/${tall?'tall':'wide'}/`,list=[];blobs=[];pics.forEach(p=>p.close());pics.clear();busy.clear();shown=-1;t0=0;if(calm)return;
  const add=i=>{if(!list.includes(i))list.push(i)};for(let i=0;i<14;i++)add(i);for(let i=0;i<N;i+=8)add(i);add(N-1);for(let i=0;i<N;i++)add(i);
  const pull=async()=>{while(list.length&&mine===set){const i=list.shift();try{const r=await fetch(dir+String(i).padStart(3,'0')+'.webp');if(!r.ok)continue;const b=await r.blob();if(mine!==set)return;blobs[i]=b;t0||=performance.now();kick()}catch(e){}}};
  for(let k=0;k<4;k++)pull()}
const closest=(ks,n)=>{let b=-1,q=1e9;for(const k of ks){const d=Math.abs(k-n);if(d<q){q=d;b=+k}}return b};
function want(n){const mine=set;n=closest(Object.keys(blobs),n);if(n<0)return;
  for(const k of pics.keys())if(Math.abs(k-n)>KEEP+4&&k!==shown){pics.get(k).close();pics.delete(k)}
  for(let d=0;d<=KEEP;d++)for(const k of d?[n+d,n-d]:[n])if(blobs[k]&&!pics.has(k)&&!busy.has(k)&&busy.size<5){busy.add(k);createImageBitmap(blobs[k]).then(p=>{busy.delete(k);if(mine!==set)return p.close();pics.set(k,p);kick()},()=>busy.delete(k))}}
const KEY=[[0,0],[.07,.05],[.32,.36],[.44,.42],[.62,.62],[.84,.9],[.92,1],[1,1]],at=p=>{for(let i=1;i<KEY.length;i++)if(p<=KEY[i][0]){const[a,x]=KEY[i-1],[c,y]=KEY[i];return x+(y-x)*(p-a)/(c-a)}return 1};
const size=()=>{const r=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,tall?3:2);W=cv.width=Math.round(r.width*d);H=cv.height=Math.round(r.height*d);barH=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--bar'));shown=-1;still()};
let low=0;const place=(mw,mh,W,H,f)=>{const q=Math.max(W/mw,H/mh),w=mw*q,h=mh*q;if(!tall)return[(W-w)*(innerWidth/innerHeight<=1.5?.45:.62),(H-h)*.6,w,h];
  const h0=w*2000/1080,y0=H>h0?H-h0:(H-h0)*.6;return[(W-w)/2,y0-(h-h0)+cl(low*H-(y0+.53*h0),0,.13*H)*(1-ss(.07,.26,f)),w,h]};
const still=()=>{const p=film.querySelector('picture img'),b=film.querySelector('.stick').getBoundingClientRect(),a=film.querySelector('.act').getBoundingClientRect();low=(a.bottom-b.top+10)/b.height;
  if(!tall){p.removeAttribute('style');return}const[x,y,w,h]=place(1080,2340,b.width,b.height,0);p.style.cssText=`inset:auto;left:${x}px;top:${y}px;width:${w}px;height:${h}px;max-width:none`};
const show=(e,o)=>{e.style.opacity=o;e.style.visibility=o>.01?'visible':'hidden'};
const track=$('sort'),ln=all('.stage li',track),bar=$('bar'),end=$('end');let barH=0;
function draw(){raf=0;const vh=innerHeight,span=film.offsetHeight-vh;let more=false;
  if(scrollY<film.offsetHeight){const p=calm?0:cl(scrollY/span),s=t0?(performance.now()-t0)/1000:0,intro=calm?0:.045*(1-Math.pow(1-cl(s/2.6),2)),goal=Math.max(intro,at(p))*(N-1);
    cur+=(goal-cur)*.2;if(Math.abs(goal-cur)<.05)cur=goal;more=cur!==goal||(!calm&&t0&&s<2.7);const n=Math.round(cur);want(n);const k=closest(pics.keys(),n);
    if(k>=0&&k!==shown){shown=k;const m=pics.get(k),[x,y,w,h]=place(m.width,m.height,W,H,k/(N-1));cx.drawImage(m,x,y,w,h)}
    if(!calm){const f=cur/(N-1);[1-ss(.055,.12,f),ss(.27,.34,f)*(1-ss(.40,.44,f)),ss(.51,.57,f)*(1-ss(.70,.77,f)),ss(.83,.9,f)].forEach((o,i)=>show(says[i],o))}}
  const e=end.getBoundingClientRect().top;bar.classList.toggle('light',scrollY>film.offsetHeight-90&&(e>80||e<-6));
  if(!calm){const r=track.getBoundingClientRect(),g=cl((barH-r.top)/(r.height-vh+barH));if(r.top<vh&&r.bottom>0)ln.forEach((e,i)=>e.style.setProperty('--p',ss(.12+i*.045,.58+i*.045,g).toFixed(4)))}
  if(more)kick()}
const kick=()=>{raf||=requestAnimationFrame(draw)};
addEventListener('scroll',kick,{passive:true});let lw=innerWidth;addEventListener('resize',()=>{if(innerWidth===lw&&tall)return kick();lw=innerWidth;const was=tall;tall=isTall();size();if(was!==tall)load();kick()});
size();load();kick();document.fonts.ready.then(()=>{still();shown=-1;kick()});
const WHO=[['It writes down the whole call.','Choose this only after you told everyone and nobody objected.'],['It captures no sound.','You type, paste or bring in a file.'],['It hears only your microphone.','Use it to practise out loud.']];
$('who').addEventListener('change',e=>{const[a,b]=WHO[e.target.value];$('whosay').replaceChildren(make('p','',a),make('q','',b))});
const lines=all('#talk li');let wait=[];
$('play').onclick=()=>{wait.forEach(clearTimeout);$('call').classList.add('play');$('cs').textContent='Listening';$('play').textContent='Play it again';lines.forEach(l=>l.classList.add('w'));wait=lines.map((l,i)=>setTimeout(()=>l.classList.remove('w'),calm?0:500+i*1100));wait.push(setTimeout(()=>{$('call').classList.remove('play');$('cs').textContent='Ended, sound not kept'},calm?0:1200+lines.length*1100))};
const MB=[['Move the rest to March','needs a check: said as "maybe", may not be a commitment'],['Ship forty units on the twelfth',''],['Drop the second colour','needs a check: said as "might", may not be a commitment']];
picked('mb1',v=>{const[a,b]=MB[v];$('mt').textContent=a;$('mf').replaceChildren(make('span','tag'+(b?' flag':''),b||'Decision, nothing to flag'))});
const TK=[['Send the purchase order','Me, due Friday'],['Confirm the warranty terms','No owner named']];let tk=0;
const next=ok=>{if(tk>=TK.length){tk=0;$('mine').replaceChildren();$('empty').hidden=false}else{if(ok){const l=make('label'),i=make('input');i.type='checkbox';l.append(i,make('span','',TK[tk][0]));const li=make('li');li.append(l);$('mine').append(li);$('empty').hidden=true}tk++}
  const d=tk>=TK.length;$('tt').textContent=d?'All checked.':TK[tk][0];$('tw').textContent=d?'Only the tasks you accepted are on the list':TK[tk][1];$('left').textContent=d?'Done':`${TK.length-tk} to check`;$('yes').textContent=d?'Start again':'Accept';$('no').hidden=d};
$('yes').onclick=()=>next(true);$('no').onclick=()=>next(false);
const qs=all('#asks button');qs.forEach(b=>b.onclick=()=>{qs.forEach(x=>x.setAttribute('aria-pressed',x===b));$('an').textContent=b.dataset.a;$('at').textContent=b.dataset.t;$('at').hidden=!b.dataset.t});
const TP=[['General meeting','Summary','Decisions','Action items','Open questions'],['1:1','Topics','Feedback and concerns','Decisions','Action items','For the next 1:1'],['Standup','Done','Planned','Blockers','Action items'],['Sales call','Summary','Customer needs','Objections and risks','Next steps','Action items','Open questions'],['Client meeting','Client context','Requests','Commitments','Action items','Open questions'],['Engineering','Technical context','Approaches discussed','Technical decisions','Risks and blockers','Action items']];
picked('tp',v=>{const[a,...l]=TP[v];$('nt').textContent=a;$('ns').replaceChildren(...l.map(t=>make('h3','',t)))});
$('md').onclick=()=>{$('ms').textContent='DRAFT, not sent';$('md').textContent='Clear it';const on=$('mail').dataset.on;if(on){delete $('mail').dataset.on;$('ms').textContent='Not written yet';$('md').textContent='Draft it';$('mail').replaceChildren(make('p','none','From this call: one decision, one task and one open question.'));return}
  $('mail').dataset.on=1;$('mail').replaceChildren(...['Hi all,','Thanks for the call. We agreed to ship the first forty units on the twelfth.','I will send the purchase order by Friday.','One question is still open: what are the warranty terms?','[Your name]'].map(t=>make('p','',t)))};
const cloud=()=>{const o=$('cloud').checked;$('pc').classList.toggle('cloud',o);$('cloudsay').textContent=o?'On: parts of the transcript go to the AI service you picked, on your own account.':'Off: your words and your questions stay on this PC.'};$('cloud').onchange=cloud;cloud();
picked('rt',v=>{v=+v;let n=0;all('#old li').forEach(e=>{const g=v&&+e.dataset.d>v;e.classList.toggle('gone',!!g);n+=g?1:0});$('ol').textContent=v?`${n} of 4 would be deleted`:'All 4 kept'});
let f=null,moved=false,dead=false,tried=false,rest=false,asked=false;
const room=()=>{const r=end.getBoundingClientRect();return(Math.min(r.bottom,innerHeight)-Math.max(r.top,0))/Math.min(r.height,innerHeight)},
  file=()=>{const s='film/end-'+(isTall()?'tall':'wide');return{src:s+'.mp4',frames:s+'.json'}};
const start=()=>{dead=false;f.play().then(ok=>{if(!ok){dead=true;f.shown=false}})},hold=()=>{f.pause();f.currentTime=0};
const roll=()=>{if(!f)return;const on=room();
  if(on>.5){if(rest)return;if(!tried){tried=true;if(!f.wants||dead)start()}else if(!dead&&f.wants&&f.paused)start()}
  else if(on<=0){if(tried||rest||f.currentTime>.05){tried=rest=false;hold();f.shown=moved&&!dead;if(f.drawn||dead)start()}}
  else if(on<.3&&rest)tried=rest=false};
const near=()=>{if(calm||asked)return;asked=true;const s=document.createElement('script');s.src='film.js';s.onerror=()=>{asked=false;s.remove()};s.onload=()=>{const{src,frames}=file();f=new Film($('v'),src,{frames});
  f.addEventListener('play',()=>setTimeout(()=>{moved=true;if(room()<=.5&&!tried)hold()}));
  f.addEventListener('ended',()=>{rest=true;f.shown=false});start();roll()};document.head.append(s)};
new IntersectionObserver(([e])=>{if(e.isIntersecting)near()},{rootMargin:'900px'}).observe(end);
addEventListener('scroll',roll,{passive:true});addEventListener('resize',()=>{if(f&&f.src!==file().src){f.drop();Object.assign(f,file());moved=tried=rest=false;start()}roll()});
}
