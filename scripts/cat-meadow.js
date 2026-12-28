// 초원에서 코드로 걷는 새 아이. 그림과 관절 계산은 cat-meadow.cjs가 확인받은 시험 화면에서 꺼내 준다.
import * as THREE from 'three';
import {HOUSE_RIM} from '/meadow/art.js';
const packs={/*PACKS*/},cache=new Map(),loader=new THREE.TextureLoader();
// 그림은 화면을 멈추지 않게 뒤에서 풀어 둔다. 지원하지 않는 브라우저는 전처럼 읽는다
async function picture(url){
  let t;
  try{const r=await fetch(url);if(!r.ok)throw Error(url);t=new THREE.Texture(await createImageBitmap(await r.blob(),{premultiplyAlpha:'premultiply',colorSpaceConversion:'none'}));t.needsUpdate=true}
  catch{t=await loader.loadAsync(url);t.premultiplyAlpha=true}
  t.flipY=false;t.anisotropy=2;return t;
}
// 그래픽 장치에는 한 장면에 한 장씩 올린다. 먼저 보일 정면과 앉은 그림이 앞선다
const queue=[];let feeding=false;
function feed(renderer,list){
  queue.push(...list);if(feeding)return;feeding=true;
  const next=()=>{const t=queue.shift();if(!t){feeding=false;return}if(typeof t==='function')t();else renderer.initTexture(t);requestAnimationFrame(next)};requestAnimationFrame(next);
}
const TRAY_TIME=5.4;              // 스크래쳐 한 바퀴(초). 확인받은 24종 화면이 모두 같다
const U=1.93/300;                 // 머리 높이 100 = 초원의 앉은키 1.93을 300으로 나눈 크기
const cycle=r=>2*r.reach/r.duty*U; // 한 걸음 주기에 나아가는 거리. 디딘 발이 미끄러지지 않는다
const tall=(view,R)=>VIEW[view][5]-(['turn','side','diag'].includes(VIEW[view][0])?R.rig?.ground||0:0);   // 다리가 짧은 아이는 그만큼 낮다
// 방향 번호: 112 앞, 108·104 오른쪽·왼쪽 45°, 40·100 오른쪽·왼쪽 90°, 116 뒤
const VIEW={112:['turn','front',['tail','hind','front'],1,130,316],116:['turn','back',['back','tail'],1,140,316],
  108:['diag','near',['far','near'],1,270,312],104:['diag','near',['far','near'],-1,270,312],
  113:['turn','sit',['sit'],1,215,304],   // 정면 앉기
  114:['loaf','near',['near'],1,300,190],115:['loaf','near',['near'],-1,300,190],   // 오른쪽·왼쪽 식빵
  118:['curl','near',['near'],1,250,140],119:['curl','near',['near'],-1,250,140],   // 오른쪽·왼쪽 웅크려 자기
  120:['seat','near',['near'],1,270,312],121:['seat','near',['near'],-1,270,312],   // 오른쪽·왼쪽 45° 앉기
  122:['drink','near',['near'],1,340,262],123:['drink','near',['near'],-1,340,262],   // 오른쪽·왼쪽 물 마시기
  124:['scratch','near',['fore','near'],1,400,326],125:['scratch','near',['fore','near'],-1,400,326],   // 오른쪽·왼쪽 스크래쳐
  40:['side','near',['far','belly','near'],1,350,302],100:['side','near',['far','belly','near'],-1,350,302]};
const LAYERS=['under','far','tail','belly','near','hind','front','back','back-tail','sit','seat','loaf','nest-floor','curl','nest-edge','drink','scuff','scratch-fore','scratch','stretch-tail','stretch-arm','stretch','pack','tongue'],ease=x=>x*x*(3-2*x);
const RING=[112,108,40,116,100,104];   // 돌아설 때 거치는 순서

const side=(pack,view)=>VIEW[view][3]<0&&pack[VIEW[view][0]+'L']?VIEW[view][0]+'L':VIEW[view][0];   // 왼쪽 원화가 따로 있는 아이

