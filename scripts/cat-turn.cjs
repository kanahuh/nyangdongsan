// 새 아이 정면·뒤 걷기: node scripts/cat-turn.cjs 이름 "털색과 무늬(영어)" → output/새아이-이름-정면뒤.html
// 옆모습 몸(새아이-이름-몸.png)이 먼저 있어야 한다. 단위는 머리 높이 100, x는 몸 가운데, y는 바닥에서 위.
const fs=require('fs'),os=require('os'),path=require('path'),sharp=require('sharp'),R=require('./cat-rig.cjs'),{make,HEAD,LIGHT,FOLDED,LONGCOAT,longRef,LONGSET,longText}=require('./cat-make.cjs'),{eyeFit,tailLine}=require('./cat-walk.cjs');
const {GROUND:GR,low}=R,root=path.join(__dirname,'..'),K=4.5,W=1024,H=1536,CX=512,GY=1476,TAIL=700;   // TAIL: 꼬리만 그리는 장에서 아래로 내린 거리
// 네 아이 기준판 정면·뒤에서 잰 중앙값(제안값). 몸통과 발 자리는 눈으로 짚은 추정이다.
const T={tipX:37,rootX:39,crownY:276,eyeX:18.5,eyeY:239,noseY:224,mouthY:214,cheekX:46,bodyX:51,foreX:17,foreW:30,hindX:32,hindUp:12,hindW:28,crotch:100,
  back:{headX:45,bodyX:54,hindX:28,hindW:33,crotch:98,tail:[[0,178],[-1,206],[-1,234],[0,260],[3,284],[12,304],[27,314]]},tailWidth:24};
// 장모종(docs/04_prd.md #coat-length): 뼈대는 그대로, 털이 몸 바깥으로 나온 만큼만 넓힌다. 꼬리는 털까지 넣은 높이가 단모종과 같다
if(R.LONG)Object.assign(T,{tailWidth:50,furX:12}),T.back.tail=[[0,176],[-2,204],[-3,230],[0,254],[7,274],[18,287],[31,291]];
// 페르시안만 털이 더 길고 풍성하다(#coat-length, 12-23 가나 님). fx·fy는 공통 장모종 털 윤곽보다 옆과 아래로 더 나오는 길이
const PLUSH=/페르시안/.test(process.argv[2]||''),fx=PLUSH?8:0,fy=PLUSH?10:0;
if(PLUSH)Object.assign(T,{tailWidth:58,furX:30}),T.back.tail=[[0,176],[-2,204],[-3,230],[0,253],[7,271],[17,283],[29,287]];
// 확정된 큰 원화: 골격과 마감만 참고한다. 무늬와 털색은 옮기지 않는다.
const REF={front:'output/12-17-검수/50-잼잼-준비/잼잼-정면기준/정면-새원화/잼잼-정면-원화.png',back:'output/12-17-검수/50-잼잼-준비/잼잼-정면기준/서기-새원화/뒤-확정/잼잼-5-원화.png'};
if(/페르시안/.test(process.argv[2]||''))Object.assign(T,{noseY:229,mouthY:218});   // 페르시안 정면은 코를 조금 높고 짧게(12-23 가나 님)
const [,,name,coat]=process.argv,file=k=>path.join(root,`output/새아이-${name}-${k}.png`);
const X=x=>Math.round(CX+x*K),Y=y=>Math.round(GY-y*K),P=(x,y)=>`(${X(x)},${Y(y)})`,both=(x,y)=>`${P(-x,y)} and ${P(x,y)}`;
// 부드러운 윤곽: 네 아이 윤곽의 중앙값 점을 곡선으로 잇는다
const smooth=Q=>{const P=Q.filter(([,y])=>!GR||y<21||y>50).map(([x,y])=>[x,low(y)]),n=P.length,q=i=>P[(i+n)%n];let d=`M${P[0]}`;for(let i=0;i<n;i++){const a=q(i-1),b=q(i),c=q(i+1),e=q(i+2);d+=`C${b[0]+(c[0]-a[0])/6} ${b[1]+(c[1]-a[1])/6} ${c[0]-(e[0]-b[0])/6} ${c[1]-(e[1]-b[1])/6} ${c[0]} ${c[1]}`}return `<path d="${d}Z"/>`};
const flip=P=>smooth(P)+smooth(P.map(([x,y])=>[-x,y]).reverse());
const ears=R.FOLD?flip([[12,274],[17,281],[28,281],[39,276],[46,266],[47,254],[40,252],[29,259],[17,267]]):flip([[46,250],[46,268],[42,288],[38,299],[35,299],[28,290],[17,276],[14,262],[30,250]]);
const GUIDE={
  정면몸:`${ears}<ellipse cx="0" cy="238" rx="46" ry="38"/>${flip([[-4,212],[34,206],[45,188],[50,165],[47,138],[40,112],[33,85],[29,55],[27,34],[31,22],[32,10],[28,2],[17,0],[6,2],[2.5,10],[3,24],[4,50],[3,80],[1,100],[-4,112]])}`,
  정면뒷다리:flip([[-4,190],[34,192],[48,178],[53,155],[51,125],[47,100],[44,75],[42,52],[42,38],[46,30],[46,20],[42,13],[32,12],[21,13],[18,22],[20,36],[20,60],[14,88],[-4,96]]),
  뒤몸:`${ears}<ellipse cx="0" cy="246" rx="45" ry="36"/>${flip([[-4,226],[34,222],[46,200],[53,175],[54,150],[51,118],[46,85],[43,55],[42,34],[45,22],[45,9],[40,2],[28,0],[16,2],[11,9],[12,24],[12,45],[9,72],[2,96],[-4,110]])}`,
  꼬리:`<polyline points="${T.back.tail.map(p=>p.join(',')).join(' ')}" fill="none" stroke="#d3cfc6" stroke-width="${T.tailWidth}" stroke-linecap="round" stroke-linejoin="round"/>`};
