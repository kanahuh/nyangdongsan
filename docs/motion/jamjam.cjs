// Jamjam faces the camera when she sits and washes. When she turns to the
// right to scratch, the camera sees the all-white outside of her right arm.
const sharp=require('sharp')
// Register the common seated art at the ground, below the black sleeve.
// One forepaw is planted in the wash cycle, two while sitting. Both back
// feet stay in the same slots even as the ears and raised foreleg move.
async function groundRow(jam,poses,ids,feet,scale){
 const width=poses[0].width,band=Math.round(poses[0].height*.22)
 const lower=await sharp(feet.png).resize(width).ensureAlpha().raw().toBuffer()
 const start=lower.length-4*width*band
 for(const [n,cel]of poses.entries()){
  const height=cel.height
  const upper=await sharp(cel.png).ensureAlpha().raw().toBuffer()
  const left=Math.round((cel.width-width)/2)
  for(let y=0;y<band;y++){
   const t=Math.min(1,y/(.39*band))
   const mix=t*t*(3-2*t)
   for(let x=0;x<width;x++){
    const u=4*((height-band+y)*cel.width+left+x),l=start+4*(y*width+x)
    const a=(1-mix)*upper[u+3],b=mix*lower[l+3]
    if(a+b)for(let k=0;k<3;k++)upper[u+k]=Math.round((a*upper[u+k]+b*lower[l+k])/(a+b))
    upper[u+3]=Math.round(a+b)
   }
  }
  const png=await sharp(upper,{raw:{width:cel.width,height,channels:4}}).png().toBuffer()
  jam[ids[n]]={w:cel.width*scale,h:height*scale,png}
 }
}
async function apply(sets,sheet){
 const jam=sets[0]
 const [sit,wash,scratch]=await Promise.all([sheet('jam-sit-front',2),sheet('jam-wash-front',4),sheet('jam-scratch-soft',4)])
 const height=require('./draw').cats[0].height
 const [washing,seated]=await sheet('jam-back-feet',2)
 for(const [row,ids,feet] of [[sit,[0,16],seated],[wash,[45,46,47,48],washing]]){
  // No rescaling between cels; only the ear tips change height.
  const scale=height/Math.max(...row.map(c=>c.height))
  await groundRow(jam,row,ids,feet,scale)
 }
 // The transparent silhouette is painted once. Only the front paws move.
 // Anchor at the tray and keep the ear tips, back and chin in the first cel.
 const {width,height:trayH,png}=scratch[0]
 const raw={width,height:trayH,channels:4}
 const still=await sharp(png).ensureAlpha().raw().toBuffer()
 for(const [n,j]of [49,50,65,52].entries()){
  const cel=scratch[n]
  const dy=cel.height-trayH
  if(cel.width!==width||Math.abs(dy)>4)throw Error('긁기 시트의 받침 크기 확인')
  const moving=await sharp(cel.png).ensureAlpha().raw().toBuffer()
  const frame=Buffer.from(still)
  // The moving window ends below the whiskers and inside the cream rim.
  for(let y=234;y<413;y++)for(let x=306;x<724;x++){
   const underChin=234+Math.max(0,Math.min(1,(x-475)/84))*53
   const t=Math.max(0,Math.min(1,(x-306)/34,(y-underChin)/20,(724-x)/16,(413-y)/9))
   if(!t)continue
   const mix=t*t*(3-2*t),p=4*(y*width+x),q=p+4*width*dy
   for(let k=0;k<4;k++)frame[p+k]=Math.round(still[p+k]*(1-mix)+moving[q+k]*mix)
  }
  const result=await sharp(frame,{raw}).png().toBuffer()
  jam[j]={w:183,h:183*trayH/width,png:result}
 }
}
module.exports={apply}
