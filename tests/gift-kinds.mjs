// Which gifts the server passes on to the database. Supabase is replaced by a stand-in.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { registerHooks } from 'node:module';
import test from 'node:test';
import { NextRequest } from 'next/server.js';

// Next adds the ending itself. Plain Node needs it.
registerHooks({resolve:(name,context,next) => next(name==='next/server' ? 'next/server.js' : name,context)});

process.env.SUPABASE_URL='http://supabase.test';
process.env.SUPABASE_SECRET_KEY='test';
const saved=[];
globalThis.fetch=async (url,options) => {
  assert.equal(url,'http://supabase.test/rest/v1/rpc/give_gift');
  const row=JSON.parse(options.body);
  saved.push(row);
  return Response.json({status:'created',id:row.p_id});
};
const { POST } = await import('../app/api/gifts/route.js');
const give=(owner,kind,variant=0) => {
  const body=JSON.stringify({id:randomUUID(),owner,kind,variant});
  return POST(new NextRequest('http://localhost/api/gifts',{method:'POST',body,
    headers:{origin:'http://localhost',host:'localhost','content-type':'application/json','content-length':String(body.length)}}));
};

test('보호자가 데려온 아이는 카드에 보이는 네 가지 선물을 저장한다', async () => {
  const id=randomUUID();
  for (const kind of ['churu','house','scratch','bowl']) {
    assert.equal((await give('guest-'+id,kind)).status,201,kind);
    assert.deepEqual([saved.at(-1).p_cat,saved.at(-1).p_resident,saved.at(-1).p_kind],[id,null,kind]);
  }
  const before=saved.length;
  for (const kind of ['mouse','peanut','toy']) assert.equal((await give('guest-'+id,kind)).status,400,kind);
  assert.equal((await give('guest-'+id,'scratch',1)).status,400);
  assert.equal(saved.length,before);
});

test('처음부터 있던 네 아이는 여섯 가지 선물을 저장한다', async () => {
  for (const kind of ['churu','house','scratch','mouse','peanut','bowl']) {
    assert.equal((await give('resident-gon',kind)).status,201,kind);
  }
});

test('새 아이가 받은 선물은 다시 확인해도 다시 방문해도 초원에 남고, 츄르는 앉아서 받는다', async () => {
  const owner='guest-'+randomUUID(), cats=[{owner},{owner:'resident-gon'}];
  const gifts=['churu','house','scratch','bowl'].map(kind=>({id:randomUUID(),owner,kind,variant:0,age:60}));
  globalThis.document={hidden:false};
  globalThis.fetch=async () => Response.json({gifts});
  const { bindSharedGifts } = await import('../public/meadow/shared-gifts.js');
  const open=() => {
    const placed=[], offered=[];
    const shared=bindSharedGifts({cats,placed,max:16,previewOnly:false,visit(){},note(){},count(){},
      place:(g,c)=>placed.push({k:g.kind,id:g.id,owner:c.owner}),
      remove:g=>placed.splice(placed.indexOf(g),1),
      offer:(c,g)=>{offered.push(g.kind);return g.kind==='churu'}});
    return {shared,placed,offered,kinds:()=>placed.map(g=>g.k).sort()};
  };
  // Timers and page events are not part of this check.
  globalThis.window={addEventListener(){}};
  document.addEventListener=()=>{};
  const timer=globalThis.setInterval;
  globalThis.setInterval=()=>0;
  try {
    const first=open();
    for (let i=0;i<3;i++) {
      await first.shared.refresh();
      assert.deepEqual(first.kinds(),['bowl','house','scratch']);
    }
    assert.equal(first.offered.filter(k=>k==='churu').length,1);
    const again=open();
    await again.shared.refresh();
    assert.deepEqual(again.kinds(),['bowl','house','scratch']);
  } finally { globalThis.setInterval=timer; }
});
