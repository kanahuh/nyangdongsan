// 네아이-쎄쎄-오른쪽45걷기.html에서 옮김(scripts/cat-gon-code.cjs). 손으로 고치지 않는다
export default {files:{"5e2fbcde61":{"url":"5e2fbcde61.webp","size":[1194,1596],"box":[0.3174204355108878,0.5964912280701754,0.5753768844221105,0.3308270676691729]},"9c09083cd9":{"url":"9c09083cd9.webp","size":[1194,1596],"box":[0.3174204355108878,0.5964912280701754,0.5753768844221105,0.3308270676691729]},"8e34c71d1a":{"url":"8e34c71d1a.webp","size":[1194,1596],"box":[0.32914572864321606,0.5776942355889725,0.26884422110552764,0.10213032581453634]},"4eee08fa45":{"url":"4eee08fa45.webp","size":[1194,1596],"box":[0.3710217755443886,0.5776942355889725,0.2269681742043551,0.10213032581453634]},"21ccd15bff":{"url":"21ccd15bff.webp","size":[1194,1596],"box":[0.07788944723618091,0.08458646616541353,0.8852596314907872,0.8402255639097744]},"9d4f4593cb":{"url":"9d4f4593cb.webp","size":[1194,1596],"box":[0.07788944723618091,0.08458646616541353,0.8852596314907872,0.8402255639097744]},"db7926bf15":{"url":"db7926bf15.webp","size":[1194,1596],"box":[0.4932998324958124,0.5469924812030075,0.1541038525963149,0.13283208020050125]},"f7982abfeb":{"url":"f7982abfeb.webp","size":[1194,1596],"box":[0.5301507537688442,0.4918546365914787,0.28391959798994976,0.449874686716792]},"3117710f30":{"url":"3117710f30.webp","size":[149,151],"box":[0,0,1,1],"eye":1},"1652c1857a":{"url":"1652c1857a.webp","size":[149,151],"box":[0,0,1,1],"eye":1},"df556da33c":{"url":"df556da33c.webp","size":[100,144],"box":[0,0,1,1],"eye":1},"52868c8482":{"url":"52868c8482.webp","size":[100,144],"box":[0,0,1,1],"eye":1}},scale:0.7,top:false,mirror:"",run({document,window,location,Image,requestAnimationFrame,bytes}){
// 네 아이 걷기 계산. 화면과 검사가 같은 함수를 쓴다. 좌표는 원화 픽셀(y는 아래로 커짐).
const ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t,dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const IDS=['farHind','farFore','nearHind','nearFore'],kindOf=id=>id.endsWith('Fore')?'fore':'hind';
function restLeg(F,id){const k=kindOf(id),s=id.startsWith('far')?F.farShift[k]:[0,0];return F.J[k].map(p=>[p[0]+s[0],p[1]+s[1]])}
function bend(a,c,l1,l2,side){const dx=c[0]-a[0],dy=c[1]-a[1],d=Math.hypot(dx,dy),k=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-k*k))*side;return [a[0]+dx/d*k-dy/d*h,a[1]+dy/d*k+dx/d*h]}
// u: 발의 앞뒤(-1~1), up: 들린 정도(0~1). 0,0이면 원화 그대로다.
let LOW=0;   // 어깨와 엉덩이를 내린 만큼(원화 픽셀)
function legAt(F,id,u,up){const R=restLeg(F,id),k=kindOf(id),fore=k==='fore',L=[0,1,2].map(i=>dist(R[i],R[i+1]));
  const paw=[R[3][0]+u*F.reach,R[3][1]-up*F.lift[k]],base=Math.atan2(R[2][1]-R[3][1],R[2][0]-R[3][0]),N=F.w.natural,turn=(fore?-(N?N.fore:.12):-(N?N.hind[0]-N.hind[1]*u:.1))*u+(fore?F.w.flex??-.16:N?N.hock:.12)*up;   // flex: 발을 들 때 손목이 접히는 각도. natural: 다리가 겨드랑이 높이에서 돌고 발목 마디도 다리와 같이 기운다
  const low=[paw[0]+Math.cos(base+turn)*L[2],paw[1]+Math.sin(base+turn)*L[2]],top=[R[0][0]+(fore?(N?-N.pivot*u+N.ahead*up:u*F.slide):0),R[0][1]-(fore?(F.w.rise||0)*up:0)],max=Math.max((L[0]+L[1])*.9995,dist(R[0],R[2]));   // 곧게 선 다리는 원화 길이까지 편다
  if(fore&&N?.elbow){   // 팔꿈치 각도를 먼저 정한다: 디딜 때는 원화 각도, 들 때만 부드럽게 굽었다 편다. 어깨 높이는 그 결과로 정해 팔이 갑자기 펴지지 않는다
    const r=dist(R[0],R[2]),f0=Math.acos(Math.max(-1,Math.min(1,(r*r-L[0]*L[0]-L[1]*L[1])/(2*L[0]*L[1])))),f=f0+N.elbow*Math.max(0,up)**.75,d=Math.sqrt(L[0]*L[0]+L[1]*L[1]+2*L[0]*L[1]*Math.cos(f)),dx=low[0]-top[0];top[1]=low[1]-Math.sqrt(d*d-dx*dx)}
  else if(dist(top,low)>max){const dx=low[0]-top[0];top[1]=low[1]-Math.sqrt(max*max-dx*dx)}   // 다리를 늘이지 않고 어깨뼈가 조금 내려온다
  top[1]+=LOW;
  const c=(R[2][0]-R[0][0])*(R[1][1]-R[0][1])-(R[2][1]-R[0][1])*(R[1][0]-R[0][0]);
  return [top,bend(top,low,L[0],L[1],Math.sign(c)),low,paw]}
