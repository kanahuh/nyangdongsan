// Shared peanut toy for the posters and GIF.
const path=require('path'),sharp=require('sharp')
const toy=path.join(__dirname,'../assets/gifts/webp/catnip-peanut.webp')
async function props(){
 const peanut=await sharp(toy).trim({threshold:8}).png().toBuffer()
 return {peanut}
}
async function part(a,s,ox,oy,assets){
 if(!a)return null
 const {data,info}=await sharp(assets[a.kind]).resize(Math.round(a.w*s),Math.max(1,Math.round(a.h*s)),{fit:'fill'}).rotate(180*a.angle/Math.PI,{background:'#00000000'}).png().toBuffer({resolveWithObject:true})
 return {input:data,left:Math.round(ox+a.x*s-info.width/2),top:Math.round(oy+a.y*s-info.height/2)}
}
module.exports={props,part}
