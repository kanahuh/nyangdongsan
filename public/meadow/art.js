import * as THREE from 'three';
import { gonWalkMotion, gonWalkVertex } from './gon-walk.js';
import { drawGonPet } from './gon-pet.js';
import { prepareGonScratch, drawGonScratch, gonScratchDuration } from './gon-scratch.js';
export { gonScratchDuration };
import { sheets } from './frames.js';
import { seatPoses, seatedMotion, seatedRig } from './seated.js';
import { coded, posesBusy, posesLost } from './gon-code.js';
import { drawChuru, drawScratch, drawLaps, drawNut, drawHunt } from './gift-acts.js';

const loader = new THREE.TextureLoader();
const unit = 0.0131; // Original pose-board units to world units, including Gonji's larger build.
const root = '/meadow/';
const textureCache = new Map();
// Some sheets keep a head and its legs apart, because several steps share them.
// The two pieces only meet cleanly when colour is already multiplied by alpha.
const inPieces = key => !!Object.values(sheets[key]?.frames ?? {})[0]?.[7];
function load(key) {
  if (!textureCache.has(key)) {
    const task = loader.loadAsync(root + key + '.webp').then(map => {
      if(key.startsWith('gifts/')) map.colorSpace = THREE.SRGBColorSpace;
      map.anisotropy = 2;
      if(/^hunt$|-(daily|walk2?|stretch2?|rest|loaf|seat|play|hunt)$/.test(key))large.set(map,{used:0,cells:new Map()});
      if(inPieces(key))map.userData.pieces=map.premultiplyAlpha=true;
      return map;
    }).catch(error => { textureCache.delete(key); throw error; });
    textureCache.set(key, task);
  }
  return textureCache.get(key);
}

// The first screen shows only walking cats, so the other sheets are fetched after it.
// Until one arrives its texture is empty and the cat keeps the drawing it has.
let openRest;
const firstScreen = new Promise(resolve => { openRest = resolve; });
export const restOfSheets = () => openRest();
const deferred = new Map();
// 옛 그림은 새 자세를 받는 줄이 빈 뒤에 한 장씩 받는다. 지금 그려야 하는 그림은 hurry로 바로 받는다
const spare = [];
let fetching = false, quiet = 0;
const inLine = key => new Promise(go => spare.push({key,go}));
const hurry = map => large.get(map)?.rush?.();
setInterval(() => {
  if (posesLost()) { for (const one of spare.splice(0)) one.go(); return; }   // 새 자세를 못 받으면 옛 그림이 필요하므로 줄을 세우지 않고 모두 받는다
  if (!spare.length || fetching || posesBusy()) { quiet = 0; return; }
  if ((quiet += .25) < 1) return;
  const {key,go} = spare.shift();
  fetching = true; quiet = 0; go();
  (deferred.has(key) ? large.get(deferred.get(key)).arriving : load(key)).catch(() => {}).finally(() => { fetching = false; });
},250);
function later(key,after) {
  if (!deferred.has(key)) {
    const map = new THREE.Texture();
    map.anisotropy = 2;
    let rush;
    const now = new Promise(go => { rush = go; }), arriving = Promise.race([now,after.then(() => inLine(key))]).then(() => loader.loadAsync(root + key + '.webp')).then(({image}) => { map.image = image; });
    arriving.catch(() => deferred.delete(key));   // a later arrival may try again
    large.set(map,{used:0,cells:new Map(),arriving,rush});
    deferred.set(key,map);
  }
  return deferred.get(key);
}

// Unpacking a cat sheet takes a phone 0.1-0.2 s and up to 60 MB. Unpack it off
// the main thread, and free the ones no cat has used for a while. The sheet object
// in c.art never changes: only its copy on the graphics card comes and goes.
const large = new Map(), roomMB = 80, idleSeconds = 3;
let swept = 0;
const packed = async (map,sheet) => {
  sheet.ask?.();
  await sheet.arriving;
  return sheet.blob ??= await (await fetch(map.image.src,{cache:'force-cache'})).blob();
};
function warm(map) {
  const sheet = large.get(map);
  if (!sheet) return Promise.resolve();
  sheet.ask?.();
  hurry(map);
  return sheet.task ??= (async () => {
    await sheet.arriving;
    let image = map.image;
    try {
      image = await createImageBitmap(await packed(map,sheet),
        {imageOrientation:'flipY',premultiplyAlpha:map.premultiplyAlpha?'premultiply':'none',colorSpaceConversion:'none'});
    } catch { /* An older browser unpacks it while drawing, as before. */ }
    const page = new THREE.Texture(image);
    page.anisotropy = map.anisotropy;
    page.premultiplyAlpha = map.premultiplyAlpha;
    page.userData.pieces = map.userData.pieces;
    page.onUpdate = () => {
      if (image === map.image) return;
      page.image = map.image;   // same picture, for reading single pixels
      image.close?.();
      image = map.image;
    };
    page.needsUpdate = true;
    sheet.page = page;
  })();
}
// The page to draw from, or null while it is being unpacked.
function resident(map,time) {
  const sheet = large.get(map);
  if (!sheet) return map;
  sheet.used = time;
  if (!sheet.page) hurry(map);
  if (sheet.ask && opening) return null;
  if (!sheet.page) warm(map).catch(() => {});
  return sheet.page ?? null;
}
// The sheet that holds a drawing. A redrawn sheet comes before the older one.
function sheetFor(art,frame) {
  const has = name => art[name] && sheets[art.id + '-' + name]?.frames[frame];
  return ['hunt','play','walk2','stretch','stretch2'].find(has) ?? (frame >= 100 && art.walk ? 'walk'
    : ['seat','loaf','rest'].find(has) ?? 'daily');
}
// Unpack what the cat is about to do while it is still on its way.
const giftFrames = {house:[2],mouse:[36],toy:[36],churu:[1,80],scratch:[49],bowl:[12]};
function lookAhead(c,time) {
  const {art} = c, gift = c.goal ?? c.want;
  const next = (c.transition ?? []).slice(1).map(([frame]) => frame);
  if (c.cush != null || c.pose === 'curl') next.push(2,82);
  if (c.pose === 'loaf') next.push(1,80);
  if (c.state === 'idle' && c.t < 1.5) next.push(105);
  if (next.includes(105) || c.state === 'walk') next.push(113,120);   // a turn may need the other walking sheet
  if (art.id==='gon' && !art.still) {
    if (!c.stretchFailed && (c.pose==='stretch' || c.pose==='curl' || c.pose==='loaf')) {
      const name=c.restSide===105?'stretch2':'stretch';
      if(!art[name]){
        const target=art[name]=later('gon-'+name,firstScreen);
        large.get(target).arriving.catch(()=>{if(art[name]===target)art[name]=null;});
      }
      if(c.pose==='stretch')resident(art[name],time);
    }
    if(c.state==='idle' && c.pose==='sit' && !art.pet)
      art.pet=load('gon-pet').then(map=>{art.petImage=map.image;}).catch(()=>{art.pet=null;});
  }
  if (gift) next.push(...giftFrames[gift.k] ?? []);
  if (gift?.k==='mouse'||gift?.k==='toy') {
    if (art.id==='jam'||art.id==='ral') next.push(105,art.id==='jam'?1:80);
    if (c.act) next.push(seats[art.id][sideFor(c.view)??frontStep][0]);
  }
  for (const name of new Set(next.map(frame => sheetFor(art,frame)))) if (art[name]) resident(art[name],time);
  // The meadow starts a gift only when nothing is pending, so a cat never
  // stands inside the house in its walking pose.
  const map = gift?.k === 'house' && art[sheetFor(art,2)], sheet = large.get(map);
  if (!sheet || sheet.page || art.pending) return;
  const pending = warm(map).catch(() => {}).finally(() => { if (art.pending === pending) art.pending = null; });
  art.pending = pending;
}
function sweep(time) {
  if (time - swept < 1) return;
  swept = time;
  // Cut out for a turn that never came.
  for (const sheet of large.values()) for (const [key,cell] of sheet.cells) {
    if (!cell || time - (cell.since ??= time) < idleSeconds) continue;
    cell.image.close?.();
    sheet.cells.delete(key);
  }
  const kept = [...large].filter(([,sheet]) => sheet.page).sort((a,b) => a[1].used - b[1].used);
  const size = ([map]) => map.image.width * map.image.height * 4 / 1048576;
  let total = kept.reduce((sum,entry) => sum + size(entry),0);
  for (const entry of kept) {
    if (total <= roomMB || time - entry[1].used < idleSeconds) break;
    entry[1].page.dispose();
    entry[1].page = entry[1].task = null;
    total -= size(entry);
  }
}
// One seated drawing, cut out of its sheet off the main thread.
function cutOut(map,[x,y,w,h], prefetch=false) {
  const sheet = large.get(map);
  if (!sheet) return {image:map.image,x,y};
  if (sheet.ask && opening) return null;
  const key = [x,y,w,h].join();
  if (!sheet.cells.has(key)) {
    sheet.cells.set(key,null);
    packed(map,sheet).then(blob => createImageBitmap(blob,x,y,w,h))
      .then(image => sheet.cells.set(key,{image,x:0,y:0}),() => map.image ? sheet.cells.set(key,{image:map.image,x,y}) : sheet.cells.delete(key));
  }
  if (prefetch) return;
  const cell = sheet.cells.get(key);
  if (cell) sheet.cells.delete(key);
  return cell;
}

