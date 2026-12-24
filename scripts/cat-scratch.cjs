// 새 아이 스크래쳐(22번): node scripts/cat-scratch.cjs 이름 "털색과 무늬(영어)" → 원화 후보 (--guide 는 자리판만, --n=2)
// 고른 후보로 화면 만들기: node scripts/cat-scratch.cjs 이름 x --join 후보.png [--mirror] → output/새아이-이름-스크래쳐-{오른쪽,왼쪽}.html
// 가슴을 낮춘 몸은 네 다리까지 한 장으로 그린다. 다른 자세의 다리를 끼워 굽히면 종이인형처럼 떨어져 보인다(12-23 가나 님). 앞발은 당기는 중간 위치로 그려 앞뒤로 덜 움직이게 한다
// 얼굴·꼬리는 확정 45° 서기(새아이-이름-오른쪽45몸·눈감음)의 픽셀을 쓴다
// 단위는 45° 걷기(cat-diag.cjs)와 같다: 1 = 4.06px, 머리 높이 100, x는 서 있을 때 가까운 어깨에서, y는 바닥에서 위
const fs=require('fs'),os=require('os'),path=require('path'),sharp=require('sharp'),D=require('./cat-diag.cjs'),{make,HEAD,LIGHT,LONGCOAT,longRef,LONGSET,longText}=require('./cat-make.cjs');
const root=path.join(__dirname,'..'),[,,name,coat]=process.argv,file=k=>path.join(root,`output/새아이-${name}-${k}.png`),K=4.06;
const W=1536,H=1024,X0=680,GY=990,X=x=>Math.round(X0+x*K),Y=y=>Math.round(GY-y*K),P=p=>`(${X(p[0])},${Y(p[1])})`;
const HD=[52,-66];   // 서기에서 머리가 옮겨 가는 거리(곤지 확정 스크래쳐에서 잼). 크기와 각도는 그대로
const MASK=[[-4,221],[-22,229],[-24,325],[60,330],[125,325],[125,206],[86,206],[74,204],[64,199],[54,195],[44,191],[24,196],[9,206],[0,218]];
// 먼치킨은 다리만 GR(50) 짧다. 몸통·머리·발 크기는 그대로 두고 바닥이 y=GR로 올라온다. 앞다리 마디도 그루밍과 같은 비율로 줄인다
const RIG=require('./cat-rig.cjs'),LONG=RIG.LONG,GR=RIG.GROUND||0,leg=y=>!GR||y>=110?y:y<=30?y+GR:30+GR+(y-30)*(80-GR)/80;
const FORE=GR?{shoulder:[40,120],elbow:[61,94],wrist:[84,75],paw:[98,9+GR]}:{shoulder:[40,120],elbow:[58,60],wrist:[96,30],paw:[108,9]},FARF=GR?{shoulder:[86,112],elbow:[104,96],wrist:[125,81],paw:[139,15+GR]}:{shoulder:[86,112],elbow:[104,64],wrist:[134,36],paw:[146,15]};
const smooth=Q=>{const n=Q.length,q=i=>Q[(i+n)%n];let d=`M${Q[0]}`;for(let i=0;i<n;i++){const [a,b,c,e]=[q(i-1),q(i),q(i+1),q(i+2)];d+=`C${b[0]+(c[0]-a[0])/6} ${b[1]+(c[1]-a[1])/6} ${c[0]-(e[0]-b[0])/6} ${c[1]-(e[1]-b[1])/6} ${c[0]} ${c[1]}`}return `<path d="${d}Z"/>`};
const BODY=[[64,174],[36,183],[6,195],[-25,207],[-57,216],[-90,222],[-118,220],[-137,208],[-146,182],[-146,150],[-142,115],[-139,80],[-137,45],[-139,25],[-137,13],[-126,8],[-110,9],[-100,15],[-100,30],[-103,55],[-96,85],[-78,104],[-50,107],[-18,99],[15,89],[42,82],[72,81],[98,89],[115,107],[121,130],[100,150]].map(([x,y])=>[x,x<-60?leg(y):y]);
const limb=(J,c)=>`<g stroke="${c}" fill="${c}" stroke-linecap="round" stroke-linejoin="round"><polyline points="${[J.shoulder,J.elbow].join(' ')}" stroke-width="36" fill="none"/><polyline points="${[J.elbow,J.wrist].join(' ')}" stroke-width="27" fill="none"/><ellipse cx="${J.paw[0]+1}" cy="${J.paw[1]+1}" rx="19" ry="11" stroke="none"/></g>`;
const LEG=limb(FORE,'#bdb7ab'),FAR=limb(FARF,'#a9a398')+`<g stroke="#a9a398" fill="#a9a398" stroke-linecap="round" stroke-linejoin="round"><polyline points="${[[-70,115],[-62,82],[-82,48],[-80,28]].map(([x,y])=>[x,leg(y)].join()).join(' ')}" stroke-width="27" fill="none"/><ellipse cx="-75" cy="${24+GR}" rx="19" ry="10" stroke="none"/></g>`;
// 확정 서기의 머리를 낮춘 자리로 그대로 옮긴다(정수 이동만)
async function stand(kind){const b=await sharp(file('오른쪽45'+kind)).ensureAlpha().raw().toBuffer({resolveWithObject:true});if(b.info.width!==1024||b.info.height!==1536)throw Error('서기 원화 크기 '+b.info.width+'×'+b.info.height);return b.data}
async function mask(poly,soft){return sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1536"><rect width="100%" height="100%"/><polygon points="${poly.map(p=>p.join(',')).join(' ')}" fill="#fff"/></svg>`)).blur(soft).extractChannel(0).raw().toBuffer()}
async function placed(kind,sole,soft=6){const s=await stand(kind),m=await mask(MASK.map(([x,y])=>[D.X0+x*K,sole-y*K]),soft),dx=Math.round(X0+HD[0]*K-D.X0),dy=Math.round(GY-HD[1]*K-sole),d=Buffer.alloc(W*H*4),M=Buffer.alloc(W*H);
  for(let y=0;y<1536;y++)for(let x=0;x<1024;x++){const u=x+dx,v=y+dy,i=(y*1024+x)*4,o=(v*W+u)*4;if(u<0||v<0||u>=W||v>=H||!m[i/4])continue;s.copy(d,o,i,i+4);M[o/4]=m[i/4]}return {d,m:M,dx,dy}}
// 장모종: 옅은 색이 털 윤곽이다. 털 길이는 확정 서기와 같다(docs/04_prd.md #coat-length). F: 가슴 아래, 배 아래, 허벅지 뒤, 가슴 앞으로 더 나오는 길이
const PLUSH=/페르시안/.test(name||''),F=PLUSH?{chest:26,belly:26,thigh:12,front:18}:{chest:17,belly:17,thigh:6,front:13};
const FUR=LONG?`<g fill="#ebe7df">${smooth([[-10,160],[30,176],[70,172],[108,160],[121+F.front-2,140],[121+F.front,122],[115+F.front/2,100],[96,86-F.chest],[70,80-F.chest],[42,82-F.chest],[14,89-F.belly],[-18,99-F.belly],[-48,107-F.belly],[-70,104],[-60,150]])}${smooth([[-118,205],[-138-F.thigh,197],[-147-F.thigh,166],[-146-F.thigh,130],[-141-F.thigh/2,98],[-134,84],[-110,120]])}</g>`:'';
const COATTEXT=()=>`\n${LREF?longText(LONGCOAT):LONGCOAT} LONG COAT IN THIS POSE: the mane flows from behind the cheeks down over neck, shoulders and chest; its front edge reaches x ${X(121+F.front)} at y ${Y(125)} and it ends in one soft rounded lower edge at y ${Y(81-F.chest)} below the chest, above the wrists. The belly fur hangs as a soft calm curtain down to y ${Y(89-F.belly)} at x ${X(15)}, rising with the belly to y ${Y(107-F.belly)} at x ${X(-48)}. Long feathering behind the thigh reaches x ${X(-147-F.thigh)} and ends above the hock. The fur has exactly the same length as on the standing cat of IMAGE 2: it hangs down with gravity, it does NOT reach the ground. Both elbows may be softly veiled, but from below the elbow down to the toes BOTH reaching front legs stand completely free of the mane, and so do both hind legs from the hock down. The clear transparent gap between the two forearms begins right below the mane and stays open down to the paws. The chin and the whole lower face stay clearly visible in front of the mane. No hair crosses the eyes, nose, mouth or toes.\n`;
const LREF=longRef('스크래쳐-후보1');   // 앙고라의 스크래쳐 원화가 있으면 다른 장모종은 그것을 자세·털 기준으로 쓴다
const prompt=()=>`${HEAD}IMAGE 1 fixes POSE and POSITION: the finished head of an approved cat, already in its final place, on a plain flat-coloured mannequin body. IMAGE 2 is the same approved cat standing in this same three-quarter view; it fixes coat, build, leg thickness, paws and painting style. IMAGE 3 is a DIFFERENT, heavier cat with its chest lowered and front legs reaching forward, in this same view. Use IMAGE 3 ONLY for how the lowered chest, shoulder and reaching front leg flow into each other. Never copy its black and white patches, green eyes, pink nose or fat build.${LONG?' It is short-haired: ignore its coat length.':''} IMAGE 4 shows paw shape only.

Paint the COMPLETE cat of IMAGE 1 and IMAGE 2 scratching a floor scratcher, body and face turned 45 degrees to the lower right of the viewer. Hips stay high, chest is lowered halfway, BOTH front legs reach forward and rest on the ground. Turn every flat mannequin shape into the real furred body of this same cat, precisely in the same place.

ONE LIVING BODY, painted in one go, never a paper puppet made of cut-out parts. All FOUR legs are painted. The neck widens softly out of the head into the shoulders. The chest is NOT a round ball or a bib with its own outline: it runs down into both front legs, and each upper arm grows out of the chest with continuous fur, exactly as naturally as in IMAGE 3. The far front leg and far hind leg are the same coat, same fur length and same crispness as the near ones, only a little deeper in soft shade where they pass behind the body.
NO TAIL. The tail is painted on another layer: the rump is one smooth closed rounded curve, no tail and no stump.

CANVAS. ${W} x ${H} pixels landscape, genuine transparent RGBA background. Coordinates are pixels on this canvas, x to the right, y down.
- HEAD: unchanged from IMAGE 1: size, angle, face, open eyes, ears, whiskers. Ear tip to chin ${Math.round(100*K)} px, near ear tip ${P([9+HD[0],300+HD[1]])}, lowest point of the chin ${P([63+HD[0],200+HD[1]])}. Do not raise, lower, enlarge or re-crop it.
- BACK: from behind the near ear one long calm line runs back and gently UP through ${P([36,183])}, ${P([6,195])}, ${P([-25,207])}, ${P([-57,216])} to the high rounded rump, top y ${Y(222)} at x ${X(-92)}, left edge x ${X(-146)} at y ${Y(166)}. Slim and almost straight: no hump, no dip, no thick neck.
- UNDERSIDE: ${LONG?'the body under the fur has its ':''}chest front edge x ${X(121)} at y ${Y(130)} under the chin, lowest chest edge y ${Y(81)} near x ${X(58)}, then the belly rises gently back through ${P([15,89])} and ${P([-18,99])} to ${P([-62,106])} in front of the thigh.
- NEAR FRONT LEG: shoulder ${P(FORE.shoulder)}, elbow ${P(FORE.elbow)} bent only slightly, wrist ${P(FORE.wrist)}, paw centre ${P(FORE.paw)}, flat on the ground. One continuous limb about ${Math.round(33*K)} px thick at the elbow and ${Math.round(26*K)} px at the wrist, exactly as thick as the standing front leg in IMAGE 2. The shoulder melts into the body with no edge.
- FAR FRONT LEG: comes out from behind the chest at ${P([92,98])}, elbow ${P(FARF.elbow)}, wrist ${P(FARF.wrist)}, paw centre ${P(FARF.paw)}, parallel to the near front leg, same length and thickness, slightly higher on the canvas because it is farther away. A clear empty transparent gap separates the two forearms and the two front paws; the paws do not touch or overlap.
- FAR HIND LEG: behind the near one, paw centre ${P([-76,23+GR])}, a clear transparent gap between the two hind legs below the belly.
- NEAR HIND LEG: standing exactly as in IMAGE 2: thigh, knee, hock, paw centre ${P([-119,17+GR])}, sole y ${Y(8+GR)}.${GR?'\n- SHORT LEGS: this cat has legs HALF as long as the cat in IMAGE 3, exactly as short as in IMAGE 2. Every paw stands on the ground at the positions above and the belly is close to the ground. Body, head and paw size are normal. Never lengthen the legs and never paint anything lower than y '+Y(GR-4)+'.':''}
- Do NOT paint any scratcher, ground or shadow.

PAWS IN THREE-QUARTER VIEW. IMAGE 4 fixes the PAW SHAPE only; do not copy its white colour. Each paw points to the lower right. Four toes: the toe nearest the viewer, on the LEFT, is the widest smooth rounded mass, each next toe toward the right is narrower. Claws hidden. Never a frontal symmetric paw.

THIS CAT. ${coat} Same coat colours and pattern style as IMAGE 2. Markings stay on their own body part and keep their order from chest to rump. Do not add white or stripes that IMAGE 2 does not have. The coat colour runs without a step from the head into the neck and shoulder.${LONG?'\n'+COATTEXT():'\n'}
${LIGHT}
Legs, chest and thigh separate from each other only by soft warm light and shade, never by a hard outline. No mannequin, guide lines, text, halo or props. One cat only.\n`;
// 앙고라를 기준으로 쓸 때는 IMAGE 3 설명을 바꾼다
const brief=()=>LREF?prompt().replace(/IMAGE 3 is a DIFFERENT, heavier cat[\s\S]*?ignore its coat length\./,LONGSET):prompt();
module.exports={LONG,PLUSH,GR,placed,stand,W,H,X0,GY,K,HD,FORE,FARF,MASK};
if(require.main===module)(async()=>{
  const q=await D.measure(file('오른쪽45몸')),sole=q.size.sole;
  if(process.argv.includes('--join')){const o=await require('./cat-scratch-page.cjs').join({name,sole,eyes:q.size.eyes,pick:process.argv[process.argv.indexOf('--join')+1],mirror:process.argv.includes('--mirror')});console.log(JSON.stringify(o));if(o.bad.length)process.exitCode=1;return}
  const t0=Date.now(),log=(...a)=>console.log(`${((Date.now()-t0)/1000).toFixed(0)}초`,...a),dir=fs.mkdtempSync(path.join(os.tmpdir(),'scratch-')),g=path.join(dir,'자리판.png'),h=await placed('몸',sole);
  for(let i=0;i<W*H;i++)h.d[i*4+3]=Math.round(h.d[i*4+3]*h.m[i]/255);
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%" fill="#fff"/><g transform="translate(${X0} ${GY}) scale(${K} ${-K})">${FUR}${FAR}<g fill="#cbc6bb">${smooth(BODY)}</g>${LEG}</g></svg>`;
  await sharp(Buffer.from(svg)).composite([{input:await sharp(h.d,{raw:{width:W,height:H,channels:4}}).png().toBuffer()}]).png().toFile(g);log(g);if(process.argv.includes('--guide')){fs.writeFileSync(g+'.txt',brief());return}
  await sharp(path.join(root,'output/12-17-검수/곤지-28자세/기지개/자세-2.webp')).png().toFile(path.join(os.tmpdir(),'gon-reach.png'));const n=+(process.argv.find(a=>a.startsWith('--n='))||'--n=2').slice(4),ref=LREF||path.join(os.tmpdir(),'gon-reach.png'),imgs=[g,file('오른쪽45몸'),ref,path.join(root,'output/새아이-45발-참고.png')];
  for(const r of await Promise.allSettled(Array.from({length:n},(_,i)=>make(brief(),imgs,path.join(dir,`긁기-${i+1}.png`)))))log(r.status==='rejected'?r.reason.message:r.value);
})().catch(e=>{console.error(e.message);process.exitCode=1});
