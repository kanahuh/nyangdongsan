// 새 아이 웅크려 자기(머리가 오른쪽): node scripts/cat-curl.cjs 이름 "털색과 무늬(영어)" [--n=2] → 후보 (--guide 는 틀만)
// 완성: node scripts/cat-curl.cjs 이름 x [--mirror] --join 후보.png → 이름-잠몸.png, 이름-잠-오른쪽.html (--mirror: 좌우 무늬가 같은 아이만 왼쪽도)
// 단위: 머리 높이 100 = 450px(정면 그림과 같음). 얼굴은 정면 감은 얼굴을 크기 그대로 한 번만 기울여 쓴다. '이름왼'은 정면 얼굴을 뒤집어 쓰고 화면에서 다시 뒤집는다.
const fs=require('fs'),os=require('os'),path=require('path'),sharp=require('sharp'),{make,HEAD,LIGHT,FOLDED,LONGCOAT}=require('./cat-make.cjs'),R=require('./cat-rig.cjs');
const root=path.join(__dirname,'..'),W=1536,H=1024,K=4.5,X0=980,GY=780,TILT=23,MID=[5.6,56],[,,name,coat]=process.argv,file=k=>path.join(root,`output/새아이-${name}-${k}.png`),X=x=>Math.round(X0+x*K),Y=y=>Math.round(GY-y*K),P=p=>`(${X(p[0])},${Y(p[1])})`;
const smooth=Q=>{const n=Q.length,q=i=>Q[(i+n)%n];let d=`M${Q[0]}`;for(let i=0;i<n;i++){const a=q(i-1),b=q(i),c=q(i+1),e=q(i+2);d+=`C${b[0]+(c[0]-a[0])/6} ${b[1]+(c[1]-a[1])/6} ${c[0]-(e[0]-b[0])/6} ${c[1]-(e[1]-b[1])/6} ${c[0]} ${c[1]}`}return `<path d="${d}Z"/>`};
const c=Math.cos(TILT*Math.PI/180),s=Math.sin(TILT*Math.PI/180),turn=([x,y])=>{const v=y-239;return [MID[0]+x*c+v*s,MID[1]-x*s+v*c]};   // 정면 얼굴의 점 → 잠든 자리
// 잼잼 확정 잠(#82)에서 읽은 자리. 등 높이는 새 아이의 날씬한 몸에 맞춘 제안값
const BODY=[[18,84],[-4,102],[-30,115],[-62,121],[-100,114],[-130,94],[-149,67],[-156,34],[-148,10],[-110,2],[-40,2],[20,4],[40,20],[38,60]],THIGH=[[-136,24],[-126,52],[-104,70],[-76,75],[-54,62],[-40,38],[-38,14],[-90,8]],TAIL=R.LONG?[[-146,50],[-148,32],[-130,21],[-100,18],[-70,18],[-46,20],[-33,21]]:[[-147,34],[-146,16],[-128,5],[-100,1],[-70,1],[-40,4],[-14,8]],PAWS=[[[-16,8],[-6,20],[8,22],[18,13],[16,2],[2,0],[-11,1]],[[17,11],[25,23],[39,22],[46,11],[40,2],[24,2]]];
// 장모종: 몸 바깥으로 나오는 털의 윤곽과 굵은 꼬리(docs/04_prd.md#coat-length)
const TW=R.LONG?44:22,FUR=[[22,90],[-2,108],[-30,121],[-62,127],[-102,121],[-136,101],[-158,72],[-168,36],[-160,6],[-110,0],[-40,0],[24,2],[48,20],[44,62]];
const EARS=R.FOLD?[-1,1].map(d=>[[12,274],[17,281],[28,281],[39,276],[46,266],[47,254],[40,252],[29,259],[17,267]].map(([x,y])=>[d*x,y])):[[[-46,250],[-46,268],[-42,288],[-38,299],[-35,299],[-28,290],[-17,276],[-14,262],[-30,250]],[[46,250],[46,268],[42,288],[38,299],[35,299],[28,290],[17,276],[14,262],[30,250]]];
const FACE=[...Array(24)].map((_,i)=>[47*Math.cos(i*Math.PI/12),238+39*Math.sin(i*Math.PI/12)]);
const layer=(g,extra='')=>Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${extra}<g transform="translate(${X0} ${GY}) scale(${K} ${-K})">${g}</g></svg>`);
const tail=(w,col)=>`<polyline points="${TAIL.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
// 얼굴 범위(정면 단위): 귀·볼·턱과 수염. 아래는 턱선에서 끝난다
const JAW=[[74,224],[49,223],[42.5,216.5],[37,211.8],[30,207],[22,203.2],[12,200.3]],HEADMASK=[[-74,325],[74,325],...JAW,[0,199.6],...JAW.map(([x,y])=>[-x,y]).reverse()];
// 정면 감은 얼굴을 한 번만 기울여 놓는다
async function head(){
  const base=name.replace(/왼$/,''),src=path.join(root,`output/새아이-${base}-정면눈감음.png`),m=await sharp(src).metadata();if(m.width!==1024||m.height!==1536)throw Error('정면 그림 크기 '+m.width+'x'+m.height);
  const mask=await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1536"><rect width="100%" height="100%"/><polygon fill="#fff" points="${HEADMASK.map(([x,y])=>`${512+x*K},${1476-y*K}`).join(' ')}"/></svg>`)).blur(3).extractChannel(0).raw().toBuffer();
  let d=await sharp(src).ensureAlpha().raw().toBuffer();
  // 감은 얼굴 원화의 배경이 비어 있지 않으면 배경이 깨끗한 정면 몸 그림의 윤곽으로 잘라낸다
  {let n=0;for(let y=0;y<60;y++)for(let x=0;x<1024;x++)n+=d[(y*1024+x)*4+3]>8;if(n>1800){const o=await sharp(path.join(root,`output/새아이-${base}-정면몸.png`)).ensureAlpha().resize(1024,1536,{fit:'fill'}).raw().toBuffer();for(let i=3;i<d.length;i+=4)d[i]=Math.min(d[i],o[i])}}
  for(let i=0;i<1024*1536;i++){const a=d[i*4+3];d[i*4+3]=a<8?0:Math.round(a*mask[i]/255)}
  let im=sharp(d,{raw:{width:1024,height:1536,channels:4}});if(base!==name)im=im.flop();const [cx,cy]=[512,Math.round(1476-239*K)],R=390,cut=await im.extract({left:cx-R,top:cy-R,width:2*R,height:2*R}).png().toBuffer().catch(()=>null);
  if(!cut)throw Error('머리를 자르지 못함');
  const out=await sharp({create:{width:W,height:H,channels:4,background:{r:0,g:0,b:0,alpha:0}}}).composite([{input:await sharp(cut).affine([c,-s,s,c],{background:{r:0,g:0,b:0,alpha:0},interpolator:'lbb'}).png().toBuffer().then(async b=>{const q=await sharp(b).metadata();const x=X(MID[0])-R,y=Y(MID[1])-R,l=(q.width>>1)-R,t=(q.height>>1)-R;return sharp(b).extract({left:l,top:t,width:2*R,height:2*R}).png().toBuffer().then(b=>({b,x,y}))}).then(o=>{head.at=[o.x,o.y];return o.b}),left:X(MID[0])-R,top:Y(MID[1])-R}]).png().toBuffer();
  return out}
