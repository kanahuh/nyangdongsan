// 새 아이 원화를 재고(판정) 공통 틀에 묶는다: node scripts/cat-walk.cjs 이름 → output/새아이-이름-걷기.html
const fs=require('fs'),path=require('path'),sharp=require('sharp'),R=require('./cat-rig.cjs'),{rig,rest}=R;
const root=path.join(__dirname,'..'),K=4,[gx,gy,gw]=rig.guide,W=Math.round(gw*K/4),H=Math.round(rig.guide[3]*K/4);
const RATIO=[.3264,.3385];   // 네 아이 옆모습의 머리/키 최소와 최대
const load=(f,resize)=>{let s=sharp(f).ensureAlpha();if(resize)s=s.resize(W,H,{fit:'fill'});return s.raw().toBuffer({resolveWithObject:true}).then(({data,info})=>({d:data,w:info.width,h:info.height,a:(x,y)=>x>=0&&y>=0&&x<info.width&&y<info.height&&data[(y*info.width+x)*4+3]>128,l:(x,y)=>{const i=(y*info.width+x)*4;return (data[i]*3+data[i+1]*6+data[i+2])/10}}))};
const median=a=>[...a].sort((x,y)=>x-y)[a.length>>1];
// 장모종은 발목 뒤로 털이 나와 한도가 넓다. 90° 옆발(docs/verify.md#profile-paw-check): 발이 발목 뒤로 불룩하지 않고 앞으로만 나온다. 정면 발은 앞뒤가 비슷하게 나와 걸린다
function pawSide(m,long=R.LONG){const runs=y=>{const r=[];let s=-1;for(let x=0;x<=m.w;x++){const v=x<m.w&&m.a(x,y);if(v&&s<0)s=x;if(!v&&s>=0){if(x-s>m.w*.03)r.push([s,x-1]);s=-1}}return r};
  let sole=m.h-1;while(sole>0&&!runs(sole).length)sole--;const out=runs(Math.round(sole-m.h*.092)).slice(0,2).map(([l,r])=>{let L=l,Q=r;for(let y=Math.round(sole-m.h*.045);y<sole-6;y++)for(const [a,b] of runs(y))if(a<r&&b>l){L=Math.min(L,a);Q=Math.max(Q,b)}return [(l-L)/(r-l),(Q-r)/(r-l)].map(v=>+v.toFixed(2))});
  return {out,ok:out.length===2&&out.every(([b,f])=>f>=.2&&(long?b<=.22&&f-b>=.04:b<=.12&&f-b>=.2))}}
