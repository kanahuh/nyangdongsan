import sharp from 'sharp';
const {sheets}=await import(process.cwd()+'/public/meadow/frames.js');
const out=process.argv[2], cat=process.argv[3], only=process.argv[4]?.split(',');
const tiles=[];
for(const [name,s] of Object.entries(sheets)){ if(!name.startsWith(cat))continue;
 for(const [id,[x,y,w,h]] of Object.entries(s.frames)){ if(only&&!only.includes(id))continue;
  const buf=await sharp('public/meadow/'+name+'.webp').extract({left:x,top:y,width:w,height:h}).resize({width:230,height:230,fit:'contain',background:'#e6f0dc',withoutEnlargement:true}).flatten({background:'#e6f0dc'}).png().toBuffer();
  tiles.push({id,buf});}}
tiles.sort((a,b)=>a.id-b.id);
const cols=8, W=240, H=260; const comps=[];
tiles.forEach((t,i)=>{const X=(i%cols)*W,Y=Math.floor(i/cols)*H;comps.push({input:t.buf,left:X+5,top:Y+28});comps.push({input:Buffer.from(`<svg width="200" height="26"><text x="4" y="21" font-size="22" font-family="Arial">${t.id}</text></svg>`),left:X+5,top:Y});});
await sharp({create:{width:cols*W,height:Math.ceil(tiles.length/cols)*H,channels:3,background:'#fff'}}).composite(comps).png().toFile(out);
