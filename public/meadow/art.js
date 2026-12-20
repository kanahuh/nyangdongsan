import * as THREE from 'three';
import { sheets } from './frames.js';
import { seatPoses, seatedMotion, seatedRig } from './seated.js';

const loader = new THREE.TextureLoader();
const unit = 0.0131; // Original pose-board units to world units, including Gonji's larger build.
const root = '/meadow/';
const textureCache = new Map();
function load(key) {
  if (!textureCache.has(key)) {
    const task = loader.loadAsync(root + key + '.webp').then(map => {
      if(key.startsWith('gifts/')) map.colorSpace = THREE.SRGBColorSpace;
      map.anisotropy = 2;
      return map;
    }).catch(error => { textureCache.delete(key); throw error; });
    textureCache.set(key, task);
  }
  return textureCache.get(key);
}

export async function coat(id) {
  const art = {id};
  try {
    [art.daily,art.walk,art.rest] = await Promise.all([
      load(id + '-daily'),load(id + '-walk').catch(()=>null),load(id + '-rest').catch(()=>null)
    ]);
  } catch {
    art.portrait = await load(id);
  }
  return art;
}

// Load the larger set only for a cat that is about to use a gift.
export function preparePlay(c) {
  if (c.art.play || c.art.pending) return;
  c.art.pending = load(c.art.id + '-play')
    .then(map => { c.art.play = map; })
    .catch(() => { /* Keep the regular pose and the separate gift visible. */ })
    .finally(() => { c.art.pending = null; });
}

function peanut(t, id) {
  if (t < 2.28) {
    const dt = t - (t < 1.28 ? .51 : 1.88);
    return dt < -.17 ? 57 : dt < 0 ? 58 : dt < .16 ? 59 : dt < .28 ? 58 : 57;
  }
  if (t < 3.06) return 40 + Math.floor((t - 2.28) * 10) % 4;
  if (t < 3.46) return 60;
  if (t < 3.86) return 61;
  if (t < 4.97) return 62 + Math.floor((t - 3.86) * 5 / 1.08) % 2;
  if (t < 5.26) return id === 'gon' ? 53 : 64;
  const z = t - 5.26;
  if (z < .27 || (z >= 1.32 && z <= 1.75) || z >= 2.75) return 53;
  return 53 + Math.floor((z - (z < 1.75 ? .27 : 1.75)) / .115) % 4;
}

// Select a drawing in camera space. Row 40 has its own right-facing walk cycle.
export function walkingView(dx,dz,right) {
  const side=dx*right.x+dz*right.z, forward=dz*right.x-dx*right.z;
  const angle=Math.abs(Math.atan2(side,forward))*180/Math.PI;
  if(angle<22.5)return 112;
  if(angle<67.5)return side<0?104:108;
  if(angle<122)return side<0?100:40;
  return 116;
}

// A step is also the direction of the seated drawing. Each pair is
// [sit, first wash]. A zero keeps the two original sitting frames (0, 16).
const leftStep=105, frontStep=113, rightStep=109;
const seats={
  jam:{105:[70,73],113:[0,45],109:[72,83]},
  gon:{105:[70,73],113:[71,83],109:[0,45]},
  ses:{105:[70,73],113:[71,83],109:[0,45]},
  ral:{105:[70,73],113:[0,83],109:[72,45]}
};
function sideFor(view) {
  if(view===100||view===104)return leftStep;
  if(view===40||view===108)return rightStep;
  return null;
}

// Keep the starting side through the rise, then turn through the front
// only if crossing from one side to the other.
function turn(cuts,from,to) {
  cuts.push([from,.16]);
  if(from===to)return;
  if(from!==frontStep && to!==frontStep)cuts.push([frontStep,.12]);
  cuts.push([to,.13]);
}