export async function coat(id) {
  const art = {id};
  if (id.startsWith('coats/')) {
    art.still = await load(id);
    return art;
  }
  if (coded(id)) {
    for (const name of ['walk','walk2','seat','rest','loaf','daily']) if (sheets[id+'-'+name]) art[name] = new THREE.Texture();
    return art;
  }
  try {
    // 옛 걷기 그림은 첫 화면을 붙잡지 않는다. 새 그림을 못 열었을 때 쓰려고 나중에 받는다
    const walk = art.walk = later(id + '-walk',firstScreen);
    if (inPieces(id + '-walk')) walk.userData.pieces = walk.premultiplyAlpha = true;
    large.get(walk).arriving.catch(async () => {
      if (!sheets[id+'-daily'] && sheets[id+'-loaf']) art.loaf = await load(id+'-loaf').catch(() => null);
      else art.portrait = await load(id).catch(() => null);
      art.walk = null;
    });
    if (sheets[id + '-walk2']) {
      // The side and back steps follow at once. The first picture does not wait for them.
      firstScreen.then(() => inLine(id + '-walk2')).then(() => load(id + '-walk2')).then(async map => { await warm(map); art.walk2 = map; }).catch(() => {});
    }
    // Sitting comes first after a walk, then lying down, then the older sheet of everything else.
    let after = firstScreen;
    for (const names of [['seat','rest'],['loaf','hunt'],['daily']]) {
      const group = names.filter(name => !(id==='gon' && name==='rest') && sheets[id + '-' + name]).map(name => {
        let ask;
        const lazy = name === 'seat', map = art[name] = later(id + '-' + name,lazy ? new Promise(resolve => { ask = resolve; }) : after);
        if (lazy) large.get(map).ask = ask;
        // Without the sheet the cat falls back to an older drawing of the same pose.
        const done = large.get(map).arriving.catch(async () => {
          if (name === 'daily') art.portrait = await load(id).catch(() => null);
          art[name] = null;
        });
        return lazy ? null : done;   // 뒤에 받을 그림이 앉기를 기다리지 않는다
      });
      after = Promise.all([after,...group]);
    }
  } catch {
    // Even if the first walking sheet fails, keep a full-size seated pose.
    if (!sheets[id+'-daily'] && sheets[id+'-loaf']) art.loaf=await load(id+'-loaf');
    else art.portrait = await load(id);
  }
  return art;
}

// Load the larger set only for a cat that is about to use a gift.
export function preparePlay(c, kind) {
  // 확정 화면의 코드로 움직이는 동작이면 그것을 연다. 못 열면 옛 그림을 받는다
  if(c.code){if(!(kind==='bowl'&&!c.sip))c.code.prepare(kind,performance.now()/1000);return;}
  if(kind==='scratch' && c.art.id==='gon')return prepareGonScratch(c);
  const play = kind==='churu' && c.art.id==='gon' ? [] : sheets[c.art.id+'-play'] ? ['play'] : [];
  const needed = kind === 'peanut' ? (sheets[c.art.id+'-walk2'] ? ['nut','walk2'] : ['nut'])
    : kind === 'mouse' || kind === 'toy' ? [sheets[c.art.id+'-hunt'] ? 'hunt' : 'daily']
    : kind === 'churu' || kind === 'scratch' || kind === 'bowl' ? [...play, kind] : play;
  // Use one intact sequence per cat. The shared hunt atlas has cut-out necks
  // and should never replace the daily drawings halfway through a jump.
  const tasks = needed.filter(name => !c.art[name] || c.art[name].code || name==='hunt' || name==='daily').map(async name => {
    const map = !c.art[name]?.code && c.art[name] || await load(c.art.id + '-' + name);
    if (name==='hunt' || name==='daily') await warm(map);
    else if (!large.has(map)) await map.image.decode?.().catch(() => {});
    c.art[name] = map;
  });
  if (!tasks.length) return;
  if (c.art.pending) tasks.push(c.art.pending);
  const pending = Promise.allSettled(tasks).then(() => {
    if (c.art.pending === pending) c.art.pending = null;
  });
  c.art.pending = pending;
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
  const [sit,wash]=art.rest||art.seat ? seats[art.id][face] : [0,45];

  // Resolve the generic queue just once, before its first cut is drawn.
  if(cuts?.length&&c.restQueue!==cuts){
    c.restQueue=cuts;
    const hold=c.poseHold!=null&&cuts[0][0]===c.poseHold?cuts.shift():null;
    const steps=[];
    const profile=(art.id==='gon' && art.walk2 || c.code?.live) && ({40:100,100:101,116:117})[c.view];
    if(pose==='stretch' && (art.id==='gon' || c.code?.live)){
      // Keep the side on which the cat woke. Each side has its own five poses.
      cuts.splice(0,cuts.length,...(cuts[0][0]===1 ? [[loaf,cuts[0][1]]] : [[side,.12]]));
      c.view=side===leftStep?104:108;
    }else if(pose==='stretch'){
      // Rise from the painted side, turn right, then stretch.
      if(cuts[0][0]===1){
        cuts[0][0]=loaf;
        if((loaf===80)!==(art.id==='jam')&&art.walk){
          turn(steps,leftStep,rightStep);
          cuts.splice(1,0,...steps);
        }
      }
      c.view=108;
    }else if(state==='idle' && c.restMoving){
      if(profile)steps.push([profile,.12]);
      if(art.walk)turn(steps,lateral??face,face);
      if(pose==='curl')steps.push([loaf,.28]);
      cuts.splice(0,cuts.length,...steps);
    }else if(moving && (low||c.restFacing!=null)){
      if(pose==='curl')steps.push([loaf,.25]);
      if(art.walk)turn(steps,low?side:c.restFacing,lateral??frontStep);
      if(profile)steps.push([profile,.12]);
      cuts.splice(0,cuts.length,...steps);
    }else if(cuts[0]?.[0]===1){
      cuts[0][0]=loaf;
    }
    if(hold)cuts.unshift(hold);
  }
  c.restMoving=moving;
  if(state==='idle')c.restFacing=face;
  else if(!cuts?.length)c.restFacing=null;
  return {sit,wash,loaf,curl:alternate?82:2};
}

