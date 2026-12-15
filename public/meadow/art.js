import * as THREE from 'three';
import { sheets } from './frames.js';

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
    [art.daily,art.walk] = await Promise.all([load(id + '-daily'),load(id + '-walk').catch(()=>null)]);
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

// Select a drawing in camera space. Row 40 is the original right profile.
export function walkingView(dx,dz,right) {
  const side=dx*right.x+dz*right.z, forward=dz*right.x-dx*right.z;
  const angle=Math.abs(Math.atan2(side,forward))*180/Math.PI;
  if(angle<22.5)return 112;
  if(angle<67.5)return side<0?104:108;
  if(angle<122)return side<0?100:40;
  return 116;
}

export function frameFor(c, time) {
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
    return t < .36 || t >= 1.6 ? 45 : t < .57 || t >= 1.31 ? 46 : t < .77 || t >= 1.09 ? 47 : 48;
  }
  const phase = (time + c.index * .81) % 5;
  if (c.pose === 'curl') return 2;
  if (c.pose === 'loaf') return 1;
  return phase > 1.5 && phase < 3.8 ? 16 : 0;
}

// Coordinates in each native drawing. Moving or blinking never flips a resting
// face, changes the outline of a cheek, or replaces the entire coat.
const eyes = {
  // open left/right eye centres followed by the corresponding painted eyelids
  jam:[[209,76,195,71],[244,68,233,65]],
  gon:[[201,64,217,67],[240,59,255,62]],
  ral:[[165,86,169,88],[210,77,213,79]],
  ses:[[190,78,180,82],[225,75,213,78]]
};
const kickEyes = {
  jam:[[330,78],[326,77],[326,78],[324,77]],
  gon:[[315,68],[313,68],[312,68],[311,68]],
  ral:[[315,80],[311,79],[310,79],[309,79]],
  ses:[[308,78],[306,78],[307,79],[307,77]]
};
// On frame 12 only, clip the old glass bowl along the jaw and the outer leg.
// x of mouth, y of mouth, x of front paw, y where the old rim starts.
const drink = {jam:[265,136,202,128],gon:[265,139,202,127],ral:[243,151,185,127],ses:[245,152,194,138]};
const water = [[109/240,1-48/240],[111/240,1-71/240]];

