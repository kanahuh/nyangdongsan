// 긁는 그림의 먼 두 다리 무늬를 통과한 45° 먼 다리에 맞춘다. 자리는 틀 두 장(tpl/scratch·legs45)의 윤곽에서 잰다
const path=require('path'),sharp=require('sharp'),T=path.join(__dirname,'tpl'),W=1536,H=1024;
const raw=async(f,w,h)=>{const q=await sharp(f).ensureAlpha().raw().toBuffer({resolveWithObject:true});if(q.info.width!==w||q.info.height!==h)throw Error('먼 다리 크기 '+q.info.width+'x'+q.info.height);return q.data};
const lum=(d,i)=>(d[i]*3+d[i+1]*6+d[i+2])/10,runs=(d,w,y,min=12)=>{const r=[];let s=-1;for(let x=0;x<=w;x++){const a=x<w&&d[(y*w+x)*4+3]>128;if(a&&s<0)s=x;if(!a&&s>=0){if(x-s>=min)r.push([s,x-1]);s=-1}}return r};
// 뒤꿈치: 다리 뒤 윤곽이 가장 뒤로 나온 곳. 두 틀에서 같은 관절이라 이 점끼리 맞춘다
const heel=(rows)=>{const m=Math.min(...rows.map(r=>r[1])),q=rows.filter(r=>r[1]<=m+1);return [m,Math.round(q.reduce((a,r)=>a+r[0],0)/q.length)]};
async function geometry(){
  const s=await raw(path.join(T,'scratch.png'),W,H),l=await raw(path.join(T,'legs45.png'),1024,1536),g={};
  // 긁기: 뒷발 높이에서 두 번째 덩어리가 먼 뒷다리, 마지막이 먼 앞다리다
  let y=880;const hind=[];for(y=880;y>480;y--){const r=runs(s,W,y);if(r.length<2||r[1][0]>520||r[0][1]>330)break;hind.push([y,r[1][0],r[1][1]])}g.notch=[hind.at(-1)[1],y];
  g.belly=[0,0];for(const [v,,b] of hind)if(b<520)g.belly=[b,v];g.hind=hind;g.heel=heel(hind.filter(r=>r[0]>650&&r[0]<820));
  const st=[];for(let v=1400;v>900;v--){const r=runs(l,1024,v);if(r.length)st.push([v,r[0][0],r[0][1]])}g.stand=heel(st.filter(r=>r[0]>1110&&r[0]<1290));g.s=s;g.l=l;return g}
const FS=[[1029,535],[1102,730],[1224,844]],FL=[754,1028,1300];   // 자리판의 먼 앞다리 마디(cat-scratch.cjs FARF)와 45° 걷기 rig의 같은 마디 높이
const ss=(p,q,v)=>{v=Math.min(1,Math.max(0,(v-p)/(q-p)));return v*v*(3-2*v)};
// 몸에 가려지는 선: 틈(notch)과 배 끝(belly) 사이에서 아래가 어두워지는 띠의 아래쪽. 2차 곡선으로 고르게 한다
function brim(g){const P=[];for(let x=g.notch[0]+8;x<=g.belly[0]-6;x+=4){const q=[];for(let y=550;y<600;y++){let a=0,b=0;for(let k=1;k<=5;k++)for(let u=-6;u<=6;u++){a+=lum(g.s,((y-k)*W+x+u)*4);b+=lum(g.s,((y+k)*W+x+u)*4)}q.push([y,(a-b)/65])}const m=Math.max(...q.map(v=>v[1]));P.push([x,Math.max(...q.filter(v=>v[1]>m*.6).map(v=>v[0]))])}
  const mid=P.map(([x],i)=>{const q=P.slice(Math.max(0,i-4),i+5).map(v=>v[1]).sort((a,b)=>a-b);return [x,q[q.length>>1]+4]}),L=[[g.notch[0],g.notch[1]],...mid,[g.belly[0]+20,mid.at(-1)[1]+3]],at=x=>{if(x<=L[0][0])return L[0][1];const i=L.findIndex(v=>v[0]>=x);if(i<0)return L.at(-1)[1];const [p,q]=[L[i-1],L[i]];return p[1]+(q[1]-p[1])*(x-p[0])/(q[0]-p[0])};
  return x=>{let s=0;for(let u=-12;u<=12;u+=3)s+=at(x+u);return s/9}}