// Views drawn with a passing step between each pair of strides.
const eightSteps={40:120,100:128,104:136,108:144,112:152,116:160};
export function frameFor(c, time) {
  if(c.stay!=null)return c.stay;
  let rest;
  if(c.act||c.hunt){
    c.restMoving=false;
    c.restFacing=null;
  }else if(c.art.rest||c.art.seat||c.art.id==='jam'){
    rest=restingPose(c);
  }
  if (c.transition?.length) return c.transition[0][0];
  const a = c.act;
  const kind = a?.g.k;
  // 잼잼은 옛 자는 그림의 좌우 번호가 반대다
  if(kind==='house' && (c.art.id==='gon' || c.code?.live))return !!a.g.m.userData.entryRight!==(c.art.id==='jam') ? 82 : 2;
  if(a?.watch)return c.restSide===105 ? 80 : 1;
  if(a?.snack){
    if(!a.ate)return c.art.id==='jam' ? 81-a.snack : a.snack;
    return seats[c.art.id][a.snack===80?leftStep:rightStep][0];
  }
  if (a && c.art.play) {
    const t = a.t;
    if (kind === 'churu' && t < 6) return 13;   // Only until the licking drawing has loaded.
    if (kind === 'bowl') return 12;
    if (kind === 'scratch') return [49,50,65,52][Math.floor(t / .15) % 4];
  }
  const mouse = kind === 'mouse' || kind === 'toy';
  const hunt = c.hunt || (mouse ? a : null);
  if (hunt) {
    const t = hunt.t;
    if (mouse && t>=2.9) {
      const face = sideFor(c.view) ?? frontStep;
      return c.art.seat||c.art.rest ? seats[c.art.id][face][0] : 0;
    }
    if (mouse && a.dash) {
      if (t<1.4) return c.art.id==='jam'?1:80;
      if (t<1.6) return 105;
      const start=eightSteps[a.view];
      if(!c.art.walk2 && !sheets[c.art.id+'-walk']?.frames[start])return a.view===100?105:109;
      return start+Math.min(7,Math.floor((t-1.6)*8/.7));
    }
    if (t < 1.6) return [36,37,38,37,36,37,39,38][Math.floor(t / .2)];
    if (t < 2.9) return t < 1.75 ? 23 : t < 2.16 ? 8 : t < 2.3 ? 10 : 9;
  }
  if (c.state === 'walk' || c.state === 'hop') {
    const view=c.view ?? 40, eight=c.art.walk && eightSteps[view];
    let ready=eight && (sheets[c.art.id+'-walk'].frames[eight] || c.art.walk2);
    // The side and back steps are still on their way: walk at a slant until they arrive.
    if(eight && !ready)return (view===100 ? 136 : 144) + Math.floor(c.step / .07467) % 8;
    // Eight drawings: each one advances exactly as far as the planted paw slides back.
    if(ready)return eight + Math.floor(c.step / .07467) % 8;
    return (c.art.walk ? view : 40) + Math.floor(c.step * 6) % 4;
  }
  if (c.state === 'idle' && c.groomT > 0) {
    const t = c.groomT % 2.1;
    const first=rest?.wash??45;
    if(c.art.id==='gon'){
      const elapsed=2.1-t; // groomT counts down
      return first+(elapsed<.50 || elapsed>=1.74 ? 0 : elapsed<.79 || elapsed>=1.53 ? 1 : elapsed<1.01 || elapsed>=1.33 ? 2 : 3);
    }
    return first+(t < .36 || t >= 1.6 ? 0 : t < .57 || t >= 1.31 ? 1 : t < .77 || t >= 1.09 ? 2 : 3);
  }
  const phase = (time + c.index * .81) % 5;
  if (c.pose === 'stretch' && (c.art.id==='gon' || c.code?.live)){
    const left=c.restSide===leftStep;
    const ms=Math.round((2.4-c.t)*1000);
    const i=[700,835,935,1070,2050,2175,2275].filter(end=>end<=ms).length;
    return (left?92:87)+[0,1,2,3,4,3,2,1][i];
  }
  if (c.pose === 'stretch') return c.t > .7 ? 11 : 27;
  if (c.pose === 'curl') return rest?.curl ?? 2;
  if (c.pose === 'loaf') return rest?.loaf ?? 1;
  if(rest?.sit || c.art.id==='gon')return rest?.sit ?? 0;
  return phase > 1.5 && phase < 3.8 ? 16 : 0;
}

