// 네아이-곤지-정면걷기.html에서 옮김(scripts/cat-gon-code.cjs). 손으로 고치지 않는다
export default {files:{"0973945a27":{"url":"0973945a27.webp","size":[398,605],"box":[-0.020100502512562814,-0.013223140495867768,1.035175879396985,1.0231404958677686]},"e8d858135d":{"url":"e8d858135d.webp","size":[421,490],"box":[-0.014251781472684086,-0.012244897959183673,1.0285035629453683,1.0244897959183674]},"7ec3250950":{"url":"7ec3250950.webp","size":[421,490],"box":[-0.014251781472684086,-0.012244897959183673,0.9833729216152018,1.0285714285714285]},"5c84ad4571":{"url":"5c84ad4571.webp","size":[288,498],"box":[-0.020833333333333332,-0.012048192771084338,1.0416666666666667,1.0240963855421688]},"e840c47d2b":{"url":"e840c47d2b.webp","size":[288,498],"box":[0.3923611111111111,-0.012048192771084338,0.6284722222222222,0.463855421686747]},"ee86d8b94d":{"url":"ee86d8b94d.webp","size":[859,1245],"box":[-0.006984866123399301,-0.004819277108433735,1.0139697322467986,1.0096385542168675]},"5a31cee26c":{"url":"5a31cee26c.webp","size":[859,1245],"box":[-0.006984866123399301,-0.004819277108433735,1.0139697322467986,0.8899598393574297]},"375111e834":{"url":"375111e834.webp","size":[222,500],"box":[-0.02702702702702703,-0.012,1.054054054054054,1.024]},"3aaf540f85":{"url":"3aaf540f85.webp","size":[238,548],"box":[-0.025210084033613446,-0.010948905109489052,1.050420168067227,1.0218978102189782]},"a37121500b":{"url":"a37121500b.webp","size":[116,110],"box":[0,0,1,1],"eye":1},"be418939e5":{"url":"be418939e5.webp","size":[116,110],"box":[0,0,1,1],"eye":1},"558e6d7878":{"url":"558e6d7878.webp","size":[114,110],"box":[0,0,1,1],"eye":1},"584c541c39":{"url":"584c541c39.webp","size":[114,110],"box":[0,0,1,1],"eye":1}},scale:1,top:false,mirror:"",run({document,window,location,Image,requestAnimationFrame,bytes}){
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
  for(let x=x0;x<x1;x++){const t=(x-lx)/(rx-lx),m=at(E.line,x),up=mix(at(E.top,x),m,b),lo=mix(at(E.bottom,x),m,b*b),wide=t>0&&t<1?Math.sin(Math.PI*t)**.6:0,rim=mix(4.2,2.3,b)*wide*E.rim;
    const inX=ss(L-1,L+2,x)*(1-ss(R-2,R+1,x)),S=(P,f,u=1)=>Math.hypot(1,(mix(at(P,x+2),at(E.line,x+2),u)-mix(at(P,x-2),at(E.line,x-2),u))/4),su=S(E.top,0,b),sl=S(E.bottom,0,b*b),edge=mix(ss(L-1,L+4,x)*(1-ss(R-6,R+1,x)),1,ss(.75,1,b));
    for(let y=y0;y<y1;y++){const i=((y-y0)*w+x-x0)*4,hole=inX*ss(-.8,.8,(y-up)/su)*(1-ss(-.8,.8,(y-lo)/sl))*(b>.985?0:1);   // 아직 보이는 눈
      const start=ss(0,.12,b),ink=.92*wide**.5*(1-ss(rim*.45,rim+1.2,Math.abs((y-up)/su+rim*.35)))*edge*ss(0,.12,b);
      for(let c=0;c<3;c++){const fur=mix(open[i+c],lid[i+c],start);out[i+c]=Math.round(mix(mix(fur,open[i+c],hole),[30,25,24][c],ink))}}}return out}
function check(F){const bad=[],N=800,step=2*F.reach/F.duty/N;let prev,drop=0;for(let i=0;i<=N;i++){const g=gait(F,i/N,1);for(const id of IDS){const R=restLeg(F,id),J=g[id].J;for(let j=0;j<3;j++)if(Math.abs(dist(J[j],J[j+1])-dist(R[j],R[j+1]))>1e-6)bad.push(id+' 마디 '+j);drop=Math.max(drop,J[0][1]-R[0][1]);
      if(prev&&g[id].up===0&&prev[id].up===0&&Math.abs(prev[id].J[3][0]-J[3][0]-step)>1e-6)bad.push(id+' 미끄러짐');if(J[3][1]>R[3][1]+1e-9)bad.push(id+' 바닥 아래')}prev=g}
  let rest=0;const g=gait(F,.3,0);for(const id of IDS)g[id].J.forEach((p,i)=>rest=Math.max(rest,dist(p,restLeg(F,id)[i])));return {bad:[...new Set(bad)],drop:+drop.toFixed(1),rest:+rest.toFixed(3)}}
if(typeof module!=='undefined')module.exports={ss,restLeg,legAt,gait,tailAt,earAt,blinkAt,drawEye,check,IDS};

const FIT={"W":1024,"H":1536,"name":"곤지","view":"정면","d":4.49,"sole":1444,"top":955,"tail":[[338,600],[336,480],[335,380],[335,280],[333,205],[318,152],[285,122],[240,112],[208,130],[197,160]],"ears":[{"a":[362,335],"b":[512,208],"h":150,"turn":-1},{"a":[640,208],"b":[800,335],"h":150,"turn":1}],"spread":1,"duty":0.62,"w":{"sway":0.2}},LAY=[{"k":"tail","box":[0,0,398,605],"a":"0973945a27","r":null},{"k":"nearHind","box":[63,953,484,1443],"leg":{"id":"nearHind","kind":"hind","side":-1,"seam":0,"copy":[-77,-50],"crease":380,"shade":[0.95,0.945,0.94],"from":1335,"root":1000,"wrist":1312},"a":"e8d858135d","r":"7ec3250950"},{"k":"farHind","box":[586,953,874,1451],"leg":{"id":"farHind","kind":"hind","side":1,"seam":1,"copy":[28,-50],"shade":[0.9,0.885,0.88],"from":1090,"root":1000,"wrist":1312,"tuck":[-26,1150,1210],"late":true},"a":"5c84ad4571","r":"e840c47d2b"},{"k":"body","box":[153,17,1012,1262],"a":"ee86d8b94d","r":"5a31cee26c"},{"k":"nearFore","box":[342,953,564,1453],"leg":{"id":"nearFore","kind":"fore","side":-1,"outer":0,"inner":0,"root":955,"wrist":1345},"a":"375111e834","r":null},{"k":"farFore","box":[558,953,796,1501],"leg":{"id":"farFore","kind":"fore","side":1,"outer":1,"inner":1,"root":955,"wrist":1345},"a":"3aaf540f85","r":null}],EYES=[{"box":[436,318,552,428],"patch":[-92,-10],"ring":8,"rim":1,"dark":[95,0],"edge":[[320,530],[330,531],[340,532],[350,535],[360,539],[370,542],[380,543.5],[390,544],[400,543.5],[405,540],[412,522],[418,505],[428,482]],"top":[[451,375],[452,362],[458,350],[468,340],[481,334],[495,333],[508,335],[520,341],[529,351],[535,362],[538,375],[540,390],[541,402]],"bottom":[[451,375],[454,388],[461,398],[471,406],[483,411],[497,413],[511,411],[524,406],[533,403],[541,402]],"line":[[446,383],[460,393],[478,400],[496,403],[514,404],[530,403],[543,402]],"open":"a37121500b","lid":"be418939e5"},{"box":[622,318,736,428],"patch":[-279,-10],"ring":8,"rim":1,"dark":[95,0],"edgeL":[[320,635],[330,637],[340,639],[350,637],[360,635],[370,633],[380,632],[390,631],[400,631.5],[405,637],[412,660],[418,680],[428,702]],"top":[[634,402],[636,390],[638,375],[642,360],[649,348],[659,339],[672,333],[685,333],[698,336],[709,343],[716,353],[719,365],[719.1,375]],"bottom":[[634,402],[643,404],[655,408],[668,411],[682,411],[695,408],[706,401],[714,392],[719.1,375]],"line":[[632,402],[645,403],[660,404],[678,403],[696,400],[711,393],[724,382]],"open":"558e6d7878","lid":"584c541c39"}];
const $=id=>document.getElementById(id),{W,H,d:D,duty}=FIT,OX=120,OY=70,CW=W+240,CH=H+150,TP=FIT.tail,BACK=FIT.view==='뒤';
const segD=(P,x,y)=>{let b=[1e9];for(let i=0;i<P.length-1;i++){const a=P[i],c=P[i+1],l=(c[0]-a[0])**2+(c[1]-a[1])**2,t=Math.max(0,Math.min(1,((x-a[0])*(c[0]-a[0])+(y-a[1])*(c[1]-a[1]))/l)),px=a[0]+t*(c[0]-a[0]),py=a[1]+t*(c[1]-a[1]),d=Math.hypot(x-px,y-py);if(d<b[0])b=[d,i,t,x-px,y-py]}return b};
// 다리 길이에 고르게 나눠 접는다: 양 끝 18%만 부드럽게 이어 한곳에 주름이 몰리지 않는다
const fold=t=>{t=Math.max(0,Math.min(1,t));const e=.18,v=1/(1-e);return t<e?v*t*t/(2*e):t>1-e?1-v*(1-t)*(1-t)/(2*e):v*(t-e/2)};
const AT={nearHind:0,nearFore:.25,farHind:.5,farFore:.75};
// 발: 디딜 때는 땅과 같은 속도로 멀어지고(정면) 들 때 앞으로 온다. y는 원근으로 줄어든 거리다
function foot(g,phase){const p=((phase-AT[g.id])%1+1)%1;let u,up=0;if(p<duty)u=1-2*p/duty;else{const t=(p-duty)/(1-duty),v=-2*(1-duty)/duty,a=t*t,b=a*t;u=-(2*b-3*a+1)+(b-2*a+t)*v+(3*a-2*b)+(b-a)*v;up=Math.sin(Math.PI*t)**2}
  const front=g.kind==='fore';return {u,up,dy:(BACK?-u*7.5:u*7.5)*D-7.5*D-up*(front?(BACK?7:13):(BACK?12:11))*D,dx:g.side*up*(front?1.4:.5)*D*FIT.spread}}
const M=LAY.map(l=>{const G=12,[x0,y0,x1,y1]=l.box,gx=Math.floor(x0/G),gy=Math.floor(y0/G),nx=Math.ceil(x1/G)-gx,ny=Math.ceil(y1/G)-gy,v=[],ix=[];
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const x=Math.max(x0,Math.min(x1,(gx+i)*G)),y=Math.max(y0,Math.min(y1,(gy+j)*G)),o={x,y};
    if(l.leg){o.w=fold((y-l.leg.root)/(l.leg.wrist-l.leg.root));o.wx=ss(l.leg.root,l.leg.wrist,y);if(l.leg.tuck)o.tuck=l.leg.tuck[0]*ss(l.leg.tuck[1],l.leg.tuck[2],y)}
    if(l.k==='tail')o.tail=segD(TP,x,y);
    if(l.k==='body')(FIT.ears||[]).forEach((e,n)=>{const [ax,ay]=e.a,[bx,by]=e.b,L=Math.hypot(bx-ax,by-ay),h=((x-ax)*(by-ay)-(y-ay)*(bx-ax))/L,t=((x-ax)*(bx-ax)+(y-ay)*(by-ay))/L/L;if(h>0&&t>-.5&&t<1.5)o.ear=[n,Math.min(1.1,h/e.h)]});
    o.hip=ss(FIT.top-430,FIT.top-60,y)*(1-ss(FIT.top+20,FIT.sole-150,y));v.push(o)}
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+1,c=a+nx+1,d=c+1;ix.push(a,b,c,b,d,c)}
  return {l,v,ix:new Uint16Array(ix),pos:new Float32Array(v.length*2),uv:new Float32Array(v.flatMap(o=>[(o.x-x0)/(x1-x0),(o.y-y0)/(y1-y0)]))}});