// 먼 뒷다리: 뒤꿈치 관절끼리 맞춰 통과한 다리의 털색을 그대로 옮긴다. 몸에 가려지는 선 아래부터 뒤꿈치까지, 발은 그린 그대로 둔다
// 이미 같은 색인 곳은 그린 털을 그대로 둔다. 넓은 평균 밝기가 다른 곳만 통째로 바꾼다. 좁게 비교하면 줄무늬와 점이 조각난다. 검사에서 다르다고 나온 그림에만 쓴다(점무늬처럼 자리만 조금 다른 다리는 그대로 둔다).
const soft=async(d,w,h)=>{const o=Buffer.alloc(w*h),m=Buffer.alloc(w*h);for(let i=0;i<w*h;i++){const a=d[i*4+3]>200;m[i]=a?255:0;o[i]=a?lum(d,i*4):0}const [p,q]=await Promise.all([o,m].map(b=>sharp(b,{raw:{width:w,height:h,channels:1}}).blur(10).extractChannel(0).raw().toBuffer()));return i=>q[i]>20?p[i]/q[i]*255:null};
async function move(file,legs,out){const g=await geometry(),a=await raw(file,W,H),l=await raw(legs,1024,1536),src=Buffer.from(a),top=brim(g),dx=g.stand[0]-g.heel[0],dy=g.stand[1]-g.heel[1],sa=await soft(src,W,H);let n=0;
  const L=new Map(),row=(Y,far)=>{const k=Y+(far?'f':'h');if(!L.has(k)){const r=runs(l,1024,Y).filter(q=>far?q[0]>600:q[0]<600)[0];let e=null;if(r){let [s,t]=r;while(s<t&&l[(Y*1024+s)*4+3]<250)s++;while(t>s&&l[(Y*1024+t)*4+3]<250)t--;e=[s+2,t-2]}L.set(k,e)}return L.get(k)};
  const D=Buffer.alloc(W*H*4),M=new Float32Array(W*H);
  const put=(x,y,X,Y,t,far)=>{const e=row(Math.round(Y),far);if(!e||t<=0)return;X=Math.min(e[1],Math.max(e[0],X));const x0=Math.floor(X),y0=Math.floor(Y),u=X-x0,v=Y-y0,i=y*W+x;for(let c=0;c<3;c++){const q=(p,r)=>l[(r*1024+p)*4+c];D[i*4+c]=(q(x0,y0)*(1-u)+q(x0+1,y0)*u)*(1-v)+(q(x0,y0+1)*(1-u)+q(x0+1,y0+1)*u)*v}D[i*4+3]=255;M[i]=t};
  for(let y=540;y<g.heel[1]+40;y++)for(let x=g.notch[0]-60;x<=g.belly[0]+14;x++)if(src[(y*W+x)*4+3]&&(y>g.notch[1]?x>g.heel[0]-6&&x>(runs(g.s,W,y)[0]||[0,0])[1]+6:x>g.notch[0]+(g.notch[1]-y)*.4))put(x,y,x+dx,y+dy,ss(-1,5,y-top(x))*(1-ss(-10,35,y-g.heel[1])),false);
  const sd=await soft(D,W,H);for(let i=0;i<W*H;i++)if(M[i]){const p=sa(i),q=sd(i);if(p===null||q===null)continue;const t=M[i]*ss(30,50,Math.abs(p-q));if(!t)continue;for(let c=0;c<3;c++)a[i*4+c]=Math.round(src[i*4+c]*(1-t)+D[i*4+c]*t);n++}
  await sharp(a,{raw:{width:W,height:H,channels:4}}).png().toFile(out);return n}