// Coordinates in each native drawing. Moving or blinking never flips a resting
// face, changes the outline of a cheek, or replaces the entire coat.
const eyes = {
  // open left/right eye centres followed by the corresponding painted eyelids
  jam:[[30,63,30,63],[60,65,60,65]],
  gon:[[213,65,213,65],[247,61,247,61]],
  ral:[[224,74,224,74],[253,71,253,71]],
  ses:[[190,61,190,61],[219,60,219,60]]
};
const oppositeEyes = {
  jam:[[205,64,205,64],[234,63,234,63]],
  gon:[[45,62,45,62],[77,62,77,62]],
  ses:[[31,61,31,61],[57,63,57,63]],
  ral:[[46,69,46,69],[73,69,73,69]]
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
  const [left,right]=eyes[id]??eyes.gon;
  const material=new THREE.ShaderMaterial({
    // Without this three.js rebuilds a two-sided transparent material every frame.
    transparent:true,side:THREE.DoubleSide,forceSinglePass:true,toneMapped:false,
    uniforms:{
      page:{value:null},rect:{value:new THREE.Vector4()},pixels:{value:new THREE.Vector2()},
      premultipliedPage:{value:false},
      pieces:{value:false},mirrored:{value:false},
      pieceA:{value:new THREE.Vector4()},pieceB:{value:new THREE.Vector4()},pieceAt:{value:new THREE.Vector4()},
      dark:{value:new THREE.Vector3()},ginger:{value:new THREE.Vector3()},cream:{value:new THREE.Vector3()},
      tint:{value:tint},blink:{value:0},lid:{value:new THREE.Vector2()},
      eyeRadius:{value:id==='jam'?new THREE.Vector2(50,43):new THREE.Vector2(16,14)},
      eyeL:{value:new THREE.Vector4(...left)},eyeR:{value:new THREE.Vector4(...right)},
      body:{value:new THREE.Vector2()},lap:{value:-1},turn:{value:0},
      breath:{value:new THREE.Vector4()},chest:{value:new THREE.Vector4()},belly:{value:new THREE.Vector2()},
      tail:{value:new THREE.Vector3()},sway:{value:new THREE.Vector2()},
      useWalkRig:{value:false},gaitTail:{value:new THREE.Vector4()},gaitCell:{value:new THREE.Vector3()},
      ear:{value:new THREE.Vector4(0,1,0,1)},flick:{value:0},
      tailSide:{value:new THREE.Vector2()},tailBand:{value:new THREE.Vector4()},
      swish:{value:0},swishRoot:{value:new THREE.Vector4()},swishEdge:{value:new THREE.Vector4()},
      swishX:{value:new THREE.Vector4()},swishY:{value:new THREE.Vector4()}
    },
    vertexShader:`
      varying vec2 local;
      uniform vec2 body;
      uniform float turn;
      uniform vec3 tail;   // root height, inner edge, side (1 right, -1 left, 0 the whole top)
      uniform vec2 sway;   // width at the tip in cell units, phase
      // The walking drawings keep the head still. Only the ears and tail move.
      uniform bool useWalkRig;
      uniform vec4 gaitTail;   // root row, tip row, reach, phase
      uniform vec3 gaitCell;   // width, height, 1 when the view is mirrored
      uniform vec4 ear;        // centre column, half width, tip row, root row
      uniform float flick;     // how far the tip goes, in pixels
      uniform vec2 tailSide;
      uniform vec4 tailBand;   // the tail in front of the head, seen from behind
      float ease(float a,float b,float x){float k=clamp((x-a)/(b-a),0.,1.);return k*k*(3.-2.*k);}
      ${gonWalkVertex}
      vec2 walkRig(vec2 p){
        if(gaitCell.z<0.)return gonWalkRig(p);
        bool m=gaitCell.z>.5;
        if(m)p.x=gaitCell.x-p.x;
        vec2 q=p;
        if(flick!=0.){
          float e=clamp((ear.w-p.y)/(ear.w-ear.z),0.,1.1);
          e*=e*(1.-ease(ear.y*.6,ear.y*1.5,abs(p.x-ear.x)));
          q+=e*vec2(flick,.35*abs(flick));
        }
        float h=max(0.,(gaitTail.x-p.y)/(gaitTail.x-gaitTail.y));
        float on=1.;
        if(tailSide.x!=tailSide.y)on=ease(tailSide.x,tailSide.y,p.x);
        if(tailBand.x!=tailBand.y){
          float b=ease(tailBand.x,tailBand.y,p.x)*(1.-ease(tailBand.z,tailBand.w,p.x));
          on=b+(1.-b)*(1.-ease(45.,105.,p.y));
        }
        float k=gaitTail.z*on*h*h*(3.-h)*.5;
        q+=k*vec2(sin(gaitTail.w-1.3*h),tailSide.x!=tailSide.y ? .22*cos(gaitTail.w-1.3*h) : 0.);
        if(m)q.x=gaitCell.x-q.x;
        return q;
      }
      void main(){
        local=vec2(uv.x,1.-uv.y);
        vec3 q=position;
        if(sway.x>0.){
          // The root stays put and the tip arrives a little later.
          float h=max(0.,(uv.y-tail.x)/(1.-tail.x));
          float at=tail.z>0. ? uv.x : 1.-uv.x;
          float on=tail.z==0. ? 1. : smoothstep(tail.y,tail.y+.08,at);
          q.x+=sway.x*on*h*h*(3.-h)*.5*sin(sway.y-1.3*h);
        }
        if(useWalkRig){
          vec2 p=local*gaitCell.xy,d=walkRig(p)-p;
          q.xy+=vec2(d.x,-d.y)/gaitCell.xy;
        }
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
      uniform bool premultipliedPage,pieces,mirrored;
      uniform vec4 pieceA,pieceB,pieceAt;   // two rectangles in the sheet, then where each sits in the cell
      uniform vec4 rect,eyeL,eyeR;
      uniform vec3 dark,ginger,cream,tint;
      uniform vec2 pixels,lid,eyeRadius;
      uniform float blink;
      uniform vec4 breath,chest;   // amount, density, centre, spread; then the rows from chest to belly
      uniform vec2 belly;
      uniform float swish;       // a seated guest's tail, -1 to 1
      uniform vec4 swishRoot,swishEdge;   // root, end, centre row, shift; then edge, its feather, lowest row, angle
      uniform vec4 swishX,swishY;         // the line above the tail, in four points
      varying vec2 local;
      vec4 paint(vec2 p){
        return texture2D(page,vec2(p.x,1.-p.y),-.8);   // see gx below
      }
      // Nothing outside the piece, but keep its soft edge so that two pieces add up to one drawing.
      vec4 piece(vec4 r,vec2 at,vec2 p,vec2 gx,vec2 gy){
        vec2 q=p-at,o=max(-q,q-r.zw);
        if(max(o.x,o.y)>3.)return vec4(0.);
        q=(r.xy+q)/pixels;
        return textureGrad(page,vec2(q.x,1.-q.y),gx,gy);
      }
      float rowAbove(float x){
        vec3 k=clamp((x-swishX.xyz)/(swishX.yzw-swishX.xyz),0.,1.);
        return swishY.x+dot(k,swishY.yzw-swishY.xyz);
      }
      // The same curve as tail() in seated.js, for a tail that lies to the left of the paws.
      vec2 swing(vec2 p){
        vec2 q=p-.5;
        if(q.x<=swishRoot.x||q.x>=swishEdge.x||q.y>=swishEdge.z)return p;
        float top=rowAbove(q.x);
        float m=smoothstep(swishRoot.x,swishRoot.y,q.x)*(1.-smoothstep(swishEdge.x-swishEdge.y,swishEdge.x,q.x))
          *smoothstep(top,top+6.,q.y)*(1.-smoothstep(swishEdge.z-5.,swishEdge.z,q.y));
        float a=swishEdge.w*swish,c=cos(a),s=sin(a);
        vec2 d=q-vec2(swishRoot.x+swishRoot.w*swish,swishRoot.z);
        return p+m*(swishRoot.xz+vec2(c*d.x+s*d.y,c*d.y-s*d.x)-q);
      }
      void main(){
        vec2 p=rect.zw*local;
        if(breath.x>0.){
          // The same curve as breath() in seated.js.
          float d=breath.y,dx=p.x-breath.z;
          float a=breath.x*smoothstep(chest.x,chest.y,p.y)*(1.-smoothstep(chest.z,chest.w,p.y));
          float b=breath.x*smoothstep(chest.z+7.*d,chest.w,p.y)*(1.-smoothstep(belly.x,belly.y,p.y))*smoothstep(breath.w,breath.w+14.*d,abs(dx));
          p+=vec2(clamp(dx,-68.*d,68.*d)*(1./(1.+.017*a)-1.)-sign(dx)*.91*d*b,1.03*d*a+.21*d*b);
        }
        if(swish!=0.)p=swing(p);
        if(mirrored)p.x=rect.z-p.x;
        // Taken here, before any branch. Inside one, a small screen picks a wrong mip level at the edge of the lid.
        // Shrinking blends in the next smaller copy and loses a third of the fur and
        // eye detail. .574 is .8 of a level sharper, the closest to a clean resize.
        vec2 gx=dFdx(p)/pixels*vec2(.574,-.574),gy=dFdy(p)/pixels*vec2(.574,-.574);
        vec4 s=pieces ? piece(pieceA,pieceAt.xy,p,gx,gy)+piece(pieceB,pieceAt.zw,p,gx,gy)
          : paint((rect.xy+p)/pixels);
        if(s.a<.08)discard;
        if(blink>0.){
          vec4 eye=length(p-eyeL.xy)<length(p-eyeR.xy)?eyeL:eyeR;
          vec2 d=p-eye.xy;
          float r=length(d/eyeRadius);
          if(r<1.){
            vec2 q=(lid+eye.zw+d)/pixels;
            vec3 closed=textureGrad(page,vec2(q.x,1.-q.y),gx,gy).rgb;
            float a=(1.-smoothstep(.72,1.,r))*smoothstep(0.,.20,blink-.8*(.5-d.y/(2.*eyeRadius.y)));
            s.rgb=mix(s.rgb,closed,a);
          }
        }
        // Restore straight colour after filtering so tint and blending apply alpha only once.
        if(premultipliedPage) s.rgb/=s.a;
        vec3 c=s.rgb*255.;
        float y=dot(c,vec3(.2126,.7152,.0722));
        float warm=smoothstep(40.,86.,c.r-c.b)*smoothstep(7.,22.,c.g-c.b);
        vec3 delta=mix(mix(dark,cream,smoothstep(112.,187.,y)),ginger,warm);
        c+=smoothstep(25.,65.,y)*delta;
        // Raw sRGB art, drawn after scene tint. Do not apply a second filmic curve.
        gl_FragColor=vec4(clamp(c/255.,0.,1.)*mix(vec3(1.),tint,.22),s.a);
      }`
  });
  // A cat can switch from a composited canvas to a straight-alpha atlas in one frame.
  material.onBeforeRender=()=>{
    const u=material.uniforms;
    u.premultipliedPage.value=!!u.page.value?.premultiplyAlpha;
    u.pieces.value=!!u.page.value?.userData.pieces;
    if(!u.pieces.value)u.mirrored.value=false;
  };
  return material;
}

