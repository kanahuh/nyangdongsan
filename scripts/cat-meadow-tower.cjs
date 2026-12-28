// 기본 소품 캣타워(12-28 가나 님이 모양·색·크기 확정, 시험용 초원만. 초원에서 오르내리는 모습은 확인 전, 배포 승인 전). 새 원화 없음
// 휴대폰의 화이트: 12-28 밤 가나 님 승인으로 (-.1,-14)에서 (-.2,-16)으로 뒤로 옮겼다(내려온 아이가 민트에 가려서). 되돌리려면 아래 휴대폰 자리의 white를 -.1,-14로 적는다
// 구름 방석 한 자리로 끼워 넣어 졸기·잠·가림 계산을 그대로 쓴다. cat-meadow-bed.cjs가 있어야 하고 맨 바깥에 얹는다. 빼려면 cat-meadow.cjs의 patch에서 tower( ) 한 겹만 벗긴다
// 시험 주소: ?tower=0 빼기, ?tower=1 하나만, #타워-곤지 그 아이가 가까운 공룡에 바로 올라가 짧게 자고 내려오기(#기린-곤지는 기린)
const path=require('path'),sharp=require('sharp');
const KIND={dino:'공룡',giraffe:'기린'},COLOR={mint:'민트',pink:'핑크',orange:'오렌지',green:'초록',yellow:'옐로우',white:'화이트'},SIDE={left:'왼쪽',right:'오른쪽'},made={};
// 놓은 타워의 그림만 받는다. 원화 크기(1254) 그대로 WebP로 줄인다
exports.image=k=>{const m=k.match(/^tower\/(\w+)-(\w+)-(\w+)\.webp$/),n=m&&[KIND[m[1]],COLOR[m[2]],SIDE[m[3]]];if(!n||n.includes(undefined))return;
  return made[k]??=sharp(path.join(__dirname,'../output/캣타워-1228',n.join('-')+'.png')).webp({quality:88,alphaQuality:95}).toBuffer()};
