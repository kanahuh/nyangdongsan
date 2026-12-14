// Tip anchors in the Jamjam cels used between tapping the peanut and kicking.
// The two ear interiors come from one painting. The original silhouette,
// forehead, eyes, paws and toy stay on the existing animation layer.
const sharp=require('sharp'),path=require('path')
const tips={
 40:[289,49,340,48],41:[247,47,297,47],42:[241,49,288,48],43:[233,46,278,45],
 53:[280,4,351,3],54:[276,3,346,3],55:[276,4,347,3],56:[275,4,344,4],
 57:[280,6,336,3],58:[277,6,335,3],59:[281,6,338,4],60:[279,14,336,18],
 61:[271,3,332,4],62:[244,41,301,42],63:[236,51,291,50],64:[286,4,346,30]
}
async function apply(jam){
 const src=path.join(__dirname,'sheets','jam-peanut-ears.png')
 const source=sharp(src).extract({left:1050,top:94,width:420,height:200})
 const tiles=new Map()
 for(const [id,[x1,y1,x2,y2]] of Object.entries(tips)){
  const {data,info:{width:w,height:h}}=await sharp(jam[id].png).ensureAlpha().raw().toBuffer({resolveWithObject:true})
  const d=Math.hypot(x2-x1,y2-y1),cos=(x2-x1)/d,sin=(y2-y1)/d
  const size=Math.round(420*d/253),scale=420/size
  if(!tiles.has(size))tiles.set(size,await source.clone().resize(size).removeAlpha().raw().toBuffer())
  const tex=tiles.get(size)
  for(const [cx,cy,dir,x0] of [[x1,y1,1,1132],[x2,y2,-1,1385]]){
   for(let y=Math.max(0,cy-4);y<Math.min(h,cy+Math.ceil(d*.84));y++)for(let x=Math.max(0,cx-42);x<Math.min(w,cx+42);x++){
    const p=(w*y+x)*4
    if(data[p+3]<215||data[p]>138)continue
    const dx=((x-cx)*cos+(y-cy)*sin)*253/d,dy=(-(x-cx)*sin+(y-cy)*cos)*253/d
    const inside=dir*dx
    const outer=dir===1?47:34
    const t=Math.min(1,(dy-7)/19,(dy*.55+9+inside)/12,(inside+outer)/10,(dy*.62+12-inside)/15,(87-inside)/23,(180-dy-Math.max(0,inside)*.45)/48)
    if(t<=0)continue
    const u=(x0+dx-1050)/scale-.5,v=(dy+11)/scale-.5
    const ix=Math.floor(u),iy=Math.floor(v),ax=u-ix,ay=v-iy
    const k=(ix+iy*size)*3
    const mix=t*t*(3-2*t)
    for(let c=0;c<3;c++){
     const top=tex[k+c]*(1-ax)+tex[k+c+3]*ax
     const bot=tex[k+c+size*3]*(1-ax)+tex[k+c+size*3+3]*ax
     data[p+c]=Math.round(data[p+c]*(1-mix)+(top*(1-ay)+bot*ay)*mix)
    }
   }
  }
  jam[id].png=await sharp(data,{raw:{width:w,height:h,channels:4}}).png().toBuffer()
 }
}
module.exports={apply,tips}
