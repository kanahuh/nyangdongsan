// 쎄쎄 정면 서기에 꼬리를 더한다. 몸은 확정 그림 그대로 두고, 확정한 꼬리의 털을 정면 꼬리 중심선으로 휘어 몸 뒤에 깐다.
// 자리·휘는 모양은 기준판 정면(docs/assets/기준그림-쎄쎄.png)에서 쟀다. 길이와 굵기는 한 배율이다.
const s=require('sharp'),rd=f=>s(f).ensureAlpha().raw().toBuffer({resolveWithObject:true});
const ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
const PAD=64,WIDE=104;   // 위 여백, 꼬리 굵기
const SRC=[[1000,154],[939,152],[812,141],[651,174],[531,281],[437,429],[406,576],[443,724],[531,858],[638,992],[758,1126],[830,1206]];   // 끝 → 밑동
const DST=[[668,70],[640,66],[600,64],[561,73],[530,97],[512,133],[505,187],[504,272],[502,360],[500,470],[500,640]];
const curve=P=>{const o=[];for(let i=0;i<P.length-1;i++){const p=[P[Math.max(0,i-1)],P[i],P[i+1],P[Math.min(P.length-1,i+2)]];for(let k=0;k<60;k++){const t=k/60;o.push([0,1].map(n=>.5*(2*p[1][n]+(p[2][n]-p[0][n])*t+(2*p[0][n]-5*p[1][n]+4*p[2][n]-p[3][n])*t*t+(3*p[1][n]-p[0][n]-3*p[2][n]+p[3][n])*t*t*t)))}}
  let a=0;return o.map((p,i)=>{if(i)a+=Math.hypot(p[0]-o[i-1][0],p[1]-o[i-1][1]);const q=o[Math.min(o.length-1,i+1)],r=o[Math.max(0,i-1)],l=Math.hypot(q[0]-r[0],q[1]-r[1]);return {p,s:a,u:[(q[0]-r[0])/l,(q[1]-r[1])/l]}})};
