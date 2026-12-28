// 사진으로 만든 아이의 걷기·식빵(로컬 시험용): node scripts/photo-poses/poses.cjs 앉은그림.png look.json 결과폴더
// 무늬 없는 틀(tpl/)에 그 아이의 무늬만 입힌다. 그림은 이 Mac의 codex가 그려 추가 비용이 없다.
// 진행은 결과폴더/progress.json {state,done,total,startedAt,sec}에 적고, 다 되면 rig.js와 그림을 둔다.
const fs=require('fs'),os=require('os'),path=require('path'),{spawn}=require('child_process');
const [,,front,lookFile,out]=process.argv,kit=__dirname,repo=path.join(kit,'../..'),name='사진아이';
process.env.POSE_KIT=kit;process.argv[2]=name;process.argv.length=3;
const again=process.env.POSE_WS,ws=again||fs.mkdtempSync(path.join(os.tmpdir(),'nyang-poses-')),O=path.join(ws,'output'),at=p=>path.join(ws,'scripts',p);
if(!again){fs.mkdirSync(path.join(ws,'scripts'));fs.mkdirSync(O)}fs.mkdirSync(out,{recursive:true});
for(const f of fs.readdirSync(path.join(repo,'scripts'),{withFileTypes:true}))if(f.isFile())fs.copyFileSync(path.join(repo,'scripts',f.name),at(f.name));
for(const f of fs.readdirSync(kit))if(/^cat-.*\.cjs$/.test(f))fs.copyFileSync(path.join(kit,f),at(f));
if(!again)for(const l of ['docs','node_modules','public'])fs.symlinkSync(path.join(repo,l),path.join(ws,l));
if(!again)for(const l of ['12-17-검수','초원멈춤-수정제안.cjs','로딩단축-patch.cjs'])fs.symlinkSync(path.join(repo,'output',l),path.join(O,l));
fs.copyFileSync(path.join(kit,'tpl/paw45.png'),path.join(O,'새아이-45발-참고.png'));
const sharp=require('sharp'),Q=require(at('cat-photo.cjs')),W=require(at('cat-walk.cjs')),M=require(at('cat-diag.cjs')),T=require(at('cat-turn.cjs')),{make,HEAD}=require(at('cat-make.cjs')),C=require('./clean.cjs');
const L=JSON.parse(fs.readFileSync(lookFile)).look,f=k=>path.join(O,`새아이-${name}-${k}.png`),t=k=>path.join(kit,'tpl',k+'.png'),FR=f('정면앉기');
const seat=require('./seat.cjs');
// 옆·45°에는 오른쪽 두 다리만 있다. 왼쪽 다리 이야기를 빼야 없는 다리를 덧그리지 않는다
const right=L.coat.split(/(?<=\.)\s+/).filter(x=>!/left (upper |lower )?(fore|hind|front)/i.test(x)).join(' '),p=L.paws;
const all=`${right} Tail: ${L.tail} ${L.right_profile} LEGS: ${Object.values(p).join(' ')}`;
const base=(what,only,more='')=>`${HEAD}EDIT IMAGE 1: recolour it. IMAGE 1 is a finished blank character layer without markings and fixes the whole drawing: keep exactly its canvas, transparent background, silhouette, pose, size and position of every part and its soft painted fur. Do not redraw, move, enlarge or re-crop anything.
Change ONLY colours: coat pattern${what}, so that it becomes the cat of IMAGE 2 (approved front portrait)${more}. Paint markings into the existing fur with soft furry borders, the same strokes and light. Every area gets its own coat colour from the description; no blank beige-grey may remain. Tail and other parts that are absent in IMAGE 1 stay absent.
${only}
Everything outside the silhouette of IMAGE 1 stays fully transparent. Never add a leg, a dark edge, a shadow, text, ground or background.`;
const V={
 side:{out:'몸',tpl:'side',refs:[FR],text:base(', iris, nose and inner ears',`THIS CAT, seen in exact right profile. ${right} Tail: ${L.tail}\nITS RIGHT SIDE, the only side we see: ${L.right_profile}\nNEAR FRONT LEG, outer surface from shoulder to toes: ${p.right_front}\nNEAR HIND LEG: ${p.right_hind}\nEXACTLY TWO LEGS exist, one front and one hind.`)},
 diag:{out:'오른쪽45몸',tpl:'diag',refs:[FR,f('몸')],text:base(', iris, nose and inner ears',`THIS CAT, seen in three-quarter view from its right. ${right} Tail: ${L.tail}\nITS RIGHT SIDE: ${L.right_profile}\nNEAR FRONT LEG: ${p.right_front}\nNEAR HIND LEG: ${p.right_hind}\nEXACTLY TWO LEGS exist, one front and one hind.`,' and IMAGE 3 (the same cat in right profile, for the borders on this side)')},
 front:{out:'정면몸',tpl:'front',refs:[FR],text:base(', iris, nose and inner ears',`THIS CAT, standing and seen exactly from the front; the face is IDENTICAL to IMAGE 2, including which half of the face is dark. ${L.coat}\nRIGHT FRONT LEG (left in the picture): ${p.right_front}\nLEFT FRONT LEG (right in the picture): ${p.left_front}\nONLY the two front legs exist.`)},
 back:{out:'뒤몸',tpl:'back',refs:[FR,f('몸')],text:base('',`THIS CAT, standing and seen exactly from behind: backs of the ears, back of the head, back, rump and two hind legs. No face. From behind, the cat's LEFT side is at the left of the picture. ${L.coat}\nLEFT HIND LEG (left in the picture): ${p.left_hind}\nRIGHT HIND LEG (right in the picture): ${p.right_hind}`,' and IMAGE 3 (the same cat in right profile, for the markings of back and rump)')},
 tail:{out:'꼬리',tpl:'tail',refs:[f('몸')],text:base('',`Only the raised tail. ${L.tail} The root is the lower end and has the coat colour of the rump.`).replace('IMAGE 2 (approved front portrait)','IMAGE 2 (the same cat in profile; copy its tail)')},
 hind:{out:'정면뒷다리',tpl:'hind',refs:[FR,f('몸')],text:base('',`Only flanks, lower belly and the two hind legs, seen from the front, a little deeper in shade.\nRIGHT HIND (left in the picture): ${p.right_hind}\nLEFT HIND (right in the picture): ${p.left_hind}`,' and IMAGE 3 (the same cat in right profile)')},
 // 먼 쪽 두 다리는 그 아이의 왼쪽 다리다. 첫 모습만 보고 그릴 수 있어 옆모습과 함께 시작한다
 ...Object.fromEntries([['legs','먼다리','exact right profile'],['legs45','오른쪽45먼다리','three-quarter view']].map(([k,o,view])=>[k,{out:o,tpl:k,refs:[FR],text:base('',`Only two separate legs in ${view}, seen from their INNER side, a little deeper in shade: at the left the LEFT HIND leg with thigh, at the right the LEFT FRONT leg. The rounded tops are hidden behind the body later.\nLEFT HIND LEG: ${p.left_hind}\nLEFT FRONT LEG: ${p.left_front}`)}])),
 loaf:{out:'식빵',tpl:'loaf',refs:[f('오른쪽45몸'),f('몸')],text:base(', iris, nose and inner ears',`THIS CAT lying in a loaf, seen in three-quarter view from its right. ${right} Tail: ${L.tail}\nITS RIGHT SIDE: ${L.right_profile}`,' and IMAGE 3 (the same cat in right profile)').replace('approved front portrait','the approved cat in this same view')},
 // 45° 앉기. 무늬는 같은 방향으로 선 그림에서 옮긴다. 앉아도 흰 경계와 꼬리 띠가 같은 부위에 있어야 한다(12-29 t7m)
 seat:{out:'앉기45몸',tpl:'seat',refs:[f('오른쪽45몸'),FR],text:base(', iris, nose and inner ears',`THIS CAT SITTING UPRIGHT, seen in three-quarter view from its right. ${right} Tail: ${L.tail}\nITS RIGHT SIDE: ${L.right_profile}\nNEAR FRONT LEG: ${p.right_front}\nFAR FRONT LEG: ${p.left_front}\nFOLDED NEAR HIND LEG, thigh and paw: ${p.right_hind}\nMARKINGS STAY ON THEIR OWN BODY PART when the body folds. Take every border from IMAGE 2: where colour changes to white on the thigh and flank there, it changes on the same part here, with the same share of white. The tail wraps around the hip on the ground; its rings, white band and tip keep their number, width and order from root to tip exactly as in IMAGE 2. Flank stripes run down the side of the body and curve around the folded thigh.`,' and IMAGE 3 (the same cat sitting, seen from the front)').replace('approved front portrait','the same approved cat standing in this same three-quarter view')}};
