// 사진으로 만든 아이의 땅콩 치고 쫓기를 초원에 잇는다(12-29 t7m 통과). 새 그림은 없다. 스크래쳐의 낮춘 몸·두 팔과 45° 걷기를 이어 쓴다
// 묶음(rig.js)의 스크래쳐에 nut이 적힌 아이만 켜진다: rig(text)가 그 표시와 앞발 계산을 내놓게 한다. 네 아이와 24종은 전과 같은 길로 간다
// 순서와 박자는 랄의 확정 화면(cat-ral-peanut.cjs)과 같다. 길이는 머리 높이 100 기준, x는 확정 화면의 자리다(초원의 아이 자리는 x=-34, 높이 6)
const once=(name,text)=>(a,b)=>{const n=text.t.split(a).length-1;if(n!==1)throw Error('사진 아이 땅콩 '+name+' '+n+'곳: '+a.slice(0,90));text.t=text.t.replace(a,()=>b)};
function rig(text){
  const o={t:text},one=once('rig.js',o);
  const near=text.match(/scratch:\{sitSole:\d+,/)?.[0];if(!near)throw Error('묶음에 스크래쳐가 없음');
  const paw=text.slice(text.indexOf(near)).match(/"near":\{"shoulder":\[[^\]]*\],"elbow":\[[^\]]*\],"wrist":\[[^\]]*\],"paw":(\[[^\]]*\])/)?.[1];if(!paw)throw Error('앞발 자리를 찾지 못함');
  const xy=JSON.parse(paw);if(xy.length!==2||!xy.every(Number.isFinite))throw Error('앞발 자리가 숫자가 아님 '+paw);
  const GR=+(text.slice(text.indexOf(near)).match(/"GR":([\d.]+)/)?.[1]??0);
  one(near,near.replace('{',`{nut:{paw:${paw},ground:${6+GR}},`));
  one('scratch:{total:TOTAL,','scratch:{armMove,rest:REST_,soles:D.soles,ground:6+(D.GR||0),total:TOTAL,');
  return o.t;
}
// 초원에서 도는 계산. 글자 그대로 cat-meadow.js에 들어간다
function nutMoves(paw,step,ground){
  const sat=x=>Math.max(0,Math.min(1,x)),ss=(a,b,x)=>{x=sat((x-a)/(b-a));return x*x*(3-2*x)},PI2=Math.PI*2;
  const key=(t,T)=>{let i=0;while(i<T.length-2&&t>T[i+1][0])i++;const [a,p]=T[i],[b,q]=T[i+1];return p+(q-p)*ss(a,b,t)};
  const TOTAL=8.1,DOWN=.38,HIT1=1.3,HIT2=2.2,UP=2.62,GO=2.7,STOP=4.95,CATCH=STOP+.46,PUSH=6.9,BACK=7.4,CYCLE=.36,low=t=>(t>=DOWN&&t<UP)||(t>=STOP&&t<BACK);
  const wink=(t,c)=>ss(c-.18,c-.04,t)*(1-ss(c+.06,c+.22,t)),lid=t=>Math.max(wink(t,DOWN),wink(t,UP),wink(t,STOP),ss(5.9,6.06,t)*(1-ss(6.5,6.68,t)),wink(t,BACK));
  const amount=t=>Math.min(sat((t-GO)/.28),sat((STOP-t)/.3)),phase=[0],moved=[0];   // 디딘 발이 밀어낸 만큼만 나아간다
  for(let i=1;i<=TOTAL*240;i++){const a=amount((i-.5)/240);phase.push(phase[i-1]+(a>0?1/240/CYCLE:0));moved.push(moved[i-1]+Math.max(0,a)*step/240/CYCLE)}
  const X=moved.at(-1),read=(T,t)=>{const u=sat(t/TOTAL)*(T.length-1),i=Math.min(T.length-2,Math.floor(u));return T[i]+(T[i+1]-T[i])*(u-i)};
  const FX=-7,FH=9,T1=14,T2=24,PAW={near:{x:[[0,0],[.8,0],[1.1,-9],[HIT1,T1],[1.44,T1-3],[1.66,0],[1.72,0],[1.99,-10],[HIT2,T2],[2.32,T2-3],[2.52,0],[STOP,6],[STOP+.14,8],[CATCH,0],[5.7,0],[6.3,-5],[6.75,-5],[PUSH+.16,2],[7.3,0],[TOTAL,0]],
    y:[[0,0],[.8,0],[1.08,13],[HIT1,11],[1.44,12],[1.66,0],[1.72,0],[1.97,16],[HIT2,13],[2.34,11],[2.5,0],[STOP,24],[STOP+.14,26],[CATCH,2],[PUSH,2],[PUSH+.16,6],[7.3,0],[TOTAL,0]]},
   far:{x:[[0,-20],[HIT2,-17],[2.5,-18],[STOP,6],[STOP+.2,8],[CATCH+.08,FX],[5.7,FX],[6.3,FX-5],[6.75,FX-5],[PUSH+.1,FX],[7.3,-6],[TOTAL,-6]],y:[[0,0],[STOP-.01,0],[STOP,22],[STOP+.2,26],[CATCH+.08,FH],[PUSH-.05,FH],[PUSH+.1,FH+6],[7.34,0],[TOTAL,0]]}};
  const lunge=t=>key(t,[[0,0],[1.1,-6],[HIT1,4],[1.5,3],[1.72,0],[1.99,-7],[HIT2,11],[2.34,9],[2.56,0],[TOTAL,0]]),at=(g,t)=>{const x=key(t,PAW[g].x),y=key(t,PAW[g].y);return {x,y,up:Math.min(1,y/24),r:Math.min(.16,y*.007)}};
  // 땅콩: 윤곽은 catnip-peanut 그림의 너비를 1로 잰 것. 땅에 닿는 점은 돌아간 윤곽의 가장 낮은 곳이다
  const WIDE=.54*155.4578516885812,HULL=[[-.3796,.0443],[-.3717,.0052],[-.3574,-.026],[-.3151,-.0768],[-.2533,-.1126],[-.2188,-.1217],[.1628,-.1829],[.1927,-.1849],[.4147,-.153],[.4316,-.1172],[.3099,.0716],[.2832,.099],[.2533,.1178],[.2201,.1315],[.1901,.138],[-.1699,.1914],[-.207,.1947],[-.2415,.1914],[-.2773,.1816],[-.3053,.1673],[-.334,.1465],[-.3568,.1217],[-.3724,.0944],[-.3796,.0579]];
  const HIT=paw[0]+9+T1,ROLL=T2-T1,REST=HIT+.4316*WIDE,GRAB=paw[0]+25,roll=(t,a,d,p=2)=>1-(1-sat((t-a)/d))**p,wob=(t,t0,d,k,n)=>t>t0?k*Math.sin(sat((t-t0)/d)*PI2*n)*(1-sat((t-t0)/d)):0;
  function toy(t,dir){
    const far=X+GRAB-REST-ROLL,held=t>CATCH?(t<PUSH+.16?key(t,PAW.near.x):2*(1-ss(PUSH+.16,7.7,t))):0,x=REST+ROLL*roll(t,HIT1,.62)+far*roll(t,HIT2,2.6,1.75)+held+(REST-GRAB)*roll(t,PUSH+.12,.75);
    const r=PI2*2*roll(t,HIT2,2.05,1.6)+wob(t,HIT1,.8,.2,1.5)-wob(t,4.2,.7,.13,1)+wob(t,CATCH,.4,.07,1)+wob(t,PUSH+.12,.85,.14,1.5),c=Math.cos(r),s=Math.sin(r);let bottom=-1e9;for(const [px,py] of HULL)bottom=Math.max(bottom,px*dir*s+py*c);
    const hop=(k,h)=>{const u=(t-HIT2-k)/.26;return u>0&&u<1?4*u*(1-u)*h:0},lift=hop(0,46/4.06)+hop(.27,22/4.06);return {x,y:bottom*WIDE+lift,turn:-r*dir,lift,rise:Math.max(0,paw[1]-9-ground)*ss(0,1.1,t)*(1-ss(7.4,8.05,t))}}   // rise: 앞발이 닿는 줄
  function pose(t,tail,ear,S){
    const n=at('near',t),f=at('far',t),hold=t>=STOP,br=Math.sin(PI2*(t-6)/1.6)*.5*ss(5.6,5.9,t)*(1-ss(6.7,6.9,t)),back=Math.max(0,-n.x)/20,dip=ss(DOWN,.8,t)*(1-ss(2.36,UP,t))+ss(STOP,CATCH,t)*(1-ss(7,BACK,t)),rise=hold?1-ss(STOP,STOP+.4,t)+ss(BACK-.23,BACK,t):1-ss(DOWN,.78,t)+ss(UP-.23,UP,t);
    return {tail,ear,n,f,arms:{near:S.armMove('near',n),far:S.armMove('far',f)},blink:lid(t),
      chest:[lunge(t)-back*2.4-(hold?0:rise*3)+(hold?-3*(1-ss(STOP,CATCH,t)):0),-back+(hold?0:rise*5)+(hold?4*(1-ss(STOP,CATCH,t)):0)+br],nod:[lunge(t)-back*1.6,-back*.8-dip*1.5+br,-dip*.075-(hold?ss(5.7,6.2,t)*(1-ss(6.7,7,t))*.03:0)]}}
  // 발밑 그늘 [x,y,너비,높이,진하기]. 초원의 아이 그늘과 겹치므로 확정 화면의 .6배. 걷는 동안에는 두지 않는다
  function shades(t,s,S){const g=S.ground,on=.6*ss(0,.3,t)*(1-ss(UP-.14,GO,t)+ss(STOP,STOP+.4,t))*(1-ss(TOTAL-.35,TOTAL-.05,t)),k=4.06,p=([x,y,w,h,a])=>[x+34,y-g,w/k,h/k,a*on];
    return (low(t)?[[0,g,470,52,.22],...S.soles.hind.map(([x,y])=>[x,y+.6,100,22,.62]),...[['near',s.n],['far',s.f]].map(([q,m])=>[S.rest[q][2][0]+m.x+1,S.rest[q][2][1]-9,100,22,.62*(1-.6*m.up)])]:[...S.soles.stand.map(([x,y])=>[x,y+.6,100,22,.62]),[-40,g,430,52,.22]]).map(p)}
  return {TOTAL,X,stand:REST+34,wide:WIDE,low,lid,amount,running:t=>t>=GO&&t<STOP,holding:t=>t>=STOP,phase:t=>read(phase,t),moved:t=>read(moved,t),toy,pose,shades};
}
function patch(file,text){
  const o={t:text},one=once(file,o);
  if(file==='meadow/gon-code.js'){
    one("export const nutPath=(side,id)=>{","export const nutRig={of:()=>null};   // 사진 아이의 땅콩 자리. 초원이 채운다\nexport const nutPath=(side,id)=>{\n  const own=nutRig.of(id);if(own&&!mice[side])return {dir:side==='L'?-1:1,stand:own.stand,back:0,end:own.run-own.stand,toy:own.run,roll:false,stop:chaseStop,time:chaseTime,body:[.85,1.7],tail:.8};");
    one("export const nutScale=id=>(LOOK[id]??LOOK.gon).nutWide/.76","export const nutScale=id=>(nutRig.of(id)?.wide??(LOOK[id]??LOOK.gon).nutWide)/.76");
  }
  if(file==='nyangdongsan.html'){
    one("nutPath,nutRoll,","nutPath,nutRig,nutRoll,");
    one("const nutCat=(c,owner)=>(o=>o?.nuts?o:undefined)((c??cats.find(o=>o.owner===owner))?.code);","const nutCat=(c,owner)=>(o=>o?.code?.nuts?o.code:o?.art.rig?.nut??undefined)(c??cats.find(o=>o.owner===owner));\nnutRig.of=id=>id==null?null:cats.find(o=>o.art.id===id)?.art.rig?.nut??null;");
    one("||c.code?.ready&&c.code.nuts&&nutAlone(g,c))","||(c.code?.ready&&c.code.nuts||c.art.rig?.nut)&&nutAlone(g,c))");
    one("||k==='scratch'&&c.art.rig?.scratch)){","||k==='scratch'&&c.art.rig?.scratch||k==='peanut'&&c.art.rig?.nut)){");
    one("c.nutSide&&c.code?.nutted(c.nutSide)?","c.nutSide&&(c.code??c.art.rig?.nut)?.nutted(c.nutSide)?");
    one("const d=c.code.ran(a.nut,a.t)*c.dir;c.x=a.x0+a.rx*d;c.z=a.z0+a.rz*d;c.sayTxt=","const d=(c.code??c.art.rig.nut).ran(a.nut,a.t)*c.dir;c.x=a.x0+a.rx*d;c.z=a.z0+a.rz*d;c.sayTxt=");
    // 불러올 때 이미 놓인 땅콩은 아이의 동작이 온 뒤에 크기를 맞춘다
    one("if(g.k==='peanut'&&!g.fit&&g.m.userData.ready){g.fit=true;if(nutCat(null,g.owner))","if(g.k==='peanut'&&!g.fit&&g.m.userData.ready&&nutCat(null,g.owner)){g.fit=true;");
    one("if(g.k!=='bowl'&&g.k!=='house'&&!g.roll&&","if(g.k!=='bowl'&&g.k!=='house'&&!g.roll&&g!==mug?.g&&");
    // 칠 때와 구를 때는 땅콩이 앞, 두 앞발로 잡을 때는 앞발이 앞. 걸어와 선 자리의 작은 어긋남은 치기 전에 없앤다
    one("    const inset=g.m.scale.y*GROUND[g.k]","    if(using&&g.k==='peanut'&&c.act.nut&&c.art.rig?.nut){const a=c.act,T=c.transition?.length?0:a.t,N=c.art.rig.nut,q=N.toy(a.nut,T),d0=c.dir*N.stand,[sx,sz]=nutSpot(a.x0,a.z0,d0),e=1-THREE.MathUtils.smoothstep(T,0,1.1),[tx,tz]=nutSpot(a.x0+(x-sx)*e,a.z0+(z-sz)*e,c.dir*q.x,-q.rise/Math.max(.2,-camera.getWorldDirection(tmpV).y));\n      g.m.position.set(tx,groundH(tx,tz),tz);g.m.translateY(q.y);g.m.rotateZ(q.turn);g.m.translateY(-g.m.scale.y/2);under(g.sh,tx,tz,g.sh.scale.y*.8);g.sh.position.y=.015;g.sh.material.opacity=.6*Math.max(.3,1-q.lift*1.6);continue}\n    const inset=g.m.scale.y*GROUND[g.k]");
  }
  if(file==='meadow/cat-meadow.js'){
    one("const TRAY_TIME=5.4;","const nutMoves="+nutMoves.toString()+";\nconst TRAY_TIME=5.4;");
    one("let trayState=0,traySide=1,trayOn=null,trayT=0;","let trayState=0,traySide=1,trayOn=null,trayT=0,nutT=0;\n  // 땅콩: 낮춘 몸은 스크래쳐, 쫓기는 45° 걷기의 그림이다\n  const NUT=pack.scratch?.nut&&kinds.diag&&!home?nutMoves(pack.scratch.nut.paw,cycle(kinds.diag.rig)/U*Math.SQRT1_2,pack.scratch.nut.ground):null,nut=NUT&&{stand:NUT.stand*U,run:NUT.X*U,wide:NUT.wide*U,nutted:()=>true,ran:(side,t)=>NUT.moved(t)*U,toy(side,t){const q=NUT.toy(t,side==='L'?-1:1);return {x:(q.x+34)*U,y:q.y*U,turn:q.turn,lift:q.lift*U,rise:q.rise*U}}};let nutToy=null;");
    one("k==='scratch'&&trayKinds.length)&&!busy(),","k==='scratch'&&trayKinds.length||k==='peanut'&&!!nut)&&!busy(),");
    one("get mug(){return now==='drink'?mug:null}","nut,get mug(){return now==='drink'?mug:nutToy}");
    one("inside=!!house&&!c.transition?.length;last=time;","inside=!!house&&!c.transition?.length,peanut=nut&&c.state==='act'&&c.act?.nut&&c.act.g.k==='peanut'?c.act.g:null;last=time;");
    one("some(g=>g?.k==='scratch')&&trayKinds.length)loadTray(c);","some(g=>g?.k==='scratch'||nut&&g?.k==='peanut')&&trayKinds.length)loadTray(c);\n      nutToy=null;if(peanut){if(trayState===3)c.act.dur=0;lieView=c.act.nut==='L'?104:108;nutT=now==='stand'&&trayState===2&&!c.transition?.length?Math.min(c.act.t,NUT.TOTAL):0;nutToy={g:peanut,front:!NUT.holding(nutT)}}");
    one("const goes=c.state!=='idle'&&!house&&!cup&&!tray,","const goes=c.state!=='idle'&&!house&&!cup&&!tray&&!peanut,");
    one("goal=goes||tray||reaching?","goal=goes||tray||peanut||reaching?");
    one("||!!cup||!!tray)||reaching;","||!!cup||!!tray||!!peanut)||reaching;");
    one("tray&&trayState<3&&(now!=='stand'||view!==want||trayState<2)","(tray&&trayState<3||peanut)&&(now!=='stand'||view!==want||trayState!==2)");
    one("const s=R.state(c.step/cycle(R.rig)+(flip<0?.5:0),amount,t,","const dash=peanut&&NUT.running(nutT),s=R.state(dash?NUT.phase(nutT):c.step/cycle(R.rig)+(flip<0?.5:0),dash?NUT.amount(nutT):amount,t,");
    one("kinds.scratch.scratch.blink(trayT):0,R.blinkAt","kinds.scratch.scratch.blink(trayT):0,peanut&&trayState===2?NUT.lid(nutT):0,R.blinkAt");
    one("const show=tray&&trayState===2&&","const show=peanut&&trayState===2&&NUT.low(nutT)?'scratch':tray&&trayState===2&&");
    one("      if(show==='scratch'||far>0);","      if(peanut&&trayState===2){const N=kinds[left&&kinds.scratchL?'scratchL':'scratch'],to=left?-1:1,q=NUT.pose(nutT,t,s.ear,N.scratch);\n        NUT.shades(nutT,q,N.scratch).forEach(([x,y,w,h,k],i)=>{const m=scuffs[i];m.visible=k>.004;m.position.set(x*U*to,y*U,0);m.scale.set(w*U,h*U,1);m.material.opacity=k});\n        if(show==='scratch')for(const k of ['fore','near']){const m=N.mesh[k],u=m.material.uniforms;N.place(k,'near',q);m.geometry.attributes.p.needsUpdate=true;m.visible=true;u.b.value=k==='near'?q.blink:0;u.fit.value.set(N.at.near[0],N.at.near[1],U/N.K,to)}}\n      if(show==='scratch'||far>0);");
  }
  return o.t;
}
module.exports={patch,rig,nutMoves};
