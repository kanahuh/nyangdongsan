import { eyeY } from './guest-poses.js';

// Appearance v1 is tied to the 280 x 436 KSH seated illustrations. Source
// pixels, file metadata and temporary URLs never enter the public profile.
export function originalAppearance() {
  return {version:1, eyes:'original', nose:'original', tone:0, blaze:'original'};
}

const light = ([r,g,b]) => (r+2*g+b)/4;
const between = (v,min,max) => Math.min(max,Math.max(min,v));
const average = samples => [0,1,2].map(k => samples.reduce((s,p)=>s+p[k],0)/samples.length);
async function raster(url, edge) {
  const image = new Image();
  image.src = url;
  await image.decode();
  const view = document.createElement('canvas');
  const scale = edge ? Math.min(1,edge/Math.max(image.width,image.height)) : 1;
  view.width = Math.max(1,Math.round(image.width*scale));
  view.height = Math.max(1,Math.round(image.height*scale));
  const ctx = view.getContext('2d',{willReadFrequently:true});
  ctx.drawImage(image,0,0,view.width,view.height);
  return ctx;
}

// Heuristic for a single frontal face. Find two dark pupils surrounded by
// lighter irises at a similar height. Decline weak matches instead of guessing.
function samples(ctx) {
  const {width:w,height:h} = ctx.canvas;
  const data = ctx.getImageData(0,0,w,h).data;
  const at = (x,y) => {
    x=Math.round(x); y=Math.round(y);
    if(x<0 || y<0 || x>=w || y>=h)return null;
    const i=(y*w+x)*4;
    return data[i+3]<170 ? null : [data[i],data[i+1],data[i+2]];
  };
  function eye(x,y,d) {
    const center = at(x,y);
    if(!center || light(center)>100)return null;
    const offsets = [[-1,0],[1,0],[-.8,.6],[.8,.6],[0,1],[-.8,-.6],[.8,-.6],[0,-1]];
    const ring = offsets.map(([u,v])=>at(x+u*d*.166,y+v*d*.166));
    if(ring.includes(null))return null;
    const inner = [[-.045,0],[.045,0],[0,-.065],[0,.065]].map(([u,v])=>at(x+u*d,y+v*d));
    if(inner.includes(null))return null;
    const dark = light(average(inner.concat([center])));
    const contrast = ring.map(p=>light(p)-dark);
    if(contrast.filter(v=>v>26).length<5)return null;
    const score = contrast.reduce((s,v)=>s+between(v,0,125),0)/8;
    // A dark stripe between two bright forehead patches can beat a pupil
    // on contrast alone. A pupil has a consistently dark core.
    const rim=offsets.map(([u,v])=>at(x+u*d*.09,y+v*d*.09)).filter(Boolean);
    const bright=rim.filter(p=>light(p)>dark+42).length;
    return {score:score-.8*Math.max(0,dark-54)-4*Math.max(0,bright-3),color:average(ring)};
  }
  function face() {
    const matches=[];
    for(let d=12;d<Math.min(w*.58,h*.72);d*=1.19){
      const step = Math.max(1,Math.floor(d*.052));
      for(let y=Math.round(.48*d);y<h-.53*d;y+=step){
        for(let x=Math.round(.32*d);x<w-1.3*d;x+=step){
          const a = eye(x,y,d);
          if(!a)continue;
          for(const slope of [0,-.08,.08,-.16,.16]){
            const b = eye(x+d,y+d*slope,d);
            if(!b)continue;
            const colorDistance = a.color.reduce((s,v,k)=>s+Math.abs(v-b.color[k]),0);
            const score = Math.min(a.score,b.score)+.25*Math.max(a.score,b.score)
              - .15*colorDistance-50*Math.abs(slope)+.08*d;
            if(score>45)matches.push({
              x:x+d/2,y:y+d*slope/2,d,slope,score,iris:average([a.color,b.color])
            });
          }
        }
      }
    }
    const best=matches.sort((a,b)=>b.score-a.score)[0];
    if(!best||!plausible(best))return null;
    // Adjacent samples of one pupil pair are common. A distinct, plausible
    // pair might belong to another cat, so do not pick one by score.
    const other=matches.some(m=>Math.hypot(m.x-best.x,m.y-best.y)>.75*Math.max(m.d,best.d)
      &&plausible(m));
    return other ? null : best;
  }
  function plausible({x,y,d,slope,score}) {
    // A pair of dark patches alone can score highly on a paw or a blanket.
    // Require room for both cheeks and a muzzle, then look for a dark core,
    // a brighter iris and an outer edge on BOTH eyes. These are rejection
    // heuristics for a frontal picture, not probabilities of a match.
    if(score<60||d<16||x-d<0||x+d>=w||y+.85*d>=h)return false;
    for(const side of [-.5,.5]){
      let arcs=0,cores=0;
      for(let i=0;i<16;i++){
        const angle=i*Math.PI/8,dx=Math.cos(angle),dy=Math.sin(angle);
        const sample=r=>{
          const u=side+r*dx,v=r*dy;
          const p=at(x+d*(u-slope*v),y+d*(v+slope*u));
          return p&&light(p);
        };
        const core=sample(.055);
        if(core==null)continue;
        if(core<68)cores++;
        const ring=[.125,.155,.18,.205].map(sample);
        const outside=[.215,.245,.27,.295,.32].map(sample);
        if(ring.includes(null)||outside.includes(null))continue;
        const peak=Math.max(...ring);
        if(peak-core>=32&&peak-Math.min(...outside)>=24)arcs++;
      }
      if(cores<10||arcs<4)return false;
    }
    return true;
  }
  return {at,face,w,h};
}