const clip=async(a,b,o)=>{const {data:d,info}=await sharp(a).ensureAlpha().raw().toBuffer({resolveWithObject:true}),m=await sharp(b).ensureAlpha().resize(info.width,info.height,{fit:'fill'}).raw().toBuffer();let all=0,cut=0,miss=0;for(let i=3;i<d.length;i+=4){if(m[i]>128){all++;if(d[i]<=128)miss++}else if(d[i]>128)cut++;d[i]=Math.min(d[i],m[i])}await sharp(d,{raw:info}).png().toFile(o);return [cut,miss].map(v=>+(v/all*100).toFixed(1))};

const t0=Date.now(),log=(...a)=>console.log(((Date.now()-t0)/1000).toFixed(0)+'초',...a);
const parts=['몸','오른쪽45몸','정면몸','뒤몸','꼬리','정면뒷다리','식빵몸','눈감음','먼다리','오른쪽45눈감음','오른쪽45먼다리','정면눈감음','츄르','앉기45몸'];
const has=k=>k==='츄르'?fs.existsSync(path.join(O,`새아이-${name}-츄르-오른쪽.html`)):fs.existsSync(f(k));
// 지금 배우는 동작. 아직 그림이 남은 첫 동작을 보여 준다
const steps=[['식빵 자세를 배우고 있어요',['몸','오른쪽45몸','오른쪽45눈감음','식빵몸']],['옆으로 걷는 연습을 하고 있어요',['몸','먼다리','눈감음']],['비스듬히 걷는 연습을 하고 있어요',['오른쪽45몸','오른쪽45먼다리','오른쪽45눈감음']],['앞뒤로 걷는 연습을 하고 있어요',['정면몸','뒤몸','꼬리','정면뒷다리','정면눈감음']],['츄르 먹는 법을 배우고 있어요',['츄르']],['비스듬히 앉는 연습을 하고 있어요',['앉기45몸']]];
let loaf=false;   // 식빵 묶음을 먼저 내보냈는지
const learned=[];   // 초원에서 할 수 있게 된 동작. 화면은 이 순서대로 ‘배웠어요’를 알린다
const note=(state,more={})=>{const step=steps.find(([,k])=>k.some(x=>!has(x)))?.[0]||'초원에 나갈 준비를 하고 있어요';const done=state==='ready'?parts.length:parts.filter(has).length,at=path.join(out,'progress.json');fs.writeFileSync(at+'.t',JSON.stringify({state,step,loaf,learned,done,total:parts.length,startedAt:t0,...more}));fs.renameSync(at+'.t',at)};
const tick=setInterval(()=>note('working'),1000);note('working');
const cli=(file,...a)=>new Promise((ok,no)=>{const c=spawn(process.execPath,[at(file),name,...a],{cwd:ws,stdio:['ignore','pipe','pipe']});let s='';c.stdout.on('data',d=>s+=d);c.stderr.on('data',d=>s+=d);c.on('close',code=>code?no(Object.assign(Error(file+' '+s.slice(0,600)),{all:s})):ok(s))});
// 한 장: 그려서 틀로 잘라 내고 잰다. 탈락하면 다시 그린다(두 장씩, 두 번까지)
async function skin(k){
  const v=V[k];if(fs.existsSync(f(v.out)))return;   // POSE_WS로 이어 갈 때 통과한 그림은 다시 쓴다
  for(let round=0;round<2;round++){
    const r=await Promise.all((!round&&/^(tail|hind|legs|legs45)$/.test(k)?[1]:[1,2]).map(async i=>{const raw=path.join(ws,`${k}-${round}-${i}`);try{
      await make(v.text,[t(v.tpl),...v.refs],raw+'-raw.png');const [cut,miss]=await clip(raw+'-raw.png',t(v.tpl),raw+'.png'),bad=[];if(cut>5)bad.push('틀 밖 '+cut+'%');if(miss>3)bad.push('모자람 '+miss+'%');
      const m=k==='side'?await W.measure(raw+'.png'):k==='diag'?await M.measure(raw+'.png'):k==='front'||k==='back'?await T.measure(raw+'.png',v.out):null;
      if(m)bad.push(...m.bad.filter(b=>!/^머리 39\d px|^머리 39\dpx/.test(b)));   // 무료 경로는 틀 크기 그대로 나와 머리가 393~399px이다. 유료 경로는 1536px로 받아 400을 넘긴다
      if(k==='side')bad.push(...await Q.build(raw+'.png'));if(/side|diag|front/.test(k))bad.push(...await Q.same(raw+'.png',FR));
      if(k==='loaf'){const o=JSON.parse(await cli('cat-loaf.cjs','x','--join',raw+'.png'));bad.push(...o.bad)}
      if(k==='seat'){const o=JSON.parse(await cli('cat-sit45.cjs','x','--join',raw+'.png'));bad.push(...o.bad)}
      log(k,i,bad.join(', ')||'통과');return {raw,cut,bad}}catch(e){log(k,i,'오류',e.message.slice(0,300));return {bad:[1]}}}));
    const ok=r.filter(x=>!x.bad.length).sort((a,b)=>a.cut-b.cut)[0];if(ok){if(k==='loaf'||k==='seat')await cli(k==='loaf'?'cat-loaf.cjs':'cat-sit45.cjs','x','--join',ok.raw+'.png');else fs.copyFileSync(ok.raw+'.png',f(v.out));return}}
  throw Error(k+' 통과본 없음')}
