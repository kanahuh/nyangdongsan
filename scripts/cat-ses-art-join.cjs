const s=require('sharp'),LEFT=process.argv[3]==='왼쪽',FL=f=>s(f).flop(LEFT).ensureAlpha().raw().toBuffer({resolveWithObject:true});   // 왼쪽은 뒤집어 같은 계산을 하고 저장할 때 되돌린다
const ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
const rd=f=>s(f).ensureAlpha().raw().toBuffer({resolveWithObject:true});
(async()=>{
const O=await rd('output/네아이-쎄쎄-원화.png'),T=await FL(LEFT?'output/네아이-쎄쎄-왼쪽꼬리-1.png':'output/네아이-쎄쎄-새꼬리-1.png'),N=await FL(LEFT?'output/네아이-쎄쎄-왼쪽몸.png':'output/네아이-쎄쎄-새몸.png');
const w=(d,i)=>ss(.2,.36,(d[i]-d[i+2])/Math.max(1,d[i]))*ss(14,30,d[i+1]-d[i+2]);
// 1) 꼬리 색: 지금 꼬리와 같은 분포로
const cdf=(I,x0,y0,x1,y1)=>[0,1,2].map(c=>{const v=[];for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=(y*I.info.width+x)*4;if(I.data[i+3]>250&&w(I.data,i)>.5)v.push(I.data[i+c])}return v.sort((a,b)=>a-b)});
const A=cdf(T,266,29,760,900),B=cdf(O,37,13,260,400),t=Buffer.from(T.data),TW=1254;
const L=[0,1,2].map(c=>{const q=[];for(let k=0;k<=40;k++){const p=.01+.98*k/40;q.push([A[c][Math.floor(p*(A[c].length-1))],B[c][Math.floor(p*(B[c].length-1))]])}return Array.from({length:256},(_,v)=>{if(v<=q[0][0])return v+q[0][1]-q[0][0];if(v>=q[40][0])return v+q[40][1]-q[40][0];let j=0;while(q[j+1][0]<v)j++;const[a,b]=q[j],[e,f]=q[j+1];return b+(f-b)*(v-a)/Math.max(1,e-a)})});
for(let i=0;i<t.length;i+=4){const k=t[i+3]?w(T.data,i):0;if(k)for(let c=0;c<3;c++)t[i+c]=Math.max(0,Math.min(255,Math.round(T.data[i+c]+(L[c][T.data[i+c]]-T.data[i+c])*k)))}
if(LEFT){const src=Buffer.from(t);   // 꼬리 원본에서 여섯째 고리를 결 방향으로 옆 바탕 털을 접어 덮는다
  const [p,q,h,m]=[[534,902],[567,940],100,15],dx=q[0]-p[0],dy=q[1]-p[1],n=Math.hypot(dx,dy),ux=dx/n,uy=dy/n;
  for(let y=0;y<TW;y++)for(let x=0;x<TW;x++){const u=(x-p[0])*ux+(y-p[1])*uy;if(u<-m||u>h+m||Math.abs((x-p[0])*-uy+(y-p[1])*ux)>200)continue;const i=(y*TW+x)*4;if(!t[i+3])continue;const k=ss(-m,0,u)*(1-ss(h,h+m,u)),v=u+m+(u+m)*.6,X=Math.round(x-ux*v),Y=Math.round(y-uy*v),j=(Y*TW+X)*4;if(src[j+3]<200)continue;for(let e=0;e<3;e++)t[i+e]=Math.round(src[i+e]*(1-k)+src[j+e]*k)}}
// 2) 배율·각도·자리: 지금 꼬리(1.0564배)와 윤곽이 가장 많이 겹치는 값. 모양은 바꾸지 않는다
const K=1198/1134,oa=(x,y)=>{x=Math.round(x/K);y=Math.round((y-20)/K+80);return x>=0&&y>=0&&x<330&&y<400&&O.data[(y*1254+x)*4+3]>128&&!(x>215&&y>300)};
const ta=(x,y)=>{x=Math.round(x);y=Math.round(y);return x>=0&&y>=0&&x<TW&&y<TW&&t[(y*TW+x)*4+3]>128};
const score=(k,r,ox,oy,st)=>{let u=0,n=0;const c=Math.cos(r),z=Math.sin(r);for(let y=-60;y<355;y+=st)for(let x=20;x<360;x+=st){const X=(x-ox)/k,Y=(y-oy)/k,p=ta(X*c+Y*z+600,-X*z+Y*c+600),q=oa(x,y);if(p||q)u++;if(p&&q)n++}return n/u};
let b=[.48,0,180,240];let v=score(...b,6);for(const [dk,dr,dp,st] of [[.02,.06,12,6],[.01,.03,6,5],[.005,.012,3,4],[.002,.005,1,3]])for(let g=1,it=0;g&&it<40;it++){g=0;for(const [i,e] of [[0,dk],[1,dr],[2,dp],[3,dp]])for(const q of [e,-e]){const m=[...b];m[i]+=q;const nv=score(...m,st);if(nv>v+1e-5){v=nv;b=m;g=1}}v=score(...b,st)}
const left=(I,y)=>{let x=0;while(I.data[(y*1254+x)*4+3]<=128)x++;return x};
// 3) 엉덩이 자리: 아래 이음점(지금 원화 y550)의 뒤 윤곽 차이만큼 옮긴다
const yo=[560,600],dx=yo.map(y=>left(N,Math.round((y-80)*K+20))-left(O,y)*K).reduce((a,c)=>a+c)/2;
console.log('겹침',v.toFixed(3),'배율',b[0].toFixed(3),'각도',(b[1]*57.3).toFixed(1),'옮김',dx.toFixed(1),'뒤윤곽',left(N,520),left(N,560));
b[2]+=16;b[3]+=46;
// 4) 캔버스를 왼쪽·위로 넓힌다(몸 픽셀은 그대로)
const PX=Math.max(0,Math.ceil(60-dx)),PY=90,W=1254+PX,H=1254+PY,out=Buffer.alloc(W*H*4);
for(let y=0;y<1254;y++)N.data.copy(out,((y+PY)*W+PX)*4,y*1254*4,(y+1)*1254*4);
// 꼬리는 원본에서 한 번만 뽑는다(면적 평균 3x3)
const c=Math.cos(b[1]),z=Math.sin(b[1]),tail=Buffer.alloc(W*H*4);
for(let y=0;y<H;y++)for(let x=0;x<W;x++){let r=[0,0,0,0];for(const j of [-.33,0,.33])for(const i of [-.33,0,.33]){const X=(x+i-PX-dx-b[2])/b[0],Y=(y+j-PY-b[3])/b[0],u=X*c+Y*z+600,q=-X*z+Y*c+600;const x0=Math.floor(u),y0=Math.floor(q);if(x0<0||y0<0||x0>=TW-1||y0>=TW-1)continue;for(const [m,n,g] of [[0,0,(1-u+x0)*(1-q+y0)],[1,0,(u-x0)*(1-q+y0)],[0,1,(1-u+x0)*(q-y0)],[1,1,(u-x0)*(q-y0)]]){const p=((y0+n)*TW+x0+m)*4,a=t[p+3]/255*g;r[0]+=t[p]*a;r[1]+=t[p+1]*a;r[2]+=t[p+2]*a;r[3]+=a}}
 const p=(y*W+x)*4;if(r[3]>0){for(let e=0;e<3;e++)tail[p+e]=Math.round(r[e]/r[3]);tail[p+3]=Math.round(r[3]/9*255)}}
// 5) 합치기: 꼬리를 몸 위에 두고 엉덩이 안쪽으로 들어가며 서서히 사라지게 한다
const body=Buffer.from(out),dist=new Float32Array(W*H);{const INF=1e6;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;dist[i]=body[i*4+3]>128?Math.min(x?dist[i-1]+1:0,y?dist[i-W]+1:0,x&&y?dist[i-W-1]+1.4:0,y&&x<W-1?dist[i-W+1]+1.4:0):0}for(let y=H-1;y>=0;y--)for(let x=W-1;x>=0;x--){const i=y*W+x;if(dist[i])dist[i]=Math.min(dist[i],x<W-1?dist[i+1]+1:0,y<H-1?dist[i+W]+1:0,x<W-1&&y<H-1?dist[i+W+1]+1.4:0,x&&y<H-1?dist[i+W-1]+1.4:0)}}
for(let i=0;i<W*H;i++){const p=i*4,ta=tail[p+3]/255*(1-ss(4,46,dist[i])),ba=body[p+3]/255;if(!ta)continue;const oa=ta+ba*(1-ta);for(let e=0;e<3;e++)out[p+e]=Math.round((tail[p+e]*ta+body[p+e]*ba*(1-ta))/oa);out[p+3]=Math.round(oa*255)}
// 6) 꼬리와 몸이 만나는 두 오목한 곳을 둥글게 채운다(반지름 26). 색은 둘레 털에서 번져 온다
{const R=26,on=new Uint8Array(W*H);for(let i=0;i<W*H;i++)on[i]=out[i*4+3]>128;const X0=PX-70,X1=PX+300,Y0=PY+300,Y1=PY+620,D=[];for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++)if(i*i+j*j<=R*R)D.push(j*W+i);
const free=new Uint8Array(W*H);for(let y=Y0-R;y<Y1+R;y++)for(let x=Math.max(R,X0-R);x<X1+R;x++){const i=y*W+x;let ok=1;for(const e of D)if(on[i+e]){ok=0;break}free[i]=ok}
let todo=[];for(let y=Y0;y<Y1;y++)for(let x=Math.max(2*R,X0);x<X1;x++){const i=y*W+x;if(on[i])continue;let f=0;for(const e of D)if(free[i+e]){f=1;break}if(!f)todo.push(i)}
const fill=new Set(todo);console.log('둥글게 채운 픽셀',todo.length);const done=new Uint8Array(W*H);for(let i=0;i<W*H;i++)done[i]=out[i*4+3]>235;
while(todo.length){const next=[],now=[];for(const i of todo){let c=[0,0,0],n=0;for(let j=-3;j<=3;j++)for(let k=-3;k<=3;k++){const q=i+j*W+k;if(done[q]){n++;for(let e=0;e<3;e++)c[e]+=out[q*4+e]}}if(n>8)now.push([i,c.map(v=>v/n)]);else next.push(i)}if(!now.length)break;for(const [i,c] of now){for(let e=0;e<3;e++)out[i*4+e]=Math.round(c[e]);out[i*4+3]=255;done[i]=1}todo=next}
// 옛 가장자리의 반투명 점도 메우고, 새 가장자리는 부드럽게
for(const i of fill)for(let j=-3;j<=3;j++)for(let k=-3;k<=3;k++){const q=i+j*W+k;if(on[q]&&out[q*4+3]<255)out[q*4+3]=255}
const al=new Map();for(const i of fill){let m=0,n=0;for(let j=-2;j<=2;j++)for(let k=-2;k<=2;k++){const q=i+j*W+k;n++;m+=(on[q]||fill.has(q))?1:0}al.set(i,Math.round(255*ss(.35,.95,m/n)))}for(const [i,v] of al)out[i*4+3]=v}
const raw={raw:{width:W,height:H,channels:4}};await s(out,raw).flop(LEFT).png().toFile(LEFT?'output/네아이-쎄쎄-왼쪽원화.png':'output/네아이-쎄쎄-새원화.png');await s(tail,raw).png().toFile(S+'/tailonly.png');
let same=0,df=0;for(let i=0;i<W*H;i++)if(dist[i]>46){for(let e=0;e<4;e++)if(out[i*4+e]!==body[i*4+e]){df++;break}}
console.log('완성',W,H,'PX',PX,'이음 구역 밖 몸 픽셀 차이',df);
const bg='#8fb8dc';const a1=await s(out,raw).flatten({background:bg}).resize({height:1000}).png().toBuffer({resolveWithObject:true}),a2=await s(out,raw).flatten({background:bg}).extract({left:0,top:PY+230,width:430,height:430}).resize(1000).png().toBuffer();
const r=await s('output/네아이-쎄쎄-원화.png').flatten({background:bg}).extract({left:20,top:270,width:407,height:407}).resize(1000).png().toBuffer();
await s({create:{width:a1.info.width+2020,height:1000,channels:3,background:'#f33'}}).composite([{input:a1.data,left:0,top:0},{input:a2,left:a1.info.width+10,top:0},{input:r,left:a1.info.width+1020,top:0}]).png().toFile(S+'/join.png')})();
const S=process.argv[2];
