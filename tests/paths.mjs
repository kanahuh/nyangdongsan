import test from 'node:test';
import assert from 'node:assert/strict';
import {obstacles,clearSegment,detour,stepHeight,giftPositions} from '../public/meadow/paths.js';

const me={}, neighbor={};
const inside=(x,z)=>Math.abs(x)<=3.2 && Math.abs(z)<=4;
const house={x:0,z:0,k:'house',owner:'resident-gon'};
const tray={x:0,z:0,k:'scratch'};
const bed={x:0,z:0,r:1.32,top:.495,slots:[null]};

test('집과 작은 물건은 양쪽·앞뒤·대각선에서 우회해 목적지에 닿는다',()=>{
  for(const k of ['house','bowl','mouse','toy','peanut','scratch']){
    const blocks=obstacles(me,[{...house,k,busy:neighbor}],[]);
    for(const [x,z] of [[3,0],[0,3],[2,2],[-2,2]]){
      for(const sign of [-1,1]){
        const a=[x*sign,z*sign],b=[-x*sign,-z*sign];
        assert.equal(clearSegment(blocks,...a,...b),false);
        const via=detour(blocks,...a,...b,inside);
        assert.ok(via?.length,k);
        const points=[a,...via,b];
        for(const [i,start] of points.slice(0,-1).entries()){
          const end=points[i+1];
          for(let j=0;j<=100;j++){
            const u=start[0]+j/100*(end[0]-start[0]),v=start[1]+j/100*(end[1]-start[1]);
            assert.ok(Math.hypot(u/blocks[0].rx,v/blocks[0].rz)>=1-1e-8,k);
          }
        }
      }
    }
  }
});
test('빈 스크래쳐와 구름베개는 올라가서 내려온다. 사용·예약 중이면 피한다',()=>{
  for(const [prop,top] of [[tray,2.32*45/256],[bed,bed.top]]){
    const heights=[-2.5,-1.6,-1,0,1,1.6,2.5].map(x=>stepHeight(x,0,prop));
    assert.equal(heights[0],0);
    assert.equal(heights.at(-1),0);
    assert.ok(heights[1]>0&&heights[1]<top);
    assert.deepEqual(heights.slice(2,5),[top,top,top]);
    assert.equal(heights[1],heights.at(-2));
  }
  assert.equal(obstacles(me,[tray],[bed]).length,0);
  assert.equal(obstacles(me,[{...tray,busy:me}],[{...bed,slots:[me]}]).length,0);
  const busy=obstacles(me,[{...tray,busy:neighbor}],[{...bed,slots:[neighbor]}]);
  assert.equal(busy.length,2);
  for(const b of busy)assert.equal(clearSegment([b],-3,0,3,0),false);
  assert.equal(obstacles(me,[],[{...bed,slots:[neighbor],off:true}]).length,0);
});
test('경로가 막히면 멈춘다. 새 물건 안에서 출발하면 가까운 바깥쪽으로만 나온다',()=>{
  const blocks=obstacles(me,[house],[]);
  assert.equal(detour(blocks,-3,0,3,0,()=>false),null);
  assert.equal(detour(blocks,-3,0,.2,.1,inside),null);
  assert.equal(clearSegment(blocks,.5,0,-3,0),false);
  assert.equal(clearSegment(blocks,.5,0,3,0),true);
  assert.equal(clearSegment(blocks,-3,-2,3,2),false);
  assert.deepEqual(detour([],0,1,2,1,inside),[]);
});
test('숨숨집 입구와 물 마시는 자리는 벽과 컵 밖에 있다',()=>{
  for(const sign of [-1,1]){
    const blocks=obstacles(me,[house],[]);
    assert.ok(clearSegment(blocks,sign*.68,1.45,sign*.68,1.45));
    assert.ok(!clearSegment(blocks,sign*.68,1.45,sign*.68,-1.45));
  }
  assert.ok(clearSegment(obstacles(me,[{x:0,z:0,k:'bowl'}],[]),-1.04,0,-1.04,0));
});

test('선물은 받는 아이를 기준으로 가까운 곳부터 찾고 카메라가 돌아도 같은 거리를 둔다',()=>{
  for(const cat of [{x:0,z:1.6},{x:-4.5,z:1.1},{x:3,z:-2}]){
    for(const right of [{x:1,z:0},{x:.8,z:.6}]){
      for(const [kind,min] of Object.entries({bowl:1.04,mouse:1.32,toy:1.32,scratch:1.65,house:1.8,peanut:1.12})){
        const points=Array.from(giftPositions(kind,cat,right));
        const [x,z]=points[0];
        assert.ok(Math.hypot(x-min*right.x-cat.x,z-min*right.z-cat.z)<1e-8);
        let prev=min;
        for(const [gx,gz] of points){
          const radius=Math.hypot(gx-cat.x,gz-cat.z);
          assert.ok(radius>=prev-1e-8);
          prev=radius;
        }
        assert.ok(prev>10);
      }
      assert.deepEqual(Array.from(giftPositions('churu',cat,right)),[[cat.x+right.x*.65,cat.z+right.z*.65]]);
    }
  }
});
