// 쎄쎄 스크래쳐(22번): node scripts/cat-ses-scratch.cjs 오른쪽|왼쪽 [저장.html] → output/네아이-쎄쎄-스크래쳐-<방향>.html
// 확정 45° 서기 → 눈을 감은 순간 가슴 낮춘 원화로 → 길게 두 번, 짧게 네 번 긁기 → 쉬며 눈을 감은 순간 서기로(docs/04_prd.md #pose-scratch, #pose-change)
// 박자와 팔을 옮기는 방법은 새 아이 스크래쳐(cat-scratch-page.cjs)와 같다. 눈·꼬리·귀는 확정된 쎄쎄 45° 걷기 화면의 자료를 쓴다
// 좌표는 확정 서기 원화(1194×1596)의 px. 단위(u)는 머리 94칸 기준 K px, x는 X0에서 오른쪽, y는 바닥에서 위
const fs=require('fs'),path=require('path'),sharp=require('sharp'),A=require('./cat-four-act.cjs'),{inSurf}=require('./cat-scratch-page.cjs');
const root=path.join(__dirname,'..'),O=f=>path.join(root,'output',f),side=process.argv[2]||'오른쪽',LEFT=side==='왼쪽',GY=1494;
// 방향마다 다른 자리: X0 가까운 어깨 근처, off 낮춘 원화의 왼쪽 위, drop 머리가 내려간 px, near·far 어깨·손목·앞발(u), feet 서기의 네 발 x 범위
const C=LEFT?{K:443/94,X0:861,off:[60,84],drop:300,near:[[-23,121],[51,30],[68,9]],far:[[18,114],[92,40],[109,20]],feet:[[790,940],[950,1095],[250,435],[495,645]],long:175,back:[[425,845],[675,915]]}
 :{K:431/94,X0:806,off:[60,88],drop:268,near:[[-23,121],[48,30],[66,9]],far:[[18,114],[92,40],[108,20]],feet:[[735,890],[915,1060],[215,380],[430,575]],long:170,back:[[370,790],[620,860]]};   // long: 몸을 낮출 때 앞으로 늘어나는 px, back: 늘이는 x 범위(등·배, 다리 높이)
const {K,X0}=C,L0=X0+C.long,SCALE=4.06/K,CAT=[LEFT?796:808,1396],BOARD_AT=[-16,958];   // SCALE: 스크래쳐 그림이 커지지 않는 새 아이 화면의 배율
const PULL={near:11,far:9.5};   // 앞발을 당기는 거리의 절반(u). 더 당기면 팔꿈치가 두껍게 접힌다
// 가슴을 낮추면 머리·가슴·앞다리가 앞으로 나간다(12-24 가나 님 “몸이 더 늘어나야”). 얼굴과 네 다리는 픽셀 그대로 두고 엉덩이~어깨 사이의 등과 배만 고르게 늘인다
const soft=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t<.15?t*t/.3/.85:t>.85?1-(1-t)**2/.3/.85:(t-.075)/.85},sm=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
function lengthen({d,w,h}){const n=C.long,W=w+n,o=Buffer.alloc(W*h*4),[A,B]=C.back;for(let y=0;y<h;y++){const k=sm(960,1200,y+C.off[1]),a=A[0]+(B[0]-A[0])*k-C.off[0],b=A[1]+(B[1]-A[1])*k-C.off[0],f=x=>x+n*soft(a,b,x);let x=0;
  for(let X=0;X<W;X++){while(x<w-1&&f(x+1)<=X)x++;const t=x+Math.max(0,Math.min(1,(X-f(x))/(f(x+1)-f(x)))),i=Math.min(w-2,Math.floor(t)),u=t-i,p=(y*w+i)*4,q=(y*W+X)*4;if(t>w-1.01)continue;const a0=d[p+3]*(1-u),a1=d[p+7]*u,al=a0+a1;if(al)for(let c=0;c<3;c++)o[q+c]=Math.round((d[p+c]*a0+d[p+4+c]*a1)/al);o[q+3]=Math.round(al)}}return {d:o,w:W,h}}
