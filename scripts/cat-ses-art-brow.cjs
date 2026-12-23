// 쎄쎄 45° 이마: 정면 확정본의 줄무늬를 이마의 같은 자리로 옮긴다. 45° 원화의 털결(잔털)은 그대로 두고 무늬의 진하기만 바꾼다.
const s=require('sharp');const FRONT='output/12-17-검수/쎄쎄-정면앉기-1222/해상도만/원본-1217-e91c0bf4.png';
const ss=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
// [정면 좌표, 45° 원화 좌표]: 두 귀 안쪽 뿌리, 정수리 가운데, 이마 가운데, 콧등 흰 줄 위, 코 위, 두 눈 위, 가까운 귀 아래, 먼 쪽 이마 끝
const P={왼쪽:{off:[0,60],far:-1,pts:[[[501,163],[152,287]],[[585,163],[250,262]],[[543,163],[202,268]],[[546,213],[158,328]],[[594,240],[194,366]],[[548,267],[131,395]],[[548,349],[107,472]],[[466,262],[90,383]],[[624,262],[216,382]],[[614,227],[228,347]],[[706,237],[394,385]],[[440,213],[97,331]]],
  top:[[90,337],[109,313],[131,297],[159,283],[186,273],[214,262],[222,250],[250,250],[258,274],[285,300],[317,324],[400,390]]},
 오른쪽:{off:[170,60],far:1,pts:[[[501,163],[760,318]],[[585,163],[858,337]],[[543,163],[808,322]],[[546,213],[850,376]],[[498,240],[815,409]],[[548,267],[876,433]],[[548,349],[904,507]],[[466,262],[791,422]],[[624,262],[924,423]],[[479,227],[782,392]],[[390,237],[616,422]],[[652,213],[922,377]]],
  top:[[620,420],[685,370],[723,340],[754,326],[762,305],[788,305],[798,317],[810,321],[854,333],[887,354],[925,385]]}};
const line=(L,x)=>{let i=1;while(i<L.length-1&&x>L[i][0])i++;const [a,b]=L[i-1],[c,d]=L[i];return b+(d-b)*Math.max(0,Math.min(1,(x-a)/(c-a)))};
const solve=(A,b)=>{const n=b.length;for(let i=0;i<n;i++){let p=i;for(let r=i;r<n;r++)if(Math.abs(A[r][i])>Math.abs(A[p][i]))p=r;[A[i],A[p]]=[A[p],A[i]];[b[i],b[p]]=[b[p],b[i]];for(let r=0;r<n;r++)if(r!==i){const f=A[r][i]/A[i][i];if(!f)continue;for(let c=i;c<n;c++)A[r][c]-=f*A[i][c];b[r]-=f*b[i]}}return b.map((v,i)=>v/A[i][i])};
const U=(a,b)=>{const r=(a[0]-b[0])**2+(a[1]-b[1])**2;return r?r*Math.log(r):0};
const tps=(src,dst)=>{const n=src.length,w=[0,1].map(k=>{const A=[],b=[];for(let i=0;i<n;i++){A.push([...src.map((p,j)=>U(src[i],p)+(i===j?200:0)),1,...src[i]]);b.push(dst[i][k])}for(let j=0;j<3;j++){A.push([...src.map(p=>[1,p[0],p[1]][j]),0,0,0]);b.push(0)}return solve(A,b)});return p=>w.map(v=>src.reduce((a,q,i)=>a+v[i]*U(p,q),v[n]+v[n+1]*p[0]+v[n+2]*p[1]))};
const rd=async(f,b)=>{let q=s(f).ensureAlpha();if(b)q=s(await q.flatten({background:'#f3b98d'}).png().toBuffer()).blur(b).ensureAlpha();const {data:d,info:{width:W,height:H}}=await q.raw().toBuffer({resolveWithObject:true});return {d,W,H}};
// 무늬 진하기: 밝은 털색 0 ~ 줄무늬 색 1
const axis=(v)=>{v.sort((a,b)=>a[3]-b[3]);const m=(a,b)=>[0,1,2].map(c=>{const q=v.slice(a*v.length|0,b*v.length|0);return q.reduce((s,p)=>s+p[c],0)/q.length});return {dark:m(.03,.13),light:m(.75,.9)}};
const amt=(c,X)=>{let a=0,b=0;for(let i=0;i<3;i++){const e=X.dark[i]-X.light[i];a+=(c[i]-X.light[i])*e;b+=e*e}return Math.max(-.35,Math.min(1.25,a/b))};
(async()=>{const fb=await rd(FRONT,1.1);const get=(q,x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,k=(j*q.W+i)*4;return [0,1,2].map(c=>(q.d[k+c]*(1-f)+q.d[k+4+c]*f)*(1-g)+(q.d[k+q.W*4+c]*(1-f)+q.d[k+q.W*4+4+c]*f)*g)};
const only=process.argv[2];for(const [side,C] of Object.entries(P)){if(only&&only!==side)continue;const base=`output/네아이-쎄쎄-${side}45원화`,a=await rd(base+'-이마전.png'),ab=await rd(base+'-이마전.png',1.4),out=Buffer.from(a.d),T=tps(C.pts.map(p=>[p[1][0]+C.off[0],p[1][1]+C.off[1]]),C.pts.map(p=>p[0]));
 // 정면 좌표에서 이마 범위: 위는 정수리, 아래는 눈썹 위 흰 털까지, 가까운 쪽은 눈썹까지
 const mask=(u,v)=>{const near=-C.far*(u-546),lo=v<160?1:1-ss(236,256,v+Math.max(0,Math.abs(u-546)-40)*.22);return lo*(1-ss(78,108,near))};
 const ys=C.pts.map(p=>p[1][1]+C.off[1]),xs=C.pts.map(p=>p[1][0]+C.off[0]),y0=Math.min(...ys)-14,y1=Math.max(...ys),x0=Math.max(1,Math.min(...xs)-20),x1=Math.min(a.W-2,Math.max(...xs)+20),L=[],F=[],N=[];
 for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=(y*a.W+x)*4;if(a.d[i+3]<8)continue;const [u,v]=T([x,y]);if(v<150||v>270||u<395||u>700)continue;const m=mask(u,v)*ss(1,9,y-C.off[1]-line(C.top,x-C.off[0]));if(m<=0)continue;const f=get(fb,u,Math.max(167,v)),b=[ab.d[i],ab.d[i+1],ab.d[i+2]];N.push([i,m,f,b]);if(m>.9){const l=c=>c[0]*.2+c[1]*.6+c[2]*.2;F.push([...f,l(f)]);L.push([...b,l(b)])}}
 const X=axis(L),Y=axis(F);let n=0;for(const [i,m,f,b] of N){const d=(amt(f,Y)*1.2-.06-amt(b,X))*m;if(Math.abs(d)<.01)continue;n++;for(let c=0;c<3;c++)out[i+c]=Math.max(0,Math.min(255,Math.round(a.d[i+c]+d*(X.dark[c]-X.light[c]))))}
 await s(out,{raw:{width:a.W,height:a.H,channels:4}}).png().toFile(base+'.png');console.log(side,'바꾼 점',n,'밝은 털',X.light.map(Math.round).join(),'줄무늬',X.dark.map(Math.round).join())}})()
