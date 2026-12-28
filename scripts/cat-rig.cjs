// 새 아이 옆모습 공통 틀: node scripts/cat-rig.cjs [--build]
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..');
const rig=JSON.parse(fs.readFileSync(path.join(root,'docs/cat-rig.json'),'utf8'));
// 접힌 귀(스코티시 폴드): 두개골·눈·턱은 공통 치수 그대로 두고 귀만 정수리에 붙인다. 맨 위 높이가 300에서 281로 낮아지고 귀는 조금만 움직인다
// 주의: 확정된 다리는 공통보다 25 짧다(12-24 가나 님, 맨 위 높이 256). 이 틀에는 아직 넣지 않아 --build로 다시 만들면 긴 다리로 돌아간다. 확정 화면은 output/스코티시폴드-다리25-시험도구-1224.tgz로 만든다
const FOLD=/폴드/.test(process.argv[2]||''),TOP=FOLD?281:300;
if(FOLD){rig.ears={near:{back:[5,262],tip:[20,281],front:[42,268]},far:{back:[43,272],tip:[47,280],front:[53,268]}};rig.motion.ear.degrees=-4}
// 장모종(앙고라·랙돌·노르웨이 숲·페르시안): 관절과 몸은 공통 치수 그대로이고 목둘레·배·허벅지·꼬리 털만 그 바깥으로 길게 더한다. 다리에도 몸통과 같은 털결을 잇는다(docs/04_prd.md #coat-length)
// 꼬리는 털까지 넣은 전체 길이가 단모종과 같다. 굵어진 만큼 가운데 선만 안쪽으로 옮긴다
const LONG=/앙고라|랙돌|노르웨이|페르시안/.test(process.argv[2]||'');
if(LONG){rig.fur={ruff:24,belly:17,thigh:12,tail:50};rig.tailWidth=50;rig.tail=[[-179,192],[-202,214],[-205,243],[-190,266],[-162,272],[-136,262]]}
// 페르시안만 장모종 가운데 털이 가장 길고 풍성하다(12-23 가나 님). 꼬리는 굵어진 만큼 가운데 선을 안쪽으로 옮긴다
if(/페르시안/.test(process.argv[2]||'')){rig.fur={ruff:28,belly:28,thigh:20,tail:58};rig.tailWidth=58;rig.tail=[[-179,192],[-200,214],[-202,241],[-188,262],[-161,268],[-135,258]]}
// 먼치킨만 다리가 짧다: 배에서 바닥까지가 공통 다리의 50%(12-23 가나 님). 머리·몸통·꼬리 좌표는 그대로 두고 바닥을 50 올린다. 선 키는 250이다
const SHORT=/먼치킨/.test(process.argv[2]||'');
if(SHORT){const q=(157.5-50)/157.5;rig.ground=50;rig.pawY+=50;rig.fore=rig.fore.map(v=>v*q);rig.hind=rig.hind.map(v=>v*q);for(const k of ['reach','shoulderSlide','hindCenter','lift'])rig[k]*=q}
// 사진으로 만드는 아이(이름이 '사진'으로 시작, 12-28 가나 님): 배 아래 다리만 10 짧아 선 키가 290이다. 머리·몸통·발 크기는 공통이다
// 원화는 공통 300 틀로 그리고, 묶을 때 photo()가 틀을 바꾸고 trimLegs()가 그림의 다리만 줄인다. 이미 확정된 아이에게는 쓰지 않는다
const PHOTO=/^사진/.test(process.argv[2]||''),TRIM=10;
function photo(gait){const q=(157.5-TRIM)/157.5;rig.ground=TRIM;rig.pawY+=TRIM;rig.fore=rig.fore.map(v=>v*q);rig.hind=rig.hind.map(v=>v*q);for(const k of ['reach','shoulderSlide','hindCenter','lift'])rig[k]*=q;
  if(gait)rig.gait={reach:22,lift:9,slide:8,fore:0,hind:0,wrist:[8,8,9],wristFar:[-3,5,4],elbow:[8,27],hock:[36,8],hip:7}}
function trimLegs(d,W,H,K,sole,foot=24){   // 배(100)와 발(foot) 사이만 세로로 줄인다. 배 위와 발은 픽셀 그대로다
  const s=Buffer.from(d),a=sole-100*K,b=sole-foot*K,g=TRIM*K;for(let y=0;y<H;y++){const v=Math.min(H-1,y<=a?y:y>=b-g?y+g:a+(y-a)*(b-a)/(b-g-a)),Y=Math.floor(v),t=v-Y,n=Math.min(H-1,Y+1),end=y>=b-g&&y+g>H-1;
    for(let x=0;x<W;x++){const i=(y*W+x)*4,p=(Y*W+x)*4,z=(n*W+x)*4,A=end?0:s[p+3]*(1-t),B=end?0:s[z+3]*t,al=A+B;for(let c=0;c<3;c++)d[i+c]=al?Math.round((s[p+c]*A+s[z+c]*B)/al):0;d[i+3]=Math.round(al)}}return d}
