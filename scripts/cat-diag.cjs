// 새 아이 오른쪽 45° 걷기: node scripts/cat-diag.cjs 이름 "털색과 무늬(영어)" → output/새아이-이름-오른쪽45.html
// 옆모습 몸(새아이-이름-몸.png)이 먼저 있어야 한다. 단위는 머리 높이 100, x는 가까운 앞다리 어깨에서, y는 바닥에서 위.
const fs=require('fs'),os=require('os'),path=require('path'),sharp=require('sharp'),R=require('./cat-rig.cjs'),{make,HEAD,LIGHT,FOLDED,LONGCOAT,LONGLEG,longRef,LONGSET,longText}=require('./cat-make.cjs'),{eyeFit,tailLine,bellyPath}=require('./cat-walk.cjs');
const Q=require('./cat-photo.cjs');
const {joint,leg,rest,walk,GROUND:GR,low}=R,HX=GR?4:0,root=path.join(__dirname,'..'),W=1024,H=1536,K=4.06,X0=623,GY=1470;
// 옆모습 걸음을 45°로 투영한다. AT: 네 아이 기준판에서 눈으로 잰 네 발 자리의 중앙값(제안값)
const TURN=Math.SQRT1_2,AT={nearFore:[0,0],farFore:[38,3],nearHind:[14,8],farHind:[68,14]};
function diag(r,phase,amount){const g={...r,rest:{nearHind:0,nearFore:0,farHind:0,farFore:0}},J=walk(g,phase,amount),Z=walk(g,0,0),o={};
  for(const id in J)o[id]=J[id].map((p,i)=>[p[0]*TURN+AT[id][0],p[1]+AT[id][1]-.067*(p[0]-Z[id][i][0])*TURN]);return o}   // 앞으로 갈수록 화면 아래로
