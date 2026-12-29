// 네 아이가 어떤 경우에도 옛 시트로 그려지지 않는지 본다. 그림을 못 받거나 그래픽 장치를 잃어도 마찬가지다.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=f=>fs.readFileSync(new URL('../public/'+f,import.meta.url),'utf8');
const art=read('meadow/art.js'),code=read('meadow/gon-code.js');
const cut=(t,a,b)=>{const i=t.indexOf(a),j=t.indexOf(b,i);assert.ok(i>=0&&j>i,'코드에서 자리를 찾지 못함: '+a);return t.slice(i,j)};

test('네 아이의 그리기는 옛 시트 함수를 한 번도 부르지 않는다',()=>{
  let old=0;const draw=new Function('drawSheets','frameFor','poseLid',cut(art,'export function drawCat(','let opening=false;').replace('export ','')+'return drawCat')(()=>{old++},()=>0,()=>0);
  for(const id of ['gon','jam','ses','ral'])for(const answer of [true,null,false,undefined])draw({art:{id},frame:0,code:{draw:()=>answer}},1);
  assert.equal(old,0);
  draw({art:{id:'coats/x'}},1);assert.equal(old,1);   // 세는 방법이 맞는지: 코드가 없는 아이는 센다
});
test('옛 시트 함수에 네 아이가 들어와도 아무것도 그리지 않는다',()=>{
  const head=cut(art,'function drawSheets(c, time) {','opening=');
  const run=new Function(head+"throw Error('옛 시트를 그림')}return drawSheets")();
  assert.equal(run({code:{},frame:7},1),7);
  assert.throws(()=>run({frame:7},1),/옛 시트/);
});
test('네 아이의 옛 시트 파일을 받지 않는다',async()=>{
  const calls=[],body=cut(art,'export async function coat(id) {','// Load the larger set').replace('export ','');
  const sheets={};for(const id of ['gon','jam','ses','ral','old'])for(const n of ['walk','daily','seat','loaf'])sheets[id+'-'+n]={frames:{}};
  const large={get:()=>({arriving:Promise.resolve()})},file=n=>{calls.push(n);return {userData:{}}};
  const coat=new Function('coded','sheets','THREE','load','later','large','inPieces','inLine','warm','firstScreen',body+'return coat')(id=>['gon','jam','ses','ral'].includes(id),sheets,{Texture:class{}},async n=>file(n),file,large,()=>false,async()=>{},async()=>{},Promise.resolve());
  for(const id of ['gon','jam','ses','ral']){const a=await coat(id);assert.ok(a.walk&&a.daily,id+': 자세를 고르는 규칙이 보는 자리가 비었음')}
  assert.deepEqual(calls,[]);
  await coat('old');assert.ok(calls.length>0);   // 세는 방법이 맞는지
  const play=[];new Function('sheets','prepareGonScratch','load','large',cut(art,'export function preparePlay(','// Select a drawing').replace('export ','')+'return preparePlay')(sheets,()=>play.push('scratch'),async n=>play.push(n),new Map())({art:{id:'gon'},code:{prepare:()=>false}},'mouse');
  assert.deepEqual(play,[]);
});
test('확정 그림으로 못 그리면 받아 둔 확정 그림으로 그리고, 그것도 없으면 앞 그림을 둔다',()=>{
  const src=cut(code,'draw(time,frameFor,lids){','\n    paint(time').trim().replace(/,$/,'');
  const make=(stage,spare)=>{const asked=[],o=new Function('stage','standIn','log',`const code={asked:'curlR',${src},paint(t,f,l,k){log.push(k);return k?true:false}};return code`)(stage,()=>spare,asked);return [o,asked]};
  let [c,log]=make({}, 'sitR');assert.equal(c.draw(1),true);assert.deepEqual(log,[undefined,'sitR']);
  [c]=make({},undefined);assert.equal(c.draw(1),null);
  [c]=make(null,'sitR');assert.equal(c.draw(1),null);
});
