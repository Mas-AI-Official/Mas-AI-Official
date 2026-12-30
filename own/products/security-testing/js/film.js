// Plays a film made of still pictures on a canvas, moved by the scroll. A small copy of the whole film loads first, so there is always the right
// picture to show; the full ones follow, nearest to the reader first. Two neighbours are blended, so slow scrolling stays smooth.
class Film{
  constructor(canvas,name,index,cover){
    this.c=canvas;this.x=canvas.getContext('2d');this.name=name;this.T=index.t;this.P=index.p;this.cover=cover;
    this.raw=[];this.img=new Map();this.lraw=[];this.low=new Map();this.busy=new Set();this.lbusy=new Set();this.small=index.s?0:2;this.pos=0;this.i=0;this.drawn='';this.shown=-1;this.dir=1;this.state=this.P.map(()=>0);
    if(typeof ResizeObserver!=='undefined')new ResizeObserver(()=>{this.drawn='';this.size();this.draw()}).observe(canvas);
  }
  size(){const d=Math.min(devicePixelRatio||1,2),w=this.c.clientWidth,h=this.c.clientHeight;if(w&&h&&(this.c.width!==(w*d|0)||this.c.height!==(h*d|0))){this.c.width=w*d|0;this.c.height=h*d|0;this.drawn=''}}
  load(){if(this.loading)return;this.loading=true;this.live=0;this.next()}
  // the small copy goes first and alone, then the full packs, three at a time, closest to where the reader is heading
  next(){if(!this.small){this.small=1;this.get('s').then(a=>{this.lraw=a;this.small=2;this.fill();this.next()});return}if(this.small<2)return;
    while(this.live<3){let n=-1,best=1e9;this.P.forEach((p,k)=>{if(this.state[k])return;const d=Math.min(...p.map(i=>Math.abs(i-this.i-4*this.dir)))+(k===1?-3:0);if(d<best){best=d;n=k}});if(n<0)return;
      this.state[n]=1;this.live++;this.get(n).then(a=>{a.forEach((b,j)=>this.raw[this.P[n][j]]=b);this.fill();this.draw();this.live--;this.next()})}}
  async get(k){for(let r=0;;r++){try{const a=await(await fetch(`film/${this.name}-${k}.json`)).json();return a.map(s=>{const b=atob(s),u=new Uint8Array(b.length);for(let q=0;q<b.length;q++)u[q]=b.charCodeAt(q);return new Blob([u],{type:'image/webp'})})}
    catch(e){if(r>5)return[];await new Promise(z=>setTimeout(z,400*(r+1)))}}}
  want(i){if(i<0||i>=this.T.length||!this.raw[i]||this.img.has(i)||this.busy.has(i)||this.busy.size>3)return;this.busy.add(i);
    createImageBitmap(this.raw[i]).then(b=>{this.busy.delete(i);if(this.off||Math.abs(i-this.i)>9)return b.close&&b.close();this.img.set(i,b);
      while(this.img.size>13){let far=-1,d=-1;const c=this.i+(this.dir>0?3:-2.5);for(const k of this.img.keys()){const e=Math.abs(k-c);if(e>d){d=e;far=k}}this.img.get(far).close?.();this.img.delete(far)}this.fill();this.draw()},()=>this.busy.delete(i))}
  wantLow(i){if(i<0||i>=this.T.length||!this.lraw[i]||this.low.has(i)||this.lbusy.has(i)||this.lbusy.size>5)return;this.lbusy.add(i);
    createImageBitmap(this.lraw[i]).then(b=>{this.lbusy.delete(i);if(this.off)return b.close?.();this.low.set(i,b);
      if(this.low.size>44){let far=-1,d=-1;const c=this.i+(this.dir>0?5:-4);for(const k of this.low.keys()){if(k%8===0)continue;const e=Math.abs(k-c);if(e>d){d=e;far=k}}if(far>=0){this.low.get(far).close?.();this.low.delete(far)}}this.fill();this.draw()},()=>this.lbusy.delete(i))}
  fill(){if(this.off)return;const a=this.i,d=this.dir;for(let k=0;k<11;k++)this.wantLow(d>0?a+k:a+1-k);for(let i=0;i<this.T.length;i+=8)this.wantLow(i);
    this.want(a);this.want(a+1);for(let k=2;k<8;k++)this.want(d>0?a+k:a+1-k);this.want(a-d)}
  // pictures are dropped by their distance from the middle of what is wanted next, never from the reader's place, or a wanted one would be dropped and unpacked again without end
  // away from the screen: let go of the unpacked pictures, the last one stays on the canvas
  free(){this.off=true;for(const m of[this.img,this.low]){for(const b of m.values())b?.close?.();m.clear()}}
  at(t){this.off=false;const T=this.T,n=T.length-1;let a=0,b=n;while(a<b){const m=(a+b+1)>>1;T[m]<=t+1e-5?a=m:b=m-1}const p=a+(a<n?Math.min(1,Math.max(0,(t-T[a])/(T[a+1]-T[a]))):0);
    // once the page rests, slide to the nearest whole picture, so what stays on the screen is sharp and not a blend of two
    const rest=Math.abs(p-(this.goal??-1))<1e-4,o=this.off2||0,to=rest?Math.round(p)-p:0;this.off2=Math.abs(to-o)<.004?to:o+(to-o)*(rest?.14:.3);if(!rest&&this.goal!=null)this.dir=p<this.goal?-1:1;this.goal=p;
    this.pos=Math.min(n,Math.max(0,p+this.off2));this.i=Math.floor(this.pos+1e-6);this.fill();this.draw()}
  put(b,o){const W=this.c.width,H=this.c.height,s=this.cover?Math.max(W/b.width,H/b.height)*(this.zoom||1):Math.min(W/b.width,H/b.height),w=b.width*s,h=b.height*s;this.x.globalAlpha=o;this.x.drawImage(b,(W-w)*(this.side||.5),(H-h)/2+(this.down||0)*H,w,h)}
  draw(){if(!this.c.width)return;const a=this.i,f=Math.round((this.pos-a)*16)/16,pick=i=>this.img.get(i)||this.low.get(i),A=pick(a),B=pick(a+1),tag=(i,b)=>i+(b===this.img.get(i)?'':'s');let id,go;
    if(A&&(B||f<.04||a===this.T.length-1)){id=tag(a,A)+':'+(B&&f>0?tag(a+1,B)+f:'');this.shown=a;go=()=>{if(B&&f>0){this.x.globalCompositeOperation='lighter';this.put(A,1-f);this.put(B,f);this.x.globalCompositeOperation='source-over'}else this.put(A,1)}}
    else{let n=-1,d=1e9;for(const m of[this.img,this.low])for(const k of m.keys()){const e=Math.abs(k-this.pos);if(e<d){d=e;n=k}}if(n<0)return;id=tag(n,pick(n));this.shown=n;go=()=>this.put(pick(n),1)}
    if(id===this.drawn)return;this.drawn=id;this.x.clearRect(0,0,this.c.width,this.c.height);this.x.imageSmoothingQuality='high';go();this.x.globalAlpha=1;
    if(!this.had){this.had=true;if(this.c.style)this.c.style.backgroundImage='none'} // the still under a section film goes only now, once a picture is really drawn
    // while pictures change, Daena keeps her notes off the film
    const e=this.c;if(e.toggleAttribute){e.toggleAttribute('data-daena-clear',true);clearTimeout(this.quiet);this.quiet=setTimeout(()=>e.toggleAttribute('data-daena-clear',false),100)}}
}
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const index=n=>fetch(`film/${n}.json`).then(r=>r.json());
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
// the film follows the finger with a short, even glide, the same on 60 and 120 Hz screens. After time off the screen it starts from where the reader is now
const glide=()=>{let t=null,was=0;const g=(goal,now)=>{const dt=Math.min(64,now-was||16);was=now;if(t===null||still)return t=goal;t+=(goal-t)*(1-Math.exp(-dt/75));if(Math.abs(goal-t)<.0004)t=goal;return t};g.reset=()=>t=null;return g};

