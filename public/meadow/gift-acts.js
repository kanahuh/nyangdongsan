import * as THREE from 'three';

// Other cats use the original lying pose. Only the mouth is redrawn, so the
// coat, body and wrapper cannot change between licks. The strip of 48 mouths
// sits below the body in the same image.
const w=412, h=228, baseline=206, unit=155.4578516885812;
const lip={x:260,y:125,w:36,h:30,row:11}, lipTop={gon:96,ral:88,jam:112};   // 곤지는 고개를 더 들고 먹는다
const licks=[[.23,.34],[.68,.36],[1.5,.33],[1.93,.34],[2.38,.36],[3.28,.36],[3.76,.34],[4.5,.33],[4.93,.35],[5.39,.36]];

function show(c,texture,w,h) {
  const u=c.mesh.material.uniforms;
  c.seatedStart=null;c.restMoving=false;c.restFacing=null;c.tongue.visible=false;
  u.page.value=texture;
  u.rect.value.set(0,0,w,h);
  u.pixels.value.set(w,h);
  for(const name of ['dark','ginger','cream'])u[name].value.set(0,0,0);
  u.blink.value=0;u.turn.value=0;u.lap.value=-1;u.sway.value.x=0;
  c.mesh.scale.set(w/unit,h/unit,1);
}

function mouth(t) {
  const soft=v=>{v=Math.min(1,Math.max(0,v));return v*v*(3-2*v);};
  for(const [start,length] of licks){
    if(t<start)break;
    const z=(t-start)/length;
    if(z>=1)continue;
    return z<.43 ? Math.round(24*soft(z/.43)) : Math.round(24*(1+soft((z-.54)/.46)))%48;
  }
  return 0;
}

// Gonji #18. Approved WebP frame starts in ms. Positive tiles are tongue
// positions, negative tiles close and reopen the eyes. Zero is the intact loaf.
const gonSnackFrames=[
  [0,0],[256,2],[272,5],[288,8],[304,12],[320,16],[336,20],[352,22],[368,24],
  [432,25],[448,27],[464,30],[480,33],[496,37],[512,41],[528,44],[544,46],[560,0],
  [704,2],[720,4],[736,7],[752,11],[768,14],[784,18],[800,21],[816,23],[832,24],
  [896,25],[912,27],[928,30],[944,33],[960,37],[976,40],[992,43],[1008,46],[1024,47],
  [1040,0],[1520,1],[1536,4],[1552,7],[1568,11],[1584,15],[1600,19],[1616,22],[1632,24],
  [1696,25],[1712,27],[1728,30],[1744,34],[1760,37],[1776,41],[1792,44],[1808,47],[1824,0],
  [1952,1],[1968,4],[1984,7],[2000,11],[2016,15],[2032,19],[2048,22],[2064,24],[2128,25],
  [2144,26],[2160,29],[2176,32],[2192,36],[2208,40],[2224,43],[2240,46],[2256,47],[2272,0],
  [2400,1],[2416,3],[2432,6],[2448,10],[2464,14],[2480,17],[2496,20],[2512,23],[2528,24],
  [2592,25],[2608,27],[2624,29],[2640,32],[2656,36],[2672,39],[2688,42],[2704,45],[2720,47],
  [2736,0],[3296,1],[3312,3],[3328,5],[3344,9],[3360,13],[3376,16],[3392,20],[3408,22],
  [3424,24],[3504,26],[3520,28],[3536,31],[3552,35],[3568,38],[3584,42],[3600,44],[3616,47],
  [3632,0],[3776,1],[3792,3],[3808,6],[3824,10],[3840,14],[3856,17],[3872,21],[3888,23],
  [3904,24],[3968,26],[3984,28],[4000,31],[4016,35],[4032,38],[4048,42],[4064,45],[4080,47],
  [4096,0],[4528,2],[4544,5],[4560,9],[4576,13],[4592,17],[4608,21],[4624,23],[4640,24],
  [4704,26],[4720,28],[4736,32],[4752,36],[4768,39],[4784,43],[4800,46],[4816,47],[4832,0],
  [4944,1],[4960,2],[4976,5],[4992,9],[5008,13],[5024,16],[5040,20],[5056,22],[5072,24],
  [5136,25],[5152,27],[5168,29],[5184,33],[5200,36],[5216,40],[5232,43],[5248,46],[5264,47],
  [5280,0],[5408,1],[5424,3],[5440,6],[5456,9],[5472,13],[5488,17],[5504,20],[5520,22],
  [5536,24],[5600,25],[5616,26],[5632,29],[5648,32],[5664,35],[5680,39],[5696,42],[5712,45],
  [5728,47],[5744,0],[6000,-1],[6031,-2],[6062,-3],[6093,-4],[6124,-5],[6155,-6],[6186,-7],
  [6217,-8],[6248,-9],[6279,-10],[6310,-11],[6341,-12],[6372,-13],[6757,-12],[6795,-11],[6833,-10],
  [6871,-9],[6909,-8],[6947,-7],[6985,-6],[7023,-5],[7061,-4],[7099,-3],[7137,-2],[7175,-1],
  [7213,0]
];

