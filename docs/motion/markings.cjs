// Per-pose anchors in the native cel, before the cats get their common scene scale.
// A hock turns as the leg bends. Keep the rear-facing pigment on its contour.
// [rear x, rear y, width, angle, optional baked side marking x, y, diameter].
// Poses which already wrap the hind edge use their original painted markings.
const sharp=require('sharp')
const heel={
 11:[26,171,16,-14], 18:[97,109,17,15], 26:[75,101,17,15,81,88,17], 27:[36,181,16,-13], 34:[72,139,15,10],
 40:[49,140,19,13,58,145,27], 41:[29,139,18,2,37,141,25],
 42:[65,150,15,-32,73,149,17], 43:[66,150,15,-34,77,149,18],
 // The new front views hide both hocks. The scratcher poses have a painted rear mark.
 53:[89,187,16,-19,104,189,13],54:[90,192,16,-20,121,198,13],
 55:[88,175,16,-18,100,174,13],56:[90,131,16,-17],
 57:[75,125,18,-20,83,126,20],58:[74,124,18,-20,83,124,20],
 59:[73,116,18,-20,81,117,20],60:[74,99,18,-20,83,99,20],
 61:[77,106,15,-16,89,107,14],62:[28,174,15,-11,41,175,13],
 63:[45,193,15,-24,57,195,13],64:[84,111,16,-19,102,111,15],
 // Jamjam faces right in these naps. In the other two, Jamjam already has a
 // tapered marking just above the tail on the opposite edge.
 70:[93,160,21,-14,100,161,22],73:[94,160,21,-14,101,161,22]
}
// Soles face the viewer during two kicks and the brief side-on embrace only.
// [center x, y, width, height, rotation]. Both paws can be visible in cel 64.
const soles={
 0:{54:[[164,81,39,38,28]],56:[[117,171,38,38,-19]],64:[[165,146,21,17,103],[157,136,35,29,106]]},
 2:{54:[[160,92,39,38,26]],56:[[115,181,38,38,-22]],64:[[168,181,35,28,90],[155,155,33,28,72]]}
}
const transparent='#00000000'
const limit=x=>Math.min(1,Math.max(0,x))
async function tile(png,w,h,angle){
 return sharp(png).resize(w,h,{fit:'fill'}).rotate(angle,{background:transparent})
  .ensureAlpha().raw().toBuffer({resolveWithObject:true})
}
async function layer(c,{pads,mark,fur},anchor,paws){
 const {data,info:{width,height}}=await sharp(c.png).ensureAlpha().raw().toBuffer({resolveWithObject:true})
 const layers=[]
 const baseDetail=new Uint8Array(width*height)
 async function pin(texture,x,y,w,h,angle,kind){
  const {data:rgba,info}=await tile(texture,w,h,angle)
  const left=Math.round(x-info.width/2),top=Math.round(y-info.height/2)
  for(let j=0;j<info.height;j++)for(let i=0;i<info.width;i++){
   const q=4*(j*info.width+i),p=4*((top+j)*width+left+i)
   if(!rgba[q+3])continue
   // The background, tail, and the far leg retain their own silhouettes.
   let coverage=limit((data[p+3]-80)/150)
   if(kind==='fur'){
    const r=Math.hypot((i+.5-info.width/2)/w,(j+.5-info.height/2)/h)
    coverage*=limit((.51-r)/.15)
    if(r<.45)rgba[q+3]=255
    baseDetail[p/4]=Math.round(coverage*rgba[q+3])
    // Sample the white limb beside the baked-in dot to light the fur patch.
    const edge=4*((top+j)*width+x+Math.ceil(w*.42))
    for(let k=0;k<3;k++){
     const light=data[edge+3]>220&&data[edge]>215?data[edge+k]:[237,222,211][k]
     rgba[q+k]=Math.min(255,light*.76+rgba[q+k]*.24)
    }
   }else if(kind==='heel'){
    const exposed=limit((data[p]-142)/48)*limit((39-data[p]+data[p+1])/20)
    coverage*=Math.max(baseDetail[p/4]/255,exposed)
   }else{
    const beans=limit((rgba[q]-rgba[q+1]-15)/11)
    const oldPink=limit((data[p]-data[p+1]-16)/13)
    coverage*=limit((data[p]-126)/50)*Math.max(beans,oldPink)
   }
   rgba[q+3]=Math.round(rgba[q+3]*coverage)
  }
  layers.push({input:rgba,raw:{width:info.width,height:info.height,channels:4},left,top})
 }
 if(anchor){
  const [x,y,w,turn,oldX,oldY,d]=anchor
  if(d)await pin(fur,oldX,oldY,d+8,d+8,0,'fur')
  await pin(mark,x,y,w,Math.round(.91*w),turn,'heel')
 }
 for(const [x,y,w,h,turn] of paws||[])await pin(pads,x,y,w,h,turn,'pads')
 const png=await sharp(c.png).composite(layers).png().toBuffer()
 c.png=png
}
async function apply(sets,parts){
 const [jam,ral,mark,fur]=parts.map(p=>p.png)
 for(const i of [0,2]){
  const palms=soles[i],marks=i===0?heel:{}
  const art={pads:i===0?jam:ral,mark,fur}
  for(const k of new Set([...Object.keys(marks),...Object.keys(palms)])){
   await layer(sets[i][k],art,marks[k],palms[k])
  }
 }
}
module.exports={apply,heel,soles}