// 옮긴 털이 끝나는 줄에 가로선이 생겼는지 본다(12-29). 줄마다 위아래 4줄 평균 밝기의 꺾임을 45° 다리의 같은 줄과 대고, 가장 큰 차이를 돌려준다. 원래 있는 줄무늬를 가로선으로 세지 않게, 옮긴 털이 갑자기 끝나는 줄(바뀐 픽셀 비율이 8줄 사이에 절반 넘게 달라지는 곳)만 잰다. 뒷다리를 옮긴 그림에만 쓴다
const SEAM=10;
async function seam(before,file,legs){const g=await geometry(),z=await raw(before,W,H),a=await raw(file,W,H),l=await raw(legs,1024,1536),dx=g.stand[0]-g.heel[0],dy=g.stand[1]-g.heel[1],m=new Map();
  for(const [y,b,c] of g.hind){if(y<g.heel[1]-90||y>g.heel[1]+45)continue;let p=0,q=0,n=0,w=0;for(let x=b+12;x<=c-12;x++){const i=(y*W+x)*4,j=((y+dy)*1024+x+dx)*4;if(a[i+3]<250||l[j+3]<250)continue;p+=lum(a,i);q+=lum(l,j);n++;w+=z[i]!==a[i]||z[i+1]!==a[i+1]||z[i+2]!==a[i+2]}if(n>30)m.set(y,[p/n,q/n,w/n])}
  let best=[0,0];for(const y of m.keys()){const s=[0,0];let ok=true;for(let k=1;k<=4&&ok;k++){const u=m.get(y-k),v=m.get(y+k);if(!u||!v){ok=false;break}for(let c=0;c<2;c++)s[c]+=(v[c]-u[c])/4}if(ok&&Math.abs(m.get(y+4)[2]-m.get(y-4)[2])>.5&&Math.abs(s[0]-s[1])>best[0])best=[Math.abs(s[0]-s[1]),y]}
  return {꺾임:+best[0].toFixed(1),줄:best[1]}}
