// 네아이-잼잼-새얼굴-츄르-오른쪽.html에서 옮김(scripts/cat-gon-code.cjs). 손으로 고치지 않는다
export default {files:{"54cf850820":{"url":"54cf850820.webp","size":[157,120],"box":[0,0,1,1],"eye":1},"6e7fc2de25":{"url":"6e7fc2de25.webp","size":[157,120],"box":[0,0,1,1],"eye":1},"5b51035b08":{"url":"5b51035b08.webp","size":[111,115],"box":[0,0,1,1],"eye":1},"bb43bdce83":{"url":"bb43bdce83.webp","size":[111,115],"box":[0,0,1,1],"eye":1},"6a1ae1b7ae":{"url":"6a1ae1b7ae.webp","size":[1536,1024],"box":[-0.005208333333333333,0.0458984375,1.0052083333333333,0.9619140625]},"568ac506b3":{"url":"568ac506b3.webp","size":[427,413],"box":[-0.01873536299765808,-0.01937046004842615,1.0374707259953162,1.0387409200968523]},"64e30b7827":{"url":"64e30b7827.webp","size":[1384,864],"box":[0.02384393063583815,0.046296296296296294,0.9313583815028902,0.8761574074074074]}},scale:0.7,top:true,mirror:"",run({document,window,location,Image,requestAnimationFrame,bytes}){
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
function drawEye(E,open,lid,b,out){const [x0,y0,x1,y1]=E.box,w=x1-x0,h=y1-y0,r=E.ring,at=(P,x)=>{let i=1;while(i<P.length-1&&x>P[i][0])i++;const a=P[i-1],c=P[i];return a[1]+(c[1]-a[1])*Math.max(0,Math.min(1,(x-a[0])/(c[0]-a[0]||1)))};
  E.ring??=8;E.dome??=.2*(Math.max(...E.bottom.map(q=>q[1]))-Math.min(...E.top.map(q=>q[1])))+1.1*Math.max(0,Math.max(...E.line.map(q=>q[1]))-(E.line[0][1]+E.line.at(-1)[1])/2);
  out.set(open);if(b<=0)return out;const lx=E.line[0][0],rx=E.line.at(-1)[0],L=E.top[0][0],R=E.bottom.at(-1)[0],q=1-(1-b)**1.35;
  const wideAt=x=>{const t=(x-lx)/(rx-lx);return t>0&&t<1?Math.sin(Math.PI*t)**.6:0},upAt=(x,y)=>{const m=at(E.line,x);return Math.min(m,Math.max(y,mix(y,m,b)-E.dome*wideAt(x)*(4*b*(1-b))**.75))},loAt=(x,y)=>mix(y,at(E.line,x),q);
  const even=(P,n)=>{const l=[0];for(let i=1;i<P.length;i++)l.push(l[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));return Array.from({length:n+1},(_,k)=>{const s=l.at(-1)*k/n;let i=1;while(i<l.length-1&&s>l[i])i++;const u=(s-l[i-1])/(l[i]-l[i-1]||1);return [mix(P[i-1][0],P[i][0],u),mix(P[i-1][1],P[i][1],u)]})};
  // near: 윤곽에서 가장 가까운 자리 [거리, 마디, 비율]
  const near=(P,x,y)=>{let o=[1e9,0,0];for(let i=0;i<P.length;i++){const a=P[i],c=P[(i+1)%P.length],dx=c[0]-a[0],dy=c[1]-a[1],u=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1))),d=(x-a[0]-dx*u)**2+(y-a[1]-dy*u)**2;if(d<o[0])o=[d,i,u]}o[0]=Math.sqrt(o[0]);return o};
  if(!E.loop){const T=even(E.top,22),B=even(E.bottom,22).reverse();E.half=T.length;E.loop=T.concat(B.slice(1,-1));E.far=new Float32Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const X=x+x0,Y=y+y0;E.far[y*w+x]=X>L&&X<R&&Y>at(E.top,X)&&Y<at(E.bottom,X)?0:near(E.loop,X,Y)[0]}}
  const A=E.loop,N=A.length,M=A.map(([x,y],i)=>[x,i<E.half?upAt(x,y):loAt(x,y)]),dir=(P,i)=>Math.atan2(P[(i+1)%N][1]-P[(i+N-1)%N][1],P[(i+1)%N][0]-P[(i+N-1)%N][0]),turn=A.map((_,i)=>{const v=dir(A,i)-dir(M,i);return Math.atan2(Math.sin(v),Math.cos(v))});
  const soften=ss(0,.45,b),thin=mix(1,.4,b),stay=1-ss(.72,.97,b),all=ss(0,.8,b),px=(x,y,c)=>{const X=Math.max(0,Math.min(w-1.001,x-x0)),Y=Math.max(0,Math.min(h-1.001,y-y0)),i=Math.floor(X),j=Math.floor(Y),k=(j*w+i)*4+c;return mix(mix(open[k],open[k+4],X-i),mix(open[k+w*4],open[k+w*4+4],X-i),Y-j)};
  for(let x=x0;x<x1;x++){const m=at(E.line,x),wide=wideAt(x),up=upAt(x,at(E.top,x)),lo=loAt(x,at(E.bottom,x)),rim=mix(4.2,2.3,b)*wide*E.rim;
    const S=(P,u)=>Math.hypot(1,(mix(at(P,x+2),at(E.line,x+2),u)-mix(at(P,x-2),at(E.line,x-2),u))/4),su=S(E.top,b),sl=S(E.bottom,q),edge=mix(ss(L-1,L+4,x)*(1-ss(R-6,R+1,x)),1,ss(.75,1,b));
    for(let y=y0;y<y1;y++){const n=(y-y0)*w+x-x0,i=n*4,bare=1-ss(r-2,r,E.far[n]),fur=Math.max(all,bare);
      const inside=x>L&&x<R&&y>up&&y<lo,deep=inside&&x-L>4&&R-x>4&&(y-up)/su>3&&(lo-y)/sl>3;let hole=deep&&b<=.985?1:0,ring=0,sx=x,sy=y;if(!deep&&b<=.985&&E.far[n]<r+1){const [d,k,u]=near(M,x,y);hole=ss(-.8,.8,inside?d:-d);if(stay&&hole<1&&d<r*thin){const g=(k+1)%N,a=mix(turn[k],turn[k]+Math.atan2(Math.sin(turn[g]-turn[k]),Math.cos(turn[g]-turn[k])),u),X=(x-mix(M[k][0],M[g][0],u))/thin,Y=(y-mix(M[k][1],M[g][1],u))/thin,c=Math.cos(a),s=Math.sin(a);ring=stay*(1-ss(mix(r-2,r*.3,soften),mix(r,r*.75,soften),d/thin));sx=mix(A[k][0],A[g][0],u)+X*c-Y*s;sy=mix(A[k][1],A[g][1],u)+X*s+Y*c}}
      const ink=.92*wide**.5*(1-ss(rim*.45,rim+1.2,Math.abs((y-up)/su+rim*.35)))*edge*ss(0,.5,b)*mix(1/su**1.5,1,ss(.75,1,b));
      for(let c=0;c<3;c++){let v=mix(open[i+c],lid[i+c],fur);if(ring)v=mix(v,px(sx,sy,c),ring);out[i+c]=Math.round(mix(mix(v,open[i+c],hole),[30,25,24][c],ink))}}}return out}
