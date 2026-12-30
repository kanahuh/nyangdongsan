// 곤지·잼잼·쎄쎄: 확정된 동작 화면의 관절 코드로 초원에서 움직인다. 화면의 그림과 계산은 아이 이름의 폴더에 있고(scripts/cat-gon-code.cjs) 여기서는
// 초원의 상태를 화면의 시각으로 바꾸고, 그린 그림을 초원의 크기와 발 자리에 놓는다. 곤지의 쥐돌이 사냥도 여기서 그리고, 다른 아이의 쥐돌이와 나비 사냥은 아직 옛 그림을 쓴다.
import * as THREE from 'three';
import {makeStage,early} from './cat-code.js';
import {sheets} from './frames.js';

// k: 화면 1px의 초원 길이. 머리 크기가 모든 자세에서 같도록 쟀다. x: 그림 테두리의 가운데, y: 바닥.
// box: 화면 속 테두리[왼쪽,오른쪽,아래], face: 화면에서 얼굴 자리[왼쪽,위,오른쪽,아래]의 비율(이름표와 하트)
const at=(k,box,x,y,face)=>({k,box,x,y,face});
const R=.00138,L=.00167,F=.0014325,standR=.00139,standL=.00167;
const loafR=at(.001223,[86,1572,1069],0,-.062,[.576,.085,.915,.527]),loafL=at(.001251,[88,1584,1087],.019,-.064,[.102,.084,.41,.538]);
const curlR=at(.0010955,[187,1456,1084],-.006,-.001,[.46,.27,.88,.8]),curlL=at(.0011,[129,1526,1086],0,-.001,[.07,.27,.5,.8]);
const sitR=at(R,[86,1116,1481],-.015,-.004,[.51,.04,.91,.34]),sitL=at(L,[90,997,1229],.013,-.011,[.11,.03,.5,.34]),sitF=at(F,[87,1049,1517],-.005,-.002,[.35,.1,.77,.38]);
const poses={
  walkR:at(.00125,[120,1794,1644],.004,0,[.63,.07,.92,.38]),walkL:at(.00126,[187,1931,1717],.018,0,[.08,.1,.32,.38]),
  walkR45:at(standR,[166,1253,1569],-.009,-.002,[.52,.1,.86,.38]),walkL45:at(standL,[220,1213,1390],.015,-.002,[.18,.15,.48,.42]),
  walkF:at(.00145,[270,1000,1513],.003,0,[.37,.1,.74,.38]),walkB:at(.0013,[236,969,1661],.001,0,[.28,.06,.74,.36]),
  sitR,sitL,sitF,washR:sitR,washL:sitL,washF:sitF,petSitF:sitF,loafR,loafL,petLoafR:loafR,petLoafL:loafL,curlR,curlL,petCurlR:curlR,petCurlL:curlL,
  // 봉지만큼 판이 넓다. 몸은 엎드린 자리 그대로다
  churuR:{...loafR,face:[.515,.085,.817,.495]},churuL:{...loafL,box:[319,1815,1087],face:[.218,.073,.486,.506]},
  // 기지개와 스크래쳐의 몸은 45° 서기 원화를 .8477배, .967배로 옮긴 것이다. 앞발을 딛고 선 자리에서 이어진다
  stretchR:at(standR/.8477,[149,1017,1396],.034,-.002,[.34,.15,.6,.42]),stretchL:at(standL/.967,[554,1489,1333],-.007,-.002,[.33,.13,.6,.4]),
  scratchR:at(standR/.8477,null,0,0,[.55,.22,.79,.46]),scratchL:at(standL/.967,null,0,0,[.27,.27,.47,.5]),
  drinkR:at(.56/423.98,null,0,0,[.61,.19,.88,.63]),drinkL:at(.56/424.85,null,0,0,[.12,.19,.43,.62])
};
// 땅콩: 치고 쫓기(chase)에서 앞발로 잡고 눈을 감은 순간 발차기(kick)로, 눈을 감고 코를 묻은 채 엎드린 자세로 이어진다
// run: 달리는 거리, body: 처음 선 자리의 초원 기준점, foot: 발선, hug: 발차기 화면의 가운데가 달리기를 마친 자리에서 떨어진 거리, rest: 그 뒤 아이의 자리(엎드린 얼굴이 이어지는 곳)
// toy: 품속 땅콩의 자리와 크기[발차기 화면의 x,y,폭,기울기], face·bow: 얼굴 자리와 가슴을 낮췄을 때 옮겨 가는 거리(화면 px)
const nutWide=.5438,nutBack=.137,nutLet=1.12;   // 땅콩의 폭, 땅콩이 발선보다 뒤에 놓인 거리, 놓아 준 땅콩까지의 거리
const gonNuts={R:{dir:1,wide:[175,976,684],k:standR/.8477,run:1137.797,body:521.5,foot:1436.2,reach:1290,kick:.001625,ground:1262,hug:.571,rest:.63,toy:[1363.2,1016.7,390.9,-.0775],face:[556,253,976,661],bow:[332,275]},
  L:{dir:-1,wide:[175,976,684],k:standL/.967,run:1075.102,body:566.1,foot:1433.7,reach:1304,kick:.001625,ground:1262,hug:.443,rest:.5,toy:[1364.1,1017,391.3,-.0767],face:[630,320,1004,700],bow:[198,308]}};
const nutCut=6.42,nutFrom=.62,nutTo=7,chaseTime=8.0999,chaseStop=4.95;
// 곤지의 쥐돌이: 낮아지며 씰룩이다 뛰어 한 번 튕기고, 다시 뛰어 잡는다(hunt). 자리 계산은 땅콩과 같이 쓰고 이름만 m을 붙여 나눈다
// body: 처음 선 자리의 초원 기준점, foot: 발선, toy: 처음 놓인 쥐돌이의 가운데(모두 화면 px), run: 두 번 뛴 거리, roll: 쥐돌이가 튕겨 간 거리, rest: 뛰기를 마친 자리에서 엎드린 얼굴이 이어지는 곳까지
const hindAt={R:[-.47,[.4,-.442],[.55,-.448],[.62,-.468],[.8,-.467],[.88,-.462],[1.68,-.455],[1.7,-.462]],L:[-.53,[.4,-.525],[.55,-.526],[.6,-.514],[.66,-.495],[.7,-.481],[.75,-.456],[.8,-.432],[.88,-.395],[1.68,-.381],[1.7,-.395]]};
const hindFix=(side,t)=>{const [to,...q]=hindAt[side];let i=1;while(i<q.length-1&&t>q[i][0])i++;const a=q[i-1],b=q[i],u=Math.max(0,Math.min(1,(t-a[0])/(b[0]-a[0])));return (to-a[1]-(b[1]-a[1])*u)/mice['m'+side].k*(1-smooth(t,1.7,1.77))};
const mice={mR:{dir:1,k:.00143,body:1004.5,foot:1604,toy:2707.5,run:1200,roll:500,rest:.555},mL:{dir:-1,k:.001417,body:954,foot:1604,toy:2712.9,run:1200,roll:500,rest:.523},
  sR:{dir:1,k:.0064/4.585/.94,body:1203,foot:1552,toy:2545.65,from:0,run:1160,roll:560,rest:.132,caught:3.22,box:[700,1705]},sL:{dir:-1,k:.0064/4.713/.918,body:1164.6,foot:1552,toy:2510.9,from:0,run:1160,roll:560,rest:.06,caught:3.22,box:[660,1665]}};
