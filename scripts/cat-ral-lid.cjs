// 랄의 밀도 있는 감은 눈(12-24 가나 님, docs/04_prd.md #eye-volume): node scripts/cat-ral-lid.cjs <저장 폴더> <고치기 전 화면 폴더> [화면이름…]
// 자는 화면 6개(자기·쓰다듬기 잠·숨숨집)를 다시 만들면 옛 이마 줄이 돌아온다. 그다음 cat-ral-brow.py를 body 그림에 적용한다(12-28).
// 고치기 전 화면은 output/지난자료/랄-감은눈-이전-1224/에 있다. 다른 도구로 화면을 다시 만들면 이 명령도 다시 실행한다. cat-ses-lid.cjs에서 갈라졌다
// 방향마다 새로 그린 감은 눈 한 장을 두 눈 자리에만 쓴다. 눈꺼풀 그림이 선까지 통째로 윗눈꺼풀을 따라 내려오므로 선을 따로 긋지 않는다. 뜬 눈은 원화 픽셀 그대로다
const path=require('path'),fs=require('fs'),sharp=require('sharp');
const mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
const un=u=>Buffer.from(u.split(',')[1],'base64'),raw=async b=>{const {data:d,info:{width:w,height:h}}=await sharp(b).ensureAlpha().raw().toBuffer({resolveWithObject:true});return {d,w,h}},png=async(b,w,h)=>'data:image/png;base64,'+(await sharp(b,{raw:{width:w,height:h,channels:4}}).png().toBuffer()).toString('base64');
// 화면에 그대로 들어간다. b=0은 원화, b=1은 새로 그린 감은 눈
// 감는 도중에 뜬 눈의 테두리와 눈꼬리를 제자리에 두면 선이 잔상처럼 남는다. 테두리는 눈과 함께 접고, 비운 자리에는 감은 눈 원화의 털을 제자리에 드러낸다(12-28 가나 님)
function drawEye(E,open,lid,b,out){const [x0,y0,x1,y1]=E.box,w=x1-x0,h=y1-y0,at=(P,x)=>{let i=1;while(i<P.length-1&&x>P[i][0])i++;const a=P[i-1],c=P[i];return a[1]+(c[1]-a[1])*Math.max(0,Math.min(1,(x-a[0])/(c[0]-a[0]||1)))};
  out.set(open);if(b<=0)return out;if(b>=1){out.set(lid);return out}
  // 눈꺼풀이 지나간 자리는 감은 눈 원화의 털을 제자리에 드러낸다. 뜬 눈의 테두리와 눈꼬리는 바깥 윤곽(P만큼 넓힌 눈) 안에서 함께 접힌다. 털은 끌지 않는다
  const L=E.top[0][0],R=E.top.at(-1)[0],PR=E.outer?3:8,PL=8,c0=(L-PL+R+PR)/2,hw=(R-L+PL+PR)/2,V=6,hh=Math.max(...E.bottom.map(v=>v[1]))-Math.min(...E.top.map(v=>v[1])),big=1+2*V/hh,lx=E.line[0][0],rx=E.line.at(-1)[0],q=1-(1-b)**1.35,shut=ss(.94,1,b),n=ss(0,.3,b),thin=1-.72*b,late=ss(.9,1,b),T=E.thick;
  for(let x=x0;x<x1;x++){const xi=(L+R)/2+(x-c0)*(R-L)/2/hw,yc=mix(E.top[0][1],E.top.at(-1)[1],Math.max(0,Math.min(1,(xi-L)/(R-L)))),t=(x-lx)/(rx-lx),wide=t>0&&t<1?Math.sin(Math.PI*t)**.6:0,m=at(E.line,x),top=at(E.top,x),bot=at(E.bottom,x),T2=Math.min(top,yc+(at(E.top,xi)-yc)*big),B2=Math.max(bot,yc+(at(E.bottom,xi)-yc)*big),
      up=Math.min(Math.max(m,top),Math.max(top,mix(top,m,b)-E.dome*wide*(4*b*(1-b))**.75)),lo=Math.max(up,mix(bot,m,q)),U2=up-(top-T2)*thin,D2=lo+(B2-bot)*thin,inn=ss(L-2,L+10,x)*(1-ss(R-10,R+2,x)),F=Math.min(y1-1,B2+24),low=1-ss(.84,1,b),inX=ss(L-1.5+n,L+.5+n,x)*(1-ss(R-.5-n,R+1.5-n,x));
    const px=(S,y,c)=>{const v=Math.max(0,Math.min(h-1.001,y-y0)),j=Math.floor(v),i=(j*w+x-x0)*4+c;return mix(S[i],S[Math.min(i+w*4,S.length-4+c)],v-j)},e=Math.min(5,Math.max(.6,(D2-U2)/4));
    for(let y=y0;y<y1;y++){const i=((y-y0)*w+x-x0)*4,rim=ss(U2-1,U2+e,y)*(1-ss(D2-e,D2+1,y))*(1-late)*ss(.6,3,D2-U2),was=ss(T2-1,T2+5,y)*(1-ss(B2-5,B2+1,y)),near=ss(m-13,m-6,y)*(1-ss(m+9,m+16,y))*(y>m?1-inn:1),k=Math.max(ss(0,.4,b)*(1-near*(1-ss(.84,1,b))),was),hole=inX*ss(-.8,.8,y-up-.6*n)*(1-ss(-.8,.8,y-lo+1.2*n))*(1-shut),
        fy=y<up?T2+(y-U2)*(top-T2)/Math.max(.5,up-U2):y<=lo?top+(y-up)*(bot-top)/Math.max(.5,lo-up):bot+(y-lo)*(B2-bot)/Math.max(.5,D2-lo),sy=y>lo&&y<F?mix(y,m+12+(y-lo)*(F-m-12)/Math.max(1,F-lo),low*Math.max(inn,was)):y,
        ku=(1-ss(T*.55,T,y-up))*(y-up<(lo-up)/2?1:0),kl=(1-ss(T*.35,T*.7,lo-y))*(y-up>=(lo-up)/2?1:0);
      for(let c=0;c<3;c++){const skin=px(lid,sy,c),base=mix(open[i+c],skin,k),eye=mix(mix(open[i+c],px(open,top+y-up,c),ku),px(open,bot+y-lo,c),kl);out[i+c]=Math.round(mix(mix(base,px(open,fy,c),rim),eye,hole))}}}return out}
