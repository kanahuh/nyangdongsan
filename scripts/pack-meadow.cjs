// Export the motion board at native pixel sizes. The board's logical units are independent of atlas pixels.
// Run with node scripts/pack-meadow.cjs /path/to/nyangdongsan/docs/motion /path/to/direction-sheets (direction0.png to direction3.png, right.png, drink.png, jam-curl.png and jam-loaf.png).
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const sharp = require('sharp');
const {load,bounds} = require(path.resolve(process.argv[2], 'atlas.cjs'));
const out = path.join(__dirname, '../public/meadow');
const ids = ['jam','gon','ral','ses'];
const poses = {
  walk:Array.from({length:20},(_,n)=>100+n),
  daily:[0,1,2,16,17,34,40,41,42,43,45,46,47,48,36,37,38,39,23,8,10,9,27,11,18,26],
  play:[12,13,32,33,49,50,65,52,53,54,55,56,57,58,59,60,61,62,63,64]
};
const sheets = {};
const clamp = (x,min,max)=>Math.max(min,Math.min(max,x));

// Median paint samples from opaque fur, excluding the whites of the eyes and prop colours.
// Store offsets rather than recolouring the source. The material blends them in sRGB.
function samples(data) {
  const hist = Array.from({length:3},()=>Array.from({length:3},()=>new Uint32Array(256)));
  const counts = [0,0,0];
  for (let p=0;p<data.length;p+=4) {
    if (data[p+3]<238) continue;
    const r=data[p],g=data[p+1],b=data[p+2],y=.2126*r+.7152*g+.0722*b;
    const k = y<119 && r-b<35 ? 0 : r-b>=76 && g-b>20 ? 1 : y>180 && r-b<48 ? 2 : -1;
    if (k<0) continue;
    counts[k]++;
    for (let j=0;j<3;j++) hist[k][j][data[p+j]]++;
  }
  return hist.map((channels,k)=>counts[k]<120 ? null : channels.map(h=>{
    let n=0;
    return h.findIndex(v=>(n+=v)>counts[k]/2);
  }));
}
function tones(id,ref,frame) {
  return frame.flatMap((rgb,k)=>{
    if (!rgb || !ref[k] || (k===0 && id==='ses') || (k===1 && (id==='jam'||id==='gon'))) return [0,0,0];
    const limit=k===2 ? 12 : 24;
    return rgb.map((v,i)=>clamp(ref[k][i]-v,-limit,limit));
  });
}

async function pack(set,id,group) {
  const key=id+'-'+group, pad=8;
  const native = await Promise.all(poses[group].filter(n=>set[n]).map(async n=>{
    const {png,w,h}=set[n];
    const {width,height}=await sharp(png).metadata();
    return {n,png,width,height,units:[+w.toFixed(2),+h.toFixed(2)]};
  }));
  const width = id==='jam' ? 2560 : 1536;
  const frames={},parts=[];
  let left=pad,top=pad,row=0;
  for (const {n,png,width:w,height:h,units} of native.sort((a,b)=>b.height-a.height)) {
    if (left+w>width-pad) { left=pad; top+=row+2*pad; row=0; }
    parts.push({input:png,left,top});
    frames[n]=[left,top,w,h,...units];
    if (n===0) await sharp(png).webp({quality:97,smartSubsample:true}).toFile(path.join(out,id+'.webp'));
    left+=w+2*pad;
    row=Math.max(row,h);
  }
  const height=top+row+pad;
  assert(height<=4096);
  const file=path.join(out,key+'.webp');
  await sharp({create:{width,height,channels:4,background:'#00000000'}}).composite(parts)
    .webp({quality:96,alphaQuality:100,smartSubsample:true,effort:5}).toFile(file);
  sheets[key]={width,height,frames};
  // Compare the decoded texture that will be sampled by the GPU. For props use
  // a matching pose from the same strip so the colour of a toy cannot tint a cat.
  const bands={};
  for (const [n,[left,top,width,height]] of Object.entries(frames)) {
    bands[n]=samples(await sharp(file).extract({left,top,width,height}).ensureAlpha().raw().toBuffer());
  }
  return bands;
}

