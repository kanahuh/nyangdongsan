// 사진으로 만든 아이의 걷기·식빵(로컬 시험용): node scripts/photo-poses/poses.cjs 앉은그림.png look.json 결과폴더
// 무늬 없는 틀(tpl/)에 그 아이의 무늬만 입힌다. 그림은 이 Mac의 codex가 그려 추가 비용이 없다.
// 진행은 결과폴더/progress.json {state,done,total,startedAt,sec}에 적고, 다 되면 rig.js와 그림을 둔다.
const fs=require('fs'),os=require('os'),path=require('path'),{spawn}=require('child_process');
const [,,front,lookFile,out]=process.argv,kit=__dirname,repo=path.join(kit,'../..'),name='사진아이';
process.env.POSE_KIT=kit;process.argv[2]=name;process.argv.length=3;
const again=process.env.POSE_WS,ws=again||fs.mkdtempSync(path.join(os.tmpdir(),'nyang-poses-')),O=path.join(ws,'output'),at=p=>path.join(ws,'scripts',p);
if(!again){fs.mkdirSync(path.join(ws,'scripts'));fs.mkdirSync(O)}fs.mkdirSync(out,{recursive:true});
const draws=process.env.POSE_DRAWS=path.join(ws,'draws');fs.mkdirSync(draws,{recursive:true});   // 그릴 때마다 '그림이름-몇장째' 폴더가 하나 생긴다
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
 loaf:{out:'식빵몸',tpl:'loaf',refs:[f('오른쪽45몸'),f('몸')],text:base(', iris, nose and inner ears',`THIS CAT lying in a loaf, seen in three-quarter view from its right. ${right} Tail: ${L.tail}\nITS RIGHT SIDE: ${L.right_profile}`,' and IMAGE 3 (the same cat in right profile)').replace('approved front portrait','the approved cat in this same view')},
 // 45° 앉기. 무늬는 같은 방향으로 선 그림에서 옮긴다. 앉아도 흰 경계와 꼬리 띠가 같은 부위에 있어야 한다(12-29 t7m)
 seat:{out:'앉기45몸',tpl:'seat',refs:[f('오른쪽45몸'),FR],text:base(', iris, nose and inner ears',`THIS CAT SITTING UPRIGHT, seen in three-quarter view from its right. ${right} Tail: ${L.tail}\nITS RIGHT SIDE: ${L.right_profile}\nNEAR FRONT LEG: ${p.right_front}\nFAR FRONT LEG: ${p.left_front}\nFOLDED NEAR HIND LEG, thigh and paw: ${p.right_hind}\nMARKINGS STAY ON THEIR OWN BODY PART when the body folds. Take every border from IMAGE 2: where colour changes to white on the thigh and flank there, it changes on the same part here, with the same share of white. The tail wraps around the hip on the ground; its rings, white band and tip keep their number, width and order from root to tip exactly as in IMAGE 2. Flank stripes run down the side of the body and curve around the folded thigh.`,' and IMAGE 3 (the same cat sitting, seen from the front)').replace('approved front portrait','the same approved cat standing in this same three-quarter view')},
 // 물 마시기. 얼굴은 45° 앉기의 확정 머리를 그대로 얹고(cat-drink.cjs) 몸의 무늬만 앉은 그림에서 옮긴다. 컵·물·혀는 그리지 않는다
 drink:{out:'물몸',tpl:'drink',refs:[f('앉기45몸'),f('오른쪽45몸')],text:base(', iris, nose and inner ears',`THIS CAT CROUCHING WITH ITS NECK STRETCHED FORWARD, seen in three-quarter view from its right. ${right} Tail: ${L.tail}\nITS RIGHT SIDE: ${L.right_profile}\nNEAR FRONT LEG: ${p.right_front}\nFAR FRONT LEG: ${p.left_front}\nFOLDED NEAR HIND LEG, thigh and paw: ${p.right_hind}\nThe face has exactly the markings, eye colour and nose of IMAGE 2. The mouth stays closed: no tongue, cup, bowl or water.\nMARKINGS STAY ON THEIR OWN BODY PART when the body crouches. Take every border from IMAGE 2: where colour changes to white on the throat, chest, shoulder, thigh and flank there, it changes on the same part here, with the same share of white. Flank stripes run down the side of the rounded back and curve around the folded thigh. The tail lies around the hip on the ground; its rings, white band and tip keep their number, width and order from root to tip exactly as in IMAGE 2.`,' and IMAGE 3 (the same cat standing, for the markings of shoulder and back)').replace('approved front portrait','the same approved cat sitting upright in this same three-quarter view')},
 // 스크래쳐. 머리와 꼬리는 45° 서기의 확정 그림을 옮겨 얹으므로(cat-scratch-page.cjs) 목과 꼬리 밑동의 무늬가 서기와 이어져야 한다
 scratch:{out:'스크래쳐몸',tpl:'scratch',refs:[f('오른쪽45몸'),f('몸')],text:base(', iris, nose and inner ears',`THIS CAT WITH ITS CHEST LOWERED AND BOTH FRONT LEGS REACHING FORWARD, seen in three-quarter view from its right. ${right} Tail: ${L.tail}\nITS RIGHT SIDE: ${L.right_profile}\nNEAR FRONT LEG: ${p.right_front}\nFAR FRONT LEG: ${p.left_front}\nNEAR HIND LEG: ${p.right_hind}\nFAR HIND LEG: ${p.left_hind}\nThe face has exactly the markings, eye colour and nose of IMAGE 2.\nMARKINGS STAY ON THEIR OWN BODY PART when the chest is lowered. Take every border from IMAGE 2: where colour changes to white on the throat, chest, shoulder, belly, thigh and legs there, it changes on the same part here, with the same share of white; every sock ends at the same height on its leg. The colours and stripes of cheek and nape run on into neck and shoulder without a step. The rump around the tail root has the same colour and stripes as in IMAGE 2. NO TAIL: the rump stays one smooth closed curve.`,' and IMAGE 3 (the same cat in right profile, for the markings of back and flank)').replace('approved front portrait','the same approved cat standing in this same three-quarter view')},
 // 웅크려 자기. 고개를 숙인 얼굴까지 틀 한 장에 입힌다. 정면 얼굴을 기울여 얹지 않는다(docs/04_prd.md#pose-curl)
 curl:{out:'잠몸',tpl:'curl',refs:[f('식빵몸'),f('정면눈감음')],text:base(', nose and inner ears',`THIS CAT CURLED UP ASLEEP. ${right} Tail: ${L.tail}\nITS RIGHT SIDE: ${L.right_profile}\nFOLDED NEAR HIND LEG, the big rounded thigh: ${p.right_hind}\nFOREPAWS under the chin: ${p.right_front} ${p.left_front}\nHEAD: it is nodded down and tilted, so the forehead and crown fill the upper half of the face. Turn the face markings of IMAGE 3 into this angle: the same half of the face is dark, and the border on the forehead keeps its shape, height and width between the ears and eyes. Do not paste an upright frontal face. The closed eye lines, nose, mouth and whiskers of IMAGE 1 stay exactly where they are; the eyes stay closed.\nMARKINGS STAY ON THEIR OWN BODY PART when the body curls. Take every border from IMAGE 2: where colour changes to white on the shoulder, flank and thigh there, it changes on the same part here, with the same share of white. Flank stripes follow the round back downward and thigh stripes curve around the thigh. The tail lies on the ground in front of the body; its rings, white band and tip keep their number, width and order from root to tip exactly as in IMAGE 2.`,' and IMAGE 3 (the same cat from the front with closed eyes, for the face)').replace('approved front portrait','the same approved cat lying awake in a loaf, seen from this same side')}};
