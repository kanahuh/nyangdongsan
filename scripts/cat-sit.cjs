// 새 아이 정면 앉기: node scripts/cat-sit.cjs 이름 "털색과 무늬(영어)" 후보 세 장 → 이름 x --join 고른후보.png → output/새아이-이름-정면앉기.png
// 머리와 감은 눈은 걷기 정면(정면몸·정면눈감음)의 픽셀을 그대로 쓰고 목 아래만 새로 그린다. 단위와 배율은 cat-turn.cjs와 같다.
const fs=require('fs'),os=require('os'),path=require('path'),sharp=require('sharp'),{make,HEAD,LIGHT,FOLDED,LONGCOAT,longRef,LONGSET,longText}=require('./cat-make.cjs'),R=require('./cat-rig.cjs');
const root=path.join(__dirname,'..'),K=4.5,W=1024,H=1536,CX=512,GY=1476,[,,name,coat]=process.argv,file=k=>path.join(root,`output/새아이-${name}-${k}.png`);
const X=x=>Math.round(CX+x*K),Y=y=>Math.round(GY-y*K),P=(x,y)=>`(${X(x)},${Y(y)})`,both=(x,y)=>`${P(-x,y)} and ${P(x,y)}`;
// 몸 반폭: 네 아이 확정 앉기의 중간값에 가까운 날씬한 쪽(제안값). 높이:반폭
const BODY=[[200,41],[170,51],[140,61],[110,71],[85,78],[60,79],[40,72]],PLUSH=/페르시안/.test(process.argv[2]||''),HALF=PLUSH?[[200,60],[170,76],[140,84],[110,90],[85,94],[60,95],[40,88]]:R.LONG?[[200,50],[170,64],[140,72],[110,80],[85,86],[60,87],[40,80]]:BODY;   // 장모종은 털까지 넣은 폭. 페르시안은 확정된 정면 걷기의 풍성한 폭에 맞춘다(12-23)
const TAIL=PLUSH?[[-68,66],[-86,54],[-90,38],[-84,26],[-72,21],[-60,21]]:R.LONG?[[-62,64],[-83,52],[-90,37],[-84,25],[-72,20],[-60,20]]:[[-60,58],[-84,46],[-95,30],[-88,17],[-74,13],[-60,13]],TW=PLUSH?42:R.LONG?40:24;
// 다리가 짧은 아이(먼치킨): 턱(200) 위와 발(20) 크기는 그대로, 바닥만 GR만큼 올리고 그 사이를 고르게 줄인다. 앉은키는 선 키와 같다
const GR=R.GROUND,sit=y=>!GR||y>=200?y:y<=20?y+GR:20+GR+(y-20)*(180-GR)/180;
if(GR){for(const h of HALF)h[0]=sit(h[0]);for(const t of TAIL)t[1]=sit(t[1])}
const smooth=P=>{const n=P.length,q=i=>P[(i+n)%n];let d=`M${P[0]}`;for(let i=0;i<n;i++){const a=q(i-1),b=q(i),c=q(i+1),e=q(i+2);d+=`C${b[0]+(c[0]-a[0])/6} ${b[1]+(c[1]-a[1])/6} ${c[0]-(e[0]-b[0])/6} ${c[1]-(e[1]-b[1])/6} ${c[0]} ${c[1]}`}return `<path d="${d}Z"/>`};
const flip=P=>smooth(P)+smooth(P.map(([x,y])=>[-x,y]).reverse()),ears=R.FOLD?flip([[12,274],[17,281],[28,281],[39,276],[46,266],[47,254],[40,252],[29,259],[17,267]]):flip([[46,250],[46,268],[42,288],[38,299],[35,299],[28,290],[17,276],[14,262],[30,250]]);
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%" fill="#fff"/><g transform="translate(${CX} ${GY}) scale(${K} ${-K})" fill="#d3cfc6">
${R.LONG?`<g fill="#ebe7df">${flip([[-4,214],...HALF.map(([y,x])=>[x,y]),[64,22],[46,12],[-4,12]])}</g>`:""}<g fill="#c3beb3">${flip([[-4,214],...BODY.map(([y,x])=>[x,y]),...[[60,20],[46,10],[-4,10]].map(([x,y])=>[x,sit(y)])])}</g>
<g fill="#b3ada1">${[-43,43].map(x=>`<ellipse cx="${x}" cy="${sit(11)}" rx="13" ry="9"/>`).join('')}</g>
<polyline points="${TAIL.map(p=>p.join(',')).join(' ')}" fill="none" stroke="#9f988b" stroke-width="${TW}" stroke-linecap="round" stroke-linejoin="round"/>
${flip([[-3,150],[24,140],[31,110],[30,70],[29,35],[31,20],[31,8],[27,1],[16,0],[5,1],[1.5,8],[1.5,30],[-3,60]].map(([x,y])=>[x,sit(y)]))}${ears}<ellipse cx="0" cy="238" rx="46" ry="38"/></g></svg>`;
const prompt=`${HEAD}IMAGE 1 is a plain mannequin that fixes POSE, PROPORTIONS and the POSITION of every part. IMAGE 2 is the approved cat itself, standing; it fixes IDENTITY, head, coat and painting style. IMAGE 3 is another approved cat of the same family, seated. Use IMAGE 3 ONLY for how a real cat sits: soft sloping shoulders, straight front legs, folded haunches. Never copy its colour, eyes, face or heavy build.

