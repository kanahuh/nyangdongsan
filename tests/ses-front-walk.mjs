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
// Check decoded pixels against #71, including the ends of the whiskers. ses-walk is
// saved light (WebP 95), so its colours may differ slightly; alpha must match. The tail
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
    let sum = 0, count = 0;
    for (let y=245; y<435; y++) {
      const a = 4*((sy+y-y0)*walk.info.width+sx+14-x0);
      const b = 4*((top+y-78)*seat.info.width+left+14+276);
      for (let i=0; i<356*4; i+=4) {
        const alpha = seat.data[b+i+3];
        assert.equal(walk.data[a+i+3],alpha,'정면 얼굴 윤곽 불일치 #'+n+' y='+y);
        if (!alpha) continue;
        for (let k=0; k<3; k++) {
          const gap = Math.abs(walk.data[a+i+k]-seat.data[b+i+k])*alpha/255;
          assert.ok(gap<=40,'정면 얼굴 불일치 #'+n+' y='+y+' 차이 '+gap);
          sum += gap; count++;
        }
      }
    }
    assert.ok(sum/count<=2.5,'정면 얼굴 색 차이 #'+n+' 평균 '+sum/count);
  }
});
