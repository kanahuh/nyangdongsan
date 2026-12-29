// 새 아이 스크래쳐(22번)의 움직이는 화면. cat-scratch.cjs --join 이 부른다
// 확정 45° 서기 → 눈을 감은 순간 낮춘 자세로 바꿈 → 길게 두 번, 짧게 네 번 긁기 → 쉬며 눈을 감은 순간 서기로(docs/04_prd.md #pose-scratch, #pose-change). 박자는 확정된 곤지 스크래쳐와 같다
const fs=require('fs'),path=require('path'),sharp=require('sharp'),R=require('./cat-rig.cjs'),D=require('./cat-diag.cjs'),A=require('./cat-four-act.cjs');
const root=path.join(__dirname,'..'),K=4.06,W=1536,H=1400,X0=680,Y0=1366,T=Math.SQRT1_2,lim=(v,a,b)=>Math.max(a,Math.min(b,v)),ss=(a,b,x)=>{x=lim((x-a)/(b-a),0,1);return x*x*(3-2*x)};
// 발이 닿을 수 있는 골판지 면(scratcher-oval.png 1774×887의 px). 위쪽의 매끈한 띠(y 250~330)는 뒤쪽 안벽이라 딛지 않는다(docs/04_prd.md #scratch-surface, 12-23 가나 님)
const SURF=[[165,425],[200,392],[260,362],[330,344],[420,333],[560,329],[1200,329],[1340,333],[1440,346],[1520,368],[1580,396],[1600,415],[1560,440],[1480,466],[1380,484],[1200,488],[560,488],[400,484],[290,468],[210,447]],BACK=22;
const inSurf=(x,y)=>{let h=false,d=1e9;for(let i=0;i<SURF.length;i++){const a=SURF[i],b=SURF[(i+1)%SURF.length],l=(b[0]-a[0])**2+(b[1]-a[1])**2,t=lim(((x-a[0])*(b[0]-a[0])+(y-a[1])*(b[1]-a[1]))/l,0,1);d=Math.min(d,Math.hypot(x-a[0]-t*(b[0]-a[0]),y-a[1]-t*(b[1]-a[1])));if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])h=!h}return h?d:-d};
// BACKFOOT: 서기의 뒷발이 더 뒤에 놓여 판을 뒤로 물리는 아이와 판의 x. RUMP: 꼬리 밑동 옆에 서기의 엉덩이 털이 딸려 오는 아이(등 쪽만), COLLAR: 양쪽 모두 딸려 와 꼬리를 28px 내려 몸 뒤에 숨기는 아이
const BACKFOOT={브리티시:-112,고등어:-112,치즈:-116,터키시앙고라:-112,랙돌:-112,노르웨이숲:-112,페르시안:-112},RUMP=new Set(['브리티시','고등어단색','아메리칸']),COLLAR=new Set(['턱시도','젖소','젖소왼','카오스','카오스왼','먼치킨']),ROOT={랙돌:{end:[-6,2]},노르웨이숲:{cut:[-137,204,-96,221],move:[14,20]},페르시안:{cut:[-144,208,-88,219],move:[12,28]}};   // ROOT: 장모종 꼬리 밑동에 딸려 온 서기의 엉덩이 털을 지운다. end 는 꼬리 방향, cut 은 꼬리와 엉덩이가 만나는 선(그 아래를 지움), move 는 꼬리를 내린 px
// THROAT: 확정 머리에 서기의 목털이 딸려 와 턱 아래로 삐져나오는 아이. 턱선 아래에서 새 몸 밖으로 나온 털만 지운다
const THROAT=new Set(['아메리칸','샴','젖소왼','카오스','카오스왼']),EARS2=new Set(['카오스왼']),SCRUFF=new Set(['젖소','젖소왼','삼색왼']);   // SCRUFF: 목덜미에 서기의 검은 무늬 조각이 남는 아이. EARS2: 후보의 귀가 확정 귀 밖으로 비쳐 두 겹으로 보이는 아이
// 장모종: 새로 그린 몸통 털은 물결이 서기보다 진하게 나온다. 폭(px)마다 명암을 확정 서기만큼 낮춘다. 다리와 얼굴은 건드리지 않는다(12-24 가나 님)
const RECT={stand:[[-124,205,-25,122],[-16,183,68,119]],low:[[-131,202,-15,126],[30,128,108,74]]};   // 몸통, 어깨·가슴 [왼 위 오른 아래]
async function calm(B,GW,GH,gy0,st,sole){const BAND=[2,4,8,16,32],lumOf=(d,n)=>{const v=new Float32Array(n),a=new Float32Array(n);for(let i=0;i<n;i++){a[i]=d[i*4+3]/255;v[i]=(d[i*4]*3+d[i*4+1]*6+d[i*4+2])/10}return {v,a}};
  const split=({v,a},w,h)=>{const m=v.map((q,i)=>q*a[i]),L=BAND.map(s=>{const x=gauss(m,w,h,s),y=gauss(a,w,h,s);return x.map((q,i)=>y[i]>.005?q/y[i]:0)});return BAND.slice(1).map((_,k)=>L[k].map((q,i)=>q-L[k+1][i]))};
  const rms=(d,w,[l,u,r,b],ox,oy)=>{let e=0,n=0;for(let y=Math.round(oy-u*K);y<oy-b*K;y+=2)for(let x=Math.round(ox+l*K);x<ox+r*K;x+=2){e+=d[y*w+x]**2;n++}return Math.sqrt(e/n)};
  const S=split(lumOf(st,1024*1536),1024,1536),q=lumOf(B,GW*GH),v0=q.v.slice(),log=[];
  // 폭끼리 겹쳐 한 번에 맞지 않으므로 되풀이한다. 중간에 반올림하면 작은 조정이 사라져 마지막에 한 번만 옮긴다
  for(let n=0;n<5;n++){const C=split(q,GW,GH),R=S.map((s,k)=>[0,1].map(j=>rms(s,1024,RECT.stand[j],D.X0,sole)/rms(C[k],GW,RECT.low[j],X0,gy0)));log.push(R.map(r=>r.map(v=>+v.toFixed(2))));if(n===4)break;
    for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){const i=y*GW+x;if(q.a[i]<.03)continue;const ux=(x-X0)/K,uy=(gy0-y)/K,g=ss(0,40,ux),w=(ss(80,112,uy)*(1-g)+ss(52,76,uy)*g)*q.a[i];if(!w)continue;let c=0;for(let k=0;k<4;k++)c+=C[k][i]*(1-R[k][0]*(1-g)-R[k][1]*g);q.v[i]-=c*w}}
  for(let i=0;i<GW*GH;i++){const c=q.v[i]-v0[i];if(c)for(let k=0;k<3;k++)B[i*4+k]=lim(Math.round(B[i*4+k]+c),0,255)}
  return [log[0],log.at(-1)]}