Object.assign(mice,{jR:{dir:1,k:.0015527,body:1323,foot:1973,toy:2407.77,from:0,run:1160,roll:560,rest:-.063,caught:3.22,tail:1.7,box:[842,1804]},jL:{dir:-1,k:.0015543,body:1329,foot:1970,toy:2442.85,from:0,run:1160,roll:560,rest:-.112,caught:3.22,tail:1.7,box:[848,1810]}});
Object.assign(mice,{"rR":{"dir":1,"k":0.0014006,"body":1267.4,"foot":1591.7,"toy":2628.06,"from":0,"run":1160,"roll":560,"rest":0,"caught":3.22,"time":6,"back":0.125,"box":[734,1801]},"rL":{"dir":-1,"k":0.0014005,"body":1229,"foot":1592.6,"toy":2649.8,"from":0,"run":1160,"roll":560,"rest":0,"caught":3.22,"time":6,"back":0.128,"box":[696,1762]}});
const hunters={gon:['mR','mL'],ses:['sR','sL'],jam:['jR','jL'],ral:['rR','rL']},leapers=new Set(['gon','ses','jam','ral']);   // 쥐돌이 사냥 화면이 있는 아이. from: 화면이 처음 쥐돌이에 더해 둔 거리
export const mouseScale=id=>({ses:.493,jam:.517,ral:.466}[id]??.474)/.88;const mouseTime=5.4,mouseCaught=3.19;
const mousePlay=side=>'hunt'+side[1];
export const nutSides=(k,id)=>k==='peanut'?['R','L']:[...hunters[id]??hunters.gon];
// 놀이 중 쥐돌이의 자리. x: 아이가 처음 선 자리에서 앞으로, y: 높이, turn: 구른 각도, flat: 앞발에 눌린 정도
export function mouseAt(side,p){const n=mice[side];return {x:(n.toy+p.toy[0]-(n.from??60)-n.body)*n.k,y:-p.toy[1]*n.k,turn:-n.dir*p.toy[2],flat:1-p.press/166.5}}
// 땅콩에서 본 자리들: 서는 곳, 달린 뒤 아이가 쉬는 곳, 놓아 준 땅콩. 앞쪽(+)이 달리는 쪽이다
// 품에서 굴러 나오는 땅콩. 땅에 닿는 점은 돌아간 윤곽의 가장 낮은 곳이다.
// 왼쪽은 품속의 얼굴이 뒤쪽(오른쪽)에 있어 반 바퀴만 굴러 놓여 있던 방향으로 돌아온다. 뒤집은 그림은 땅콩이 곧게 선 순간에 원래 그림으로 바꾼다
const nutRim=[[279,-284],[630,-236],[664,-164],[526,-60],[518,20],[439,148],[292,212],[-98,216],[-276,296],[-433,276],[-560,168],[-583,80],[-539,-56],[-401,-168]].map(p=>p.map(v=>v/1536));
const nutLow=r=>Math.max(...nutRim.map(([x,y])=>x*Math.sin(r)+y*Math.cos(r)));
export function nutRoll(side,t,id){
  const own=LOOK[id]?.nuts?.[side]?.kick?LOOK[id]:LOOK.gon,nutWide=own.nutWide,n=own.nuts[side],u=Math.min(1,t/.85),go=1-(1-u)**2,[tx,ty,w,tilt]=n.toy,from=n.hug-n.rest+(tx-1155)*n.kick,size=(w*n.kick+(nutWide-w*n.kick)*go)/nutWide;
  const turn=tilt+((n.dir<0?Math.PI:2*Math.PI)-tilt)*go,flip=n.dir<0&&turn<Math.PI/2,floor=nutLow(n.dir<0&&!flip?Math.PI-turn:turn)*nutWide*size,high=(n.ground-ty)*n.kick,fall=Math.min(1,t/.26);
  return {done:u===1,x:from+(nutLet-from)*go,y:Math.max(floor,high-(high-floor)*fall*fall),turn:n.dir>0?-turn:flip?turn:turn-Math.PI,flip,size};
}
const gonLow={stretchR:[.5,.57,.76,.84],stretchL:[.2,.57,.46,.84]};
// 발이 닿는 점[화면 x,y]과 스크래쳐 판에서 그 점이 놓인 자리[판 가운데에서 오른쪽으로, 윗줄에서 아래로] (판 원화 1774×887)
const gonTray={R:[[971,1261],[41,423]],L:[[913,1253],[-7,415]]};
// 컵 가운데와 바닥의 화면 자리. 컵은 초원에 놓인 것을 쓴다
const gonMug={R:[1334.4,1057.2],L:[377.4,1058.3]};
const licks=[[1.75,.42],[2.24,.42],[2.72,.4],[3.2,.42],[4.02,.42],[4.5,.4],[4.98,.42],[5.47,.44]];
export const codeTimes={churu:8.4,wash:8.6,scratch:5.4,sip:9.2};
const petTime=4.12,roomMB=matchMedia('(pointer:coarse)').matches?80:160;   // 연 그림의 한도. 휴대폰은 작게 잡는다
export const gonPace=.6;                      // 보폭이 짧은 아이의 걷는 속도

const strides=['walkR','walkL','walkL45','walkR45','walkF','walkB'],stands={100:'walkR',101:'walkL',105:'walkL45',109:'walkR45',113:'walkF',117:'walkB'};
// 옛 그림의 번호가 보는 쪽. 잼잼은 옛 엎드린 그림과 자는 그림의 좌우가 다른 아이와 반대다
const still={0:'sitR',16:'sitR',72:'sitR',70:'sitL',71:'sitF',1:'loafR',17:'loafR',80:'loafL',81:'loafL',2:'curlR',82:'curlL'};
const jamStill={0:'sitF',16:'sitF',72:'sitR',70:'sitL',1:'loafL',17:'loafL',80:'loafR',81:'loafR',2:'curlL',82:'curlR'};