(async()=>{const bad=[],raw=async(f,flop)=>{const q=sharp(f).ensureAlpha();const {data:d,info:{width:w,height:h}}=await (flop?q.flop():q).raw().toBuffer({resolveWithObject:true});return {d,w,h}},un=u=>Buffer.from(u.split(',')[1],'base64');
  const stand=await raw(O(`네아이-쎄쎄-${side}45원화.png`),LEFT),low=lengthen(await raw(O(`네아이-쎄쎄-${side}45낮춤-원화.png`),LEFT)),walk=fs.readFileSync(O(`네아이-쎄쎄-${side}45걷기.html`),'utf8'),[,f0,i0]=walk.match(/const FIT=(\{.*?\}),IMG=(\{.*?\});/s),FIT=JSON.parse(f0),IM=JSON.parse(i0);
  const uri=async q=>'data:image/webp;base64,'+(await sharp(q.d,{raw:{width:q.w,height:q.h,channels:4}}).webp({lossless:true,exact:true}).toBuffer()).toString('base64'),X=x=>L0+x*K,Y=y=>GY-y*K;
  // 눈: 확정 걷기의 뜬 눈·감은 털을 두 그림의 같은 얼굴 자리에 쓴다. 뜬 눈은 원화 픽셀 그대로다
  const eyes=[];for(const [i,e] of [FIT.eye,FIT.eye2].entries()){const o=await raw(un(IM['open'+(i?2:'')])),l=await raw(un(IM['lid'+(i?2:'')])),E={...e,w:o.w,h:o.h};for(const [k,q,dx,dy] of [['stand',stand,0,0],['low',low,C.long-C.off[0],C.drop-C.off[1]]]){const open=Buffer.alloc(o.d.length),lid=Buffer.alloc(o.d.length);let worst=0;
      for(let y=0;y<o.h;y++)for(let x=0;x<o.w;x++){const a=(y*o.w+x)*4,b=((y+e.box[1]+dy)*q.w+x+e.box[0]+dx)*4,use=[0,1,2].some(c=>o.d[a+c]!==l.d[a+c]);for(let c=0;c<4;c++){open[a+c]=q.d[b+c];lid[a+c]=use&&c<3?l.d[a+c]:q.d[b+c];if(use&&c<3&&o.d[a+3]>200)worst=Math.max(worst,Math.abs(q.d[b+c]-o.d[a+c]))}}
      if(worst>12)bad.push(`${k} 눈 ${i} 얼굴이 걷기 화면과 다름 ${worst}`);E[k]={at:[e.box[0]+dx,e.box[1]+dy],open:await uri({d:open,w:o.w,h:o.h}),lid:await uri({d:lid,w:o.w,h:o.h})}}eyes.push(E)}
  // 두 앞다리 사이 빈틈의 가운데. 다리를 떼지 않고 이 선을 경계로 따로 움직인다
  const cells=q=>{const G=10,nx=Math.ceil(q.w/G),ny=Math.ceil(q.h/G);let o='';for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){let on=0;for(let y=Math.max(0,j*G-2);y<Math.min(q.h,j*G+G+2)&&!on;y++)for(let x=Math.max(0,i*G-2);x<Math.min(q.w,i*G+G+2);x++)if(q.d[(y*q.w+x)*4+3]){on=1;break}o+=on}return o.replace(/0+|1+/g,m=>m.length+(m[0]==='1'?'a':'b'))};
  const {d,w:W,h:H}=low,al=(x,y)=>d[(y*W+x)*4+3],mids=[];let crotch=0;for(let y=GY+20-C.off[1];y>Y(125)-C.off[1];y--){const run=[];let on=false;for(let x=Math.round(X(-18)-C.off[0]);x<W;x++){const v=al(x,y)>40;if(v&&!on)run.push([x,x]);if(v)run.at(-1)[1]=x;on=v}const big=run.filter(q=>q[1]-q[0]>24);if(big.length>1)mids.push([y,(big[0][1]+big[1][0])/2,big[1][0]-big[0][1]]);else if(mids.length>60){crotch=y;break}}
  {const q=[mids.pop()];while(mids.length){const m=mids.pop(),z=q.at(-1);if(m[0]!==z[0]+1||Math.abs(m[1]-z[1])>14)break;q.push(m)}mids.push(...q.reverse())}const span=mids[0][0];mids.splice(0,0);
  const line=mids.slice(-q0(mids)),gapMin=Math.min(...line.map(m=>m[2]));function q0(M){let n=1;while(n<M.length&&M.at(-n-1)[0]===M.at(-n)[0]+1&&Math.abs(M.at(-n-1)[1]-M.at(-n)[1])<=14)n++;return n}
  if(!crotch)bad.push('두 앞다리 사이를 찾지 못함');if(gapMin<3)bad.push('앞발 사이가 좁음 '+gapMin);
  const lineX=new Float32Array(H),top=line.at(-1),bot=line[0],b=line[Math.max(0,line.length-60)];for(const [y,x] of line)lineX[y]=x;for(let y=bot[0]+1;y<H;y++)lineX[y]=bot[1]+(y-bot[0])*.4;for(let y=0;y<top[0];y++)lineX[y]=top[1]+(y-top[0])*(top[1]-b[1])/(top[0]-b[0])*.6;
  const near={d:Buffer.from(d),w:W,h:H},fore={d:Buffer.alloc(d.length),w:W,h:H},ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
  for(let y=crotch-60;y<H;y++)for(let x=Math.round(X(-15)-C.off[0]);x<W;x++){const i=(y*W+x)*4;if(x<=lineX[y]||!d[i+3])continue;d.copy(fore.d,i,i,i+4);const k=ss(crotch-24,crotch-4,y)*(y>=crotch?1:ss(0,6,x-lineX[y]));near.d[i+3]=Math.round(d[i+3]*(1-k))}
  // 네 발이 골판지 면을 딛는지(docs/04_prd.md #scratch-surface). 앞발은 당긴 자리까지
  const px=x=>(x-X0)*SCALE+CAT[0],py=y=>CAT[1]+(y-GY)*SCALE,foot=(q,ox,oy,[a,b],slide)=>{const p=[];for(let x=a;x<b;x+=6){let y=Math.min(q.h-1,GY+30-oy);while(y>0&&q.d[(y*q.w+x-ox)*4+3]<128)y--;p.push([x,y+oy])}const z=Math.max(...p.map(v=>v[1])),on=p.filter(v=>z-v[1]<4*K);let m=1e9;for(const v of on)for(const s of slide?[K,-(2*slide-1)*K]:[0])m=Math.min(m,inSurf(px(v[0]+s)-BOARD_AT[0],py(v[1])-BOARD_AT[1]));if(m<22)bad.push(`발 ${a} 골판지 면 여유 ${Math.round(m)}`);return {x:(on[0][0]+on.at(-1)[0])/2,y:z,여유:Math.round(m)}};
  const fp=[C.near,C.far].map(q=>[Math.round(X(q[2][0])-70),Math.round(X(q[2][0])+75)]),soles={stand:C.feet.map(q=>foot(stand,0,0,q)),low:[foot(near,...C.off,fp[0],PULL.near),foot(fore,...C.off,fp[1],PULL.far),...C.feet.slice(2).map(q=>foot(low,...C.off,q))]};
  const D={long:C.long,side,W:FIT.W,H:FIT.H,K,X0,GY,SCALE,CAT,BOARD_AT,off:C.off,drop:C.drop,near:C.near,far:C.far,PULL,crotch:crotch+C.off[1],gap:line.filter((m,i)=>i%6===0||i===line.length-1).map(m=>[m[0]+C.off[1],Math.round(m[1]+C.off[0])]),soles,eyes,tail:FIT.tail,sway:FIT.w.sway,zt:FIT.w.tail,ze:FIT.w.ear,ear:FIT.ear,lowSize:[W,H],cells:{stand:cells(stand),near:cells(near),fore:cells(fore)},mask:require('./cat-ses-low.cjs').MASK.map(([x,y])=>[x+C.long,y+C.drop])};
  const IMG={stand:await uri(stand),near:await uri(near),fore:await uri(fore)},board='data:image/webp;base64,'+(await sharp(path.join(root,'docs/assets/gifts/scratcher-oval.png')).webp({quality:90,alphaQuality:100}).toBuffer()).toString('base64');
  const eye0=walk.indexOf('function drawEye('),drawEye=walk.slice(eye0,walk.indexOf('\nfunction check(',eye0)),css=A.open('곤지','오른쪽45앉기').match(/<style>(.*?)<\/style>/s)[1],title=`쎄쎄 스크래쳐 · ${side}`;
  const out=process.argv[3]||O(`네아이-쎄쎄-스크래쳐-${side}.html`);fs.writeFileSync(out,page({title,css,D,IMG,board,drawEye}));
  console.log(JSON.stringify({bad,갈라진곳:crotch+C.off[1],빈틈:[line.length,gapMin],발여유:[soles.stand,soles.low].map(q=>q.map(v=>[Math.round(v.x),v.y,v.여유].join('/')))}));if(bad.length)process.exitCode=1})().catch(e=>{console.error(e);process.exitCode=1});