const prompt=`${HEAD}IMAGE 1 is a layout: the FINISHED HEAD of the cat, already painted, tilted and asleep, resting in place over a plain mannequin of the body. IMAGE 2 is the same cat awake in a loaf pose; it fixes IDENTITY of the body: coat colour, markings, tail, paws and painting style. IMAGE 3 is another approved cat of the same family asleep in this same pose. Use IMAGE 3 ONLY for how a real cat curls up: round back, thigh drawn in, chin on stacked forepaws, tail wrapping forward. Never copy its black and white pattern, pink nose, face or heavy build.${R.LONG?' IMAGE 3 is short-haired: ignore its coat.':''}

Paint the COMPLETE cat of IMAGE 2 CURLED UP ASLEEP, precisely over IMAGE 1. Keep the head of IMAGE 1 exactly as it is: same position, size, tilt, closed eyes, nose, mouth, ears, whiskers, colours. Paint the body around and behind it.

CANVAS. ${W} x ${H} pixels landscape, genuine transparent RGBA background. Coordinates are pixels on this canvas, x to the right, y down.
- HEAD: ${R.FOLD?`${FOLDED} IMAGE 3 has upright ears: ignore them. Fold ridges ${P(turn([-26,281]))} and ${P(turn([26,281]))}`:`left ear tip ${P(turn([-37,300]))}, right ear tip ${P(turn([37,300]))}`}, closed eyes ${P(turn([-18.5,239]))} and ${P(turn([18.5,239]))}, chin ${P(turn([0,200]))}. Do not move or enlarge it.
- BACK: one broad smooth semicircle: from behind the head ${P([16,86])} over ${P([-30,115])}, highest at ${P([-62,121])}, over ${P([-100,114])}, ${P([-130,94])}, ${P([-149,67])} down to the rump, left edge x ${X(R.LONG?-168:-156)} at y ${Y(34)}. No bony points, no dip.
- THIGH: one big rounded thigh drawn up toward the cheek, top ${P([-76,75])}, front edge ${P([-40,38])}, flowing softly into the back. The hind paw is hidden behind the tail.
- FOREPAWS: two rounded paws side by side under the chin, centres ${P([2,10])} and ${P([32,12])}, each about ${28*K|0} px wide, soles on y ${Y(0)}. The chin and cheek rest their weight on them. A short piece of folded forearm may show behind the first paw.
- TAIL ${R.LONG?`a full soft plume, about ${46*K|0} px thick in the middle, slimmer at the root and gently rounded at the end:`:`about ${22*K|0} px thick, even:`} starts behind the rump, follows the outside of the body on the ground through ${TAIL.map(P).join(', ')} and ends in a rounded tip just beside the first forepaw. No background shows between tail and body.
- Leave clear empty space on all sides. Do not enlarge or re-crop the figure.

PAWS. Four toes each, seen from the front and slightly from the side, short soft creases curving around the rounded form.

THIS CAT. The same individual as IMAGE 2. ${coat||''} Do not add white or stripes that IMAGE 2 does not have.
MARKINGS STAY ON THEIR OWN BODY PART when the body curls. A patch on the shoulder, flank or thigh in IMAGE 2 keeps its colour, size, order from chest to rump and edge style on that same part here. Flank stripes follow the curve of the back downward, thigh stripes curve around the thigh, leg bands wrap the forearm, and tail rings and the tail tip keep the same number and order from root to tip. Sock and paw colour stay the same. Pattern edges are as clean as in IMAGE 2.

${LIGHT}
Head, back, thigh, paws and tail separate from each other only by soft warm light and shade, never by a hard outline. A soft contact shadow in the coat colour lies where the cheek meets the thigh and paws. ${R.LONG?LONGCOAT+' LONG COAT WHILE CURLED UP. The tail fur lies beside the forepaws and below the chin; it never covers the closed eyes, nose, mouth or toes. The flank fur follows the round back and lies down softly where it meets the ground. The fur of the folded forearm runs to the wrist.':'The fur is smooth and laid flat, no long shaggy tufts.'}
No mannequin, guide lines, text, cast shadow, ground, halo or props.\n`;
const mannequin=()=>sharp(layer(`${R.LONG?`<g fill="#e6e3dc">${smooth(FUR)}</g>`:''}<g fill="#c3beb3">${smooth(BODY)}</g><g fill="#b8b2a6">${smooth(THIGH)}</g><g fill="#aaa396">${PAWS.map(smooth).join('')}</g>${tail(TW,'#98917f')}`,'<rect width="100%" height="100%" fill="#fff"/>')).png().toBuffer();
async function join(pick){
  const raw=b=>sharp(b).ensureAlpha().resize(W,H,{fit:'fill'}).raw().toBuffer(),[h,b]=await Promise.all([head().then(raw),raw(pick)]),bad=[],lum=(d,i)=>(d[i]*3+d[i+1]*6+d[i+2])/10*d[i+3]/255;
  let best=[1e18];const box=[X(-38),X(48),Y(100),Y(24)];
  for(const [r,st] of [[36,3],[3,1]]){const [ox,oy]=best.length>1?best.slice(1):[0,0];best=[1e18];for(let dy=oy-r;dy<=oy+r;dy+=st)for(let dx=ox-r;dx<=ox+r;dx+=st){let e=0;for(let y=box[2];y<box[3];y+=6)for(let x=box[0];x<box[1];x+=6){const i=(y*W+x)*4;if(h[i+3]<250)continue;const q=lum(h,i)-lum(b,((y+dy)*W+x+dx)*4);e+=q*q}if(e<best[0])best=[e,dx,dy]}}
  const [,dx,dy]=best;if(Math.max(Math.abs(dx),Math.abs(dy))>34)bad.push('머리 자리를 맞추지 못함');
  const med=a=>a.sort((p,q)=>p-q)[a.length>>1],gain=[0,1,2].map(k=>{const r=[];for(let y=box[2];y<box[3];y+=3)for(let x=box[0];x<box[1];x+=3){const i=(y*W+x)*4,j=((y+dy)*W+x+dx)*4;if(h[i+3]>250&&b[j+3]>250&&b[j+k]>20)r.push(h[i+k]/b[j+k])}return med(r)});
  if(gain.some(g=>Math.abs(g-1)>.12))bad.push('머리와 몸의 털색 차이 '+gain.map(g=>g.toFixed(2)));
  // 몸이 있어야 하는 자리 밖(귀 둘레의 배경)에서는 후보의 머리가 비치지 않게 한다
  const chan=(g,r)=>sharp(layer(g,'<rect width="100%" height="100%"/>')).blur(r).extractChannel(0).raw().toBuffer(),near=await chan(`<g fill="#fff" stroke="#fff" stroke-width="26">${[...EARS,FACE].map(q=>smooth(q.map(turn))).join('')}</g>`,4),grow=await chan(`<g fill="#fff" stroke="#fff" stroke-width="${R.LONG?9:5}">${smooth(R.LONG?FUR:BODY)}${PAWS.map(smooth).join('')}</g>${tail(TW+4,'#fff')}`,3);
  // 등선은 귀 뒤로 갈수록 내려간다. 후보의 귀가 그보다 위로 솟은 자리는 쓰지 않는다
  const ridge={};for(let x=X(-50),m=0;x<X(24);x++){let y=0;while(y<H-1&&!(y+dy>=0&&y+dy<H&&b[((y+dy)*W+x+dx)*4+3]>128))y++;m=Math.max(m,y);ridge[x]=m}
  let ghost=0;const out=Buffer.alloc(W*H*4);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4,sx=x+dx,sy=y+dy,j=sx>=0&&sy>=0&&sx<W&&sy<H?(sy*W+sx)*4:-1,n=y*W+x,keep=Math.max(1-near[n]/255,grow[n]/255)*(x in ridge?Math.max(0,Math.min(1,(y-ridge[x]+2)/3)):1),bb=j<0?0:b[j+3];if(near[n]>200&&grow[n]<60&&h[i+3]<20&&bb*keep>60)ghost++;
    const A=h[i+3],B=bb*keep*(1-A/255),a=A+B;if(a<6)continue;for(let k=0;k<3;k++)out[i+k]=Math.min(255,Math.round((h[i+k]*A+(j<0?0:b[j+k]*gain[k])*B)/a));out[i+3]=Math.round(a)}
  {const seen=new Uint8Array(W*H),st=[Y(50)*W+X(-90)];seen[st[0]]=1;while(st.length){const i=st.pop(),x=i%W;for(const n of [i-W,i+W,x?i-1:-1,x<W-1?i+1:-1])if(n>=0&&n<W*H&&!seen[n]&&out[n*4+3]>=6){seen[n]=1;st.push(n)}}for(let i=0;i<W*H;i++)if(!seen[i])out.fill(0,i*4,i*4+4)}
  if(ghost>40)bad.push('귀 둘레에 후보 머리가 비침 '+ghost);
  const a=(x,y)=>out[(y*W+x)*4+3]>128,row=y=>{let l=W,r=-1;for(let x=0;x<W;x++)if(a(x,y)){l=Math.min(l,x);r=x}return [l,r]};let left=W,right=0;for(let y=0;y<H;y+=2){const [l,r]=row(y);left=Math.min(left,l);right=Math.max(right,r)}
  let back=0;while(!a(X(-62),back))back++;let sole=H-1;for(const n=y=>{let q=0;for(let x=X(4);x<=X(40);x++)q+=a(x,y);return q};n(sole)<20;)sole--;sole++;let low=H-1;while(row(low)[1]<0)low--;
  const size={머리:Math.round((R.TOP-200)*K),등높이:+((sole-back)/K).toFixed(1),왼쪽끝:+((left-X0)/K).toFixed(1),오른쪽끝:+((right-X0)/K).toFixed(1),바닥:sole,꼬리밑:low};
  if(Math.abs(size.등높이-(R.LONG?126:121))>10)bad.push('등 높이 '+size.등높이);if(Math.abs(size.왼쪽끝+(R.LONG?168:158))>13)bad.push('몸 길이 '+size.왼쪽끝);if(left<8||right>W-8||low>H-8)bad.push('그림이 잘림');
  await sharp(out,{raw:{width:W,height:H,channels:4}}).png().toFile(file('잠몸'));
  const url='data:image/webp;base64,'+(await sharp(out,{raw:{width:W,height:H,channels:4}}).webp({lossless:true}).toBuffer()).toString('base64'),FIT={W,H,K,X0,Y0:sole,GY},code=`const FIT=${JSON.stringify(FIT)},FACE=${JSON.stringify([...EARS.map(e=>e[3]),...FACE].map(turn))},IMG=${JSON.stringify(url)};`;
  const page=fs.readFileSync(path.join(__dirname,'cat-curl.html'),'utf8').replace('/*CODE*/',()=>code);
  const base=name.replace(/왼$/,''),leftPage=page.replaceAll('웅크려 자기</','왼쪽 웅크려 자기</').replace('</style>','canvas{transform:scaleX(-1)}</style>');
  if(base===name)fs.writeFileSync(path.join(root,`output/새아이-${name}-잠-오른쪽.html`),page.replaceAll('웅크려 자기</','오른쪽 웅크려 자기</'));
  if(base!==name||process.argv.includes('--mirror'))fs.writeFileSync(path.join(root,`output/새아이-${base}-잠-왼쪽.html`),leftPage);   // '이름왼'은 왼쪽 무늬 원화
  return {bad,size,몸옮김:[dx,dy],털색:gain.map(g=>+g.toFixed(3)),비침:ghost};
}
module.exports={join,head,mannequin,W,H,K,X0,GY};
// --nod: 정면 얼굴을 얹지 않고 고개를 숙인 머리까지 한 번에 그린다. 머리 자리는 확정 잼잼 잠(#82)을 몸 폭에 맞춰 읽은 px
const NOD={ears:[[926,248],[1270,386]],eyes:[[945,539],[1108,608]],nose:[1007,643],chin:[1000,714],cheeks:[786,1211],crown:[1072,394]};
if(R.FOLD)NOD.ears=[[895,327],[1239,465]];   // 접힌 귀의 능선
const nodGuide=()=>sharp(layer(`${R.LONG?`<g fill="#e6e3dc">${smooth(FUR)}</g>`:''}<g fill="#c3beb3">${smooth(BODY)}</g><g fill="#b8b2a6">${smooth(THIGH)}</g><g fill="#aaa396">${PAWS.map(smooth).join('')}</g>${tail(TW,'#98917f')}`,'<rect width="100%" height="100%" fill="#fff"/>')).composite([{input:Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><g fill="#d3cfc6">${R.FOLD?'<path d="M850 440Q862 340 900 326Q962 338 1000 408L940 440ZM1110 440Q1190 436 1240 466Q1252 510 1205 560L1150 500Z"/>':'<path d="M862 462Q880 320 926 248Q985 300 1010 420ZM1105 432Q1190 390 1270 386Q1262 480 1196 580Z"/>'}<ellipse cx="999" cy="555" rx="214" ry="156" transform="rotate(20 999 555)"/></g><g fill="none" stroke="#8d8778" stroke-width="7" stroke-linecap="round"><path d="M908 520Q940 552 982 552M1072 598Q1106 622 1146 614"/></g><circle cx="1007" cy="643" r="13" fill="#8d8778"/></svg>`)}]).png().toBuffer();
// 후보를 그대로 쓴다. 몸에서 떨어진 옅은 얼룩만 지우고 치수와 털색을 잰다
async function nodJoin(pick){
  const d=await sharp(pick).ensureAlpha().resize(W,H,{fit:'fill'}).raw().toBuffer(),bad=[],seen=new Uint8Array(W*H),st=[Y(50)*W+X(-90)];seen[st[0]]=1;
  while(st.length){const i=st.pop(),x=i%W;for(const n of [i-W,i+W,x?i-1:-1,x<W-1?i+1:-1])if(n>=0&&n<W*H&&!seen[n]&&d[n*4+3]>=40){seen[n]=1;st.push(n)}}
  const near=new Uint8Array(W*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(seen[y*W+x])for(let v=-3;v<=3;v++)for(let u=-3;u<=3;u++)if(x+u>=0&&x+u<W&&y+v>=0&&y+v<H)near[(y+v)*W+x+u]=1;
  for(let i=0;i<W*H;i++)if(!near[i]||d[i*4+3]<6)d.fill(0,i*4,i*4+4);
  const a=(x,y)=>d[(y*W+x)*4+3]>128,row=y=>{let l=W,r=-1;for(let x=0;x<W;x++)if(a(x,y)){l=Math.min(l,x);r=x}return [l,r]};let left=W,right=0,low=0;for(let y=0;y<H;y++){const [l,r]=row(y);if(r<0)continue;left=Math.min(left,l);right=Math.max(right,r);low=y}
  let back=0;while(!a(X(-62),back))back++;let sole=H-1;for(const n=y=>{let q=0;for(let x=X(4);x<=X(40);x++)q+=a(x,y);return q};n(sole)<20;)sole--;sole++;
  const s=await sharp(file('식빵몸')).ensureAlpha().raw().toBuffer(),avg=b=>{const t=[0,0,0];let n=0;for(let i=0;i<b.length;i+=16)if(b[i+3]>250){n++;for(let k=0;k<3;k++)t[k]+=b[i+k]}return t.map(v=>v/n)},p=avg(d),q=avg(s),tone=p.map((v,k)=>+(v/q[k]).toFixed(3));
  // --tone: 무늬 없는 아이만. 자세가 바뀌어도 털색이 같도록 식빵의 평균 털색에 맞춘다
  if(process.argv.includes('--tone'))for(let i=0;i<d.length;i+=4)if(d[i+3])for(let k=0;k<3;k++)d[i+k]=Math.min(255,Math.round(d[i+k]/tone[k]));
  const size={등높이:+((sole-back)/K).toFixed(1),왼쪽끝:+((left-X0)/K).toFixed(1),귀끝:right-NOD.ears[1][0],바닥:sole,꼬리밑:low};
  if(Math.abs(size.등높이-(R.LONG?126:121))>10)bad.push('등 높이 '+size.등높이);if(Math.abs(size.왼쪽끝+(R.LONG?168:158))>13)bad.push('몸 길이 '+size.왼쪽끝);if(!R.FOLD&&Math.abs(size.귀끝)>30)bad.push('오른쪽 귀 끝 '+size.귀끝+'px');if(left<8||right>W-8||low>H-8)bad.push('그림이 잘림');
  await sharp(d,{raw:{width:W,height:H,channels:4}}).png().toFile(file('잠몸'));
  const url='data:image/webp;base64,'+(await sharp(d,{raw:{width:W,height:H,channels:4}}).webp({lossless:true}).toBuffer()).toString('base64'),FIT={W,H,K,X0,Y0:sole,GY},u=([x,y])=>[(x-X0)/K,(GY-y)/K],t=20*Math.PI/180,E=g=>{const x=214*Math.cos(g),y=156*Math.sin(g);return [999+x*Math.cos(t)-y*Math.sin(t),555+x*Math.sin(t)+y*Math.cos(t)]};
  // 숨 쉴 때 멈춰 있을 얼굴 범위: 머리 둘레에 두 귀의 윤곽을 더해 각도 순서로 잇는다
  const ears=R.FOLD?[[[846,440],[852,345],[895,318],[962,334],[1006,408]],[[1108,434],[1190,430],[1246,460],[1254,512],[1208,568]]]:[[[854,455],[866,340],[926,238],[990,305],[1016,405]],[[1102,424],[1190,386],[1282,376],[1258,484],[1204,588]]],ang=([x,y])=>Math.atan2(y-555,x-999),ring=[...Array(24)].map((_,i)=>E(i*Math.PI/12)),L=[...ring.filter(q=>ears.every(e=>ang(q)<ang(e[0])||ang(q)>ang(e[4]))),...ears.flat()].sort((a,b)=>ang(a)-ang(b));
  const page=fs.readFileSync(path.join(__dirname,'cat-curl.html'),'utf8').replace('/*CODE*/',()=>`const FIT=${JSON.stringify(FIT)},FACE=${JSON.stringify(L.map(u))},IMG=${JSON.stringify(url)};`);
  const base=name.replace(/왼$/,''),leftPage=page.replaceAll('웅크려 자기</','왼쪽 웅크려 자기</').replace('</style>','canvas{transform:scaleX(-1)}</style>');
  if(base===name)fs.writeFileSync(path.join(root,`output/새아이-${name}-잠-오른쪽.html`),page.replaceAll('웅크려 자기</','오른쪽 웅크려 자기</'));
  if(base!==name||process.argv.includes('--mirror'))fs.writeFileSync(path.join(root,`output/새아이-${base}-잠-왼쪽.html`),leftPage);
  return {bad,size,식빵과털색비율:tone}}
const nodPrompt=()=>{const cut=(t,a,b,n)=>{const i=t.indexOf(a),j=t.indexOf(b,i);if(i<0||j<0)throw Error('지시문 자리 없음 '+a);return t.slice(0,i)+n+t.slice(j)};let t=prompt;
  t=cut(t,'IMAGE 1 is a layout','CANVAS.',`IMAGE 1 is a plain mannequin that fixes POSE, PROPORTIONS and the POSITION of every part, including the head, closed eyes and nose. IMAGE 2 is the same cat awake in a loaf pose; it fixes IDENTITY of the body: coat colour, markings, tail, paws and painting style. IMAGE 3 is the same cat's face from the front with closed eyes; it fixes IDENTITY of the face: colours, markings, nose colour, ear shape, whiskers. IMAGE 4 is another approved cat of the same family asleep in this same pose. Use IMAGE 4 for how a real cat sleeps: the HEAD ANGLE, chin pressed onto the forepaws, round back, tail wrapping forward. Never copy its black and white pattern, pink nose or heavy build.\n\nPaint the COMPLETE cat of IMAGE 2 CURLED UP ASLEEP, head and body in one painting, precisely over IMAGE 1.\n\n`);
  t=cut(t,'- HEAD:','- BACK:',`- HEAD: the head is NODDED DOWN and tilted to the right exactly as in IMAGE 4, resting its full weight on the forepaws. We look slightly down onto the forehead: the forehead and crown take up the upper half of the face, the eyes sit BELOW the middle of the head, the nose is low, and the muzzle is foreshortened so that only a short soft chin shows under the mouth. Do NOT paste the upright frontal face of IMAGE 3; turn it into this angle. ${R.FOLD?`Left fold ridge (${NOD.ears[0]}), right fold ridge (${NOD.ears[1]})`:`Left ear tip (${NOD.ears[0]}), right ear tip (${NOD.ears[1]})`}, crown between the ears (${NOD.crown}), closed eyes centred (${NOD.eyes[0]}) and (${NOD.eyes[1]}), nose (${NOD.nose}), lowest point of the chin (${NOD.chin}), cheeks from x ${NOD.cheeks[0]} to ${NOD.cheeks[1]}. The lower cheek is gently squashed where it lies on the paw and touches the folded forearm; no gap and no floating round edge under the face. Eyes are two calm thin downward curves, small mouth with corners gently lifted, fine tapered whiskers. The neck fur flows from the cheek into the shoulder without a cut-out edge.${R.FOLD?' '+FOLDED:''}\n`);
  return t};
if(require.main===module)(async()=>{
  if(process.argv.includes('--nod')&&process.argv.includes('--join')){const o=await nodJoin(process.argv.at(-1));console.log(JSON.stringify(o));if(o.bad.length)process.exitCode=1;return}
  if(process.argv.includes('--nod')){const dir=fs.mkdtempSync(path.join(os.tmpdir(),'nod-')),g=path.join(dir,'틀.png');await sharp(await nodGuide()).png().toFile(g);console.log(dir);if(process.argv.includes('--guide'))return;
    const base=name.replace(/왼$/,''),ref=path.join(root,'output/12-17-검수/50-잼잼-준비/잼잼-정면기준/식빵과-웅크려자기/82-원화.png');
    let face=path.join(root,`output/새아이-${base}-정면눈감음.png`);if(base!==name){const f=path.join(dir,'얼굴.png');await sharp(face).flop().png().toFile(f);face=f}   // '이름왼'은 화면에서 다시 뒤집으므로 얼굴도 뒤집어 넣는다
    for(const q of await Promise.allSettled([1,2].map(i=>make(nodPrompt(),[g,file('식빵몸'),face,ref],path.join(dir,`잠-${i}.png`)))))console.log(q.status==='rejected'?q.reason.message:q.value);return}
  if(process.argv.includes('--join')){const o=await join(process.argv.at(-1));console.log(JSON.stringify(o));if(o.bad.length)process.exitCode=1;return}
  const t0=Date.now(),log=(...a)=>console.log(`${((Date.now()-t0)/1000).toFixed(0)}초`,...a),dir=fs.mkdtempSync(path.join(os.tmpdir(),'curl-')),g=path.join(dir,'틀.png');
  await sharp(await mannequin()).composite([{input:await head()}]).png().toFile(g);log(dir);if(process.argv.includes('--guide'))return;
  const ref=path.join(root,'output/12-17-검수/50-잼잼-준비/잼잼-정면기준/식빵과-웅크려자기/82-원화.png'),n=+(process.argv.find(a=>a.startsWith('--n='))||'--n=2').slice(4);
  for(const r of await Promise.allSettled([1,2,3].slice(0,n).map(i=>make(prompt,[g,file('식빵몸'),ref],path.join(dir,`잠-${i}.png`)))))log(r.status==='rejected'?r.reason.message:r.value);
})().catch(e=>{console.error(e.message);process.exitCode=1});
