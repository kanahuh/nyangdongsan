// output/ 파일을 지우기 전 검사와 되돌리기. 절차: docs/verify.md#before-delete
//   검사   node scripts/clean-output.cjs check 목록.txt          (읽기만. 통과·보류 목록과 확인 번호를 만든다)
//   옮기기 node scripts/clean-output.cjs move 목록.txt 확인번호   (다시 검사한 뒤 output/삭제대기/로 옮긴다)
//   되돌리기 node scripts/clean-output.cjs undo output/삭제대기/날짜-번호
// 완전히 지우는 명령은 일부러 두지 않는다.
const fs=require('fs'),path=require('path'),{createHash}=require('crypto'),{execFileSync}=require('child_process');
const TEXT=/\.(html?|json|jsonl|cjs|mjs|jsx?|tsx?|md|css|svg|txt|py|sh|tsv|csv|tmpl|swift)$/i,IMAGE=/\.(png|webp|gif|html)$/i;
const NAMED=/가나님|사진|실물|참조|확정|원화|원본|기준|photo|IMG_|(^|[\/_-])ral([\/_.-]|$)|랄/i;
const SKIP=new Set(['node_modules','.next','.git','삭제대기']);

const walk=(dir,out=[])=>{let list;try{list=fs.readdirSync(dir,{withFileTypes:true})}catch{return out}
  for(const e of list){const p=path.join(dir,e.name);if(e.isDirectory()){if(!SKIP.has(e.name))walk(p,out)}else if(e.isFile())out.push(p.normalize('NFC'))}return out};
const plain=s=>{try{return decodeURIComponent(s)}catch{return s}};