// 넓은 흐림도 정확하도록 실수로 계산한다
function gauss(u,w,h,s){const r=Math.ceil(s*3),k=Array.from({length:2*r+1},(_,i)=>Math.exp(-((i-r)**2)/2/s/s)),z=k.reduce((a,b)=>a+b),a=new Float32Array(w*h),o=new Float32Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let q=0;for(let i=-r;i<=r;i++){const p=x+i;if(p>=0&&p<w)q+=u[y*w+p]*k[i+r]}a[y*w+x]=q/z}for(let y=0;y<h;y++)for(let i=-r;i<=r;i++){const p=y+i;if(p<0||p>=h)continue;const g=k[i+r]/z;for(let x=0;x<w;x++)o[y*w+x]+=a[p*w+x]*g}return o}
// 사진 아이는 이름별 설정이 없다. 먼저 재 보고 걸린 것만 확정 아이에게 쓰던 정리(EARS2·COLLAR)를 켠다. 정리한 뒤에도 걸리면 떨어진다
async function join(o){const fix=[];if(R.PHOTO&&!process.env.SPILL){const m=await merge(o,true);if(m.겹볼>CHEEKMAX){CHEEKS.add(o.name);fix.push('먼 볼')}if(m.겹귀>EARMAX){EARS2.add(o.name);fix.push('귀')}if(m.꼬리털>TAILMAX){COLLAR.add(o.name);fix.push('꼬리 밑동')}}const q=await merge(o,!!process.env.SPILL);return fix.length?{...q,정리:fix}:q}
// 12-29 기준: 확정 27장은 겹귀 15 이하·꼬리털 283 이하·겹볼 14 이하(장모종은 볼털이 길어 834 이하), 아메리칸 무늬 시험의 첫 장은 1354·724·1651
const EARMAX=200,TAILMAX=450,CHEEKMAX=R.LONG?1200:300,CHEEKS=new Set();   // CHEEKS: 먼 볼 밖으로 비친 후보를 턱 위까지 걷어 낸다
async function merge({name,sole,pick,mirror},only){const S=require('./cat-scratch.cjs'),bad=[],GR=S.GR,TR=S.PLUSH?31:S.LONG?27:17,UP=R.PHOTO?10:0,BOARD_AT=[BACKFOOT[name]||-106,928-Math.round((GR+UP)*K)],soles={},file=k=>path.join(root,`output/새아이-${name}-${k}.png`);
  const p45=fs.readFileSync(path.join(root,`output/새아이-${name}-오른쪽45.html`),'utf8'),FIT=JSON.parse(p45.match(/FIT=(\{.*?\}),IMG=/)[1]),LID=JSON.parse(p45.match(/\/\*lid\*\/(\[\[.*?\]\])\/\*lid\*\//)[1]),i0=p45.indexOf('vec4 lid('),lid=p45.slice(i0,p45.indexOf('void main(){vec2 s=v/',i0));if(i0<0)throw Error('45° 걷기의 눈꺼풀 코드를 찾지 못함');
  const EY=FIT.eyes.map((e,i)=>({E:e.eye,L:e.line,T:LID[i].slice(0,3),S:LID[i].slice(3)}));
  const b=await sharp(pick).ensureAlpha().raw().toBuffer({resolveWithObject:true});if(b.info.width!==S.W||b.info.height!==S.H)throw Error('후보 크기 '+b.info.width+'×'+b.info.height);
  const [h,c,st,sc]=await Promise.all([S.placed('몸',sole,7),S.placed('눈감음',sole,7),S.stand('몸'),S.stand('눈감음')]),far=await sharp(Buffer.from(p45.match(/"far":"data:image\/[a-z]+;base64,([^"]+)/)[1],'base64')).ensureAlpha().raw().toBuffer({resolveWithObject:true}).then(q=>{if(q.info.width!==1024||q.info.height!==1536)throw Error('먼 다리 크기 '+q.info.width+'×'+q.info.height);return q.data}),B=b.data,GW=S.W,GH=S.H,DY=Y0-S.GY,lum=(d,i)=>(d[i]*3+d[i+1]*6+d[i+2])/10*d[i+3]/255;
  // 사진 아이는 서기·걷기의 다리가 10 짧다(docs/04_prd.md #photo-cat-legs). 45° 화면에서 가져온 먼 다리는 이미 줄어 있으므로 가까운 다리와 긁는 그림도 같은 함수로 줄이고, 판과 그림자(UP)를 그만큼 올린다
  if(UP){for(const d of [st,sc])R.trimLegs(d,1024,1536,K,sole);R.trimLegs(B,GW,GH,K,S.GY)}
  const lift=J=>UP?Object.fromEntries(Object.entries(J).map(([k,[x,y]])=>[k,[x,y>=100?y:y<=24?y+UP:100-(100-y)*(76-UP)/76]])):J;
  // 후보의 머리를 확정 머리에 맞춘다(정수 이동만)
  let best=[1e18];const hx=Math.round(X0+(S.HD[0]+45)*K),hy=Math.round(S.GY-(235+S.HD[1])*K);const HX=GR?-16:0;   // 먼치킨은 확정 서기의 머리가 4칸(16px) 앞에 있다(cat-diag.cjs HX)
  for(let dy=-24;dy<=24;dy++)for(let dx=HX-24;dx<=HX+24;dx++){let e=0;for(let y=hy-150;y<hy+130;y+=6)for(let x=hx-150;x<hx+150;x+=6){const o=y*GW+x;if(h.m[o]<250)continue;const q=lum(h.d,o*4)-lum(B,((y+dy)*GW+x+dx)*4);e+=q*q}if(e<best[0])best=[e,dx,dy]}
  const [,mx,my]=best;if(Math.hypot(mx-HX,my)>22)bad.push('머리 자리를 맞추지 못함');
  let size=[1e18];for(let g=90;g<=112;g++)for(let v=-12;v<=12;v+=4)for(let u=-12;u<=12;u+=4){let e=0;for(let y=hy-150;y<hy+130;y+=9)for(let x=hx-150;x<hx+150;x+=9){const o=y*GW+x;if(h.m[o]<250)continue;const q=lum(h.d,o*4)-lum(B,(Math.round(hy+(y-hy)*g/100+my+v)*GW+Math.round(hx+(x-hx)*g/100+mx+u))*4);e+=q*q}if(e<size[0])size=[e,g]}if(Math.abs(size[1]-100)>3)bad.push('머리 크기 '+size[1]+'%');
  // 후보 털색을 확정 얼굴에 맞춘다
  const a1=[0,0,0],b1=[0,0,0];for(let y=hy-100;y<hy+110;y+=2)for(let x=hx-150;x<hx+150;x+=2){const o=y*GW+x,j=((y+my)*GW+x+mx)*4;if(h.m[o]<250||h.d[o*4+3]<250||B[j+3]<250)continue;for(let k=0;k<3;k++){a1[k]+=h.d[o*4+k];b1[k]+=B[j+k]}}const gain=a1.map((v,k)=>v/b1[k]);if(gain.some(g=>Math.abs(g-1)>.08))bad.push('털색 차이 '+gain.map(g=>g.toFixed(3)));
  const wave=S.LONG?await calm(B,GW,GH,S.GY,st,sole):null;
  const sx=X0-D.X0,sy=Y0-sole,near=Buffer.alloc(W*H*4),shut=Buffer.alloc(W*H*4);
  // 꼬리: 확정 서기의 꼬리를 새 몸의 뒤에 깐다
  const line=FIT.tail,seg=(x,y)=>{let d=1e9;for(let i=0;i<line.length-1;i++){const [a,e]=[line[i],line[i+1]],l=(e[0]-a[0])**2+(e[1]-a[1])**2,t=lim(((x-a[0])*(e[0]-a[0])+(y-a[1])*(e[1]-a[1]))/l,0,1);d=Math.min(d,Math.hypot(x-a[0]-t*(e[0]-a[0]),y-a[1]-t*(e[1]-a[1])))}return d},r0=line[0],along=(x,y)=>((x-r0[0])*(line[1][0]-r0[0])+(y-r0[1])*(line[1][1]-r0[1]))/Math.hypot(line[1][0]-r0[0],line[1][1]-r0[1]);
  // 목덜미: 확정 머리의 바깥 테두리 빛은 새 등과 만나는 줄부터 안쪽으로 걷어 낸다
  const nape=new Float32Array(GH).fill(1e9);let meet=0;for(let y=Math.round(S.GY-(262+S.HD[1])*K);y<GH;y++){let x=Math.round(X0+(S.HD[0]-24)*K);const e=Math.round(X0+(S.HD[0]+30)*K);while(x<e&&h.d[(y*GW+x)*4+3]<128)x++;if(x>=e)break;nape[y]=x;if(!meet&&B[((y+my)*GW+x-(EARS2.has(name)?32:9)+mx)*4+3]>200)meet=y}if(!meet)bad.push('목덜미가 등과 만나지 않음');
  // 밝은 털에는 꼬리 밑 그늘이 회색 얼룩으로 보이므로 넣지 않는다
  let lm=0,ln=0;for(let y=S.GY-Math.round(200*K);y<S.GY-150*K;y+=4)for(let x=X0-Math.round(130*K);x<X0-90*K;x+=4){const i=(y*GW+x)*4;if(B[i+3]>250){lm+=lum(B,i);ln++}}const dim=lm/ln>160?0:1;
  let same=0;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4,ux=(x-X0)/K,uy=(Y0-y)/K,gx=x+mx,gy=y-DY+my,j=gx>=0&&gy>=0&&gx<GW&&gy<GH?(gy*GW+gx)*4:-1,px=x-sx,py=y-sy,s=px>=0&&py>=0&&px<1024&&py<1536?(py*1024+px)*4:-1;
    const q=[0,0,0,0],over=(d,k,m,g)=>{const a=d[k+3]/255*m;for(let n=0;n<3;n++)q[n]=Math.min(255,d[k+n]*(g?g[n]:1))*a+q[n]*(1-a);q[3]=a+q[3]*(1-a)};
    if(s>=0&&ux<(S.LONG?-38:-60)&&uy>185){const E=ROOT[name],[tx,ty]=COLLAR.has(name)?[12,28]:E&&E.move||[0,0],vx=ux-tx/K,vy=uy+ty/K,z=py>=ty&&px>=tx?s-(ty*1024+tx)*4:s,d=seg(vx,vy),n=COLLAR.has(name)||RUMP.has(name)&&ux>r0[0]?1-ss(24,40,Math.hypot(vx-r0[0],vy-r0[1])):0;over(st,z,(1-ss(TR-5*n,TR+3-5*n,d))*(!E?1:E.end?ss(...E.end,along(vx,vy)):ss(-3,1,vy-E.cut[1]-(vx-E.cut[0])*(E.cut[3]-E.cut[1])/(E.cut[2]-E.cut[0]))))}
    if(j>=0)over(B,j,Math.min(EARS2.has(name)&&ux-S.HD[0]>-14?ss(meet-12,meet-2,gy-my):1,CHEEKS.has(name)&&ux-S.HD[0]>50?1-ss(202,206,uy-S.HD[1]):1),gain);
    // 꼬리와 맞닿는 엉덩이 털은 서기 원화처럼 살짝 그늘지게 해, 밝은 테두리가 꼬리와 몸을 갈라 보이지 않게 한다
    if(j>=0&&ux<-85&&uy>185){const w=.09*dim*(1-ss(6,30,Math.hypot((ux-r0[0]-2)*.8,uy-r0[1])));for(let n=0;n<3;n++)q[n]*=1-w}
    let t=0;if(gy-my>=0&&gy-my<GH){const o=(gy-my)*GW+x,m=h.m[o]/255,hu=ux-S.HD[0],hv=uy-S.HD[1];t=m;const o4=o*4;   // 얼굴: 확정 픽셀
      const nk=meet&&hu<30&&gy-my>=meet-6&&nape[gy-my]<1e8?1-ss(meet-6,meet+12,gy-my)*(1-ss(nape[gy-my]+6,nape[gy-my]+34,x)):1,jaw=ss(2,16,Math.min(hu+4,200)),under=THROAT.has(name)&&hu>40&&hu<90?1-ss(198.5,200,hv-(hu-61)*.35-(name==='젖소왼'?2.5:0)):0,scruff=SCRUFF.has(name)?ss(204,210,hv)*(1-ss(230,240,hv))*(1-ss(4,14,hu)):0,v=t*(hv<206&&hu<20?jaw:1)*nk*(1-scruff)*(1-under*(1-(j>=0?B[j+3]/255:0)));over(h.d,o4,v);if(v===1&&h.d[o4+3]===255)same+=[0,1,2].some(k=>Math.round(q[k])!==h.d[o4+k])?1:0;
      const f=[...q],a=c.d[o4+3]/255;if(v>0&&a>.6)for(let k=0;k<3;k++)f[k]=c.d[o4+k]*v*f[3]+f[k]*(1-v);for(let k=0;k<3;k++)shut[i+k]=q[3]?Math.round(f[k]/q[3]):0}
    else for(let k=0;k<3;k++)shut[i+k]=q[3]?Math.round(q[k]/q[3]):0;
    const al=q[3]<.02?0:q[3];for(let k=0;k<3;k++)near[i+k]=al?Math.round(q[k]/al):0;near[i+3]=shut[i+3]=Math.round(al*255)}
  if(same)bad.push('얼굴 픽셀이 바뀜 '+same);
  // 몸에서 떨어진 옅은 얼룩을 지운다
  const seen=new Uint8Array(W*H),q0=[Math.round(Y0-160*K)*W+Math.round(X0-60*K)];seen[q0[0]]=1;while(q0.length){const i=q0.pop(),x=i%W;for(const n of [i-W,i+W,x?i-1:-1,x<W-1?i+1:-1])if(n>=0&&n<W*H&&!seen[n]&&near[n*4+3]>=6){seen[n]=1;q0.push(n)}}for(let i=0;i<W*H;i++)if(!seen[i]){near.fill(0,i*4,i*4+4);shut.fill(0,i*4,i*4+4)}
  // 자동 검사 두 가지. 겹귀: 확정 머리에서 11px 넘게 벗어나 비친 후보의 귀·이마(px). 꼬리털: 꼬리 밑동에서 몸 밖에 드러난, 꼬리보다 넓은 서기의 엉덩이 털(px)
  const width=[];for(let i=2;i<line.length-1;i++){const [a,e]=[line[i],line[i+1]],L=Math.hypot(e[0]-a[0],e[1]-a[1]),n=[-(e[1]-a[1])/L,(e[0]-a[0])/L],m=[(a[0]+e[0])/2,(a[1]+e[1])/2];for(const g of [-1,1]){let r=0;while(r<40){const x=Math.round(X0+(m[0]+n[0]*r*g)*K)-sx,y=Math.round(Y0-(m[1]+n[1]*r*g)*K)-sy;if(x<0||y<0||x>=1024||y>=1536||st[(y*1024+x)*4+3]<128)break;r+=.25}width.push(r)}}
  const half=width.sort((a,b)=>a-b)[width.length>>1],moved=COLLAR.has(name)?[12,28]:ROOT[name]?.move||[0,0];let ears2=0,cheek=0,spill=0;const solid=(x,y)=>x>=0&&y>=0&&x<GW&&y<GH&&h.d[(y*GW+x)*4+3]*h.m[y*GW+x]/255>=40,off=(x,y,R)=>{for(let a=0;a<32;a++){const c=Math.cos(a*Math.PI/16),s=Math.sin(a*Math.PI/16);for(let q=1;q<=R;q++)if(solid(Math.round(x+c*q),Math.round(y+s*q)))return false}return true};
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(near[(y*W+x)*4+3]<100)continue;const ux=(x-X0)/K,uy=(Y0-y)/K,hx0=x,hy0=y-DY,ha=hy0>=0&&hy0<GH?h.d[(hy0*GW+hx0)*4+3]*h.m[hy0*GW+hx0]/255:0;
    if(ux-S.HD[0]>-14&&ux-S.HD[0]<110&&hy0<meet-12&&ha<40&&off(hx0,hy0,11))ears2++;
    if(ux-S.HD[0]>55&&ux-S.HD[0]<110&&uy-S.HD[1]>206&&hy0>=meet-12&&ha<40&&off(hx0,hy0,4))cheek++;
    const gx=x+mx,gy=y-DY+my,ba=gx>=0&&gy>=0&&gx<GW&&gy<GH?B[(gy*GW+gx)*4+3]:0,vx=ux-moved[0]/K,vy=uy+moved[1]/K;if(ux<-60&&ba<40&&Math.hypot(vx-r0[0],vy-r0[1])<45&&seg(vx,vy)>half+1.5)spill++}
  if(ears2>EARMAX)bad.push('귀가 두 겹으로 보임 '+ears2+'px');if(spill>TAILMAX)bad.push('꼬리 밑동의 털 조각 '+spill+'px');if(cheek>CHEEKMAX)bad.push('먼 볼이 두 겹으로 보임 '+cheek+'px');if(only)return {bad,겹귀:ears2,겹볼:cheek,꼬리털:spill};
  // 두 앞다리 사이 빈틈의 가운데(px). 다리를 떼지 않고 이 선을 경계로 따로 움직인다
  const mids=[];let crotch=0;for(let y=Y0+30;y>Y0-125*K;y--){const run=[];let on=false;for(let x=Math.round(X0+18*K);x<W;x++){const v=near[(y*W+x)*4+3]>40;if(v&&!on)run.push([x,x]);if(v)run.at(-1)[1]=x;on=v}const big=run.filter(q=>q[1]-q[0]>24);if(big.length>1)mids.push([y,(big[0][1]+big[1][0])/2,big[1][0]-big[0][1]]);else if(mids.length>60){crotch=y;break}}
  // 갈라진 자리에서 아래로 이어지는 빈틈만 남긴다(발가락 사이를 다리 사이로 읽지 않게)
  {const q=[mids.pop()];while(mids.length){const m=mids.pop(),z=q.at(-1);if(m[0]!==z[0]+1||Math.abs(m[1]-z[1])>14)break;q.push(m)}mids.length=0;mids.push(...q.reverse());if(mids[0][0]<Y0-(24+GR)*K)bad.push('두 앞발 사이 빈틈이 끊김 '+mids[0][0])}
  if(!crotch||crotch>Y0-(GR?GR+28:45)*K)bad.push('두 앞다리 사이가 붙어 있음 '+crotch);const gapMin=Math.min(...mids.map(m=>m[2]));if(gapMin<2)bad.push('앞발 사이가 좁음 '+gapMin);
  // 갈라진 자리 아래의 먼 앞다리는 뒤에 먼저 그린다. 갈라진 자리 위 60px까지 같은 털을 겹쳐 두고 같은 만큼 움직이므로 이음새가 없다
  const fore=Buffer.alloc(W*H*4),lineX=(()=>{const m=new Float32Array(H);for(const [y,x] of mids)m[y]=x;const q=mids[0],z=mids.at(-1),b=mids[Math.max(0,mids.length-60)];for(let y=q[0]+1;y<H;y++)m[y]=q[1]+(y-q[0])*2.5;for(let y=0;y<z[0];y++)m[y]=z[1]+(y-z[0])*(z[1]-b[1])/(z[0]-b[0])*.6;return m})();
  // 장모종: 먼 두 다리의 색을 확정 서기의 먼 다리에 맞춘다. 눈을 감은 순간 자세가 바뀔 때 색이 튀지 않게 한다(12-24 가나 님). 다리와 발을 따로 재어 잇는다
  const legs=[];if(S.LONG){const mean=(d,w,[l,u,r,b],ox,oy)=>{const m=[0,0,0];let n=0;for(let y=Math.round(oy-u*K);y<oy-b*K;y++)for(let x=Math.round(ox+l*K);x<ox+r*K;x++){const i=(y*w+x)*4;if(d[i+3]>250){n++;for(let k=0;k<3;k++)m[k]+=d[i+k]}}return m.map(v=>v/n)};
    // 서기에서 재는 자리: 앙고라는 확정한 값 그대로, 나머지는 발에 다리 줄무늬가 섞이지 않게 좁힌다
    const wide=name==='터키시앙고라',G=(wide?[[[19,114,68,40],[19,32,68,3],[108,71,131,44],[135,27,160,7]],[[-92,114,-30,40],[-92,32,-30,3],[-94,76,-69,39],[-89,30,-62,15]]]:[[[34,90,60,40],[36,26,64,8],[108,71,131,44],[135,27,160,7]],[[-92,76,-70,40],[-90,28,-64,14],[-94,76,-69,39],[-89,30,-62,15]]]).map(([a,b,c,e])=>[[a,c],[b,e]].map(([p,q])=>{const m=mean(near,W,q,X0,Y0);return mean(far,1024,p,D.X0,sole).map((v,k)=>lim(v/m[k],wide?.85:.8,1.08))}));legs.push(...G.map(g=>g.map(v=>v.map(x=>+x.toFixed(3)))));
    // 먼 뒷다리: 가까운 뒷다리와의 빈틈 오른쪽만
    const hx=new Float32Array(H).fill(1e9);let top=0;for(let y=Y0-10*4;y>Y0-125*K;y--){let x=Math.round(X0-119*K);const e=Math.round(X0-50*K);while(x<e&&near[(y*W+x)*4+3]>40)x++;if(x>=e){top=y;break}hx[y]=x}for(let y=Y0-40;y<H;y++)hx[y]=hx[Y0-41];for(let y=0;y<=top;y++)hx[y]=hx[top+1];if(!top)top=Y0-125*K;
    for(let y=Math.round(Y0-125*K);y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4;if(!near[i+3])continue;const ux=(x-X0)/K,uy=(Y0-y)/K,front=ux>20,d=front?x-lineX[y]:x-hx[y],w=front?(1-ss(46,72,uy))*(y>=crotch?+(d>0):ss(0,36,d)):ux>-45?0:(1-ss((Y0-top)/K-14,(Y0-top)/K+6,uy))*(y>top?+(d>0):ss(0,36,d));if(!w)continue;const g=legs[front?0:1],f=ss(22,40,uy);for(let k=0;k<3;k++){const m=1+(g[1][k]*(1-f)+g[0][k]*f-1)*w;near[i+k]=Math.min(255,Math.round(near[i+k]*m));shut[i+k]=Math.min(255,Math.round(shut[i+k]*m))}}}
  for(let y=crotch-60;y<H;y++)for(let x=Math.round(X0+20*K);x<W;x++){const i=(y*W+x)*4;if(x<=lineX[y]||!near[i+3])continue;near.copy(fore,i,i,i+4);const k=ss(crotch-24,crotch-4,y)*(y>=crotch?1:ss(0,6,x-lineX[y]));near[i+3]=shut[i+3]=Math.round(near[i+3]*(1-k))}
  const move=(d,dx=0,dy=0)=>{const o=Buffer.alloc(W*H*4);for(let y=0;y<1536;y++)for(let x=0;x<1024;x++){const u=x+sx+dx,v=y+sy+dy;if(u>=0&&v>=0&&u<W&&v<H&&d[(y*1024+x)*4+3]>3)d.copy(o,(v*W+u)*4,(y*1024+x)*4,(y*1024+x)*4+4)}return o};
  const stand=move(st),standShut=move(sc),farT=move(far);for(let i=0;i<W*H;i++)standShut[i*4+3]=standShut[i*4+3]>150?stand[i*4+3]:0;
  // 먼 앞다리의 어깨가 가슴 밖으로 튀어나오지 않는지: 가슴과 다리가 만나는 데서 윤곽이 바깥으로 턱지면 불합격(12-23 가나 님)
  {const edge=(ds,y)=>{for(let x=Math.round(X0+100*K);x>X0;x--)if(ds.some(d=>d[(y*W+x)*4+3]>128))return x;return 0};let jut=0;for(let y=Y0-Math.round(170*K);y<Y0-(60+GR)*K;y++){const c=edge([stand],y),e=edge([stand,farT],y),up=edge([stand,farT],y-10);if(e>c+1)jut=Math.max(jut,e-up)}if(jut>4)bad.push('먼 앞다리 어깨가 튀어나옴 '+jut+'px')}
  // 네 발이 골판지 면을 딛는지: 발마다 바닥에 닿는 점(가장 낮은 곳에서 4칸 안)을 재고, 앞발은 앞뒤로 움직인 자리까지 본다
  const feet=(name,ds,P)=>P.map(([l,cx,slide])=>{let m=1e9;const q=[-12,-9,-6,-3,0,3,6,9,12].map(u=>{const x=Math.round(X0+(cx+u)*K);let y=Math.round(Y0+12*K);while(y>0&&!ds.some(d=>d[(y*W+x)*4+3]>128))y--;return [x,y]}),low=Math.max(...q.map(v=>v[1]));for(const [x,y] of q)if(low-y<=4*K)for(const k of slide?[-15.5,0,12.5]:[0])m=Math.min(m,inSurf(x+k*K-BOARD_AT[0],y-BOARD_AT[1]));const on=q.filter(v=>low-v[1]<=4*K);(soles[name]??=[]).push([+((on[0][0]+on.at(-1)[0])/2/K-X0/K).toFixed(1),+((Y0-low)/K).toFixed(1)]);if(m<BACK)bad.push(`${name} ${l}이 골판지 면을 벗어남 ${Math.round(m)}px`);return l+' '+Math.round(m)});
  const step=[feet('서기',[stand,farT],[['가까운앞발',2],['먼앞발',43],['가까운뒷발',-119],['먼뒷발',-76]]),feet('긁기',[near,fore],[['가까운앞발',S.FORE.paw[0],1],['먼앞발',S.FARF.paw[0],1],['가까운뒷발',-119],['먼뒷발',-76]])];
  if(process.env.DUMP)for(const [k,d] of Object.entries({near,shut,fore,stand,far:farT}))await sharp(d,{raw:{width:W,height:H,channels:4}}).png().toFile(process.env.DUMP+'-'+k+'.png');
  const webp=async d=>'data:image/webp;base64,'+(await sharp(d,{raw:{width:W,height:H,channels:4}}).webp({lossless:true}).toBuffer()).toString('base64');
  const IMG=Object.fromEntries(await Promise.all(Object.entries({near,shut,fore,stand,standShut,far:farT}).map(async([k,d])=>[k,await webp(d)])));
  const eyes=EY.map(e=>({...e,at:[sx,sy]})),hd=[h.dx-sx,h.dy+DY-sy];
  // 그림이 있는 칸(10px)만 움직임을 계산한다
  const G=10,cells=d=>{const nx=Math.ceil(W/G),ny=Math.ceil(H/G);let o='';for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){let on=0;for(let y=Math.max(0,j*G-2);y<Math.min(H,j*G+G+2)&&!on;y++)for(let x=Math.max(0,i*G-2);x<Math.min(W,i*G+G+2);x++)if(d[(y*W+x)*4+3]){on=1;break}o+=on}return o.replace(/0+|1+/g,m=>m.length+(m[0]==='1'?'a':'b'))};
  // 장모종은 꼬리가 굵어 몸에 닿는 폭이 넓다. 높이 200에서 끊지 않고 서서히 줄여 엉덩이 옆에 턱이 생기지 않게 한다
  const RAMP="ss(200,224,y)*(",TW=S.PLUSH?[35,45,-34,RAMP]:S.LONG?[29,38,-38,RAMP]:[19,29,-55],DATA={GR,board:BOARD_AT,soles:{stand:soles.서기,hind:soles.긁기.slice(2)},cells:{near:cells(near),fore:cells(fore),stand:cells(stand),far:cells(farT)},W,H,K,X0,Y0,T,eyes,hd,HD:S.HD,mask:S.MASK.map(([x,y])=>[x+S.HD[0],y+S.HD[1]]),UP,near:lift(S.FORE),far:lift(S.FARF),gap:mids.filter((m,i)=>i%6===0||i===mids.length-1).map(m=>[m[0],Math.round(m[1])]),crotch,tail:FIT.tail,ears:JSON.parse(p45.match(/EARS=(\{.*?\}),FIT=/)[1]),motion:R.rig.motion,fore:R.rig.fore};
  const board='data:image/webp;base64,'+(await sharp(path.join(root,'docs/assets/gifts/scratcher-oval.png')).webp({quality:90,alphaQuality:100}).toBuffer()).toString('base64'),css=A.open('곤지','오른쪽45앉기').match(/<style>(.*?)<\/style>/s)[1];
  const code=['joint','tailAt','earTurn','earPoint'].map(k=>String(R[k])).join('\n');
  // '이름왼'은 왼쪽 무늬 원화라 왼쪽 화면만 만든다
  const left=/왼$/.test(name),base=name.replace(/왼$/,'');
  for(const side of left?['왼쪽']:mirror?['오른쪽','왼쪽']:['오른쪽'])fs.writeFileSync(path.join(root,`output/새아이-${base}-스크래쳐-${side}.html`),page({title:`새 아이 ${base} 스크래쳐 · ${side}`,css,code,DATA,TW,IMG,board,lid,flip:side==='왼쪽'}));
  return {bad,겹귀:ears2,겹볼:cheek,꼬리털:spill,발여유:step.map(v=>v.join(' · ')),크기:size[1],옮김:[mx,my],털색:gain.map(v=>+v.toFixed(3)),...(S.LONG?{물결:wave,먼다리:legs}:{})}}
