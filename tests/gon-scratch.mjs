import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import sharp from 'sharp';

// A recording canvas allows the browser module to run without a GPU or CDN.
const read=name=>readFileSync(new URL('../public/meadow/'+name,import.meta.url));
const source=read('gon-scratch.js').toString().replace("import * as THREE from 'three';",`
  const THREE={CanvasTexture:class {dispose(){this.disposed=true}}};
  const Image=class {decode(){return Promise.resolve()}};
  const document={createElement(){return {getContext(){
    return {clearRect(){},drawImage(img,...coords){this.last=[img.src,...coords]}};
  }}}};
`);
const {gonScratchDuration,gonScratchFrame,prepareGonScratch,drawGonScratch}=
  await import('data:text/javascript,'+encodeURIComponent(source));

const rows=[
  [104,'l',443,300,'b02911f3a16a0aa5e3d84d965f07704cff6ae2cf8817327d54371bf52844acda',
    'c9c360921dd2cff27a7a0173da47773e6dce667fae26c64b80aa120dcfcbfcd7'],
  [108,'r',446,324,'e2156f83ae2bb8dd87878ea3f08f4b86466dce4397a266733b09eaf73f5c3121',
    '118258bf87a8e5e5b104e4426eab21246c25f4cce27beb37de2e494ac728ef22']
];
const repeat=(n,ms)=>Array(n).fill(ms);
const delays=[270,...repeat(5,34),...repeat(28,32),...repeat(32,29),...repeat(5,34),
  98,...repeat(5,20),108,...repeat(5,27),174];
const vector=()=>({set(...values){this.values=values}});
function cat(scratchView){
  const names=['page','rect','pixels','dark','ginger','cream','swish','blink','turn','sway','lap','useWalkRig'];
  const uniforms=Object.fromEntries(names.map(k=>[k,{value:vector()}]));
  const g={k:'scratch',m:{scale:{x:2.32}}};
  return {goal:g,act:{g,t:0},scratchView,art:{id:'gon'},tongue:{visible:true},
    mesh:{material:{uniforms},position:vector(),scale:vector()}};
}

for(const [view,side,head,armHeight,bodyHash,armHash] of rows){
  test('Gonji #22 '+side+' · approved eyes, strokes, contact line and return',async()=>{
    const c=cat(view);
    prepareGonScratch(c);
    await c.art.pending;
    const sheet=c.art.scratch;
    assert.equal(sheet.view,view);
    for(const [img,hash,size] of [[sheet.body,bodyHash,[1332,1440]],[sheet.paws,armHash,[3600,9*armHeight]]]){
      const buf=read(img.src.slice('/meadow/'.length));
      assert.equal(createHash('sha256').update(buf).digest('hex'),hash);
      const {width,height}=await sharp(buf).metadata();
      assert.deepEqual([width,height],size);
    }
    c.transition=[[view===104?105:109,.14]];
    assert.equal(drawGonScratch(c),false);
    c.transition=[];
    const strokes=[],lids=[];
    let at=0;
    for(const [i,ms] of delays.entries()){
      c.act.t=at/1000;
      assert.equal(gonScratchFrame((at+ms-.01)/1000),i);
      assert.ok(drawGonScratch(c));
      const {frame,paws,lids:lid,pen}=c.scratchPage;
      assert.equal(frame,i);
      assert.equal(c.frame,49);
      assert.equal(c.composite,false);
      assert.equal(pen.last[0],paws===-1?sheet.body.src:sheet.paws.src);
      if(paws>=0)assert.deepEqual(pen.last.slice(1,3),[paws%6*600,Math.floor(paws/6)*armHeight]);
      if(lid>=0)assert.deepEqual(pen.last.slice(1,3),[lid%3*324,1104+Math.floor(lid/3)*168]);
      if(i>0&&i<71)strokes.push(paws);
      if(i>=71)lids.push(lid);
      at+=ms;
    }
    assert.equal(at,3049);
    assert.equal(gonScratchDuration,at/1000);
    assert.deepEqual(strokes,[...Array(49).keys(),...Array.from({length:21},(_,i)=>33+i)]);
    assert.deepEqual(lids,[-1,0,1,2,3,4,5,4,3,2,1,0,-1]);
    const [w,h]=c.mesh.scale.values, [x,y]=c.mesh.position.values;
    assert.equal(x,view===104?.06:0);
    assert.ok(Math.abs(w/1332-h/1104)<1e-10);
    assert.ok(Math.abs(w/1332*head*.75-100/155.4578516885812)<1e-10);
    const anchor=2.32*45/256+y+h*(1-(914+410)*.75/1104);
    assert.ok(Math.abs(anchor-2.32*((1-26/128)/2-410/1774))<1e-10);
    const {texture}=c.scratchPage;
    c.act=c.goal=null;
    assert.equal(drawGonScratch(c),false);
    assert.equal(c.art.scratch,null);
    assert.ok(!texture.disposed);
    c.mesh.material.uniforms.page.value=null;
    drawGonScratch(c);
    assert.ok(texture.disposed);
  });
}