const clip=async(a,b,o)=>{const {data:d,info}=await sharp(a).ensureAlpha().raw().toBuffer({resolveWithObject:true}),m=await sharp(b).ensureAlpha().resize(info.width,info.height,{fit:'fill'}).raw().toBuffer();let all=0,cut=0,miss=0;for(let i=3;i<d.length;i+=4){if(m[i]>128){all++;if(d[i]<=128)miss++}else if(d[i]>128)cut++;d[i]=Math.min(d[i],m[i])}await sharp(d,{raw:info}).png().toFile(o);return [cut,miss].map(v=>+(v/all*100).toFixed(1))};

const t0=Date.now(),log=(...a)=>console.log(((Date.now()-t0)/1000).toFixed(0)+'초',...a);
const parts=['몸','오른쪽45몸','정면몸','뒤몸','꼬리','정면뒷다리','식빵몸','눈감음','먼다리','오른쪽45눈감음','오른쪽45먼다리','정면눈감음','츄르','앉기45몸','잠몸','물몸','스크래쳐몸'];
const has=k=>k==='츄르'?fs.existsSync(path.join(O,`새아이-${name}-츄르-오른쪽.html`)):fs.existsSync(f(k));
// 지금 배우는 동작. 아직 그림이 남은 첫 동작을 보여 준다
const gone=new Set();   // 비워 두기로 한 동작
const steps=[['식빵 자세를 배우고 있어요',['몸','오른쪽45몸','오른쪽45눈감음','식빵몸'],'loaf'],['옆으로 걷는 연습을 하고 있어요',['몸','먼다리','눈감음'],'walk'],['비스듬히 걷는 연습을 하고 있어요',['오른쪽45몸','오른쪽45먼다리','오른쪽45눈감음'],'walk'],['앞뒤로 걷는 연습을 하고 있어요',['정면몸','뒤몸','꼬리','정면뒷다리','정면눈감음'],'walk'],['츄르 먹는 법을 배우고 있어요',['츄르'],'churu'],['비스듬히 앉는 연습을 하고 있어요',['앉기45몸'],'seat'],['몸을 말고 자는 연습을 하고 있어요',['잠몸'],'curl'],['물 마시는 연습을 하고 있어요',['물몸'],'drink'],['스크래쳐 긁는 연습을 하고 있어요',['스크래쳐몸'],'scratch']];
let loaf=false;   // 식빵 묶음을 먼저 내보냈는지
const learned=[];   // 초원에서 할 수 있게 된 동작. 화면은 이 순서대로 ‘배웠어요’를 알린다
const note=(state,more={})=>{const step=steps.find(([,k,id])=>!gone.has(id)&&k.some(x=>!has(x)))?.[0]||'초원에 나갈 준비를 하고 있어요';const done=state==='ready'?parts.length:parts.filter(has).length,at=path.join(out,'progress.json');fs.writeFileSync(at+'.t',JSON.stringify({state,step,loaf,learned,done,total:parts.length,startedAt:t0,...more}));fs.renameSync(at+'.t',at)};
// 맥이 느려져 멈춘 시간을 남긴다. 12-29 시험에서 그림이 다 나온 뒤 1분쯤 멈췄는데 기록이 없어 원인을 가르지 못했다
const LIMIT=+process.env.POSE_LIMIT||180000;
let beat=t0;const tick=setInterval(()=>{const now=Date.now();if(now-beat>4000)log('작업이 멈춰 있던 시간',((now-beat)/1000).toFixed(0)+'초');beat=now;note('working')},1000);note('working');
// 검사가 끝나지 않으면 끊는다. 틀과 크게 다른 식빵 그림에서 등을 찾는 반복이 끝나지 않아 전체가 멈췄다(12-29). 안에서 그리기까지 하는 것은 한 장에 4분까지 걸려 더 길게 둔다
const cli=(file,...a)=>new Promise((ok,no)=>{const c=spawn(process.execPath,[at(file),name,...a],{cwd:ws,stdio:['ignore','pipe','pipe'],timeout:a[0]===all?600000:LIMIT,killSignal:'SIGKILL'});let s='';c.stdout.on('data',d=>s+=d);c.stderr.on('data',d=>s+=d);c.on('close',(code,sig)=>code||sig?no(Object.assign(Error(file+' '+(sig?'시간 초과 ':'')+s.slice(0,600)),{all:s})):ok(s))});
// 한 장: 그려서 틀로 잘라 내고 잰다. 먼저 한 장만 그리고, 떨어지면 한 장만 더 그린다. 한 그림에 최대 두 장이다(12-29 가나 님). 장수는 cat-make.cjs의 make가 세고 막는다
const drawn=k=>[1,2].filter(n=>fs.existsSync(path.join(draws,k+'-'+n))).length,lost=new Set();   // lost: 두 장 모두 떨어진 그림
const MADE={loaf:['식빵몸.png','식빵눈감음.png','식빵-오른쪽.html'],seat:['앉기45몸.png','앉기45눈감음.png','앉기-오른쪽.html'],curl:['잠몸.png','잠-오른쪽.html'],drink:['물몸.png','물눈감음.png','물마시기-오른쪽.html'],scratch:['스크래쳐-오른쪽.html','스크래쳐-왼쪽.html']};
const drop=k=>{for(const x of MADE[k]||[])fs.rmSync(path.join(O,`새아이-${name}-${x}`),{force:true})};
let eyesOk;const eyes45=new Promise(ok=>eyesOk=ok);   // 식빵·앉기는 45° 감은 눈을 얹는다. 감은 눈을 다시 그리는 중이면 기다린다
async function skin(k){
  const v=V[k];if(fs.existsSync(f(v.out)))return;   // POSE_WS로 이어 갈 때 통과한 그림은 다시 쓴다
  const noEyes=()=>/loaf|seat/.test(k)&&lost.has('오른쪽45눈감음');   // 감은 눈이 끝내 떨어졌으면 몸을 더 그려도 쓸 수 없다
  while(drawn(v.out)<2&&!noEyes()){
    const i=drawn(v.out)+1,raw=path.join(ws,`${k}-${i}`);let bad;try{
      await make(v.text,[t(v.tpl),...v.refs],raw+'-raw.png',v.out);const [cut,miss]=await clip(raw+'-raw.png',t(v.tpl),raw+'.png');bad=[];if(cut>5)bad.push('틀 밖 '+cut+'%');if(miss>3)bad.push('모자람 '+miss+'%');
      if(cut>25||miss>25)throw Error(bad.join(', '));   // 다른 그림이다. 관절과 눈을 찾는 검사로 넘기지 않는다
      const m=k==='side'?await W.measure(raw+'.png'):k==='diag'?await M.measure(raw+'.png'):k==='front'||k==='back'?await T.measure(raw+'.png',v.out):null;
      if(m)bad.push(...m.bad.filter(b=>!/^머리 39\d px|^머리 39\dpx/.test(b)));   // 무료 경로는 틀 크기 그대로 나와 머리가 393~399px이다. 유료 경로는 1536px로 받아 400을 넘긴다
      if(k==='side')bad.push(...await Q.build(raw+'.png'));if(/side|diag|front/.test(k))bad.push(...await Q.same(raw+'.png',FR));
      if(k==='loaf'||k==='seat')await eyes45;
      if(k==='loaf'){const o=JSON.parse(await cli('cat-loaf.cjs','x','--join',raw+'.png'));bad.push(...o.bad)}
      if(k==='seat'){const o=JSON.parse(await cli('cat-sit45.cjs','x','--join',raw+'.png'));bad.push(...o.bad)}
      if(k==='curl'){const o=JSON.parse(await cli('cat-curl.cjs','x','--nod','--join',raw+'.png').catch(e=>{if(!e.all?.startsWith('{'))throw e;return e.all}));bad.push(...o.bad);if(o.식빵과털색비율.some(v=>Math.abs(v-1)>.12))bad.push('식빵과 털색 차이 '+o.식빵과털색비율)}
      if(k==='drink'){const o=JSON.parse(await cli('cat-drink.cjs','x','--join',raw+'.png').catch(e=>{if(!e.all?.startsWith('{'))throw e;return e.all}));log(k,'잰 값',JSON.stringify(o));bad.push(...o.bad)}
      if(k==='scratch'){const F=require('./far-leg.cjs'),leg=f('오른쪽45먼다리'),own={stand:f('오른쪽45몸'),sit:f('앉기45몸')},b=await F.check(raw+'.png',leg,own),off=b.hind.빠짐>5||b.hind.넘침>5;let n=0,c=b;if(off){fs.copyFileSync(raw+'.png',raw+'-leg0.png');n=await F.move(raw+'.png',leg,raw+'-leg.png');fs.renameSync(raw+'-leg.png',raw+'.png');c=await F.check(raw+'.png',leg,own);const s=await F.seam(raw+'-leg0.png',raw+'.png',leg);log(k,'뒷다리 이음새',JSON.stringify(s));if(s.꺾임>F.SEAM)bad.push(`먼 뒷다리에 가로선 ${s.꺾임}`)}let fm=null;if(c.fore.사라짐>F.FORE_MISS&&c.fore.넘침<=2){fm=await F.moveFore(raw+'.png',leg,raw+'-fore.png');fs.renameSync(raw+'-fore.png',raw+'.png');c=await F.check(raw+'.png',leg,own);log(k,'보고할 것','먼 앞다리 무늬를 옮김: 빠짐 '+b.fore.빠짐+'% → '+c.fore.빠짐+'%, 바꾼 픽셀 '+fm.픽셀+'(어깨 위쪽 추정 '+fm.추정+')');}if(c.fore.사라짐>F.FORE_MISS)bad.push('먼 앞다리 무늬 사라짐 '+c.fore.사라짐+'%');log(k,'먼 다리 옮기기 전',JSON.stringify(b),'뒤',JSON.stringify(c),'바꾼 픽셀',n);for(const v of c.알림)log(k,'보고할 것',v);bad.push(...c.bad)}
      if(k==='scratch'){const o=JSON.parse(await cli('cat-scratch.cjs','x','--join',raw+'.png','--mirror').catch(e=>{if(!e.all?.startsWith('{'))throw e;return e.all}));log(k,'잰 값',JSON.stringify(o));bad.push(...o.bad)}
    }catch(e){bad=['오류 '+e.message.slice(0,300)]}
    log(k,i+'장째',bad.length?'탈락: '+bad.join(', '):'통과');
    if(!bad.length){if(!MADE[k]||k==='scratch')fs.copyFileSync(raw+'.png',f(v.out));return}   // 식빵·앉기·잠은 재면서 합친 그림이 그대로 결과다
    drop(k)}
  lost.add(v.out);throw Error(noEyes()?k+': 45° 감은 눈이 없음':k+' 두 장 모두 떨어짐')}
