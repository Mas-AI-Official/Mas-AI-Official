/* The approved flat picture, leaning a few degrees after the ring. Nothing is redrawn: each point of the picture slides by how near it is to you.
   LEAN(canvas,{pic,raised}) -> draw(x,y,lamps): x,y is the lean in radians, lamps is [[dx,dy,[r,g,b]],...] seen from the emblem's middle. */
self.LEAN=async(cv,o)=>{const get=u=>new Promise((y,n)=>{const m=new Image();m.onload=()=>y(m);m.onerror=n;m.src=u}),[pic,raised]=await Promise.all([get(o.pic),get(o.raised)]);
const g=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false});if(!g)throw 0;
const sh=(t,s)=>{const k=g.createShader(t);g.shaderSource(k,s);g.compileShader(k);if(!g.getShaderParameter(k,g.COMPILE_STATUS))throw g.getShaderInfoLog(k);return k},P=g.createProgram();
g.attachShader(P,sh(g.VERTEX_SHADER,`#version 300 es
out vec2 v;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);v=vec2(p.x*.56+.5,.5-p.y*.56);gl_Position=vec4(p,0,1);}`));
g.attachShader(P,sh(g.FRAGMENT_SHADER,`#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D A,M;uniform vec2 L;uniform vec3 D[6],C[6];
const vec2 K=vec2(.498,.4333);
/* the picture is a cube seen from its corner: 1 at the near corner, -1 at the far ones */
float dep(vec2 p){float x=abs(p.x-K.x)/.4093,y=p.y-K.y,t=1.+y/.2153,s=1.-1.408*x-y/.528;return max(min(t,s),-1.1)+.17*texture(M,p).r;}
void main(){vec2 p=v;for(int i=0;i<7;i++)p=v-L*.289*dep(p);
 vec4 c=texture(A,p);float g=max(c.r,max(c.g,c.b));bool top=(p.y-K.y)/.2153<-abs(p.x-K.x)/.4093;
 vec2 n=top?vec2(0,-1):vec2(p.x<K.x?-.87:.87,.5);
 vec3 r=c.rgb*(1.+1.5*dot(n,L)+.5*texture(M,p).r*length(L));
 vec2 q=(p-vec2(.498,.486))/.46;float e=length(q);
 for(int i=0;i<6;i++){float a=max(dot(q,D[i].xy),0.);float f=a*a*e*e*max(.35+.65*dot(n,D[i].xy),0.);r+=C[i]*f*pow(g,1.6)*D[i].z*c.a;}
 o=vec4(min(r,vec3(c.a)),c.a);}`));
g.linkProgram(P);g.useProgram(P);const U=n=>g.getUniformLocation(P,n);
[[pic,'A'],[raised,'M']].forEach(([m,n],i)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,g.createTexture());g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,m);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);g.uniform1i(U(n),i)});
const uL=U('L'),uD=U('D'),uC=U('C');
return(x,y,l,k)=>{const s=Math.round(cv.clientWidth*Math.min(devicePixelRatio||1,3));if(!s)return;if(cv.width!=s){cv.width=cv.height=s}g.viewport(0,0,s,s);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);
 g.uniform2f(uL,x,y);g.uniform3fv(uD,l.flatMap(([a,b])=>{const m=Math.hypot(a,b)||1;return[a/m,b/m,k]}));g.uniform3fv(uC,l.flatMap(q=>q[2]));g.drawArrays(g.TRIANGLES,0,3)}};