function gait(F,phase,amount){amount*=1-LOW/(28*F.k);const at={nearHind:0,nearFore:.25,farHind:.5,farFore:.75},o={},D=F.duty;
  for(const id of IDS){const p=((phase-at[id])%1+1)%1;let u,up=0;if(p<D)u=1-2*p/D;else{const t=(p-D)/(1-D),v=-2*(1-D)/D,a=t*t,b=a*t;u=-(2*b-3*a+1)+(b-2*a+t)*v+(3*a-2*b)+(b-a)*v;up=Math.sin(Math.PI*t)**2}
    o[id]={u:u*amount,up:up*amount,J:legAt(F,id,u*amount,up*amount)}}return o}
// 꼬리: 밑동은 고정, 끝으로 갈수록 크고 늦게 휜다. 마디 길이는 그대로다.
function tailAt(F,time,amount=1){const P=F.tail,n=P.length-1,L=[0];let s=0;for(let i=0;i<n;i++)L.push(s+=dist(P[i],P[i+1]));const o=[[...P[0]]];
  for(let i=0;i<n;i++){const h=L[i+1]/s,a=F.w.sway*h*amount*Math.sin(time*2*Math.PI/2.6-1.3*h),c=Math.cos(a),q=Math.sin(a),x=P[i+1][0]-P[i][0],y=P[i+1][1]-P[i][1];o.push([o[i][0]+x*c-y*q,o[i][1]+x*q+y*c])}return o}
