// 곤지·잼잼·쎄쎄: 확정된 동작 화면의 관절 코드로 초원에서 움직인다. 화면의 그림과 계산은 아이 이름의 폴더에 있고(scripts/cat-gon-code.cjs) 여기서는
// 초원의 상태를 화면의 시각으로 바꾸고, 그린 그림을 초원의 크기와 발 자리에 놓는다. 사냥은 아직 옛 그림을 쓴다.
import * as THREE from 'three';
import {makeStage} from './cat-code.js';
import {sheets} from './frames.js';

// k: 화면 1px의 초원 길이. 머리 크기가 모든 자세에서 같도록 쟀다. x: 그림 테두리의 가운데, y: 바닥.
// box: 화면 속 테두리[왼쪽,오른쪽,아래], face: 화면에서 얼굴 자리[왼쪽,위,오른쪽,아래]의 비율(이름표와 하트)
const at=(k,box,x,y,face)=>({k,box,x,y,face});
const R=.00138,L=.00167,F=.0014325,standR=.00139,standL=.00167;
const loafR=at(.00181,[83,1073,750],-.014,-.062,[.57,.11,.89,.53]),loafL=at(.001877,[113,1099,759],.036,-.064,[.13,.11,.42,.53]);
const curlR=at(.0010955,[187,1456,1084],-.006,-.001,[.46,.27,.88,.8]),curlL=at(.0011,[129,1526,1086],0,-.001,[.07,.27,.5,.8]);
const sitR=at(R,[86,1116,1481],-.015,-.004,[.51,.04,.91,.34]),sitL=at(L,[90,997,1229],.013,-.011,[.11,.03,.5,.34]),sitF=at(F,[87,1049,1517],-.005,-.002,[.35,.1,.77,.38]);
const poses={
  walkR:at(.00125,[120,1794,1644],.004,0,[.63,.07,.92,.38]),walkL:at(.00126,[187,1931,1717],.018,0,[.08,.1,.32,.38]),
  walkR45:at(standR,[166,1253,1569],-.009,-.002,[.52,.1,.86,.38]),walkL45:at(standL,[220,1213,1390],.015,-.002,[.18,.15,.48,.42]),
  walkF:at(.00145,[270,1000,1513],.003,0,[.37,.1,.74,.38]),walkB:at(.0013,[236,969,1661],.001,0,[.28,.06,.74,.36]),
  sitR,sitL,sitF,washR:sitR,washL:sitL,washF:sitF,loafR,loafL,petLoafR:loafR,petLoafL:loafL,curlR,curlL,petCurlR:curlR,petCurlL:curlL,
  // 봉지만큼 판이 넓다. 몸은 엎드린 자리 그대로다
  churuR:{...loafR,face:[.52,.11,.81,.5]},churuL:{...loafL,box:[239,1225,759],face:[.22,.1,.48,.5]},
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
export const nutSides=['R','L'];
// 땅콩에서 본 자리들: 서는 곳, 달린 뒤 아이가 쉬는 곳, 놓아 준 땅콩. 앞쪽(+)이 달리는 쪽이다
// 품에서 굴러 나오는 땅콩. 땅에 닿는 점은 돌아간 윤곽의 가장 낮은 곳이다.
// 왼쪽은 품속의 얼굴이 뒤쪽(오른쪽)에 있어 반 바퀴만 굴러 놓여 있던 방향으로 돌아온다. 뒤집은 그림은 땅콩이 곧게 선 순간에 원래 그림으로 바꾼다
const nutRim=[[279,-284],[630,-236],[664,-164],[526,-60],[518,20],[439,148],[292,212],[-98,216],[-276,296],[-433,276],[-560,168],[-583,80],[-539,-56],[-401,-168]].map(p=>p.map(v=>v/1536));
const nutLow=r=>Math.max(...nutRim.map(([x,y])=>x*Math.sin(r)+y*Math.cos(r)));
export function nutRoll(side,t){
  const n=gonNuts[side],u=Math.min(1,t/.85),go=1-(1-u)**2,[tx,ty,w,tilt]=n.toy,from=n.hug-n.rest+(tx-1155)*n.kick,size=(w*n.kick+(nutWide-w*n.kick)*go)/nutWide;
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
const petTime=4.12,roomMB=matchMedia('(pointer:coarse)').matches?120:240;   // 연 그림의 한도. 휴대폰은 작게 잡는다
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
    nuts:{R:chased(1,1188.367,-93,1752,660.8,[-13,560,359,953],[218,283],[-557,359,290]),L:chased(-1,1198.631,-85,1752,660.8,[-7,555,343,953],[218,290],[-557,359,290])},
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
      stretchR:by(4.264,[111,1066,1299],[.392,.102,.604,.403],.009),stretchL:by(4.255,[741,1702,1295],[.431,.124,.637,.416],-.007),
      scratchR:by(4.06,null,[.508,.31,.72,.54]),scratchL:by(4.06,null,[.315,.31,.531,.54]),
      drinkR:at(.56/399.18,null,0,0,[.579,.216,.804,.634]),drinkL:at(.56/410.29,null,0,0,[.194,.204,.427,.628])}),
    nuts:{R:chased(1,1137.714,-167,1412,641.35,[-60,332,282,722],[147,245],[-604,282,356]),L:chased(-1,1137.714,-206,1412,649.47,[-93,332,234,703],[137,255],[-604,282,356])},
    low:{stretchR:[.517,.566,.748,.84],stretchL:[.26,.566,.5,.82]},
    tray:{R:[[851,1340],[0,400]],L:[[887,1340],[0,400]]},mug:{R:[1263.9,1046],L:[444.9,1047]},still,sip:{R:.79,L:.747},stride:.479,nutWide:.5373,back:0,cup:1,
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
      stretchR:ralR([104,1136,1349],[.404,.089,.621,.38],-.004),stretchL:ralR([713,1742,1352],[.397,.094,.609,.385],-.012)}),
    low:{stretchR:[.53,.618,.774,.893],stretchL:[.226,.612,.469,.893]},still:ralStill,stride:.448,
    nest:{R:[.2953,.8372],L:[.7184,.8372]}}
};
// 땅콩에서 본 자리들: 서는 곳, 달린 뒤 아이가 쉬는 곳, 놓아 준 땅콩. 앞쪽(+)이 달리는 쪽이다
// 발차기 화면이 확정된 아이(곤지)만 안고 눕는다. 다른 아이는 쫓기 화면의 끝처럼 일어서서 마치고, 땅콩은 앞에 놓인다
export const nutPath=(side,id)=>{const l=LOOK[id]?.nuts?LOOK[id]:LOOK.gon,n=l.nuts[side],far=(n.reach-n.body)*n.k,end=n.run*n.k+(n.rest??0)-far;
  return {dir:n.dir,stand:far,back:l.back,end,toy:end+(n.kick?nutLet:far),roll:!!n.kick,stop:n.kick?nutCut:chaseStop,time:n.kick?nutCut+nutTo-nutFrom:chaseTime,body:n.kick?[1.1,1.3]:[.85,1.7]}};
