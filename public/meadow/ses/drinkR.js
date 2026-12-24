// 네아이-쎄쎄-물마시기-고양이컵.html에서 옮김(scripts/cat-gon-code.cjs). 손으로 고치지 않는다
export default {files:{"3297dbaeb0":{"url":"3297dbaeb0.webp","size":[174,175],"box":[0,0,1,1],"eye":1},"3117710f30":{"url":"3117710f30.webp","size":[149,151],"box":[0,0,1,1],"eye":1},"1652c1857a":{"url":"1652c1857a.webp","size":[149,151],"box":[0,0,1,1],"eye":1},"9125cb4f36":{"url":"9125cb4f36.webp","size":[125,161],"box":[0,0,1,1],"eye":1},"e9059cbff6":{"url":"e9059cbff6.webp","size":[100,144],"box":[0,0,1,1],"eye":1},"0ff3c8ada1":{"url":"0ff3c8ada1.webp","size":[100,144],"box":[0,0,1,1],"eye":1},"9666284635":{"url":"9666284635.webp","size":[1536,1024],"box":[0.12239583333333333,0.150390625,0.7161458333333334,0.77734375]},"7b898daf6a":{"url":"7b898daf6a.webp","size":[399,399],"box":[-0.020050125313283207,0.02756892230576441,0.9548872180451128,0.974937343358396]},"f351ad753d":{"url":"f351ad753d.webp","size":[1224,762],"box":[0.02287581699346405,0.04330708661417323,0.9338235294117647,0.8805774278215223]}},scale:0.7,top:true,mirror:"",run({document,window,location,Image,requestAnimationFrame,bytes}){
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
function eyeUpright(E,open,lid,b,out){const [x0,y0,x1,y1]=E.box,w=x1-x0,h=y1-y0,at=(P,x)=>{let i=1;while(i<P.length-1&&x>P[i][0])i++;const a=P[i-1],c=P[i];return a[1]+(c[1]-a[1])*Math.max(0,Math.min(1,(x-a[0])/(c[0]-a[0]||1)))};
  out.set(open);if(b<=0)return out;const L=E.top[0][0],R=E.top.at(-1)[0],lx=E.line[0][0],rx=E.line.at(-1)[0],q=1-(1-b)**1.35,shut=ss(.93,1,b),T=E.thick,fur=ss(0,.45,b),far=1-ss(.72,.97,b),n=ss(0,.3,b);   // far: 덜 감았을 때는 그림의 감은 선을 위아래 털로 덮는다. n: 테두리 바깥의 흰 털 한 줄은 눈꺼풀에 가린다
  
  for(let x=x0;x<x1;x++){const t=(x-lx)/(rx-lx),wide=t>0&&t<1?Math.sin(Math.PI*t)**.6:0,m=at(E.line,x),top=at(E.top,x),bot=at(E.bottom,x),inX=ss(L-1.5+3*n,L+.5+3*n,x)*(1-ss(R-.5-3*n,R+1.5-3*n,x)),up=Math.min(m,Math.max(top,mix(top,m,b)-E.dome*wide*(4*b*(1-b))**.75)),lo=mix(bot,m,q),near=ss(L-14,L+4,x)*(1-ss(R-4,R+14,x)),u1=mix(m,up,near),l1=Math.max(u1,mix(m,lo,near)),skip=ss(L-28,L-8,x)*(1-ss(R+6,R+24,x)),sh=ss(L-9,L+3,x)*(1-ss(R-3,R+9,x)),A=Math.max(y0,Math.min(top,m)-26),B=Math.min(y1-1,Math.max(bot,m)+22);
    const px=(P,y,c)=>{const v=Math.max(0,Math.min(h-1.001,y-y0)),j=Math.floor(v),i=(j*w+x-x0)*4+c;return mix(P[i],P[Math.min(i+w*4,P.length-4+c)],v-j)},half=Math.max(.5,(lo-up)/2);
    for(let y=y0;y<y1;y++){const i=((y-y0)*w+x-x0)*4,hole=inX*ss(-.8,.8,y-up-1.2*n)*(1-ss(-.8,.8,y-lo+2.6*n))*(1-shut),ku=(1-ss(T*.55,T,y-up))*(y-up<half?1:0),kl=(1-ss(T*.35,T*.7,lo-y))*(lo-y<=half?1:0);
      const mu=m-7*far*sh,ml=m+10*(1-shut)*sh,s=y<=A||y>=B?y:y<u1?A+(y-A)*(mu-A)/(u1-A):y>l1?B-(B-y)*(B-ml)/(B-l1):m,mid=y>=u1&&y<=l1&&l1>u1?(y-u1)/(l1-u1):-1,hide=skip*(1-sh)*(s>m-8&&s<m+11?(y<=u1?far:1-shut)*ss(m-8,m-5,s)*(1-ss(m+8,m+11,s)):0),k=Math.max(fur,inX*ss(top-1,top+1,y)*(1-ss(bot-1,bot+1,y)));
      for(let c=0;c<3;c++){const eye=mix(mix(open[i+c],px(open,top+y-up,c),ku),px(open,bot+y-lo,c),kl);out[i+c]=Math.round(mix(mix(open[i+c],mid>=0&&sh>0?mix(px(lid,mu,c),px(lid,ml,c),mid):hide?mix(px(lid,s,c),mix(px(lid,m-8,c),px(lid,m+11,c),ss(m-8,m+11,s)),hide):px(lid,s,c),k),eye,hole))}}}return out}
function tiltMap(e,A){const U=e.up,L=[],G=[],c=Math.cos(A.a),n=Math.sin(A.a),k=t=>{t=Math.abs(t);return t<1?1.5*t**3-2.5*t*t+1:t<2?-.5*t**3+2.5*t*t-4*t+2:0};for(let y=0;y<e.h;y++)for(let x=0;x<e.w;x++){const u=x+e.box[0]-A.to[0],v=y+e.box[1]-A.to[1],sx=A.from[0]+u*c+v*n-U.box[0],sy=A.from[1]-u*n+v*c-U.box[1],X=Math.floor(sx),Y=Math.floor(sy);if(X<1||Y<1||X>U.w-3||Y>U.h-3)continue;L.push((y*e.w+x)*4,((Y-1)*U.w+X-1)*4);for(let j=-1;j<3;j++)for(let i=-1;i<3;i++)G.push(k(sx-X-i)*k(sy-Y-j))}U.list=L;U.wt=Float32Array.from(G)}
function drawEye(E,open,lid,b,out){out.set(open);if(b<=0)return out;const U=E.up;eyeUpright(U,U.o,U.c,b,U.out);const {list,wt}=U,D=U.w*4;for(let n=0;n<list.length;n+=2){const i=list[n],j=list[n+1],k=n*8;for(let c=0;c<3;c++){let v=0;for(let q=0;q<16;q++){const z=j+(q>>2)*D+(q&3)*4+c;v+=wt[k+q]*(U.out[z]-U.o[z])}out[i+c]=Math.max(0,Math.min(255,Math.round(open[i+c]+v)))}}return out}
function check(F){const bad=[],N=800,step=2*F.reach/F.duty/N;let prev,drop=0;for(let i=0;i<=N;i++){const g=gait(F,i/N,1);for(const id of IDS){const R=restLeg(F,id),J=g[id].J;for(let j=0;j<3;j++)if(Math.abs(dist(J[j],J[j+1])-dist(R[j],R[j+1]))>1e-6)bad.push(id+' 마디 '+j);drop=Math.max(drop,J[0][1]-R[0][1]);
      if(prev&&g[id].up===0&&prev[id].up===0&&Math.abs(prev[id].J[3][0]-J[3][0]-step)>1e-6)bad.push(id+' 미끄러짐');if(J[3][1]>R[3][1]+1e-9)bad.push(id+' 바닥 아래')}prev=g}
  let rest=0;const g=gait(F,.3,0);for(const id of IDS)g[id].J.forEach((p,i)=>rest=Math.max(rest,dist(p,restLeg(F,id)[i])));return {bad:[...new Set(bad)],drop:+drop.toFixed(1),rest:+rest.toFixed(3)}}
if(typeof module!=='undefined')module.exports={ss,restLeg,legAt,gait,tailAt,earAt,blinkAt,drawEye,check,IDS};

const NAME="쎄쎄 물 마시기 · 고양이 컵",FIT={"W":1536,"H":1024,"ears":[{"a":[874,367],"b":[1070,327],"h":150,"turn":-1},{"a":[1117,334],"b":[1230,415],"h":135,"turn":1}]},EYES=[{"box":[998,381,1172,556],"open":"3297dbaeb0","lid":"3297dbaeb0","up":{"box":[685,293,834,444],"top":[[719,370],[721,360],[726,351],[733,343],[742,336],[752,332],[762,330.5],[773,332],[783,336.5],[792,344],[799,354],[804,367],[807,381],[810,397]],"bottom":[[719,370],[721,379],[727,390],[735,398],[744,404.5],[753,408],[766,410],[779,408.5],[790,404],[799,400],[810,397]],"line":[[717.5,382.05],[718.45,382.36],[720.22,383.42],[722.83,385.01],[726.38,386.88],[730.28,388.86],[734.42,390.73],[738.8,392.59],[743.54,394.31],[748.39,395.65],[753.48,396.92],[758.69,398.07],[764.01,398.75],[769.34,399.05],[774.67,399.07],[779.99,398.75],[785.32,398.09],[790.41,396.98],[795.26,395.5],[799.99,394.02],[804.37,393.28],[807.69,393.56],[809.93,394.12],[811,394.51]],"open":"3117710f30","lid":"1652c1857a","thick":7,"dome":33.04}},{"box":[1161,409,1286,570],"open":"9125cb4f36","lid":"9125cb4f36","up":{"box":[849,293,949,437],"top":[[873,372],[873.5,362],[875,352],[879,341],[884,334],[890,331],[897,331.5],[903,335.5],[908,343],[912,353],[914.5,364],[915,374]],"bottom":[[873,372],[874.5,381],[876.5,391],[880,397.5],[887,401.8],[895,402.5],[902,401],[908,396],[912,388],[915,374]],"line":[[871.5,378.71],[872.15,379.59],[873.35,380.99],[875.19,383.06],[877.69,385.07],[880.18,386.36],[882.9,387.46],[885.83,388.65],[888.76,389.56],[891.8,390.2],[894.73,390.63],[897.77,390.82],[900.7,390.72],[903.63,390.38],[906.45,389.9],[909.27,389.17],[911.98,388.23],[913.94,387.32],[915.35,386.59],[916,386.04]],"open":"e9059cbff6","lid":"0ff3c8ada1","thick":7,"dome":28.27}}],IMG={"body":"9666284635"};
const $=id=>document.getElementById(id),{W,H,d:D,sole:SOLE,cx:CX,tail:T}=FIT,FR=FIT.frame,CW=FR?Math.round(FR[0]):W+120,CH=FR?Math.round(FR[1]):H+110,OX=FR?Math.round((CW-W)/2):60,OY=FR?Math.round(CH*.93-FR[2]):70,   // 틀이 있으면 머리 크기와 발선을 좌우가 똑같이 맞춘다
  G=10;
const TP=T&&T.line,FL=FIT.flip?-1:1,CU=FIT.curl;
// 웅크린 몸의 숨: 머리 둘레와 꼬리 아래는 멈추고 등으로 갈수록 오르내린다
const curlW=(x,y)=>{const P=CU.still;let hit=false,d=1e9;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],l=(b[0]-a[0])**2+(b[1]-a[1])**2,t=Math.max(0,Math.min(1,((x-a[0])*(b[0]-a[0])+(y-a[1])*(b[1]-a[1]))/l));d=Math.min(d,Math.hypot(x-a[0]-t*(b[0]-a[0]),y-a[1]-t*(b[1]-a[1])));if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])hit=!hit}return hit?0:ss(0,190,d)*ss(0,1,(CU.floor-y)/(CU.floor-CU.top))};
const ang=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0]);
const segD=(P,x,y)=>{let b=[1e9];for(let i=0;i<P.length-1;i++){const a=P[i],c=P[i+1],l=(c[0]-a[0])**2+(c[1]-a[1])**2,k=((x-a[0])*(c[0]-a[0])+(y-a[1])*(c[1]-a[1]))/l,t=Math.max(0,i===P.length-2?k:Math.min(1,k)),px=a[0]+t*(c[0]-a[0]),py=a[1]+t*(c[1]-a[1]),d=Math.hypot(x-px,y-py);if(d<b[0])b=[d,i,t,x-px,y-py]}return b};
// 원화를 촘촘한 그물에 붙인다. 머리와 두 앞발은 고정이고 가슴의 숨, 꼬리, 귀 끝만 움직인다
const DR={"head":[[903,123],[1297,193],[1272,361],[1289,466],[1270,574],[1232,618],[1179,634],[1138,636],[1078,628],[1000,608],[925,574],[876,535],[866,492],[866,360]],"pivot":[770,440],"reach":250,"legs":[640,790]};
const headW=(x,y)=>{const P=DR.head;let hit=false,d=1e9;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],l=(b[0]-a[0])**2+(b[1]-a[1])**2,t=Math.max(0,Math.min(1,((x-a[0])*(b[0]-a[0])+(y-a[1])*(b[1]-a[1]))/l));d=Math.min(d,Math.hypot(x-a[0]-t*(b[0]-a[0]),y-a[1]-t*(b[1]-a[1])));if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])hit=!hit}return hit?1:(1-ss(0,DR.reach,d))*(1-ss(DR.legs[0],DR.legs[1],y))};
const V=[],IX=[],nx=Math.ceil(W/G),ny=Math.ceil(H/G);
for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const x=Math.min(W,i*G),y=Math.min(H,j*G),h=(SOLE-y)/D,o={x,y,b:T?ss(30,120,h)*(1-ss(150,192,h)):0,tail:T&&segD(TP,x,y),curl:CU?curlW(x,y):0};
  FIT.ears.forEach((e,n)=>{const [ax,ay]=e.a,[bx,by]=e.b,L=Math.hypot(bx-ax,by-ay),k=((x-ax)*(by-ay)-(y-ay)*(bx-ax))/L,s=((x-ax)*(bx-ax)+(y-ay)*(by-ay))/L/L;if(k>0&&s>-.5&&s<1.5)o.ear=[n,Math.min(1.1,k/e.h)]});o.hd=headW(x,y);V.push(o)}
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
  if(o.hd&&s.nod){const a=s.nod*o.hd,c=Math.cos(a),q=Math.sin(a),u=x-DR.pivot[0],v=y-DR.pivot[1];x=DR.pivot[0]+u*c-v*q;y=DR.pivot[1]+u*q+v*c}
  POS.body[n*2]=x;POS.body[n*2+1]=y})}
