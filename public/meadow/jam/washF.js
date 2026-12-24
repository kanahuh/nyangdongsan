// 네아이-잼잼-새얼굴-세수-정면.html에서 옮김(scripts/cat-gon-code.cjs). 손으로 고치지 않는다
export default {files:{"54b9209299":{"url":"54b9209299.webp","size":[165,125],"box":[0,0,1,1],"eye":1},"8bf4696896":{"url":"8bf4696896.webp","size":[165,125],"box":[0,0,1,1],"eye":1},"49f6848c9b":{"url":"49f6848c9b.webp","size":[165,126],"box":[0,0,1,1],"eye":1},"464d4b5e41":{"url":"464d4b5e41.webp","size":[165,126],"box":[0,0,1,1],"eye":1},"eb71c54805":{"url":"eb71c54805.webp","size":[998,1576],"box":[-0.008016032064128256,0.022208121827411168,1.006012024048096,0.9156091370558376]},"b8e982bd44":{"url":"b8e982bd44.webp","size":[998,1576],"box":[0.5531062124248497,0.8362944162436549,0.2875751503006012,0.09708121827411167]},"7161b6b8ff":{"url":"7161b6b8ff.webp","size":[998,1576],"box":[-0.008016032064128256,0.022208121827411168,1.006012024048096,0.9156091370558376]},"1ad6847e4d":{"url":"1ad6847e4d.webp","size":[998,1576],"box":[0.17935871743486975,0.25888324873096447,0.3026052104208417,0.3819796954314721]},"43ed91cc02":{"url":"43ed91cc02.webp","size":[998,1576],"box":[0.1963927855711423,0.26903553299492383,0.2685370741482966,0.3610406091370558]},"800c16d545":{"url":"800c16d545.webp","size":[952,270],"box":[0.02100840336134454,0.02962962962962963,0.9569327731092437,0.8592592592592593]}},scale:0.7,top:true,mirror:"",run({document,window,location,Image,requestAnimationFrame,bytes}){
// 네 아이 걷기 계산. 화면과 검사가 같은 함수를 쓴다. 좌표는 원화 픽셀(y는 아래로 커짐).
const ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t,dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const IDS=['farHind','farFore','nearHind','nearFore'],kindOf=id=>id.endsWith('Fore')?'fore':'hind';
function restLeg(F,id){const k=kindOf(id),s=id.startsWith('far')?F.farShift[k]:[0,0];return F.J[k].map(p=>[p[0]+s[0],p[1]+s[1]])}
function bend(a,c,l1,l2,side){const dx=c[0]-a[0],dy=c[1]-a[1],d=Math.hypot(dx,dy),k=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-k*k))*side;return [a[0]+dx/d*k-dy/d*h,a[1]+dy/d*k+dx/d*h]}
// u: 발의 앞뒤(-1~1), up: 들린 정도(0~1). 0,0이면 원화 그대로다.
function legAt(F,id,u,up){const R=restLeg(F,id),k=kindOf(id),fore=k==='fore',L=[0,1,2].map(i=>dist(R[i],R[i+1]));
  const paw=[R[3][0]+u*F.reach,R[3][1]-up*F.lift[k]],base=Math.atan2(R[2][1]-R[3][1],R[2][0]-R[3][0]),N=F.w.natural,turn=(fore?-(N?N.fore:.12):-(N?N.hind[0]-N.hind[1]*u:.1))*u+(fore?F.w.flex??-.16:N?N.hock:.12)*up;   // flex: 발을 들 때 손목이 접히는 각도. natural: 다리가 겨드랑이 높이에서 돌고 발목 마디도 다리와 같이 기운다
  const low=[paw[0]+Math.cos(base+turn)*L[2],paw[1]+Math.sin(base+turn)*L[2]],top=[R[0][0]+(fore?(N?-N.pivot*u+N.ahead*up:u*F.slide):0),R[0][1]-(fore?(F.w.rise||0)*up:0)],max=Math.max((L[0]+L[1])*.9995,dist(R[0],R[2]));   // 곧게 선 다리는 원화 길이까지 편다
  if(fore&&N?.elbow){   // 팔꿈치 각도를 먼저 정한다: 디딜 때는 원화 각도, 들 때만 부드럽게 굽었다 편다. 어깨 높이는 그 결과로 정해 팔이 갑자기 펴지지 않는다
    const r=dist(R[0],R[2]),f0=Math.acos(Math.max(-1,Math.min(1,(r*r-L[0]*L[0]-L[1]*L[1])/(2*L[0]*L[1])))),f=f0+N.elbow*Math.max(0,up)**.75,d=Math.sqrt(L[0]*L[0]+L[1]*L[1]+2*L[0]*L[1]*Math.cos(f)),dx=low[0]-top[0];top[1]=low[1]-Math.sqrt(d*d-dx*dx)}
  else if(dist(top,low)>max){const dx=low[0]-top[0];top[1]=low[1]-Math.sqrt(max*max-dx*dx)}   // 다리를 늘이지 않고 어깨뼈가 조금 내려온다
  const c=(R[2][0]-R[0][0])*(R[1][1]-R[0][1])-(R[2][1]-R[0][1])*(R[1][0]-R[0][0]);
  return [top,bend(top,low,L[0],L[1],Math.sign(c)),low,paw]}
