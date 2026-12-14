// node docs/motion/build.cjs   (nyangdongsan)
const fs=require('fs'),path=require('path'),sharp=require('sharp')
const {cats,actions,motion,naps}=require('./draw')
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8')
const dest=path.resolve(__dirname,'../../../output/nyangdongsan')
fs.mkdirSync(dest,{recursive:true})
const save=(f,v)=>fs.writeFileSync(path.join(dest,f),v)
const uri=(data,type='webp')=>'data:image/'+type+';base64,'+data.toString('base64')
const art=k=>uri(fs.readFileSync(path.resolve(__dirname,'../assets/preview/',k+'.webp')))
const svg=(w,h,body)=>Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'">'+body+'</svg>')
const text=(x,y,s,size,fill='#49392e',bold=600)=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" font-family="Apple SD Gothic Neo, sans-serif" font-weight="'+bold+'" fill="'+fill+'" text-anchor="middle">'+s+'</text>'
const {load}=require('./atlas.cjs')
const paintFX=require('./paint.cjs')
async function stamp(sets,i,k,t,assets){
 const pose=motion(i,k,t),cel=sets[i][pose.frame],s=k==='pair'?1.98:2.15
 const w=Math.round(cel.w*s),h=Math.round(cel.h*s)
 const resized=await sharp(cel.png).resize(w,h).png().toBuffer()
 const top=Math.round((365-h)*.57)
 const extra=await paintFX.part(pose.prop,s,330-pose.x*s,top+h-pose.y*s,assets)
 const layers=[{input:resized,left:Math.round((660-w)/2),top}]
 if(extra)layers.push(extra)
 return sharp({create:{width:660,height:365,channels:4,background:'#00000000'}}).composite(layers).png().toBuffer()
}
async function sheet(){
 let orig=read('board.html'),posters={},faces=[],h=171,w=308,W=1440,H=actions.length*h+164+245
 let lines='<rect width="100%" height="100%" fill="#fffcf5"/>'+text(720,53,'냥동산  ·  네 아이의 하루',32)+
  '<rect x="18" y="81" width="1404" height="65" rx="18" fill="#e7edda"/>'+text(110,121,'자세별 한판',20,'#536844')
 const imgs=[],sets=await load()
 await require('./paw-proof.cjs').proof(sets,await require('./atlas.cjs').sheet('paw-details',4),dest)
 const paint=await Promise.all(sets.map(async (set,i)=>{
  const used=new Set()
  for(const a of actions)for(let n=0;n<300;n++)if(!i||a.key!=='pair')used.add(motion(i,a.key,n/300).frame)
  return Promise.all(set.map(async(c,j)=>used.has(j)?{w:c.w,h:c.h,src:uri(await sharp(c.png).webp({quality:91,alphaQuality:99}).toBuffer())}:null))
 }))
 const props={},assets=await paintFX.props()
 await require('./portrait-proof.cjs').proof(sets,dest)
 for(let [k,v] of Object.entries(assets))props[k]=uri(v,'png')
 for(let [k,f] of [['bird','bird-1'],['fly','butterfly']])props[k]=uri(await sharp(path.join(__dirname,'../assets/meadow/'+f+'.svg')).resize(145).webp().toBuffer())
 for(const [i,c] of cats.entries()){
  lines+=text(204+(i+.5)*w,123,c.name,26,'#405b44')
  const face=await sharp(sets[i][0].png).resize(110,110,{fit:'inside'}).webp({quality:92}).toBuffer()
  faces.push(uri(face))
 }
 for(let [r,a] of actions.entries()){
  const y=146+h*r+(r>9?245:0),pair=a.key==='pair'
  posters[a.key]=[]
  if(pair){
   lines+='<path d="M26 '+(y+416)+' h1387" stroke="#e9e2d3" stroke-width="1.6"/>'+text(110,y+190,'10',17,'#997151')+text(110,y+223,a.name,22)
   let cover='<rect width="100%" height="100%" fill="#fdf9f0"/>'+text(720,74,'구름 베개에서 같이 자요',38)+text(720,116,'냥동산   ·   네 아이의 밤',21,'#627451',500)
   const groups=[]
   for(let j=0;j<naps.length;j++){
    const center=204+(j%3+.5)*w*4/3,top=y+Math.floor(j/3)*202
    const src=await stamp(sets,0,'pair',(j+.5)/6,assets)
    posters.pair.push(uri(await sharp(src).webp({quality:93}).toBuffer()))
    imgs.push({input:await sharp(src).resize(328).png().toBuffer(),left:Math.round(center-164),top:top+1})
    lines+=text(center,top+193,naps[j].label,19,'#605042')
    const cx=360+(j%2)*720,cy=135+Math.floor(j/2)*375
    cover+=text(cx,cy+335,naps[j].label,25)
    const c=sets[0][naps[j].frame],width=Math.round(c.w*2),height=Math.round(c.h*2)
    groups.push({input:await sharp(c.png).resize(width,height).png().toBuffer(),left:cx-Math.round(width/2),top:cy+157-Math.round(height/2)})
   }
   await sharp(svg(1440,1280,cover)).composite(groups).png().toFile(path.join(dest,'nyangdongsan-naps.png'))
   continue
  }
  lines+='<path d="M26 '+(y+h)+' h1387" stroke="#e9e2d3" stroke-width="1.6"/>'+text(110,y+72,String(r+1).padStart(2,'0'),17,'#997151',500)+text(110,y+105,a.name,21)
  for(let j=0;j<4;j++){
   const src=await stamp(sets,j,a.key,a.poster,assets)
   const data=await sharp(src).resize(560).webp({quality:92}).toBuffer()
   posters[a.key].push(uri(data))

   const thumb=await sharp(src).resize(w).png().toBuffer()
   imgs.push({input:thumb,left:204+j*w,top:y})
  }

 }
 const replace={__PAINT__:JSON.stringify(paint),__STAGE__:read('stage.js'),__PROPS__:JSON.stringify(props),__PAW__:art('paw'),__FIELD__:art('ground'),__RIG__:read('draw.js'),__LOGIC__:read('player.js'),__POSTERS__:JSON.stringify(posters),__FACES__:JSON.stringify(faces)}
 for(const [k,v] of Object.entries(replace))orig=orig.replaceAll(k,()=>v)
 if(/__[A-Z]+__/.test(orig))throw Error('누락된 파일')
 save('nyangdongsan-motion.html',orig)
 await sharp(svg(W,H,lines)).composite(imgs).png().toFile(path.join(dest,'nyangdongsan-sheet.png'))
 console.log('HTML '+Math.round(Buffer.byteLength(orig)/1024)+' KB · '+Object.values(posters).flat().length+'개 · '+dest)
}
sheet().catch(e=>{console.error(e);process.exitCode=1})