// 감은 눈 그림: 화면 px에서의 왼쪽 위 자리와 크기. 정면 앉기 원화 기준
const OUT=f=>path.join(__dirname,'../output/네아이-랄-'+f);
const ART={정면:{ref:'정면앉기',at:[0,0]},정면걷기:{ref:'정면걷기',at:[0,0],art:'정면'},오른쪽:{ref:'오른쪽45앉기',at:[0,0]},왼쪽:{ref:'왼쪽45앉기',at:[0,0]},오른쪽90:{ref:'걷기',at:[344,0]},왼쪽90:{ref:'왼쪽걷기',at:[350,0]}},M=[30,38,26];
const EYE=/,EYES=(\[.*?\])(?=,IMG=|;\n)/s,FITS=/const FIT=(\{.*?\}),IMG=(\{.*?\});/s;
// 화면마다 눈 자료가 든 자리: 앉기·식빵·세수는 EYES+IMG, 정면 걷기는 LAY+EYES, 45°·90° 걷기는 FIT.eye·eye2+IMG
const CUT=p=>{const lay=p.match(/,LAY=(\[.*?\]),EYES=/s),m=p.match(EYE);
  if(m){const l=lay&&JSON.parse(lay[1]).find(l=>l.k==='body');return {E:JSON.parse(m[1]),body:l?l.a:JSON.parse(p.match(/[,\s]IMG=(\{.*?\});/s)[1]).body,at:l?l.box:[0,0],put:E=>p.replace(m[0],()=>',EYES='+JSON.stringify(E))}}
  const q=p.match(FITS);if(!q)throw Error('다루지 않는 화면 틀');const F=JSON.parse(q[1]),I=JSON.parse(q[2]);return {E:[F.eye,F.eye2].filter(Boolean).map((e,k)=>({...e,open:I['open'+(k?2:'')],lid:I['lid'+(k?2:'')]})),body:I.body,at:[0,0],put:E=>{E.forEach(({open,lid,...e},k)=>{F['eye'+(k?2:'')]=e;I['open'+(k?2:'')]=open;I['lid'+(k?2:'')]=lid});return p.replace(q[0],()=>`const FIT=${JSON.stringify(F)},IMG=${JSON.stringify(I)};`)}}};