function earAt(time){const b=(time+3.4)%5.6;return b<.34?Math.sin(Math.PI*b/.34)**2:0}
function blinkAt(time){const b=(time+2.1)%4.3,e=t=>t*t*(3-2*t);return b<.11?e(b/.11):b<.16?1:b<.33?1-e((b-.16)/.17):0}
// 눈: 눈꺼풀이 지나간 자리만 옆 털로 바꾼다. 뜬 눈과 감은 눈을 반투명하게 겹치지 않는다.
function drawEye(E,open,lid,b,out){const [x0,y0,x1,y1]=E.box,w=x1-x0,h=y1-y0,at=(P,x)=>{let i=1;while(i<P.length-1&&x>P[i][0])i++;const a=P[i-1],c=P[i];return a[1]+(c[1]-a[1])*Math.max(0,Math.min(1,(x-a[0])/(c[0]-a[0]||1)))};
  out.set(open);if(b<=0)return out;const L=E.top[0][0],R=E.top.at(-1)[0],lx=E.line[0][0],rx=E.line.at(-1)[0],q=1-(1-b)**1.35,shut=ss(.93,1,b),T=E.thick,fur=ss(0,.45,b),far=1-ss(.72,.97,b),n=ss(0,.3,b);   // far: 덜 감았을 때는 그림의 감은 선을 위아래 털로 덮는다. n: 테두리 바깥의 흰 털 한 줄은 눈꺼풀에 가린다
  
  for(let x=x0;x<x1;x++){const t=(x-lx)/(rx-lx),wide=t>0&&t<1?Math.sin(Math.PI*t)**.6:0,m=at(E.line,x),top=at(E.top,x),bot=at(E.bottom,x),inX=ss(L-1.5+3*n,L+.5+3*n,x)*(1-ss(R-.5-3*n,R+1.5-3*n,x)),up=Math.min(m,Math.max(top,mix(top,m,b)-E.dome*wide*(4*b*(1-b))**.75)),lo=mix(bot,m,q),near=ss(L-14,L+4,x)*(1-ss(R-4,R+14,x)),u1=mix(m,up,near),l1=Math.max(u1,mix(m,lo,near)),skip=ss(L-28,L-8,x)*(1-ss(R+6,R+24,x)),sh=ss(L-9,L+3,x)*(1-ss(R-3,R+9,x)),A=Math.max(y0,Math.min(top,m)-26),B=Math.min(y1-1,Math.max(bot,m)+22);
    const px=(P,y,c)=>{const v=Math.max(0,Math.min(h-1.001,y-y0)),j=Math.floor(v),i=(j*w+x-x0)*4+c;return mix(P[i],P[Math.min(i+w*4,P.length-4+c)],v-j)},half=Math.max(.5,(lo-up)/2);
    for(let y=y0;y<y1;y++){const i=((y-y0)*w+x-x0)*4,hole=inX*ss(-.8,.8,y-up-1.2*n)*(1-ss(-.8,.8,y-lo+2.6*n))*(1-shut),ku=(1-ss(T*.55,T,y-up))*(y-up<half?1:0),kl=(1-ss(T*.35,T*.7,lo-y))*(lo-y<=half?1:0);
      const mu=m-7*far*sh,ml=m+10*(1-shut)*sh,s=y<=A||y>=B?y:y<u1?A+(y-A)*(mu-A)/(u1-A):y>l1?B-(B-y)*(B-ml)/(B-l1):m,mid=y>=u1&&y<=l1&&l1>u1?(y-u1)/(l1-u1):-1,hide=skip*(1-sh)*(s>m-8&&s<m+11?(y<=u1?far:1-shut)*ss(m-8,m-5,s)*(1-ss(m+8,m+11,s)):0),k=Math.max(fur,inX*ss(top-1,top+1,y)*(1-ss(bot-1,bot+1,y)));
      for(let c=0;c<3;c++){const eye=mix(mix(open[i+c],px(open,top+y-up,c),ku),px(open,bot+y-lo,c),kl);out[i+c]=Math.round(mix(mix(open[i+c],mid>=0&&sh>0?mix(px(lid,mu,c),px(lid,ml,c),mid):hide?mix(px(lid,s,c),mix(px(lid,m-8,c),px(lid,m+11,c),ss(m-8,m+11,s)),hide):px(lid,s,c),k),eye,hole))}}}return out}
