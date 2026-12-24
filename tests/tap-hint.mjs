// 톡톡 안내가 누구에게, 언제 뜨고 사라지는지. 화면과 저장소는 흉내 낸다.
import test from 'node:test';
import assert from 'node:assert/strict';

function meadow(t,{saved={},cats:list,seat=()=>{}}={}) {
  const classes = new Set(), store = new Map(Object.entries(saved));
  const path = {setAttribute() {}};
  const mark = {classList:{add:n=>classes.add(n),remove:n=>classes.delete(n)},style:{setProperty() {}},setAttribute() {},querySelectorAll:()=>[path]};
  let now = 0, dialog = null;
  const env = {innerWidth:390,innerHeight:844,
    localStorage:{getItem:k=>store.get(k) ?? null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},
    document:{createElement:()=>mark,getElementById:()=>({after() {}}),querySelector:()=>dialog}};
  Object.assign(globalThis,env);
  t.after(()=>{for (const name of Object.keys(env)) delete globalThis[name];});
  t.mock.method(performance,'now',()=>now);
  const cats = list ?? ['ses','gon','jam','ral'].map((id,i)=>({owner:'resident-'+id,state:'idle',pose:'sit',t:3,x:60+i*80}));
  return import('../public/meadow/tap-hint.js').then(({bindTapHint}) => {
    const hint = bindTapHint({cats,seat,place:c=>({x:c.x,y:400,tall:150}),at:x=>cats.find(c=>c.x===x) ?? null});
    return {hint,cats,store,shown:()=>classes.has('on'),open:v=>{dialog=v;},
      run(seconds,busy=false) { for (let i=0;i<seconds*10;i++) { now += 100; hint.look(busy); } return classes.has('on'); }};
  });
}

test('처음 온 사람에게 뜨고, 창이 열려 있으면 기다리며, 한 번 쓰다듬으면 끝난다',async t=>{
  const m = await meadow(t);
  m.open({}); assert.equal(m.run(5),false);
  m.open(null); assert.equal(m.run(2),true);
  m.hint.petted(m.cats[0]);
  assert.equal(m.shown(),false);
  assert.equal(m.store.get('nyang-tap-done-v1'),'1');
  assert.equal(m.run(30),false);
});

test('이미 써 본 사람에게는 새로 데려다준 아이에게만 다시 뜬다',async t=>{
  const m = await meadow(t,{saved:{'nyang-tap-done-v1':'1'}});
  assert.equal(m.run(10),false);
  const mine = {owner:'guest-1',state:'idle',pose:'sit',t:3,x:200}, others = {owner:'guest-2',state:'idle',pose:'sit',t:3,x:320};
  m.cats.push(others); assert.equal(m.run(10),false);
  m.cats.push(mine); m.hint.arrived(mine);
  assert.equal(m.run(3),true);
  m.hint.petted(m.cats[0]);                         // 다른 아이를 쓰다듬어도 새 아이 안내는 남는다
  assert.equal(m.run(5),true);
  m.hint.petted(mine); assert.equal(m.run(20),false);
  assert.equal(m.store.has('nyang-tap-new-v1'),false);
});

test('걷거나 자거나 먹는 아이에게는 뜨지 않고, 걷는 아이만 앉힌다',async t=>{
  const cats = [{owner:'resident-ses',state:'walk',pose:'walkA',groomT:2,t:3,x:60},{owner:'resident-gon',state:'idle',pose:'curl',t:3,x:140},{owner:'resident-jam',state:'act',pose:'loaf',act:{},t:3,x:220}];
  const seated = [], m = await meadow(t,{cats,seat:c=>seated.push(c.owner)});
  assert.equal(m.run(4),false);
  assert.deepEqual([...new Set(seated)],['resident-ses']);
  Object.assign(cats[0],{state:'idle',pose:'sit',groomT:0});
  assert.equal(m.run(1),true);
  cats[0].goal = {}; assert.equal(m.run(.2),false);  // 선물을 받으러 가면 바로 사라진다
});

test('앉은 그림이 나오기 전에는 기다리고, 무시하면 여덟 번에서 멈춘다',async t=>{
  const cat = {owner:'resident-gon',state:'idle',pose:'sit',t:3,x:200,code:{shown:'walkR45'}}, m = await meadow(t,{cats:[cat]});
  assert.equal(m.run(5),false);
  cat.code.shown = 'sitF';
  let times = 0, was = false;
  for (let i=0;i<2000;i++) { const on = m.run(.1); if (on && !was) times++; was = on; }
  assert.equal(times,8);
});