// Both halves use their own full loaf and mouth anchor. No cat is flipped.
// Coordinates refer to the source sheet at its native resolution.
const snackLayout={
  ses:{
    w:1648,h:912,
    1:{origin:[333,257],lip:[1040,500,144,120,912,11,0]},
    80:{origin:[420,250],lip:[453,478,144,120,912,11,0]}
  },
  gon:{
    w:1312,h:704,
    1:{origin:[0,0],lip:[812,254,128,106,704,10,1],eye:[696,148,276,152,1234,4,1]},
    80:{origin:[256,0],lip:[367,241,128,106,704,10,1],eye:[340,146,276,152,1234,4,1]}
  }
};
function snackTile(id,seconds){
  return id==='gon'?gonSnackFrames.findLast(([at])=>at<=seconds*1000+1e-6)[1]:mouth(seconds);
}
function paintSnack(page,id,n,tile){
  const {image,pen}=page, layout=snackLayout[id],{w,h}=layout;
  const offset=n===80?w:0;
  if(page.pose!==n){
    pen.clearRect(0,0,w,h);
    pen.drawImage(image,offset,0,w,h,0,0,w,h);
    page.pose=n;page.tile=0;
  }
  if(tile===page.tile)return;
  const replace=(key,restore)=>{
    const [x,y,tw,th,top,cols,first]=key>0?layout[n].lip:layout[n].eye;
    const i=Math.abs(key)-first;
    const sx=restore?x:i%cols*tw, sy=restore?y:top+Math.floor(i/cols)*th;
    pen.clearRect(x,y,tw,th);
    pen.drawImage(image,offset+sx,sy,tw,th,x,y,tw,th);
  };
  if(page.tile&&(!tile||tile*page.tile<0))replace(page.tile,true);
  if(tile)replace(tile,false);
  page.tile=tile;
}
function drawLoafSnack(c,image,loaf){
  const id=c.art.id,n=c.act.snack;
  const {w,h}=snackLayout[id],tile=snackTile(id,c.act.t);
  let page=c.churuPage;
  if(page?.image!==image){
    page?.texture.dispose();
    const canvas=document.createElement('canvas');
    canvas.width=w;canvas.height=h;
    const pen=canvas.getContext('2d'),texture=new THREE.CanvasTexture(canvas);
    texture.premultiplyAlpha=true;
    page=c.churuPage={image,pen,texture};
  }
  if(page.pose!==n||page.tile!==tile){
    paintSnack(page,id,n,tile);
    page.texture.needsUpdate=true;
  }
  show(c,page.texture,w,h);
  const u=c.mesh.material.uniforms;
  u.useWalkRig.value=false;u.swish.value=0;
  const {px,w:cw,h:ch,inset}=loaf[id][n];
  const [x,y]=snackLayout[id][n].origin;
  c.mesh.scale.set(w*px,h*px,1);
  c.mesh.position.set((w/2-x-cw/2)*px,-(h-y-ch+inset)*px,0);
  c.frame=13;c.composite=true;
  return true;
}

