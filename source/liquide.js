// Liquide plein écran (WebGL2). Le niveau et la couleur suivent les kcal du jour.
// Surface : équation d'onde amortie, vue en perspective. Lumière : foyers calculés sur la courbure des vagues.
{
// ---- couleur : vert, citron, orange, rouge, mélangés en OKLab pour ne jamais virer au marron
const lin=c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4,sr=c=>c<=.0031308?12.92*c:1.055*c**(1/2.4)-.055,hx=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)/255);
const lab=c=>{const[r,g,b]=c.map(lin),l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);return[.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s]};
const rgb=([L,a,b])=>{const l=(L+.3963377774*a+.2158037573*b)**3,m=(L-.1055613458*a-.0638541728*b)**3,s=(L-.0894841775*a-1.291485548*b)**3;return[4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s].map(v=>sr(Math.max(0,Math.min(1,v))))};
const RA=[[0,'#e2ffa6','#1fd16b','#04955a'],[.50,'#e6ff8f','#3bd04f','#0a9c55'],[.64,'#f4ff90','#86df33','#58c334'],[.695,'#fff796','#ffd51f','#ffba0c'],[.78,'#fff0a0','#ffbe14','#f78a00'],[.92,'#ffe48f','#ff960c','#f05600'],[1.03,'#ffc27e','#ff7418','#ee4a0a'],[1.05,'#e03a4a','#d3142f','#960628'],[2,'#d63040','#c60f2c','#82031f']].map(r=>[r[0],...r.slice(1).map(c=>lab(hx(c)))]);
const teinte=q=>{let i=0;while(i<RA.length-2&&q>RA[i+1][0])i++;const a=RA[i],b=RA[i+1];let t=Math.max(0,Math.min(1,(q-a[0])/(b[0]-a[0])));t=t*t*(3-2*t);return[1,2,3].map(k=>rgb(a[k].map((v,j)=>v+(b[k][j]-v)*t)))};
// jamais arrêté entre l'orange et le rouge : aucune encre n'y serait lisible
const franc=q=>q>1.03&&q<1.05?(q<1.04?1.03:1.05):q;
const css=c=>'rgb('+c.map(v=>Math.round(v*255)).join(' ')+')',haut=q=>q<=1?.004+.866*Math.max(0,q)**.985:.87+.17*Math.min(1,(q-1)/.03);
window.Liquide=function(cv,opt={}){
const gl=cv.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'});if(!gl)return null;
const VS=`#version 300 es
in vec2 a;out vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0,1);}`;
const COM=`precision highp float;precision highp sampler2D;uniform float T,LV,BD,A,TH,EC;uniform vec2 R;uniform vec3 CL,CM,CD,BG;uniform vec4 PO;uniform vec2 PQ;uniform sampler2D W;
float bic(vec2 u){const vec2 S=vec2(128.,32.);u=u*S-.5;vec2 i=floor(u),f=u-i,f2=f*f,f3=f2*f,w0=(1.-3.*f+3.*f2-f3)/6.,w1=(4.-6.*f2+3.*f3)/6.,w3=f3/6.,w2=1.-w0-w1-w3,a=w0+w1,b=w2+w3,p=(i-.5+w1/a)/S,q=(i+1.5+w3/b)/S;return a.y*(a.x*texture(W,p).r+b.x*texture(W,vec2(q.x,p.y)).r)+b.y*(a.x*texture(W,vec2(p.x,q.y)).r+b.x*texture(W,q).r);}
float ha(vec2 q){return bic(vec2(q.x/R.x,q.y*.96+.02))+A*(.50*sin(q.x*4.1-T*1.05+q.y*1.6)+.30*sin(q.x*7.3+T*.86-q.y*3.1+1.3)+.24*sin(q.x*2.2+T*.55+q.y*4.2)+.07*sin(q.x*15.-T*1.6+q.y*8.));}`;
const FS=`#version 300 es
${COM}
in vec2 v;out vec4 O;
float ys(float x,float z){float X=R.x*.5+(x-R.x*.5)*(1.+.24*z);return LV+BD*pow(z,.80)+ha(vec2(X,z))*(1.-.30*z);}
float boite(float x,float c,float l,float f){return smoothstep(l+f,l,abs(x-c));}
// studio : rampes blanches, joues colorées, trous sombres. C'est le contraste entre elles qui fait le mouillé
vec3 studio(vec3 r){float el=r.y,az=atan(r.x,r.z);float a=boite(az+el*.45,-.42,.15,.045)*boite(el,.40,.16,.05),b=boite(az-el*.25,.40,.05,.03)*smoothstep(.12,.22,el),c=boite(el+.05*sin(az*4.),.74,.030,.025),d=boite(az,.12,.30,.16)*boite(el,.30,.03,.05);
 vec3 f=mix(CD*.62,CM*.92,smoothstep(.10,.62,el));f=mix(f,CL,.55*smoothstep(.55,.95,el));return f+vec3(1.,.99,.965)*(a*1.35+b*1.5+c*.7)+CL*d*.65;}
vec3 satine(float x,float y){vec2 q=vec2(x,y)*1.25;float t=T*.10;q+=.42*sin(q.yx*2.1+vec2(t,1.9-t*.8));q+=.24*sin(q.yx*3.7+vec2(3.-t*1.4,t*1.2));float s=.5+.5*sin(q.x*2.1+q.y*1.5);return vec3(s,.5+.5*sin(q.x*3.4-q.y*2.2+1.),0.);}
vec3 corps(float x,float y,float d){
 vec3 s=satine(x,y);vec3 c=mix(mix(CL,CM,.42),CM,smoothstep(-.02,.24,d+.10*(s.x-.5)));c=mix(c,CD,smoothstep(.18,1.35,d+.42*(s.y-.5)));
 c=mix(c,CD*CD*.75+CD*.22,smoothstep(.95,2.3,d+.3*(s.x-.5))*.26);c=mix(c,CM*1.08,(1.-s.x)*.38*smoothstep(.1,.6,d)*exp(-d*.45));c+=(CL-CM*.4)*pow(s.x*s.y,2.4)*.50*exp(-d*.8);
 // rayons : la courbure de la vague concentre la lumière
 float sx=x+d*.20,e=.070,cu=0.;for(int i=0;i<3;i++){float z=.12+.30*float(i),X=sx+d*(.05*float(i)-.05);float k=(ha(vec2(X+e,z))+ha(vec2(X-e,z))-2.*ha(vec2(X,z)))/(e*e);cu+=smoothstep(.0,1.,-k*d*1.15)*smoothstep(5.5,.5,-k*d*1.15);}
 float ray=min(cu*.33,.40)*exp(-d*1.45)*smoothstep(.0,.25,d);c+=(CL*.95+vec3(.18))*ray*1.02;
 float fil=pow(.5+.5*sin(sx*17.+3.*sin(sx*5.+T*.25)+T*.2),6.)*exp(-d*2.4)*.075;c+=CL*fil;
 float ca2=0.;for(int i=0;i<3;i++){float fi=float(i),k=x*(2.3+fi*.85)+d*(.75-.62*fi)+.30*sin(d*(2.1+fi*.6)+fi*2.1+T*.16)+T*(.055-.045*fi)+fi*1.9;float m=k+.55*sin(k*1.7+T*.09);float u=fract(m*.42+fi*.37);if(i==1)u=1.-u;ca2+=smoothstep(0.,.018+.05*d,u)*(exp(-u*15.)*.62+exp(-u*4.2)*.40)*smoothstep(1.,.8,u)*(.6+.4*sin(floor(m*.42+fi*.37)*2.4+T*.2));}
 c+=(CL*.80+vec3(.10))*ca2*.27*smoothstep(.0,.34,d)*exp(-d*.80);
 c=mix(c,CD*.86,smoothstep(.62,1.05,abs(x/R.x-.5)*2.)*.30);
 // dessous de la surface, puis ménisque
 c=mix(c,CD*.90,exp(-pow((d-.0165)/.0070,2.))*.62);float mn=.18+.82*smoothstep(-.35,.75,sin(x*5.3+T*.5+2.*sin(x*2.1-T*.3))+7.*(ha(vec2(x+.03,0.))-ha(vec2(x-.03,0.))));c+=(CL*.7+.45)*exp(-pow((d-.0052)/(.0018+.0022*mn),2.))*1.15*mn;c+=(CL*.6+.1)*exp(-pow((d-.036)/.012,2.))*.26;return c;}
vec4 filet(float x,float y,out float bord){bord=1e3;if(PO.y<=0.||y<PO.z||y>PO.w)return vec4(0);
 float fa=clamp((R.y-y)/R.y,0.,1.),L=max(PO.w-PO.z,1e-3),e1=PO.w-y,e2=y-PO.z,k=min(1.,L/.22);
 float cx=PO.x+.007*sin(y*3.6+T*6.)*smoothstep(0.,.9,R.y-y),w=PO.y*(1.16-.46*sqrt(fa))*(1.+.045*sin(y*8.-T*16.)+.025*sin(y*19.+T*21.));
 w*=mix(0.,1.,smoothstep(0.,.62*k,e1));w*=1.+.16*exp(-pow(e2/.055,2.));float rb=w;w=e2<rb?sqrt(max(rb*rb-(rb-e2)*(rb-e2),0.)):w;
 float u=(x-cx)/max(w,1e-4);bord=(abs(u)-1.)*w;if(bord>.006)return vec4(0);float n=clamp(u,-1.,1.),z=sqrt(max(1.-n*n,0.));
 vec3 N=normalize(vec3(n,.10*sin(y*11.-T*13.),z+.05));float ref=pow(max(1.-N.z,0.),1.6);vec3 c=mix(CM*1.02,CD*.70,smoothstep(.45,1.,abs(n)));c=mix(c,CL*1.04,smoothstep(.55,.0,abs(n-.30+.12*sin(y*6.-T*8.)))*.72);c+=CL*.35*ref*smoothstep(.98,.86,abs(n));
 c+=vec3(1.,.99,.95)*(smoothstep(.10,.03,abs(n+.46+.05*sin(y*9.-T*11.)))*(.55+.45*sin(y*7.-T*9.))*.95+smoothstep(.045,.0,abs(n-.72))*.55);float pxx=1.3/EC;return vec4(c,smoothstep(pxx,-pxx,bord)*smoothstep(0.,.03,e1));}
vec3 doux(vec3 x){float m=max(max(x.r,x.g),x.b);if(m<=.94)return x;float k=.94+.06*(1.-exp(-(m-.94)/.3));return mix(x*k/m,vec3(k),smoothstep(1.02,2.1,m)*.9);}
void main(){float x=v.x*R.x,y=v.y*R.y,px=R.y/EC;px=1./EC;float yf=ys(x,0.);vec3 air=BG;
 float hb=y-(LV+BD*.8);float lu=exp(-max(hb,0.)*4.)*.055+exp(-max(hb,0.)*13.)*.12+TH*exp(-max(hb,0.)*2.)*.14;lu*=smoothstep(-.02,.06,LV);air=mix(air+CM*lu*1.15,mix(air,CL,lu*.95),TH);
 vec3 c=air;float a=0.;
 if(LV>-.02){
 if(y<yf-px*.5){c=corps(x,y,yf-y);a=1.;}
 else{float zp=0.,yp=yf,z=0.;bool ok=false;const int N=30;for(int i=1;i<=N;i++){z=float(i)/float(N);z*=z*.45+.55;float Y=ys(x,z);if(Y>=y){float k=(y-yp)/max(Y-yp,1e-5);z=mix(zp,z,clamp(k,0.,1.));ok=true;break;}zp=z;yp=Y;}
  float yb=ys(x,1.);
  if(ok){float X=R.x*.5+(x-R.x*.5)*(1.+.24*z);vec2 e=vec2(.012,0.);float hx=(ha(vec2(X+e.x,z))-ha(vec2(X-e.x,z)))/(2.*e.x),hz=(ha(vec2(X,min(z+.05,1.)))-ha(vec2(X,max(z-.05,0.))))/(.10*1.15);
   vec2 mi=.040*vec2(sin(X*9.+z*17.+T*1.2)+.6*sin(X*6.-z*29.-T*.9),1.5*sin(X*7.-z*19.+T*.8)+sin(X*12.+z*11.+T*1.3));vec3 n=normalize(vec3(-hx*1.9+mi.x,1.,-hz*2.3+mi.y)),V=normalize(vec3((x/R.x-.5)*.7,-.50-.35*(1.-LV/R.y),1.));float nv=max(dot(n,-V),0.),F=.03+.97*pow(1.-nv,5.);vec3 r=reflect(V,n);r.y=abs(r.y);
   // plis de lumière : bruit étiré et replié sur lui-même, entraîné par la pente des vagues
   float zz=z*(.55+.45*z);vec2 q=vec2(X*1.55,zz*1.25)+vec2(hx,hz)*vec2(.32,.24);q+=.34*vec2(sin(q.y*4.1+T*.31+q.x*1.7),.62*sin(q.x*3.3-T*.27));q+=.17*vec2(sin(q.y*8.3-T*.42+q.x*2.6),.7*sin(q.x*7.1+T*.36+q.y*2.));q+=.08*vec2(sin(q.y*15.+T*.6),.7*sin(q.x*13.-T*.5));
   float f1=.5+.5*sin(q.x*3.6+q.y*6.4),f2=pow(1.-abs(sin(q.x*2.7-q.y*5.2+1.1)),3.2),f3=pow(1.-abs(sin(q.x*4.9+q.y*3.1-.6)),5.);
   float v2=clamp(.10+.52*f1+.46*f2+.30*f3-.34*smoothstep(.0,.9,hx*1.6)+.25*smoothstep(.0,.8,-hx*1.3)+2.5*ha(vec2(X,z)),0.,1.25);
   vec3 b=mix(CD*.96,CM,smoothstep(.10,.42,v2));b=mix(b,CL,smoothstep(.42,.80,v2)*.92);b=mix(b,mix(CL,vec3(1.),.62),smoothstep(.80,1.14,v2));
   vec3 en=studio(normalize(r));float bl=max(max(en.r,en.g),en.b);c=mix(b,min(en,vec3(1.1)),clamp(F*.9,0.,.55));c+=vec3(1.,.985,.95)*smoothstep(1.15,2.6,bl)*.42*(.35+.65*f1)*smoothstep(1.7,.45,length(vec2(hx,hz)));
   c+=(CL*.5+.5)*exp(-(yb-y)/.0032)*.38;c=mix(c,CD*.8,exp(-pow((yb-y-.0085)/.0042,2.))*.40);a=1.;}
  float k=clamp((yf-y)/px+.5,0.,1.);if(k>0.)c=mix(c,corps(x,yf-.0005,.0005),k);
  float kb=clamp((yb-y)/(px*1.6)+.5,0.,1.);if(ok)c=mix(air,c,kb);else c=mix(c,mix(CM,CL,.5),kb);}}
 float bo;vec4 f=filet(x,y,bo);if(f.a>0.&&y>LV-.05){float base=smoothstep(LV+BD*.35-.02,LV+BD*.35+.02,y);c=mix(c,f.rgb,f.a*base);}
 if(a>0.||f.a>0.)c=doux(c);float gr=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)*2.2/255.;O=vec4(c+gr,1.);}`;
const VP=`#version 300 es
${COM}
in vec4 a;out vec4 k;void main(){k=a;float s=a.z*EC*2.3;gl_PointSize=max(s,2.);gl_Position=vec4(a.x/R.x*2.-1.,a.y/R.y*2.-1.,0.,1.);if(a.z<=0.)gl_Position=vec4(9.);}`;
const FP=`#version 300 es
${COM}
in vec4 k;out vec4 O;void main(){vec2 p=(gl_PointCoord*2.-1.)*1.15;p.y=-p.y;float d=length(p),aa=2.3/max(k.z*EC*2.3,2.)*1.15,m=smoothstep(1.+aa*.5,1.-aa*.5,d);if(m<=0.)discard;float z=sqrt(max(1.-d*d,0.));vec3 n=vec3(p,z);float hl=pow(max(dot(n,normalize(vec3(-.52,.60,.62))),0.),26.),lo=smoothstep(.55,1.,d)*smoothstep(-.1,.9,dot(p,vec2(.5,-.62)));
 if(k.w<0.){vec3 c=mix(CD,CM,smoothstep(1.,.35,d));c=mix(c,CL*1.05,lo*.9+.25*smoothstep(-.2,.9,-p.y));O=vec4(c+hl*1.2,1.)*m;}
 else{float r=smoothstep(.62,1.,d);vec3 c=mix(CL,vec3(1),.55);float al=(r*.42*(1.-.4*p.y)+lo*.35)*k.w;O=vec4(c*al+vec3(hl*.95*k.w),al)*m;}}`;
const mk=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(gl.getShaderInfoLog(o));return o};
const prog=(v,f)=>{const p=gl.createProgram();gl.attachShader(p,mk(gl.VERTEX_SHADER,v));gl.attachShader(p,mk(gl.FRAGMENT_SHADER,f));gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);const u={};return{p,u:n=>u[n]??=gl.getUniformLocation(p,n)}};
let A1,A2,q1,q2,tex;const NX=128,NZ=32,NP=190,h=new Float32Array(NX*NZ),vi=new Float32Array(NX*NZ),pts=new Float32Array(NP*4);
function init(){A1=prog(VS,FS);A2=prog(VP,FP);q1=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,q1);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);q2=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,q2);gl.bufferData(gl.ARRAY_BUFFER,pts.byteLength,gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(0);
 tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v)}