// 정면 밖의 방향: 밝기와 그늘은 새 그림에서, 넓은 털색은 그 화면의 지금 눈꺼풀 털에서 가져온다(눈꺼풀만 노랗거나 분홍빛이 돌지 않게)
async function coat(e,box,B,G){const [x0,y0,x1,y1]=box,w=x1-x0,h=y1-y0,n=w*h,old=await raw(un(e.lid)),[a,b,c,d]=e.box,ref=new Float32Array(n*3),art=new Float32Array(n*3),ok=new Float32Array(n),L=q=>q[0]*.3+q[1]*.59+q[2]*.11;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const X=x+x0,Y=y+y0,i=(y*w+x)*3,inOld=X>=a&&X<c&&Y>=b&&Y<d;ok[y*w+x]=B.d[(Y*B.w+X)*4+3]>250?1:0;for(let k=0;k<3;k++){ref[i+k]=inOld?old.d[((Y-b)*(c-a)+X-a)*4+k]:B.d[(Y*B.w+X)*4+k];art[i+k]=G(X,Y,k)}}
  const blur=(v,s)=>{const r=Math.ceil(s*2.5),g=Array.from({length:2*r+1},(_,i)=>Math.exp(-((i-r)**2)/2/s/s)),pass=(v,dx,dy)=>{const o=new Float32Array(n);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let t=0;for(let q=-r;q<=r;q++){const X=x+q*dx,Y=y+q*dy;if(X>=0&&Y>=0&&X<w&&Y<h)t+=v[Y*w+X]*g[q+r]}o[y*w+x]=t}return o};return pass(pass(v,1,0),0,1)},W=blur(ok,12),out=new Float32Array(n*3),lum=[];
  for(let i=0;i<n;i++)if(ok[i])lum.push(L(ref.subarray(i*3,i*3+3))-L(art.subarray(i*3,i*3+3)));lum.sort((p,q)=>p-q);const up=lum[lum.length>>1],C=[0,1,2].map(k=>{const v=new Float32Array(n);for(let i=0;i<n;i++)v[i]=ok[i]*((ref[i*3+k]-L(ref.subarray(i*3,i*3+3)))-(art[i*3+k]-L(art.subarray(i*3,i*3+3))));return blur(v,12)});
  for(let i=0;i<n;i++)for(let k=0;k<3;k++)out[i*3+k]=art[i*3+k]+up+(W[i]?C[k][i]/W[i]:0);return out}
