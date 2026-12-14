function preload(url){
 const im=new Image();im.src=url;return im
}
const plates=paintData.map(set=>set.map(c=>c&&({w:c.w,h:c.h,image:preload(c.src)})))
const foliage=Object.fromEntries(Object.entries(props).map(([k,v])=>[k,preload(v)]))
const loaded=Promise.all(plates.flat().filter(Boolean).map(s=>s.image).concat(Object.values(foliage)).map(im=>im.decode()))
function paintCat(canvas,i,key,t){
 const ctx=canvas.getContext('2d')
 const pose=motion(i,key,t),{frame,x,y,tilt,fx}=pose
 const {image,w,h}=plates[i][frame],phase=2*Math.PI*t
 ctx.setTransform(2,0,0,2,360,348);ctx.clearRect(-180,-174,360,198)
 const ellipse=(x,y,a,b,fill)=>{
  ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,2*Math.PI);ctx.fillStyle=fill;ctx.fill()
 }
 if(fx==='sand'){
  ctx.save();ctx.translate(-118,0)
  ellipse(0,-3,27,5,'#ddcba1');ellipse(-3,-6,16,7,'#eadbb8')
  for(let n=0;n<38;n++)ellipse(19*Math.sin(n*7),-2-7*Math.abs(Math.sin(n*2)),.9,.65,n%3?'#f8efcd':'#c2a981')
  ctx.restore()
 }
 ctx.save()
 ctx.translate(x,0);ctx.scale(w*.62,8)
 let shade=ctx.createRadialGradient(0,0,0,0,0,1);shade.addColorStop(0,'#51321e52');shade.addColorStop(.55,'#713f222b');shade.addColorStop(1,'#84633b00')
 ctx.globalAlpha=1+y/95;ellipse(0,0,1,1,shade);ctx.restore()
 ctx.save();ctx.translate(x,y);ctx.rotate(tilt*Math.PI/180)
 if(image.complete&&image.naturalWidth)ctx.drawImage(image,-w/2,-h,w,h)
 ctx.restore()
 const thing=(k,x,y,size)=>{
  const a=foliage[k]
  if(a.complete&&a.naturalWidth)ctx.drawImage(a,x-size/2,y-size/2,size,size*a.naturalHeight/a.naturalWidth)
 }
 if(fx==='butterfly'){
  const z=Math.max(0,Math.min(1,(3.6*t-2.14)*1.8))
  thing('fly',95+27*z+Math.cos(phase*4)*3,-16-7*Math.sin(phase*3)-z*74,23)
 }
 if(fx==='bird')thing('bird',112-56*t,-97-40*Math.sin(phase*.5)+4*Math.sin(phase*6),32)
 if(fx==='purr'){
  ctx.save();ctx.textAlign='center';ctx.font='600 12px "Kyobo Handwriting 2019", "Apple SD Gothic Neo",sans-serif'
  for(let j=0;j<2;j++){
   const k=((key==='pair'?12:2)*t+.5*j)%1
   ctx.globalAlpha=Math.sin(Math.PI*k)*.96;ctx.fillStyle='#fffff6';ctx.shadowColor='#67542ea6';ctx.shadowBlur=5
   ctx.fillText('골골',w*.39+5*Math.sin(k*4),-h*.77-19*k)
  }
  ctx.restore()
 }
 if(fx==='water'){
  const k=(t*9)%1
  ctx.beginPath();ctx.ellipse(w*.284,-h*.219,3+14*k,.65+2*k,0,0,2*Math.PI)
  ctx.strokeStyle='rgba(255,255,255,'+(1-k)+')';ctx.lineWidth=1.15;ctx.stroke()
 }
 const item=pose.prop
 if(item){
  const a=foliage[item.kind]
  if(a.complete&&a.naturalWidth){
   ctx.save();ctx.translate(item.x,item.y)
   ctx.rotate(item.angle)
   ctx.drawImage(a,-item.w/2,-item.h/2,item.w,item.h);ctx.restore()
  }
 }
 canvas.dataset.detail=item?.kind||''
 if(['joy','yum'].includes(fx)){
  for(let j=0;j<3;j++){
   const k=(t*3+j/3)%1
   ctx.save()
   ctx.translate(x+w*.47+(j-1)*6+k*(j+2)*3,y-h*.69-k*17)
   ctx.globalAlpha=Math.sin(Math.PI*k)
   ctx.rotate(.35+j*.31)
   {
    const color=j%2?'#fff4b5':'#fffef6'
    ellipse(0,0,.87,4.8,color);ellipse(0,0,3.2,1.17,color)
   }
   ctx.restore()
  }
 }
 canvas.dataset.cel=String(frame)
}
