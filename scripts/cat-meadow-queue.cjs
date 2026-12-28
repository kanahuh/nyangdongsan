// 12-29 t7m 요청(t76): 느린 연결(390·4Mbps)에서 네 아이가 다음 그림을 기다리며 30초 넘게 서 있었다
// 첫 화면이 뜨자마자 옛 그림 시트(약 17MB, 곤지 walk2 한 장이 3.7MB)를 한꺼번에 받느라, 바로 쓸 새 자세(0.1~0.3MB)가 10초 안팎씩 밀렸다
// 옛 그림은 새 자세를 여는 줄이 1초 넘게 빈 뒤에 한 장씩 받는다. 옛 그림으로 그려야 하는 순간(drawSheets)에는 줄을 서지 않고 바로 받는다. 그림 파일과 품질은 그대로다
// roomMB·sweep·m.shot(s) 줄은 t7h의 cat-meadow-room.cjs가 고치므로 건드리지 않는다
const edits={
'meadow/gon-code.js':[
 [".catch(()=>{p.failed=true;lost.add(key);",".catch(()=>{p.failed=true;poseLost=true;lost.add(key);"],
 ["function nextUp(){\n","let poseLost=false;export const posesLost=()=>poseLost;   // 새 자세를 하나라도 받지 못했는지\nexport const posesBusy=()=>!!stage&&(!!opening||line.length>0);   // 새 자세를 받거나 여는 중인지\nfunction nextUp(){\n"]],
'meadow/art.js':[
 ["import { drawChuru,","import { posesBusy, posesLost } from './gon-code.js';\nimport { drawChuru,"],
 ["const deferred = new Map();\n",`const deferred = new Map();
// 옛 그림은 새 자세를 받는 줄이 빈 뒤에 한 장씩 받는다. 지금 그려야 하는 그림은 hurry로 바로 받는다
const spare = [];
let fetching = false, quiet = 0;
const inLine = key => new Promise(go => spare.push({key,go}));
const hurry = map => large.get(map)?.rush?.();
setInterval(() => {
  if (posesLost()) { for (const one of spare.splice(0)) one.go(); return; }   // 새 자세를 못 받으면 옛 그림이 필요하므로 줄을 세우지 않고 모두 받는다
  if (!spare.length || fetching || posesBusy()) { quiet = 0; return; }
  if ((quiet += .25) < 1) return;
  const {key,go} = spare.shift();
  fetching = true; quiet = 0; go();
  (deferred.has(key) ? large.get(deferred.get(key)).arriving : load(key)).catch(() => {}).finally(() => { fetching = false; });
},250);
`],
 ["    const arriving = after.then(() => loader.loadAsync(","    let rush;\n    const now = new Promise(go => { rush = go; }), arriving = Promise.race([now,after.then(() => inLine(key))]).then(() => loader.loadAsync("],
 ["large.set(map,{used:0,cells:new Map(),arriving});","large.set(map,{used:0,cells:new Map(),arriving,rush});"],
 ["  sheet.used = time;\n","  sheet.used = time;\n  if (!sheet.page) hurry(map);\n"],
 ["  if (!sheet) return Promise.resolve();\n  sheet.ask?.();\n","  if (!sheet) return Promise.resolve();\n  sheet.ask?.();\n  hurry(map);\n"],
 ["firstScreen.then(() => load(id + '-walk2'))","firstScreen.then(() => inLine(id + '-walk2')).then(() => load(id + '-walk2'))"]]};
exports.patch=(file,text)=>{
  for(const [a,b] of edits[file]??[]){const n=text.split(a).length-1;if(n!==1)throw Error('받는 순서 '+file+' '+n+'곳(한 곳이어야 함): '+a.slice(0,80));text=text.replace(a,()=>b)}
  return text;
};
