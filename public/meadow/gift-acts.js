import * as THREE from 'three';

// One lying drawing per cat holds the treat. Only the mouth is redrawn, so the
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

export function drawChuru(c) {
  const a=c.act, image=c.art.churu?.image;
  if(!image || a?.g.k!=='churu' || a.t>=6 || c.transition?.length)return false;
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
  const d=image.width/W, px=v=>Math.round(v*d);   // whole pixels keep the fur sharp at any sheet size
  let page=c.scratchPage;
  if(page?.image!==image){
    page?.texture.dispose();
    const canvas=document.createElement('canvas');
    canvas.width=px(W);canvas.height=px(H);
    page=c.scratchPage={image,pen:canvas.getContext('2d',{willReadFrequently:true}),texture:new THREE.CanvasTexture(canvas),paws:-1};
    // Filter the fur with its coverage. Cleared canvas pixels contain transparent black.
    page.texture.premultiplyAlpha=true;
    page.pen.drawImage(image,0,0);
  }
  // Three strokes, a short pause, then four more.
  const t=Math.min(5,a.t), cycle=t<2.02 ? t/.68 : t<2.39 ? 3 : 3+(t-2.39)/.65;
  const n=Math.round(3.5*(1-Math.cos(cycle*Math.PI*2)));
  if(n!==page.paws){
    // The top two rows of Ssesse's patch hold a stray line from shoulder to nose.
    const skip=c.art.id==='ses'?2:0;
    const left=px(x), cut=px(skip), top=px(y)+cut, wide=px(x+w)-left, tall=px(y+h)-top;
    page.pen.clearRect(left,top,wide,tall);
    page.pen.drawImage(image,px(n%2*(w+6)),px(H+4+(n>>1)*(h+6))+cut,wide,tall,left,top,wide,tall);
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
// Three drawings of the hug (53·54·56) from a 1536-wide original. The lower row holds
// the paws and the kicking foot, which close over the peanut.
const kickCell = {w:1020,h:750,x:230/3.5556,y:168/3.5556,scale:1/3.5556,col:[0,1,0,2]};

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

// The upper lip of ses-walk2, in native pixels from nutMouth. It covers what she bites.
const lips = {ses:[[-34,-14],[-22,-4],[-10,0],[0,2],[12,0],[20,-5],[24,-8],[29,-9],[34,-20],[38,-32],[34,-48],[4,-66],[-34,-60]]};

// Stops walking at 4.98, lets the peanut drop, and lies down with it at `hug`.
const hug = 5.68;

function nutIndex(t) {
  if (t<2.28) {
    const dt=t-(t<1.28 ? .51 : 1.88);
    return dt<-.17 ? 57 : dt<0 ? 58 : dt<.16 ? 59 : dt<.28 ? 58 : 57;
  }
  if (t<3.46) return 60;
  if (t<3.81) return 61;
  if (t<hug) return 62+Math.floor((Math.min(t,4.97)-3.81)/.23)%2;
  const z=t-hug;
  if (z<.42 || (z>1.58 && z<=1.95) || z>=2.98) return 53;
  return 53+Math.floor((z-(z<1.95 ? .42 : 1.95))/.115)%4;
}

function drawKick(pen, image, n, x, y, row) {
  const {w,h,scale,col}=kickCell;
  pen.drawImage(image,col[n-53]*w,row*h,w,h,x+kickCell.x,y+kickCell.y,w*scale,h*scale);
}

export function drawNut(c, sheets) {
  const a=c.act, g=a?.g, {id,nut,daily}=c.art;
  if (g?.k!=='peanut' || c.transition?.length || !nut?.image || !nutCells[id]) return false;
  const food=g.m?.material?.map?.image;
  if (!food?.width || !food.height) return false;

  const t=a.t, n=nutIndex(t), carrying=t>=3.81 && t<hug, stepping=carrying || t>=2.28 && t<3.08;
  const walking=stepping && sheets[id+'-walk2']?.frames[120];
  const d=nut.image.width/1728, {pen,texture}=nutCanvas(c,walking || n<57 && c.art.kick ? Math.max(d,3.5) : d);
  const body=nutCells[id][n===61 ? 60 : n];
  const scale=.76*unit/food.width;
  const roll=(start,duration)=>1-(1-THREE.MathUtils.clamp((t-start)/duration,0,1))**2;
  const push=roll(.51,.65), follow=roll(1.88,1.18);
  const start=((g.x-a.x0)*a.rx+(g.z-a.z0)*a.rz)*unit;
  const moved=((c.x-a.x0)*a.rx+(c.z-a.z0)*a.rz)*unit;
  const lead=start+(26*push+62*follow)*.0131*unit-moved;
  // One cycle of eight full-size steps or two cycles of the legacy four.
  const beat=carrying ? (Math.min(t,4.97)-3.81)*(walking?6:3) : (t-2.28)*10;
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
    const drop=THREE.MathUtils.smoothstep(t,hug+3.11,hug+3.4);
    fx+=(cx+.56*unit-fx)*drop;
    fy+=(nutFloor(food,0,scale)-fy)*drop;
    angle=.01*(1-drop);
    shadow=drop;
    // The paws draw it in from where it landed.
    const reach=THREE.MathUtils.smoothstep(t,hug,hug+.2);
    if(reach<1){
      const [lx,ly]=[cx+nutMouth[id][0]+45,nutFloor(food,0,scale)];
      fx=lx+(fx-lx)*reach;
      fy=ly+(fy-ly)*reach;
      shadow=1-reach;
    }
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
      // She bites the narrow waist under her upper lip. Then it falls and bounces once.
      const fall=THREE.MathUtils.clamp((t-5.04)/.3,0,1), u=THREE.MathUtils.clamp((t-5.34)/.2,0,1);
      angle=.16*(1-fall)+.12*Math.sin(Math.PI*u);
      const from=nutLine+nutMouth[id][1]+3;
      fx=cx+nutMouth[id][0]+6+39*fall;
      fy=from+(nutFloor(food,angle,scale)-from)*fall*fall-13*Math.sin(Math.PI*u);
      shadow=fall*fall;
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

  const peanut=() => {
    pen.save();
    pen.translate(fx,fy);
    pen.rotate(angle);
    pen.drawImage(food,-food.width*scale/2,-food.height*scale/2,food.width*scale,food.height*scale);
    pen.restore();
  };
  const bite=carrying && cell?.[7] && t<5.04 && lips[id];
  if (cell?.[7]) {
    const [,,w,h,bw,,,joined]=cell;
    // Native pixels to the 1x gift canvas. Both rectangles share one transform and foot line.
    const pixels=bw*.0131*unit/w;
    const baseline=h-sheet.footInsets[step];
    top=Math.max(0,Math.floor(nutLine-baseline*pixels)-2);
    pen.save();
    pen.translate(cx,nutLine);
    pen.scale(joined.flip?-pixels:pixels,pixels);
    const paint=() => {
      for(const [sx,sy,pw,ph,dx,dy] of joined.parts)
        pen.drawImage(image,sx,sy,pw,ph,dx-w/2,dy-baseline,pw,ph);
    };
    paint();
    if (bite) {
      pen.save();
      pen.setTransform(1,0,0,1,0,0);
      pen.scale(pen.canvas.width/nutW,pen.canvas.height/nutH);
      peanut();
      pen.restore();
      pen.beginPath();
      for(const [lx,ly] of bite) pen.lineTo(nutMouth[id][0]/pixels+lx,nutMouth[id][1]/pixels+ly);
      pen.clip();
      paint();
    }
    pen.restore();
  } else if (cell) {
    const [sx,sy,w,h]=cell;
    const inset=sheet.footInsets?.[step] ?? 3;
    const bottom=nutLine+inset;
    top=Math.max(0,bottom-h-2);
    pen.drawImage(daily.image,sx,sy,w,h,Math.round(cx-w/2),bottom-h,w,h);
  } else if (n<57 && c.art.kick) {
    drawKick(pen,c.art.kick.image,n,x,y,0);
  } else {
    pen.drawImage(nut.image,body.col*432*d,body.row*264*d,432*d,264*d,x,y,432,264);
  }
  if (!bite) peanut();
  if (n<57 && c.art.kick) drawKick(pen,c.art.kick.image,n,x,y,1);
  else if (n<57) pen.drawImage(nut.image,(n-53)*432*d,792*d,432*d,264*d,x,y,432,264);
  texture.needsUpdate=true;
  show(c,texture,nutW,nutH);
  c.mesh.material.uniforms.rect.value.set(side,top,nutW-2*side,nutH-top);
  c.mesh.scale.set((nutW-2*side)/unit,(nutH-top)/unit,1);
  c.mesh.position.set(0,(nutLine-nutH)/unit,0);
  c.frame=cell ? step : n;
  c.composite=true;
  return true;
}

// The mouse remains a separate object. Butterfly hunting keeps its existing animation.
const huntRects = {
  jam: [[2,2,345,139,-0.12221962283424248,-0.03859567036870815],[512,2,344,139,-0.11900331697018347,-0.03859567036870815],[1022,2,343,139,-0.11578701110612445,-0.03859567036870815],[1532,2,359,239,0.0064326117281180255,-0.03859567036870815],[2,317,417,231,0,-0.03859567036870815],[512,317,418,189,0.009648917592177038,-0.032163058640590124],[1022,317,324,245,-0.032163058640590124,-0.03859567036870815]],
  gon: [[2,632,373,167,-0.07075872900929828,-0.03859567036870815],[512,632,373,167,-0.07075872900929828,-0.03859567036870815],[1022,632,372,167,-0.06754242314523927,-0.03859567036870815],[1532,632,412,275,0.009648917592177038,-0.032163058640590124],[2,947,444,226,0.009648917592177038,-0.03859567036870815],[512,947,444,223,0.009648917592177038,-0.032163058640590124],[1022,947,358,277,0.0064326117281180255,-0.032163058640590124]],
  ses: [[2,1262,332,138,-0.09005656419365235,-0.03859567036870815],[512,1262,331,138,-0.08684025832959334,-0.03859567036870815],[1022,1262,333,138,-0.09327287005771137,-0.03859567036870815],[1532,1262,322,236,0.0064326117281180255,-0.03859567036870815],[2,1577,376,214,0.0064326117281180255,-0.03859567036870815],[512,1577,376,184,0.0064326117281180255,-0.032163058640590124],[1022,1577,263,240,0.019297835184354076,-0.03859567036870815]],
  ral: [[2,1892,313,132,-0.07075872900929828,-0.03859567036870815],[512,1892,312,132,-0.06754242314523927,-0.03859567036870815],[1022,1892,314,132,-0.0739750348733573,-0.03859567036870815],[1532,1892,313,229,0.0032163058640590127,-0.03859567036870815],[2,2207,376,215,0.0064326117281180255,-0.03859567036870815],[512,2207,376,195,0.0064326117281180255,-0.03859567036870815],[1022,2207,294,251,-0.05467719968900322,-0.045028282096826175]]
};
export function drawHunt(c) {
  const a=c.act, k=a?.g?.k, {id,hunt}=c.art;
  if ((k!=='mouse' && k!=='toy') || a.t>=2.9 || c.transition?.length || !hunt?.image || !huntRects[id]) return false;
  const t=a.t;
  // The new crouches still show a cut at the tail. Use the regular crouch until they are redrawn.
  // Ssesse's whole hunt has been redrawn from the reference and lives in her own sheet.
  if (t<1.6 || id==='ses') return false;
  const frame=t<1.6 ? [0,1,0,2][Math.floor(t/.2)%4] : t<1.75 ? 3 : t<2.07 ? 4 : t<2.3 ? 5 : 6;
  const [x,y,w,h,dx,dy]=huntRects[id][frame];
  show(c,hunt,hunt.image.width,hunt.image.height);
  c.mesh.material.uniforms.rect.value.set(x,y,w,h);
  c.mesh.scale.set(w/unit,h/unit,1);
  let dip=0, pull=0;
  if (frame===5) {
    const ease=THREE.MathUtils.smoothstep;
    const reach=ease(t,2.07,2.155)*(1-ease(t,2.20,2.3));
    dip=reach*Math.min(0,.135-(c.jy||0));
    pull=reach*({jam:-.04,gon:-.14,ses:.04,ral:.04}[id]);
  }
  c.mesh.position.set(dx+pull,dy+dip,0);
  c.frame=[36,37,38,23,8,10,9][frame];
  c.composite=false;
  return true;
}
