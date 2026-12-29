// 네아이-랄-세수-오른쪽.html에서 옮김(scripts/cat-gon-code.cjs). 손으로 고치지 않는다
export default {files:{"26d3eb224f":{"url":"26d3eb224f.webp","size":[124,126],"box":[0,0,1,1],"eye":1},"7267f04f54":{"url":"7267f04f54.webp","size":[124,126],"box":[0,0,1,1],"eye":1},"16f02a5e6e":{"url":"16f02a5e6e.webp","size":[102,122],"box":[0,0,1,1],"eye":1},"cabd9b8e5b":{"url":"cabd9b8e5b.webp","size":[102,122],"box":[0,0,1,1],"eye":1},"621e66e102":{"url":"621e66e102.webp","size":[1024,1536],"box":[0.068359375,0.10546875,0.8994140625,0.798828125]},"64d18090d0":{"url":"64d18090d0.webp","size":[1024,1536],"box":[0.068359375,0.10546875,0.8994140625,0.82421875]},"3225e09355":{"url":"3225e09355.webp","size":[1024,1536],"box":[0.50390625,0.3274739583333333,0.291015625,0.3509114583333333]},"dfe48ddfe5":{"url":"dfe48ddfe5.webp","size":[1024,1536],"box":[0.501953125,0.3385416666666667,0.27734375,0.3287760416666667]},"aa012ea7af":{"url":"aa012ea7af.webp","size":[792,225],"box":[0.020202020202020204,0.022222222222222223,0.9608585858585859,0.8711111111111111]}},scale:0.7,top:true,mirror:"",run({document,window,location,Image,requestAnimationFrame,bytes}){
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
function drawEye(E,open,lid,b,out){const [x0,y0,x1,y1]=E.box,w=x1-x0,h=y1-y0,at=(P,x)=>{let i=1;while(i<P.length-1&&x>P[i][0])i++;const a=P[i-1],c=P[i];return a[1]+(c[1]-a[1])*Math.max(0,Math.min(1,(x-a[0])/(c[0]-a[0]||1)))};
  out.set(open);if(b<=0)return out;if(b>=1){out.set(lid);return out}
  // 눈꺼풀이 지나간 자리는 감은 눈 원화의 털을 제자리에 드러낸다. 뜬 눈의 테두리와 눈꼬리는 바깥 윤곽(P만큼 넓힌 눈) 안에서 함께 접힌다. 털은 끌지 않는다
  const L=E.top[0][0],R=E.top.at(-1)[0],PR=E.outer?3:8,PL=8,c0=(L-PL+R+PR)/2,hw=(R-L+PL+PR)/2,V=6,hh=Math.max(...E.bottom.map(v=>v[1]))-Math.min(...E.top.map(v=>v[1])),big=1+2*V/hh,lx=E.line[0][0],rx=E.line.at(-1)[0],q=1-(1-b)**1.35,shut=ss(.94,1,b),n=ss(0,.3,b),thin=1-.72*b,late=ss(.9,1,b),T=E.thick;
  for(let x=x0;x<x1;x++){const xi=(L+R)/2+(x-c0)*(R-L)/2/hw,yc=mix(E.top[0][1],E.top.at(-1)[1],Math.max(0,Math.min(1,(xi-L)/(R-L)))),t=(x-lx)/(rx-lx),wide=t>0&&t<1?Math.sin(Math.PI*t)**.6:0,m=at(E.line,x),top=at(E.top,x),bot=at(E.bottom,x),T2=Math.min(top,yc+(at(E.top,xi)-yc)*big),B2=Math.max(bot,yc+(at(E.bottom,xi)-yc)*big),
      up=Math.min(Math.max(m,top),Math.max(top,mix(top,m,b)-E.dome*wide*(4*b*(1-b))**.75)),lo=Math.max(up,mix(bot,m,q)),U2=up-(top-T2)*thin,D2=lo+(B2-bot)*thin,inn=ss(L-2,L+10,x)*(1-ss(R-10,R+2,x)),F=Math.min(y1-1,B2+24),low=1-ss(.84,1,b),inX=ss(L-1.5+n,L+.5+n,x)*(1-ss(R-.5-n,R+1.5-n,x));
    const px=(S,y,c)=>{const v=Math.max(0,Math.min(h-1.001,y-y0)),j=Math.floor(v),i=(j*w+x-x0)*4+c;return mix(S[i],S[Math.min(i+w*4,S.length-4+c)],v-j)},e=Math.min(5,Math.max(.6,(D2-U2)/4));
    for(let y=y0;y<y1;y++){const i=((y-y0)*w+x-x0)*4,rim=ss(U2-1,U2+e,y)*(1-ss(D2-e,D2+1,y))*(1-late)*ss(.6,3,D2-U2),was=ss(T2-1,T2+5,y)*(1-ss(B2-5,B2+1,y)),near=ss(m-13,m-6,y)*(1-ss(m+9,m+16,y))*(y>m?1-inn:1),k=Math.max(ss(0,.4,b)*(1-near*(1-ss(.84,1,b))),was),hole=inX*ss(-.8,.8,y-up-.6*n)*(1-ss(-.8,.8,y-lo+1.2*n))*(1-shut),
        fy=y<up?T2+(y-U2)*(top-T2)/Math.max(.5,up-U2):y<=lo?top+(y-up)*(bot-top)/Math.max(.5,lo-up):bot+(y-lo)*(B2-bot)/Math.max(.5,D2-lo),sy=y>lo&&y<F?mix(y,m+12+(y-lo)*(F-m-12)/Math.max(1,F-lo),low*Math.max(inn,was)):y,
        ku=(1-ss(T*.55,T,y-up))*(y-up<(lo-up)/2?1:0),kl=(1-ss(T*.35,T*.7,lo-y))*(y-up>=(lo-up)/2?1:0);
      for(let c=0;c<3;c++){const skin=px(lid,sy,c),base=mix(open[i+c],skin,k),eye=mix(mix(open[i+c],px(open,top+y-up,c),ku),px(open,bot+y-lo,c),kl);out[i+c]=Math.round(mix(mix(base,px(open,fy,c),rim),eye,hole))}}}return out}
function check(F){const bad=[],N=800,step=2*F.reach/F.duty/N;let prev,drop=0;for(let i=0;i<=N;i++){const g=gait(F,i/N,1);for(const id of IDS){const R=restLeg(F,id),J=g[id].J;for(let j=0;j<3;j++)if(Math.abs(dist(J[j],J[j+1])-dist(R[j],R[j+1]))>1e-6)bad.push(id+' 마디 '+j);drop=Math.max(drop,J[0][1]-R[0][1]);
      if(prev&&g[id].up===0&&prev[id].up===0&&Math.abs(prev[id].J[3][0]-J[3][0]-step)>1e-6)bad.push(id+' 미끄러짐');if(J[3][1]>R[3][1]+1e-9)bad.push(id+' 바닥 아래')}prev=g}
  let rest=0;const g=gait(F,.3,0);for(const id of IDS)g[id].J.forEach((p,i)=>rest=Math.max(rest,dist(p,restLeg(F,id)[i])));return {bad:[...new Set(bad)],drop:+drop.toFixed(1),rest:+rest.toFixed(3)}}
if(typeof module!=='undefined')module.exports={ss,restLeg,legAt,gait,tailAt,earAt,blinkAt,drawEye,check,IDS};

const NAME="랄 세수 · 오른쪽",FIT={"W":1024,"H":1536,"sole":1375,"ears":[{"a":[531,372],"b":[680,280],"h":140,"turn":-1},{"a":[755,280],"b":[897,350],"h":130,"turn":1}],"frame":[1053.24,1374.84,1375]},EYES=[{"box":[666,355,790,481],"patch":[-423,320],"ring":9,"rim":0.62,"top":[[696.3,418.7],[697.7,412.3],[701.7,403.7],[708.9,397.3],[718.9,393.7],[730.3,392.7],[740.3,393],[748.9,395.4],[756,400.1],[761.7,407.3],[764.6,415.1],[765.6,423]],"bottom":[[696.3,418.7],[696.7,426.6],[700.3,435.9],[706.7,443.7],[716,450.1],[726,453.7],[736,454.9],[746,453.4],[754.6,448.7],[761,440.9],[764.6,431.6],[765.6,423]],"line":[[692.5,426.06],[696.5,430.48],[702.5,435.02],[709.5,439],[717.5,441.81],[726.5,443.76],[735.5,444.63],[744.5,443.69],[753.5,441.47],[760.5,439.07],[765.5,436.92]],"low":6,"tint":[84,65,56,0.9],"open":"26d3eb224f","lid":"7267f04f54","dome":24.57,"outer":0,"thick":7},{"box":[819,354,921,476],"patch":[-556,325],"ring":8,"rim":0.62,"top":[[843.1,420.9],[844.3,410.9],[847.4,402.3],[853.1,395.9],[860.3,392.7],[867.4,392],[875.3,393],[882.4,397.3],[887.4,403.7],[890,412.3],[890.6,419.4]],"bottom":[[843.1,420.9],[843.6,428],[845.7,436.6],[849.6,443],[856,447.7],[863.9,449.9],[871.7,449.1],[879.6,445.4],[885.3,439.4],[889.1,429.4],[890.6,419.4]],"line":[[842.5,434.15],[846,437.81],[851,439.19],[857,439.88],[865,440.44],[872,440.03],[879,438.22],[885,435.09],[889,431.28]],"low":6,"tint":[216,150,98,0.85],"open":"16f02a5e6e","lid":"cabd9b8e5b","dome":22.87,"outer":1,"thick":7}],IMG={"body":"621e66e102"};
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
const GR={"base":"64d18090d0","shade":"3225e09355","arm":"dfe48ddfe5","tongue":"aa012ea7af","lip":[792,511],"cell":[99,75],"elbow":[660,955],"paw":[730,590],"head":[648,654],"lick":[16,-14,12]};
// 0.9초에 눈을 감고 1.2초에 세수 그림으로 → 앞발 세 번 핥기 → 귀 밑까지 올려 볼을 쓸기 두 번 → 6.9초에 앉은 그림으로 돌아와 눈을 뜬다
const TOTAL=8.6,IN=1.2,OUT=6.9,tongue=new Image,pen=$('top').getContext('2d');
// [시각, 팔 각도(도, +는 입 쪽), 팔 높이(+는 아래), 손목 각도, 고개 각도(+는 숙이기)]
const KEY=[[1.2,...GR.lick,0],[1.5,...GR.lick,1.6],[3.2,...GR.lick,1.6],[3.95,-8,-35,-6,-2.4],[4.15,-8,-35,-6,-2.4],[4.95,9,8,8,.4],[5.55,-7,-32,-5,-2.2],[5.7,-7,-32,-5,-2.2],[6.45,12,12,8,.8],[6.9,...GR.lick,0]];
const keyAt=s=>{let i=0;while(i<KEY.length-2&&s>KEY[i+1][0])i++;const a=KEY[i],b=KEY[i+1],k=ss(0,1,(s-a[0])/(b[0]-a[0]));return a.slice(1).map((v,n)=>mix(v,b[n+1],k))};
const LICK=[1.5,2.08,2.66],lickAt=s=>{for(const a of LICK){const t=(s-a)/.5;if(t>0&&t<1)return t}return 0},R=Math.PI/180;
const turn=(x,y,c,a)=>{const u=x-c[0],v=y-c[1],k=Math.cos(a),q=Math.sin(a);return [c[0]+u*k-v*q,c[1]+u*q+v*k]};
const AX=(()=>{const [a,b]=[GR.elbow,GR.paw],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return {l,d:[(b[0]-a[0])/l,(b[1]-a[1])/l]}})();
const HW=V.map(o=>1-ss(GR.head[1]-60,GR.head[1]+90,o.y)),AW=V.map(o=>{const u=o.x-GR.elbow[0],v=o.y-GR.elbow[1],t=(u*AX.d[0]+v*AX.d[1])/AX.l,c=-u*AX.d[1]+v*AX.d[0];return [ss(530,610,o.x)*ss(-.12,.42,t)*(.35+.65*ss(-125,-40,c)),ss(.62,.98,t)]}),WR=[GR.elbow[0]+AX.d[0]*AX.l*.74,GR.elbow[1]+AX.d[1]*AX.l*.74];
const layer=(k,pos)=>{gl.bindTexture(gl.TEXTURE_2D,TEX[k]);gl.bufferData(gl.ARRAY_BUFFER,pos,gl.DYNAMIC_DRAW);gl.vertexAttribPointer(P,2,gl.FLOAT,false,0,0);gl.drawElements(gl.TRIANGLES,IX.length,gl.UNSIGNED_SHORT,0)};
const PB=new Float32Array(V.length*2),PA=new Float32Array(V.length*2);
function wash(s){let [a,dy,w,h]=keyAt(s);const t=lickAt(s);if(t)h+=1.5*Math.sin(Math.PI*t);
  V.forEach((o,n)=>{const q=turn(o.x,o.y,GR.head,h*R*HW[n]);PB[n*2]=q[0];PB[n*2+1]=q[1];
    let z=turn(o.x,o.y,WR,w*R*AW[n][1]);z=turn(z[0],z[1],GR.elbow,a*R*AW[n][0]);PA[n*2]=z[0];PA[n*2+1]=z[1]+dy*(.25*ss(530,610,V[n].x)+.75*AW[n][0])});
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