// Where the raised tail leaves the body in each walking view. From the
// front and back only the part above the ears is free to move.
const tailRoots={jam:[.52,.72],gon:[.63,.92],ses:[.61,.91],ral:[.65,.92]};
// Cell pixels: tail from root to tip and reach, then each ear's centre,
// half width, tip row, root row and signed flick distance.
// A cat gets its own rows only with its own full-size walk.
const sideRig={tail:[450,30,46],tailSide:[620,325],ears:[[885,65,92,270,11]]};
const walkRigs={ses:{
  120:sideRig,128:{...sideRig,mirrored:true},
  136:{tail:[400,20,46],tailSide:[400,615],ears:[[137,50,110,235,-11],[318,62,108,245,11]]},
  144:{tail:[430,30,46],tailSide:[550,370],ears:[[603,62,135,275,-11],[787,52,130,250,11]]},
  152:{tail:[142,20,16],ears:[[95,48,145,255,-11],[290,50,145,255,11]]},
  160:{tail:[520,20,30],band:[95,152,242,300],ears:[[92,52,115,225,-11],[300,55,115,225,11]]}
}};
const none=[0,0,0,0];
function walkMotion(c,time,frame,w,h) {
  if(c.art.id==='gon')return gonWalkMotion(c,time,frame,w,h);
  const u=c.mesh.material.uniforms, stepping=frame>=120;
  const rig=walkRigs[c.art.id]?.[stepping ? frame&~7 : {105:136,109:144,113:152}[frame]];
  u.useWalkRig.value=!!rig&&!c.act;
  if(!u.useWalkRig.value)return false;
  u.gaitCell.value.set(w,h,rig.mirrored?1:0);
  u.gaitTail.value.set(...rig.tail,time*4.4+c.index*1.7);
  u.tailSide.value.fromArray(rig.tailSide??none);
  u.tailBand.value.fromArray(rig.band??none);
  // The same flick as in a seat. The two ears take turns, half a cycle apart.
  const clock=time+c.index*3.1, first=seatedMotion(clock).ear, second=seatedMotion(clock+11.4).ear;
  const ear=rig.ears[second>first ? rig.ears.length-1 : 0];
  u.ear.value.fromArray(ear);
  u.flick.value=Math.max(first,second)*ear[4];
  return true;
}
function swayTail(c,time,frame,width,w,h) {
  const u=c.mesh.material.uniforms;
  if(walkMotion(c,time,frame,w,h)){u.sway.value.x=0;return;}
  const walking=(frame>=40&&frame<=43)||frame>=100;
  if(!walking||c.act){u.sway.value.x=0;return;}
  const [root,top]=tailRoots[c.art.id];
  if(frame>=136)frame=[105,109,113,117][(frame-136)>>3];
  const right=frame<=43||(frame>=120&&frame<128), left=(frame>=100&&frame<104)||(frame>=128&&frame<136);
  if(right||left)u.tail.value.set(root,.66,right?-1:1);
  else if(frame>=112&&!(c.art.id==='gon'&&frame<116))u.tail.value.set(top,0,0);
  else if(frame>=112)u.tail.value.set(root,.68,-1);
  else u.tail.value.set(root,.55,frame>=108?-1:1);
  u.sway.value.set((c.art.id==='jam'?.2:.15)/width,time*4.4+c.index*1.7);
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
  jam: {"27":0.91,"11":0.91,"0":1.107,"8":0.96,"9":0.96,"10":0.96,"13":0.86,"16":1.107,"23":1.02,"33":0.789,"36":0.83,"37":0.83,"38":0.83,"39":0.83,"45":0.971,"46":0.971,"47":0.971,"48":0.971,"49":0.86,"50":0.86,"52":0.86,"53":0.819,"54":0.819,"55":0.819,"56":0.819,"57":0.874,"58":0.874,"59":0.874,"60":0.874,"61":0.91,"62":0.94,"63":0.94,"64":0.963,"65":0.86},
  gon: {"27":0.9,"11":0.9,"0":1.033,"1":0.968,"2":0.817,"8":0.93,"9":0.93,"10":0.93,"13":0.832,"16":1.033,"17":0.968,"23":0.98,"33":0.785,"36":0.82,"37":0.82,"38":0.82,"39":0.82,"45":0.792,"46":0.792,"47":0.792,"48":0.792,"49":0.983,"50":0.983,"52":0.983,"53":0.835,"54":0.835,"55":0.835,"56":0.835,"57":0.891,"58":0.891,"59":0.891,"60":0.879,"61":0.937,"62":0.946,"63":0.946,"64":0.937,"65":0.983},
  ral: {"27":0.84,"11":0.84,"0":0.904,"1":0.8,"2":0.794,"8":0.84,"9":0.84,"10":0.84,"13":0.896,"16":0.904,"17":0.8,"23":0.87,"33":0.925,"36":0.82,"37":0.82,"38":0.82,"39":0.82,"45":0.84,"46":0.84,"47":0.84,"48":0.84,"49":1.036,"50":1.036,"52":1.036,"53":0.889,"54":0.889,"55":0.889,"56":0.889,"57":0.915,"58":0.915,"59":0.915,"60":0.894,"61":0.898,"62":0.942,"63":0.942,"64":0.914,"65":1.036},
  ses: {"27":0.96,"11":0.96,"0":0.997,"1":0.898,"2":0.819,"8":0.85,"9":0.85,"10":0.85,"13":0.915,"16":0.997,"17":0.898,"23":0.84,"33":0.873,"36":0.72,"37":0.72,"38":0.72,"39":0.72,"45":0.852,"46":0.852,"47":0.852,"48":0.852,"49":0.965,"50":0.965,"52":0.965,"53":0.884,"54":0.884,"55":0.884,"56":0.884,"57":0.885,"58":0.885,"59":0.885,"60":0.852,"61":0.906,"62":0.935,"63":0.935,"64":0.89,"65":0.965}
};

