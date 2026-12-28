// 12-28 가나 님 지적(t7h): ① 네 아이가 걸을 때 옛 그림이 먼저 나왔다가 확정 그림으로 바뀐다 ② 카드에 앞 아이 사진이 잠깐 남는다 ③ 네 아이의 카드·찾기 사진을 확정된 얼굴로(가나 님 확정)
// ①: 갈 방향의 그림이 준비될 때까지 출발하지 않고 지금 자세로 기다린다. 당장 필요한 그림을 미리 여는 그림보다 먼저 연다. 옛 걷기 그림은 새 그림을 끝내 못 열었을 때만 쓴다
// ②: 카드는 지금 고른 아이의 사진이 다 읽힌 뒤에만 사진을 보인다. 그 전에는 같은 높이의 빈 자리를 둔다
// cat-meadow.cjs의 patch와 같은 꼴: patch(file,text). hold와 방석·타워 patch 위에 맨 나중에 얹는다. 그림은 image(k)로 준다
const fs=require('fs'),path=require('path');
const edits={
'meadow/gon-code.js':[
 ["let stage=null,turn=Promise.resolve();",
`let stage=null;
// 여는 줄. 한 번에 하나씩 열되 급한 것부터 연다. 0: 지금 화면에 쓸 것, 1: 받은 선물에 쓸 것, 2: 자주 걷는 세 방향, 3: 미리 여는 것
const line=[];let opening=null;
const urgent=(p,rank,time)=>{if(!p)return p;if(p.asked!==time||rank<p.rank){p.rank=rank;p.asked=time}return p};let lately=0,begun=false;
const rankOf=p=>lately-p.asked<.5?p.rank:Math.max(p.rank,3);   // 더 찾지 않는 그림은 뒤로 물린다
function lineUp(p,run){return new Promise((ok,no)=>{line.push({p,run,ok,no});queueMicrotask(nextUp)})}
function nextUp(){
  if(opening||!line.length)return;let i=0;for(let j=1;j<line.length;j++)if(rankOf(line[j].p)<rankOf(line[i].p))i=j;
  const q=opening=line.splice(i,1)[0];q.run().then(q.ok,q.no).finally(()=>{opening=null;nextUp()});
}
const walkOf={40:'walkR',100:'walkL',104:'walkL45',108:'walkR45',112:'walkF',116:'walkB'};
const often=['walkF','walkL45','walkR45'];   // 자주 걷는 세 방향은 다른 것을 다 치운 뒤에만 치운다. 네 아이 것을 모두 붙잡으면 191MB라 휴대폰 한도(120MB)를 넘는다`],
 ["p.task=turn=turn.then(async()=>{const made=","p.rank=3;p.asked=time;p.task=lineUp(p,async()=>{if(from!==stage||open.get(key)!==p)return;const made="],
 ["p.ready=made;if(strides.includes(key))ever=true})","p.ready=made;lost.delete(key);if(strides.includes(key))ever=true})"],
 [".catch(()=>{p.failed=true;",".catch(()=>{p.failed=true;lost.add(key);"],
 ["  try{stage=makeStage(renderer)}catch{stage=null}\n","  begun=true;try{stage=makeStage(renderer)}catch{stage=null}\n"],
 ["const open=new Map(),old=c.mesh.material,","const open=new Map(),lost=new Set(),old=c.mesh.material,"],
 ["[...open].sort((a,b)=>a[1].used-b[1].used)","[...open].sort((a,b)=>often.includes(a[0])-often.includes(b[0])||a[1].used-b[1].used)"],
 ["const list=keys.map(k=>get(k,time)),name=","const list=keys.map(k=>urgent(get(k,time),1,time)),name="],
 ["for(const k of wanted)get(k,time)}","for(const k of wanted)urgent(get(k,time),1,time)}",true],
 // 첫 자세를 연 뒤에는, 자리가 남으면 자주 걷는 세 방향부터 하나씩 갖춘다
 ["  function ahead(key,time){\n","  function ahead(key,time){\n    if(drawnKey){let all3=0;for(const p of all)all3+=p.ready?.bytes??0;if(all3<roomMB*.85e6)for(const k of often)if(open.has(k)?!open.get(k).ready:![...open.values()].some(p=>!p.ready&&!p.failed)){urgent(get(k,time),2,time);break}}\n"],
 ["    has:key=>!!open.get(key)?.ready,",
`    has:key=>!!open.get(key)?.ready,
    walks:view=>!!open.get(walkOf[view])?.ready,   // 새로 찾지 않고 보기만 한다
    // 그쪽으로 걸을 그림이 준비됐는지. 끝내 못 연 그림은 기다리지 않는다
    steps(view){
      if(!stage)return begun;   // 첫 화면이 막 뜬 순간에는 준비가 시작될 때까지 기다린다
      const time=lastTime??0,key=walkOf[view];
      return !key||lost.has(key)||!!urgent(get(key,time),0,time)?.ready;
    },`],
 ["let amount=0,last=null,","let lastTime=null,amount=0,last=null,"],
 ["dt=Math.min(.05,time-(last??time));last=time;","dt=Math.min(.05,time-(last??time));last=lastTime=lately=time;"],
 ["let p=get(key,time);ahead(key,time);","let p=urgent(get(key,time),0,time);ahead(key,time);"],
 // 걷다가 돌아설 그림이 늦으면 방금 걷던 그림으로 잇는다. 이때 아이는 나아가지 않는다(steps)
 [":!p?.failed&&going&&time-held<2&&drawnKey.startsWith('walk')?drawnKey:null,",":!p?.failed&&!lost.has(key)&&key.startsWith('walk')&&!kind&&/^(walk|sit|loaf|curl)/.test(drawnKey)&&open.get(drawnKey)?.ready?drawnKey:null,"],
 ["if(!q?.ready)return !p||p.failed||c.drawn==null||going||time-held>1.5&&!still?false:null;","if(!q?.ready)return !p||p.failed||lost.has(key)||c.drawn==null||time-held>1.5&&!still&&!key.startsWith('walk')?false:null;"]],
'meadow/cat-code.js':[
 ["fetch(url,{signal:","fetch(url,{priority:'high',signal:"]],
'meadow/art.js':[
 // 기다리는 아이는 지금 자세 그대로 둔다. 걷는 자세를 고르기 시작하면 돌아서는 차례가 먼저 지나간다
 ["export function frameFor(c, time) {\n","export function frameFor(c, time) {\n  if(c.stay!=null)return c.stay;\n"]],
'nyangdongsan.html':[
 ["function showStep(c,ux,uz,dist,dt){\n",
`/* 갈 방향의 그림이 준비됐는지 본다. 아직이면 지금 자세로 기다리게 하고 true를 돌려준다. 새 아이는 그림을 다 받은 뒤에 나타나므로 해당하지 않는다 */
const calm=n=>[0,1,2,16,17,70,71,72,80,81,82,100,101,105,109,113,117].includes(n);
// 산책하던 아이가 2초 넘게 기다리면 이미 준비된 방향의 다른 자리로 간다. 방석으로 가던 아이는 4초를 기다린 뒤 방석을 내놓는다. 선물·기지개 자리로 가던 아이는 그대로 기다린다
function elsewhere(c){
  if(c.state!=='walk'||c.goal||c.want||c.onCush!=null||c.yawn||uTime.value<(c.lookAgain??0)||c.cush!=null&&uTime.value-c.stayFrom<4)return;
  c.lookAgain=uTime.value+.5;
  const open=([x,z])=>c.code.walks(walkingView(x-c.x,z-c.z,right));
  for(let i=0,n=0;i<30&&n<4;i++){const to=findSpot(c,4);if(!to||!open(to)||Math.hypot(to[0]-c.x,to[1]-c.z)<1.5)continue;n++;
    const path=route(c.x,c.z,...to,c);if(path.cost<3&&(!path.via||open(path.via))){if(c.cush!=null)releaseBed(c);walkTo(c,...to,path);return}}
}
function notYet(c,dx,dz){
  if(!c.code||Math.abs(dx)+Math.abs(dz)<1e-4||c.code.steps(walkingView(dx,dz,right))){c.stay=c.stayFrom=null;return false}
  c.stayFrom??=uTime.value;if(uTime.value-c.stayFrom>2)elsewhere(c);
  c.stay??=calm(c.frame)?c.frame:c.frame>=120&&c.frame<168?[100,101,105,109,113,117][(c.frame-120)>>3]:c.restSide??113;return true;
}
const setsOff=(c,from)=>(c.state==='walk'||c.state==='hop')&&from!=='walk'&&from!=='hop'&&(c.state==='hop'?notYet(c,c.hop.x1-c.hop.x0,c.hop.z1-c.hop.z0):(to=>notYet(c,to[0]-c.x,to[1]-c.z))(c.via||[c.tx,c.tz]));
function showStep(c,ux,uz,dist,dt){
`],
 ["    if(previous!==c.state){\n      transition(c,previous,pose);","    if(setsOff(c,previous))continue;   /* 자세도 자리도 그대로 두고 그림을 기다린다 */\n    if(c.stay!=null&&c.state!=='walk'&&c.state!=='hop')c.stay=null;\n    if(previous!==c.state){\n      transition(c,previous,pose);"],
 ["    if(c.lastState!==c.state||pose!==c.pose&&c.state==='idle')transition(c,c.lastState??previous,pose);","    if(c.lastState!==c.state&&setsOff(c,c.lastState))continue;\n    if(c.lastState!==c.state||pose!==c.pose&&c.state==='idle')transition(c,c.lastState??previous,pose);"],
 ["      else{let ux=dx/d,uz=dz/d;\n","      else{let ux=dx/d,uz=dz/d;\n        if(notYet(c,ux,uz)){c.walkT-=dt;continue}   /* 걷다가 돌아설 때도 그쪽 그림을 기다린다 */\n"],
 ["const movable=c=>c.state==='walk'&&!arriving(c)&&!c.transition?.length;","const movable=c=>c.state==='walk'&&!arriving(c)&&!c.transition?.length&&c.stay==null;"],
 // 느린 회선에서 먼저 와 있던 새 아이의 그림이 네 아이의 첫 그림을 밀어내지 않게 한다. 방금 등록한 아이(picture)는 기다리지 않는다
 ["async function addGuest({id,name,age,date,look,appearance},picture){\n","const fourReady=(()=>{let task;return ()=>task??=new Promise(ok=>{const from=performance.now(),look=setInterval(()=>{if(performance.now()-from>8000||cats.length>=4&&cats.every(c=>!c.code||c.code.ready)){clearInterval(look);ok()}},100)})})();\n// 처음에 함께 오는 새 아이는 두 마리씩 받는다. 한꺼번에 받으면 네 아이의 걷는 그림이 오래 밀린다\nconst lanes=[Promise.resolve(),Promise.resolve()];let lane=0;\nconst inTurn=run=>{const i=lane++%2,task=lanes[i].then(run);lanes[i]=task.catch(()=>{});return task};\nasync function addGuest({id,name,age,date,look,appearance},picture){\n"],
 ["  const rig=await loadRig(look,renderer);\n","  const early=!picture;if(early)await fourReady();\n  const rig=await (early?inTurn(()=>loadRig(look,renderer)):loadRig(look,renderer));\n"],
 ["const park=bindPark({cats,","const park=bindPark({shown:()=>cats.filter(c=>{tmpV.copy(c.grp.position).project(camera);return tmpV.z<1&&Math.abs(tmpV.x)<1&&Math.abs(tmpV.y)<1}),cats,"],
 // 옛 그림 묶음은 네 아이의 첫 새 그림을 연 뒤에 받는다. 함께 받으면 느린 회선에서 새 그림이 밀린다
 ["restOfSheets();useRenderer(renderer)","useRenderer(renderer);const from=performance.now(),rest=setInterval(()=>{if(performance.now()-from>12000||cats.every(c=>!c.code||c.code.ready&&c.stay==null)){clearInterval(rest);restOfSheets()}},100)"],
 ["document.getElementById('load').remove();window.__ok=true;","document.getElementById('load').remove();window.__ok=true;park.readAhead();"]],
'meadow/park.js':[
 ["import {petTotal,refreshPets} from './petting.js';","import {petTotal,refreshPets} from './petting.js';\nimport {photoOf,makePhotos} from './photos.js';"],
 ["export function bindPark({cats,","export function bindPark({shown=()=>[],cats,"],
 ["  let active = null;\n","  let active = null;\n  const photos = makePhotos(face);\n"],
 ["    image.src = portrait || '/meadow/' + src + '.webp';","    image.onerror = () => { image.style.visibility = 'hidden'; };   // 못 받은 사진은 빈 자리로 둔다\n    image.src = portrait || '/meadow/' + src + '.webp';"],
 ["    face.hidden = false;\n    face.src = cat.def.portrait || '/meadow/' + look + '.webp';","    face.hidden = false;\n    photos.show(cat);"],
 ["    active = null;\n    title.textContent = '아이 찾기';","    active = null;\n    photos.clear();\n    title.textContent = '아이 찾기';"],
 ["(c), c.def.portrait)));","(c), photoOf(c))));\n    choices.querySelectorAll('img').forEach((image,i) => { image.loading = 'lazy'; image.addEventListener('load',()=>photos.read(photoOf(found[i])),{once:true}); });"],
 ["  panel.onclose=()=>{active=null;};","  panel.onclose=()=>{active=null;photos.clear();};"],
 ["  return {showCat,refresh()","  // 네 아이와 지금 화면에 보이는 아이의 사진부터 조금씩 미리 읽는다. 모든 아이의 것을 받지는 않는다\n  function readAhead(){\n    for(const cat of cats.filter(c=>c.owner?.startsWith('resident-')))photos.read(photoOf(cat));\n    setInterval(()=>{ if(!document.hidden)photos.ahead(shown().map(photoOf)); },1500);\n  }\n  return {showCat,readAhead,refresh()"],
 ["    const {name,look,age} = cat.def;","    const {name,age} = cat.def;"]]};