async function measure(f){   // 생성본을 늘리거나 줄이지 않은 채로 잰다
  const m=await load(f),bad=[],k=m.w/W,ox=(rig.origin[0]-gx)/4*K*k,at=x=>Math.round(ox+x*K*k);
  let ear=0,nose=0,sole=0;const x0=at(0);
  for(ear=0;ear<m.h;ear++){let n=0;for(let x=x0;x<m.w;x++)n+=m.a(x,ear);if(n>=3)break}
  for(let y=ear;y<m.h*.35;y++)for(let x=m.w-1;x>nose;x--)if(m.a(x,y)){nose=x;break}
  for(let y=m.h-1;y>0&&!sole;y--){let n=0;for(let x=0;x<m.w;x++)n+=m.a(x,y);if(n>=20)sole=y+1}
  // 턱: 코끝에서 안쪽으로 들어온 평평한 아래 윤곽
  let front;const under=x=>{let y=ear+Math.round(60*K*k);while(m.a(x,y))y++;return y};let chin=median(Array.from({length:Math.round(10*K*k)},(_,i)=>under(nose-Math.round(17*K*k)-i)));
  // 페르시안은 볼털이 턱 밑을 메워 아래 윤곽으로는 턱을 찾을 수 없다. 확정된 앙고라와 귀 끝을 맞춰 이마~턱 앞선을 겹쳐 잰다(12-23)
  if(/페르시안/.test(process.argv[2]||'')){const o=await load(path.join(root,'output/새아이-터키시앙고라-몸.png')),edge=(m,y)=>{let x=m.w-1;while(x>0&&!m.a(x,y))x--;return x/m.w*W},top=m=>{for(let y=0;;y++){let n=0;for(let x=Math.round(m.w*.6);x<m.w;x++)n+=m.a(x,y);if(n>=3)return y}};
    const t=top(o),z=o.w/W;const E=[];for(let y=116;y<=386;y+=6)E.push(edge(m,Math.round(ear+y*k))-edge(o,Math.round(t+y*z)));const shift=median(E);let sum=0,most=0,n=0;for(const v of E){const e=Math.abs(v-shift);sum+=e;most=Math.max(most,e);n++}   // 얼굴 전체가 옮겨진 거리와 모양 차이를 따로 본다
    front={평균:+(sum/n).toFixed(1),최대:Math.round(most),옮겨짐:+shift.toFixed(1)};if(Math.abs(shift)>8)bad.push(`얼굴이 ${front.옮겨짐}px 옮겨짐`);if(sum/n>6||most>16)bad.push(`얼굴 앞선이 앙고라와 평균 ${front.평균}px, 최대 ${front.최대}px 다름`);else chin=ear+Math.round(400*k)}
  const head=chin-ear,height=sole-ear+Math.round(R.GROUND*K*k),ratio=head/height,J=rest(rig),least=4*(R.TOP-200),off=(R.TOP-200)/R.TOP-1/3;   // off: 귀가 접힌 만큼 줄어든 머리 비율
  if(head<least)bad.push(`머리 ${head}px < ${least}px`);if(ratio<RATIO[0]+off||ratio>RATIO[1]+off)bad.push(`머리/키 ${ratio.toFixed(4)}가 네 아이 범위 밖`);
  const runs=y=>{const r=[];let s=-1;for(let x=0;x<=m.w;x++){const q=x<m.w&&m.a(x,y);if(q&&s<0)s=x;if(!q&&s>=0){if(x-s>12)r.push([s,x]);s=-1}}return r};
  for(const y of R.LONG?[64,50,25]:R.SHORT?[36,27,16]:[80,50,25]){const r=runs(Math.round(sole-y*K*k));if(r.length!==2){bad.push(`높이 ${y}에서 다리가 ${r.length}개`);break}}   // 장모종은 배 털이 82까지 내려온다
  const paws=runs(Math.round(sole-9*K*k));if(paws.length===2)['nearHind','nearFore'].forEach((id,i)=>{const c=(paws[i][0]+paws[i][1])/2,e=(c-at(J[id][3][0]))/K/k-5;if(Math.abs(e)>6)bad.push(`${id} 발 자리 ${e.toFixed(1)}`)});
  bad.push(...await require('./cat-photo.cjs').edge(f));const side=pawSide(m);if(!side.ok)bad.push('옆발이 앞을 향하지 않음 '+JSON.stringify(side.out));
  return {bad,size:{canvas:[m.w,m.h],ear,chin,sole,head,height,ratio:+ratio.toFixed(4),...front?{앞선차이:front}:{}}};
}
function tailLine(m,X,Y,start=rig.tail,K=4){   // 틀의 꼬리에서 시작해 실제 꼬리의 한가운데로 옮긴다
  let P=start.map(p=>[X(p[0]),Y(p[1])]);const at=(P,n)=>{const L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));return Array.from({length:n},(_,k)=>{const s=L.at(-1)*k/(n-1);let i=1;while(i<P.length-1&&L[i]<s)i++;const t=(s-L[i-1])/(L[i]-L[i-1]);return [P[i-1][0]+(P[i][0]-P[i-1][0])*t,P[i-1][1]+(P[i][1]-P[i-1][1])*t]})};
  const R=Math.round(rig.tailWidth*K*.9);
  for(let round=0;round<8;round++){const Q=at(P,25);
    P=Q.map((p,i)=>{if(i<4)return p;const a=Q[i-1],b=Q[Math.min(24,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[-(b[1]-a[1])/l,(b[0]-a[0])/l],on=s=>m.a(Math.round(p[0]+n[0]*s),Math.round(p[1]+n[1]*s));
      let s0=null;for(let s=0;s<=R&&s0===null;s++)s0=on(s)?s:on(-s)?-s:null;if(s0===null)return p;let u=s0,v=s0;while(on(u+1)&&u-s0<2*R)u++;while(on(v-1)&&s0-v<2*R)v--;const c=u-v>1.8*R?0:(u+v)/2;return [p[0]+n[0]*c,p[1]+n[1]*c]});
    P=P.map((p,i)=>i<2||i>22?p:[(P[i-1][0]+2*p[0]+P[i+1][0])/4,(P[i-1][1]+2*p[1]+P[i+1][1])/4]);
    const a=P.at(-3),b=P.at(-1),l=Math.hypot(b[0]-a[0],b[1]-a[1]),d=[(b[0]-a[0])/l,(b[1]-a[1])/l];let e=-R;while(e<3*R&&m.a(Math.round(b[0]+d[0]*e),Math.round(b[1]+d[1]*e)))e++;e-=R*.55;P[P.length-1]=[b[0]+d[0]*e,b[1]+d[1]*e]}
  return at(P,9);
}
function eyeFit(o,c,X,Y,center=rig.eye.center,tall=1.15){   // 노랑·초록·파랑 색상이 모인 덩어리로 눈 자리를 찾는다. 갈색·주황 털은 색상이 38도 아래라 걸리지 않는다
  const [ex,ey]=center,x0=Math.round(X(ex-15)),x1=Math.round(X(ex+13)),y0=Math.round(Y(ey+15)),y1=Math.round(Y(ey-14)),w=x1-x0,h=y1-y0;
  const blur=(m,x,y,r)=>{let s=0,n=0;for(let j=-r;j<=r;j+=2)for(let i=-r;i<=r;i+=2){s+=m.l(x+i,y+j);n++}return s/n};
  const iris=(m,x,y)=>{const k=(y*m.w+x)*4,[r,g,b]=[m.d[k],m.d[k+1],m.d[k+2]];const M=Math.max(r,g,b),d=M-Math.min(r,g,b);if(m.d[k+3]<200||M<56)return false;if(d<.2*M){if(soft){const u=60*(M===r?(g-b)/d:M===g?2+(b-r)/d:4+(r-g)/d);return M>90&&M<232&&d>=.07*M&&u>=50&&u<=200}return pale&&M>80&&d>=.07*M&&b>r+6&&b>=g}
    const hue=60*(M===r?(g-b)/d:M===g?2+(b-r)/d:4+(r-g)/d);return hue>=38&&hue<=250||amber&&hue>=22&&hue<38&&d>=.4*M||gold&&hue>=33&&hue<38&&d>=.48*M&&M>120};let amber=false,pale=false,gold=false,soft=false;
  const blob=m=>{const seen=new Uint8Array(w*h),is=i=>iris(m,x0+i%w,y0+(i/w|0));let best=[];for(let s=0;s<w*h;s++){if(seen[s]||!is(s))continue;const st=[s],g=[];seen[s]=1;while(st.length){const i=st.pop(),x=i%w;g.push(i);for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++){const n=i+dy*w+dx;if(x+dx>=0&&x+dx<w&&n>=0&&n<w*h&&!seen[n]&&is(n)){seen[n]=1;st.push(n)}}}if(g.length>best.length)best=g}return best};
  let best=blob(o);
  // 호박색 눈: 주황까지 넓혔을 때 눈이 훨씬 온전해지고, 둘레 털에는 주황이 거의 없을 때만 넓힌 범위를 쓴다
  amber=true;{let warm=0,rim=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(x<w*.1||y<h*.1||y>h*.9){rim++;warm+=iris(o,x0+x,y0+y)}const wide=blob(o);if(warm<=rim*.03&&wide.length>best.length*1.4&&(o===c||blob(c).length<=wide.length*.03))best=wide;else amber=false}   // 감은 그림에도 같은 색이 있으면 눈이 아니라 갈색 털이다
  // 금빛 눈에 베이지 줄무늬인 폴드와 붉은 갈색 털인 아비시니안만: 털의 주황(31도 아래)은 빼고 진한 금색(33도부터)으로 다시 찾는다
  if(R.FOLD||process.argv[2]==='아비시니안'){amber=false;gold=true;best=blob(o)}
  const blue=best.filter(i=>{const k=((y0+(i/w|0))*o.w+x0+i%w)*4;return o.d[k+2]>o.d[k]+6&&o.d[k+2]>=o.d[k+1]}).length;
  if(best.length<200||blue>best.length*.6){pale=true;best=blob(o)}   // 샴처럼 옅은 파란 눈
  if(R.PHOTO){soft=true;const g=blob(o);if(g.length>best.length*1.2)best=g;else soft=false}   // 사진 아이: 옅은 회녹색 눈(12-28)
  const left=blob(c).length;if(best.length<200)throw Error('홍채를 찾지 못했습니다');
  const range=(a)=>{a.sort((p,q)=>p-q);return [a[Math.floor(a.length*.004)],a[Math.ceil(a.length*.996)-1]]},[t,b]=range(best.map(i=>i/w|0));let [l,r]=range(best.map(i=>i%w));
  r=Math.max(r,l+(b-t)*.76);   // 동공이 앞쪽 눈꼬리에 붙어 홍채가 끊긴 만큼
  const top=Math.min(t,b-(r-l)*tall);   // 윗부분이 눈꺼풀 그늘에 묻힌 만큼
  const eye=[x0+(l+r)/2,y0+(top+b)/2,(r-l)/2+6,(b-top)/2+6];
  // 아비시니안 옆모습: 호박색 눈의 위쪽이 털과 같은 주황이라 눈이 작게 잡힌다. 원화에서 잰 눈 테두리(12-23)를 쓴다
  if(process.argv[2]==='아비시니안'&&Math.hypot(eye[0]-1193,eye[1]-257)<4)eye.splice(0,4,1198,244,29,37);
  if(process.argv[2]==='아비시니안'&&Math.hypot(eye[0]-949,eye[1]-512)<4)eye.splice(0,4,947,502,27,40);   // 오른쪽 45° 먼 눈
  // 감은 선: 눈 너비 안에서 세로로 가장 어두운 자리를 포물선으로 잇는다
  let pts=[];for(let x=Math.round(eye[0]-eye[2]*.9);x<=eye[0]+eye[2]*.9;x+=2){let m=[1e9,0];for(let y=Math.round(eye[1]-eye[3]*.5);y<=eye[1]+eye[3]*1.05;y++){const v=blur(c,x,y,2)-(blur(c,x,y-12,2)+blur(c,x,y+12,2))/2;if(v<m[0])m=[v,y]}pts.push([(x-eye[0])/eye[2],m[1]])}
  const fit=P=>{const A=[[0,0,0,0],[0,0,0,0],[0,0,0,0]];for(const [x,y] of P){const v=[1,x,x*x];for(let i=0;i<3;i++){for(let j=0;j<3;j++)A[i][j]+=v[i]*v[j];A[i][3]+=v[i]*y}}for(let i=0;i<3;i++){for(let j=0;j<3;j++)if(j!==i){const f=A[j][i]/A[i][i];for(let k=0;k<4;k++)A[j][k]-=f*A[i][k]}}return A.map((r,i)=>r[3]/r[i])};
  let q2=fit(pts);for(let i=0;i<4;i++){const e=pts.map(([x,y])=>Math.abs(y-q2[0]-q2[1]*x-q2[2]*x*x)),t=Math.max(3,median(e)*2);const keep=pts.filter((_,i)=>e[i]<=t);if(keep.length>8)q2=fit(keep)}
  // 삼색 오른쪽 45° 먼 눈: 눈 바로 아래 검정·흰색 경계가 감은 선보다 진해 잘못 잡힌다. 원화에서 잰 선(12-23)을 쓴다
  if(process.argv[2]==='삼색'&&Math.hypot(eye[0]-925,eye[1]-481)<3&&c!==o)q2=[489.3,-8.5,8.8];
  // 랙돌 오른쪽 45° 먼 눈: 이마 흰 줄의 경계가 감은 선보다 진해 잘못 잡힌다. 원화에서 잰 눈과 선(12-23)을 쓴다
  if(process.argv[2]==='랙돌'&&Math.hypot(eye[0]-937,eye[1]-484)<4&&c!==o){eye.splice(0,4,937,482,24,32);q2=[492.5,-8,4]}
  return {eye:eye.map(Math.round),line:q2.map(v=>+v.toFixed(2)),iris:best.length,irisLeft:left};
}
function bellyPath(m,X,at=-90,up=[300,260],back=24){   // 두 다리 사이의 배 윤곽을 다리 밑으로 조금 늘린다
  const mid=Math.round(X(at)),bottom=x=>{let y=Math.round(H*.45);while(m.a(x,y))y++;return y},y0=bottom(mid),P=[[mid,y0]];
  // 털이 풍성한 페르시안과 다리가 짧은 먼치킨은 배에서 뒷다리로 완만하게 이어져, 배 끝에서 다시 내려가면 다리로 보고 멈춘다(12-23)
  const turn=/페르시안|먼치킨/.test(process.argv[2]||'')?8:1e9;
  for(const d of [-1,1])for(let x=mid,y=y0,high=y0;;){x+=4*d;const n=bottom(x);if(Math.abs(n-y)>5||Math.abs(x-mid)>400||n>high+turn)break;y=n;high=Math.min(high,n);d<0?P.unshift([x,y]):P.push([x,y])}
  const a=P[0],b=P.at(-1),end=(p,q,dx)=>{const s=Math.max(-.6,Math.min(.6,(q[1]-p[1])/(q[0]-p[0])));return [p[0]+dx,p[1]+s*dx]};
  const L=end(a,P[Math.min(12,P.length-1)],-back),Q=end(b,P[Math.max(0,P.length-13)],-30);
  return {line:[a,b],   // 서 있을 때 앞다리는 가장 앞, 뒷다리는 가장 뒤라 조금만 넣어도 비지 않는다
    svg:`M${L[0]} ${L[1]-up[0]}L${L}L${P.filter(p=>p[0]>L[0]&&p[0]<Q[0]).map(p=>[p[0],p[1]+(p===a||p===b?0:6)].join(' ')).join('L')}L${Q}L${Q[0]} ${Q[1]-up[1]}Z`};
}
// 허벅지 앞에서 그물이 접히는 띠만 비운다. 그 자리에는 움직이지 않는 배 그림이 보여 접힌 털이 생기지 않는다.
// 다리를 디디면 배 위로 올라오는 허벅지 앞 가장자리는 안쪽 털색으로 이어 테두리 빛이 선으로 남지 않게 한다
function openFold(near,belly,X0,Y0,hip){
  const J=R.rest(rig).nearHind.map(p=>[X0+p[0]*K,Y0-p[1]*K]),ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},u=K/4,src=Buffer.from(near);
  const far=(x,y)=>{let d=1e9;for(let i=0;i<3;i++){const [p,q]=[J[i],J[i+1]],l=(q[0]-p[0])**2+(q[1]-p[1])**2,t=Math.max(0,Math.min(1,((x-p[0])*(q[0]-p[0])+(y-p[1])*(q[1]-p[1]))/l));d=Math.min(d,Math.hypot(x-p[0]-t*(q[0]-p[0]),y-p[1]-t*(q[1]-p[1])))}return d};
  const [hx,hy]=hip.map(Math.round),edge=y=>{let e=hx+30*u;while(e>hx-200*u&&src[(y*W+e)*4+3]<128)e--;return e},E=Math.min(108*u,far(edge(hy+Math.round(22*u)),hy+22*u));
  // 다리가 온통 흰 아이(삼색·젖소)는 허벅지 무늬색이 흰 털로 번져 갈고리처럼 보이므로 무늬 경계에서는 잇지 않는다. 줄무늬 아이에게 쓰면 접힌 자리가 거칠어진다
  let white=0,all=0;for(let t=.1;t<.95;t+=.02)for(let d=-20;d<=20;d+=4){const k=(Math.round(J[1][1]+(J[2][1]-J[1][1])*t)*W+Math.round(J[1][0]+(J[2][0]-J[1][0])*t+d*u))*4;if(src[k+3]>250){all++;if(Math.min(src[k],src[k+1],src[k+2])>165)white++}}
  const pale=white>all*.5;
  for(let y=hy-Math.round(110*u);y<hy+120*u;y++){let e;if(y>hy+8*u)e=edge(y);else{e=hx+60*u;while(e>hx-200*u&&far(e,y)>E)e--}
    for(let x=Math.round(e-34*u);x<=e+6*u;x++){let w=ss(e-34*u,e-14*u,x)*(y>hy?1-ss(70*u,120*u,y-hy):1-ss(20*u,110*u,hy-y));const k=(y*W+x)*4,q=k-Math.round(30*u)*4,p=x<e-8*u?k:k-Math.round(12*u)*4;
      if(pale)w*=1-ss(70,150,[0,1,2].reduce((n,j)=>n+Math.abs(src[p+j]-src[q+j]),0));for(let j=0;j<3;j++)near[k+j]=Math.round(src[k+j]*(1-w)+src[q+j]*w)}}
  for(let x=0;x<W;x++){let top=0;while(top<H&&belly[(top*W+x)*4+3]<250)top++;
    for(let y=top;y<H;y++){const k=(y*W+x)*4,b=belly[k+3]/255;if(!b)break;const d=far(x,y),soft=(12+.35*Math.max(0,hy-y)/u)*u;
      near[k+3]=Math.round(near[k+3]*(1-b*ss(E-soft,E+3*u,d)*(1-ss(156*u,176*u,d))*ss(top,top+70*u,y)))}}
  for(let y=hy-Math.round(20*u);y<hy+22*u;y++)for(let x=hx-Math.round(60*u);x<=hx+12*u;x++){const k=(y*W+x)*4;near[k+3]=Math.round(near[k+3]*(1-ss(E-7*u,E+3*u,far(x,y))*(1-ss(12*u,22*u,y-hy))))}   // 허벅지와 배 사이 모서리의 둥근 털
  return +(E/u).toFixed(1)}