function restingPose(c) {
  const {art,state,pose,transition:cuts}=c;
  const moving=state==='walk'||state==='hop';
  const low=pose==='loaf'||pose==='curl';
  const lateral=art.walk?sideFor(c.view):rightStep;
  // When a cat wakes, view already points towards its next destination.
  // Front and rear strides preserve the last side used for lying down.
  if(state==='idle'&&c.onCush!=null)c.restSide=c.slot===1?leftStep:rightStep;
  else if((moving&&!cuts?.length)||state==='idle')c.restSide=lateral??c.restSide;
  const side=c.restSide??(c.dir<0?leftStep:rightStep);
  const originalSeat=art.id==='gon'||art.id==='ses'?rightStep:frontStep;
  const face=low||c.onCush!=null||c.view===116 ? side :
    c.view==null ? originalSeat : lateral??frontStep;
  // Jamjam's original loaf faces left. The other three originals face right.
  const alternate=art.id==='jam' ? side===rightStep : side===leftStep;
  const loaf=alternate?80:1;
  const [sit,wash]=art.rest ? seats[art.id][face] : [0,45];

  // Resolve the generic queue just once, before its first cut is drawn.
  if(cuts?.length&&c.restQueue!==cuts){
    c.restQueue=cuts;
    const steps=[];
    if(state==='idle' && c.restMoving){
      if(art.walk)turn(steps,lateral??face,face);
      if(pose==='curl')steps.push([loaf,.28]);
      cuts.splice(0,cuts.length,...steps);
    }else if(moving && (low||c.restFacing!=null)){
      if(pose==='curl')steps.push([loaf,.25]);
      if(art.walk)turn(steps,low?side:c.restFacing,lateral??frontStep);
      cuts.splice(0,cuts.length,...steps);
    }else if(cuts[0][0]===1){
      cuts[0][0]=loaf;
    }
  }
  c.restMoving=moving;
  if(state==='idle')c.restFacing=face;
  else if(!cuts?.length)c.restFacing=null;
  return {sit,wash,loaf,curl:alternate?82:2};
}

export function frameFor(c, time) {
  let rest;
  if(c.act||c.hunt){
    c.restMoving=false;
    c.restFacing=null;
  }else if(c.art.rest||c.art.id==='jam'){
    rest=restingPose(c);
  }
  if (c.transition?.length) return c.transition[0][0];
  const a = c.act;
  const kind = a?.g.k;
  if (a && c.art.play) {
    const t = a.t;
    if (kind === 'churu' && t < 6) return t % 1.2 < .82 ? 13 : 33;
    if (kind === 'bowl') return 12;
    if (kind === 'scratch') return [49,50,65,52][Math.floor(t / .15) % 4];
    if (kind === 'peanut') return peanut(t, c.art.id);
  }
  const hunt = c.hunt || (kind === 'mouse' || kind === 'toy' ? a : null);
  if (hunt) {
    const t = hunt.t;
    if (t < 1.6) return [36,37,38,37,36,37,39,38][Math.floor(t / .2)];
    if (t < 2.9) return t < 1.75 ? 23 : t < 2.16 ? 8 : t < 2.3 ? 10 : 9;
  }
  if (c.state === 'walk' || c.state === 'hop') return (c.art.walk ? (c.view ?? 40) : 40) + Math.floor(c.step * 6) % 4;
  if (c.state === 'idle' && c.groomT > 0) {
    const t = c.groomT % 2.1;
    const first=rest?.wash??45;
    return first+(t < .36 || t >= 1.6 ? 0 : t < .57 || t >= 1.31 ? 1 : t < .77 || t >= 1.09 ? 2 : 3);
  }
  const phase = (time + c.index * .81) % 5;
  if (c.pose === 'curl') return rest?.curl ?? 2;
  if (c.pose === 'loaf') return rest?.loaf ?? 1;
  if(rest?.sit)return rest.sit;
  return phase > 1.5 && phase < 3.8 ? 16 : 0;
}