export function drawChuru(c,loaf) {
  const a=c.act,image=c.art.churu?.image;
  if(!image||a?.g.k!=='churu'||c.transition?.length)return false;
  if(a.snack){
    if(c.art.id==='ses'&&a.t>=6)return false;
    return drawLoafSnack(c,image,loaf);
  }
  if(a.t>=6)return false;
  const d=image.width/w;   // 저장 배율. 좌표는 모두 1배 기준이다.
  let page=c.churuPage;
  if(page?.image!==image){
    page?.texture.dispose();
    const canvas=document.createElement('canvas');
    canvas.width=w*d;canvas.height=h*d;
    page=c.churuPage={image,pen:canvas.getContext('2d',{willReadFrequently:true}),texture:new THREE.CanvasTexture(canvas),mouth:-1};
    page.pen.scale(d,d);
    page.pen.drawImage(image,0,0,w*d,h*d,0,0,w,h);
  }
  const f=mouth(a.t);
  if(f!==page.mouth){
    const {x,row}=lip, y=lipTop[c.art.id] ?? lip.y;
    page.pen.clearRect(x,y,lip.w,lip.h);
    page.pen.drawImage(image,x*d,y*d,lip.w*d,lip.h*d,x,y,lip.w,lip.h);
    if(f)page.pen.drawImage(image,f%row*lip.w*d,(h+Math.floor(f/row)*lip.h)*d,lip.w*d,lip.h*d,x,y,lip.w,lip.h);
    page.texture.needsUpdate=true;
    page.mouth=f;
  }
  show(c,page.texture,w,h);
  c.frame=13;c.composite=true;
  c.mesh.position.set(-.085,-(h-baseline)/unit,0);
  return true;
}

// The cat stands on the tray that was placed, so the tray never changes shape.
// Eight positions of the forepaws sit below the body in the same image.
const W=468, H=306;
const paws={jam:[202, 230, 190, 46],
  gon:[206, 230, 194, 46],
  ses:[178, 196, 210, 86],
  ral:[192, 204, 188, 73]};

export function drawScratch(c) {
  const a=c.act, image=c.art.scratch?.image;
  if(!image || a?.g.k!=='scratch' || c.transition?.length)return false;
  const [x,y,w,h]=paws[c.art.id];
  const d=image.width/W;
  let page=c.scratchPage;
  if(page?.image!==image){
    page?.texture.dispose();
    const canvas=document.createElement('canvas');
    canvas.width=W*d;canvas.height=H*d;
    page=c.scratchPage={image,pen:canvas.getContext('2d',{willReadFrequently:true}),texture:new THREE.CanvasTexture(canvas),paws:-1};
    // Filter the fur with its coverage. Cleared canvas pixels contain transparent black.
    page.texture.premultiplyAlpha=true;
    page.pen.scale(d,d);
    page.pen.drawImage(image,0,0,W*d,H*d,0,0,W,H);
  }
  // Three strokes, a short pause, then four more.
  const t=Math.min(5,a.t), cycle=t<2.02 ? t/.68 : t<2.39 ? 3 : 3+(t-2.39)/.65;
  const n=Math.round(3.5*(1-Math.cos(cycle*Math.PI*2)));
  if(n!==page.paws){
    // The top two rows of Ssesse's patch hold a stray line from shoulder to nose.
    const skip=c.art.id==='ses'?2:0;
    page.pen.clearRect(x,y+skip,w,h-skip);
    page.pen.drawImage(image,n%2*(w+6)*d,(H+4+(n>>1)*(h+6)+skip)*d,w*d,(h-skip)*d,x,y+skip,w,h-skip);
    page.texture.needsUpdate=true;
    page.paws=n;
  }
  show(c,page.texture,W,H);
  c.frame=49;c.composite=false;
  c.mesh.position.set(0,-36/unit,0);
  return true;
}