function check(F){const bad=[],N=800,step=2*F.reach/F.duty/N;let prev,drop=0;for(let i=0;i<=N;i++){const g=gait(F,i/N,1);for(const id of IDS){const R=restLeg(F,id),J=g[id].J;for(let j=0;j<3;j++)if(Math.abs(dist(J[j],J[j+1])-dist(R[j],R[j+1]))>1e-6)bad.push(id+' 마디 '+j);drop=Math.max(drop,J[0][1]-R[0][1]);
      if(prev&&g[id].up===0&&prev[id].up===0&&Math.abs(prev[id].J[3][0]-J[3][0]-step)>1e-6)bad.push(id+' 미끄러짐');if(J[3][1]>R[3][1]+1e-9)bad.push(id+' 바닥 아래')}prev=g}
  let rest=0;const g=gait(F,.3,0);for(const id of IDS)g[id].J.forEach((p,i)=>rest=Math.max(rest,dist(p,restLeg(F,id)[i])));return {bad:[...new Set(bad)],drop:+drop.toFixed(1),rest:+rest.toFixed(3)}}
if(typeof module!=='undefined')module.exports={ss,restLeg,legAt,gait,tailAt,earAt,blinkAt,drawEye,check,IDS};

/* 몸길이(12-28 가나 님): 등과 배만 가로로 늘린다. 0은 엉덩이·뒷다리·꼬리, 1은 머리·앞다리. 두 끝은 그림 그대로다 */
const soft=(a,b,x)=>{const u=Math.max(0,Math.min(1,(x-a)/(b-a)));return .55*u+.45*u*u*(3-2*u)},bandAt=(G,x,y,far)=>{const s=(a,b,v)=>{v=Math.max(0,Math.min(1,(v-a)/(b-a)));return v*v*(3-2*v)},p=far?0:s(...G.yt,y),q=far?1:s(...G.yb,y),e=i=>{const v=G.top[i]+(G.mid[i]-G.top[i])*p;return v+(G.low[i]-v)*q};return soft(e(0),e(1),x)};
const GROW={"n":38,"top":[488,729],"mid":[426,697],"low":[605,693],"yt":[554,638],"yb":[1013,1076]};
const FIT={"W":1194,"H":1596,"k":4.585106382978723,"J":{"fore":[[772,770],[768,1080],[773,1385],[800,1493]],"hind":[[315,800],[365,1060],[262,1245],[300,1466]]},"tail":[[330,730],[275,652],[225,589],[193,524],[176,446],[184,367],[215,302],[269,243],[334,212],[413,213]],"sole":1494,"farShift":{"fore":[165,-23],"hind":[185,-35]},"reach":75.19574468085105,"duty":0.62,"lift":{"fore":41.26595744680851,"hind":41.26595744680851},"slide":0,"ear":{"back":[734,354],"tip":[792,241],"front":[917,395],"from":850,"to":920},"eye":{"box":[885,444,1034,595],"top":[[919,521],[921,511],[926,502],[933,494],[942,487],[952,483],[962,481.5],[973,483],[983,487.5],[992,495],[999,505],[1004,518],[1007,532],[1010,548]],"bottom":[[919,521],[921,530],[927,541],[935,549],[944,555.5],[953,559],[966,561],[979,559.5],[990,555],[999,551],[1010,548]],"line":[[917.5,533.05],[918.45,533.36],[920.22,534.42],[922.83,536.01],[926.38,537.88],[930.28,539.86],[934.42,541.73],[938.8,543.59],[943.54,545.31],[948.39,546.65],[953.48,547.92],[958.69,549.07],[964.01,549.75],[969.34,550.05],[974.67,550.07],[979.99,549.75],[985.32,549.09],[990.41,547.98],[995.26,546.5],[999.99,545.02],[1004.37,544.28],[1007.69,544.56],[1009.93,545.12],[1011,545.51]],"thick":7,"dome":33.04},"name":"쎄쎄","crease":[[760,625],[850,645],[900,658],[950,670],[1000,676],[1040,677],[1062,676],[1080,672],[1100,672],[1200,674],[1596,674]],"w":{"bend":[80,80],"rise":14,"flex":0.2,"toe":0.28,"natural":{"elbow":0.6,"fore":0.17,"hind":[0.13,0.06],"hock":0.12,"pivot":21,"ahead":22},"sway":0.3,"foreIn":100,"hindX":[80,200],"paw":[175,115,32],"down":[0,60],"farFore":[1000,1200],"farHind":[1040,1200],"creaseY":1050,"foreY":[890,1140],"chest":[870,985],"chestY":[930,1090],"hindY":[820,1120],"hindFull":[1080,1140],"mid":630,"hindTo":590,"tail":[520,770,95,150,640],"ear":[410,690]},"eye2":{"box":[1049,444,1149,588],"top":[[1073,523],[1073.5,513],[1075,503],[1079,492],[1084,485],[1090,482],[1097,482.5],[1103,486.5],[1108,494],[1112,504],[1114.5,515],[1115,525]],"bottom":[[1073,523],[1074.5,532],[1076.5,542],[1080,548.5],[1087,552.8],[1095,553.5],[1102,552],[1108,547],[1112,539],[1115,525]],"line":[[1071.5,529.71],[1072.15,530.59],[1073.35,531.99],[1075.19,534.06],[1077.69,536.07],[1080.18,537.36],[1082.9,538.46],[1085.83,539.65],[1088.76,540.56],[1091.8,541.2],[1094.73,541.63],[1097.77,541.82],[1100.7,541.72],[1103.63,541.38],[1106.45,540.9],[1109.27,540.17],[1111.98,539.23],[1113.94,538.32],[1115.35,537.59],[1116,537.04]],"thick":7,"dome":28.27}},IMG={"far":"5e2fbcde61","rest":"9c09083cd9","belly":"8e34c71d1a","belly0":"4eee08fa45","body":"21ccd15bff","body0":"9d4f4593cb","fill":"db7926bf15","fore":"f7982abfeb","open":"3117710f30","lid":"1652c1857a","open2":"df556da33c","lid2":"52868c8482"};
const $=id=>document.getElementById(id),{W,H,k:K}=FIT,OX=120,OY=70,CW=W+240,CH=H+150,E=FIT.eye,Z=FIT.w;
const REST=Object.fromEntries(IDS.map(i=>[i,restLeg(FIT,i)])),TP=FIT.tail;
const segD=(P,x,y)=>{let b=[1e9];for(let i=0;i<P.length-1;i++){const a=P[i],c=P[i+1],l=(c[0]-a[0])**2+(c[1]-a[1])**2,t=Math.max(0,Math.min(1,((x-a[0])*(c[0]-a[0])+(y-a[1])*(c[1]-a[1]))/l)),px=a[0]+t*(c[0]-a[0]),py=a[1]+t*(c[1]-a[1]),d=Math.hypot(x-px,y-py);if(d<b[0])b=[d,i,t,x-px,y-py]}return b};
const creaseX=y=>{const P=FIT.crease;let i=1;while(i<P.length-1&&y>P[i][0])i++;const a=P[i-1],b=P[i];return mix(a[1],b[1],Math.max(0,Math.min(1,(y-a[0])/(b[0]-a[0]))))};
function legW(id,x,y,layer){const J=REST[id],w=[];
  for(const j of [1,2]){const a=J[j-1],b=J[j],c=J[j+1],u=dist(a,b),v=dist(b,c),dx=(b[0]-a[0])/u+(c[0]-b[0])/v,dy=(b[1]-a[1])/u+(c[1]-b[1])/v,r=Z.bend[j-1];w.push(ss(-r,r,((x-b[0])*dx+(y-b[1])*dy)/Math.hypot(dx,dy)))}
  if(layer==='far'){w.push(id==='farFore'?ss(...Z.farFore,y):mix(.4,1,ss(...Z.farHind,y)));return w}
  const down=ss(J[0][1]+Z.down[0],J[1][1]+Z.down[1],y);
  if(id==='nearFore')w.push(down*mix(ss(creaseX(Math.min(y,Z.creaseY))-6,creaseX(Math.min(y,Z.creaseY))+Z.foreIn,x),1,ss(...Z.foreY,y))*mix(1-ss(...Z.chest,x),1,ss(...Z.chestY,y)));   // 몸과 이어진 가장자리는 제자리
  else {const a=J[1],b=J[2],bx=y<a[1]?a[0]:mix(a[0],b[0],Math.min(1,(y-a[1])/(b[1]-a[1])));const B=Z.hindBack;w.push((B?mix(ss(B[0],B[1],x-bx),1,ss(B[2],B[3],y)):1)*ss(...Z.hindY,y)*mix(1-ss(...Z.hindX,x-bx),1,ss(...Z.hindFull,y)))};
  return w}