// Coordinates in each native drawing. Moving or blinking never flips a resting
// face, changes the outline of a cheek, or replaces the entire coat.
const eyes = {
  // open left/right eye centres followed by the corresponding painted eyelids
  jam:[[91,211,90,211],[199,228,198,228]],
  gon:[[201,64,217,67],[240,59,255,62]],
  ral:[[165,86,169,88],[210,77,213,79]],
  ses:[[190,78,180,82],[225,75,213,78]]
};
const oppositeEyes = {
  jam:[[684,224,683,224],[793,208,792,208]],
  gon:[[23,95,20,96],[73,102,71,105]],
  ses:[[17,107,17,103],[65,113,62,112]],
  ral:[[21,110,19,107],[73,120,68,118]]
};
const kickEyes = {
  jam:[[330,78],[326,77],[326,78],[324,77]],
  gon:[[315,68],[313,68],[312,68],[311,68]],
  ral:[[315,80],[311,79],[310,79],[309,79]],
  ses:[[308,78],[306,78],[307,79],[307,77]]
};
// Mouth coordinates in each bowl-free, native-resolution drawing.
// A rigid head pivots above the shoulder. The tongue runs independently
// from the lower lip to the surface of this particular mug.
const mouth={jam:[585,327,20],gon:[598,340,15],ral:[586,352,18],ses:[569,363,17]};
const water=[[.449,.813,.084],[.435,.739,.146]];
// Six seconds at the cup. Leave time to lower the chin, swallow midway,
// and look up with the tongue fully withdrawn before walking away.
export const drinkDuration=6;
function lapPhase(t){
  const beat=(t-.34)*2.45;
  return beat<0||beat>=13||Math.floor(beat)===6 ? -1 : beat%1;
}
function drinkingPose(c,uniforms,w,h,width,height){
  const {g,t}=c.act, [mx,my,sole]=mouth[c.art.id], [wx,wy,base]=water[g.e];
  const surface=g.m.scale.y*(wy-base), centre=g.m.scale.x*(wx-.5);
  const phase=lapPhase(t);
  const down=THREE.MathUtils.smoothstep(phase,.035,.41);
  const up=THREE.MathUtils.smoothstep(phase,.48,.89);
  const reach=down-up;
  // Give the chin room above the rim and take a short breath after a few laps.
  const ease=THREE.MathUtils.smoothstep;
  const lift=1-ease(t,0,.34)+ease(t,drinkDuration-.34,drinkDuration);
  const breath=ease(t,2.78,2.98)-ease(t,2.98,3.19);
  const px=width/w,py=height/h;
  const pivotX=width*.52,pivotY=height*.53;
  const x=mx*px-pivotX,y=height-my*py-pivotY;
  const floor=-sole*py;
  const gap=.119+.019*(1-reach)+.046*breath+.098*lift;
  const angle=Math.asin(THREE.MathUtils.clamp((surface+gap-pivotY-floor)/Math.hypot(x,y),-.96,.96))-Math.atan2(y,x);
  const mouthX=pivotX+x*Math.cos(angle)-y*Math.sin(angle)-width*.5;
  // The body stays planted. Only the neck rotates, including between sips.
  const baseAngle=Math.asin((surface+.129-pivotY-floor)/Math.hypot(x,y))-Math.atan2(y,x);
  const dx=centre-(pivotX+x*Math.cos(baseAngle)-y*Math.sin(baseAngle)-width*.5);
  const tongue=c.tongue;
  tongue.visible=reach>.065;
  tongue.position.set(mouthX+dx,surface+gap+.005,.045);
  tongue.scale.set(.105*ease(reach,0,.40),(gap+.014)*reach,1);
  tongue.material.uniforms.curl.value=up;
  uniforms.turn.value=angle;
  uniforms.body.value.set(width,height);
  uniforms.lap.value=reach;
  return [dx,floor];
}

