// Run only against an empty test database, never the public one.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import test from 'node:test';
import { todayLines } from '../public/meadow/shared-gifts.js';

const url = process.env.NYANG_TEST_URL;
const post = (path,data,cookie='',origin=url) => fetch(url+path, {
  method:'POST', headers:{origin,cookie,'Content-Type':'application/json'}, body:JSON.stringify(data)
});
const list = async () => (await (await fetch(url+'/api/gifts')).json()).gifts;
const gift = changes => ({id:randomUUID(),owner:'resident-jam',kind:'churu',variant:0,...changes});

test('shared gifts on an empty, isolated server', {skip:!url}, async () => {
  assert.match(url,/^http:\/\/127\.0\.0\.1:\d+$/);
  assert.deepEqual(await list(),[]);
  for (const bad of [{id:'1'},{owner:'jam'},{owner:'resident-none'},{owner:'guest-1'},{kind:'toy'},
    {kind:'constructor'},{variant:1},{variant:-1},{variant:.5},{owner:null},
    {owner:'guest-'+randomUUID(),kind:'house'}]) {
    assert.equal((await post('/api/gifts',gift(bad))).status,400);
  }
  assert.equal((await post('/api/gifts',gift(),'','https://example.org')).status,403);
  assert.equal((await post('/api/gifts',gift({owner:'guest-'+randomUUID()}))).status,404);
  // A visitor leaves no name and gets no cookie. The same request is saved once.
  const first=gift(), pair=await Promise.all([post('/api/gifts',first),post('/api/gifts',first)]);
  assert.deepEqual(pair.map(r=>r.status).sort(),[200,201]);
  assert.equal(pair[0].headers.get('set-cookie'),null);
  assert.deepEqual(await pair.find(r=>r.status===201).json(),{id:first.id,created:true});
  const again=await post('/api/gifts',gift());
  assert.equal(again.status,200);
  assert.equal((await again.json()).id,first.id);
  // Nobody is told who gave a gift, a guardian included. Two cats with one name stay apart.
  const register=(name,cookie) => post('/api/cats',{requestId:randomUUID(),name,age:null,date:'',look:'coats/ksh-01',
    appearance:{version:1,eyes:'original',nose:'original',tone:0,blaze:'original'}},cookie);
  const a=await register('콩이'), owner=a.headers.get('set-cookie').split(';')[0], b=await register('콩이');
  await register('보리',owner);
  const [idA,idB]=[(await a.json()).cat.id,(await b.json()).cat.id];
  const sent=await post('/api/gifts',gift({owner:'guest-'+idB}),owner);
  assert.equal(sent.status,201);
  assert.deepEqual(Object.keys(await sent.json()).sort(),['created','id']);
  assert.equal((await post('/api/gifts',gift({kind:'peanut',variant:2}))).status,201);
  const all=await list();
  assert.deepEqual(all.map(({owner,kind,variant})=>({owner,kind,variant})),[
    {owner:'resident-jam',kind:'peanut',variant:2},{owner:'guest-'+idB,kind:'churu',variant:0},{owner:'resident-jam',kind:'churu',variant:0}]);
  assert(!all.some(g=>g.owner==='guest-'+idA));
  assert.deepEqual(Object.keys(all[0]).sort(),['age','id','kind','owner','variant']);
  // Petting: anyone may. Every stroke counts, and nothing says who.
  const pets=async () => (await (await fetch(url+'/api/pets')).json()).pets;
  assert.deepEqual(await pets(),[]);
  for (const owner of [null,'jam','resident-none','guest-1','guest-private-1']) {
    assert.equal((await post('/api/pets',{owner,times:1})).status,400);
  }
  for (const times of [undefined,null,0,-1,1.5,31,'1']) {
    assert.equal((await post('/api/pets',{owner:'resident-ral',times})).status,400);
  }
  assert.equal((await post('/api/pets',{owner:'resident-ral',times:1},'','https://example.org')).status,403);
  assert.equal((await post('/api/pets',{owner:'guest-'+randomUUID(),times:1})).status,404);
  const touches=await Promise.all([1,2,3].map(times=>post('/api/pets',{owner:'guest-'+idA,times})));
  assert.deepEqual(touches.map(r=>r.status),[201,201,201]);
  assert.equal(touches[0].headers.get('set-cookie'),null);
  assert.equal((await post('/api/pets',{owner:'resident-ral',times:30})).status,201);
  // One cat keeps at most 240 strokes a minute.
  const flood=await Promise.all(Array.from({length:9},()=>post('/api/pets',{owner:'resident-ral',times:30})));
  assert.deepEqual(flood.map(r=>r.status).sort(),[200,200,...Array(7).fill(201)]);
  const petted=await pets();
  assert.deepEqual(petted.map(p=>p.owner).sort(),['guest-'+idA,'resident-ral'].sort());
  assert.deepEqual(Object.keys(petted[0]).sort(),['age','count','owner']);
  assert.equal(petted.find(p=>p.owner==='guest-'+idA).count,6);
  assert.equal(petted.find(p=>p.owner==='resident-ral').count,240);
});

test('today, in the cat\'s own words', () => {
  const now=new Date(2026,11,21,12).getTime(), min=60000;
  const g=(kind,ago)=>({kind,at:now-ago*min});
  assert.deepEqual(todayLines('보리',[g('churu',5)],now),['보리가 선물로 받은 츄르를 먹었어요']);
  assert.deepEqual(todayLines('잼잼',[g('churu',1),g('churu',9)],now),['잼잼이 선물로 받은 츄르를 먹었어요']);
  assert.deepEqual(todayLines('랄',[g('house',1),g('house',50),g('bowl',30)],now),
    ['랄이 숨숨집을 선물로 받았어요','랄이 전용 물그릇을 선물로 받았어요']);
  assert.deepEqual(todayLines('보리',[g('churu',1),g('house',13*60)],now),[]);
});