function gait(F,phase,amount){const at={nearHind:0,nearFore:.25,farHind:.5,farFore:.75},o={},D=F.duty;
  for(const id of IDS){const p=((phase-at[id])%1+1)%1;let u,up=0;if(p<D)u=1-2*p/D;else{const t=(p-D)/(1-D),v=-2*(1-D)/D,a=t*t,b=a*t;u=-(2*b-3*a+1)+(b-2*a+t)*v+(3*a-2*b)+(b-a)*v;up=Math.sin(Math.PI*t)**2}
    o[id]={u:u*amount,up:up*amount,J:legAt(F,id,u*amount,up*amount)}}return o}
// 꼬리: 밑동은 고정, 끝으로 갈수록 크고 늦게 휜다. 마디 길이는 그대로다.
function tailAt(F,time,amount=1){const P=F.tail,n=P.length-1,L=[0];let s=0;for(let i=0;i<n;i++)L.push(s+=dist(P[i],P[i+1]));const o=[[...P[0]]];
  for(let i=0;i<n;i++){const h=L[i+1]/s,a=F.w.sway*h*amount*Math.sin(time*2*Math.PI/2.6-1.3*h),c=Math.cos(a),q=Math.sin(a),x=P[i+1][0]-P[i][0],y=P[i+1][1]-P[i][1];o.push([o[i][0]+x*c-y*q,o[i][1]+x*q+y*c])}return o}
function earAt(time){const b=(time+3.4)%5.6;return b<.34?Math.sin(Math.PI*b/.34)**2:0}
function blinkAt(time){const b=(time+2.1)%4.3,e=t=>t*t*(3-2*t);return b<.11?e(b/.11):b<.16?1:b<.33?1-e((b-.16)/.17):0}
// 눈: 눈꺼풀이 지나간 자리만 옆 털로 바꾼다. 뜬 눈과 감은 눈을 반투명하게 겹치지 않는다.
function drawEye(E,open,lid,b,out){const [x0,y0,x1,y1]=E.box,w=x1-x0,at=(P,x)=>{let i=1;while(i<P.length-1&&x>P[i][0])i++;const a=P[i-1],c=P[i];return a[1]+(c[1]-a[1])*Math.max(0,Math.min(1,(x-a[0])/(c[0]-a[0]||1)))};
  out.set(open);if(b<=0)return out;const lx=E.line[0][0],rx=E.line.at(-1)[0],L=E.top[0][0],R=E.bottom.at(-1)[0];
  for(let x=x0;x<x1;x++){const t=(x-lx)/(rx-lx),m=at(E.line,x),up=E.arc?Math.max(at(E.top,x),mix(at(E.top,x),mix(Math.min(m+E.arc*.12,at(E.bottom,x)-E.arc*.13),m,ss(.6,1,b)),b)):mix(at(E.top,x),m,b),lo=mix(at(E.bottom,x),m,b*b),wide=t>0&&t<1?Math.sin(Math.PI*t)**.6:0,rim=mix(4.2,2.3,b)*wide*E.rim;
    const inX=ss(L-1,L+2,x)*(1-ss(R-2,R+1,x)),S=(P,f,u=1)=>Math.hypot(1,(mix(at(P,x+2),at(E.line,x+2),u)-mix(at(P,x-2),at(E.line,x-2),u))/4),su=S(E.top,0,b),sl=S(E.bottom,0,b*b),edge=mix(ss(L-1,L+4,x)*(1-ss(R-6,R+1,x)),1,ss(.75,1,b));
    for(let y=y0;y<y1;y++){const i=((y-y0)*w+x-x0)*4,hole=inX*ss(-.8,.8,(y-up)/su)*(1-ss(-.8,.8,(y-lo)/sl))*(b>.985?0:1);   // 아직 보이는 눈
      const start=E.arc?mix(ss(0,.12,b),ss(.55,1,b),Math.max(1-ss(L-9,L-2,x),ss(R+2,R+9,x))):ss(0,.12,b),ink=.92*wide**.5*(1-ss(rim*.45,rim+1.2,Math.abs((y-up)/su+rim*.35)))*edge*ss(0,.12,b);
      for(let c=0;c<3;c++){const fur=mix(open[i+c],lid[i+c],start);out[i+c]=Math.round(mix(mix(fur,open[i+c],hole),[30,25,24][c],ink))}}}return out}
