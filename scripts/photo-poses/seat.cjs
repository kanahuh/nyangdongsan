// 저장할 때 여백을 잘라 낸 앉은 그림을 1024x1536 캔버스의 제자리(발바닥 1476, 머리 가운데 512)에 다시 놓는다. 크기는 바꾸지 않는다
const sharp=require('sharp');
module.exports=async(src,out)=>{const {data:d,info:{width:w,height:h}}=await sharp(src).ensureAlpha().raw().toBuffer({resolveWithObject:true}),row=y=>{let l=w,r=-1,n=0;for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>128){l=Math.min(l,x);r=x;n++}return {l,r,n}};
  let top=0;while(row(top).n<4)top++;let sole=h-1;while(row(sole).n<20)sole--;sole++;
  const y=Math.round(top+(sole-top)*61/300),{l,r}=row(y),left=Math.round(512-(l+r)/2),up=1476-sole,P=700;
  const big=await sharp(d,{raw:{width:w,height:h,channels:4}}).extend({top:P,bottom:P,left:P,right:P,background:{r:0,g:0,b:0,alpha:0}}).png().toBuffer();
  await sharp(big).extract({left:P-left,top:P-up,width:1024,height:1536}).png().toFile(out)};
if(require.main===module)module.exports(process.argv[2],process.argv[3]);
