// 곤지 정면 쓰다듬기: 12-28 가나 님 확정(output/네아이-곤지-쓰다듬기-정면.html). 다른 세 아이처럼 확정 화면을 코드로 움직인다. 새 원화 없음
// 몸과 발 자리는 확정된 정면 앉기와 같은 화면이라 자리 값을 함께 쓴다. 새 그림을 하나도 못 열었을 때만 예전 쓰다듬기 그림으로 간다
// 그림 파일 만들기: node scripts/cat-meadow-gonpet.cjs
const fs=require('fs'),path=require('path'),dir=path.join(__dirname,'../output/곤지-정면쓰다듬기-초원그림-1228');
function patch(file,text){
  const one=(a,b)=>{if(text.split(a).length!==2)throw Error('곤지 정면 쓰다듬기 '+file+' 한 곳이 아님: '+a);text=text.replace(a,()=>b)};
  if(file==='meadow/gon-code.js'){
    one('washF:sitF,loafR,loafL,','washF:sitF,petSitF:sitF,loafR,loafL,');
    // 눈이 한 장면 만에 감기거나 떠지지 않게: 새 그림이 열리기 전에는 미리 눈을 감지 않고, 끝날 때는 평소 깜빡임이 지나간 뒤 앉은 그림으로 돌아간다
    one("key.startsWith('sit')?c.petLid||0:0","key.startsWith('sit')&&!(id==='gon'&&key==='sitF')?c.petLid||0:0");
    one('if(petAt>=petTime)petAt=c.petted>0?0:null','if(petAt>=petTime)petAt=c.petted>0?0:id===\'gon\'&&key===\'sitF\'&&blinkAt(t)?petTime-.001:null');
  }
  if(file==='meadow/petting.js')one("if(cat.art?.id==='gon' && cat.petFront==null)","if(cat.art?.id==='gon' && cat.petFront==null && !cat.code?.live)");
  return text;
}
// 초원 복사본의 곤지 그림 폴더에 얹는다
const lay=pub=>fs.cpSync(dir,path.join(pub,'meadow/gon'),{recursive:true});
module.exports={patch,lay,dir};
if(require.main===module){const {build,POSES}=require('./cat-gon-code.cjs');POSES.petSitF='쓰다듬기-정면';build(dir,['petSitF']).then(o=>console.log(fs.readdirSync(o).map(f=>f+' '+(fs.statSync(path.join(o,f)).size/1024|0)+'KB').join('\n')))}
