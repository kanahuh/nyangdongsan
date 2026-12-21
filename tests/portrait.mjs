import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { eyeY } from '../public/meadow/guest-poses.js';
import { measureFace, choosePortrait, applyAppearance, originalAppearance } from '../public/meadow/portrait.js';

// Public illustrations only. Exercise the browser's 240px analysis scale.
// Chrome's metadata removal and downsampling are tested separately (§2-1).
async function drawing(name, edge=240) {
  const file=fileURLToPath(new URL('../public/meadow/'+name+'.webp',import.meta.url));
  const image=sharp(file).ensureAlpha();
  if(edge)image.resize(edge,edge,{fit:'inside',withoutEnlargement:true});
  const {data,info:{width,height}}=await image.raw().toBuffer({resolveWithObject:true});
  const pixels={data:new Uint8ClampedArray(data)};
  return {canvas:{width,height},getImageData:()=>pixels,putImageData:value=>assert.equal(value,pixels)};
}

test('코숏 12종에서 무늬와 양 눈 위치를 따로 검사한다',async()=>{
  for(let code=1;code<=12;code++) {
    const look='coats/ksh-'+String(code).padStart(2,'0');
    const face=measureFace(await drawing(look));
    assert.ok(face,look);
    assert.equal(choosePortrait(face).look,look);
    for(const [value,target] of [[face.center[0],180],[face.center[1],eyeY[code]],[face.eyeDistance,52]]){
      assert.ok(Math.abs(value-target*240/436)<2,look+' '+value);
    }
  }
});

test('단색과 다른 무늬를 여러 장 추가해도 첫 얼굴을 바꾸지 않는다',async()=>{
  const blank=await drawing('jam');
  blank.getImageData().data.fill(255);
  const missing=measureFace(blank);
  const first=measureFace(await drawing('jam'));
  const orange=measureFace(await drawing('coats/ksh-08'));
  assert.equal(missing,null);
  assert.equal(choosePortrait(missing,[first]),null);
  assert.deepEqual(choosePortrait(first,[missing,...Array(6).fill(orange)]),choosePortrait(first));
  const adjusted={...first,tone:first.tone+14};
  const combined=choosePortrait(first,[adjusted,first,adjusted,{...first,tone:first.tone-35}]);
  assert.equal(combined.look,choosePortrait(first).look);
  assert.ok(combined.appearance.tone>choosePortrait(first).appearance.tone);
  assert.deepEqual(Object.keys(combined),['look','appearance']);
  assert.deepEqual(Object.keys(combined.appearance),Object.keys(originalAppearance()));
});

test('같은 턱시도에서도 압축으로 콧등이 바뀌거나 좌우가 뒤집히지 않는다',async()=>{
  const a=measureFace(await drawing('jam')),b=measureFace(await drawing('gon'));
  assert.equal(choosePortrait(a).look,'coats/ksh-09');
  assert.equal(choosePortrait(b).look,'coats/ksh-09');
  assert.equal(choosePortrait(a).appearance.blaze,'wide');
  assert.equal(choosePortrait(b).appearance.blaze,'left');
  // Observed after WebP preview encoding, in units of eye separation.
  const bridge=[{center:-.06,width:.32},{center:.06,width:.56},{center:.06,width:.48}];
  assert.equal(choosePortrait({...b,bridge}).appearance.blaze,'left');
  const flipped=bridge.map(row=>({...row,center:-row.center}));
  assert.equal(choosePortrait({...b,bridge:flipped}).appearance.blaze,'right');
});

test('그림마다 눈과 코 위치를 받아 원본 크기와 투명도를 지킨다',async()=>{
  const ctx=await drawing('coats/ksh-09',0);
  const before=ctx.getImageData().data.slice();
  const anchors={left:154,right:206,eye:114,nose:184,bridge:182};
  const a={...originalAppearance(),blaze:'left',eyes:'blue',nose:'dark'};
  assert.throws(()=>applyAppearance(ctx,a,{...anchors,right:130}),/기준점/);
  applyAppearance(ctx,a,anchors);
  const after=ctx.getImageData().data;
  assert.notDeepEqual(before,after);
  assert.deepEqual(before.subarray(4*ctx.canvas.width*160),after.subarray(4*ctx.canvas.width*160));
  for(let i=3;i<before.length;i+=4)assert.equal(before[i],after[i]);
});

test('두 점만 있거나 두 아이의 눈이 함께 보이면 첫 모습을 추측하지 않는다',async()=>{
  const canvas={width:240,height:220};
  const data=new Uint8ClampedArray(canvas.width*canvas.height*4).fill(255);
  const ctx={canvas,getImageData:()=>({data})};
  // Two solid dark spots have high local contrast but no iris boundary.
  for(let x=0;x<canvas.width;x++)for(let y=0;y<canvas.height;y++){
    if(Math.min(Math.hypot(x-85,y-90),Math.hypot(x-155,y-90))<7){
      const i=4*(y*canvas.width+x);
      data.fill(20,i,i+3);
    }
  }
  assert.equal(measureFace(ctx),null);
  const one=await drawing('coats/ksh-09',180);
  const {width,height}=one.canvas;
  const copy=one.getImageData().data;
  const two=new Uint8ClampedArray(copy.length*2);
  for(let y=0;y<height;y++){
    const row=copy.subarray(y*4*width,(y+1)*4*width);
    two.set(row,y*8*width);
    two.set(row,y*8*width+4*width);
  }
  assert.ok(measureFace(one));
  assert.equal(measureFace({canvas:{width:width*2,height},getImageData:()=>({data:two})}),null);
});