const GROUND=rig.ground||0;
// 다리가 짧은 아이의 높이: 배(100) 위는 그대로, 발(24)은 크기 그대로 올리고, 그 사이 다리만 줄인다. 공통 다리면 값이 바뀌지 않는다
const low=(y,g=GROUND)=>!g||y>=100?y:y<=24?y+g:24+g+(y-24)*(76-g)/76;

// 아래 함수들은 확인 화면에도 그대로 들어간다.
function joint(a,c,l1,l2,side){
  const dx=c[0]-a[0],dy=c[1]-a[1],d=Math.hypot(dx,dy);
  if(d>l1+l2||d<Math.abs(l1-l2))throw Error('마디 길이가 닿지 않습니다');
  const k=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-k*k))*side;
  return [a[0]+dx/d*k-dy/d*h,a[1]+dy/d*k+dx/d*h];
}
// u: 발의 앞뒤 자리(-1 뒤, 1 앞), up: 들린 정도 0~1
function leg(r,id,u,up){
  const fore=id.endsWith('Fore'),L=fore?r.fore:r.hind,t=(u+1)/2;
  const top=fore?[u*r.shoulderSlide,r.shoulderY]:[-r.trunk,r.hipY];
  const paw=[(fore?r.foreCenter:r.hindCenter-r.trunk)+u*r.reach,r.pawY+up*r.lift];
  const dx=(4+((fore?-8:-16)-4)*t+(fore?-10:-8)*up)*(r.ground?L[2]/(fore?23:50):1);
  const low=[paw[0]+dx,paw[1]+Math.sqrt(L[2]*L[2]-dx*dx)];
  return [top,joint(top,low,L[0],L[1],fore?-1:1),low,paw];
}
function rest(r){return Object.fromEntries(Object.entries(r.rest).map(([k,u])=>[k,leg(r,k,u,0)]))}
// 고양이 걸음(사진으로 만드는 아이, 12-28 가나 님): 마디 길이와 원화는 그대로 두고 각도만 바꾼다. 기준은 확정한 쎄쎄 90° 걸음의 각도다
// 뒷발목 꺾임은 거의 일정하게, 앞 팔꿈치는 디딜 때 편하게 펴고 들 때만 굽힌다. 서 있을 때(amount 0)는 원화 자세 그대로다
function stride(r,id,u,up,amount){
  const G=r.gait,fore=id.endsWith('Fore'),L=fore?r.fore:r.hind,A=leg(r,id,r.rest[id],0),m=amount,mix=(a,b)=>a+(b-a)*m,rad=Math.PI/180;
  const paw=[mix(A[3][0],(fore?r.foreCenter+G.fore:r.hindCenter-r.trunk+G.hind)+u*G.reach),r.pawY+up*G.lift*m],at=a=>[paw[0]-Math.sin(a)*L[2],paw[1]+Math.cos(a)*L[2]];
  const a0=Math.atan2(A[3][0]-A[2][0],A[2][1]-A[3][1]);
  if(fore){const V=id==='farFore'&&G.wristFar||G.wrist,low=at(mix(a0,(V[0]+V[1]*u+V[2]*up)*rad)),f=(G.elbow[0]+G.elbow[1]*Math.max(0,up)**.75)*rad,d=Math.sqrt(L[0]*L[0]+L[1]*L[1]+2*L[0]*L[1]*Math.cos(f));
    const x=mix(A[0][0],u*G.slide),y=mix(A[0][1],low[1]+Math.sqrt(d*d-(x-low[0])**2)),D=Math.hypot(x-low[0],y-low[1]),q=Math.min(1,(L[0]+L[1]-1e-6)/D),top=[low[0]+(x-low[0])*q,low[1]+(y-low[1])*q];
    return [top,joint(top,low,L[0],L[1],-1),low,paw]}
  const top=[A[0][0]+(G.hipX||0)*m,A[0][1]+(G.hip||0)*m],bend=a=>{const low=at(a);if(Math.hypot(low[0]-top[0],low[1]-top[1])>L[0]+L[1]-.05)return -9;const k=joint(top,low,L[0],L[1],1);return a-Math.atan2(low[0]-k[0],k[1]-low[1])};   // 발목 꺾임이 정한 값이 되는 발목 마디의 기울기
  const want=(G.hock[0]+G.hock[1]*up)*rad;let lo=-25*rad,hi=45*rad;for(let i=0;i<40;i++){const c=(lo+hi)/2;bend(c)<want?lo=c:hi=c}
  const low=at(mix(a0,(lo+hi)/2));return [top,joint(top,low,L[0],L[1],1),low,paw];
}
function walk(r,phase,amount=1){   // amount: 0 서 있기, 1 걷기
  const at={nearHind:0,nearFore:.25,farHind:.5,farFore:.75},out={};
  for(const k in at){
    const p=((phase-at[k])%1+1)%1;let u,up=0;
    if(p<r.duty)u=1-2*p/r.duty;
    else{const t=(p-r.duty)/(1-r.duty),v=-2*(1-r.duty)/r.duty,a=t*t,b=a*t;
      u=-(2*b-3*a+1)+(b-2*a+t)*v+(3*a-2*b)+(b-a)*v;up=Math.sin(Math.PI*t)**2}
    out[k]=r.gait?stride(r,k,u,up,amount):leg(r,k,r.rest[k]+(u-r.rest[k])*amount,up*amount);
  }
  return out;
}
// 꼬리: 밑동은 고정, 끝으로 갈수록 크고 늦게 휜다. 마디 길이는 그대로다.
function tailAt(r,time){
  const m=r.motion.tail,P=r.tail,n=P.length-1,L=[0];let sum=0;
  for(let i=0;i<n;i++)L.push(sum+=Math.hypot(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]));
  const out=[[...P[0]]];
  for(let i=0;i<n;i++){const h=L[i+1]/sum,a=m.degrees*Math.PI/180*h*Math.sin(time*2*Math.PI/m.seconds-m.lag*h),c=Math.cos(a),s=Math.sin(a),x=P[i+1][0]-P[i][0],y=P[i+1][1]-P[i][1];
    out.push([out[i][0]+x*c-y*s,out[i][1]+x*s+y*c])}
  return out;
}
// 귀: 가끔 한 번. 0이면 제자리, 1이면 가장 많이 돌아간 순간
function earTurn(r,time){const m=r.motion.ear,b=(time+m.every*.6)%m.every;return b<m.seconds?Math.sin(Math.PI*b/m.seconds)**2:0}
function earPoint(r,p,k,which='near'){   // 귀 밑 선에서 멀수록 더 움직인다
  const e=r.ears[which],bx=e.front[0]-e.back[0],by=e.front[1]-e.back[1],up=q=>(q[1]-e.back[1])*bx-(q[0]-e.back[0])*by;
  const h=Math.max(0,Math.min(1.1,up(p)/up(e.tip))),a=-r.motion.ear.degrees*Math.PI/180*k*h,o=[(e.back[0]+e.front[0])/2,(e.back[1]+e.front[1])/2],x=p[0]-o[0],y=p[1]-o[1];
  return [o[0]+x*Math.cos(a)-y*Math.sin(a),o[1]+x*Math.sin(a)+y*Math.cos(a)];
}
// 눈: 0 뜸, 1 완전히 감음
function blinkAt(r,time){const m=r.motion.blink,b=(time+m.every*.5)%m.every,e=t=>t*t*(3-2*t);
  if(b<m.close)return e(b/m.close);
  if(b<m.close+m.hold)return 1;
  const o=b-m.close-m.hold;return o<m.open?1-e(o/m.open):0;
}
const RADII={fore:[27,17,13.5,13],hind:[38,24,13.5,13]};
function shape(r,id,J){       // 다리 윤곽을 이루는 [중심, 반지름] 목록
  const R=RADII[id.endsWith('Fore')?'fore':'hind'],o=[];
  for(let i=0;i<3;i++)for(let j=0;j<=24;j++){const t=j/24;o.push([J[i][0]+(J[i+1][0]-J[i][0])*t,J[i][1]+(J[i+1][1]-J[i][1])*t,R[i]+(R[i+1]-R[i])*t])}
  return o.map(c=>[c[0],Math.max(c[1],c[2]+(r.ground||0)),c[2]]);
}
function draw(g,r,legs,opt){
  const s=opt.scale,X=x=>opt.origin[0]+x*s,Y=y=>opt.origin[1]-y*s,T=-r.trunk;
  const curve=(P,close)=>{const n=P.length,q=i=>close?P[(i+n)%n]:P[Math.max(0,Math.min(n-1,i))];g.beginPath();g.moveTo(X(P[0][0]),Y(P[0][1]));
    for(let i=0;i<(close?n:n-1);i++){const a=q(i-1),b=q(i),c=q(i+1),d=q(i+2);g.bezierCurveTo(X(b[0]+(c[0]-a[0])/6),Y(b[1]+(c[1]-a[1])/6),X(c[0]-(d[0]-b[0])/6),Y(c[1]-(d[1]-b[1])/6),X(c[0]),Y(c[1]))}};
  const limb=(id,color)=>{const w=id.endsWith('Fore')?r.foreWidth:r.hindWidth,J=legs[id];g.fillStyle=color;
    for(const [x,y,q] of shape(r,id,J)){g.beginPath();g.arc(X(x),Y(y),q*s,0,7);g.fill()}
    g.beginPath();g.ellipse(X(J[3][0]),Y(J[3][1]),w/2*s,(r.pawY-(r.ground||0))*s,0,0,7);g.fill()};
  const far=opt.far||'#a9a59d',near=opt.near||'#d3cfc6';
  if(opt.only!=='near'){limb('farHind',far);limb('farFore',far)}
  if(opt.only==='far')return;   // 생성용: 먼 다리만
  g.strokeStyle=near;g.lineCap='round';g.lineWidth=r.tailWidth*s;const tailRig={...r,tail:r.tail.map(p=>[p[0]+165-r.trunk,p[1]])};curve(tailAt(tailRig,opt.tail||0));g.stroke();
  g.fillStyle=near;
  curve([[24,262],[8,243],[-14,227],[-60,220],[T+60,221],[T,219],[T-28,201],[T-36,172],[T-24,138],[T+20,110],[-80,99],[-30,99],[16,116],[36,146],[44,182],[52,214]],true);g.fill();
  limb('nearHind',near);limb('nearFore',near);
  g.fillStyle=near;curve([[9,240],[18,264],[42,277],[64,271],[76,257],[80,243],[83,234],[88.5,229],[87,219],[80,208-(opt.chin||0)],[64,200-(opt.chin||0)],[38,204-(opt.chin||0)],[16,217]],true);g.fill();
  const ear=(P,c)=>{g.fillStyle=c;g.beginPath();P.forEach((p,i)=>g[i?'lineTo':'moveTo'](X(p[0]),Y(p[1])));g.fill()};
  for(const w of ['far','near']){const e=r.ears[w],z=w==='near'?14:6;
    ear([[e.back[0]+(w==='near'?4:0),e.back[1]-z],[e.tip[0]-2,e.tip[1]-1],e.tip,[e.tip[0]+3,e.tip[1]-1],e.front,[e.front[0],e.front[1]-z]].map(p=>earPoint(r,p,opt.ear||0,w)),w==='near'?near:far)}
  if(opt.face){const E=r.eye,b=opt.blink||0,x=X(E.center[0]),y=Y(E.center[1]),w=E.size[0]/2*s,h=E.size[1]/2*s;
    g.fillStyle=g.strokeStyle='#5d564c';g.lineWidth=1.2*s;g.beginPath();
    if(b<.96){g.ellipse(x,y+h*.25*b,w,h*(1-b),0,0,7);g.fill()}else{g.ellipse(x,y,w,h*.3,0,.1,Math.PI-.1);g.stroke()}}
  if(!opt.bones)return;
  const T2=tailAt(tailRig,opt.tail||0),marks=[...T2];g.strokeStyle=g.fillStyle='#1f7a5c';g.lineWidth=2.2*s;
  for(const L of [T2,...['far','near'].map(w=>[r.ears[w].back,r.ears[w].tip,r.ears[w].front].map(p=>earPoint(r,p,opt.ear||0,w)))]){
    g.beginPath();L.forEach((p,i)=>g[i?'lineTo':'moveTo'](X(p[0]),Y(p[1])));g.stroke();if(L!==T2)marks.push(...L)}
  for(const p of marks){g.beginPath();g.arc(X(p[0]),Y(p[1]),3*s,0,7);g.fill()}
  for(const id of ['farHind','farFore','nearHind','nearFore']){g.strokeStyle=g.fillStyle=id.startsWith('far')?'#6a4a9c':'#c23f1b';g.lineWidth=2.2*s;
    g.beginPath();legs[id].forEach((p,i)=>g[i?'lineTo':'moveTo'](X(p[0]),Y(p[1])));g.stroke();
    for(const p of legs[id]){g.beginPath();g.arc(X(p[0]),Y(p[1]),4*s,0,7);g.fill()}}
}

