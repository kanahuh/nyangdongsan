// 곤지·잼잼·쎄쎄의 확정 화면을 초원에서 쓰는 파일로 바꾼다: node scripts/cat-gon-code.cjs 나올폴더 [gon|jam|ses|ral] [확정 화면 폴더]
// 움직임 코드는 글자 그대로 싣고 그림과 큰 수치만 파일로 떼어 낸다. 확정 화면(output/)은 읽기만 한다.
const fs=require('fs'),path=require('path'),crypto=require('crypto'),sharp=require('sharp'),root=path.join(__dirname,'..');
const POSES={walkR:'걷기',walkL:'왼쪽걷기',walkR45:'오른쪽45걷기',walkL45:'왼쪽45걷기',walkF:'정면걷기',walkB:'뒤걷기',sitF:'정면앉기',sitR:'오른쪽45앉기',sitL:'왼쪽45앉기',
  petLoafR:'쓰다듬기-식빵-오른쪽',petLoafL:'쓰다듬기-식빵-왼쪽',petCurlR:'쓰다듬기-잠-오른쪽',petCurlL:'쓰다듬기-잠-왼쪽',loafR:'오른쪽식빵',loafL:'왼쪽식빵',curlR:'오른쪽자기',curlL:'왼쪽자기',
  churuR:'츄르-오른쪽',churuL:'츄르-왼쪽',washF:'세수-정면',washR:'세수-오른쪽',washL:'세수-왼쪽',stretchR:'기지개-오른쪽',stretchL:'기지개-왼쪽',scratchR:'스크래쳐-오른쪽',scratchL:'스크래쳐-왼쪽',drinkR:'물마시기-고양이컵',drinkL:'왼쪽물마시기-고양이컵',
  chaseR:'땅콩쫓기-오른쪽',chaseL:'땅콩쫓기-왼쪽',kickR:'발차기-오른쪽',kickL:'발차기-왼쪽'};
// 아이마다 확정된 화면만 싣는다. 잼잼은 새 얼굴 화면을 쓰고, 뒷모습은 얼굴이 없어 처음 확정한 화면 그대로다
const BASE=Object.fromEntries(Object.entries(POSES).filter(([k])=>!/^kick/.test(k))),CATS={
  gon:{name:'곤지',poses:POSES},
  jam:{name:'잼잼-새얼굴',poses:{...BASE,petSitF:'쓰다듬기-정면'},file:{walkB:'네아이-잼잼-뒤걷기.html'}},
  ses:{name:'쎄쎄',poses:{...BASE,petSitF:'쓰다듬기-정면'}},
  // 랄은 스크래쳐·물 마시기·땅콩 화면이 아직 확정되지 않았다. 기지개는 이 도구로 옮기면 귀 뒤에 띠가 생겨 따로 옮긴 파일을 쓴다
  ral:{name:'랄',poses:{...Object.fromEntries(Object.entries(BASE).filter(([k])=>!/^(scratch|drink|chase|stretch)/.test(k))),petSitF:'쓰다듬기-정면'}}};