// Image layout: the two cup heights occupy rows 0 and 228.
// Legacy sheets share 48 patches. The 4x dual sheet stores 48 per cup in 4 rows.

const waterW=412,waterH=228,waterBase=206,waterUnit=155.4578516885812
const waterLip={x:233,y:[119,131],w:36,h:30,columns:11}

function waterMouth(t) {
  const soft=u=>{u=Math.min(1,Math.max(0,u));return u*u*(3-2*u)}
  // This clock matches waterRipple(), including its break after six sips.
  const beat=(t-.34)*2.45
  if(beat<0||beat>=13||Math.floor(beat)===6)return 0
  const z=beat%1
  return z<.4?Math.round(24*soft((z-.035)/.365)):
    Math.round(24*(1+soft((z-.48)/.41)))%48
}

export function drawLaps(c) {
  const a=c.act,g=a?.g,image=c.art.bowl?.image
  if(g?.k!=='bowl'||!image||a.t>=6||c.transition?.length)return false
  const variant=g.e===1?1:0
  // Keep the compositor at the sheet's native resolution. Only the mesh
  // and its contact points use the original 412 × 228 board coordinates.
  const width=image.width,scale=width/waterW,height=waterH*scale
  const dual=scale===4&&image.height===2*height+4*waterLip.h*scale
  if(!Number.isInteger(scale)||scale<1||!dual&&image.height!==2*height+5*waterLip.h*scale)return false
  let page=c.bowlPage
  if(!page||page.scale!==scale){
    const canvas=document.createElement('canvas')
    canvas.width=width;canvas.height=height
    const pen=canvas.getContext('2d')
    if(!pen)return false
    page?.texture.dispose()
    page=c.bowlPage={pen,scale,texture:new THREE.CanvasTexture(canvas),variant:-1,mouth:-1}
    page.texture.anisotropy=2
    page.texture.premultiplyAlpha=true
  }
  const pen=page.pen,srcY=variant*height,f=waterMouth(a.t)
  if(page.variant!==variant||page.image!==image){
    pen.clearRect(0,0,width,height)
    pen.drawImage(image,0,srcY,width,height,0,0,width,height)
    page.variant=variant;page.image=image;page.mouth=-1
  }
  if(page.mouth!==f){
    const {columns}=waterLip,x=(dual?244:waterLip.x)*scale,y=waterLip.y[variant]*scale
    const w=(dual?17:waterLip.w)*scale,h=waterLip.h*scale
    const idx=f+(dual?48*variant:0),cols=dual?24:columns
    pen.clearRect(x,y,w,h)
    pen.drawImage(image,x,srcY+y,w,h,x,y,w,h)
    if(f)pen.drawImage(image,idx%cols*w,2*height+Math.floor(idx/cols)*h,w,h,x,y,w,h)
    page.texture.needsUpdate=true
    page.mouth=f
  }
  const m=c.mesh,u=m.material.uniforms
  c.seatedStart=null;c.restMoving=false;c.restFacing=null
  c.tongue.visible=false;c.frame=12;c.composite=false
  u.page.value=page.texture
  u.rect.value.set(0,0,width,height);u.pixels.value.set(width,height)
  for(const name of ['dark','ginger','cream'])u[name].value.set(0,0,0)
  u.blink.value=0;u.turn.value=0;u.lap.value=Math.min(f,48-f)/24
  if(u.sway)u.sway.value.x=0
  // The real gift stays on the ground. Align the tongue with its ripple centre.
  const surface=(variant?.435:.449)-.5
  const dx=g.m.scale.x*surface+(waterW*.5-252-.5)/waterUnit
  m.scale.set(waterW/waterUnit,waterH/waterUnit,1)
  m.position.set(dx,-(waterH-waterBase)/waterUnit,0)
  return true
}