init();
// ---- état
let S=390,Rx=1,Ry=2,w=0,hh=0,ech=1;const E={q:0,qc:0,qv:0,but:0,T:opt.t||0,th:0,thb:0,incl:0,iv:0,ib:0,en:0,ba:0,bb:0,bv:0,bulles:[],gout:[],po:null,ap:null};
// 100 % arrive juste sous le haut de l'écran, le dépassement finit de le remplir
const niv=q=>E.ba+(Ry-E.ba)*haut(q);
const bande=l=>.09+.13*Math.max(0,1-l/Ry);const amp=()=>.030*Math.min(1,E.q*14)*(1+E.en*.8);
const ond=(x,z)=>{const a=amp(),t=E.T;return a*(.50*Math.sin(x*4.1-t*1.05+z*1.6)+.30*Math.sin(x*7.3+t*.86-z*3.1+1.3)+.24*Math.sin(x*2.2+t*.55+z*4.2)+.07*Math.sin(x*15-t*1.6+z*8))};
const chp=(x,z)=>{const u=Math.max(0,Math.min(NX-1.001,x/Rx*(NX-1))),j=Math.max(0,Math.min(NZ-1,Math.round(z*(NZ-1)))),i=u|0,f=u-i;return h[j*NX+i]*(1-f)+h[j*NX+i+1]*f};
const surf=(x,z=0)=>niv(E.q)+chp(x,z)+ond(x,z);
function onde(x,z,f,r=.10){const s=Math.min(1,E.q*10);for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const X=i/(NX-1)*Rx-x,Z=(j/(NZ-1)-z)*.9,d=(X*X+Z*Z)/(r*r);if(d<9)vi[j*NX+i]-=f*s*(1-d*.9)*Math.exp(-d)}E.en=Math.min(1.4,E.en+Math.abs(f)*16)}
const al=(a,b)=>a+(b-a)*Math.random();
function eclab(x,n,f){for(let i=0;i<n&&E.gout.length<60;i++)E.gout.push({x:x+al(-.05,.05),y:surf(x)+.01,vx:al(-.55,.55)*f,vy:al(.5,1.55)*f,r:al(.004,.016)*(.6+f*.4)})}
function sim(dt){E.T+=dt;E.qc+=(franc(E.q)-E.qc)*Math.min(1,dt*6);E.bv+=((E.bb-E.ba)*120-E.bv*20)*dt;E.ba+=E.bv*dt;E.en*=Math.exp(-dt*1.5);E.th+=(E.thb-E.th)*Math.min(1,dt*7);const b=E.ap??E.but,k=E.ap!=null?34:E.po?16:30,am=E.ap!=null?9.5:8.4;E.qv+=((b-E.q)*k-E.qv*am)*dt;E.q+=E.qv*dt;if(E.q<0){E.q=0;E.qv=0}
 E.iv+=((E.ib-E.incl)*30-E.iv*1.7)*dt;E.incl=Math.max(-.30,Math.min(.30,E.incl+E.iv*dt));
 const C=.30;for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const p=j*NX+i,c=h[p];vi[p]=(vi[p]+((i?h[p-1]:c)+(i<NX-1?h[p+1]:c)+(j?h[p-NX]:c)+(j<NZ-1?h[p+NX]:c)-4*c)*C)*.9895}
 let m=0;for(let p=0;p<h.length;p++){h[p]=(h[p]+vi[p])*.9985;m+=h[p]}m/=h.length;const li=E.iv*dt*.55;for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const p=j*NX+i;h[p]=Math.max(-.16,Math.min(.16,h[p]-m+li*(i/(NX-1)-.5)))}
 const P=E.po;if(P?.fin&&!P.ok){P.w*=Math.exp(-dt*16);if(P.w<.002)E.po=null}else if(P){P.t+=dt;const s=surf(P.x,.3);P.vt+=5.2*dt;P.bas=Math.max(s-.03,P.bas-P.vt*dt);if(P.t>P.d){P.vq+=5.2*dt;P.haut-=P.vq*dt}
  if(P.bas<=s-.02){if(!P.ok){P.ok=1;onde(P.x,.3,.030*P.f,.10);eclab(P.x,10*P.f|0,.75);E.but=P.q;P.cb?.()}if(P.t<P.d+.25){onde(P.x+al(-.02,.02),.3,.0052*P.f,.07);if(Math.random()<dt*26*P.f)eclab(P.x,1,.55);for(let n=0;n<2;n++)if(Math.random()<dt*46)E.bulles.push({x:P.x+al(-.05,.05),y:s-al(.02,.24),r:al(.003,.012),v:al(.10,.30),p:al(0,6),n:1})}}
  if(P.haut<=s){E.po=null;onde(P.x,.3,.016,.09)}}
 for(const g of E.gout){g.vy-=4.4*dt;g.x+=g.vx*dt;g.y+=g.vy*dt;if(g.vy<0&&g.y<surf(g.x)){g.x=-9;if(g.r>.007)onde(g.x,.1,.006,.05)}}E.gout=E.gout.filter(g=>g.x>-1);
 const nb=Math.min(70,18+E.q*42|0);if(E.q>.01)while(E.bulles.filter(b=>!b.n).length<nb){E.bulles.push({x:al(0,Rx),y:al(0,niv(E.q)),r:.0016+Math.random()**5*.011,v:al(.025,.075),p:al(0,6)})}
 for(const b of E.bulles){b.y+=b.v*(1+b.r*50)*dt*(1+E.en);b.x+=.03*Math.sin(E.T*1.6+b.p)*dt+E.iv*.06*dt;if(b.y>surf(Math.max(0,Math.min(Rx,b.x)))-b.r){if(b.n)b.m=1;else{b.y=-.02;b.x=al(0,Rx)}}}E.bulles=E.bulles.filter(b=>!b.m).slice(-120)}