async function rest(file,open,shut){
  for(let i=0;i<2&&!fs.existsSync(f(shut));i++)await cli(file,all).catch(e=>{if(!fs.existsSync(f(shut))&&(i||drawn(shut)>1))throw e});
  if(!fs.existsSync(f(shut)))throw Error(shut+' 두 장 모두 떨어짐');// 이어서 돌릴 때 이미 맞춘 감은 눈을 또 맞추면 돌릴 때마다 색이 조금씩 달라진다(12-29). 맞춘 결과의 지문이 같으면 건너뛴다
  const mark=path.join(ws,'tuned-'+shut),id=()=>require('crypto').createHash('sha1').update(fs.readFileSync(f(shut))).digest('hex');
  if(fs.existsSync(mark)&&fs.readFileSync(mark,'utf8')===id())return;await C.closed(f(open),f(shut));fs.writeFileSync(mark,id())}
// 조각을 합치며 잰다. 감은 눈이나 먼 다리가 원인이면 그 그림만 다시 그린다. 두 장을 다 썼으면 멈춘다
async function fitted(file,args,eye,leg){
  for(;;)try{const s=await cli(file,...args);if(/감은 눈에/.test(s))throw Object.assign(Error(file+' 감은 눈'),{all:s});return s}catch(e){   // cat-turn.cjs는 떨어져도 0으로 끝난다
    const s=e.all||'',[k,again]=/감은 눈|눈 윗선/.test(s)?eye:/먼 (앞|뒷|옆발)/.test(s)?leg:[];if(!k)throw e;
    if(k===leg[0]&&k==='오른쪽45먼다리')eyesOk();if(drawn(k)>1){lost.add(k);throw Error(k+' 두 장 모두 떨어짐: '+(s.match(/"bad":\[[^\]]*\]/)||[''])[0])}
    log(k,'합치기에서 탈락, 다시 그림',(s.match(/"bad":\[[^\]]*\]/)||[''])[0]);fs.rmSync(f(k));await again()}}
