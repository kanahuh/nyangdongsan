import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const { judge, rim, limits } = createRequire(import.meta.url)('../scripts/check-cat-parts.cjs');
const ref = Object.fromEntries(Object.keys(limits).map(k => [k, 100]));

test('기준과 같으면 통과한다', () => {
  assert.equal(judge(ref, { n: 45, parts: { ...ref } }).state, '맞음');
});
test('머리는 같고 몸만 10% 짧으면 다름이다', () => {
  const r = judge(ref, { n: 73, parts: { ...ref, '턱~앞발 바닥': 89.8 } });
  assert.equal(r.state, '다름');
  assert.deepEqual(r.wrong.map(w => w.part), ['턱~앞발 바닥']);
});
test('재지 않은 부위가 있으면 통과하지 않는다', () => {
  const parts = { ...ref }; delete parts['몸통 폭'];
  assert.equal(judge(ref, { n: 45, parts }).state, '미확인');
});
test('정수리~턱이 20% 크면 다름이다', () => {
  assert.equal(judge(ref, { n: 45, parts: { ...ref, '정수리~턱': 120 } }).state, '다름');
});
test('머리와 몸통이 각각 허용 안이어도 비율이 어긋나면 다름이다', () => {
  const r = judge(ref, { n: 45, parts: { ...ref, '머리 폭': 104, '몸통 폭': 96 } });
  assert.deepEqual(r.wrong.map(w => w.part), ['머리 폭÷몸통 폭']);
});
test('가려진 부위는 다른 컷에서 재어 맞은 근거가 있어야 한다', () => {
  const parts = { ...ref }; delete parts['눈 너비'];
  const cut = hidden => ({ n: 48, parts, hidden: { '눈 너비': hidden } });
  const seen = { n: 45, parts: ref }, bad = { n: 45, parts: { ...ref, '눈 너비': 130 } };
  assert.equal(judge(ref, cut({ why: '앞발이 가림' }), [seen]).state, '미확인');
  assert.equal(judge(ref, cut({ why: '앞발이 가림', cut: 45 }), [bad]).state, '미확인');
  assert.equal(judge(ref, cut({ why: '', cut: 45 }), [seen]).state, '미확인');
  assert.equal(judge(ref, cut({ why: '앞발이 가림', cut: 45 }), [seen]).state, '맞음');
  const noBody = { ...ref }; delete noBody['몸통 폭'];
  assert.equal(judge(ref, { n: 48, parts: noBody, hidden: { '몸통 폭': { why: '가림', cut: 45 } } }, [seen]).state, '미확인');
});
test('기준값이 없거나 숫자가 아니면 미확인이다', () => {
  assert.equal(judge({ ...ref, '코 폭': null }, { n: 45, parts: ref }).state, '미확인');
  assert.equal(judge(ref, { n: 45, parts: { ...ref, '코 폭': NaN } }).state, '미확인');
});
test('밝은 가장자리를 털 밝기별로 잰다', () => {
  // 40×40. 왼쪽 절반과 오른쪽 절반의 털 밝기를 다르게 하고, 양쪽 가장자리 한 칸을 반투명으로 둔다.
  const make = (left, right, edgeL, edgeR) => { const w = 40, h = 40, d = Buffer.alloc(w * h * 4);
    for (let y = 0; y < h; y++) for (let x = 2; x < 38; x++) { const v = x === 2 ? edgeL : x === 37 ? edgeR : x < 20 ? left : right;
      d.set([v, v, v, x === 2 || x === 37 ? 128 : 255], (y * w + x) * 4); }
    return rim(d, w, h); };
  assert.deepEqual(make(50, 240, 50, 240), { '어두운 털': 0, '밝은 털': 0 });
  assert.deepEqual(make(50, 240, 90, 200), { '어두운 털': 40, '밝은 털': -40 });
  assert.deepEqual(make(150, 240, 150, 255), { '중간 털': 0, '밝은 털': 15 });
});
test('윤곽 안쪽의 눈선은 어두운 털로 세지 않는다', () => {
  const w = 40, h = 100, d = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const edge = x < 4 || x > 35, eye = y >= 30 && y < 36 && x > 30;
    d.set([...Array(3).fill(edge ? 150 : eye ? 20 : 150), edge ? 128 : 255], (y * w + x) * 4); }
  assert.deepEqual(rim(d, w, h), { '중간 털': 0 });
});

test('몸을 낮춘 자세는 목표 턱 높이로 보되 몸통과 앞다리 길이를 함께 재야 한다', () => {
  const long = { ...ref, '어깨~골반': 60, '앞다리 길이': 80 }, lowered = { why: '엎드려 먹음', chin: 26 };
  const parts = { ...long, '턱~앞발 바닥': 26 };
  assert.equal(judge(long, { n: 13, parts, lowered }).state, '맞음');
  assert.equal(judge(long, { n: 13, parts }).state, '다름');
  assert.equal(judge(ref, { n: 13, parts, lowered }).state, '미확인');
  assert.equal(judge(long, { n: 13, parts: { ...parts, '어깨~골반': 50 }, lowered }).state, '다름');
  assert.equal(judge(long, { n: 13, parts, lowered: { why: '', chin: 26 } }).state, '다름');
});