export function makeTongue(){
  // Rounded tip, central groove and curved return stroke. The mesh is in
  // world units alongside the cat, independent of texture size and camera.
  const mat=new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,depthTest:false,toneMapped:false,
    uniforms:{curl:{value:0}},
    vertexShader:`varying vec2 st;
      void main(){st=vec2(uv.x*2.-1.,1.-uv.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 st;uniform float curl;
      void main(){
        float v=st.y;
        float u=st.x-.22*sin(3.14159*v)+(.20+.22*curl)*v*v;
        float d=length(vec2(u/(.62+.20*v),max(max(0.,v-.69)/.31,(.10-v)/.10)));
        float aa=clamp(fwidth(d),.025,.40);
        float a=1.-smoothstep(1.-aa,1.+aa,d);
        vec3 pink=mix(vec3(.66,.23,.29),vec3(.98,.56,.60),smoothstep(.0,.65,v));
        pink-=.095*smoothstep(.64,1.,d)+.08*(1.-smoothstep(.0,.12,abs(u)))*(1.-v);
        pink+=.19*(1.-smoothstep(.04,.16,length(vec2(u+.24,(v-.69)*2.))));
        gl_FragColor=vec4(pink,a);
      }`
  });
  const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1).translate(0,-.5,0),mat);
  m.visible=false;m.renderOrder=10001;
  return m;
}

export function catMaterial(id,tint) {
  const [left,right]=eyes[id];
  return new THREE.ShaderMaterial({
    transparent:true,side:THREE.DoubleSide,toneMapped:false,
    uniforms:{
      page:{value:null},rect:{value:new THREE.Vector4()},pixels:{value:new THREE.Vector2()},
      dark:{value:new THREE.Vector3()},ginger:{value:new THREE.Vector3()},cream:{value:new THREE.Vector3()},
      tint:{value:tint},blink:{value:0},lid:{value:new THREE.Vector2()},
      eyeRadius:{value:id==='jam'?new THREE.Vector2(50,43):new THREE.Vector2(16,14)},
      eyeL:{value:new THREE.Vector4(...left)},eyeR:{value:new THREE.Vector4(...right)},
      body:{value:new THREE.Vector2()},lap:{value:-1},turn:{value:0}
    },
    vertexShader:`
      varying vec2 local;
      uniform vec2 body;
      uniform float turn;
      void main(){
        local=vec2(uv.x,1.-uv.y);
        vec3 q=position;
        if(turn!=0.){
          // The whole muzzle must follow the same rigid transform as the tongue.
          // Fade the turn into the chest and keep the front paws planted.
          float a=turn*smoothstep(.46,.665,uv.x)*smoothstep(.07,.225,uv.y);
          vec2 pivot=vec2(.02,.53);
          vec2 v=(position.xy-pivot)*body;
          q.xy=pivot+mat2(cos(a),sin(a),-sin(a),cos(a))*v/body;
        }
        gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);
      }`,
    fragmentShader:`
      uniform sampler2D page;
      uniform vec4 rect,eyeL,eyeR;
      uniform vec3 dark,ginger,cream,tint;
      uniform vec2 pixels,lid,eyeRadius;
      uniform float blink;
      varying vec2 local;
      vec4 paint(vec2 p){
        return texture2D(page,vec2(p.x,1.-p.y));
      }
      void main(){
        vec2 p=rect.zw*local;
        vec4 s=paint((rect.xy+p)/pixels);
        if(s.a<.08)discard;
        if(blink>0.){
          vec4 eye=length(p-eyeL.xy)<length(p-eyeR.xy)?eyeL:eyeR;
          vec2 d=p-eye.xy;
          float r=length(d/eyeRadius);
          if(r<1.){
            vec3 closed=paint((lid+eye.zw+d)/pixels).rgb;
            float a=(1.-smoothstep(.72,1.,r))*smoothstep(0.,.20,blink-.8*(.5-d.y/(2.*eyeRadius.y)));
            s.rgb=mix(s.rgb,closed,a);
          }
        }
        vec3 c=s.rgb*255.;
        float y=dot(c,vec3(.2126,.7152,.0722));
        float warm=smoothstep(40.,86.,c.r-c.b)*smoothstep(7.,22.,c.g-c.b);
        vec3 delta=mix(mix(dark,cream,smoothstep(112.,187.,y)),ginger,warm);
        c+=smoothstep(25.,65.,y)*delta;
        // Raw sRGB art, drawn after scene tint. Do not apply a second filmic curve.
        gl_FragColor=vec4(clamp(c/255.,0.,1.)*mix(vec3(1.),tint,.22),s.a);
      }`
  });
}