// 식빵이 되면 걷기를 기다리지 않고 식빵 묶음(rig-loaf.js)부터 내보낸다(12-28 가나 님). 실패해도 걷기까지 든 묶음은 그대로 만든다
const save=(k,b)=>{const p=path.join(out,k);fs.writeFileSync(p+'.t',b);fs.renameSync(p+'.t',p)};
// 걷기를 뺀 묶음. only가 'loaf'면 식빵만, 아니면 통과한 자세(식빵·츄르·앉기·잠)를 모두 담는다
async function still(only){
  let t=fs.readFileSync(at('cat-meadow.cjs'),'utf8');const cut=only==='loaf'?[["seat=ready('앉기')",'seat=false'],["curl=loaf&&ready('잠')",'curl=false']]:[];
  for(const [a,b] of [['return {...VIEWS,...two?LEFT:{},','return {'],["  if(SIT){const S=require('./cat-sit.cjs')","  if(false){const S=require('./cat-sit.cjs')"],...cut]){if(t.split(a).length!==2)throw Error('걷기를 뺄 자리가 다름: '+a);t=t.replace(a,()=>b)}
  const file=at(`cat-meadow-${only||'still'}.cjs`);fs.writeFileSync(file,t);process.argv.length=2;
  const m=require(file);m.CATS['generated/x']={name,swap:'x'};
  const files=await m.build('generated/x'),{text}=await require('../cat-eye-fold.cjs').add(files['rig/x.js'].toString(),u=>files[u]);
  for(const [k,b] of Object.entries(files))if(only?k.startsWith('rig/x-loaf-'):k.startsWith('rig/')&&k!=='rig/x.js')save(k.startsWith('rig/churu-')?'churu-pack.webp':k.slice(6),b);
  return local(text)}
