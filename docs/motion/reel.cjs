const sharp=require('sharp'),path=require('path'),{load}=require('./atlas.cjs'),{cats,motion}=require('./draw')
const {props,part}=require("./paint.cjs")
const W=1000,H=248,frames=[],delay=[]
const dest=path.resolve(__dirname,'../../../output/nyangdongsan/nyangdongsan-loop.gif')
async function reel(){
 const sets=await load(),assets=await props(),sprites=await Promise.all(sets.map(set=>Promise.all(set.map(c=>c&&sharp(c.png).resize(Math.round(c.w*.91),Math.round(c.h*.91)).png().toBuffer()))))
 const top=(s,x,y,w,color)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-family="Apple SD Gothic Neo, sans-serif" font-weight="600" font-size="'+w+'" fill="'+color+'">'+s+'</text>'
 for(const [key,name,n,ms]of [['sit','앉기',4,300],['walk','걷기',16,125],['pounce','씰룩, 폴짝',36,100],['groom','그루밍',21,100],['sleep','웅크려 자기',4,380]]){
  for(let j=0;j<n;j++){
   let t=j/n,body='<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'"><rect width="100%" height="100%" fill="#fffbf2"/><path d="M0 181 Q280 165 500 182 T1000 175 V248 H0Z" fill="#e2e9cf"/>'+top(name,500,28,19,'#536142'),imgs=[]
   for(let i=0;i<4;i++){
    let p=motion(i,key,t),c=sets[i][p.frame],cx=125+250*i,x=cx+.91*p.x,base=192
    body+='<ellipse cx="'+x+'" cy="192" rx="'+c.w*.38+'" ry="4.5" fill="#b0ae7b" opacity=".34"/>'+top(cats[i].name,cx,230,18,'#494634')
    imgs.push({input:sprites[i][p.frame],left:Math.round(x-.455*c.w),top:Math.round(base+.91*(p.y-c.h))})
   }
   frames.push(await sharp(Buffer.from(body+'</svg>')).ensureAlpha().composite(imgs).raw().toBuffer());delay.push(ms)
  }
 }
 const result=await sharp(Buffer.concat(frames),{raw:{width:W,height:H*frames.length,pageHeight:H,channels:4}}).gif({loop:0,delay,effort:5,dither:.35}).toFile(dest)
 const meta=await sharp(dest,{animated:true}).metadata()
 console.log(dest,meta.pages,meta.pageHeight,result.size)
 await scratchCloseUp(sets[0])
 await expressions(sets)
 await details(sets,assets)
}
reel().catch(e=>{console.error(e);process.exitCode=1})

// Same cel sequence as the browser, slowed slightly for comparison.
async function details(sets,assets){
 const w=1140,h=252,scale=1,seq=[],delays=[],target=dest.replace('loop.gif','details.gif')
 const titles=[['groom','앞발을 핥고 귀까지 쓱',2.1],['scratch','앞발을 번갈아 벅벅',1.8],['peanut','툭툭, 데굴데굴, 뒷발로 타다닥',8.4]]
 const imgCache=new Map()
 const stamp=(s,x,y,px)=>'<text x="'+x+'" y="'+y+'" font-size="'+px+'" font-weight="600" font-family="Apple SD Gothic Neo,sans-serif" fill="#4c4834" text-anchor="middle">'+s+'</text>'
 for(const [k,name,dur] of titles){
  let start='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'"><rect width="100%" height="100%" fill="#fffbf2"/><rect x="0" y="210" width="'+w+'" height="42" fill="#e8eedb"/>'+stamp(name,w/2,30,21)+cats.map((c,i)=>stamp(c.name,(i+.5)*w/4,237,17)).join('')+'</svg>'
  const bg=await sharp(Buffer.from(start)).png().toBuffer()
  const n=Math.round(dur*16)
  for(let j=0;j<n;j++){
   const t=j/n*dur/require('./draw').actions.find(a=>a.key===k).seconds
   const layers=[]
   for(let i=0;i<4;i++){
    const p=motion(i,k,t),cel=sets[i][p.frame],ox=(i+.5)*w/4,oy=193
    if(!imgCache.has(cel))imgCache.set(cel,await sharp(cel.png).resize(Math.round(cel.w),Math.round(cel.h)).png().toBuffer())
    layers.push({input:imgCache.get(cel),left:Math.round(ox+p.x-cel.w/2),top:Math.round(oy+p.y-cel.h)})
    const extra=await part(p.prop,scale,ox,oy,assets);if(extra)layers.push(extra)
   }
   const frame=await sharp(bg).composite(layers).ensureAlpha().raw().toBuffer()
   if(seq.length&&seq.at(-1).equals(frame))delays[delays.length-1]+=80
   else {seq.push(frame);delays.push(80)}
  }
 }
 await sharp(Buffer.concat(seq),{raw:{width:w,height:h*seq.length,pageHeight:h,channels:4}}).gif({loop:0,delay:delays,effort:4,dither:.28}).toFile(target)
 const meta=await sharp(target,{animated:true}).metadata()
 console.log(target,meta.pages,meta.pageHeight)
}