function check(F){const bad=[],N=800,step=2*F.reach/F.duty/N;let prev,drop=0;for(let i=0;i<=N;i++){const g=gait(F,i/N,1);for(const id of IDS){const R=restLeg(F,id),J=g[id].J;for(let j=0;j<3;j++)if(Math.abs(dist(J[j],J[j+1])-dist(R[j],R[j+1]))>1e-6)bad.push(id+' 마디 '+j);drop=Math.max(drop,J[0][1]-R[0][1]);
      if(prev&&g[id].up===0&&prev[id].up===0&&Math.abs(prev[id].J[3][0]-J[3][0]-step)>1e-6)bad.push(id+' 미끄러짐');if(J[3][1]>R[3][1]+1e-9)bad.push(id+' 바닥 아래')}prev=g}
  let rest=0;const g=gait(F,.3,0);for(const id of IDS)g[id].J.forEach((p,i)=>rest=Math.max(rest,dist(p,restLeg(F,id)[i])));return {bad:[...new Set(bad)],drop:+drop.toFixed(1),rest:+rest.toFixed(3)}}
if(typeof module!=='undefined')module.exports={ss,restLeg,legAt,gait,tailAt,earAt,blinkAt,drawEye,check,IDS};

const NAME="잼잼 세수 · 정면",FIT={"W":998,"H":1576,"d":4.65,"sole":1450,"cx":475,"ears":[{"a":[228,245],"b":[400,157],"h":165,"turn":-1},{"a":[549,157],"b":[721,245],"h":165,"turn":1}],"tail":{"side":-1,"root":830,"line":[[830,1385],[770,1393],[700,1398],[630,1400],[570,1405]]}},EYES=[{"box":[283,265,448,390],"patch":[-100,6],"ring":9,"rim":0.55,"white":9999,"dark":[95,0],"edge":[[274,414],[279,415],[284,413],[289,413],[294,414],[299,416],[304,419],[309,421],[314,423],[319,424],[324,426],[329,427],[334,428],[339,428],[344,429],[349,429],[354,429],[359,426],[364,409],[369,394],[374,382],[379,371],[382,371]],"top":[[336.5,316.7],[337.6,312.17747906604365],[340.8,305.66611626088246],[346,299.27651019814124],[352.9,293.218168517532],[361.1,289.2990311320976],[370.3,287.52507208781816],[380,287.5],[389.7,288.6250720878182],[399,292.3990311320976],[407.2,297.318168517532],[414.1,304.37651019814126],[419.2,311.7661162608824],[422.4,319.3774790660437],[423.5,329.6]],"bottom":[[336.5,316.7],[337.6,334.4],[340.8,341.5],[345.9,348.8],[352.8,355.1],[361,360.2],[370.3,363.6],[380,365.2],[389.7,364.9],[398.9,362.6],[407.2,358.7],[414,353.1],[419.2,346.9],[422.4,339.6],[423.5,329.6]],"line":[[315,332.5],[324,330.4],[334,329],[343,330.6],[352,334.3],[362,339.9],[371,344.6],[380,347.6],[390,349.1],[399,349.9],[408,349],[418,350],[427,352.8]],"arc":77.69999999999999,"open":"54b9209299","lid":"8bf4696896"},{"box":[504,264,669,390],"patch":[-291,6],"ring":9,"rim":0.55,"white":9999,"dark":[95,0],"edgeL":[[273,531],[278,533],[283,535],[288,536],[293,535],[298,533],[303,531],[308,529],[313,528],[318,525],[323,525],[328,523],[333,522],[338,522],[343,522],[348,522],[353,522],[358,524],[363,531],[368,552],[373,564],[378,574],[382,579]],"top":[[527.5,326],[528.6,319.3774790660437],[531.8,311.7661162608824],[536.9,303.37651019814126],[543.8,296.718168517532],[552,291.8990311320976],[561.3,288.1250720878182],[571,286.7],[580.7,287.22507208781815],[589.9,289.49903113209757],[598.2,293.818168517532],[605,299.27651019814124],[610.2,306.56611626088244],[613.4,313.27747906604367],[614.5,324.4]],"bottom":[[527.5,326],[528.6,337.5],[531.8,345],[537,352.1],[543.8,358],[552.1,362.2],[561.3,364.7],[571,365.4],[580.7,363.9],[590,360.7],[598.2,355.9],[605.1,349],[610.2,342.5],[613.4,335.4],[614.5,324.4]],"line":[[522,352.3],[531,349.6],[541,349],[550,349],[559,349],[569,347.3],[578,344.6],[587,340.1],[597,334.3],[606,330.4],[615,329],[625,330.3],[634,332]],"arc":78.69999999999999,"open":"49f6848c9b","lid":"464d4b5e41"}],IMG={"body":"eb71c54805","tail":"b8e982bd44"};
const $=id=>document.getElementById(id),{W,H,d:D,sole:SOLE,cx:CX,tail:T}=FIT,FR=FIT.frame,CW=FR?Math.round(FR[0]):W+120,CH=FR?Math.round(FR[1]):H+110,OX=FR?Math.round((CW-W)/2):60,OY=FR?Math.round(CH*.93-FR[2]):70,   // 틀이 있으면 머리 크기와 발선을 좌우가 똑같이 맞춘다
  G=10;
