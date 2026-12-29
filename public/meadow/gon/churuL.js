// 네아이-곤지-츄르-왼쪽.html에서 옮김(scripts/cat-gon-code.cjs). 손으로 고치지 않는다
export default {files:{"2fd63bf419":{"url":"2fd63bf419.webp","size":[143,147],"box":[0,0,1,1],"eye":1},"1be78c432d":{"url":"1be78c432d.webp","size":[143,147],"box":[0,0,1,1],"eye":1},"c4792b1d6c":{"url":"c4792b1d6c.webp","size":[143,147],"box":[0,0,1,1],"eye":1},"f9cba3b043":{"url":"f9cba3b043.webp","size":[110,139],"box":[0,0,1,1],"eye":1},"2e4cd811d8":{"url":"2e4cd811d8.webp","size":[110,139],"box":[0,0,1,1],"eye":1},"0b28ce605b":{"url":"0b28ce605b.webp","size":[110,139],"box":[0,0,1,1],"eye":1},"4ad0ed9adf":{"url":"4ad0ed9adf.webp","size":[1536,1024],"box":[-0.0006510416666666666,0.0068359375,0.9908854166666666,0.9990234375]},"111c9b75e6":{"url":"111c9b75e6.webp","size":[478,434],"box":[-0.016736401673640166,-0.018433179723502304,1.0334728033472804,1.0368663594470047]},"91a5223f6d":{"url":"91a5223f6d.webp","size":[1512,948],"box":[0.02447089947089947,0.04852320675105485,0.9305555555555556,0.8765822784810127]}},scale:0.7,top:true,mirror:"top",run({document,window,location,Image,requestAnimationFrame,bytes}){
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
  out.set(open);if(b<=0)return out;const L=E.top[0][0],R=E.top.at(-1)[0],lx=E.line[0][0],rx=E.line.at(-1)[0],q=1-(1-b)**1.35,shut=ss(.87,.95,b),T=E.thick,fur=ss(0,.45,b),far=1-ss(.72,.97,b),n=ss(0,.3,b);   // far: 덜 감았을 때는 그림의 감은 선을 위아래 털로 덮는다. n: 테두리 바깥의 흰 털 한 줄은 눈꺼풀에 가린다
  
  for(let x=x0;x<x1;x++){const t=(x-lx)/(rx-lx),wide=t>0&&t<1?Math.sin(Math.PI*t)**.6:0,m=at(E.line,x),top=at(E.top,x),bot=at(E.bottom,x),inX=ss(L-1.5+n,L+.5+n,x)*(1-ss(R-.5-n,R+1.5-n,x)),up=Math.min(m,Math.max(top,mix(top,m,b)-E.dome*wide*(4*b*(1-b))**.75*(1-ss(.62,.985,b)))),lo=mix(bot,m,q),near=ss(L-14,L+4,x)*(1-ss(R-4,R+14,x)),u1=mix(m,up,near),l1=Math.max(u1,mix(m,lo,near)),skip=ss(L-28,L-8,x)*(1-ss(R+6,R+24,x)),sh=ss(L-9,L+3,x)*(1-ss(R-3,R+9,x)),side=Math.max(1-ss(L-10,L-2,x),ss(E.outer?R-1:R+2,E.outer?R+4:R+10,x)),fr=mix(fur,ss(.72,1,b),side),A=Math.max(y0,Math.min(top,m)-26),B=Math.min(y1-1,Math.max(bot,m)+22);
    const px=(P,y,c)=>{const v=Math.max(0,Math.min(h-1.001,y-y0)),j=Math.floor(v),i=(j*w+x-x0)*4+c;return mix(P[i],P[Math.min(i+w*4,P.length-4+c)],v-j)},half=Math.max(.5,(lo-up)/2);
    for(let y=y0;y<y1;y++){const i=((y-y0)*w+x-x0)*4,hole=inX*ss(-.8,.8,y-up-1.2*n)*(1-ss(-.8,.8,y-lo+2.6*n))*(1-shut),ku=(1-ss(T*.55,T,y-up))*(y-up<half?1:0),kl=(1-ss(T*.35,T*.7,lo-y))*(lo-y<=half?1:0);
      const mu=m-7*far*sh,ml=m+10*(1-shut)*sh,s=y<=A||y>=B?y:y<u1?A+(y-A)*(mu-A)/(u1-A):y>l1?B-(B-y)*(B-ml)/(B-l1):m,mid=y>=u1&&y<=l1?(y-u1)/Math.max(1,l1-u1):-1,hide=skip*(s>m-8&&s<m+11?(y<=u1?far:mix(far,1-shut,sh))*ss(m-8,m-5,s)*(1-ss(m+8,m+11,s)):0),k=Math.max(fr,inX*ss(top-1,top+1,y)*(1-ss(bot-1,bot+1,y)));
      const gap=Math.abs(px(lid,m-8,1)-px(lid,m+11,1)),keep=1-ss(35,80,gap);for(let c=0;c<3;c++){const eye=mix(mix(open[i+c],px(open,top+y-up,c),ku),px(open,bot+y-lo,c),kl);out[i+c]=Math.round(mix(mix(open[i+c],mid>=0?mix(px(lid,m-7*far,c),px(lid,m+10*(1-shut),c),mid):hide?mix(px(lid,s,c),mix(px(lid,m-8,c),px(lid,m+11,c),ss(m-8,m+11,s)),hide*keep):px(lid,s,c),k),eye,hole))}}}return out}
function check(F){const bad=[],N=800,step=2*F.reach/F.duty/N;let prev,drop=0;for(let i=0;i<=N;i++){const g=gait(F,i/N,1);for(const id of IDS){const R=restLeg(F,id),J=g[id].J;for(let j=0;j<3;j++)if(Math.abs(dist(J[j],J[j+1])-dist(R[j],R[j+1]))>1e-6)bad.push(id+' 마디 '+j);drop=Math.max(drop,J[0][1]-R[0][1]);
      if(prev&&g[id].up===0&&prev[id].up===0&&Math.abs(prev[id].J[3][0]-J[3][0]-step)>1e-6)bad.push(id+' 미끄러짐');if(J[3][1]>R[3][1]+1e-9)bad.push(id+' 바닥 아래')}prev=g}
  let rest=0;const g=gait(F,.3,0);for(const id of IDS)g[id].J.forEach((p,i)=>rest=Math.max(rest,dist(p,restLeg(F,id)[i])));return {bad:[...new Set(bad)],drop:+drop.toFixed(1),rest:+rest.toFixed(3)}}
if(typeof module!=='undefined')module.exports={ss,restLeg,legAt,gait,tailAt,earAt,blinkAt,drawEye,check,IDS};

const NAME="곤지 츄르 먹기 · 왼쪽",FIT={"W":1536,"H":1024,"ears":[{"a":[903,224.5],"b":[1100.8,166.8],"h":162,"turn":-1},{"a":[1222.3,166.3],"b":[1341,213.9],"h":162,"turn":1}],"flip":1},EYES=[{"box":[1090,246,1233,393],"patch":[0,0],"ring":9,"white":9999,"rim":0.8,"dark":[120,0],"top":[[1120.42,321.03],[1121.27,310.96],[1123.8,303.63],[1127.9,296.87],[1133.41,291.63],[1140.14,287.87],[1147.81,285.35],[1156.13,284.29],[1164.78,284.77],[1173.44,286.81],[1181.76,290.61],[1189.43,296.13],[1196.16,302.26],[1201.67,309.06],[1205.77,315.9],[1208.3,322.66],[1209.15,331.08]],"bottom":[[1120.42,321.03],[1121.27,331.13],[1123.8,338.89],[1127.9,346.32],[1133.41,353.06],[1140.14,358.65],[1147.81,362.95],[1156.13,365.66],[1164.78,366.69],[1173.44,366.16],[1181.76,364.21],[1189.43,361.12],[1196.16,356.91],[1201.67,351.65],[1205.77,345.65],[1208.3,339.44],[1209.15,331.08]],"line":[[1121.78,347],[1130.99,348],[1140.2,350.75],[1149.41,354],[1158.62,356.5],[1167.83,357.75],[1177.04,357.75],[1186.25,357],[1195.46,355.5],[1204.67,353],[1213.88,350.75],[1223.09,351],[1232.3,354]],"edge":[],"reach":[14,26],"open":"2fd63bf419","lid":"1be78c432d","bare":"c4792b1d6c","outer":0,"thick":7,"dome":32.55},{"box":[1290,241,1400,380],"patch":[0,0],"ring":9,"white":9999,"rim":0.8,"dark":[120,0],"top":[[1313.69,312.85],[1314.23,301.42],[1315.83,295.76],[1318.43,289.57],[1321.93,284.94],[1326.2,281.65],[1331.06,279.61],[1336.34,278.89],[1341.84,279.79],[1347.33,282.29],[1352.61,286.38],[1357.47,291.47],[1361.74,297.4],[1365.24,303.18],[1367.84,309.84],[1369.44,315.2],[1369.98,324.3]],"bottom":[[1313.69,312.85],[1314.23,325.18],[1315.83,332.46],[1318.43,338.85],[1321.93,344.5],[1326.2,348.56],[1331.06,351.43],[1336.34,353.4],[1341.84,354.45],[1347.33,354.49],[1352.61,353.49],[1357.47,351.31],[1361.74,347.97],[1365.24,343.55],[1367.84,338.34],[1369.44,333.18],[1369.98,324.3]],"line":[[1309.91,324],[1315.31,327.5],[1320.72,335],[1326.12,340.25],[1331.52,342.5],[1336.93,344],[1342.33,344.75],[1347.73,344.75],[1353.14,344],[1358.54,342.75],[1363.94,340.75],[1369.35,338.75],[1374.75,338]],"edge":[],"reach":[14,26],"open":"f9cba3b043","lid":"2e4cd811d8","bare":"0b28ce605b","outer":1,"thick":7,"dome":29.86}],IMG={"body":"4ad0ed9adf"};
const $=id=>document.getElementById(id),{W,H,d:D,sole:SOLE,cx:CX,tail:T}=FIT,OX=60,OY=70,CW=W+351,CH=H+110,G=10;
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
// 0~6초 열 번 핥기, 6초부터 천천히 눈인사, 8.4초에 처음으로. 핥는 동안은 혀만 움직인다
const SNACK={"pack":"111c9b75e6","tongue":"91a5223f6d","at":[1313,459],"lip":[1232,380],"cell":[189,158]},LICKS=[[.23,.34],[.68,.36],[1.5,.33],[1.93,.34],[2.38,.36],[3.28,.36],[3.76,.34],[4.5,.33],[4.93,.35],[5.39,.36]],TOTAL=8.4;
const lickAt=s=>{for(const [a,n] of LICKS){const t=(s-a)/n;if(t<0||t>=1)continue;return t<.43?Math.round(24*ss(0,1,t/.43)):t<.54?24:Math.round(24*(1+ss(0,1,(t-.54)/.46)))%48}return 0};
const winkAt=s=>{const t=s-6;return t<=0?0:t<.372?ss(0,.372,t):t<.757?1:1-ss(.757,1.213,t)};
const pic={},pen=$('top').getContext('2d');let shown=-1;
const show=t=>{const s=t%TOTAL,f=lickAt(s),[w,h]=SNACK.cell;draw({still:true,t:0,ear:0,blink:winkAt(s)});shown=f;pen.clearRect(0,0,CW,CH);pen.drawImage(pic.pack,SNACK.at[0]+OX,SNACK.at[1]+OY);if(f)pen.drawImage(pic.tongue,f%8*w,Math.floor(f/8)*h,w,h,SNACK.lip[0]+OX,SNACK.lip[1]+OY,w,h)};
let time=0,last=0,run=true,rate=1;const setRun=v=>{run=v;$('play').textContent=v?'잠깐 멈추기':'이어 보기'};
$('play').onclick=()=>setRun(!run);$('slow').onclick=()=>{rate=rate===1?.5:1;$('slow').setAttribute('aria-pressed',rate===.5);setRun(true)};$('reset').onclick=()=>{time=0;setRun(true)};
if(location.hash.includes('embed'))document.body.classList.add('embed');
function frame(t){if(run)time+=Math.max(0,Math.min(.05,(t-last)/1000))*rate;last=t;show(time);requestAnimationFrame(frame)}
$('touch').onclick=()=>{setRun(false);time=.4};
(async()=>{for(const k of ['pack','tongue'])pic[k]=await img(SNACK[k]);for(const k in IMG){const i=await img(IMG[k]);gl.bindTexture(gl.TEXTURE_2D,TEX[k]=gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i);for(const [a,b] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,b)}
  for(const e of EYES){e.w=e.box[2]-e.box[0];e.h=e.box[3]-e.box[1];e.o=px(await img(e.open),e.w,e.h);e.c=px(await img(e.lid),e.w,e.h);if(e.bare){e.n=px(await img(e.bare),e.w,e.h);e.m=new Uint8ClampedArray(e.w*e.h*4)}e.out=new Uint8Array(e.w*e.h*4)}
  window.shot=h=>show(+(new URLSearchParams(h).get('t')||0));document.title='ready';
  if(location.hash.includes('t='))shot(location.hash.slice(1));else{document.title=NAME;requestAnimationFrame(t=>{last=t;frame(t)})}})();

}};
