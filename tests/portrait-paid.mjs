// 유료 호출의 안전장치. 진짜 OpenAI와 codex는 부르지 않는다(가짜 codex, 가짜 fetch, 가짜 키).
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {mkdtempSync,writeFileSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fast,affordable,generateFast} from '../app/api/portraits/fast.js';

const dir=mkdtempSync(join(tmpdir(),'nyang-paid-')),ledger=join(dir,'ledger.jsonl'),key='fake-key-for-test';
const answer={coat:'c',tail:'t',signs:[],must_not:[],paws:{right_front:'a',left_front:'a',right_hind:'a',left_hind:'a'}};
writeFileSync(join(dir,'answer.json'),JSON.stringify(answer));
writeFileSync(join(dir,'codex'),`#!/bin/sh\nwhile [ $# -gt 0 ]; do [ "$1" = --output-last-message ] && cp "${dir}/answer.json" "$2"; shift; done\ncat >/dev/null\n`,{mode:0o755});
process.env.PATH=dir+':'+process.env.PATH;
const on={NYANG_PORTRAIT_FAST:'1',OPENAI_API_KEY:key,NYANG_PORTRAIT_LEDGER:ledger,NYANG_PORTRAIT_CAP:'1'};
let calls=0;
const said=[];
for(const k of ['log','warn','error'])console[k]=(...x)=>said.push(JSON.stringify(x));
const set=more=>{for(const k in on)delete process.env[k];Object.assign(process.env,on,more);for(const k in more)if(more[k]===null)delete process.env[k];calls=0;rmSync(ledger,{force:true});};
const draw=()=>generateFast([Buffer.from('x')],new AbortController().signal);
test.after(()=>rmSync(dir,{recursive:true,force:true}));

test('기본은 꺼짐. 켬·키·장부·금액 중 하나라도 없으면 한 번도 부르지 않는다',async()=>{
  globalThis.fetch=async()=>{calls++;return new Response('',{status:500});};
  for(const k of Object.keys(on)){
    set({[k]:null});
    if(k==='NYANG_PORTRAIT_FAST')assert.equal(fast(),false);
    assert.equal(affordable(),false,k);
    await assert.rejects(draw,/budget/);
    assert.equal(calls,0,k);
  }
  set({NYANG_PORTRAIT_FAST:'true'});assert.equal(fast(),false);
});
test('실패해도 한 번만 부르고, 기록에 키가 없다',async()=>{
  for(const fail of [()=>new Response('no',{status:500}),()=>new Response('no',{status:429}),()=>{throw new Error('network');},
    ()=>Response.json({usage:{input_tokens:1,output_tokens:1},data:[{b64_json:'eA=='}]})]){
    set({});
    globalThis.fetch=async()=>{calls++;return fail();};
    await assert.rejects(draw);
    assert.equal(calls,1);
    assert.equal(readFileSync(ledger,'utf8').trim().split('\n').length,1);
    assert.ok(!readFileSync(ledger,'utf8').includes(key));
  }
  assert.ok(!said.join('').includes(key));
});
test('호출마다 한 장이고 모델·품질·크기가 정해져 있다',async()=>{
  set({});let form;
  globalThis.fetch=async(url,o)=>{calls++;form=o.body;assert.equal(url,'https://api.openai.com/v1/images/edits');return new Response('',{status:500});};
  await assert.rejects(draw);
  assert.deepEqual(['model','quality','size','n'].map(k=>form.get(k)),['gpt-image-2.6-sunburst','medium','1024x1536',null]);
});