const sum=a=>a.reduce((x,y)=>x+y),len=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function check(r){
  const bad=[],near=(a,b,m,e=1e-6)=>{if(Math.abs(a-b)>e)bad.push(`${m}: ${a} ≠ ${b}`)};
  const q=(157.5-(r.ground||0))/157.5;near(sum(r.fore),161*q,'앞다리 합');near(sum(r.hind),178*q,'뒷다리 합');near(r.earTop-r.chin,100,'머리 높이');near(r.earTop,300,'선 키');
  const N=400,step=2*r.reach/r.duty/N;let prev;
  for(let i=0;i<=N;i++){const now=walk(r,i/N);
    for(const id in now){const J=now[id],L=id.endsWith('Fore')?r.fore:r.hind;
      L.forEach((l,j)=>near(len(J[j],J[j+1]),l,`${id} 마디 ${j+1}`));
      if(J[3][1]<r.pawY-1e-6)bad.push(id+' 발이 바닥 아래');
      if(prev&&J[3][1]===r.pawY&&prev[id][3][1]===r.pawY)near(prev[id][3][0]-J[3][0],step,id+' 발 미끄러짐')}
    prev=now}
  for(let i=0;i<=200;i++){const Q=tailAt(r,i/200*r.motion.tail.seconds);near(len(Q[0],r.tail[0]),0,'꼬리 밑동');for(let j=0;j<r.tail.length-1;j++)near(len(Q[j],Q[j+1]),len(r.tail[j],r.tail[j+1]),'꼬리 마디')}
  for(const w of ['near','far'])for(const k of ['back','front'])near(len(earPoint(r,r.ears[w][k],1,w),r.ears[w][k]),0,'귀 밑');
  // 서 있는 자세에서 가까운 다리와 먼 다리가 겹치지 않는 가장 높은 곳
  const J=rest(r),clear={};
  for(const k of ['Fore','Hind']){const A=shape(r,'near'+k,J['near'+k]),B=shape(r,'far'+k,J['far'+k]);
    const w=k==='Fore'?r.foreWidth:r.hindWidth;
    if(Math.abs(J['near'+k][3][0]-J['far'+k][3][0])<=w)bad.push(k+' 발이 겹침');
    const inside=(S,x,y)=>S.some(c=>(x-c[0])**2+(y-c[1])**2<c[2]**2);let y=0;
    out:for(;y<200;y+=.5)for(let x=-280;x<100;x+=.5)if(inside(A,x,y)&&inside(B,x,y))break out;clear[k]=y}
  return {bad,clear,pawGap:{fore:Math.abs(J.nearFore[3][0]-J.farFore[3][0])-r.foreWidth,hind:Math.abs(J.nearHind[3][0]-J.farHind[3][0])-r.hindWidth}};
}
async function build(){
  const sharp=require('sharp'),ref=JSON.parse(fs.readFileSync(path.join(root,'docs/cat-measurements.json'),'utf8')),cats={};
  for(const [k,c] of Object.entries(ref)){const [ox,oy]=c.offsets[1],s=c.side.shoulder,left=Math.max(0,s[0]+ox-240),top=s[1]+oy-270;
    const b=await sharp(path.join(root,c.board)).extract({left,top,width:400,height:470}).png().toBuffer();
    cats[k]={name:c.name,H:c.H,x:s[0]+ox-left,y:430+oy-top,src:'data:image/png;base64,'+b.toString('base64')}}
  fs.writeFileSync(path.join(root,'output/새아이-옆모습틀.html'),page(cats));
}
function page(cats){
  const code=[joint,leg,rest,walk,shape,draw,tailAt,earTurn,earPoint,blinkAt].map(String).join('\n')+`\nconst RADII=${JSON.stringify(RADII)},RIG=${JSON.stringify(rig)},CATS=${JSON.stringify(cats)};`;
  return fs.readFileSync(path.join(__dirname,'cat-rig.html'),'utf8').replace('/*CODE*/',()=>code);
}
module.exports={PHOTO,photo,trimLegs,stride,FOLD,LONG,SHORT,GROUND,low,TOP,page,rig,leg,rest,walk,check,joint,tailAt,earTurn,earPoint,blinkAt};
if(require.main===module){const o=check(rig);console.log(JSON.stringify({...o,joints:rest(rig)},(k,v)=>typeof v==='number'?+v.toFixed(1):v));
  if(o.bad.length)process.exitCode=1;else if(process.argv.includes('--build'))build()}