(async()=>{
const B=await rd('output/네아이-쎄쎄-정면서기-새몸.png'),T=await rd('output/네아이-쎄쎄-새꼬리-1.png'),R=await rd('output/네아이-쎄쎄-새원화.png'),TW=T.info.width,W=B.info.width,H=B.info.height+PAD;
const orange=(d,i)=>ss(.2,.36,(d[i]-d[i+2])/Math.max(1,d[i]))*ss(14,30,d[i+1]-d[i+2]);
const cdf=(I,[x0,y0,x1,y1])=>[0,1,2].map(c=>{const v=[];for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=(y*I.info.width+x)*4;if(I.data[i+3]>250&&orange(I.data,i)>.5)v.push(I.data[i+c])}return v.sort((a,b)=>a-b)});
const A=cdf(T,[260,20,960,820]),C=cdf(R,[100,75,460,380]);   // 색은 확정한 옆모습 꼬리와 같은 분포로
const L=[0,1,2].map(c=>{const q=[];for(let k=0;k<=40;k++){const p=.01+.98*k/40;q.push([A[c][Math.floor(p*(A[c].length-1))],C[c][Math.floor(p*(C[c].length-1))]])}return Array.from({length:256},(_,v)=>{if(v<=q[0][0])return v+q[0][1]-q[0][0];if(v>=q[40][0])return v+q[40][1]-q[40][0];let j=0;while(q[j+1][0]<v)j++;const[a,b]=q[j],[e,f]=q[j+1];return b+(f-b)*(v-a)/Math.max(1,e-a)})});
const t=Buffer.from(T.data);for(let i=0;i<t.length;i+=4){const k=t[i+3]?orange(T.data,i):0;if(k)for(let c=0;c<3;c++)t[i+c]=Math.max(0,Math.min(255,Math.round(T.data[i+c]+(L[c][T.data[i+c]]-T.data[i+c])*k)))}
// 원본 중심선: 좌우 가장자리의 가운데로 두 번 다듬는다
const on=(x,y)=>{x=Math.round(x);y=Math.round(y);return x>=0&&y>=0&&x<TW&&y<TW&&T.data[(y*TW+x)*4+3]>128};let P=SRC,w=[];
for(let g=0;g<3;g++){const c=curve(P);w=[];P=P.map((p,i)=>{if(i<2||i>P.length-3)return p;const {u}=c[Math.min(c.length-1,i*60)],n=[-u[1],u[0]];let a=0,b=0;while(a<300&&on(p[0]+n[0]*a,p[1]+n[1]*a))a++;while(b<300&&on(p[0]-n[0]*b,p[1]-n[1]*b))b++;w.push(a+b);return [p[0]+n[0]*(a-b)/2,p[1]+n[1]*(a-b)/2]})}
const from=curve(P),to=curve(DST),k=WIDE/w[3];console.log('원본 굵기',w.join(' '),'배율',k.toFixed(3),'원본 길이',from.at(-1).s.toFixed(0),'놓은 길이',(to.at(-1).s/k).toFixed(0));
const at=v=>{let a=0,b=from.length-1;if(v<=0)return [from[0],v];if(v>=from[b].s)return [from[b],v-from[b].s];while(b-a>1){const m=a+b>>1;from[m].s<=v?a=m:b=m}return [from[a],v-from[a].s]};
const tail=Buffer.alloc(W*H*4);
for(let y=0;y<H;y++)for(let x=350;x<760;x++){let r=[0,0,0,0];for(const j of [-.33,0,.33])for(const i of [-.33,0,.33]){const X=x+i,Y=y+j-PAD;let best=1e9,m=null;for(const q of to){const d=(q.p[0]-X)**2+(q.p[1]-Y)**2;if(d<best){best=d;m=q}}if(best>90**2)continue;
  const dx=X-m.p[0],dy=Y-m.p[1],l=dx*m.u[0]+dy*m.u[1],o=-dx*m.u[1]+dy*m.u[0],[f,e]=at((m.s+l)/k),u=f.p[0]+f.u[0]*e-f.u[1]*o/k,v=f.p[1]+f.u[1]*e+f.u[0]*o/k,x0=Math.floor(u),y0=Math.floor(v);if(x0<0||y0<0||x0>=TW-1||y0>=TW-1)continue;
  for(const [a,b,g] of [[0,0,(1-u+x0)*(1-v+y0)],[1,0,(u-x0)*(1-v+y0)],[0,1,(1-u+x0)*(v-y0)],[1,1,(u-x0)*(v-y0)]]){const p=((y0+b)*TW+x0+a)*4,z=t[p+3]/255*g;for(let n=0;n<3;n++)r[n]+=t[p+n]*z;r[3]+=z}}
  if(r[3]>0){const p=(y*W+x)*4;for(let n=0;n<3;n++)tail[p+n]=Math.round(r[n]/r[3]);tail[p+3]=Math.round(r[3]/9*255*(1-ss(520,600,y-PAD)))}}
const body=Buffer.alloc(W*H*4);B.data.copy(body,PAD*W*4);const out=Buffer.alloc(W*H*4);let diff=0;
for(let i=0;i<out.length;i+=4){const a=body[i+3]/255,b=tail[i+3]/255*(1-a),z=a+b;if(z)for(let n=0;n<3;n++)out[i+n]=Math.round((body[i+n]*a+tail[i+n]*b)/z);out[i+3]=Math.round(z*255);if(body[i+3]===255&&[0,1,2].some(n=>out[i+n]!==body[i+n]))diff++}
const raw={raw:{width:W,height:H,channels:4}};await s(body,raw).png().toFile('output/네아이-쎄쎄-정면서기-몸층.png');await s(tail,raw).png().toFile('output/네아이-쎄쎄-정면서기-꼬리층.png');await s(out,raw).png().toFile('output/네아이-쎄쎄-정면원화.png');console.log('몸 픽셀 차이',diff,W+'x'+H)})();