async function rest(file,open,shut){
  await cli(file,all).catch(e=>{if(!fs.existsSync(f(shut)))throw e});await C.closed(f(open),f(shut))}
// 식빵이 되면 걷기를 기다리지 않고 식빵 묶음(rig-loaf.js)부터 내보낸다(12-28 가나 님). 실패해도 걷기까지 든 묶음은 그대로 만든다
const save=(k,b)=>{const p=path.join(out,k);fs.writeFileSync(p+'.t',b);fs.renameSync(p+'.t',p)};
async function first(){
  let t=fs.readFileSync(at('cat-meadow.cjs'),'utf8');
  for(const [a,b] of [['return {...VIEWS,...two?LEFT:{},','return {'],["  if(SIT){const S=require('./cat-sit.cjs')","  if(false){const S=require('./cat-sit.cjs')"],["seat=ready('앉기')",'seat=false']]){if(t.split(a).length!==2)throw Error('식빵만 묶을 자리가 다름: '+a);t=t.replace(a,()=>b)}
  fs.writeFileSync(at('cat-meadow-loaf.cjs'),t);process.argv.length=2;
  const m=require(at('cat-meadow-loaf.cjs'));m.CATS['generated/x']={name,swap:'x'};
  const files=await m.build('generated/x'),{text}=await require('../cat-eye-fold.cjs').add(files['rig/x.js'].toString(),u=>files[u]);
  for(const [k,b] of Object.entries(files))if(k.startsWith('rig/x-loaf-'))save(k.slice(6),b);
  save('rig-loaf.js',text.replaceAll('"url":"rig/x-','"url":"'));loaf=true;learned.push('loaf');log('식빵부터 내보냄')}