async function first(){save('rig-loaf.js',await still('loaf'));loaf=true;learned.push('loaf');log('식빵부터 내보냄')}
// 츄르: 식빵 원화를 그대로 쓰고 봉지와 혀만 더한다(docs/04_prd.md#action-18). 사진 아이는 오른쪽 식빵만 있다. 실패해도 걷기까지는 그대로 만든다
async function treat(){
  const p=at('cat-churu.cjs'),t=fs.readFileSync(p,'utf8'),a="['오른쪽','왼쪽'].map(build)";if(t.split(a).length!==2)throw Error('츄르를 한쪽만 만들 자리가 다름');
  fs.writeFileSync(p,t.replace(a,"['오른쪽'].map(build)"));
  await cli('cat-churu.cjs').catch(e=>{fs.rmSync(path.join(O,`새아이-${name}-츄르-오른쪽.html`),{force:true});throw e});log('츄르 통과')}
// 45° 앉기: 틀에 무늬를 입히고 45° 머리를 그대로 얹는다. 선 그림과 나란히 놓은 확대 그림(marks-seat.png)을 남겨 흰 경계와 꼬리 띠를 눈으로 대조한다. 실패해도 나머지 동작은 그대로 만든다
async function sitting(){
  const p=at('cat-sit45.cjs'),t=fs.readFileSync(p,'utf8'),a='  const save=(d,k)=>sharp(d,';if(t.split(a).length!==2)throw Error('수염 끝을 다듬을 자리가 다름');
  fs.writeFileSync(p,t.replace(a,()=>`  for(const d of [out,closed])require(${JSON.stringify(path.join(kit,'clean.cjs'))}).whisker(d,W,H);\n`+a));
  await skin('seat');
  const cell=async k=>({input:await sharp(f(k)).flatten({background:'#cfdccb'}).png().toBuffer(),top:0,left:k==='앉기45몸'?1032:0});
  save('marks-seat.png',await sharp({create:{width:2056,height:1536,channels:3,background:'#fff'}}).composite([await cell('오른쪽45몸'),await cell('앉기45몸')]).png().toBuffer());log('앉기 통과')}
