import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import sharp from 'sharp';
import {sheets} from '../public/meadow/frames.js';
import {gonWalkMotion} from '../public/meadow/gon-walk.js';

// Dec 22 approved sources. Standing frame, source centre, contact line,
// ear-to-chin pixels, then the digest of the nine decoded cells in order.
// The back view has no visible chin. Its 1481 px from ears to feet represent 299 units.
const rows = {
  120: [100,856,1576,511,'0e2f0f80202cc47afe98fcc5a12bb7c2f448cf42aca01f86d0e19c6af71bb650'],
  128: [101,904,1649,516,'8c32bab5efd228777d5f41489f3ecabe7430d99bfe9e295825b078fea6084c47'],
  136: [105,559,1321,386,'7afbac594e77a7b2bf671ca71f9b76518a3f188b9edef7685b42dc7383cbf331'],
  144: [109,616,1498,466,'3d429f536510d0af2d3703a2cce1c98f6ed6840c82eb4fa05b5b89a9803d187d'],
  152: [113,525,1445,449,'662933ba9f2317a76dedd37716852021bdd50cbcc74f008c8ff586a6d5d908f0'],
  160: [117,482,1593,null,'ae0ddc6a73a5ffc494ad558da398282c794f9ea9ce033853296355590e93cbe7']
};
const hash = b=>createHash('sha256').update(b).digest('hex');
const near = (a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b);
const vector = ()=>({value:{set(...values){this.values=values},fromArray(values){this.set(...values)}}});
function unpack(sheet,pixels,frame){
  const [,,w,h,,,rgb,split]=frame;
  assert.deepEqual(rgb,Array(9).fill(0));
  assert.ok(!split.flip);
  const [top,base]=split.parts;
  assert.equal(top[5]+top[3],base[5]);
  const cell=Buffer.alloc(w*h*4);
  for(const [x,y,pw,ph,dx,dy] of split.parts){
    assert.equal(Math.abs(x-dx)%16+Math.abs(y-dy)%16,0);
    for(let i=0;i<ph;i++){
      const offset=4*((y+i)*sheet.width+x);
      pixels.copy(cell,4*((dy+i)*w+dx),offset,offset+4*pw);
    }
  }
  return hash(cell);
}

for(const name of ['gon-walk','gon-walk2'])test(name+' 서기·걸음의 배율과 발선, 원화 복원, 귀와 꼬리 좌표',async()=>{
  const sheet=sheets[name];
  assert.ok(sheet);
  const path=fileURLToPath(new URL('../public/meadow/'+name+'.webp',import.meta.url));
  const {data,info}=await sharp(path).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  assert.deepEqual([info.width,info.height],[sheet.width,sheet.height]);
  assert.ok(Math.max(info.width,info.height)<=4096);
  assert.equal(Object.keys(sheet.frames).length,27);
  // WebP may discard invisible RGB. Every nonzero alpha must still match.
  for(let i=0;i<data.length;i+=4)if(!data[i+3])data.writeUInt32LE(0,i);
  for(const start of name==='gon-walk'?[136,144,152]:[120,128,160]){
    const [stand,cx,foot,head,digest]=rows[start];
    const ids=[stand,...Array.from({length:8},(_,i)=>start+i)];
    const hashes=[];
    for(const id of ids){
      const frame=sheet.frames[id], [,,w,h,bw,bh]=frame;
      assert.deepEqual(frame[7].parts[0],sheet.frames[stand][7].parts[0]);
      hashes.push(unpack(sheet,data,frame));
      const u={gaitCell:vector(),gaitTail:vector(),tailSide:vector(),tailBand:vector(),ear:vector(),flick:{},useWalkRig:{}};
      const c={mesh:{material:{uniforms:u}}};
      assert.ok(gonWalkMotion(c,1.46,id,w,h));
      assert.deepEqual(u.gaitCell.value.values,[w,h,-start]);
      assert.ok(Math.abs(u.flick.value)>0);
      const [tx,ty,scale]=u.tailBand.value.values;
      near(tx+cx*scale,w/2);
      near(ty+foot*scale,h-sheet.footInsets[id]);
      const density=(head?head/100:1481/299)*scale;
      assert.ok(density>=3.2&&scale<=1);
      near(w/bw,h/bh);
      near(w/bw,density*.0131*155.4578516885812);
      assert.ok(gonWalkMotion(c,3.91,id,w,h));
      assert.equal(u.flick.value!==0,start!==120&&start!==128);
      assert.equal(gonWalkMotion(c,4,0,w,h),false);
      assert.equal(u.useWalkRig.value,false);
    }
    assert.equal(new Set(hashes).size,9);
    assert.equal(hash(hashes.join('')),digest);
  }
});