let run=true,dern=0,moy=16,tl=0,acc=0,av0=0,figeR=false;const U=[.984,.980,.988],D=[.031,.031,.039];
function taille(){const cw=cv.clientWidth,ch=cv.clientHeight;if(!cw||!ch)return false;const r=Math.min(opt.dpr||2,devicePixelRatio||1)*ech;S=Math.min(cw,520);Rx=cw/S;Ry=ch/S;const a=Math.round(cw*r),b=Math.round(ch*r);if(a!==w||b!==hh){w=a;hh=b;cv.width=a;cv.height=b}return true}
function dessine(){if(gl.isContextLost()||!taille())return;const c=teinte(E.qc),lv=E.q<.002?-.3:niv(E.q);gl.viewport(0,0,w,hh);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.R16F,NX,NZ,0,gl.RED,gl.FLOAT,h);
 for(const P of[A1,A2]){gl.useProgram(P.p);gl.uniform1f(P.u('T'),E.T);gl.uniform1f(P.u('LV'),lv);gl.uniform1f(P.u('BD'),bande(lv)*Math.min(1,E.q*30));gl.uniform1f(P.u('A'),amp());gl.uniform1f(P.u('TH'),E.th);gl.uniform1f(P.u('EC'),w/Rx);gl.uniform2f(P.u('R'),Rx,Ry);['CL','CM','CD'].forEach((n,i)=>gl.uniform3f(P.u(n),...c[i]));gl.uniform3f(P.u('BG'),...D.map((v,i)=>v+(U[i]-v)*E.th));const p=E.po;gl.uniform4f(P.u('PO'),p?p.x:0,p?p.w:0,p?p.bas:0,p?p.haut:0);
  if(P===A1){gl.disable(gl.BLEND);gl.bindBuffer(gl.ARRAY_BUFFER,q1);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.drawArrays(gl.TRIANGLES,0,3)}
  else if(E.q>.004){let n=0;for(const b of E.bulles){if(n>=NP-60)break;const d=surf(Math.max(0,Math.min(Rx,b.x)))-b.y;if(d<b.r)continue;pts.set([b.x,b.y,b.r,Math.max(0,Math.min(1,1.25-d*.75))*Math.min(1,d*30)],n++*4)}for(const g of E.gout)if(n<NP)pts.set([g.x,g.y,g.r,-1],n++*4);if(n){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.bindBuffer(gl.ARRAY_BUFFER,q2);gl.bufferSubData(gl.ARRAY_BUFFER,0,pts,0,n*4);gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);gl.drawArrays(gl.POINTS,0,n)}}}
 opt.image?.(API)}