const ang=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0]),wrap=d=>Math.atan2(Math.sin(d),Math.cos(d));
function pose(m,s){const g=m.l.leg,f=g&&foot(g,s.phase),A=s.amount,hip=Math.sin(2*Math.PI*(s.phase-.06))*.7*D*A;let T,node;
  if(m.l.k==='tail'){T=tailAt(FIT,s.tail,s.tailAmount??1);const a=[];for(let i=0;i<T.length-1;i++)a.push(wrap(ang(T[i],T[i+1])-ang(TP[i],TP[i+1])));node=[0,...a.slice(1).map((v,i)=>(v+a[i])/2),a.at(-1)]}
  m.v.forEach((o,n)=>{let x=o.x,y=o.y;
    if(g){x+=(f.dx*o.wx+0)*A+(o.tuck||0)*(1-Math.min(1,A*1.6));y+=f.dy*o.w*A}
    if(o.tail){const [,i,t,dx,dy]=o.tail,a=mix(node[i],node[i+1],t),c=Math.cos(a),q=Math.sin(a);x=mix(T[i][0],T[i+1][0],t)+dx*c-dy*q+(BACK?hip:hip*.6);y=mix(T[i][1],T[i+1][1],t)+dx*q+dy*c}
    if(o.ear&&s.ear&&(s.earSide??0)===o.ear[0]){const e=FIT.ears[o.ear[0]],h=o.ear[1],a=e.turn*.13*s.ear*h*h,cx=(e.a[0]+e.b[0])/2,cy=(e.a[1]+e.b[1])/2,u=x-cx,v=y-cy;x=cx+u*Math.cos(a)-v*Math.sin(a);y=cy+u*Math.sin(a)+v*Math.cos(a)}
    m.pos[n*2]=x+o.hip*hip;m.pos[n*2+1]=y})}