const TP=T&&T.line,FL=FIT.flip?-1:1,CU=FIT.curl;
// 웅크린 몸의 숨: 머리 둘레와 꼬리 아래는 멈추고 등으로 갈수록 오르내린다
const curlW=(x,y)=>{const P=CU.still;let hit=false,d=1e9;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],l=(b[0]-a[0])**2+(b[1]-a[1])**2,t=Math.max(0,Math.min(1,((x-a[0])*(b[0]-a[0])+(y-a[1])*(b[1]-a[1]))/l));d=Math.min(d,Math.hypot(x-a[0]-t*(b[0]-a[0]),y-a[1]-t*(b[1]-a[1])));if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])hit=!hit}return hit?0:ss(0,190,d)*ss(0,1,(CU.floor-y)/(CU.floor-CU.top))};
const ang=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0]);
const segD=(P,x,y)=>{let b=[1e9];for(let i=0;i<P.length-1;i++){const a=P[i],c=P[i+1],l=(c[0]-a[0])**2+(c[1]-a[1])**2,k=((x-a[0])*(c[0]-a[0])+(y-a[1])*(c[1]-a[1]))/l,t=Math.max(0,i===P.length-2?k:Math.min(1,k)),px=a[0]+t*(c[0]-a[0]),py=a[1]+t*(c[1]-a[1]),d=Math.hypot(x-px,y-py);if(d<b[0])b=[d,i,t,x-px,y-py]}return b};
// 원화를 촘촘한 그물에 붙인다. 머리와 두 앞발은 고정이고 가슴의 숨, 꼬리, 귀 끝만 움직인다
const V=[],IX=[],nx=Math.ceil(W/G),ny=Math.ceil(H/G);
for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const x=Math.min(W,i*G),y=Math.min(H,j*G),h=(SOLE-y)/D,o={x,y,b:T?ss(30,120,h)*(1-ss(150,192,h)):0,tail:T&&segD(TP,x,y),curl:CU?curlW(x,y):0};
  FIT.ears.forEach((e,n)=>{const [ax,ay]=e.a,[bx,by]=e.b,L=Math.hypot(bx-ax,by-ay),k=((x-ax)*(by-ay)-(y-ay)*(bx-ax))/L,s=((x-ax)*(bx-ax)+(y-ay)*(by-ay))/L/L;if(k>0&&s>-.5&&s<1.5)o.ear=[n,Math.min(1.1,k/e.h)]});V.push(o)}
