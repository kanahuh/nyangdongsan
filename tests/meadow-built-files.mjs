// 이름을 이어 붙여 만드는 주소의 파일이 모두 있는지 본다. 통째로 적힌 주소는 meadow-files.mjs가 본다.
// 아이·색·자세 이름은 초원 코드의 목록에서 읽으므로 아이나 자세가 늘면 함께 검사한다.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const root=new URL('../public/',import.meta.url),read=f=>fs.readFileSync(new URL(f,root),'utf8'),has=f=>fs.existsSync(new URL(f,root));
const load=async f=>import('data:text/javascript;base64,'+Buffer.from(read(f)).toString('base64'));   // 묶음은 다른 파일을 부르지 않는다
const page=read('nyangdongsan.html'),rigs=read('meadow/cat-meadow.js'),gon=read('meadow/gon-code.js');
const cut=(t,a,b)=>{const i=t.indexOf(a),j=t.indexOf(b,i);assert.ok(i>=0&&j>i,'코드에서 자리를 찾지 못함: '+a);return t.slice(i,j)};
const packs=new Function(cut(rigs,'const packs={',',cache=')+';return packs')();
const files=o=>typeof o==='string'?/^[\w./-]+\.(webp|png|svg|bin|js)$/.test(o)?[o]:[]:o&&typeof o==='object'&&!ArrayBuffer.isView(o)?Object.values(o).flatMap(files):[];
const none=(list,least)=>{assert.ok(list.length>=least,`주소가 ${list.length}개뿐임`);assert.deepEqual([...new Set(list)].filter(f=>!has(f)),[])};

test('새 아이마다 묶음과 그 안의 그림·데이터가 모두 있다',async()=>{
  const list=[];assert.ok(Object.keys(packs).length>=24);
  for(const code of Object.values(packs)){
    const at=`meadow/rig/${code}.js`;list.push(at);if(!has(at))continue;
    const pack=(await load(at)).default,own=files(pack);assert.ok(own.length>10,code+': 묶음에서 주소를 찾지 못함');
    list.push(...own.map(f=>'meadow/'+f));
    if(pack.stretch)list.push(`meadow/rig/${code}-stretch-uv.bin`);   // 기지개가 있는 아이는 이 데이터가 없으면 켜지 못하고 걸어간다
  }
  none(list,500);
});
test('네 아이의 자세마다 묶음과 그 안의 그림이 모두 있다',async()=>{
  const {LOOK,hunters}=new Function('matchMedia',cut(gon,'const at=(k,box','const smooth=').replace(/^export /gm,'')+';return {LOOK,hunters}')(()=>({matches:false})),list=[];
  assert.deepEqual(Object.keys(LOOK).sort(),['gon','jam','ral','ses']);
  for(const [id,{poses,nuts}] of Object.entries(LOOK)){
    const keys=Object.keys(poses);assert.ok(keys.length>20,id);
    for(const s of ['R','L']){if(nuts)keys.push('chase'+s);if(nuts?.[s]?.kick)keys.push('kick'+s);if(hunters[id])keys.push('hunt'+s)}
    for(const k of keys){const at=`meadow/${id}/${k}.js`;list.push(at);if(has(at))list.push(...Object.values((await load(at)).default.files).map(f=>`meadow/${id}/${f.url}`))}
  }
  none(list,300);
});
test('고르는 모습·얼굴 사진·선물·하늘·공룡의 그림이 모두 있다',async()=>{
  const list=[...(await load('meadow/breeds.js')).availableLooks,...Object.keys(packs)].map(l=>`meadow/${l}.webp`);
  for(const [,id] of cut(page,'const CATS=[','];').matchAll(/look:'(\w+)'/g))list.push(`meadow/face-${id}.webp`);
  for(const s of ['left','right'])list.push(`meadow/cloud-${s}.webp`);
  for(const p of ['bird-leaf-','bird-'])for(const n of [1,2,3,4])list.push(`meadow/${p}${n}.svg`);
  const towers=[...cut(page,'const TOWERS=','TS=').matchAll(/\['(\w+)',[^\]]*?'(\w+)','(\w+)'\]/g)];assert.ok(towers.length>=12);
  for(const [,kind,face,color] of towers)list.push(`meadow/tower/${kind}-${color}-${face}.webp`);
  const gifts=new Function(cut(read('meadow/art.js'),'export const gifts = {','export function giftArt').replace('export ','')+';return gifts')();
  for(const [,,...names] of Object.values(gifts))for(const n of names)list.push(`meadow/gifts/${n}.webp`);
  const sides=[...read('meadow/gon-scratch.js').matchAll(/\bfile:\s*'(\w+)'/g)].map(m=>m[1]);assert.equal(sides.length,2,'곤지 스크래쳐의 두 방향을 찾지 못함');
  for(const s of sides)list.push(`meadow/gon-scratch-${s}.webp`,`meadow/gon-scratch-${s}-paws.webp`);
  none(list,60);
});
test('주소를 이어 붙이는 새 자리가 생기면 위 검사에 넣는다',()=>{
  // 아는 자리: 파일 → 줄에 들어 있는 조각. 새로 생긴 자리는 여기와 위 목록에 함께 적는다
  const known=["'cloud-'+side+","painting(prefix+n+","'/meadow/'+prefix+n+","'tower/'+kind+","'/meadow/' + look +","root + key +","'/meadow/rig/'+packs[look]+","'/meadow/'+id+'/walkF.js'","'/meadow/'+id+'/'+key+","'/meadow/gon-scratch-'+file+","'/meadow/' + src +","+ def.look + '.webp'"];
  const fresh=[];let seen=0;
  for(const f of ['nyangdongsan.html',...fs.readdirSync(new URL('meadow/',root)).filter(n=>n.endsWith('.js')).map(n=>'meadow/'+n)])
    for(const line of read(f).split('\n'))for(const m of line.matchAll(/\+ ?(['"`])[\w./-]*\.(?:webp|png|svg|bin|js)\1/g)){
      seen++;const near=line.slice(Math.max(0,m.index-70),m.index+m[0].length);if(!known.some(k=>near.includes(k)))fresh.push(f+': '+near.slice(-90))}
  assert.ok(seen>=12,'이어 붙이는 자리를 찾지 못함: '+seen);assert.deepEqual(fresh,[]);
});