Paint the COMPLETE cat of IMAGE 2 SITTING upright, facing the viewer exactly head-on, precisely over the mannequin.

CANVAS. ${W} x ${H} pixels portrait, genuine transparent RGBA background. Coordinates are pixels on this canvas, x to the right, y down.
- HEAD: identical to IMAGE 2 in size, position, face, ears and whiskers. ${R.FOLD?`${FOLDED} Top y ${Y(281)}. Lowest point of the chin y ${Y(200)}. Eyes ${both(18.5,239)}. Top to chin ${81*K} px, whole height ${Math.round(281*K)} px.`:`Ear tips ${both(37,300)}. Lowest point of the chin y ${Y(200)}. Eyes ${both(18.5,239)}. Ear tip to chin ${100*K} px, whole height ${(300-GR)*K} px${GR?'':': the head is exactly a third of the height'}.`}
${R.LONG?`- ${LONGCOAT} Here the full mane and bib falls from the cheeks over the chest to y ${Y(PLUSH?95:105)}, covering the tops of the front legs in one soft rounded edge.\n`:''}- BODY: ${PLUSH?'a full, round, very fluffy pear shape, as voluminous as the standing cat in IMAGE 2; the volume is long soft fur, not a fat body':'a slim soft pear shape'}. From under the cheeks the outline slopes in one long smooth curve, half width ${HALF.map(([y,x])=>`${Math.round(x*K)} px at y ${Y(y)}`).join(', ')}, then rounds in under the haunches. No shoulder bulge, no waist pinch.
- FRONT LEGS straight down under the shoulders, side by side and almost touching, paw centres x ${X(-16)} and ${X(16)}, each paw ${Math.round(29*K)} px wide, both flat on y ${Y(GR)}.${GR?` SHORT LEGS are the defining feature of this breed (Munchkin): the front legs are short but sturdy and straight, so the chest sits low, only ${(200-GR)*K} px from chin to ground, as in the mannequin. Paws, head and body width keep normal adult size. Not a kitten, not crouching; never lengthen the legs. The space below y ${Y(GR)} stays empty and transparent.`:''} No background shows between the legs above the paws: behind them is softly shaded belly fur.
- HIND LEGS folded: a rounded thigh on each side, and one hind paw peeking out beside each front paw, centres x ${X(-43)} and ${X(43)}, soles about y ${Y(3+GR)}, slightly smaller because they are behind.
- TAIL about ${TW*K} px thick, wrapping the LEFT side of the picture: its root is hidden BEHIND the hip, so the hip and thigh outline runs unbroken in front of it and the tail never starts on top of the thigh. It comes out from behind the hip, hugs the outside of the left thigh on the ground and curves forward in one soft arc through ${TAIL.map(p=>P(...p)).join(', ')}, ending in a rounded tip beside the left hind paw. The inner edge of the tail touches the thigh and hip along its whole length: no background shows between tail and body, only a soft contact shadow in the coat colour. The tail never passes under or in front of the paws. Keep it fully inside the canvas.

THIS CAT. The same individual as IMAGE 2. ${coat} The chest patch, leg markings and paw colour are the same as in IMAGE 2: same shape, same width, same height on every leg. Any stripes keep the same colour, width and spacing as in IMAGE 2: they wrap the front legs as level bands, curve around the flanks and folded thighs following the body, and ring the tail evenly to the tip. Left and right are balanced but natural. Do not add white or stripes that IMAGE 2 does not have.