// 먼 앞다리: 통과한 45° 먼 앞다리의 어깨–팔꿈치 털을 긁는 그림의 먼 앞다리에만 옮긴다(12-29 t7m). 무늬 사라짐이 FORE_MISS를 넘은 그림에만 쓴다
// 두 다리 사이 틈이 있는 줄은 마지막 덩어리, 틈 위는 가슴선 바깥만 칠한다. 가까운 다리나 가슴에 닿으면 멈춘다. 팔꿈치 아래는 옮기지 않는다
// 45° 먼 앞다리는 TOP부터 쓴다(900, 그 아래에서 시작하면 그 줄). 그 위(어깨)는 근거가 없는 추정이라, 아래쪽 무늬 경계를 뒤집어 가슴 쪽에서 끝나게 하고 추정 픽셀 수를 돌려준다
const FORE_MISS=5,CHEST=[[958,645],[985,632],[1010,617],[1035,596],[1058,570],[1079,541],[1092,520],[1101,504]];
async function moveFore(file,legs,out){const g=await geometry(),src=await raw(file,W,H),l=await raw(legs,1024,1536),a=Buffer.from(src);
  // 가슴선: 대강의 자리 둘레에서 틀이 가장 어두운 골을 찾는다
  const grey=Buffer.alloc(W*H);for(let i=0;i<W*H;i++){const q=g.s[i*4+3]/255;grey[i]=Math.round(lum(g.s,i*4)*q+255*(1-q))}const dim=await sharp(grey,{raw:{width:W,height:H,channels:1}}).blur(3).extractChannel(0).raw().toBuffer();
  const P=CHEST.map(([x,y],i)=>{const u=CHEST[Math.max(0,i-1)],v=CHEST[Math.min(CHEST.length-1,i+1)],n=Math.hypot(v[0]-u[0],v[1]-u[1]),nx=-(v[1]-u[1])/n,ny=(v[0]-u[0])/n;let b=[1e9,0];for(let k=-14;k<=14;k++){const q=dim[Math.round(y+ny*k)*W+Math.round(x+nx*k)]+Math.abs(k)*.25;if(q<b[0])b=[q,k]}return {x,y,nx,ny,k:b[1]}});
  const R=P.map((p,i)=>{const q=P.slice(Math.max(0,i-1),i+2).map(v=>v.k).sort((x,y)=>x-y),k=q[q.length>>1];return [p.x+p.nx*k,p.y+p.ny*k]});R.push([R.at(-1)[0]+14,R.at(-1)[1]-40]);
  const side=(x,y)=>{let d=1e9,s=0;for(let i=0;i<R.length-1;i++){const p=R[i],q=R[i+1],n=(q[0]-p[0])**2+(q[1]-p[1])**2,u=Math.min(1,Math.max(0,((x-p[0])*(q[0]-p[0])+(y-p[1])*(q[1]-p[1]))/n)),e=Math.hypot(x-p[0]-u*(q[0]-p[0]),y-p[1]-u*(q[1]-p[1]));if(e<d){d=e;s=(q[0]-p[0])*(y-p[1])-(q[1]-p[1])*(x-p[0])}}return s>0?d:-d};   // 다리 쪽이 +
  const cut=new Map();let gap=0;for(let y=800;y>600;y--){const q=[];let s=-1;for(let x=900;x<=1300;x++){const o=src[(y*W+x)*4+3]>8;if(o&&s<0)s=x;if(!o&&s>=0){q.push(s);s=-1}}if(q.length<2){gap=y;break}cut.set(y,q.at(-1))}
  if(!gap||!cut.has(gap+1)||gap>700)throw Error('두 앞다리 사이 틈을 찾지 못함: '+gap);
  const far=(x,y)=>y>gap?x>=(cut.get(y)??1e9):x>=cut.get(gap+1)-2,A=FS[0],B=FS[1],len=Math.hypot(B[0]-A[0],B[1]-A[1]),ux=(B[0]-A[0])/len,uy=(B[1]-A[1])/len,k=(FL[1]-FL[0])/len;
  const E=new Map(),ends=Y=>{if(!E.has(Y)){let r=1023;while(r>600&&l[(Y*1024+r)*4+3]<250)r--;let s=r;while(s>600&&l[(Y*1024+s)*4+3]>=250)s--;E.set(Y,[s+4,r-3])}return E.get(Y)};
  const at=(X,Y,c)=>{const x0=Math.floor(X),y0=Math.floor(Y),u=X-x0,v=Y-y0,q=(p,r)=>l[(r*1024+p)*4+c];return (q(x0,y0)*(1-u)+q(x0+1,y0)*u)*(1-v)+(q(x0,y0+1)*(1-u)+q(x0+1,y0+1)*u)*v};
  let TOP=0;for(let y=880;y<=930&&!TOP;y++)if([0,1,2,3].every(v=>{const e=ends(y+v);return e[1]-e[0]>100}))TOP=Math.max(900,y+3);if(!TOP)throw Error('45° 먼 앞다리의 윗부분이 없음');
  // 털색: 옮기지 않는 팔꿈치 바로 아래를 두 그림에서 재어 긁는 그림에 맞춘다. 많이 다르면 이음새가 보이므로 옮기지 않는다
  const tone=(d,w,q)=>{const m=[0,0,0];let n=0;for(const [x,y] of q){const i=(y*w+x)*4;if(d[i+3]>250){n++;for(let c=0;c<3;c++)m[c]+=d[i+c]}}if(n<300)throw Error('털색을 잴 곳이 없음');return m.map(v=>v/n)},Q=[[],[]];
  for(let v=0;v<40;v+=2)for(let u=-24;u<=24;u+=2){Q[0].push([Math.round(B[0]+ux*(v+34)+uy*u),Math.round(B[1]+uy*(v+34)-ux*u)]);const Y=Math.round(FL[1]+(v+34)*k),[e0,e1]=ends(Y);Q[1].push([Math.round((e0+e1)/2+u*k),Y])}
  const m0=tone(src,W,Q[0]),m1=tone(l,1024,Q[1]),gain=m0.map((v,c)=>v/m1[c]);if(gain.some(v=>v<.7||v>1.4))throw Error('45° 다리와 털색이 다름 '+gain.map(v=>v.toFixed(2)));
  const S=[];let guess=0;for(let y=470;y<790;y++)for(let x=955;x<1240;x++){const i=(y*W+x)*4;if(!src[i+3]||!far(x,y))continue;const s=side(x,y);if(s<=-1)continue;let Y=FL[0]+((x-A[0])*ux+(y-A[1])*uy)*k;if(Y>1066)continue;
    let d=0,on=false;while(d<220){const o=src[(Math.round(y-ux*d)*W+Math.round(x+uy*d))*4+3]>=128;if(on&&!o)break;if(o)on=true;else if(d>8){d=0;break}d++}   // 다리 앞 윤곽까지의 거리
    const real=Y>=TOP;if(!real)Y=2*TOP-Y;if(Y>1066)continue;const [e0,e1]=ends(Math.round(Y)),w=e1-e0;let X0=d*k;if(X0>w)X0=2*w-X0;if(w<60||X0<0)continue;   // 원본 폭을 넘으면 늘리지 않고 접어 쓴다
    const t=ss(-1,5,s)*(1-ss(1030,1062,Y));if(t<=0)continue;if(!real)guess++;S.push([i,e1-X0,Y,t])}
  // 그림자는 무늬 없는 틀에서 가져온다. 그 아이의 그림에서 재면 줄무늬나 검은 털을 그림자로 잘못 안다
  const b=S.map(([i])=>lum(g.s,i)).sort((x,y)=>x-y),ref=b[b.length>>1];
  for(const [i,X,Y,t] of S){const shade=Math.min(1.04,Math.max(.8,lum(g.s,i)/ref));for(let c=0;c<3;c++)a[i+c]=Math.min(255,Math.round(src[i+c]*(1-t)+at(X,Y,c)*gain[c]*(1+(shade-1)*.7)*t))}
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4;if(a[i]===src[i]&&a[i+1]===src[i+1]&&a[i+2]===src[i+2]&&a[i+3]===src[i+3])continue;if(!far(x,y)||y<=gap&&side(x,y)<-1)throw Error('먼 앞다리 밖이 바뀜 '+x+','+y)}
  await sharp(a,{raw:{width:W,height:H,channels:4}}).png().toFile(out);return {픽셀:S.length,추정:guess,털색:gain.map(v=>+v.toFixed(2)),시작:TOP}}
