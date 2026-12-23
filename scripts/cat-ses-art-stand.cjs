// 쎄쎄 정면 서기: 확정한 정면 얼굴을 크기 그대로 옮겨(픽셀 이동만) 새로 그린 몸에 잇는다. node scripts/cat-ses-art-stand.cjs
const s=require('sharp'),A='output/네아이-쎄쎄-정면앉기-새얼굴.png',B='output/네아이-쎄쎄-정면서기-1.png',O='output/네아이-쎄쎄-정면서기-새몸.png',DX=-35,DY=115;
const ss=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)},rd=async f=>{const {data:d,info:{width:W,height:H}}=await s(f).ensureAlpha().raw().toBuffer({resolveWithObject:true});return {d,W,H}};
const SEAM=[[-99,448],[388,448],[430,460],[490,476],[547,482],[604,476],[660,460],[700,448],[2000,448]],line=x=>{let i=1;while(x>SEAM[i][0])i++;const [a,b]=SEAM[i-1],[c,e]=SEAM[i];return b+(e-b)*(x-a)/(c-a)};
(async()=>{const a=await rd(A),b=await rd(B),{W,H}=b,out=Buffer.alloc(W*H*4);let diff=0;
for(let y=0;y<H;y++)for(let x=0;x<W;x++){const u=x-DX,v=y-DY,i=(y*W+x)*4,j=(v*a.W+u)*4,ok=u>=0&&v>=0&&u<a.W&&v<a.H,t=ss(-12,14,v-line(u)),fa=(ok?a.d[j+3]:0)/255*(1-t),ba=b.d[i+3]/255*t,Z=fa+ba;
 if(t<=0){if(ok)a.d.copy(out,i,j,j+4);continue}if(Z<=0)continue;for(let c=0;c<3;c++)out[i+c]=Math.round(((ok?a.d[j+c]:0)*fa+b.d[i+c]*ba)/Z);out[i+3]=Math.round(255*Z)}
for(let v=0;v<430;v++)for(let u=0;u<a.W;u++){const x=u+DX,y=v+DY;if(x<0||x>=W)continue;for(let c=0;c<4;c++)if(out[(y*W+x)*4+c]!==a.d[(v*a.W+u)*4+c])diff++}
await s(out,{raw:{width:W,height:H,channels:4}}).png().toFile(O);let T=H,D=0;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(out[(y*W+x)*4+3]>128){T=Math.min(T,y);D=y}console.log(O,'키',D-T+1,'귀',T,'턱',462+DY,'발',D,'얼굴 다른 값',diff)})()
