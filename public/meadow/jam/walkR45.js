// 네아이-잼잼-새얼굴-오른쪽45걷기.html에서 옮김(scripts/cat-gon-code.cjs). 손으로 고치지 않는다
export default {files:{"765484a8ef":{"url":"765484a8ef.webp","size":[1127,1935],"box":[0.22005323868677906,0.6315245478036176,0.5989352262644189,0.3395348837209302]},"c16e910756":{"url":"c16e910756.webp","size":[1127,1935],"box":[0.2129547471162378,0.6315245478036176,0.6060337178349601,0.34160206718346253]},"39a54d8936":{"url":"39a54d8936.webp","size":[1127,1935],"box":[0.17125110913930788,0.6868217054263566,0.354924578527063,0.06563307493540052]},"41268ec668":{"url":"41268ec668.webp","size":[1127,1935],"box":[0.2466725820763088,0.6987080103359173,0.2795031055900621,0.053746770025839795]},"1ccaf27054":{"url":"1ccaf27054.webp","size":[1127,1935],"box":[0.023957409050576754,0.03462532299741602,0.9724933451641526,0.9250645994832042]},"8248c270a1":{"url":"8248c270a1.webp","size":[1127,1935],"box":[0.0044365572315882874,0.03462532299741602,0.9920141969831411,0.9322997416020672]},"16a12c57c9":{"url":"16a12c57c9.webp","size":[1127,1935],"box":[0.44365572315882873,0.7188630490956073,0.20496894409937888,0.03152454780361757]},"93a9d11fc1":{"url":"93a9d11fc1.webp","size":[1127,1935],"box":[0.4614019520851819,0.5400516795865633,0.33451641526175685,0.44289405684754524]},"598b7085bb":{"url":"598b7085bb.webp","size":[1127,1935],"box":[0.4614019520851819,0.5400516795865633,0.33451641526175685,0.4475452196382429]},"aadb29fb98":{"url":"aadb29fb98.webp","size":[145,108],"box":[0,0,1,1],"eye":1},"5a36351b16":{"url":"5a36351b16.webp","size":[145,108],"box":[0,0,1,1],"eye":1},"31712541bd":{"url":"31712541bd.webp","size":[95,103],"box":[0,0,1,1],"eye":1},"9f611441ae":{"url":"9f611441ae.webp","size":[95,103],"box":[0,0,1,1],"eye":1}},scale:0.7,top:false,mirror:"",run({document,window,location,Image,requestAnimationFrame,bytes}){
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

const FIT={"W":1127,"H":1935,"k":4.458333333333333,"J":{"fore":[[645,1189],[655,1485],[690,1793],[707,1887]],"hind":[[160,1165],[195,1422],[78,1644],[129,1841]]},"tail":[[155,930],[152,800],[159,600],[171,400],[173,280],[163,180],[132,118],[78,90]],"sole":1887,"farShift":{"fore":[90,-18],"hind":[278,-14]},"reach":73.11666666666666,"duty":0.62,"lift":{"fore":62.416666666666664,"hind":53.5},"slide":26.75,"ear":{"back":[632,760],"tip":[675,593],"front":[795,697],"from":750,"to":805},"eye":{"box":[753,803,898,911],"patch":[-115,-2],"ring":9,"rim":0.55,"white":9999,"dark":[120,0],"edge":[[812,865],[817,866],[822,866],[827,869],[832,872],[837,875],[842,877],[847,879],[852,881],[857,883],[862,885],[867,886],[872,887],[877,887],[882,883],[887,868],[892,857],[897,847],[902,844],[903,844]],"top":[[806.5,847.6],[807.4,843.9873953302184],[809.9,837.9305813044123],[813.8,831.9825509907064],[819.1,827.3908425876598],[825.4,823.7951556604878],[832.5,821.6253604390909],[840,821.5],[847.5,822.7253604390909],[854.6,825.6951556604879],[861,830.2908425876599],[866.3,836.0825509907064],[870.2,842.9305813044123],[872.7,849.1873953302184],[873.5,859.1]],"bottom":[[806.5,847.6],[807.3,863.5],[809.8,868.8],[813.7,873.8],[819,879.1],[825.4,882.9],[832.5,885.6],[840,886.5],[847.5,886.5],[854.6,885],[860.9,881.9],[866.2,877.9],[870.1,873],[872.6,867.9],[873.5,859.1]],"line":[[792,852.5],[800,853.6],[808,857.1],[816,862],[823,865.7],[831,869],[839,871],[847,872],[855,872],[863,870.7],[870,869.3],[878,869.1],[886,872.5]],"arc":65},"name":"잼잼","crease":[[1100,520],[1250,560],[1340,572],[1380,574],[1400,572],[1420,569],[1442,564],[1470,562],[1500,567],[1600,584],[1700,603],[1780,615],[1935,615]],"w":{"down":[-10,40],"bend":[74,74],"rise":54,"flex":-0.1,"farFore":[1290,1600],"farHind":[1430,1640],"creaseY":1435,"foreIn":92,"foreY":[1270,1610],"chest":[740,880],"chestY":[1320,1550],"hindY":[1230,1600],"hindX":[74,185],"hindFull":[1560,1620],"paw":[175,125,33],"mid":540,"hindTo":510,"tail":[290,950,65,100,830],"ear":[780,570],"sway":0.22,"settle":0.2},"eye2":{"box":[928,800,1023,903],"patch":[-250,4],"ring":9,"rim":0.55,"white":9999,"dark":[120,0],"edgeL":[[809,956],[814,957],[819,957],[824,956],[829,955],[834,953],[839,952],[844,952],[849,951],[854,951],[859,951],[864,952],[869,953],[874,957],[879,966],[884,976],[889,985],[894,993],[895,994]],"top":[[951.5,847.8],[952.1,844.1873953302184],[953.9,837.6305813044122],[956.9,831.5825509907064],[960.8,826.1908425876599],[965.4,822.0951556604879],[970.6,819.4253604390908],[976,818.5],[981.4,818.6253604390909],[986.5,820.5951556604879],[991.2,824.1908425876599],[995,828.7825509907063],[998,834.4305813044123],[999.8,839.9873953302184],[1000.5,848.9]],"bottom":[[951.5,847.8],[952.2,860.9],[954,865.4],[957,870.1],[960.8,873.9],[965.4,876.4],[970.6,878.2],[976,878.5],[981.4,877.4],[986.6,874.9],[991.3,870.8],[995.1,867],[998.1,861.9],[999.9,856.7],[1000.5,848.9]],"line":[[955,866.8],[959,866.1],[964,866.6],[968,867],[973,867.6],[977,867.4],[982,866.7],[986,865.7],[990,864.1],[995,861.3],[999,858.4]],"arc":60}},IMG={"far":"765484a8ef","rest":"c16e910756","belly":"39a54d8936","belly0":"41268ec668","body":"1ccaf27054","body0":"8248c270a1","fill":"16a12c57c9","fore":"93a9d11fc1","fore0":"598b7085bb","open":"aadb29fb98","lid":"5a36351b16","open2":"31712541bd","lid2":"9f611441ae"};
const $=id=>document.getElementById(id),{W,H,k:K}=FIT,OX=120,OY=70,CW=W+240,CH=H+150,E=FIT.eye,Z=FIT.w;
// settle: 다리가 멈춰 있는 동안 서기 그림을 걷기 그림으로 먼저 바꾸고, 다 바뀐 뒤 움직인다(두 그림이 어긋나 생기는 이음선을 막는다)
const ST=FIT.w.settle||0,swapAt=a=>Math.min(1,ST?a/ST:a*1.6),moveAt=a=>ST?Math.max(0,(a-ST)/(1-ST)):a;
const REST=Object.fromEntries(IDS.map(i=>[i,restLeg(FIT,i)])),TP=FIT.tail;
const segD=(P,x,y)=>{let b=[1e9];for(let i=0;i<P.length-1;i++){const a=P[i],c=P[i+1],l=(c[0]-a[0])**2+(c[1]-a[1])**2,t=Math.max(0,Math.min(1,((x-a[0])*(c[0]-a[0])+(y-a[1])*(c[1]-a[1]))/l)),px=a[0]+t*(c[0]-a[0]),py=a[1]+t*(c[1]-a[1]),d=Math.hypot(x-px,y-py);if(d<b[0])b=[d,i,t,x-px,y-py]}return b};
const creaseX=y=>{const P=FIT.crease;let i=1;while(i<P.length-1&&y>P[i][0])i++;const a=P[i-1],b=P[i];return mix(a[1],b[1],Math.max(0,Math.min(1,(y-a[0])/(b[0]-a[0]))))};
function legW(id,x,y,layer){const J=REST[id],w=[];
  for(const j of [1,2]){const a=J[j-1],b=J[j],c=J[j+1],u=dist(a,b),v=dist(b,c),dx=(b[0]-a[0])/u+(c[0]-b[0])/v,dy=(b[1]-a[1])/u+(c[1]-b[1])/v,r=Z.bend[j-1];w.push(ss(-r,r,((x-b[0])*dx+(y-b[1])*dy)/Math.hypot(dx,dy)))}
  if(layer==='far'){w.push(id==='farFore'?ss(...Z.farFore,y):mix(.4,1,ss(...Z.farHind,y)));return w}
  const down=ss(J[0][1]+Z.down[0],J[1][1]+Z.down[1],y);
  if(id==='nearFore')w.push(down*mix(ss(creaseX(Math.min(y,Z.creaseY))-6,creaseX(Math.min(y,Z.creaseY))+Z.foreIn,x),1,ss(...Z.foreY,y))*mix(1-ss(...Z.chest,x),1,ss(...Z.chestY,y)));   // 몸과 이어진 가장자리는 제자리
  else {const a=J[1],b=J[2],bx=y<a[1]?a[0]:mix(a[0],b[0],Math.min(1,(y-a[1])/(b[1]-a[1])));const B=Z.hindBack;w.push((B?mix(ss(B[0],B[1],x-bx),1,ss(B[2],B[3],y)):1)*ss(...Z.hindY,y)*mix(1-ss(...Z.hindX,x-bx),1,ss(...Z.hindFull,y))*(Z.groin?mix(1-ss(Z.groin[0],Z.groin[1],x),1,ss(Z.groin[2],Z.groin[3],y)):1))};   // groin: 사타구니 털은 배에 붙어 있게 한다. 미끄러지면 밑의 배 털끝이 두 겹으로 보인다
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
    m.pos[n*2]=x;m.pos[n*2+1]=y})}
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
  for(const k of ['far','belly','body','fill','fore']){const m=M[k];pose(m,s);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,k==='far'?tex.rest:tex[k+'0']||tex[k]);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex[k]);gl.uniform1f(U('m'),k==='far'||tex[k+'0']?1-swapAt(s.amount):0);gl.uniform1f(U('o'),k==='fill'?Math.min(1,swapAt(s.amount)*(ST?5:1)):1);
    for(const [n,b,d] of [['q',uv[k]],['p',vb,m.pos]]){const l=gl.getAttribLocation(pr,n);gl.bindBuffer(gl.ARRAY_BUFFER,b);if(d)gl.bufferData(gl.ARRAY_BUFFER,d,gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0)}
    gl.drawElements(gl.TRIANGLES,m.ix.length,gl.UNSIGNED_SHORT,0)}
  const g=$('top').getContext('2d');g.clearRect(0,0,CW,CH);g.fillStyle='#86a56d';for(let x=-(s.ground%230);x<CW;x+=230)g.fillRect(x,OY+FIT.sole+5,74,6);   // 땅의 눈금: 디딘 발과 같은 속도로 지나간다
  if(!bones)return;g.lineWidth=6;for(const id of IDS){g.strokeStyle=g.fillStyle=id.startsWith('far')?'#7a3fd0':'#e02a00';const P=s.legs[id].J.map(p=>[p[0]+OX,p[1]+OY]);g.beginPath();P.forEach((p,i)=>g[i?'lineTo':'moveTo'](...p));g.stroke();for(const p of P){g.beginPath();g.arc(...p,11,0,7);g.fill()}}}
