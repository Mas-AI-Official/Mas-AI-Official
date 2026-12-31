{const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],TAU=Math.PI*2;
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,ez=t=>(t=cl(t),t*t*t*(t*(t*6-15)+10));
/* ---------- build the page from products.js */
const menus=sub=>$('a.lock').setAttribute('href',sub?url(''):'#top');menus(false);
$('#lamps').innerHTML=lampsHTML();
$('#services-part').innerHTML=servicesHTML();$('#see').textContent=PRICES?'Services and prices':'See our services';
$('#products').innerHTML=sections();
const S=PRODUCTS.map(p=>{const el=$('#'+p.id);return{p,el,st:$('.st',el),pic:$('.pic',el),cv:$('.pic canvas:not(.tv)',el),nt:$('.nt',el),f:p.film,cur:0,auto:0,img:[],ld:0,last:-9}});
const V=(()=>{const el=$('#services');return{p:SVP,el,st:$('.st',el),pic:$('.pic',el),cv:$('.pic canvas',el),f:SVP.film,cur:0,img:[],ld:0,last:-9,li:$$('.svl li',el),k:0,K:0}})(),WS=$('#websites'),SH=$$('.site',WS).map(el=>({el:$('.scr',el),cv:$('canvas',el),id:el.dataset.site,img:[],ld:0,last:''}));
/* ---------- each section loads once, from left to right: section-motion.js, shared by all our sites and used as it is */
const SM=self.sectionMotion;if(SM)SM.own=true;
/* ---------- film stills */
const pull=async s=>{if(s.ld||s.f.kind=='studio'||performance.now()<(s.wait||0))return;s.ld=1;try{const d=await(await fetch(src(`a/${s.f.src||s.p.id}.json`))).json(),all=[],put=(k,b)=>{const m=new Image();m.src='data:image/webp;base64,'+b;all.push(m.decode().then(()=>{s.img[k]=m},()=>{}))};if(d.bare)put('b',d.bare);d.f.forEach((b,i)=>{if(!still||i==(s.f.forms?8:d.f.length-1))put(i,b)});await Promise.all(all);if(!Object.keys(s.img).length)throw 0;s.img.ok=1;s.last=-9}catch{s.ld=0;s.wait=performance.now()+6e3}};
/* one site's pictures: they change as its screen passes, and go back when you scroll up. A phone gets the phone version */
const reel=async s=>{const k=s.id+(tall&&!s.el.closest('.wide')?'-p':'');if(s.ld==k||still||performance.now()<(s.wait||0))return;s.ld=k;s.img=[];s.n=0;s.last='';try{const f=(await(await fetch(src(`a/site-${k}.json`))).json()).f;if(s.ld!=k)return;f.forEach((b,i)=>{const m=new Image();m.src='data:image/webp;base64,'+b;m.decode().then(()=>{if(s.ld!=k)return;s.img[i]=m;s.last='';if(!i&&s.cv.width!=m.width){s.cv.width=m.width;s.cv.height=m.height}},()=>{})});s.n=f.length}catch{s.ld=0;s.wait=performance.now()+6e3}};
const near=(s,i)=>{for(let d=0;d<s.f.n;d++){if(s.img[i-d])return s.img[i-d];if(s.img[i+d])return s.img[i+d]}};
/* the still picture in the page stays until the film can be drawn. A film that comes late, with its part already in view, plays through once by itself */
const paint=s=>{if(!s.img.ok){s.late=1;return}if(!s.rd){s.rd=1;if(s.late&&s.auto!==undefined&&s.pic.getBoundingClientRect().top<innerHeight*.6){if(!s.f.forms)s.auto=s.cur=.25}s.pic.classList.add('rd')}const x=s.cv.getContext('2d'),W=s.cv.width,H=s.cv.height,q=s.cur,key=q<=0?-1:Math.round(q*4000);if(key==s.last)return;s.last=key;x.clearRect(0,0,W,H);
 if(s.f.kind=='disc'){if(q<=0)return;const o=ez(q/.22),im=near(s,Math.round(cl((q-.06)/.94)*(s.f.n-1)));if(!im){s.last=-9;return}x.save();x.beginPath();x.arc(W/2,H/2,mix(W*s.f.r*.9,W/2-1,o),0,TAU);x.clip();x.drawImage(im,0,0,W,H);x.fillStyle=s.p.ink;x.globalAlpha=1-ez(q/.16);x.fillRect(0,0,W,H);x.restore();return}
 const im=q<=0||s.f.forms&&q>=1?(s.f.bare?s.img.b:null):near(s,Math.round(q*(s.f.n-1)));if(im)x.drawImage(im,0,0,W,H);else if(q>0&&!(s.f.forms&&q>=1))s.last=-9};
const card=(s,q)=>{const v=$('.v',s.pic),[a,b]=$$('.s',s.pic),w=v.offsetWidth,h=v.offsetHeight,o=ez(q/.34),r=42,sd=ez((q-.38)/.5);v.style.visibility=q>0?'':'hidden';v.style.clipPath=o<1?`inset(${mix(h/2-r,0,o)}px ${mix(w/2-r,0,o)}px round ${mix(r,22,o)}px)`:'';$$('img,canvas',v).forEach(e=>e.style.opacity=ez((q-.08)/.26));
 const W=s.pic.offsetWidth,dx=Math.min(W*.5-a.offsetWidth*.5+W*.02,W*.36);a.style.visibility=b.style.visibility=q>.3?'':'hidden';a.style.transform=`translate(${-dx*sd}px,${-h*.13*sd}px) rotate(${-6*sd}deg)`;b.style.transform=`translate(${dx*sd}px,${h*.13*sd}px) rotate(${5*sd}deg)`};