// For every stance, the scale refers to the cat in the board, never the atlas rectangle.
function actorScale(id,n) {
  // Direction rows, Jamjam's loaf and curl and the drinking pose are sized at
  // export, before atlas packing. Applying a second scale changes proportions.
  if(n>=100 || (n>=40&&n<=43) || n===12)return unit;
  // A new view inherits the board scale of the corresponding daily pose.
  if(n>=70&&n<=72)n=0;
  else if((n>=73&&n<=76)||(n>=83&&n<=86))n=45;
  else if(n>=80&&n<=82&&id!=='jam')n=[1,17,2][n-80];
  return unit * (proportions[id][n] ?? 1);
}
// Face width measured relative to the board's chest and trunk. Every action
// has a common scale, so a changing paw or tail never changes head size.
const proportions = {
  jam: {"0":1.107,"8":1.045,"9":1.045,"10":1.045,"13":0.86,"16":1.107,"23":1.074,"33":0.789,"36":0.871,"37":0.871,"38":0.871,"39":0.871,"45":0.971,"46":0.971,"47":0.971,"48":0.971,"49":0.86,"50":0.86,"52":0.86,"53":0.819,"54":0.819,"55":0.819,"56":0.819,"57":0.874,"58":0.874,"59":0.874,"60":0.874,"61":0.91,"62":0.94,"63":0.94,"64":0.963,"65":0.86},
  gon: {"0":1.033,"1":0.968,"2":0.817,"8":1.072,"9":1.072,"10":1.072,"13":0.832,"16":1.033,"17":0.968,"23":1.12,"33":0.785,"36":0.877,"37":0.877,"38":0.877,"39":0.877,"45":0.792,"46":0.792,"47":0.792,"48":0.792,"49":0.983,"50":0.983,"52":0.983,"53":0.835,"54":0.835,"55":0.835,"56":0.835,"57":0.891,"58":0.891,"59":0.891,"60":0.879,"61":0.937,"62":0.946,"63":0.946,"64":0.937,"65":0.983},
  ral: {"0":0.904,"1":0.8,"2":0.794,"8":0.992,"9":0.992,"10":0.992,"13":0.896,"16":0.904,"17":0.8,"23":1.021,"33":0.925,"36":0.907,"37":0.907,"38":0.907,"39":0.907,"45":0.84,"46":0.84,"47":0.84,"48":0.84,"49":1.036,"50":1.036,"52":1.036,"53":0.889,"54":0.889,"55":0.889,"56":0.889,"57":0.915,"58":0.915,"59":0.915,"60":0.894,"61":0.898,"62":0.942,"63":0.942,"64":0.914,"65":1.036},
  ses: {"0":0.997,"1":0.898,"2":0.819,"8":1.058,"9":1.058,"10":1.058,"13":0.915,"16":0.997,"17":0.898,"23":1.011,"33":0.873,"36":0.839,"37":0.839,"38":0.839,"39":0.839,"45":0.852,"46":0.852,"47":0.852,"48":0.852,"49":0.965,"50":0.965,"52":0.965,"53":0.884,"54":0.884,"55":0.884,"56":0.884,"57":0.885,"58":0.885,"59":0.885,"60":0.852,"61":0.906,"62":0.935,"63":0.935,"64":0.89,"65":0.965}
};

