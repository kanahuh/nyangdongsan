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
  assert.deepEqual(await pair.find(r=>r.status===201).json(),{id:first.id,from:null,created:true});
  const again=await post('/api/gifts',gift());
  assert.equal(again.status,200);
  assert.equal((await again.json()).id,first.id);
  // A guardian's first cat signs the gift. Two cats with one name stay apart.
  const register=(name,cookie) => post('/api/cats',{requestId:randomUUID(),name,age:null,date:'',look:'coats/ksh-01',
    appearance:{version:1,eyes:'original',nose:'original',tone:0,blaze:'original'}},cookie);
  const a=await register('콩이'), owner=a.headers.get('set-cookie').split(';')[0], b=await register('콩이');
  await register('보리',owner);
  const [idA,idB]=[(await a.json()).cat.id,(await b.json()).cat.id];
  const sent=await post('/api/gifts',gift({owner:'guest-'+idB}),owner);
  assert.equal(sent.status,201);
  assert.equal((await sent.json()).from,'콩이네');
  assert.equal((await post('/api/gifts',gift({kind:'peanut',variant:2}))).status,201);
  const all=await list();
  assert.deepEqual(all.map(({owner,kind,variant,from})=>({owner,kind,variant,from})),[
    {owner:'resident-jam',kind:'peanut',variant:2,from:null},{owner:'guest-'+idB,kind:'churu',variant:0,from:'콩이네'},{owner:'resident-jam',kind:'churu',variant:0,from:null}]);
  assert(!all.some(g=>g.owner==='guest-'+idA));
  assert.deepEqual(Object.keys(all[0]).sort(),['age','from','id','kind','owner','variant']);
});

test('today, in the cat\'s own words', () => {
  const now=new Date(2026,11,21,12).getTime(), min=60000;
  const g=(kind,ago,from=null)=>({kind,from,at:now-ago*min});
  assert.deepEqual(todayLines('보리',[g('churu',5)],now),['보리가 선물로 받은 츄르를 먹었어요']);
  assert.deepEqual(todayLines('잼잼',[g('churu',1),g('churu',9,'콩이네')],now),['잼잼이 콩이네에게 받은 츄르를 먹었어요']);
  assert.deepEqual(todayLines('랄',[g('house',1),g('house',50,'콩이네'),g('bowl',30,'콩이네')],now),
    ['랄이 숨숨집을 선물로 받았어요','랄이 콩이네에게 전용 물그릇을 선물로 받았어요']);
  assert.deepEqual(todayLines('보리',[g('churu',1),g('house',13*60)],now),[]);
});