/* ---------- canvas and sizes */
const c=$('#net'),x=c.getContext('2d'),hero=$('#top'),mark=$('#mark'),lamps=$$('.lamp'),end=$('#end'),em=$('#endmark'),bar=$('#bar');let W=0,H=0,tall=false,lx=[];
const size=()=>{W=document.documentElement.clientWidth;H=innerHeight;const h=c.offsetHeight,q=Math.min(devicePixelRatio||1,3,Math.sqrt(7e6/(W*h)));c.width=Math.round(W*q);c.height=Math.round(h*q);x.setTransform(q,0,0,q,0,0);tall=W<=860;const m=Math.max(24,(W-1306)/2),g=tall?4:9,x0=tall?9:Math.max(16,m-86);lx=PRODUCTS.map((_,i)=>x0+(5-i)*g);S.forEach(s=>{s.last=-9;
 // on a phone the picture takes the room its words leave, so it never covers a button
 const t=$('.t',s.el),I=s.st.firstElementChild,room=s.st.offsetHeight-t.offsetTop-t.offsetHeight-(s.f.edge?42:26);s.pic.style.width=tall&&!still&&t.offsetHeight?Math.min(I.clientWidth-parseFloat(getComputedStyle(I).paddingLeft)-22,room*900/1020)+'px':''});V.last=-9;$$('.lamp').forEach(l=>l.w=0);
 // at the end of the services film the lights go back to their lanes while it is still pinned. On a phone the film ends on six balls, and Web design comes up into the empty picture. A wider screen keeps the finished picture, and the lights come out of its top
 V.up=V.out=0;V.end=tall?1:.885;const sh=V.st.offsetHeight;if(!still&&sh&&getComputedStyle(V.st).position=='sticky'){if(tall){V.up=cl(sh-($('.act',V.el).getBoundingClientRect().bottom-V.st.getBoundingClientRect().top+58)+parseFloat(getComputedStyle(WS).paddingTop),0,sh*.76);V.out=V.up}else V.out=H*.3}V.el.style.setProperty('--out',V.out+'px');WS.style.setProperty('--up',V.up+'px')};addEventListener('resize',size);document.fonts?.ready.then(()=>size());
/* ---------- the spin */
const BASE=1/9000;let ang=-.35,dir=1,vel=BASE,stop=false,drag=null,moved=0,ptr=null,focus=-1,ea=0,et=0;
const ring=(r,k=1)=>{const h=hero.offsetHeight,R=Math.min(W*.42,h*.42);const sm=tall&&h<=680;return{cx:W/2,cy:r.top+h*(sm?.43:tall?.47:.46),rx:tall?W*.5-26:Math.min(R*1.35,W/2-136),ry:tall?Math.min(W*.53,h*(sm?.27:.33)):R*.62,R}};
const pos=(g,t)=>[g.cx+Math.cos(t)*g.rx,g.cy+Math.sin(t)*g.ry];
const at=e=>{const g=ring(hero.getBoundingClientRect());return Math.atan2((e.clientY-g.cy)/g.ry,(e.clientX-g.cx)/g.rx)};
hero.addEventListener('pointerdown',e=>{if(e.button)return;drag={id:e.pointerId,a:at(e),x:e.clientX,y:e.clientY,t:performance.now()};moved=0;off=drag.a-ang});
addEventListener('pointermove',e=>{ptr=e.pointerType=='mouse'?[e.clientX,e.clientY]:null;if(!drag||e.pointerId!=drag.id)return;moved=Math.max(moved,Math.hypot(e.clientX-drag.x,e.clientY-drag.y));if(moved<7)return;hero.classList.add('grab');const a=at(e),n=performance.now();let d=a-drag.a;d-=TAU*Math.round(d/TAU);ang+=d;const v=d/Math.max(8,n-drag.t);vel=mix(vel,cl(v,-.012,.012),.5);if(Math.abs(d)>.002)dir=Math.sign(d);drag.a=a;drag.t=n});
const up=()=>{drag=null;hero.classList.remove('grab')};addEventListener('pointerup',up);addEventListener('pointercancel',up);
hero.addEventListener('click',e=>{if(moved>=7){e.preventDefault();e.stopPropagation()}},true);hero.addEventListener('dragstart',e=>e.preventDefault());
const hint=()=>$('#hint').textContent=stop?'Stopped. Press the M to start them again.':innerWidth<=860?'Six products of our own. Press a light.':'The six lights are our own products. '+(still?'Press one to open it.':'Drag to spin, or press one.');
const halt=()=>{stop=!stop;for(const b of[mark,$('#pause')]){b.setAttribute('aria-pressed',stop);b.setAttribute('aria-label',stop?'Start the lights':'Stop the lights')}hint()};mark.onclick=halt;$('#pause').onclick=halt;addEventListener('resize',hint);hint();
lamps.forEach((l,i)=>{l.onfocus=()=>{if(l.matches(':focus-visible'))focus=i};l.onblur=()=>focus=-1});
/* ---------- the M follows the ring: it leans towards the light you hold, further when you spin faster, and swings back */
let lean=null,on=!still&&FOLLOW,off=-Math.PI/2+.35,lx1=0,ly1=0,vx=0,vy=0;const RGB=PRODUCTS.map(p=>p.glow.split(',').map(n=>n/255));
if(on&&self.LEAN){const f=document.createElement('canvas');f.className='lean';f.addEventListener('webglcontextlost',()=>{lean=null;mark.classList.remove('live')});LEAN(f,{pic:src('emblem.webp'),raised:src('emblem-raised.webp')}).then(d=>{mark.append(f);lean=d;show(on)}).catch(()=>{})}
const show=v=>{on=v;mark.classList.toggle('live',!!lean&&v)};
const follow=(dt,g,h)=>{if(!lean||h>=.999)return;const u=dt/1000,sp=cl(Math.abs(vel)/BASE,0,60),k=on?1-ez(h*5):0,am=k*(drag&&moved>=7?.12:.042)+k*.085*ez((sp-1.5)/26),t=ang+off,X=Math.cos(t)*am,Y=Math.sin(t)*am*.8;
 vx+=((X-lx1)*62-vx*9)*u;vy+=((Y-ly1)*62-vy*9)*u;lx1+=vx*u;ly1+=vy*u;
 lean(lx1,ly1,PRODUCTS.map((_,i)=>{const a=ang+i*TAU/6;return[Math.cos(a),Math.sin(a),RGB[i]]}),.5*k)};