const EARS=R.FOLD?{near:{back:[1,258],tip:[14,281],front:[32,268]},far:{back:[61,272],tip:[74,280],front:[85,262]}}:{near:{back:[1,262],tip:[9,300],front:[35,276]},far:{back:[61,277],tip:[78,300],front:[85,262]}},EYES=[[45,240],[78,240]],TAIL=/페르시안/.test(process.argv[2]||'')?[[-109,212],[-117,232],[-120,253],[-114,270],[-98,281],[-77,282]]:R.LONG?[[-110,212],[-121,234],[-125,256],[-118,275],[-101,286],[-79,286]]:[[-122,215],[-132,240],[-137,265],[-131,290],[-114,308],[-89,313]],TW=R.LONG?R.rig.tailWidth:23;   // 장모종 꼬리는 털까지 넣은 높이가 단모종과 같고 캔버스 안에 들어온다
const [,,name,coat]=process.argv,file=k=>path.join(root,`output/새아이-${name}-${k}.png`),X=x=>Math.round(X0+x*K),Y=y=>Math.round(GY-y*K),P=p=>`(${X(p[0])},${Y(p[1])})`;
const REF='output/12-17-검수/곤지-28자세/걷기-6방향/오른쪽45/gon-144.png';
// 다리가 짧으면 뒷발이 엉덩이 쪽으로 모이는 거리(HX)만큼 뒷다리를 앞으로 옮긴다
const smooth=O=>{const Q=O.filter(([,y])=>!GR||y<21||y>50).map(([x,y])=>[x+(x<-30?HX*Math.max(0,Math.min(1,(100-y)/60)):0),low(y)]),n=Q.length,q=i=>Q[(i+n)%n];let d=`M${Q[0]}`;for(let i=0;i<n;i++){const a=q(i-1),b=q(i),c=q(i+1),e=q(i+2);d+=`C${b[0]+(c[0]-a[0])/6} ${b[1]+(c[1]-a[1])/6} ${c[0]-(e[0]-b[0])/6} ${c[1]-(e[1]-b[1])/6} ${c[0]} ${c[1]}`}return `<path d="${d}Z"/>`};
// 페르시안만 털이 더 길고 풍성하다(12-23 가나 님)
const PLUSH=/페르시안/.test(process.argv[2]||'');
// 장모종: 옅은 색이 털 윤곽이다(docs/04_prd.md #coat-length)
const FUR=R.LONG?`<g fill="#ebe7df"><polyline points="${TAIL.map(p=>p.join(',')).join(' ')}" fill="none" stroke="#ebe7df" stroke-width="${TW}" stroke-linecap="round" stroke-linejoin="round"/>${smooth([[0,214],[40,206],[72,206],[86,190],[92,168],[88,144],[74,122],[52,106],[30,98],[8,98],[-10,120]])}${smooth([[-96,118],[-84,102],[-62,98],[-40,99],[-26,112],[-60,130]])}${PLUSH?smooth([[0,216],[40,210],[74,210],[91,192],[98,168],[95,142],[80,116],[56,98],[30,89],[8,89],[-14,115]])+smooth([[-98,118],[-86,96],[-62,88],[-40,89],[-24,108],[-60,130]])+smooth([[-130,214],[-152,194],[-158,165],[-157,132],[-150,102],[-130,94],[-108,130]]):''}${smooth([[-130,212],[-147,192],[-151,165],[-150,135],[-144,108],[-130,100],[-110,130]])}</g>`:'';
const GUIDE={몸:FUR+smooth([[8,226],[-20,222],[-55,220],[-90,223],[-118,221],[-137,208],[-146,182],[-146,150],[-142,115],[-139,80],[-137,45],[-139,25],[-137,13],[-126,8],[-110,9],[-100,15],[-100,30],[-103,55],[-96,85],[-78,108],[-58,116],[-40,113],[-31,100],[-24,65],[-18,35],[-18,12],[-11,1],[6,0],[19,3],[22,13],[17,32],[14,62],[11,90],[16,103],[34,107],[54,120],[69,142],[75,168],[73,194],[66,212],[40,222]])
    +`<ellipse cx="44.5" cy="238" rx="43" ry="38"/>`+(R.FOLD?smooth([[1,256],[4,274],[13,281],[24,280],[33,268],[30,258],[16,255]])+smooth([[62,274],[70,281],[79,278],[86,266],[86,254],[78,260]]):smooth([[2,245],[1,262],[4,285],[8,299],[12,299],[22,289],[35,274],[30,255]])+smooth([[60,262],[62,278],[70,291],[77,299],[80,299],[84,285],[86,262],[80,245]]))
    +`<polyline points="${TAIL.map(p=>p.join(',')).join(' ')}" fill="none" stroke="#d3cfc6" stroke-width="${R.LONG?12:23}" stroke-linecap="round" stroke-linejoin="round"/>`,
  먼다리:smooth([[20,150],[45,158],[68,150],[70,125],[64,90],[61,60],[60,32],[63,18],[60,7],[48,3],[33,4],[24,10],[23,24],[27,40],[25,75],[18,110]])+smooth([[-88,140],[-60,150],[-38,135],[-36,108],[-48,82],[-60,55],[-58,35],[-56,24],[-60,16],[-72,14],[-88,15],[-95,24],[-94,38],[-97,62],[-90,85],[-88,110]])};