// Append this file inside gift-acts.js. It shares THREE, show() and unit with the other gifts.
// Paw and body layers are kept apart so that the selected peanut always passes under the paws.
const nutCells = {
  jam: {"53":{"row":1,"col":2,"top":67,"ax":280,"ay":196},"54":{"row":1,"col":3,"top":67,"ax":280,"ay":196},"55":{"row":2,"col":0,"top":67,"ax":280,"ay":196},"56":{"row":2,"col":1,"top":67,"ax":280,"ay":196},"57":{"row":0,"col":0,"top":99},"58":{"row":0,"col":1,"top":100},"59":{"row":0,"col":2,"top":104},"60":{"row":0,"col":3,"top":93,"hx":324,"hy":194},"62":{"row":1,"col":0,"top":60,"hx":312,"hy":169},"63":{"row":1,"col":1,"top":48,"hx":313,"hy":161}},
  gon: {"53":{"row":1,"col":2,"top":47,"ax":286,"ay":184},"54":{"row":1,"col":3,"top":47,"ax":286,"ay":184},"55":{"row":2,"col":0,"top":47,"ax":286,"ay":184},"56":{"row":2,"col":1,"top":47,"ax":286,"ay":184},"57":{"row":0,"col":0,"top":38},"58":{"row":0,"col":1,"top":38},"59":{"row":0,"col":2,"top":47},"60":{"row":0,"col":3,"top":85,"hx":345,"hy":194},"62":{"row":1,"col":0,"top":31,"hx":324,"hy":125},"63":{"row":1,"col":1,"top":31,"hx":324,"hy":126}},
  ses: {"53":{"row":1,"col":2,"top":54,"ax":284,"ay":190},"54":{"row":1,"col":3,"top":54,"ax":284,"ay":190},"55":{"row":2,"col":0,"top":54,"ax":284,"ay":190},"56":{"row":2,"col":1,"top":54,"ax":284,"ay":190},"57":{"row":0,"col":0,"top":73},"58":{"row":0,"col":1,"top":75},"59":{"row":0,"col":2,"top":85},"60":{"row":0,"col":3,"top":98,"hx":317,"hy":194},"62":{"row":1,"col":0,"top":45,"hx":308,"hy":149},"63":{"row":1,"col":1,"top":40,"hx":309,"hy":152}},
  ral: {"53":{"row":1,"col":2,"top":65,"ax":279,"ay":192},"54":{"row":1,"col":3,"top":65,"ax":279,"ay":192},"55":{"row":2,"col":0,"top":65,"ax":279,"ay":192},"56":{"row":2,"col":1,"top":65,"ax":279,"ay":192},"57":{"row":0,"col":0,"top":75},"58":{"row":0,"col":1,"top":75},"59":{"row":0,"col":2,"top":82},"60":{"row":0,"col":3,"top":101,"hx":335,"hy":194},"62":{"row":1,"col":0,"top":43,"hx":317,"hy":146},"63":{"row":1,"col":1,"top":42,"hx":316,"hy":147}}
};
// 옆걸음 그림에서 몸 가운데와 발바닥 선으로부터 입까지의 거리. 문 채로 걸어도 평소와 같은 몸을 쓴다.
const nutMouth = {jam:[146,-202], gon:[153,-215], ses:[134,-203], ral:[129,-184]};
const nutW = 680, nutH = 444, nutLine = 418;
const nutHulls = new WeakMap();

// d: 저장 배율. 네 칸 폭이 1728이면 1배, 새로 그린 시트는 더 크다. 아래 좌표는 모두 1배 기준이다.
function nutCanvas(c, d) {
  if (c.nutPage?.d !== d) {
    c.nutPage?.texture.dispose();
    const canvas = document.createElement('canvas');
    canvas.width = nutW*d;
    canvas.height = nutH*d;
    const texture = new THREE.CanvasTexture(canvas);
    texture.anisotropy = 2;
    const pen = canvas.getContext('2d');
    pen.scale(d,d);
    c.nutPage = {pen, texture, d};
  }
  return c.nutPage;
}