// full-screen films. The first loads at once, any other when the reader is about two screens away
async function wide(box,k){
  if(k)await new Promise(r=>{const o=new IntersectionObserver(e=>{if(e[0].isIntersecting){o.disconnect();r()}},{rootMargin:'180% 0px'});o.observe(box)});
  const cv=box.querySelector('canvas'),first=box.querySelector('.first'),up=()=>innerWidth/innerHeight<.95,name=()=>up()?box.dataset.tall:box.dataset.wide;
  const says=[...box.querySelectorAll('[data-from]')].map(e=>({e,a:+e.dataset.from,b:+e.dataset.to,o:-1}));
  const prog=()=>{const r=box.getBoundingClientRect();return clamp(-r.top/(box.offsetHeight-innerHeight))};
  let cur=name(),f=new Film(cv,cur,await index(cur),true);const move=glide();
  const drop=()=>{const t=cur===box.dataset.tall;f.down=t?.045:0;f.zoom=t&&innerHeight<=600&&innerWidth<=620?.8:1;f.side=!t&&k?.62:.5;cv.classList.toggle('small',f.zoom<1)};drop();f.size();f.at(still?1:Math.min(1,prog()/.94));f.load();
  const tick=now=>{
    const p=prog(),r=box.getBoundingClientRect(),near=r.bottom>-100&&r.top<innerHeight+100;
    if(near)f.at(move(still?1:Math.min(1,p/.94),now));else if(!f.off){f.free();move.reset()}
    if(f.shown>=0&&first)first.classList.add('off');
    for(const s of says){const o=s.a<0?1-clamp((p-s.b)/.05):Math.min(clamp((p-s.a)/.04),s.b>=1?1:1-clamp((p-s.b)/.04));if(o===s.o)continue;s.o=o;s.e.style.opacity=o;s.e.style.visibility=o<.01?'hidden':'visible'}
    requestAnimationFrame(tick)};
  requestAnimationFrame(tick);
  addEventListener('resize',async()=>{const n=name();if(n!==cur){cur=n;const g=new Film(cv,n,await index(n),true);if(n!==cur)return;f.free();f=g;drop();f.size();f.at(still?1:Math.min(1,prog()/.94));f.load()}});
}
// section films: follow the scroll while their section holds still
function pairs(){
  document.querySelectorAll('.pair canvas[data-film]').forEach(async cv=>{
    const box=cv.closest('.pair'),n=cv.dataset.film,f=new Film(cv,n,await index(n),false),move=glide();let on=false,loop=0;
    const goal=()=>still?1:clamp((innerHeight*.45-box.getBoundingClientRect().top)/(box.offsetHeight-innerHeight*.7));
    // the packs nearest the reader load first, also for someone who comes from below
    new IntersectionObserver(e=>{if(e.at(-1).isIntersecting&&!f.loading){f.at(goal());f.load()}},{rootMargin:'160% 0px'}).observe(box);
    new IntersectionObserver(e=>{const was=on;on=e.at(-1).isIntersecting;if(on&&!was){const me=++loop;requestAnimationFrame(t=>tick(t,me))}else if(!on){f.free();move.reset()}},{rootMargin:'20% 0px'}).observe(box);
    function tick(now,me){if(!on||me!==loop)return;f.at(move(goal(),now));requestAnimationFrame(t=>tick(t,me))}
  });
}
document.querySelectorAll('.film').forEach(wide);pairs();
