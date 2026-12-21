import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const {faceBox,placeTags} = await import('data:text/javascript,'+encodeURIComponent(readFileSync(new URL('../public/meadow/tags.js',import.meta.url),'utf8')));
const tag = (x,y,face,more={}) => ({x,y,k:1,full:120,slim:70,h:28,word:0,face,...more});
const covered = (t,to,f) => {
  const half = (to.fold ? t.slim : t.full)*t.k/2;
  return Math.max(0,Math.min(t.x+to.dx+half,f[2])-Math.max(t.x+to.dx-half,f[0]))*Math.max(0,Math.min(t.y+(to.dy??0),f[3])-Math.max(t.y+(to.dy??0)-t.h*t.k,f[1]));
};

test('혼자 있는 아이의 이름표는 머리 위 가운데에 날개를 편 채로 둔다',() => {
  assert.deepEqual(placeTags([tag(200,200,[180,200,220,240])]),[{dx:0,dy:0,fold:false,quiet:false}]);
});

test('뒤 아이의 얼굴을 덮으면 비키고, 자기 머리 근처를 벗어나지 않는다',() => {
  const face = [210,170,250,210], front = tag(200,205,[180,210,220,250]), [to] = placeTags([front,tag(230,165,face)]);
  assert.ok(covered(front,to,face)<covered(front,{dx:0,fold:false},face)*.35);
  assert.ok(Math.abs(to.dx)<=front.slim*.6);
});

test('두 이름이 같은 자리에 오면 서로 떨어진다',() => {
  const face = [180,400,220,440], [a,b] = placeTags([tag(200,200,face),tag(206,204,face)]);
  assert.ok(Math.abs(200+a.dx-206-b.dx)>=60 || Math.abs(200+a.dy-204-b.dy)>=20);
});

test('화면 안에 있는 아이의 이름은 화면 끝에서 잘리지 않는다',() => {
  const [to] = placeTags([tag(380,200,[360,200,400,240])],390);
  assert.ok(380+to.dx+35<=390);
  // 다른 얼굴을 피해 비킬 때도 밖으로 나가지 않는다.
  for (const x of [45,60,80]) {
    const [away] = placeTags([tag(x,205,[x-20,210,x+20,250]),tag(x+30,165,[x+10,170,x+50,210])],390);
    assert.ok(x+away.dx-35>=0);
  }
});

test('한 번 고른 자리는 같은 상황에서 그대로 둔다',() => {
  const all = [tag(200,205,[180,210,220,250]),tag(202,165,[182,170,222,210])];
  let was = placeTags(all);
  for (let i=0;i<5;i++) {
    const next = placeTags(all.map((t,i) => ({...t,was:was[i]})));
    if (i) assert.deepEqual(next,was);
    was = next;
  }
});

test('왼쪽을 보는 자세는 얼굴이 왼쪽에 있다',() => {
  const left = faceBox('ses',70,false,0,0,100,100), right = faceBox('ses',0,false,0,0,100,100);
  assert.ok(left[2]<right[0]+10);
  // 잼잼은 엎드린 방향이 다른 아이와 반대다. 새 아이는 늘 정면이다.
  assert.ok(faceBox('jam',1,false,0,0,100,100)[2]<faceBox('ses',1,false,0,0,100,100)[0]);
  const guest = faceBox('coats/ksh-09',0,true,0,0,100,100);
  assert.equal(Math.round((guest[0]+guest[2])/2),50);
});