function check(F){const bad=[],N=800,step=2*F.reach/F.duty/N;let prev,drop=0;for(let i=0;i<=N;i++){const g=gait(F,i/N,1);for(const id of IDS){const R=restLeg(F,id),J=g[id].J;for(let j=0;j<3;j++)if(Math.abs(dist(J[j],J[j+1])-dist(R[j],R[j+1]))>1e-6)bad.push(id+' 마디 '+j);drop=Math.max(drop,J[0][1]-R[0][1]);
      if(prev&&g[id].up===0&&prev[id].up===0&&Math.abs(prev[id].J[3][0]-J[3][0]-step)>1e-6)bad.push(id+' 미끄러짐');if(J[3][1]>R[3][1]+1e-9)bad.push(id+' 바닥 아래')}prev=g}
  let rest=0;const g=gait(F,.3,0);for(const id of IDS)g[id].J.forEach((p,i)=>rest=Math.max(rest,dist(p,restLeg(F,id)[i])));return {bad:[...new Set(bad)],drop:+drop.toFixed(1),rest:+rest.toFixed(3)}}
if(typeof module!=='undefined')module.exports={ss,restLeg,legAt,gait,tailAt,earAt,blinkAt,drawEye,check,IDS};

const NAME="잼잼 츄르 먹기 · 오른쪽",FIT={"W":1536,"H":1024,"ears":[{"a":[922,335],"b":[1115,264],"h":170,"turn":-1},{"a":[1178,266],"b":[1343,345],"h":165,"turn":1}]},EYES=[{"box":[1064,376,1221,496],"patch":[-115,0],"ring":9,"rim":0.55,"white":9999,"dark":[120,0],"edge":[[385,1188],[390,1189],[395,1189],[400,1190],[405,1192],[410,1194],[415,1196],[420,1199],[425,1201],[430,1203],[435,1204],[440,1206],[445,1207],[450,1208],[455,1209],[460,1209],[465,1206],[470,1193],[475,1183],[480,1174],[485,1166],[488,1166]],"top":[[1117.5,428.7],[1118.5,422.68739533021846],[1121.4,415.0305813044122],[1126.1,407.6825509907063],[1132.4,401.69084258765986],[1139.8,397.3951556604879],[1148.2,394.7253604390909],[1157,394.5],[1165.8,396.02536043909083],[1174.2,399.3951556604879],[1181.7,404.7908425876598],[1188,411.7825509907063],[1192.6,419.73058130441217],[1195.5,427.78739533021843],[1196.5,438.1]],"bottom":[[1117.5,428.7],[1118.5,441],[1121.4,449.1],[1126,455.9],[1132.3,462.1],[1139.8,466.6],[1148.2,470],[1157,471.5],[1165.8,471.4],[1174.2,469.2],[1181.6,465.4],[1187.9,460.2],[1192.6,454.2],[1195.5,447.2],[1196.5,438.1]],"line":[[1116,445],[1124,447.7],[1132,452.3],[1139,455.6],[1147,458.3],[1155,460.4],[1163,461.7],[1170,462],[1178,461.4],[1186,460],[1194,458.4],[1201,456.7],[1209,456.8]],"arc":77,"open":"54cf850820","lid":"6e7fc2de25","dome":42},{"box":[1256,373,1367,488],"patch":[-270,4],"ring":9,"rim":0.55,"white":9999,"dark":[120,0],"edgeL":[[382,1281],[387,1284],[392,1284],[397,1285],[402,1284],[407,1284],[412,1282],[417,1281],[422,1280],[427,1280],[432,1280],[437,1280],[442,1280],[447,1281],[452,1283],[457,1285],[462,1289],[467,1302],[472,1312],[477,1321],[480,1325]],"top":[[1279.5,426.8],[1280.2,422.18739533021846],[1282.3,414.8305813044122],[1285.8,407.0825509907063],[1290.3,400.69084258765986],[1295.7,395.9951556604879],[1301.7,393.02536043909083],[1308,391.5],[1314.3,392.32536043909084],[1320.3,394.9951556604879],[1325.7,398.9908425876598],[1330.2,404.6825509907063],[1333.6,411.73058130441217],[1335.7,418.68739533021846],[1336.5,429]],"bottom":[[1279.5,426.8],[1280.3,439.9],[1282.4,446.1],[1285.8,452.4],[1290.4,457.4],[1295.7,461],[1301.7,463.5],[1308,463.5],[1314.3,462.8],[1320.3,460.2],[1325.7,456.4],[1330.2,450.9],[1333.6,444.8],[1335.8,438.1],[1336.5,429]],"line":[[1284,453.5],[1289,453.4],[1294,454.3],[1299,455.4],[1303,456],[1308,456],[1313,456],[1318,455.4],[1323,454],[1328,452.1],[1332,450],[1337,447],[1342,444.5]],"arc":72,"open":"5b51035b08","lid":"bb43bdce83","dome":36}],IMG={"body":"6a1ae1b7ae"};
const $=id=>document.getElementById(id),{W,H,d:D,sole:SOLE,cx:CX,tail:T}=FIT,FR=FIT.frame,CW=W+267,CH=FR?Math.round(FR[1]):H+110,OX=60,OY=FR?Math.round(CH*.93-FR[2]):70,   // 틀이 있으면 머리 크기와 발선을 좌우가 똑같이 맞춘다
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
// 0~6초 열 번 핥기, 6초부터 천천히 눈인사, 8.4초에 처음으로. 핥는 동안은 혀만 움직인다
const SNACK={"pack":"568ac506b3","tongue":"64e30b7827","at":[1280,570],"lip":[1207,498],"cell":[173,144]},LICKS=[[.23,.34],[.68,.36],[1.5,.33],[1.93,.34],[2.38,.36],[3.28,.36],[3.76,.34],[4.5,.33],[4.93,.35],[5.39,.36]],TOTAL=8.4;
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