// 잼잼·쎄쎄: 확정 화면들이 함께 쓰는 한 칸(머리 94칸)을 곤지와 같은 초원 길이로 놓는다. px는 화면에서 한 칸이 차지하는 화소 수다
const unit=.0064,by=(px,box,face,x=0,y=-.002)=>at(unit/px,box,x,y,face),nest=.0010967,drop=-.063;
function looks(p){return {...p,washR:p.sitR,washL:p.sitL,washF:p.sitF,petSitF:p.sitF,petLoafR:p.loafR,petLoafL:p.loafL,petCurlR:p.curlR,petCurlL:p.curlL}}
const chased=(dir,run,body,foot,reach,face,bow,wide)=>({dir,k:unit/3.95,run,body,foot,reach,face,bow,wide});
// 랄은 귀 끝~턱이 88칸으로 다른 아이보다 작다. 45° 화면들의 얼굴은 서기와 1:1이라 배율도 하나다
const ralStill={...still,0:'sitF',16:'sitF'},ralR=(...a)=>by(4.571,...a);
const ralNut=(...a)=>({...chased(...a),k:unit/(4.571*.9826)});
const LOOK={
  gon:{poses,nuts:gonNuts,low:gonLow,tray:gonTray,mug:gonMug,still,sip:{R:.88,L:.76},stride:.474,nutWide,back:nutBack,cup:1},
  jam:{poses:looks({
      walkR:by(4.375,[97,1568,1917],[.71,.31,.9,.54]),walkL:by(4.375,[189,1620,1916],[.11,.31,.29,.54]),
      walkR45:by(4.27,[119,1207,1959],[.557,.32,.85,.524]),walkL45:by(4.27,[148,1225,1957],[.15,.32,.443,.524]),
      walkF:by(4.68,[216,751,2172],[.245,.31,.757,.516]),walkB:by(4.68,[219,745,2182],[.27,.316,.72,.5]),
      sitR:by(4.558,[176,1068,1479],[.503,.064,.86,.347]),sitL:by(4.577,[145,1049,1479],[.14,.057,.49,.347]),sitF:by(4.56,[157,1018,1523],[.255,.069,.694,.346]),
      loafR:by(4.828,[187,1493,1036],[.6,.187,.865,.57],0,drop),loafL:by(4.831,[168,1462,1032],[.12,.136,.377,.56],0,drop),
      churuR:by(4.828,[187,1493,1036],[.551,.187,.794,.57],0,drop),churuL:by(4.831,[329,1623,1032],[.2,.136,.432,.56],0,drop),
      curlR:at(nest,[94,1569,1037],0,-.001,[.517,.15,.949,.754]),curlL:at(nest,[89,1580,1046],0,-.001,[.062,.15,.484,.754]),
      stretchR:by(3.885,[94,1046,1702],[.41,.3,.641,.523],.026),stretchL:by(3.885,[529,1465,1701],[.368,.3,.6,.523],-.029),
      scratchR:by(4.06,null,[.55,.384,.783,.585]),scratchL:by(4.06,null,[.22,.384,.444,.585]),
      drinkR:by(4.558,null,[.543,.171,.812,.62]),drinkL:by(4.577,null,[.186,.168,.463,.615])}),
    nuts:{R:{...chased(1,1188.367,-93,1752,660.8,[-13,560,359,953],[218,283],[-557,359,290]),...{kick:.00168,ground:1263,hug:.387,rest:.439,toy:[1364.6,1064.7,299.7,.0444],lay:[1352,606,1697,1002],box:[561,1744]}},L:{...chased(-1,1198.631,-85,1752,660.8,[-7,555,343,953],[218,290],[-557,359,290]),...{kick:.00168,ground:1263,hug:.379,rest:.373,toy:[1363.5,1064.9,300.7,.0479],lay:[1349,610,1695,1003],box:[559,1744]}}},
    low:{stretchR:[.56,.676,.824,.895],stretchL:[.17,.678,.436,.9]},
    tray:{R:[[769,1735],[0,424]],L:[[921,1735],[0,424]]},mug:{R:[1249.8,1048.6],L:[464.6,1048.6]},still:jamStill,sip:{R:.974,L:.878},stride:.479,nutWide:.5373,back:0,cup:1.073,
    nest:{R:[.2685,.8365],L:[.7306,.8363]}},
  ses:{poses:looks({
      walkR:by(4.2447,[229,1508,1379],[.68,.12,.908,.4]),walkL:by(4.2447,[145,1424,1377],[.0875,.12,.33,.4]),
      walkR45:by(4.585,[212,1251,1564],[.592,.18,.872,.428]),walkL45:by(4.713,[160,1238,1564],[.128,.18,.408,.428]),
      walkF:by(4.6,[382,876,1595],[.333,.16,.654,.406]),walkB:by(4.75,[376,885,1586],[.334,.133,.664,.387]),
      sitR:by(4.585,[97,985,1381],[.517,.024,.869,.316]),sitL:by(4.713,[178,1052,1417],[.159,.048,.505,.34]),sitF:by(4.6,[145,975,1480],[.337,.062,.678,.332]),
      loafR:by(4.585,[201,1365,1026],[.583,.235,.825,.61],0,drop),loafL:by(4.713,[242,1473,1029],[.16,.218,.395,.61],0,drop),
      churuR:by(4.585,[201,1365,1026],[.561,.235,.794,.61],0,drop),churuL:by(4.713,[355,1586,1029],[.213,.218,.434,.61],0,drop),
      curlR:at(nest,[138,1520,1001],0,-.001,[.549,.159,.923,.754]),curlL:at(nest,[126,1528,1007],0,-.001,[.079,.159,.459,.754]),
      stretchR:by(4.264,[111,1066,1299],[.412,.102,.624,.403],-.0434),stretchL:by(4.255,[741,1702,1295],[.411,.124,.617,.416],.0454),
      scratchR:by(4.06,null,[.508,.31,.72,.54]),scratchL:by(4.06,null,[.315,.31,.531,.54]),
      drinkR:at(.56/399.18,null,0,0,[.579,.216,.804,.634]),drinkL:at(.56/410.29,null,0,0,[.194,.204,.427,.628])}),
    nuts:{R:{...chased(1,1137.714,-134.3,1412,641.35,[-27.3,332,314.7,722],[114.3,245],[-604,314.7,323.3]),...{kick:.0017,ground:1270,hug:.364,rest:.243,toy:[1352.1,1075.3,232,-.0175],lay:[1332,642,1664,1026],box:[590,1700]}},L:{...chased(-1,1137.714,-173.3,1412,649.47,[-60.3,332,266.7,703],[104.3,255],[-604,314.7,323.3]),...{kick:.00165,ground:1270,hug:.41,rest:.242,toy:[1357,1077,236.3,-.0044],lay:[1327,636,1654,1020],box:[578,1720]}}},
    low:{stretchR:[.537,.566,.768,.84],stretchL:[.24,.566,.48,.82]},
    tray:{R:[[851,1401],[0,400]],L:[[887,1401],[0,400]]},mug:{R:[1263.9,1046],L:[444.9,1047]},still,sip:{R:.79,L:.747},stride:.479,nutWide:.5373,back:0,cup:1,
    nest:{R:[.2765,.836],L:[.7241,.8366]}},
  // 물 마시기·스크래쳐·땅콩은 확정 화면이 아직 없다. 물과 스크래쳐는 옛 그림을 쓰고 땅콩은 받지 않는다
  ral:{poses:looks({
      walkR:by(4.476,[127,1456,1370],[.678,.13,.905,.393]),walkL:by(4.539,[147,1499,1378],[.091,.128,.316,.4]),
      walkR45:ralR([216,1269,1408],[.567,.122,.828,.391]),walkL45:ralR([267,1313,1409],[.18,.125,.435,.394]),
      walkF:by(5.079,[356,906,1589],[.326,.125,.68,.386]),walkB:by(5.203,[354,906,1588],[.31,.123,.7,.386]),
      sitR:ralR([96,974,1281],[.52,.055,.891,.349]),sitL:ralR([137,1013,1281],[.14,.066,.501,.361]),sitF:by(5.32,[147,1042,1503],[.267,.078,.682,.363]),
      loafR:ralR([231,1337,1017],[.566,.275,.801,.631],0,drop),loafL:ralR([321,1420,1016],[.195,.279,.425,.636],0,drop),
      churuR:ralR([231,1337,1017],[.566,.275,.801,.631],0,drop),churuL:ralR([321,1420,1016],[.195,.279,.425,.636],0,drop),
      curlR:at(.001067,[150,1536,1001],0,-.001,[.523,.164,.926,.73]),curlL:at(.001067,[106,1514,1002],0,-.001,[.065,.206,.457,.73]),
      stretchR:ralR([104,1136,1349],[.404,.089,.621,.38],-.004),stretchL:ralR([713,1742,1352],[.397,.094,.609,.385],-.012),
      drinkR:at(.56/397.71,null,0,0,[.554,.246,.78,.631]),scratchR:ralR(null,[.55,.255,.795,.5]),scratchL:ralR(null,[.205,.255,.45,.5])}),tray:{R:[[845,1407],[0,400]],L:[[872,1407],[0,400]]},mug:{R:[1233.8,1045.8]},sip:{R:.75},cup:1,
    low:{stretchR:[.53,.618,.774,.893],stretchL:[.226,.612,.469,.893]},still:ralStill,stride:.448,nutWide:.4725,back:0,
    nuts:{R:ralNut(1,1292.857,-113.5,1752,652.894,[-11,549,372,946],[223,282],[-620,372,295]),L:ralNut(-1,1292.857,-161.1,1752,652.894,[-23,552,351,950],[232,286],[-655,351,315])},
    nest:{R:[.2953,.8372],L:[.7184,.8372]}}
};
// 땅콩에서 본 자리들: 서는 곳, 달린 뒤 아이가 쉬는 곳, 놓아 준 땅콩. 앞쪽(+)이 달리는 쪽이다
// 발차기 화면이 확정된 아이(곤지)만 안고 눕는다. 다른 아이는 쫓기 화면의 끝처럼 일어서서 마치고, 땅콩은 앞에 놓인다
export const nutPath=(side,id)=>{
  if(mice[side]){const n=mice[side],stand=(n.toy-n.body)*n.k;return {dir:n.dir,stand,back:n.back??0,end:n.run*n.k+n.rest-stand,toy:n.roll*n.k,roll:false,stop:n.caught??mouseCaught,time:n.time??mouseTime,body:[1.1,1.3],tail:n.tail??1.18}}
  const l=LOOK[id]?.nuts?LOOK[id]:LOOK.gon,n=l.nuts[side],far=(n.reach-n.body)*n.k,end=n.run*n.k+(n.rest??0)-far;
  return {dir:n.dir,stand:far,back:l.back,end,toy:end+(n.kick?nutLet:far),roll:!!n.kick,stop:n.kick?nutCut:chaseStop,time:n.kick?nutCut+nutTo-nutFrom:chaseTime,body:n.kick?[1.1,1.3]:[.85,1.7],tail:.8}};