$('gl').width=CW;$('gl').height=CH;document.querySelector('main').style.maxWidth=`max(300px,min(900px,calc((100vh - 170px)*${(CW/CH).toFixed(4)})))`;
const gl=$('gl').getContext('webgl',{premultipliedAlpha:true,antialias:true,preserveDrawingBuffer:true});
const sh=(t,c)=>{const s=gl.createShader(t);gl.shaderSource(s,c);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s},pr=gl.createProgram();
gl.attachShader(pr,sh(gl.VERTEX_SHADER,`attribute vec2 p,q;varying vec2 v;void main(){v=q;vec2 c=(p+vec2(${OX}.,${OY}.))/vec2(${CW}.,${CH}.)*2.-1.;gl_Position=vec4(c.x,-c.y,0,1);}`));
gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,`precision highp float;varying vec2 v;uniform sampler2D a,c;uniform float m;void main(){gl_FragColor=mix(texture2D(a,v),texture2D(c,v),m);}`));
gl.linkProgram(pr);gl.useProgram(pr);const U=n=>gl.getUniformLocation(pr,n),P=gl.getAttribLocation(pr,'p'),Q=gl.getAttribLocation(pr,'q');gl.enableVertexAttribArray(P);gl.enableVertexAttribArray(Q);gl.uniform1i(U('a'),0);gl.uniform1i(U('c'),1);const UM=U('m');
gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
for(const m of M){m.vb=gl.createBuffer();m.ub=gl.createBuffer();m.ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,m.ub);gl.bufferData(gl.ARRAY_BUFFER,m.uv,gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,m.ix,gl.STATIC_DRAW)}
const img=u=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src=u}),tex=i=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i);for(const [a,b] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,b);return t};
const px=(i,w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.drawImage(i.raw,0,0);return g.getImageData(0,0,w,h).data};
let shut=0;const BODY=M.find(m=>m.l.k==='body');
function draw(s){gl.viewport(0,0,CW,CH);gl.clear(gl.COLOR_BUFFER_BIT);gl.activeTexture(gl.TEXTURE0);
  if(s.blink!==shut){shut=s.blink;for(const e of EYES){drawEye(e,e.o,e.c,shut,e.out);for(const t of [BODY.t,BODY.t0])if(t){gl.bindTexture(gl.TEXTURE_2D,t);gl.texSubImage2D(gl.TEXTURE_2D,0,e.box[0]-BODY.l.box[0],e.box[1]-BODY.l.box[1],e.w,e.h,gl.RGBA,gl.UNSIGNED_BYTE,e.out)}}}
  for(const m of M){pose(m,s);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,m.t0||m.t);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,m.t);gl.uniform1f(UM,m.t0?1-Math.min(1,s.amount*2.5):0);
    gl.bindBuffer(gl.ARRAY_BUFFER,m.ub);gl.vertexAttribPointer(Q,2,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,m.vb);gl.bufferData(gl.ARRAY_BUFFER,m.pos,gl.DYNAMIC_DRAW);gl.vertexAttribPointer(P,2,gl.FLOAT,false,0,0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.ib);gl.drawElements(gl.TRIANGLES,m.ix.length,gl.UNSIGNED_SHORT,0)}}
