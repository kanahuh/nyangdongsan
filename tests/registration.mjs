// Run only against an empty local test store with a disposable NYANG_DB.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import test from 'node:test';

const url = process.env.NYANG_TEST_URL;
const submit = (data,cookie='',origin=url) => fetch(url+'/api/cats', {
  method:'POST', headers:{origin,cookie,'Content-Type':'application/json'}, body:JSON.stringify(data)
});
const read = (after=0) => fetch(url+'/api/cats?after='+after);
const cat = () => ({
  requestId:randomUUID(), name:'보리', age:0, date:'2024-02-29', look:'coats/ksh-09',
  appearance:{version:1,eyes:'green',nose:'pink',tone:3,blaze:'fine'}
});

test('public registration on an empty, isolated server', {skip:!url}, async () => {
  assert.match(url,/^http:\/\/127\.0\.0\.1:\d+$/);
  const initial=await read();
  assert.equal(initial.headers.get('set-cookie'),null);
  assert.deepEqual((await initial.json()).cats,[]);
  for (const bad of [{name:' '},{name:'ㄱ'},{date:'2024-02-31'},{date:'2099-01-01'},{age:-1},{age:1.5},
    {look:'jam'}, {appearance:{...cat().appearance,version:2}}, {appearance:{...cat().appearance,src:'file'}},
    {photo:'blob:test'}, {name:'a'.repeat(11)}]) {
    const response=await submit({...cat(),...bad});
    assert.equal(response.status,400);
    assert.equal(response.headers.get('set-cookie'),null);
  }
  assert.equal((await submit(cat(),'','https://example.org')).status,403);
  const first=cat();
  const attempts=await Promise.all([submit(first),submit(first)]);
  assert.deepEqual(attempts.map(r=>r.status).sort(),[200,201]);
  const cookie=attempts.find(r=>r.status===201).headers.get('set-cookie');
  assert.match(cookie,/HttpOnly/i);
  // The first response, including Set-Cookie, may never reach the browser.
  assert.equal(attempts.find(r=>r.status===200).headers.get('set-cookie')===cookie,true);
  const owner=cookie.split(';')[0];
  const [a,b]=await Promise.all(attempts.map(r=>r.json()));
  assert.equal(a.cat.id,b.cat.id);
  const {requestId,...expected}=first;
  assert.ok(requestId);
  assert.deepEqual(a.cat,{...expected,id:a.cat.id});
  assert.equal((await submit({...first,name:'다른이름'},owner)).status,409);
  const other=await read();
  assert.equal(other.headers.get('set-cookie'),null);
  const state=await other.json();
  assert.deepEqual(state.cats,[a.cat]);
  // Only the browser that brought a cat learns that it is theirs.
  assert.deepEqual(state.mine,[]);
  const list=as=>fetch(url+'/api/cats',{headers:{cookie:as}}).then(r=>r.json());
  assert.deepEqual((await list(owner)).mine,[a.cat.id]);
  assert.deepEqual((await list('nyang-guardian='+'0'.repeat(64))).mine,[]);
  assert.doesNotMatch(JSON.stringify(await list(owner)),/guardian|submission/);
  for (let i=0;i<18;i++) assert.equal((await submit(cat(),owner)).status,201);
  const race=await Promise.all([submit(cat(),owner),submit(cat(),owner)]);
  assert.deepEqual(race.map(r=>r.status).sort(),[201,409]);
  assert.equal((await submit(first,owner)).status,200);
  assert.equal((await submit({...cat(),date:'',age:null})).status,201);
  const delta=await (await read(state.cursor)).json();
  assert.equal(delta.cats.length,20);
  assert.equal(new Set((await (await read()).json()).cats.map(c=>c.id)).size,21);
  assert.equal((await fetch(url+'/api/cats',{method:'DELETE'})).status,405);
  const appearance={version:1,eyes:'original',nose:'original',tone:0,blaze:'original'};
  const direct={...cat(),look:'coats/russian-blue',appearance};
  for(const bad of [{look:'coats/unknown'},{look:'coats/ksh-13'},
    ...[{eyes:'green'},{nose:'dark'},{blaze:'left'},{tone:3}].map(changes=>({appearance:{...appearance,...changes}}))]){
    assert.equal((await submit({...direct,...bad})).status,400);
  }
  for(const code of ['russian-blue','siamese','persian','scottish-fold','british-shorthair','american-shorthair',
    'munchkin','ragdoll','bengal','norwegian-forest','turkish-angora']){
    const look='coats/'+code;
    const result=await submit({...direct,look,requestId:randomUUID()});
    assert.equal(result.status,201);
    const saved=(await result.json()).cat;
    assert.equal(saved.look,look);
    assert.deepEqual(saved.appearance,appearance);
  }
});