export const nutScale=id=>(LOOK[id]??LOOK.gon).nutWide/.76,cupScale=id=>LOOK[id]?.cup??1,sipSide=(id,side)=>LOOK[id].sip[side];
export const coded=id=>id in LOOK;
const near={walkR:['walkR45','walkF'],walkL:['walkL45','walkF'],walkR45:['walkR','walkF'],walkL45:['walkL','walkF'],walkF:['walkR45','walkL45'],walkB:['walkR','walkL']};   // 못 받은 걸음 대신 쓸 걸음
function keyOf(n,id){
  if(n>=120&&n<168)return strides[(n-120)>>3];
  if(n>=45&&n<=48)return id==='jam'?'washF':'washR';if(n>=73&&n<=76)return 'washL';if(n>=83&&n<=86)return id==='jam'?'washR':'washF';
  if(n>=87&&n<=91)return 'stretchR';if(n>=92&&n<=96)return 'stretchL';
  return stands[n]??LOOK[id].still[n];
}
const smooth=THREE.MathUtils.smoothstep;
const earAt=t=>{const b=(t+3.4)%5.6;return b<.34?Math.sin(Math.PI*b/.34)**2:0},earSide=t=>Math.floor((t+3.4)/5.6)%2;
const blinkAt=t=>{const b=(t+2.1)%4.3,e=v=>v*v*(3-2*v);return b<.11?e(b/.11):b<.16?1:b<.33?1-e((b-.16)/.17):0};