async function build(out,who='gon',from0=path.join(root,'output'),only=Object.keys(CATS[who].poses)){
  const {name:cat,poses,file:own={}}=CATS[who];
  fs.mkdirSync(out,{recursive:true});const made=new Map(),orig=new Map(),put=(name,b)=>{fs.writeFileSync(path.join(out,name),b);return name};
  async function image(b,small,Q){const id=crypto.createHash('md5').update(b).digest('hex').slice(0,10);orig.set(id,b);
    if(!made.has(id))made.set(id,(async()=>{const m=await sharp(b).metadata(),size=[m.width,m.height];
      if(small)return {url:put(id+'.webp',await sharp(b).webp({lossless:true}).toBuffer()),size,box:[0,0,1,1],eye:1};
      const {data,info:{width:w,height:h}}=await sharp(b).ensureAlpha().raw().toBuffer({resolveWithObject:true});let x0=w,y0=h,x1=-1,y1=-1;
      for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(data[(y*w+x)*4+3]){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
      const p=8;x0=Math.floor(x0-p);y0=Math.floor(y0-p);x1=Math.ceil(x1+1+p);y1=Math.ceil(y1+1+p);
      const cw=x1-x0,ch=y1-y0,W=Math.round(cw*Q),H=Math.round(ch*Q),rgb=Buffer.alloc(cw*ch*3),alpha=Buffer.alloc(cw*ch);let edge=[];const seen=new Uint8Array(cw*ch);
      for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){const sx=x+x0,sy=y+y0,i=y*cw+x;if(sx<0||sy<0||sx>=w||sy>=h)continue;const s=(sy*w+sx)*4;alpha[i]=data[s+3];if(data[s+3]>8){seen[i]=1;data.copy(rgb,i*3,s,s+3);edge.push(i)}}
      // 잘린 경계 바깥 12칸까지 옆 색을 잇는다. 색과 투명도를 따로 줄여야 경계가 밝게 튀지 않는다
      for(let n=0;n<12;n++){const next=[];for(const i of edge){const x=i%cw;for(const j of [x?i-1:-1,x<cw-1?i+1:-1,i-cw,i+cw])if(j>=0&&j<seen.length&&!seen[j]){seen[j]=1;rgb.copy(rgb,j*3,i*3,i*3+3);next.push(j)}}edge=next}
      const color=await sharp(rgb,{raw:{width:cw,height:ch,channels:3}}).resize(W,H,{fit:'fill',kernel:'lanczos3'}).raw().toBuffer(),cover=await sharp(alpha,{raw:{width:cw,height:ch,channels:1}}).resize(W,H,{fit:'fill',kernel:'linear'}).extractChannel(0).raw().toBuffer(),out=Buffer.alloc(W*H*4);
      for(let i=0;i<W*H;i++){color.copy(out,i*4,i*3,i*3+3);out[i*4+3]=cover[i]}
      return {url:put(id+'.webp',await sharp(out,{raw:{width:W,height:H,channels:4}}).webp({quality:92,alphaQuality:100}).toBuffer()),size,box:[x0/w,y0/h,cw/w,ch/h]}})());
    return [id,await made.get(id)]}
  for(const [key,name] of Object.entries(poses).filter(([k])=>only.includes(k))){
    // 귀 끝~턱 약 340px로 줄여 싣는다. 앞·뒤 걷기는 조각이 한 줄 단위로 맞닿아 줄이면 틈이 비치므로 원래 크기로 둔다
    const Q=/^walk[FB]$/.test(key)?1:.7;
    const file=own[key]??`네아이-${cat}-${name}.html`,from=path.join(from0,file),html=fs.readFileSync(from,'utf8');
    let t=html.slice(html.indexOf('<script>')+8,html.lastIndexOf('</script>'));const files={},one=(a,b)=>{if(t.split(a).length!==2)throw Error(name+' 한 곳이 아님: '+a);t=t.replace(a,()=>b)};
    // 눈 조각은 화소를 직접 읽으므로 원래 크기로 둔다
    const jobs=[];t=t.replace(/(?:"(open|lid|shut|bare|open2|lid2|eye\d-\w+)":)?"data:image\/\w+;base64,([^"]+)"/g,(_,eye,d)=>{const n=jobs.push([d,!!eye])-1;return (eye?`"${eye}":`:'')+`"@@${n}@@"`});
    t=t.replace(/'data:image\/\w+;base64,([^']+)'/g,(_,d)=>`"@@${jobs.push([d,false])-1}@@"`);
    const ids=await Promise.all(jobs.map(([d,s])=>image(Buffer.from(d,'base64'),s,Q)));ids.forEach(([id,f],i)=>{files[id]=f;t=t.replace(`@@${i}@@`,id)});
    // 몸 원화에서 화소를 바로 읽는 자리(눈 둘레, 잼잼의 턱 밑)는 줄이기 전 원화에서 그만큼만 잘라 따로 싣는다
    const cut=async(id,[left,top,width,height])=>{const [n,f]=await image(await sharp(orig.get(id)).extract({left,top,width,height}).png().toBuffer(),true,Q);files[n]=f;return n};
    if(t.includes('const eyePix=')){
      for(const [all,eyes,id] of [...t.matchAll(/"eyes":(\[\{"box".*?\]),"tex":\["(\w+)"/g)]){let next=eyes;for(const [box,...v] of [...eyes.matchAll(/"box":\[(\d+),(\d+),(\d+),(\d+)\]/g)]){const [a,b,c,d]=v.map(Number);next=next.replace(box,`${box},"bare":"${await cut(id,[a,b,c-a,d-b])}"`)}t=t.replace(all,()=>all.replace(eyes,()=>next))}
      one('eyePix(l.tex[0],w,h,e.box[0],e.box[1])','eyePix(e.bare,w,h)');one('g.drawImage(m,-x,-y)','g.drawImage(m.raw,-x,-y)');
    }
    const chin='g.drawImage(im,1136,1234,w,h,0,0,w,h)';
    if(t.includes(chin)){const id=[...t.matchAll(/"near":"(\w+)"/g)].map(m=>m[1]).find(v=>orig.has(v));one('await image(IMG.near)',`await image("${await cut(id,[1136,1234,26,30])}")`);one(chin,'g.drawImage(im.raw,0,0)');one('1136,1234,gl.RGBA,gl.UNSIGNED_BYTE,o)','1136,1234,w,h,gl.RGBA,gl.UNSIGNED_BYTE,o.data)')}
    // 긴 수치 묶음(Float32·Int16)은 그대로 파일로 둔다
    t=t.replace(/"([A-Za-z0-9+/=]{4000,})"/g,(_,d)=>{const b=Buffer.from(d,'base64'),id=crypto.createHash('md5').update(b).digest('hex').slice(0,10);files[id]={url:put(id+'.bin',b),bin:1};return `"${id}"`});
    t=t.replace(/Uint8Array\.from\(atob\(([\w.]+)\),c=>c\.charCodeAt\(0\)\)/g,'bytes($1)').replace(/g\.drawImage\(i,0,0\)/g,'g.drawImage(i.raw,0,0)')
      .replace(/drawImage\(await image\(([\w.[\]]+)\),0,0\)/g,'drawImage((await image($1)).raw,0,0)').replace(/gl_FragCoord\.([xy])/g,`(gl_FragCoord.$1/${Q})`);   // 줄여 그린 만큼 화면 좌표를 되돌린다
    // 쎄쎄 기지개: 잘라 둔 그림의 자리를 셈하려면 그림마다 바로 읽어야 한다
    if(who==='ses'&&key.startsWith('stretch')){one('vec4 g(sampler2D s,vec2 c){vec2 q=step(vec2(0),c)*step(c,vec2(1));return texture2D(s,c)*q.x*q.y;}','float inside(vec2 c){vec2 q=step(vec2(0),c)*step(c,vec2(1));return q.x*q.y;}');one('g(B,v)','texture2D(B,v)*inside(v)');one('g(A,u)','texture2D(A,u)*inside(u)')}
    t=t.replace(/x\.drawImage\(await load\(s\),0,0\)/g,'x.drawImage((await load(s)).raw,0,0)');
    if(/atob\(/.test(t))throw Error(name+' 남은 atob');
    const top=/^(churu|wash|drink)/.test(key);
    // 확정 화면이 스타일로 뒤집어 보이는 층: 'all'은 화면 전체, 'top'은 위에 얹는 층(봉지·혀·앞발)만
    const mirror=/#stage canvas\{transform:scaleX\(-1\)\}/.test(html)?'all':/#top\{[^}]*transform:scaleX\(-1\)/.test(html)?'top':'';
    if(key.startsWith('churu'))one('if(f===shown)return;','');
    if(/^scratch/.test(key)){if(who==='gon')one("const mc=document.createElement('canvas')","const mc=document.createElement('layer')");else one("$('cv')","$('gl')");one("gc=document.createElement('canvas')","gc=document.createElement('layer')")}
    if(key.startsWith('scratch')){t=t.replace(/pen\.drawImage\(board,/g,'pen.drawImage({skip:1},')}   // 판은 초원에 놓인 것을 쓴다
    // 쫓기: 걷기와 치기를 저마다 다른 판에 그려 겹친다
    if(key.startsWith('chase')){one('?document.createElement("canvas"):','?document.createElement(id=="gl"?"layer":"mute"):');one("gc=document.createElement('canvas')","gc=document.createElement('layer')");if(who==='gon')one("mc=document.createElement('canvas')","mc=document.createElement('layer')")}
    // 발차기: 몸을 판 한 장에 그린 뒤 격자로 휜다. 그 판을 복사하지 않고 바로 입히고(판은 위아래가 뒤집혀 있다), 눈은 걷기처럼 몸 그림의 그 자리에 얹는다
    if(key.startsWith('kick')){
      one("gc=document.createElement('canvas')","gc=document.createElement('layer')");one("work=document.createElement('canvas')","work=document.createElement('layer')");
      one("const TEX={}","const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(UV.map((v,i)=>i%2?1-v:v)),gl.STATIC_DRAW);const TEX={}");
      one("const first=!TEX[k];tex(k);if(src)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);else if(first){const c=document.createElement('canvas');c.width=W;c.height=H;c.getContext('2d').drawImage(IM[k],D.boxes[k][0],D.boxes[k][1]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c)}",
        "const first=!src&&!TEX[k];if(src)gl.bindTexture(gl.TEXTURE_2D,src.room.t);else tex(k);gl.bindBuffer(gl.ARRAY_BUFFER,src?buf:bu);gl.vertexAttribPointer(au,2,gl.FLOAT,false,0,0);if(first){const i=IM[k],b=D.boxes[k],[w,h]=i.size;gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,{raw:i.raw,width:W,height:H,box:[(b[0]+i.box[0]*w)/W,(b[1]+i.box[1]*h)/H,i.box[2]*w/W,i.box[3]*h/H]})}");
      one("e.g.putImageData(e.out,0,0);lids[i]=b}mk.drawImage(e.c,E.box[0],E.box[1])","lids[i]=b;gl.bindTexture(gl.TEXTURE_2D,IM.base.tex);gl.texSubImage2D(gl.TEXTURE_2D,0,E.box[0]-D.boxes.base[0],E.box[1]-D.boxes.base[1],E.box[2]-E.box[0],E.box[3]-E.box[1],gl.RGBA,gl.UNSIGNED_BYTE,e.out.data)}");
      one("mk.clearRect(0,0,W,H);part('base');eyes(Math.round(wink(t)*200)/200);","eyes(Math.round(wink(t)*200)/200);mk.clearRect(0,0,W,H);part('base');");
      one("g.drawImage(IM[n],0,0)","g.drawImage(IM[n].raw,0,0)");
      one("g.drawImage(IM.toy,-TOY[0][0],-TOY[0][1])}","const q=IM.toy,[w,h]=q.size;g.drawImage(q.raw,q.box[0]*w-TOY[0][0],q.box[1]*h-TOY[0][1],q.box[2]*w,q.box[3]*h)}\n  {const i=IM.base;i.tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,i.tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i);for(const [a,b] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,b)}");
      one("mk.drawImage(toyArt,-300,-200)","mk.drawImage(toyPic,-300,-200)");one("const toyArt=document.createElement('canvas'),","const toyArt=document.createElement('canvas'),toyPic={raw:toyArt,width:600,height:400,box:[0,0,1,1]},");
    }
    fs.writeFileSync(path.join(out,key+'.js'),`// ${file}에서 옮김(scripts/cat-gon-code.cjs). 손으로 고치지 않는다\nexport default {files:${JSON.stringify(files)},scale:${Q},top:${top},mirror:${JSON.stringify(mirror)},run({document,window,location,Image,requestAnimationFrame,bytes}){${t}\n}};\n`);
  }
  return out;
}
module.exports={build,POSES,CATS};
if(require.main===module)build(process.argv[2],process.argv[3],process.argv[4]).then(o=>{let n=0;for(const f of fs.readdirSync(o))n+=fs.statSync(path.join(o,f)).size;console.log(fs.readdirSync(o).length+'개 파일',(n/1e6).toFixed(1)+'MB')});
