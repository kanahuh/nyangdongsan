// 쓰다듬거나 깜빡일 때 선이 잔상처럼 남지 않게 새 아이의 눈꺼풀을 바꾼다(12-28 가나 님 지적, t7h)
// cat-meadow.cjs의 patch와 같은 꼴: patch(file,text). 눈 자리는 cat-eye-fold.json(확정 24종, 잰 도구 cat-eye-fold.cjs)에서 읽는다
// 사진으로 만든 아이는 묶음 자체에 eyes가 있어야 한다. 없는 묶음은 예전 눈꺼풀로 그린다
const fs=require('fs'),path=require('path');
const once=(t,a,b)=>{if(t.split(a).length!==2)throw Error('눈꺼풀 patch 자리가 한 곳이 아님: '+a.slice(0,50));return t.replace(a,()=>b)};
exports.patch=(file,text)=>{
  const rig=/^meadow\/rig\/([\w-]+)\.js$/.exec(file);
  if(rig){const eyes=JSON.parse(fs.readFileSync(path.join(__dirname,'cat-eye-fold.json'),'utf8'))[rig[1]];
    for(const kind in eyes||{}){const at=new RegExp('([{,\\n])'+kind+':\\{sitSole:');if(text.split(at).length!==3)throw Error(file+' 묶음에서 자리를 못 찾음: '+kind);text=text.replace(at,(_,a)=>`${a}${kind}:{eyes:${JSON.stringify(eyes[kind])},sitSole:`)}
    return text}
  if(file!=='meadow/cat-meadow.js')return text;
  const lid=fs.readFileSync(path.join(__dirname,'cat-meadow-fold-lid.js'),'utf8').replace(/export \{foldLid\};\s*$/,'');
  text=once(text,'fragmentShader:R.frag,','fragmentShader:pack[kind].eyes&&foldLid(R.frag,pack[kind].eyes)||R.frag,');
  return text+'\n'+lid;
};