const html=t=>{const one=(a,b)=>{const n=t.split(a).length-1;if(n!==1)throw Error('캣타워 '+n+'곳: '+a.slice(0,90));t=t.replace(a,()=>b)};
const every=(a,b,want)=>{const n=t.split(a).length-1;if(n!==want)throw Error('캣타워 '+n+'곳(예상 '+want+'): '+a.slice(0,90));t=t.split(a).join(b)};
one("const CUSH=CUSHP.map(makeBed);",`const CUSH=CUSHP.map(makeBed);
/* ---------- 캣타워 ---------- */
/* 좌표는 950으로 줄인 왼쪽 그림의 것이다. rim 아래가 고양이보다 앞, seat은 고양이 아래 가운데, foot은 앞뒤 발의 가운데 */
const TOWER={dino:{rim:[[228,515],[245,555],[300,580],[400,590],[520,590],[620,580],[690,556],[722,520]],low:660,seat:[475,598],foot:850,feet:[[240,866,95],[625,848,95],[130,822,70],[500,808,70]]},
  giraffe:{rim:[[90,575],[130,605],[200,630],[300,650],[430,652],[600,640],[740,620],[810,602],[845,580]],low:700,seat:[500,657],foot:912,feet:[[175,922,80],[800,922,80],[284,884,75],[672,884,75]]}};
/* 공룡 여섯은 늘 함께 놓는다(12-28 가나 님). [종류, x, z, 머리 방향, 색]. 꼬리 쪽 2.45 옆이 오르내리는 자리다 */
/* 큰 화면 옐로우의 옛 자리는 -11.3,-6.4. 화이트에서 내려온 아이의 얼굴을 가리고, 내려온 발이 구름 방석에 가려 옮겼다(12-28 가나 님) */
const TOWERS=portraitLayout
  ?[['dino',-2.8,-10.4,'left','mint'],['dino',3.8,-12.8,'right','pink'],['dino',-.2,-16,'right','white'],['dino',-5.8,-6.8,'right','orange'],['dino',6.9,-8.8,'left','green'],['dino',-10.8,-10.8,'left','yellow']]
  :[['dino',-3.7,-3.4,'left','mint'],['dino',3.7,-3.4,'right','pink'],['dino',-9,-10.2,'right','white'],['dino',9,-10.4,'left','green'],['dino',0,-12.4,'left','orange'],['dino',-4.6,-11.8,'left','yellow']],TS=3.85/950;   /* 웅크린 아이 폭의 약 2.4배 */
const towerWish=new URLSearchParams(location.search).get('tower');   /* 0은 빼기, 1은 하나만(비교용) */
function makeTower([kind,x,z,face,color]){
  const {rim,low,seat,foot,feet}=TOWER[kind],map=painting('tower/'+kind+'-'+color+'-'+face+'.webp'),grp=new THREE.Group(),flip=face==='left'?1:-1;map.anisotropy=4;
  const at=([px,py])=>[(px-475)*TS*flip,(foot-py)*TS],put=(m,o)=>{m.material.depthTest=false;m.renderOrder=o;scene.remove(m);grp.add(m);return m};
  const m=put(paper(map,2),2);m.scale.set(950*TS,950*TS,1);m.position.set(0,(foot-475)*TS,0);
  /* 앞 테두리: 같은 그림에서 rim 아래 띠만 한 번 더 그린다 */
  const edge=[...rim,[rim.at(-1)[0],low],[rim[0][0],low]],geo=new THREE.ShapeGeometry(new THREE.Shape(edge.map(p=>new THREE.Vector2(...at(p))))),uv=geo.attributes.uv,pos=geo.attributes.position;
  for(let i=0;i<uv.count;i++)uv.setXY(i,pos.getX(i)/(950*TS)+.5,(pos.getY(i)-(foot-475)*TS)/(950*TS)+.5);
  const front=put(paper(map,3),3);front.geometry.dispose();front.geometry=geo;front.visible=false;
  /* 내려오려고 낮출 때 꼬리가 목 뒤로 지나가게, 머리와 목과 안쪽 테두리 윤곽대로 한 번 더 그린다(잼잼은 꼬리가 길어 머리까지 닿는다) */
  const box=(a,b,y)=>new THREE.Shape([[a,y],[b,y],[b,low],[a,low]].map(p=>new THREE.Vector2(...at(p)))),neck=[[60,0],[300,0],[300,440],[284,462],[268,474],[252,486],[243,490],[247,504],[256,520],[270,533],[285,543],[300,551],[318,557],[335,563],[352,572],[374,589],[374,low],[60,low]],wingGeo=new THREE.ShapeGeometry([kind==='dino'?new THREE.Shape(neck.map(p=>new THREE.Vector2(...at(p)))):box(rim[0][0]-150,rim[0][0]+1,rim[0][1]-300),box(rim.at(-1)[0]-1,rim.at(-1)[0]+150,rim.at(-1)[1]-300)]),wu=wingGeo.attributes.uv,wp=wingGeo.attributes.position;
  for(let i=0;i<wu.count;i++)wu.setXY(i,wp.getX(i)/(950*TS)+.5,(wp.getY(i)-(foot-475)*TS)/(950*TS)+.5);
  const wing=put(paper(map,3),3);wing.geometry.dispose();wing.geometry=wingGeo;wing.visible=false;
  /* 긁을 때 앞 테두리 양 끝 밖으로 나오는 발 그림자를 덮는 띠 */
  const strip=(a,b,y)=>new THREE.Shape([[a,y],[b,y],[b,low],[a,low]].map(p=>new THREE.Vector2(...at(p)))),endGeo=new THREE.ShapeGeometry([strip(rim[0][0]-70,rim[0][0]+1,rim[0][1]),strip(rim.at(-1)[0]-1,rim.at(-1)[0]+60,rim.at(-1)[1])]),eu=endGeo.attributes.uv,ep=endGeo.attributes.position;
  for(let i=0;i<eu.count;i++)eu.setXY(i,ep.getX(i)/(950*TS)+.5,(ep.getY(i)-(foot-475)*TS)/(950*TS)+.5);
  const ends=put(paper(map,3),3);ends.geometry.dispose();ends.geometry=endGeo;ends.visible=false;
  const nap=put(paper(radialTex([[0,'rgba(90,70,54,.36)'],[.6,'rgba(90,70,54,.28)'],[1,'rgba(90,70,54,0)']],128),2),2);nap.scale.set(450*TS,84*TS,1);nap.position.set(...at([seat[0],seat[1]-22]),0);nap.visible=false;
  const c=document.createElement('canvas'),g=c.getContext('2d');c.width=475;c.height=100;
  for(const [px,py,r,a] of [[kind==='dino'?400:480,foot-8,400,.34],...feet.map(f=>[...f,.5])]){const X=flip>0?px:950-px;g.save();g.translate(X/2,(py-foot+110)/2);g.scale(1,.24);const q=g.createRadialGradient(0,0,0,0,0,r/2);q.addColorStop(0,'rgba(46,48,26,'+a+')');q.addColorStop(.55,'rgba(46,48,26,'+a*.7+')');q.addColorStop(1,'rgba(46,48,26,0)');g.fillStyle=q;g.beginPath();g.arc(0,0,r/2,0,7);g.fill();g.restore()}
  const dark=new THREE.CanvasTexture(c);dark.colorSpace=THREE.SRGBColorSpace;const shade=put(paper(dark,0),0);shade.scale.set(950*TS,200*TS,1);shade.position.set(0,10*TS,0);
  scene.add(grp);
  return {x,z,r:1.95,top:.5,flat:1,home:1,deep:1.6,slots:[null],m,shade,grp,front,wing,ends,nap,map,tower:kind,color,tail:flip>0?1:0,seat:new THREE.Vector3(...at(seat),0)};
}
for(const spot of TOWERS.slice(0,/^\d$/.test(towerWish??'')?+towerWish:99))CUSH.push(makeTower(spot));
/* 거니는 범위는 타워가 없을 때와 같게 둔다. 맨 뒤 타워까지 넓히면 아이들이 너무 작게 보인다 */
const roamEdge=()=>Math.min(portraitLayout?-6:-4.5,...CUSH.filter(k=>!k.tower).map(k=>k.z-1.6));
/* 타워로 가거나 오르는 아이가 뛸 쪽 */
const climbSide=c=>c.onCush==null&&c.cush!=null&&CUSH[c.cush].tower?(CUSH[c.cush].tail?'L':'R'):null;
function updateTower(k){
  k.grp.visible=field.visible&&!!k.map.image;k.grp.position.set(k.x,groundH(k.x,k.z),k.z);k.grp.quaternion.copy(camera.quaternion);k.grp.updateMatrixWorld(true);
  k.m.material.color.setRGB(1,1,1).lerp(TOD.t,.45);k.front.material.color.copy(k.m.material.color);k.wing.material.color.copy(k.m.material.color);k.ends.material.color.copy(k.m.material.color);
}
/* 타워에 있거나 오르내리는 아이의 타워 */
const towerOf=c=>c.hop?c.hop.climb:c.onCush!=null&&CUSH[c.onCush].tower?CUSH[c.onCush]:null;
/* 꼬리 쪽 땅에서 자리로 폴짝, 깨면 같은 쪽으로 폴짝. 걷는 그림에서 다리를 벌린 채 난다 */
const LEAP={wait:.46,fly:.62,land:.14};   // wait: 뛰기 전에 몸을 낮추는 시간(0.3초 낮추고 0.16초 머문다)
/* 곤지: 쥐돌이 사냥의 확정 그림으로 뛴다. 숫자 1.2~1.86은 그 화면의 시각이다(1.2 다 웅크림, 1.6 튀기 시작, 1.7 반쯤 폄, 1.86 공중) */
const SPRING={down:.36,hold:.06,push:.1,kick:.08,fly:.46,land:.2,sink:.1,back:.1,rise:.8};
/* 착지(12-28): 앞발을 먼저 디딘 자리에 묶고, 그 발을 축으로 뒷몸이 내려와 뒷발이 테두리를 넘어 들어온다.
   표는 도약 그림에서 앞발이 닿는 점(칸, 앞쪽이 +)을 그림 시각마다 잰 값이다 */
const FORE={R:[[1.7,.222,.002],[1.72,.264,.007],[1.74,.35,.027],[1.76,.475,.056],[1.78,.636,.094],[1.79,.763,.121],[1.8,.832,.137],[1.82,1.089,.208],[1.86,1.457,.316]],L:[[1.7,.305,0],[1.72,.346,.007],[1.74,.431,.024],[1.76,.565,.053],[1.78,.736,.088],[1.79,.844,.115],[1.8,.906,.13],[1.82,1.173,.204],[1.86,1.61,.307]]};
const SESFORE={R:[[1.7,.28,.003],[1.71,.28,.002],[1.72,.3,.005],[1.73,.345,.017],[1.74,.399,.035],[1.75,.472,.06],[1.76,.558,.089],[1.77,.659,.123],[1.78,.764,.161],[1.785,.812,.18],[1.79,.874,.204],[1.795,.931,.206],[1.8,.991,.229],[1.81,1.089,.264],[1.82,1.184,.292],[1.84,1.346,.338],[1.86,1.516,.363]],L:[[1.7,.334,.001],[1.71,.344,0],[1.72,.36,.003],[1.73,.395,.015],[1.74,.464,.034],[1.75,.527,.057],[1.76,.614,.086],[1.77,.716,.12],[1.78,.831,.16],[1.785,.879,.179],[1.79,.941,.203],[1.795,.982,.205],[1.8,1.043,.226],[1.81,1.141,.26],[1.82,1.236,.289],[1.84,1.401,.335],[1.86,1.571,.36]]};
/* 도약 그림이 있는 아이. up: 눌렸다가 펴기 시작할 때, 눌린 그림(1.7)과 높이가 같은 서기 그림의 시각 */
const LEAPS={gon:{fore:FORE,up:.88},ses:{fore:SESFORE,up:.837}};
const NOSE=.3;   // 앞발이 닿을 때 앞으로 숙인 각도
const foreAt=(fore,side,t)=>{const q=fore[side];let i=1;while(i<q.length-1&&t>q[i][0])i++;const a=q[i-1],b=q[i],u=THREE.MathUtils.clamp((t-a[0])/(b[0]-a[0]),0,1);return [a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u]};
const ease=(x,a=0,b=1)=>(x=THREE.MathUtils.clamp((x-a)/(b-a),0,1),x*x*(3-2*x));
/* 시험 주소 #긁기-곤지에서만(가나 님 확정 전) 오른 뒤 자리 바닥을 긁는다. 그림과 박자는 확정된 스크래쳐 긁기 그대로이고 판만 없다. 앞발을 뻗는 만큼 뒤에 내려앉았다가 다 긁으면 걸어 나와 앉는다 */
const CLAW={time:5.4,back:{L:.349,R:.437},deep:{L:.06,R:.085},reach:.35,wait:.5,step:.85},clawAlways=decodeURIComponent(location.hash).startsWith('#긁기');
const LOOK=1,downTest=decodeURIComponent(location.hash).startsWith('#내려오기');   // 오른 뒤 서서 둘러보는 시간
function spring(c,dt){
  const h=c.hop,S=SPRING,left=(h.x1-h.x0)*right.x+(h.z1-h.z0)*right.z<0,side=left?'L':'R',flat=left?100:40,open=left?104:108;h.t=(h.t??0)+dt;h.low=0;h.a??=0;
  const ready=c.code.leapReady(side);
  if(h.s==null){   /* 자리 쪽으로 다 돌아선 그림이 나온 뒤에 낮추기 시작한다 */
    if(h.turn==null){h.turn=0;if(c.view!==open)c.view=flat}else if((h.turn+=dt)>.1)c.view=open;
    c.nextView=c.view;c.turnTime=1;c.dir=left?-1:1;setPose(c,'walkA');
    if(c.view===open&&c.code.shown==='walk'+side+'45'&&ready)h.s=0;else if(h.t>2.5&&(c.code.leapLost(side)||h.t>45)){h.old=true;h.t=0}   /* 그림이 늦으면 선 채로 기다렸다가 뛴다. 옛 걸음은 받기에 실패했을 때만 쓴다(12-28 밤, docs/04_prd.md#tower-climb) */
    return}
  if(h.look!=null){   /* 다 섰다: 눈을 뜬 채 잠깐 둘러보고, 식빵 그림이 준비되면 한 번 깜빡이며 감은 순간에 앉는다 */
    if(h.back&&!h.clawed){h.look+=dt;
      if(h.look>CLAW.wait){h.claw=(h.claw??0)+dt;h.reach=CLAW.reach;c.sayTxt='벅벅 벅벅';if(h.claw>=CLAW.time){h.claw=null;h.clawed=true;h.look=-CLAW.step;h.full=h.back;c.sayTxt=null}}
      return}
    if(h.back){const u=THREE.MathUtils.clamp(1+(h.look+dt)/CLAW.step,0,1),was=h.back;h.back=h.full*(1-u);c.step+=was-h.back;h.steps=Math.min(1,u/.25,(1-u)/.25)}
    h.look+=dt;const loaf=c.code.has('loaf'+side);
    if(h.look>LOOK&&loaf)c.wink.go=true;
    if(c.wink.u>=.08){c.hop=null;h.then();c.lastState=c.state;c.lastPose=c.pose}
    else if(h.look>LOOK+5&&!loaf){c.hop=c.wink=null;h.then()}
    return}
  h.s+=(h.a??0)>=1?Math.min(dt,1/30):dt;let s=h.s,p,a=0,sit=0,down=0;   /* 착지한 뒤에는 화면이 끊겨도 자세를 건너뛰지 않는다 */
const T=S.down+S.hold+S.push;if(h.up&&c.claws&&h.back==null)h.back=c.code.has('scratch'+side)?CLAW.back[side]:0;
  if(s<S.down)p=.4+.8*ease(s/S.down);
  else if(s<S.down+S.hold)p=1.2+.4*(s-S.down)/S.hold;
  else if(s<T)p=1.6+.1*(s-S.down-S.hold)/S.push;
  else{
    p=Math.min(1.86,1.7+(s-T));a=THREE.MathUtils.clamp((s-T-S.kick)/S.fly,0,1);p-=.07*ease(a,.6,1);
    s-=T+S.kick+S.fly;if(s>=0){down=ease(s/S.land);p=1.79-.09*down;s-=S.land;if(s>=0){const mid=s-S.sink-S.back;p=mid<0?1.6999-.022*(s<S.sink?ease(s/S.sink):1-ease((s-S.sink)/S.back)):LEAPS[c.art.id].up-(LEAPS[c.art.id].up-.4)*ease(mid/S.rise);sit=mid>=S.rise}}}
  h.a=a;h.leap={side,t:p,land:a>=1,calm:true};h.u=a**1.35;h.y=1.3*(1-((a-.68)/.68)**2)*(a<1?1:0)+(a<1?0:1);if(a===0)h.y=0;
  h.tilt=.34*ease(h.s,T-.02,T+S.kick+.04)*(1-ease(a,.15,.6))-NOSE*ease(a,.45,.95)*(1-down);h.plant=ease(a,.6,1);
  if(!h.up){   /* 내려오기: 살짝 떠서 앞으로 나간 뒤 떨어진다. 뒷발로 밀 때 몸을 세우지 않고, 앞발이 먼저 닿게 숙인다 */
    h.u=a;h.y=1-a*a+.5*a*(1-a);h.tilt=-NOSE*ease(a,.1,.8)*(1-down)}
  c.x=h.x0+(h.x1-h.x0)*h.u;c.z=h.z0+(h.z1-h.z0)*h.u;
  if(sit&&!h.up){c.view=c.nextView=open;c.hop=null;h.then();return}
  if(sit){h.leap=null;h.look=0;c.wink={u:0};c.view=c.nextView=open}
}
function climb(c,dt){
  if(!c.hop.old&&c.code?.leapReady&&LEAPS[c.art.id])return spring(c,dt);
  const h=c.hop,was=h.a??0;h.t=(h.t??0)+dt;h.a=THREE.MathUtils.clamp((h.t-LEAP.wait)/LEAP.fly,0,1);
  const e=x=>(x=THREE.MathUtils.clamp(x,0,1),x*x*(3-2*x));h.low=e(h.t/.3)*(1-e(h.a/.22));   // 몸 낮추기: 관절은 cat-meadow-crouch.cjs가 움직인다
  c.x=h.x0+(h.x1-h.x0)*h.a;c.z=h.z0+(h.z1-h.z0)*h.a;
  showStep(c,h.x1-h.x0,h.z1-h.z0,(h.a-was)*.42,dt);
  if(h.t>=LEAP.wait+LEAP.fly+LEAP.land){c.hop=null;h.then()}
}
const perchAt=new THREE.Vector3(),perchUp=new THREE.Vector3(),perchTo=new THREE.Vector3(),perchFrom=new THREE.Vector3();
function perch(c,k){
  const h=c.hop,a=h?h.a??0:1;let u=!h?1:h.up?a:1-a;c.perched=u;
  perchAt.copy(k.seat).applyMatrix4(k.grp.matrixWorld);
  if(h?.back)perchAt.addScaledVector(right,-c.dir*h.back).addScaledVector(perchUp.set(0,1,0).applyQuaternion(camera.quaternion),h.back*(.27+CLAW.deep[c.climbs]/CLAW.back[c.climbs]));   /* 자리의 가운데 깊이가 가장 넓다. deep: 발끝이 앞 테두리에 가리지 않게 더 안쪽에 선다 */
  if(h?.leap){const g=c.grp.position;if(!h.up){perchFrom.copy(perchAt);perchAt.set(h.x1,0,h.z1);g.copy(perchFrom).lerp(perchAt,h.u);g.y=perchFrom.y*h.y}else{g.set(h.x0,0,h.z0);const y=(perchAt.y-g.y)*h.y;g.lerp(perchAt,h.u);g.y=y}g.y+=.5*Math.sin(Math.max(0,h.tilt));c.grp.rotateZ(c.dir*h.tilt);   /* 미는 동안 뒷발이 축이다 */
    if(h.plant>0&&h.leap.t>=1.7){const S=h.leap.side,fore=LEAPS[c.art.id].fore,[fx,fy]=foreAt(fore,S,h.leap.t),n=Math.sin(h.tilt),o=Math.cos(h.tilt);perchUp.set(0,1,0).applyQuaternion(camera.quaternion);
      perchTo.copy(perchAt).sub(g).addScaledVector(right,c.dir*(fore[S][0][1]-fx*o+fy*n)).addScaledVector(perchUp,-(fx*n+fy*o));g.addScaledVector(perchTo,h.plant)}
    u=c.perched=h.up?h.u:1-h.u}
  else if(h){const g=c.grp.position;g.set(h.up?h.x0:h.x1,0,h.up?h.z0:h.z1).lerp(perchAt,u).addScaledVector(perchUp.set(0,1,0).applyQuaternion(camera.quaternion),Math.sin(Math.PI*a)*.62);
    const rise=(h.up?1:-1)*k.seat.y+.62*Math.PI*Math.cos(Math.PI*a);c.grp.rotateZ(c.dir*THREE.MathUtils.clamp(rise*.12,-.3,.3)*Math.min(1,a*5,(1-a)*5))}
  else c.grp.position.copy(perchAt);
  k.nap.visible=u>.6;k.nap.material.opacity=Math.max(0,(u-.6)/.4);
}`);
// 자리 계산
one("const bedBox=(k,view)=>seen(","const bedBox=(k,view)=>k.tower?seen(k.x,k.z,1.9,3.3,0,view):seen(");
one("const sleepBox=k=>seen(","const sleepBox=k=>k.tower?seen(k.x,k.z,.95,1.25,1.05):seen(");
one("const fixed=(k,q)=>q.slots","const fixed=(k,q)=>!!q.tower||q.slots");
one("for(const q of CUSH)if(!q.wait)q.off=","for(const q of CUSH)if(!q.wait&&!q.tower)q.off=");
one("return CUSH.some(k=>{if(k.off)return false;const deep","return CUSH.some(k=>{if(k.off)return false;if(k.tower)return z<k.z&&share(bedBox(k),low)>.12;const deep");
one("bedOver(box,bedLook(k.x,k.z))>.06","bedOver(box,k.tower?(q=>[(k.x-1.95)*q,(k.x+1.95)*q,-3.6*q,-.3*q])(1/(12-k.z)):bedLook(k.x,k.z))>.06");
one("while(CUSH.length<cats.length)addBed()","while(CUSH.reduce((n,k)=>n+!k.tower,0)<cats.length)addBed()");
one("let best=null,seed=CUSH.length*7919+17;","let best=null,seed=CUSH.reduce((n,k)=>n+!k.tower,0)*7919+17;");   // 방석 자리는 타워가 없을 때와 같게 고른다
one("(RND()*2-1)*AREA.wide,edge()+RND()*(4.1-edge())]","(RND()*2-1)*AREA.wide,roamEdge()+RND()*(4.1-roamEdge())]");
one("  if(z<edge()||z>6||Math.abs(x)+half>AREA.wide+1.5)return false;","  if(z<edge()||z>6)return false;\n  const by=CUSH.some(k=>k.tower&&Math.hypot((x-k.x)/4.4,(z-k.z)/3)<1);   /* 양옆 타워의 꼬리 쪽 바닥은 화면 밖이어도 걸어갈 수 있다 */\n  if(!by&&Math.abs(x)+half>AREA.wide+1.5)return false;");
one("return l>-reach&&r<reach&&b>","return (by||l>-reach&&r<reach)&&b>");
// 앞뒤로 놓인 타워에 둘 다 아이가 있으면 서로를 가린다고 보아 내려오지 못했다. 자는 아이 뒤로 지나가는 길과 오르내리는 자리 둘레 2.6칸은 세지 않는다
one("const sleeping=CUSH.filter(k=>k.slots[0]&&k.slots[0]!==c).map(sleepBox);","const sleeping=CUSH.filter(k=>k.slots[0]&&k.slots[0]!==c).map(k=>Object.assign(sleepBox(k),{on:k.tower?k:null}));");
one("for(const b of sleeping)if(cover(me,b)>.12)cost+=6;","for(const b of sleeping)if(!(b.on&&(z<b.on.z||Math.min(Math.hypot(x-x0,z-z0),Math.hypot(x-x1,z-z1))<2.6))&&cover(me,b)>.12)cost+=6;");
// 꼬리 쪽으로만 오른다
one("const to=sidePos(k,side);if(!inView(...to,.7))continue;const path","if(k.tower&&side!==k.tail)continue;const to=sidePos(k,side);if(!inView(...to,.7))continue;const path");
one("          const to=sidePos(k,side);\n          if(!inView","          if(k.tower&&side!==k.tail)continue;\n          const to=sidePos(k,side);\n          if(!inView");
every("path.cost>=2||!clearSegment(obstacles(c,GIFTS,CUSH)","path.cost>=(k.tower?5:2)||!clearSegment(obstacles(c,GIFTS,CUSH)",2);   // 먼 타워에는 쉬는 아이 곁을 몇 번 지나서도 간다. 자는 아이와 물건(6)은 피한다
every("clearSegment(obstacles(c,GIFTS,CUSH),...to,k.x,k.z)","clearSegment(obstacles(c,GIFTS,CUSH).filter(b=>b.object!==k),...to,k.x,k.z)",2);
one("  const blocks=obstacles(c,GIFTS,CUSH);\n  const exits=[","  const blocks=obstacles(c,GIFTS,CUSH);\n  if(k.tower){const s=c.slot?1:-1;return [sidePos(k,c.slot),[k.x+s*2,k.z+1.5],[k.x,k.z+1.7],sidePos(k,1-c.slot)].find(p=>walkable(...p)&&clearSegment(blocks,...p,...p))??sidePos(k,c.slot)}\n  const exits=[");
one("const [ex,ez]=bedExit(CUSH[c.onCush],c);","const [ex,ez]=bedExit(CUSH[c.onCush],c);if(CUSH[c.onCush].tower&&!clearSegment(obstacles(c,GIFTS,CUSH),ex,ez,ex,ez)){c.t=rr(4,8);return}   /* 내려설 자리에 물건이 있으면 조금 더 쉰다 */\n   ");
// 새 아이가 방석이나 타워에서 깬 뒤 앉은 채 내려오지 않던 것: 한 장짜리 그림 아이로 여겨 60초씩 다시 앉혔다
one("  if(c.art.still){c.state=","  if(c.art.still&&!(c.art.rig&&c.onCush!=null)){c.state=");
// 오르내리기
one("Math.hypot(tx-c.x,tz-c.z)/.8),then}}","Math.hypot(tx-c.x,tz-c.z)/.8),then};const k=CUSH[c.onCush??c.cush];if(k?.tower)Object.assign(c.hop,{climb:k,up:c.onCush==null})}");
one("    else if(c.state==='hop'){","    else if(c.state==='hop'&&c.hop.climb)climb(c,dt);\n    else if(c.state==='hop'){");
// 그리기
one("  for(const k of CUSH){\n    if(k.wait","  for(const k of CUSH){\n    if(k.tower){updateTower(k);continue}\n    if(k.wait");
one("for(const k of CUSH)if(!k.off){const dx=x-k.x","for(const k of CUSH)if(!k.off&&!k.tower){const dx=x-k.x");
one("if(!k.off&&(i===(c.onCush??c.cush)||Math","if(!k.off&&(i===(c.onCush??c.cush)&&(!k.tower||c.state!=='walk')||!k.tower&&Math");
one("  list.sort((a,b)=>b[0]-a[0]).forEach(","  for(const k of CUSH)if(k.tower)k.front.visible=k.wing.visible=k.ends.visible=false;\n  list.sort((a,b)=>b[0]-a[0]).forEach(");
one("    c.tongue.renderOrder=m.renderOrder+.3;","    const on=towerOf(c);if(on&&!(c.hop&&Math.abs((c.hop.up?c.hop.z0:c.hop.z1)-on.z)>.5)){on.front.visible=true;on.front.renderOrder=on.wing.renderOrder=on.ends.renderOrder=m.renderOrder+.9;on.ends.visible=c.hop?.claw!=null;on.wing.visible=!!c.hop&&!c.hop.up&&!!c.hop.leap&&!((c.hop.a??0)>.3);if(c.hop?.leap&&!c.hop.up&&c.hop.a>.15)on.front.visible=false;on.nap.renderOrder=m.renderOrder-.1}   /* 앞 테두리는 자는 아이 앞 */\n    c.tongue.renderOrder=m.renderOrder+.3;");
one("for(const k of CUSH)if(!k.off && (!k.slots[0]","for(const k of CUSH)if(!k.off && !k.tower && (!k.slots[0]");
one("    c.grp.quaternion.copy(camera.quaternion);\n","    c.grp.quaternion.copy(camera.quaternion);\n    const on=towerOf(c);{const to=climbSide(c);if(to&&!c.climbs)c.claws=clawAlways&&c.art.id==='gon';c.climbs=to}if(downTest&&on&&LEAPS[c.art.id]&&c.onCush!=null&&!c.hop){c.nap=0;if(c.t>1.5)c.t=1.5}c.leaves=on&&(c.onCush!=null&&(c.t<6||c.hop))?(on.tail?'R':'L'):null;c.perched=0;if(on)perch(c,on);\n");
one("    c.sh.material.opacity=1-.65*(c.jy||0);","    c.sh.material.opacity=1-.65*(c.jy||0);if(c.perched)c.sh.material.opacity*=1-c.perched;");
one("  updateCushions();\n  for(const c of cats){","  updateCushions();for(const k of CUSH)if(k.tower)k.nap.visible=false;\n  for(const c of cats){");
one("window.__dbg={",`{const [what,who]=decodeURIComponent(location.hash).split('-'),kind={'#타워':'dino','#내려오기':'dino','#긁기':'dino','#기린':'giraffe'}[what];if(kind)setInterval(()=>{
  /* 공룡과 뛰는 자리가 지금 화면 안에 다 보이는 타워만 고른다(시험 주소에서만) */
  const at=new THREE.Vector3(),inside=(x,y,z)=>{at.set(x,y,z).project(camera);return Math.abs(at.x)<.98&&Math.abs(at.y)<.98},whole=k=>k.tower===kind&&[-1,1].every(s=>inside(k.x+s*(s>0===!!k.tail?3.1:2.1),.3,k.z)),some=CUSH.some(whole),good=k=>k.tower===kind&&(!some||whole(k));
  const c=cats.find(c=>c.def.name===who)??cats[1];if(!c)return;if(c.onCush!=null&&good(CUSH[c.onCush])){c.nap=Math.min(c.nap||0,12);if(c.pose==='curl')c.t=Math.min(c.t,12);return}
  if(c.onCush!=null){c.nap=0;c.t=Math.min(c.t,.5);return}   /* 다른 방석에 있으면 깨워 내려오게 한다 */
  if(c.cush!=null&&good(CUSH[c.cush])||!['idle','walk'].includes(c.state)||c.act||c.goal||c.want||c.transition?.length||c.pose==='stretch')return;
  const all=CUSH.filter(good).sort(byNear(c)),k=all.find(k=>!k.slots[0]);
  if(!k){const o=all[0]?.slots[0];if(o?.onCush!=null){o.nap=0;o.t=Math.min(o.t,.5)}return}   /* 다 찼으면 자는 아이를 깨워 비운다 */
  const to=sidePos(k,k.tail),path=route(c.x,c.z,...to,c);if(c.cush!=null)releaseBed(c);c.yawn=null;k.slots[0]=c;c.cush=CUSH.indexOf(k);c.slot=k.tail;c.groomT=0;walkTo(c,...to,path)},500)}
window.__dbg={`);
return t};
exports.patch=(file,text)=>{if(file==='nyangdongsan.html')return html(text);
  // 타워는 비어 있어도 돌아서 간다. 타고 있는 아이만 지나간다
  if(file==='meadow/paths.js'){const a='  for(const bed of beds){\n';if(text.split(a).length!==2)throw Error('캣타워 paths');
    text=text.replace(a,()=>a+"    if(bed.tower){if(!(cat&&bed.slots[0]===cat&&(cat.onCush!=null||cat.state==='hop')))blocks.push({x:bed.x,z:bed.z,rx:2.4,rz:1.24,object:bed});continue}\n")}
  // 오르고 내릴 때(calm)는 사냥의 엉덩이 씰룩임과 커지는 동공을 끈다(12-28 밤 가나 님, docs/04_prd.md#tower-climb). 쥐돌이 사냥은 calm이 없어 그대로다
  if(/^meadow\/(gon|ses)\/hunt[LR]\.js$/.test(file))for(const [a,b] of [["wig=(t,lag)=>{","wig=(t,lag)=>{if(window.calm)return 0;"],["pupil=t=>t<LAND","pupil=t=>window.calm?0:t<LAND"],["document.title='ready'","{const draw=window.shot;window.shot=h=>{window.calm=!!h.calm;draw(h)}}document.title='ready'"]]){if(text.split(a).length!==2)throw Error('씰룩임 '+file+' '+a);text=text.replace(a,()=>b)}
  if(/^meadow\/gon\/scratch[LR]\.js$/.test(file)){for(const [a,b] of [["const paw=(g,t)=>","let RC=0;const paw=(g,t)=>"],["x=.5-.5*Math.cos(w*PI2),up=","x0=.5-.5*Math.cos(w*PI2),x=x0*(1-RC),up="],["return{x:-x*(g=='n'?150:132)*a,y:-x*18*a-up*34*a,r:-up*.16*a,back:x*a}","const q=RC+x*a;return{x:-q*(g=='n'?150:132),y:-q*18-up*34*a,r:-up*.16*a,back:q}"],["window.shot=h=>show(","window.shot=h=>{RC=+h.reach||0;return show("],[".get('t')||0));document.title='ready'",".get('t')||0))};document.title='ready'"]]){if(text.split(a).length!==2)throw Error('긁기 '+file+' '+a);text=text.replace(a,()=>b)}return text}
  // 도약 그림의 가까운 뒷다리: 무릎 아래만 기울여 발을 fx픽셀 옮긴다
  if(/^meadow\/gon\/hunt[LR]\.js$/.test(file)){for(const [a,b] of [["uniform vec2 g;uniform vec3 T;","uniform float fx;uniform vec2 g;uniform vec3 T;"],["vec2 r=p+vec2(s,-.28*s);","vec2 r=p+vec2(s,-.28*s);r.x+=fx*(1.-smoothstep(740.,860.,p.x))*smoothstep(1130.,1385.,p.y)*step(1.5,layer)*(1.-step(2.5,layer));"],["const show=t=>{if(t<PUSH)low(t);","let FX=0;const show=t=>{gl.uniform1f(U('fx'),FX);if(t<PUSH)low(t);"],["window.shot=h=>{from=h.head?3:0;show(h.t)}","window.shot=h=>{from=h.head?3:0;FX=h.fx||0;show(h.t)}"]]){if(text.split(a).length!==2)throw Error('착지 '+file+' '+a);text=text.replace(a,()=>b)}return text}
  if(file==='meadow/gon-code.js'){const one=(a,b)=>{if(text.split(a).length!==2)throw Error('도약 '+a);text=text.replace(a,()=>b)};
    one("frame=54}\n","frame=54}\n      else if(!turning&&c.hop?.leap){const l=c.hop.leap;key='hunt'+l.side;s={t:l.t,fx:l.land&&id==='gon'?hindFix(l.side,l.t):0,calm:l.calm};frame=54}\n      else if(!turning&&c.hop?.claw!=null){key='scratch'+c.climbs;s={t:Math.min(c.hop.claw,codeTimes.scratch-.001),reach:c.hop.reach};frame=49}\n");
    // 착지부터 설 때까지 가까운 뒷발을 서기 그림의 발 자리에 묶는다. 표는 도약 그림에서 그 발이 닿는 점(칸)이다
    one("const mice={","const hindAt={R:[-.47,[.4,-.442],[.55,-.448],[.62,-.468],[.8,-.467],[.88,-.462],[1.68,-.455],[1.7,-.462]],L:[-.53,[.4,-.525],[.55,-.526],[.6,-.514],[.66,-.495],[.7,-.481],[.75,-.456],[.8,-.432],[.88,-.395],[1.68,-.381],[1.7,-.395]]};\nconst hindFix=(side,t)=>{const [to,...q]=hindAt[side];let i=1;while(i<q.length-1&&t>q[i][0])i++;const a=q[i-1],b=q[i],u=Math.max(0,Math.min(1,(t-a[0])/(b[0]-a[0])));return (to-a[1]-(b[1]-a[1])*u)/mice['m'+side].k*(1-smooth(t,1.7,1.77))};\nconst mice={");
    one("      if(!c.goal&&!a)wanted=[];\n","      if(!c.goal&&!a)wanted=[];\n      if(c.climbs&&id in hunters){wanted=['hunt'+c.climbs,'walk'+c.climbs+'45','loaf'+c.climbs,...c.claws?['scratch'+c.climbs]:[]];for(const k of wanted)get(k,time)}\n      if(c.leaves&&id in hunters)for(const k of ['hunt'+c.leaves,'walk'+c.leaves+'45']){const p=get(k,time);if(c.hop)urgent(p,1,time)}   // 타워로 걸어갈 때 미리 연다. 내려오려고 서 있으면 먼저 연다\n");
    one("mouse=frame===54?mice[a?.nut]:null","leap=frame===54?c.hop?.leap:null,mouse=leap?mice[(id==='ses'?'s':'m')+leap.side]:frame===54?mice[a?.nut]:null");
    // 뛰는 동안의 자리는 초원이 정한다. 그림마다 다른 뒷발 자리만 맞춘다
    // 이름표: 서 있는 앞뒤에는 선 얼굴을, 숙인 동안에는 숙인 얼굴을 따라간다(타워에서만)
    one("let face=put?put.face.map((v,i)=>v/(i%2?m.height:m.width)):P.face;","let face=put?put.face.map((v,i)=>v/(i%2?m.height:m.width)):P.face;if(frame===49&&c.hop){const q=smooth(s.t,.4,.7)*(1-smooth(s.t,4.55,4.85));face=(key.endsWith('L')?[.375,.097,.567,.325]:[.39,.06,.62,.31]).map((v,i)=>v+(face[i]-v)*q)}");
    // 판 없이 자리에 선다. 서기 그림의 발과 같은 곳에 놓는다(12-28 발 자리를 재어 맞춤)
    one("else if(frame===49){","else if(frame===49&&c.hop){const [cx,fy]=key.endsWith('L')?[1124,1286]:[688,1289];x=(m.width/2-cx)*P.k;y=-(m.height-fy)*P.k-.002}\n      else if(frame===49){");
    one("else if(mouse){const at=m.probe(s.t);","else if(leap){const at=m.probe(s.t),[ax,ay]=m.probe(1.7799).move,q=Math.max(0,Math.min(1,(s.t-1.7)/.16)),g=smooth(q*.5,0,1)*4;x=mouse.dir*(m.width/2-mouse.body+ax*g)*P.k;y=-(m.height-mouse.foot+ay*g)*P.k;put={face:at.face,box:[490,1530]}}\n      else if(mouse){const at=m.probe(s.t);");
    // 공룡에 오른 직후의 눈: 둘러보는 동안 뜨고 귀만 쫑긋, 앉을 때 0.05초에 감아 0.06초에 뜬다. 앉고 2초 남짓 지나면 평소 깜빡임으로 돌아간다
    one("        if(key.startsWith('walk'))s={","        const w=c.wink;let eye=blink;if(w){const now=performance.now()/1000,past=Math.min(.25,now-(w.at??now)),lie=key.startsWith('loaf');w.at=now;if(w.go){w.u=Math.min(w.u+past,lie?w.lie?9:.12:.1);w.lie=lie}else{w.t=(w.t??0)+dt;const e=w.t-.3;ear.ear=e>0&&e<.6?Math.sin(Math.PI*(e%.3)/.3)**2:0;ear.es=e<.3?0:1}eye=w.u<.05?w.u/.05:w.u<.16?1:Math.max(0,1-(w.u-.16)/.06);if(w.u>2.6&&!blinkAt(t))c.wink=null}\n        if(w&&key.startsWith('walk'))s={p:c.hop?.steps?c.step/stride:0,a:c.hop?.steps||0,t,...ear,blink:eye,low:0};\n        else if(w&&key.startsWith('loaf'))s={t,...ear,blink:eye};\n        else if(key.startsWith('walk'))s={");
    one("time-drawnAt>=1/31)","time-drawnAt>=1/31||id==='ses'&&frame===54&&!!c.hop?.leap)");
    one("    hunts:id in hunters,  ","    leapReady:side=>id in hunters&&!!open.get('hunt'+side)?.ready,\n    leapLost:side=>!stage||['hunt'+side,'walk'+side+'45'].some(k=>open.get(k)?.failed),\n    hunts:id in hunters,  ")}
  return text};