// Keep the atlas read-only, including when two residents share a coat.
// Retain one working texture per cat and release it when the cell changes.
function seatedPage(c, time, frame, atlas, cell) {
  const u=c.mesh.material.uniforms;
  const key=c.art.id+frame;
  const pose=c.art.still ? stillPose : seatPoses[key];
  if(!pose || c.poseHold==null && (c.state!=='idle' || c.pose!=='sit' || c.transition?.length ||
     c.act || c.hunt || c.goal || c.want || c.groomT>0)) {
    c.seatedStart=null;
    return null;
  }
  // A seat alternates between two drawings. Keep both, so a head tilt never
  // reads the atlas back again.
  const kept=c.seats??=[];
  const known=kept.find(seat=>seat.key===key&&seat.atlas===atlas);
  if(known)c.seated=known;
  else {
    const [,,w,h]=cell, cut=c.frame==null ? {image:atlas.image,x:cell[0],y:cell[1]} : cutOut(atlas,cell);
    if(!cut)return undefined;
    const canvas=document.createElement('canvas');
    canvas.width=w;
    canvas.height=h;
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    if(!ctx)return null;
    ctx.drawImage(cut.image,cut.x,cut.y,w,h,0,0,w,h);
    if(cut.image!==atlas.image)cut.image.close();
    const rig=seatedRig(ctx.getImageData(0,0,w,h).data,w,h,pose);
    const page=new THREE.DataTexture(rig.pixels,w,h);
    page.flipY=true;
    page.generateMipmaps=atlas.generateMipmaps;
    page.minFilter=atlas.minFilter;
    page.magFilter=atlas.magFilter;
    page.anisotropy=atlas.anisotropy;
    c.seated={key,rig,page,atlas};
    kept.push(c.seated);
    if(kept.length>2)kept.shift().page.dispose();
  }
  const {rig,page}=c.seated;
  if(key==='gon71' && c.art.petImage){
    if(c.petFront!=null){
      drawGonPet(c.seated,c.art.petImage,c.petFront);
      return page;
    }
    if(c.seated.petFrame!=null){
      drawGonPet(c.seated,c.art.petImage,0);
      c.seated.petFrame=null;
      c.seatedStart=null;
    }
  }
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
  motion.blink=Math.max(motion.blink,c.petLid||0,c.poseLid||0);   // A slow blink while petted.
  const weight=THREE.MathUtils.smoothstep(time-c.seatedStart,0,.2);
  motion.tail*=weight;
  motion.ear*=weight;
  motion.breath*=weight;
  if(pose.density || !pose.protect && pose.tail!=='jam'){
    // Breathe in the shader. Moving every pixel here would take longer than a
    // frame on a phone. Only paws or a tail that must hold still need the rig.
    const [cx,y0,y1,y2,y3,y4,y5,spread,q]=pose.chest;
    u.breath.value.set(motion.breath*q,pose.density||1,cx,spread);
    u.chest.value.set(y0,y1,y2,y3);
    u.belly.value.set(y4,y5);
    motion.breath=0;
  }
  // Thirty drawings a second are enough for a tail. Each one is a new upload.
  if(!(time-c.seated.drawn<1/30-1e-6)){
    if(rig.draw(motion))page.needsUpdate=true;
    c.seated.drawn=time;
  }
  return page;
}

// Coats picked by hand have one seated drawing. They breathe, flick an ear and
// sway the tail, and stay seated until their other poses are drawn.
const stillPose={
  id:'still',eyes:[],
  ear:[130,62,-1,98,168,6,38,70,1],
  chest:[175,170,205,215,285,295,365,75,1],
  tail:[58,112,408,3,-1.7,146,8,434,[[40,392],[58,386],[100,384],[125,389],[146,400]]]
};
function drawStill(c, time) {
  if(c.art.motion)return c.art.motion.draw(c,time,seatedMotion,seatedRig);
  const map=c.art.still,{width:w,height:h}=map.image,u=c.mesh.material.uniforms;
  if(c.transition)c.transition.length=0;
  c.composite=c.tongue.visible=false;
  const generated=c.art.id.startsWith('generated/');
  u.page.value=generated?map:seatedPage(c,time,0,map,[0,0,w,h])||map;
  if(c.frame!==0){
    u.rect.value.set(0,0,w,h);
    u.pixels.value.set(w,h);
    c.frame=0;
  }
  const scale=1.93/(generated?h:410);
  c.mesh.scale.set(w*scale,h*scale,1);
  c.mesh.position.set(0,generated?0:-4*scale,0);
  return 0;
}

