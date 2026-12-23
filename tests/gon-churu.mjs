import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import sharp from 'sharp';

const read=name=>readFileSync(new URL('../public/meadow/'+name,import.meta.url));
const src=read('gift-acts.js').toString().replace("import * as THREE from 'three';",'');
const {times}=await import('data:text/javascript,'+encodeURIComponent(src+'\nexport {gonSnackFrames as times};'));

test('곤지 18번 확정 시트와 208프레임 순서, 핥기 10회, 눈인사와 복귀',async()=>{
  const image=read('gon-churu.webp');
  const {width,height}=await sharp(image).metadata();
  assert.deepEqual([width,height],[2624,1842]);   // 왼쪽 반은 오른쪽 식빵 #1, 오른쪽 반은 왼쪽 식빵 #80
  assert.equal(createHash('sha256').update(image).digest('hex'),'66dc068be59d41628c628c460406935b433edd1e1ee666f0bb549d09c956c02d');
  const hash=createHash('sha256');
  for(const [ms,tile] of times)hash.update(ms+':'+tile+'\n');
  assert.equal(hash.digest('hex'),'6a4b477d596bb409306495983ba3d3e0c0f23fc4cbb09a69f38664b5674b0c92');
  assert.equal(times.length,208);
  assert.equal(times.filter(([,tile])=>tile===24).length,10);
  assert.deepEqual(times.find(([,tile])=>tile<0),[6000,-1]);
  assert.deepEqual(times.at(-1),[7213,0]);
  assert.match(read('../nyangdongsan.html').toString(),/if\(k==='churu'\).*a.dur=c.art.id==='gon'\?8\.4:9/);
});