for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+1,c=a+nx+1,d=c+1;IX.push(a,b,c,b,d,c)}
const POS={body:new Float32Array(V.length*2),tail:new Float32Array(V.length*2)};
// 꼬리: 뿌리는 바닥에 붙어 있고 끝으로 갈수록 늦게, 조금 더 들렸다가 내려온다. 마디 길이는 그대로다
function tail(t,m){const n=TP.length-1,A=i=>-T.side*.17*(i/n)**1.3*(.5-.5*Math.cos(2*Math.PI*t/3.2-.9*(i/n)))*m,N=[...Array(n+1)].map((_,i)=>A(i)),Q=[[...TP[0]]];
  for(let i=0;i<n;i++){const a=(N[i]+N[i+1])/2,c=Math.cos(a),q=Math.sin(a),x=TP[i+1][0]-TP[i][0],y=TP[i+1][1]-TP[i][1];Q.push([Q[i][0]+x*c-y*q,Q[i][1]+x*q+y*c])}return {N,Q}}
function pose(s){const b=.5-.5*Math.cos(2*Math.PI*s.t/3.8),m=s.still?0:1,{N,Q}=T?tail(s.t,m):{};V.forEach((o,n)=>{let {x,y}=o;
  if(T){const [,i,t,dx,dy]=o.tail,a=mix(N[i],N[i+1],Math.min(1,t)),c=Math.cos(a),q=Math.sin(a);POS.tail[n*2]=mix(Q[i][0],Q[i+1][0],t)+dx*c-dy*q;POS.tail[n*2+1]=mix(Q[i][1],Q[i+1][1],t)+dx*q+dy*c}
  if(o.b){x+=(x-CX)*.013*b*o.b*m;y-=.7*D*b*o.b*m}
  if(o.curl){y-=1.6*CU.d*b*o.curl*m}
  if(o.ear&&s.ear&&(s.earSide??0)===o.ear[0]){const e=FIT.ears[o.ear[0]],h=o.ear[1],a=e.turn*.13*s.ear*h*h,cx=(e.a[0]+e.b[0])/2,cy=(e.a[1]+e.b[1])/2,u=x-cx,v=y-cy;x=cx+u*Math.cos(a)-v*Math.sin(a);y=cy+u*Math.sin(a)+v*Math.cos(a)}
  POS.body[n*2]=x;POS.body[n*2+1]=y})}