// 글에서 파일 경로로 보이는 조각을 모두 꺼낸다. 확장자를 가리지 않는다(12-23 .tsv·.log·.patch 링크를 놓친 실수)
function tokens(text){const out=new Set();
  for(const part of text.replace(/base64,[A-Za-z0-9+/=]*/g,'').split(/["'`()<>\n\r\t|]/)){if(!part||part.length>500)continue;
    for(const t of [part,...part.split(/[\s,;]+/)]){const u=plain(t.trim()).split('#')[0].split('?')[0].replace(/[.,:;]+$/,'');
      if(u&&!/^(https?|data|mailto):/.test(u)&&(/[\/]/.test(u)||/\.[A-Za-z0-9]{1,8}$/.test(u)))out.add(u.normalize('NFC'))}}
  return out}

// 묶어 적은 이름. {가,나}는 모두 풀어 경로로 찾고, *·<이름>·${변수}·'가'+변수+'나'는 파일 이름끼리 맞춘다(12-30 확정 화면을 통과시킨 실수)
const RUN=/(?:\$?\{[^{}\n]{1,200}\}|<[\p{L}\p{M}\p{N} ]{1,20}>|[^\s"'`()<>|{}]{1,300}){1,60}/gu,CHOICE=/^[\p{L}\p{M}\p{N}_ .+-]*(,[\p{L}\p{M}\p{N}_ .+-]*)+$/u,JOIN=/["'`]\s*\+\s*[\w.[\]()]{1,40}\s*\+\s*["'`]/g;
const ANY=/\$\{[^{}]*\}|<[^<>]*>|\*+/g,esc=x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function grouped(text){const paths=new Set(),shapes=new Set();
  for(const line of text.replace(/base64,[A-Za-z0-9+/=]*/g,'').split('\n')){if(!/[{*<]|["'`]\s*\+/.test(line))continue;
    for(const [m] of plain(line).replace(JOIN,'*').matchAll(RUN)){if(!/[{*<]/.test(m)||m.length>500)continue;
      const e=m.match(/^.*\.(?:png|webp|gif|html)(?![A-Za-z0-9])/i);let list=[(e?e[0]:m).normalize('NFC')];
      for(let i=0;i<8;i++){const g=list[0].match(/(?<!\$)\{([^{}]*)\}/);if(!g)break;if(!CHOICE.test(g[1])||list.length*g[1].split(',').length>5000){list=[];break}
        list=list.flatMap(x=>g[1].split(',').map(o=>x.replace(g[0],()=>o.trim())))}
      for(const x of list){if(!/\$\{|[*<]/.test(x)){if(/[\/]|\.[A-Za-z0-9]{1,8}$/.test(x))paths.add(x.replace(/[.,:;]+$/,''));continue}
        const name=e&&x.replace(ANY,'\0').split('/').pop();if(!name)continue;
        // 글자가 두 자도 없는 ${i}.png 같은 표기는 모든 파일에 맞으므로 쓰지 않는다
        if(name.includes('\0')&&(name.replace(/\.\w+$/,'').match(/[\p{L}\p{N}]/gu)||[]).length>1)shapes.add(name.split(/\0+/).map(esc).join('.*'))}}}
  return {paths,shapes}}
// output/생성이미지-정리-*.tsv: 지운 생성 원본과 output에 남긴 사본의 표. 원본이 없으면 사본이 하나뿐인 원본이다
function onlyCopies(O){const paths=new Set(),lost=new Set();let l=[];try{l=fs.readdirSync(O)}catch{}
  for(const n of l)if(/^생성이미지-정리-.*\.tsv$/.test(n.normalize('NFC')))for(const row of fs.readFileSync(path.join(O,n),'utf8').normalize('NFC').split('\n').slice(1)){const [gone,left,sha]=row.trim().split('\t');
    if(!left||fs.existsSync(gone))continue;paths.add(path.resolve(left));if(sha&&!fs.existsSync(left))lost.add(sha)}
  return {paths,lost}}

function inspect(root,names,{today=new Date(),outside=[]}={}){
  root=fs.realpathSync(root);const O=path.join(root,'output'),only=onlyCopies(O),start=new Date(today);start.setHours(0,0,0,0);
  const real=p=>{try{return fs.realpathSync(p).normalize('NFC')}catch{return null}},rel=p=>path.relative(root,p);
  const list=[...new Set(names.map(n=>path.resolve(root,n).normalize('NFC')))],hold=new Map(),stop=(f,why)=>{if(!hold.has(f))hold.set(f,why)};
  let trees=[];try{trees=execFileSync('git',['-c','core.quotepath=off','worktree','list','--porcelain'],{cwd:root,encoding:'utf8',stdio:['ignore','pipe','ignore']}).split('\n').filter(l=>l.startsWith('worktree ')).map(l=>l.slice(9).normalize('NFC')).filter(p=>p!==root)}catch{}
  let tracked=new Set();try{tracked=new Set(execFileSync('git',['ls-files','-z','output'],{cwd:root,encoding:'utf8',stdio:['ignore','pipe','ignore'],maxBuffer:1e8}).split('\0').filter(Boolean).map(f=>path.join(root,f).normalize('NFC')))}catch{}
  // 1 범위, 2 작업 중, 3 이름과 종류
  for(const f of list){let s;try{s=fs.lstatSync(f)}catch{stop(f,'1 파일 없음');continue}
    if(!f.startsWith(O+path.sep)||!s.isFile()||real(f)!==f)stop(f,'1 output 밖이거나 바로가기');
    else if(trees.some(t=>f.startsWith(t+path.sep))||tracked.has(f))stop(f,'1 Git 작업 폴더');
    else if(s.mtime>=start)stop(f,'2 오늘 바뀜');
    else if(!IMAGE.test(f))stop(f,'3 그림·HTML이 아닌 기록이나 도구');
    else if(only.paths.has(f))stop(f,'3 하나뿐인 생성 원본');
    else if(NAMED.test(rel(f)))stop(f,'3 이름에 원화·확정·사진·참조·랄');}
  // 4 연결: 남는 모든 글이 가리키는 파일. 옛 폴더의 바로가기 경로와 폴더 링크도 본다
  const all=walk(root),index=new Set(all),cand=new Set(list),O2=path.join(O,'12-17-검수');
  const alias=[];for(const base of [O,O2]){let l=[];try{l=fs.readdirSync(base,{withFileTypes:true})}catch{}for(const e of l)if(e.isSymbolicLink()){const p=path.join(base,e.name),r=real(p);if(r)alias.push([r,p])}}
  const wide=new Set([root,O,O2,path.join(O,'지난자료'),path.join(O,'지난자료','12-17-검수')]),folder=new Map();
  for(const f of list){const d=path.dirname(f);if(!folder.has(d))folder.set(d,[]);folder.get(d).push(f)}
  // 디스크를 매번 묻지 않고 처음 만든 목록에서 찾는다. 바로가기 경로는 진짜 경로로 바꿔 한 번 더 찾는다
  const target=q=>{if(index.has(q)||folder.has(q))return q;for(const [r,p] of alias)if(q===p||q.startsWith(p+path.sep))return r+q.slice(p.length);return q};
  const shapes=new Map();   // 묶어 적은 이름의 꼴 → 적힌 글
  const links=file=>{let t;try{t=fs.readFileSync(file,'utf8')}catch{return[]}const g=grouped(t),found=new Set(),own=path.dirname(file),bases=[own,root,O,O2],doc=/\.(md|html)$/i.test(file);if(!/\.html?$/i.test(file))for(const x of g.shapes)if(!shapes.has(x))shapes.set(x,rel(file));
    for(const [r,p] of alias)if(file.startsWith(r+path.sep))bases.push(path.dirname(p+file.slice(r.length)));
    for(const u of new Set([...tokens(t),...g.paths]))for(const b of bases){const q=target(path.join(b,u).replace(/\/$/,''));
      if(cand.has(q))found.add(q);else if(doc&&u.endsWith('/')&&folder.has(q)&&!wide.has(q))for(const f of folder.get(q))found.add(f)}
    return found};
  const own=/정리목록-\d{4}|삭제대기|지운-작업복사본/,todo=[...all.filter(f=>TEXT.test(f)&&!own.test(f)&&(!cand.has(f)||hold.has(f))),...outside.filter(f=>fs.existsSync(f))];
  const seen=new Set();let texts=0;
  const drain=()=>{while(todo.length){const f=todo.pop();if(seen.has(f))continue;seen.add(f);texts++;
    for(const q of links(f))if(cand.has(q)&&!hold.has(q)){stop(q,'4 연결: '+rel(f));if(TEXT.test(q))todo.push(q)}}};   // 보류된 HTML이 부르는 그림도 이어서 보류
  drain();const used=new Set();
  for(let more=true;more;){more=false;for(const [x,from] of shapes){if(used.has(x))continue;used.add(x);const re=new RegExp('^'+x+'$','u');
    for(const f of list)if(!hold.has(f)&&re.test(path.basename(f))){stop(f,'4 묶음 표기: '+from);if(TEXT.test(f)){todo.push(f);more=true}}}drain()}
  // 5 같은 이름이 코드나 지침에 적혀 있으면 경로가 달라도 사람이 본다
  const rules=all.filter(f=>/^(scripts|app|tests|supabase|public|docs)\//.test(rel(f))&&TEXT.test(f)||/^(AGENTS|CLAUDE|README)\.md$/.test(rel(f))).map(f=>{try{return fs.readFileSync(f,'utf8').replace(/base64,[A-Za-z0-9+/=]*/g,'').normalize('NFC')}catch{return''}}).join('\n');
  for(const f of list)if(!hold.has(f)&&path.basename(f).length>8&&rules.includes(path.basename(f)))stop(f,'5 지침이나 코드에 같은 이름');
  // 정리표의 자리에 없는 하나뿐인 원본은 이름이 바뀌었을 수 있으므로 내용으로 찾는다
  if(only.lost.size)for(const f of list)if(!hold.has(f)&&only.lost.has(createHash('sha256').update(fs.readFileSync(f)).digest('hex')))stop(f,'3 하나뿐인 생성 원본(옮긴 것)');
  const pass=list.filter(f=>!hold.has(f)).sort(),stamp=pass.map(f=>{const s=fs.statSync(f);return rel(f)+'\t'+s.size+'\t'+Math.floor(s.mtimeMs)}).join('\n');
  return {root,total:list.length,texts,pass,hold,bytes:pass.reduce((n,f)=>n+fs.statSync(f).size,0),id:createHash('sha256').update(stamp).digest('hex').slice(0,10)}}

// 문서의 output 링크 중 열리지 않는 것. 옮기기 전후를 비교한다
function dead(root){const out=new Set();for(const f of walk(root).filter(f=>/\.md$/.test(f)&&!path.relative(root,f).startsWith('output'+path.sep)))
  for(const m of fs.readFileSync(f,'utf8').matchAll(/\]\(([^)\n]+)\)/g)){const u=plain(m[1]).split('#')[0].split('?')[0];if(u.includes('output/')&&!/^https?:/.test(u)&&!fs.existsSync(path.resolve(path.dirname(f),u)))out.add(path.relative(root,f)+' → '+u)}return out}

function undo(dir){const m=JSON.parse(fs.readFileSync(path.join(dir,'목록.json'),'utf8'));let n=0;const left=[];
  for(const f of m.files){const from=path.join(dir,'파일',f),to=path.join(m.root,f);if(!fs.existsSync(from))continue;if(fs.existsSync(to)){left.push(f);continue}fs.mkdirSync(path.dirname(to),{recursive:true});fs.renameSync(from,to);n++}return {restored:n,left}}

function move(root,names,id,opt){const r=inspect(root,names,opt);if(r.id!==id)throw Error('검사 뒤 파일이나 연결이 바뀌었습니다. check부터 다시 하세요. 지금 번호 '+r.id);
  if(!r.pass.length)throw Error('옮길 파일이 없습니다');
  const before=dead(r.root),dir=path.join(r.root,'output','삭제대기',new Date().toISOString().slice(0,10)+'-'+id);fs.mkdirSync(path.join(dir,'파일'),{recursive:true});
  fs.writeFileSync(path.join(dir,'목록.json'),JSON.stringify({root:r.root,id,files:r.pass.map(f=>path.relative(r.root,f))},null,1));
  for(const f of r.pass){const to=path.join(dir,'파일',path.relative(r.root,f));fs.mkdirSync(path.dirname(to),{recursive:true});fs.renameSync(f,to)}
  const broken=[...dead(r.root)].filter(x=>!before.has(x));if(broken.length){undo(dir);throw Error('링크가 끊겨 모두 되돌렸습니다: '+broken.slice(0,5).join(', '))}
  return {dir,moved:r.pass.length,bytes:r.bytes}}

module.exports={inspect,move,undo,dead,tokens,grouped};
if(require.main===module){const [,,cmd,arg,id]=process.argv,root=path.join(__dirname,'..'),team=path.join(root,'../kana-team'),outside=[path.join(team,'PROJECTS.md'),path.join(team,'projects/worklog.json'),path.join(team,'projects/worklog-archive.json')];
  const names=()=>fs.readFileSync(arg,'utf8').split('\n').map(s=>s.trim()).filter(Boolean),gb=n=>(n/1e9).toFixed(2)+'GB';
  try{if(cmd==='check'&&arg){const r=inspect(root,names(),{outside}),why={};for(const w of r.hold.values()){const k=w.startsWith('4')?w.startsWith('4 묶음')?'4 묶음 표기가 가리킴':'4 다른 파일이 연결함':w;why[k]=(why[k]||0)+1}
      fs.writeFileSync(arg+'.통과.txt',r.pass.join('\n')+'\n');fs.writeFileSync(arg+'.보류.tsv',[...r.hold].map(([f,w])=>w+'\t'+path.relative(r.root,f)).sort().join('\n')+'\n');
      console.log(`목록 ${r.total}개 · 읽은 글 ${r.texts}개\n통과 ${r.pass.length}개 ${gb(r.bytes)} · 보류 ${r.hold.size}개`);console.log(why);console.log('확인 번호 '+r.id+'\n다음: 통과 그림을 모아 눈으로 보고, 가나 님 승인을 받은 뒤 move')}
    else if(cmd==='move'&&arg&&id){const r=move(root,names(),id,{outside});console.log(`옮김 ${r.moved}개 ${gb(r.bytes)}\n되돌리기: node scripts/clean-output.cjs undo "${path.relative(process.cwd(),r.dir)}"`)}
    else if(cmd==='undo'&&arg)console.log(undo(path.resolve(arg)));
    else{console.log('check 목록.txt | move 목록.txt 확인번호 | undo 폴더');process.exitCode=2}}
  catch(e){console.error('멈춤: '+e.message);process.exitCode=1}}