/* ---------- drawing: bright on the blue, solid on the paper */
const zones=(hb,et,f)=>{const Z=[[-20,hb,1],[hb,et,0],[et,H+200,1]];for(const[a,b,d]of Z){if(b<=0||a>=H+100||b<=a)continue;x.save();x.beginPath();x.rect(0,Math.max(a,-20),W,Math.min(b,H+200)-Math.max(a,-20));x.clip();f(d);x.restore()}};
const line=(p,pts,dark,al,w)=>{x.globalAlpha=al;x.lineCap='round';x.lineJoin='round';x.beginPath();pts.forEach((q,i)=>x[i?'lineTo':'moveTo'](q[0],q[1]));if(dark){x.strokeStyle=`rgba(${p.glow},.2)`;x.lineWidth=w*4;x.stroke();x.strokeStyle=`rgb(${p.glow})`}else x.strokeStyle=p.ink;x.lineWidth=w;x.stroke();x.globalAlpha=1};
const lamp=(p,X,Y,r,dark,al=1)=>{x.globalAlpha=al;if(dark){const k=p.glow,g=x.createRadialGradient(X,Y,r*.8,X,Y,r*4.4);g.addColorStop(0,`rgba(${k},.5)`);g.addColorStop(.4,`rgba(${k},.13)`);g.addColorStop(1,`rgba(${k},0)`);x.fillStyle=g;x.beginPath();x.arc(X,Y,r*4.4,0,TAU);x.fill();x.fillStyle=`rgb(${k})`;x.beginPath();x.arc(X,Y,r,0,TAU);x.fill();x.fillStyle='rgba(255,255,255,.92)';x.beginPath();x.arc(X,Y,r*.42,0,TAU);x.fill()}
 else{x.fillStyle=p.ink;x.beginPath();x.arc(X,Y,r,0,TAU);x.fill();const g=x.createRadialGradient(X-r*.35,Y-r*.4,0,X-r*.1,Y-r*.1,r*1.25);g.addColorStop(0,'rgba(255,255,255,.55)');g.addColorStop(.35,'rgba(255,255,255,.08)');g.addColorStop(1,'rgba(10,10,40,.28)');x.fillStyle=g;x.beginPath();x.arc(X,Y,r,0,TAU);x.fill()}x.globalAlpha=1};
const wash=(p,X,Y,q,al)=>{const g=x.createRadialGradient(X,Y,0,X,Y,q);g.addColorStop(0,`rgba(${p.glow},${.2*al})`);g.addColorStop(.35,`rgba(${p.glow},${.085*al})`);g.addColorStop(1,`rgba(${p.glow},0)`);x.fillStyle=g;x.fillRect(X-q,Y-q,q*2,q*2)};
const trail=(p,g,th,L,al)=>{if(al<=0)return;const N=26,n=t=>{const u=Math.cos(t)/g.rx,v=Math.sin(t)/g.ry,m=Math.hypot(u,v);return[u/m,v/m]};x.globalAlpha=al;x.fillStyle=`rgb(${p.glow})`;x.beginPath();for(const s of[1,-1])for(let j=s>0?0:N;s>0?j<=N:j>=0;j+=s){const t=th-L*j/N,[a,b]=pos(g,t),[u,v]=n(t),h=2.6*(1-j/N)**.8*s;x[s>0&&!j?'moveTo':'lineTo'](a+u*h,b+v*h)}x.fill();x.globalAlpha=1};
const cub=(a,b,c,d,n=30)=>Array.from({length:n+1},(_,i)=>{const t=i/n,u=1-t;return[0,1].map(k=>u*u*u*a[k]+3*u*u*t*b[k]+3*u*t*t*c[k]+t*t*t*d[k])});
const cut=(P,L)=>{const o=[P[0]];let l=0;for(let i=1;i<P.length;i++){const d=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);if(l+d>=L){const t=(L-l)/(d||1);o.push([mix(P[i-1][0],P[i][0],t),mix(P[i-1][1],P[i][1],t)]);return o}l+=d;o.push(P[i])}return o};
const len=P=>P.reduce((s,q,i)=>i?s+Math.hypot(q[0]-P[i-1][0],q[1]-P[i-1][1]):0,0);
const land=s=>{const b=(s.f.kind=='disc'?s.cv:s.pic).getBoundingClientRect();return[b.left+b.width*s.f.at[0],b.top+b.height*s.f.at[1],s.f.kind=='studio'?42:b.width*s.f.r]};
/* from the lane, across, and down into the picture */
const branch=(X,from,yt,A)=>{const r=Math.min(tall?34:70,Math.max(4,(A[1]-yt)*.9),Math.abs(A[0]-X)/2);return[[X,from],[X,Math.max(from,yt-r)],...cub([X,yt-r],[X,yt-r*.45],[X+r*.45,yt],[X+r,yt],14),...cub([A[0]-r,yt],[A[0]-r*.45,yt],[A[0],yt+r*.45],[A[0],yt+r],14),[A[0],A[1]]]};
/* and the way back: along the same line, round the corner, and down the lane to where it waits */
const leave=(X,yt,A,Yh,q)=>{const r=Math.min(tall?24:46,Math.abs(A[0]-X)/2),d=Math.min(yt+r,Math.max(Yh,yt-r)),R=[...cub([A[0],A[1]],[A[0],Math.min(A[1],yt+r)],[A[0],yt],[A[0]-r,yt],20),...cub([X+r,yt],[X+r*.45,yt],[X,mix(yt,d,.4)],[X,d],14),[X,Yh]],P=cut(R,len(R)*q),l=P[P.length-1],a=Math.min(yt-r,l[1]);
 return[[X,-30],...(l[0]>X+.5?l[0]>=X+r?[[X,a],...cub([X,yt-r],[X,yt-r*.45],[X+r*.45,yt],[X+r,yt],14),...R.slice(0,21).reverse().filter(k=>k[0]<l[0])]:cub([X,a],[X,mix(a,l[1],.55)],[mix(X,l[0],.45),l[1]],l,14):[]),l]};