// 몸 그림이 화면의 일부 자리에만 놓인 틀(정면 걷기)은 화면 좌표로 옮겨 놓고 맞춘다
async function place(b,[x,y]){if(!x&&!y)return b;const w=b.w+x,h=b.h+y,d=Buffer.alloc(w*h*4);for(let j=0;j<b.h;j++)b.d.copy(d,((j+y)*w+x)*4,j*b.w*4,(j+1)*b.w*4);return {d,w,h}}
async function fit(side,from){const {ref,at,art=side}=ART[side],p=fs.readFileSync(path.join(from,`네아이-랄-${ref}.html`),'utf8'),{E,body,at:off0}=CUT(p),B=await place(await raw(un(body)),off0),src=await sharp(OUT(`감은눈-${art}.png`)).png().toBuffer();let S=1024,a=null;const at0=1,lum=(q,i)=>q[i]*.3+q[i+1]*.59+q[i+2]*.11;
  // 두 눈 사이 아래(코·입·수염)에서 그림의 자리를 맞춘다
  const ys=E.flatMap(e=>e.line.map(q=>q[1])),xs=E.flatMap(e=>e.line.map(q=>q[0])),X0=Math.round(Math.min(...xs)),X1=Math.round(Math.max(...xs)),Y0=Math.round(Math.max(...ys))+14,Y1=Y0+90;let best=[1e18,0,0,1024];const top=Math.round(Math.min(...E.flatMap(e=>e.top.map(q=>q[1])))),zone=[[X0-40,Y0,X1+40,Y1],[X0-20,top-75,X1+20,top-28]];
  const cost=(im,S,dx,dy,st)=>{let s=0,n=0;for(const [l,u,r,d] of zone)for(let y=u;y<d;y+=st)for(let x=l;x<r;x+=st){const i=(y*B.w+x)*4,j=((y-at[1]+dy)*S+x-at[0]+dx)*4;if(B.d[i+3]<250||!(im.d[j+3]>250))continue;s+=Math.abs(lum(B.d,i)-lum(im.d,j));n++}return n>500/st?s/n:1e9};
  const ims={},get=async S=>ims[S]??=await raw(await sharp(src).resize(S,S,{kernel:'lanczos3'}).png().toBuffer());
  for(let q=side==='정면걷기'?920:944;q<=1048;q+=8){const im=await get(q),[u,v]=side==='정면걷기'?[Math.round((q-1024)/2)-34,Math.round((q-1024)/2)-61]:[0,0],G=[];for(let dy=-64;dy<=64;dy+=4)for(let dx=-64;dx<=64;dx+=4)G.push([dx+u-u%4,dy+v-v%4]);for(const [dx,dy] of G){const s=cost(im,q,dx,dy,6);if(s<best[0])best=[s,dx,dy,q]}}
  const c0=best;best=[1e18,0,0,0];for(let q=c0[3]-8;q<=c0[3]+8;q+=2){const im=await get(q);for(let dy=c0[2]-6;dy<=c0[2]+6;dy++)for(let dx=c0[1]-6;dx<=c0[1]+6;dx++){const s=cost(im,q,dx,dy,3);if(s<best[0])best=[s,dx,dy,q]}}
  S=best[3];a=await get(S);console.log(side,'배율',(S/1024).toFixed(3));
  const [err,dx,dy]=best,out=[],on=(x,y)=>a.d[((y-at[1]+dy)*S+x-at[0]+dx)*4+3]>250;
  // 새 그림의 얼굴 윤곽이 원화보다 안쪽이면 같은 줄의 안쪽 털을 거울처럼 접어 쓴다(옛 눈 테두리가 남지 않게)
  const fold=false,inside=(x,y)=>{let X=x;while(X>x-50&&!(on(X,y)&&on(X+3,y)))X--;return X<=x-50?-1:X===x?x:X-(x-X)},G=(x,y,c)=>a.d[((y-at[1]+dy)*S+(fold?Math.max(0,inside(x,y)):x)-at[0]+dx)*4+c],good=(x,y)=>fold?inside(x,y)>=0:on(x,y);
  for(const [k,e] of E.entries()){const P=[...e.top,...e.bottom],l=Math.min(...P.map(q=>q[0])),r=Math.max(...P.map(q=>q[0])),t=Math.min(...P.map(q=>q[1])),b=Math.max(...P.map(q=>q[1])),noseSide=E.length<2?r:k?l:r,inner=Math.min(24,M[0]),box=[l-(E.length>1&&k?inner:M[0]),t-M[1],r+(E.length>1&&!k?inner:M[0]),b+M[2]].map(Math.round),w=box[2]-box[0],h=box[3]-box[1];
    const wgt=(x,y)=>{const u=2*(x-box[0]+.5)/w-1,v=2*(y-box[1]+.5)/h-1;return 1-ss(.74,.99,(Math.abs(u)**2.6+Math.abs(v)**2.6)**(1/2.6))},open=Buffer.alloc(w*h*4),lid=Buffer.alloc(w*h*4),d=[[],[],[]];
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const f=wgt(x+box[0],y+box[1]),i=((y+box[1])*B.w+x+box[0])*4;if(f<.02||f>.6||B.d[i+3]<250)continue;for(let c=0;c<3;c++)d[c].push(B.d[i+c]-G(x+box[0],y+box[1],c))}
    const off=d.map(q=>q.sort((a,b)=>a-b)[q.length>>1]),tone=null;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const X=x+box[0],Y=y+box[1],i=(Y*B.w+X)*4,j=(y*w+x)*4,f=B.d[i+3]>(fold?8:250)&&good(X,Y)?wgt(X,Y):0;for(let c=0;c<3;c++){open[j+c]=B.d[i+c];lid[j+c]=Math.max(0,Math.min(255,Math.round(mix(B.d[i+c],tone?tone[(y*w+x)*3+c]:G(X,Y,c)+off[c],f))))}open[j+3]=lid[j+3]=B.d[i+3]}
    // 45°의 먼 눈: 새 그림의 얼굴 윤곽 가까이와 눈꼬리 바깥은 고치기 전 눈꺼풀의 털을 그대로 쓴다(네모난 자국·옛 눈 테두리가 남지 않게)
    if(fold&&k){const [ex,ey]=e.line.at(-1),old=await raw(un(e.lid)),[a0,b0,c0,d0]=e.box;for(let y=0;y<h;y++){const Y=y+box[1];let edge=box[2];while(edge>box[0]&&!on(edge,Y))edge--;for(let x=0;x<w;x++){const X=x+box[0],p=(y*w+x)*4,f=Math.max(ss(edge-13,edge-4,X),ss(ex-5,ex+4,X)*(1-ss(16,30,Math.abs(Y-ey))));if(!f)continue;const inOld=X>=a0&&X<c0&&Y>=b0&&Y<d0,q=((Y-b0)*(c0-a0)+X-a0)*4,i=(Y*B.w+X)*4;for(let c=0;c<3;c++)lid[p+c]=Math.round(mix(lid[p+c],inOld?old.d[q+c]:B.d[i+c],f))}}}
    // 새 그림의 감은 선을 따라 눈꺼풀이 닿는 자리를 다시 잰다
    const line=e.line.map(([x,y])=>{const xi=Math.round(x);let s=0,v=0;for(let z=-13;z<=13;z++){const j=(Math.round(y)+z-box[1])*w+xi-box[0];let g=0;for(let q=-1;q<2;q++)g+=lum(lid,(j+q)*4)/3;const m=Math.max(0,150-g)**2;s+=m;v+=m*(Math.round(y)+z)}return [x,s>800?v/s:null,y]}),ok=line.filter(q=>q[1]!=null);
    const L2=line.map(([x,v,y],i)=>{if(v!=null)return [x,v];let n=ok[0];for(const o of ok)if(Math.abs(o[0]-x)<Math.abs(n[0]-x))n=o;return [x,y+n[1]-n[2]]}),sm=L2.map((q,i)=>i&&i<L2.length-1?[q[0],+((L2[i-1][1]+2*q[1]+L2[i+1][1])/4).toFixed(2)]:[q[0],+q[1].toFixed(2)]);
    const keep={...e,outer:k,thick:7,dome:+(.395*(b-t)).toFixed(2)};out.push({...keep,box,line:sm,open:await png(open,w,h),lid:await png(lid,w,h)});out.at(-1).note={색차:off.map(Math.round),선이동:+Math.max(...sm.map((q,i)=>Math.abs(q[1]-e.line[i][1]))).toFixed(1)}}
  return {eyes:out,err:+err.toFixed(2),move:[dx,dy]}}
