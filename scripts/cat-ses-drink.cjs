// 쎄쎄 물 마시기(19번) 원화: node scripts/cat-ses-drink.cjs <임시 폴더> [--guide] → 자리판과 후보 두 장
// 머리는 확정 45° 앉기 픽셀을 10° 숙여 그대로 쓰고, 웅크린 몸만 새로 그린다. 방법은 cat-drink.cjs(새 아이), 높이는 docs/04_prd.md#drink-height
// 단위: 1칸 = 4.585px(쎄쎄 귀 끝~턱 94칸 = 431px). 자리는 입 가운데가 x 0, 바닥이 y 0
const fs=require('fs'),path=require('path'),sharp=require('sharp'),{make,HEAD,LIGHT}=require('./cat-make.cjs'),root=path.join(__dirname,'..'),file=k=>path.join(root,'output',k);
// 왼쪽은 명령 끝에 '왼쪽'을 붙인다. 왼쪽 앉기 원화를 뒤집어 오른쪽을 보게 놓고 계산한 뒤, 저장할 때 다시 뒤집는다(귀 끝~턱 443px)
const LEFT=process.argv.includes('왼쪽'),W=1536,H=1024,FACE=LEFT?443:431,K=LEFT?443/94:4.585,X0=1180,GY=940,TILT=10,CHIN=67,MOUTH=LEFT?[846,469]:[872,461],a=TILT*Math.PI/180;
const SRC=`네아이-쎄쎄-${LEFT?'왼쪽':'오른쪽'}45앉기-원화.png`,turnBack=q=>LEFT?q.flop():q;
// 앉기 그림(1024×1536)의 머리 둘레
const MASK=LEFT?[[490,60],[890,60],[900,230],[935,330],[955,440],[915,495],[865,518],[815,531],[755,537],[680,531],[595,510],[540,480],[512,430],[488,300]]:[[520,60],[920,60],[925,230],[960,330],[960,440],[930,490],[880,515],[840,524],[780,527],[700,520],[620,500],[565,470],[548,430],[525,300]];
const turn=([x,y])=>{const u=x-MOUTH[0],v=y-MOUTH[1];return [u*Math.cos(a)-v*Math.sin(a),u*Math.sin(a)+v*Math.cos(a)]},JAW=LEFT?[800,532]:[840,521],DY=GY-CHIN*K-turn(JAW)[1],put=q=>{const [u,v]=turn(q);return [X0+u,DY+v]};
const X=x=>Math.round(X0+x*K),Y=y=>Math.round(GY-y*K),P=p=>`(${X(p[0])},${Y(p[1])})`;
async function head(src=file(SRC),area=MASK,soft=5){const {data:s,info:{width:w,height:h}}=await turnBack(sharp(src).ensureAlpha()).raw().toBuffer({resolveWithObject:true}),mask=await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="100%" height="100%"/><polygon fill="#fff" points="${area.map(p=>p.join()).join(' ')}"/></svg>`)).blur(soft).extractChannel(0).raw().toBuffer();
  const o=Buffer.alloc(W*H*4),m=Buffer.alloc(W*H),c=Math.cos(a),n=Math.sin(a),k=t=>{t=Math.abs(t);return t<1?1.5*t**3-2.5*t*t+1:t<2?-.5*t**3+2.5*t*t-4*t+2:0};
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const u=x-X0,v=y-DY,sx=MOUTH[0]+u*c+v*n,sy=MOUTH[1]-u*n+v*c,ix=Math.floor(sx),iy=Math.floor(sy);if(ix<1||iy<1||ix>w-3||iy>h-3||!mask[iy*w+ix])continue;
    let A=0,C=[0,0,0];for(let j=-1;j<3;j++)for(let i=-1;i<3;i++){const q=((iy+j)*w+ix+i)*4,g=k(sx-ix-i)*k(sy-iy-j)*s[q+3];A+=g;for(let z=0;z<3;z++)C[z]+=g*s[q+z]}
    m[y*W+x]=mask[iy*w+ix];if(A<1)continue;const d=(y*W+x)*4;for(let z=0;z<3;z++)o[d+z]=Math.max(0,Math.min(255,Math.round(C[z]/A)));o[d+3]=Math.max(0,Math.min(255,Math.round(A)))}return {d:o,m}}
const smooth=Q=>{const n=Q.length,q=i=>Q[(i+n)%n];let d=`M${Q[0]}`;for(let i=0;i<n;i++){const [a,b,c,e]=[q(i-1),q(i),q(i+1),q(i+2)];d+=`C${b[0]+(c[0]-a[0])/6} ${b[1]+(c[1]-a[1])/6} ${c[0]-(e[0]-b[0])/6} ${c[1]-(e[1]-b[1])/6} ${c[0]} ${c[1]}`}return `<path d="${d}Z"/>`};
const BODY=[[-30,112],[-56,136],[-78,143],[-102,148],[-126,147],[-150,138],[-171,120],[-187,95],[-194,68],[-193,42],[-184,18],[-165,4],[-120,3],[-92,30],[-70,52],[-48,63],[-20,69],[-10,90]],THIGH=[[-176,20],[-176,55],[-160,82],[-138,90],[-116,78],[-103,50],[-104,24],[-116,6],[-160,5]];
const NEAR=[[-112,112],[-94,120],[-76,104],[-70,74],[-63,40],[-57,20],[-55,6],[-62,1],[-82,1],[-85,9],[-84,24],[-92,50],[-108,82]],FAR=[[-72,66],[-52,62],[-46,40],[-36,20],[-31,10],[-34,4],[-54,4],[-58,12],[-58,30],[-68,48]],TAIL=[[-186,44],[-203,32],[-204,18],[-190,11],[-165,11],[-141,12]];
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%" fill="#fff"/><g transform="translate(${X0} ${GY}) scale(${K} ${-K})"><g fill="#a9a294">${smooth(FAR)}</g><g fill="#cbc6bb">${smooth(BODY)}</g><g fill="#b3ad9f"><ellipse cx="-112" cy="9" rx="17" ry="9"/>${smooth(THIGH)}</g><g fill="#bdb7ab">${smooth(NEAR)}</g><polyline points="${TAIL.map(q=>q.join()).join(' ')}" fill="none" stroke="#98917f" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`;
const prompt=()=>`${HEAD}IMAGE 1 fixes POSE and POSITION: the finished head of the approved cat SSESSE, already in its final place and tilt, on a plain flat-coloured mannequin body. IMAGE 2 is the same approved cat sitting (1024 x 1536 original, ear tip to chin ${FACE} px); it fixes the coat, stripes, build, legs, paws, tail and painting style. IMAGE 3 is another approved cat CROUCHING TO DRINK in this same view. Use IMAGE 3 ONLY for how the crouch works: rounded back, lowered shoulders, neck stretched forward, both front paws planted, tail beside the hip. Never copy its face, its orange paws, its cream chest or its darker coat.

Paint the COMPLETE cat of IMAGE 1 and IMAGE 2 crouching to drink, body and face turned 45 degrees to the lower right of the viewer. Keep the head exactly as it is in IMAGE 1. Turn every flat mannequin shape into the real furred body of this same cat, precisely in the same place.

CANVAS. ${W} x ${H} pixels landscape, genuine transparent RGBA background. Ear tip to chin stays ${FACE} px. Coordinates are pixels on this canvas, x to the right, y down.
- HEAD: unchanged from IMAGE 1: size, tilt, face, eyes, ears, whiskers. Lowest point of the chin (${put(JAW).map(Math.round)}). Do not raise, lower or enlarge it. The mouth is closed.
- NECK AND BACK: from behind the near ear at ${P([-66,140])} one long calm convex curve runs back through ${P([-102,148])}, ${P([-126,147])}, ${P([-150,138])}, ${P([-171,120])} to the rounded rump, left edge x ${X(-194)} at y ${Y(68)}. The neck is slim and stretches forward from the shoulders. No hump, no dip, no thick collar.
- THROAT: from the chin the underside runs backward and gently down through ${P([-48,63])} to the chest at ${P([-70,52])}. Below the chin everything is EMPTY down to the ground: no fur, chest or paw to the right of x ${X(-29)} below y ${Y(62)}.
- NEAR FRONT LEG: slim, from the shoulder ${P([-94,112])}, slanting slightly forward, paw centre ${P([-70,8])}. FAR FRONT LEG: just to its right and a little behind, paw centre ${P([-44,11])}, right edge x ${X(-30)}. Wrist about ${Math.round(20*K)} px wide, paw about ${Math.round(26*K)} px wide.
- HIND LEG folded: one rounded thigh, highest at ${P([-138,90])}, and one hind paw peeking out at ${P([-112,9])}. The far hind leg is hidden.
- TAIL about ${20*K|0} px thick, even. Its root is hidden BEHIND the hip; it hugs the outside of the hip on the ground through ${TAIL.map(P).join(', ')} and ends in a rounded tip beside the hind paw. No background between tail and body.
- Soles on y ${Y(0)}. Body build is as slim as in IMAGE 2.
- Do NOT paint any cup, bowl, water, tongue, ground or shadow.

PAWS IN THREE-QUARTER VIEW. Four toes each. The toe nearest the viewer, on the left, is the widest; each next toe toward the right is narrower. Short soft creases curve around the rounded form. Never a frontal symmetric paw.

THIS CAT. Short warm orange tabby coat: light apricot ground with clear orange stripes, exactly the colours of IMAGE 2. White: chin, throat, chest and belly. All four paws have white socks like IMAGE 2 (front socks are short, only the paw; hind paw white). The tail has orange rings and a WHITE tip. Stripes on the back, shoulder, both front legs and thigh keep the width, spacing and curved direction of IMAGE 2: they stay on their own body part when the body folds, keep their order from chest to rump, and run without a break from the neck into the shoulder. No solid orange areas, no spots. The coat colour runs without a step from the head into the neck and shoulder.

${LIGHT}
Chest, legs, thigh and tail separate from each other only by soft warm light and shade, never by a hard outline. The fur is smooth and laid flat, and equally detailed from face to tail tip.
No mannequin, guide lines, text, halo or props.
`;
// 몸 털색을 앉기 원화에 맞춘다: [자리 x, y, 후보 줄무늬, 앉기 줄무늬, 후보 바탕, 앉기 바탕]. 흰 털은 그대로 둔다
const TONE=[[610,430,[223,120,44],[231,134,66],[240,180,136],[243,188,153]],[770,480,[223,120,44],[231,135,67],[238,177,134],[245,194,161]],[495,675,[228,132,60],[232,139,73],[244,196,162],[245,196,166]],[815,770,[215,133,73],[229,139,74],[246,200,170],[245,196,166]],[950,770,[215,133,73],[229,139,74],[246,200,170],[245,196,166]],[360,910,[206,111,44],[223,127,61],[237,180,140],[245,197,168]],[225,840,[206,111,44],[223,127,61],[237,180,140],[245,197,168]]];
// 왼쪽은 앉기 원화의 같은 부위에서 줄무늬(진한 20%)와 바탕(밝은 30%)을 재서 맞춘다
const ZONES=[[[260,700,200,200],[430,340,360,180]],[[510,640,180,220],[700,380,140,200]],[[200,980,230,230],[380,560,230,230]],[[560,1000,110,280],[770,680,90,180]],[[120,1330,160,80],[250,880,220,60]]];
async function measure(buf,w,h,[l,t,ww,hh]){const d=await sharp(buf,{raw:{width:w,height:h,channels:4}}).extract({left:l,top:t,width:ww,height:hh}).blur(1.5).raw().toBuffer(),v=[];for(let i=0;i<d.length;i+=4)if(d[i+3]>250&&d[i]-d[i+2]>50)v.push([d[i],d[i+1],d[i+2]]);v.sort((p,q)=>p[1]-q[1]);const m=q=>[0,1,2].map(c=>Math.round(q.reduce((n,z)=>n+z[c],0)/q.length));return [m(v.slice(0,v.length*.2|0)),m(v.slice(v.length*.7|0))]}
async function toneFrom(B){const {data:s,info:{width:w,height:h}}=await turnBack(sharp(file(SRC)).ensureAlpha()).raw().toBuffer({resolveWithObject:true}),out=[];for(const [a,b] of ZONES){const [s1,b1]=await measure(s,w,h,a),[s0,b0]=await measure(B,W,H,b);out.push([b[0]+b[2]/2,b[1]+b[3]/2,s0,s1,b0,b1])}TONE.splice(0,TONE.length,...out);return out}
function tone(x,y,c){const k=Math.max(0,Math.min(1,(c[0]-c[2]-35)/45));if(!k)return c;let W=0;const d=[0,0,0];for(const [u,v,s0,s1,b0,b1] of TONE){const w=1/(((x-u)**2+(y-v)**2)/1e4+.05)**2;W+=w;const t=Math.max(-.3,Math.min(1.2,(c[1]-s0[1])/(b0[1]-s0[1])));for(let i=0;i<3;i++)d[i]+=w*((s1[i]-s0[i])*(1-t)+(b1[i]-b0[i])*t)}return c.map((q,i)=>Math.max(0,Math.min(255,q+k*d[i]/W)))}
// 고른 후보의 몸에 확정 머리를 얹는다: node scripts/cat-ses-drink.cjs --join 후보.png → output/네아이-쎄쎄-물마시기-원화.png
async function join(pick,save){const h=await head(undefined,undefined,7),B=await sharp(pick).ensureAlpha().raw().toBuffer(),lim=v=>Math.max(0,Math.min(1,v)),r=[[],[],[]];if(B.length!==h.d.length)throw Error('후보 크기가 다름');
  for(let y=430;y<590;y+=3)for(let x=900;x<1020;x+=3){const i=(y*W+x)*4;if(h.m[y*W+x]>250&&h.d[i+3]>250&&B[i+3]>250)for(let c=0;c<3;c++)r[c].push(h.d[i+c]/Math.max(1,B[i+c]))}const gain=r.map(v=>v.sort((a,b)=>a-b)[v.length>>1]);if(gain.some(g=>Math.abs(g-1)>.1))throw Error('머리와 몸의 털색 차이 '+gain);
  if(LEFT){const g=Buffer.from(B);for(let i=0;i<g.length;i++)if(i%4<3)g[i]=Math.min(255,Math.round(g[i]*gain[i%4]));console.log(JSON.stringify(await toneFrom(g)))}
  // 귀 뒤 목덜미는 머리의 투명한 자리에 후보의 털을 남긴다
  const o=Buffer.alloc(W*H*4);let bad=0,all=0;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4,t=h.m[y*W+x]/255,ha=h.d[i+3]/255,Ba=B[i+3]/255,nape=lim((y-(LEFT?245:300))/10)*lim((895-x)/10),under=lim((y-598)/10)*lim((1165-x)/20),A=ha*t*(1-under*(1-Ba)),Z=Ba*(1-t*(1-nape*(1-ha))),z=A+Z;if(z<.02)continue;const b=tone(x,y,[0,1,2].map(c=>Math.min(255,B[i+c]*gain[c])));for(let c=0;c<3;c++)o[i+c]=Math.min(255,Math.round((h.d[i+c]*A+b[c]*Z)/z));o[i+3]=Math.min(255,Math.round(z*255));if(t===1&&ha>.97&&!nape&&!under){all++;if([0,1,2].some(c=>o[i+c]!==h.d[i+c]))bad++}}
  const seen=new Uint8Array(W*H),st=[700*W+600];seen[st[0]]=1;while(st.length){const i=st.pop(),x=i%W;for(const n of [i-W,i+W,x?i-1:-1,x<W-1?i+1:-1])if(n>=0&&n<W*H&&!seen[n]&&o[n*4+3]>=6){seen[n]=1;st.push(n)}}for(let i=0;i<W*H;i++)if(!seen[i])o.fill(0,i*4,i*4+4);
  if(bad)throw Error('얼굴 픽셀이 바뀜 '+bad);await turnBack(sharp(o,{raw:{width:W,height:H,channels:4}})).png().toFile(save||file(`네아이-쎄쎄-${LEFT?'왼쪽':''}물마시기-원화.png`));return {얼굴픽셀:all,바뀜:bad,털색:gain.map(g=>+g.toFixed(3))}}