let stage=null;
// 여는 줄. 한 번에 하나씩 열되 급한 것부터 연다. 0: 지금 화면에 쓸 것, 1: 받은 선물에 쓸 것, 2: 자주 걷는 세 방향, 3: 미리 여는 것
const line=[];let opening=null;
const urgent=(p,rank,time)=>{if(!p)return p;if(p.asked!==time||rank<p.rank){p.rank=rank;p.asked=time}return p};let lately=0,begun=false;
const rankOf=p=>lately-p.asked<.5?p.rank:Math.max(p.rank,3);   // 더 찾지 않는 그림은 뒤로 물린다
function lineUp(p,run){return new Promise((ok,no)=>{line.push({p,run,ok,no});queueMicrotask(nextUp)})}
// 풀밭이 온 뒤에 네 아이가 처음 보일 그림을 받기 시작한다. 풀밭이 늦으면 4초만 기다린다
let field=false;
export function firstLooks(){if(field)return;field=true;for(const id of ['jam','gon','ses','ral'])early('/meadow/'+id+'/walkF.js');nextUp()}
let poseLost=false;export const posesLost=()=>poseLost;   // 새 자세를 하나라도 받지 못했는지
export const posesBusy=()=>!!stage&&(!!opening||line.length>0);   // 새 자세를 받거나 여는 중인지
function nextUp(){
  if(!field||opening||!line.length)return;let i=0;for(let j=1;j<line.length;j++)if(rankOf(line[j].p)<rankOf(line[i].p))i=j;
  const q=opening=line.splice(i,1)[0];q.run().then(q.ok,q.no).finally(()=>{opening=null;nextUp()});
}
const walkOf={40:'walkR',100:'walkL',104:'walkL45',108:'walkR45',112:'walkF',116:'walkB'};
const often=['walkF','walkL45','walkR45'];   // 자주 걷는 세 방향은 다른 것을 다 치운 뒤에만 치운다. 네 아이 것을 모두 붙잡으면 191MB라 휴대폰 한도(120MB)를 넘는다
const all=new Set();                          // 열어 둔 자세 전부. 오래 안 쓴 것부터 치운다
export function useRenderer(renderer){
  setTimeout(firstLooks,4000);begun=true;setInterval(()=>{if(!stage&&!renderer.getContext().isContextLost())try{stage=makeStage(renderer)}catch{}},3000);try{stage=makeStage(renderer)}catch{stage=null}
  renderer.domElement.addEventListener('webglcontextlost',()=>{for(const p of all)p.gone();all.clear();stage=null});
  renderer.domElement.addEventListener('webglcontextrestored',()=>{try{stage=makeStage(renderer)}catch{stage=null}});
}
const material=()=>new THREE.ShaderMaterial({
  transparent:true,side:THREE.DoubleSide,forceSinglePass:true,toneMapped:false,depthTest:false,depthWrite:false,
  blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
  uniforms:{page:{value:null},rect:{value:new THREE.Vector4()},tint:{value:null},flip:{value:0},breath:{value:new THREE.Vector4()}},
  vertexShader:'uniform float flip;varying vec2 v;void main(){v=vec2(mix(uv.x,1.-uv.x,flip),uv.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform sampler2D page;uniform vec3 tint;varying vec2 v;void main(){vec4 s=texture2D(page,v,-.5);gl_FragColor=vec4(s.rgb*mix(vec3(1.),tint,.22),s.a);}'
});