// Each cutout is a separate connected island. Use its foot line, never an assumed grid line.
async function walkSet(file,index) {
  const {data,info:{width:w,height:h}}=await sharp(file).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  const seen=new Uint32Array(w*h), stack=new Int32Array(w*h), islands=[];
  for(let i=0;i<w*h;i++){
    if(seen[i] || data[i*4+3]<117)continue;
    let x0=w,x1=0,y0=h,y1=0,n=0,q=0;
    const id=i+1;
    seen[i]=id;stack[q++]=i;
    while(q){
      const j=stack[--q], x=j%w,y=Math.floor(j/w);
      x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);n++;
      for(const t of [j-1,j+1,j-w,j+w]){
        if(t>=0&&t<w*h&&Math.abs(t%w-x)<=1&&!seen[t]&&data[t*4+3]>=117){seen[t]=id;stack[q++]=t;}
      }
    }
    if(n>4000)islands.push({id,x0,x1,y0,y1});
  }
  assert.equal(islands.length,20,file);
  islands.sort((a,b)=>a.y0+a.y1-b.y0-b.y1);
  // One unit per painted pixel for each direction. Do not rescale individual strides.
  const rates=[[.59,.52,.52,.50,.5],[.57,.51,.51,.47,.47],[.56,.49,.49,.47,.45],[.56,.50,.50,.48,.46]][index];
  const set={};
  for(let r=0;r<5;r++){
    const row=islands.slice(r*4,r*4+4).sort((a,b)=>a.x0-b.x0);
    for(const [step,b] of row.entries()){
      const width=b.x1-b.x0+7,height=b.y1-b.y0+7;
      const bytes=Buffer.alloc(width*height*4);
      for(let y=0;y<height;y++)for(let x=0;x<width;x++){
        const px=x+b.x0-3, py=y+b.y0-3;
        if(px<0||py<0||px>=w||py>=h)continue;
        const j=px+py*w;
        if(seen[j]!==b.id && (seen[j]||data[j*4+3]<4||
          ![-2,-1,0,1,2].some(dx=>[-2,-1,0,1,2].some(dy=>seen[j+dy*w+dx]===b.id))))continue;
        data.copy(bytes,4*(x+y*width),j*4,j*4+4);
      }
      const png=await sharp(bytes,{raw:{width,height,channels:4}}).png().toBuffer();
      set[100+r*4+step]={png,w:width*rates[r],h:height*rates[r]};
    }
  }
  return set;
}

// The right profile and drinking posture have independent artwork. Their
// logical size is calibrated against the matching left profile and face.
async function cutouts(file,count){
  const cells=await bounds(file);
  assert.equal(cells.length,count);
  const {data,info}=await sharp(file).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  return Promise.all(cells.map(async({left,top,width,height,mask})=>{
    const bytes=Buffer.alloc(4*width*height);
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){
      const i=y*width+x,j=(top+y)*info.width+left+x;
      if(mask[i])data.copy(bytes,4*i,4*j,4*j+4);
    }
    const png=await sharp(bytes,{raw:{width,height,channels:4}}).png().toBuffer();
    return {png,width,height};
  }));
}
function calibrated(cell,factor){
  return {png:cell.png,w:cell.width*factor,h:cell.height*factor};
}

(async()=>{
  const sets=await load();
  const folder=process.argv[3];
  const [loaf,blink]=await cutouts(path.resolve(folder,'jam-loaf.png'),2);
  sets[0][1]=calibrated(loaf,122/loaf.width);
  sets[0][17]=calibrated(blink,122/loaf.width);
  const [nap]=await cutouts(path.resolve(folder,'jam-curl.png'),1);
  sets[0][2]=calibrated(nap,106/nap.width);
  const right=await cutouts(path.resolve(folder,'right.png'),16);
  const drink=await cutouts(path.resolve(folder,'drink.png'),4);
  for (const [index,id] of ids.entries()) {
    const profile=right.slice(index*4,index*4+4);
    const rate=[152,151,153,143][index]*4/profile.reduce((sum,cel)=>sum+cel.width,0);
    profile.forEach((cel,i)=>{sets[index][40+i]=calibrated(cel,rate);});
    sets[index][12]=calibrated(drink[index],[46/225,49/235,49/249,46.5/239][index]);
    const main=await pack(sets[index],id,'daily');
    const play=await pack(sets[index],id,'play');
    const dirs=await walkSet(path.resolve(process.argv[3],'direction'+index+'.png'),index);
    const walk=await pack(dirs,id,'walk');
    for (const [group,palette] of Object.entries({daily:main,play,walk})) {
      const {frames}=sheets[id+'-'+group];
      for (const [n,frame] of Object.entries(frames)) {
        const source={13:1,32:34,33:34}[n];
        frame.push(tones(id,main[0],source ? main[source] : palette[n]));
      }
    }
  }
  const header='// Generated by scripts/pack-meadow.cjs. [x, y, pxW, pxH, boardW, boardH, RGB offsets for dark, ginger, white].\n';
  const json=JSON.stringify(sheets,null,2).replace(/\[\s+(-?[0-9.,\s]+\[[-0-9,\s]+\])\s*\]/g,(_,s)=>'['+s.replace(/\s+/g,'')+']');
  fs.writeFileSync(path.join(out,'frames.js'),header+'export const sheets = '+json+';\n');
})().catch(error=>{console.error(error);process.exitCode=1});
