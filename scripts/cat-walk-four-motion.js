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
