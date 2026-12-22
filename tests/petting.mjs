// No network or shared database. Exercise the same start, save and read paths as a card.
import test from 'node:test';
import assert from 'node:assert/strict';

const owner = 'resident-ses';
const count = n => Response.json({pets:[{owner,count:n,age:0}]});
const accepted = () => Response.json({created:true},{status:201});

async function meadow(t,respond) {
  const events = new EventTarget();
  const canvas = Object.assign(new EventTarget(),{focus() {}});
  const cat = {owner,state:'idle'};
  const env = {location:{protocol:'https:'},document:events,matchMedia:()=>({matches:false}),
    addEventListener:events.addEventListener.bind(events)};
  Object.assign(globalThis,env);
  t.after(()=>{for (const name of Object.keys(env)) delete globalThis[name];});
  t.mock.method(globalThis,'fetch',(url,init)=>respond(init.method==='POST'?JSON.parse(init.body):null));
  const {bindPetting,petTotal,refreshPets}=await import('../public/meadow/petting.js?test='+encodeURIComponent(t.name));
  const petting=bindPetting({canvas,controls:{}});
  return {
    total:()=>petTotal(cat),
    read:refreshPets,
    touch() {
      petting.begin(cat);
      events.dispatchEvent(Object.assign(new Event('keydown'),{key:'Escape'}));
    }
  };
}

test('저장 중 카드를 다시 열고 연속해서 눌러도 합계가 줄거나 중복되지 않는다',async t=>{
  const gate=Promise.withResolvers();
  let committed=127;
  const posts=[];
  const m=await meadow(t,async data=>{
    if(!data)return count(committed);
    posts.push(data);
    await gate.promise;
    committed+=data.times;
    return accepted();
  });
  await m.read();
  m.touch();
  const reading=m.read();
  m.touch();
  assert.equal(m.total(),129);
  gate.resolve();
  await reading;
  assert.equal(m.total(),129);
  await m.read();
  assert.equal(m.total(),129);
  assert.deepEqual(posts,[{owner,times:1},{owner,times:1}]);
});

test('쓰다듬기 직전 보낸 조회가 뒤늦게 끝나도 방금 더한 횟수를 유지한다',async t=>{
  const gate=Promise.withResolvers();
  let reads=0;
  const m=await meadow(t,data=>data?accepted():++reads===1?count(40):gate.promise);
  await m.read();
  const stale=m.read();
  m.touch();
  gate.resolve(count(40));
  await stale;
  assert.equal(m.total(),41);
});

test('저장 한도에 걸린 쓰다듬기는 누적되지 않는다',async t=>{
  const m=await meadow(t,data=>data?Response.json({created:false}):count(240));
  await m.read();
  m.touch();
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(m.total(),240);
});
