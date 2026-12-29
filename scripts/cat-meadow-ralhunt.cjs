// 랄 쥐돌이 사냥 좌우 확정 화면을 시험용 초원에 잇는다(t7h). 같은 그림으로 공룡에도 오르내린다. 확정 화면은 읽기만 한다
// 다른 아이와 다른 점: 6초이고 눈을 감은 채 일어서서 끝난다. 눈꺼풀 그림이 따로 있고, 왼쪽은 웅크림 꼬리 그림이 한 장 더 있다
const fs=require('fs'),path=require('path'),crypto=require('crypto'),zlib=require('zlib'),root=process.env.NYANG||path.join(__dirname,'..'),P=root+'/',sharp=require(P+'node_modules/sharp'),{image,faceOf}=require(P+'scripts/cat-meadow-hunt.cjs'),Q=.7;
const id=b=>crypto.createHash('md5').update(b).digest('hex').slice(0,10);
const SRC={R:P+'output/네아이-랄-쥐돌이-사냥-오른쪽.html',L:process.env.RAL_LEFT||P+'output/네아이-랄-쥐돌이-사냥-왼쪽.html'};
async function build(out,side='R'){const body=side==='L'?8:7;   // 왼쪽은 웅크림 꼬리 그림이 한 장 더 있다
  fs.mkdirSync(out,{recursive:true});const put=(n,b)=>{fs.writeFileSync(path.join(out,n),b);return n};
  const html=fs.readFileSync(SRC[side],'utf8'),files={},jobs=[];let t=html.slice(html.indexOf('<script>')+8,html.lastIndexOf('</script>'));
  const all=(a,b,n=1)=>{const k=t.split(a).length-1;if(k!==n)throw Error(k+'곳: '+a.slice(0,90));t=t.replaceAll(a,()=>b)};
  const cut=(a,b,c)=>{const i=t.indexOf(a),j=t.indexOf(b,i);if(i<0||j<0)throw Error('없음: '+a);t=t.slice(0,i)+c+t.slice(j)};
  t=t.replace(/MOUSE="data:image[^"]+"/,'MOUSE=""');
  t=t.replace(/"data:image\/\w+;base64,([^"]+)"/g,(_,d)=>`"@@${jobs.push(Buffer.from(d,'base64'))-1}@@"`);
  if(jobs.length!==body+9)throw Error('그림 수 '+jobs.length);   // 몸 7, 도약 5, 눈 조각 4
  const face=await faceOf(jobs[6]);
  (await Promise.all(jobs.map(async(b,i)=>{if(i<body+5)return [id(b),await image(b)];const m=await sharp(b).metadata();return [id(b),{file:await sharp(b).webp({lossless:true,exact:true}).toBuffer(),size:[m.width,m.height],box:[0,0,1,1],eye:1}]}))).forEach(([k,{file,...f}],i)=>{files[k]={url:put('hunt-'+k+'.webp',file),...f};t=t.replace(`@@${i}@@`,k)});
  t=t.replace(/"(uv|tp|ts)":"([A-Za-z0-9+/=]{400,})"/g,(_,w,d)=>{const b=Buffer.from(d,'base64'),k=id(b),v=new Int16Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length)),N=v.length,o=Int16Array.from(v,(x,i)=>x-(i<2?0:v[i-2])),ob=Buffer.from(o.buffer),lo=Buffer.alloc(N*2);
    for(let i=0;i<N;i++){lo[i]=ob[i*2];lo[N+i]=ob[i*2+1]}files[k]={url:put('hunt-'+k+'.bin',zlib.gzipSync(lo,{level:9})),bin:1};return `"${w}":"${k}"`});
  all('b64=s=>Float32Array.from(new Int16Array(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer),x=>x/8)','b64=s=>grid[s]');
  all('const cl=x=>',`const grid={};await Promise.all([D.uv,D.tp,D.ts,...D2.seg.flatMap(s=>[s.uv,s.tp])].map(async k=>{const b=new Uint8Array(await new Response(new Blob([bytes(k)]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()),N=b.length/2,v=new Int16Array(N);for(let i=0;i<N;i++)v[i]=(b[i]|b[N+i]<<8)+(i<2?0:v[i-2]);grid[k]=Float32Array.from(v,x=>x/8)}));\nconst cl=x=>`);
  all('CW=2400,CH=1180,SC=.69,VX=130,VY=130','CW=2400,CH=1800,SC=1,VX=130,VY=130');all('1.-r.y/1180.*2.','1.-r.y/1800.*2.');
  all("const view=$('view'),pen=view.getContext('2d'),cv=document.createElement('canvas');view.width=CW;view.height=CH;","const cv=$('gl');");
  all("gl.uniform3f(U('V'),VX+dx,VY+dy,SC)","gl.uniform3f(U('V'),VX,VY,SC)");all("gl.uniform3f(U('V'),VX+D2.sx+dx,VY+D2.sy+dy,SC)","gl.uniform3f(U('V'),VX+D2.sx,VY+D2.sy,SC)");
  cut('const shadow=(','(async()=>{mouse=','const show=t=>{lids(blink(t));t<PUSH||t>=RISE?low(t):leap(t)};\n');
  all('mouse=new Image;mouse.src=MOUSE;await mouse.decode();','');all('g.drawImage(m,0,0);e[z]','g.drawImage(m.raw,0,0);e[z]');
  cut('  window.shot=h=>','\n',`  window.shot=h=>show(h.t);const F=${JSON.stringify(face)},spot=t=>{let o,a=0,pv=[0,0];
   if(t<PUSH||t>=RISE){const y=pose(t)*(D.kt-1),j=Math.min(D.kt-2,Math.floor(y)),f=y-j;o=[0,1].map(c=>D.oa[c]+D.hd[j][c]*(1-f)+D.hd[j+1][c]*f+[D2.sx,D2.sy][c])}
   else{const g=t<AIR?0:t<LAND?1:t<GATHER?3:t<HOP?4:t<AIR2?5:t<LAND2?1:2,s=D2.seg[g],K=[k0,t=>ss(0,1,t<LAND?(t-DOWN+.04)/(LAND-DOWN+.04):(t-DOWN2+.04)/(LAND2-DOWN2+.04)),t=>ss(LAND2,PRESS,t),t=>ss(LAND,TAP,t),t=>ss(GATHER,HOP,t),k5][g](t),z=K*s.n,i=Math.min(s.n-1,Math.floor(z)),h=[0,1,2].map(c=>s.hd[i][c]*(1-z+i)+s.hd[i+1][c]*(z-i));o=h;a=h[2];pv=D2.pv.map(v=>v*D.ka)}
   const P=[[F[0],F[1]],[F[2],F[1]],[F[0],F[3]],[F[2],F[3]]].map(p=>{const [x,y]=p.map((v,c)=>v*D.ka-pv[c]);return [Math.cos(a)*x-Math.sin(a)*y+pv[0]+o[0]+VX,Math.sin(a)*x+Math.cos(a)*y+pv[1]+o[1]+VY]}),X=P.map(p=>p[0]),Y=P.map(p=>p[1]);return [Math.min(...X),Math.min(...Y),Math.max(...X),Math.max(...Y)]};
  window.probe=t=>({move:move(t),up:t>TOFF&&t<LAND?Math.sin(Math.PI*(t-TOFF)/(LAND-TOFF)):t>TOFF2&&t<LAND2?.7*Math.sin(Math.PI*(t-TOFF2)/(LAND2-TOFF2)):0,toy:toy(t),press:10*ss(LAND2-.01,PRESS,t)*(1-ss(RISE,RISE+.12,t)),face:spot(t)});document.title='ready'})();`);
  if(/atob\(|pen\./.test(t))throw Error('남은 것 '+t.match(/.{40}(atob\(|pen\.).{40}/)?.[0]);
  put('hunt'+side+'.js',`// ${path.basename(SRC[side])}에서 옮김. 손으로 고치지 않는다\nexport default {files:${JSON.stringify(files)},scale:${Q},top:false,mirror:${JSON.stringify(side==='L'?'all':'')},async run({document,window,location,Image,requestAnimationFrame,bytes}){${t}\n}};\n`);
  let mem=1680*1260*4;for(const f of Object.values(files))if(!f.bin){const m=await sharp(path.join(out,f.url)).metadata();mem+=m.width*m.height*4}
  return `얼굴 ${face} · 받는 양 ${(Object.values(files).reduce((n,f)=>n+fs.statSync(path.join(out,f.url)).size,0)/1e6).toFixed(2)}MB · 그래픽 메모리 ${(mem/1e6).toFixed(0)}MB`;
}
// back: 확정 화면의 쥐돌이는 랄의 발선보다 41px 뒤(위)에 있다. 그만큼 멀리 놓아야 치켜든 앞발이 닿는다. 기본 카메라의 기울기(.456)로 바꾼 초원 길이다
// 배율 k·기준점 body·발선 foot은 45° 서기와 겹쳐 쟀다. toy·run·roll은 확정 화면의 값이다. 끝이 서기라 그 자리에 서므로 rest는 0
const MICE={rR:{dir:1,k:0.0014006,body:1267.4,foot:1591.7,toy:2628.06,from:0,run:1160,roll:560,rest:0,caught:3.22,time:6,back:.125,box:[734,1801]},rL:{dir:-1,k:0.0014005,body:1229.0,foot:1592.6,toy:2649.8,from:0,run:1160,roll:560,rest:0,caught:3.22,time:6,back:.128,box:[696,1762]}};
// 앞발이 닿는 점[그림 시각, 가로, 세로]. 두 방향을 도약 그림에서 쟀다
const FORE='{R:[[1.7,0.157,0.002],[1.71,0.179,0.002],[1.72,0.202,0.006],[1.73,0.267,0.022],[1.74,0.338,0.048],[1.75,0.406,0.076],[1.76,0.446,0.102],[1.77,0.522,0.136],[1.78,0.614,0.176],[1.785,0.671,0.196],[1.79,0.716,0.216],[1.795,0.772,0.233],[1.8,0.81,0.251],[1.81,0.904,0.285],[1.82,1.002,0.319],[1.84,1.181,0.375],[1.86,1.34,0.41]],L:[[1.7,0.257,0],[1.71,0.271,0],[1.72,0.296,0.003],[1.73,0.34,0.017],[1.74,0.39,0.038],[1.75,0.457,0.066],[1.76,0.529,0.099],[1.77,0.616,0.136],[1.78,0.705,0.175],[1.785,0.75,0.193],[1.79,0.798,0.214],[1.795,0.846,0.231],[1.8,0.892,0.248],[1.81,0.98,0.283],[1.82,1.07,0.317],[1.84,1.231,0.368],[1.86,1.233,0.378]]}';
function patch(f,t){const one=(a,b)=>{if(t.split(a).length!==2)throw Error('랄 도약 '+f+' '+(t.split(a).length-1)+'곳: '+a);t=t.replace(a,()=>b)};
  if(f==='meadow/ral/huntR.js'){   // 오르고 내릴 때만 씰룩임과 커지는 동공을 뺀다. 사냥은 calm이 없어 그대로다
    one("wig=(t,lag)=>{","wig=(t,lag)=>{if(window.calm)return 0;");one("pupil=t=>t<LAND","pupil=t=>window.calm?0:t<LAND");
    one("document.title='ready'","{const draw=window.shot;window.shot=h=>{window.calm=!!h.calm;window.ts=h.calm?h.ts:null;draw(h)}}document.title='ready'");
    // 오르내릴 때만(ts=도약 시작 뒤의 시간) 꼬리의 각도를 새로 잡는다. 굵기·길이·뿌리 자리는 원래 띠의 값이다. 서기(끝이 앞으로 말림)와 도약(끝이 뒤로 말림)을 통째로 섞으면 가운데서 막대가 되므로, 뿌리는 도약 각도까지 가고 끝은 조금만 따라가 늘 굽어 있다. 뿌리에서 끝으로 갈수록 .1초까지 늦다
    one("const low=t=>{const k=pose(t)",`const curl=(()=>{const n=D.nt,M=n*4,A0=grid[D2.seg[0].tp],S0=A0.subarray(0,M),S1=A0.subarray(M*D2.seg[0].n,M*(D2.seg[0].n+1)),out=new Float32Array(M),B=gl.createBuffer();
 const mid=S=>{const c=[];for(let i=0;i<n;i++)c.push([(S[i*4]+S[i*4+2])/2,(S[i*4+1]+S[i*4+3])/2]);return c},ang=c=>{const a=[];for(let i=0;i<n-1;i++){let v=Math.atan2(c[i+1][1]-c[i][1],c[i+1][0]-c[i][0]);if(i)while(v-a[i-1]>Math.PI)v-=2*Math.PI;if(i)while(v-a[i-1]<-Math.PI)v+=2*Math.PI;a.push(v)}return a};
 const aH=ang(mid(S0)),aL=ang(mid(S1));return (A,i,f,s,leap)=>{const S=new Float32Array(M);for(let v=0;v<M;v++)S[v]=A[i*M+v]*(1-f)+A[(i+1)*M+v]*f;const c=mid(S),own=leap?aH:ang(c),p=[c[0]],a=[];
  for(let j=0;j<n-1;j++){const u=j/(n-2),w=ss(0,1,(s-.46-.1*u)/.34)*(1-ss(0,1,(s-.92-.1*u)/.42))*(1-.74*ss(.12,.85,u));a.push(own[j]+(aL[j]-aH[j])*w);const l=Math.hypot(c[j+1][0]-c[j][0],c[j+1][1]-c[j][1]);p.push([p[j][0]+Math.cos(a[j])*l,p[j][1]+Math.sin(a[j])*l])}
  for(let j=0;j<n;j++){const b=j?j<n-1?(a[j-1]+a[j])/2:a[n-2]:a[0],o=j?j<n-1?Math.atan2(c[j+1][1]-c[j-1][1],c[j+1][0]-c[j-1][0]):Math.atan2(c[j][1]-c[j-1][1],c[j][0]-c[j-1][0]):Math.atan2(c[1][1]-c[0][1],c[1][0]-c[0][0]),hx=S[j*4]-c[j][0],hy=S[j*4+1]-c[j][1],C=Math.cos(b-o),N=Math.sin(b-o),x=C*hx-N*hy,y=N*hx+C*hy;out.set([p[j][0]+x,p[j][1]+y,p[j][0]-x,p[j][1]-y],j*4)}
  gl.bindBuffer(gl.ARRAY_BUFFER,B);gl.bufferData(gl.ARRAY_BUFFER,out,gl.DYNAMIC_DRAW);at('p',B,0);at('q',B,0)}})(),curls=()=>window.ts!=null&&window.ts>.46&&window.ts<1.44;\nconst low=t=>{const k=pose(t)`);
    one("at('p',tp,j*o);at('q',tp,(j+1)*o);","if(curls())curl(grid[D.tp],j,y-j,window.ts,0);else{at('p',tp,j*o);at('q',tp,(j+1)*o)}");
    one("at('p',SB[g].tp,i*o);at('q',SB[g].tp,(i+1)*o);","if(curls()&&g===0)curl(grid[D2.seg[0].tp],i,f,window.ts,1);else{at('p',SB[g].tp,i*o);at('q',SB[g].tp,(i+1)*o)}")}
  if(f==='meadow/ral/huntL.js'){
    one("wig=(t,lag)=>{","wig=(t,lag)=>{if(window.calm)return 0;");one("pupil=t=>t<LAND","pupil=t=>window.calm?0:t<LAND");
    one("document.title='ready'","{const draw=window.shot;window.shot=h=>{window.calm=!!h.calm;window.ts=h.calm?h.ts:null;draw(h)}}document.title='ready'");
    // 오르내릴 때만(ts=도약 시작 뒤의 시간): 뿌리는 웅크린 몸을 따르고 끝은 서기 모양을 지켜 늘 굽어 있다. 굽는 자리를 길이의 .1~.75로 넓혀 꺾이지 않는다
    one("tw=(s,t)=>{const q=sp(s);","tw=(s,t)=>{if(window.ts!=null){const c=window.ts;return ss(.02+.05*s,.20+.05*s,c)*(1-ss(.51+.1*s,.80+.1*s,c))*(1-ss(.1,.75,s))}const q=sp(s);");
    // 일어서며 늘어난 엉덩이의 폭을 꼬리 쪽 30칸에 걸쳐 부드럽게 줄인다(10칸 안에서 줄이면 아래 가장자리가 V자로 꺾인다)
    one("for(let i=NS+1;i<NS+10;i++){const f=1-(i-NS)/10;","const run=window.ts!=null?30:10;for(let i=NS+1;i<NS+run;i++){const f=run>10?1-ss(0,run,i-NS):1-(i-NS)/10;");
    // 착지에서 잠깐 더 낮출 때는 웅크림 그림으로 넘기지 않는다
    one("crouched=t=>t<PUSH&&","landed=()=>window.ts!=null&&window.ts>1,crouched=t=>!landed()&&t<PUSH&&");
    one("ss(.52,.615,k))}else","landed()?0:ss(.52,.615,k))}else");
    one("gl.uniform1f(U('kk'),k)","gl.uniform1f(U('kk'),landed()?Math.min(k,.62):k)")}
  if(f==='meadow/gon-code.js'){
    one("const hunters={gon:",`Object.assign(mice,${JSON.stringify(MICE)});\nconst hunters={gon:`);
    one("jam:['jR','jL']}","jam:['jR','jL'],ral:['rR','rL']}");one("leapers=new Set(['gon','ses','jam'])","leapers=new Set(['gon','ses','jam','ral'])");
    one("({ses:'s',jam:'j'}[id]??'m')","({ses:'s',jam:'j',ral:'r'}[id]??'m')");one("{ses:.493,jam:.517}","{ses:.493,jam:.517,ral:.466}");
    one("time:mouseTime,body:","time:n.time??mouseTime,body:");one("return {dir:n.dir,stand,back:0,","return {dir:n.dir,stand,back:n.back??0,");one("s={t:Math.min(a.t,mouseTime-.001)}","s={t:Math.min(a.t,(mice[a.nut].time??mouseTime)-.001)}");   // 랄만 6초
    one("calm:l.calm,tb:l.tb}","calm:l.calm,tb:l.tb,ts:l.ts}")}
  if(f==='nyangdongsan.html'){
    one("calm:true,tb};","calm:true,tb,ts:h.s};");one("const LEAPS={gon:",`const LEAPS={ral:{fore:${FORE},up:.837},gon:`);
    one("nutSpot(a.x0,a.z0,p.dir*(p.stand+p.toy))","nutSpot(a.x0,a.z0,p.dir*(p.stand+p.toy),-p.back)");one("nutSpot(a.x0,a.z0,c.dir*q.x),up","nutSpot(a.x0,a.z0,c.dir*q.x,-nutPath(c.act.nut).back),up");   // 쥐돌이를 back만큼 멀리 둔다. 다른 아이는 0이라 그대로다
    // 선 채로 끝나므로 엎드리지 않고 바로 앉는다. 눈을 감은 동안(.1초) 앉아야 두 번 깜빡이지 않는다
    one("  if(previous==='act'&&c.frame===57&&c.state","  if(previous==='act'&&c.frame===54&&c.art.id==='ral'&&c.state==='idle'&&c.code){c.transition=[[c.view===104?105:109,.1]];return}\n  if(previous==='act'&&c.frame===57&&c.state");
    one("({곤지:'gon',쎄쎄:'ses',잼잼:'jam'})[who]","({곤지:'gon',쎄쎄:'ses',잼잼:'jam',랄:'ral'})[who]")}
  return t}
// 그림은 켤 때마다 확정 화면에서 만든다. output에 따로 두지 않는다. 움직임 고침은 서버가 내보낼 때 patch에서 한 번만 넣는다
// 이름 앞의 hunt-: 스크래쳐·땅콩도 같은 원화를 쓰는데 줄인 결과가 조금 달라, 이름이 같으면 서로 덮어쓴다
async function lay(pub){for(const s of ['R','L'])await build(path.join(pub,'meadow/ral'),s)}
module.exports={build,patch,lay};