function boucle(n){if(!run)return;requestAnimationFrame(boucle);const dt=(n-dern)/1000;if(document.hidden||API.pause){dern=n;return}if(dt<.0125)return;dern=n;
 // la finesse ne baisse que si ça aide vraiment : un écran bridé à 30 images/s garde sa netteté
 if(dt<.2&&!API.fixe&&!figeR){moy=moy*.93+dt*70;if(av0&&n-tl>1300){if(moy>av0*.9){ech=Math.min(1,ech/.84);figeR=true}av0=0}else if(!av0&&moy>23&&ech>.45&&n-tl>900){av0=moy;ech=Math.max(.45,ech*.84);tl=n}}
 if(opt.calme)return;acc=Math.min(acc+dt,.075);while(acc>=1/90){sim(1/90);acc-=1/90}dessine()}
cv.addEventListener('webglcontextlost',e=>e.preventDefault());cv.addEventListener('webglcontextrestored',()=>{init();dessine()});new ResizeObserver(()=>dessine()).observe(cv);
const API={E,sim,dessine,perdu:()=>gl.isContextLost(),teinte:q=>teinte(q).map(css),stop(){run=false},
 niveau(q,sec){E.ap=null;if(E.po){E.po.fin=1;E.po.q=q;E.po.cb=null}E.but=q;if(sec||opt.calme){E.q=q;E.qc=franc(q);E.qv=0;dessine()}},
 apercu(q){E.ap=q;if(opt.calme&&q!=null){E.q=q;E.qc=franc(q);dessine()}},
 verse(q,kcal,cb){E.ap=null;if(opt.calme){E.but=E.q=q;E.qc=franc(q);dessine();cb?.();return}if(E.po&&!E.po.ok){E.but=E.po.q;E.po.cb?.()}const f=Math.max(.45,Math.min(1.7,Math.sqrt(kcal/260)));E.po={x:Rx*.70,w:.024+.019*f,f,d:.16+.34*f,t:0,haut:Ry+.12,bas:Ry+.05,vt:1.3,vq:1.1,q,cb}},
 fond(p){E.bb=p/(S||390);if(opt.calme){E.ba=E.bb;dessine()}},
 theme(c,sec){E.thb=c?1:0;if(sec||opt.calme){E.th=E.thb;dessine()}},
 touche(x,f=1){onde(x/S,.12,.020*f,.10);if(f>.6)eclab(x/S,5,.55)},glisse(x,dx,dy){onde(x/S,.15,Math.max(-.012,Math.min(.012,dy/S*.16)),.12);E.iv+=Math.max(-.5,Math.min(.5,dx/S*1.4))},penche(a){E.ib=Math.max(-.25,Math.min(.25,a))},secoue(f=.5){E.iv+=f},
 // hauteur de la surface en px depuis le haut, pour que l'interface change d'encre pile à la ligne d'eau
 repos(){const l=niv(E.q);return E.q<.002?1e4:cv.clientHeight-(l+bande(l)*Math.min(1,E.q*30))*S},
 ligne(n=16){const H=cv.clientHeight,o=[];for(let i=0;i<=n;i++){const x=Rx*i/n;{const X=Rx/2+(x-Rx/2)*1.24;o.push([x*S,E.q<.002?H+99:H-(niv(E.q)+bande(niv(E.q))*Math.min(1,E.q*30)+(chp(Math.max(0,Math.min(Rx,X)),1)+ond(X,1))*.7)*S])}}return o}};
requestAnimationFrame(n=>{dern=n;boucle(n)});dessine();return API};
Liquide.teinte=q=>teinte(franc(q)).map(css);Liquide.haut=haut;}
