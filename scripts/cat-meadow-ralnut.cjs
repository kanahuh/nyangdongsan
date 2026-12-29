// 랄 땅콩 치고 쫓기(12-29 가나 님 확정, output/네아이-랄-땅콩쫓기-<방향>.html)를 시험용 초원에 잇는다(t7h).
// 쎄쎄·잼잼과 같은 길을 쓴다. 뒷발차기 화면이 없으므로 땅콩을 앞에 두고 일어선 채 끝난다. 쥐돌이 사냥은 켜지 않는다.
// 그림은 켤 때마다 확정 화면에서 만든다(변환은 커밋 83b1e4c의 cat-gon-code.cjs 그대로). output에 따로 두지 않는다
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..');
async function lay(pub){
  const M=require('module'),{execFileSync}=require('child_process'),p=path.join(__dirname,'cat-gon-code.cjs'),t=execFileSync('git',['show','83b1e4c:./scripts/cat-gon-code.cjs'],{cwd:root,encoding:'utf8',maxBuffer:1e8}),m=new M(p,module);m.filename=p;m.paths=M._nodeModulePaths(__dirname);m._compile(t,p);
  const {build,CATS}=m.exports;Object.assign(CATS.ral.poses,{chaseR:'땅콩쫓기-오른쪽',chaseL:'땅콩쫓기-왼쪽'});await build(path.join(pub,'meadow/ral'),'ral',undefined,['chaseR','chaseL']);
}
function patch(file,text){
  const one=(a,b)=>{const n=text.split(a).length-1;if(n!==1)throw Error('랄 땅콩 '+file+' '+n+'곳: '+a.slice(0,90));text=text.replace(a,()=>b)};
  if(file==='meadow/gon-code.js'){
    // 랄의 쫓기 화면은 45° 걷기의 .9826배다(쎄쎄·잼잼과 배율이 다르다). 이 배율이라야 걷다가 놀이를 시작할 때 크기가 바뀌지 않는다
    // run·foot·reach는 화면의 X·FLOOR·REST, body는 서 있는 몸을 45° 걷기와 겹쳐 잰 자리, face·bow·wide는 이름표와 하트가 따라가는 얼굴과 몸 폭
    one("const LOOK={","const ralNut=(...a)=>({...chased(...a),k:unit/(4.571*.9826)});\nconst LOOK={");
    one("still:ralStill,stride:.448,","still:ralStill,stride:.448,nutWide:.4725,back:0,\n    nuts:{R:ralNut(1,1292.857,-113.5,1752,652.894,[-11,549,372,946],[223,282],[-620,372,295]),L:ralNut(-1,1292.857,-161.1,1752,652.894,[-23,552,351,950],[232,286],[-655,351,315])},");
  }
  return text;
}
module.exports={lay,patch};
