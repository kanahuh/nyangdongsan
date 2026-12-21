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
    return {score,color:average(ring)};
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
    if(!best)return null;
    // Reject a second distinct pair of eyes instead of blending two faces.
    const other=matches.some(m=>m.score>=best.score*.90 &&
      Math.hypot(m.x-best.x,m.y-best.y)>1.25*(m.d+best.d) &&
      [-.7,0,.7].every(dx=>at(m.x+dx*m.d,m.y+.88*m.d)));
    return other ? null : best;
  }
  return {at,face,w,h};
}

export async function readCoat(urls) {
  const first=samples(await raster(urls[0],240));
  const f=first.face();
  if(!f)return null;
  const sample=(u,v)=>first.at(f.x+f.d*(u-v*f.slope),f.y+f.d*(v+u*f.slope));
  const grid=(pick,x0,y0,x1,y1,n)=>Array.from({length:n*n},(_,i)=>
    pick(x0+(i%n+.5)*(x1-x0)/n,y0+(Math.floor(i/n)+.5)*(y1-y0)/n)).filter(Boolean);
  const cheeks=[-1,1].flatMap(sign=>grid((x,y)=>sample(sign*x,y),.48,-.72,.96,-.28,6)
    .concat(grid((x,y)=>sample(sign*x,y),.69,.15,1.04,.47,5)));
  if(cheeks.length<45)return null;
  const body=[];
  for(const url of urls.slice(1)){
    const {at,w,h}=samples(await raster(url,128));
    body.push(...grid(at,.25*w,.22*h,.75*w,.8*h,9));
  }
  const forehead=grid(sample,-.36,-.68,.36,-.18,7);
  const fur=cheeks.concat(body);
  const fraction=(items,fn)=>items.filter(fn).length/items.length;
  const white=p=>light(p)>180 && Math.max(...p)-Math.min(...p)<51;
  const ginger=([r,g,b])=>r-b>54 && r-g>20 && g-b>16;
  const pale=fraction(fur,white), warm=fraction(fur,ginger), black=fraction(fur,p=>light(p)<85);
  const muzzle=grid(sample,-.30,.29,.30,.86,8);
  if(muzzle.length<28)return null;
  const bib=fraction(muzzle,white)>.36 || pale>.18;
  const patches=fur.map(light).sort((a,b)=>a-b);
  const span=patches[Math.floor(patches.length*.85)]-patches[Math.floor(patches.length*.15)];
  let code;
  if((warm>.07 || fraction(forehead,ginger)>.2) && black>.18 && pale<.45){
    // Small white bibs also occur on a mostly dark tortoiseshell coat.
    const chest=grid(sample,-.9,1.25,.9,3.7,12);
    code=bib && (!chest.length || fraction(chest,white)>.45 || pale>.12)?11:12;
  }
  else if(warm>.18)code=light(average(fur))>182 && span<36?4:bib?8:7;
  else if(black>.13 && !bib && black<.6 && span>55)code=5;
  else if(black>.13)code=bib?(pale>.43?10:9):1;
  else if(pale>.7)code=2;
  else code=bib?6:span>46?5:3;
  const appearance=originalAppearance();
  const [r,g,b]=f.iris;
  appearance.eyes=b>r+5?'blue':r>g+12?'gold':'green';
  const nose=grid(sample,-.105,.39,.105,.55,5);
  if(nose.length>10)appearance.nose=light(average(nose))<99?'dark':'pink';
  const base=[0,56,229,130,212,135,136,163,170,60,62,92,77][code];
  const pigment=fur.filter(p=>!white(p));
  appearance.tone=between(Math.round((light(average(pigment.length>fur.length*.35?pigment:fur))-base)*.42),-20,20);
  if(code===9){
    const bridge=Array.from({length:21},(_,i)=>i/25-.4).filter(x=>{
      const p=sample(x,-.39);
      return p && white(p);
    });
    const offset=bridge.reduce((s,x)=>s+x,0)/Math.max(1,bridge.length);
    appearance.blaze=Math.abs(offset)>.06?(offset<0?'left':'right'):bridge.length>=7?'wide':'fine';
  }
  return {look:'coats/ksh-'+String(code).padStart(2,'0'),appearance};
}

const irisTints={green:[-10,7,-7],blue:[-35,1,40],gold:[22,-2,-19]};

// Edit only the illustration's pigment. Preserve the original silhouette,
// transparent edges, fur contrast, pupils and highlights at source resolution.
export async function drawPortrait(look,a) {
  const src='/meadow/' + look + '.webp';
  const ctx=await raster(src);
  if(!a || (a.eyes==='original' && a.nose==='original' && !a.tone && a.blaze==='original')) {
    return {src,canvas:ctx.canvas};
  }
  const code=Number(look.slice(-2)), cy=eyeY[code];
  const img=ctx.getImageData(0,0,280,436), data=img.data;
  const original=data.slice();
  for(let y=0;y<436;y++)for(let x=0;x<280;x++){
    const i=(y*280+x)*4;
    if(!data[i+3])continue;
    const eye=Math.hypot((x-(x<180?154:206))/13,(y-cy)/11);
    const ny=y-cy-24;
    const nose=Math.max(Math.abs(ny)/4,Math.abs(x-184)/(6.8-.86*between(ny,-2,4)));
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
    } else if(code===9 && a.blaze!=='original' && y>75 && y<134 && Math.abs(x-182)<14){
      const shape=between((y-75)/15,0,1)*between((134-y)/20,0,1)*between((14-Math.abs(x-182))/5,0,1);
      const shift={left:5,right:-5,fine:0,wide:0}[a.blaze];
      const factor=a.blaze==='fine'?1.55:a.blaze==='wide'?.68:1;
      const j=i+4*Math.round(shape*(shift+(x-182)*(factor-1)));
      for(let k=0;k<3;k++)data[i+k]=original[j+k];
    } else {
      const delta=a.tone*between((l-23)/38,0,1)*between((241-l)/60,0,1);
      for(let k=0;k<3;k++)data[i+k]+=delta;
    }
  }
  ctx.putImageData(img,0,0);
  return {src:ctx.canvas.toDataURL(),canvas:ctx.canvas};
}