module.exports={join,head,put,W,H,K,X0,GY,DY,TILT,CHIN,MOUTH,JAW,MASK,P,prompt};
if(require.main===module&&process.argv[2]==='--join')join(process.argv[3],process.argv[4]==='왼쪽'?undefined:process.argv[4]).then(r=>console.log(JSON.stringify(r)));
else if(require.main===module)(async()=>{const dir=path.resolve(process.argv[2]),sit=path.join(dir,'앉기.png'),g=path.join(dir,'물-자리판.png'),h=await head();for(let i=0;i<W*H;i++)h.d[i*4+3]=Math.round(h.d[i*4+3]*h.m[i]/255);
  await turnBack(sharp(file(SRC))).png().toFile(sit);
  await sharp(Buffer.from(svg)).composite([{input:await sharp(h.d,{raw:{width:W,height:H,channels:4}}).png().toBuffer()}]).png().toFile(g);fs.writeFileSync(path.join(dir,'물-지시문.txt'),prompt());console.log(g);if(process.argv.includes('--guide'))return;
  for(const r of await Promise.allSettled([1,2].map(i=>make(prompt(),[g,sit,file('새아이-치즈-물몸.png')],path.join(dir,`물-${i}.png`)))))console.log(r.status==='rejected'?r.reason.message:r.value)})().catch(e=>{console.error(e.message);process.exitCode=1});