// 숨숨집: 잠 그림을 그대로 집 안에 놓고 자리만 잰다(docs/04_prd.md#action-25-26). 새로 그리지 않는다. 얼굴이 입구에 가깝거나 엉덩이가 입구 안에서 끊기면 화면이 나오지 않고, 그 아이는 집에 들어가지 않는다
async function nest(){
  const p=at('cat-nest.cjs'),t=fs.readFileSync(p,'utf8'),a="for(const side of ['오른쪽','왼쪽'])",page=path.join(O,`새아이-${name}-숨숨집-오른쪽.html`);if(t.split(a).length!==2)throw Error('한쪽만 만들 자리가 다름');
  fs.writeFileSync(p,t.replace(a,"for(const side of ['오른쪽'])"));fs.rmSync(page,{force:true});const s=(await cli('cat-nest.cjs')).trim();if(!fs.existsSync(page))throw Error(s);log('숨숨집 통과',s)}
// 쓰다듬기 미소: 입꼬리 자리를 cat-pet.cjs의 표에 넣는다. 정면 입을 못 재면 정면만, 다른 자세에서 어긋나면 그 자세만 미소를 비우고 눈만 감는다
async function smile(){
  const S=require('./lips.cjs'),r=await S.front(FR).catch(e=>({bad:['오류 '+e.message]})),mine={...S.FIXED,...r.bad.length?{}:{정면:r.lips}};log('입꼬리',JSON.stringify(r));
  for(const [file,a,b] of [['cat-pet.cjs','const LIPS={',`const LIPS={\n  ${name}:${JSON.stringify(mine)},`],['cat-meadow.cjs','const K=lipsOf(name,view);',"let K=null;try{K=lipsOf(name,view)}catch(e){console.log('미소를 비움:',view,e.message.slice(0,200))}"]]){
    const t=fs.readFileSync(at(file),'utf8');if(t.split(a).length!==2)throw Error(file+' 미소를 넣을 자리가 다름');fs.writeFileSync(at(file),t.replace(a,()=>b))}}
// 잠: 식빵과 감은 정면 얼굴이 있어야 그린다. 식빵·감은 정면과 같은 배율로 나란히 놓은 확대 그림(marks-curl.png)을 남겨 이마 무늬와 꼬리 띠를 눈으로 대조한다. 실패해도 나머지 동작은 그대로 만든다
async function asleep(){
  await skin('curl');await nest().catch(e=>log('숨숨집 비워 둠:',e.message.slice(0,300)));
  const q=4.06/4.5,cell=async(k,s,left)=>{const m=await sharp(f(k)).metadata();return {input:await sharp(f(k)).resize(Math.round(m.width*s)).flatten({background:'#cfdccb'}).png().toBuffer(),top:0,left}};
  save('marks-curl.png',await sharp({create:{width:3866,height:1386,channels:3,background:'#cfdccb'}}).composite([await cell('식빵몸',1,0),await cell('잠몸',q,1544),await cell('정면눈감음',q,2938)]).png().toBuffer());log('잠 통과')}