function mesh(kind){const G=12,nx=Math.ceil(W/G),ny=Math.ceil(H/G),v=[],ix=[];
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const x=Math.min(W,i*G),y=Math.min(H,j*G),o={x,y};
    if(kind==='far'){const id=x<Z.mid?'farHind':'farFore';o.leg=[id,legW(id,x,y,'far')]}
    if(kind==='fore')o.leg=['nearFore',legW('nearFore',x,y)];
    if(kind==='body'){if(x<Z.hindTo){const w=legW('nearHind',x,y);if(w[2]>0)o.leg=['nearHind',w]}
      if(x<Z.tail[0]&&y<Z.tail[1]){const b=segD(TP,x,y),w=(1-ss(Z.tail[2],Z.tail[3],b[0]))*(1-ss(Z.tail[4],Z.tail[1],y));if(w>0)o.tail=[w,...b.slice(1)]}
      if(y<Z.ear[0]&&x>Z.ear[1]&&x<FIT.ear.to)o.ear=1-ss(FIT.ear.from,FIT.ear.to,x)}
    v.push(o)}
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+1,c=a+nx+1,d=c+1;ix.push(a,b,c,b,d,c)}
  return {v,ix:new Uint16Array(ix),pos:new Float32Array(v.length*2),uv:new Float32Array(v.flatMap(o=>[o.x,o.y]))}}