// Keep the atlas read-only, including when two residents share a coat.
// Retain one working texture per cat and release it when the cell changes.
function seatedPage(c, time, frame, atlas, cell) {
  const key=c.art.id+frame;
  const pose=seatPoses[key];
  if(!pose || c.state!=='idle' || c.pose!=='sit' || c.transition?.length ||
     c.act || c.hunt || c.goal || c.want || c.groomT>0) {
    c.seatedStart=null;
    return null;
  }
  if(c.seated?.key!==key) {
    const [x,y,w,h]=cell;
    const canvas=document.createElement('canvas');
    canvas.width=w;
    canvas.height=h;
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    if(!ctx)return null;
    ctx.drawImage(atlas.image,x,y,w,h,0,0,w,h);
    const rig=seatedRig(ctx.getImageData(0,0,w,h).data,w,h,pose);
    const page=new THREE.DataTexture(rig.pixels,w,h);
    page.flipY=true;
    page.generateMipmaps=atlas.generateMipmaps;
    page.minFilter=atlas.minFilter;
    page.magFilter=atlas.magFilter;
    page.anisotropy=atlas.anisotropy;
    c.seated?.page.dispose();
    c.seated={key,rig,page};
  }
  const {rig,page}=c.seated;
  // Share the meadow clock across arrivals and head tilts. The longest
  // blink lasts .809 s, so the four residents' .9 s offsets never overlap.
  const motion=seatedMotion(time-(c.index%4)*.9);
  if(c.seatedStart==null){
    c.seatedStart=time;
    c.skipBlink=motion.blink>0;
  }
  // Start with open eyes when returning to a seat mid-blink. Ease the
  // other tracks in once, without restarting on a #0 / #16 change.
  if(!motion.blink)c.skipBlink=false;
  if(c.skipBlink)motion.blink=0;
  const weight=THREE.MathUtils.smoothstep(time-c.seatedStart,0,.2);
  motion.tail*=weight;
  motion.ear*=weight;
  motion.breath*=weight;
  rig.draw(motion);
  page.needsUpdate=true;
  return page;
}

export function drawCat(c, time) {
  const {mesh,art}=c, id=art.id;
  const requested=frameFor(c,time);
  const play=sheets[id+'-play'].frames[requested] && art.play;
  const walk=requested>=100 && art.walk;
  const rest=sheets[id+'-rest'].frames[requested] && art.rest;
  const sheet=sheets[id+(walk ? '-walk' : play ? '-play' : rest ? '-rest' : '-daily')];
  const portrait=!play && !art.daily;
  const frame=portrait ? 0 : requested;
  const [x,y,w,h,bw,bh,delta]=sheet.frames[frame];
  const atlas=walk || play || rest || art.daily || art.portrait;
  const seated=!portrait && seatedPage(c,time,frame,atlas,sheet.frames[frame]);
  const map=seated || atlas;
  const u=mesh.material.uniforms;
  const loaf=frame===1 || frame===80;
  if (frame!==c.frame || u.page.value!==map) {
    // The UV rectangle belongs to the actor, not the shared texture. Two cats
    // with the same coat can walk and rest independently.
    u.page.value=map;
    const single=portrait || seated;
    u.rect.value.set(single?0:x,single?0:y,w,h);
    u.pixels.value.set(single?w:sheet.width,single?h:sheet.height);
    u.dark.value.fromArray(delta);
    u.ginger.value.fromArray(delta,3);
    u.cream.value.fromArray(delta,6);
    if(loaf){
      const opposite=frame===80;
      const [left,right]=(opposite?oppositeEyes:eyes)[id];
      u.lid.value.fromArray(sheet.frames[opposite?81:17]);
      u.eyeL.value.fromArray(left);
      u.eyeR.value.fromArray(right);
      if(id!=='jam'){
        if(opposite)u.eyeRadius.value.set(id==='ral'?28:23,id==='ral'?23:21);
        else u.eyeRadius.value.set(16,14);
      }
    }
    c.frame=frame;
  }
  const house=c.act?.g.k==='house' && frame===2;
  c.tongue.visible=false;u.turn.value=0;
  const kicking=frame>=53&&frame<=56;
  const scale=actorScale(id,frame);
  const phase=(time+c.index*.81)%5;
  u.blink.value=loaf ? THREE.MathUtils.clamp(Math.min(phase-1.8,4.6-phase)*4,0,1) : 0;
  if(loaf&&c.pose==='curl'&&c.transition?.length){
    const remaining=c.transition[0][1];
    const opening=c.state==='walk'||c.state==='hop';
    u.blink.value=THREE.MathUtils.smoothstep(opening?remaining:.28-remaining,.02,.22);
  }
  u.lap.value=-1;
  mesh.scale.set(bw*scale,bh*scale,1);
  // Source pixels between the planted paws and crop bottom, including any tail overhang.
  const footInset = portrait ? 3 : (sheet.footInsets?.[frame] ?? 3);
  let dx=0,dy=-footInset*bh*scale/h;

  if(kicking){
    const [ax,ay]=kickEyes[id][0], [bx,by]=kickEyes[id][frame-53];
    const [,,w0,h0]=sheet.frames[53];
    dx=((ax-w0/2)-(bx-w/2))*scale*bw/w;
    dy+=((h0-ay)-(h-by))*scale*bh/h;
  }
  if(frame===12)[dx,dy]=drinkingPose(c,u,w,h,bw*scale,bh*scale);
  if(house){
    // Centred inside the quilted opening. The wide shell surrounds the
    // whole sleeping silhouette, including the haunches and tail.
    const shell=c.act.g.m.scale;
    dx=-.16*shell.x;
    dy=.35*shell.y-.18-.50*mesh.scale.y;
  }
  mesh.position.set(dx,dy,house?.025:0);
  c.composite=!!play && frame!==12;
  return frame;
}

