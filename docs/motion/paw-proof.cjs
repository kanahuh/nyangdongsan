// A closer look at the same artwork used by the motion player.
const sharp=require('sharp'),path=require('path')
async function proof(sets,parts,dest){
 const width=1440,height=1190,images=[]
 const text=(x,y,label,px,color='#4c392f',weight=600)=>
  '<text x="'+x+'" y="'+y+'" fill="'+color+'" text-anchor="middle" font-size="'+px+'" font-family="Apple SD Gothic Neo, sans-serif" font-weight="'+weight+'">'+label+'</text>'
 const base='<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="1190">'+
  '<rect width="1440" height="1190" fill="#fcf8ed"/><rect y="593" width="1440" height="597" fill="#f7efde"/>'+
  text(720,58,'냥동산   ·   네 아이의 하루',23,'#75805b')+text(720,127,'뒤꿈치와 팥알 젤리',46)+
  '<path d="M720 200 V530 M720 674 V1032" stroke="#dfd5bd" stroke-width="1.4"/>'+
  text(365,548,'잼잼이의 뒤꿈치 끝에 걸친 검은 점',28)+
  text(1075,548,'곤지의 새하얀 뒷다리',28)+
  text(365,1048,'잼잼이',31)+text(1075,1048,'랄이',31)+
  text(365,1092,'팥색 젤리 끝에 분홍빛이 살짝',25,'#7c5948',500)+
  text(1075,1092,'분홍과 팥색이 반반씩',25,'#7c5948',500)+'</svg>'
 async function place(png,cx,bottom,w){
  const {data,info}=await sharp(png).resize(w).png().toBuffer({resolveWithObject:true})
  images.push({input:data,left:Math.round(cx-w/2),top:bottom-info.height})
 }
 for(const [i,center] of [365,1075].entries()){
  const stand=sets[i][11]
  await place(stand.png,center,484,Math.round(stand.w*2.45))
  await place(sets[i*2][54].png,center-89,949,429)
  await place(parts[i].png,center+215,773,139)
 }
 await sharp(Buffer.from(base)).composite(images).png().toFile(path.join(dest,'nyangdongsan-paws.png'))
}
module.exports={proof}
