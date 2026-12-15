import * as THREE from 'three';
import { sheets } from './frames.js';

const loader = new THREE.TextureLoader();
const unit = 0.0131; // Original pose-board units to world units, including Gonji's larger build.
const root = '/meadow/';
const textureCache = new Map();
function load(key) {
  if (!textureCache.has(key)) {
    const task = loader.loadAsync(root + key + '.webp').then(map => {
      map.colorSpace = THREE.SRGBColorSpace;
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
    art.daily = await load(id + '-daily');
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

export function frameFor(c, time) {
  const a = c.act;
  const kind = a?.g.k;
  if (a && c.art.play) {
    const t = a.t;
    if (kind === 'churu' && t < 6) return t % 1.2 < .82 ? 13 : 33;
    if (kind === 'bowl') return t % 1.3 < .9 ? 12 : 32;
    if (kind === 'scratch') return [49,50,65,52][Math.floor(t / .15) % 4];
    if (kind === 'peanut') return peanut(t, c.art.id);
  }
  const hunt = c.hunt || (kind === 'mouse' || kind === 'toy' ? a : null);
  if (hunt) {
    const t = hunt.t;
    if (t < 1.6) return [36,37,38,37,36,37,39,38][Math.floor(t / .2)];
    if (t < 2.9) return t < 1.75 ? 23 : t < 2.16 ? 8 : t < 2.3 ? 10 : 9;
  }
  if (c.state === 'walk' || c.state === 'hop') return 40 + Math.floor(c.step * 6) % 4;
  if (c.state === 'idle' && c.groomT > 0) {
    const t = c.groomT % 2.1;
    return t < .36 || t >= 1.6 ? 45 : t < .57 || t >= 1.31 ? 46 : t < .77 || t >= 1.09 ? 47 : 48;
  }
  const phase = (time + c.index * .81) % 5;
  if (c.pose === 'curl') return phase > 2.4 && phase < 4.6 ? 34 : 2;
  if (c.pose === 'loaf') return phase > 1.9 && phase < 4.7 ? 17 : 1;
  return phase > 1.5 && phase < 3.8 ? 16 : 0;
}

export function drawCat(c, time) {
  const {mesh, art} = c;
  const frame = frameFor(c, time);
  const play = sheets[art.id + '-play'].frames[frame] && art.play;
  const sheet = sheets[art.id + (play ? '-play' : '-daily')];
  const [x,y,w,h] = sheet.frames[frame];
  const map = play || art.daily || art.portrait;
  if (c.frame !== frame || mesh.material.map !== map) {
    if (map !== art.portrait) {
      map.repeat.set(w / sheet.width, h / sheet.height);
      map.offset.set(x / sheet.width, 1 - (y+h) / sheet.height);
    }
    mesh.material.map = map;
    c.frame = frame;
  }
  const house = c.act?.g.k === 'house';
  // Frontal pictures retain the anatomical left sleeve regardless of travel direction.
  const facing = [0,16,45,46,47,48].includes(frame) ? 1 : c.dir;
  const scale = unit / 1.7 * (house ? .44 : 1);
  const base = art.portrait && !play ? sheets[art.id + '-daily'].frames[0] : null;
  mesh.scale.set((base ? base[2] : w) * scale * facing, (base ? base[3] : h) * scale, 1);
  mesh.position.set(house ? -.265 : 0, house ? .29 : 0, house ? .12 : .035);
  c.composite = !!play;
}

export const gifts = {
  churu: ['츄르', .87, 'churu'],
  house: ['숨숨이', 2.24, 'hideaway'],
  scratch: ['스크래쳐', 2.32, 'scratcher-dish', 'scratcher-oval'],
  mouse: ['쥐돌이', .88, 'mouse'],
  peanut: ['땅콩 캣잎', .76, 'catnip-peanut', 'catnip-peanut-round', 'catnip-peanut-smile'],
  bowl: ['전용 물그릇', 1.07, 'cup-cat', 'cup-dog']
};

export function giftArt(k, variant) {
  // Keep previously saved toy entries readable.
  const [,width,...files] = gifts[k === 'toy' ? 'mouse' : k];
  const file = files[variant % files.length];
  const material = new THREE.MeshBasicMaterial({transparent:true, alphaTest:.1, toneMapped:false});
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1,1).translate(0,.5,0), material);
  mesh.visible = false;
  load('gifts/' + file).then(map => {
    material.map = map;
    material.needsUpdate = true;
    mesh.scale.set(width, width * map.image.height / map.image.width, 1);
    mesh.userData.ready = true;
  }).catch(() => { mesh.userData.ready = false; });
  return mesh;
}
