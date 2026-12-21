// node scripts/check-cat-art.cjs path/to/cells.json
// Check the illustrator's measurements against the exported cells, not the verdict field.
const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');
const heights = new Map(Object.entries({jam:96, gon:100, ses:94, ral:88}));
const positive = value => Number.isFinite(value) && value > 0;
const within = (value, ref, limit) => Math.abs(value / ref - 1) <= limit + 1e-6;

function check(cell) {
  const {id, n, w, h, bw, bh, scale, metrics = {}} = cell;
  const ref = heights.get(id) ?? cell.refHead;
  const issues = [];
  const missing = [];
  if (typeof id !== 'string' || !id || !Number.isInteger(n) || n < 0 ||
      ![ref,w,h,bw,bh,scale].every(positive)) throw Error('아이·컷·원화 기준 높이·출력 크기를 확인하세요.');
  if (cell.refHead != null && cell.refHead !== ref) issues.push('아이 기준 높이 불일치');
  if (!cell.ref) missing.push('방향별 기준 그림');
  // The atlas stores logical pose-board units in bw/bh and packed pixels in w/h.
  const x = bw * scale * .0131 * 155.4578516885812 / w;
  const y = bh * scale * .0131 * 155.4578516885812 / h;
  const density = Math.max(3.2, positive(cell.screenDensity) ? cell.screenDensity : 0);
  if (!within(x, y, .001)) issues.push('가로·세로 배율 차이');
  if (1 / Math.max(x,y) + 1e-6 < density) issues.push('전신 저장 밀도 부족');
  const raw = metrics.head?.raw ?? cell.rawHeadPx ?? cell.newHead;
  const head = metrics.head?.saved ?? cell.headPx ?? cell.cellHead;
  const rawMin = Math.ceil(ref * 4), savedMin = Math.ceil(ref * density);
  if (!positive(raw)) missing.push('원화 귀~턱');
  else if (raw < rawMin) issues.push('원화 귀~턱 부족');
  if (positive(raw) && positive(head) && head > raw + .5) issues.push('보간 확대');
  if (!positive(head)) missing.push('저장 귀~턱');
  else {
    if (head < savedMin) issues.push('저장 귀~턱 부족');
    if (!within(head*y, ref, .03)) issues.push('표시 귀~턱');
  }
  for (const [key,label] of [['face','정수리~턱'],['span','귀 끝 간격'],['cheek','볼 폭']]) {
    const m = metrics[key];
    const target = m?.ref ?? (key === 'cheek' ? cell.refCheekPx : null);
    const saved = m?.saved ?? (key === 'cheek' ? cell.cheekPx : null);
    if (!positive(target) || !positive(saved)) missing.push(label);
    else {
      const length = saved * (key === 'face' ? y : x);
      if (!within(length,target,.05)) issues.push(label);
      if (key === 'cheek' && positive(head) && !within(length*ref/(head*y),target,.05))
        issues.push('높이 맞춘 볼 폭');
    }
  }
  const body = metrics.body, cheek = metrics.cheek;
  if (![body?.saved,body?.ref,cheek?.saved,cheek?.ref].every(positive))
    missing.push('같은 자세의 몸 너비 대비 볼 폭');
  else if (!within(cheek.saved/body.saved, cheek.ref/body.ref, .05)) issues.push('몸 너비 대비 볼 폭 재검');
  return {id,n,rawMin,savedMin,storageDensity:+(1/Math.max(x,y)).toFixed(3),issues,missing};
}

async function inspect(file) {
  const cells = JSON.parse(fs.readFileSync(file,'utf8'));
  if (!Array.isArray(cells) || !cells.length) throw Error('검사할 컷이 없습니다.');
  const result = [];
  for (const cell of cells) {
    const report = check(cell);
    for (const key of ['source','file','ref']) {
      if (!cell[key]) {
        if (key !== 'ref') report.missing.push(key);
        continue;
      }
      const image = sharp(path.resolve(path.dirname(file),cell[key]));
      const {width,height,hasAlpha} = await image.metadata();
      if (key === 'file') {
        if (!hasAlpha) report.issues.push('저장 그림 투명도 없음');
        else {
          const mask = await image.extractChannel('alpha').raw().toBuffer();
          const corners = [0, width-1, width*(height-1), width*height-1];
          if (corners.some(i => mask[i] >= 128)) report.issues.push('저장 그림 모서리 배경 또는 잘림');
        }
      }
      if (key === 'file' && (width !== cell.w || height !== cell.h)) report.issues.push('저장 파일 크기 불일치');
      const length = key === 'source' ? cell.metrics?.head?.raw ?? cell.rawHeadPx ?? cell.newHead :
        key === 'file' ? cell.metrics?.head?.saved ?? cell.headPx ?? cell.cellHead : null;
      if (positive(length) && length > Math.hypot(width,height)) report.issues.push(key+' 귀~턱 좌표 범위');
    }
    result.push(report);
  }
  return result;
}
module.exports = {check,inspect};
if (require.main === module) {
  inspect(process.argv[2]).then(rows => {
    console.log(JSON.stringify(rows,null,2));
    if (rows.some(r => r.issues.length || r.missing.length)) process.exitCode = 1;
  }).catch(error => {console.error(error.message);process.exitCode = 2;});
}
