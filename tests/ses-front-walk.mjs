import {fileURLToPath} from 'node:url';
import test from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import {sheets} from '../public/meadow/frames.js';

const source = name => new URL('../public/meadow/' + name + '.webp', import.meta.url);
async function image(url) {
  const result = await sharp(fileURLToPath(url)).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  // WebP need not preserve RGB in fully transparent pixels. Keep all partial alpha.
  for (let i=0; i<result.data.length; i+=4) {
    if (!result.data[i+3]) result.data.writeUInt32LE(0,i);
  }
  return result;
}

// The standing transition and the eight passing steps share one upper body.
// Check decoded pixels against #71, including the ends of the whiskers. The tail
// behind the ears and the join with the shoulders are pose-specific.
test('쎄쎄 정면 걸음과 서기는 확정한 앉기 얼굴을 같은 위치에 유지한다', async () => {
  const [walk, seat] = await Promise.all([image(source('ses-walk')), image(source('ses-seat'))]);
  const [left, top] = sheets['ses-seat'].frames[71];
  const frames = sheets['ses-walk'].frames;
  for (const n of [113,152,153,154,155,156,157,158,159]) {
    const [,,width,height,,,,split] = frames[n];
    assert.deepEqual([width,height],[386,1130]);
    assert.ok(!split.flip);
    const [sx,sy,w,h,x0,y0] = split.parts[0];
    assert.ok(x0<=14 && x0+w>=370 && y0<=245 && y0+h>=435);
    for (let y=245; y<435; y++) {
      const a = 4*((sy+y-y0)*walk.info.width+sx+14-x0);
      const b = 4*((top+y-78)*seat.info.width+left+14+276);
      assert.ok(walk.data.subarray(a,a+356*4).equals(seat.data.subarray(b,b+356*4)),
        '정면 얼굴 불일치 #'+n+' y='+y);
    }
  }
});