export function waterRipple(g,t) {
  const wave=g.m.userData.wave;
  const cycle=lapPhase(t)-.40;
  wave.visible=cycle>=0&&cycle<.56;
  if(!wave.visible)return;
  wave.material.opacity=.8*(1-cycle/.56);
  wave.scale.setScalar(.03+.24*cycle);
}

export const gifts = {
  churu: ['츄르', .87, 'churu'],
  house: ['숨숨집', 4.25, 'hideaway'],
  scratch: ['스크래쳐', 2.32, 'scratcher-dish', 'scratcher-oval'],
  mouse: ['쥐돌이', .88, 'mouse'],
  peanut: ['땅콩 캣잎', .76, 'catnip-peanut', 'catnip-peanut-round', 'catnip-peanut-smile'],
  bowl: ['전용 물그릇', .56, 'cup-cat', 'cup-dog']
};

export function giftArt(k, variant) {
  // Keep previously saved toy entries readable.
  const [,width,...files] = gifts[k === 'toy' ? 'mouse' : k];
  const file = files[variant % files.length];
  const material = new THREE.MeshBasicMaterial({transparent:true, alphaTest:.1, toneMapped:false});
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1,1).translate(0,.5,0), material);
  if(k==='bowl'){
    const [x,y]=water[variant];
    const wave=new THREE.Mesh(new THREE.RingGeometry(.82,1,40).scale(1,.17,1),
      new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false,toneMapped:false}));
    wave.visible=false;
    wave.position.set(x-.5,y,.002);
    wave.renderOrder=10002;
    mesh.userData.wave=wave;
    mesh.userData.base=water[variant][2];
    mesh.add(wave);
    mesh.scale.set(width,width,1);
    mesh.renderOrder=9998;
    material.depthWrite=false;
  }
  mesh.visible = false;
  load('gifts/' + file).then(map => {
    material.map = map;
    material.needsUpdate = true;
    mesh.scale.set(width, width * map.image.height / map.image.width, 1);
    mesh.userData.ready = true;
  }).catch(() => { mesh.userData.ready = false; });
  return mesh;
}