// Measure one face in its own eye-distance coordinate system. Positive x is
// picture-right, not anatomical right. Never infer the hidden side or legs.
// The measurements live only while choosing the first illustration.
export function measureFace(ctx) {
  const {at,face}=samples(ctx);
  const f=face();
  if(!f)return null;
  const sample=(u,v)=>at(f.x+f.d*(u-v*f.slope),f.y+f.d*(v+u*f.slope));
  function grid(x0,y0,x1,y1,n,side=1){
    return Array.from({length:n*n},(_,i)=>sample(
      side*(x0+(i%n+.5)*(x1-x0)/n),y0+(Math.floor(i/n)+.5)*(y1-y0)/n
    )).filter(Boolean);
  }
  const cheek=side=>grid(.48,-.72,.96,-.28,6,side).concat(grid(.69,.15,1.04,.47,5,side));
  const left=cheek(-1),right=cheek(1),forehead=grid(-.36,-.68,.36,-.18,7);
  const muzzle=grid(-.30,.29,.30,.86,8),nose=grid(-.105,.39,.105,.55,5);
  if(left.length+right.length<45||Math.min(left.length,right.length)<14||muzzle.length<28||forehead.length<24)return null;
  const white=p=>light(p)>180&&Math.max(...p)-Math.min(...p)<51;
  const ginger=([r,g,b])=>r-b>54&&r-g>20&&g-b>16;
  function region(points){
    const fraction=fn=>points.filter(fn).length/points.length;
    return {white:fraction(white),ginger:fraction(ginger),dark:fraction(p=>light(p)<85)};
  }
  const marks={
    left:left.length>=30?region(left):null,
    right:right.length>=30?region(right):null,
    forehead:region(forehead),muzzle:region(muzzle)
  };
  const fur=left.concat(right),levels=fur.map(light).sort((a,b)=>a-b);
  const pigment=fur.filter(p=>!white(p));
  // Check the chest beneath the chin, not the white muzzle itself.
  // A rectangle centred on the whole image also samples walls and bedding.
  const bib=grid(-.5,1.5,.5,2.5,8);
  const bridge=[];
  for(const y of [-.39,-.23,-.07]){
    const line=[];
    for(let i=-10;i<=10;i++){
      const p=sample(i/25,y);
      if(p&&white(p))line.push(i/25);
    }
    if(line.length)bridge.push({width:line.length/25,center:line.reduce((s,x)=>s+x,0)/line.length});
  }
  return {
    center:[f.x,f.y],eyeDistance:f.d*Math.hypot(1,f.slope),tilt:Math.atan(f.slope),
    marks,bridge,iris:f.iris,nose:nose.length>10?light(average(nose)):null,
    bib:bib.length>=40?region(bib).white:null,
    coat:region(fur),tone:light(average(pigment.length>fur.length*.35?pigment:fur)),
    span:levels[Math.floor(levels.length*.85)]-levels[Math.floor(levels.length*.15)]
  };
}