async function build(name){
  const at=k=>path.join(root,`output/새아이-${name}-${k}.png`),size=await measure(at('몸')),m=await load(at('몸'),true),c=await load(at('눈감음'),true),f=await load(at('먼다리'),true);
  const sx=H/size.size.canvas[1],X0=(rig.origin[0]-gx)/4*K,Y0=size.size.sole*sx+K+R.GROUND*K,X=x=>X0+x*K,Y=y=>Y0-y*K;
  const farSole=(()=>{for(let y=H-1;;y--){let n=0;for(let x=0;x<W;x++)n+=f.a(x,y);if(n>=20)return y+1}})();
  const e=eyeFit(m,c,X,Y);{const s=pawSide(f);if(!s.ok)size.bad.push('먼 옆발이 앞을 향하지 않음 '+JSON.stringify(s.out))}if(e.irisLeft>e.iris*.03)size.bad.push('감은 눈에 홍채가 남음');
  if(R.PHOTO){R.photo(true);for(const z of [m,c,f])R.trimLegs(z.d,W,H,K,size.size.sole*sx)}
  const cat={W,H,K,X0,Y0,farDrop:Math.round(size.size.sole*sx-farSole),eye:e.eye,line:e.line,tail:tailLine(m,X,Y).map(p=>[(p[0]-X0)/K,(Y0-p[1])/K]),name};
  const png=b=>sharp(b.d,{raw:{width:W,height:H,channels:4}}).png().toBuffer(),near=await png(m),B=bellyPath(m,X,-90,[300,260],84);
  const under=await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><path d="${B.svg}"/></svg>`)).blur(1.5).png().toBuffer(),belly=await sharp(near).composite([{input:under,blend:'dest-in'},{input:Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs><linearGradient id="g" gradientUnits="userSpaceOnUse" x1="${B.line[0][0]-82}" x2="${B.line[0][0]-34}" y1="0" y2="0"><stop offset="0" stop-opacity="0"/><stop offset="1"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#g)"/></svg>`),blend:'dest-in'}]).png().toBuffer();
  {const n=Buffer.from(m.d);size.fold=openFold(n,await sharp(belly).ensureAlpha().raw().toBuffer(),X0,Y0,B.line[0]);var open=await png({d:n})}
  const url=async b=>'data:image/webp;base64,'+(await sharp(b).webp({lossless:true}).toBuffer()).toString('base64'),[n,cl,fa,be]=await Promise.all([open,await png(c),await png(f),belly].map(url));
  const code=['joint','leg','rest',...(R.PHOTO?['stride']:[]),'walk','tailAt','earTurn','earPoint','blinkAt'].map(k=>String(R[k])).join('\n')+`\nconst RIG=${JSON.stringify(rig)},FIT=${JSON.stringify(cat)},IMG=${JSON.stringify({near:n,closed:cl,far:fa,belly:be})};`;
  const page=fs.readFileSync(path.join(__dirname,'cat-walk.html'),'utf8').replace('/*CODE*/',()=>code);
  fs.writeFileSync(path.join(root,`output/새아이-${name}-걷기.html`),page);
  // 왼쪽 90도: 좌우 무늬가 같은 아이만 뒤집어 쓴다. 다른 아이는 왼쪽 원화를 따로 그린다. 디딘 발이 이어지도록 반 박자 어긋나게 시작한다
  if(process.argv.includes('--mirror'))fs.writeFileSync(path.join(root,`output/새아이-${name}-걷기-왼쪽.html`),page.replaceAll('새 아이 걷기','새 아이 왼쪽 걷기').replace('</style>','#stage{transform:scaleX(-1)}</style>').replace('let time=0,phase=0,','let time=0,phase=.5,'));
  return {...size,eye:e,farDrop:cat.farDrop,belly:B.line,tail:cat.tail.map(p=>p.map(Math.round))};
}
module.exports={pawSide,measure,build,K,tailLine,eyeFit,bellyPath};
if(require.main===module)build(process.argv[2]).then(o=>{console.log(JSON.stringify(o));if(o.bad.length)process.exitCode=1});