/* the six lights go into the services film as its six balls, and come out of it again. Where the balls hang, and how big they are, in the picture */
const BALL=[.849,.7094,.5694,.43,.2906,.1511].map(x=>[x,.2422]),BR=.046;
const services=dt=>{const r=V.el.getBoundingClientRect(),sh=V.st.offsetHeight,span=Math.max(1,r.height-sh),e=(H-r.top)/H;V.top=r.top;V.bot=r.bottom;V.pp=-r.top/span;if(e>-1.4&&r.bottom>-H)pull(V);
 V.K=still?0:ez((e-.45)/.52);{const a=H+V.out,b=tall&&V.up?H+V.up*.36:H*.9;V.O=still?0:cl((a-r.bottom)/(a-b))}if(e<=0||r.bottom<=0)return;V.cv.style.opacity=tall?1-ez(V.O*1.3):1;
 const w=still?1/9:cl((V.pp*span/Math.max(1,span-V.out)-.015)/.97)*V.end;V.cur=still||Math.abs(w-V.cur)<.0006?w:mix(V.cur,w,1-Math.exp(-dt/80));if(w==0&&V.cur<.001)V.cur=0;if(w==V.end&&V.cur>w-.001)V.cur=w;paint(V);
 const k=cl(Math.round(V.cur*9-.12)-1,0,7);if(k!=V.k){V.k=k;V.li.forEach((l,i)=>l.classList.toggle('on',i==k));if(!V.img.ok){/* no film: a still for each job */const m=new Image();m.onload=()=>{if(V.k==k)$('.fs',V.pic).src=m.src};m.src=src(`a/film-services${k?'-'+(k+1):''}.webp`)}}
 V.el.style.setProperty('--at',cl((V.cur*9-.5)/Math.min(8,V.end*9-.5)))};
const sites=()=>{if(still)return;for(const s of SH){const r=s.el.getBoundingClientRect();if(r.top>H*2.2||r.bottom<-H)continue;reel(s);if(!s.n||r.top>H||r.bottom<0)continue;
 const go=cl((H*.78-r.top)/(H*.62+r.height*.5))*(s.n-1),i=Math.min(s.n-2,Math.floor(go)),t=ez((go-i-.3)/.4),a=s.img[i],b=s.img[i+1],key=i+t.toFixed(2);if(key==s.last||!a||!b)continue;s.last=key;const x=s.cv.getContext('2d');x.globalAlpha=1;x.drawImage(a,0,0,s.cv.width,s.cv.height);if(t>0){x.globalAlpha=t;x.drawImage(b,0,0,s.cv.width,s.cv.height)}}};
