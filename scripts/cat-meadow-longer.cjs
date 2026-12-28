// 쎄쎄 몸길이와 랄 스크래쳐 좌우(12-28 가나 님 확정)을 시험용 초원에 잇는다(t76).
// 초원 파일 다시 만들기: node scripts/cat-meadow-longer.cjs   (변환은 커밋 83b1e4c의 cat-gon-code.cjs 그대로다. 쎄쎄는 그림이 그대로라 움직임 파일 10개만 둔다. 사냥은 cat-meadow-hunt.cjs가 켤 때마다 확정 화면에서 만든다)
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..'),SES=path.join(root,'output/쎄쎄-몸길이-초원그림-1228'),RAL=path.join(root,'output/랄-스크래쳐-초원그림-1228');
const KEYS=['walkR','walkL','walkR45','walkL45','stretchR','stretchL','scratchR','scratchL','chaseR','chaseL'];
const lay=pub=>{fs.cpSync(SES,path.join(pub,'meadow/ses'),{recursive:true});fs.cpSync(RAL,path.join(pub,'meadow/ral'),{recursive:true})};
function patch(file,text){
  const one=(a,b)=>{const n=text.split(a).length-1;if(n!==1)throw Error('쎄쎄 길이·랄 스크래쳐 '+file+' '+n+'곳: '+a.slice(0,90));text=text.replace(a,()=>b)};
  if(file==='meadow/gon-code.js'){
    // 걷기는 앞발과 얼굴을 두고 뒤로 길어졌고, 기지개와 땅콩 쫓기의 서기는 뒷발을 두고 앞으로 길어졌다. 앞발이 걷기와 같은 자리에 오도록 .0524칸(쫓기 32.7px)씩 뒤로 놓는다
    one("[.392,.102,.604,.403],.009)","[.412,.102,.624,.403],-.0434)");one("[.431,.124,.637,.416],-.007)","[.411,.124,.617,.416],.0454)");
    one("stretchR:[.517,.566,.748,.84],stretchL:[.26,.566,.5,.82]","stretchR:[.537,.566,.768,.84],stretchL:[.24,.566,.48,.82]");
    one("chased(1,1137.714,-167,1412,641.35,[-60,332,282,722],[147,245],[-604,282,356])","chased(1,1137.714,-134.3,1412,641.35,[-27.3,332,314.7,722],[114.3,245],[-604,314.7,323.3])");
    one("chased(-1,1137.714,-206,1412,649.47,[-93,332,234,703],[137,255],[-604,282,356])","chased(-1,1137.714,-173.3,1412,649.47,[-60.3,332,266.7,703],[104.3,255],[-604,314.7,323.3])");
    // 랄 스크래쳐: 오른쪽과 왼쪽 모두 새 그림이다(왼쪽은 12-28 밤 확정). 왼쪽 화면은 아이만 뒤집어 그리고 판은 뒤집지 않는다
    one("drinkR:at(.56/397.71,null,0,0,[.554,.246,.78,.631])})","drinkR:at(.56/397.71,null,0,0,[.554,.246,.78,.631]),scratchR:ralR(null,[.55,.255,.795,.5]),scratchL:ralR(null,[.205,.255,.45,.5])}),tray:{R:[[845,1407],[0,400]],L:[[872,1407],[0,400]]}");
    // 긁기 시작할 때 발이 걷던 높이보다 .1칸 아래로 떨어지지 않게 한다
    one("tray:{R:[[851,1340],[0,400]],L:[[887,1340],[0,400]]}","tray:{R:[[851,1401],[0,400]],L:[[887,1401],[0,400]]}");
    one("if(!stage)return false;\n      const keys=","if(!stage)return false;\n      if(kind==='scratch'&&c.art.scratch?.coded)c.art.scratch=null;   // 앞서 다른 쪽으로 준비한 표시를 지운다\n      const keys=");
    one("kind==='scratch'&&!tray||","kind==='scratch'&&!tray?.[sideOf()]||");
    one("c.art.scratch={view:keys[0].endsWith('L')?104:108}","c.art.scratch={view:keys[0].endsWith('L')?104:108,coded:true}");
    one("if(!tray)return false;key=c.art.scratch?.view===104?","if(!tray||id==='ral'&&!c.art.scratch?.coded)return false;key=c.art.scratch?.view===104?");
    one("c.goal?.k!=='scratch')c.art.scratch=null;","c.goal?.k!=='scratch'&&(id!=='ral'||c.art.scratch?.coded))c.art.scratch=null;");
  }
  if(file==='nyangdongsan.html'){
    // 스크래쳐는 두 발을 앞으로 뻗은 몸이 판 가운데에 온다. 판 가운데까지 걸어가면 긁기 시작할 때 몸이 뒤로 튀므로, 그만큼 못 미쳐 선다
    one("const giftSize=(k,owner)=>{","const scratchGap={ses:{R:.287,L:.337},ral:{R:.265,L:.337}},scratchSide=(c,g)=>!scratchGap[c?.art.id]||!c.code?.live?null:g.trayFor?.c===c&&performance.now()-g.trayFor.at<30000?g.trayFor.side:(g.x-c.x)*right.x+(g.z-c.z)*right.z<0?'L':'R';\nconst giftSize=(k,owner)=>{");
    one("?-.36:.36):0,churu:.65}","?-.36:.36):(scratchGap[c?.art.id]?.[scratchSide(c,g)]??0)*(scratchSide(c,g)==='L'?-1:1),churu:.65}");
    // 걷는 도중 길을 다시 찾아도 처음 정한 쪽을 지킨다. 긁기 시작하면 잊는다
    one("  let spot=standingPoint(g,c);\n  if(!spot){\n    if(!g.busy)return false;","  if(g.k==='scratch'){const side=scratchSide(c,g);g.trayFor=side&&{c,side,at:g.trayFor?.c===c&&g.trayFor.side===side?g.trayFor.at:performance.now()}}\n  let spot=standingPoint(g,c);\n  if(!spot){\n    if(!g.busy)return false;");
    one("else if(k==='scratch'){setPose(c,'sit');","else if(k==='scratch'){g.trayFor=null;setPose(c,'sit');");
    one("c.scratchView=walkingView(tx-c.x,tz-c.z,right);","c.scratchView={L:104,R:108}[scratchSide(c,g)]??walkingView(tx-c.x,tz-c.z,right);");
  }
  return text;
}
module.exports={lay,patch};
if(require.main===module)(async()=>{
  const M=require('module'),{execFileSync}=require('child_process'),p=path.join(__dirname,'cat-gon-code.cjs'),t=execFileSync('git',['show','83b1e4c:./scripts/cat-gon-code.cjs'],{cwd:root,encoding:'utf8',maxBuffer:1e8}),m=new M(p,module);m.filename=p;m.paths=M._nodeModulePaths(__dirname);m._compile(t,p);
  const {build,CATS}=m.exports,tmp=fs.mkdtempSync(path.join(require('os').tmpdir(),'longer-'));Object.assign(CATS.ral.poses,{scratchR:'스크래쳐-오른쪽',scratchL:'스크래쳐-왼쪽'});
  await Promise.all([build(tmp,'ses',undefined,KEYS),build(RAL,'ral',undefined,['scratchR','scratchL'])]);fs.mkdirSync(SES,{recursive:true});for(const k of KEYS)fs.copyFileSync(path.join(tmp,k+'.js'),path.join(SES,k+'.js'));fs.rmSync(tmp,{recursive:true});console.log('다시 만듦');
})();
