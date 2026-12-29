// 잼잼 땅콩 안고 뒷발차기(12-24 가나 님 확정, output/네아이-잼잼-새얼굴-뒷발차기-<방향>.html)를 시험용 초원에 잇는다(t76, 12-29 가나 님 승인).
// 곤지와 같은 길을 쓴다: 쫓기에서 눈을 감은 순간 발차기로, 눈을 감고 엎드린 채 끝나 앉는다. 확정 화면은 읽기만 한다.
// 그림은 켤 때 확정 화면에서 만든다(변환은 커밋 83b1e4c의 cat-gon-code.cjs 그대로). output에 따로 두지 않는다
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..');
async function lay(pub){
  const M=require('module'),{execFileSync}=require('child_process'),p=path.join(__dirname,'cat-gon-code.cjs'),t=execFileSync('git',['show','83b1e4c:./scripts/cat-gon-code.cjs'],{cwd:root,encoding:'utf8',maxBuffer:1e8}),m=new M(p,module);m.filename=p;m.paths=M._nodeModulePaths(__dirname);m._compile(t,p);
  const {build,CATS}=m.exports;Object.assign(CATS.jam.poses,{kickR:'뒷발차기-오른쪽',kickL:'뒷발차기-왼쪽'});await build(path.join(pub,'meadow/jam'),'jam',undefined,['kickR','kickL']);
}
// kick: 쫓기의 마지막 얼굴과 귀 끝~턱·귀 끝~코 길이가 같아지는 배율. ground: 몸이 닿는 바닥, toy: 품속 땅콩[x,y,폭,기울기]. 확정 화면의 D.nut·D.toy·Z·PX·PY에서 계산했다
// hug: 바뀌는 순간 얼굴과 땅콩이 옮겨 가는 거리를 반씩 나눈 자리. rest: 끝난 얼굴(눈과 귀 끝의 가운데)이 식빵 얼굴로 이어지는 자리
// lay·box: 발차기 화면에서 이름표와 하트가 따라가는 얼굴과 몸 폭
const KICK={R:'{kick:.00168,ground:1263,hug:.387,rest:.439,toy:[1364.6,1064.7,299.7,.0444],lay:[1352,606,1697,1002],box:[561,1744]}',
  L:'{kick:.00168,ground:1263,hug:.379,rest:.373,toy:[1363.5,1064.9,300.7,.0479],lay:[1349,610,1695,1003],box:[559,1744]}'};
function patch(file,text){
  const one=(a,b)=>{const n=text.split(a).length-1;if(n!==1)throw Error('잼잼 뒷발차기 '+file+' '+n+'곳: '+a.slice(0,90));text=text.replace(a,()=>b)};
  if(file==='meadow/gon-code.js'){
    one("nuts:{R:chased(1,1188.367,-93,1752,660.8,[-13,560,359,953],[218,283],[-557,359,290]),L:chased(-1,1198.631,-85,1752,660.8,[-7,555,343,953],[218,290],[-557,359,290])}",
      "nuts:{R:{...chased(1,1188.367,-93,1752,660.8,[-13,560,359,953],[218,283],[-557,359,290]),..."+KICK.R+"},L:{...chased(-1,1198.631,-85,1752,660.8,[-7,555,343,953],[218,290],[-557,359,290]),..."+KICK.L+"}}");
    // 품에서 굴러 나오는 땅콩: 아이의 값이 있으면 그것을, 없으면 전처럼 곤지 값을 쓴다
    one("export function nutRoll(side,t){\n  const n=gonNuts[side],","export function nutRoll(side,t,id){\n  const own=LOOK[id]?.nuts?.[side]?.kick?LOOK[id]:LOOK.gon,nutWide=own.nutWide,n=own.nuts[side],");
    one("put={face:[1290,540,1690,930],box:[502,1794]}","put={face:nut.lay??[1290,540,1690,930],box:nut.box??[502,1794]}");
  }
  if(file==='nyangdongsan.html'){
    one("g.roll={t:0,side:a.nut,x:c.x,z:c.z}","g.roll={t:0,side:a.nut,id:c.art.id,x:c.x,z:c.z}");
    one("const q=nutRoll(g.roll.side,g.roll.t+=dt),[rx,rz]=nutSpot(g.roll.x,g.roll.z,nutPath(g.roll.side).dir*q.x,-nutPath(g.roll.side).back);",
      "const q=nutRoll(g.roll.side,g.roll.t+=dt,g.roll.id),way=nutPath(g.roll.side,g.roll.id),[rx,rz]=nutSpot(g.roll.x,g.roll.z,way.dir*q.x,-way.back);");
  }
  return text;
}
module.exports={lay,patch};