const M={far:mesh('far'),belly:mesh('belly'),body:mesh('body'),fill:mesh('belly'),fore:mesh('fore')};
const ang=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0]),wrap=d=>Math.atan2(Math.sin(d),Math.cos(d));
function pose(m,s){const D={};for(const id of IDS){const R=REST[id],J=s.legs[id].J;D[id]=[0,1,2].map(i=>{const t=wrap(ang(J[i],J[i+1])-ang(R[i],R[i+1]));return [Math.cos(t),Math.sin(t),R[i],J[i]]});
    const t=(id.endsWith('Fore')?Z.toe??.16:.16)*s.legs[id].up;D[id].push([Math.cos(t),Math.sin(t),R[3],J[3]])}   // 디딘 발바닥은 평평하게, 들면 발끝이 살짝 처진다
  const T=tailAt(FIT,s.tail,s.tailAmount??1),A=[];for(let i=0;i<T.length-1;i++)A.push(wrap(ang(T[i],T[i+1])-ang(TP[i],TP[i+1])));const node=[0,...A.slice(1).map((a,i)=>(a+A[i])/2),A.at(-1)];
  const e=FIT.ear,eo=[(e.back[0]+e.front[0])/2,(e.back[1]+e.front[1])/2];
  m.v.forEach((o,n)=>{let x=o.x,y=o.y+LOW;
    if(o.leg){const [id,w]=o.leg,P=D[id].map(d=>{const u=o.x-d[2][0],v=o.y-d[2][1];return [d[3][0]+u*d[0]-v*d[1],d[3][1]+u*d[1]+v*d[0]]}),sole=REST[id][3][1],f=ss(sole-Z.paw[id.endsWith('Fore')?0:1],sole-Z.paw[2],o.y);
      const q=[0,1].map(i=>mix(mix(mix(P[0][i],P[1][i],w[0]),P[2][i],w[1]),P[3][i],f));x+=(q[0]-o.x)*w[2];y+=(q[1]-o.y-LOW)*w[2]}
    if(o.tail){const [w,i,t,dx,dy]=o.tail,a=mix(node[i],node[i+1],t),c=Math.cos(a),q=Math.sin(a);x+=(mix(T[i][0],T[i+1][0],t)+dx*c-dy*q-o.x)*w;y+=(mix(T[i][1],T[i+1][1],t)+dx*q+dy*c-o.y)*w}
    if(o.ear&&s.ear){const h=Math.max(0,Math.min(1.1,(eo[1]-o.y)/(eo[1]-e.tip[1]))),a=-.2*s.ear*h*h,u=o.x-eo[0],v=o.y-eo[1];x+=(eo[0]+u*Math.cos(a)-v*Math.sin(a)-o.x)*o.ear;y+=(eo[1]+u*Math.sin(a)+v*Math.cos(a)-o.y)*o.ear}
    m.pos[n*2]=x+GROW.n*(bandAt(GROW,o.x,o.y,m===M.far)-1);m.pos[n*2+1]=y})}
