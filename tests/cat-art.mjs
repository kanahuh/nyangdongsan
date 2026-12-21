import {test} from 'node:test';
import assert from 'node:assert/strict';
import {check} from '../scripts/check-cat-art.cjs';

const cell = (id='jam', refHead=96) => ({
  id,n:0,refHead,ref:'sitL.png',w:800,h:1200,bw:100,bh:150,scale:1,
  metrics:{head:{raw:5*refHead,saved:3.93*refHead},
    face:{ref:71,saved:279},span:{ref:64,saved:251.5},cheek:{ref:88,saved:346},body:{ref:140,saved:550}}
});
test('기본 네 아이와 새 아이의 원화와 근접 화면 크기',()=>{
  for (const [id,h,min] of [['jam',96,308],['gon',100,320],['ses',94,301],['ral',88,282],['new',107,343]]) {
    const r=check(cell(id,h));
    assert.deepEqual([...r.issues,...r.missing],[]);
    assert.equal(r.savedMin,min);
    assert.equal(r.rawMin,h*4);
  }
});
test('귀 높이가 같아도 머리·귀 간격·몸 너비 변화 감지',()=>{
  const a=cell();
  a.metrics.face.saved=299;
  a.metrics.span.saved=277;
  a.metrics.body.saved=430;
  assert.deepEqual(check(a).issues,['정수리~턱','귀 끝 간격','몸 너비 대비 볼 폭 재검']);
});
test('가림, 보간 확대, 가로 늘림과 저밀도 검출',()=>{
  const a=cell();
  a.metrics.head.raw=150;
  a.metrics.face.saved=null;
  a.bw=140;
  const r=check(a);
  assert.ok(r.missing.includes('정수리~턱'));
  for (const k of ['가로·세로 배율 차이','전신 저장 밀도 부족','원화 귀~턱 부족','보간 확대'])
    assert.ok(r.issues.includes(k));
  assert.throws(()=>check({...a,id:'new',refHead:null}));
});
