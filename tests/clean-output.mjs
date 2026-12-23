import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {tmpdir} from 'node:os';
import {inspect,move,undo} from '../scripts/clean-output.cjs';

const old=new Date('2026-12-20T03:00:00Z');
function room(files,links={}){const root=fs.realpathSync(fs.mkdtempSync(path.join(tmpdir(),'clean-')));
  for(const [f,t] of Object.entries(files)){const p=path.join(root,f);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,t);fs.utimesSync(p,old,old)}
  for(const [f,to] of Object.entries(links)){fs.mkdirSync(path.dirname(path.join(root,f)),{recursive:true});fs.symlinkSync(to,path.join(root,f))}return root}
const why=(root,f)=>inspect(root,[f]).hold.get(path.join(root,f).normalize('NFC'));

test('연결 없는 캡처만 통과한다',()=>{const r=room({'output/a/shot-0001.png':'x','HANDOFF.md':'없음'});assert.equal(inspect(r,['output/a/shot-0001.png']).pass.length,1)});
test('12-23 실수: 문서가 연결한 .patch·.tsv·.log를 막는다',()=>{const r=room({'output/12-17-검수/가/접점.patch':'x','output/가/t.tsv':'x','output/가/b.log':'x','HANDOFF.md':'[패치](output/12-17-검수/가/접점.patch)'});
  for(const f of ['output/12-17-검수/가/접점.patch','output/가/t.tsv','output/가/b.log'])assert.ok(why(r,f),f)});
test('12-23 실수: 지침의 ../ 상대 경로와 주소로 바꾼 한글 경로를 막는다',()=>{const r=room({'output/검/앞모습.png':'x','output/검/b b.png':'x','docs/verify.md':`[그림](../output/${encodeURIComponent('검')}/${encodeURIComponent('앞모습')}.png) [둘](../output/검/b%20b.png)`});
  assert.match(why(r,'output/검/앞모습.png'),/^4 연결/);assert.match(why(r,'output/검/b b.png'),/^4 연결/)});
test('보류된 HTML이 부르는 그림도 이어서 막는다',()=>{const r=room({'output/가/비교.html':'<img src="그림/one.png">','output/가/그림/one.png':'x','HANDOFF.md':'[비교](output/가/비교.html)'});
  const q=inspect(r,['output/가/비교.html','output/가/그림/one.png']);assert.equal(q.pass.length,0)});
test('옛 폴더의 바로가기 경로로 연결된 파일을 막는다',()=>{const r=room({'output/지난자료/12-17-검수/옛/p.png':'x','HANDOFF.md':'[p](output/12-17-검수/옛/p.png)'},{'output/12-17-검수/옛':'../지난자료/12-17-검수/옛'});
  assert.match(why(r,'output/지난자료/12-17-검수/옛/p.png'),/^4 연결/)});
test('폴더 링크, 코드가 읽는 파일, 원화·사진 이름, 오늘 바뀐 파일, output 밖을 막는다',()=>{const r=room({'output/묶음/a.png':'x','output/나/read-me-1.png':'x','output/나/쎄쎄-원화.png':'x','output/나/new.png':'x','docs/a.png':'x','HANDOFF.md':'[묶음](output/묶음/)','scripts/a.cjs':"load('output/나/read-me-1.png')"});
  fs.utimesSync(path.join(r,'output/나/new.png'),new Date(),new Date());
  assert.match(why(r,'output/묶음/a.png'),/^4/);assert.match(why(r,'output/나/read-me-1.png'),/^4/);assert.match(why(r,'output/나/쎄쎄-원화.png'),/^3/);assert.match(why(r,'output/나/new.png'),/^2/);assert.match(why(r,'docs/a.png'),/^1/)});
test('검사 뒤 연결이 생기면 옮기지 않고, 옮긴 파일은 그대로 되돌린다',()=>{const f='output/a/shot-0001.png',g='output/a/shot-0002.png',r=room({[f]:'하나',[g]:'둘','HANDOFF.md':''}),{id}=inspect(r,[f,g]);
  fs.writeFileSync(path.join(r,'HANDOFF.md'),`[새 링크](${f})`);assert.throws(()=>move(r,[f,g],id),/바뀌었습니다/);assert.ok(fs.existsSync(path.join(r,f)));
  fs.writeFileSync(path.join(r,'HANDOFF.md'),'');const m=move(r,[f,g],id);assert.equal(m.moved,2);assert.ok(!fs.existsSync(path.join(r,f)));
  assert.equal(undo(m.dir).restored,2);assert.equal(fs.readFileSync(path.join(r,f),'utf8'),'하나');assert.equal(+fs.statSync(path.join(r,f)).mtime,+old)});