$('top').width=CW;$('top').height=CH;$('gl').width=CW;$('gl').height=CH;document.querySelector('main').style.maxWidth=`max(300px,min(900px,calc((100vh - 170px)*${(CW/CH).toFixed(4)})))`;
const gl=$('gl').getContext('webgl',{premultipliedAlpha:true,antialias:true,preserveDrawingBuffer:true}),sh=(t,c)=>{const s=gl.createShader(t);gl.shaderSource(s,c);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s},pr=gl.createProgram();
gl.attachShader(pr,sh(gl.VERTEX_SHADER,`attribute vec2 p,q;varying vec2 v;void main(){v=q/vec2(${W}.,${H}.);vec2 c=(p+vec2(${OX}.,${OY}.))/vec2(${CW}.,${CH}.)*2.-1.;gl_Position=vec4(c.x*${FL}.,-c.y,0,1);}`));
gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,`precision highp float;varying vec2 v;uniform sampler2D a;void main(){gl_FragColor=texture2D(a,v);}`));
gl.linkProgram(pr);gl.useProgram(pr);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
const P=gl.getAttribLocation(pr,'p'),Q=gl.getAttribLocation(pr,'q'),vb=gl.createBuffer(),ub=gl.createBuffer();gl.enableVertexAttribArray(P);gl.enableVertexAttribArray(Q);
gl.bindBuffer(gl.ARRAY_BUFFER,ub);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(V.flatMap(o=>[o.x,o.y])),gl.STATIC_DRAW);gl.vertexAttribPointer(Q,2,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(IX),gl.STATIC_DRAW);
const img=u=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src=u}),px=(i,w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.drawImage(i.raw,0,0);return g.getImageData(0,0,w,h).data};
let shut=0;const TEX={};
function draw(s){gl.viewport(0,0,CW,CH);gl.clear(gl.COLOR_BUFFER_BIT);
  gl.bindTexture(gl.TEXTURE_2D,TEX.body);if(s.blink!==shut){shut=s.blink;for(const e of EYES){let lid=e.c;if(e.n&&shut<1){const k=ss(.8,1,shut);lid=e.m;for(let i=0;i<lid.length;i++)lid[i]=mix(e.n[i],e.c[i],k)}drawEye(e,e.o,lid,shut,e.out);gl.texSubImage2D(gl.TEXTURE_2D,0,e.box[0],e.box[1],e.w,e.h,gl.RGBA,gl.UNSIGNED_BYTE,e.out)}}
  pose(s);gl.bindBuffer(gl.ARRAY_BUFFER,vb);for(const k in IMG){gl.bindTexture(gl.TEXTURE_2D,TEX[k]);gl.bufferData(gl.ARRAY_BUFFER,POS[k],gl.DYNAMIC_DRAW);gl.vertexAttribPointer(P,2,gl.FLOAT,false,0,0);gl.drawElements(gl.TRIANGLES,IX.length,gl.UNSIGNED_SHORT,0)}}
const GR={"base":"7161b6b8ff","shade":"1ad6847e4d","arm":"43ed91cc02","tongue":"800c16d545","lip":[419,430],"cell":[119,90],"elbow":[305,890],"paw":[392,492],"head":[478,640],"lick":[13,14,10]};
// 0.9초에 눈을 감고 1.2초에 세수 그림으로 → 앞발 세 번 핥기 → 귀 밑까지 올려 볼을 쓸기 두 번 → 6.9초에 앉은 그림으로 돌아와 눈을 뜬다
const TOTAL=8.6,IN=1.2,OUT=6.9,tongue=new Image,pen=$('top').getContext('2d');
// [시각, 팔 각도(도, +는 입 쪽), 팔 높이(+는 아래), 손목 각도, 고개 각도(+는 숙이기)]
const KEY=[[1.2,...GR.lick,0],[1.5,...GR.lick,1.6],[3.2,...GR.lick,1.6],[3.95,-8,-24,-6,-2.4],[4.15,-8,-24,-6,-2.4],[4.95,9,8,8,.4],[5.55,-7,-22,-5,-2.2],[5.7,-7,-22,-5,-2.2],[6.45,12,12,8,.8],[6.9,...GR.lick,0]];
const keyAt=s=>{let i=0;while(i<KEY.length-2&&s>KEY[i+1][0])i++;const a=KEY[i],b=KEY[i+1],k=ss(0,1,(s-a[0])/(b[0]-a[0]));return a.slice(1).map((v,n)=>mix(v,b[n+1],k))};
const LICK=[1.5,2.08,2.66],lickAt=s=>{for(const a of LICK){const t=(s-a)/.5;if(t>0&&t<1)return t}return 0},R=Math.PI/180;
const turn=(x,y,c,a)=>{const u=x-c[0],v=y-c[1],k=Math.cos(a),q=Math.sin(a);return [c[0]+u*k-v*q,c[1]+u*q+v*k]};
const AX=(()=>{const [a,b]=[GR.elbow,GR.paw],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return {l,d:[(b[0]-a[0])/l,(b[1]-a[1])/l]}})();
const HW=V.map(o=>1-ss(GR.head[1]-60,GR.head[1]+90,o.y)),AW=V.map(o=>{const u=o.x-GR.elbow[0],v=o.y-GR.elbow[1],t=(u*AX.d[0]+v*AX.d[1])/AX.l,c=-u*AX.d[1]+v*AX.d[0];return [ss(-.12,.42,t)*(.35+.65*ss(-125,-40,c)),ss(.62,.98,t)]}),WR=[GR.elbow[0]+AX.d[0]*AX.l*.74,GR.elbow[1]+AX.d[1]*AX.l*.74];
const layer=(k,pos)=>{gl.bindTexture(gl.TEXTURE_2D,TEX[k]);gl.bufferData(gl.ARRAY_BUFFER,pos,gl.DYNAMIC_DRAW);gl.vertexAttribPointer(P,2,gl.FLOAT,false,0,0);gl.drawElements(gl.TRIANGLES,IX.length,gl.UNSIGNED_SHORT,0)};
const PB=new Float32Array(V.length*2),PA=new Float32Array(V.length*2);
function wash(s){let [a,dy,w,h]=keyAt(s);const t=lickAt(s);if(t)h+=1.5*Math.sin(Math.PI*t);
  V.forEach((o,n)=>{const q=turn(o.x,o.y,GR.head,h*R*HW[n]);PB[n*2]=q[0];PB[n*2+1]=q[1];
    let z=turn(o.x,o.y,WR,w*R*AW[n][1]);z=turn(z[0],z[1],GR.elbow,a*R*AW[n][0]);PA[n*2]=z[0];PA[n*2+1]=z[1]+dy*(.25+.75*AW[n][0])});
  gl.viewport(0,0,CW,CH);gl.clear(gl.COLOR_BUFFER_BIT);gl.bindBuffer(gl.ARRAY_BUFFER,vb);layer('base',PB);gl.blendFunc(gl.DST_ALPHA,gl.ONE_MINUS_SRC_ALPHA);layer('shade',PA);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);   // 그늘은 몸 위에만 진다
  layer('arm',PA);
  pen.setTransform(1,0,0,1,0,0);pen.clearRect(0,0,CW,CH);if(t){const f=Math.min(23,Math.floor(t*24)),[tw,th]=GR.cell,q=Math.cos(h*R),e=Math.sin(h*R),[cx,cy]=[GR.head[0]+OX,GR.head[1]+OY];pen.setTransform(q,e,-e,q,cx,cy);pen.drawImage(tongue,f%8*tw,Math.floor(f/8)*th,tw,th,GR.lip[0]-GR.head[0],GR.lip[1]-GR.head[1],tw,th)}}
