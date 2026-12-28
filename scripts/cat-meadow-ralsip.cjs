// 랄 물 마시기 오른쪽(12-28 가나 님 확정, output/네아이-랄-물마시기-고양이컵.html)을 시험용 초원에 잇는다(t76).
// 랄은 원래 컵이 어디에 있든 컵 왼쪽에 서서 오른쪽을 보고 마신다. 그 자리 그대로 새 그림만 쓰므로 왼쪽 그림이 필요 없고 뒤집지도 않는다.
// 그림 다시 만들기: node scripts/cat-meadow-ralsip.cjs   (cat-gon-code.cjs의 변환 그대로, 읽는 파일만 랄)
const fs=require('fs'),path=require('path'),dir=path.join(__dirname,'../output/랄-물마시기-초원그림-1228');
const lay=pub=>fs.cpSync(dir,path.join(pub,'meadow/ral'),{recursive:true});
function patch(file,text){
  const one=(a,b)=>{if(text.split(a).length!==2)throw Error('랄 물 '+file+' '+(text.split(a).length-1)+'곳: '+a.slice(0,80));text=text.replace(a,()=>b)};
  if(file==='meadow/gon-code.js'){
    // 배율은 화면의 컵 폭 397.71px이 초원의 0.56칸, mug은 화면의 컵 바닥 가운데, sip은 앉은 앞발과 마시는 앞발이 겹치는 거리(쎄쎄에서 같은 식이 확정값과 맞는다)
    one("stretchL:ralR([713,1742,1352],[.397,.094,.609,.385],-.012)}),","stretchL:ralR([713,1742,1352],[.397,.094,.609,.385],-.012),\n      drinkR:at(.56/397.71,null,0,0,[.554,.246,.78,.631])}),mug:{R:[1233.8,1045.8]},sip:{R:.75},cup:1,");
    one("sips:!!mug,","sips:mug?mug.L?'LR':'R':'',");
  }
  if(file==='nyangdongsan.html'){
    one("c.code.sips?g.x<0?'L':'R':null}","c.code.sips?g.x<0&&c.code.sips!=='R'?'L':'R':null}");
    one("const entryRight=cup?g.x<0:","const entryRight=sip?sip==='L':cup?g.x<0:");
  }
  return text;
}
module.exports={patch,lay,dir};
if(require.main===module){
  const M=require('module'),p=path.join(__dirname,'cat-gon-code.cjs'),a='`네아이-곤지-${name}.html`',t=fs.readFileSync(p,'utf8');if(t.split(a).length!==2)throw Error('파일 이름 자리');
  const m=new M(p,module);m.filename=p;m.paths=M._nodeModulePaths(__dirname);m._compile(t.replace(a,()=>'`네아이-랄-${name}.html`'),p);
  m.exports.build(dir,['drinkR']).then(d=>console.log(fs.readdirSync(d).join('\n')));
}
