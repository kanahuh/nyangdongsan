// 새 아이 기지개: 확인받은 화면(새아이-이름-기지개-오른쪽.html)에서 움직임 계산과 그림을 꺼낸다(12-24 확정 화면, 가나 님이 초원에 연결하기로 함)
// 왼쪽 화면은 오른쪽을 뒤집은 것이라 그림을 따로 싣지 않는다. 서 있는 몸과 시작·끝의 꼬리는 이미 실린 45° 걷기 그림을 쓴다
// 확정 화면의 좌표 = 걷기 원화 좌표를 .91배 하고 위를 110 자른 것(다섯 아이 모두 픽셀로 겹쳐 확인, 12-28)
const fs=require('fs'),path=require('path'),zlib=require('zlib'),sharp=require('sharp'),S=.91,TOP=110;
const at=(name,d)=>path.join(__dirname,`../output/새아이-${name}-기지개-${d}.html`),ready=name=>['오른쪽','왼쪽'].every(d=>fs.existsSync(at(name,d)));
// 장면마다 쓰는 그림: 몸 넷, 먼 앞다리 둘, 꼬리 셋. 확정 화면의 4번째 전신(3)은 화면에서도 쓰지 않아 뺀다
const PICS={b0:0,b1:1,b2:11,b3:12,arm2:9,arm3:10,t1:5,t2:6,t3:7,shut:8};
// 검정은 기지개 원화의 먼 앞다리 윗부분이 45° 서기보다 넓어 바뀌는 순간 튄다. 첫 몸 그림에서 서기 윤곽 밖으로 나온 곳만 지운다(12-28). 꼬리는 따로 그리므로 보지 않는다
async function likeStand(name,data,W,H){
  const img=JSON.parse(fs.readFileSync(path.join(__dirname,`../output/새아이-${name}-오른쪽45.html`),'utf8').match(/IMG=(\{"[^}]*\})/)[1]),up=Math.round(TOP*S),cut=[];let w,h;
  const [near,far]=await Promise.all(['near','far'].map(async k=>{const s=sharp(Buffer.from(img[k].split(',')[1],'base64')).ensureAlpha(),m=await s.metadata();w=Math.round(m.width*S);h=Math.round(m.height*S);return s.resize(w,h,{fit:'fill',kernel:'lanczos3'}).raw().toBuffer()}));
  let n=0;for(let y=0;y<H&&y+up<h;y++)for(let x=600;x<W;x++){const p=(y*W+x)*4+3,q=((y+up)*w+x)*4+3,a=x<w?near[q]+far[q]*(1-near[q]/255):0;if(data[p]>a){if(data[p]-a>90)n++;cut.push(p,Math.round(a))}}
  if(n<200)return;for(let i=0;i<cut.length;i+=2)data[cut[i]]=cut[i+1];console.log(`${name} 기지개 첫 그림: 서기 윤곽 밖 ${n}칸을 지움`);
}
async function build(name,swap,K2,files){
  if(!ready(name))return '';
  const all=fs.readFileSync(at(name,'오른쪽'),'utf8'),left=fs.readFileSync(at(name,'왼쪽'),'utf8'),plain=t=>t.replace(/오른쪽|왼쪽/g,'');
  if(plain(left.replace('#stage{transform:scaleX(-1)}',''))!==plain(all))throw Error(name+' 기지개 왼쪽이 오른쪽을 뒤집은 화면이 아님');
  const cut=(a,b)=>{const i=all.indexOf(a),j=all.indexOf(b,i);if(i<0||j<0||all.indexOf(a,i+1)>=0)throw Error(name+' 기지개 화면의 형식이 다름: '+a);return all.slice(i,j)};
  const swapIn=(t,a,b)=>{if(t.split(a).length!==2)throw Error(name+' 기지개 한 곳이 아님: '+a);return t.replace(a,()=>b)};
  const D=JSON.parse(cut('const D=',',IMG=[').slice(8)),IMG=JSON.parse(cut(',IMG=[',',$=i=>').slice(5)),{W,H,nx,ny,step}=D;
  const calc=[cut('const ss=(a,b,x)','document.documentElement.style'),cut('const NT=D.tail[0].length','const tb=gl.createBuffer()'),cut('for(let i=1;i<4;i++){const w=2*Math.PI','const T=[],bind=')].join('\n');if(/document|gl\./.test(calc))throw Error(name+' 기지개 계산에 화면 코드가 섞임');
  let frag=new Function('D','return '+cut("'precision highp float;varying vec2 v;uniform sampler2D a,c;uniform float w,o,kf;","));gl.linkProgram(pr);"))(D);
  for(const [a,b] of [['precision highp float;','precision highp float;uniform vec4 boxA,boxC;uniform vec3 tint;uniform float fade;'],['texture2D(a,V/S)','texture2D(a,(V-boxA.xy)/boxA.zw,-.6)'],
    ['vec4 z=texture2D(c,v/S);','vec2 y=(v-boxC.xy)/boxC.zw;vec4 z=texture2D(c,clamp(y,0.,1.),-.6);if(y.x<0.||y.y<0.||y.x>1.||y.y>1.)z=g;'],   // 감은 눈 그림은 눈 둘레만 싣는다
    ['gl_FragColor=g*w*q.x*q.y;','g*=q.x*q.y;gl_FragColor=vec4(g.rgb*mix(vec3(1.),tint,.22),g.a)*fade;']])frag=swapIn(frag,a,b);
  // 아비시니안은 두 앞다리 사이의 톱니를 없애려고 몸 그림을 한 번 더 읽는다. 그 자리도 잘라 실은 그림에 맞춘다(12-28)
  frag=frag.split('texture2D(a,P/S)').join('texture2D(a,(P-boxA.xy)/boxA.zw,-.6)');
  if(/texture2D\([ac],[^)]*\/S/.test(frag))throw Error(name+' 기지개: 잘라 실은 그림에 맞추지 못한 자리가 있음');
  const {uv,...rest}=D,R=new Function(`const D=${JSON.stringify(rest)};${calc};return {skin}`)(),layers={},right=[];
  const raw=async i=>sharp(Buffer.from(IMG[i].split(',')[1],'base64')).ensureAlpha().raw().toBuffer({resolveWithObject:true}),K=4.06*S,q=K2/K;
  const bounds=(d,on)=>{let x0=W,y0=H,x1=0,y1=0;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(on(d,(y*W+x)*4)){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}return [x0,y0,x1,y1]};
  for(const [k,i] of Object.entries(PICS)){
    const {data,info}=await raw(i);if(info.width!==W||info.height!==H)throw Error(name+' 기지개 그림 크기가 다름');
    if(k==='b0')await likeStand(name,data,W,H);
    let b=bounds(data,(d,p)=>d[p+3]>2);
    if(k[0]==='t'){right[+k[1]]=b[2];const s=R.skin(+k[1]),xs=s.filter((_,j)=>!(j%2)),ys=s.filter((_,j)=>j%2);b=[Math.max(b[0],Math.min(...xs)),Math.max(b[1],Math.min(...ys)),Math.min(b[2],Math.max(...xs)),Math.min(b[3],Math.max(...ys))]}
    if(k==='shut'){const o=(await raw(1)).data;b=bounds(data,(d,p)=>Math.max(...[0,1,2].map(j=>Math.abs(d[p+j]*d[p+3]-o[p+j]*o[p+3])/255),Math.abs(d[p+3]-o[p+3]))>10)}
    const x0=Math.max(0,Math.floor(b[0]-10)),y0=Math.max(0,Math.floor(b[1]-10)),x1=Math.min(W,Math.ceil(b[2]+11)),y1=Math.min(H,Math.ceil(b[3]+11)),url=`rig/${swap}-stretch-${k}.webp`;
    files[url]=await sharp(data,{raw:{width:W,height:H,channels:4}}).extract({left:x0,top:y0,width:x1-x0,height:y1-y0}).resize(Math.round((x1-x0)*q),Math.round((y1-y0)*q),{fit:'fill',kernel:'lanczos3'}).webp({quality:90,alphaQuality:95}).toBuffer();
    layers[k]={url,box:[x0,y0,x1-x0,y1-y0]};
  }
  for(const [k,i] of [['dd',13],['df',14]]){const url=`rig/${swap}-stretch-${k}.webp`;files[url]=Buffer.from(IMG[i].split(',')[1],'base64');layers[k]={url}}
  // 그물 자리: 그 순간에 보이는 그림의 것만 싣는다. 옆 칸과의 차이로 적어 압축한다
  const src=new Int16Array(new Uint8Array(Buffer.from(uv,'base64')).buffer),n=nx*ny*2,used=[],parts=[];
  for(let g=0;g<4;g++)for(let k=0;k<=step;k++)for(const p of [0,1]){
    const w=D.win[Math.min(2,g)][0]*step,from=Math.max(0,k-1),to=Math.min(step,k+1);if(p?to<=w:from>=w+.01)continue;
    used.push((g*(step+1)+k)*2+p);const o=((g*(step+1)+k)*2+p)*n,a=new Int16Array(n);for(let i=0;i<n;i++)a[i]=src[o+i]-(i%(nx*2)<2?0:src[o+i-2]);
    const b=Buffer.from(a.buffer),lo=Buffer.alloc(n),hi=Buffer.alloc(n);for(let i=0;i<n;i++){lo[i]=b[i*2];hi[i]=b[i*2+1]}parts.push(lo,hi)}
  const uvUrl=`rig/${swap}-stretch-uv.bin`;files[uvUrl]=zlib.gzipSync(Buffer.concat(parts),{level:9});
  delete rest.gx;delete rest.gy;rest.dx=D.gx[1];rest.dy=D.gy[1];
  return `stretch:{layers:${JSON.stringify(layers)},uv:'${uvUrl}',make(){const D=${JSON.stringify(rest)};${calc};
return {D,K:${K},S:${S},TOP:${TOP},USED:${JSON.stringify(used)},RIGHT:${JSON.stringify(right.map(v=>v??0))},frag:${JSON.stringify(frag)},ss,at,fine,nX,nY,NT,strip,skin,pc,tail}}}`;
}
// 아비시니안은 다리 사이의 자리 보정이 촘촘해, 초원처럼 작게 그리면 한 점이 보정 하나만 읽어 톱니와 점이 생긴다. 보정하는 동안 한 점을 네 곳에서 읽어 섞는다(12-28)
function fine4(f){
  if(!f.includes('(P-boxA.xy)'))return [v=>v,f];
  const sw=(a,b)=>{if(f.split(a).length!==2)throw Error('기지개 톱니 '+a);f=f.replace(a,()=>b)};
  sw('void main(){','vec2 Gx,Gy;vec4 pick(vec2 v){');
  const S=f.match(/vec2 S=vec2\([^)]*\)/)[0];
  sw('if(o<.999){','return g;}void main(){'+S+',q=step(vec2(0),v)*step(v,S),X=dFdx(v),Y=dFdy(v);vec4 g;if(kf>0.){Gx=X*.33;Gy=Y*.33;g=(pick(v+X*.125+Y*.375)+pick(v-X*.125-Y*.375)+pick(v+X*.375-Y*.125)+pick(v-X*.375+Y*.125))*.25;}else{Gx=X*.66;Gy=Y*.66;g=pick(v);}if(o<.999){');
  f=f.replace(/texture2D\(a,(\((?:V|P)-boxA\.xy\)\/boxA\.zw),-\.6\)/g,'textureGrad(a,$1,Gx/boxA.zw,Gy/boxA.zw)').replace(/texture2D/g,'texture').replace(/varying/g,'in').replace(/gl_FragColor/g,'outC').replace('precision highp float;','precision highp float;out vec4 outC;');
  return [v=>v.replace(/attribute/g,'in').replace(/varying/g,'out'),f,'300 es'];
}
function patch(file,text,cats={}){
  const one=(a,b)=>{if(text.split(a).length!==2)throw Error('기지개 '+(text.split(a).length-1)+'곳: '+a);text=text.replace(a,()=>b)};
  // 이름표와 손길이 따라갈 얼굴 자리. 기지개 동안에만 있다
  if(file==='meadow/tags.js'){one('const f=c.drawn?.face;','const f=c.art.rig?.face??c.drawn?.face;');return text}
  if(file==='meadow/cat-meadow.js'){one('{vertexShader,fragmentShader:S.frag,','{vertexShader:fine4(S.frag)[0](vertexShader),fragmentShader:fine4(S.frag)[1],glslVersion:fine4(S.frag)[2]??null,');return text+'\n'+fine4.toString()}
  if(file!=='nyangdongsan.html')return text;
  one('const nutFace=c=>c.drawn&&','const nutFace=c=>c.art.rig?.face?c.art.rig.face:c.drawn&&');
  one('const sleepy=c=>(c.art.daily||','const sleepy=c=>(c.art.daily||c.art.rig?.stretch||');
  // 식빵이나 잠에서 일어날 때 네 아이와 같은 비율로 켠다
  const gate=['if(c.art.rig&&!first){','if(c.art.rig&&!first&&c.onCush==null){'].find(s=>text.includes(s));   // 구름 방석 시험이 얹히면 이 줄이 다르다
  one(gate,gate+'const yawn=c.yawn;c.yawn=null;\n    if(c.art.rig.stretch&&(yawn?Math.hypot(c.x-yawn[0],c.z-yawn[1])<.4:c.state===\'idle\'&&(c.pose===\'curl\'||c.pose===\'loaf\')&&sleepy(c))&&wakeStretch(c))return;');
  // 주소 끝에 #기지개-회색처럼 이름을 붙이면 그 아이가 좌우로 번갈아 걸어가 기지개를 켠다. 시험용이고 저장하지 않는다
  const looks=JSON.stringify(Object.fromEntries(Object.entries(cats).filter(([,c])=>ready(c.name)).map(([k,c])=>[c.name,k])));
  one('</body>',`<script type="module">const [what,who]=decodeURIComponent(location.hash).split('-');if(what==='#기지개'&&who){const look=(${looks})[who];let c=null,busy=false,side=1,free=0;setInterval(async()=>{const d=window.__dbg;if(!window.__ok||!d||!look||busy)return;document.querySelector('#welcome[open] .visit')?.click();if(document.querySelector('dialog[open]'))return;
  if(!c){busy=true;try{c=await d.addGuest({id:'stretch-test',name:who,age:3,look})}finally{busy=false}return}
  if(c.art.rig.face)side=c.view===108?-1:1;   // 실제로 켠 쪽의 반대쪽을 다음에 켠다
  if(c.act||c.goal||c.want||c.hop||c.yawn||c.pose==='stretch'||c.art.rig.face||!['idle','walk'].includes(c.state)){free=0;return}if(++free<4)return;
  const q=d.camera.quaternion,rx=1-2*(q.y*q.y+q.z*q.z),rz=2*(q.x*q.z-q.w*q.y);const on=(x,z)=>[-1.7,1.7].every(k=>{const v=c.grp.position.clone().set(x+rx*k,1,z+rz*k).project(d.camera);return Math.abs(v.x)<.97&&v.y>-.75&&v.y<.8});
  for(const o of Array(6).fill([c,...d.cats]).flat()){const s=d.stretchSpot(c,o.x,o.z);if(!s||!on(s[0],s[1]))continue;const a=(s[0]-c.x)*rx+(s[1]-c.z)*rz;if(a*side>.5&&a*side>Math.abs(s[1]-c.z)*.6){free=0;c.yawn=s;d.walkTo(c,s[0],s[1]);return}}},400)}</script></body>`);
  return text;
}
module.exports={build,patch,ready};