// The eating pose shares the upright head, foot line and scale of right loaf #1.
const snackLoaf={};
for(const id of ['gon']){
  const row=snackLoaf[id]={},sheet=sheets[id+'-loaf'];
  for(const n of [1,80]){
    const [,,w,h,bw]=sheet.frames[n];
    row[n]={px:bw*actorScale(id,n)/w,w,h,inset:sheet.footInsets[n]};
  }
}
// 새 자세는 눈을 감은 채 나타나 천천히 뜬다. 0은 뜬 눈, 1은 감은 눈
const kindOf=n=>[0,16,70,71,72].includes(n)||n>=45&&n<=48||n>=73&&n<=76||n>=83&&n<=86?'sit':n===1||n===80?'loaf':n>=120&&n<168?'walk'+(n-120>>3):({100:'walk0',101:'walk1',105:'walk2',109:'walk3',113:'walk4',117:'walk5'})[n]??n;
function poseLid(c,time,requested){
  const holding=c.poseHold!=null&&c.transition?.[0]?.[0]===c.poseHold;
  if(!holding)c.poseHold=null;
  if(c.frame!=null&&kindOf(requested)!==kindOf(c.frame))c.poseAt=time;
  if(!holding&&c.transition?.length&&kindOf(requested)==='loaf')c.poseAt=time;   // 잠들기 직전과 깨어 일어설 때 거치는 엎드린 그림은 눈을 감고 있다
  return c.poseLid=Math.max(1-THREE.MathUtils.smoothstep(time-(c.poseAt??-9),.07,.3),holding?1-THREE.MathUtils.smoothstep(c.transition[0][1],.08,.2):0);
}
export function drawCat(c, time) {
  if(!c.code)return drawSheets(c,time);
  c.code.draw(time,frameFor,frame=>poseLid(c,time,frame));   // 확정 그림만 그린다. 옛 시트로 넘어가지 않는다
  return c.frame;
}
let opening=false;
function drawSheets(c, time) {
  if(c.code)return c.frame;   // 마지막 방어: 네 아이는 어떤 경우에도 옛 시트로 그리지 않는다
  opening=!!c.code && c.petFront==null && time-(c.codeFrom??=time)<12;
  const breathing=c.mesh.material.uniforms.breath.value.x;
  c.mesh.material.uniforms.breath.value.x=0;   // only a seated page sets it again below
  if(c.art.still)return drawStill(c,time);
  // Step off the scratch pose into the right-facing seat. Prepare both head angles if it alternates.
  if(c.act?.g.k==='scratch' && c.act.t>=c.act.dur-1 && !c.act.seatQueued){
    c.act.seatQueued=true;
    const sit=seats[c.art.id]?.[c.art.scratch?.view===104?leftStep:rightStep]?.[0];
    for(const n of sit ? [sit] : [0,16]){
      const name=sheetFor(c.art,n), map=c.art[name], cell=sheets[c.art.id+"-"+name]?.frames[n];
      if(map && cell && !c.seats?.some(p=>p.key===c.art.id+n && p.atlas===map))cutOut(map,cell,true);
    }
  }
  if(drawChuru(c,snackLoaf) || drawGonScratch(c) || drawScratch(c) || drawLaps(c,time) || drawNut(c,sheets))return c.frame;
  const {mesh,art}=c, id=art.id;
  let requested=frameFor(c,time);
  // 관절 코드에만 있는 자세를 열지 못했으면 옛 그림에서 가장 가까운 자세를 쓴다
  if(id!=='gon' && c.code && !['-daily','-walk','-walk2'].some(n=>sheets[id+n]?.frames[requested]))requested=requested>=87&&requested<=96 ? (c.t>.7?11:27) : ({100:109,101:105,117:27})[requested]??requested;
  // 돌아서는 칸은 두 번째 걷기 그림에만 있다. 아직 안 왔으면 45°로 선 그림을 쓴다. 없는 칸을 꺼내면 초원이 멈춘다
  if(id==='gon' && !art.walk2)requested=({100:109,101:105,117:c.restSide===105?105:109})[requested]??requested;
  if(id==='gon' && c.stretchFailed && requested>=87 && requested<=96)requested=requested>=92?105:109;
  if(id==='gon' && requested>=87 && requested<=96){
    const name=requested>=92?'stretch2':'stretch';
    const target=art[name]??=later(id+'-'+name,firstScreen);
    if(!resident(target,time)){
      if(c.stretchWait!==target){
        c.stretchWait=target;
        warm(target).catch(()=>{if(c.stretchWait===target){c.stretchFailed=true;art[name]=null;c.stretchWait=null;}});
      }
      requested=requested>=92?105:109;
    }
  }
  // Never fall back to an old hunt buried in a loaf sheet. Keep an available
  // standing or resting pose if a full-size sheet did not load.
  if(!sheets[id+'-daily']){
    const name=sheetFor(art,requested);
    if(!art[name] || !sheets[id+'-'+name]?.frames[requested] ||
       (sheets[id+'-hunt']?.frames[requested] && !art.hunt?.image)){
      requested=art.walk ? 109 : 0;
    }
  }
  poseLid(c,time,requested);
  const hunt=sheets[id+'-hunt']?.frames[requested] && art.hunt;
  const play=!hunt && sheets[id+'-play']?.frames[requested] && art.play;
  const walk2=sheets[id+'-walk2']?.frames[requested] && art.walk2;
  const walk=walk2 || requested>=100 && art.walk;
  const stretching=!hunt && id==='gon' && requested>=87 && requested<=96 && (requested>=92?'stretch2':'stretch');
  const facing=!hunt && sheets[id+'-seat']?.frames[requested] && art.seat;
  const lying=!hunt && !facing && sheets[id+'-loaf']?.frames[requested] && art.loaf;
  const rest=!hunt && !facing && !lying && sheets[id+'-rest']?.frames[requested] && art.rest;
  const sheet=sheets[id+(stretching ? '-'+stretching : hunt ? '-hunt' : walk2 ? '-walk2' : walk ? '-walk' : play ? '-play' : facing ? '-seat' : lying ? '-loaf' : rest ? '-rest' : '-daily')];
  const portrait=!stretching && !hunt && !play && !walk && !facing && !lying && !rest && !art.daily;
  const frame=portrait ? 0 : requested;
  const [x,y,w,h,bw,bh,delta,joined]=sheet.frames[frame];
  const atlas=(stretching && art[stretching]) || hunt || walk || play || facing || (lying && art.loaf) || rest || art.daily || art.portrait;
  const seated=!portrait && seatedPage(c,time,frame,atlas,sheet.frames[frame]);
  lookAhead(c,time);
  sweep(time);
  const map=seated===undefined ? null : seated || resident(atlas,time) || (c.frame==null && atlas);
  if(!map){
    // Not unpacked yet. Keep the whole previous drawing: page, cell, size and feet.
    mesh.material.uniforms.breath.value.x=breathing;
    c.waiting=true;
    return c.frame;
  }
  const u=mesh.material.uniforms;
  const loaf=frame===1 || frame===80;
  if (frame!==c.frame || u.page.value!==map) {
    // The UV rectangle belongs to the actor, not the shared texture. Two cats
    // with the same coat can walk and rest independently.
    u.page.value=map;
    const single=portrait || seated;
    u.rect.value.set(single?0:x,single?0:y,w,h);
    u.pixels.value.set(single?w:sheet.width,single?h:sheet.height);
    if(joined){
      const [a,b]=joined.parts;
      u.pieceA.value.fromArray(a);u.pieceB.value.fromArray(b);
      u.pieceAt.value.set(a[4],a[5],b[4],b[5]);
      u.mirrored.value=!!joined.flip;
    }
    u.dark.value.fromArray(delta);
    u.ginger.value.fromArray(delta,3);
    u.cream.value.fromArray(delta,6);
    if(loaf){
      const opposite=frame===80;
      const drawn=sheet.eyes?.[frame];   // both eyes, then the radius, in a redrawn cell
      const [left,right]=drawn??(opposite?oppositeEyes:eyes)[id];
      u.lid.value.fromArray(sheet.frames[opposite?81:17]);
      u.eyeL.value.fromArray(left);
      u.eyeR.value.fromArray(right);
      if(drawn)u.eyeRadius.value.fromArray(drawn[2]??[59,50]);
      else if(id==='jam')u.eyeRadius.value.set(50,43);
      else{
        if(lying)u.eyeRadius.value.set(36,36);
        else if(opposite)u.eyeRadius.value.set(id==='ral'?28:23,id==='ral'?23:21);
        else u.eyeRadius.value.set(id==='ses'?18:16,id==='ral'?14:15);
      }
    }
    c.frame=frame;
  }
  const house=c.act?.g.k==='house' && (frame===2 || frame===82);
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
  if(loaf)u.blink.value=Math.max(u.blink.value,c.petLid||0,c.poseLid||0);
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
    // Centred inside the quilted opening. The rim is drawn again in front
    // of the cat, so the body keeps its size and tucks in behind it.
    const shell=c.act.g.m.scale;
    dx=-.156*shell.x;
    dy=.105*shell.y;
    if(id==='gon' || c.code?.live){
      const left=(frame===82)!==(id==='jam');
      // Centres and bottom edges on the two approved 2304 × 2106 compositions.
      // The shell alone is mirrored. The curled bodies are separate paintings.
      dx=((left?1612:744.5)/2304-.5)*Math.abs(shell.x);
      dy=(1-(left?1815:1816)/2106-61/1199)*shell.y;
    }
  }
  swayTail(c,time,frame,mesh.scale.x,w,h);
  mesh.position.set(dx,dy,house?.025:0);
  drawHunt(c);
  c.composite=!!play && frame!==12;
  return frame;
}

