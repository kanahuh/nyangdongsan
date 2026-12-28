// 카드 사진: 지금 고른 아이의 사진이 다 준비됐을 때만 보인다(12-28 가나 님).
// 기본은 가짜 사진으로 규칙만 본다. 실제 화면은 NYANG_CARD_URL(초원 주소)과 NYANG_PLAYWRIGHT(playwright-core 폴더)를 주면 함께 본다.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {createRequire} from 'node:module';
import test from 'node:test';

const require = createRequire(import.meta.url), shipped = new URL('../public/meadow/photos.js',import.meta.url);
const {photoOf,makePhotos} = await import(existsSync(shipped) ? shipped : 'data:text/javascript,'+encodeURIComponent(require('../scripts/cat-meadow-ready.cjs').photos));
const wait = ms => new Promise(r=>setTimeout(r,ms));
const four = ['jam','gon','ses','ral'].map(look=>({def:{name:look,look}}));
// 이름과 생김새가 같은 아이, 사진으로 만든 아이를 섞는다
const crowd = n => [...four,...Array.from({length:n},(_,i)=>({def:{name:i%5?'시험'+i:'보리',look:'coats/new-'+i%7,...i%3?{portrait:'blob:'+i}:{}}}))];

function stage(delay,broken=()=>false) {
  const asked = [];
  // src를 바꾸면 앞서 부른 decode는 실패한다(브라우저와 같다)
  const picture = () => ({style:{},src:'',done:null,async decode() {
    const src = this.src;
    if (this !== face) asked.push(src);
    await wait(this === face ? 1 : delay(src));
    if (this.src !== src || broken(src)) throw Error('decode');
    this.done = src;
  }});
  const face = picture();
  return {face,asked,photos:makePhotos(face,{makeImage:picture})};
}
const visible = face => face.style.visibility !== 'hidden';

for (const n of [12,24]) test('네 아이와 새 아이 '+n+'마리를 빠르게 바꿔 골라도 사진과 고른 아이가 어긋나지 않는다', async () => {
  const cats = crowd(n), bad = photoOf(cats[7]);
  const {face,photos} = stage(src=>10+src.length*7%21,src=>src===bad);
  let active = null, wrong = 0, shown = 0;
  const watch = setInterval(()=>{ if (active && visible(face)) { shown++; if (face.done !== photoOf(active)) wrong++; } },1);
  for (let i=0; i<90; i++) {
    active = cats[i%3===0 ? i%4 : 4+i*7%n];   // 네 아이와 새 아이를 오간다
    photos.show(active);
    assert.equal(visible(face),false);   // 고르는 순간 앞 사진을 감춘다
    await wait(i%6===5 ? 45 : 4);
  }
  for (const cat of [cats[5],cats[7]]) {
    active = cat; photos.show(cat); await wait(60);
    assert.equal(visible(face),cat!==cats[7]);   // 못 받은 사진은 빈 자리로 둔다
  }
  clearInterval(watch);
  assert.equal(wrong,0);
  assert.ok(shown>5);
});

test('한 번 읽은 사진은 다시 받지 않고, 보관할 수를 넘기지 않는다', async () => {
  const cats = crowd(60), {asked,photos} = stage(()=>1);
  for (const cat of [...four,...four]) await photos.read(photoOf(cat));
  assert.equal(asked.length,4);
  for (let i=0; i<60; i++) { photos.ahead(cats.map(photoOf)); await wait(3); }
  assert.ok(photos.size<=40);
  const before = asked.length;
  photos.ahead(cats.map(photoOf)); await wait(5);
  assert.equal(asked.length,before);   // 자리가 차면 미리 받지 않는다
  for (const cat of cats) await photos.read(photoOf(cat));
  assert.ok(photos.size<=40);
});