// 카드의 사진. 고른 아이 하나만 기준으로 삼는다. 이름이나 생김새가 같은 아이가 있어도 섞이지 않는다
const photos=`// 카드와 아이 찾기에 쓰는 사진. 한 번 읽은 사진은 다시 쓰고, 오래 안 쓴 것부터 놓는다
const own = new Set(['jam','gon','ses','ral']);
export const photoOf = ({def}) => def.portrait || '/meadow/' + (own.has(def.look) ? 'face-' : '') + def.look + '.webp';
export function makePhotos(face, {room=40, makeImage=()=>new Image()}={}) {
  const kept = new Map();
  let turn = 0;
  // 사진 하나를 끝까지 읽는다. 못 읽으면 잊어서 다음에 다시 시도한다
  function read(src) {
    let photo = kept.get(src);
    if (photo) kept.delete(src);
    else {
      const image = makeImage();
      image.src = src;
      photo = {image,done:false};
      photo.task = image.decode().then(()=>{ photo.done = true; },error=>{ if (kept.get(src) === photo) kept.delete(src); throw error; });
      photo.task.catch(()=>{});
    }
    kept.set(src,photo);
    for (const key of kept.keys()) { if (kept.size <= room) break; kept.delete(key); }
    return photo.task;
  }
  function clear() { turn++; face.style.visibility = 'hidden'; }
  // 앞 사진은 바로 감추고, 지금 고른 아이의 사진이 다 읽혔을 때만 보인다. 늦게 온 앞 사진은 버린다
  async function show(cat) {
    clear();
    const mine = turn, src = photoOf(cat);
    try {
      await read(src);
      if (mine !== turn) return;
      face.src = src;
      await face.decode();
      if (mine === turn) face.style.visibility = '';
    } catch { /* 빈 자리와 이름만 둔다 */ }
  }
  // 한 번에 두 장씩만, 자리가 남을 때만 미리 읽는다
  function ahead(list) {
    if ([...kept.values()].some(p=>!p.done)) return;
    for (const src of list.filter(src=>!kept.has(src)).slice(0,Math.min(2,room-kept.size))) read(src).catch(()=>{});
  }
  return {show,read:src=>read(src).catch(()=>{}),ahead,clear,get size() { return kept.size; }};
}
`;
exports.photos=photos;
exports.patch=(file,text)=>{
  for(const [a,b,tower] of edits[file]??[]){const n=text.split(a).length-1;if(!n&&tower)continue;   // 캣타워가 없는 화면(?bed=0)에는 없는 줄
    if(n!==1)throw Error(file+' '+n+'곳(한 곳이어야 함): '+a.slice(0,80));text=text.replace(a,()=>b)}
  return text;
};
// meadow/ 아래 새 파일: 네 아이의 확정된 얼굴(12-28 가나 님 확정)과 사진 코드
exports.image=k=>k==='photos.js'?Buffer.from(photos):/^face-(jam|gon|ses|ral)\.webp$/.test(k)?fs.readFileSync(path.join(__dirname,'../output/카드썸네일-1228',k)):null;
