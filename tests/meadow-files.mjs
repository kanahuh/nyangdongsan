// 초원 코드가 부르는 그림·데이터·코드 파일이 모두 있는지 본다. 하나라도 빠지면 그 동작이 오류 없이 조용히 사라진다.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const root=new URL('../public/',import.meta.url).pathname;
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)]);
const sources=['nyangdongsan.html',...walk(root+'meadow').map(f=>path.relative(root,f)).filter(f=>/\.(js|css)$/.test(f))];
// 따옴표나 url() 안에 통째로 적힌 주소만 본다. 글자를 이어 붙여 만드는 주소는 여기서 잡지 못한다.
const names=t=>[...t.matchAll(/["'`(]((?:\.{0,2}\/)?[\w가-힣./-]+\.(?:webp|png|jpg|svg|bin|json|js|css|woff2))(?:\?[^"'`)]*)?["'`)]/g)].map(m=>m[1]);
// 우리 파일이 아닌 것: Vercel과 three.js 주소, 사진을 보낼 때 붙이는 이름, 어느 원화로 만들었는지 적어 둔 메모(output/)
const outside=n=>/^(\/_vercel\/|three\/|output\/)/.test(n)||n==='photo.jpg'||n==='photo.webp';
const found=(from,name)=>[name.startsWith('/')?name.slice(1):path.join(path.dirname(from),name),path.join('meadow',name)].some(p=>fs.existsSync(path.join(root,p)));
test('초원 코드가 부르는 파일이 모두 있다',()=>{
  const missing=new Set();let seen=0;
  for(const f of sources)for(const n of names(fs.readFileSync(root+f,'utf8'))){if(outside(n)||n==='/walkF.js')continue;seen++;if(!found(f,n))missing.add(f+' → '+n)}
  for(const id of ['gon','jam','ses','ral'])if(!found('',`meadow/${id}/walkF.js`))missing.add(id+'/walkF.js');   // 아이 이름을 앞에 이어 붙이는 주소
  assert.ok(seen>1000,'주소를 찾지 못함: '+seen);
  assert.deepEqual([...missing],[]);
});
