// 잼잼 쥐돌이 사냥 확정 화면 둘(12-28 자리 보정판으로 교체된 것) → 초원 장치가 읽는 파일: node scripts/cat-meadow-jamhunt.cjs 나올폴더
// 쎄쎄와 그림 구조가 달라 따로 둔다. 색 그림 말고도 윤곽까지의 거리(S), 털이 없는 자리의 색(E), 바탕색과 털결(K)을 담은 자료 그림을 쓴다
// 움직임 계산은 글자 그대로 두고 그림과 수치만 떼어 낸다. 나아간 거리와 쥐돌이는 초원이 움직인다. 원본 화면은 읽기만 한다
const fs=require('fs'),path=require('path'),zlib=require('zlib'),crypto=require('crypto'),sharp=require('sharp'),root=path.join(__dirname,'..'),{image,faceOf}=require('./cat-meadow-hunt.cjs'),Q=.7;
const from=path.join(root,'output'),id=b=>crypto.createHash('md5').update(b).digest('hex').slice(0,10);
// 자료 그림: 값이 테두리와 똑같은 바깥만 자르고 줄인다. 자르지 않는 그림(whole)은 네모가 0,0,1,1이다
async function data(b,{whole,q=Q,lossless}={}){
  const {data:d,info:{width:w,height:h,channels:n}}=await sharp(b).raw().toBuffer({resolveWithObject:true});let x0=0,y0=0,x1=w,y1=h;
  if(!whole){x0=w;y0=h;x1=y1=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++){let same=true;for(let c=0;c<n;c++)if(d[(y*w+x)*n+c]!==d[c])same=false;if(!same){x0=Math.min(x0,x);x1=Math.max(x1,x+1);y0=Math.min(y0,y);y1=Math.max(y1,y+1)}}
    x0=Math.max(0,x0-8);y0=Math.max(0,y0-8);x1=Math.min(w,x1+8);y1=Math.min(h,y1+8)}
  const cw=x1-x0,ch=y1-y0;return {file:await sharp(b).extract({left:x0,top:y0,width:cw,height:ch}).resize(Math.round(cw*q),Math.round(ch*q),{fit:'fill',kernel:lossless?'linear':'lanczos3'}).webp(lossless?{lossless:true}:{quality:92}).toBuffer(),size:[w,h],box:[x0/w,y0/h,cw/w,ch/h]};
}
// 그림 번호(IMG 32장 + IMG2 27장)마다의 종류
const kind=i=>i<9||i>=32&&i<38||i===56?'color':i<17||i>=38&&i<44||i===57?'S':i<25||i>=44&&i<50||i===58?'E':i<28||i>=50&&i<56?'K':'tail';
async function build(out){
  fs.mkdirSync(out,{recursive:true});const put=(n,b)=>{fs.writeFileSync(path.join(out,n),b);return n},made=[];
  for(const [key,name] of [['huntL','왼쪽'],['huntR','오른쪽']]){
    const html=fs.readFileSync(path.join(from,`네아이-잼잼-새얼굴-쥐돌이-사냥-${name}.html`),'utf8'),src=html.slice(html.indexOf('<script>')+8,html.lastIndexOf('</script>')),files={},pics=[],grids=[];let t='',i=0;
    // 긴 글자열은 그림이거나 수치다. 앞의 이름(p·t·uv…)을 보고 나눈다
    for(;;){const a=src.indexOf('"',i),z=a<0?-1:src.indexOf('"',a+1);if(z<0){t+=src.slice(i);break}const v=src.slice(a+1,z);t+=src.slice(i,a);
      if(v.startsWith('data:image')){if(/MOUSE=$/.test(t))t+='""';else{const b=Buffer.from(v.slice(v.indexOf(',')+1),'base64');t+=`"@@${pics.push(b)-1}@@"`}}
      else if(z-a>300&&/^[A-Za-z0-9+/=]+$/.test(v.slice(0,300))){const b=Buffer.from(v,'base64'),k=id(b),N=b.length/2,s=new Uint16Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length)),o=Buffer.alloc(N*2);for(let j=0;j<N;j++){const d=s[j]-(j<2?0:s[j-2])&65535;o[j]=d&255;o[N+j]=d>>8}
        if(!files[k]){files[k]={url:put(k+'.bin',zlib.gzipSync(o,{level:9})),bin:1};grids.push(k)}t+=`"${k}"`}
      else t+=src.slice(a,z+1);i=z+1}
    if(pics.length!==59)throw Error('그림 수 '+pics.length);
    const all=(a,b,n=1)=>{const k=t.split(a).length-1;if(k!==n)throw Error(name+' '+k+'곳: '+a.slice(0,90));t=t.replaceAll(a,()=>b)};
    const cut=(a,b,c)=>{const i=t.indexOf(a),j=t.indexOf(b,i);if(i<0||j<0)throw Error(name+' 없음: '+a);t=t.slice(0,i)+c+t.slice(j)};
    const face=await faceOf(pics[8]);   // 머리 그림
    (await Promise.all(pics.map(async(b,i)=>{const k=kind(i);return [id(b),k==='color'?await image(b):await data(b,k==='S'?{lossless:true}:k==='E'?{whole:true,q:i===58?Q/2:Q}:k==='K'?{whole:true}:{whole:true,q:1,lossless:true})]}))).forEach(([k,{file,...f}],i)=>{files[k]={url:put(k+'.webp',file),...f};t=t.replace(`@@${i}@@`,k)});
    all('b64=s=>Float32Array.from(new Int16Array(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer),x=>x/8)','b64=s=>Float32Array.from(new Int16Array(grid[s].buffer),x=>x/8)');
    all('u16=s=>new Uint16Array(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer)','u16=s=>grid[s]');
    all('const cl=x=>',`const grid={};await Promise.all(${JSON.stringify(grids)}.map(async k=>{const b=new Uint8Array(await new Response(new Blob([bytes(k)]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()),N=b.length/2,v=new Uint16Array(N);for(let i=0;i<N;i++)v[i]=(b[i]|b[N+i]<<8)+(i<2?0:v[i-2]);grid[k]=v}));\nconst cl=x=>`);
    // 고양이를 제자리에 둔 판 한 장
    all('CW=2400,CH=1460,SC=.69,VX=250,','CW=2400,CH=2100,SC=1,VX=130,');t=t.replace(/\bVY=[^,;]+/,'VY=130');all('1.-r.y/1460.*2.','1.-r.y/2100.*2.');
    if(name==='왼쪽')all('vec4(1.-r.x/2400.*2.,','vec4(r.x/2400.*2.-1.,');else if(!t.includes('vec4(r.x/2400.*2.-1.,'))throw Error('오른쪽 방향');   // 초원이 mirror로 한 번만 뒤집는다
    t=t.replaceAll('texture2D(k,','texture2D( k,');   // 함수가 받은 그림(K)은 자르지 않았으므로 초원 장치가 자리를 바꾸지 않게 한다
    all("const view=$('view'),pen=view.getContext('2d'),cv=document.createElement('canvas');view.width=CW;view.height=CH;","const cv=$('gl');");
    all("gl.uniform3f(U('V'),VX+dx,VY+dy,SC)","gl.uniform3f(U('V'),VX,VY,SC)");
    cut('const shadow=(','(async()=>{mouse=','const show=t=>t<PUSH?low(t):leap(t);\n');
    all('mouse=new Image;mouse.src=MOUSE;await mouse.decode();','');
    cut('  window.shot=h=>','\n',`  window.shot=h=>show(h.t);const F=${JSON.stringify(face)},spot=t=>{let o,a=0,pv=[0,0];
   if(t<PUSH){const y=pose(t)*(D.kt-1),j=Math.min(D.kt-2,Math.floor(y)),f=y-j;o=[0,1].map(c=>D.oa[c]+D.hd[j][c]*(1-f)+D.hd[j+1][c]*f+[D2.sx,D2.sy][c])}
   else{const g=t<AIR?0:t<LAND?1:t<GATHER?3:t<HOP?4:t<AIR2?5:t<LAND2?1:2,s=D2.seg[g],K=[k0,t=>ss(0,1,t<LAND?(t-DOWN+.04)/(LAND-DOWN+.04):(t-DOWN2+.04)/(LAND2-DOWN2+.04)),t=>ss(LAND2,PRESS,t),t=>ss(LAND,TAP,t),t=>ss(GATHER,HOP,t),k5][g](t),z=K*s.n,i=Math.min(s.n-1,Math.floor(z)),h=[0,1,2].map(c=>s.hd[i][c]*(1-z+i)+s.hd[i+1][c]*(z-i));o=h;a=h[2];pv=D2.pv.map(v=>v*D.ka)}
   const P=[[F[0],F[1]],[F[2],F[1]],[F[0],F[3]],[F[2],F[3]]].map(p=>{const [x,y]=p.map((v,c)=>v*D.ka-pv[c]);return [Math.cos(a)*x-Math.sin(a)*y+pv[0]+o[0]+VX,Math.sin(a)*x+Math.cos(a)*y+pv[1]+o[1]+VY]}),X=P.map(p=>p[0]),Y=P.map(p=>p[1]);return [Math.min(...X),Math.min(...Y),Math.max(...X),Math.max(...Y)]};
  window.probe=t=>({move:move(t),up:t>TOFF&&t<LAND?Math.sin(Math.PI*(t-TOFF)/(LAND-TOFF)):t>TOFF2&&t<LAND2?.7*Math.sin(Math.PI*(t-TOFF2)/(LAND2-TOFF2)):0,toy:toy(t),press:10*ss(LAND2-.01,PRESS,t),face:spot(t)});document.title='ready'})();`);
    if(/atob\(|2d'|pen\./.test(t))throw Error(name+' 남은 것 '+t.match(/.{40}(atob\(|2d'|pen\.).{40}/)?.[0]);
    put(key+'.js',`// 네아이-잼잼-새얼굴-쥐돌이-사냥-${name}.html에서 옮김(scripts/cat-meadow-jamhunt.cjs). 손으로 고치지 않는다\nexport default {files:${JSON.stringify(files)},scale:${Q},top:false,mirror:${JSON.stringify(name==='왼쪽'?'all':'')},async run({document,window,location,Image,requestAnimationFrame,bytes}){${t}\n}};\n`);
    let mem=1680*1470*4;for(const f of Object.values(files))if(!f.bin){const m=await sharp(path.join(out,f.url)).metadata();mem+=m.width*m.height*4}
    const n=e=>Object.values(files).filter(f=>f.url.endsWith(e)).reduce((n,f)=>n+fs.statSync(path.join(out,f.url)).size,0)/1e6;made.push(`${name} 얼굴 ${face} · 그림 ${n('webp').toFixed(2)}MB · 수치 ${n('bin').toFixed(2)}MB · 그래픽 메모리 ${(mem/1e6).toFixed(0)}MB`);
  }
  return made;
}
// 초원 연결. 배율 k·기준점 body·발선 foot은 45° 서기와 겹쳐 재고, rest는 끝난 얼굴이 식빵 얼굴로 이어지게 쟀다(12-28). 캣타워 덧댐보다 나중에 부른다
const PICS=path.join(root,'output/잼잼-사냥-초원그림-1228');
function patch(f,t){const one=(a,b)=>{if(t.split(a).length!==2)throw Error('잼잼 사냥 '+f+' '+(t.split(a).length-1)+'곳: '+a);t=t.replace(a,()=>b)};
  if(f==='meadow/gon-code.js'){
    one("const hunters={gon:['mR','mL'],ses:['sR','sL']};","Object.assign(mice,{jR:{dir:1,k:.0015527,body:1323,foot:1973,toy:2407.77,from:0,run:1160,roll:560,rest:-.063,caught:3.22,tail:1.7,box:[842,1804]},jL:{dir:-1,k:.0015543,body:1329,foot:1970,toy:2442.85,from:0,run:1160,roll:560,rest:-.112,caught:3.22,tail:1.7,box:[848,1810]}});\nconst hunters={gon:['mR','mL'],ses:['sR','sL'],jam:['jR','jL']},leapers=new Set(['gon','ses']);");   // leapers: 사냥 그림으로 캣타워에 뛰어오르는 아이
    one("(id==='ses'?.493:.474)/.88","({ses:.493,jam:.517}[id]??.474)/.88");
    one("time:mouseTime,body:[1.1,1.3],tail:1.18}","time:mouseTime,body:[1.1,1.3],tail:n.tail??1.18}");
    one("c.climbs&&id in hunters","c.climbs&&leapers.has(id)");one("c.leaves&&id in hunters","c.leaves&&leapers.has(id)");one("leapReady:side=>id in hunters&&","leapReady:side=>leapers.has(id)&&");
  }
  if(f==='nyangdongsan.html')one("({곤지:'gon',쎄쎄:'ses'})[who]","({곤지:'gon',쎄쎄:'ses',잼잼:'jam'})[who]");
  return t}