// 츄르: 식빵 원화를 그대로 쓰고 봉지와 혀만 더한다(docs/04_prd.md#action-18). 사진 아이는 오른쪽 식빵만 있다. 실패해도 걷기까지는 그대로 만든다
async function treat(){
  const p=at('cat-churu.cjs'),t=fs.readFileSync(p,'utf8'),a="['오른쪽','왼쪽'].map(build)";if(t.split(a).length!==2)throw Error('츄르를 한쪽만 만들 자리가 다름');
  fs.writeFileSync(p,t.replace(a,"['오른쪽'].map(build)"));
  await cli('cat-churu.cjs').catch(e=>{fs.rmSync(path.join(O,`새아이-${name}-츄르-오른쪽.html`),{force:true});throw e});log('츄르 통과')}
// 45° 앉기: 틀에 무늬를 입히고 45° 머리를 그대로 얹는다. 선 그림과 나란히 놓은 확대 그림(marks-seat.png)을 남겨 흰 경계와 꼬리 띠를 눈으로 대조한다. 실패해도 나머지 동작은 그대로 만든다
async function sitting(){
  const p=at('cat-sit45.cjs'),t=fs.readFileSync(p,'utf8'),a='  const save=(d,k)=>sharp(d,';if(t.split(a).length!==2)throw Error('수염 끝을 다듬을 자리가 다름');
  fs.writeFileSync(p,t.replace(a,()=>`  for(const d of [out,closed])require(${JSON.stringify(path.join(kit,'clean.cjs'))}).whisker(d,W,H);\n`+a));
  try{await skin('seat')}catch(e){for(const k of ['앉기45몸.png','앉기45눈감음.png','앉기-오른쪽.html'])fs.rmSync(path.join(O,`새아이-${name}-${k}`),{force:true});throw e}
  const cell=async k=>({input:await sharp(f(k)).flatten({background:'#cfdccb'}).png().toBuffer(),top:0,left:k==='앉기45몸'?1032:0});
  save('marks-seat.png',await sharp({create:{width:2056,height:1536,channels:3,background:'#fff'}}).composite([await cell('오른쪽45몸'),await cell('앉기45몸')]).png().toBuffer());log('앉기 통과')}
