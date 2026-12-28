// 식빵의 귀 뒤와 목이 네모나게 잘리지 않는지(12-28 가나 님: 젖소 왼쪽 식빵)
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),sharp=require('sharp'),N=require('../scripts/cat-loaf-nape.cjs'),dir=new URL('../output/',import.meta.url).pathname;
const files=fs.existsSync(dir)?fs.readdirSync(dir).filter(f=>/^새아이-.*-식빵몸\.png$/.test(f.normalize('NFC'))):[];
// 목덜미 모서리: 머리 뒤쪽 윤곽에서 왼쪽으로 14px, 위로 10px 안쪽이 비어 있으면 직각으로 잘린 것
const corner=(d,n)=>{const x=n.hx-3,y=n.F-5;return d[(y*1536+x)*4+3]};
test('확정 식빵은 모두 목덜미가 곡선이고 그 자리 밖은 그대로다',{skip:!files.length&&'확정 그림이 없는 곳'},async()=>{
  let cut=0;for(const f of files){const a=await sharp(dir+f).ensureAlpha().raw().toBuffer(),b=await sharp(await N.fix(dir+f,f.normalize('NFC').split('-')[1])).ensureAlpha().raw().toBuffer(),n=N.last,[x0,y0,x1,y1]=n.box;
    if(n.flat>=25){cut++;assert.ok(corner(a,n)<128,f+' 전에는 잘려 있어야 함');assert.ok(corner(b,n)>200,f+' 모서리가 비어 있음')}
    let out=0,gone=0;for(let i=0;i<a.length;i+=4){const x=i/4%1536,y=i/4/1536|0;if(b[i+3]<a[i+3])gone++;if((x<x0||x>x1||y<y0||y>y1)&&a.readUInt32LE(i)!==b.readUInt32LE(i))out++}
    assert.equal(out,0,f+' 밖이 바뀜');assert.equal(gone,0,f+' 털이 지워짐')}
  assert.ok(cut>=15,'잘린 아이 '+cut)});
test('크기가 다르거나 목덜미가 없는 그림은 멈춘다',async()=>{const blank=(w,h)=>sharp({create:{width:w,height:h,channels:4,background:'#0000'}}).png().toBuffer();await assert.rejects(N.fix(await blank(100,100)),/크기/);await assert.rejects(N.fix(await blank(1536,1024)),/목덜미/)});
