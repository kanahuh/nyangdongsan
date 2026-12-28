// 식빵의 목덜미 되살리기(12-28 가나 님: 젖소 왼쪽 식빵의 귀 뒤와 목이 네모나게 잘림)
// cat-loaf.cjs가 머리와 몸을 합칠 때 등선을 내려간 높이 그대로 잘라 직각이 생긴다. 등에서 머리로 이어지는 곡선 안쪽만 바로 아래의 자기 털로 채운다
//   require('./cat-loaf-nape.cjs').fix(그림,아이 이름) → 새 PNG. 그림은 cat-loaf.cjs와 같은 1536x1024 캔버스
//   node scripts/cat-loaf-nape.cjs 식빵몸.png 새파일.png [아이 이름]
const sharp=require('sharp'),S=(a,b,v)=>{v=Math.max(0,Math.min(1,(v-a)/(b-a)));return v*v*(3-2*v)};
// 목의 털색 경계가 비스듬한 아이: 한 칸 올라갈 때 오른쪽으로 가는 칸 수(그림에서 잰 값). 없으면 바로 아래 털을 그대로 뒤집어 채운다
const LEAN={샴:.7,턱시도:.45};
const nape=(d,W,H,lean=0)=>{
  const A=(x,y)=>d[(y*W+x)*4+3],top=x=>{let y=0;while(y<H&&A(x,y)<=128)y++;return y};
  // 머리 뒤쪽 윤곽: 등선이 가장 낮아진 뒤 귀를 따라 100px 넘게 올라가기 시작하는 곳
  let hx=0,low=0;for(let x=840;x<1000;x++)low=Math.max(low,top(x));for(let x=840;x<1000;x++)if(top(x)>=low-6)hx=x;if(!hx||low-top(hx+60)<100)return null;
  const r={};for(let x=hx-160;x<=hx+12;x++)r[x]=top(x);while(r[hx+1]>r[hx]-6&&hx<1010)hx++;
  let F=0;for(let x=hx-50;x<=hx;x++)F=Math.max(F,r[x]);
  const rise=40,edge=y=>{let x=hx-14;while(x<hx+60&&A(x,y)<=128)x++;return x};
  let x0=hx;while(x0>hx-90&&F-r[x0]<5)x0--;const flat=hx-x0;x0-=16;   // flat: 평평하게 잘린 길이
  const sl=Math.max(.05,(r[x0]-r[x0-24])/24),P=[[x0,r[x0]],[Math.min(hx-14,x0+Math.min(40,(F-r[x0])/sl)),0],[edge(F-6),F-6],[edge(F-rise),F-rise]];P[1][1]=r[x0]+sl*(P[1][0]-x0);
  const line=Array.from({length:201},(_,i)=>{const t=i/200,u=1-t;return [0,1].map(k=>u*u*u*P[0][k]+3*u*u*t*P[1][k]+3*u*t*t*P[2][k]+t*t*t*P[3][k])});
  const x1=Math.max(hx+11,Math.ceil(P[3][0])+8),curve=x=>{if(x<=line[0][0])return 1e9;for(let i=1;i<line.length;i++)if(line[i][0]>=x){const [a,b]=[line[i-1],line[i]],q=b[0]-a[0]<1e-6?0:(x-a[0])/(b[0]-a[0]);return a[1]+(b[1]-a[1])*q}return F-rise};
  const far=(x,y)=>{let m=1e9;for(const [a,b] of line)m=Math.min(m,Math.hypot(x-a,y-b));for(let u=x0-14;u<=x0;u++)m=Math.min(m,Math.hypot(x-u,y-r[u]));return m};
  // 등 가장자리의 옅은 빛: 바로 뒤 등에서 재서 새 윤곽에도 똑같이 준다
  const lum=(x,y)=>{const i=(y*W+x)*4;return d[i]*.3+d[i+1]*.6+d[i+2]*.1},rim=[];for(let k=0;k<=14;k++){let a=0,b=0;for(let x=x0-70;x<x0;x++){a+=lum(x,r[x]+k);b+=lum(x,r[x]+16)}rim[k]=Math.max(-14,Math.min(14,(a-b)/70))}
  const at=k=>{k=Math.max(0,Math.min(13.99,k));const i=k|0;return rim[i]+(rim[i+1]-rim[i])*(k-i)};
  const o=Buffer.from(d),deep=12;let added=0,changed=0;
  for(let x=x0-4;x<=x1;x++){const c=curve(x),base=x<=hx?r[x]:F;for(let y=Math.floor(Math.min(c,base))-2;y<base+deep+14;y++){
    const inside=S(-1.2,1.2,y-c)*S(F-rise,F-rise+16,y),i=(y*W+x)*4,a=d[i+3]/255;if(inside<=0)continue;
    const lost=(1-S(hx,hx+10,x))*(1-S(base+4,base+deep,y)),cover=lost*S(base-10,base,y)*(c<base-1?S(1,8,base-c):0),need=Math.max(1-a,cover);if(need<=0)continue;   // 투명한 곳과 잘린 가장자리만
    let q=Math.max(base+deep,2*(base+deep)-y);const u=Math.round(x-lean*(q-y));while(q<H-1&&d[(q*W+u)*4+3]<250)q++;const j=(q*W+u)*4,m=at(far(x,y))*(1-S(110,190,lum(u,q))),w=Math.max(cover,1-S(.1,.75,a));   // 반투명한 가장자리는 자기 색을 두고 불투명도만 채운다
    
    if(a>=1&&w<=0)continue;for(let k=0;k<3;k++)o[i+k]=Math.round(Math.max(0,Math.min(255,d[i+k]*(1-w)+Math.max(0,Math.min(255,d[j+k]+m))*w)));o[i+3]=Math.max(d[i+3],Math.round(255*Math.max(a,inside)));changed++;if(d[i+3]<128&&o[i+3]>=128)added++}}
  return {o,flat,hx,F,added,changed,box:[x0-4,Math.floor(F-rise)-3,x1,F+deep+14]}};
exports.fix=async(src,name)=>{const {data,info:{width:W,height:H}}=await sharp(src).ensureAlpha().raw().toBuffer({resolveWithObject:true});if(W!==1536||H!==1024)throw Error('식빵 그림의 크기가 다름 '+W+'x'+H);const n=nape(data,W,H,LEAN[name]);if(!n)throw Error('목덜미를 찾지 못함');exports.last=n;return sharp(n.o,{raw:{width:W,height:H,channels:4}}).png().toBuffer()};
if(require.main===module)exports.fix(process.argv[2],process.argv[4]).then(b=>{if(!process.argv[3]||require('path').resolve(process.argv[2])===require('path').resolve(process.argv[3]))throw Error('원본과 다른 저장 파일이 필요함');require('fs').writeFileSync(process.argv[3],b);const {o,...n}=exports.last;console.log(JSON.stringify(n))}).catch(e=>{console.error(e.message);process.exitCode=1});
