const sharp=require('sharp'),path=require('path')
async function proof(sets,dest){
 const W=1440,H=1468,imgs=[]
 const text=(x,y,label,px,color='#46362c',weight=600)=>
  '<text x="'+x+'" y="'+y+'" fill="'+color+'" text-anchor="middle" font-size="'+px+'" font-family="Apple SD Gothic Neo, sans-serif" font-weight="'+weight+'">'+label+'</text>'
 let svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'">'+
  '<rect width="1440" height="1468" fill="#fcf8ef"/><rect y="615" width="1440" height="478" fill="#f6efdf"/>'+
  text(720,57,'냥동산   ·   네 아이의 하루',23,'#708059')+text(720,119,'잼잼이와 쎄쎄',42)
 async function place(i,j,cx,y,h){
  const c=sets[i][j],w=Math.round(c.w*h/c.h)
  imgs.push({input:await sharp(c.png).resize(w,h,{fit:'fill'}).png().toBuffer(),left:cx-Math.round(w/2),top:y-h})
 }
 for(const [i,j,x,caption] of [[0,0,200,'잼잼이의 왼팔 무늬'],[0,16,534,'새를 보며 갸웃'],[0,47,868,'두 뒷발을 딛고 세수'],[3,0,1224,'살짝 웃는 쎄쎄']]){
  await place(i,j,x,500,328)
  svg+=text(x,562,caption,25)
 }
 await place(0,49,370,1000,331)
 await place(1,49,1070,1000,353)
 svg+=text(370,1050,'잼잼이의 반듯한 가르마와 흰 오른어깨',24)+text(1070,1050,'곤지의 비대칭 이마와 둥근 어깨 무늬',24)
 await place(0,18,370,1349,210)
 await place(3,26,1070,1349,230)
 svg+=text(370,1410,'쭉 뻗은 잼잼이의 뒤꿈치 끝',24)+text(1070,1410,'눈을 감아도 웃는 쎄쎄',24)+'</svg>'
 await sharp(Buffer.from(svg)).composite(imgs).png().toFile(path.join(dest,'nyangdongsan-portraits.png'))
}
module.exports={proof}