export const HOUSE_RIM=[.5276,.6410,.5260,.6596,.5231,.6780,.5189,.6959,.5136,.7133,.5072,.7302,.4994,.7462,.4909,.7617,.4815,.7764,.4711,.7902,.4597,.8030,.4476,.8151,.4344,.8254,.4204,.8343,.4058,.8420,.3907,.8483,.3750,.8528,.3592,.8560,.3430,.8578,.3267,.8574,.3106,.8552,.2947,.8513,.2789,.8461,.2636,.8394,.2488,.8311,.2345,.8215,.2211,.8103,.2086,.7976,.1973,.7835,.1872,.7682,.1783,.7518,.1711,.7344,.1655,.7163,.1612,.6978,.1582,.6790,.1568,.6600,.1570,.6410,.1588,.6222,.1619,.6038,.1661,.5858,.1714,.5682,.1776,.5512,.1851,.5348,.1937,.5191,.2033,.5045,.2141,.4908,.2258,.4783,.2384,.4669,.2516,.4566,.2655,.4474,.2801,.4396,.2953,.4336,.3110,.4295,.3269,.4264,.3430,.4244,.3593,.4241,.3756,.4256,.3917,.4292,.4075,.4346,.4228,.4415,.4377,.4499,.4518,.4600,.4650,.4716,.4771,.4847,.4881,.4992,.4980,.5146,.5068,.5308,.5140,.5481,.5200,.5659,.5244,.5844,.5269,.6032,.5280,.6221];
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
  house: ['숨숨집', 3.3, 'hideaway'],
  scratch: ['스크래쳐', 2.32, 'scratcher-oval'],
  mouse: ['쥐돌이', .88, 'mouse'],
  peanut: ['땅콩 캣잎', .76, 'catnip-peanut', 'catnip-peanut-round', 'catnip-peanut-smile'],
  bowl: ['전용 물그릇', .56, 'cup-cat', 'cup-dog']
};

export function giftArt(k, variant, gonHouse=false, entryRight=false) {
  // Keep previously saved toy entries readable.
  const [,usualWidth,...files] = gifts[k === 'toy' ? 'mouse' : k];
  const width=gonHouse ? 575.194/155.4578516885812 : usualWidth;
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
  mesh.userData.entryRight=gonHouse && entryRight;
  mesh.visible = false;
  load('gifts/' + file).then(map => {
    material.map = map;
    material.needsUpdate = true;
    mesh.scale.set(mesh.userData.entryRight?-width:width, width * map.image.height / map.image.width, 1);
    if(k==='house'){
      const c=document.createElement('canvas'),w=c.width=map.image.width,h=c.height=map.image.height,x=c.getContext('2d');
      // The opening is not a true ellipse. Follow the rim measured from the house drawing
      // (scripts/cat-nest.cjs --rim), or a sliver of the inside shows beside the sleeper.
      const hole=()=>{x.beginPath();for(let i=0;i<HOUSE_RIM.length;i+=2)x.lineTo(w*HOUSE_RIM[i],h*HOUSE_RIM[i+1]);x.closePath();};
      x.drawImage(map.image,0,0);x.globalCompositeOperation='destination-out';x.filter='blur(2px)';
      hole();x.fill();
      const rim=new THREE.CanvasTexture(c);rim.colorSpace=THREE.SRGBColorSpace;rim.anisotropy=2;
      const front=new THREE.Mesh(mesh.geometry,new THREE.MeshBasicMaterial({map:rim,transparent:true,depthTest:false,depthWrite:false,toneMapped:false}));
      front.visible=false;mesh.add(front);mesh.userData.front=front;
      // 드나드는 동안 쓰는 세 겹. 입구 윗벽(top)은 처음부터, 아랫벽(low)은 발이 넘어간 뒤부터 아이 앞을 가린다. 빈 집 안(veil)이 걷히며 자는 얼굴이 보인다
      const layer=(name,geometry,map)=>{const m=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({map,transparent:true,depthTest:false,depthWrite:false,toneMapped:false}));m.visible=false;mesh.add(m);mesh.userData[name]=m};
      const part=(a,b)=>{const g=new THREE.PlaneGeometry(1,b-a).translate(0,(a+b)/2,0),u=g.attributes.uv;for(let i=0;i<4;i++)u.setY(i,a+(b-a)*u.getY(i));return g};
      layer('top',part(.36,1),rim);layer('low',part(0,.36),rim);
      const v=document.createElement('canvas');v.width=w;v.height=h;const q=v.getContext('2d');q.beginPath();for(let i=0;i<HOUSE_RIM.length;i+=2)q.lineTo(w*HOUSE_RIM[i],h*HOUSE_RIM[i+1]);q.closePath();q.clip();q.drawImage(map.image,0,0);
      const empty=new THREE.CanvasTexture(v);empty.colorSpace=THREE.SRGBColorSpace;empty.anisotropy=2;layer('veil',mesh.geometry,empty);
    }
    mesh.userData.ready = true;
  }).catch(() => { mesh.userData.ready = false; });
  return mesh;
}