${LIGHT}
The body has gentle volume: the front legs separate from the chest and thighs only by soft warm grey light, never by a hard outline.
No mannequin, guide lines, text, shadow, ground, halo or props.\n`;
const load=f=>sharp(f).ensureAlpha().resize(W,H,{fit:'fill'}).raw().toBuffer();
const LONGW=R.LONG;
async function measure(f){
  const meta=await sharp(f).metadata(),d=await load(f),bad=[],size={px:[meta.width,meta.height]},a=(x,y)=>d[(y*W+x)*4+3]>128;if(Math.abs(meta.width/meta.height-W/H)>.01)bad.push('캔버스 비율');
  const row=y=>{let l=W,r=-1;for(let x=0;x<W;x++)if(a(x,y)){l=Math.min(l,x);r=x}return [l,r]};
  let top=0;while(top<H&&row(top)[1]<0)top++;
  const foot=y=>{let n=0;for(let x=X(-28);x<=X(28);x++)n+=a(x,y);return n};let sole=H-1;while(sole&&foot(sole)<20)sole--;sole++;
  Object.assign(size,{top,sole,height:+((sole-top)/K).toFixed(1),head:Math.round(100*K*meta.width/W)});
  if(Math.abs(size.height-(R.TOP-GR))>8)bad.push('앉은키 '+size.height);sole+=GR*K;size.sole=sole;   // 이 아래의 높이는 공통 좌표다
  size.half=HALF.map(([y,x])=>{const [l,r]=row(Math.round(sole-y*K)),R=(r-CX)/K,L=(CX-l)/K;if(Math.abs(R-x)>(LONGW?13:9))bad.push(`높이 ${y} 오른쪽 ${R.toFixed(0)} (목표 ${x})`);return [y,+L.toFixed(0),+R.toFixed(0)]});
  if(row(Math.round(sole-sit(20)*K))[0]<8)bad.push('꼬리가 잘림');
  return {bad,size};
}
// 고른 후보에서 목 아래만 쓰고 머리는 걷기 정면의 픽셀을 그대로 둔다. 후보의 머리를 먼저 같은 자리에 맞춘다(크기는 바꾸지 않는다).
async function join(pick){
  const [b,p]=await Promise.all([load(file('정면몸')),load(pick)]),lum=(d,i)=>d[i]*.3+d[i+1]*.6+d[i+2]*.1;let best=[1e18];
  for(let dy=-16;dy<=16;dy++)for(let dx=-10;dx<=10;dx++){let e=0;for(let y=200;y<560;y+=6)for(let x=320;x<704;x+=6){const i=(y*W+x)*4,j=((y+dy)*W+x+dx)*4,q=lum(b,i)*b[i+3]/255-lum(p,j)*p[j+3]/255;e+=q*q}if(e<best[0])best=[e,dx,dy]}
  const [,dx,dy]=best,out=Buffer.alloc(W*H*4),y0=Y(198),y1=Y(176);let same=0,all=0;
  // 이음 구간에서 선 자세의 어깨가 앉은 윤곽 밖에 남지 않게 한다
  for(let y=0;y<H;y++){let t=Math.max(0,Math.min(1,(y-y0)/(y1-y0)));t=t*t*(3-2*t);const cut=Math.max(0,Math.min(1,(y-Y(211))/12));for(let x=0;x<W;x++){const i=(y*W+x)*4,sx=x+dx,sy=y+dy,j=sx>=0&&sy>=0&&sx<W&&sy<H?(sy*W+sx)*4:-1,pa=j<0?0:p[j+3],A=b[i+3]*(1-t)*(1-cut*(1-pa/255)),B=pa*t,a=A+B;
    for(let k=0;k<3;k++)out[i+k]=t===0?(a?b[i+k]:0):a?Math.round((b[i+k]*A+(j<0?0:p[j+k])*B)/a):0;out[i+3]=Math.round(a);
    if(y<=Y(211)&&(b[i+3]||out[i+3])){all++;same+=[0,1,2,3].every(k=>out[i+k]===b[i+k])}}}
  await sharp(out,{raw:{width:W,height:H,channels:4}}).png().toFile(file('정면앉기'));
  const m=await measure(file('정면앉기'));return {...m,옮김:[dx,dy],머리차이픽셀:all-same};
}
module.exports={measure,join,K,W,H,CX,GY};
if(require.main===module)(async()=>{
  if(process.argv.includes('--join')){const m=await join(process.argv.at(-1));console.log(JSON.stringify(m));if(m.bad.length)process.exitCode=1;return}
  const t0=Date.now(),log=(...a)=>console.log(`${((Date.now()-t0)/1000).toFixed(0)}초`,...a),dir=fs.mkdtempSync(path.join(os.tmpdir(),'sit-')),g=path.join(dir,'틀.png');
  await sharp(Buffer.from(svg)).png().toFile(g);log(dir);if(process.argv.includes('--guide'))return;
  const ref=longRef('정면앉기')||path.join(root,'output/12-17-검수/26-품종/다시그리기/브리티시-원화.png');
  for(const r of await Promise.allSettled([1,2,3].map(i=>make(longRef('정면앉기')?longText(prompt).replace(/IMAGE 3 is another approved cat of the same family, seated\.[\s\S]*?heavy build\./,LONGSET+' The direction of the tail, its place beside the thigh and the four visible paws also follow IMAGE 3.'):prompt,[g,file('정면몸'),ref],path.join(dir,`앉기-${i}.png`)))))
    if(r.status==='rejected')log(r.reason.message);else{const m=await measure(r.value);log(path.basename(r.value),JSON.stringify(m.size),m.bad.length?'탈락: '+m.bad.join(', '):'통과')}
})().catch(e=>{console.error(e.message);process.exitCode=1});
