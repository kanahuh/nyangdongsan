// Isolated. No Codex calls, user photos, persistent test data, or existing SQLite file.
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {randomUUID} from 'node:crypto';
import {duration,ownerOf,store,status,start,finish,cancel,image,publish,generated,localEnabled,book,booked,land,home,limits}
  from '../app/api/portraits/jobs.js';

process.env.NYANG_DB=':memory:';
const a=ownerOf(randomUUID()), b=ownerOf(randomUUID());
const drawing={picture:Buffer.from('sample'),details:{version:'test'}};
function check(label,fn){
  test(label,()=>{const db=store();try{fn(db);}finally{db.close();}});
}
check('한 브라우저의 두 제출과 새로고침은 한 작업이다',db=>{
  const initial=start(db,a);
  assert.equal(initial.code,202);
  assert.equal(start(db,a).code,409);
  assert.equal(status(db,a).id,initial.job.id);
  assert.equal(start(db,b).code,202);
  assert.equal(db.prepare('SELECT count(*) n FROM drawings').get().n,2);
});
check('다른 기기는 작업 조회, 취소, 미리보기와 확정을 할 수 없다',db=>{
  const {id}=start(db,a).job;
  assert.equal(status(db,b),null);
  assert.equal(cancel(db,b,id),0);
  assert.equal(finish(db,id,drawing),1);
  assert.equal(image(db,b,id),undefined);
  assert.equal(publish(db,b,id),0);
  assert.equal(image(db,a,id).length,drawing.picture.length);
  assert.equal(start(db,a).code,409);
  db.exec('BEGIN');
  assert.equal(publish(db,a,id),1);
  db.exec('ROLLBACK');
  assert.equal(image(db,b,id),undefined);
  assert.equal(publish(db,a,id),1);
  assert.equal(image(db,b,id).length,drawing.picture.length);
  assert.equal(cancel(db,a,id),0);
  assert.equal(publish(db,a,id),0);
  assert.ok(generated('generated/'+id));
  assert.ok(!generated('generated/other'));
});
check('작업과 확인 카드 취소 뒤에는 늦은 결과도 비공개다',db=>{
  const {id}=start(db,a).job;
  assert.equal(cancel(db,a,id),1);
  assert.equal(finish(db,id,drawing),0);
  const next=start(db,a).job;
  assert.equal(finish(db,next.id,drawing),1);
  assert.equal(cancel(db,a,next.id),1);
  assert.equal(image(db,a,next.id),undefined);
  assert.equal(status(db,a).state,'cancelled');
});
check('실패와 3분 경계, 재시도, 제한 횟수',db=>{
  const first=start(db,a,1000).job;
  assert.equal(status(db,a,1000+duration-1).state,'pending');
  assert.equal(status(db,a,1000+duration).state,'failed');
  assert.equal(finish(db,first.id,drawing),0);
  const second=start(db,a).job;
  assert.equal(finish(db,second.id,null),1);
  assert.equal(status(db,a).state,'failed');
});
check('하루 상한: 한 사람 3회, 전체 6회. 실패와 취소도 세고 한국 자정에 새로 센다',db=>{
  const noon=Date.parse('2026-12-29T12:00:00+09:00'),other=ownerOf(randomUUID());
  finish(db,start(db,a,noon).job.id,null,noon);
  for(let n=0;n<2;n++)cancel(db,a,start(db,a,noon).job.id);
  assert.equal(start(db,a,noon).code,429);
  for(let n=0;n<3;n++)cancel(db,b,start(db,b,noon).job.id);
  assert.equal(start(db,other,noon).code,429);
  assert.equal(start(db,a,Date.parse('2026-12-29T23:59:59+09:00')).code,429);
  assert.equal(start(db,a,Date.parse('2026-12-30T00:00:00+09:00')).code,202);
});
check('상한은 환경 변수로 바꾸고, 잘못된 값이면 기본값을 쓴다',db=>{
  try{
    process.env.NYANG_PORTRAIT_DAILY='0';
    assert.equal(start(db,a).code,429);
    process.env.NYANG_PORTRAIT_DAILY='many';process.env.NYANG_PORTRAIT_PER_PERSON='-1';
    assert.deepEqual(limits(),{day:6,person:3});
    process.env.NYANG_PORTRAIT_PER_PERSON='1';
    cancel(db,a,start(db,a).job.id);
    assert.equal(start(db,a).code,429);
  }finally{delete process.env.NYANG_PORTRAIT_DAILY;delete process.env.NYANG_PORTRAIT_PER_PERSON;}
});
check('등록을 먼저 끝낸 아이는 완성되는 순간 초원에 나온다',db=>{
  const {id}=start(db,a).job;
  book(db,id,id);
  assert.deepEqual(home(db,id),{home:'drawing'});
  assert.equal(image(db,b,id),undefined);
  assert.equal(land(db,id,drawing),id);
  assert.deepEqual(home(db,id),{home:'here',version:id});
  assert.equal(image(db,b,id).length,drawing.picture.length);
  assert.equal(land(db,id,drawing),null);
});
check('그림이 완성된 등록에는 다시 그리지 않는다',db=>{
  const {id}=start(db,a).job;
  assert.equal(book(db,id,id),1);land(db,id,drawing);
  assert.ok(booked(db,a,id));
  assert.ok(!booked(db,b,id));
  assert.ok(!booked(db,null,id));
  const next=start(db,a).job;
  assert.equal(book(db,next.id,id),0);
  assert.equal(land(db,next.id,{picture:Buffer.from('new one'),details:{}}),null);
  assert.equal(String(Buffer.from(image(db,b,id))),'sample');
  assert.deepEqual(home(db,id),{home:'here',version:id});
});
check('처음 그림이 실패하거나 취소돼도 등록 자리에 다시 넣을 수 있다',db=>{
  const {id}=start(db,a).job;
  book(db,id,id);finish(db,id,null);
  assert.deepEqual(home(db,id),{home:'failed'});
  assert.equal(land(db,id,drawing),null);
  const next=start(db,a).job;book(db,next.id,id);
  assert.deepEqual(home(db,id),{home:'drawing'});
  assert.equal(cancel(db,a,next.id),1);
  assert.equal(land(db,next.id,drawing),null);
  assert.deepEqual(home(db,id),{home:'failed'});
  const last=start(db,a).job;book(db,last.id,id);
  assert.equal(land(db,last.id,drawing),id);
  assert.deepEqual(home(db,id),{home:'here',version:last.id});
  assert.equal(home(db,randomUUID()),null);
});
test('명시적으로 켠 이 맥의 개발 서버에서만 생성한다',()=>{
  const allowed=(host,extra={})=>localEnabled({headers:new Headers({host,...extra})});
  process.env.NODE_ENV='development';
  for(const key of ['VERCEL','SUPABASE_URL','NYANG_LOCAL_PORTRAITS'])delete process.env[key];
  assert.equal(allowed('localhost'),false);
  process.env.NYANG_LOCAL_PORTRAITS='1';
  assert.equal(allowed('127.0.0.1:43376'),true);
  assert.equal(allowed('192.168.1.2:43376'),false);
  assert.equal(allowed('localhost.example.org'),false);
  assert.equal(allowed('localhost',{'x-forwarded-for':'192.168.1.3'}),false);
  process.env.VERCEL='1';
  assert.equal(allowed('localhost'),false);
  delete process.env.VERCEL;
  process.env.SUPABASE_URL='configured';
  assert.equal(allowed('localhost'),false);
  delete process.env.SUPABASE_URL;
  process.env.NODE_ENV='production';
  assert.equal(allowed('localhost'),false);
});