// 묶음 안의 그림 주소를 이 폴더의 이름으로 바꾼다
const local=t=>t.replaceAll('"url":"rig/x-','"url":"').replaceAll("url:'rig/x-","url:'").replace(/url:'rig\/churu-[0-9a-f]+\.webp'/g,"url:'churu-pack.webp'");
(async()=>{try{
  // 식빵까지 가는 그림(옆 → 45° → 식빵)을 먼저 그리고, 앞뒤 그림은 45°가 된 뒤에 시작한다
  await seat(front,FR);const legs45=skin('legs45');legs45.catch(()=>{});await skin('side');const legs=skin('legs'),diag=skin('diag');legs.catch(()=>{});diag.catch(()=>{});
  await Promise.all([
    legs.then(()=>rest('cat-make.cjs','몸','눈감음')).then(()=>cli('cat-walk.cjs').catch(e=>{if(!/"bad":\["머리 39\dpx < 400px"\]/.test(e.all||''))throw e})),
    Promise.all([diag,legs45]).then(()=>rest('cat-diag.cjs','오른쪽45몸','오른쪽45눈감음')).then(()=>Promise.all([cli('cat-diag.cjs','x','--build').catch(async e=>{if(!/먼 [앞뒷]/.test(e.message))throw e;log('먼 다리를 다시 그림');fs.rmSync(f('오른쪽45먼다리'));await skin('legs45');await cli('cat-diag.cjs','x','--build')}),skin('loaf').then(async()=>{await first().catch(e=>log('식빵 먼저 내보내기 실패',e.message));await treat().catch(e=>log('츄르 실패',e.message))}),sitting().catch(e=>log('앉기 실패',e.message))])),
    diag.then(()=>Promise.all(['front','back','tail','hind'].map(skin))).then(()=>cli('cat-turn.cjs',all)).then(()=>C.closed(f('정면몸'),f('정면눈감음'))).then(()=>cli('cat-turn.cjs','x','--build'))]);
  process.argv.length=2;const m=require(at('cat-meadow.cjs'));m.CATS['generated/x']={name,swap:'x'};
  const files=await m.build('generated/x');for(const [k,b] of Object.entries(files))if(k.startsWith('rig/')&&k!=='rig/x.js')save(k.startsWith('rig/churu-')?'churu-pack.webp':k.slice(6),b);
  // 쓰다듬을 때 선이 잔상처럼 남지 않게 눈 자리와 감은 선을 그림에서 재어 묶음에 넣는다(12-28 가나 님)
  const folded=await require('../cat-eye-fold.cjs').add(files['rig/x.js'].toString(),u=>files[u]);log('눈 자리',JSON.stringify(folded.report));
  save('rig.js',local(folded.text));learned.splice(0,9,'loaf','walk',...(has('츄르')?['churu']:[]),...(has('앉기45몸')?['seat']:[]));
  clearInterval(tick);note('ready',{sec:Math.round((Date.now()-t0)/1000)});log('완성');fs.rmSync(ws,{recursive:true,force:true});process.exit(0);
}catch(e){clearInterval(tick);note('failed');log('멈춤',e.message,ws);process.exit(1)}})();