/* ---------- one frame */
let T=0,lit='',PG=null,y0=0;
/* an iPhone may drop a drawing while the page is away: draw it again on the way back */
const again=()=>{if(document.hidden)return;[...S,V,PG].forEach(s=>{if(s)s.last=-9});SH.forEach(s=>s.last='')};addEventListener('pageshow',again);document.addEventListener('visibilitychange',again);
const frame=t=>{const dt=Math.min(50,t-T||16);T=t;SM?.tick();if(PG){pageFrame(dt);if(!still)requestAnimationFrame(frame);return}const hr=hero.getBoundingClientRect(),g=ring(hr),h=still?0:ez((-hr.top/hr.height-.02)/.5),er=end.getBoundingClientRect();x.clearRect(0,0,W,c.offsetHeight);
 // speed: rest near a light, drift on after a throw, keep the way it was thrown
 let near=-1;if(ptr&&h<.2&&!drag){let b=95;PRODUCTS.forEach((_,i)=>{const[a,d]=pos(g,ang+i*TAU/6),m=Math.hypot(ptr[0]-a,ptr[1]-d);if(m<b){b=m;near=i}})}
 const want=still||stop||near>=0||focus>=0?0:dir*BASE;if(!drag){vel+=(want-vel)*(1-Math.exp(-dt/(Math.abs(vel)>BASE*1.5?620:140)));ang+=vel*dt*(1-h)}// at the end of the page the lights turn for four seconds and come to rest
 et=er.top<H*.7&&er.bottom>0?et+dt:0;ea+=BASE*dt*(still||stop?0:1-ez((et-3000)/1000));
 const hot=drag?-1:near>=0?near:focus,spin=cl(vel/BASE,-3,3),R=Math.min(W*.42,hr.height*.42);
 if(hr.bottom>0)follow(dt,g,h);
 // sections: how far in, and what the film shows
 services(dt);sites();
 const up=scrollY<y0-1;y0=scrollY;let cur=0;S.forEach(s=>{const r=s.el.getBoundingClientRect(),sh=s.st.offsetHeight,span=Math.max(1,r.height-sh);s.top=r.top;s.bot=r.bottom;s.e=(H-r.top)/H;s.pp=-r.top/span;s.g=still?0:.78*ez((s.e-.42)/.58)+.22*ez(s.pp/.1);cur+=s.g;if(s.e>-1.2&&r.bottom>-H)pull(s);if(s.e<=.1||r.bottom<0)s.auto=0;else if(s.auto)s.auto=Math.min(1,s.auto+dt/(s.f.self||(s.f.n>30?3400:2600)));else if(s.f.self&&!still&&!up&&!s.soft&&s.cur<.02&&s.g>.97&&s.pp<.3&&s.img.ok)/* it starts by itself once its light has landed */s.auto=.0001;
  if(s.auto==1&&(up||s.pp>=.82)){/* it has played: from here it follows the scroll again, backwards too */s.auto=0;s.soft=1}if(s.e<=0||r.bottom<=0){s.soft=0;return}const w=still?1:Math.max(cl((s.pp-.1)/.72),s.auto);s.cur=still?1:s.jmp?(s.jmp=0,w):Math.abs(w-s.cur)<.0008?w:mix(s.cur,w,1-Math.exp(-dt/(s.soft?280:70)));if(s.soft&&Math.abs(w-s.cur)<.02)s.soft=0;if(s.cur<.0008&&w==0)s.cur=0;s.cv?paint(s):card(s,s.cur);if(s.nt)s.nt.style.opacity=cl((s.cur-.55)*4)});
 // six washes of colour, on the blue only
 if(hr.bottom>0){x.save();x.beginPath();x.rect(0,0,W,hr.bottom);x.clip();x.globalCompositeOperation='lighter';PRODUCTS.forEach((p,i)=>{const[a,b]=pos(g,ang+i*TAU/6);wash(p,a,b,R*(tall?1.2:1.15),1-h*.6)});x.restore()}
 const eh=em.offsetWidth,eb=em.getBoundingClientRect(),eg={cx:W/2,cy:eb.top+eb.height/2,rx:tall?W*.5-34:eh*1.12,ry:tall?eh*.86:eh*.62},ein=still?1:ez((H-er.top)/H*1.25-.2);
 const mk=mark.getBoundingClientRect(),E=[W/2,mk.bottom-mk.height*.06],/* how far down the lines reach their lanes: on a phone before the list of prices begins */DR=tall?Math.max(90,hr.bottom-E[1]+36):H*.75,w=tall?2:3,rad=tall?8:9;
 zones(hr.bottom,er.top,d=>{PRODUCTS.forEach((p,i)=>{const s=S[i],X=lx[i],th=ang+i*TAU/6,Yh=H*.64-(i-cur)*(tall?20:26);
  const O=ez(cl(V.O*1.25-(5-i)*.05));if(V.K>.001&&O<1){const pt=V.pic.getBoundingClientRect(),sr=V.st.getBoundingClientRect(),q0=V.O>0&&tall?1:V.cur,a=BALL[i],A=[pt.left+pt.width*a[0],pt.top+pt.height*a[1]],yt=tall?pt.top+2+i*4:sr.top+82+i*5,r0=Math.min(tall?24:46,Math.max(4,(A[1]-yt)*.9),Math.abs(A[0]-X)/2),B=branch(X,Math.min(-30,yt-r0-20),yt,A),full=len(B),l0=Math.max(0,Math.min(Yh,yt-r0)-B[0][1]),C=cut(B,mix(l0,full,V.K)),q=C[C.length-1];
   if(O>0){if(!tall)A[1]=pt.top+pt.height*.3;const Q=leave(X,yt,A,Yh,O),e=Q[Q.length-1];line(p,Q,d,tall?1:cl(O*12),w);lamp(p,e[0],e[1],tall?mix(pt.width*BR,rad,ez(O*2)):rad*ez(O*5),d);return}
   const L=q0<=0||q0>=1?C:q0<.5?(z=>z<1?cut([...B].reverse(),full*(1-z)):[])(ez(q0/.05)):cut(B,full*ez((q0-.95)/.05));if(L.length>1)line(p,L,d,1,w);
   if(q0<=0||q0>=1)lamp(p,q[0],q[1],mix(rad,pt.width*BR,ez((V.K-.5)/.5)),d);return}
  if(!still&&h>0||hr.bottom>0){const P0=pos(g,th),e=[X,Yh],q=ez(cl(h*1.25-i*.05)),b=cub(P0,[P0[0],P0[1]+H*.22*h],[X,Yh-H*.3],e,1),u=1-q,P=[0,1].map(k=>u*u*u*P0[k]+3*u*u*q*(k?P0[1]+H*.14:P0[0])+3*u*q*q*(k?Yh-H*.24:X)+q*q*q*e[k]);
   if(s.g<=.001){if(h>.001){const Ty=Math.min(P[1],E[1]+DR),D=H*.3*q;line(p,[...cub(E,[E[0],E[1]+D],[P[0],Ty-D],[P[0],Ty]),P],d,cl(h*9),w)}if(d)trail(p,g,th,.72*cl(Math.abs(spin),.0,1.7)*(Math.sign(spin)||1),(1-h*6));lamp(p,P[0],P[1],rad*(hot==i?1.5:1),d)}}
  if(still||s.g<=.001||s.bot<-80)return;
  const A=land(s),sr=s.st.getBoundingClientRect(),pt=s.pic.getBoundingClientRect(),yt=tall?Math.min(pt.top+4,A[1]-40):sr.top+104,r0=Math.min(tall?34:70,Math.max(4,(A[1]-yt)*.9),Math.abs(A[0]-X)/2),Ty=Math.min(E[1]+DR,yt-r0),seen=E[1]+DR>-30,pre=seen?cub(E,[E[0],E[1]+H*.3],[X,Ty-H*.3],[X,Ty]):[[X,Math.min(-30,yt-r0-20)]],B=[...pre,...branch(X,seen?Ty:pre[0][1],yt,A)],full=len(B),l0=len(pre)+Math.max(0,Math.min(Yh,yt-r0)-pre[pre.length-1][1]),C=cut(B,mix(l0,full,s.g)),q=C[C.length-1];
  // a line that stays joined ends at the top of its product; the others run into it
  const gone=s.f.kind=='film'?1-cl(s.cur/.02):s.cur>0?0:1;let L=C;if(s.cur>0){if(s.f.keep){const e=s.f.keep(s,A);L=cut(B,full-e)}else{const k=ez(s.cur/.3);L=k<1?cut([...B].reverse(),full*(1-k)):[]}}
  if(L.length>1)line(p,L,d,1,w);
  if(gone>0){const r=mix(rad,A[2],ez((s.g-.6)/.4));if(!d&&s.g>.75&&s.f.drop){x.globalAlpha=.16*gone;x.fillStyle='#14162b';x.beginPath();x.ellipse(A[0]+r*.5,A[1]+r*.9,r*1.2,r*.4,0,0,TAU);x.fill();x.globalAlpha=1}lamp(p,q[0],q[1],r,d,gone)}
 });
 // the lights come home
 if(d&&er.top<H)PRODUCTS.forEach((p,i)=>{const th=ea+i*TAU/6,P=pos(eg,th);x.globalCompositeOperation='lighter';wash(p,P[0],P[1],eh*1.1,ein);x.globalCompositeOperation='source-over';if(ein<1&&!still){const Q=cub([lx[i],er.top-4],[lx[i],er.top+H*.35],[P[0],P[1]-H*.28],P),C=cut(Q,len(Q)*ein),q=C[C.length-1];line(p,C,1,1-ez((ein-.8)/.2),w);lamp(p,q[0],q[1],rad,1,ein>0?1:0)}else{trail(p,eg,th,.72,1);lamp(p,P[0],P[1],rad,1)}})});
 // names ride with their lights
 if(hr.bottom>0){const al=1-cl(h*7),hl=$('h1',hero).offsetTop;lamps.forEach((l,i)=>{const th=ang+i*TAU/6,[a,b]=pos(g,th),sp=l.firstChild,hw=(l.w||=sp.offsetWidth)/2,C=Math.cos(th),Z=Math.sin(th);let ox,oy,o=1;
  if(tall){const to=b-hr.top>hl-46?-1:Math.abs(C)>.8?Math.sign(C)*dir:Math.sign(Z);l.s=l.s===undefined?to:mix(l.s,to,1-Math.exp(-dt/160));ox=cl(a,hw+8,W-hw-8)-a;oy=l.s*31;o=cl(Math.abs(l.s)*2-1);const bx=Math.abs(a+ox-W/2)-hw-mk.width*.44,by=Math.abs(b+oy-mk.top-mk.height/2)-mk.height*.36;l.o=mix(l.o??1,bx<0&&by<0?0:1,1-Math.exp(-dt/180));o*=l.o}else{ox=C*(hw+22);oy=Z*32}
  l.style.transform=`translate(${a}px,${b-hr.top}px)`;sp.style.transform=`translate(${ox}px,${oy}px)`;sp.style.opacity=o;l.style.opacity=al;l.style.visibility=al>0?'':'hidden'})}
 const mid=H*.5,has=e=>{const q=e?.getBoundingClientRect();return q&&q.top<=mid&&q.bottom>mid},on=PARTS.find(k=>has($('#'+k)))||(S.some(s=>s.top<=mid&&s.bot>mid)?'products':''),lt=hr.bottom<44&&er.top>44,sc=hr.top<-8;if(on+lt+sc!=lit){lit=on+lt+sc;bar.classList.toggle('light',lt);bar.classList.toggle('sc',sc);bar.here=on=='websites'?'services':on}
 if(!still)requestAnimationFrame(frame)};