for(const k of ['gl','top']){$(k).width=CW;$(k).height=CH}
document.querySelector('main').style.maxWidth=`max(300px,min(900px,calc((100vh - 170px)*${(CW/CH).toFixed(4)})))`;   // 발과 버튼까지 한 화면에
const gl=$('gl').getContext('webgl',{premultipliedAlpha:true,antialias:true,preserveDrawingBuffer:true});
const sh=(t,c)=>{const s=gl.createShader(t);gl.shaderSource(s,c);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s},pr=gl.createProgram();
gl.attachShader(pr,sh(gl.VERTEX_SHADER,`attribute vec2 p,q;varying vec2 v;void main(){v=q/vec2(${W}.,${H}.);vec2 c=(p+vec2(${OX}.,${OY}.))/vec2(${CW}.,${CH}.)*2.-1.;gl_Position=vec4(c.x,-c.y,0,1);}`));
gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,`precision highp float;varying vec2 v;uniform sampler2D a,c;uniform float m,o;void main(){gl_FragColor=mix(texture2D(a,v),texture2D(c,v),m)*o;}`));
gl.linkProgram(pr);gl.useProgram(pr);const U=n=>gl.getUniformLocation(pr,n),uv={},vb=gl.createBuffer(),ib=gl.createBuffer(),tex={},pic={};
gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.uniform1i(U('a'),0);gl.uniform1i(U('c'),1);
for(const k in M){uv[k]=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,uv[k]);gl.bufferData(gl.ARRAY_BUFFER,M[k].uv,gl.STATIC_DRAW)}
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,M.body.ix,gl.STATIC_DRAW);
const eyeW=E.box[2]-E.box[0],eyeH=E.box[3]-E.box[1];
const load=k=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>{if(/^(open|lid)/.test(k)){const [eyeW,eyeH]=k.endsWith('2')?[E2.box[2]-E2.box[0],E2.box[3]-E2.box[1]]:[E.box[2]-E.box[0],E.box[3]-E.box[1]];const c=document.createElement('canvas');c.width=eyeW;c.height=eyeH;const g=c.getContext('2d');g.drawImage(i.raw,0,0);pic[k]=g.getImageData(0,0,eyeW,eyeH).data;return ok()}
  const t=tex[k]=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i);for(const [a,b] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,b);ok()};i.onerror=no;i.src=IMG[k]});