const url = process.env.NYANG_CARD_URL, tool = process.env.NYANG_PLAYWRIGHT;
const looks = ['cheese','munchkin','scottish-fold','persian','tortie','cow','calico','ragdoll'];
for (const [width,n] of [[390,24],[1440,12]].filter(([w])=>!process.env.NYANG_WIDTH||w===+process.env.NYANG_WIDTH)) test('실제 화면 '+width+'px, 새 아이 '+n+'마리: 늦은 사진과 못 받은 사진', {skip:!url||!tool,timeout:170000}, async () => {
  const browser = await require(tool).chromium.launch({channel:'chromium',timeout:90000,args:['--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']});
  try {
    const page = await browser.newPage({viewport:{width,height:width<500?844:900}}), errors = [];
    page.setDefaultTimeout(120000);
    page.on('pageerror',e=>errors.push(e.message));
    const cats = Array.from({length:n},(_,i)=>({id:`00000000-0000-4000-8000-0000000000${i+10}`,name:i%5?'시험'+i:'보리',age:3,date:'2026-12-01',look:'coats/new-'+looks[i%8],appearance:{eyes:'original',nose:'original',tone:0,blaze:'original'}}));
    // 사진만 1~3초 늦춘다. 저장 요청은 시험 응답으로 막는다
    await page.route(/\/api\//,r=>r.fulfill({json:{cats:cats.slice(+new URL(r.request().url()).searchParams.get('after')||0),cursor:n,more:false,gifts:[],pets:[],totals:{},created:true}}));
    await page.route(/\/meadow\/face-\w+\.webp/,async r=>{ const u=r.request().url(); await wait(1000+u.length*37%2000); if (/face-ses/.test(u)) return r.abort(); await r.continue().catch(()=>{}); });
    // 새 아이의 사진은 초원에서 만든 그림(blob)이라 회선 대신 읽는 시간을 늦춘다
    await page.addInitScript(()=>{
      const real = HTMLImageElement.prototype.decode, slow = new Map();
      HTMLImageElement.prototype.decode = async function() {
        const src = this.src; await real.call(this);
        if (/^(blob|data):/.test(src) && !this.id) { if (!slow.has(src)) slow.set(src,1000+slow.size*700%2000); await new Promise(r=>setTimeout(r,slow.get(src))); }
      };
    });
    // 카드를 여는 함수를 시험에서만 꺼내 쓴다
    await page.route(u=>u.pathname==='/',async r=>{ const got = await r.fetch(); await r.fulfill({response:got,body:(await got.text()).replace('const park=bindPark(','const park=window.__park=bindPark(')}); });
    await page.goto(url,{waitUntil:'commit'});
    await page.waitForFunction(n=>window.__ok&&window.__dbg.cats.length>=4+n,n);
    const result = await page.evaluate(async () => {
      const {cats} = window.__dbg, face = document.getElementById('face'), title = document.getElementById('cn'), sleep = ms=>new Promise(r=>setTimeout(r,ms));
      const panel = document.getElementById('card'), own = {jam:1,gon:1,ses:1,ral:1};
      const want = c=>new URL(c.def.portrait||'/meadow/'+(own[c.def.look]?'face-':'')+c.def.look+'.webp',location).href;
      document.querySelector('#welcome[open] .visit')?.click();
      const out = {frames:0,shown:0,wrong:0,title:0,jump:0,search:0}; let active = null, height = null;
      const see = () => {
        if (active && panel.open && !face.hidden) {
          out.frames++;
          if (!title.textContent.startsWith(active.def.name)) out.title++;
          if (getComputedStyle(face).visibility !== 'hidden') { out.shown++; if (face.src !== want(active) || !face.complete || !face.naturalWidth) out.wrong++; }
          const h = face.getBoundingClientRect().height; height ??= h; if (Math.abs(h-height)>.5) out.jump++;
        }
        requestAnimationFrame(see);
      };
      requestAnimationFrame(see);
      const show = window.__park.showCat, pick = c=>{ active = c; show(c); };
      const old = cats.slice(0,4), fresh = cats.slice(4);
      const list = [old[3],old[0],fresh[0],fresh[5],old[1],fresh[1],fresh[2],old[3],fresh[3],fresh[4],fresh[8],old[0],old[2]];
      for (let i=0; i<39; i++) { pick(list[i%list.length]); await sleep(i%5===4 ? 1600 : 60+i%4*70); }
      pick(cats.find(c=>c.def.look==='ses')); await sleep(3500); out.failed = getComputedStyle(face).visibility; out.failedName = title.textContent;
      pick(old[3]); await sleep(3500); out.last = getComputedStyle(face).visibility;
      // 찾기: 검색어를 바꾸는 동안 버튼마다 제 사진만 있는지 본다
      active = null; panel.close(); document.getElementById('find').click();
      const seek = document.getElementById('seekName');
      for (const word of ['','보리','시험1','랄','시험','없는이름','곤']) {
        seek.value = word; seek.oninput(); await sleep(120);
        const found = cats.filter(c=>c.def.name.includes(word)), buttons = [...document.querySelectorAll('#choices button')];
        if (buttons.length !== found.length || buttons.some((b,i)=>b.textContent !== found[i].def.name || b.querySelector('img').src !== want(found[i]))) out.search++;
      }
      return out;
    });
    console.log(width,JSON.stringify(result),'오류',JSON.stringify(errors));
    assert.deepEqual([result.wrong,result.title,result.jump,result.search,errors.length],[0,0,0,0,0]);
    assert.ok(result.shown>20);
    assert.equal(result.failed,'hidden'); assert.match(result.failedName,/쎄쎄/); assert.equal(result.last,'visible');
  } finally { await browser.close(); }
});