/* ---------- press a light: it opens over the screen and closes onto its product */
const iris=$('#iris');let busy=false;
const far=(X,Y)=>Math.hypot(Math.max(X,W-X),Math.max(Y,H-Y))+40,two=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
const cover=(X,Y,ink)=>{iris.style.cssText=`visibility:visible;background:${ink}`;return iris.animate([{clipPath:`circle(9px at ${X}px ${Y}px)`},{clipPath:`circle(${far(X,Y)}px at ${X}px ${Y}px)`}],{duration:460,easing:'cubic-bezier(.6,0,.75,.3)',fill:'forwards'}).finished};
const reveal=async A=>{await iris.animate([{clipPath:`circle(${far(A[0],A[1])}px at ${A[0]}px ${A[1]}px)`},{clipPath:`circle(${A[2]}px at ${A[0]}px ${A[1]}px)`}],{duration:720,easing:'cubic-bezier(.2,.75,.2,1)',fill:'forwards'}).finished;iris.style.visibility='hidden';iris.getAnimations().forEach(a=>a.cancel())};
const open=async(i,X,Y)=>{const s=S[i];pull(s);const to=()=>{const r=s.el.getBoundingClientRect(),span=r.height-s.st.offsetHeight;scrollTo({top:scrollY+r.top+(still?0:span*.1),behavior:'instant'})};if(still){to();$('h2',s.el).focus({preventScroll:true});return}if(busy)return;busy=true;
 await cover(X,Y,s.p.ink);to();s.auto=0;s.cur=0;s.last=-9;await two();await reveal(land(s));s.auto=.0001;busy=false;$('h2',s.el).focus({preventScroll:true})};
