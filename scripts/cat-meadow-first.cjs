// 12-28 가나 님 지적(t7h): 화면을 열거나 새로 고칠 때마다 네 아이가 처음 0.7~1.8초 동안 옛 그림으로 나온다
// 네 아이의 새 정면 그림을 가장 먼저 받고, 아이는 새 그림이 열린 순간 그림자·이름표와 함께 나타난다. 옛 그림은 그 뒤에 받아 두고, 새 그림을 받지 못했을 때만 쓴다
// ready와 숨숨집 patch 위에 맨 나중에 얹는다: patch(file,text)
const edits={
'meadow/cat-code.js':[
 ["export function makeStage(renderer){","// 열기 전에 파일부터 받아 둔다\nexport const early=url=>import(url).then(({default:pack})=>Promise.all(Object.values(pack.files).map(f=>fetched(url.slice(0,url.lastIndexOf('/')+1)+f.url)))).catch(()=>{});\n\nexport function makeStage(renderer){"]],
'meadow/gon-code.js':[
 ["import {makeStage} from './cat-code.js';","import {makeStage,early} from './cat-code.js';"],
 ["function nextUp(){\n  if(opening","// 풀밭이 온 뒤에 네 아이가 처음 보일 그림을 받기 시작한다. 풀밭이 늦으면 4초만 기다린다\nlet field=false;\nexport function firstLooks(){if(field)return;field=true;for(const id of ['jam','gon','ses','ral'])early('/meadow/'+id+'/walkF.js');nextUp()}\nfunction nextUp(){\n  if(!field||opening"],
 ["  begun=true;try{","  setTimeout(firstLooks,4000);begun=true;try{"],
 ["    walks:view=>","    // 새 그림을 못 연 적이 있거나 열 수 없는 화면인지. 이때만 옛 그림이 필요하다\n    get missed(){return begun&&!stage||lost.size>0},\n    walks:view=>"],
 ["      if(!stage)return begun;","      if(stage&&!c.fresh&&!lost.has('walkF'))return false;   // 정면으로 선 첫 그림으로 나타난 뒤에 걷기 시작한다\n      if(!stage)return begun;"],
 ["if(!q?.ready)return !p||p.failed||lost.has(key)||c.drawn==null||time-held>1.5&&!still&&!key.startsWith('walk')?false:null;","if(!q?.ready)return !p||p.failed||lost.has(key)?false:null;   // 받는 중에는 앞 그림을 둔다. 옛 그림으로 넘기지 않는다"]],
'meadow/art.js':[
 ["    art.walk = await load(id + '-walk');\n",`    // 옛 걷기 그림은 첫 화면을 붙잡지 않는다. 새 그림을 못 열었을 때 쓰려고 나중에 받는다
    const walk = art.walk = later(id + '-walk',firstScreen);
    if (inPieces(id + '-walk')) walk.userData.pieces = walk.premultiplyAlpha = true;
    large.get(walk).arriving.catch(async () => {
      if (!sheets[id+'-daily'] && sheets[id+'-loaf']) art.loaf = await load(id+'-loaf').catch(() => null);
      else art.portrait = await load(id).catch(() => null);
      art.walk = null;
    });
`],
 // 앉기 그림은 쓸 때 받으므로, 그것만 있는 아이는 다음 그림이 첫 화면을 기다리지 않고 바로 내려왔다
 ["      after = Promise.all(group);","      after = Promise.all([after,...group]);"],
 ["    await warm(art.walk);\n",""]],
'nyangdongsan.html':[
 ["sipSide,useRenderer}","sipSide,useRenderer,firstLooks}"],
 ["()=>{field.visible=true;","()=>{field.visible=true;firstLooks();"],
 ["if(coded(art.id)&&!art.still)cat.code=giveCode(cat);","if(coded(art.id)&&!art.still){cat.code=giveCode(cat);mesh.visible=sh.visible=false}"],
 ["  document.body.appendChild(cat.tag);","  if(cat.code)cat.tag.style.visibility='hidden';\n  document.body.appendChild(cat.tag);"],
 ["  CATS.forEach((def,i)=>makeCat(def,i,art[i]));","  useRenderer(renderer);\n  CATS.forEach((def,i)=>makeCat(def,i,art[i]));"],
 ["document.getElementById('load').remove();window.__ok=true;park.readAhead();","{const wait=setInterval(()=>{if(cats.some(c=>c.fresh)){clearInterval(wait);document.getElementById('load').remove()}},50)}window.__ok=true;"],
 ["useRenderer(renderer);const from=performance.now(),rest","const from=performance.now(),rest"],
 ["cats.every(c=>!c.code||c.code.ready&&c.stay==null)){clearInterval(rest);","cats.some(c=>c.code?.missed)||cats.every(c=>!c.code||c.code.ready&&c.stay==null)){clearInterval(rest);park.readAhead();"],
 ["    c.mesh.visible=true;\n","    c.fresh||=!c.code||(field.visible||performance.now()>12000)&&(!!c.code.shown||!!c.mesh.material.uniforms.page.value?.image);   /* 풀밭과 첫 그림이 준비된 뒤에 나타난다 */\n    c.mesh.visible=c.fresh;\n"],
 ["const vis=tmpV.z<1,sx=","const vis=c.mesh.visible&&tmpV.z<1,sx="],
 ["tapHint.look(cats.some(c=>c.petted>0||","tapHint.look(cats.some(c=>!c.mesh.visible||c.petted>0||"]]};
exports.patch=(file,text)=>{
  for(const [a,b] of edits[file]??[]){const n=text.split(a).length-1;if(n!==1)throw Error(file+' '+n+'곳(한 곳이어야 함): '+a.slice(0,80));text=text.replace(a,()=>b)}
  return text;
};