const shutAt=s=>s<1.12?ss(.82,1.12,s):s<7.1?1:1-ss(7.1,7.55,s);
const show=t=>{const s=t%TOTAL;if(s>=IN&&s<OUT)wash(s);else{pen.setTransform(1,0,0,1,0,0);pen.clearRect(0,0,CW,CH);draw({still:true,t:0,ear:s>7.9&&s<8.24?Math.sin(Math.PI*(s-7.9)/.34)**2:0,earSide:0,blink:shutAt(s)})}};
let time=0,last=0,run=true,rate=1;const setRun=v=>{run=v;$('play').textContent=v?'잠깐 멈추기':'이어 보기'};
$('play').onclick=()=>setRun(!run);$('slow').onclick=()=>{rate=rate===1?.5:1;$('slow').setAttribute('aria-pressed',rate===.5);setRun(true)};$('reset').onclick=()=>{time=0;setRun(true)};
if(location.hash.includes('embed'))document.body.classList.add('embed');
function frame(t){if(run)time+=Math.max(0,Math.min(.05,(t-last)/1000))*rate;last=t;show(time);requestAnimationFrame(frame)}
(async()=>{tongue.src=GR.tongue;await tongue.decode();for(const k of ['base','shade','arm'])IMG[k]=GR[k];for(const k in IMG){const i=await img(IMG[k]);gl.bindTexture(gl.TEXTURE_2D,TEX[k]=gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i);for(const [a,b] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,b)}
  for(const e of EYES){e.w=e.box[2]-e.box[0];e.h=e.box[3]-e.box[1];e.o=px(await img(e.open),e.w,e.h);e.c=px(await img(e.lid),e.w,e.h);if(e.bare){e.n=px(await img(e.bare),e.w,e.h);e.m=new Uint8ClampedArray(e.w*e.h*4)}e.out=new Uint8Array(e.w*e.h*4)}
  for(const k of ['base','shade','arm'])delete IMG[k];window.shot=h=>show(+(new URLSearchParams(h).get('t')||0));document.title='ready';
  if(location.hash.includes('t='))shot(location.hash.slice(1));else{document.title=NAME;requestAnimationFrame(t=>{last=t;frame(t)})}})();

}};
