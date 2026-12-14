// Position the pastel smile at the base of the short line below Ssesse's nose.
// Coordinates are in painted pixels. Eating, carrying, sleeping and licking
// keep their own mouth contact, and the white nose blaze always stays intact.
const sharp=require('sharp')
const smile={
 0:[162,98,26,-5],1:[217,108,25,-7],8:[296,77,21,-10],9:[221,169,23,-9],
 10:[320,80,23,-10],11:[250,154,24,-12],16:[166,90,26,-9],17:[222,99,27,-8],
 18:[300,94,25,-7],23:[270,84,22,-8],24:[308,77,20,-9],25:[306,81,20,-10],
 26:[310,80,25,-6],27:[239,87,26,-4],
 36:[347,120,25,-8],37:[294,140,25,-8],38:[332,122,25,-8],39:[286,169,26,-8],
 40:[333,110,23,-9],41:[293,109,23,-9],42:[294,109,23,-9],43:[287,108,23,-9],
 49:[293,133,22,-8],50:[294,121,22,-8],52:[293,120,22,-8],65:[292,136,22,-8],
 53:[311,113,26,0],54:[309,113,26,0],55:[310,113,26,0],56:[310,112,26,0],
 57:[333,108,23,-9],58:[331,109,23,-9],59:[334,109,23,-9],60:[324,115,23,-10],
 64:[280,134,24,26]
}
async function apply(set,ink,fur){
 for(const [key,[cx,cy,w,angle]] of Object.entries(smile)){
  const c=set[key],h=Math.round(w*.30)
  const {data,info:{width,height}}=await sharp(c.png).ensureAlpha().raw().toBuffer({resolveWithObject:true})
  const patch=await sharp(fur).resize(36,36).ensureAlpha().raw().toBuffer()
  // Match Ral's short, shallow smile. Retain the full original muzzle
  // footprint for registration so the old corners never show through.
  const span=Math.round(w*.74),rise=Math.round(w*.20)
  const {data:line,info:size}=await sharp(ink).resize(span,rise,{fit:'fill'}).rotate(angle,{background:'#00000000'}).ensureAlpha().raw().toBuffer({resolveWithObject:true})
  const left=Math.round(cx-1-size.width/2),top=Math.round(cy-size.height/2)
  const base=Buffer.alloc(36*36*4)
  const a=-angle*Math.PI/180
  for(let y=-18;y<18;y++)for(let x=-18;x<18;x++){
   const q=4*((y+18)*36+x+18),p=4*((cy+y)*width+cx+x)
   const dx=x*Math.cos(a)-y*Math.sin(a),dy=x*Math.sin(a)+y*Math.cos(a)
   const r=Math.hypot((dx+1)/(w*.63),(dy-1)/(h*.86))
   if(r>=1||data[p+3]<190||dy< -3||(Math.abs(dx+1)<2.2&&dy< -1))continue
   for(let j=0;j<3;j++)base[q+j]=patch[q+j]
   base[q+3]=Math.round(Math.min(1,(1-r)*3.5)*Math.min(1,(250-data[p+1])/72)*235)
  }
  for(let j=0;j<line.length;j+=4){
   const x=left+(j/4)%size.width,y=top+Math.floor(j/4/size.width)
   if(x>=width||y>=height||data[(y*width+x)*4+3]<170)line[j+3]=0
   else line[j+3]=Math.round(.79*line[j+3])
  }
  c.png=await sharp(c.png).composite([
   {input:base,raw:{width:36,height:36,channels:4},left:cx-18,top:cy-18},
   {input:line,raw:{width:size.width,height:size.height,channels:4},left,top}
  ]).png().toBuffer()
 }
}
module.exports={apply,smile}
