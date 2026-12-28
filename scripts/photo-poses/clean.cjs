// 감은 눈 그림은 뜬 그림의 몸 바깥을 지운다. 먼 다리는 몸 뒤로 숨을 만큼 위까지 그려졌는지 본다
const s=require('sharp'),fs=require('fs'),raw=(f,w,h)=>{let q=s(f).ensureAlpha();if(w)q=q.resize(w,h,{fit:'fill'});return q.raw().toBuffer({resolveWithObject:true})};
exports.closed=async(open,shut)=>{const {data:a,info}=await raw(open),{data:b}=await raw(shut,info.width,info.height);let n=0;for(let i=3;i<a.length;i+=4)if(a[i]<8&&b[i]>40)n++;for(let i=3;i<a.length;i+=4)b[i]=Math.min(a[i],b[i]);await s(b,{raw:info}).png().toFile(shut+'.t.png');fs.renameSync(shut+'.t.png',shut);await exports.tone(open,shut);return n};
// 감은 눈 그림의 털색을 뜬 그림에 맞춘다. 눈처럼 크게 달라진 곳은 빼고, 둘레 털의 색 차이를 넓게 이어 감은 그림에만 더한다. 뜬 그림은 바꾸지 않는다
const box=(a,w,h,r)=>{const o=new Float32Array(w*h),run=(src,dst,n,m,st,sp)=>{for(let j=0;j<m;j++){let t=0;const b=j*sp;for(let i=-r;i<=r;i++)t+=src[b+Math.max(0,Math.min(n-1,i))*st];for(let i=0;i<n;i++){dst[b+i*st]=t/(2*r+1);t+=src[b+Math.min(n-1,i+r+1)*st]-src[b+Math.max(0,i-r)*st]}}};run(a,o,w,h,1,w);const q=new Float32Array(w*h);run(o,q,h,w,w,1);return q};
const soft=(a,w,h,r)=>box(box(a,w,h,r),w,h,r);
exports.tone=async(open,shut)=>{const {data:a,info:{width:w,height:h}}=await s(open).ensureAlpha().raw().toBuffer({resolveWithObject:true}),b=await s(shut).ensureAlpha().resize(w,h,{fit:'fill'}).raw().toBuffer(),n=w*h;
  const far=new Float32Array(n);for(let i=0;i<n;i++){const j=i*4;far[i]=a[j+3]>240&&b[j+3]>240?Math.max(...[0,1,2].map(k=>Math.abs(a[j+k]-b[j+k])))>34?1:0:0}
  const near=box(far,w,h,5),ok=new Float32Array(n);for(let i=0;i<n;i++)ok[i]=a[i*4+3]>240&&b[i*4+3]>240&&near[i]<.02?1:0;   // 눈·감은 선·줄무늬 어긋남의 둘레까지 뺀다
  const R=Math.round(w/64),den=soft(ok,w,h,R),den2=soft(ok,w,h,R*4);let most=0;
  for(let k=0;k<3;k++){const d=new Float32Array(n);for(let i=0;i<n;i++)d[i]=ok[i]?a[i*4+k]-b[i*4+k]:0;const p=soft(d,w,h,R),q=soft(d,w,h,R*4);
    for(let i=0;i<n;i++){if(b[i*4+3]<8)continue;const f=Math.min(1,den[i]/.25),v=(den[i]>1e-4?p[i]/den[i]:0)*f+(den2[i]>1e-4?q[i]/den2[i]:0)*(1-f);most=Math.max(most,Math.abs(v));b[i*4+k]=Math.max(0,Math.min(255,Math.round(b[i*4+k]+v)))}}
  await s(b,{raw:{width:w,height:h,channels:4}}).png().toFile(shut+'.t.png');fs.renameSync(shut+'.t.png',shut);return +most.toFixed(1)};
// 오른쪽 수염 끝이 캔버스 끝에서 뚝 잘리지 않게 옅어지게 한다. 위아래로 13px 이상 이어진 볼·귀와 그 둘레 3px은 그대로 둔다
exports.whisker=(d,w,h)=>{const N=26,x0=w-N,thick=new Uint8Array(N*h);for(let x=x0;x<w;x++){let r=0;for(let y=0;y<=h;y++){if(y<h&&d[(y*w+x)*4+3]>60){r++;continue}if(r>=13)for(let v=y-r-3;v<y+3;v++)for(let u=0;u<=3;u++)if(x+u<w&&v>=0&&v<h)thick[v*N+x+u-x0]=1;r=0}}
  for(let y=0;y<h;y++)for(let x=x0;x<w;x++)if(!thick[y*N+x-x0]){const i=(y*w+x)*4+3;d[i]=Math.round(d[i]*Math.max(0,Math.min(1,(w-3-x)/16)))}};
exports.farTop=async(f,GY=1470,k=4.06)=>{const {data:d,info:{width:w,height:h}}=await raw(f),o=[];for(const [a,b] of [[0,w*.62],[w*.62,w]].map(v=>v.map(Math.round))){let y=0;for(;y<h;y++){let c=0;for(let x=a;x<b;x++)c+=d[(y*w+x)*4+3]>128;if(c>20)break}o.push(+((GY-y)/k).toFixed(0))}return {o,bad:o.some(v=>v<128)?['먼 다리 윗부분이 잘림 '+o+' (128 이상)']:[]}};
if(require.main===module)(async()=>{const N='/Users/annahuh/kanahuh/nyangdongsan/output/새아이-';for(const k of ['치즈','고등어','삼색','회색','젖소','턱시도'])console.log(k,JSON.stringify(await exports.farTop(N+k+'-오른쪽45먼다리.png')));console.log('잼',JSON.stringify(await exports.farTop(process.argv[2]+'-오른쪽45먼다리.png')),'얼룩 px',await exports.closed(process.argv[2]+'-오른쪽45몸.png',process.argv[2]+'-오른쪽45눈감음.png'))})()