export function catMaterial(id,tint) {
  const [left,right]=eyes[id];
  return new THREE.ShaderMaterial({
    transparent:true,side:THREE.DoubleSide,toneMapped:false,
    uniforms:{
      page:{value:null},rect:{value:new THREE.Vector4()},pixels:{value:new THREE.Vector2()},
      dark:{value:new THREE.Vector3()},ginger:{value:new THREE.Vector3()},cream:{value:new THREE.Vector3()},
      tint:{value:tint},blink:{value:0},lid:{value:new THREE.Vector2()},
      eyeL:{value:new THREE.Vector4(...left)},eyeR:{value:new THREE.Vector4(...right)},
      jaw:{value:new THREE.Vector4(...drink[id])},lap:{value:-1},lift:{value:0}
    },
    vertexShader:`
      varying vec2 local;
      void main(){
        local=vec2(uv.x,1.-uv.y);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform sampler2D page;
      uniform vec4 rect,eyeL,eyeR,jaw;
      uniform vec3 dark,ginger,cream,tint;
      uniform vec2 pixels,lid;
      uniform float blink,lap,lift;
      varying vec2 local;
      vec4 paint(vec2 p){
        return texture2D(page,vec2(p.x,1.-p.y));
      }
      void main(){
        vec2 p=rect.zw*local;
        if(lap>=0.){
          // The neck moves towards the water. Keep the load-bearing paws still.
          p.y+=lift*smoothstep(jaw.z-28.,jaw.x-22.,p.x)*smoothstep(10.,60.,p.y);
          if(p.y>jaw.w && p.x>=jaw.z){
            float dx=abs(p.x-jaw.x);
            float chin=jaw.y-0.0049*dx*dx;
            if(p.y>chin){
              float tip=length(vec2((p.x-jaw.x)/7.2,(p.y-jaw.y)/(2.+lap*10.)));
              if(tip>=1.)discard;
              gl_FragColor=vec4(mix(vec3(.95,.55,.56),vec3(.74,.36,.39),tip*tip)*mix(vec3(1.),tint,.22),1.);
              return;
            }
          }
        }
        vec4 s=paint((rect.xy+p)/pixels);
        if(s.a<.08)discard;
        if(blink>0.){
          vec4 eye=length(p-eyeL.xy)<length(p-eyeR.xy)?eyeL:eyeR;
          vec2 d=p-eye.xy;
          float r=length(d/vec2(16.,14.));
          if(r<1.){
            vec3 closed=paint((lid+eye.zw+d)/pixels).rgb;
            float a=(1.-smoothstep(.72,1.,r))*smoothstep(0.,.20,blink-.8*(.5-d.y/28.));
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
  return unit * (proportions[id][n] ?? 1);
}
// Face width measured relative to the board's chest and trunk. Every action
// has a common scale, so a changing paw or tail never changes head size.
const proportions = {
  jam: {"0":1.107,"1":0.905,"2":0.836,"8":1.045,"9":1.045,"10":1.045,"12":0.852,"13":0.86,"16":1.107,"17":0.905,"23":1.074,"33":0.789,"36":0.871,"37":0.871,"38":0.871,"39":0.871,"40":0.996,"41":0.996,"42":0.996,"43":0.996,"45":0.971,"46":0.971,"47":0.971,"48":0.971,"49":0.86,"50":0.86,"52":0.86,"53":0.819,"54":0.819,"55":0.819,"56":0.819,"57":0.874,"58":0.874,"59":0.874,"60":0.874,"61":0.91,"62":0.94,"63":0.94,"64":0.963,"65":0.86},
  gon: {"0":1.033,"1":0.968,"2":0.817,"8":1.072,"9":1.072,"10":1.072,"12":0.978,"13":0.832,"16":1.033,"17":0.968,"23":1.12,"33":0.785,"36":0.877,"37":0.877,"38":0.877,"39":0.877,"40":1.03,"41":1.03,"42":1.03,"43":1.03,"45":0.792,"46":0.792,"47":0.792,"48":0.792,"49":0.983,"50":0.983,"52":0.983,"53":0.835,"54":0.835,"55":0.835,"56":0.835,"57":0.891,"58":0.891,"59":0.891,"60":0.879,"61":0.937,"62":0.946,"63":0.946,"64":0.937,"65":0.983},
  ral: {"0":0.904,"1":0.8,"2":0.794,"8":0.992,"9":0.992,"10":0.992,"12":0.921,"13":0.896,"16":0.904,"17":0.8,"23":1.021,"33":0.925,"36":0.907,"37":0.907,"38":0.907,"39":0.907,"40":1.096,"41":1.096,"42":1.096,"43":1.096,"45":0.84,"46":0.84,"47":0.84,"48":0.84,"49":1.036,"50":1.036,"52":1.036,"53":0.889,"54":0.889,"55":0.889,"56":0.889,"57":0.915,"58":0.915,"59":0.915,"60":0.894,"61":0.898,"62":0.942,"63":0.942,"64":0.914,"65":1.036},
  ses: {"0":0.997,"1":0.898,"2":0.819,"8":1.058,"9":1.058,"10":1.058,"12":0.924,"13":0.915,"16":0.997,"17":0.898,"23":1.011,"33":0.873,"36":0.839,"37":0.839,"38":0.839,"39":0.839,"40":1.055,"41":1.055,"42":1.055,"43":1.055,"45":0.852,"46":0.852,"47":0.852,"48":0.852,"49":0.965,"50":0.965,"52":0.965,"53":0.884,"54":0.884,"55":0.884,"56":0.884,"57":0.885,"58":0.885,"59":0.885,"60":0.852,"61":0.906,"62":0.935,"63":0.935,"64":0.89,"65":0.965}
};

export function drawCat(c, time) {
  const {mesh,art}=c, id=art.id;
  const requested=frameFor(c,time);
  const play=sheets[id+'-play'].frames[requested] && art.play;
  const walk=requested>=100 && art.walk;
  const sheet=sheets[id+(walk ? '-walk' : play ? '-play' : '-daily')];
  const portrait=!play && !art.daily;
  const frame=portrait ? 0 : requested;
  const [x,y,w,h,bw,bh,delta]=sheet.frames[frame];
  const map=walk || play || art.daily || art.portrait;
  const u=mesh.material.uniforms;
  if (frame!==c.frame || u.page.value!==map) {
    // The UV rectangle belongs to the actor, not the shared texture. Two cats
    // with the same coat can walk and rest independently.
    u.page.value=map;
    u.rect.value.set(portrait?0:x,portrait?0:y,w,h);
    u.pixels.value.set(portrait?w:sheet.width,portrait?h:sheet.height);
    u.dark.value.fromArray(delta);
    u.ginger.value.fromArray(delta,3);
    u.cream.value.fromArray(delta,6);
    if(frame===1)u.lid.value.fromArray(sheet.frames[17]);
    c.frame=frame;
  }
  const house=c.act?.g.k==='house' && frame===2;
  const stride=frame>=40&&frame<=43;
  const kicking=frame>=53&&frame<=56;
  const scale=actorScale(id,frame);
  const phase=(time+c.index*.81)%5;
  u.blink.value=frame===1 ? THREE.MathUtils.clamp(Math.min(phase-1.8,4.6-phase)*4,0,1) : 0;
  u.lap.value=-1;
  mesh.scale.set(bw*scale,bh*scale,1);
  // Align the last opaque row of the planted feet with the surface.
  let dx=0,dy=-3*bh*scale/h;
  if(stride)dx=frame===40 ? -9*scale : 0;
  if(kicking){
    const [ax,ay]=kickEyes[id][0], [bx,by]=kickEyes[id][frame-53];
    const [,,w0,h0]=sheet.frames[53];
    dx=((ax-w0/2)-(bx-w/2))*scale*bw/w;
    dy+=((h0-ay)-(h-by))*scale*bh/h;
  }
  if(frame===12){
    const g=c.act.g, [mx,my]=drink[id], [wx,wy]=water[g.e];
    const phase=(c.act.t*2.7)%1;
    const lap=Math.sin(Math.PI*Math.min(1,phase/.68))**2;
    u.lap.value=lap;
    const pixel=scale*bh/h;
    u.lift.value=(g.m.scale.y*wy/pixel-(h-my-12-3))+(1-lap)*2;
    dx=(wx-.5)*g.m.scale.x-(mx/w-.5)*bw*scale;
  }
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
  const cycle=(t*2.7+.66)%1;
  wave.visible=cycle<.56;
  wave.material.opacity=.95*(1-cycle/.56);
  wave.scale.setScalar(.044+.31*cycle);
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