/* ---------- a product's own page */
const home=$('#home'),pp=$('#pp');let back=0;
const PARTS=['services','websites','built','prices'];let jump='';
/* services and prices are one part: a phone starts at the list of prices, a wider screen has them beside the film. Asked for prices, the figures light up once */
const go=(id,how)=>{let k=id;if(id=='services'||id=='prices')k=$('#prices')?.offsetParent?'prices':'services';const e=$('#'+k);if(!e)return;e.scrollIntoView({behavior:how});$('h2',e).focus({preventScroll:true});if(id=='prices'&&!still){const l=$('ul,ol',e);l.classList.remove('pz');void l.offsetWidth;l.classList.add('pz');setTimeout(()=>l.classList.remove('pz'),3200)}};
/* the menu is its own file, menu/mas-menu.js */
const shut=()=>self.masMenu?.close?.();
/* a link can open the Services page at one service: ?s= and the word the quote form knows it by, or its number */
const stepOf=w=>+w||SERVICES.findIndex(v=>w&&v.need==w)+1,step=()=>{const e=goal&&PG?.steps?.[goal-1];goal=0;if(!e)return;const r=e.getBoundingClientRect(),f=$('.film',pp)?.getBoundingClientRect(),top=tall&&f?f.height+18:Math.max(96,(H-r.height)/2);scrollTo({top:scrollY+r.top+(tall?Math.max(0,($('h2',e).getBoundingClientRect().top-r.top)):0)-top,behavior:still?'instant':'smooth'})};
{const o=$('footer .offers');if(!o.firstChild)o.innerHTML=offersHTML()}const FOOT=$('footer').outerHTML;let need='',goal=0;
const build=i=>{const p=ALL[i],mk=p.film.kind=='mark';pp.style.setProperty('--c',p.ink);pp.style.setProperty('--g',p.glow);pp.innerHTML=pageHTML(p,FOOT);if(p.page){PAGE[p.id].ready(pp,need);PG={p,f:p.film,page:1,pic:$('h1',pp),dk:$$('.dark',pp)};return}
 const el=$('.run',pp);const O=mk?{p,f:p.film,mk}:p.id=='services'?V:S[i];if(!mk)pull(O);PG={...O,O,rd:0,late:0,el,pic:$('.pic',pp),cv:$('.pic canvas:not(.tv)',pp),nt:$('.nt',pp),cur:0,last:-9,auto:still?1:.0001,steps:$$('.step',pp),rail:$('.rail b',pp),dk:$$('.dark',pp),k:-2}};
const pageFrame=dt=>{const s=PG;if(s.page){shade(s);return}if(s.cv&&!s.img.ok)pull(s.O);const H2=H*.62,n=s.steps.length;if(s.auto<1)s.auto=Math.min(1,s.auto+dt/2600);
 const mids=s.steps.map(e=>{const r=e.getBoundingClientRect();return r.top+r.height/2});let at=0;mids.forEach((m,i)=>{at+=s.f.forms&&tall?cl((H*1.28-m)/(H*.42)):cl((H2+H*.3-m)/(H*.55))/* on a phone the words sit under the picture, so it changes sooner */});const go=at/n,w=s.f.forms?still?1/9:Math.max(s.auto/9,(at+.2)/9):still?1:scrollY<H*.12?s.auto:mix(0,1,cl((go-.02)/.9));s.cur=still?w:Math.abs(w-s.cur)<.0008?w:mix(s.cur,w,1-Math.exp(-dt/110));s.mk||(s.cv?paint(s):card(s,s.cur));if(s.nt)s.nt.style.opacity=cl((s.cur-.55)*4);
 let k=-1;mids.forEach((m,i)=>{if(m<H*.78)k=i});if(k!=s.k){s.k=k;s.steps.forEach((e,i)=>e.classList.toggle('on',i==k));if(s.mk)$$('i',s.pic).forEach((e,i)=>e.classList.toggle('on',k<0||i<=k))}
 const r=s.rail.parentElement.getBoundingClientRect();s.rail.style.transform=`translateY(${cl(H*(tall?.72:.5)-r.top,0,r.height)}px)`;s.rail.parentElement.style.setProperty('--y',cl((H*(tall?.72:.5)-r.top)/r.height));
 shade(s)};