// 물: 앉기가 있어야 그린다. 입 자리는 모든 사진 아이가 같은 머리 틀을 쓰므로 틀에서 잰 값이다. 선 그림·앉은 그림과 같은 배율로 나란히 놓은 marks-drink.png를 남긴다
async function drinking(){
  const p=at('cat-drink.cjs');let t=fs.readFileSync(p,'utf8');for(const [a,b] of [['const COATS=JSON.parse(`{',`const COATS=JSON.parse(\`{"${name}":"photo",`],['MOUTH=({',`MOUTH=({${name}:[928,505],`],[":['오른쪽','왼쪽'],bad=[]",":['오른쪽'],bad=[]"]]){if(t.split(a).length!==2)throw Error('물을 사진 아이에 맞출 자리가 다름: '+a);t=t.replace(a,()=>b)}fs.writeFileSync(p,t);
  await skin('drink');
  const cell=async(k,left,top)=>({input:await sharp(f(k)).flatten({background:'#cfdccb'}).png().toBuffer(),top,left});
  save('marks-drink.png',await sharp({create:{width:2570,height:1536,channels:3,background:'#cfdccb'}}).composite([await cell('앉기45몸',0,0),await cell('물몸',1034,476)]).png().toBuffer());log('물 통과')}
// 스크래쳐: 45° 화면(cat-diag.cjs --build)이 있어야 한다. 왼쪽은 뒤집어 쓴다. 틀이 같아 턱 밑 목털 정리(THROAT)를 모든 사진 아이에게 켠다. 선 그림과 같은 배율로 나란히 놓은 marks-scratch.png를 남긴다
async function scratching(){
  const p=at('cat-scratch-page.cjs'),t=fs.readFileSync(p,'utf8'),a="const THROAT=new Set([";if(t.split(a).length!==2)throw Error('턱 밑을 정리할 자리가 다름');fs.writeFileSync(p,t.replace(a,()=>a+`'${name}',`));
  if(!fs.existsSync(path.join(O,'네아이-곤지-오른쪽45앉기.html')))fs.symlinkSync(path.join(repo,'output/네아이-곤지-오른쪽45앉기.html'),path.join(O,'네아이-곤지-오른쪽45앉기.html'));
  await skin('scratch');
  const cell=async(k,left,top)=>({input:await sharp(f(k)).flatten({background:'#cfdccb'}).png().toBuffer(),top,left});
  save('marks-scratch.png',await sharp({create:{width:2570,height:1536,channels:3,background:'#cfdccb'}}).composite([await cell('오른쪽45몸',0,0),await cell('스크래쳐몸',1034,480)]).png().toBuffer());log('스크래쳐 통과')}
// 묶음 안의 그림 주소를 이 폴더의 이름으로 바꾼다
const local=t=>t.replaceAll('"url":"rig/x-','"url":"').replaceAll("url:'rig/x-","url:'").replace(/url:'rig\/churu-[0-9a-f]+\.webp'/g,"url:'churu-pack.webp'");
// 한 아이에 몇 장을 그렸는지와 그림·동작별 통과를 한 줄로 남긴다(통과율 계산용)
const did={};
function tally(){const n={};for(const d of fs.readdirSync(draws)){const k=d.normalize('NFC').replace(/-\d$/,'');n[k]=(n[k]||0)+1}
  log('집계',JSON.stringify({장수:Object.values(n).reduce((a,b)=>a+b,0),그림:Object.fromEntries(Object.entries(n).map(([k,c])=>{const ok=!lost.has(k)&&has(k);return [k,{장:c,탈락:c-ok,통과:ok}]})),동작:did}))}
