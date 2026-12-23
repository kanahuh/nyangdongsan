// Loaded only by scripts/verify-meadow.cjs inside a copy of the actual meadow module.
const playback={renderFrame:true};
const next=()=>new Promise(resolve=>requestAnimationFrame(resolve));
const check=(ok,description)=>{if(!ok)throw Error(description)};
const waitUntil=async(fn,label)=>{
  for(let n=0;n<360;n++){if(fn())return;await next();}
  throw Error(label);
};
const query=s=>document.querySelector(s);
const click=s=>query(s).click();
// The current tongue is painted into the bowl canvas. Read the final
// pixels at full extension and project the tip into the cup's coordinates.
function checkSip(c,g){
  const page=c.bowlPage,mesh=c.mesh;
  check(page && page.variant===g.e && page.mouth===24 &&
    page.texture===mesh.material.uniforms.page.value && !c.tongue.visible,'물그릇과 혀 그림');
  const {width,height}=page.pen.canvas;
  const scale=page.image.width/412,left=233*scale,w=36*scale,top=(g.e===1?131:119)*scale;
  check(width===page.image.width && height===228*scale &&
    mesh.material.uniforms.rect.value.z===width && mesh.material.uniforms.rect.value.w===height,
    '물 마시는 전신이 합성·표시 중에 축소됨');
  const data=page.pen.getImageData(left,top,w,30*scale).data;
  let last=-1;
  for(let i=0;i<data.length;i+=4){
    if(data[i+3]>160 && data[i]-data[i+1]>45 && data[i]-data[i+2]>35)last=i/4;
  }
  check(last>=0,'혀가 보이지 않음');
  const tip=mesh.position.y+mesh.scale.y*(1-(top+Math.floor(last/w)+.5)/height);
  const surface=g.m.scale.y*(g.m.userData.wave.position.y-g.m.userData.base);
  const x=width*(.5+(g.m.scale.x*g.m.userData.wave.position.x-mesh.position.x)/mesh.scale.x);
  check(Math.abs(tip-surface)<.013 && x>=left && x<=left+w,'혀와 물 사이 거리');
}
// Check the shadow just below the painted outline, including both raised ends.
function checkCushionContact(){
  const {width:w,height:h}=cushion.image;
  const canvas=document.createElement('canvas');
  canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext('2d');
  ctx.drawImage(cushion.image,0,0);
  const pixels=ctx.getImageData(0,0,w,h).data,probe=new THREE.Raycaster();
  for(const [i,{m,shade}] of CUSH.entries()){
    const img=shade.material.map.image;
    const shadow=img.getContext('2d').getImageData(0,0,img.width,img.height).data;
    for(const u of [.1,.2,.5,.8,.9]){
      const x=Math.round((w-1)*u);
      let y=h-1;
      while(y>0&&pixels[4*(y*w+x)+3]<100)y--;
      const edge=m.localToWorld(new THREE.Vector3(u-.5,.5-(y+2)/h,0));
      probe.setFromCamera(edge.project(camera),camera);
      const uv=probe.intersectObject(shade)[0]?.uv;
      const n=uv&&Math.floor(uv.x*img.width)+Math.floor((1-uv.y)*img.height)*img.width;
      check(shade.visible&&uv&&shadow[4*n+3]*shade.material.opacity>30,'구름베개 밑선과 그림자 분리 '+i+' / '+u);
    }
  }
}
async function exercise(){
  await waitUntil(()=>window.__ok,'초원 시작');
  if(query('#welcome')?.open)click('#welcome .visit');
  await document.fonts.ready;
  await waitUntil(()=>cushion.image&&field.material.uniforms.picture.value.image,'초원 그림');
  check(cats.every(c=>c.state==='walk'&&c.onCush==null&&c.cush==null)&&CUSH.every(k=>k.slots.length===1&&!k.slots[0]),'첫 장면 각자 걷기');
  tick();
  checkCushionContact();
  check(!query('#clock')&&!query('#give')&&document.querySelectorAll('#dock button').length===2,'하단 버튼');
  for(const t of [0,6.2,12,18.3,22,12]){
    hour=t;applyTime();tick();
    check(TOD.h===t&&BIRDS.every(b=>b.m.visible&&Math.sign(b.m.scale.x)===b.dir),'시각과 새 방향');
  }
  await waitUntil(()=>cats.every(c=>['seat','rest','loaf','daily'].every(n=>!c.art[n]||c.art[n].image)),'첫 화면 뒤에 받는 그림');
  for(const c of cats){preparePlay(c);c.t=1e5;}
  await Promise.all(cats.map(c=>c.art.pending));
  await waitUntil(()=>cats.every(({art})=>art.id!=='ses'||art.walk2?.image&&art.hunt?.image),'쎄쎄 옆걸음과 사냥');
  check(cats.every(({art})=>art.walk && (art.id==='ses'
    ? art.seat?.image && art.loaf?.image && !art.daily && !art.rest && !art.play
    : art.play && art.daily)),'그림 시트 누락');

  // A cold sheet can retain the previous frame while it decodes. Only the
  // comparison pose may wait. The house must still show #2 on entry.
  const savePose=async(c,n)=>{
    c.transition=[[n,.1]];
    try{
      await waitUntil(()=>drawCat(c,0)===n&&c.frame===n,'기준 자세 '+c.owner+' #'+n);
    }finally{c.transition=[];}
  };
  const dirs=[[0,1],[-1,1],[1,1],[-1,0],[1,0],[0,-1]];
  const rows=dirs.map(v=>walkingView(...v,right));
  const outsideCurl=new Map();
  await waitUntil(()=>cats.find(c=>c.art.id==='gon').art.walk2?.image,'곤지 옆걸음과 뒤 걸음');
  // Pixel bounds of the two independent approved profiles. Compare the visible
  // bodies, excluding the intentionally different margins around the tails.
  const gonWidths=[1051,1051,1051,1051,1051,1051,1051,1051,1090,1068,1068,1068,1087,1068,1068,1068];
  // Hold time (ears and tail) and the drawing fixed. A fractional change in
  // step used to rotate and translate the head even within the same drawing.
  const poseInputs=c=>JSON.stringify(Object.values(c.mesh.material.uniforms)
    .map(({value})=>value?.isTexture ? value.uuid : value));
  check(rows.join(',')==='112,104,108,100,40,116','6방향 선택');
  // Use one mouse and move the cat around it. Testing only random gift
  // placement missed the hard-coded approach from the left.
  for(const kind of ['mouse','toy'])for(const [dx,dz] of [...dirs,[-1,-1],[1,-1]]){
    const cat={x:dx*3,z:dz*3,dir:1};
    const spot=standingPoint({x:0,z:0,k:kind},cat);
    check(spot&&(!dx||spot[0]*dx>0)&&(!dz||spot[1]*dz>0),'쥐돌이 진입 방향 '+[dx,dz]);
    check(Math.hypot(...spot)>=1.139&&Math.hypot(...spot)<=2.101,'쥐돌이와 노리는 자리 간격');
  }
  for(const c of cats){
    let left=0,rightWidth=0;
    const drawn=new Set(),{step,view,transition}=c;
    for(const n of rows)for(let i=0;i<8;i++){
      c.transition=[];c.view=n;c.step=(i+.5)*.07467;
      drawCat(c,0);
      if(c.art.id==='ses'){
        drawCat(c,.3);
        const pose=poseInputs(c);
        c.step=(i+.8)*.07467;
        drawCat(c,.3);
        check(pose===poseInputs(c),'쎄쎄 걸음 사이 머리 흔들림 #'+c.frame);
        check(c.mesh.material.uniforms.useWalkRig.value,'쎄쎄 귀·꼬리 움직임 #'+c.frame);
      }
      drawn.add(c.frame);
      let visibleWidth=c.mesh.scale.x, foot=c.mesh.position.y;
      if(c.art.id==='gon'){
        const row=(c.frame-120)>>3;
        const [w,h]=c.mesh.material.uniforms.gaitCell.value.toArray();
        check(c.mesh.material.uniforms.useWalkRig.value && w>0 && h>0,'곤지 귀·꼬리 움직임');
        foot+=[62,49,97,57,134,42][row]*c.mesh.scale.y/h;
        check(Math.abs(foot)<.00001,'곤지 발선 #'+c.frame);
        if(row<2)visibleWidth*=gonWidths[c.frame-120]/w;
      }
      if(n===100)left+=visibleWidth;
      if(n===40)rightWidth+=visibleWidth;
      check(c.mesh.scale.x>0&&Math.abs(foot)<.06,'발 위치와 좌우 방향');
    }
    Object.assign(c,{step,view,transition});
    check(drawn.size===48,'여섯 방향의 걷기 여덟 장');
    check(Math.abs(rightWidth/left-1)<.03,"좌우 평균 몸 길이");
    await savePose(c,2);
    outsideCurl.set(c,{2:c.mesh.scale.clone()});
    if(c.art.id==='gon'){
      await savePose(c,82);
      outsideCurl.get(c)[82]=c.mesh.scale.clone();
    }
    drawCat(c,0);
  }
  playback.renderFrame=false;
  let total=0,kicks=0,laps=0;
  const giftCases=['bowl','bowl','peanut','house','mouse','churu','scratch'];
  const hasPeanut=!!query('#gifts').querySelector('[data-kind=peanut]');
  for(const [index,c] of cats.entries()){
    for(const [cycle,kind] of giftCases.entries()){
      // 땅콩을 잠시 빼도 다음 아이의 두 물컵은 항상 0번, 1번이다.
      if(kind==='peanut'&&!hasPeanut)continue;
      const kicksBefore=kicks;
      for(const other of cats)other.t=1e5;
      if(kind==='bowl')forcedCup=randomSeed=cycle;
      click('#find');query('#choices').children[index].click();
      check(query('#giftBtn').textContent==='선물하기','카드 버튼');
      click('#giftBtn');query('#gifts').querySelector(`[data-kind=${kind}]`).click();
      const g=GIFTS.at(-1);
      check(g.busy===c&&g.k===kind,'선물 주인');
      await waitUntil(()=>g.m.userData.ready && !c.art.pending,kind);
      const map=g.m.material.map,variant=g.e;
      if(kind==='bowl')check(variant===cycle,'컵 무늬 둘 다 시험');
      const saved=JSON.parse(localStorage.getItem(GKEY)).at(-1);
      check(saved.owner===c.owner&&saved.e===variant&&saved.k===kind,'저장된 선물 주인과 모양');
      let reached=false,anchor,tip=0;
      const mouseFrames=new Set();
      let mouseDir,mouseHit=false;
      const from=[c.x,c.z],still=c.state==='idle';
      for(let frame=0;frame<1800;frame++){
        // A bed exit can start the request after the first animation frame.
        if(c.art.pending)await c.art.pending;
        tick();
        if(c.state==='walk'&&c.onCush==null){
          // On an unoccupied surface the rim is already at full height.
          let surface=groundH(c.x,c.z);
          for(const obj of [...CUSH,...GIFTS.filter(g=>g.k==='scratch'&&g.m.userData.ready)]){
            const tray=obj.k==='scratch',owner=tray?obj.busy:obj.slots[0];
            if(obj.off || owner&&owner!==c)continue;
            const d=Math.hypot((c.x-obj.x)/(tray?1.16:obj.r),(c.z-obj.z)/(tray?.65:obj.r/1.4));
            const top=tray?2.32*45/256:obj.top;
            surface=Math.max(surface,groundH(c.x,c.z)+top*(1-THREE.MathUtils.smoothstep(d,1,1.58)));
          }
          check(Math.abs(c.y-surface)<.001,'발 높이 '+c.owner+' '+kind+' 실제 '+c.y+' 지면 '+surface);
        }
        if(c.act?.g===g&&!c.transition?.length){
          if(!reached)renderer.render(scene,camera);
          reached=true;
          if(kind==='mouse'){
            const a=c.act;
            mouseDir??=Math.sign((g.x-a.x0)*a.rx+(g.z-a.z0)*a.rz);
            check(c.dir===mouseDir,'쥐돌이를 등지는 방향 '+c.owner);
            if(a.hit){
              check(a.t>=2.27,'앞발보다 먼저 움직인 쥐돌이');
              mouseHit=true;
            }
            if(a.t<2.9&&!a.dash){
              if(c.frame<40){
                mouseFrames.add(c.frame);
                check(Math.sign(c.mesh.scale.x)===mouseDir,'쥐돌이 도약 좌우 반전');
              }
              if(c.frame===9&&c.art.id==='gon'){
                // A second #9 in hunt.webp cuts a notch through the neck.
                const u=c.mesh.material.uniforms;
                check(u.page.value.image===c.art.daily.image&&u.rect.value.toArray().join(',')==='635,568,295,228','곤지 착지 얼굴·목이 끊긴 그림');
              }
            }
          }
          if(kind==='bowl'){
            check(g.m.visible&&g.e===variant&&g.m.material.map===map&&c.frame===12,'물그릇 변경');
            if(c.mesh.material.uniforms.lap.value>.98){
              check(Math.abs(c.y-groundH(c.x,c.z))<.001,'베개 턱에 걸린 채 물 마시기');
              checkSip(c,g);
              tip++;
            }
            if(c.act.t<.34||c.act.t>drinkDuration-.34){
              check(!c.tongue.visible&&!c.bowlPage.mouth&&!g.m.userData.wave.visible,'고개를 들 때 남은 혀나 물결');
            }
            if(g.m.userData.wave.visible)laps++;
          }
          if(kind==='peanut'&&c.act.t>=5.26){
            anchor??=[c.x,c.z];
            check(c.x===anchor[0]&&c.z===anchor[1]&&c.frame>=53&&c.frame<=56,'발차기 중 몸 위치');
            kicks++;
          }
          if(kind==='churu')check(!g.m.visible&&(c.act.t>=6||c.frame===13&&c.composite),'엎드려 앞발로 쥐고 먹기');
          if(kind==='house'){
            const curl=g.m.userData.entryRight?82:2;
            check(c.mesh.visible&&c.frame===curl&&c.mesh.scale.equals(outsideCurl.get(c)[curl]),'숨숨집 안팎 체구');
          }
        }
        if(reached&&!c.act)break;
      }
      check(reached&&!c.act,kind+' 시작·종료 '+index);
      if(kind==='mouse'){
        // 합성 시계를 한 번에 돌려도 새 방향의 앉기 그림을 풀 브라우저 프레임이 필요하다.
        await waitUntil(()=>drawCat(c,uTime.value)!==9&&c.mesh.scale.x>0,'쥐돌이 뒤 앉기');
        check(mouseHit&&c.mesh.scale.x>0,'쥐돌이 접촉·복귀');
        if(c.art.id==='gon'||c.art.id==='ses')check([36,37,38,39,23,8,10,9].every(n=>mouseFrames.has(n)),'쥐돌이 웅크림부터 착지까지 '+c.owner);
      }
      if(kind==='churu')check(!still||c.x===from[0]&&c.z===from[1],'쉬던 아이가 츄르를 먹으러 움직임');
      if(kind==='peanut')check(kicks>kicksBefore,'땅콩 발차기 '+index);
      if(kind==='bowl'){
        check(tip>5&&g.m.visible&&g.m.material.map===map,'물 마시기');
        check(Math.hypot(c.x-g.x,c.z-g.z)>.9 && c.mesh.renderOrder<g.m.renderOrder,'일어날 때 물컵에 앞발이 겹침');
        // Keep the cup even if the crowded meadow makes the cat wait.
        for(let i=0;i<30;i++){
          tick();
          check(g.m.visible&&g.m.material.map===map&&!g.m.userData.wave.visible,'마신 뒤 물컵이 달라짐');
          check(Math.hypot(c.x-g.x,c.z-g.z)>.78,'컵 곁에서 다른 아이에게 밀림');
        }
      }
      if(GIFTS.includes(g)){
        check(!g.busy&&g.owner===c.owner,'동작 종료 후 선물 주인');
        for(const other of cats)if(c!==other)check(!goGift(other,g),'다른 아이가 선물 사용');
        removeGift(g);
      }
      total++;
      await next();
    }
  }
  // A fixed, unobstructed walk across the cup is a separate reproduction.
  // A forced destination among stationary neighbours may itself be occupied.
  const positions=cats.map(c=>[c.x,c.z]);
  for(const c of cats)for(const variant of [0,1]){
    for(const [i,other] of cats.entries()){
      releaseBed(other);
      Object.assign(other,{x:50+i*4,z:0,t:1e5,state:'idle',lastState:'idle',pose:'sit',transition:[],groomT:0,act:null,goal:null,want:null,via:null,lastTray:null});
    }
    const z=portraitLayout?-2:2.8;
    c.x=-1.35;c.z=z;
    const g=makeGift('bowl',0,z,0,variant,c.owner);
    g.busy=c;
    await waitUntil(()=>g.m.userData.ready,'마신 뒤 보행용 컵');
    check(goGift(c,g),'물컵 접근');
    let drank=false,departed=false,arrived=false;
    for(let i=0;i<630;i++){
      tick();
      if(c.act?.g===g&&!c.transition?.length)drank=true;
      if(!drank||c.act)continue;
      if(!departed){walkTo(c,1.25,z);departed=true;}
      check(g.m.visible&&!g.m.userData.wave.visible,'물컵을 남기고 떠나기');
      check(Math.hypot(c.x-g.x,c.z-g.z)>.78,'물컵 관통 '+c.owner);
      if(Math.hypot(c.x-1.25,c.z-z)<.16){arrived=true;break;}
    }
    check(arrived,'컵을 돌아 반대편까지 가기 '+c.owner);
    removeGift(g);
  }
  for(const [i,c] of cats.entries()){
    [c.x,c.z]=positions[i];c.state='idle';c.pose='sit';c.t=1e5;
  }
  // One double tap counts once, even when several hearts appear. The view stays still.
  const ses=cats.find(c=>c.art.id==='ses');
  Object.assign(ses,{view:112,transition:[],lastState:'idle',groomT:0});
  const petsBefore=petTotal(ses);
  click('#find');query('#choices').children[cats.indexOf(ses)].click();
  check(!query('#today')&&!query('#card').textContent.includes('오늘의 기록'),'카드에 일별 기록이 남음');
  check(!query('#petBtn'),'카드에 쓰다듬기 버튼이 남음');
  click('#closeBtn');
  const view=camera.projectionMatrix.clone();
  petting.begin(ses);
  for(let j=0;j<18;j++)tick();
  check(petTotal(ses)===petsBefore+1&&document.querySelectorAll('.heart').length===5,'쓰다듬기 한 번과 하트 연출');
  check(ses.purrOn&&camera.projectionMatrix.equals(view),'쎄쎄 쓰다듬기와 골골, 화면은 그대로');
  dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));
  for(let j=0;j<96;j++)tick();
  check(controls.enabled&&!query('.heart'),'쓰다듬기 복귀');
  click('#bring');
  check(!query('#upload').getClientRects().length && query('#files').disabled
    && !query('#photo-note').getClientRects().length && query('#arrival .next').hidden,
    '미리보기에서 사진 선택이나 생성 표시');
  const checkAppearanceLabels=()=>check(!/코숏|품종|코리안 쇼트헤어/.test(query('#arrival').textContent),'등록 화면의 분류 문구');
  checkAppearanceLabels();
  check(query('#arrival .manual').textContent.trim()==='비슷한 생김새 선택하기','생김새 선택 버튼');
  click('#arrival .manual');
  checkAppearanceLabels();
  check(query('#arrival-title').textContent==='비슷한 생김새 선택하기','생김새 선택 제목');
  check(document.querySelectorAll('#arrival [data-look]').length===23,'생김새 23종 유지');
  click('[data-look="coats/russian-blue"]');
  check(!query('#petname').value&&query('#arrival .picked img').getAttribute('alt')==='러시안 블루','이름 없이 품종 선택');
  check(query('#arrival .manual').textContent.trim()==='생김새 다시 선택하기','생김새 재선택 버튼');
  click('#arrival .manual');
  click('[data-look="coats/ksh-09"]');
  check(query('#arrival .picked img').alt==='턱시도' && !query('#upload').getClientRects().length
    && !query('#arrival .next').textContent.includes('생성'), '품종에서 코숏으로 직접 변경');
  query('#petname').value='보ㄹ';
  query('#petname').dispatchEvent(new Event('input',{bubbles:true}));
  check(!query('.form-error').textContent,'조합 중 이름에 오류가 뜸');
  click('#arrival .next');
  check(query('.form-error').textContent==='이름을 완성된 글자로 적어 주세요.','미완성 이름 확인');
  query('#petname').value='검증';
  click('#arrival .next');
  await waitUntil(()=>query('.public-card:not([hidden])') && !query('#arrival .next').disabled,'첫 모습');
  checkAppearanceLabels();
  check(query('#arrival .custom summary').textContent==='생김새 다시 선택하기','확인 화면에서 생김새 재선택');
  check(query('.who b').textContent==='검증'&&!query('.who span').textContent,'공개 전 이름과 날짜 공란');
  check(cats.length===4 && !query('.public-card img[src^="blob:"]'),'등록 전 비공개');
  const eyes=query('#arrival [data-part="eyes"]');
  eyes.value='blue';
  eyes.dispatchEvent(new Event('change'));
  await waitUntil(()=>!query('#arrival .next').disabled,'눈 색 변경');
  const preview=query('.public-card .large').src;
  click('#arrival .back');
  query('#petname').value='검증이';
  click('#arrival .next');
  await waitUntil(()=>!query('#arrival .next').disabled && query('.public-card:not([hidden])'),'이전에서 돌아옴');
  check(query('.who b').textContent==='검증이' && query('#arrival [data-part="eyes"]').value==='blue'
    && query('.public-card .large').src===preview,'이름만 고치면 고른 눈 색과 그림을 유지');
  click('#arrival .next');
  await waitUntil(()=>!query('#arrival') && cats.length===5,'미리보기 초원에 도착');
  check(cats.length===5&&cats.at(-1).def.date==='','날짜 미입력');
  click('#find');query('#choices').lastElementChild.click();
  check(query('#face').src===preview,'확인한 그림과 카드');
  check(!query('#cd').textContent,'빈 날짜 카드');
  const resident=cats[0],guest=cats.at(-1);
  const original=guest.art.still.image.toDataURL(),motion=guest.art.motion;
  check(motion&&!query('#giftBtn').hidden,'새 아이 츄르 받기');
  click('#giftBtn');
  const enabled=query('#gifts').querySelectorAll('button:not([hidden])');
  check(enabled.length===1&&enabled[0].dataset.kind==='churu','준비한 동작만 제공');
  const before=GIFTS.length;
  enabled[0].click();
  await waitUntil(()=>motion.packet?.userData.ready,'새 아이 츄르');
  check(!motion.accepts('churu')&&placeGift('bowl',guest)===false,'중복과 준비 전 선물 차단');
  const {x,z}=guest;
  let licks=0,extended=false,purred=false;
  for(let i=0;i<195;i++){
    tick();
    const {tongue,mesh}=guest,packet=motion.packet;
    if(tongue.visible&&!extended)licks++;
    extended=tongue.visible;
    purred||=guest.purrOn;
    if(extended){
      check(packet.visible&&mesh.renderOrder<packet.renderOrder&&packet.renderOrder<tongue.renderOrder,'새 아이 츄르 앞뒤');
      if(tongue.scale.y>.09){
        const tip=new THREE.Vector3(15/256-.5,1-56/85,0).multiply(packet.scale).applyQuaternion(packet.quaternion).add(packet.position);
        check(Math.abs(tip.x-tongue.position.x)<.001&&tip.y<=tongue.position.y&&tip.y>=tongue.position.y-tongue.scale.y,'혀와 츄르 접점');
      }
    }
    check(guest.x===x&&guest.z===z&&guest.frame===0&&guest.pose==='sit','앉은 몸과 발 위치');
  }
  check(licks===9&&purred&&!guest.purrOn&&!extended&&!motion.packet&&motion.accepts('churu'),'아홉 번 핥기와 골골 뒤 복귀');
  check(GIFTS.length===before&&guest.art.still.image.toDataURL()===original,'바닥 선물과 첫 모습 보존');
  showCat(resident);
  check(query('#gifts').querySelectorAll('button:not([hidden])').length===query('#gifts').querySelectorAll('button').length,'기존 아이의 선물 복원');
  click('#closeBtn');
  const ownCup=makeGift('bowl',0,0,0,0,resident.owner);
  check(guest.owner!==resident.owner&&!goGift(guest,ownCup),'같은 털색의 다른 아이가 선물 사용');
  Object.assign(ownCup,{id:'stored-resident',at:Date.now()});
  const privateCup=makeGift('bowl',0,0,0,1,guest.owner);
  saveGifts();
  const stored=JSON.parse(localStorage.getItem(GKEY));
  check(stored.length===1&&stored[0].owner===resident.owner,'이번 창에만 온 아이의 선물 제외');
  removeGift(ownCup);removeGift(privateCup);
  check(!renderer.info.programs.some(p=>p.diagnostics?.runnable===false),'셰이더 오류');
  check(!report.textContent.includes('FAIL'),report.textContent);
  report.textContent='PASS  6방향 × 8컷 × 4아이  ·  선물 '+total+'회  ·  물결 '+laps+'프레임  ·  사진 없이 직접 선택과 날짜 공란  ·  새 아이 츄르 9회와 골골';
  await contactSheet(rows);
}
async function contactSheet(rows){
  const main=document.createElement('main');
  const css=document.createElement('style');
  css.textContent=`
    main{position:fixed;inset:0;background:#faf6eb;color:#503e2d;z-index:120;overflow:auto;padding:24px max(3vw, (100vw - 1210px)/2) 28px}
    main h1{font:700 30px/1.15 Gaegu,sans-serif;margin:0}
    main p{font-size:14px;word-break:keep-all}
    main nav{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin:14px 0}
    main button{padding:8px 15px;border-radius:22px;font-size:15px;background:#ede7d9}
    main [aria-pressed=true]{background:#ffd485;color:#503d24;font-weight:bold}
    main canvas{width:100%;min-width:1020px;display:block}
    main section{overflow:auto}
    #c,.ntag,#top,#dock,.wigl,.purr,#report{display:none}
  `;
  main.innerHTML=`<h1>냥동산 · 네 아이 동작 대조</h1>
    <p>왼쪽과 오른쪽은 화면 기준입니다. 한 줄씩 눈가, 앞다리와 뒤꿈치, 털색을 따라 보세요. 숨숨집은 집 전체가 보이도록 축소했습니다.</p>
    <nav><button data-speed="1">정상 속도</button><button data-speed="0.5">절반 속도</button><button data-speed="0">멈춤</button><button id="advance">한 컷씩</button><button id="dirs">여섯 방향</button><button id="actions">잠과 놀이</button><button id="water">물 마시기 확대</button></nav>
    <section><canvas width="2640" height="1310"></canvas></section><p id="summary"></p>`;
  document.head.append(css);document.body.append(main);
  query('#summary').textContent=report.textContent;
  const section=main.querySelector('section');
  query('#dirs').onclick=()=>{waterOnly=false;section.scrollLeft=0;draw(time);};
  query('#actions').onclick=()=>{waterOnly=false;draw(time);section.scrollLeft=section.scrollWidth;};
  query('#water').onclick=()=>{waterOnly=true;section.scrollLeft=0;draw(time);};
  let waterOnly=false;
  const board=main.querySelector('canvas'),ink=board.getContext('2d');
  const labels=['정면','왼쪽 45°','오른쪽 45°','왼쪽 90°','오른쪽 90°','뒤','식빵 ↔ 잠','걷기 ↔ 씰룩','물','땅콩','숨숨집'];
  const isolated=new THREE.Scene(),cam=new THREE.OrthographicCamera(-1.36,1.36,2.55,-.32,.1,70);
  cam.position.set(0,0,8);isolated.background=new THREE.Color('#e3eabc');
  renderer.setPixelRatio(1);renderer.setSize(360,380,false);
  ink.fillStyle='#583c28';ink.font='bold 29px sans-serif';
  labels.forEach((text,j)=>ink.fillText(text,j*240+24,35));
  const actors=cats.slice(0,4);
  for(const [i,c] of actors.entries()){
    c.grp.position.set(0,0,0);c.grp.quaternion.identity();c.mesh.visible=true;c.transition=[];c.act=null;
    c.groomT=0;c.hunt=null;
    ink.fillText(c.def.name,8,83+i*305);
    c.props=[makeGift('bowl',0,0,0,i%2),makeGift('peanut',0,0,0,0),makeGift('house',0,0,0,0),makeGift('bowl',0,0,0,1-i%2)];
  }
  await waitUntil(()=>actors.every(c=>c.props.every(g=>g.m.userData.ready)),'소품');
  function draw(t){
    if(waterOnly){
      if(board.width!==1550){board.width=1550;board.height=1070;}
      board.style.minWidth='620px';
      ink.fillStyle='#583c28';ink.font='bold 23px sans-serif';
      for(const [i,c] of actors.entries()){
        isolated.add(c.grp);
        c.grp.position.x=.57;c.state='act';c.transition=[];c.hunt=null;
        for(let j=0;j<4;j++){
          const g=c.props[i%2===Math.floor(j/2)?0:3];
          const moment=j%2?t%drinkDuration:.52;
          c.act={g,t:moment};g.m.visible=true;isolated.add(g.m);
          g.m.position.set(.57,-g.m.scale.y*g.m.userData.base,0);
          waterRipple(g,moment);drawCat(c,moment);
          cam.zoom=1.56;cam.position.set(.21,-.53,8);cam.updateProjectionMatrix();
          renderer.render(isolated,cam);
          ink.drawImage(cv,0,89,360,221,j*388,33+i*264,380,233);
          ink.fillText(c.def.name+'  ·  '+(j<2?'고양이 컵':'강아지 컵')+(j%2?'  재생':'  혀끝'),j*388+10,i*264+26);
          isolated.remove(g.m);
        }
        isolated.remove(c.grp);
      }
      cam.position.set(0,0,8);
      return;
    }
    if(board.width!==2640){
      board.width=2640;board.height=1310;board.style.minWidth='';
      ink.fillStyle='#583c28';ink.font='bold 29px sans-serif';
      labels.forEach((text,j)=>ink.fillText(text,j*240+24,35));
      actors.forEach((c,i)=>ink.fillText(c.def.name,8,83+i*305));
    }
    for(const [i,c] of actors.entries()){
      isolated.add(c.grp);
      const cell=(j,g)=>{
        if(g){
          isolated.add(g.m);g.m.visible=g.k!=='peanut';
          g.m.position.set(c.grp.position.x,g.k==='house'?-.18:-(g.m.userData.base||0)*g.m.scale.y,0);
          if(g.k==='bowl')waterRipple(g,c.act.t);
        }
        drawCat(c,t);
        cam.zoom=j===10?.565:1;cam.updateProjectionMatrix();
        renderer.render(isolated,cam);
        ink.drawImage(cv,240*j,95+305*i,236,248);
        if(g)isolated.remove(g.m);
      };
      for(let j=0;j<labels.length;j++){
        c.grp.position.x=j===8?.44:0;
        c.state=j<6?'walk':'idle';c.view=rows[j];c.pose='loaf';
        c.step=t;c.act=null;c.hunt=null;c.transition=[];
        if(j===6)c.pose=(t+i*.81)%7<4.9?'loaf':'curl';
        if(j===7){
          const phase=t%4;
          c.state='walk';c.view=40;
          if(phase>1.8&&phase<3.8)c.transition=[[phase<2||phase>3.6?39:[36,37,38,37][Math.floor((phase-2)*5)%4]]];
        }
        const g=c.props[j-8];
        if(g){
          c.state='act';c.pose='curl';
          c.act={t:j===9?5.26+t%3.13:j===8?t%drinkDuration:t,g};
        }
        cell(j,g);
      }
      isolated.remove(c.grp);
    }
  }
  let speed=1,time=.125,last=performance.now();
  function select(value){
    speed=value;
    for(const b of main.querySelectorAll('[data-speed]'))b.setAttribute('aria-pressed',+b.dataset.speed===value);
  }
  for(const b of main.querySelectorAll('[data-speed]'))b.onclick=()=>select(+b.dataset.speed);
  query('#advance').onclick=()=>{select(0);time+=1/12;draw(time);};
  select(matchMedia('(prefers-reduced-motion: reduce)').matches?0:1);draw(time);
  function animate(now){
    const delta=now-last;
    if(delta>=1000/15){
      last=now;
      if(speed&&!document.hidden){time+=Math.min(.2,delta/1000)*speed;draw(time);}
    }
    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);
}
exercise().catch(e=>{if(query('main'))query('main').remove();report.style.display='block';fail(e);});