let time=0,phase=0,amount=0,run=false,last=0,once={};
const state=()=>({legs:gait(FIT,phase,moveAt(amount)),amount,tail:time,ear:Math.max(earAt(time),once.ear!=null&&time-once.ear<.34?Math.sin(Math.PI*(time-once.ear)/.34)**2:0),
  blink:Math.max(blinkAt(time),once.blink!=null&&time-once.blink<.4?blinkAt(time-once.blink+2.2):0),ground:phase*2*FIT.reach/FIT.duty});
function frame(t){const d=Math.max(0,Math.min(.05,(t-last)/1000))*($('slow').getAttribute('aria-pressed')==='true'?.35:1);last=t;time+=d;amount=Math.max(0,Math.min(1,amount+(run?d:-d)/.45));if(amount>0)phase+=d/1.15*moveAt(amount);draw(state());requestAnimationFrame(frame)}
const press=(id,f)=>$(id).onclick=()=>{const on=$(id).getAttribute('aria-pressed')!=='true';$(id).setAttribute('aria-pressed',on);f(on)};
press('play',v=>{run=v;$('play').textContent=v?'멈추기':'걷기'});press('slow',()=>{});press('bones',v=>bones=v);$('blink').onclick=()=>once.blink=time;$('ear').onclick=()=>once.ear=time;
Promise.all(Object.keys(IMG).map(load)).then(()=>{const h=new URLSearchParams(location.hash.slice(1));
  window.shot=h=>{h=new URLSearchParams(h);LOW=28*FIT.k*(+h.get('low')||0);bones=h.has('b');const a=+(h.get('a')??1);draw({legs:gait(FIT,+h.get('p'),moveAt(a)),amount:a,tail:+(h.get('t')||0),tailAmount:+(h.get('ta')??1),ear:+(h.get('ear')||0),blink:+(h.get('blink')||0),ground:0})};document.title='ready';
  if(h.has('p'))shot(location.hash.slice(1));else{$('play').click();requestAnimationFrame(t=>{last=t;frame(t)})}});

}};