// Three seated cats at a shared scale. Keep the two smiles adjacent for review.
async function expressions(sets){
 const w=1050,h=494,floor=410,s=2.55
 const centers=[177,535,869],subjects=[0,2,3]
 const title=(x,y,t,px,fill)=>'<text x="'+x+'" y="'+y+'" font-family="Apple SD Gothic Neo,sans-serif" font-size="'+px+'" font-weight="600" fill="'+fill+'" text-anchor="middle">'+t+'</text>'
 const paper=await sharp(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'">'+
  '<rect width="100%" height="100%" fill="#fdf9f1"/><rect width="352" height="494" fill="#f6efdf"/>'+
  title(176,46,'두 뒷발을 딛고 세수해요',23,'#675339')+title(701,46,'살짝 올라간 입꼬리',23,'#596944')+
  centers.map((x,n)=>'<ellipse cx="'+(x-8)+'" cy="405" rx="'+(n===0?86:116)+'" ry="8" fill="#725023" opacity=".09"/>'+title(x,462,cats[subjects[n]].name,26,'#49392e')).join('')+'</svg>')).png().toBuffer()
 const layers=new Map(),frames=[],delay=[]
 let prev=''
 for(let tick=0;tick<84;tick++){
  const t=((tick+13)%84)/84
  const ids=subjects.map(i=>motion(i,i?'sit':'groom',t).frame)
  if(prev===ids.join('/')){delay[delay.length-1]+=50; continue}
  prev=ids.join('/')
  const parts=[]
  for(const [n,i]of subjects.entries()){
   const c=sets[i][ids[n]],width=Math.round(c.w*s),height=Math.round(c.h*s)
   if(!layers.has(c))layers.set(c,await sharp(c.png).resize(width,height,{fit:'fill'}).png().toBuffer())
   parts.push({input:layers.get(c),left:Math.round(centers[n]-width/2),top:floor-height})
  }
  frames.push(await sharp(paper).ensureAlpha().composite(parts).raw().toBuffer());delay.push(50)
 }
 const file=dest.replace('loop.gif','expressions.gif')
 await sharp(Buffer.concat(frames),{raw:{width:w,height:h*frames.length,pageHeight:h,channels:4}}).gif({loop:0,delay,effort:5,dither:.3}).toFile(file)
 console.log(file,frames.length,delay.reduce((a,b)=>a+b,0))
}

// Replay the same four poses as the interactive board at inspection scale.
// Starting on the near foreleg matches the selected reference frame.
async function scratchCloseUp(jam){
 const width=720,height=476,seq=[]
 for(const offset of [2,3,0,1]){
  const cel=jam[motion(0,'scratch',(offset+.5)/24).frame]
  const input=await sharp(cel.png).resize(658).png().toBuffer()
  seq.push(await sharp({create:{width,height,channels:4,background:'#fffdfa'}})
   .composite([{input,left:31,top:27}]).raw().toBuffer())
 }
 const target=dest.replace('loop.gif','scratch.gif')
 await sharp(Buffer.concat(seq),{raw:{width,height:height*4,pageHeight:height,channels:4}})
  .gif({loop:0,delay:[180,120,180,120],effort:7,dither:.25}).toFile(target)
}
