const s=require('sharp'),LEFT=process.argv[3]==='왼쪽',IN=LEFT?'output/네아이-쎄쎄-왼쪽서기-1.png':'output/네아이-쎄쎄-새서기-3.png',OUT=LEFT?'output/네아이-쎄쎄-왼쪽몸.png':'output/네아이-쎄쎄-새몸.png';   // 왼쪽은 뒤집어 같은 계산을 하고 저장할 때 되돌린다
const ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
(async()=>{const rd=f=>s(f).ensureAlpha().raw().toBuffer({resolveWithObject:true});
const O=await rd('output/네아이-쎄쎄-원화.png'),N=await s(IN).flop(LEFT).ensureAlpha().raw().toBuffer({resolveWithObject:true});
const w=(d,i)=>ss(.2,.36,(d[i]-d[i+2])/Math.max(1,d[i]))*ss(14,30,d[i+1]-d[i+2]);   // 주황 털만. 분홍(코·귀 안)과 흰 털은 제외
const cdf=(I,x0,y0,x1,y1)=>[0,1,2].map(c=>{const v=[];for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=(y*I.info.width+x)*4;if(I.data[i+3]>250&&w(I.data,i)>.5)v.push(I.data[i+c])}return v.sort((a,b)=>a-b)});
const A=cdf(N,150,380,1000,1000),B=cdf(O,205,420,870,1010);
const L=[0,1,2].map(c=>{const q=[];for(let k=0;k<=40;k++){const p=.01+.98*k/40;q.push([A[c][Math.floor(p*(A[c].length-1))],B[c][Math.floor(p*(B[c].length-1))]])}
 return Array.from({length:256},(_,v)=>{if(v<=q[0][0])return v+q[0][1]-q[0][0];if(v>=q[40][0])return v+q[40][1]-q[40][0];let j=0;while(q[j+1][0]<v)j++;const[a,b]=q[j],[e,f]=q[j+1];return b+(f-b)*(v-a)/Math.max(1,e-a)})});
const d=Buffer.from(N.data),W=N.info.width,H=N.info.height;let ch=0,mx=0;
for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4;if(!d[i+3])continue;const k=w(N.data,i)*ss(36,72,Math.hypot(x-1140,y-268));if(!k)continue;for(let c=0;c<3;c++){const v=N.data[i+c],n=Math.max(0,Math.min(255,Math.round(v+(L[c][v]-v)*k)));mx=Math.max(mx,Math.abs(n-v));d[i+c]=n}ch++}
await s(d,{raw:{width:W,height:H,channels:4}}).flop(LEFT).png().toFile(OUT);
const pc=(I,b)=>cdf(I,...b).map(v=>[.05,.25,.5,.75].map(p=>v[Math.floor(p*v.length)]).join('/')).join('  ');
console.log('바뀐 픽셀',ch,'최대',mx);console.log('원화   ',pc(O,[205,420,870,1010]));console.log('새 전  ',pc(N,[150,380,1000,1000]));console.log('새 후  ',pc({data:d,info:N.info},[150,380,1000,1000]));
const bg='#8fb8dc',c=[];let x=0;for(const [f,h] of [['output/네아이-쎄쎄-원화.png',951],[IN,900],[OUT,900]]){c.push({input:await s(f).flatten({background:bg}).resize(h).toBuffer(),left:x,top:0});x+=h+8}
await s({create:{width:x,height:951,channels:3,background:'#f33'}}).composite(c).png().toFile(process.argv[2])})()
