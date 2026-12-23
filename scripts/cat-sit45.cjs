// 새 아이 오른쪽 45° 앉기: node scripts/cat-sit45.cjs 이름 "털색과 무늬(영어)" → 후보 (--guide 는 틀만, --n=2 는 두 장)
// 고른 후보로 완성: node scripts/cat-sit45.cjs 이름 x [--mirror] --join 후보.png → 이름-앉기45몸·앉기45눈감음.png, 이름-앉기-오른쪽.html (--mirror: 좌우 무늬가 같은 아이만 왼쪽도)
// 단위는 cat-diag.cjs와 같다(머리 높이 100 = 406px). 앉은키와 선 키가 같아 확정 45° 머리의 픽셀을 그대로 쓰고 목 아래만 새로 그린다.
const fs=require('fs'),os=require('os'),path=require('path'),sharp=require('sharp'),{make,HEAD,LIGHT,FOLDED,LONGCOAT}=require('./cat-make.cjs'),R=require('./cat-rig.cjs'),{eyeFit}=require('./cat-walk.cjs');
const EARS=R.FOLD?{near:{back:[1,258],tip:[14,281],front:[32,268]},far:{back:[61,272],tip:[74,280],front:[85,262]}}:{near:{back:[1,262],tip:[9,300],front:[35,276]},far:{back:[61,277],tip:[78,300],front:[85,262]}};   // cat-diag.cjs와 같은 값
const root=path.join(__dirname,'..'),W=1024,H=1536,K=4.06,X0=623,GY=1400,DROP=0;
const [,,name,coat]=process.argv,file=k=>path.join(root,`output/새아이-${name}-${k}.png`),X=x=>Math.round(X0+x*K),Y=y=>Math.round(GY-y*K),P=p=>`(${X(p[0])},${Y(p[1])})`;
const smooth=Q=>{const n=Q.length,q=i=>Q[(i+n)%n];let d=`M${Q[0]}`;for(let i=0;i<n;i++){const a=q(i-1),b=q(i),c=q(i+1),e=q(i+2);d+=`C${b[0]+(c[0]-a[0])/6} ${b[1]+(c[1]-a[1])/6} ${c[0]-(e[0]-b[0])/6} ${c[1]-(e[1]-b[1])/6} ${c[0]} ${c[1]}`}return `<path d="${d}Z"/>`};
// 곤지 확정 앉기 오른쪽 45° A에서 읽은 윤곽을 새 아이의 날씬한 몸에 맞춰 좁힌 제안값
const BODY=[[20,236],[2,232],[-4,216],[-13,200],[-30,185],[-50,170],[-65,155],[-74,140],[-81,125],[-86,110],[-89,90],[-89,65],[-84,42],[-74,18],[-56,6],[-20,3],[30,4],[66,5],[70,30],[69,80],[70,110],[74,130],[77,150],[76,168],[71,184],[66,198],[56,212]],TAIL=R.LONG?[[-84,50],[-96,38],[-94,26],[-76,21],[-56,20],[-40,21]]:[[-80,40],[-94,30],[-93,16],[-76,10],[-50,9],[-28,10]];
// 장모종: 몸 바깥으로 나오는 털의 윤곽과 굵은 꼬리(docs/04_prd.md#coat-length). 가슴 앞은 확정한 45° 서기와 같은 93
const TW=R.LONG?42:22,FUR=[[20,236],[0,232],[-8,216],[-18,200],[-35,186],[-55,171],[-70,156],[-79,141],[-87,126],[-93,110],[-98,90],[-99,65],[-94,42],[-82,18],[-60,4],[-20,1],[30,2],[68,3],[73,30],[73,80],[78,104],[87,124],[93,146],[92,166],[84,184],[70,199],[56,212]];
const h=Q=>smooth(Q.map(([x,y])=>[x,y-DROP]));
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%" fill="#fff"/><g fill="#d3cfc6" transform="translate(${X0} ${GY}) scale(${K} ${-K})">
${R.LONG?`<g fill="#e6e3dc">${smooth(FUR)}</g>`:''}<g fill="#c3beb3">${smooth(BODY)}</g><g fill="#b8b2a6">${smooth([[-72,24],[-70,58],[-54,88],[-30,97],[-8,86],[4,60],[10,30],[8,8],[-40,6]])}</g>
<g fill="#bdb7ab">${smooth([[50,112],[66,108],[69,60],[70,20],[73,10],[70,1],[52,1],[49,12],[50,60]])}</g><g fill="#aaa396">${smooth([[14,122],[36,132],[47,108],[45,60],[44,22],[48,11],[45,0],[22,0],[18,12],[22,30],[18,70]])}<ellipse cx="-4" cy="9" rx="17" ry="9"/></g>
<polyline points="${TAIL.map(p=>p.join(',')).join(' ')}" fill="none" stroke="#98917f" stroke-width="${TW}" stroke-linecap="round" stroke-linejoin="round"/>
<ellipse cx="44.5" cy="${238-DROP}" rx="43" ry="38"/>${R.FOLD?h([[1,256],[4,274],[13,281],[24,280],[33,268],[30,258],[16,255]])+h([[62,274],[70,281],[79,278],[86,266],[86,254],[78,260]]):h([[2,245],[1,262],[4,285],[8,299],[12,299],[22,289],[35,274],[30,255]])+h([[60,262],[62,278],[70,291],[77,299],[80,299],[84,285],[86,262],[80,245]])}</g></svg>`;
const u=(x,y)=>P([x,y-DROP]);
const prompt=`${HEAD}IMAGE 1 is a plain mannequin that fixes POSE, PROPORTIONS and the POSITION of every part. IMAGE 2 is the approved cat itself, standing in the same three-quarter view; it fixes IDENTITY, head, coat and painting style. IMAGE 3 is another approved cat of the same family sitting in this same view. Use IMAGE 3 ONLY for how a real cat sits: straight front legs, lowered rump, folded thigh, one hind paw, tail hugging the hip. Never copy its black and white pattern, its pink nose, green eyes, face or heavy build.${R.LONG?' IMAGE 3 is short-haired: ignore its coat.':''}${fs.existsSync(file('정면앉기'))?' IMAGE 4 is the cat of IMAGE 2 itself sitting, seen from the front: its slim build, coat and paws are correct.':''}

