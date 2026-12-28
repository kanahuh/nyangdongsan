// 12-28 가나 님 확정, 운영 배포는 승인 전(t7h). 빼려면 cat-meadow.cjs의 patch에서 bed( ) 한 겹만 벗긴다. 원본은 output/구름방석-시험초원-코드.tgz
// 시험용: 새 아이 한 마리에 구름 방석 하나 · 넓은 초원 · 내려다보는 첫 화면
const html=t=>{const one=(a,b)=>{const n=t.split(a).length-1;if(n!==1)throw Error(n+'곳: '+a.slice(0,90));t=t.replace(a,()=>b)};
const every=(a,b,want)=>{const n=t.split(a).length-1;if(n!==want)throw Error(n+'곳(예상 '+want+'): '+a.slice(0,90));t=t.split(a).join(b)};
one("const CUSH=CUSHP.map(([x,z])=>{",`/* 아이들이 다니는 풀밭. 뒤쪽 끝은 언덕 그림보다 앞에 두고 움직이지 않는다. 방석이 늘면 양옆으로만 넓어진다(12-28 가나 님). more는 처음보다 넓어진 폭 */
const AREA=portraitLayout?{wide:6,back:-13,more:0}:{wide:11,back:-16,more:0};
const edge=()=>Math.min(portraitLayout?-6:-4.5,...CUSH.map(k=>k.z-1.6));
const makeBed=([x,z])=>{`);
one("return {x,z,r:2*BED,top:.75*BED,flat:1,slots:[null],m,shade};\n});",`return {x,z,r:2*BED,top:.75*BED,flat:1,slots:[null],m,shade};
};
const CUSH=CUSHP.map(makeBed);
/* 아이 한 마리에 방석 하나. 이미 놓인 방석과 겹치지 않는 가장 가까운 빈자리에 놓고, 자리가 없으면 풀밭을 양옆으로 넓힌다 */
const bedLook=(x,z)=>{const k=1/(12-z);return [(x-1.52)*k,(x+1.52)*k,-3.5*k,-2.6*k]};   /* 처음 시점에서 보이는 크기 */
const bedOver=(a,b)=>{const w=Math.min(a[1],b[1])-Math.max(a[0],b[0]),h=Math.min(a[3],b[3])-Math.max(a[2],b[2]);return w>0&&h>0?w*h/Math.min((a[1]-a[0])*(a[3]-a[2]),(b[1]-b[0])*(b[3]-b[2])):0};
function addBed(){
  const mid=portraitLayout?-5:-6;
  for(;;){
    let best=null,seed=CUSH.length*7919+17;
    for(let z=AREA.back+2;z<=(portraitLayout?-1:1);z+=.5)for(let x=1.6-AREA.wide;x<=AREA.wide-1.6;x+=.5){
      seed=seed*16807%2147483647;const u=x+(seed%100/100-.5)*.4,v=z+(seed%77/77-.5)*.4,box=bedLook(u,v);
      if(Math.abs(u)>(12-v)*(portraitLayout?.5:.72)+AREA.more)continue;   /* 앞쪽에서 화면 옆으로 너무 멀지 않게 */
      if(CUSH.some(k=>Math.hypot(u-k.x,(v-k.z)*1.4)<4.2||bedOver(box,bedLook(k.x,k.z))>.06)||GIFTS.some(g=>Math.hypot(u-g.x,(v-g.z)*1.4)<3.2))continue;
      const score=Math.hypot(u*.8,v-mid)+seed%50/50*1.5;if(!best||score<best[0])best=[score,u,v];
    }
    if(best){const k=makeBed(best.slice(1));k.wait=k.off=true;CUSH.push(k);return k}
    AREA.back=-16;AREA.wide+=1.5;AREA.more+=1.5;AREA.petals?.(AREA.wide+(portraitLayout?6:12));   /* 세로 화면의 언덕은 z -18.5에서 시작한다. 방석은 -14까지만 */
  }
}`);
// 서 있는 아이 발밑에서 솟지 않게, 비었을 때 나타난다
one("  for(const k of CUSH){\n    k.flat=","  for(const k of CUSH){\n    if(k.wait&&!cats.some(c=>Math.hypot(c.x-k.x,(c.z-k.z)*1.4)<k.r+.9))k.wait=k.off=false;\n    k.flat=");
one("for(const q of CUSH)q.off=!q.slots","for(const q of CUSH)if(!q.wait)q.off=!q.slots");
one("cats.push(cat);pick(cat,true);return cat;","cats.push(cat);while(CUSH.length<cats.length)addBed();pick(cat,true);return cat;");
// 처음 화면 안에서만 → 돌리고 옮겨서 볼 수 있는 풀밭 전체
one("if(z<(portraitLayout?-6:-4.5)||z>6)return false;","if(z<edge()||z>6||Math.abs(x)+half>AREA.wide+1.5)return false;");
one("return l>-.97&&r<.97&&b>-1+2*100/innerHeight;","const reach=(portraitLayout?2.2:1.6)+AREA.more*(r-l)/(2*half);return l>-reach&&r<reach&&b>-1+2*100/innerHeight;");
every("const x=(RND()*2-1)*(portraitLayout?2.6:6.4),z=portraitLayout?-6+RND()*11:-4.5+RND()*8.6;","const [x,z]=anywhere();",3);
one("/* 쉬는 아이끼리 두는 거리 */",`/* 절반은 앞쪽, 절반은 풀밭 전체에서 고른다. 첫 화면 앞이 비지 않게 한다 */
const anywhere=()=>RND()<.5?[(RND()*2-1)*(portraitLayout?2.6:6.4),portraitLayout?-6+RND()*11:-4.5+RND()*8.6]:[(RND()*2-1)*AREA.wide,edge()+RND()*(4.1-edge())];
/* 쉬는 아이끼리 두는 거리 */`);
one("const x=((i%6)-2.5)*(portraitLayout?.95:1.9),z=[4.2,2.2,-.6,-4.2][i/6|0];","const x=i%2?(x0+x1)/2+(RND()*2-1)*5:((i%6)-2.5)*(portraitLayout?.95:1.9),z=i%2?(z0+z1)/2+(RND()*2-1)*5:[4.2,2.2,-.6,-4.2][i/6|0];");
// 새 아이도 방석에서 잔다. 가까운 방석부터
one("if(c.art.rig&&!first){","if(c.art.rig&&!first&&c.onCush==null){\n    c.cush=null;if(c.art.rig.curl&&c.state==='idle'&&RND()<prof().cush&&bedFor(c))return;");
one("function pick(c,first){",`const byNear=c=>(a,b)=>Math.hypot(a.x-c.x,a.z-c.z)-Math.hypot(b.x-c.x,b.z-c.z);
function bedFor(c){
  const {resting}=others(c),beds=CUSH.filter(k=>!k.off&&!k.slots[0]&&hidesNut(sleepBox(k),k.z,c)<.15&&!resting.some(b=>cover(b,sleepBox(k))>.12)).sort(byNear(c)).slice(0,5);
  while(beds.length){const k=beds.splice(Math.floor(RND()*beds.length),1)[0],near=c.x<k.x?0:1;
    for(const side of [near,1-near]){const to=sidePos(k,side);if(!inView(...to,.7))continue;const path=route(c.x,c.z,...to,c);
      if(path.cost>=2||!clearSegment(obstacles(c,GIFTS,CUSH),...to,k.x,k.z))continue;
      k.slots[0]=c;c.cush=CUSH.indexOf(k);c.slot=side;walkTo(c,...to,path);return true}}
  return false;
}
function pick(c,first){`);
one("const start=Math.floor(RND()*beds.length);","beds.sort(byNear(c));const start=Math.floor(RND()*Math.min(5,beds.length));");
// 확대한 채 옆과 뒤로 더 멀리 옮겨 갈 수 있다
one("const wide=portraitLayout?2.6:5.5,c=zoom.base","const wide=AREA.wide+.5,c=zoom.base");
one("THREE.MathUtils.clamp(c.z,.4,Math.max","THREE.MathUtils.clamp(c.z,Math.max(-8,AREA.back+9),Math.max");
one("let far=(-6-c.z)/Math.min","let far=(AREA.back-c.z)/Math.min");
// 찾는 아이가 멀리 있으면 그 앞까지 옮겨 간다
one("  camera.position.add(controls.target);\n  updateView();\n}",`  camera.position.add(controls.target);
  updateView();
  const dx=c.x-controls.target.x,dz=Math.min(0,c.z-controls.target.z+3);
  if(Math.abs(dx)>(portraitLayout?1:3)||dz<-3){zoom.offTo.set(dx,0,dz);zoom.depth=12;keepIn()}
}`);
// 첫 화면: 위에서 내려다본다. 위=0~1, 멀리=1~1.5
one("function composeOpening(){",`function composeOpening(){
  const q=new URLSearchParams(location.search),up=+(q.get('up')??.55),away=+(q.get('far')??1.5),v=camera.position.clone().sub(controls.target),s=new THREE.Spherical().setFromVector3(v);
  s.phi-=highest*up;s.radius=homeDistance*away;camera.position.copy(controls.target).add(v.setFromSpherical(s));updateView();
  lookout.position.copy(camera.position);lookout.quaternion.copy(camera.quaternion);lookout.updateMatrixWorld(true);`);
/* 가림은 이제 처음 열리는 높은 시점에서 본다 */
one("opening.lookAt(controls.target);opening.updateMatrixWorld(true);","opening.lookAt(controls.target);opening.updateMatrixWorld(true);\nconst lookout=opening.clone();   /* 처음 열리는 시점. 서로 가리는지는 여기서 본다. opening은 배경 그림을 그린 시점 */");
one("function seen(x,z,half,high,y=0,view=opening){","function seen(x,z,half,high,y=0,view=lookout){");
one("const [l,b,r]=seen(x,z,half,high);\n  const reach","const [l,b,r]=seen(x,z,half,high,0,opening);\n  const reach");
one("k.home=Math.min(1,lowness(k)/","k.home=Math.min(1,lowness(k,lookout.position)/");
one("(k.home||1)/lowness(k),u=","(k.home||1)/lowness(k,lookout.position),u=");
one("view.copy(opening);view.position.sub(homeTarget)","view.copy(lookout);view.position.sub(homeTarget)");
one("return [opening,camera].every(view=>{\n    const me","return [lookout,camera].every(view=>{\n    const me");
one("opening.updateProjectionMatrix();opening.updateMatrixWorld();","opening.updateProjectionMatrix();opening.updateMatrixWorld();lookout.fov=camera.fov;lookout.aspect=camera.aspect;lookout.updateProjectionMatrix();");
/* 선물은 받는 아이 곁에. 가까운 곳에 쓸 만한 자리가 있으면 완벽한 자리를 찾아 멀리 가지 않는다 */
one("    if(r>closest+1.5)break;","    if(openOnly&&r>4.2&&!found.some(f=>f[5]))return null;   /* 길을 다 열어 두는 자리가 멀면 가까운 자리를 다시 본다 */\n    if(r>closest+1.5||r>(k==='house'?4:3.2)&&found.some(f=>f[5]))break;");
one("const score=r+walk*.65+","const score=r+walk*.65+Math.max(0,origin.z-z)*.4+");
one("found.push([score,x,z,tx,tz]);","found.push([score,x,z,tx,tz,!under&&direct&&Math.max(covered,behind)<=(k==='house'&&r>4?r>5?1:.6:.3)]);");
one("    if(onto>.02)continue;","    if(onto>(k==='scratch'?.3:.12))continue;   /* 방석과 방석 사이에도 놓이게 살짝 스치는 것은 둔다 */");
/* 확대하지 않고 끌어도 넓어진 만큼 옆을 볼 수 있다 */
one("THREE.MathUtils.clamp(target.x-focusX,-1.5,1.5)","THREE.MathUtils.clamp(target.x-focusX,-1.5-AREA.more,1.5+AREA.more)");
/* 풀밭이 넓어지면 꽃잎도 그 옆까지 이어 깐다. 처음 깔린 꽃잎은 그대로 둔다 */
one("m.visible=false;scene.add(m);FLOWERS.push(m);",`m.visible=false;scene.add(m);FLOWERS.push(m);
  let laid=wide+6,s4=1225;const r4=()=>(s4=s4*16807%2147483647)/2147483647,had=new Map();spots.forEach(([x,z])=>had.set(cell(x,z),(had.get(cell(x,z))||0)+1));
  AREA.petals=to=>{
    to=Math.ceil(to);if(to<=laid)return;const list=[];
    for(let x=-to;x<to;x++)if(x<-laid||x>=laid)for(let z=-5;z<17;z++)for(let i=had.get(cell(x,z))||0,want=z<3?2+r4()*3:9+r4()*7;i<want;i++)list.push([x+r4(),z+r4(),.034+r4()*.03,r4()*6.283,paints[r4()*paints.length|0]]);
    laid=to;list.sort((a,b)=>a[1]-b[1]);
    const g=new THREE.BufferGeometry(),add=(name,size,f)=>g.setAttribute(name,new THREE.Float32BufferAttribute(list.flatMap(f),size));
    add('position',3,([x,z])=>[x,.03,z]);add('look',2,([,,size,turn])=>[size,turn]);add('paint',3,p=>{color.set(p[4]).convertLinearToSRGB();return [color.r,color.g,color.b]});
    const more=new THREE.Points(g,m.material);more.frustumCulled=false;more.renderOrder=-50;more.visible=field.visible;scene.add(more);FLOWERS.push(more);
  };`);
/* 맨 뒤 방석보다 조금 뒤까지만 다닌다 */
/* 확대해 지나친 아이의 글자는 이름표와 함께 숨긴다 */
one("c.tag.style.visibility=vis?'':'hidden';","c.tag.style.visibility=c.say.style.visibility=c.purr.style.visibility=vis?'':'hidden';");
one("const w=Math.max(28,Math.min(90,1150/c.cd));c.wig.style.width","c.wig.style.visibility=tmpV.z<1?'':'hidden';const w=Math.max(28,Math.min(90,1150/c.cd));c.wig.style.width");
/* 선물을 받으러 가는 아이가 먼저 지나간다 */
one("/* 선물에 다 와서 자리를 맞추는 마지막 걸음.",`/* 선물을 쓸 자리나 그리로 가는 길을 막은 아이는 가까운 빈자리로 비켜 준다. 자거나 놀거나 먹는 아이는 그대로 둔다 */
function makeWay(c){
  if(window.__noYield||!c.goal||c.goal.k==='churu')return;
  const to=c.via||[c.tx,c.tz];
  const inWay=(x,z)=>Math.hypot(x-c.tx,z-c.tz)<1.35||Math.hypot(x-c.x,z-c.z)<3&&!clearSegment([{x,z,rx:.85,rz:.85}],c.x,c.z,...to);
  for(const o of cats){
    if(o===c||o.art.still&&!o.art.rig||o.onCush!=null||o.cush!=null||o.act||o.goal||o.want||o.petted>0||o.pose==='curl'&&!((c.goal.tries??0)>0&&Math.hypot(o.x-c.tx,o.z-c.tz)<1.35)||o.art.motion?.packet?.visible||uTime.value<(o.moved??0))continue;
    const idle=o.state==='idle',walk=o.state==='walk';
    if(!(idle&&inWay(o.x,o.z)||walk&&Math.hypot(o.tx-c.tx,o.tz-c.tz)<1.35))continue;
    let best=null;
    for(let i=0;i<14;i++){const at=findSpot(o,30);if(!at||Math.hypot(at[0]-c.tx,at[1]-c.tz)<1.9||inWay(...at))continue;
      const far=Math.hypot(at[0]-o.x,at[1]-o.z);if(!best||far<best.far){const path=route(o.x,o.z,...at,o);if(!best||path.cost<6)best={far,at,path}}}
    o.moved=uTime.value+(best?3:.8);
    if(best){o.groomT=0;o.yawn=null;walkTo(o,...best.at,best.path)}
  }
}
/* 선물에 다 와서 자리를 맞추는 마지막 걸음.`);
one("}else if(c.state==='walk'){c.walkT+=dt;","}else if(c.state==='walk'){c.walkT+=dt;if(c.goal&&(c.wayT=(c.wayT??0)-dt)<=0){c.wayT=.3;makeWay(c)}");
one("ma=wa/(wa+wb),mb=wb/(wa+wb);","first=!window.__noYield&&wa&&wb&&!!a.goal!==!!b.goal?(a.goal?a:b):null,ma=first?+(first!==a):wa/(wa+wb),mb=first?+(first!==b):wb/(wa+wb);");
one("forEach(([c,sg])=>{if(movable(c)){c.x+=-uz*sg","forEach(([c,sg])=>{if(movable(c)&&c!==first){c.x+=-uz*sg");
/* 길이 막혀도 바로 포기하지 않고 세 번까지 다시 간다 */
one("        if(c.blockedFor>(nut?6:c.goal?2.5:1)){",`        if(c.goal&&!nut&&c.blockedFor>1.5&&(c.goal.tries??0)<3){const g=c.goal;g.tries=(g.tries??0)+1;c.wayT=0;makeWay(c);c.want=g;approachGift(c,false);continue}
        if(c.blockedFor>(nut?6:c.goal?2.5:1)){`);
/* 숨숨집에 조금 가려진다고 방석을 치우지 않는다. 바닥이 겹칠 때만 치운다 */
one("(g.k==='house'||q.off&&g.k!=='churu')&&hides(g.k,g.x,g.z,q,g.owner)>.02);","(g.k==='house'||q.off&&g.k!=='churu')&&Math.hypot((g.x-q.x)/(giftSize(g.k,g.owner)[0]+q.r),(g.z-q.z)/(1+q.r/1.4))<1);");
/* 선물을 받으러 가다 막히면 쉬는 아이들 사이의 좁은 틈으로도 지나간다 */
one("const restGap=(c,o)=>Math.min(c.tight?.9:1.5,Math.max(.9,","const restGap=(c,o)=>Math.min(c.slim?.55:c.tight?.9:1.5,Math.max(c.slim?.5:.9,");
one("blocks.push(...resters(c));clear=nextLeg(c,blocks,dt)}","blocks.push(...resters(c));clear=nextLeg(c,blocks,dt)}\n      if(!clear&&open&&c.goal&&c.goal.k!=='peanut'&&!c.slim&&!arriving(c)){c.slim=true;c.waitPath=0;blocks.length=things;blocks.push(...resters(c));clear=nextLeg(c,blocks,dt)}");
one("blockedFor:0,tight:false,","blockedFor:0,tight:false,slim:false,");
/* 선물을 받으러 가면서 1.5초 동안 거의 못 다가가면 좁은 틈까지 써서 길을 다시 찾는다 */
one("if(stuck&&!c.goal){c.prD=null;","if(stuck&&c.goal&&c.goal.k!=='peanut'&&!arriving(c)){c.goal.tries=(c.goal.tries??0)+1;c.wayT=0;makeWay(c);const p=route(c.x,c.z,c.tx,c.tz,c);c.via=p.via;c.turns=p.turns??[];c.slim=c.tight=true;c.waitPath=0;c.prD=null;continue}\n          if(stuck&&!c.goal){c.prD=null;");
/* 자리는 직선거리가 아니라 실제로 걸어갈 길이로 고른다. 쉬는 아이가 입구에 있는 자리는 뒤로 미룬다 */
one("const spot=c&&found.slice(0,12).find(([,,,tx,tz])=>route(...from,tx,tz,c).cost<2)||found[0];",`let spot=found[0];
  if(c&&k!=='peanut'){let low=Infinity;
    for(const f of found.slice(0,14)){const [,,,tx,tz]=f,p=route(...from,tx,tz,c),pts=[from,...(p.via?[p.via,...(p.turns??[])]:[]),[tx,tz]];
      const long=pts.slice(1).reduce((n,q,i)=>n+Math.hypot(q[0]-pts[i][0],q[1]-pts[i][1]),0);
      const taken=k!=='churu'&&cats.some(o=>o!==c&&o.onCush==null&&o.state==='idle'&&Math.hypot(o.x-tx,o.z-tz)<1.3);
      const v=f[0]+(long-Math.hypot(tx-from[0],tz-from[1]))*1.5+(p.cost>=2?15:0)+(taken?10:0);if(v<low){low=v;spot=f}}
  }else if(c)spot=found.slice(0,12).find(([,,,tx,tz])=>route(...from,tx,tz,c).cost<2)||found[0];`);
/* 아이 찾기에서 고르면 그 아이 앞까지 다가가고, 걸어가면 따라간다. 손을 대면 따라가기를 멈춘다 */
one("get on(){return this.offTo.lengthSq()>0},home(){this.offTo.set(0,0,0)}};","chase:null,soft:false,get on(){return this.offTo.lengthSq()>0},home(){this.chase=null;this.soft=false;this.offTo.set(0,0,0)}};");
one("1-Math.exp(-dt*30));if(zoom.off.dist","1-Math.exp(-dt*(zoom.soft?4.5:30)));if(zoom.off.dist");
one("  zoom.base.copy(camera.position);\n  if(zoom.off.lengthSq())","  zoom.base.copy(camera.position);\n  if(zoom.chase)chaseCat(zoom.chase);\n  if(zoom.off.lengthSq())");
one("function focusOn(c){",`function chaseCat(c){
  const back=camera.position.clone().sub(controls.target).normalize(),far=Math.max(6,nearest()*1.1);
  const face=c.grp.position.clone();face.y+=.95;
  zoom.offTo.copy(face).addScaledVector(back,far).sub(zoom.base);zoom.depth=far;
}
let meeting;
function comeClose(c,then){   /* 다가가는 모습을 먼저 보여 준 뒤 카드를 연다 */
  clearTimeout(meeting);leaveZoom();zoom.home();updateView();zoom.soft=true;zoom.chase=c;
  meeting=setTimeout(()=>{if(zoom.chase===c&&!document.querySelector('dialog[open]'))then()},1300);
}
for(const kind of ['pointerdown','wheel'])cv.addEventListener(kind,()=>{clearTimeout(meeting);zoom.chase=null;zoom.soft=false},{capture:true,passive:true});
function focusOn(c){`);
one("bindPark({cats,gifts,placeGift,count})","bindPark({cats,gifts,placeGift,count,comeClose})");
one("THREE.MathUtils.clamp(c.z,Math.max(-8,AREA.back+9),","THREE.MathUtils.clamp(c.z,AREA.back+4,");
one("window.__dbg={cats,CUSH,","window.__dbg={now:()=>uTime.value,setPose,obstacles,clearSegment,resters,route,makeWay,inWalk:(x,z)=>walkable(x,z),giftSpot,standingPoint,placeGift,removeGift,GIFTS,bedExit,AREA,inView,findSpot,focusOn,addBed,zoom,THREE,cats,CUSH,");
return t}
module.exports=(f,t)=>{const one=(a,b)=>{if(t.split(a).length!==2)throw Error(f+' '+(t.split(a).length-1)+'곳: '+a);t=t.replace(a,()=>b)};
  if(f==='nyangdongsan.html')t=html(t);
  if(f==='meadow/park.js'){one('bindPark({cats,gifts,placeGift,count})','bindPark({cats,gifts,placeGift,count,comeClose})');
    one('()=>showCat(c), c.def.portrait','()=>find(c), c.def.portrait');one('if (found.length === 1) showCat(found[0]);','if (found.length === 1) find(found[0]);');
    one('  function chooseCat() {','  /* 찾기에서 고르면 목록을 닫고 그 아이에게 다가간 뒤 카드를 연다 */\n  function find(cat) { panel.close(); comeClose(cat,()=>showCat(cat)); }\n  function chooseCat() {')}
  // 새 아이 카드: 선물이 몇 개든 한 줄로 가운데 놓는다. 전에는 모두 가운데 칸에 놓여 세로로 쌓였다
  if(f==='meadow/park.css')one('#gifts:has(p[hidden]) button:not([hidden]) {grid-column:2}','#gifts:has(p[hidden]):not([hidden]) {display:flex;justify-content:center}\n#gifts:has(p[hidden]) button {flex:0 0 calc((100% - 16px)/3)}');
  return t};