const code=(h,name='drawEye')=>{const a=h.indexOf(`function ${name}(`),z=h.indexOf(name==='drawEye'?'\nfunction check(':'\nfunction tiltMap(',a);if(a<0||z<a)throw Error('화면 틀이 달라짐: 눈');return h.slice(0,a)+drawEye.toString().replace('drawEye',name)+h.slice(z)};
const sane=h=>{for(const m of h.matchAll(/<script>(.*?)<\/script>/gs))new Function(m[1]);return h};   // 깨진 화면은 저장하지 않는다
// 얼굴이 같은 화면: [방향, 옮길 거리]
const F=['정면',0,0],SR=['오른쪽',0,0],SL=['왼쪽',0,0],LR=['오른쪽',344,70],LL=['왼쪽',382,63];
const PAGES={정면앉기:F,오른쪽45앉기:SR,왼쪽45앉기:SL,오른쪽식빵:LR,왼쪽식빵:LL,정면걷기:['정면걷기',0,0],오른쪽45걷기:['오른쪽',194,-58],왼쪽45걷기:['왼쪽',214,-65],걷기:['오른쪽90',0,0],왼쪽걷기:['왼쪽90',0,0],'세수-정면':F,'세수-오른쪽':SR,'세수-왼쪽':SL,'쓰다듬기-정면':F,'쓰다듬기-식빵-오른쪽':LR,'쓰다듬기-식빵-왼쪽':LL,'츄르-오른쪽':LR,'츄르-왼쪽':LL};
// 자리만 옮긴 눈. 얼굴 픽셀이 다르면 멈춘다
async function move(eyes,body,[bx,by],dx,dy){const out=[];let worst=0;for(const e of eyes){const [x0,y0,x1,y1]=e.box,w=x1-x0,h=y1-y0,o=(await raw(un(e.open))).d,l=(await raw(un(e.lid))).d,open=Buffer.alloc(w*h*4),lid=Buffer.alloc(w*h*4),S=P=>P.map(([x,y])=>[+(x+dx).toFixed(2),+(y+dy).toFixed(2)]);
  if(x0+dx<bx||y0+dy<by||x1+dx-bx>body.w||y1+dy-by>body.h)throw Error('눈 자리가 몸 그림을 벗어남');
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,j=((y+y0+dy-by)*body.w+x+x0+dx-bx)*4,use=[0,1,2].some(c=>o[i+c]!==l[i+c]);for(let c=0;c<4;c++){open[i+c]=body.d[j+c];lid[i+c]=use&&c<3?l[i+c]:body.d[j+c];if(use&&o[i+3])worst=Math.max(worst,Math.abs(body.d[j+c]-o[i+c]))}}
  out.push({...e,box:[x0+dx,y0+dy,x1+dx,y1+dy],top:S(e.top),bottom:S(e.bottom),line:S(e.line),open:await png(open,w,h),lid:await png(lid,w,h)})}
  if(worst>0)throw Error('얼굴이 기준 화면과 다름 '+worst);return out}
