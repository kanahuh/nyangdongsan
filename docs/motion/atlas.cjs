// Locate whole painted cels by their existing alpha, then pack them as independent game sprites.
const sharp=require('sharp'),fs=require('fs'),path=require('path')
const dir=path.join(__dirname,'sheets')
async function bounds(file){
 const {data:alpha,info:{width:w,height:h}}=await sharp(file).extractChannel(3).raw().toBuffer({resolveWithObject:true})
 const n=w*h,seen=new Uint32Array(n),stack=new Int32Array(n),hits=[]
 for(let i=0;i<n;i++){
  if(seen[i]||alpha[i]<117)continue
  let x0=w,x1=0,y0=h,y1=0,q=0,num=0
  const component=i+1;stack[q++]=i;seen[i]=component
  while(q){
   const j=stack[--q],x=j%w,y=j/w|0
   num++;x0=Math.min(x,x0);x1=Math.max(x1,x);y0=Math.min(y,y0);y1=Math.max(y1,y)
   for(const t of [j+1,j-1,j-w,j+w])if(t>=0&&t<n&&!seen[t]&&alpha[t]>=117){seen[t]=component;stack[q++]=t}
  }
  if(num>w*h*.0018)hits.push({x0,x1,y0,y1,num,component})
 }
 hits.sort((a,b)=>b.num-a.num)
 const main=hits.slice(0,16).sort((a,b)=>a.y0+a.y1-b.y0-b.y1),columns=main.length===4?2:4
 let boxes=[]
 for(let y=0;y<4;y++){
  const row=main.slice(columns*y,columns*(y+1)).sort((a,b)=>a.x0-b.x0)
  for(const c of row){
   const gap=3,left=Math.max(0,c.x0-gap),top=Math.max(0,c.y0-gap)
   const box={left,top,width:Math.min(w,c.x1+gap+1)-left,height:Math.min(h,c.y1+gap+1)-top}
   // Variable-width cell boundaries keep tips from adjacent rows out of a cel.
   // Retain a 3px fringe of the source alpha for thin whiskers and soft fur.
   const mask=Buffer.alloc(box.width*box.height)
   for(let y=0;y<box.height;y++)for(let x=0;x<box.width;x++){
    const j=(top+y)*w+left+x
    if(seen[j]===c.component)mask[y*box.width+x]=255
    else if(!seen[j]&&alpha[j]>3){
     seek:for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++)if(seen[j+dx+dy*w]===c.component){mask[y*box.width+x]=255;break seek}
    }
   }
   Object.defineProperty(box,'mask',{value:mask})
   boxes.push(box)
  }
 }
 return boxes
}
if(require.main===module)(async()=>{
 for(let name of fs.readdirSync(dir).filter(x=>x.endsWith('.png'))){
  const b=await bounds(path.join(dir,name))
  console.log(name,b.length,b.map(v=>v.width+'x'+v.height).join(' '))
 }
})()
module.exports={bounds,dir}