const E2=FIT.eye2,W2=E2.box[2]-E2.box[0],H2=E2.box[3]-E2.box[1],eyeOut2=new Uint8Array(W2*H2*4);let bones=false,shut=0;const eyeOut=new Uint8Array(eyeW*eyeH*4);
function draw(s){gl.viewport(0,0,CW,CH);gl.clear(gl.COLOR_BUFFER_BIT);gl.activeTexture(gl.TEXTURE0);
  if(s.blink!==shut){shut=s.blink;drawEye(E,pic.open,pic.lid,shut,eyeOut);drawEye(E2,pic.open2,pic.lid2,shut,eyeOut2);for(const t of [tex.body,tex.body0])if(t){gl.bindTexture(gl.TEXTURE_2D,t);gl.texSubImage2D(gl.TEXTURE_2D,0,E.box[0],E.box[1],eyeW,eyeH,gl.RGBA,gl.UNSIGNED_BYTE,eyeOut);gl.texSubImage2D(gl.TEXTURE_2D,0,E2.box[0],E2.box[1],W2,H2,gl.RGBA,gl.UNSIGNED_BYTE,eyeOut2)}}
  for(const k of ['far','belly','body','fill','fore']){const m=M[k];pose(m,s);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,k==='far'?tex.rest:tex[k+'0']||tex[k]);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex[k]);gl.uniform1f(U('m'),k==='far'||tex[k+'0']?1-Math.min(1,s.amount*1.6):0);gl.uniform1f(U('o'),k==='fill'?Math.min(1,s.amount*1.6):1);
    for(const [n,b,d] of [['q',uv[k]],['p',vb,m.pos]]){const l=gl.getAttribLocation(pr,n);gl.bindBuffer(gl.ARRAY_BUFFER,b);if(d)gl.bufferData(gl.ARRAY_BUFFER,d,gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0)}
    gl.drawElements(gl.TRIANGLES,m.ix.length,gl.UNSIGNED_SHORT,0)}
  const g=$('top').getContext('2d');g.clearRect(0,0,CW,CH);g.fillStyle='#86a56d';for(let x=-(s.ground%230);x<CW;x+=230)g.fillRect(x,OY+FIT.sole+5,74,6);   // 땅의 눈금: 디딘 발과 같은 속도로 지나간다
  if(!bones)return;g.lineWidth=6;for(const id of IDS){g.strokeStyle=g.fillStyle=id.startsWith('far')?'#7a3fd0':'#e02a00';const P=s.legs[id].J.map(p=>[p[0]+OX-(id.endsWith('Hind')?GROW.n:0),p[1]+OY]);g.beginPath();P.forEach((p,i)=>g[i?'lineTo':'moveTo'](...p));g.stroke();for(const p of P){g.beginPath();g.arc(...p,11,0,7);g.fill()}}}
let time=0,phase=0,amount=0,run=false,last=0,once={};
const state=()=>({legs:gait(FIT,phase,amount),amount,tail:time,ear:Math.max(earAt(time),once.ear!=null&&time-once.ear<.34?Math.sin(Math.PI*(time-once.ear)/.34)**2:0),
  blink:Math.max(blinkAt(time),once.blink!=null&&time-once.blink<.4?blinkAt(time-once.blink+2.2):0),ground:phase*2*FIT.reach/FIT.duty});
function frame(t){const d=Math.max(0,Math.min(.05,(t-last)/1000))*($('slow').getAttribute('aria-pressed')==='true'?.35:1);last=t;time+=d;amount=Math.max(0,Math.min(1,amount+(run?d:-d)/.45));if(amount>0)phase+=d/1.15*amount;draw(state());requestAnimationFrame(frame)}
const press=(id,f)=>$(id).onclick=()=>{const on=$(id).getAttribute('aria-pressed')!=='true';$(id).setAttribute('aria-pressed',on);f(on)};
press('play',v=>{run=v;$('play').textContent=v?'멈추기':'걷기'});press('slow',()=>{});press('bones',v=>bones=v);$('blink').onclick=()=>once.blink=time;$('ear').onclick=()=>once.ear=time;
Promise.all(Object.keys(IMG).map(load)).then(()=>{const h=new URLSearchParams(location.hash.slice(1));
  window.shot=h=>{h=new URLSearchParams(h);LOW=28*FIT.k*(+h.get('low')||0);bones=h.has('b');const a=+(h.get('a')??1);draw({legs:gait(FIT,+h.get('p'),a),amount:a,tail:+(h.get('t')||0),tailAmount:+(h.get('ta')??1),ear:+(h.get('ear')||0),blink:+(h.get('blink')||0),ground:0})};document.title='ready';
  if(h.has('p'))shot(location.hash.slice(1));else{$('play').click();requestAnimationFrame(t=>{last=t;frame(t)})}});

}};