function templateOf(face){
  const {white:pale,ginger:warm,dark:black}=face.coat;
  const bib=face.marks.muzzle.white>.36||pale>.18;
  if((warm>.07||face.marks.forehead.ginger>.2)&&black>.18&&pale<.45){
    // Small white bibs also occur on a mostly dark tortoiseshell coat.
    return bib&&(face.bib>.45||pale>.12)?11:12;
  }
  if(warm>.18)return face.tone>182&&face.span<36?4:bib?8:7;
  if(black>.13&&!bib&&black<.6&&face.span>55)return 5;
  if(black>.13)return bib?(pale>.43?10:9):1;
  if(pale>.7)return 2;
  return bib?6:face.span>46?5:3;
}

function agrees(first,other){
  if(templateOf(other)!==templateOf(first)||Math.abs(first.tone-other.tone)>38)return false;
  return Object.keys(first.marks).every(part=>{
    const a=first.marks[part],b=other.marks[part];
    if(!a||!b)return false;
    return Object.keys(a).every(k=>Math.abs(a[k]-b[k])<=.30);
  });
}

// The public record contains only the existing drawing options. Extra
// pictures can refine its tone, never replace the first face or swap sides.
export function choosePortrait(first,others=[]) {
  if(!first)return null;
  const code=templateOf(first),appearance=originalAppearance();
  const [r,g,b]=first.iris;
  appearance.eyes=b>r+5?'blue':r>g+12?'gold':'green';
  if(first.nose!=null)appearance.nose=first.nose<99?'dark':'pink';
  const base=[0,56,229,130,212,135,136,163,170,60,62,92,77][code];
  const tones=others.filter(other=>other&&agrees(first,other)).map(face=>face.tone).sort((a,b)=>a-b);
  let tone=first.tone;
  if(tones.length){
    const m=Math.floor(tones.length/2);
    const median=tones.length%2?tones[m]:(tones[m-1]+tones[m])/2;
    tone=(first.tone+median)/2;
  }
  appearance.tone=between(Math.round((tone-base)*.42),-20,20);
  if(code===9&&first.bridge.length){
    const [top,...lower]=first.bridge;
    // A slightly off-centre eye pair can shift every row after a photo is
    // compressed. Read the tip relative to the lower rows as well.
    const baseCenter=lower.length ? lower.reduce((s,row)=>s+row.center,0)/lower.length : 0;
    const offset=top.center-baseCenter;
    const lean=Math.abs(offset)>.08 ? offset : top.center;
    appearance.blaze=Math.abs(lean)>.06?(lean<0?'left':'right'):top.width>=.28?'wide':'fine';
  }
  return {look:'coats/ksh-'+String(code).padStart(2,'0'),appearance};
}

export async function readCoat(urls,signal) {
  if(!urls.length||signal?.aborted)return null;
  const input=await raster(urls[0],240);
  if(signal?.aborted)return null;
  const first=measureFace(input);
  if(!first)return null;
  const others=[];
  for(const url of urls.slice(1,8)){
    const next=await raster(url,240);
    if(signal?.aborted)return null;
    const current=measureFace(next);
    if(current)others.push(current);
  }
  return choosePortrait(first,others);
}