test('배경을 뺀 높이가 1080px 미만이면 거절하고 보간 확대하지 않는다',async()=>{
  const {encodePortrait}=await import('../app/api/portraits/generator.js');
  const {default:sharp}=await import('sharp');
  const sample=h=>sharp({create:{width:420,height:h,channels:4,background:'#fff'}})
    .extend({top:100,bottom:100,left:40,right:40,background:'#0000'}).png().toBuffer();
  await assert.rejects(()=>sample(1079).then(encodePortrait),/picture/);
  const result=await encodePortrait(await sample(1080));
  assert.deepEqual(result.dimensions.saved,[420,1080]);
  assert.equal(result.dimensions.visibleHeight,1080);
});

test('생성 작업은 매끈한 털결의 기준판과 현재 지시문을 함께 기록한다',async()=>{
  const {styleGuide,version,painting}=await import('../app/api/portraits/prompt.js');
  const {readFileSync}=await import('node:fs');
  const {createHash}=await import('node:crypto');
  assert.equal(version,'meadow-portrait-v9');
  assert.equal(styleGuide,'smooth.png');
  assert.equal(createHash('sha256').update(readFileSync(new URL('../app/api/portraits/'+styleGuide,import.meta.url))).digest('hex'),
    'fad8699917fa97937fe1eadf689641e3b9fd706c74bd3c3660e64e18d7305460');
  assert.match(painting,/short, smooth/);
  assert.match(painting,/chest, inner ears and outer silhouette/);
  const db=store();
  try{
    const {job}=start(db,a);
    assert.equal(db.prepare('SELECT base FROM drawings WHERE id=?').get(job.id).base,styleGuide);
  }finally{db.close();}
});

test('색과 선명도를 특정 고양이 이름 없이 실제 생성 지시문에 전달한다',async()=>{
  const {painting,instruction}=await import('../app/api/portraits/prompt.js');
  assert.ok(instruction.includes(painting));
  assert.doesNotMatch(painting,/곤지|쎄쎄|랄이|잼잼|\b(?:gonji|ss?esse|jamjam|ral)\b/i);
  assert.match(painting,/same pigment.*hue and saturation/);
  assert.match(painting,/fine tapered whiskers/);
  assert.match(painting,/equal clarity.*face.*body.*paws.*tail/);
  assert.match(painting,/400 pixels from ear tip to chin at native resolution/);
  assert.match(painting,/Never upscale/);
});

test('사진 구도와 무관하게 머리와 키, 앞뒷다리는 공통 치수를 쓰고 몸통의 볼륨은 살린다',async()=>{
  const {painting,instruction}=await import('../app/api/portraits/prompt.js');
  assert.ok(instruction.includes(painting));
  assert.match(painting,/head height.*100 units.*300 units/i);
  assert.match(painting,/upright seated height.*300 units.*200 units.*standing height of 300 units.*only the seated pose/i);
  assert.match(painting,/front paw line, place the chin 800 pixels.*ear tip 1200 pixels/);
  assert.match(painting,/Exclude the tail, whiskers and transparent margins/);
  assert.match(painting,/foreleg.*161 units.*hind leg.*178 units/i);
  assert.match(painting,/same.*face close-up.*full-body photo/i);
  assert.match(painting,/torso fullness/i);
  assert.doesNotMatch(painting,/Preserve the individual.s head size|ear spacing, leg length/i);
});
