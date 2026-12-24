// 쎄쎄의 가슴 낮춘 자세(21·22·28번에 함께 쓴다) 원화: node scripts/cat-ses-low.cjs <임시 폴더> [--guide] → 자리판과 후보 두 장
// 머리와 뒷몸은 확정 45° 서기(1194×1596) 픽셀을 그대로 쓰고, 낮춘 몸통과 두 앞다리만 새로 그린다. 꼬리는 확정 원화에서 따로 붙인다
// 좌표는 확정 서기 원화의 px이고, 자리판은 OFF만큼 옮긴 1536×1024다
const path=require('path'),fs=require('fs'),sharp=require('sharp'),{make,HEAD,LIGHT}=require('./cat-make.cjs'),root=path.join(__dirname,'..'),file=k=>path.join(root,'output',k);
// 왼쪽은 명령 끝에 '왼쪽'을 붙인다. 왼쪽 서기 원화를 뒤집어 오른쪽을 보게 놓고 계산한 뒤, 저장할 때 다시 뒤집는다(귀 끝~턱 443px)
const LEFT=process.argv.includes('왼쪽'),SIDE=LEFT?'왼쪽':'오른쪽',FACE=LEFT?443:431,turn=q=>LEFT?q.flop():q;
const W=1536,H=1024,OFF=LEFT?[-60,-484]:[-60,-488],DROP=LEFT?[0,300]:[0,268],STAND=`네아이-쎄쎄-${SIDE}45원화.png`,BARE=LEFT?STAND:'네아이-쎄쎄-오른쪽45서기-2.png',SHIFT=LEFT?[0,0]:[170,60],LOWREF='12-17-검수/곤지-28자세/기지개/자세-2.webp';
const MASK=LEFT?[[490,60],[890,60],[900,230],[935,330],[955,440],[915,495],[865,518],[815,531],[755,537],[680,531],[595,510],[540,480],[512,430],[488,300]].map(([x,y])=>[x+241,y+109]):[[520,60],[920,60],[925,230],[960,330],[960,440],[930,490],[880,515],[840,524],[780,527],[700,520],[620,500],[565,470],[548,430],[525,300]].map(([x,y])=>[x+200,y+151]);   // 머리 둘레(앉기 좌표 + 200,151)
const HIP=LEFT?[[130,700],[232,692],[325,586],[395,548],[440,700],[465,860],[468,1010],[540,1085],[660,1120],[660,1530],[130,1530]]:[[150,560],[330,560],[400,700],[430,860],[470,1010],[600,1040],[600,1530],[150,1530]];   // 확정 픽셀을 남길 뒷몸
const smooth=Q=>{const n=Q.length,q=i=>Q[(i+n)%n];let d=`M${Q[0]}`;for(let i=0;i<n;i++){const [a,b,c,e]=[q(i-1),q(i),q(i+1),q(i+2)];d+=`C${b[0]+(c[0]-a[0])/6} ${b[1]+(c[1]-a[1])/6} ${c[0]-(e[0]-b[0])/6} ${c[1]-(e[1]-b[1])/6} ${c[0]} ${c[1]}`}return `<path d="${d}Z"/>`};
// 앞다리: 어깨 → 팔꿈치 → 손목 → 앞발. 확정 서기의 마디 길이(310·305·111)를 지킨다
const move=LEFT?55:0,NEAR=[[735,965],[902,1216],[1118,1427],[1200,1484]].map(([x,y])=>[x+move,y]),FAR=[[900,945],[1067,1193],[1283,1404],[1365,1461]].map(([x,y])=>[x+move,y]),WID=[200,150,112,104];
const TORSO=LEFT?[[236,740],[238,680],[272,622],[325,578],[400,552],[460,546],[540,568],[640,632],[720,705],[790,775],[900,850],[1010,900],[1055,960],[1040,1050],[985,1130],[890,1165],[770,1150],[680,1128],[590,1106],[510,1090],[462,1050],[400,900],[300,800]]:[[290,720],[340,655],[400,634],[480,655],[570,700],[660,752],[740,800],[860,850],[960,900],[1000,960],[985,1050],[930,1130],[840,1165],[720,1150],[600,1100],[500,1050],[430,1000],[380,860],[300,760]];
const limb=F=>{const J=[...F.slice(0,3),[F[3][0]-14,F[3][1]-55]];return J.slice(1).map((b,i)=>{const a=J[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[-(b[1]-a[1])/l,(b[0]-a[0])/l],p=WID[i]/2,q=WID[i+1]/2;return `<polygon points="${[[a[0]+n[0]*p,a[1]+n[1]*p],[b[0]+n[0]*q,b[1]+n[1]*q],[b[0]-n[0]*q,b[1]-n[1]*q],[a[0]-n[0]*p,a[1]-n[1]*p]].map(v=>v.join()).join(' ')}"/><circle cx="${a[0]}" cy="${a[1]}" r="${p}"/><circle cx="${b[0]}" cy="${b[1]}" r="${i==2?0:q}"/>`}).join('')+`<ellipse cx="${F[3][0]}" cy="${F[3][1]-54}" rx="76" ry="54"/>`};
const svg=()=>`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%" fill="#fff"/><g transform="translate(${OFF})"><g fill="#a9a294">${limb(FAR)}</g><g fill="#cbc6bb">${smooth(TORSO)}</g><g fill="#bdb7ab">${limb(NEAR)}</g></g></svg>`;
// src의 area 안쪽 픽셀을 자리판에 옮긴다(크기 그대로)
async function patch(src,area,move,soft,shift=[0,0]){const {data:s,info:{width:w,height:h}}=await turn(sharp(src).ensureAlpha()).raw().toBuffer({resolveWithObject:true}),[mx,my]=move,pts=area.map(([x,y])=>[x+mx,y+my].join()).join(' '),m=await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%"/><polygon fill="#fff" points="${pts}"/></svg>`)).blur(soft).extractChannel(0).raw().toBuffer(),d=Buffer.alloc(W*H*4);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const X=x-mx-shift[0],Y=y-my-shift[1];if(m[y*W+x]&&X>=0&&Y>=0&&X<w&&Y<h)s.copy(d,(y*W+x)*4,(Y*w+X)*4,(Y*w+X)*4+4)}return {d,m}}
const P=([x,y])=>`(${Math.round(x+OFF[0])},${Math.round(y+OFF[1])})`,X=x=>Math.round(x+OFF[0]),Y=y=>Math.round(y+OFF[1]);
const T=LEFT?{ear:198,chin:642,rump:[450,543],b1:[600,602],b2:[770,760],thigh:[540,1055],belly:[890,1165]}:{ear:241,chin:672,rump:[400,634],b1:[570,700],b2:[740,800],thigh:[500,1050],belly:[840,1165]};
const prompt=()=>`${HEAD}IMAGE 1 fixes POSE and POSITION: the finished head and the finished hindquarters (rump, thighs, both hind legs) of the approved cat SSESSE are already in their final place; the plain flat-coloured shapes between and below them are a mannequin of the torso and the two front legs. IMAGE 2 is the same approved cat standing (1194 x 1596 original, ear tip to chin ${FACE} px); it fixes the coat, stripes, build, leg length, paws and painting style. IMAGE 3 is another approved cat in this same bow. Use IMAGE 3 ONLY for how the pose works: rump high, spine sloping down to the shoulders, both front legs reaching forward, chest halfway down. Never copy its coat, face, half-closed eyes, tail or thicker body.

Paint the COMPLETE cat of IMAGE 1 and IMAGE 2 in a playful half bow, body and face turned 45 degrees to the lower right of the viewer. Keep the head and the hindquarters exactly as they are in IMAGE 1. Turn every flat mannequin shape into the real furred body of this same cat, precisely in the same place.

CANVAS. ${W} x ${H} pixels landscape, genuine transparent RGBA background. Ear tip to chin stays ${FACE} px. Coordinates are pixels on this canvas, x to the right, y down.
- HEAD: unchanged: size, place, face, wide open eyes, ears, whiskers, closed mouth. Near ear tip y ${Y(T.ear+DROP[1])}, chin y ${Y(T.chin+DROP[1])}.
- HINDQUARTERS: unchanged: rump, thighs, both hind legs and white hind socks. Rump top y ${Y(T.rump[1]-(LEFT?0:4))}.
- NO TAIL. The cat is painted WITHOUT its tail: the rump is a smooth, finished, rounded furry surface. (The tail is added later.)
- BACK: from the rump top ${P(T.rump)} one long smooth gentle slope runs down through ${P(T.b1)} and ${P(T.b2)} into the nape behind the near ear. No hump, no notch, no thick collar.
- BELLY: from the hind thigh ${P(T.thigh)} a soft line runs to the lowered chest, lowest point about ${P(T.belly)}. There is clear empty space between chest and ground (ground y ${Y(1494)}).
- NEAR FRONT LEG: shoulder ${P(NEAR[0])}, elbow ${P(NEAR[1])}, wrist ${P(NEAR[2])}, sole ${P(NEAR[3])}. One nearly straight, only very slightly bent reach forward and down. Upper arm 302 px, forearm 302 px, wrist to sole 100 px: allowed difference 3 percent. Do not lengthen or shorten it.
- FAR FRONT LEG: parallel, a little higher and further right: elbow ${P(FAR[1])}, wrist ${P(FAR[2])}, sole ${P(FAR[3])}. A clear gap of background shows between the two forelegs near the paws.
- Forearm about 130 px wide, wrist about 105 px, paw about 150 px wide, the same slim legs and paws as in IMAGE 2.
- Do NOT paint any scratcher, toy, ground or shadow. Nothing else.

ONE BODY. Torso, shoulder and foreleg are one continuous living body; the shoulder blade slides forward and the skin follows. Never a paper-doll joint, never a leg stuck on, no seam at shoulder or elbow, no kink.
PAWS IN THREE-QUARTER VIEW, flat on the ground. Four toes each. The toe nearest the viewer, on the left, is the widest; each next toe toward the right is narrower. Short soft creases curve around the rounded form. Never a frontal symmetric paw. No claws.

THIS CAT. Short warm orange tabby coat: light apricot ground with clear orange stripes, exactly the colours of IMAGE 2, never darker or more saturated. White: chin, throat, chest and belly. Front socks are short, only the paw; bands cross each foreleg at the same spacing as in IMAGE 2. Stripes on back, side and shoulder keep the width, spacing, number and curved direction of IMAGE 2: they stay on their own body part when the body folds and run without a break from the hindquarters into the torso and from the neck into the shoulder. No solid orange areas, no spots.

${LIGHT}
Legs, chest and belly separate from each other only by soft warm light and shade, never by a hard outline. The fur is smooth and laid flat, and equally detailed from face to paws.
No mannequin, guide lines, text, halo or props.
`;
// 고른 후보의 몸통·앞다리에 확정 서기의 머리·뒷몸·꼬리 픽셀을 얹는다: node scripts/cat-ses-low.cjs --join 후보.png [저장.png]. 꼬리 자리만큼 위로 400px 넓다
const UP=400,KEEP=LEFT?[[40,90],[500,90],[500,300],[300,330],[285,480],[308,545],[316,625],[380,760],[455,880],[462,1010],[510,1090],[660,1150],[660,1530],[130,1530],[130,760],[40,600]]:[[40,90],[520,90],[520,320],[330,345],[320,480],[350,575],[362,660],[400,760],[425,880],[428,1010],[470,1090],[600,1150],[600,1530],[130,1530],[130,760],[40,600]],GAIN=[1.016,1.02,1.004],OUT=`네아이-쎄쎄-${SIDE}45낮춤-원화.png`;
async function join(pick,save=file(OUT)){const h2=H+UP,lim=v=>Math.max(0,Math.min(1,v)),{data:st,info:{width:w,height:h}}=await turn(sharp(file(STAND)).ensureAlpha()).raw().toBuffer({resolveWithObject:true}),{data:g,info}=await sharp(pick).ensureAlpha().raw().toBuffer({resolveWithObject:true});if(info.width!==W||info.height!==H)throw Error('후보 크기 '+info.width+'×'+info.height);
  const o=Buffer.alloc(W*h2*4);g.copy(o,UP*W*4);for(let i=0;i<W*h2;i++){if(LEFT){const k=lim((60-o[i*4]+o[i*4+2])/40),add=[2+5*k,7,9];for(let c=0;c<3;c++)o[i*4+c]=Math.min(255,o[i*4+c]+add[c])}else for(let c=0;c<3;c++)o[i*4+c]=Math.min(255,o[i*4+c]*GAIN[c]);   // 왼쪽 값은 고른 후보와 서기 원화의 줄무늬·바탕·흰 털을 재서 정했다
    if(o[i*4+3]<48)o[i*4+3]=0}
  const edge=(X,Y)=>{let k=0;while(k<7&&st[(Y*w+X-k)*4+3]>250)k++;return (k-2)/4};
  for(const [area,mx,my] of [[KEEP,OFF[0],OFF[1]+UP],[MASK,OFF[0]+DROP[0],OFF[1]+UP+DROP[1]]]){const m=await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${h2}"><rect width="100%" height="100%"/><polygon fill="#fff" points="${area.map(([x,y])=>[x+mx,y+my].join()).join(' ')}"/></svg>`)).blur(5).extractChannel(0).raw().toBuffer();
    for(let y=0;y<h2;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4;let t=m[y*W+x]/255;if(!t)continue;const X=x-mx,Y=y-my,j=(Y*w+X)*4,ok=X>=0&&Y>=0&&X<w&&Y<h;
      if(area===MASK&&x<735&&y>640&&ok){const q=LEFT?lim((y-652)/10):lim((y-688)/16);t*=1-q+q*lim((st[j+3]-200)/55)*lim(edge(X,Y))}   // 귀 뒤 목덜미: 원화의 옅은 가장자리를 쓰지 않는다
      const a=ok?st[j+3]:0,b=o[i+3],A=a*t+b*(1-t);for(let c=0;c<3;c++)o[i+c]=A?Math.round(((ok?st[j+c]:0)*a*t+o[i+c]*b*(1-t))/A):0;o[i+3]=Math.round(A)}}
  await turn(sharp(o,{raw:{width:W,height:h2,channels:4}})).png().toFile(save);return save}
module.exports={join,UP,W,H,OFF,DROP,STAND,BARE,MASK,HIP,NEAR,FAR,patch,file,prompt};
if(require.main===module&&process.argv[2]==='--join')join(process.argv[3],process.argv[4]==='왼쪽'?undefined:process.argv[4]).then(console.log).catch(e=>{console.error(e.message);process.exitCode=1});
else if(require.main===module)(async()=>{const dir=path.resolve(process.argv[2]),g=path.join(dir,'낮춤-자리판.png'),png=async({d,m})=>{const o=Buffer.from(d);for(let i=0;i<W*H;i++)o[i*4+3]=Math.round(o[i*4+3]*m[i]/255);return sharp(o,{raw:{width:W,height:H,channels:4}}).png().toBuffer()};
  const hip=await png(await patch(file(BARE),HIP,OFF,4,SHIFT)),head=await png(await patch(file(STAND),MASK,[OFF[0]+DROP[0],OFF[1]+DROP[1]],4));
  await sharp(Buffer.from(svg())).composite([{input:hip},{input:head}]).png().toFile(g);fs.writeFileSync(path.join(dir,'낮춤-지시문.txt'),prompt());console.log(g);if(process.argv.includes('--guide'))return;
  const look=path.join(dir,'서기.png');await turn(sharp(file(STAND))).png().toFile(look);
  for(const r of await Promise.allSettled([1,2].map(i=>make(prompt(),[g,look,file(LOWREF)],path.join(dir,`낮춤-${i}.png`)))))console.log(r.status==='rejected'?r.reason.message:r.value)})().catch(e=>{console.error(e.message);process.exitCode=1});