const irisTints={green:[-10,7,-7],blue:[-35,1,40],gold:[22,-2,-19]};

// Edit only the illustration's pigment. Preserve the original silhouette,
// transparent edges, fur contrast, pupils and highlights at source resolution.
export async function drawPortrait(look,a) {
  if(look.startsWith('generated/')){
    const src='/api/portraits?image='+encodeURIComponent(look.slice(10));
    const ctx=await raster(src);
    return {src,canvas:ctx.canvas};
  }
  const src='/meadow/' + look + '.webp';
  const ctx=await raster(src);
  if(!a || (a.eyes==='original' && a.nose==='original' && !a.tone && a.blaze==='original')) {
    return {src,canvas:ctx.canvas};
  }
  const code=Number(look.slice(-2));
  applyAppearance(ctx,a,{left:154,right:206,eye:eyeY[code],nose:184,bridge:code===9?182:null});
  return {src:ctx.canvas.toDataURL(),canvas:ctx.canvas};
}

// One registered appearance, one set of landmarks per original pose.
// Sample straight from the native drawing. Never rescale the page to the
// seated cell or transpose a left/right marking when the body moves.
export function applyAppearance(ctx,a,{left,right,eye:cy,nose:nx,bridge}) {
  const {width:w,height:h}=ctx.canvas, scale=(right-left)/52;
  if(![left,right,cy,nx].every(Number.isFinite)||scale<=0||left<0||right>=w||
    nx<0||nx>=w||cy<0||cy>=h||
    (bridge!=null&&(!Number.isFinite(bridge)||bridge<0||bridge>=w)))throw new Error('잘못된 얼굴 기준점');
  const img=ctx.getImageData(0,0,w,h), data=img.data;
  const original=data.slice();
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=(y*w+x)*4;
    if(!data[i+3])continue;
    const dy=(y-cy)/scale;
    const eye=Math.hypot((x-(x<(left+right)/2?left:right))/(13*scale),dy/11);
    const ny=dy-24;
    const nose=Math.max(Math.abs(ny)/4,Math.abs(x-nx)/scale/(6.8-.86*between(ny,-2,4)));
    const l=(data[i]+2*data[i+1]+data[i+2])/4;
    if(eye<1.14) {
      if(irisTints[a.eyes]) {
        const strength=between((l-40)/60,0,1)*between((233-l)/40,0,1)*between((1.1-eye)*6,0,1);
        irisTints[a.eyes].forEach((v,k)=>data[i+k]+=strength*v);
      }
    } else if(nose<1.1){
      if(a.nose!=='original'){
        const target=a.nose==='dark'?[83,63,62]:[218,151,137];
        target.forEach((v,k)=>data[i+k]+=between((1.05-nose)*3,0,1)*.9*(v+.60*(l-159)-data[i+k]));
      }
    } else if(bridge!=null && a.blaze!=='original' && dy>-39 && dy<20 && Math.abs(x-bridge)<14*scale){
      const shape=between((dy+39)/15,0,1)*between((20-dy)/20,0,1)*between((14-Math.abs(x-bridge)/scale)/5,0,1);
      const shift={left:5,right:-5,fine:0,wide:0}[a.blaze];
      const factor=a.blaze==='fine'?1.55:a.blaze==='wide'?.68:1;
      const offset=Math.round(shape*(shift*scale+(x-bridge)*(factor-1)));
      const j=i+4*between(offset,-x,w-1-x);
      for(let k=0;k<3;k++)data[i+k]=original[j+k];
    } else {
      const delta=a.tone*between((l-23)/38,0,1)*between((241-l)/60,0,1);
      for(let k=0;k<3;k++)data[i+k]+=delta;
    }
  }
  ctx.putImageData(img,0,0);
}