for(const k of ['cup','top']){$(k).width=CW;$(k).height=CH}$('gl').width=CW;$('gl').height=CH;document.querySelector('main').style.maxWidth=`max(300px,min(900px,calc((100vh - 170px)*${(CW/CH).toFixed(4)})))`;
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
// 고개를 숙이고 → 여덟 번 할짝 → 혀를 거두고 고개를 든다 → 눈 깜빡임
const DRINK={"cup":"7b898daf6a","tongue":"f351ad753d","at":[1004.3417104094801,576.7913463300417],"size":399.17936170212766,"water":[1176.7146165990353,652.3934981675659,89.29012038073908,18.62200371576911],"lip":[1116,538],"cell":[153,127],"down":0.06150000000000005,"up":-0.08726646259971647},LICKS=[[1.75,.42],[2.24,.42],[2.72,.4],[3.2,.42],[4.02,.42],[4.5,.4],[4.98,.42],[5.47,.44]],TOTAL=9.2;
const lickAt=s=>{for(const [a,n] of LICKS){const t=(s-a)/n;if(t<0||t>=1)continue;return t<.43?Math.round(24*ss(0,1,t/.43)):t<.54?24:Math.round(24*(1+ss(0,1,(t-.54)/.46)))%48}return 0};
// 할짝일 때마다 머리가 아주 조금 따라 내려간다. 닿는 순간의 높이는 늘 같다
const nodAt=s=>{const k=ss(.5,1.6,s)*(1-ss(6.2,7.3,s)),f=lickAt(s),lap=s>1.6&&s<6.2?(1-Math.min(f,48-f)/24)*.007:0;return mix(DRINK.up,DRINK.down,k)-lap*ss(1.6,1.75,s)*(1-ss(6,6.2,s))};
const winkAt=s=>{const b=Math.max(ss(7.75,7.87,s)*(1-ss(7.93,8.13,s)),0);return Math.max(b,0.6*ss(.8,1.5,s)*(1-ss(6.3,7,s)))};
const pic={},pen=$('top').getContext('2d'),low=$('cup').getContext('2d');
const show=t=>{const s=t%TOTAL,f=lickAt(s),nod=nodAt(s),[w,h]=DRINK.cell,[wx,wy,rx,ry]=DRINK.water;draw({still:true,t:0,ear:earAt(t),earSide:1,blink:winkAt(s),nod});
  low.clearRect(0,0,CW,CH);low.drawImage(pic.cup,DRINK.at[0]+OX,DRINK.at[1]+OY,DRINK.size,DRINK.size);low.save();low.beginPath();low.ellipse(wx+OX,wy+OY,rx-2,ry-2,0,0,7);low.clip();
  for(const [a,n] of LICKS)for(const late of [0,.16]){const q=(s-a-n*.43-late)/.95;if(q<=0||q>=1)continue;const e=1-(1-q)**1.6,r=5+rx*.72*e;low.globalAlpha=(1-q)**1.4*(late?.5:.85);for(const [dy,color] of [[0,'#f4fbff'],[1.6,'#5f93bd']]){low.strokeStyle=color;low.lineWidth=1.7;low.beginPath();low.ellipse(wx+OX,wy+OY+dy,r,r*ry/rx,0,0,7);low.stroke()}}
  low.restore();pen.clearRect(0,0,CW,CH);if(f){pen.save();pen.translate(DR.pivot[0]+OX,DR.pivot[1]+OY);pen.rotate(nod);pen.drawImage(pic.tongue,f%8*w,Math.floor(f/8)*h,w,h,DRINK.lip[0]-DR.pivot[0],DRINK.lip[1]-DR.pivot[1],w,h);pen.restore()}};
