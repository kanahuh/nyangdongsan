export default {layers:{"base":{"url":"rig/scottish-fold-groomL-base.webp","box":[185,246,837,1144]},"shade":{"url":"rig/scottish-fold-groomL-shade.webp","box":[603,484,277,513]},"arm":{"url":"rig/scottish-fold-groomL-arm.webp","box":[588,498,279,490]},"tongue":{"url":"rig/scottish-fold-groomL-tongue.webp"}},make(){const W=1024,H=1536,K=4.06,X0=623,Y0=1377,HY=1400,GR={"lip":[880,498],"cell":[100,76],"elbow":[735,940],"paw":[800,575],"head":[745,620],"lick":[13,-4,12],"root":[600,745],"gate":[-2,-1],"twitch":true,"up":0.87};const ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
const M=(()=>{const G=14,nx=Math.ceil(W/G),ny=Math.ceil(H/G),v=[],ix=[];for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const x=Math.min(W,i*G),y=Math.min(H,j*G);v.push({x,y,ear:y<HY-255*K&&x>X0-20*K?1-ss(X0+36*K,X0+45*K,x):0})}
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i;ix.push(a,a+1,a+nx+1,a+1,a+nx+2,a+nx+1)}
  return {near:{v,ix:new Uint16Array(ix),pos:new Float32Array(v.length*2),uv:new Float32Array(v.flatMap(o=>[o.x,o.y]))}}})();
const TOTAL=8.6,IN=1.2,OUT=6.9;
// [시각, 팔 각도(도, +는 입 쪽), 팔 높이(+는 아래), 손목 각도, 고개 각도(+는 숙이기)]
const KEY=[[1.2,...GR.lick,0],[1.5,...GR.lick,1.6],[3.2,...GR.lick,1.6],[3.95,-8,-44*GR.up,-6,-2.4],[4.15,-8,-44*GR.up,-6,-2.4],[4.95,9,8,8,.4],[5.55,-7,-40*GR.up,-5,-2.2],[5.7,-7,-40*GR.up,-5,-2.2],[6.45,12,12,8,.8],[6.9,...GR.lick,0]];
const keyAt=s=>{let i=0;while(i<KEY.length-2&&s>KEY[i+1][0])i++;const a=KEY[i],b=KEY[i+1],k=ss(0,1,(s-a[0])/(b[0]-a[0]));return a.slice(1).map((v,n)=>v+(b[n+1]-v)*k)};
const LICK=[1.5,2.08,2.66],lickAt=s=>{for(const a of LICK){const t=(s-a)/.5;if(t>0&&t<1)return t}return 0},R=Math.PI/180;
const turn=(x,y,c,a)=>{const u=x-c[0],v=y-c[1],k=Math.cos(a),q=Math.sin(a);return [c[0]+u*k-v*q,c[1]+u*q+v*k]};
const V=M.near.v,AX=(()=>{const [a,b]=[GR.elbow,GR.paw],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return {l,d:[(b[0]-a[0])/l,(b[1]-a[1])/l]}})();
// 어깨 쪽에서는 움직임이 0에서 시작해 팔이 몸에서 휘어 나온다
const HW=V.map(o=>1-ss(GR.head[1]-60,GR.head[1]+90,o.y)),AW=V.map(o=>{const u=o.x-GR.elbow[0],v=o.y-GR.elbow[1],t=(u*AX.d[0]+v*AX.d[1])/AX.l,c=-u*AX.d[1]+v*AX.d[0],r=1-(1-ss(...GR.root,o.x))*ss(...GR.gate,o.y);return [r*ss(-.12,.42,t)*(.35+.65*ss(-125,-40,c)),ss(.62,.98,t),r]}),WR=[GR.elbow[0]+AX.d[0]*AX.l*.74,GR.elbow[1]+AX.d[1]*AX.l*.74];
const shutAt=s=>s<1.12?ss(.82,1.12,s):s<7.1?1:1-ss(7.1,7.55,s);
const low=y=>y<655.?y+102.:y<1297.?757.+(y-655.)*0.84112:y,PB=new Float32Array(V.length*2),PA=new Float32Array(V.length*2),PS=new Float32Array(V.length*2),bow=y=>1-ss(GR.head[1]-60,GR.head[1]+90,y);
const [BB,AB]=[[185,246,837,1144],[588,484,292,513]],inBox=(o,[x,y,w,h])=>o.x>x-30&&o.x<x+w+30&&o.y>y-30&&o.y<y+h+30,ON=[],AR=V.map(o=>inBox(o,AB));   // 머리와 팔처럼 움직이는 점만 매번 계산한다
V.forEach((o,n)=>{PB[n*2]=o.x;PB[n*2+1]=low(o.y);if(HW[n]>0&&inBox(o,BB)||AR[n])ON.push(n)});
function wash(s){let [a,dy,w,h]=keyAt(s);const t=lickAt(s);if(t)h+=1.5*Math.sin(Math.PI*t);
  ON.forEach(n=>{const o=V[n];const q=turn(o.x,o.y,GR.head,h*R*HW[n]);PB[n*2]=q[0];PB[n*2+1]=q[1];if(!AR[n])return;let z=turn(o.x,o.y,WR,w*R*AW[n][1]);z=turn(z[0],z[1],GR.elbow,a*R*AW[n][0]);PA[n*2]=z[0];PA[n*2+1]=z[1]+dy*(.25*AW[n][2]+.75*AW[n][0])});
  for(const n of ON){PB[n*2+1]=low(PB[n*2+1]);if(!AR[n])continue;const x=PA[n*2],y=PA[n*2+1];let q=[x,y];if(h&&y<GR.head[1]+130)for(let i=0;i<3;i++)q=turn(x,y,GR.head,-h*R*bow(q[1]));PS[n*2]=q[0];PS[n*2+1]=q[1];PA[n*2+1]=low(y)}
  return {lick:t,tip:(x,y)=>{const q=turn(x,y,GR.head,h*R);return [q[0],low(q[1])]}}}
return {W,H,K,V,ix:M.near.ix,PB,PA,PS,GR,TOTAL,IN,OUT,shutAt,wash,ear:s=>GR.twitch&&s>7.9&&s<8.24?Math.sin(Math.PI*(s-7.9)/.34)**2:0};}};