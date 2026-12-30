import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {tmpdir} from 'node:os';
import {createHash} from 'node:crypto';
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

test('12-30: 원본이 지워져 output에 하나만 남은 생성 그림을 막는다. 자리를 옮겼어도 내용으로 찾는다',()=>{const h=t=>createHash('sha256').update(t).digest('hex'),r=room({'output/새-앉기-후보3.png':'하나','output/옮김/새-앉기-후보4.png':'둘','output/출처있음-1.png':'셋','있는원본.png':'셋','output/가/shot-0001.png':'넷'});
  fs.writeFileSync(path.join(r,'output/생성이미지-정리-1224.tsv'),['지운 파일\t남은 사본\tsha256',`/없음/a.png\t${r}/output/새-앉기-후보3.png\t${h('하나')}`,`/없음/b.png\t${r}/output/새-앉기-후보4.png\t${h('둘')}`,`${r}/있는원본.png\t${r}/output/다른이름.png\t${h('셋')}`].join('\n').normalize('NFD'));
  assert.match(why(r,'output/새-앉기-후보3.png'),/^3 하나뿐인 생성 원본/);assert.match(why(r,'output/옮김/새-앉기-후보4.png'),/^3 하나뿐인 생성 원본/);
  assert.equal(why(r,'output/출처있음-1.png'),undefined);assert.equal(why(r,'output/가/shot-0001.png'),undefined)});
test('12-30: 묶음 표기 {가,나}가 가리키는 파일만 막는다',()=>{const f=['output/새-검정-세수-왼쪽.html','output/새-흰색-세수-정면.html','output/새-회색-세수-정면.html','output/나/one-크림.png'],r=room({...Object.fromEntries(f.map(x=>[x,'x'])),'HANDOFF.md':'화면(`output/새-{검정,흰색}-세수-{왼쪽,정면}.html`)과 output/나/one-{크림, 샴}.png 확정'});
  assert.match(why(r,f[0]),/^4 연결/);assert.match(why(r,f[1]),/^4 연결/);assert.equal(why(r,f[2]),undefined);assert.match(why(r,f[3]),/^4 연결/)});
test('12-30: 별표·<이름>·코드 변수로 적은 이름을 막고, 글자가 거의 없는 표기는 넓게 막지 않는다',()=>{const mk=(f,t)=>room({'output/새-검정-세수.html':'x','output/가/shot-0001.png':'x',[f]:t});
  for(const [f,t] of [['HANDOFF.md','확정 `output/새-*-세수.html`'],['HANDOFF.md','확정 `새-<이름>-세수.html`'],['scripts/a.cjs','load(`output/새-${c.name}-세수.html`)'],['scripts/a.cjs',"load('output/새-'+c.name+'-세수.html')"]]){const r=mk(f,t);assert.match(why(r,'output/새-검정-세수.html'),/^4 묶음 표기/,t);assert.equal(why(r,'output/가/shot-0001.png'),undefined)}
  assert.equal(why(mk('scripts/a.cjs','save(`${dir}/${i}.html`)'),'output/새-검정-세수.html'),undefined)});
test('12-30: 정리 후보 목록에 적힌 것은 연결로 치지 않는다',()=>{const r=room({'output/가/shot-0001.png':'x','output/정리목록-1230.md':'- `output/가/shot-0001.png`','output/정리목록-1224/전체.txt':'output/가/shot-0001.png'});assert.equal(why(r,'output/가/shot-0001.png'),undefined)});
test('12-30: 띄어쓰기 없는 아주 긴 줄이 있어도 멈추지 않고 뒤의 묶음 표기를 찾는다',()=>{const r=room({'output/새-검정-세수.html':'x','docs/긴줄.json':'*'+'a'.repeat(2e7)+' output/새-{검정,흰색}-세수.html'});assert.match(why(r,'output/새-검정-세수.html'),/^4 연결/)});
