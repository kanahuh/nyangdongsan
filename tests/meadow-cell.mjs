// 그림이 늦게 와도 없는 칸을 꺼내지 않는다. 꺼내면 오류가 나고 다음 그리기가 예약되지 않아 초원이 멈춘다.
// art.js가 자세를 고르는 줄을 그대로 떼어, 두 번째 걷기 그림(walk2)이 오기 전과 뒤에 돌아서는 칸을 모두 요청해 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {sheets} from '../public/meadow/frames.js';

const source=fs.readFileSync(new URL('../public/meadow/art.js',import.meta.url),'utf8');
const between=(a,b)=>{
  const i=source.indexOf(a),j=source.indexOf(b,i);
  assert.ok(i>=0&&j>i&&source.indexOf(a,i+1)<0,'art.js에서 자세를 고르는 줄을 찾지 못함: '+a);
  return source.slice(i,j);
};
const choose=new Function('c','art','id','asked','sheets','time',`
  const frameFor=()=>asked,poseLid=()=>{},resident=()=>true,later=()=>({}),warm=async()=>{},firstScreen=null;
  const sheetFor=(art,n)=>['hunt','play','walk2','seat','loaf','rest','daily','walk'].find(k=>sheets[id+'-'+k]?.frames[n]&&art[k])??'daily';
  ${between('  let requested=frameFor(c,time);','  const [x,y,w,h,bw,bh,delta,joined]=')}
  return {frame,cell:sheet?.frames[frame]};`);

for(const id of ['gon','jam','ses','ral'])for(const arrived of [false,true])
  test(`${id} 돌아서는 자세 · 두 번째 걷기 그림 ${arrived?'도착':'도착 전'}`,()=>{
    for(const restSide of [105,109,undefined])for(const asked of [100,101,105,109,113,117]){
      const art={id};
      for(const name of ['walk','seat','loaf','rest','daily','play','hunt'])if(sheets[id+'-'+name])art[name]={image:{}};
      if(arrived&&sheets[id+'-walk2'])art.walk2={image:{}};
      const {frame,cell}=choose({art,code:{live:true},restSide,t:1},art,id,asked,sheets,0);
      assert.ok(cell,`${id} ${asked}번을 요청했는데 ${frame}번 칸이 없음`);
      if(arrived&&id==='gon')assert.equal(frame,asked);   // 그림이 있으면 원래 칸을 그대로 쓴다
    }
  });