const webp=async(b,w,h)=>'data:image/webp;base64,'+(await sharp(b,{raw:{width:w,height:h,channels:4}}).webp({lossless:true,exact:true}).toBuffer()).toString('base64');
const was=p=>{const a=p.indexOf('function drawEye(');return new Function('mix','ss',p.slice(a,p.indexOf('\nfunction check(',a))+';return drawEye')(mix,ss)};   // 그 화면에 들어 있던 눈 코드
async function face(p,name,eyes){const [,dx,dy]=PAGES[name],c=CUT(p),body=await raw(un(c.body)),E=await move(eyes,body,c.at,dx,dy);let h=code(c.put(E));
  // 세수: 씻는 동안의 몸 그림에는 감은 눈이 이미 들어 있어 그 자리도 바꾼다
  const g=h.match(/const GR=\{"base":"([^"]+)"/);if(g){const b=await raw(un(g[1])),old=Buffer.from(body.d),done=new Uint8Array(b.w*b.h);for(const e of c.E){const w=e.box[2]-e.box[0],hh=e.box[3]-e.box[1],q=was(p)(e,(await raw(un(e.open))).d,(await raw(un(e.lid))).d,1,Buffer.alloc(w*hh*4));for(let y=0;y<hh;y++)q.copy(old,((y+e.box[1])*b.w+e.box[0])*4,y*w*4,(y+1)*w*4)}
    let worst=0;for(const e of E){const w=e.box[2]-e.box[0],l=drawEye(e,(await raw(un(e.open))).d,(await raw(un(e.lid))).d,1,Buffer.alloc(w*(e.box[3]-e.box[1])*4));for(let y=e.box[1];y<e.box[3];y++)for(let x=e.box[0];x<e.box[2];x++){const k=(y*b.w+x)*4,i=((y-e.box[1])*w+x-e.box[0])*4;if(!b.d[k+3])continue;for(let n=0;n<3;n++){worst=Math.max(worst,Math.abs(b.d[k+n]-old[k+n]));b.d[k+n]=l[i+n]}}}
    if(worst>2)throw Error('씻는 몸 그림의 눈 자리가 예상과 다름 '+worst);h=h.replace(g[1],()=>'@BASE@').replace('@BASE@',await webp(b.d,b.w,b.h))}
  return h}
// 고개를 숙인 물 마시기: 앉은 자세의 새 눈을 머리 각도로 돌려 얹는다(cat-ses-eye.cjs의 tilt와 같은 방법)
async function tilt(p,eyes){const c=CUT(p),A=JSON.parse(p.match(/tiltMap\(e,(\{[^}]*\})\)/)[1]),k=Math.cos(A.a),n=Math.sin(A.a),body=sharp(un(c.body)).ensureAlpha(),out=[];
  for(const e of eyes){const [x0,y0,x1,y1]=e.box,P=[[x0,y0],[x1,y0],[x0,y1],[x1,y1]].map(([x,y])=>[A.to[0]+(x-A.from[0])*k-(y-A.from[1])*n,A.to[1]+(x-A.from[0])*n+(y-A.from[1])*k]),X=P.map(q=>q[0]),Y=P.map(q=>q[1]),box=[Math.floor(Math.min(...X)),Math.floor(Math.min(...Y)),Math.ceil(Math.max(...X)),Math.ceil(Math.max(...Y))],open='data:image/png;base64,'+(await body.clone().extract({left:box[0],top:box[1],width:box[2]-box[0],height:box[3]-box[1]}).png().toBuffer()).toString('base64');out.push({box,open,lid:open,up:e})}
  return code(c.put(out),'eyeUpright')}