// For each column keep its first and last opaque texel. Rotation changes which end touches the grass.
function nutHull(image) {
  if (nutHulls.has(image)) return nutHulls.get(image);
  const {width:w,height:h} = image;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const pen = canvas.getContext('2d');
  pen.drawImage(image,0,0);
  const data = pen.getImageData(0,0,w,h).data, points = [];
  for (let x=0; x<w; x++) {
    let lo=h, hi=-1;
    for (let y=0; y<h; y++) {
      if (data[(y*w+x)*4+3] < 100) continue;
      lo=Math.min(lo,y);
      hi=y;
    }
    if (hi>=0) points.push([x+.5-w/2,lo-h/2],[x+.5-w/2,hi+1-h/2]);
  }
  nutHulls.set(image,points);
  return points;
}

function nutFloor(image, angle, scale) {
  const s=Math.sin(angle), c=Math.cos(angle);
  let bottom=0;
  for (const [x,y] of nutHull(image)) bottom=Math.max(bottom,x*s+y*c);
  return nutLine-bottom*scale;
}

function nutIndex(t) {
  if (t<2.28) {
    const dt=t-(t<1.28 ? .51 : 1.88);
    return dt<-.17 ? 57 : dt<0 ? 58 : dt<.16 ? 59 : dt<.28 ? 58 : 57;
  }
  if (t<3.46) return 60;
  if (t<3.81) return 61;
  if (t<4.98) return 62+Math.floor((t-3.81)/.23)%2;
  const z=t-4.98;
  if (z<.42 || (z>1.58 && z<=1.95) || z>=2.98) return 53;
  return 53+Math.floor((z-(z<1.95 ? .42 : 1.95))/.115)%4;
}