export function giveCode(c){
  const id=c.art.id,look=LOOK[id],{poses,nuts,low,tray,mug,stride}=look;let ever=false;
  const open=new Map(),lost=new Set(),tries=new Map(),old=c.mesh.material,own=material();own.uniforms.tint.value=old.uniforms.tint.value;
  let lastTime=null,amount=0,last=null,held=null,petAt=null,petKey=null,late=false,eyeNow=0,drawnAt=-1,drawnKey='',wanted=[];
  // 한 번에 하나씩 연다. 그래야 여러 자세를 준비하느라 화면이 멈추지 않는다
  function get(key,time){
    let p=open.get(key);
    if(!p&&stage){
      const from=stage;p={used:time,ready:null,failed:false};p.gone=()=>{open.delete(key);drawnKey='';c.fresh=c.mesh.visible=false;for(const k of ['scratch','churu','bowl','nut','mouse'])if(c.art[k]?.code)c.art[k]=null};open.set(key,p);all.add(p);
      p.rank=3;p.asked=time;p.task=lineUp(p,async()=>{if(from!==stage||open.get(key)!==p)return;const made=await from.open('/meadow/'+id+'/'+key+'.js'+(tries.has(key)?'?again='+tries.get(key):''));if(from!==stage||open.get(key)!==p){if(from===stage)made.close();return}p.ready=made;lost.delete(key);tries.delete(key);if(strides.includes(key))ever=true})
        .catch(()=>{p.failed=true;poseLost=true;lost.add(key);const n=(tries.get(key)??0)+1;tries.set(key,n);setTimeout(()=>{if(open.get(key)===p){open.delete(key);all.delete(p)}},[3,6,12][n-1]*1000||15000)});
    }
    if(p)p.used=time;return p;
  }
  function sweep(time){
    for(const [key,p] of open)if(p.ready&&key!==drawnKey&&time-(p.seen??-1)>.5)p.ready.rest();   // 방금까지 보이던 판은 잠깐 두어, 두 자세를 오갈 때 다시 만들지 않는다
    let sum=0;for(const p of all)sum+=p.ready?.bytes??0;
    for(const [key,p] of [...open].sort((a,b)=>often.includes(a[0])-often.includes(b[0])||a[1].used-b[1].used)){if(sum<=roomMB*1e6)break;if(!p.ready||key===drawnKey||wanted.includes(key)||time-p.used<3)continue;sum-=p.ready.bytes;p.ready.close();open.delete(key);all.delete(p)}
  }
  // 곧 할 자세를 미리 연다
  function ahead(key,time){
    if(drawnKey){let all3=0;for(const p of all)all3+=p.ready?.bytes??0;if(all3<roomMB*.85e6)for(const k of often)if(open.has(k)?!open.get(k).ready:![...open.values()].some(p=>!p.ready&&!p.failed)){urgent(get(k,time),2,time);break}}
    const side=/L(45)?$/.test(key)?'L':'R',next=key.startsWith('walk')?['walkF','walkL45','walkR45',key==='walkL45'?'walkL':'walkR','sit'+(key==='walkF'||key==='walkB'?'F':side)]
      :key.startsWith('sit')||key.startsWith('wash')?['wash'+key.at(-1),'loaf'+(key.endsWith('F')?c.restSide===105?'L':'R':side),'walkF','walk'+(key.endsWith('F')?'R':side)+'45']
      :/^(pet)?loaf/i.test(key)?['petLoaf'+side,'curl'+side,'stretch'+side,'walk'+side+'45']:/curl/i.test(key)?['petCurl'+side,'loaf'+side,'stretch'+side]:['sit'+side,'loaf'+side,'walk'+side+'45'];
    for(const k of c.transition??[])if(keyOf(k[0],id))next.unshift(keyOf(k[0],id));
    let sum=0;for(const p of all)sum+=p.ready?.bytes??0;   // 자리가 차면 바로 이어질 자세만 연다
    for(const k of next)if(!poses[k])continue;else if(all.size<40&&(sum<roomMB*.85e6||c.transition?.length)&&!open.has(k)&&[...open.values()].every(p=>p.ready||p.failed)){get(k,time);break}else if(open.has(k)&&c.transition?.length)get(k,time);
  }
  const sideOf=()=>c.scratchView===104||c.scratchView===100||c.scratchView==null&&(c.view===100||c.view===104)?'L':'R';
  let waitFrom=null;
  // 지금 자세의 그림이 없을 때 대신할 확정 그림. 이미 받은 것만 고른다
  function standIn(key){
    const side=/L(45)?$/.test(key??drawnKey)?'L':'R',o=side==='L'?'R':'L',moving=(c.state==='walk'||c.state==='hop')&&!c.transition?.length;
    const list=moving?[...near[key]??[],...strides]:/^(pet)?(loaf|curl)|^(stretch|churu)/i.test(key??'')?['loaf'+side,'sit'+side]:[];
    return [...list,drawnKey,'sit'+side,'sitF','sit'+o,'loaf'+side,'loaf'+o,...strides].find(k=>/^(walk|sit|loaf)/.test(k)&&open.get(k)?.ready);
  }
  const frameOf=(key,moving)=>key.startsWith('walk')?moving?120+8*strides.indexOf(key):+Object.keys(stands).find(n=>stands[n]===key):+Object.keys(look.still).find(n=>look.still[n]===key);
  const code={
    // 확정 화면을 한 번이라도 열었는지. 자세를 고르는 규칙이 중간에 바뀌지 않게 한다
    get live(){return ever},
    get ready(){return !!stage&&strides.some(k=>open.get(k)?.ready)},
    // 선물은 그 동작을 다 연 뒤에 시작한다. 못 열면 false를 돌려주고 옛 그림을 쓴다
    prepare(kind,time){
      if(!stage)return false;
      if(kind==='scratch'&&c.art.scratch?.coded)c.art.scratch=null;   // 앞서 다른 쪽으로 준비한 표시를 지운다
      const keys=kind==='scratch'?['scratch'+sideOf()]:kind==='churu'?['churuL','churuR']:kind==='bowl'?['drink'+(c.sipLeft?'L':'R')]:kind==='peanut'?['chase'+c.nutSide,...nuts[c.nutSide]?.kick?['kick'+c.nutSide]:[]]:code.hunts&&mice[c.nutSide]&&(kind==='mouse'||kind==='toy')?[mousePlay(c.nutSide),'walk'+c.nutSide[1]+'45','loaf'+c.nutSide[1]]:null;   // 돌아서는 그림과 잡고 나서 엎드리는 그림까지 열어 둔다
      if(!keys||c.act||kind==='scratch'&&!tray?.[sideOf()]||kind==='bowl'&&!mug||kind==='peanut'&&!nuts)return false;   // 화면이 없는 동작은 옛 그림으로 한다
      wanted=keys;               // 선물까지 걸어가는 동안 치우지 않는다
      const list=keys.map(k=>urgent(get(k,time),1,time)),name=kind==='peanut'?'nut':kind==='toy'?'mouse':kind,play=name==='nut'||name==='mouse';
      if(kind==='scratch')c.art.scratch={view:keys[0].endsWith('L')?104:108,coded:true};else c.art[name]??={code:true};
      if(list.every(p=>p?.ready))return true;
      const pending=Promise.allSettled([...list.map(p=>p.task),c.art.pending]).then(()=>{if(c.art.pending===pending)c.art.pending=null;if(list.some(p=>p.failed))c.art[name]=null});
      c.art.pending=pending;return true;
    },
    has:key=>!!open.get(key)?.ready,missing:key=>lost.has(key),
    // 새 그림을 못 연 적이 있거나 열 수 없는 화면인지. 이때만 옛 그림이 필요하다
    get missed(){return begun&&!stage||lost.size>0},
    walks:view=>!!open.get(walkOf[view])?.ready,   // 새로 찾지 않고 보기만 한다
    // 그쪽으로 걸을 그림이 준비됐는지. 끝내 못 연 그림은 기다리지 않는다
    steps(view){
      if(stage&&!c.fresh)return false;   // 정면으로 선 첫 그림으로 나타난 뒤에 걷기 시작한다
      if(!stage)return false;   // 첫 화면이 막 뜬 순간에는 준비가 시작될 때까지 기다린다
      const time=lastTime??0,key=walkOf[view];
      if(!key||urgent(get(key,time),0,time)?.ready){waitFrom=null;return true}
      if(!lost.has(key)){waitFrom=null;return false}waitFrom??=time;return time-waitFrom>4&&near[key].some(k=>open.get(k)?.ready);
    },
    // 지금 화면에 나온 그림의 이름. 옛 그림을 쓰는 중이면 null
    get shown(){return c.mesh.material===own?drawnKey:null},
    nuts:!!nuts,sips:mug?mug.L?'LR':'R':'',       // 땅콩과 물 마시기 화면이 있는 아이
    leapReady:side=>leapers.has(id)&&!!open.get('hunt'+side)?.ready,
    leapLost:side=>!stage||['hunt'+side,'walk'+side+'45'].some(k=>open.get(k)?.failed),
    hunts:id in hunters,            // 쥐돌이 사냥 화면이 있는 아이
    nutted(side){if(mice[side])return this.has(mousePlay(side));return this.has('chase'+side)&&(!nuts[side].kick||this.has('kick'+side))},
    probe:(side,t)=>open.get(mousePlay(side))?.ready?.probe(t),
    // 땅콩이나 쥐돌이를 쫓아 처음 선 자리에서 나아간 거리(초원 길이)
    ran(side,t){if(mice[side])return (code.probe(side,t)?.move[0]??0)*mice[side].k;const n=nuts[side],p=open.get('chase'+side)?.ready;if(!n.kick)return (t<chaseStop?p?.probe(t).cat??0:n.run)*n.k;return (t<nutCut?(p?.probe(t).cat??0):n.run)*n.k+(t<nutCut?0:n.rest)},
    // true: 그렸다. null: 앞 그림을 그대로 둔다
    draw(time,frameFor,lids){const done=code.paint(time,frameFor,lids);if(done!==false)return done;const key=stage&&standIn(code.asked);return key?code.paint(time,frameFor,lids,key):null},
    paint(time,frameFor,lids,instead){
      if(!stage)return false;
      const a=instead?null:c.act,kind=a?.g.k,turning=!!c.transition?.length,t=time+c.index*2.37,dt=Math.min(.05,time-(last??time));last=lastTime=lately=time;
      let key,s,frame,shell=null;
      if(instead){key=instead;frame=frameOf(key,c.state==='walk'||c.state==='hop')}
      else if(!turning&&kind==='churu'&&a.snack){key=a.snack===80?'churuL':'churuR';s={t:Math.min(a.t,8.39)};frame=13}
      else if(!turning&&kind==='scratch'){if(!tray||id==='ral'&&!c.art.scratch?.coded)return false;key=c.art.scratch?.view===104?'scratchL':'scratchR';s={t:Math.min(a.t,codeTimes.scratch-.001)};frame=49}
      else if(!turning&&kind==='bowl'){if(!a.sip)return false;key='drink'+a.sip;s={t:Math.min(a.t,codeTimes.sip-.001)};frame=12}
      else if(!turning&&kind==='peanut'){if(!a.nut)return false;const lie=!!nuts[a.nut].kick&&a.t>=nutCut;key=(lie?'kick':'chase')+a.nut;s={t:lie?Math.min(a.t-nutCut+nutFrom,nutTo):Math.min(a.t,chaseTime)};frame=lie?53:57}
      else if(!turning&&mice[a?.nut]){key=mousePlay(a.nut);s={t:Math.min(a.t,(mice[a.nut].time??mouseTime)-.001)};frame=54}
      else if(!turning&&c.hop?.leap){const l=c.hop.leap;key='hunt'+l.side;s={t:l.t,fx:l.land&&id==='gon'?hindFix(l.side,l.t):0,calm:l.calm,tb:l.tb,ts:l.ts};frame=54}
      if(!c.goal&&!a)wanted=[];
      const nestTo=c.hop?.nest??(c.goal?.k==='house'?c.goal:null);if(nestTo){const r=nestTo.m.userData.entryRight;wanted=['walkB',r?'curlL':'curlR','walkF'];for(const k of wanted)get(k,time)}
      if(c.climbs&&leapers.has(id)){wanted=['hunt'+c.climbs,'walk'+c.climbs+'45','loaf'+c.climbs];for(const k of wanted)urgent(get(k,time),1,time)}
      if(c.leaves&&leapers.has(id))for(const k of ['hunt'+c.leaves,'walk'+c.leaves+'45']){const p=get(k,time);if(c.hop)urgent(p,1,time)}   // 타워로 걸어갈 때 미리 연다. 내려오려고 서 있으면 먼저 연다
      if(tray&&kind!=='scratch'&&c.goal?.k!=='scratch'&&(id!=='ral'||c.art.scratch?.coded))c.art.scratch=null;
      if(key)code.asked=key;const s0=!!s;
      if(!key){
        frame=frameFor(c,time);key=code.asked=keyOf(frame,id);
        if(c.petFront!=null||!key||kind&&kind!=='house'&&!turning&&a.t>0&&kind!=='churu'&&kind!=='scratch'&&kind!=='bowl'&&!look.still[frame])return false;
        if(kind==='house'&&!turning&&key.startsWith('curl'))shell=a.g.m;
      }
      const lid=lids(frame),going=frame>=120;
      amount=Math.max(0,Math.min(1,amount+(going?dt:-dt)/.35));
      if(!s){
        const ear={ear:earAt(t),es:earSide(t)},blink=Math.max(blinkAt(t),lid,key.startsWith('sit')&&!(id==='gon'&&key==='sitF')?c.petLid||0:0);
        const w=c.wink;let eye=blink;if(w){const now=performance.now()/1000,past=Math.min(.25,now-(w.at??now)),lie=key.startsWith('loaf');w.at=now;if(w.go){w.u=Math.min(w.u+past,lie?w.lie?9:.12:.1);w.lie=lie}else{w.t=(w.t??0)+dt;const e=w.t-.3;ear.ear=e>0&&e<.6?Math.sin(Math.PI*(e%.3)/.3)**2:0;ear.es=e<.3?0:1}eye=w.u<.05?w.u/.05:w.u<.16?1:Math.max(0,1-(w.u-.16)/.06);if(w.u>2.6&&!blinkAt(t))c.wink=null}
        if(w&&key.startsWith('walk'))s={p:0,a:0,t,...ear,blink:eye,low:0};
        else if(w&&key.startsWith('loaf'))s={t,...ear,blink:eye};
        else if(key.startsWith('walk'))s={p:c.step/stride,a:amount,t,...ear,blink,low:c.hop?.low??0};
        else if(key.startsWith('wash')){const n=codeTimes.wash;s={t:(n-c.groomT%n)%n}}
        else if(key.startsWith('stretch'))s={t:Math.min(2.399,Math.max(0,2.4-c.t))};
        else if(shell)s={t:time,ear:0,blink:0};
        else{
          // 엎드렸거나 자는 아이(잼잼·쎄쎄는 앞을 보고 앉았을 때도)를 쓰다듬으면 확정된 쓰다듬기 한 번을 끝까지 한다
          const lie=/^(loaf|curl)/.test(key)||key==='sitF'&&!!poses.petSitF;
          if(petAt!=null&&petKey===key&&c.state==='idle'&&!turning){petAt+=dt;if(petAt>=petTime)petAt=c.petted>0?0:id==='gon'&&key==='sitF'&&blinkAt(t)?petTime-.001:null}
          else petAt=lie&&c.petted>0&&c.state==='idle'&&!turning&&!blinkAt(t)?0:null;
          petKey=key;c.petKeep=petAt!=null&&key==='sitF';
          if(petAt!=null){const name='pet'+key[0].toUpperCase()+key.slice(1);if(get(name,time)?.ready){key=name;s={t:petAt};c.t=Math.max(c.t,petTime-petAt+.2)}else petAt=null}
          s??={t,...ear,blink:key.startsWith('loaf')&&c.pose==='curl'&&turning?Math.max(blink,smooth(.28-c.transition[0][1],.02,.22)):blink};
        }
      }
      const eyed=/^(walk|sit|loaf)[FBRL]/,calmly=!s0&&!going&&!shell&&!c.hop&&!c.wink,before=()=>calmly&&eyed.test(drawnKey)&&open.get(drawnKey)?.ready?open.get(drawnKey):null;let stayed=false;
      const again=()=>{key=drawnKey;stayed=true;s={t,ear:earAt(t),es:earSide(t),blink:eyeNow,...key.startsWith('walk')?{p:c.step/stride,a:amount,low:0}:{}}};   // 앞 그림을 그 자리에서 이어 그린다
      let p=urgent(get(key,time),0,time);ahead(key,time);sweep(time);
      if(!calmly)late=false;
      else if(late&&p?.ready){
        const q=key!==drawnKey&&before();if(q&&eyeNow<1)eyeNow=Math.min(1,eyeNow+dt/.11);
        if(q&&eyeNow<1){again();p=q;p.used=time}else late=false;
      }
      if(!p?.ready){
        // 여는 동안에는 앞 그림을 잠깐 둔다. 걷는 아이는 미끄러져 보이므로 방금 걷던 쪽의 걸음으로 잇고, 그것도 없으면 옛 걸음을 쓴다
        held??=time;const rest=/^(sit|loaf|curl)[FRL]$/,still=!going&&!kind&&rest.test(key)&&p&&!p.failed&&time-held<20,was=still?[drawnKey,'loaf'+key.at(-1)].find(k=>rest.test(k)&&open.get(k)?.ready):!p?.failed&&!lost.has(key)&&key.startsWith('walk')&&!kind&&/^(walk|sit|loaf|curl)/.test(drawnKey)&&open.get(drawnKey)?.ready?drawnKey:null,q=was?open.get(was):null;
        const wait=p&&!p.failed&&!lost.has(key)?before():null;
        if(wait&&(!q?.ready||was===drawnKey)){const rests=!!q?.ready;late=true;eyeNow=Math.max(blinkAt(t),eyeNow-dt/.17);again();stayed=!rests;p=wait;p.used=time}
        else{
        if(!q?.ready)return !p||p.failed||lost.has(key)?false:null;   // 받는 중에는 앞 그림을 둔다. 옛 그림으로 넘기지 않는다
        p=q;key=was;p.used=time;}
      }else held=null;
      if(!late&&calmly&&s.blink!=null){eyeNow=key===drawnKey||eyeNow>s.blink?Math.max(s.blink,eyeNow-dt/.17):s.blink;s.blink=eyeNow}   // 바꾼 뒤에는 감은 눈에서 이어 뜬다
      const m=p.ready,leap=frame===54?c.hop?.leap:null,mouse=leap?mice[({ses:'s',jam:'j',ral:'r'}[id]??'m')+leap.side]:frame===54?mice[a?.nut]:null,nut=mouse??(frame===53||frame===57?nuts[a.nut]:null),P=mouse??(nut?{k:frame===53?nut.kick:nut.k}:poses[key]),w=m.width*P.k,h=m.height*P.k;
      // 쉬는 그림은 1초에 서른 번이면 충분하다. 걷기와 놀이는 매번 그린다
      if(key!==drawnKey||going||amount>0||a||time-drawnAt>=1/31||id!=='gon'&&frame===54&&!!c.hop?.leap){m.shot(s);drawnAt=time;drawnKey=key}p.seen=time;
      let x,y,put=null;
      if(kind==='bowl'&&frame===12){const [mx,my]=mug[a.sip];x=-(mx-m.width/2)*P.k;y=-a.g.m.scale.y*23/256-(m.height-my)*P.k}
      else if(frame===53){x=nut.dir*(nut.hug-nut.rest);y=-(m.height-nut.ground)*P.k;put={face:nut.lay??[1290,540,1690,930],box:nut.box??[502,1794]}}
      else if(frame===57){
        const at=m.probe(s.t),off=at.cat-at.cam;x=nut.dir*(m.width/2-off-nut.body)*P.k;y=-(m.height-nut.foot)*P.k;
        put={face:nut.face.map((v,i)=>v+(i%2?0:off)+nut.bow[i%2]*at.low),box:[off+nut.wide[0],off+nut.wide[1]+nut.wide[2]*at.low]};
      }
      else if(leap){const at=m.probe(s.t),[ax,ay]=m.probe(1.7799).move,q=Math.max(0,Math.min(1,(s.t-1.7)/.16)),g=smooth(q*.5,0,1)*4;x=mouse.dir*(m.width/2-mouse.body+ax*g)*P.k;y=-(m.height-mouse.foot+ay*g)*P.k;put={face:at.face,box:[490,1530]}}
      else if(mouse){const at=m.probe(s.t);x=mouse.dir*(m.width/2-mouse.body)*P.k;y=-(m.height-mouse.foot+at.move[1])*P.k-(c.jy||0)-.002;put={face:at.face,box:mouse.box??[490,1530]}}
      else if(frame===49&&c.hop){const [cx,fy]=key.endsWith('L')?[1124,1286]:[688,1289];x=(m.width/2-cx)*P.k;y=-(m.height-fy)*P.k-.002}
      else if(frame===49){const [[fx,fy],[tx,ty]]=tray[key.at(-1)],big=a.g.m.scale.x;x=tx*big/1774-(fx-m.width/2)*P.k;y=big*((887*(1-26/128)-ty)/1774-45/256)-(m.height-fy)*P.k}
      else{
        const [l,r,b]=P.box;x=P.x-((l+r)/2-m.width/2)*P.k;y=P.y-(m.height-b)*P.k;
        if(shell){   // 집 안 자리는 확정된 구도(2304×2106)의 가운데와 바닥이다
          if(look.nest){const [cx,floor]=look.nest[key.at(-1)];x=(cx-.5)*Math.abs(shell.scale.x)-((l+r)/2-m.width/2)*P.k;y=(1-floor-61/1199)*shell.scale.y-(m.height-b)*P.k}
          else{const left=frame===82,sheet=sheets['gon-seat'],[,,,ch,,bh]=sheet.frames[frame],foot=(sheet.footInsets?.[frame]??3)*bh*.0131*.817/ch;
          x+=((left?1612:744.5)/2304-.5)*Math.abs(shell.scale.x);y+=(1-(left?1815:1816)/2106-61/1199)*shell.scale.y+foot}
        }
      }
      const mesh=c.mesh,u=own.uniforms;
      mesh.material=own;u.page.value=m.map;u.flip.value=m.mirrored?1:0;
      mesh.scale.set(w,h,1);mesh.position.set(x,y,shell?.025:0);
      if(put&&nut.dir<0){const W=m.width,[a,b,e,d]=put.face;put={face:[W-e,b,W-a,d],box:[W-put.box[1],W-put.box[0]]}}
      let face=put?put.face.map((v,i)=>v/(i%2?m.height:m.width)):P.face;if(frame===49&&c.hop){const q=smooth(s.t,.4,.7)*(1-smooth(s.t,4.55,4.85));face=(key.endsWith('L')?[.375,.097,.567,.325]:[.39,.06,.62,.31]).map((v,i)=>v+(face[i]-v)*q)}if(low[key]){const q=smooth(s.t,.3,1.07)*(1-smooth(s.t,1.75,2.3));face=face.map((v,i)=>v+(low[key][i]-v)*q)}
      const [l,r]=put?.box??P.box??[m.width*.15,m.width*.85];
      c.drawn={face,wide:(r-l)*P.k,shift:x+((l+r)/2-m.width/2)*P.k,hit:uv=>m.read(m.mirrored?1-uv.x:uv.x,uv.y)>100};
      c.tongue.visible=false;c.composite=frame===13||!!nut&&!mouse;c.seatedStart=null;if(!stayed)c.frame=frame;
      return true;
    },
    // 옛 그림으로 돌아갈 때
    leave(){if(c.mesh.material===own)c.mesh.material=old},
    keep(){c.mesh.material=own}
  };
  return code;
}
// 혀가 닿을 때마다 컵에 번지는 물결. 박자는 확정 화면과 같다
export function codeRipple(g,t){
  const wave=g.m.userData.wave,hit=licks.filter(([a,n])=>t>a+n*.43).at(-1),q=hit?(t-hit[0]-hit[1]*.43)/.95:1;
  wave.visible=q<1;if(q>=1)return;
  wave.position.x=541.5/1254-.5;wave.material.opacity=.85*(1-q)**1.4;wave.scale.setScalar((5+57*(1-(1-q)**1.6))/353.5);
}