// 캣타워 오르내리기: 곤지·쎄쎄와 같은 도약에 잼잼을 더한다. fore는 도약 그림에서 가까운 앞발이 닿는 점을 시각마다 잰 값이다(12-28)
// 잼잼의 꼬리는 1.6초부터 시간으로 움직인다. 착지해 일어서는 그림은 앞 시각(0.837)으로 돌아가므로, 웅크린 동안 꼬리를 그 모양으로 이어 준다(tb 0→1)
const JAMFORE='{R:[[1.7,0.25,0.005],[1.71,0.255,0.005],[1.72,0.285,0.009],[1.73,0.315,0.019],[1.74,0.374,0.036],[1.75,0.431,0.059],[1.76,0.507,0.091],[1.77,0.586,0.128],[1.78,0.673,0.172],[1.785,0.719,0.197],[1.79,0.768,0.223],[1.795,0.817,0.252],[1.8,0.856,0.278],[1.81,0.94,0.333],[1.82,1.021,0.389],[1.84,1.164,0.49],[1.86,1.225,0.547]],L:[[1.7,0.215,0],[1.71,0.225,0],[1.72,0.25,0.004],[1.73,0.29,0.014],[1.74,0.339,0.031],[1.75,0.401,0.055],[1.76,0.477,0.086],[1.77,0.576,0.128],[1.78,0.659,0.17],[1.785,0.713,0.197],[1.79,0.759,0.221],[1.795,0.803,0.247],[1.8,0.852,0.273],[1.81,0.932,0.323],[1.82,1.024,0.377],[1.84,1.168,0.468],[1.86,1.215,0.514]]}';
function climb(f,t){const one=(a,b)=>{if(t.split(a).length!==2)throw Error('잼잼 도약 '+f+' '+(t.split(a).length-1)+'곳: '+a);t=t.replace(a,()=>b)};
  if(/^meadow\/jam\/hunt[LR]\.js$/.test(f)){
    one("wig=(t,lag)=>{","wig=(t,lag)=>{if(window.calm)return 0;");   // 오르고 내릴 때는 씰룩임과 커지는 동공을 뺀다(docs/04_prd.md#tower-climb)
    one("pupil=t=>t<LAND","pupil=t=>window.calm?0:t<LAND");
    one("document.title='ready'","{const draw=window.shot;window.shot=h=>{window.calm=!!h.calm;window.tb=h.tb||0;draw(h)}}document.title='ready'");
    one("at('p',tlb,j*M);at('q',tlb,(j+1)*M);","if(window.tb>0){const n=M/4,f=y-j,s=pose(.837)*(D.kt-1),i=Math.floor(s),e=s-i;for(let v=0;v<n;v++){const a=tlA[j*n+v]*(1-f)+tlA[(j+1)*n+v]*f,b=tpA[i*n+v]*(1-e)+tpA[(i+1)*n+v]*e;mixA[v]=a+(b-a)*window.tb}gl.bindBuffer(gl.ARRAY_BUFFER,mixB);gl.bufferData(gl.ARRAY_BUFFER,mixA,gl.DYNAMIC_DRAW);at('p',mixB,0);at('q',mixB,0)}else{at('p',tlb,j*M);at('q',tlb,(j+1)*M)}");
    one("const TL=D2.tail,","const tlA=b64(D2.tail.p),tpA=b64(D.tp),mixA=new Float32Array(D.nv*D.nc*2),mixB=buf(mixA);const TL=D2.tail,");
  }
  if(f==='meadow/gon-code.js'){
    one("leapers=new Set(['gon','ses'])","leapers=new Set(['gon','ses','jam'])");
    one("mice[(id==='ses'?'s':'m')+leap.side]","mice[({ses:'s',jam:'j'}[id]??'m')+leap.side]");
    one("calm:l.calm};frame=54","calm:l.calm,tb:l.tb};frame=54");
    one("||id==='ses'&&frame===54&&!!c.hop?.leap","||id!=='gon'&&frame===54&&!!c.hop?.leap");
  }
  if(f==='nyangdongsan.html'){
    one("ses:{fore:SESFORE,up:.837}}","ses:{fore:SESFORE,up:.837},jam:{fore:"+JAMFORE+",up:.837}}");
    one("let s=h.s,p,a=0,sit=0,down=0;","let s=h.s,p,a=0,sit=0,down=0,tb=0;");
    one("const mid=s-S.sink-S.back;","const mid=s-S.sink-S.back;tb=ease((mid+S.sink+S.back)/(S.sink+S.back));");
    one("calm:true};","calm:true,tb};");
    // 도약 그림이 준비되기 전에 내려오면 옛 걸음으로 내려간다(잼잼은 조각이 114개라 특히 늦다). 준비될 때까지 최대 8초 더 앉아 있는다
    one("?(on.tail?'R':'L'):null;c.perched=0;","?(on.tail?'R':'L'):null;if(!c.leaves||c.hop)c.leapWait=null;else if(LEAPS[c.art.id]&&c.t<.6&&c.code?.leapReady&&!c.code.leapReady(c.leaves)&&performance.now()-(c.leapWait??=performance.now())<8000)c.t=.6;c.perched=0;");
  }
  return t}
module.exports={build,patch,climb,lay:pub=>fs.cpSync(PICS,path.join(pub,'meadow/jam'),{recursive:true})};
if(require.main===module)build(process.argv[2]).then(o=>console.log(o.join('\n')));
