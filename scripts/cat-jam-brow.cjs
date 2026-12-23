// 잼잼 웅크려 자기: 이마의 흰 무늬 윤곽을 정면과 같게 맞춘다. 눈 안쪽 두 점으로 두 얼굴의 자리와 각도를 맞추고, 무늬 경계만 정면에서 잰 선으로 옮긴다
// node scripts/cat-jam-brow.cjs 정면.png '[[왼눈안쪽],[오른눈안쪽]]' 자는얼굴.png '[[..],[..]]' 결과.png
const sharp=require('sharp'),ss=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
const load=async(f,E)=>{const {data:d,info:{width:W,height:H}}=await sharp(f).ensureAlpha().raw().toBuffer({resolveWithObject:true}),[a,b]=E,k=Math.hypot(b[0]-a[0],b[1]-a[1]),X=[(b[0]-a[0])/k,(b[1]-a[1])/k],m=[(a[0]+b[0])/2,(a[1]+b[1])/2];
  return {d,W,H,k,X,m,at:(u,v)=>[m[0]+k*(u*X[0]-v*X[1]),m[1]+k*(u*X[1]+v*X[0])]}};
// 눈높이(v=0)에서 위로 올라가며 흰 무늬의 왼쪽·오른쪽 끝을 잰다. 단위는 두 눈 안쪽 사이의 거리
const STEP=.01;function edges(I){const lum=(u,v)=>{const [x,y]=I.at(u,v);let t=0;for(let q=-1;q<2;q++)for(let p=-1;p<2;p++){const i=((Math.round(y)+q)*I.W+Math.round(x)+p)*4;t+=.3*I.d[i]+.59*I.d[i+1]+.11*I.d[i+2]}return t/9};let c=0;const L=[],R=[];
  for(let v=-.1;v>-3;v-=STEP){let hit=null;for(const o of [0,.02,-.02,.04,-.04,.06,-.06])if(lum(c+o,v)>140){hit=c+o;break}if(hit==null)break;let l=hit,r=hit;while(lum(l-.005,v)>140&&l>-1)l-=.005;while(lum(r+.005,v)>140&&r<1)r+=.005;L.push(l);R.push(r);c=(l+r)/2}
  const sm=P=>P.map((_,i)=>{const n=Math.min(8,i,P.length-1-i);let t=0;for(let q=-n;q<=n;q++)t+=P[i+q];return t/(2*n+1)});return {L:sm(L),R:sm(R),tip:-.1-STEP*(L.length-1)}}
const pick=(P,v)=>{const q=Math.max(0,Math.min(P.length-1.001,(-.1-v)/STEP)),i=Math.floor(q);return P[i]+(P[i+1]-P[i])*(q-i)};
async function brow(front,FE,file,E,out,lean=0){const F=await load(front,FE),I=await load(file,E),f=edges(F),s=edges(I);if(!out)return {f,s};
  const o=I.d,r=Buffer.from(o),{W,H,k,X,m}=I,cu=([A,B,C,D],v)=>B+.5*v*(C-A+v*(2*A-5*B+4*C-D+v*(3*(B-C)+D-A)));let n=0;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const a=(x-m[0])/k,b=(y-m[1])/k,u=a*X[0]+b*X[1],v=-a*X[1]+b*X[0];if(v>-.1||v<f.tip-1.3||Math.abs(u)>1.6)continue;
    const w0=ss(-.1,-.55,v),up=v<f.tip?1-ss(0,1.1,f.tip-v):1,vv=Math.max(v,f.tip),t=(vv+.1)/(f.tip+.1),sv=-.1+(s.tip+.1)*t,c=lean*t,l=pick(f.L,vv)+c,h=pick(f.R,vv)+c,sl=pick(s.L,sv),sh=pick(s.R,sv);
    let du;if(u<l)du=(sl-l)*(1-ss(0,.8,l-u));else if(u>h)du=(sh-h)*(1-ss(0,.8,u-h));else du=sl+(sh-sl)*(h-l>1e-4?(u-l)/(h-l):.5)-u;
    const side=1-ss(.1,.9,Math.max(l-u,u-h,0)),dv=(sv-vv)*w0*up*side;du*=w0*up;if(Math.abs(du)+Math.abs(dv)<.002)continue;
    const [px,py]=I.at(u+du,v+dv),i=Math.floor(px),j=Math.floor(py),p=px-i,q=py-j,z=(y*W+x)*4;if(i<1||j<1||i>W-3||j>H-3||o[z+3]<200)continue;let ok=true;for(let e=-1;e<3&&ok;e++)for(let g=-1;g<3;g++)if(o[((j+e)*W+i+g)*4+3]<200){ok=false;break}if(!ok)continue;n++;
    for(let c=0;c<3;c++)r[z+c]=Math.max(0,Math.min(255,Math.round(cu([-1,0,1,2].map(e=>cu([-1,0,1,2].map(g=>o[((j+e)*W+i+g)*4+c]),p)),q))))}
  await sharp(r,{raw:{width:W,height:H,channels:4}}).png().toFile(out);return {f,s,n}}
module.exports=brow;
if(require.main===module){const [,,a,b,c,d,e,l]=process.argv;brow(a,JSON.parse(b),c,JSON.parse(d),e,+(l||0)).then(({f,s,n})=>{const w=(q,t)=>(pick(q.R,-.1+(q.tip+.1)*t)-pick(q.L,-.1+(q.tip+.1)*t)).toFixed(2);console.log('무늬 높이 정면',(-f.tip).toFixed(2),'자는 얼굴',(-s.tip).toFixed(2),'· 폭(아래→위)',[.2,.5,.8].map(t=>w(f,t)+'/'+w(s,t)).join(' '),'· 꼭짓점',f.L.at(-1).toFixed(2),s.L.at(-1).toFixed(2),n?'· 바꾼 픽셀 '+n:'')})}