const page=({title,css,code,DATA,TW,IMG,board,lid,flip})=>`<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title>
<style>${css}main{max-width:640px}.embed main{padding:0;max-width:none!important}.embed h1,.embed nav{display:none}.embed #stage{border-radius:0}</style>
<main><h1>${title}</h1><div id="stage"><canvas id="cv"></canvas></div>
${A.NAV}</main>
<script>
${code}
const D=${JSON.stringify(DATA)},IMG=${JSON.stringify(IMG)},BOARD=${JSON.stringify(board)},FLIP=${flip};
const {W,H,K,X0,Y0,T}=D,$=i=>document.getElementById(i),OX=90,OY=30+Math.round((D.GR+(D.UP||0))*K),CW=1720,CH=1715,TOTAL=5.4;
const sat=x=>Math.max(0,Math.min(1,x)),ss=(a,b,x)=>{x=sat((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t,PI2=Math.PI*2,px=p=>[X0+p[0]*K,Y0-p[1]*K];
document.documentElement.style.setProperty('--r',CW/CH);
// 박자(초): 서 있다가 0.38에 눈을 감은 채 자세를 낮춘다. 0.8초씩 두 번, 0.36초씩 네 번 긁고, 쉬다가 4.45에 눈을 감은 채 일어선다
const DOWN=.38,UP=4.45,LONG=[.8,.8],FAST=[2.4,.36],REST=3.84,low=t=>t>=DOWN&&t<UP;
const blink=t=>Math.max(ss(.2,.34,t)*(1-ss(.44,.6,t)),ss(4.24,4.4,t)*(1-ss(4.52,4.7,t)));
const turn=t=>t<LONG[0]?0:t<FAST[0]?(t-LONG[0])/LONG[1]:t<REST?2+(t-FAST[0])/FAST[1]:6,amp=t=>ss(.72,1.1,t)*(1-.24*ss(2.3,2.55,t))*(1-ss(3.6,4,t));
// 앞발: 당길 때는 판에 붙어 가슴 쪽으로, 돌아갈 때는 살짝 들려 앞으로. 원화는 당기는 중간 자리라 앞뒤로 반씩 움직인다(머리 높이 100 기준)
const paw=(g,t)=>{const u=turn(t)+(g==='far'?.5:0),f=u-Math.floor(u),a=amp(t),w=f<.54?f/.54*.5:.5+(f-.54)/.46*.5,c=Math.cos(w*PI2),up=w>.5?Math.sin((w-.5)*PI2)**2:0;return {x:(c*14-1.5)*a,y:(-c*1.2+up*5)*a,up:up*a,r:up*.1*a,back:(.5-.5*c)*a}};
const REST_={near:[D.near.shoulder,D.near.wrist,D.near.paw],far:[D.far.shoulder,D.far.wrist,D.far.paw]};
// 팔: 떼어 내거나 관절에서 꺾지 않는다. 어깨에서 0, 발에서 1로 서서히 커지는 만큼 옮기고, 가까워진 길이만큼 팔꿈치 쪽으로 부드럽게 휜다
const armAt=(g,x,y)=>{const [s,w,p]=REST_[g],vx=p[0]-s[0],vy=p[1]-s[1],L=Math.hypot(vx,vy),a=((x-s[0])*vx+(y-s[1])*vy)/L/L,e=sat(a),b=Math.hypot(x-s[0]-vx*e,y-s[1]-vy*e);const o=mix(1,1-ss(20,56,b),D.GR?ss(82,104,y):ss(52,92,y))*ss(-30,5,x);return [o*(1-ss(118,140,y))*e**1.35,Math.sin(Math.PI*e)**1.6*o,1-ss(p[1]+8,p[1]+34,y)]};
const armMove=(g,q)=>{const [s,w,p]=REST_[g],vx=p[0]-s[0],vy=p[1]-s[1],L=Math.hypot(vx,vy),M=Math.hypot(vx+q.x,vy+q.y),h=M<L?Math.min(.13*L,Math.sqrt((L/M-1)*3/8)*M):0;return {x:q.x,y:q.y,bx:vy/L*h,by:-vx/L*h,r:-q.r,c:Math.cos(-q.r)-1,n:Math.sin(-q.r),w}};
// 두 앞다리의 경계: 아래는 빈틈 가운데에서 바로 갈리고, 다리가 만나는 가슴에서는 넓게 섞인다
const GP=D.gap,gapX=y=>{if(y>=GP[0][0])return GP[0][1];const z=GP.at(-1);if(y<=z[0]){const q=GP[Math.max(0,GP.length-12)];return z[1]+(y-z[0])*(z[1]-q[1])/(z[0]-q[0])*.6}for(let i=1;i<GP.length;i++)if(y>=GP[i][0]){const a=GP[i-1],b=GP[i];return a[1]+(b[1]-a[1])*(a[0]-y)/(a[0]-b[0])}};
const farSide=(X,Y,far)=>mix(ss(-85,85,X-gapX(Y)),far?1:0,ss(D.crotch,D.crotch+80,Y));
const CAT={tail:D.tail,ears:D.ears,motion:D.motion};
const distTo=(x,y,P,close)=>{let d=1e9;for(let i=0;i<P.length-(close?0:1);i++){const a=P[i],b=P[(i+1)%P.length],l=(b[0]-a[0])**2+(b[1]-a[1])**2,t=sat(((x-a[0])*(b[0]-a[0])+(y-a[1])*(b[1]-a[1]))/l);d=Math.min(d,Math.hypot(x-a[0]-t*(b[0]-a[0]),y-a[1]-t*(b[1]-a[1])))}return d};
const inside=(x,y,P)=>{let h=false;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])h=!h}return h};
const TP=D.tail;
function tailWeight(x,y){if(x>${TW[2]}||y<200)return null;let b=[1e9];for(let i=0;i<TP.length-1;i++){const a=TP[i],c=TP[i+1],l=(c[0]-a[0])**2+(c[1]-a[1])**2,t=sat(((x-a[0])*(c[0]-a[0])+(y-a[1])*(c[1]-a[1]))/l),qx=a[0]+t*(c[0]-a[0]),qy=a[1]+t*(c[1]-a[1]),d=Math.hypot(x-qx,y-qy);if(d<b[0])b=[d,i,t,x-qx,y-qy]}const w=${TW[3]||''}1-ss(${TW[0]},${TW[1]},b[0])${TW[3]?')':''};return w?[w,...b.slice(1)]:null}
const G=10,nx=Math.ceil(W/G),ny=Math.ceil(H/G);
function mesh(kind){const all=[],v=[],ix=[],id=new Map,on=D.cells[kind].replace(/([0-9]+)([ab])/g,(m,n,c)=>(c==='a'?'1':'0').repeat(+n)),use=a=>{let i=id.get(a);if(i==null){i=v.length;id.set(a,i);v.push(all[a])}return i};for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const X=Math.min(W,i*G),Y=Math.min(H,j*G),x=(X-X0)/K,y=(Y0-Y)/K,o={X,Y,x,y};
    if(kind!=='far'){o.tail=tailWeight(x,y);const low=kind==='near'||kind==='fore',hx=low?D.HD[0]:0,hy=low?D.HD[1]:0;if(y-hy>255&&x-hx>-7)o.ear=ss(-7,0,x-hx)*(1-ss(36,45,x-hx));o.hx=hx;o.hy=hy;
      if(low){if(x>-30&&y<142){o.side=farSide(X,Y,kind==='fore');o.arm={near:armAt('near',x,y),far:armAt('far',x,y)}}o.body=ss(-85,30,x)*ss(-20,30,x+y*.4)*(D.GR?ss(62,100,y):ss(10,70,y));o.head=inside(x,y,D.mask)?1:(1-ss(0,34,distTo(x,y,D.mask,true)))*ss(80,118,y)}}
    all.push(o)}
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){if(on[j*nx+i]!=='1')continue;const [a,b,c,d]=[j*(nx+1)+i,j*(nx+1)+i+1,(j+1)*(nx+1)+i,(j+1)*(nx+1)+i+1].map(use);ix.push(a,b,c,b,d,c)}
  return {v,ix:new Uint16Array(ix),pos:new Float32Array(v.length*2),uv:new Float32Array(v.flatMap(o=>[o.X,o.Y]))}}
const M={near:mesh('near'),fore:mesh('fore'),stand:mesh('stand'),far:mesh('far')};
function place(m,s){const TT=tailAt(CAT,s.tail),ang=[];for(let i=0;i<TT.length-1;i++){const d=Math.atan2(TT[i+1][1]-TT[i][1],TT[i+1][0]-TT[i][0])-Math.atan2(TP[i+1][1]-TP[i][1],TP[i+1][0]-TP[i][0]);ang.push(Math.atan2(Math.sin(d),Math.cos(d)))}const node=[0,...ang.slice(1).map((a,i)=>(a+ang[i])/2),ang.at(-1)];
  m.v.forEach((o,k)=>{let x=o.x,y=o.y;
    if(o.ear&&s.ear){const q=earPoint(CAT,[o.x-o.hx,o.y-o.hy],s.ear);x+=(q[0]+o.hx-o.x)*o.ear;y+=(q[1]+o.hy-o.y)*o.ear}
    if(s.arms){if(o.body){x+=s.chest[0]*o.body;y+=s.chest[1]*o.body}
      if(o.head){const c=Math.cos(s.nod[2]),n=Math.sin(s.nod[2]),u=x-75,v=y-150;x+=(u*c-v*n-u+s.nod[0])*o.head;y+=(u*n+v*c-v+s.nod[1])*o.head}
      if(o.arm)for(const g in s.arms){const k=g==='far'?o.side:1-o.side;if(!k)continue;const [w,b,f]=o.arm[g],q=s.arms[g],u=o.x-q.w[0],v=o.y-q.w[1];x+=k*(q.x*w+q.bx*b+f*(u*q.c-v*q.n));y+=k*(q.y*w+q.by*b+f*(u*q.n+v*q.c))}}
    if(o.tail){const [w,i,t,dx,dy]=o.tail,a=mix(node[i],node[i+1],t),c=Math.cos(a),n=Math.sin(a);x+=(mix(TT[i][0],TT[i+1][0],t)+dx*c-dy*n-o.x)*w;y+=(mix(TT[i][1],TT[i+1][1],t)+dx*n+dy*c-o.y)*w}
    m.pos[2*k]=X0+x*K;m.pos[2*k+1]=Y0-y*K})}
const cv=$('cv'),gc=document.createElement('canvas');cv.width=gc.width=CW;cv.height=gc.height=CH;const pen=cv.getContext('2d'),gl=gc.getContext('webgl',{premultipliedAlpha:true,antialias:true,preserveDrawingBuffer:true});
const sh=(t,c)=>{const s=gl.createShader(t);gl.shaderSource(s,c);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s},pr=gl.createProgram(),n2=n=>n.toFixed(3);
gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 p,q;varying vec2 uv;void main(){uv=q;vec2 c=(p+vec2('+OX+'.,'+OY+'.))/vec2('+CW+'.,'+CH+'.)*2.-1.;gl_Position=vec4(c.x,-c.y,0,1);}'));
// 눈꺼풀은 확정된 45° 걷기의 것이다. at: 이 그림에서 얼굴이 옮겨 간 만큼 되돌린 자리에서 계산한다
gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,\`precision highp float;varying vec2 uv;vec2 v;uniform sampler2D a,c;uniform float b;uniform vec2 at;
${lid}void main(){v=uv-at;vec2 s=uv/vec2(\${W}.,\${H}.);vec4 k=texture2D(a,s);
 if(b>0.){vec4 z=texture2D(c,s);z=mix(k,z*k.a/max(z.a,.01),smoothstep(.6,.95,z.a));\${D.eyes.map(e=>\`k=lid(k,z,vec4(\${e.E.map(n2)}),vec3(\${e.L.map(n2)}),vec3(\${e.T.map(n2)}),vec2(\${e.S.map(n2)}));\`).join('')}}
 gl_FragColor=k;}\`));
gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr));gl.useProgram(pr);const U=n=>gl.getUniformLocation(pr,n),vb=gl.createBuffer();
gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.uniform1i(U('a'),0);gl.uniform1i(U('c'),1);
for(const k in M){M[k].ub=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,M[k].ub);gl.bufferData(gl.ARRAY_BUFFER,M[k].uv,gl.STATIC_DRAW);M[k].ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,M[k].ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,M[k].ix,gl.STATIC_DRAW)}
const tex={},load=async k=>{const i=new Image;i.src=IMG[k];await i.decode();const t=tex[k]=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i);for(const [a,b] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,b)};
function layer(m,img,shut,b,at,s){place(m,s);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tex[shut]);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex[img]);
  for(const [n,u,d] of [['q',m.ub],['p',vb,m.pos]]){const l=gl.getAttribLocation(pr,n);gl.bindBuffer(gl.ARRAY_BUFFER,u);if(d)gl.bufferData(gl.ARRAY_BUFFER,d,gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0)}
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.ib);gl.uniform1f(U('b'),b);gl.uniform2f(U('at'),...at);gl.drawElements(gl.TRIANGLES,m.ix.length,gl.UNSIGNED_SHORT,0)}
// 발밑 그늘은 아이마다 잰 발바닥(D.soles)에 붙인다. 정한 자리에 두면 발이 그보다 높은 아이는 떠 보인다(12-23 브리티시)
function shade(x,y,w,h,k){[x,y]=px([x,y]);pen.save();pen.translate(x+OX,y+OY);pen.scale(w,h);const g=pen.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'rgba(74,44,22,'+k+')');g.addColorStop(.45,'rgba(74,44,22,'+k*.62+')');g.addColorStop(1,'rgba(74,44,22,0)');pen.fillStyle=g;pen.beginPath();pen.arc(0,0,1,0,7);pen.fill();pen.restore()}
let board;const [BX,BY]=D.board;   // 스크래쳐 판의 자리. 판은 뒤집지 않는다
const drawBoard=()=>{if(!FLIP)return pen.drawImage(board,BX+OX,BY+OY);pen.save();pen.setTransform(1,0,0,1,0,0);pen.drawImage(board,CW-(BX+OX)-board.width,BY+OY);pen.restore()};
const show=t=>{pen.setTransform(FLIP?-1:1,0,0,1,FLIP?CW:0,0);t=((t%TOTAL)+TOTAL)%TOTAL;const down=low(t),b=blink(t),fast=ss(2.2,2.6,t)*(1-ss(3.6,4,t)),edge=ss(0,.5,t)*(1-ss(4.9,TOTAL,t)),s={tail:0,ear:0};
  // 꼬리: 처음과 끝이 이어지도록 5.4초에 두 번 살랑인다
  s.tail=t*D.motion.tail.seconds*2/TOTAL;if(t>4.75&&t<5.09)s.ear=Math.sin(Math.PI*(t-4.75)/.34)**2;
  pen.clearRect(0,0,CW,CH);drawBoard();gl.viewport(0,0,CW,CH);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
  if(!down){for(const [x,y] of D.soles.stand)shade(x,y+.6,100,22,.62);shade(-40,6+D.GR+(D.UP||0),430,52,.22);layer(M.far,'far','far',0,[0,0],s);layer(M.stand,'stand','standShut',b,D.eyes[0].at,s)}
  else{const n=paw('near',t),f=paw('far',t),ln=paw('near',t-.05),lf=paw('far',t-.05),a=amp(t),pull=ln.back-lf.back,both=n.back+f.back,rest=ss(3.8,4,t),br=Math.sin(PI2*(t-3.9)/1.6)*.5*rest*(1-ss(4.3,4.45,t)),into=1-ss(DOWN,.78,t),off=ss(4.22,UP,t);
    s.chest=[-both*2.6-into*3-off*3,-both*1.6+into*5+off*5+br];s.nod=[-(ln.back+lf.back)*.6-pull*1.1,-Math.abs(pull)*.9+rest*1.5*(1-off),-pull*.02+fast*Math.sin(turn(t)*PI2*2)*.006*a];
    s.arms={near:armMove('near',n),far:armMove('far',f)};
    shade(0,6+D.GR+(D.UP||0),470,52,.22);for(const [x,y] of D.soles.hind)shade(x,y+.6,100,22,.62);for(const [g,q] of [['near',n],['far',f]]){const p=REST_[g][2];shade(p[0]+q.x+1,p[1]-9,100,22,.62*(1-.6*q.up))}
    layer(M.fore,'fore','fore',0,[0,0],s);layer(M.near,'near','shut',b,[D.eyes[0].at[0]+D.hd[0],D.eyes[0].at[1]+D.hd[1]],s)}
  pen.drawImage(gc,0,0)};
${A.CLOCK}
(async()=>{const im=new Image;im.src=BOARD;await im.decode();board=im;for(const k in IMG)await load(k);window.shot=h=>show(typeof h==='number'?h:+(new URLSearchParams(h).get('t')||0));document.title='ready';if(location.hash.includes('t=')){shot(location.hash.slice(1));return}document.title=${JSON.stringify(title)};requestAnimationFrame(t=>{last=t;frame(t)})})();
</script></html>`;
module.exports={join,SURF,inSurf};
