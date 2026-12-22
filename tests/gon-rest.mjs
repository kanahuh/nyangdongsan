import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import test from 'node:test';
import sharp from 'sharp';
import {sheets} from '../public/meadow/frames.js';
import {seatPoses, seatedRig} from '../public/meadow/seated.js';

// 12-22 approved paintings. Each digest covers decoded pixels in the listed
// order, including semitransparent whiskers and excluding invisible RGB.
const rows = [
  [[71,83,84,85,86], 'b850d667baed45082da4582a473e039137b5f7bdb7e5e7e73875f6c9ea0ed210'],
  [[70,73,74,75,76], '98a4eb5e151f5f1cb5f897b5bf017657b5b008eea78e82882a42c2353f4c70a9'],
  [[0,45,46,47,48], 'ca9918443ac85b8908096f64dc0d2d3c0ff196a4383edca45476a3447b9338b6'],
  [[1,17,2], '9cabb3ebcdfa34204c311ab773f9e866e3ada0962cbb7ec4e5279bd1746d2f4d'],
  [[80,81,82], 'e1ec01d36e14814d0b49df2ec04de3cb328276f5e91a5b81df79946ec69d967e']
];

// Measured in the native seat texture. The same point in each iris stays
// visible during a half blink and must disappear when the lids close.
const irises = {
  71: [[337,273],[519,273]],
  70: [[104,232],[247,233]],
  0: [[527,213],[684,206]]
};
function checkBlink(n, data, w, h) {
  const rig = seatedRig(data,w,h,seatPoses['gon'+n]);
  for(const blink of [0,.5,1,.5,0]) {
    rig.draw({blink});
    for(const [x,y] of irises[n]) {
      const green = rig.pixels[4*(w*y+x)+1];
      assert.ok(blink===1 ? green<120 : green>155,'눈 위치 #'+n+' '+blink);
    }
    if(!blink)assert.ok(data.equals(rig.pixels),'깜빡인 뒤 원복 #'+n);
  }
  rig.draw({ear:1,tail:-1});
  assert.ok(!data.equals(rig.pixels));
  rig.draw({});
  assert.ok(data.equals(rig.pixels),'귀·꼬리 원복 #'+n);
}

test('곤지 앉기 A, 그루밍, 식빵, 잠의 확정 그림·배율·접지와 눈 위치',async()=>{
  const textures = {};
  for(const key of ['gon-seat','gon-loaf']) {
    const file = fileURLToPath(new URL('../public/meadow/'+key+'.webp',import.meta.url));
    const {data,info} = await sharp(file).ensureAlpha().raw().toBuffer({resolveWithObject:true});
    const {width,height} = sheets[key];
    assert.deepEqual([info.width,info.height],[width,height]);
    assert.ok(width<=4096 && height<=4096);
    textures[key] = data;
  }
  assert.deepEqual(Object.keys(sheets['gon-loaf'].frames),['1','17','80','81']);
  for(const [ids,expected] of rows) {
    const digest = createHash('sha256');
    let seat;
    for(const n of ids) {
      const loaf = [1,17,80,81].includes(n);
      const key = loaf ? 'gon-loaf' : 'gon-seat';
      const sheet = sheets[key], pixels = textures[key];
      const [x,y,w,h,bw,bh,rgb] = sheet.frames[n];
      assert.deepEqual(rgb,Array(9).fill(0));
      assert.ok(x>=0 && x+w<=sheet.width && y>=0 && y+h<=sheet.height);
      const wash = ids.length===5 && n!==ids[0];
      const scale = (loaf ? .968 : wash ? .792 : irises[n] ? 1.033 : .817)*.0131*155.4578516885812;
      const d = w/(bw*scale);
      assert.ok(d>=3.2 && Math.abs(d-h/(bh*scale))<1e-6,'전신 저장 배율 #'+n);
      const inset = sheet.footInsets[n];
      if(irises[n])seat = [w,h,d,inset];
      if(wash) {
        assert.deepEqual([w,h,inset],[seat[0],seat[1],seat[3]]);
        assert.ok(Math.abs(d-seat[2])<1e-6,'앉기와 그루밍 배율 #'+n);
      }
      const data = Buffer.alloc(w*h*4);
      for(let j=0;j<h;j++) {
        const p = 4*((y+j)*sheet.width+x);
        pixels.copy(data,4*j*w,p,p+4*w);
      }
      let floor = -1;
      for(let i=0;i<data.length;i+=4) {
        if(data[i+3]>=128)floor = Math.floor(i/(w*4));
        if(!data[i+3])data.writeUInt32LE(0,i);
      }
      // The loaf tail extends below the paws. In the other poses the tail
      // and supporting feet share the base line within two reference pixels.
      if(!loaf)assert.ok(Math.abs(h-inset-floor)/d<2,'접지 #'+n);
      digest.update(data);
      if(irises[n])checkBlink(n,data,w,h);
    }
    assert.equal(digest.digest('hex'),expected);
  }
});