let time=0,phase=0,amount=0,run=false,last=0,once={},side=0;
function frame(t){const d=Math.max(0,Math.min(.05,(t-last)/1000))*($('slow').getAttribute('aria-pressed')==='true'?.35:1);last=t;time+=d;amount=Math.max(0,Math.min(1,amount+(run?d:-d)/.45));if(amount>0)phase+=d/1.15*amount;
  const tap=once.ear!=null&&time-once.ear<.34,auto=earAt(time);draw({phase,amount,tail:time,ear:tap?Math.sin(Math.PI*(time-once.ear)/.34)**2:auto,earSide:tap?side:Math.floor((time+3.4)/5.6)%2,blink:Math.max(blinkAt(time),once.blink!=null&&time-once.blink<.4?blinkAt(time-once.blink+2.2):0)});requestAnimationFrame(frame)}
const press=(id,f)=>$(id).onclick=()=>{const on=$(id).getAttribute('aria-pressed')!=='true';$(id).setAttribute('aria-pressed',on);f(on)};
press('play',v=>{run=v;$('play').textContent=v?'멈추기':'걷기'});press('slow',()=>{});$('blink').onclick=()=>once.blink=time;$('ear').onclick=()=>{once.ear=time;side^=1};if(!EYES.length)$('blink').remove();
(async()=>{for(const m of M){m.t=tex(await img(m.l.a));if(m.l.r)m.t0=tex(await img(m.l.r))}
  for(const e of EYES){e.w=e.box[2]-e.box[0];e.h=e.box[3]-e.box[1];e.o=px(await img(e.open),e.w,e.h);e.c=px(await img(e.lid),e.w,e.h);e.out=new Uint8Array(e.w*e.h*4)}
  window.shot=h=>{h=new URLSearchParams(h);draw({phase:+(h.get('p')||0),amount:+(h.get('a')??1),tail:+(h.get('t')||0),tailAmount:+(h.get('ta')??1),ear:+(h.get('ear')||0),earSide:+(h.get('es')||0),blink:+(h.get('blink')||0)})};document.title='ready';
  if(location.hash.includes('p='))shot(location.hash.slice(1));else{$('play').click();requestAnimationFrame(t=>{last=t;frame(t)})}})();

}};