Paint the COMPLETE cat of IMAGE 2 SITTING UPRIGHT, body and face turned 45 degrees to the lower right of the viewer, precisely over the mannequin.

CANVAS. ${W} x ${H} pixels portrait, genuine transparent RGBA background. Coordinates are pixels on this canvas, x to the right, y down.
- HEAD: identical to IMAGE 2 in size, angle, face, ears and whiskers, only moved. ${R.FOLD?`${FOLDED} IMAGE 3 has upright ears: ignore them. Near fold ridge ${u(14,281)}, far fold ridge ${u(74,280)}.`:`Near ear tip ${u(9,300)}, far ear tip ${u(78,300)}.`} Lowest point of the chin ${u(63,200)}. Near eye ${u(45,240)}, far eye ${u(78,240)}, nose ${u(70,225)}. Cheeks from x ${X(2)} to ${X(87)}. ${R.FOLD?`Top of the folded ears to chin ${Math.round(81*K)}`:`Ear tip to chin ${Math.round(100*K)}`} px. The cat is awake and calm.
- NECK AND BACK: the nape comes down from behind the near ear, passes ${P([-10,200])} and flows in one long smooth convex curve through ${P([-50,170])}, ${P([-74,140])}, ${P([-86,110])} to the rounded rump, left edge x ${X(R.LONG?-98:-89)} at y ${Y(78)}, then tucks in to the ground at ${P([-74,18])}. No hump, no dip, no bony points.
- CHEST upright, ${R.LONG?`the long ruff flows from the cheeks down over the chest to the top of the front legs, right edge x ${X(93)} at y ${Y(150)}, tapering softly into the front legs at y ${Y(98)}. Keep at least 15 px of empty canvas to its right`:`soft and slim, right edge x ${X(77)} at y ${Y(150)}, narrowing into the front legs at y ${Y(105)}`}.
- FRONT LEGS straight, vertical and slim, side by side under the shoulders. Near leg: from the shoulder ${P([30,128])} down to paw centre ${P([33,8])}, wrist about ${Math.round(23*K)} px wide. Far leg just to its right, a little behind, paw centre ${P([61,8])}. A narrow softly shaded gap separates the lower legs, showing belly fur, not background. Both paws stand directly on the ground, soles on y ${Y(0)}, each about ${Math.round(28*K)} px wide.
- HIND LEG folded: one rounded thigh, highest at ${P([-30,97])}, front edge about x ${X(8)}, flowing softly into the flank, and one hind paw peeking out at ${P([-4,9])} just behind the near front paw. The far hind leg is hidden.
- TAIL ${R.LONG?`a full soft plume, about ${44*K|0} px thick in the middle, gently rounded at the end`:`about ${23*K|0} px thick, even`}. Its root is hidden BEHIND the hip, so the rump and thigh outline runs unbroken in front of it. It comes out at the lower left, hugs the outside of the hip on the ground and curves forward through ${TAIL.map(P).join(', ')}, ending in a rounded tip at x ${X(-17)}, beside the hind paw. It touches the hip and thigh along its whole length: no background shows between tail and body. It never passes under or in front of any paw.
- Leave clear empty space on all sides. Do not enlarge or re-crop the figure.

