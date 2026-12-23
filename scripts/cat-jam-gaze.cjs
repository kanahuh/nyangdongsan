// 잼잼 시선: 눈 안에서 동공과 빛만 옮긴다. 동공이 비킨 자리는 둘레 홍채색으로 채운다. 눈 밖 픽셀은 그대로다.
// node scripts/cat-jam-gaze.cjs 입력.png 결과.png '[[왼눈가로,세로],[오른눈가로,세로]]'  (홍채 반지름을 1로 본 목표 동공 자리. 비우면 재기만 한다) [동공 높이 상한]
const sharp=require('sharp');
async function gaze(file,out,goal,tall=.81){const {data:o,info:{width:W,height:H}}=await sharp(file).ensureAlpha().raw().toBuffer({resolveWithObject:true}),r=Buffer.from(o),log=[];
  const green=i=>o[i+3]>200&&o[i+1]>70&&o[i+1]-o[i+2]>20&&o[i+1]>=o[i]-14,seen=new Uint8Array(W*H),L=[];
  for(let i=0;i<W*H;i++)if(!seen[i]&&green(i*4)){const q=[i];seen[i]=1;const c={n:0,x0:W,x1:0,y0:H,y1:0};for(let h=0;h<q.length;h++){const p=q[h],x=p%W,y=p/W|0;c.n++;c.x0=Math.min(c.x0,x);c.x1=Math.max(c.x1,x);c.y0=Math.min(c.y0,y);c.y1=Math.max(c.y1,y);for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b,k=Y*W+X;if(X>=0&&Y>=0&&X<W&&Y<H&&!seen[k]&&green(k*4)){seen[k]=1;q.push(k)}}}L.push(c)}
  const eyes=L.sort((a,b)=>b.n-a.n).slice(0,2).sort((a,b)=>a.x0-b.x0);
  eyes.forEach((e,n)=>{const cx=(e.x0+e.x1)/2,cy=(e.y0+e.y1)/2,rx=(e.x1-e.x0)/2,ry=(e.y1-e.y0)/2;let a=W,b=0,t=H,u=0;
    // 가운데에서 이어진 어두운 덩어리 전체가 동공이다. 위쪽 끝까지 재야 옮길 때 찌그러지지 않는다
    const dark=(x,y)=>{const i=(y*W+x)*4;return ((x-cx)/rx/.84)**2+((y-cy)/ry/(y<cy?1.22:.97))**2<1&&.3*o[i]+.59*o[i+1]+.11*o[i+2]<62},q=[[Math.round(cx),Math.round(cy)]],on=new Set();
    while(q.length){const [x,y]=q.pop(),k=y*W+x;if(on.has(k)||!dark(x,y))continue;on.add(k);a=Math.min(a,x);b=Math.max(b,x);t=Math.min(t,y);u=Math.max(u,y);q.push([x+1,y],[x-1,y],[x,y+1],[x,y-1])}
    // 동공은 타원이다. 눈꺼풀 그늘과 붙는 위쪽은 빼고 아래 줄들의 폭으로 타원을 맞춘다
    const row={};for(const k of on){const x=k%W,y=k/W|0;(row[y]=row[y]||[W,0])[0]=Math.min(row[y][0],x);row[y][1]=Math.max(row[y][1],x)}
    const px=(a+b)/2,pw=(b-a)/2+.5,ys=Object.keys(row).map(Number).filter(y=>y>cy-.35*ry);let S0=[0,0,0,0,0],T0=[0,0,0];for(const y of ys){const v=y-cy,z=((row[y][1]-row[y][0]+1)/2)**2;for(let n=0;n<5;n++)S0[n]+=v**n;for(let n=0;n<3;n++)T0[n]+=z*v**n}
    const det=m=>m[0][0]*(m[1][1]*m[2][2]-m[1][2]*m[2][1])-m[0][1]*(m[1][0]*m[2][2]-m[1][2]*m[2][0])+m[0][2]*(m[1][0]*m[2][1]-m[1][1]*m[2][0]),A0=[0,1,2].map(i=>[0,1,2].map(j=>S0[i+j])),dd=det(A0),[q0,q1,q2]=[0,1,2].map(j=>det(A0.map((r,i)=>r.map((v,n)=>n===j?T0[i]:v)))/dd);
    const ph=Math.min(tall*ry,Math.sqrt((q0-q1*q1/4/q2)/-q2)),py=u+.5-ph;t=py-ph;log.push(`눈${n+1} 동공 자리 ${((px-cx)/rx).toFixed(2)}, ${((py-cy)/ry).toFixed(2)} 크기 ${((b-a)/2/rx).toFixed(2)}×${((u-t)/2/ry).toFixed(2)}`);if(!goal)return;
    const nx=cx+goal[n][0]*rx,ny=cy+goal[n][1]*ry;
    // 동공 모양: 맞춘 타원을 2px 넓혀 가장자리의 섞인 색까지 함께 옮긴다
    const x0=e.x0-14,y0=e.y0-14,w=e.x1-e.x0+29,h=e.y1-e.y0+29,M=new Float32Array(w*h),D=new Float32Array(w*h);
    for(let k=0;k<w*h;k++){const vx=(x0+k%w-px)/pw,vy=(y0+(k/w|0)-py)/ph,q=Math.hypot(vx,vy)||1e-6;D[k]=(q-1)*q/Math.hypot(vx/pw,vy/ph)}
    // 옛 동공 자리는 둘레 홍채색을 번지게 해 채운다
    const C=[0,1,2].map(()=>new Float32Array(w*h)),hole=new Uint8Array(w*h);for(let k=0;k<w*h;k++){const q=((y0+(k/w|0))*W+x0+k%w)*4;hole[k]=D[k]<=3.2?1:0;for(let c=0;c<3;c++)C[c][k]=o[q+c]}
    const G=[0,1,2].map(c=>{let s=0,n=0;for(let k=0;k<w*h;k++)if(D[k]>3.2&&D[k]<5){s+=C[c][k];n++}return s/n});for(let k=0;k<w*h;k++)if(hole[k])for(let c=0;c<3;c++)C[c][k]=G[c];
    for(let z=0;z<900;z++)for(let k=w;k<w*h-w;k++)if(hole[k])for(let c=0;c<3;c++)C[c][k]+=1.8*((C[c][k-1]+C[c][k+1]+C[c][k-w]+C[c][k+w])/4-C[c][k]);
    const dx=nx-px,dy=ny-py,cu=([A,B,F,E],v)=>B+.5*v*(F-A+v*(2*A-5*B+4*F-E+v*(3*(B-F)+E-A)));
    for(let k=0;k<w*h;k++){const x=k%w,y=k/w|0,sx=x-dx,sy=y-dy,i=Math.floor(sx),j=Math.floor(sy),f=sx-i,g=sy-j,q=((y0+y)*W+x0+x)*4;if(i<1||j<1||i>w-3||j>h-3)continue;
      const d=(D[j*w+i]*(1-f)+D[j*w+i+1]*f)*(1-g)+(D[(j+1)*w+i]*(1-f)+D[(j+1)*w+i+1]*f)*g,m=Math.max(0,Math.min(1,(2.4-d)/1.4)),old=Math.max(0,Math.min(1,(3.2-D[k])/1));if(!m&&!old)continue;
      for(let c=0;c<3;c++){const at=(a,b)=>o[((y0+b)*W+x0+a)*4+c],p=cu([-1,0,1,2].map(b=>cu([-1,0,1,2].map(a=>at(i+a,j+b)),f)),g),iris=o[q+c]+(C[c][k]-o[q+c])*old;r[q+c]=Math.max(0,Math.min(255,Math.round(iris+(p-iris)*m)))}}
    log.push(`옮김 ${(nx-px).toFixed(1)}, ${(ny-py).toFixed(1)}px`)});
  if(goal)await sharp(r,{raw:{width:W,height:H,channels:4}}).png().toFile(out);return log}
module.exports=gaze;if(require.main===module){const [,,f,o,g,k]=process.argv;gaze(f,o,g&&JSON.parse(g),k&&+k).then(l=>console.log(o.split('/').pop(),l.join(' / ')))}