// 동작 하나가 안 되면 그 동작만 비우고 나머지는 이어 간다
const learn=(id,job)=>job.then(()=>{did[id]=true},e=>{did[id]=false;gone.add(id);log(id,'비워 둠:',e.message.slice(0,300))});
const every=async a=>{const r=await Promise.allSettled(a),x=r.find(q=>q.status==='rejected');if(x)throw x.reason};
(async()=>{try{
  // 식빵까지 가는 그림(옆 → 45° → 식빵)을 먼저 그리고, 앞뒤 그림은 45°가 된 뒤에 시작한다. 이 둘은 다른 그림의 바탕이라 없으면 이어 갈 수 없다
  await seat(front,FR);await smile().catch(e=>log('미소 비워 둠:',e.message));const legs45=skin('legs45');legs45.catch(()=>{});await skin('side');const legs=skin('legs');legs.catch(()=>{});await skin('diag');
  const shut45=()=>rest('cat-diag.cjs','오른쪽45몸','오른쪽45눈감음'),shut=()=>rest('cat-make.cjs','몸','눈감음');
  const lids=legs45.catch(()=>{}).then(shut45);lids.catch(()=>{});
  const side=legs.then(shut).then(()=>fitted('cat-walk.cjs',[],['눈감음',shut],['먼다리',()=>skin('legs')])).catch(e=>{if(!/"bad":\["머리 39\dpx < 400px"\]/.test(e.all||''))throw e});
  const slant=lids.then(()=>legs45).then(()=>fitted('cat-diag.cjs',['x','--build'],['오른쪽45눈감음',shut45],['오른쪽45먼다리',()=>skin('legs45')]));slant.then(eyesOk,eyesOk);
  const [ahead,...others]=['front','back','tail','hind'].map(k=>skin(k));for(const q of others)q.catch(()=>{});
  // 감은 정면은 잠의 바탕이기도 해서, 뒤나 뒷다리가 비어도 만든다. 꼬리가 비면 cat-turn.cjs가 옆모습 꼬리를 옮겨 쓴다
  const shutF=()=>rest('cat-turn.cjs','정면몸','정면눈감음'),face=ahead.then(()=>Promise.allSettled(others)).then(shutF);
  const turn=face.then(()=>Promise.all([others[0],others[2]])).then(()=>fitted('cat-turn.cjs',['x','--build'],['정면눈감음',shutF],[]));
  const lay=lids.then(()=>skin('loaf')),shown=lay.then(()=>first().catch(e=>log('식빵 먼저 내보내기 실패',e.message)));
  const sat=lids.then(sitting);
  await Promise.all([learn('walk',every([side,slant,turn])),learn('loaf',lay),learn('churu',shown.then(treat)),learn('seat',sat),learn('drink',sat.then(drinking)),learn('scratch',Promise.all([slant,sat]).then(scratching)),learn('curl',Promise.all([lay,face,turn.catch(()=>{})]).then(()=>{if(!has('정면눈감음')||lost.has('정면눈감음'))throw Error('감은 정면이 없음')}).then(asleep))]);
  tally();const known=()=>['loaf','walk','churu','seat','curl','drink','scratch'].filter(k=>did[k]);
  // 걷기만 비었으면 통과한 자세만 담아 내보낸다. 화면은 ready인데 learned에 walk가 없는 것으로 안다(12-29 t7h와 맞춘 형식)
  if(!did.walk){
    if(!did.loaf&&!did.seat)throw Error('초원에서 쓸 수 있는 자세가 없음');
    save('rig.js',await still());learned.splice(0,9,...known());clearInterval(tick);note('ready',{sec:Math.round((Date.now()-t0)/1000)});log('걷기 없이 완성',learned.join(','));if(!again)fs.rmSync(ws,{recursive:true,force:true});process.exit(0)}
  process.argv.length=2;const m=require(at('cat-meadow.cjs'));m.CATS['generated/x']={name,swap:'x'};
  const files=await m.build('generated/x');for(const [k,b] of Object.entries(files))if(k.startsWith('rig/')&&k!=='rig/x.js')save(k.startsWith('rig/churu-')?'churu-pack.webp':k.slice(6),b);
  // 쓰다듬을 때 선이 잔상처럼 남지 않게 눈 자리와 감은 선을 그림에서 재어 묶음에 넣는다(12-28 가나 님)
  const folded=await require('../cat-eye-fold.cjs').add(files['rig/x.js'].toString(),u=>files[u]);log('눈 자리',JSON.stringify(folded.report));
  // 땅콩 치고 쫓기: 새 그림 없이 스크래쳐와 45° 걷기를 잇는다(12-29 t7m). 스크래쳐가 비었거나 앞발 자리를 못 찾으면 땅콩만 빼고 묶음은 그대로 내보낸다
  let rig=local(folded.text);if(did.scratch)try{rig=require(at('cat-meadow-rignut.cjs')).rig(rig);log('땅콩 넣음')}catch(e){log('땅콩 비워 둠:',e.message.slice(0,300))}else log('땅콩 비워 둠: 스크래쳐가 없음');
  save('rig.js',rig);learned.splice(0,9,...known());
  clearInterval(tick);note('ready',{sec:Math.round((Date.now()-t0)/1000)});log('완성');if(!again)fs.rmSync(ws,{recursive:true,force:true});process.exit(0);
}catch(e){clearInterval(tick);if(!Object.keys(did).length)tally();note('failed');log('멈춤',e.message,ws);process.exit(1)}})();