// 두 다리를 칸으로 나눠 서기와 밝기를 댄다. 뒷다리는 뒤꿈치로, 앞다리는 어깨·팔꿈치·손목 마디로 맞춘다. 무늬 하나하나의 자리는 달라도 되므로 48px 평균끼리 대고, 다른 칸의 비율(%)을 돌려준다
// 앞다리의 '없던 짙은 무늬'는 서기와의 차이만으로 정하지 않는다. stand·sit(통과한 45° 서기·앉기)의 앞다리 손목이 모두 그만큼 짙으면 그 아이의 다리 색이 위로 번진 것이라 넘침으로 세지 않는다(샴). 손목이 밝은데 위만 짙으면 떠 있는 띠다(12-29 t7m)
const WRIST={stand:[623],sit:[745,860]},UP=146;   // 45° 서기의 가까운 앞다리, 45° 앉기의 두 앞다리의 가로 자리. 높이는 그 아이 앞발 바닥에서 36단위(146px) 위다(먼치킨은 바닥이 올라와 있다)
// long: 장모종은 배털이 바닥에서 90(이 자리에서 y 625)까지 내려와 먼 뒷다리 위쪽을 덮는다. 그 아래만 잰다
const CURTAIN=625;
// 가까운 앞다리: 먼 다리에 칠한 무늬가 번졌는지 45° 서기의 가까운 앞다리와 앞 윤곽끼리 댄다. NS는 cat-scratch.cjs FORE의 어깨·팔꿈치·손목
const NS=[[842,503],[916,746],[1070,868]],NEAR=2;
async function check(file,legs,{stand,sit,long=false}={}){if(!stand||!sit)throw Error('앞다리 색을 볼 서기·앉기 그림이 없음');const g=await geometry(),a=await raw(file,W,H),l=await raw(legs,1024,1536),top=brim(g),dx=g.stand[0]-g.heel[0],dy=g.stand[1]-g.heel[1];
  const av=(d,w,x,y,r=24)=>{let s=0,n=0;for(let v=-r;v<=r;v+=3)for(let u=-r;u<=r;u+=3){const i=((y+v)*w+x+u)*4;if(d[i+3]>200){s+=lum(d,i);n++}}return n>60?s/n:null},cells={hind:[],fore:[]};
  for(const [y,b,c] of g.hind)if(y%8===0&&y<g.heel[1]+40)for(let x=b+12;x<=c-12;x+=8){if(y<top(x)+14||long&&y<CURTAIN+14)continue;const p=av(a,W,x,y),q=av(l,1024,x+dx,y+dy);if(p!==null&&q!==null)cells.hind.push([x,y,p,q])}
  const chest=x=>x<1078?660-(x-972)*31/106:629-(x-1078)*74/69;
  for(let y=640;y<840;y+=8){const r=runs(g.s,W,y).at(-1);for(let x=r[0]+12;x<=r[1]-12;x+=8){if(y<chest(x)+15)continue;const k=(x-FS[1][0])*(FS[1][0]-FS[0][0])+(y-FS[1][1])*(FS[1][1]-FS[0][1])<0?0:1,A=FS[k],B=FS[k+1],L=(B[0]-A[0])**2+(B[1]-A[1])**2,u=((x-A[0])*(B[0]-A[0])+(y-A[1])*(B[1]-A[1]))/L,Y=Math.round(FL[k]+(FL[k+1]-FL[k])*u),R=runs(l,1024,Y).at(-1);if(!R||R[0]<600)continue;const X=Math.round(R[0]+(x-r[0])/(r[1]-r[0])*(R[1]-R[0])),p=av(a,W,x,y),q=av(l,1024,X,Y);if(p!==null&&q!==null)cells.fore.push([x,y,p,q])}}
  // 줄무늬와 점은 자세마다 자리가 조금 다르므로, 서기의 언저리(위아래 60·좌우 30px) 어디에도 없는 짙음만 번짐으로 센다
  cells.near=[];{const d=await raw(stand,1024,1536),R=y=>runs(d,1024,Math.max(1080,y)).find(q=>q[0]<=WRIST.stand[0]&&q[1]>=WRIST.stand[0]);
  for(let y=664;y<840;y+=8){const q=runs(a,W,y).filter(v=>v[1]<1110&&v[1]>880),r=q.at(-1);if(!r)continue;for(let x=Math.max(r[0]+8,r[1]-130);x<=r[1]-8;x+=8){const k=(x-NS[1][0])*(NS[1][0]-NS[0][0])+(y-NS[1][1])*(NS[1][1]-NS[0][1])<0?0:1,A=NS[k],B=NS[k+1],L=(B[0]-A[0])**2+(B[1]-A[1])**2,u=((x-A[0])*(B[0]-A[0])+(y-A[1])*(B[1]-A[1]))/L,Y=Math.round(FL[k]+(FL[k+1]-FL[k])*u),e=R(Y);if(!e)continue;const X=Math.max(e[0]+8,e[1]-(r[1]-x)),p=av(a,W,x,y,12),q2=av(d,1024,X,Y,24);if(p===null||q2===null)continue;const lo=Math.min(...[-60,-40,-20,0,20,40,60].flatMap(v=>[-30,0,30].map(u=>av(d,1024,X+u,Y+v,12)??255)));cells.near.push([x,y,p,q2,lo])}}}
  const wrist=[];for(const [k,f] of [['stand',stand],['sit',sit]]){const d=await raw(f,1024,1536);for(const x of WRIST[k]){let y=1535;while(y>0&&d[(y*1024+x)*4+3]<=128)y--;const v=av(d,1024,x,y-UP);if(v===null)throw Error('앞다리 손목을 찾지 못함: '+k);wrist.push(v)}}
  const light=Math.max(...wrist),own=v=>v[2]>=light-40;   // 가장 밝은 손목과 견준다. 한 자세라도 밝으면 봐주지 않는다
  const o={};for(const k in cells){const c=cells[k];o[k]={칸:c.length,빠짐:+(c.filter(v=>v[2]-v[3]>60).length/c.length*100).toFixed(1),넘침:+(c.filter(v=>(v[4]??v[3])-v[2]>60&&!(k!=='hind'&&own(v))).length/c.length*100).toFixed(1)}}
  // 사라짐: 빠진 칸 가운데 먼 앞다리의 언저리(45px) 어디에도 그만한 짙음이 없는 것. 줄무늬는 자세마다 자리가 어긋나 빠짐이 20%쯤 나오므로(확정 아메리칸 19.4%) 옮길지와 떨어뜨릴지는 이 값으로 정한다
  o.fore.사라짐=+(cells.fore.filter(v=>v[2]-v[3]>60&&!cells.fore.some(u=>Math.hypot(u[0]-v[0],u[1]-v[1])<=45&&u[2]-v[3]<=60)).length/cells.fore.length*100).toFixed(1);
  // 앞다리의 빠짐은 재기만 하고 막지 않는다. 대신 5%를 넘으면 알림에 넣어 보고에 수치가 나오게 한다(12-29 t7m)
  o.알림=[];if(o.fore.빠짐>FORE_MISS)o.알림.push(`먼 앞다리 무늬 빠짐 ${o.fore.빠짐}%(사라짐 ${o.fore.사라짐}%): 막지 않는 항목이라 보고에 적고 눈으로 확인`);if(o.near.빠짐>5)o.알림.push(`가까운 앞다리 무늬 빠짐 ${o.near.빠짐}%: 막지 않는 항목이라 보고에 적고 눈으로 확인`);
  o.손목=wrist.map(Math.round);o.bad=[];if(o.hind.빠짐>5||o.hind.넘침>5)o.bad.push(`먼 뒷다리 무늬가 서기와 다름(빠짐 ${o.hind.빠짐}%, 넘침 ${o.hind.넘침}%)`);if(o.fore.넘침>2)o.bad.push(`먼 앞다리에 없던 짙은 무늬 ${o.fore.넘침}%`);if(o.near.넘침>NEAR)o.bad.push(`가까운 앞다리에 번진 짙은 무늬 ${o.near.넘침}%`);return o}
module.exports={geometry,brim,move,moveFore,seam,check,FORE_MISS,SEAM};
