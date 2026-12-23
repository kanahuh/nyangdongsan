// 쎄쎄 정면 앉기: 얼굴은 확정본 픽셀 그대로 두고 목 아래만 45°·90°와 같은 털로 그린 새 몸을 잇는다.
const s=require('sharp'),fs=require('fs');const A='output/12-17-검수/쎄쎄-정면앉기-1222/해상도만/원본-1217-e91c0bf4.png',B='output/네아이-쎄쎄-정면앉기몸-1.png',O=process.argv[2]==='얼굴'?'output/네아이-쎄쎄-정면앉기-새얼굴.png':'output/네아이-쎄쎄-정면앉기-새몸.png';
const FACE=process.argv[2]==='얼굴';   // 12-23 가나 님: 얼굴도 몸과 같은 색·털결로. 같은 생성 원본의 얼굴을 확정 얼굴 자리에 맞춘다
const ss=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t,rd=async f=>{const {data:d,info:{width:W,height:H}}=await s(f).ensureAlpha().raw().toBuffer({resolveWithObject:true});return {d,W,H}};
const SEAM=[[0,475],[372,475],[389,440],[430,456],[490,474],[547,480],[604,474],[660,456],[700,440],[716,475],[2000,475]],line=x=>{let i=1;while(x>SEAM[i][0])i++;const [a,b]=SEAM[i-1],[c,e]=SEAM[i];return b+(e-b)*(x-a)/(c-a)};
const L=x=>{x=Math.abs(x);return x<1e-6?1:x<3?3*Math.sin(Math.PI*x)*Math.sin(Math.PI*x/3)/(Math.PI*Math.PI*x*x):0};
// 얼굴 털 안쪽(1). 수염처럼 가는 것은 빠진다: 13px 네모가 들어가는 곳만 남기고 3px 넓힌다
const solid=a=>{const {W,H}=a,box=(g,r,all)=>{const S=new Int32Array((W+1)*(H+1)),o=new Uint8Array(W*H);for(let y=0;y<H;y++)for(let x=0,c=0;x<W;x++){c+=g[y*W+x];S[(y+1)*(W+1)+x+1]=S[y*(W+1)+x+1]+c}
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const x0=Math.max(0,x-r),x1=Math.min(W,x+r+1),y0=Math.max(0,y-r),y1=Math.min(H,y+r+1),n=S[y1*(W+1)+x1]-S[y0*(W+1)+x1]-S[y1*(W+1)+x0]+S[y0*(W+1)+x0];o[y*W+x]=all?+(n===(2*r+1)**2):+(n>0)}return o};
 const g=new Uint8Array(W*H);for(let i=0;i<g.length;i++)g[i]=a.d[i*4+3]>128?1:0;return box(box(g,6,true),9,false)};
(async()=>{const a=await rd(A),b=await rd(B),W=a.W,H=a.H,out=Buffer.from(a.d),M=FACE&&solid(a);let same=0;
const sample=(x,y,k0,ox,oy)=>{const m=ss(480,700,y),k=mix(k0,.948,m),u=(x-mix(ox,44,m))/k,v=(y-mix(oy,10,m))/k,R=3/k,p=[0,0,0,0];let w=0;   // 확정본 배율로 한 번만 옮긴다
 for(let q=Math.ceil(v-R);q<=v+R;q++)for(let r=Math.ceil(u-R);r<=u+R;r++){const g=L((u-r)*k)*L((v-q)*k);w+=g;if(r<0||q<0||r>=b.W||q>=b.H)continue;const j=(q*b.W+r)*4,al=b.d[j+3]/255*g;for(let c=0;c<3;c++)p[c]+=b.d[j+c]*al;p[3]+=al}
 const al=Math.max(0,Math.min(1,p[3]/w));return [...[0,1,2].map(c=>p[3]>1e-6?p[c]/p[3]:0),al]};
for(let y=0;y<H;y++)for(let x=0;x<W;x++){const t=ss(-12,14,y-line(x)),i=(y*W+x)*4,A0=a.d[i+3]/255;let f=[a.d[i],a.d[i+1],a.d[i+2]];
 if(FACE&&t<1&&A0>0&&M[y*W+x]){const n=sample(x,y,.93,56,7),e=ss(.5,.95,n[3]);f=f.map((v,c)=>mix(v,n[c],e))}   // 윤곽과 수염(투명도)은 확정 얼굴 그대로, 색과 털만 새 그림
 if(t<=0){for(let c=0;c<3;c++)out[i+c]=Math.max(0,Math.min(255,Math.round(f[c])));continue}
 const n=sample(x,y,.934,54,8),Z=mix(A0,n[3],t);for(let c=0;c<3;c++)out[i+c]=Z>0?Math.max(0,Math.min(255,Math.round((f[c]*A0*(1-t)+n[c]*n[3]*t)/Z))):0;out[i+3]=Math.round(255*Z)}
await s(out,{raw:{width:W,height:H,channels:4}}).png().toFile(O);const n=await rd(O);for(let y=0;y<428;y++)for(let x=0;x<W*4;x++)if(n.d[y*W*4+x]!==a.d[y*W*4+x])same++;let al=0;for(let i=3;i<428*W*4;i+=4)if(n.d[i]!==a.d[i])al++;console.log(O,W,H,'얼굴(y<428) 다른 값',same,'윤곽 다른 점',al)})()