// 스크래쳐·땅콩 쫓기: D.eyes의 서기·낮춘 자세 두 벌. 걷기 화면에서 온 눈을 같은 거리만큼 옮긴다
async function two(p,eyes,walk){const m=p.match(/"eyes":(\[.*?\]),"tail":/s),D=JSON.parse(m[1]),out=[];if(p.split(m[0]).length!==2)throw Error('눈 자료가 하나가 아님');
  const M=JSON.parse(p.match(/const D=\{.*?\},IMG=(\{.*?\}),BOARD=/s)?.[1]||p.match(/IMG=(\{"stand".*?\})[,;]/s)[1]),pic={stand:await raw(un(M.stand)),low:await raw(un(M.near))};
  for(const [i,e] of eyes.entries()){const q={...e};delete q.open;delete q.lid;const w=e.box[2]-e.box[0],h=e.box[3]-e.box[1],o=(await raw(un(e.open))).d,l=(await raw(un(e.lid))).d;q.w=w;q.h=h;
    for(const k of ['stand','low']){const s=D[i][k],dx=s.at[0]-walk[i].box[0],dy=s.at[1]-walk[i].box[1],b=pic[k],open=Buffer.alloc(w*h*4),lid=Buffer.alloc(w*h*4);let worst=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const a=(y*w+x)*4,j=((y+e.box[1]+dy)*b.w+x+e.box[0]+dx)*4,use=[0,1,2].some(c=>o[a+c]!==l[a+c]);for(let c=0;c<4;c++){open[a+c]=b.d[j+c];lid[a+c]=use&&c<3?l[a+c]:b.d[j+c];if(use&&c<3&&o[a+3]>200)worst=Math.max(worst,Math.abs(b.d[j+c]-o[a+c]))}}
      if(worst>12)throw Error(`${k} 눈 ${i} 얼굴이 걷기 화면과 다름 ${worst}`);q[k]={at:[e.box[0]+dx,e.box[1]+dy],open:await png(open,w,h),lid:await png(lid,w,h)}}out.push(q)}
  return p.replace(m[0],()=>`"eyes":${JSON.stringify(out)},"tail":`)}
// 바탕 화면(다른 함수가 바로 뒤에 오는 틀)에서 drawEye를 모두 바꾼다
const every=h=>{let i=0;for(;;){const a=h.indexOf('function drawEye(',i);if(a<0)return h;const z=h.indexOf('return out}',a)<h.indexOf('}}}return out}',a)?h.indexOf('}}}return out}',a)+13:h.indexOf('return out}',a)+11;h=h.slice(0,a)+drawEye.toString()+h.slice(z);i=a+drawEye.toString().length}};
// 자는 얼굴: 두 눈 자리만 새 그림으로 바꾼다. 나머지는 원화 픽셀 그대로다
const NAP={"오른쪽":[[[957,508],[964,483],[984,466],[1014,458],[1044,466],[1069,488],[1087,513],[1092,543],[1087,573],[1071,595],[1049,604],[1019,600],[989,578],[964,543]],[[1151,605],[1153,580],[1169,558],[1191,540],[1223,533],[1250,535],[1274,550],[1286,575],[1285,605],[1272,630],[1248,647],[1213,655],[1180,653],[1156,640]]],"왼쪽":[[[588,517],[581,492],[561,475],[531,467],[501,475],[476,497],[458,522],[453,552],[458,582],[474,604],[496,613],[526,609],[556,587],[581,552]],[[385,594],[383,569],[367,547],[346,529],[315,522],[289,524],[265,539],[254,564],[255,594],[268,619],[291,636],[325,644],[357,642],[380,629]]]};
const REST=Object.fromEntries(['오른쪽','왼쪽'].flatMap(s=>[s+'자기','쓰다듬기-잠-'+s,'숨숨집-'+s].map(k=>[k,s]))),napDone={};
const nap=(side,from)=>napDone[side]??=(async()=>{const u=fs.readFileSync(path.join(from,`네아이-랄-${side}자기.html`),'utf8').match(/"body":"(data:image\/[^"]+)"/)[1],B=await raw(un(u)),ox=side==='오른쪽'?512:0,src=await sharp(OUT(`감은눈-${side}자기.png`)).png().toBuffer(),lum=(q,i)=>q[i]*.3+q[i+1]*.59+q[i+2]*.11,out=Buffer.from(B.d);let S,a,best=[1e18,0,0,1024];
  const P=NAP[side].flat(),X=P.map(q=>q[0]),Y=P.map(q=>q[1]),x0=Math.min(...X),x1=Math.max(...X),y0=Math.min(...Y),y1=Math.max(...Y);
  const ims={},get=async S=>ims[S]??=await raw(await sharp(src).resize(S,S,{kernel:'lanczos3'}).png().toBuffer()),cost=(im,S,dx,dy,st)=>{let s=0,n=0;for(const [l,u,r,d] of [[x0+40,y1+5,x1-40,y1+95],[x0+20,y0-90,x1-20,y0-30]])for(let y=u;y<d;y+=st)for(let x=l;x<r;x+=st){const i=(y*B.w+x)*4,j=((y+dy)*S+x-ox+dx)*4;if(B.d[i+3]<250||!(im.d[j+3]>250))continue;s+=Math.abs(lum(B.d,i)-lum(im.d,j));n++}return n>500/st?s/n:1e9};
  for(let q=968;q<=1032;q+=8){const im=await get(q);for(let dy=-32;dy<=32;dy+=4)for(let dx=-32;dx<=32;dx+=4){const s=cost(im,q,dx,dy,6);if(s<best[0])best=[s,dx,dy,q]}}
  const c0=best;best=[1e18,0,0,0];for(let q=c0[3]-8;q<=c0[3]+8;q+=2){const im=await get(q);for(let dy=c0[2]-6;dy<=c0[2]+6;dy++)for(let dx=c0[1]-6;dx<=c0[1]+6;dx++){const s=cost(im,q,dx,dy,3);if(s<best[0])best=[s,dx,dy,q]}}
  S=best[3];a=await get(S);console.log(side,'잠 배율',(S/1024).toFixed(3));
  const [err,dx,dy]=best,note=[];for(const Q of NAP[side]){const m=await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${B.w}" height="${B.h}"><rect width="100%" height="100%" fill="#000"/><polygon points="${Q.join(' ')}" fill="#fff" stroke="#fff" stroke-width="44" stroke-linejoin="round"/></svg>`)).blur(7).extractChannel(0).raw().toBuffer(),d=[[],[],[]];
    const go=f=>{for(let y=y0-70;y<y1+70;y++)for(let x=x0-70;x<x1+70;x++){const k=y*B.w+x,i=k*4,j=((y+dy)*S+x-ox+dx)*4;if(m[k]&&B.d[i+3]>250&&a.d[j+3]>250)f(m[k]/255,i,j)}};go((f,i,j)=>{if(f>.02&&f<.6)for(let c=0;c<3;c++)d[c].push(B.d[i+c]-a.d[j+c])});const off=d.map(q=>q.sort((a,b)=>a-b)[q.length>>1]);note.push(off);go((f,i,j)=>{for(let c=0;c<3;c++)out[i+c]=Math.max(0,Math.min(255,Math.round(mix(out[i+c],a.d[j+c]+off[c],f))))})}
  return {old:B.d,url:await webp(out,B.w,B.h),note:`자리 ${dx},${dy} 차이 ${err.toFixed(2)} 색차 ${JSON.stringify(note)}`}})();
