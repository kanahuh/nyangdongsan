// 쎄쎄 쥐돌이 사냥 확정 화면 둘 → 초원 장치(cat-code.js)가 읽는 파일: node scripts/cat-meadow-hunt.cjs 나올폴더
// 움직임 계산은 글자 그대로 두고 그림과 수치만 파일로 떼어 낸다. 나아간 거리와 쥐돌이는 초원이 움직이므로 고양이만 제자리에 그린다. 확정 화면은 읽기만 한다
// 왼쪽 확정 화면은 원화를 뒤집어 계산하고 보여 줄 때 되돌린다. 초원에서도 그대로 mirror:'all'로 한 번만 되돌린다
const fs=require('fs'),path=require('path'),crypto=require('crypto'),zlib=require('zlib'),sharp=require('sharp'),root=path.join(__dirname,'..'),Q=.7;
const id=b=>crypto.createHash('md5').update(b).digest('hex').slice(0,10);
// 털이 있는 곳만 잘라 줄인다. 잘린 경계 바깥 12칸까지 옆 색을 잇고, 색과 투명도를 따로 줄여야 경계가 밝게 튀지 않는다(cat-gon-code.cjs와 같다)
async function image(b){
  const {data,info:{width:w,height:h}}=await sharp(b).ensureAlpha().raw().toBuffer({resolveWithObject:true});let x0=w,y0=h,x1=-1,y1=-1;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(data[(y*w+x)*4+3]){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  x0-=8;y0-=8;x1+=9;y1+=9;const cw=x1-x0,ch=y1-y0,W=Math.round(cw*Q),H=Math.round(ch*Q),rgb=Buffer.alloc(cw*ch*3),alpha=Buffer.alloc(cw*ch),seen=new Uint8Array(cw*ch);let edge=[];
  for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){const sx=x+x0,sy=y+y0,i=y*cw+x;if(sx<0||sy<0||sx>=w||sy>=h)continue;const s=(sy*w+sx)*4;alpha[i]=data[s+3];if(data[s+3]>8){seen[i]=1;data.copy(rgb,i*3,s,s+3);edge.push(i)}}
  for(let n=0;n<12;n++){const next=[];for(const i of edge){const x=i%cw;for(const j of [x?i-1:-1,x<cw-1?i+1:-1,i-cw,i+cw])if(j>=0&&j<seen.length&&!seen[j]){seen[j]=1;rgb.copy(rgb,j*3,i*3,i*3+3);next.push(j)}}edge=next}
  const color=await sharp(rgb,{raw:{width:cw,height:ch,channels:3}}).resize(W,H,{fit:'fill',kernel:'lanczos3'}).raw().toBuffer(),cover=await sharp(alpha,{raw:{width:cw,height:ch,channels:1}}).resize(W,H,{fit:'fill',kernel:'linear'}).extractChannel(0).raw().toBuffer(),o=Buffer.alloc(W*H*4);
  for(let i=0;i<W*H;i++){color.copy(o,i*4,i*3,i*3+3);o[i*4+3]=cover[i]}
  return {file:await sharp(o,{raw:{width:W,height:H,channels:4}}).webp({quality:92,alphaQuality:100}).toBuffer(),size:[w,h],box:[x0/w,y0/h,cw/w,ch/h]};
}
// 머리 그림에서 수염을 뺀 얼굴 테두리[왼쪽,위,오른쪽,아래]. 이름표와 하트가 이 자리를 따라간다
async function faceOf(b){
  const {data,info:{width:w,height:h}}=await sharp(b).ensureAlpha().extractChannel(3).raw().toBuffer({resolveWithObject:true}),cx=new Int32Array(w),cy=new Int32Array(h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(data[y*w+x]>128){cx[x]++;cy[y]++}
  const f=(a,n)=>[a.findIndex(v=>v>n),a.findLastIndex(v=>v>n)],[l,r]=f(cx,40),[t,d]=f(cy,6);return [l,t,r,d];
}
async function build(out){
  fs.mkdirSync(out,{recursive:true});const put=(n,b)=>{fs.writeFileSync(path.join(out,n),b);return n},made=[];
  for(const [key,name] of [['huntL','왼쪽'],['huntR','오른쪽']]){
    const html=fs.readFileSync(path.join(root,`output/네아이-쎄쎄-쥐돌이-사냥-${name}.html`),'utf8'),files={},jobs=[];let t=html.slice(html.indexOf('<script>')+8,html.lastIndexOf('</script>'));
    const all=(a,b,n=1)=>{const k=t.split(a).length-1;if(k!==n)throw Error(name+' '+k+'곳: '+a.slice(0,90));t=t.replaceAll(a,()=>b)};
    const cut=(a,b,c)=>{const i=t.indexOf(a),j=t.indexOf(b,i);if(i<0||j<0)throw Error(name+' 없음: '+a);t=t.slice(0,i)+c+t.slice(j)};
    t=t.replace(/MOUSE="data:image[^"]+"/,'MOUSE=""');   // 쥐돌이는 초원에 놓인 것을 쓴다
    t=t.replace(/"data:image\/\w+;base64,([^"]+)"/g,(_,d)=>`"@@${jobs.push(Buffer.from(d,'base64'))-1}@@"`);
    const face=await faceOf(jobs[6]);   // IMG의 마지막이 머리 그림이다
    (await Promise.all(jobs.map(async b=>[id(b),await image(b)]))).forEach(([k,{file,...f}],i)=>{files[k]={url:put(k+'.webp',file),...f};t=t.replace(`@@${i}@@`,k)});
    // 격자 자리표: 앞 점과의 차이로 바꿔 압축해 싣고 열 때 되돌린다. 값은 그대로다
    t=t.replace(/"(uv|tp|ts)":"([A-Za-z0-9+/=]{400,})"/g,(_,w,d)=>{const b=Buffer.from(d,'base64'),k=id(b),v=new Int16Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length)),N=v.length,o=Int16Array.from(v,(x,i)=>x-(i<2?0:v[i-2])),ob=Buffer.from(o.buffer),lo=Buffer.alloc(N*2);
      for(let i=0;i<N;i++){lo[i]=ob[i*2];lo[N+i]=ob[i*2+1]}files[k]={url:put(k+'.bin',zlib.gzipSync(lo,{level:9})),bin:1};return `"${w}":"${k}"`});
    all('b64=s=>Float32Array.from(new Int16Array(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer),x=>x/8)','b64=s=>grid[s]');
    all('const cl=x=>',`const grid={};await Promise.all([D.uv,D.tp,D.ts,...D2.seg.flatMap(s=>[s.uv,s.tp])].map(async k=>{const b=new Uint8Array(await new Response(new Blob([bytes(k)]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()),N=b.length/2,v=new Int16Array(N);for(let i=0;i<N;i++)v[i]=(b[i]|b[N+i]<<8)+(i<2?0:v[i-2]);grid[k]=Float32Array.from(v,x=>x/8)}));\nconst cl=x=>`);
    // 고양이를 제자리에 둔 판 한 장
    all('CW=2400,CH=1180,SC=.69,VX=130,VY=130','CW=2400,CH=1800,SC=1,VX=130,VY=130');all('1.-r.y/1180.*2.','1.-r.y/1800.*2.');
    all("const view=$('view'),pen=view.getContext('2d'),cv=document.createElement('canvas');view.width=CW;view.height=CH;","const cv=$('gl');");
    all("gl.uniform3f(U('V'),VX+dx,VY+dy,SC)","gl.uniform3f(U('V'),VX,VY,SC)");
    cut('const shadow=(','(async()=>{mouse=','const show=t=>t<PUSH?low(t):leap(t);\n');
    all('mouse=new Image;mouse.src=MOUSE;await mouse.decode();','');
    // 머리 그림을 놓는 식은 low와 leap의 것과 같다
    cut('  window.shot=h=>','\n',`  window.shot=h=>show(h.t);const F=${JSON.stringify(face)},spot=t=>{let o,a=0,pv=[0,0];
   if(t<PUSH){const y=pose(t)*(D.kt-1),j=Math.min(D.kt-2,Math.floor(y)),f=y-j;o=[0,1].map(c=>D.oa[c]+D.hd[j][c]*(1-f)+D.hd[j+1][c]*f+[D2.sx,D2.sy][c])}
   else{const g=t<AIR?0:t<LAND?1:t<GATHER?3:t<HOP?4:t<AIR2?5:t<LAND2?1:2,s=D2.seg[g],K=[k0,t=>ss(0,1,t<LAND?(t-DOWN+.04)/(LAND-DOWN+.04):(t-DOWN2+.04)/(LAND2-DOWN2+.04)),t=>ss(LAND2,PRESS,t),t=>ss(LAND,TAP,t),t=>ss(GATHER,HOP,t),k5][g](t),z=K*s.n,i=Math.min(s.n-1,Math.floor(z)),h=[0,1,2].map(c=>s.hd[i][c]*(1-z+i)+s.hd[i+1][c]*(z-i));o=h;a=h[2];pv=D2.pv.map(v=>v*D.ka)}
   const P=[[F[0],F[1]],[F[2],F[1]],[F[0],F[3]],[F[2],F[3]]].map(p=>{const [x,y]=p.map((v,c)=>v*D.ka-pv[c]);return [Math.cos(a)*x-Math.sin(a)*y+pv[0]+o[0]+VX,Math.sin(a)*x+Math.cos(a)*y+pv[1]+o[1]+VY]}),X=P.map(p=>p[0]),Y=P.map(p=>p[1]);return [Math.min(...X),Math.min(...Y),Math.max(...X),Math.max(...Y)]};
  window.probe=t=>({move:move(t),up:t>TOFF&&t<LAND?Math.sin(Math.PI*(t-TOFF)/(LAND-TOFF)):t>TOFF2&&t<LAND2?.7*Math.sin(Math.PI*(t-TOFF2)/(LAND2-TOFF2)):0,toy:toy(t),press:10*ss(LAND2-.01,PRESS,t),face:spot(t)});document.title='ready'})();`);
    if(/atob\(|2d'|pen\./.test(t))throw Error(name+' 남은 것 '+t.match(/.{40}(atob\(|2d'|pen\.).{40}/)?.[0]);
    put(key+'.js',`// 네아이-쎄쎄-쥐돌이-사냥-${name}.html에서 옮김(scripts/cat-meadow-hunt.cjs). 손으로 고치지 않는다\nexport default {files:${JSON.stringify(files)},scale:${Q},top:false,mirror:${JSON.stringify(name==='왼쪽'?'all':'')},async run({document,window,location,Image,requestAnimationFrame,bytes}){${t}\n}};\n`);
    const n=e=>Object.values(files).filter(f=>f.url.endsWith(e)).reduce((n,f)=>n+fs.statSync(path.join(out,f.url)).size,0)/1e6;made.push(`${name} 얼굴 ${face} · 그림 ${n('webp').toFixed(2)}MB · 자리표 ${n('bin').toFixed(2)}MB`);
  }
  return made;
}
// 초원 연결: 쥐돌이 자리 이름을 아이마다 나눈다(곤지 mR·mL, 쎄쎄 sR·sL). 배율 k와 기준점 body는 45° 서기와 겹쳐 재고, rest는 곤지와 같은 계산으로 구했다(12-25)
function patch(f,t){const one=(a,b)=>{if(t.split(a).length!==2)throw Error(f+' '+(t.split(a).length-1)+'곳: '+a);t=t.replace(a,()=>b)};
  if(f==='meadow/gon-code.js'){
    one("foot:1604,toy:2712.9,run:1200,roll:500,rest:.523}};",`foot:1604,toy:2712.9,run:1200,roll:500,rest:.523},
  sR:{dir:1,k:.0064/4.585/.94,body:1203,foot:1552,toy:2545.65,from:0,run:1160,roll:560,rest:.132,caught:3.22,box:[700,1705]},sL:{dir:-1,k:.0064/4.713/.918,body:1164.6,foot:1552,toy:2510.9,from:0,run:1160,roll:560,rest:.06,caught:3.22,box:[660,1665]}};
const hunters={gon:['mR','mL'],ses:['sR','sL']};   // 쥐돌이 사냥 화면이 있는 아이. from: 화면이 처음 쥐돌이에 더해 둔 거리`);
    one("export const mouseScale=.474/.88,","export const mouseScale=id=>(id==='ses'?.493:.474)/.88;const ");
    one("export const nutSides=k=>k==='peanut'?['R','L']:['mR','mL'];","export const nutSides=(k,id)=>k==='peanut'?['R','L']:[...hunters[id]??hunters.gon];");
    one("x:(n.toy+p.toy[0]-60-n.body)*n.k","x:(n.toy+p.toy[0]-(n.from??60)-n.body)*n.k");
    one("roll:false,stop:mouseCaught,","roll:false,stop:n.caught??mouseCaught,");
    one("hunts:id==='gon',","hunts:id in hunters,");
    one("box:[490,1530]","box:mouse.box??[490,1530]");
  }
  if(f==='nyangdongsan.html'){
    one("nutSides(self?.k??'peanut')","nutSides(self?.k??'peanut',c?.art.id??lookOf(self?.owner))");
    one("nutSides(g.k)[0]","nutSides(g.k,c?.art.id??lookOf(g.owner))[0]");
    one("chaser(k,null,owner)?mouseScale:1","chaser(k,null,owner)?mouseScale(lookOf(owner)):1");
    one("multiplyScalar(mouseScale)","multiplyScalar(mouseScale(lookOf(g.owner)))");
  }
  return t}
module.exports={image,faceOf,build,patch,lay:pub=>build(path.join(pub,'meadow/ses'))};
if(require.main===module)build(process.argv[2]).then(o=>console.log(o.join('\n')));