export function drawNut(c, sheets) {
  const a=c.act, g=a?.g, {id,nut,daily}=c.art;
  if (g?.k!=='peanut' || c.transition?.length || !nut?.image || !nutCells[id]) return false;
  const food=g.m?.material?.map?.image;
  if (!food?.width || !food.height) return false;

  const t=a.t, n=nutIndex(t), carrying=t>=3.81 && t<4.98, stepping=carrying || t>=2.28 && t<3.08;
  const walking=stepping && sheets[id+'-walk2']?.frames[120];
  const d=nut.image.width/1728, {pen,texture}=nutCanvas(c,walking ? Math.max(d,3.5) : d);
  const body=nutCells[id][n===61 ? 60 : n];
  const scale=.76*unit/food.width;
  const roll=(start,duration)=>1-(1-THREE.MathUtils.clamp((t-start)/duration,0,1))**2;
  const push=roll(.51,.65), follow=roll(1.88,1.18);
  const start=((g.x-a.x0)*a.rx+(g.z-a.z0)*a.rz)*unit;
  const moved=((c.x-a.x0)*a.rx+(c.z-a.z0)*a.rz)*unit;
  const lead=start+(26*push+62*follow)*.0131*unit-moved;
  // One cycle of eight full-size steps or two cycles of the legacy four.
  const beat=carrying ? (t-3.81)*(walking?6:3) : (t-2.28)*10;
  const step=stepping ? (walking ? 120 : 40)+Math.floor(beat)%(walking?8:4) : 0;
  const sheet=step && sheets[id+(walking?'-walk2':'-daily')];
  const image=walking ? c.art.walk2?.image : daily?.image;
  const cell=step && image && sheet?.frames[step];
  let cx=nutW/2, fx=cx+lead, angle=(push+follow)*Math.PI;
  let fy=nutFloor(food,angle,scale), shadow=1;

  if (n<57) {
    // Steady while kicking. Release the peanut where endAct() will place it.
    fx=cx+body.ax-216;
    fy=nutLine+body.ay-252;
    const drop=THREE.MathUtils.smoothstep(t,8.09,8.38);
    fx+=(cx+.56*unit-fx)*drop;
    fy+=(nutFloor(food,0,scale)-fy)*drop;
    angle=.01*(1-drop);
    shadow=drop;
  } else if (n<=60) {
    cx+=start-160;
  } else {
    const lift=THREE.MathUtils.smoothstep(t,3.46,3.81);
    fx=cx+body.hx-238;
    fy=nutLine+body.hy-222;
    angle=-.215*lift;
    shadow=0;
    if (n===61) {
      fx+=(cx+lead-fx)*(1-lift);
      cx+=start-160;
      fy=nutFloor(food,angle,scale)-2*lift;
      shadow=1-lift*.48;
    } else if (cell) {
      fx=cx+nutMouth[id][0]+20;
      fy=nutLine+nutMouth[id][1]+8;
      angle=.12;
    }
  }

  const x=Math.round(cx)-216, y=nutLine-252;
  let top=Math.max(0,y+body.top-5);
  const side=t<3.1 || carrying ? 0 : 100;
  pen.clearRect(0,0,nutW,nutH);
  if (shadow>0) {
    pen.save();
    pen.translate(fx,nutLine);
    pen.scale(scale*food.width*.56*(1-.27*Math.abs(Math.sin(angle))),9);
    const fade=pen.createRadialGradient(0,0,0,0,0,1);
    fade.addColorStop(0,'rgba(59,42,19,.32)');
    fade.addColorStop(1,'rgba(59,42,19,0)');
    pen.fillStyle=fade;
    pen.globalAlpha=shadow;
    pen.fillRect(-1,-1,2,2);
    pen.restore();
  }

  if (cell?.[7]) {
    const [,,w,h,bw,,,joined]=cell;
    // Native pixels to the 1x gift canvas. Both rectangles share one transform and foot line.
    const pixels=bw*.0131*unit/w;
    const baseline=h-sheet.footInsets[step];
    top=Math.max(0,Math.floor(nutLine-baseline*pixels)-2);
    pen.save();
    pen.translate(cx,nutLine);
    pen.scale(joined.flip?-pixels:pixels,pixels);
    for(const [sx,sy,pw,ph,dx,dy] of joined.parts)
      pen.drawImage(image,sx,sy,pw,ph,dx-w/2,dy-baseline,pw,ph);
    pen.restore();
  } else if (cell) {
    const [sx,sy,w,h]=cell;
    const inset=sheet.footInsets?.[step] ?? 3;
    const bottom=nutLine+inset;
    top=Math.max(0,bottom-h-2);
    pen.drawImage(daily.image,sx,sy,w,h,Math.round(cx-w/2),bottom-h,w,h);
  } else {
    pen.drawImage(nut.image,body.col*432*d,body.row*264*d,432*d,264*d,x,y,432,264);
  }
  pen.save();
  pen.translate(fx,fy);
  pen.rotate(angle);
  pen.drawImage(food,-food.width*scale/2,-food.height*scale/2,food.width*scale,food.height*scale);
  pen.restore();
  if (n<57) pen.drawImage(nut.image,(n-53)*432*d,792*d,432*d,264*d,x,y,432,264);
  texture.needsUpdate=true;
  show(c,texture,nutW,nutH);
  c.mesh.material.uniforms.rect.value.set(side,top,nutW-2*side,nutH-top);
  c.mesh.scale.set((nutW-2*side)/unit,(nutH-top)/unit,1);
  c.mesh.position.set(0,(nutLine-nutH)/unit,0);
  c.frame=cell ? step : n;
  c.composite=true;
  return true;
}

// Only the side-on pounce is drawn facing right. Directional steps, the
// turn into the hunt, and the seat afterwards all have their own artwork.
export function drawHunt(c) {
  const a=c.act;
  if (!a || a.dash || a.t>=2.9 || c.transition?.length ||
      (a.g.k!=='mouse' && a.g.k!=='toy')) return;
  if (c.dir<0) c.mesh.scale.x*=-1;
}