// 장모종 꼬리 뿌리는 가늘다(#coat-length). 앙고라는 몸과 같은 흰색이라 굵은 뿌리로 확정했고, 색이 다른 아이부터 뿌리를 좁힌다(12-23)
const TAPER=R.LONG&&name!=='터키시앙고라';
if(TAPER)GUIDE.꼬리=Array.from({length:121},(_,i)=>{const t=i/20,q=T.back.tail,j=Math.min(5,Math.floor(t)),f=t-j,x=q[j][0]+(q[j+1][0]-q[j][0])*f,y=q[j][1]+(q[j+1][1]-q[j][1])*f,u=Math.min(1,Math.max(0,(y-184)/52));return `<circle cx="${x}" cy="${y}" r="${11+(T.tailWidth/2-11)*u*u*(3-2*u)}"/>`}).join('');
const FUR=R.LONG?{정면몸:flip([[-4,214],[38,212],[54,194],[62,170],[61,146],[52,126],[36,110],[18,100],[-4,96]]),정면뒷다리:flip([[-4,196],[44,192],[60,172],[65,146],[62,116],[54,96],[40,88],[-4,86]]),뒤몸:flip([[-4,226],[42,220],[58,196],[66,168],[66,138],[60,108],[50,84],[30,88],[-4,92]]),꼬리:''}:{};
if(PLUSH)for(const [k,q] of Object.entries({정면몸:[[-4,216],[42,216],[62,196],[70,170],[69,142],[60,118],[42,100],[20,90],[-4,86]],정면뒷다리:[[-4,196],[50,194],[68,172],[73,144],[70,110],[60,88],[42,78],[-4,76]],뒤몸:[[-4,226],[46,222],[65,198],[74,168],[74,134],[68,100],[55,75],[32,79],[-4,84]]}))FUR[k]=flip(q);
const guide=(k,dir)=>{const f=path.join(dir,k+'.png');return sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%" fill="#fff"/><g fill="#d3cfc6" transform="translate(${CX} ${GY+(k==='꼬리'?TAIL:0)}) scale(${K} ${-K})">${FUR[k]?`<g fill="#ebe7df">${FUR[k]}</g>`:''}${GUIDE[k]}</g></svg>`)).png().toFile(f).then(()=>f)};
const CANVAS=`CANVAS. ${W} x ${H} pixels portrait, genuine transparent RGBA background. Coordinates are pixels on this canvas, x to the right, y down.\n`,CAT=`THIS CAT. The same individual as IMAGE 2. ${coat} ${R.SHORT?`SHORT LEGS are the defining feature of this breed (Munchkin): the free legs below the belly are only ${(99-GR)*K} px high, short but sturdy, straight and fully standing, with full size paws. Head and torso keep normal adult size, exactly as in the mannequin. Not crouching, not a kitten; never lengthen the legs. The empty space below the ground line stays transparent. `:''}Keep its exact coat colours, stripe style, sock height, nose colour and painting style.\n\n`,END=`\n${LIGHT}\nNo mannequin, joints, guide lines, text, shadow, ground, halo or props.\n`;
const TWO=`${HEAD}IMAGE 1 is a plain mannequin that fixes POSE, PROPORTIONS and the POSITION of every part. IMAGE 2 is the approved cat itself seen from the side; it fixes IDENTITY, coat and painting style.\n\n`,
  ANATOMY=`IMAGE 3 is another approved cat of the same family in this same view. Use it ONLY for how a real cat is built here: soft shoulders, how chest and thighs flow into the legs, slight joints, soft irregular fur edge. Never copy its colours, patches, eyes or tail. The mannequin is a flat placement guide: paint natural living anatomy inside it, never columns, tubes, an egg-shaped torso or hard geometric corners.\n\n`;
const LONG=t=>R.LONG?`${LONGCOAT} ${t}\n\n`:'';
const PROMPT={
  정면몸:`${TWO}${ANATOMY}Paint the FRONT VIEW BODY LAYER of a cut-out puppet: this cat standing, facing the viewer exactly head-on, precisely over the mannequin.

ONLY TWO LEGS. This layer has head, ears, neck, chest, torso and the TWO FRONT LEGS only. Hind legs, hips and tail are on other layers: do not paint them, not even a hint. Between the two front legs, from y ${Y(T.crotch)} down, there is clear empty transparent background. The flanks belong to that other layer too: from the shoulders the outline tapers smoothly in a V into the two front legs, with a soft chest in the middle.
${R.LONG?'\n'+LONG(`IN THIS LAYER: a full mane and bib. From behind the cheeks long fur flows down both sides of the neck and over the chest, half width ${Math.round((62+fx)*K)} px at y ${Y(165)}, narrowing in one smooth rounded curve to a soft lower edge at y ${Y(96-fy)} in the middle, just above the free front legs. The chin stays clearly visible in front of the mane. Longer soft fur inside the ears and at the cheeks.`).trim()+'\n':''}
${CANVAS}${R.FOLD?`- ${FOLDED} Fold ridges ${both(26,281)}, flap tips ${both(45,255)}, pointing outward and down. Crown y ${Y(T.crownY)}. Lowest point of the chin y ${Y(200)}. Ground under both paws y ${Y(GR)}. Top to chin ${81*K} px, whole height ${Math.round(281*K)} px.`:`- Ear tips ${both(T.tipX,300)}. Crown y ${Y(T.crownY)}. Lowest point of the chin y ${Y(200)}. Ground under both paws y ${Y(GR)}. Ear tip to chin ${100*K} px, whole height ${(300-GR)*K} px${GR?'':': the head is exactly a third of the height'}.`}
- Eyes centred ${both(T.eyeX,T.eyeY)}. Nose ${P(0,T.noseY)}. Mouth ${P(0,T.mouthY)}. Widest cheeks at x ${X(-T.cheekX)} and ${X(T.cheekX)}.
- Shoulders widest x ${X(-T.bodyX)} to ${X(T.bodyX)} at y ${Y(163)}, tapering to x ${X(-33)} to ${X(33)} at y ${Y(low(85))}. ${GR?'Short sturdy':'Slim'} front legs, paw centres x ${X(-T.foreX)} and ${X(T.foreX)}, each paw ${Math.round(T.foreW*K)} px wide, both flat on the ground line.

${CAT}FACE. Perfectly frontal and level, round and gentle, cute character face. Two equal large round eyes, dark generous pupils with visible iris all around, one small clean catchlight each at the same place. Small nose, thin short mouth line with corners gently lifted, plump small muzzle, fine tapered whiskers. Forehead stripes symmetrical but natural.\n${END}`,
  뒤몸:`${TWO}${ANATOMY}Paint the BACK VIEW BODY LAYER of a cut-out puppet: this cat standing and seen exactly from behind, walking away from the viewer, precisely over the mannequin.

NO TAIL, ONLY TWO LEGS. This layer has the back of the head with the backs of both ears, neck, back, rump and the TWO HIND LEGS only. The tail is on another layer: where it would attach there is only plain continuous rump fur, no stump, no hole, no anatomy. No front legs: between the hind legs, from y ${Y(T.back.crotch)} down, there is clear empty transparent background. No face, eyes, muzzle or whiskers visible.
${R.LONG?'\n'+LONG(`IN THIS LAYER: long fur flows from the neck down over the back and rump, half width ${Math.round((66+fx)*K)} px from y ${Y(168)} to y ${Y(138)}, with full feathered thighs ending at y ${Y(84-fy)}, well above the hocks.`).trim()+'\n':''}
${CANVAS}${R.FOLD?`- ${FOLDED} From behind each ear is only a low rounded bump, ridge ${both(26,281)}.`:`- Ear tips ${both(T.tipX,300)}.`} Crown y ${Y(T.crownY)}. Head widest x ${X(-T.back.headX)} to ${X(T.back.headX)} at y ${Y(250)}. The rounded back overlaps the lower head from about y ${Y(226)}. Ground under both paws y ${Y(GR)}. Whole height ${Math.round((R.TOP-GR)*K)} px.
- Body widest x ${X(-T.back.bodyX)} to ${X(T.back.bodyX)} at y ${Y(150)}. Hind paw centres x ${X(-T.back.hindX)} and ${X(T.back.hindX)}, each paw ${Math.round(T.back.hindW*K)} px wide, both flat on the ground line. Seen from behind the paws are smooth round heels without toes.

${CAT}The ears grow out of the skull in one continuous soft outline, only their furred backs visible, no corner or notch where ear meets cheek. Pattern runs down from the spine symmetrically, bands continue around both hind legs.\n${END}`,
  꼬리:`${TWO}Paint the TAIL LAYER of a cut-out puppet: ONLY the raised tail of this cat, precisely over the mannequin's tail, on an otherwise empty transparent canvas. No body, no rump, no other part.

${CANVAS}- Tail centre line from the root ${T.back.tail.map(p=>`(${X(p[0])},${Y(p[1])+TAIL})`).join(', ')}. About ${Math.round(T.tailWidth*K)} px thick${TAPER?` in its upper part. The ROOT IS NARROW: only ${22*K} px wide at the very bottom, widening smoothly like a feather over the lowest ${52*K} px exactly as in the mannequin, both sides curving outward; the root end is a soft rounded point`:', slightly thicker at the root'}, rounded tip.${R.LONG?` ${LONGCOAT} The tail is a full plume: narrow at the root, ${T.tailWidth*K} px across from the middle on, ending in a soft rounded brush.`:''} The root end keeps the same coat colour, never white or pale, and ends in soft fur with no hard cut.

${CAT}Same rings and tip colour as the tail in IMAGE 2.\n${END}`,
  정면뒷다리:`${HEAD}IMAGE 1 is a plain mannequin of two HIND LEGS and fixes their exact position and size. IMAGE 2 is the approved cat's front view body layer, without its hind legs.\n\nPaint the HIND LEG LAYER that stands behind IMAGE 2: ONLY the cat's flanks, lower belly and two hind legs, seen from the front, precisely over IMAGE 1, on an otherwise empty transparent canvas. The upper part is one connected torso shape that will be hidden behind the chest. No head, front legs or tail.
${R.LONG?'\n'+LONG(`IN THIS LAYER: long flank fur reaches half width ${Math.round((65+fx)*K)} px at y ${Y(146)}, and long belly fur ends in one smooth shallow curve at y ${Y(86-fy)} between the legs.`).trim()+'\n':''}
${CANVAS}- Hind paw centres x ${X(-T.hindX)} and ${X(T.hindX)}, soles flat on y ${Y(low(T.hindUp))}, each paw ${Math.round(T.hindW*K)} px wide with the same toes as the front paws. Flanks reach up to y ${Y(192)}, widest x ${X(-53)} to ${X(53)} at y ${Y(155)}, flowing into ${GR?'short':'slim'} lower legs.

${CAT}Evenly a little deeper in shade than the front legs because they stand behind.\n${END}`,
  정면눈감음:`${HEAD}EDIT the attached image. Keep the canvas, transparent background, and the cat in exactly the same position, size, pose, colours, pattern and fur. Change ONE thing: both eyes are now gently and fully closed, as in a calm happy blink.

Each closed eye: a single thin soft curve where the lids meet, its middle dipping slightly, spanning the same two eye corners as the open eye. The ends taper into the fur. No iris, pupil, catchlight, dark rim or second line remains. The former eye area is covered by eyelid fur of the same colour, pattern and fine stroke direction as the fur around it. Do not touch the nose, nose bridge, muzzle, mouth, whiskers, forehead stripes, ears or anything else.\n`};
const load=f=>sharp(f).ensureAlpha().resize(W,H,{fit:'fill'}).raw().toBuffer().then(d=>({d,w:W,h:H,a:(x,y)=>x>=0&&y>=0&&x<W&&y<H&&d[(y*W+x)*4+3]>128,l:(x,y)=>{const i=(y*W+x)*4;return (d[i]*3+d[i+1]*6+d[i+2])/10}}));
async function measure(f,k){
  const meta=await sharp(f).metadata(),m=await load(f),bad=[];if(Math.abs(meta.width/meta.height-W/H)>.01)bad.push(`캔버스 ${meta.width}x${meta.height}`);
  const row=y=>{let n=0;for(let x=0;x<W;x++)n+=m.a(x,y);return n},runs=y=>{const r=[];let s=-1;for(let x=0;x<=W;x++){const q=x<W&&m.a(x,y);if(q&&s<0)s=x;if(!q&&s>=0){if(x-s>10)r.push([s,x]);s=-1}}return r};
  let top=0;while(top<H&&row(top)<4)top++;let sole=H-1;while(sole&&row(sole)<20)sole--;sole++;
  const u=(sole-top)/(R.TOP-GR);sole+=Math.round(GR*u);   // 이 아래의 높이는 모두 공통 좌표다(다리가 짧으면 발바닥이 GR)
  const wide=y=>{const r=runs(Math.round(sole-y*u));return r.length?(r.at(-1)[1]-r[0][0])/u:0},near=(v,t,e,n)=>{if(Math.abs(v-t)>e)bad.push(`${n} ${v.toFixed(1)} (목표 ${t}±${e})`)};
  const size={px:meta.width,top,sole,head:Math.round(u*100*meta.width/W)},hind=k==='뒤몸';near(u/K*300,300,12,'키');
  near(wide(hind?252:T.eyeY),2*(hind?T.back.headX:T.cheekX)+(PLUSH?16:0),R.LONG?14:8,'머리 폭')   // 페르시안은 볼털까지 잰 폭이다. 머리뼈 크기는 눈 간격·눈높이·키로 본다
  ;near(wide(158),2*(T.bodyX+(T.furX||0)),R.LONG?20:16,'몸통 폭');
  for(const y of [70,40].map(y=>low(y))){const r=runs(Math.round(sole-y*u));if(r.length!==2){bad.push(`높이 ${y}에서 다리가 ${r.length}개`);break}}
  const paws=runs(Math.round(sole-low(10)*u)),px=hind?T.back.hindX:T.foreX;if(paws.length===2)paws.forEach((r,i)=>near(((r[0]+r[1])/2-CX)/u,(i?1:-1)*px,6,'발 자리'));
  if(!hind){const e=[-1,1].map(s=>{try{return eyeFit(m,m,x=>CX+x*u,y=>sole-y*u,[s*T.eyeX+(s<0?1:-1),T.eyeY]).eye}catch{bad.push('눈을 찾지 못함');return null}});
    if(e[0]&&e[1]){near((e[1][0]-e[0][0])/2/u,T.eyeX,2.5,'눈 간격의 반');near((sole-(e[0][1]+e[1][1])/2)/u,T.eyeY,5,'눈높이');if(Math.abs(e[0][1]-e[1][1])>2*u)bad.push('두 눈높이가 다름')}size.eyes=e}
  return {bad,size};
}
// 꼬리 그림을 받지 못하면 같은 아이의 옆모습 꼬리를 뒤에서 본 곡선으로 옮긴다. 늘어나는 배율은 약 1.1배다.
async function tailFromSide(){
  const SW=1296,SH=1214,d=await sharp(file('몸')).ensureAlpha().resize(SW,SH,{fit:'fill'}).raw().toBuffer(),m={d,w:SW,h:SH,a:(x,y)=>x>=0&&y>=0&&x<SW&&y<SH&&d[(y*SW+x)*4+3]>128};
  let sole=SH-1;for(const n=y=>{let c=0;for(let x=0;x<SW;x++)c+=m.a(x,y);return c};n(sole)<20;)sole--;
  const A=tailLine(m,x=>933+x*4,y=>sole+1+GR*4-y*4),B=T.back.tail.map(p=>[X(p[0]),Y(p[1])+TAIL]);
  const dense=P=>{const o=[];for(let i=0;i<P.length-1;i++)for(let j=0;j<40;j++){const t=j/40,q=k=>P[Math.max(0,Math.min(P.length-1,k))],c=[0,1].map(z=>{const a=q(i-1)[z],b=q(i)[z],e=q(i+1)[z],f=q(i+2)[z];return .5*(2*b+(e-a)*t+(2*a-5*b+4*e-f)*t*t+(3*b-a-3*e+f)*t*t*t)});o.push(c)}o.push(P.at(-1));let L=0;return o.map((p,i)=>{if(i)L+=Math.hypot(p[0]-o[i-1][0],p[1]-o[i-1][1]);const u=o[Math.max(0,i-1)],v=o[Math.min(o.length-1,i+1)],l=Math.hypot(v[0]-u[0],v[1]-u[1]);return {p,L,n:[-(v[1]-u[1])/l,(v[0]-u[0])/l]}})};
  const DA=dense(A),DB=dense(B),LA=DA.at(-1).L,LB=DB.at(-1).L,k=T.tailWidth*K/(R.rig.tailWidth*4),half=T.tailWidth*K/2,out=Buffer.alloc(W*H*4);
  // 끝은 같은 배율로, 밑동 쪽은 남는 길이만큼 덜 쓴다
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){let b=1e9,q=null;for(const e of DB){const r=(x-e.p[0])**2+(y-e.p[1])**2;if(r<b){b=r;q=e}}if(b>(half*1.35)**2)continue;
    const vx=x-q.p[0],vy=y-q.p[1],off=vx*q.n[0]+vy*q.n[1],along=vx*q.n[1]-vy*q.n[0],back=(LB-q.L-(q===DB.at(-1)?along:0))/k,l=LA-back;
    if(q===DB[0]&&along<0)continue;let e=DA[0];if(l>=LA)e=DA.at(-1);else for(const c of DA){if(c.L>=l){e=c;break}}
    const ex=l-e.L,sx=e.p[0]+e.n[0]*off/k+e.n[1]*ex,sy=e.p[1]+e.n[1]*off/k-e.n[0]*ex,x0=Math.floor(sx),y0=Math.floor(sy),fx=sx-x0,fy=sy-y0;if(x0<0||y0<0||x0>=SW-1||y0>=SH-1)continue;
    const c=[0,0,0,0];for(const [dx,dy,w] of [[0,0,(1-fx)*(1-fy)],[1,0,fx*(1-fy)],[0,1,(1-fx)*fy],[1,1,fx*fy]]){const i=((y0+dy)*SW+x0+dx)*4,al=d[i+3]*w;c[3]+=al;for(let z=0;z<3;z++)c[z]+=d[i+z]*al}
    const edge=Math.max(0,Math.min(1,(half*1.12-Math.abs(off))/(half*.14))),o=(y*W+x)*4;if(c[3]<1)continue;for(let z=0;z<3;z++)out[o+z]=c[z]/c[3];out[o+3]=c[3]*edge}
  await sharp(out,{raw:{width:W,height:H,channels:4}}).png().toFile(file('꼬리'));
}
async function build(){
  const [fb,fh,fc,bb,tl]=await Promise.all(['정면몸','정면뒷다리','정면눈감음','뒤몸','꼬리'].map(k=>load(file(k)))),F=await measure(file('정면몸'),'정면몸'),B=await measure(file('뒤몸'),'뒤몸');
  const eyes=[-1,1].map(s=>eyeFit(fb,fc,X,y=>F.size.sole-y*K,[s*T.eyeX+(s<0?1:-1),T.eyeY],R.LONG?1:1.15));
  // 두 눈의 감은 선은 서로 거울처럼 맞추고, 짙은 털에서 잘못 짚은 기울기는 완만한 범위로 묶는다
  const lim=(v,a,b)=>Math.max(a,Math.min(b,v)),tilt=lim((eyes[0].line[1]-eyes[1].line[1])/2,-7,7),bend=lim((eyes[0].line[2]+eyes[1].line[2])/2,-4,6);
  eyes.forEach((e,i)=>{e.line=[e.line[0]+(e.line[2]-bend)/3,i?-tilt:tilt,bend]});
  if(eyes.some(e=>e.irisLeft>e.iris*.03))F.bad.push('감은 눈에 홍채가 남음');
  const tail=tailLine(tl,X,y=>GY+TAIL-y*K,T.back.tail,K).map(p=>[(p[0]-CX)/K,(GY+TAIL-p[1])/K]);
  // 사진 아이는 정면·뒤도 옆·45°처럼 배 아래 다리만 10 짧다(docs/04_prd.md #photo-cat-legs). 정면의 뒷다리는 발이 12 올라가 있어 그만큼 위까지 발로 보고 그대로 둔다
  const legs={정면몸:[F.size.sole,24],정면눈감음:[F.size.sole,24],뒤몸:[B.size.sole,24],정면뒷다리:[GY,24+T.hindUp]};if(R.PHOTO)R.photo();
  const url=async k=>{let q=sharp(file(k)).resize(W,H,{fit:'fill'});if(R.PHOTO&&legs[k])q=sharp(R.trimLegs(await q.ensureAlpha().raw().toBuffer(),W,H,K,...legs[k]),{raw:{width:W,height:H,channels:4}});return 'data:image/webp;base64,'+(await q.webp({lossless:true}).toBuffer()).toString('base64')},IMG={};
  await Promise.all(Object.entries({front:'정면몸',hind:'정면뒷다리',closed:'정면눈감음',back:'뒤몸',tail:'꼬리'}).map(async([k,v])=>IMG[k]=await url(v)));
  const code=['joint','leg','rest','walk','tailAt','earTurn','earPoint','blinkAt'].map(k=>String(R[k])).join('\n')+`\nconst RIG=${JSON.stringify(R.rig)},GROUND=RIG.ground||0,low=${low},T=${JSON.stringify(T)},FIT=${JSON.stringify({W,H,K,CX,GY,TAIL,name,frontSole:F.size.sole,backSole:B.size.sole,eyes:eyes.map(e=>({eye:e.eye,line:e.line})),tail,...TAPER?{root:-9}:{}})},IMG=${JSON.stringify(IMG)};`;
  fs.writeFileSync(path.join(root,`output/새아이-${name}-정면뒤.html`),fs.readFileSync(path.join(__dirname,'cat-turn.html'),'utf8').replace('/*CODE*/',()=>code));
  return {front:F,back:B,eyes,tail:tail.map(p=>p.map(Math.round))};
}
module.exports={measure,build,GUIDE};
if(require.main===module)(async()=>{
  if(process.argv.includes('--tail'))return tailFromSide();
  if(process.argv.includes('--build'))return console.log(JSON.stringify(await build()));
  const t0=Date.now(),log=(...a)=>console.log(`${((Date.now()-t0)/1000).toFixed(0)}초`,...a),dir=fs.mkdtempSync(path.join(os.tmpdir(),'turn-')),G=Object.fromEntries(await Promise.all(Object.keys(GUIDE).map(async k=>[k,await guide(k,dir)])));log('틀',dir);
  const pick=async k=>{if(fs.existsSync(file(k)))return;for(let round=0;round<2;round++){const r=await Promise.allSettled([1,2].map(i=>make(longRef(k)?longText(PROMPT[k]).replace(ANATOMY,LONGSET+'\n\n'):PROMPT[k],[G[k],file('몸'),longRef(k)||path.join(root,REF[k==='뒤몸'?'back':'front'])],path.join(dir,`${k}-${round*2+i}.png`)))),ok=[];
      for(const x of r){if(x.status==='rejected'){log(k,x.reason.message);continue}const m=await measure(x.value,k);log(path.basename(x.value),JSON.stringify(m.size),m.bad.length?'탈락: '+m.bad.join(', '):'통과');if(!m.bad.length)ok.push(x.value)}
      if(ok.length)return fs.copyFileSync(ok[0],file(k))}throw Error(k+' 통과본 없음: '+dir)};
  const one=(k,imgs)=>fs.existsSync(file(k))?null:make(PROMPT[k],imgs,file(k)).catch(e=>{log(k,'다시 그림:',e.message);return make(PROMPT[k],imgs,file(k))});
  await Promise.all([pick('정면몸').then(()=>Promise.all([one('정면뒷다리',[G.정면뒷다리,file('정면몸')]),one('정면눈감음',[file('정면몸')])])),pick('뒤몸'),Promise.resolve(one('꼬리',[G.꼬리,file('몸')])).catch(()=>{log('꼬리: 옆모습 꼬리를 옮겨 씀');return tailFromSide()})]);
  log('그림 다섯 장 완료');
})().catch(e=>{console.error(e.message);process.exitCode=1});