export const nutScale=id=>(LOOK[id]??LOOK.gon).nutWide/.76,cupScale=id=>LOOK[id]?.cup??1,sipSide=(id,side)=>LOOK[id].sip[side];
export const coded=id=>id in LOOK;
function keyOf(n,id){
  if(n>=120&&n<168)return strides[(n-120)>>3];
  if(n>=45&&n<=48)return id==='jam'?'washF':'washR';if(n>=73&&n<=76)return 'washL';if(n>=83&&n<=86)return id==='jam'?'washR':'washF';
  if(n>=87&&n<=91)return 'stretchR';if(n>=92&&n<=96)return 'stretchL';
  return stands[n]??LOOK[id].still[n];
}
const smooth=THREE.MathUtils.smoothstep;
const earAt=t=>{const b=(t+3.4)%5.6;return b<.34?Math.sin(Math.PI*b/.34)**2:0},earSide=t=>Math.floor((t+3.4)/5.6)%2;
const blinkAt=t=>{const b=(t+2.1)%4.3,e=v=>v*v*(3-2*v);return b<.11?e(b/.11):b<.16?1:b<.33?1-e((b-.16)/.17):0};

let stage=null,turn=Promise.resolve();
const all=new Set();                          // 열어 둔 자세 전부. 오래 안 쓴 것부터 치운다
export function useRenderer(renderer){
  try{stage=makeStage(renderer)}catch{stage=null}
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
  const open=new Map(),old=c.mesh.material,own=material();own.uniforms.tint.value=old.uniforms.tint.value;
  let amount=0,last=null,held=null,petAt=null,petKey=null,drawnAt=-1,drawnKey='',wanted=[];
  // 한 번에 하나씩 연다. 그래야 여러 자세를 준비하느라 화면이 멈추지 않는다
  function get(key,time){
    let p=open.get(key);
    if(!p&&stage){
      const from=stage;p={used:time,ready:null,failed:false};p.gone=()=>{open.delete(key);drawnKey='';for(const k of ['scratch','churu','bowl','nut'])if(c.art[k]?.code)c.art[k]=null};open.set(key,p);all.add(p);
      p.task=turn=turn.then(async()=>{const made=await from.open('/meadow/'+id+'/'+key+'.js');if(from!==stage||open.get(key)!==p){if(from===stage)made.close();return}p.ready=made;if(strides.includes(key))ever=true})
        .catch(()=>{p.failed=true;setTimeout(()=>{if(open.get(key)===p){open.delete(key);all.delete(p)}},15000)});
    }
    if(p)p.used=time;return p;
  }
  function sweep(time){
    let sum=0;for(const p of all)sum+=p.ready?.bytes??0;
    for(const [key,p] of [...open].sort((a,b)=>a[1].used-b[1].used)){if(sum<=roomMB*1e6)break;if(!p.ready||key===drawnKey||wanted.includes(key)||time-p.used<3)continue;sum-=p.ready.bytes;p.ready.close();open.delete(key);all.delete(p)}
  }
  // 곧 할 자세를 미리 연다
  function ahead(key,time){
    const side=/L(45)?$/.test(key)?'L':'R',next=key.startsWith('walk')?['walkF','walkL45','walkR45',key==='walkL45'?'walkL':'walkR','sit'+(key==='walkF'||key==='walkB'?'F':side)]
      :key.startsWith('sit')||key.startsWith('wash')?['wash'+key.at(-1),'loaf'+(key.endsWith('F')?c.restSide===105?'L':'R':side),'walkF','walk'+(key.endsWith('F')?'R':side)+'45']
      :/^(pet)?loaf/i.test(key)?['petLoaf'+side,'curl'+side,'stretch'+side,'walk'+side+'45']:/curl/i.test(key)?['petCurl'+side,'loaf'+side,'stretch'+side]:['sit'+side,'loaf'+side,'walk'+side+'45'];
    for(const k of c.transition??[])if(keyOf(k[0],id))next.unshift(keyOf(k[0],id));
    let sum=0;for(const p of all)sum+=p.ready?.bytes??0;   // 자리가 차면 바로 이어질 자세만 연다
    for(const k of next)if(!poses[k])continue;else if(all.size<40&&(sum<roomMB*.85e6||c.transition?.length)&&!open.has(k)&&[...open.values()].every(p=>p.ready||p.failed)){get(k,time);break}else if(open.has(k)&&c.transition?.length)get(k,time);
  }
  const sideOf=()=>c.scratchView===104||c.scratchView===100||c.scratchView==null&&(c.view===100||c.view===104)?'L':'R';
  const code={
    // 확정 화면을 한 번이라도 열었는지. 자세를 고르는 규칙이 중간에 바뀌지 않게 한다
    get live(){return !!stage&&ever},
    get ready(){return !!stage&&strides.some(k=>open.get(k)?.ready)},
    // 선물은 그 동작을 다 연 뒤에 시작한다. 못 열면 false를 돌려주고 옛 그림을 쓴다
    prepare(kind,time,fallback){
      if(!stage)return false;
      const keys=kind==='scratch'?['scratch'+sideOf()]:kind==='churu'?['churuL','churuR']:kind==='bowl'?['drink'+(c.sipLeft?'L':'R')]:kind==='peanut'?['chase'+c.nutSide,...nuts[c.nutSide]?.kick?['kick'+c.nutSide]:[]]:null;
      if(!keys||c.act||kind==='scratch'&&!tray||kind==='bowl'&&!mug||kind==='peanut'&&!nuts)return false;   // 화면이 없는 동작은 옛 그림으로 한다
      wanted=keys;               // 선물까지 걸어가는 동안 치우지 않는다
      const list=keys.map(k=>get(k,time)),name=kind==='peanut'?'nut':kind;
      if(kind==='scratch')c.art.scratch={view:keys[0].endsWith('L')?104:108};else c.art[name]??={code:true};
      if(list.every(p=>p?.ready))return true;
      const pending=Promise.allSettled([...list.map(p=>p.task),c.art.pending]).then(()=>{if(c.art.pending===pending)c.art.pending=null;if(list.some(p=>p.failed)){c.art[name]=null;if(kind!=='peanut')fallback()}});
      c.art.pending=pending;return true;
    },
    has:key=>!!open.get(key)?.ready,
    // 지금 화면에 나온 그림의 이름. 옛 그림을 쓰는 중이면 null
    get shown(){return c.mesh.material===own?drawnKey:null},
    nuts:!!nuts,sips:!!mug,       // 땅콩과 물 마시기 화면이 있는 아이
    nutted(side){return this.has('chase'+side)&&(!nuts[side].kick||this.has('kick'+side))},
    // 땅콩을 쫓아 처음 선 자리에서 나아간 거리(초원 길이)
    ran(side,t){const n=nuts[side],p=open.get('chase'+side)?.ready;if(!n.kick)return (t<chaseStop?p?.probe(t).cat??0:n.run)*n.k;return (t<nutCut?(p?.probe(t).cat??0):n.run)*n.k+(t<nutCut?0:n.rest)},
    // true: 그렸다. null: 앞 그림을 그대로 둔다. false: 옛 그림으로 그린다
    draw(time,frameFor,lids){
      if(!stage)return false;
      const a=c.act,kind=a?.g.k,turning=!!c.transition?.length,t=time+c.index*2.37,dt=Math.min(.05,time-(last??time));last=time;
      let key,s,frame,shell=null;
      if(!turning&&kind==='churu'&&a.snack){key=a.snack===80?'churuL':'churuR';s={t:Math.min(a.t,8.39)};frame=13}
      else if(!turning&&kind==='scratch'){if(!tray)return false;key=c.art.scratch?.view===104?'scratchL':'scratchR';s={t:Math.min(a.t,codeTimes.scratch-.001)};frame=49}
      else if(!turning&&kind==='bowl'){if(!a.sip)return false;key='drink'+a.sip;s={t:Math.min(a.t,codeTimes.sip-.001)};frame=12}
      else if(!turning&&kind==='peanut'){if(!a.nut)return false;const lie=!!nuts[a.nut].kick&&a.t>=nutCut;key=(lie?'kick':'chase')+a.nut;s={t:lie?Math.min(a.t-nutCut+nutFrom,nutTo):Math.min(a.t,chaseTime)};frame=lie?53:57}
      if(!c.goal&&!a)wanted=[];
      if(tray&&kind!=='scratch'&&c.goal?.k!=='scratch')c.art.scratch=null;
      if(!key){
        frame=frameFor(c,time);key=keyOf(frame,id);
        if(c.petFront!=null||!key||kind&&kind!=='house'&&!turning&&a.t>0&&kind!=='churu'&&kind!=='scratch'&&kind!=='bowl'&&!look.still[frame])return false;
        if(kind==='house'&&!turning&&key.startsWith('curl'))shell=a.g.m;
      }
      const lid=lids(frame),going=frame>=120;
      amount=Math.max(0,Math.min(1,amount+(going?dt:-dt)/.35));
      if(!s){
        const ear={ear:earAt(t),es:earSide(t)},blink=Math.max(blinkAt(t),lid,key.startsWith('sit')?c.petLid||0:0);
        if(key.startsWith('walk'))s={p:c.step/stride,a:amount,t,...ear,blink};
        else if(key.startsWith('wash')){const n=codeTimes.wash;s={t:(n-c.groomT%n)%n}}
        else if(key.startsWith('stretch'))s={t:Math.min(2.399,Math.max(0,2.4-c.t))};
        else if(shell)s={t:time,ear:0,blink:0};
        else{
          // 엎드렸거나 자는 아이(잼잼·쎄쎄는 앞을 보고 앉았을 때도)를 쓰다듬으면 확정된 쓰다듬기 한 번을 끝까지 한다
          const lie=/^(loaf|curl)/.test(key)||key==='sitF'&&!!poses.petSitF;
          if(petAt!=null&&petKey===key&&c.state==='idle'&&!turning){petAt+=dt;if(petAt>=petTime)petAt=c.petted>0?0:null}
          else petAt=lie&&c.petted>0&&c.state==='idle'&&!turning&&!blinkAt(t)?0:null;
          petKey=key;c.petKeep=petAt!=null&&key==='sitF';
          if(petAt!=null){const name='pet'+key[0].toUpperCase()+key.slice(1);if(get(name,time)?.ready){key=name;s={t:petAt};c.t=Math.max(c.t,petTime-petAt+.2)}else petAt=null}
          s??={t,...ear,blink:key.startsWith('loaf')&&c.pose==='curl'&&turning?Math.max(blink,smooth(.28-c.transition[0][1],.02,.22)):blink};
        }
      }
      let p=get(key,time);ahead(key,time);sweep(time);
      if(!p?.ready){
        // 여는 동안에는 앞 그림을 잠깐 둔다. 걷는 아이는 미끄러져 보이므로 방금 걷던 쪽의 걸음으로 잇고, 그것도 없으면 옛 걸음을 쓴다
        held??=time;const q=going&&time-held<2&&!p?.failed&&drawnKey.startsWith('walk')?open.get(drawnKey):null;
        if(!q?.ready)return !p||p.failed||c.drawn==null||going||time-held>1.5?false:null;
        p=q;key=drawnKey;p.used=time;
      }else held=null;
      const m=p.ready,nut=frame===53||frame===57?nuts[a.nut]:null,P=nut?{k:frame===53?nut.kick:nut.k}:poses[key],w=m.width*P.k,h=m.height*P.k;
      // 쉬는 그림은 1초에 서른 번이면 충분하다. 걷기와 놀이는 매번 그린다
      if(key!==drawnKey||going||amount>0||a||time-drawnAt>=1/31){m.shot(s);drawnAt=time;drawnKey=key}
      let x,y,put=null;
      if(kind==='bowl'&&frame===12){const [mx,my]=mug[a.sip];x=-(mx-m.width/2)*P.k;y=-a.g.m.scale.y*23/256-(m.height-my)*P.k}
      else if(frame===53){x=nut.dir*(nut.hug-nut.rest);y=-(m.height-nut.ground)*P.k;put={face:[1290,540,1690,930],box:[502,1794]}}
      else if(frame===57){
        const at=m.probe(s.t),off=at.cat-at.cam;x=nut.dir*(m.width/2-off-nut.body)*P.k;y=-(m.height-nut.foot)*P.k;
        put={face:nut.face.map((v,i)=>v+(i%2?0:off)+nut.bow[i%2]*at.low),box:[off+nut.wide[0],off+nut.wide[1]+nut.wide[2]*at.low]};
      }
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
      let face=put?put.face.map((v,i)=>v/(i%2?m.height:m.width)):P.face;if(low[key]){const q=smooth(s.t,.3,1.07)*(1-smooth(s.t,1.75,2.3));face=face.map((v,i)=>v+(low[key][i]-v)*q)}
      const [l,r]=put?.box??P.box??[m.width*.15,m.width*.85];
      c.drawn={face,wide:(r-l)*P.k,shift:x+((l+r)/2-m.width/2)*P.k,hit:uv=>m.read(m.mirrored?1-uv.x:uv.x,uv.y)>100};
      c.tongue.visible=false;c.composite=frame===13||!!nut;c.seatedStart=null;c.frame=frame;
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