async function rest(p,name,from){const {old,url,note}=await nap(REST[name],from),u=p.match(/"body":"(data:image\/[^"]+)"/)[1];if(p.split(u).length!==2)throw Error('몸 그림이 하나가 아님');const b=await raw(un(u));if(b.d.length!==old.length)throw Error('몸 그림 크기가 다름');for(let i=0;i<old.length;i+=4)if(old[i+3]&&[0,1,2,3].some(c=>old[i+c]!==b.d[i+c]))throw Error('자는 몸 그림이 자기 화면과 다름');console.log(name,note);return p.replace(u,()=>url)}
module.exports={fit,drawEye,CUT,ART,PAGES};
if(require.main===module)(async()=>{const [to,from,...names]=process.argv.slice(2),fits={},get=s=>fits[s]??=fit(s,from).then(r=>{console.log(s,'자리',r.move.join(),'차이',r.err,JSON.stringify(r.eyes.map(e=>e.note)));r.eyes.forEach(e=>delete e.note);return r.eyes}),read=n=>fs.readFileSync(path.join(from,`네아이-랄-${n}.html`),'utf8');
  const all=[...Object.keys(PAGES),...Object.keys(REST)];
  const one=async n=>{const p=read(n);return REST[n]?rest(p,n,from):face(p,n,await get(PAGES[n][0]))};
  const r=await Promise.allSettled((names.length?names:all).map(async n=>{fs.writeFileSync(path.join(to,`네아이-랄-${n}.html`),sane(await one(n)));return n}));r.forEach((q,i)=>{if(q.reason){console.error((names.length?names:all)[i],q.reason.message);process.exitCode=1}});console.log('저장',r.filter(q=>!q.reason).length)})().catch(e=>{console.error(e);process.exitCode=1});