let time=0,last=0,run=true,rate=1;const setRun=v=>{run=v;$('play').textContent=v?'잠깐 멈추기':'이어 보기'};
$('play').onclick=()=>setRun(!run);$('slow').onclick=()=>{rate=rate===1?.5:1;$('slow').setAttribute('aria-pressed',rate===.5);setRun(true)};$('reset').onclick=()=>{time=0;setRun(true)};
if(location.hash.includes('embed'))document.body.classList.add('embed');
function frame(t){if(run)time+=Math.max(0,Math.min(.05,(t-last)/1000))*rate;last=t;show(time);requestAnimationFrame(frame)}
$('touch').onclick=()=>{setRun(false);time=2.24+.42*.48};
(async()=>{for(const k of ['cup','tongue'])pic[k]=await img(DRINK[k]);for(const k in IMG){const i=await img(IMG[k]);gl.bindTexture(gl.TEXTURE_2D,TEX[k]=gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i);for(const [a,b] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,b)}
  for(const e of EYES){e.w=e.box[2]-e.box[0];e.h=e.box[3]-e.box[1];e.o=px(await img(e.open),e.w,e.h);e.c=px(await img(e.lid),e.w,e.h);if(e.bare){e.n=px(await img(e.bare),e.w,e.h);e.m=new Uint8ClampedArray(e.w*e.h*4)}e.out=new Uint8Array(e.w*e.h*4);const U=e.up;U.w=U.box[2]-U.box[0];U.h=U.box[3]-U.box[1];U.o=px(await img(U.open),U.w,U.h);U.c=px(await img(U.lid),U.w,U.h);U.out=new Uint8Array(U.w*U.h*4);tiltMap(e,{"a":0.17453292519943295,"from":[872,461],"to":[1180,579.273277]})}
  window.shot=h=>show(+(new URLSearchParams(h).get('t')||0));document.title='ready';
  if(location.hash.includes('t='))shot(location.hash.slice(1));else{document.title=NAME;requestAnimationFrame(t=>{last=t;frame(t)})}})();

}};