const guide=(k,dir)=>{const f=path.join(dir,k+'.png');return sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%" fill="#fff"/><g fill="#d3cfc6" transform="translate(${X0} ${GY}) scale(${K} ${-K})">${GUIDE[k]}</g></svg>`)).png().toFile(f).then(()=>f)};
const J=diag(R.rig,0,0),CANVAS=`CANVAS. ${W} x ${H} pixels portrait, genuine transparent RGBA background. Coordinates are pixels on this canvas, x to the right, y down.\n`,CAT=`THIS CAT. The same individual as IMAGE 2. ${coat} ${R.SHORT?`SHORT LEGS are the defining feature of this breed (Munchkin): the free legs below the belly are only ${Math.round((99-GR)*K)} px high, short but sturdy and fully standing, with full size paws. Head and long torso keep normal adult size, exactly as in the mannequin. Not crouching, not a kitten; never lengthen the legs. The empty space below the ground line stays transparent. `:''}Keep its exact coat colours, stripe style, sock height, nose colour and painting style.\n\n`,END=`\n${LIGHT}\nNo mannequin, joints, guide lines, text, shadow, ground, halo or props.\n`;
// 12-23 가나 님: 45° 발은 정면이 아니라 몸과 같은 쪽으로 돌린다(docs/04_prd.md #diag-paw)
const PAWREF='output/새아이-45발-참고.png',PAW=n=>`PAW IN THREE-QUARTER VIEW. IMAGE ${n} shows the paws of another cat in this same view and fixes the PAW SHAPE only; do not copy their white colour or heavy legs. Each paw points to the lower right, projecting a little forward of the ankle on that side, short, plump and rounded. The left (rear) edge of the leg runs smoothly into the paw with no bulge. Four toes: the toe nearest the viewer, on the LEFT, is the widest smooth rounded mass, and each next toe toward the RIGHT is narrower; the fourth is only a thin sliver at the right edge. The creases are shifted to the right half and curve around the rounded form. Never a frontal paw with four toes symmetric around a middle crease.\n\n`;
const ANAT=longRef('오른쪽45몸')?LONGSET+' ':'IMAGE 3 is another approved cat of the same family in this same three-quarter view. Use it ONLY for how a real cat is built and turned here: head angle, soft shoulders, chest and thighs flowing into the legs. Never copy its colours, patches, heavy build or tail. ';
const PROMPT={
  몸:`${HEAD}IMAGE 1 is a plain mannequin that fixes POSE, PROPORTIONS and the POSITION of every part. IMAGE 2 is the approved cat itself seen from the side; it fixes IDENTITY, coat and painting style. ${ANAT}The mannequin is a flat placement guide: paint natural living anatomy inside it.

Paint the THREE-QUARTER VIEW BODY LAYER of a cut-out puppet: this cat standing, body and face turned 45 degrees, walking toward the lower right of the viewer, precisely over the mannequin.

ONLY TWO LEGS. This layer has head, ears, neck, chest, torso, tail and the TWO NEAR LEGS only (the cat's right front and right hind leg, on the viewer's left of each pair). The two far legs are on another layer: do not paint them, not even a hint or stump. To the right of the near front leg the chest simply ends in a clean, rounded, fully furred lower edge; below it, and between the two near legs, is empty transparent background.
${R.LONG?`\n${LONGCOAT} IN THIS LAYER: a full mane and bib flows from behind the cheeks over shoulder and chest, chest right edge x ${X(PLUSH?98:92)} at y ${Y(168)}, ending in one smooth rounded lower edge at y ${Y(PLUSH?89:98)}; the chin stays clearly visible in front of it. Belly fur is a soft curtain reaching y ${Y(PLUSH?88:98)} between the two near legs. Long feathering behind the thigh ends above the hock. The tail is a full plume, narrow at the root.\n`:''}
${CANVAS}${R.FOLD?`- ${FOLDED} IMAGE 3 has upright ears: ignore them. Near fold ridge ${P([14,281])} with its flap tip forward at ${P([32,262])}; far fold ridge ${P([74,280])} with its flap tip at ${P([86,257])}. Lowest point of the chin ${P([63,200])}. Ground under the near front paw y ${Y(0)}. Top to chin ${Math.round(81*K)} px, whole height ${Math.round(281*K)} px.`:`- Near ear tip ${P(EARS.near.tip)}, far ear tip ${P(EARS.far.tip)}. Lowest point of the chin ${P([63,200])}. Ground under the near front paw y ${Y(GR)}. Ear tip to chin ${Math.round(100*K)} px, whole height ${(300-GR)*K} px${GR?'':': the head is exactly a third of the height'}.`}
- Near eye centred ${P(EYES[0])}, far eye ${P(EYES[1])}, slightly narrower by perspective. Nose ${P([70,225])}. Mouth ${P([67,213])}. Cheeks from x ${X(2)} to ${X(87)}: the head is no wider than that. Leave clear empty space above the ears and tail; do not enlarge or re-crop the figure.
- Near front leg: elbow ${P(J.nearFore[1])}, wrist ${P(J.nearFore[2])}, paw centre ${P([2,9+GR])}. Near hind leg: knee ${P(J.nearHind[1])}, hock ${P(J.nearHind[2])}, paw centre ${P([-119+HX,17+GR])}, sole y ${Y(8+GR)}. Each paw about ${38*4} px wide.
- ${R.LONG?'Under the fur: chest':'Chest'} right edge x ${X(75)} at y ${Y(168)}. Rump left edge x ${X(-146)} at y ${Y(165)}. Belly y ${Y(115)}. Tail centre line ${TAIL.map(P).join(', ')}, about ${Math.round(TW*K)} px thick.

${PAW(4)}${CAT}FACE. Three-quarter view, level, round and gentle, cute character face. Two large round eyes, dark generous pupils with visible iris all around, one small clean catchlight each. Small nose, thin short mouth line with corners gently lifted, plump small muzzle, fine tapered whiskers.\n${END}`,
  먼다리:`${HEAD}IMAGE 1 is a plain mannequin of the two missing FAR legs and fixes their exact position, size and pose. IMAGE 2 is the cat: the body layer of a cut-out puppet, painted with its two near legs only.

Paint the FAR LEG LAYER that stands behind IMAGE 2: ONLY the two far legs of this cat (its left front leg on the right, its left hind leg on the left), in the same three-quarter view, precisely over IMAGE 1, on an otherwise empty transparent canvas. No head, torso, belly, tail or near legs.

${CANVAS}- Far front leg: upper arm from ${P([45,155])}, wrist ${P(J.farFore[2])}, paw centre ${P([43,12+GR])}, sole y ${Y(3+GR)}.
- Far hind leg: thigh from ${P([-62,145])}, knee ${P(J.farHind[1])}, hock ${P(J.farHind[2])}, paw centre ${P([-76+HX,23+GR])}, sole y ${Y(14+GR)}.
- Paws and lower legs have the same shape, thickness and toes as the near legs in IMAGE 2.${R.LONG?`\n- ${LONGLEG}`:''}

${PAW(3)}${CAT}Evenly a little deeper in shade than the near legs because they stand behind.\n${END}`,
  눈감음:`${HEAD}EDIT the attached image. Keep the canvas, transparent background, and the cat in exactly the same position, size, pose, colours, pattern and fur. Change ONE thing: both eyes are now gently and fully closed, as in a calm happy blink.

Each closed eye: a single thin soft curve where the lids meet, its middle dipping slightly, spanning the same two eye corners as the open eye. The ends taper into the fur. No iris, pupil, catchlight, dark rim or second line remains. The former eye area is covered by eyelid fur of the same colour, pattern and fine stroke direction as the fur around it. On dark fur the lid line stays just visible. Do not touch the nose, nose bridge, muzzle, mouth, whiskers, forehead, ears or anything else.\n`};
const load=f=>sharp(f).ensureAlpha().resize(W,H,{fit:'fill'}).raw().toBuffer().then(d=>({d,w:W,h:H,a:(x,y)=>x>=0&&y>=0&&x<W&&y<H&&d[(y*W+x)*4+3]>128,l:(x,y)=>{const i=(y*W+x)*4;return (d[i]*3+d[i+1]*6+d[i+2])/10}}));
async function measure(f){
  const meta=await sharp(f).metadata(),m=await load(f),bad=[];if(Math.abs(meta.width/meta.height/(W/H)-1)>.015)bad.push(`캔버스 ${meta.width}x${meta.height}`);
  const runs=y=>{const r=[];let s=-1;for(let x=0;x<=W;x++){const q=x<W&&m.a(x,y);if(q&&s<0)s=x;if(!q&&s>=0){if(x-s>12)r.push([s,x]);s=-1}}return r},count=(y,x0)=>{let n=0;for(let x=x0;x<W;x++)n+=m.a(x,y);return n};
  let ear=0;while(ear<H&&count(ear,X(-20))<4)ear++;let sole=H-1;while(sole&&count(sole,X(-40))<20)sole--;sole++;
  const u=(sole-ear)/(R.TOP-GR);sole+=Math.round(GR*u);   // 이 아래의 높이는 모두 공통 좌표다
  const near=(v,t,e,n)=>{if(!(Math.abs(v-t)<=e))bad.push(`${n} ${v.toFixed(1)} (목표 ${t}±${e})`)};near(u/K*300,300,9,'키');
  // 턱: 코 아래에서 얼굴과 가슴의 경계라 윤곽으로 재지 못한다. 눈과 귀 끝 사이로 배율을 확인한다
  for(const y of [80,55].map(y=>low(y))){const r=runs(Math.round(sole-y*u));if(r.length!==2){bad.push(`높이 ${y}에서 다리가 ${r.length}개`);break}}
  const paws=runs(Math.round(sole-low(14)*u));if(paws.length===2)[-119+HX,2].forEach((c,i)=>near(((paws[i][0]+paws[i][1])/2-X0)/K,c,7,i?'앞발 자리':'뒷발 자리'));
  const face=runs(Math.round(sole-245*u)).filter(r=>r[1]>X(20)).at(-1);if(face)near((face[1]-face[0])/K,PLUSH?105:85,R.LONG?14:10,'얼굴 폭');
  const eyes=EYES.map((e,i)=>{try{const z=eyeFit(m,m,x=>X0+x*K,y=>sole-y*K,[e[0]+(i?1:1),e[1]]).eye;near((z[0]-X0)/K,e[0],6,'눈 자리');near((sole-z[1])/K,e[1],7,'눈높이');return z}catch{bad.push('눈을 찾지 못함');return null}});
  bad.push(...await require('./cat-photo.cjs').edge(f));
  return {bad,size:{px:[meta.width,meta.height],ear,sole,head:Math.round(u*100*meta.width/W),eyes}};
}
async function build(){
  const [m,f,c]=await Promise.all(['몸','먼다리','눈감음'].map(k=>load(file('오른쪽45'+k)))),q=await measure(file('오른쪽45몸')),Y0=q.size.sole,XX=x=>X0+x*K,YY=y=>Y0-y*K;
  const eyes=EYES.map(e=>eyeFit(m,c,XX,YY,[e[0]+1,e[1]])),lim=(v,a,b)=>Math.max(a,Math.min(b,v));if(eyes.some(e=>e.irisLeft>e.iris*.03))q.bad.push('감은 눈에 홍채가 남음');
  const raw=eyes.map(e=>e.line);for(const e of eyes){const t=lim(e.line[1],-8,8),b=lim(e.line[2],-5,8);e.line=[e.line[0]+(e.line[2]-b)/3,t,b]}
  let far=H-1;for(const n=y=>{let s=0;for(let x=X(0);x<W;x++)s+=f.a(x,y);return s};n(far)<20;)far--;
  // 먼 앞다리의 어깨는 가슴 윤곽에서 이어져 내려온다. 가슴 밖으로 튀어나온 윗부분을 완만하게 덜어 낸다
  const right=(z,h)=>{let x=W-1;while(x>X(0)&&!z.a(x,Math.round(YY(h))))x--;return x},HI=140,LO=R.low(72),top=right(m,HI)-2*K,low=right(f,LO),slope=(right(f,LO-8)-low)/8;
  for(let y=0;y<YY(LO);y++){const h=(Y0-y)/K,t=(HI-h)/(HI-LO),edge=h>HI?0:top*(1-t)**2*(1+2*t)+low*t*t*(3-2*t)+slope*(HI-LO)*t*t*(t-1);
    for(let x=X(0);x<W;x++){const i=(y*W+x)*4+3;f.d[i]=Math.round(f.d[i]*Math.max(0,Math.min(1,(edge-x)/5+.5)))}}
  if(R.PHOTO){R.photo();for(const z of [m,c,f])R.trimLegs(z.d,W,H,K,Y0,40)}
  const FIT={W,H,K,X0,Y0,farDrop:Y0-(3+GR)*K-far-1,eyes:eyes.map(e=>({eye:e.eye,line:e.line})),tail:tailLine(m,XX,YY,TAIL,K).map(p=>[(p[0]-X0)/K,(Y0-p[1])/K]),name};
  const png=b=>sharp(b.d,{raw:{width:W,height:H,channels:4}}).png().toBuffer(),near=await png(m),B=bellyPath(m,XX,-62,[120,120]);
  const under=await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><path d="${B.svg}"/></svg>`)).blur(1.5).png().toBuffer(),belly=await sharp(near).composite([{input:under,blend:'dest-in'}]).png().toBuffer();
  const url=async b=>'data:image/webp;base64,'+(await sharp(b).webp({lossless:true}).toBuffer()).toString('base64'),[n,cl,fa,be]=await Promise.all([near,await png(c),await png(f),belly].map(url));
  const code=[...['joint','leg','rest','walk','tailAt','earTurn','earPoint','blinkAt'].map(k=>String(R[k])),String(diag)].join('\n')+`\nconst RIG=${JSON.stringify(R.rig)},GROUND=RIG.ground||0,low=${R.low},TURN=${TURN},AT=${JSON.stringify(AT)},EARS=${JSON.stringify(EARS)},FIT=${JSON.stringify(FIT)},IMG=${JSON.stringify({near:n,closed:cl,far:fa,belly:be})};`;
  const page=fs.readFileSync(path.join(__dirname,'cat-diag.html'),'utf8').replace('/*CODE*/',()=>code);
  fs.writeFileSync(path.join(root,`output/새아이-${name}-오른쪽45.html`),page.replaceAll('45° 걷기','오른쪽 45° 걷기'));
  // 왼쪽 45도: 좌우 무늬가 같은 아이만 뒤집어 쓴다
  if(process.argv.includes('--mirror'))fs.writeFileSync(path.join(root,`output/새아이-${name}-왼쪽45.html`),page.replaceAll('45° 걷기','왼쪽 45° 걷기').replace('</style>','#stage{transform:scaleX(-1)}</style>').replace('let time=0,phase=0,','let time=0,phase=.5,'));
  return {...q,raw,eyes,farDrop:FIT.farDrop,belly:B.line,tail:FIT.tail.map(p=>p.map(Math.round))};
}
if(require.main===module)(async()=>{
  if(process.argv.includes('--build')){const o=await build();console.log(JSON.stringify(o));if(o.bad.length)process.exitCode=1;return}
  const t0=Date.now(),log=(...a)=>console.log(`${((Date.now()-t0)/1000).toFixed(0)}초`,...a),dir=fs.mkdtempSync(path.join(os.tmpdir(),'diag-')),G={};for(const k in GUIDE)G[k]=await guide(k,dir);log('틀',dir);
  if(process.argv.includes('--guide'))return;
  const body=file('오른쪽45몸');
  for(let round=0;round<2&&!fs.existsSync(body);round++){const ok=[];for(const x of await Promise.allSettled([1,2].map(i=>make(longRef('오른쪽45몸')?longText(PROMPT.몸):R.PHOTO?PROMPT.몸.replace('IMAGE 2 is the approved cat itself seen from the side; it fixes IDENTITY, coat and painting style.',Q.IDENTITY)+'\n'+Q.STYLE:PROMPT.몸,[G.몸,file(R.PHOTO?'정면앉기':'몸'),longRef('오른쪽45몸')||path.join(root,REF),path.join(root,PAWREF)],path.join(dir,`몸-${round*2+i}.png`))))){if(x.status==='rejected'){log(x.reason.message);continue}const m=await measure(x.value);if(R.PHOTO)m.bad.push(...await Q.same(x.value,file('정면앉기')));log(path.basename(x.value),JSON.stringify(m.size),m.bad.length?'탈락: '+m.bad.join(', '):'통과');if(!m.bad.length)ok.push(x.value)}if(ok.length)fs.copyFileSync(ok[0],body)}
  if(!fs.existsSync(body))throw Error('통과한 몸 없음: '+dir);
  const one=(k,imgs)=>{const o=file('오른쪽45'+k);return fs.existsSync(o)?null:make(PROMPT[k],imgs,o).catch(e=>{log(k,'다시 그림:',e.message);return make(PROMPT[k],imgs,o)})};
  await Promise.all([one('먼다리',[G.먼다리,body,path.join(root,PAWREF)]),one('눈감음',[body])]);log('그림 세 장 완료');
})().catch(e=>{console.error(e.message);process.exitCode=1});