PAWS IN THREE-QUARTER VIEW. Four toes each. The toe nearest the viewer, on the left, is the widest; each next toe toward the right is narrower. Short soft creases curve around the rounded form. Never a frontal symmetric paw.

THIS CAT. The same individual as IMAGE 2. ${coat} Same coat colours, pattern style, nose colour and eye colour as IMAGE 2. Do not add white or stripes that IMAGE 2 does not have.
MARKINGS STAY ON THEIR OWN BODY PART when the body folds. A patch on the shoulder, flank or thigh in IMAGE 2 keeps its colour, size, order from chest to rump and edge style on that same part here. Flank stripes run down the side of the body, thigh stripes curve around the folded thigh, leg bands wrap the folded forearm across its length, and tail rings and the tail tip keep their order from root to tip. Socks and paw colour end at the same distance above the toes. The belly and chest keep their own colour. Pattern edges are as clean as in IMAGE 2.

FACE. Three-quarter view, level, round, gentle, cute character face. Two large round eyes, thin short mouth line with corners gently lifted, fine tapered whiskers.

${LIGHT}
Chest, legs, thigh and tail separate from each other only by soft warm light and shade, never by a hard outline. ${R.LONG?LONGCOAT+' LONG COAT WHILE SITTING. The ruff ends at the top of the front legs; below it the long-haired front legs and the tips of all visible paws stay clearly visible. The full tail wraps the outside of the thigh and never covers a front paw.':'The fur is smooth and laid flat, no long shaggy tufts on the chest.'}
No mannequin, guide lines, text, shadow, ground, halo or props.\n`;
const load=async(f,w,h)=>{const d=await sharp(f).ensureAlpha().resize(w,h,{fit:'fill'}).raw().toBuffer();return {d,w,h,a:(x,y)=>x>=0&&y>=0&&x<w&&y<h&&d[(y*w+x)*4+3]>128,l:(x,y)=>{const i=(y*w+x)*4;return (d[i]*3+d[i+1]*6+d[i+2])/10}}};
// 45° 그림을 이 캔버스 자리로 정수만큼 옮긴다. 다시 뽑지 않아 픽셀이 그대로다
const shift=(s,DX,DY)=>{const o=Buffer.alloc(W*H*4);for(let y=0;y<H;y++){const v=y-DY;if(v<0||v>=s.h)continue;for(let x=0;x<W;x++){const u=x-DX;if(u<0||u>=s.w)continue;const i=(v*s.w+u)*4,j=(y*W+x)*4;for(let k=0;k<4;k++)o[j+k]=s.d[i+k]}}return o};
const EYES=[[45,240],[78,240]],NOSE=[931,Math.round(GY-928.7),32,20];   // NOSE: 눈을 감아도 바꾸지 않는 코와 콧등 끝(px)
// 머리 자리(45° 단위): 귀·볼·턱. 오른쪽과 위는 수염과 귀 끝까지 넉넉하게, 목덜미와 턱 밑은 털 그늘에서 잇는다
const HEADMASK=[[-4,221],[-22,229],[-24,325],[60,330],[125,325],[125,206],[86,206],[74,204],[64,200],[54,195],[44,191],[24,196],[9,206],[0,218]];
async function join(pick){
  const [ho,hc,b]=await Promise.all([load(file('오른쪽45몸'),1024,1536),load(file('오른쪽45눈감음'),1024,1536),load(pick,W,H)]),bad=[],lum=(d,i)=>(d[i]*3+d[i+1]*6+d[i+2])/10*d[i+3]/255,lim=(v,a,c)=>Math.max(a,Math.min(c,v));
  // 눈 자리는 45° 걷기와 같은 계산으로 찾는다. 45° 그림마다 머리 자리가 조금씩 달라, 두 눈의 가운데가 늘 같은 곳(888,413)에 오게 정수만큼 옮긴다
  let sole45=1535;for(const n=y=>{let s=0;for(let x=460;x<1024;x++)s+=ho.a(x,y);return s};n(sole45)<20;)sole45--;sole45++;
  const fit=EYES.map(e=>eyeFit(ho,hc,x=>623+x*K,y=>sole45-y*K,[e[0]+1,e[1]])),DX=Math.round(X0+265-(fit[0].eye[0]+fit[1].eye[0])/2),DY=Math.round(GY-987.3-(fit[0].eye[1]+fit[1].eye[1])/2),open=shift(ho,DX,DY),shut=shift(hc,DX,DY);
  const eyes=fit.map(q=>{if(q.irisLeft>q.iris*.03)bad.push('감은 눈에 홍채가 남음');const t=lim(q.line[1],-8,8),c=lim(q.line[2],-5,8);return {eye:[q.eye[0]+DX,q.eye[1]+DY,q.eye[2],q.eye[3]],line:[q.line[0]+(q.line[2]-c)/3+DY,t,c]}});
  const mask=await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%"/><g fill="#fff" transform="translate(${X0} ${GY+DROP*K}) scale(${K} ${-K})"><polygon points="${HEADMASK.map(p=>p.join(',')).join(' ')}"/></g></svg>`)).blur(7).extractChannel(0).raw().toBuffer();
  let best=[1e18];for(let dy=-34;dy<=34;dy++)for(let dx=-40;dx<=40;dx++){let e=0;for(let y=Y(300-DROP)+20;y<Y(205-DROP);y+=6)for(let x=X(5);x<X(84);x+=6){const q=lum(open,(y*W+x)*4)-lum(b.d,((y+dy)*W+x+dx)*4);e+=q*q}if(e<best[0])best=[e,dx,dy]}
  const [,dx,dy]=best;if(Math.abs(dx)>38||Math.abs(dy)>32)bad.push('머리 자리를 맞추지 못함');
  // 몸의 털색을 확정 머리의 볼·목에 맞춘다(같은 자리의 중앙값 비율)
  const med=a=>a.sort((p,q)=>p-q)[a.length>>1],gain=[0,1,2].map(k=>{const r=[];for(let y=Y(222-DROP);y<Y(196-DROP);y+=3)for(let x=X(8);x<X(60);x+=3){const i=(y*W+x)*4,j=((y+dy)*W+x+dx)*4;if(open[i+3]>250&&b.d[j+3]>250)r.push(open[i+k]/Math.max(1,b.d[j+k]))}return med(r)});
  if(gain.some(g=>Math.abs(g-1)>.12))bad.push('머리와 몸의 털색 차이 '+gain.map(g=>g.toFixed(2)));
  // 턱 앞 아래에서는 가슴이, 목덜미에서는 등이 머리 뒤로 이어진다(목덜미는 회색 확정 뒤에 더함. 회색은 다시 합치지 않는다)
  // 앉으면 목덜미가 귀 뒤에서 등으로 곧장 내려온다. 후보의 목덜미를 귀 밑동(256~268)까지 써서 귀와 매끈하게 잇는다. 목 앞선: 턱 밑 목의 가장 안쪽 선보다 앞으로 나온 후보의 턱털도 쓰지 않는다
  const solid=(x,y)=>{const q=x+dx,r=y+dy;return q>=0&&r>=0&&q<W&&r<H&&b.d[(r*W+q)*4+3]>128};
  let neck=W,neckY=0;for(let y=Y(204-DROP);y<Y(180-DROP);y++){let x=X(95);while(x>X(40)&&!solid(x,y))x--;if(x<neck){neck=x;neckY=y}}
  // 뒤 윤곽: 귀 밑(262)에서는 확정 머리의 선, 230부터는 후보의 등선. 그 사이를 한 선으로 잇고 바깥으로 나온 털은 자른다
  const edge=f=>y=>{let x=X(-60);while(x<X(20)&&!f(x,y))x++;return x},eo=edge((x,y)=>open[(y*W+x)*4+3]>128),ec=edge(solid),N0=Y(262),N1=Y(230),N2=Y(190),hold=eo(Y(240)),raw=[];
  for(let y=N0;y<=N2;y++){const q=lim((y-N0)/(N1-N0),0,1),w=q*q*(3-2*q),a=y>Y(240)?Math.max(eo(y),hold):eo(y);raw.push(a*(1-w)+ec(y)*w)}
  const back=raw.map((v,i)=>{const r=Math.min(10,i,raw.length-1-i);let t=0;for(let k=-r;k<=r;k++)t+=raw[i+k];return Math.max(t/(2*r+1),Math.min(eo(N0+i),ec(N0+i)))});
  const trim=(x,y,ease)=>x>X(20)||y<N0||y>N2?1:Math.max(lim((x-back[y-N0])/3+.5,0,1),ease?1-(y-N0)/20:0);   // ease: 확정 머리의 귀 털은 서서히 자른다
  const cut=(x,y)=>x<X(12)?(y<N0?0:1):y<neckY&&x>neck&&!process.argv.includes('--chin')?Math.max(0,1-(x-neck)/3):1;
  // 장모종은 목털이 턱보다 앞으로 나온다. 확정 머리의 턱선 끝에서 비스듬히 잇는다(cat-loaf와 같음)
  let jaw=W;const jy=Y(213-DROP);if(R.LONG){jaw=X(95);while(jaw>X(40)&&open[(jy*W+jaw)*4+3]*mask[jy*W+jaw]<128*255)jaw--}
  const slope=(x,y)=>R.LONG&&x>X(58)&&y<neckY+40?lim((jaw+Math.max(0,y-jy)**1.25*.55-x)/3,0,1):1;
  const under=(x,y)=>x<X(12)?1:x<X(58)?0:Math.max(0,Math.min(1,(y-Y(213-DROP))/5));
  // --chin: 볼털이 턱 옆에서 평평하게 끊기는 아이만. 볼 끝에서 앞목까지 비스듬한 곡선으로 줄인다
  const CHIN=process.argv.includes('--chin'),chin=(x,y)=>{const t=(neckY-y)/(neckY-jy+64);return !CHIN||x<=neck||t<0||t>1?1:lim((neck+66*t*t-x)/5+.5,0,1)};
  const out=Buffer.alloc(W*H*4);let same=0,all=0;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4,sx=x+dx,sy=y+dy,j=sx>=0&&sy>=0&&sx<W&&sy<H?(sy*W+sx)*4:-1,t=mask[y*W+x]/255,A=chin(x,y)*trim(x,y,1)*open[i+3]*(x>X(58)&&t<1?t*(j<0?0:b.d[j+3]/255)+Math.max(0,(t-.4)/.6)**1.5*(1-(j<0?0:b.d[j+3]/255)):t),B=(j<0?0:b.d[j+3])*Math.max(1-t,under(x,y)*(1-open[i+3]*t/255))*cut(x,y)*trim(x,y)*slope(x,y)*chin(x,y),a=A+B;
    if(a<6)continue;for(let k=0;k<3;k++)out[i+k]=t===1&&open[i+3]===255?open[i+k]:Math.min(255,Math.round((open[i+k]*A+(j<0?0:b.d[j+k]*gain[k])*B)/(A+B)));out[i+3]=Math.round(a);
    if(t===1&&open[i+3]===255){all++;same+=[0,1,2,3].every(k=>out[i+k]===open[i+k])}}
  // 몸에서 떨어진 옅은 얼룩을 지운다: 몸통에서 이어진 픽셀만 남긴다
  {const seen=new Uint8Array(W*H),st=[Y(50)*W+X(-60)];seen[st[0]]=1;while(st.length){const i=st.pop(),x=i%W;for(const n of [i-W,i+W,x?i-1:-1,x<W-1?i+1:-1])if(n>=0&&n<W*H&&!seen[n]&&out[n*4+3]>=6){seen[n]=1;st.push(n)}}for(let i=0;i<W*H;i++)if(!seen[i])out.fill(0,i*4,i*4+4)}
  const m={d:out,w:W,h:H,a:(x,y)=>out[(y*W+x)*4+3]>128}; 
  // 목덜미에 돌기가 남았는지: 실제 윤곽과 앞뒤 14줄 평균의 차이
  const nape=[];for(let y=Y(280);y<Y(188);y++){let x=X(-60);while(x<X(30)&&!m.a(x,y))x++;nape.push(x)}
  let ghost=0;for(let i=14;i<nape.length-14;i++){let t=0;for(let k=-14;k<=14;k++)t+=nape[i+k];ghost=Math.max(ghost,Math.abs(nape[i]-t/29))}ghost=+ghost.toFixed(1);if(ghost>4)bad.push('목덜미 윤곽의 돌기 '+ghost+'px');
  // 감은 눈: 눈가만 바꾸고 코와 나머지는 뜬 그림 그대로
  const closed=Buffer.from(out);for(let y=0;y<H;y++)for(let x=0;x<W;x++){let t=0;for(const {eye:e} of eyes){const u=(x-e[0])/e[2],v=(y-e[1])/e[3],r=(u/2.1)**2+(v/(v>0?1.45:1.8))**2;t=Math.max(t,1-Math.max(0,Math.min(1,(r-.8)/.2)))}
    const g=Math.hypot((x-NOSE[0])/NOSE[2],(y-NOSE[1])/NOSE[3]);t*=Math.max(0,Math.min(1,(g-1)/.25));
    if(!t)continue;const i=(y*W+x)*4;if(out[i+3]<8)continue;let c=[shut[i],shut[i+1],shut[i+2]];
    // 감은 그림에 뚫린 작은 구멍은 둘레의 온전한 털색으로 메운다. 뜬 눈이 비치지 않게 한다
    if(shut[i+3]<200)for(let r=1;r<24;r++){let n=0,q=[0,0,0];for(let v=-r;v<=r;v++)for(let u=-r;u<=r;u++){const j=((y+v)*W+x+u)*4;if(shut[j+3]>=240){n++;for(let k=0;k<3;k++)q[k]+=shut[j+k]}}if(n>=6){c=q.map(v=>v/n);break}}
    for(let k=0;k<3;k++)closed[i+k]=Math.round(out[i+k]*(1-t)+c[k]*t)}
  {let n=0;for(let y=NOSE[1]-NOSE[3];y<=NOSE[1]+NOSE[3];y++)for(let x=NOSE[0]-NOSE[2];x<=NOSE[0]+NOSE[2];x++){if(Math.hypot((x-NOSE[0])/NOSE[2],(y-NOSE[1])/NOSE[3])>1)continue;const i=(y*W+x)*4;n+=[0,1,2,3].some(k=>out[i+k]!==closed[i+k])}if(n)bad.push('눈을 감을 때 코가 바뀜 '+n)}
  const save=(d,k)=>sharp(d,{raw:{width:W,height:H,channels:4}}).png().toFile(file(k));await Promise.all([save(out,'앉기45몸'),save(closed,'앉기45눈감음')]);
  // 치수: 바닥, 귀 끝, 몸 폭, 등 높이
  const row=y=>{let l=W,r=-1;for(let x=0;x<W;x++)if(m.a(x,y)){l=Math.min(l,x);r=x}return [l,r]};let top=0;while(row(top)[1]<0)top++;let sole=H-1;for(const n=y=>{let s=0;for(let x=X(25);x<=X(75);x++)s+=m.a(x,y);return s};n(sole)<20;)sole--;sole++;
  let left=W;for(let y=0;y<H;y+=2)left=Math.min(left,row(y)[0]);
  const size={귀끝에서턱:Math.round((R.TOP-200)*K),앉은키:+((sole-top)/K).toFixed(1),왼쪽끝:+((left-X0)/K).toFixed(1),바닥:sole,몸폭:[170,140,110,80].map(y=>{const [l,r]=row(Math.round(sole-y*K)),want=(R.LONG?{170:[-55,92],140:[-79,92],110:[-93,80],80:[-98,73]}:{170:[-50,76],140:[-74,76],110:[-86,70],80:[-89,69]})[y],q=[(l-X0)/K,(r-X0)/K].map(Math.round);q.forEach((v,i)=>{if(Math.abs(v-want[i])>(R.LONG?12:9))bad.push(`높이 ${y} ${i?'오른쪽':'왼쪽'} ${v} (목표 ${want[i]})`)});return [y,...q]})};
  if(Math.abs(size.앉은키-R.TOP)>6)bad.push('앉은키 '+size.앉은키);if(Math.abs(size.왼쪽끝+(R.LONG?117:106))>12)bad.push('꼬리 끝 폭 '+size.왼쪽끝);if(left<8)bad.push('꼬리가 잘림');
  const FIT={W,H,K,X0,Y0:sole,HY:GY+DROP*K,eyes},url=async d=>'data:image/webp;base64,'+(await sharp(d,{raw:{width:W,height:H,channels:4}}).webp({lossless:true}).toBuffer()).toString('base64');
  const code=['earTurn','earPoint','blinkAt'].map(k=>String(R[k])).join('\n')+`\nconst CAT={...${JSON.stringify({motion:R.rig.motion})},ears:${JSON.stringify(EARS)}},FIT=${JSON.stringify(FIT)},IMG=${JSON.stringify({near:await url(out),closed:await url(closed)})};`;
  const page=fs.readFileSync(path.join(__dirname,'cat-loaf.html'),'utf8').replace('/*CODE*/',()=>code);
  const label=page.replaceAll('식빵','앉기 45°');const base=name.replace(/왼$/,''),leftPage=label.replaceAll('앉기 45°</','왼쪽 앉기 45°</').replace('</style>','#stage{transform:scaleX(-1)}</style>').replaceAll(name,base);
  if(base===name)fs.writeFileSync(path.join(root,`output/새아이-${name}-앉기-오른쪽.html`),label.replaceAll('앉기 45°</','오른쪽 앉기 45°</'));
  if(base!==name||process.argv.includes('--mirror'))fs.writeFileSync(path.join(root,`output/새아이-${base}-앉기-왼쪽.html`),leftPage);   // '이름왼'은 왼쪽 무늬 원화
  return {bad,size,머리옮김:[DX,DY],몸옮김:[dx,dy],목덜미:ghost,목앞:[neck,neckY],털색:gain.map(g=>+g.toFixed(3)),머리차이픽셀:all-same,eyes};
}
module.exports={join,W,H,K,X0,GY,DROP,TAIL};
if(require.main===module)(async()=>{
  if(process.argv.includes('--join')){const o=await join(process.argv.at(-1));console.log(JSON.stringify(o));if(o.bad.length)process.exitCode=1;return}
  const t0=Date.now(),log=(...a)=>console.log(`${((Date.now()-t0)/1000).toFixed(0)}초`,...a),dir=fs.mkdtempSync(path.join(os.tmpdir(),'sit45-')),g=path.join(dir,'틀.png');
  await sharp(Buffer.from(svg)).png().toFile(g);log(dir);if(process.argv.includes('--guide'))return;
  const ref=path.join(root,'output/12-17-검수/26-품종/다시그리기/곤지-대표/오른쪽0/원화-A.png');   // 가나 님이 확정한 앉기 45° (귀 끝~턱 469px)
  for(const r of await Promise.allSettled([1,2,3].slice(0,+(process.argv.find(a=>a.startsWith('--n='))||'--n=3').slice(4)).map(i=>make(prompt,[g,file('오른쪽45몸'),ref,...(fs.existsSync(file('정면앉기'))?[file('정면앉기')]:[])],path.join(dir,`앉기-${i}.png`)))))log(r.status==='rejected'?r.reason.message:r.value);
})().catch(e=>{console.error(e.message);process.exitCode=1});