const page=({title,css,D,IMG,board,drawEye})=>`<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title>
<style>${css}main{max-width:max(300px,min(900px,calc((100vh - 170px)*${(1720/1715).toFixed(4)})))}.embed main{padding:0;max-width:none!important}.embed h1,.embed nav{display:none}.embed #stage{border-radius:0}</style>
<main><h1>${title}</h1><div id="stage"><canvas id="cv"></canvas></div>
${A.NAV}</main>
<script>
const D=${JSON.stringify(D)},IMG=${JSON.stringify(IMG)},BOARD=${JSON.stringify(board)},FLIP=D.side==='왼쪽';
const {W,H,K,X0,GY,PULL}=D,$=i=>document.getElementById(i),CW=1720,CH=1715,TOTAL=5.4,PI2=Math.PI*2;
const sat=x=>Math.max(0,Math.min(1,x)),ss=(a,b,x)=>{x=sat((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t,dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
${drawEye}
document.documentElement.style.setProperty('--r',CW/CH);
// 박자(초): 서 있다가 0.38에 눈을 감은 채 자세를 낮춘다. 0.8초씩 두 번, 0.36초씩 네 번 긁고, 쉬다가 4.45에 눈을 감은 채 일어선다
const DOWN=.38,UP=4.45,LONG=[.8,.8],FAST=[2.4,.36],REST=3.84,low=t=>t>=DOWN&&t<UP;
const blink=t=>Math.max(ss(.2,.34,t)*(1-ss(.44,.6,t)),ss(4.24,4.4,t)*(1-ss(4.52,4.7,t)));
const turn=t=>t<LONG[0]?0:t<FAST[0]?(t-LONG[0])/LONG[1]:t<REST?2+(t-FAST[0])/FAST[1]:6,amp=t=>ss(.72,1.1,t)*(1-.24*ss(2.3,2.55,t))*(1-ss(3.6,4,t));
// 앞발: 원화가 가장 뻗은 자리다. 당길 때는 판에 붙어 가슴 쪽으로, 돌아갈 때는 살짝 들려 원화 자리로
const paw=(g,t)=>{const u=turn(t)+(g==='far'?.5:0),f=u-Math.floor(u),a=amp(t),w=f<.54?f/.54*.5:.5+(f-.54)/.46*.5,c=Math.cos(w*PI2),up=w>.5?Math.sin((w-.5)*PI2)**2:0;return {x:((c-1)*PULL[g]+1)*a,y:((1-c)*1.1+up*5)*a,up:up*a,r:up*.1*a,back:(.5-.5*c)*a}};
const armAt=(g,x,y)=>{const [s,w,p]=D[g],vx=p[0]-s[0],vy=p[1]-s[1],L=Math.hypot(vx,vy),a=((x-s[0])*vx+(y-s[1])*vy)/L/L,e=sat(a),b=Math.hypot(x-s[0]-vx*e,y-s[1]-vy*e),o=mix(1,1-ss(20,56,b),ss(52,92,y))*ss(mix(-50,-88,ss(48,66,y)),mix(-24,-14,ss(48,66,y)),x);return [o*(1-ss(118,140,y))*e**1.35,Math.sin(Math.PI*e)**1.6*o,1-ss(p[1]+8,p[1]+34,y)]};
const armMove=(g,q)=>{const [s,w,p]=D[g],vx=p[0]-s[0],vy=p[1]-s[1],L=Math.hypot(vx,vy),M=Math.hypot(vx+q.x,vy+q.y),h=M<L?Math.min(.105*L,Math.sqrt((L/M-1)*3/8)*M):0;return {x:q.x,y:q.y,bx:vy/L*h,by:-vx/L*h,c:Math.cos(-q.r)-1,n:Math.sin(-q.r),w}};
const GP=D.gap,gapX=y=>{if(y>=GP[0][0])return GP[0][1];const z=GP.at(-1);if(y<=z[0]){const q=GP[Math.max(0,GP.length-12)];return z[1]+(y-z[0])*(z[1]-q[1])/(z[0]-q[0])*.6}for(let i=1;i<GP.length;i++)if(y>=GP[i][0]){const a=GP[i-1],b=GP[i];return a[1]+(b[1]-a[1])*(a[0]-y)/(a[0]-b[0])}};
const farSide=(X,Y,far)=>mix(ss(-85,85,X-gapX(Y)),far?1:0,ss(D.crotch,D.crotch+80,Y));
const segD=(P,x,y,close)=>{let b=[1e9];for(let i=0;i<P.length-(close?0:1);i++){const a=P[i],c=P[(i+1)%P.length],l=(c[0]-a[0])**2+(c[1]-a[1])**2,t=sat(((x-a[0])*(c[0]-a[0])+(y-a[1])*(c[1]-a[1]))/l),px=a[0]+t*(c[0]-a[0]),py=a[1]+t*(c[1]-a[1]),d=Math.hypot(x-px,y-py);if(d<b[0])b=[d,i,t,x-px,y-py]}return b};
const inside=(x,y,P)=>{let h=false;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])h=!h}return h};
// 꼬리: 확정 걷기와 같다. 밑동은 고정, 끝으로 갈수록 크고 늦게 휜다. 5.4초에 두 번 살랑여 처음과 끝이 이어진다
const TP=D.tail,TL=(()=>{const L=[0];for(let i=1;i<TP.length;i++)L.push(L[i-1]+dist(TP[i-1],TP[i]));return L.map(v=>v/L.at(-1))})();
const tailAt=t=>{const o=[[...TP[0]]];for(let i=0;i<TP.length-1;i++){const h=TL[i+1],a=D.sway*h*Math.sin(t*2*PI2/TOTAL-1.3*h),c=Math.cos(a),q=Math.sin(a),x=TP[i+1][0]-TP[i][0],y=TP[i+1][1]-TP[i][1];o.push([o[i][0]+x*c-y*q,o[i][1]+x*q+y*c])}return o};
function mesh(kind){const st=kind==='stand',[tw,th]=st?[W,H]:D.lowSize,[ox,oy]=st?[0,0]:D.off,G=10,nx=Math.ceil(tw/G),ny=Math.ceil(th/G),all=[],v=[],ix=[],id=new Map,on=D.cells[kind].replace(/([0-9]+)([ab])/g,(m,n,c)=>(c==='a'?'1':'0').repeat(+n)),use=a=>{let i=id.get(a);if(i==null){i=v.length;id.set(a,i);v.push(all[a])}return i};
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const u=Math.min(tw,i*G),w=Math.min(th,j*G),X=u+ox,Y=w+oy,x=(X-X0-(st?0:D.long))/K,y=(GY-Y)/K,o={X,Y,x,y,u:u/tw,w:w/th};
    if(X<D.zt[0]&&Y<D.zt[1]){const b=segD(TP,X,Y),q=(1-ss(D.zt[2],D.zt[3],b[0]))*(1-ss(D.zt[4],D.zt[1],Y));if(q>0)o.tail=[q,...b.slice(1)]}
    if(st&&Y<D.ze[0]&&X>D.ze[1]&&X<D.ear.to)o.ear=1-ss(D.ear.from,D.ear.to,X);
    if(!st){if(x>-90&&y<142){o.side=farSide(X,Y,kind==='fore');o.arm={near:armAt('near',x,y),far:armAt('far',x,y)}}o.body=ss(-88,-22,x)*ss(-50,-8,x+y*.4)*ss(10,70,y);o.head=inside(X,Y,D.mask)?1:(1-ss(0,34*K,segD(D.mask,X,Y,true)[0]))*ss(67,105,y)}
    all.push(o)}
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){if(on[j*nx+i]!=='1')continue;const [a,b,c,d]=[j*(nx+1)+i,j*(nx+1)+i+1,(j+1)*(nx+1)+i,(j+1)*(nx+1)+i+1].map(use);ix.push(a,b,c,b,d,c)}
  return {v,ix:new Uint16Array(ix),pos:new Float32Array(v.length*2),uv:new Float32Array(v.flatMap(o=>[o.u,o.w]))}}
const M={stand:mesh('stand'),near:mesh('near'),fore:mesh('fore')},ang=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0]),wrap=d=>Math.atan2(Math.sin(d),Math.cos(d));
function place(m,s){const T=tailAt(s.t),q=[];for(let i=0;i<T.length-1;i++)q.push(wrap(ang(T[i],T[i+1])-ang(TP[i],TP[i+1])));const node=[0,...q.slice(1).map((a,i)=>(a+q[i])/2),q.at(-1)],e=D.ear,eo=[(e.back[0]+e.front[0])/2,(e.back[1]+e.front[1])/2];
  m.v.forEach((o,k)=>{let X=o.X,Y=o.Y;
    if(o.ear&&s.ear){const h=Math.max(0,Math.min(1.1,(eo[1]-o.Y)/(eo[1]-e.tip[1]))),a=-.2*s.ear*h*h,u=o.X-eo[0],v=o.Y-eo[1];X+=(eo[0]+u*Math.cos(a)-v*Math.sin(a)-o.X)*o.ear;Y+=(eo[1]+u*Math.sin(a)+v*Math.cos(a)-o.Y)*o.ear}
    if(s.arms&&o.body!=null){let x=s.chest[0]*o.body,y=s.chest[1]*o.body;
      if(o.head){const c=Math.cos(s.nod[2]),n=Math.sin(s.nod[2]),u=o.x-2,v=o.y-132;x+=(u*c-v*n-u+s.nod[0])*o.head;y+=(u*n+v*c-v+s.nod[1])*o.head}
      if(o.arm)for(const g in s.arms){const k=g==='far'?o.side:1-o.side;if(!k)continue;const [w,b,f]=o.arm[g],q=s.arms[g],u=o.x-q.w[0],v=o.y-q.w[1];x+=k*(q.x*w+q.bx*b+f*w*(u*q.c-v*q.n));y+=k*(q.y*w+q.by*b+f*w*(u*q.n+v*q.c))}
      X+=x*K;Y-=y*K}
    if(o.tail){const [w,i,t,dx,dy]=o.tail,a=mix(node[i],node[i+1],t),c=Math.cos(a),n=Math.sin(a);X+=(mix(T[i][0],T[i+1][0],t)+dx*c-dy*n-o.X)*w;Y+=(mix(T[i][1],T[i+1][1],t)+dx*n+dy*c-o.Y)*w}
    m.pos[2*k]=X;m.pos[2*k+1]=Y})}
const PX=x=>(x-X0)*D.SCALE+D.CAT[0],PY=y=>D.CAT[1]+(y-GY)*D.SCALE;
const cv=$('cv'),gc=document.createElement('canvas');cv.width=gc.width=CW;cv.height=gc.height=CH;const pen=cv.getContext('2d'),gl=gc.getContext('webgl',{premultipliedAlpha:true,antialias:true,preserveDrawingBuffer:true});
const sh=(t,c)=>{const s=gl.createShader(t);gl.shaderSource(s,c);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s},pr=gl.createProgram();
gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 p,q;varying vec2 v;uniform vec4 m;void main(){v=q;vec2 c=(p*m.x+m.yz)/vec2('+CW+'.,'+CH+'.)*2.-1.;gl_Position=vec4(c.x,-c.y,0,1);}'));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,'precision highp float;varying vec2 v;uniform sampler2D a;void main(){gl_FragColor=texture2D(a,v);}'));
gl.linkProgram(pr);gl.useProgram(pr);gl.uniform4f(gl.getUniformLocation(pr,'m'),D.SCALE,D.CAT[0]-X0*D.SCALE,D.CAT[1]-GY*D.SCALE,0);const vb=gl.createBuffer();
gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
for(const k in M){M[k].ub=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,M[k].ub);gl.bufferData(gl.ARRAY_BUFFER,M[k].uv,gl.STATIC_DRAW);M[k].ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,M[k].ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,M[k].ix,gl.STATIC_DRAW)}
const image=async s=>{const i=new Image;i.src=s;await i.decode();return i},tex={},load=async k=>{const i=await image(IMG[k]),t=tex[k]=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i);for(const [a,b] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,b)};
const lidNow={stand:0,low:0};
function eyes(k,b){if(lidNow[k]===b)return;lidNow[k]=b;gl.bindTexture(gl.TEXTURE_2D,tex[k==='low'?'near':'stand']);for(const e of D.eyes){const q=e[k];drawEye(e,q.o,q.l,b,e.out);gl.texSubImage2D(gl.TEXTURE_2D,0,...q.at,e.w,e.h,gl.RGBA,gl.UNSIGNED_BYTE,e.out)}}
function layer(k,s){const m=M[k];place(m,s);gl.bindTexture(gl.TEXTURE_2D,tex[k]);for(const [n,u,d] of [['q',m.ub],['p',vb,m.pos]]){const l=gl.getAttribLocation(pr,n);gl.bindBuffer(gl.ARRAY_BUFFER,u);if(d)gl.bufferData(gl.ARRAY_BUFFER,d,gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0)}gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.ib);gl.drawElements(gl.TRIANGLES,m.ix.length,gl.UNSIGNED_SHORT,0)}
function shade(x,y,w,h,k){pen.save();pen.translate(PX(x),PY(y));pen.scale(w,h);const g=pen.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'rgba(74,44,22,'+k+')');g.addColorStop(.45,'rgba(74,44,22,'+k*.62+')');g.addColorStop(1,'rgba(74,44,22,0)');pen.fillStyle=g;pen.beginPath();pen.arc(0,0,1,0,7);pen.fill();pen.restore()}
let board;const drawBoard=()=>{const [x,y]=D.BOARD_AT;if(!FLIP)return pen.drawImage(board,x,y);pen.save();pen.setTransform(1,0,0,1,0,0);pen.drawImage(board,CW-x-board.width,y);pen.restore()};   // 판은 뒤집지 않는다
const show=t=>{pen.setTransform(FLIP?-1:1,0,0,1,FLIP?CW:0,0);t=((t%TOTAL)+TOTAL)%TOTAL;const b=blink(t),s={t,ear:t>4.75&&t<5.09?Math.sin(Math.PI*(t-4.75)/.34)**2:0};
  pen.clearRect(0,0,CW,CH);drawBoard();gl.viewport(0,0,CW,CH);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
  if(!low(t)){for(const p of D.soles.stand)shade(p.x,p.y-3,92,21,.62);shade(X0-45*K,GY-26,410,52,.22);eyes('stand',b);layer('stand',s)}
  else{const fast=ss(2.2,2.6,t)*(1-ss(3.6,4,t)),n=paw('near',t),f=paw('far',t),ln=paw('near',t-.05),lf=paw('far',t-.05),a=amp(t),pull=ln.back-lf.back,both=n.back+f.back,rest=ss(3.8,4,t),br=Math.sin(PI2*(t-3.9)/1.6)*.5*rest*(1-ss(4.3,4.45,t)),into=1-ss(DOWN,.78,t),off=ss(4.22,UP,t);
    s.chest=[-both*2.6-into*3-off*3,-both*1.6+into*5+off*5+br];s.nod=[-(ln.back+lf.back)*.6-pull*1.1,-Math.abs(pull)*.9+rest*1.5*(1-off),-pull*.02+fast*Math.sin(turn(t)*PI2*2)*.006*a];s.arms={near:armMove('near',n),far:armMove('far',f)};
    shade(X0+D.long/2-20*K,GY-26,470,52,.22);D.soles.low.forEach((p,i)=>{const q=[n,f][i]||{x:0,up:0};shade(p.x+q.x*K,p.y-3,92,21,.62*(1-.6*q.up))});eyes('low',b);layer('fore',s);layer('near',s)}
  pen.drawImage(gc,0,0)};
${A.CLOCK}
(async()=>{board=await image(BOARD);for(const k in IMG)await load(k);for(const e of D.eyes){e.out=new Uint8Array(e.w*e.h*4);for(const k of ['stand','low'])for(const [a,z] of [['open','o'],['lid','l']]){const c=document.createElement('canvas');c.width=e.w;c.height=e.h;const g=c.getContext('2d');g.drawImage(await image(e[k][a]),0,0);e[k][z]=g.getImageData(0,0,e.w,e.h).data}}
  window.shot=h=>show(typeof h==='number'?h:+(new URLSearchParams(h).get('t')||0));document.title='ready';if(location.hash.includes('t=')){shot(location.hash.slice(1));return}document.title=${JSON.stringify(title)};requestAnimationFrame(t=>{last=t;frame(t)})})();
</script></html>`;