const shade=s=>{const lt=!s.dk.some(e=>{const q=e.getBoundingClientRect();return q.top<44&&q.bottom>44});if(lt!==s.lt){s.lt=lt;bar.classList.toggle('light',lt);bar.classList.toggle('sc',!lt)}};
const here=()=>ALL.findIndex(p=>p.id==idOf(LIVE?location.pathname:location.hash)),TITLE=document.title;
// one h1 at a time: while another page is open, the hidden home page's heading is a plain line
const heading=on=>{const a=$('#top>h1,#top>.h1');if((a.tagName=='H1')==on)return;const b=document.createElement(on?'h1':'p');b.textContent=a.textContent;b.dataset.daenaClear='';if(!on)b.className='h1';a.replaceWith(b)};
const put=i=>{menus(i>=0);heading(i<0);document.title=i<0?(LIVE?HOME_TITLE:TITLE):titleOf(ALL[i]);home.hidden=i>=0;c.style.display=i>=0?'none':'';pp.hidden=i<0;if(i>=0){build(i);scrollTo({top:0,behavior:'instant'});SM?.scan(pp);self.filmPlayer?.scan(pp);bar.here=i<PRODUCTS.length?'products':ALL[i].id}else{PG=null;pp.innerHTML='';lit='';S.forEach(s=>s.last=-9);V.last=-9;size();if(jump)go(jump,'instant');else scrollTo({top:back,behavior:'instant'})}dispatchEvent(new Event('scroll'));if(still)requestAnimationFrame(frame)};
const visit=async(i,X=W/2,Y=H/2,push=true)=>{if(busy)return;if(!PG&&i>=0)back=scrollY;if(push)try{history.pushState(null,'',i<0?(LIVE?'/':'#top'):url(ALL[i].id))}catch{}if(still){put(i);step();if(!jump)(i<0?$('#top h1'):$('h1',pp)).focus?.({preventScroll:true});jump='';return}busy=true;await cover(X,Y,i<0?'#141c5c':ALL[i].ink);put(i);await two();const A=i<0?[W/2,H/2,4]:(q=>[q.left+q.width/2,q.top+q.height/2,q.width*.06])((PG.f.kind=='disc'?PG.cv:PG.pic).getBoundingClientRect());if(PG)PG.auto=.0001;await reveal(A);busy=false;jump='';if(i>=0)$('h1',pp).focus({preventScroll:true});step()};
/* a product can have its own full page at its address: then our links simply open it */
const OWN=(LIVE&&LIVE.own)||[];
ALL.forEach((p,i)=>{const e=document.createElement('i');e.id='go-'+p.id;e.hidden=true;e.scrollIntoView=()=>OWN.includes(p.id)?location.assign(url(p.id)):visit(i);document.body.append(e)});
addEventListener('popstate',()=>{const i=here();if(i>=0||PG)visit(i,W/2,H/2,false)});
document.addEventListener('click',e=>{const z=e.composedPath()[0],a=(z.closest?z:e.target).closest('a[href^="#"],a[href^="/"]');if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;const [h,qs='']=a.getAttribute('href').split('?'),id=idOf(h),pi=ALL.findIndex(p=>p.id==id),i=PRODUCTS.findIndex(p=>'#'+p.id==h);const an=PARTS.find(k=>h=='#'+k||h=='/#'+k);if(an){e.preventDefault();shut();shut();if(PG){jump=an;visit(-1,e.clientX||W/2,e.clientY||H/2);return}go(an,still?'instant':'smooth');return}shut();if(pi<0&&i<0&&h!='#top'&&h!='/')return;if(pi>=0&&OWN.includes(id))return;need=new URLSearchParams(qs).get('need')||'';goal=stepOf(new URLSearchParams(qs).get('s'));e.preventDefault();shut();const cx=e.clientX||W/2,cy=e.clientY||H/2;if(pi>=0||PG&&i>=0){visit(pi>=0?pi:i,cx,cy);return}if(PG&&i<0){back=0;visit(-1,cx,cy);return}if(i<0){scrollTo({top:0,behavior:still?'instant':'smooth'});return}
 let X=e.clientX,Y=e.clientY;if(a.classList.contains('lamp')||!X&&!Y){const r=a.getBoundingClientRect();X=r.left+r.width/2;Y=r.top+r.height/2}open(i,X,Y)});
SM?.scan();self.filmPlayer?.scan();size();{const i=here();if(i>=0){const q=new URLSearchParams(LIVE?location.search:location.hash.split('?')[1]||'');need=q.get('need')||'';goal=stepOf(q.get('s'));put(i);if(goal)requestAnimationFrame(step)}else{const h=location.hash.slice(1);if(PARTS.includes(h))requestAnimationFrame(()=>go(h,'instant'))}}if(still){const go=()=>requestAnimationFrame(frame);addEventListener('scroll',go,{passive:true});addEventListener('resize',go);setInterval(go,600)}requestAnimationFrame(frame);self.DBG={S,V,SH,set v(q){vel=q},visit,get PG(){return PG},set a(v){ang=v},get vel(){return vel}}}