// Scale matching uses a single seated height for each cat. The paired pictures in the
// final row have matching bowls and props, so their alignment uses those anchors.
async function load(){
 const biteFile=path.join(dir,'bites.png'),alt=await bounds(biteFile),sets=[]
 const additions=await Promise.all(['wash','raking','bunny','bat','fetch','stroke'].map(name=>sheet(name)))
 const more=[path.join(dir,'hunt.png'),path.join(dir,'steps.png')],extras=await Promise.all(more.map(bounds))
 for(let [i,key] of ['jam','gon','ral','ses'].entries()){
  const files=[path.join(dir,key+(key==='ses'?2:0)+'.png'),path.join(dir,key+'1.png')]
  let set=[]
  const a=await Promise.all(files.map(bounds))
  if(a[0].length!==16||a[1].length!==16||alt.length!==16)throw Error('누락 '+key)
  let boxes=a.flat().concat(alt.slice(i*4,i*4+4),...extras.map(s=>s.slice(i*4,i*4+4)))
  const height=require('./draw').cats[i].height
  const h0=height/boxes[0].height,h1=height/boxes[16].height
  for(let [idx,box] of boxes.entries()){
   let scale=idx<16?h0:h1
   if([3,19,35].includes(idx))scale=height/box.height
   if([32,33,34].includes(idx)){
    const j=[12,13,2][idx-32]
    scale=set[j].w/box.width
   }
   if([31].includes(idx))scale=set[15].w/box.width
   if([20,21].includes(idx))scale=(set[4].h+set[5].h)/2/box.height
   if([5].includes(idx))scale=set[4].h/box.height
   if(idx===22)scale=set[6].w/box.width
   if(idx===17)scale=set[1].w/box.width
   if(idx===26)scale=set[18].w/box.width
   if(idx===30)scale=set[14].w/box.width
   if([8,10].includes(idx))scale=(i===1?202:i===0?194:184)/box.width
   if([15,31].includes(idx))scale=(i===1?193:178)/box.width
   if(idx>=36&&idx<40)scale=[.477,.507,.469,.466][i]
   if(idx>=40)scale=[.513,.527,.478,.475][i]
   const w=box.width*scale,h=box.height*scale
   const raw=await sharp(idx<32?files[idx>>4]:idx<36?biteFile:more[idx<40?0:1]).extract(box).ensureAlpha().raw().toBuffer()
   for(let p=0;p<box.mask.length;p++)if(!box.mask[p])raw[4*p+3]=0
   const png=await sharp(raw,{raw:{width:box.width,height:box.height,channels:4}}).png().toBuffer()
   set.push({w,h,png})
  }
  // 44 is the original pillow. 45–68 consist of four cels per strip.
  set[44]=null
  for(const [r,strip] of additions.entries()){
   const row=strip.slice(i*4,i*4+4)
   const scale=r===0?height/Math.max(...row.map(s=>s.height)):
     [0,[183,195,179,180],[174,184,165,165],[177,190,171,169],[177,190,171,169],[183,195,179,180]][r][i]/row[0].width
   for(const box of row){
    const denom=r===1||r===5?row[0].width/box.width:1
    set.push({w:box.width*scale*denom,h:box.height*scale*denom,png:box.png})
   }
  }
  sets.push(set)
 }
 const p=path.join(__dirname,'../assets/preview/pill.webp')
 const box=(await bounds(p))[0]
 sets[0][44]={w:255,h:255*box.height/box.width,png:await sharp(p).extract(box).png().toBuffer()}
 const pillows=[...await sheet('pillow-trio',1),...await sheet('pillow-friends',4)]
 for(let [j,cel] of pillows.entries()){
  const w=[318,242,241,255,244][j]
  sets[0].push({w,h:w*cel.height/cel.width,png:await sharp(cel.png).resize(Math.ceil(2.4*w)).png().toBuffer()})
 }
 await require('./jamjam.cjs').apply(sets,sheet)
 await require('./peanut-ears.cjs').apply(sets[0])
 const details=await sheet('paw-details',4)
 await require('./markings.cjs').apply(sets,details)
 const [smile]=await sheet('ssesse-smile',1)
 await require('./ssesse.cjs').apply(sets[3],smile.png,details[3].png)
 return sets
}
module.exports.load=load

async function sheet(name,count=16){
 const file=path.join(dir,name+'.png'),cells=await bounds(file)
 if(cells.length!==count)throw Error(name+' · 시트 칸 수 '+cells.length)
 const {data,info}=await sharp(file).ensureAlpha().raw().toBuffer({resolveWithObject:true})
 return Promise.all(cells.map(async({left,top,width,height,mask})=>{
  const bytes=Buffer.alloc(width*height*4)
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
   const dst=y*width+x,src=(y+top)*info.width+x+left
   // This sheet leaves open space between the muzzle and the edge of
   // each tray. Fine whiskers there fall below the main silhouette cutoff.
   const whiskers=name==='jam-scratch-soft'&&x>width*.87&&y>height*.45&&y<height*.59&&data[src*4+3]>14
   if(mask[dst]||whiskers)bytes.writeUInt32LE(data.readUInt32LE(src*4),dst*4)
  }
  return {width,height,png:await sharp(bytes,{raw:{width,height,channels:4}}).png().toBuffer()}
 }))
}
module.exports.sheet=sheet