export async function loadRig(look,renderer){
  if(!packs[look])return null;
  if(!cache.has(look))cache.set(look,(async()=>{
    const pack=(await import('/meadow/rig/'+packs[look]+'.js')).default,maps={};
    await Promise.all(Object.entries(pack).filter(([kind])=>!/^(drink|scratch|stretch)/.test(kind)).flatMap(([kind,{layers}])=>Object.entries(layers).map(async([k,l])=>{
      maps[kind+k]=await picture('/meadow/'+l.url)})));
    if(renderer)feed(renderer,Object.entries(maps).sort(([a],[b])=>b.startsWith('turn')-a.startsWith('turn')).map(([,t])=>t));
    return {pack,maps,hits:{}};
  })().catch(e=>{cache.delete(look);throw e}));
  const rig=makeRig(await cache.get(look),renderer);
  if(renderer){const g=new THREE.Group();g.add(...rig.meshes);await renderer.compileAsync(g,new THREE.Camera(),new THREE.Scene()).catch(()=>{});g.remove(...rig.meshes)}   // 그리는 코드도 나타나기 전에 준비한다
  return rig;
}
// 누른 자리에 털이 있는지 볼 작은 그림. 화면에는 나오지 않으므로 누를 때 한 번만 만든다.
function hitMap(shared,view,R){return shared.hits[view]??={userData:{},get image(){const image=drawHit(shared,view,R);Object.defineProperty(this,'image',{value:image});return image}}}
function drawHit({pack,maps},view,R){
  const [,at,order,flip,w]=VIEW[view],h=tall(view,R),kind=side(pack,view),c=document.createElement('canvas'),g=c.getContext('2d'),[cx,base]=R.at[at];c.width=w;c.height=h;
  if(flip<0){g.translate(w,0);g.scale(-1,1)}
  for(const k of order){if(k==='belly'||k==='tail')continue;const l=pack[kind].layers[k],[x,y,bw,bh]=l.box,off=kind==='turn'?[cx-R.CX,R.floor-(k==='sit'?pack.turn.sitSole:R.soles[k])]:[0,0];
    g.drawImage(maps[kind+k].image,(x+off[0]-cx)/R.K+w/2,(y+off[1]-base)/R.K+h,bw/R.K,bh/R.K)}
  return c;
}
// 집 안의 그늘: 아이 밑 바닥과 입구 안쪽 테두리. 확인받은 숨숨집 화면의 색과 자리다
const shades={};
// 스크래쳐 위의 발밑 그늘. 확정 화면과 같은 색과 번짐이다
function scuffShade(){return shades.scuff??=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(74,44,22,1)');r.addColorStop(.45,'rgba(74,44,22,.62)');r.addColorStop(1,'rgba(74,44,22,0)');g.fillStyle=r;g.fillRect(0,0,128,128);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t})()}
function nestShade(k,floor){
  if(shades[k])return shades[k];
  const c=document.createElement('canvas'),w=c.width=1152,h=c.height=1053,g=c.getContext('2d'),path=()=>{g.beginPath();for(let i=0;i<HOUSE_RIM.length;i+=2)g.lineTo(w*HOUSE_RIM[i],h*HOUSE_RIM[i+1]);g.closePath()};
  path();g.clip();
  if(k==='nest-floor'){const [x,y,a,b]=floor;g.translate(w*(x+a/2),h*(y+b/2));g.scale(w*a/2,h*b/2);const r=g.createRadialGradient(0,0,0,0,0,1);r.addColorStop(.45,'#5a3a22a6');r.addColorStop(1,'#5a3a2200');g.fillStyle=r;g.fillRect(-1,-1,2,2)}
  else{path();g.filter='blur(4.5px)';g.strokeStyle='#3a241680';g.lineWidth=13;g.stroke()}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return shades[k]=t;
}
// 기지개 자료: 같은 아이끼리는 한 번만 받는다
function reachWork(shared){return shared.reach??=(async()=>{
  const {pack}=shared,P=pack.stretch,R=P.make(),{D,nX,nY}=R,maps={},n=D.nx*D.ny*2;
  const get=async()=>{const r=await fetch('/meadow/'+P.uv);if(!r.ok)throw Error(P.uv);return new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())};
  const [bytes]=await Promise.all([get(),...Object.entries(P.layers).map(async([k,l])=>{const t=maps[k]=await picture('/meadow/'+l.url);if(!l.box){t.generateMipmaps=false;t.minFilter=THREE.LinearFilter}})]);
  const at=new Map(R.USED.map((u,i)=>[u,i])),made=new Map(),grid=new Float32Array(nX*nY*2),ix=[];
  // 촘촘한 그물은 필요한 장면이 올 때 편다. 앞뒤 몇 장만 남긴다
  const sheet=(g,s,q)=>{const key=(g*(D.step+1)+s)*2+q;if(made.has(key))return made.get(key);const i=at.get(key);if(i==null)throw Error('기지개 그물이 없음 '+[g,s,q]);
    const src=new Int16Array(n),o=i*n*2;for(let j=0;j<n;j++)src[j]=(bytes[o+j]|bytes[o+n+j]<<8)+(j%(D.nx*2)<2?0:src[j-2]);
    const out=R.fine(src,0,new Int16Array(nX*nY*2));made.set(key,out);if(made.size>8)made.delete(made.keys().next().value);return out};
  for(let y=0;y<nY;y++)for(let x=0;x<nX;x++){grid[(y*nX+x)*2]=x*D.dx/2;grid[(y*nX+x)*2+1]=y*D.dy/2}
  for(let j=0;j<nY-1;j++)for(let i=0;i<nX-1;i++){const a=j*nX+i,b=a+nX;ix.push(a,a+1,b,a+1,b+1,b)}
  return {R,maps,grid,ix,sheet};
})().catch(e=>{shared.reach=null;throw e})}
function makeRig(shared,renderer){
  const {pack,maps}=shared,kinds={},all=[],tint={value:null};
  let view=null,now='stand',wink=0,held=0,shut=false,lieView=108,aside=false,turnAt=0,amount=0,rested=0,step=0,last=null,offset=0,proxy,petAt=null,petEye=0,smile=0;
  const vertexShader='attribute vec2 p,q;uniform mat4 modelViewMatrix,projectionMatrix;uniform vec4 fit;varying vec2 v;void main(){v=q;gl_Position=projectionMatrix*modelViewMatrix*vec4((p.x-fit.x)*fit.z*fit.w,(fit.y-p.y)*fit.z,0.,1.);}';
  const addKind=kind=>{
    const R=kinds[kind]={...pack[kind].make(),mesh:{}},closed=pack[kind].layers.closed;
    for(const [k,l] of Object.entries(pack[kind].layers)){
      if(k==='closed')continue;
      const m=R.M[k],to=new Map(),ix=l.ix.map(i=>{if(!to.has(i))to.set(i,to.size);return to.get(i)}),old=[...to.keys()];
      m.v=old.map(i=>m.v[i]);m.pos=new Float32Array(old.length*2);
      const g=new THREE.BufferGeometry(),pos=new THREE.BufferAttribute(m.pos,2);pos.setUsage(THREE.DynamicDrawUsage);
      g.setAttribute('p',pos);g.setAttribute('q',new THREE.BufferAttribute(new Float32Array(m.v.flatMap(o=>[o.x,o.y])),2));g.setIndex(ix);
      const mat=new THREE.RawShaderMaterial({vertexShader,fragmentShader:R.frag,transparent:true,depthTest:false,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true,toneMapped:false,
        blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneMinusSrcAlphaFactor,
        uniforms:{a:{value:maps[kind+k]},c:{value:maps[kind+'closed']},boxA:{value:new THREE.Vector4(...l.box)},boxC:{value:new THREE.Vector4(...closed?.box??[0,0,1,1])},tint,smile:{value:0},fade:{value:1},fit:{value:new THREE.Vector4()},
          b:{value:0},eye:{value:k==='sit'?2:k==='near'||k==='front'?1:0},gap:{value:k==='hind'?1:0},root:{value:k==='tail'?R.root:0}}});
      const mesh=R.mesh[k]=new THREE.Mesh(g,mat);mesh.name=kind.startsWith('seat')?'seat':kind.startsWith('loaf')?'loaf':kind.startsWith('curl')?'curl':kind.startsWith('drink')?'drink':kind.startsWith('scratch')?k==='fore'?'scratch-fore':'scratch':k;mesh.frustumCulled=false;mesh.visible=false;all.push(mesh);
      // 가슴 털이 먼 앞다리로 이어지는 아이(스코티시폴드): 몸을 먼 다리 뒤에 한 번 깔고, 앞에는 가슴 밑 가장자리를 흐리게 해서 얹는다. 확인받은 화면과 같은 겹침이다
      const joins=R.frag.includes('uniform float b,eye,cut;');if(joins)mat.uniforms.cut={value:k==='near'?2:0};   // 0도 넣어야 먼 다리에 앞서 그린 몸의 값이 남지 않는다
      if(joins&&k==='near'){const low=mat.clone();low.uniforms={...mat.uniforms,cut:{value:1}};
        const u=R.under=new THREE.Mesh(g,low);u.name='under';u.frustumCulled=false;u.visible=false;all.push(u)}
    }
  };
  for(const kind in pack)if(!/^(scratch|stretch)/.test(kind))addKind(kind);   // 스크래쳐는 계산 준비가 길어(약 60ms) 처음 받을 때 한다
  const HW=575.194*U,HH=HW*2106/2304,shade=pack.curl?.nest?['nest-floor','nest-edge'].map(k=>{
    const m=new THREE.Mesh(new THREE.PlaneGeometry(HW,HH),new THREE.MeshBasicMaterial({map:nestShade(k,pack.curl.nest.floor),transparent:true,depthTest:false,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true,toneMapped:false}));
    m.name=k;m.position.y=HH*(.5-61/1199);m.frustumCulled=false;m.visible=false;all.push(m);return m}):[];
  // 츄르: 있던 자리에서 엎드려 받아먹는다. 봉지와 혀 그림은 츄르를 받을 때 처음 싣는다
  let snack=null;const bits={};
  const bit=async(kind,k)=>{
    const {url,box:[x,y,w,h]}=(pack[kind].snack||pack[kind].sip)[k],t=await(maps[url]??=picture('/meadow/'+url));
    const g=new THREE.BufferGeometry(),at=[[0,0],[1,0],[0,1],[1,1]];g.setAttribute('p',new THREE.BufferAttribute(new Float32Array(at.flatMap(([a,b])=>[x+a*w,y+b*h])),2));g.setAttribute('q',new THREE.BufferAttribute(new Float32Array(at.flat()),2));g.setIndex([0,1,2,1,3,2]);
    const m=new THREE.Mesh(g,new THREE.RawShaderMaterial({vertexShader,fragmentShader:'precision highp float;varying vec2 v;uniform sampler2D a;uniform vec4 cell;uniform vec3 tint;void main(){vec4 k=texture2D(a,cell.xy+v*cell.zw,-.6);gl_FragColor=vec4(k.rgb*mix(vec3(1.),tint,.22),k.a);}',transparent:true,depthTest:false,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true,toneMapped:false,
      blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneMinusSrcAlphaFactor,uniforms:{a:{value:t},tint,cell:{value:new THREE.Vector4(0,0,1,1)},fit:{value:new THREE.Vector4()}}}));
    m.name=k;m.frustumCulled=false;m.visible=false;all.push(m);return m;
  };
  const nest=!!pack.curl?.nest&&(!pack.curlL||!!pack.curlL.nest);
  // 물 마시기: 그림은 컵을 처음 받을 때 싣는다. 몸은 놓인 컵에 맞춰 그려 혀끝이 늘 물에 닿는다
  let mug=null,cupSide=1,sipT=0,sipState=0;const sipKinds=['drink','drinkL'].filter(k=>pack[k]);
  const loadSip=c=>{if(sipState)return;sipState=1;
    Promise.all(sipKinds.map(async k=>{const L=pack[k].layers,[a,z]=await Promise.all(['near','closed'].map(n=>maps[k+n]??=picture('/meadow/'+L[n].url)));maps[k+'near']=a;maps[k+'closed']=z;
      const u=kinds[k].mesh.near.material.uniforms;u.a.value=a;u.c.value=z;const t=bits[k]=await bit(k,'tongue');c.grp.add(t)})).then(()=>{sipState=2},()=>{sipState=3})};
  // 스크래쳐: 그림은 판을 받을 때 싣는다. 놓인 판에 몸을 맞춰 그리므로 발이 늘 확정 화면과 같은 곳을 딛는다
  const trayKinds=['scratch','scratchL'].filter(k=>pack[k]),scuffs=[];let trayState=0,traySide=1,trayOn=null,trayT=0;
  const loadTray=c=>{if(trayState)return;trayState=1;
    Promise.all(trayKinds.map(async k=>{const L=pack[k].layers,[near,shut,fore]=await Promise.all(['near','closed','fore'].map(n=>maps[k+n]??=picture('/meadow/'+L[n].url)));maps[k+'near']=near;maps[k+'closed']=shut;maps[k+'fore']=fore;addKind(k);c.grp.add(kinds[k].mesh.near,kinds[k].mesh.fore)})).then(()=>{
      for(let i=0;i<5;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.MeshBasicMaterial({map:scuffShade(),transparent:true,depthTest:false,depthWrite:false,toneMapped:false}));m.name='scuff';m.frustumCulled=false;m.visible=false;all.push(m);scuffs.push(m);c.grp.add(m)}trayState=2},()=>{trayState=3})};
  // 기지개: 확정 화면의 그물과 꼬리 띠를 그대로 움직인다. 그림은 처음 켤 때 싣고, 끝나면 그래픽 장치에서 내린다
  let reach=null,reachState=0,limb=null,limbDone=false,limbWait=0;const REACH=2.4,SETTLE=.4;   // 끝난 뒤 .4초 동안 꼬리와 귀가 다시 살랑이기 시작한다
  const loadReach=c=>{if(reachState)return;reachState=1;reachWork(shared).then(async v=>{
      const S=v.R,geo=(p,ix,dyn)=>{const g=new THREE.BufferGeometry(),a=new THREE.BufferAttribute(p,2),b=new THREE.BufferAttribute(new Float32Array(p.length),2);b.setUsage(THREE.DynamicDrawUsage);if(dyn)a.setUsage(THREE.DynamicDrawUsage);g.setAttribute('p',a);g.setAttribute('q',b);g.setIndex(ix);return g};
      const make=(name,g)=>{const m=new THREE.Mesh(g,new THREE.RawShaderMaterial({vertexShader,fragmentShader:S.frag,transparent:true,depthTest:false,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true,toneMapped:false,
        blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneMinusSrcAlphaFactor,
        uniforms:{a:{value:null},c:{value:v.maps.shut},dd:{value:v.maps.dd},df:{value:v.maps.df},boxA:{value:new THREE.Vector4()},boxC:{value:new THREE.Vector4(...pack.stretch.layers.shut.box)},e:{value:S.D.eye.map(e=>new THREE.Vector4(...e))},o:{value:1},kf:{value:0},tint,fade:{value:1},fit:{value:new THREE.Vector4()}}}));
        m.name=name;m.frustumCulled=false;return m};
      const ix=[];for(let i=0;i<=S.NT;i++)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);
      reach={...v,tail:make('stretch-tail',geo(new Float32Array((S.NT+2)*4),ix,true)),arm:make('stretch-arm',geo(v.grid,v.ix)),body:make('stretch',geo(v.grid,v.ix))};
      const own=[reach.tail,reach.arm,reach.body];if(renderer){const g=new THREE.Group();g.add(...own);await renderer.compileAsync(g,new THREE.Camera(),new THREE.Scene()).catch(()=>{});g.remove(...own)}   // 그리는 코드도 미리 준비한다
      for(const m of own)m.visible=false;all.push(...own);c.grp.add(...own);reachState=2},()=>{reachState=3})};
  const feedReach=()=>{reachState=4;const list=Object.values(reach.maps);if(renderer)feed(renderer,[...list,()=>{reachState=5}]);else reachState=5};
  const dropReach=()=>{for(const t of Object.values(reach.maps))t.dispose();reachState=2};
  // 확정 화면의 draw와 같은 순서: 꼬리, 먼 앞다리, 몸. 가슴 낮추기 앞부분은 먼 앞다리도 몸과 같은 그물로 움직인다. 두 그림이 바뀌는 순간은 한 번에 넘긴다
  function drawReach(z,flip,stand){
    const {R:S,maps:M,sheet}=reach,{D}=S,i=Math.min(2,Math.floor(z)),k=z-i,n=Math.min(D.step-1,Math.floor(k*D.step)),q=k>=D.win[i][1]?1:0,m=k*D.step-n,fit=[S.S*stand[0],S.S*(stand[1]-S.TOP),U/S.K,flip],L=pack.stretch.layers;
    const wear=(mesh,map,box,o,kf)=>{const u=mesh.material.uniforms;u.a.value=map;u.boxA.value.set(...box);u.o.value=o;u.kf.value=kf;u.fit.value.set(...fit);mesh.visible=true};
    const t=reach.tail,w=D.tw[i].map((v,j)=>v*(1-k)+D.tw[i+1][j]*k);t.geometry.attributes.p.array.set(S.strip(S.tail(i,k),w));t.geometry.attributes.p.needsUpdate=true;
    if(reach.skinOn!==i+q){reach.skinOn=i+q;t.geometry.attributes.q.array.set(S.skin(i+q));t.geometry.attributes.q.needsUpdate=true}
    if(i+q)wear(t,M['t'+(i+q)],L['t'+(i+q)].box,1,0);else{const [x,y,a,b]=pack.diag.layers.near.box;wear(t,maps.diagnear,[x*S.S,(y-S.TOP)*S.S,a*S.S,b*S.S],1,0)}
    for(const [g,arm] of i===2?[[3,1],[2,0]]:i+q===2?[[1,1],[1,0]]:[[i,0]]){const mesh=arm?reach.arm:reach.body,key=(arm?'arm':'b')+(i+q),a=sheet(g,n,q),b=sheet(g,n+1,q),to=mesh.geometry.attributes.q;for(let j=0;j<a.length;j++)to.array[j]=(a[j]+(b[j]-a[j])*m)/8;to.needsUpdate=true;
      wear(mesh,M[key],L[key].box,i+q===1?1-S.ss(.98,1.3,z):1,i+q===1?1-S.ss(.14,.95,z):0)}
  }
  let me=null;const busy=()=>!!(snack||me?.want||me?.goal||me?.act);   // 선물은 한 번에 하나씩 받는다
  const motion=pack.loaf?.snack?{packet:null,purr:false,watch(){},accepts:k=>(k==='churu'||k==='house'&&nest||k==='bowl'&&sipKinds.length||k==='scratch'&&trayKinds.length)&&!busy(),
    offer(c,k){
      if(k!=='churu'||!motion.accepts(k))return false;
      const mine=snack={t:0,wait:0,on:false,ready:false},kindsOf=['loaf','loafL'].filter(k=>pack[k]?.snack);
      Promise.all(kindsOf.map(async k=>{if(!bits[k]){const v={pack:await bit(k,'pack'),tongue:await bit(k,'tongue')};c.grp.add(v.pack,v.tongue);bits[k]=v}})).then(()=>{mine.ready=true},()=>{if(snack===mine)snack=null});
      return true;
    }}:null;
  const m0=({v,pos},a)=>{for(let i=0;i<v.length;i++){pos[i*2]+=(v[i].x-pos[i*2])*a;pos[i*2+1]+=(v[i].y-pos[i*2+1])*a}};   // 살랑이던 꼬리와 귀를 원화 자리로 모은다
  const N0=box=>pack[side(pack,box)].sip,spot=new THREE.Vector3();
  function atCup(c,N,S,flip){c.grp.updateWorldMatrix(true,false);c.grp.worldToLocal(spot.copy(mug.g.m.position));const k=U/N.K;return [S.cup[cupSide<0?1:0]-spot.x*flip/k,S.bottom+spot.y/k]}
  const rig={
    stretch:!!pack.stretch&&'DecompressionStream' in window,face:null,
    motion,meshes:all,
    speed:kinds.side.rig.ground?.6:.75,nest,   // 보폭이 짧은 아이는 조금 천천히, 발은 더 자주 옮긴다
    loaf:!!kinds.loaf,curl:!!kinds.curl,
    order(n){for(const m of all)if(m.visible)m.renderOrder=n+(mug?.front&&m.name==='tongue'?1.3:.02*(1+LAYERS.indexOf(m.name)))},   // 턱 털이 긴 아이는 컵이 몸보다 앞, 혀는 컵보다 앞
    sip:sipKinds.length?pack.drink.sip.total:0,scratch:trayKinds.length?TRAY_TIME:0,get mug(){return now==='drink'?mug:null},
    ripple(g,t){   // 혀가 닿을 때마다 번지는 물결. 자리와 박자는 확인받은 화면과 같다
      const w=g.m.userData.wave,L=pack.drink.sip.licks.filter(([a,n])=>t>a+n*.43).at(-1),q=L?(t-L[0]-L[1]*.43)/.95:1;w.visible=q<1;if(q>=1)return;
      w.position.x=541.5/1254-.5;w.material.opacity=.85*(1-q)**1.4;w.scale.setScalar((5+57*(1-(1-q)**1.6))/353.5);w.renderOrder=g.m.renderOrder+.05},
    draw(c,time,color){
      me=c;
      if(!proxy){   // 원래 그림판은 누르기와 이름표 자리에만 쓰고 보이지 않는다
        c.grp.add(...all);tint.value=color;offset=c.index*2.37;step=c.step;last=time;c.view??=112;
        c.mesh.material=proxy=new THREE.MeshBasicMaterial();proxy.visible=false;
      }
      const dt=Math.min(.05,time-last),first=view==null,house=c.state==='act'&&c.act?.g.k==='house'?c.act.g:null,cup=sipKinds.length&&c.state==='act'&&c.act?.g.k==='bowl'?c.act.g:null,tray=trayKinds.length&&c.state==='act'&&c.act?.g.k==='scratch'?c.act.g:null,inside=!!house&&!c.transition?.length;last=time;
      // 쓰다듬기: 확정된 화면의 박자(cat-pet.cjs). 입꼬리가 먼저 오르고 0.8초 뒤 천천히 눈을 감는다. 손이 멎으면 눈부터 뜨고 원래 표정으로 돌아온다
      const petted=c.petted||0,fond=petted>0&&now!=='stand'&&now!=='drink'&&!snack;petAt=fond?petAt==null?0:petAt+dt:null;
      smile=Math.max(0,Math.min(1,smile+(fond?dt/.36:-dt/.4)));
      petEye=Math.max(0,Math.min(1,petEye+(fond&&petAt>=.8&&petted>.66?dt/1.04:-dt/1.06)));const petLid=ease(petEye);
      const yoga=rig.stretch&&c.state==='idle'&&c.pose==='stretch'&&!snack;if(!yoga){limbDone=false;limbWait=0}
      if(rig.stretch&&(yoga||c.state==='idle'&&(c.pose==='curl'||c.pose==='loaf')&&c.t<5&&!snack))loadReach(c);
      const reaching=yoga&&!limbDone||!!limb;
      if(now==='nest'&&!house){now='stand';wink=1;held=0;shut=.03}   // 집에서 나온 자리에서 눈을 뜬다

      if([c.want,c.goal,c.act?.g].some(g=>g?.k==='bowl')&&sipKinds.length)loadSip(c);
      if([c.want,c.goal,c.act?.g].some(g=>g?.k==='scratch')&&trayKinds.length)loadTray(c);
      if(tray){if(trayOn!==tray){const r=c.act;trayOn=tray;traySide=(tray.x-c.x)*r.rx+(tray.z-c.z)*r.rz<0?-1:1}lieView=traySide<0?104:108;trayT=now==='stand'&&trayState===2&&!c.transition?.length?Math.min(c.act.t,rig.scratch):0}else trayOn=null;
      if(cup){
        if(mug?.g!==cup){const r=c.act;cupSide=(cup.x-c.x)*r.rx+(cup.z-c.z)*r.rz<0?-1:1;mug={g:cup,front:pack.drink.sip.front}}
        lieView=cupSide<0?104:108;sipT=now==='drink'&&!c.transition?.length?Math.min(c.act.t,pack.drink.sip.total):0;c.sayTxt=sipT>1.6&&sipT<6.2?'할짝할짝':null;
      }
      if(snack){
        if(c.state==='walk'){snack.wait+=dt;if(snack.wait>(rig.hid?.()?7:2.5)||rig.room?.()){c.state='idle';c.via=null;c.turns=[]}}   // 쉬는 아이를 가리지 않는 곳까지만 더 간다
        if(c.state==='idle'){c.pose=snack.done?'sit':'loaf';c.t=Math.max(c.t,snack.done?3:1)}
      }
      const rest=!!kinds.loaf&&c.state==='idle'&&(c.pose==='loaf'||c.pose==='curl');
      // 옆이나 45°로 걷다 멈추면 그쪽을 보고 앉고, 앞이나 뒤로 걷다 멈추면 정면으로 앉는다
      if(c.state!=='idle')aside=!!kinds.seat&&[108,40,104,100].includes(view);
      const goes=c.state!=='idle'&&!house&&!cup&&!tray,canSit=!!kinds.turn.placeSit,goal=goes||tray||reaching?'stand':house?'nest':cup?sipState===2?'drink':'stand':rest?c.pose==='curl'&&kinds.curl?'curl':'loaf':aside?'seat':canSit?'sit':'stand',lie=!goes&&!house&&(rest||aside||!!cup||!!tray)||reaching;
      if(!lie&&now==='stand')lieView=[104,100].includes(view)||view==null&&c.dir<0?104:108;   // 걷던 쪽을 보고 눕는다
      const want=limb?limb.view:house?house.m.userData.entryRight?104:108:lie?lieView:!goes&&canSit?112:VIEW[c.view]?c.view:112;
      // 걷기를 마치면 돌아서서 앉고, 걷기 전에는 먼저 일어난다. 일어나는 동안 자리는 그대로다.
      if(!goes&&(canSit||lie||house)||limb)c.view=want;
      rested=!goes&&view===want&&amount===0?rested+dt:0;
      if(first)now=goal==='nest'?'stand':goal;
      // 자세는 눈을 감은 순간에 그림을 통째로 바꾼다. 몸을 늘이거나 두 그림을 겹치지 않는다(12-23 가나 님)
      // 웅크려 자기는 엎드린 자세를 거친다. 졸려서 눈을 감고 잠시 있다가 몸을 말고, 깰 때는 몸을 편 뒤 눈을 뜬다
      const next=now===goal?now:now==='curl'||goal==='curl'&&now==='stand'?'loaf':now==='stand'||now==='loaf'&&goal==='curl'||now==='drink'&&goal==='seat'?goal:'stand';
      const sleepy=now==='curl'||next==='curl'&&now==='loaf',serve=snack?.ready&&!snack.on&&next==='loaf',ready=!limb&&(serve&&now==='loaf'||next!==now&&(now!=='stand'||rested>.25));   // 봉지도 눈을 감은 순간에 나타난다
      if(ready&&!shut){wink=Math.min(1,wink+dt/(now==='curl'?.01:sleepy?.45:.11));held=wink===1?held+dt:0;if(wink===1&&held>=(next==='curl'?.5:.03)){shut=now==='curl'?.35:.03;now=next;held=rested=0;if(serve)snack.on=true;else if(snack?.done&&now!=='loaf'){snack=null;motion.purr=false}}}
      else if(shut){held+=dt;if(held>=shut){shut=false;held=0}}
      else{held=0;wink=Math.max(0,wink-dt/(now==='loaf'?.35:.17))}
      // 여섯 초 핥고 눈인사를 한 뒤 일어나 앉는다. 핥는 동안은 혀만 움직인다
      const treat=snack?.on&&now==='loaf'?pack[side(pack,lieView===104?115:114)].snack:null;
      if(treat&&!snack.done){if(!shut&&wink===0)snack.t+=dt;c.sayTxt=snack.t<6?'냠냠 할짝':null;motion.purr=snack.t>=6;if(snack.t>=treat.total)snack.done=true}
      if(limb||goes&&now!=='stand'||house&&now!=='nest'||cup&&now!=='drink'&&sipState<3||tray&&trayState<3&&(now!=='stand'||view!==want||trayState<2))c.transition=[[0,.1]];else if(c.transition)c.transition.length=0;
      if(view==null)view=want;
      else if(view!==want&&time>turnAt&&now==='stand'){const a=RING.indexOf(view),d=(RING.indexOf(want)-a+6)%6;view=RING[(a+(d<=3?1:5))%6];turnAt=time+.09}
      // 일어서서 눈을 뜨고 그림이 다 실리면 켠다. 한번 켜면 끝까지 켜고, 그동안 받은 선물에는 끝난 뒤에 간다
      if(yoga&&!limbDone&&!limb){c.t=Math.max(c.t,.5);if(reachState===2)feedReach();
        if(now==='stand'&&view===want&&!shut&&wink===0&&amount===0){if(reachState===5)limb={t:0,view};else if((limbWait+=dt)>4||reachState===3){limbDone=true;c.t=0}}}
      else if(limb){limb.t+=dt;if(yoga)c.t=Math.max(c.t,.5);if(limb.t>=REACH+SETTLE){limb=null;limbDone=true;dropReach();if(yoga)c.t=0}}
      const calm=!limb?0:limb.t<REACH?ease(Math.min(1,limb.t/.4)):1-ease((limb.t-REACH)/SETTLE),far=limb&&limb.t<REACH?Math.max(0,Math.min(3,reach.R.at(limb.t))):0;rig.face=null;
      const moving=c.step-step>1e-5;step=c.step;amount=Math.max(0,Math.min(1,amount+(moving?dt:-dt)/.35));
      const [,at,order,flip]=VIEW[view],R=kinds[side(pack,view)],t=time+offset;
      const s=R.state(c.step/cycle(R.rig)+(flip<0?.5:0),amount,t,R.earTurn(R.rig,t),Math.max(tray&&trayState===2?kinds.scratch.scratch.blink(trayT):0,R.blinkAt(R.rig,t),petLid,ease(wink)));
      for(const m of all)m.visible=false;
      // 집 안 자리는 다음 장면에 잡힌다. 그때까지는 눈을 감고 입구에 서 있다
      const show=tray&&trayState===2&&kinds.scratch.scratch.low(trayT)?'scratch':now==='nest'&&!inside?'stand':now,left=view===104?1:0,box=show==='nest'?118+left:{sit:113,seat:120+left,loaf:114+left,curl:118+left,drink:cupSide<0?123:122,scratch:124+left}[show]??view;
      // 45° 앉기는 앞발이 서 있던 자리에 그대로 놓이게 21만큼 뒤로, 6만큼 아래로 맞춘다
      const back=show==='seat'?21:0,low=show==='seat'?6:0;
      // 판에 맞춘 자리(머리 높이 100 기준). 올라선 자리와 조금 달라 처음과 끝 0.3초에 나눠 옮긴다
      let tx=0,ty=0;if(tray&&trayState===2){const S=kinds[left&&kinds.scratchL?'scratchL':'scratch'].scratch,on=ease(Math.min(1,trayT/.3))*(1-ease(Math.max(0,Math.min(1,(trayT-rig.scratch+.35)/.3))));
        c.grp.updateWorldMatrix(true,false);c.grp.worldToLocal(spot.copy(tray.m.position));tx=(spot.x*traySide/U-S.board[0])*on;ty=(spot.y/U-S.board[1])*on;
        const s2=S.moved(trayT,t,s.ear);S.shades(trayT,s2).forEach(([x,y,w,h,k],i)=>{const m=scuffs[i];m.visible=true;m.position.set((x+tx)*U*traySide,(y+ty)*U,0);m.scale.set(w*U,h*U,1);m.material.opacity=k*(show==='scratch'?1:on)});
        if(show==='scratch'){const N=kinds[side(pack,box)],[x,y]=N.at.near;for(const k of ['fore','near']){const m=N.mesh[k],u=m.material.uniforms;N.place(k,'near',s2);m.geometry.attributes.p.needsUpdate=true;m.visible=true;u.b.value=k==='near'?s2.blink:0;u.fit.value.set(x-tx*N.K,y+ty*N.K,U/N.K,traySide)}}}
      if(show==='scratch'||far>0);
      else if(show==='sit'){const m=R.mesh.sit,u=m.material.uniforms;R.placeSit(s,1);m.geometry.attributes.p.needsUpdate=true;m.visible=true;u.b.value=s.k;u.smile.value=ease(smile);u.fit.value.set(R.at.sit[0],R.at.sit[1],U/R.K,1)}
      else if(show==='stand')for(const k of order){const m=R.mesh[k],u=m.material.uniforms;R.place(k,at,s);if(calm)m0(R.M[k],calm);m.geometry.attributes.p.needsUpdate=true;m.visible=true;
        u.b.value=(s.blink??s.k)*(1-calm);u.fit.value.set(R.at[at][0]-tx*R.K,R.at[at][1]+ty*R.K,U/R.K,flip);if(k==='near'&&R.under)R.under.visible=true;m.name=k==='tail'&&at==='back'?'back-tail':k}
      else{const N=kinds[side(pack,box)],m=N.mesh.near,u=m.material.uniforms,ns=N.state(0,0,t,treat?0:s.ear,treat?Math.max(ease(wink),petLid,treat.winkAt(Math.min(snack.t,treat.total))):show==='drink'?Math.max(ease(wink),N0(box).winkAt(sipT)):s.blink??s.k),[x,y]=show==='nest'?pack[side(pack,box)].nest.at:show==='drink'?atCup(c,N,N0(box),flip):N.at.near;if(show==='drink')ns.nod=N0(box).nodAt(sipT);N.place('near','near',ns);m.geometry.attributes.p.needsUpdate=true;m.visible=true;
        if(u.b)u.b.value=ns.blink;u.smile.value=treat?0:ease(smile);u.fit.value.set(x+back*N.K,y-low*N.K,U/N.K,flip);
        if(show==='drink'){const S=N0(box),lick=S.lickAt(sipT),m=bits[side(pack,box)];m.visible=lick>0;
          if(lick){const [bx,by,bw,bh]=S.tongue.box,[px,py]=N.pivot,q=Math.cos(ns.nod),r=Math.sin(ns.nod),a=m.geometry.attributes.p;[[0,0],[1,0],[0,1],[1,1]].forEach(([i,j],n)=>{const u=bx+i*bw-px,v=by+j*bh-py;a.setXY(n,px+u*q-v*r,py+u*r+v*q)});a.needsUpdate=true;
            m.material.uniforms.fit.value.set(x,y,U/N.K,flip);m.material.uniforms.cell.value.set(lick%8/8,Math.floor(lick/8)/6,1/8,1/6)}}
        if(treat){const b=bits[side(pack,box)],lick=treat.lickAt(snack.t);for(const m of [b.pack,b.tongue])m.material.uniforms.fit.value.set(x,y,U/N.K,flip);b.pack.visible=true;b.tongue.visible=lick>0;b.tongue.material.uniforms.cell.value.set(lick%8/8,Math.floor(lick/8)/6,1/8,1/6)}}
      c.tongue.visible=c.composite=false;
      if(show==='nest'){const k=side(pack,box),N=kinds[k],[x,y]=N.at.near,[nx,ny]=pack[k].nest.at,[, , , ,w,h]=VIEW[box],q=U/N.K;
        house.m.userData.front.visible=true;for(const m of shade){m.visible=true;m.scale.x=flip}if(c.frame!==2&&c.frame!==82){proxy.map=hitMap(shared,box,N)}c.mesh.scale.set(w*U,h*U,1);c.mesh.position.set((x-nx)*q*flip,(ny-y)*q,.025);return c.frame=flip<0?82:2}
      if(c.frame!==box){const N=kinds[side(pack,box)],w=VIEW[box][4],h=tall(box,N);proxy.map=hitMap(shared,box,N);c.mesh.scale.set(w*U,h*U,1);c.frame=box}c.mesh.position.set((tx-back)*U*flip,ty*U,0);
      if(limb||c.stretched){   // 누르는 자리와 그림자를 뻗은 몸만큼 넓히고, 이름표를 귀 끝에 붙인다
        const w=VIEW[box][4],h=tall(box,R);c.stretched=!!limb;c.mesh.scale.x=w*U;
        if(limb){const S=reach.R,i=Math.min(2,Math.floor(far)),g=f=>S.pc([0,1,2,3].map(f),i,far-i),P=S.D.pt,[nx,ny]=[S.S*R.at.near[0],S.S*(R.at.near[1]-S.TOP)],x0=nx-w/2*S.K,x1=nx+w/2*S.K+g(j=>j?S.RIGHT[j]-S.RIGHT[1]:0)+(far>1?S.RIGHT[1]-(nx+w/2*S.K):far*(S.RIGHT[1]-(nx+w/2*S.K)));
          const X=v=>flip<0?1-(v-x0)/(x1-x0):(v-x0)/(x1-x0),Y=v=>1-(ny-v)/(h*S.K),a=X(g(j=>P.eNo[j][0])),b=X(g(j=>P.eFo[j][0])),e=g(j=>Math.min(P.eNo[j][1],P.eNi[j][1],P.eFi[j][1],P.eFo[j][1]));
          c.mesh.scale.x=(x1-x0)/S.K*U;c.mesh.position.x=((x0+x1)/2-nx)/S.K*U*flip;rig.face=[Math.min(a,b),Y(e),Math.max(a,b),Y(g(j=>P.nose[j][1])+70)]}}
      if(far>0)drawReach(far,flip,R.at.near);
      return box;
    }
  };
  return rig;
}
