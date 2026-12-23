// 시험용 초원: 운영 코드(origin/main) 위에 코드로 걷는 새 아이만 얹어 내 컴퓨터에서 연다. 운영 파일과 데이터는 바꾸지 않는다.
// node scripts/cat-meadow.cjs [포트]   → http://localhost:4310  (같은 와이파이의 휴대폰은 화면에 뜨는 주소)
const fs=require('fs'),os=require('os'),path=require('path'),http=require('http'),{execSync}=require('child_process'),{randomUUID}=require('crypto'),sharp=require('sharp');
const root=path.join(__dirname,'..'),K2=3.2,PORT=+process.argv[2]||4310;
const SIT_SOLE={};   // 앉은 그림의 발바닥 자리. 시작할 때 잰다
const CATS={'coats/new-munchkin':{name:'먼치킨',swap:'munchkin'},'coats/new-persian':{name:'페르시안',swap:'persian'},'coats/new-norwegian-forest':{name:'노르웨이숲',swap:'norwegian-forest'},'coats/new-ragdoll':{name:'랙돌',swap:'ragdoll'},'coats/new-turkish-angora':{name:'터키시앙고라',swap:'turkish-angora'},'coats/new-scottish-fold':{name:'스코티시폴드',swap:'scottish-fold'},'coats/new-tuxedo':{name:'턱시도',swap:'ksh-09'},'coats/new-mackerel':{name:'고등어',swap:'ksh-06'},'coats/new-cheese':{name:'치즈',swap:'ksh-07'},'coats/new-gray':{name:'회색',swap:'ksh-03'},'coats/new-white':{name:'흰색',swap:'ksh-02'},'coats/new-black':{name:'검정',swap:'ksh-01'},'coats/new-cream':{name:'크림',swap:'ksh-04'},'coats/new-cheese-white':{name:'치즈와흰색',swap:'ksh-08'},'coats/new-tabby':{name:'고등어단색',swap:'ksh-05'},'coats/new-russian-blue':{name:'러시안블루',swap:'russian-blue'},'coats/new-siamese':{name:'샴',swap:'siamese'},'coats/new-british-shorthair':{name:'브리티시',swap:'british-shorthair'},'coats/new-american-shorthair':{name:'아메리칸',swap:'american-shorthair'},'coats/new-bengal':{name:'뱅갈',swap:'bengal'},'coats/new-cow':{name:'젖소',swap:'ksh-10'},'coats/new-calico':{name:'삼색',swap:'ksh-11'},'coats/new-tortie':{name:'카오스',swap:'ksh-12'}};   // 고르기 목록의 어느 아이를 새 아이로 바꾸는지
const VIEWS={side:'걷기',diag:'오른쪽45',turn:'정면뒤'},LEFT={sideL:'걷기-왼쪽',diagL:'왼쪽45'};
// 좌우 무늬가 다른 아이(젖소·삼색·카오스)는 '새아이-이름왼-몸.png'이 있다. 왼쪽으로 걸을 때 그 원화를 뒤집어 쓴다
// 식빵과 웅크려 자기는 그림이 있는 아이만 싣는다. 좌우 무늬가 다른 아이는 양쪽이 다 있어야 싣는다. 잠은 식빵에서 이어지므로 식빵이 있어야 한다
const has=f=>fs.existsSync(path.join(root,'output/새아이-'+f)),views=name=>{const two=has(name+'왼-몸.png'),ready=k=>has(name+`-${k}-오른쪽.html`)&&(!two||has(name+`왼-${k==='앉기'?'앉기45':k}몸.png`)&&has(name+`-${k}-왼쪽.html`)),seat=ready('앉기'),loaf=ready('식빵'),curl=loaf&&ready('잠');
  return {...VIEWS,...two?LEFT:{},...seat?{seat:'앉기-오른쪽',...two?{seatL:'앉기-왼쪽'}:{}}:{},...loaf?{loaf:'식빵-오른쪽',...two?{loafL:'식빵-왼쪽'}:{}}:{},...curl?{curl:'잠-오른쪽',...two?{curlL:'잠-왼쪽'}:{}}:{}}};
// 걷기 그림이 다 갖춰진 아이만 싣는다
for(const [k,c] of Object.entries(CATS))if(Object.values(views(c.name)).some(v=>!fs.existsSync(path.join(root,`output/새아이-${c.name}-${v}.html`)))){console.log('아직 걷기 그림이 없어 뺌: '+c.name);delete CATS[k]}

// 확인받은 시험 화면에서 그림과 움직임 코드를 꺼낸다. 관절·꼬리·눈 계산은 여기서 고치지 않는다.
function read(name,view){
  const kind=view.replace('L',''),s=fs.readFileSync(path.join(root,`output/새아이-${name}-${views(name)[view]}.html`),'utf8'),all=s.slice(s.indexOf('<script>')+8);
  if(kind==='curl')return readCurl(name,view,all);
  const img=JSON.parse(all.match(/IMG=(\{"[^}]*\})/)[1]),sit=kind==='turn'&&path.join(root,`output/새아이-${name}-정면앉기.png`),SIT=sit&&fs.existsSync(sit);
  if(SIT)img.sit='x,'+fs.readFileSync(sit).toString('base64');
  const cut=(a,b)=>{const i=all.indexOf(a),j=all.indexOf(b,i);if(i<0||j<0)throw Error(name+' '+kind+': '+a);return all.slice(i+a.length,j)};
  const swap=(t,a,b)=>{if(t.split(a).length!==2)throw Error(kind+' 한 곳이 아님: '+a);return t.replace(a,()=>b)};
  let head=all.slice(0,all.indexOf("for(const k of ['gl',")).replace(/IMG=\{"[^}]*\}/,'IMG=null');
  head=swap(head,'const G=14','const G=20');
  let frag=cut('gl.FRAGMENT_SHADER,','));\ngl.linkProgram');
  frag=swap(frag,'precision highp float;','precision highp float;uniform vec4 boxA,boxC;uniform vec3 tint;uniform float fade;');
  frag=swap(frag,'vec2 s=v/vec2(${W}.,${H}.);','vec2 s=(v-boxA.xy)/boxA.zw,z2=(v-boxC.xy)/boxC.zw;');
  frag=swap(frag,'texture2D(a,s)','texture2D(a,s,-.6)');frag=swap(frag,'texture2D(c,s)','texture2D(c,z2,-.6)');
  frag=swap(frag,'gl_FragColor=k;','gl_FragColor=vec4(k.rgb*mix(vec3(1.),tint,.22),k.a)*fade;');   // 초원의 시간대 색: 다른 아이와 같은 몫
  if(kind==='turn'&&frag.includes('if(eye>.5)k*='))frag=swap(frag,'if(eye>.5)k*=','if(eye>.5&&eye<1.5)k*=');   // 앞발 사이 빈틈은 선 그림에만 둔다. 앉은 그림(eye 2)은 다리 사이에 털이 있다
  const give=kind==='loaf'||kind==='seat'?`eyes:FIT.eyes,place:(k,v,s)=>pose(M[k],s),frag:FRAG,root:0,at:{near:[X0-34*K,Y0]},drop:(HY-Y0)/K,rig:CAT,earTurn,blinkAt,state:(p,a,t,ear,k)=>({ear,blink:k})`
    :kind==='turn'?`eyes:FIT.eyes,place,placeSit,frag:FRAG,root:sole.tail-(TP[0][1]+6)*K,at:{front:[VX.front,FLOOR-(RIG.ground||0)*K],back:[VX.back,FLOOR-(RIG.ground||0)*K],sit:[VX.front,FLOOR-(RIG.ground||0)*K]},floor:FLOOR,soles:sole,CX,rig:RIG,earTurn,blinkAt,state:(p,a,t,ear,k)=>({p,a,t,ear,k})`
    :`eyes:FIT.eyes||[{eye:FIT.eye}],place:(k,v,s)=>pose(M[k],s),frag:FRAG,root:0,at:{near:[X0+(${kind==='side'?'-90':'-34'})*K,Y0-(${kind==='side'?0:6}+(RIG.ground||0))*K]},rig:CAT,earTurn,blinkAt,state:(p,a,t,ear,k)=>({legs:${kind==='side'?'walk':'diag'}(CAT,p,a),tail:t,ear,blink:k})`;
  if(SIT)head+=SEAT.replace('/*SOLE*/0',()=>SIT_SOLE[name]);else if(kind==='turn')head+='\nconst placeSit=null;';
  return {img,code:`${head}\nconst f=n=>n.toFixed(2),FRAG=${frag};\nreturn {W,H,K,M,${give}};`};
}
// 웅크려 자기: 눈을 감은 그림 한 장이고 등과 옆구리만 숨 쉰다. 숨의 폭과 자리는 확인받은 잠 화면의 계산 그대로다
function readCurl(name,view,all){
  const m=all.match(/IMG="(data:[^"]+)"/),a=all.indexOf('const FIT='),i=all.indexOf(',IMG="'),b=all.indexOf('const {W,H,K,X0,GY}=FIT'),c=all.indexOf('for(let j=0;j<ny;j++)',b),d=all.indexOf('cv.width=W',c);
  if(!m||[a,i,b,c,d].some(n=>n<0))throw Error(name+' 잠 화면의 형식이 다름');
  const calc=all.slice(b,d).replace("cv=document.getElementById('gl'),",'');if(calc.includes('document'))throw Error(name+' 잠 화면의 형식이 다름');
  return {img:{near:m[1]},code:`${all.slice(a,i)};\n${calc}
const M={near:{v:V.map(q=>({x:q[0],y:q[1],b:q[2]})),ix,pos:new Float32Array(V.length*2)}};
return {W,H,K,M,eyes:[],root:0,at:{near:[X0-45*K,GY]},rig:null,earTurn:()=>0,blinkAt:()=>0,state:(p,a,t)=>({breath:.5-.5*Math.cos(2*Math.PI*t/SEC),blink:0}),
  place:(k,at,s)=>M.near.v.forEach((o,i)=>{M.near.pos[i*2]=o.x;M.near.pos[i*2+1]=o.y-s.breath*o.b*RISE*K}),
  frag:'precision highp float;varying vec2 v;uniform sampler2D a;uniform vec4 boxA;uniform vec3 tint;uniform float fade;void main(){vec4 k=texture2D(a,(v-boxA.xy)/boxA.zw,-.6);gl_FragColor=vec4(k.rgb*mix(vec3(1.),tint,.22),k.a)*fade;}'};`};
}
// 앉기: 머리와 귀·눈은 정면 서기와 같은 좌표를 쓴다. 숨은 가슴에서만, 꼬리는 바닥에 놓인 바깥 곡선과 끝만 움직인다.
const SEAT=`
sole.sit=FIT.frontSole;M.sit=grid('sit');const SEAT_SOLE=/*SOLE*/0,WIDE=RIG.tailWidth>30,ST=WIDE?[[-62,64],[-83,52],[-90,37],[-84,25],[-72,20],[-60,20]]:[[-60,58],[-84,46],[-95,30],[-88,17],[-74,13],[-62,13]];   // 장모종은 꼬리가 굵다
const SG=RIG.ground||0,sitY=y=>!SG||y>=200?y:y<=20?y+SG:20+SG+(y-20)*(180-SG)/180;for(const t of ST)t[1]=sitY(t[1]);   // 다리가 짧은 아이는 앉은 그림(cat-sit.cjs)과 같은 높이로 옮긴다
for(const o of M.sit.v){const [x,y]=o.u;let b=[1e9];for(let i=0;i<5;i++){const a=ST[i],c=ST[i+1],dx=c[0]-a[0],dy=c[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy))),d=Math.hypot(x-a[0]-t*dx,y-a[1]-t*dy);if(d<b[0])b=[d,(i+t)/5]}
  o.w=(1-ss(WIDE?22:13,WIDE?34:24,b[0]))*ss(.12,.55,b[1])*(1-ss(-68,-57,x));o.h=b[1];o.b=ss(sitY(30),sitY(120),y)*(1-ss(sitY(150),192,y))}
function placeSit(s,drop){const m=M.sit,w=2*Math.PI*s.t/3.8,b=.5-.5*Math.cos(w);m.v.forEach((o,i)=>{let [x,y]=o.u;const x0=x,y0=y;
  if(o.b){x*=1+.013*b*o.b;y+=.7*b*o.b}
  if(o.w){const a=2*Math.PI*s.t/3.2-1.3*o.h;x+=2.2*o.w*Math.sin(a);y+=1.6*o.w*o.h*(1+Math.sin(a-.6))}
  if(s.ear&&x0>0&&y0>255)[x,y]=earAt([x0,y0],s.ear);
  if(drop<1&&y0<185){const a=Math.abs(x);if(a>30){const k=.36+.64*ss(sitY(120),185,y0);x=Math.sign(x)*(30+(a-30)*(k+(1-k)*drop))}}   // 일어날 때 엉덩이와 꼬리를 다리 뒤로 모은다. 앞다리는 그대로다
  m.pos[i*2]=VX.front+x*K;m.pos[i*2+1]=FLOOR-y*K-(SEAT_SOLE-FIT.frontSole)*drop})}`;
// 츄르: 몸은 식빵 그림 그대로이고 봉지와 혀만 더 싣는다. 자리와 핥는 때는 확인받은 츄르 화면의 값이다
async function snack(name,kind,file,files){
  const dir=kind==='loafL'?'왼쪽':'오른쪽',at=k=>path.join(root,`output/새아이-${name}-${k}-${dir}.html`);if(!fs.existsSync(at('츄르')))return null;
  const [s,l]=['츄르','식빵'].map(k=>fs.readFileSync(at(k),'utf8')),body=t=>t.match(/FIT=\{.*?\},IMG=\{"[^}]*\}/)[0];if(body(s)!==body(l))throw Error(name+' 츄르와 식빵의 몸이 다름');
  const o=JSON.parse(s.match(/const SNACK=(\{.*?\}),LICKS/)[1]),calc=s.slice(s.indexOf('LICKS=[['),s.indexOf('const pic={}')),K=+s.match(/"K":([\d.]+)/)[1],q=K2/K,bytes=k=>Buffer.from(o[k].split(',')[1],'base64');
  if(!calc.includes('winkAt'))throw Error(name+' 츄르 화면의 형식이 다름');
  const pack=bytes('pack'),m=await sharp(pack).metadata(),tw=Math.round(144*q),th=Math.round(120*q),purl=`rig/churu-${require('crypto').createHash('md5').update(pack).digest('hex').slice(0,8)}.webp`,turl=`rig/${file}-${kind}-tongue.webp`;
  files[purl]??=await sharp(pack).resize(Math.round(m.width*q),Math.round(m.height*q),{fit:'fill'}).webp({quality:90,alphaQuality:95}).toBuffer();
  files[turl]=await sharp(bytes('tongue')).resize(tw*8,th*6,{fit:'fill'}).webp({quality:90,alphaQuality:95}).toBuffer();
  return `{pack:{url:'${purl}',box:${JSON.stringify([...o.at,m.width,m.height])}},tongue:{url:'${turl}',box:${JSON.stringify([...o.lip,144,120])}},...(()=>{const ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},${calc.trim().replace(/;\s*$/,'')};return {lickAt,winkAt,total:TOTAL}})()}`;
}
// 숨숨집: 확인받은 숨숨집 화면에서 집 안의 아이 자리만 읽는다. 아이는 이미 실린 웅크려 자기 그림을 그대로 쓴다
const HOUSE={w:2304,h:2106,foot:61/1199};
function nestAt(name,kind){
  const at=path.join(root,`output/새아이-${name}-숨숨집-${kind==='curlL'?'왼쪽':'오른쪽'}.html`);if(!fs.existsSync(at))return null;
  const t=fs.readFileSync(at,'utf8'),m=t.match(/#hole canvas\{position:absolute;left:(-?[\d.]+)%;top:(-?[\d.]+)%;width:([\d.]+)%\}/),W=+(t.match(/const FIT=\{[^}]*?"W":(\d+)/)||[])[1],f=t.match(/#hole:before\{content:"";position:absolute;left:(-?[\d.]+)%;width:([\d.]+)%;top:([\d.]+)%;height:([\d.]+)%/);
  if(!m||!W||!f)throw Error(name+' 숨숨집 화면의 형식이 다름');
  const L=m[1]/100*HOUSE.w,T=m[2]/100*HOUSE.h,q=m[3]/100*HOUSE.w/W;
  return {at:[(HOUSE.w/2-L)/q,(HOUSE.h*(1-HOUSE.foot)-T)/q],floor:[f[1],f[3],f[2],f[4]].map(v=>v/100)};   // 집 바닥 가운데에 닿는 고양이 그림의 자리
}
async function build(look){
  const {name}=CATS[look],out={kinds:{}},files={},sit=path.join(root,`output/새아이-${name}-정면앉기.png`),SIT=fs.existsSync(sit);
  if(SIT){const S=require('./cat-sit.cjs'),low=+(fs.readFileSync(path.join(root,`output/새아이-${name}-정면뒤.html`),'utf8').match(/RIG=\{[^;]*?"ground":([\d.]+)/)||[])[1]||0;
    SIT_SOLE[name]=(await S.measure(sit)).size.sole+low*S.K}   // 여기서는 아이 이름 없이 재므로 짧은 다리만큼(ground) 더한다
  for(const kind in views(name)){
    const {img,code}=read(name,kind),R=new Function(code)(),layers={};
    for(const k in img){
      const src=sharp(Buffer.from(img[k].split(',')[1],'base64')).ensureAlpha(),{data,info:{width:w,height:h}}=await src.clone().raw().toBuffer({resolveWithObject:true});
      if(w!==R.W||h!==R.H)throw Error('크기가 다름 '+kind+k);
      let x0=w,y0=h,x1=0,y1=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(data[(y*w+x)*4+3]>2){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
      if(k==='closed'){x0=Math.min(...R.eyes.map(e=>e.eye[0]-2.4*e.eye[2]));x1=Math.max(...R.eyes.map(e=>e.eye[0]+2.4*e.eye[2]));y0=Math.min(...R.eyes.map(e=>e.eye[1]-2.4*e.eye[3]));y1=Math.max(...R.eyes.map(e=>e.eye[1]+2.4*e.eye[3]))}
      x0=Math.max(0,Math.floor(x0-8));y0=Math.max(0,Math.floor(y0-8));x1=Math.min(w,Math.ceil(x1+9));y1=Math.min(h,Math.ceil(y1+9));
      const q=K2/R.K,url=`rig/${CATS[look].swap}-${kind}-${k}.webp`;
      files[url]=await src.extract({left:x0,top:y0,width:x1-x0,height:y1-y0}).resize(Math.round((x1-x0)*q),Math.round((y1-y0)*q),{fit:'fill',kernel:'lanczos3'}).webp({quality:90,alphaQuality:95}).toBuffer();
      const L=layers[k]={url,box:[x0,y0,x1-x0,y1-y0]};
      if(k!=='closed'){   // 털이 없는 칸은 계산하지 않는다
        const m=R.M[k],ix=[];for(let i=0;i<m.ix.length;i+=3){const v=[0,1,2].map(j=>m.v[m.ix[i+j]]),a=Math.min(...v.map(o=>o.x)),b=Math.max(...v.map(o=>o.x)),c=Math.min(...v.map(o=>o.y)),d=Math.max(...v.map(o=>o.y));let on=false;
          for(let y=Math.max(0,c-1);y<=Math.min(h-1,d+1)&&!on;y++)for(let x=Math.max(0,a-1);x<=Math.min(w-1,b+1);x++)if(data[(Math.floor(y)*w+Math.floor(x))*4+3]>2){on=true;break}
          if(on)ix.push(m.ix[i],m.ix[i+1],m.ix[i+2])}
        L.ix=ix}
    }
    out.kinds[kind]={code,layers,nest:kind.startsWith('curl')?nestAt(name,kind):null,snack:kind.startsWith('loaf')?await snack(name,kind,CATS[look].swap,files):null};
  }
  // 고르기 화면과 카드의 그림: 같은 아이의 정면 앉기(없으면 서기)
  const f=await sharp(SIT?sit:path.join(root,`output/새아이-${name}-정면몸.png`)).trim().resize(272,SIT?404:430,{fit:'inside'}).toBuffer({resolveWithObject:true});
  const L=Math.floor((280-f.info.width)/2),T=442-4-f.info.height;
  files[look+'.webp']=await sharp(f.data).extend({left:L,right:280-L-f.info.width,top:T,bottom:4,background:'#0000'}).webp({quality:92}).toBuffer();
  files['rig/'+CATS[look].swap+'.js']=Buffer.from(`export default {${Object.entries(out.kinds).map(([k,v])=>`${k}:{sitSole:${SIT_SOLE[name]||0},layers:${JSON.stringify(v.layers)},${v.nest?`nest:${JSON.stringify(v.nest)},`:''}${v.snack?`snack:${v.snack},`:''}make(){${v.code}}}`).join(',\n')}};`);
  return files;
}
function patch(file,text){
  const one=(a,b)=>{if(text.split(a).length!==2)throw Error(file+' 한 곳이 아님: '+a);text=text.replace(a,()=>b)};
  if(file==='nyangdongsan.html'){
    one('import {faceBox,placeTags} from "/meadow/tags.js";','import {faceBox,placeTags} from "/meadow/tags.js";\nimport {loadRig} from "/meadow/cat-meadow.js";');
    one('  const still=new THREE.CanvasTexture(canvas);','  const rig=await loadRig(look,renderer);\n  if(existing())return existing();\n  const still=new THREE.CanvasTexture(canvas);');
    one("motion:look.startsWith('generated/')?null:createGuestMotion(look,canvas)};","motion:rig?rig.motion:look.startsWith('generated/')?null:createGuestMotion(look,canvas),rig};");
    one("  if(c.art.still){c.state='idle';setPose(c,'sit');c.t=60;return}",`  if(c.art.rig&&!first){   /* 코드로 걷는 새 아이: 앉아 쉬다가 빈자리로 걸어간다 */
    if(c.state!=='walk'||!c.laps&&crowded(c)&&!willDo(c)){c.laps=c.state==='walk'?1:0;   // 앉은 자리가 겹치면 한 번만 더 비키고 쉰다
      let best=null;for(let i=0;i<6;i++){const to=findSpot(c,40);if(!to)break;const path=route(c.x,c.z,...to,c);if(!best||path.cost<best[1].cost)best=[to,path];if(!path.cost)break}
      if(!best||best[1].cost>=passing){   // 빈자리가 없으면 한 바퀴 돌고 온다. 두 번 못 나갔거나 남을 가리고 있으면 쉬는 아이 앞을 지나서라도 다녀온다. 자는 아이는 피한다
        const full=crowded(c)&&!willDo(c),end=full?leastCrowded(c):[c.x,c.z],round=stroll(c,end,full||c.stuck>1);best=round&&[end,round]}
      c.stuck=best?0:(c.stuck||0)+1;
      if(best)return walkTo(c,...best[0],best[1])}
    c.state='idle';const list=prof().poses,want=list[(RND()*list.length)|0],rest=want==='curl'&&c.art.rig.curl?'curl':want!=='sit'&&c.art.rig.loaf?'loaf':'sit';   // 시간대마다 눕고 자는 비율은 네 아이와 같다
    setPose(c,rest);c.t=rest==='curl'?rr(14,24):rest==='loaf'?rr(9,16):rr(6,12);return}
  if(c.art.still){c.state='idle';setPose(c,'sit');c.t=60;return}`);
    one('dt*1.12*Math.min(','dt*(c.art.rig?.speed??1.12)*Math.min(');
    one('    drawCat(c,uTime.value);','    if(c.art.rig){c.art.rig.room??=()=>roomToEat(c);c.art.rig.draw(c,uTime.value,TOD.t)}else drawCat(c,uTime.value);');
    one('    c.tongue.renderOrder=m.renderOrder+.3;','    c.tongue.renderOrder=m.renderOrder+.3;c.art.rig?.order(m.renderOrder);');
    // 숨숨집: 새 아이도 네 아이처럼 걸어가 들어간다. 집은 곤지와 같은 크기이고 놓인 쪽에 따라 입구가 바뀐다
    one("const giftSize=(k,owner)=>{const width=k==='house'&&owner==='resident-gon'?3.7","const nests=owner=>owner==='resident-gon'||!!cats.find(o=>o.owner===owner)?.art.rig?.nest;\nconst giftSize=(k,owner)=>{const width=k==='house'&&nests(owner)?3.7");
    one("k==='house' && owner==='resident-gon',x<0)","k==='house' && nests(owner),x<0)");
    one("(g.k==='house' && c?.art.id==='gon' && g.x<0)","(g.k==='house' && nests(c?.owner) && g.x<0)");
    one("  if(c.art.still){\n    if(!c.art.motion","  if(c.art.still&&!(k==='house'&&c.art.rig?.nest)){\n    if(!c.art.motion");
    one("anchored&&g.k==='house'&&c.art.id==='gon'?groundH","anchored&&g.k==='house'&&nests(c.owner)?groundH");
    // 둘러보기(12-23 가나 님): 더 멀리, 좌우 25°, 확대한 채 돌리기, 움직이는 동안 아래 버튼이 비켜나기
    one('controls.minDistance=10;controls.maxDistance=15;','controls.minDistance=10;controls.maxDistance=homeDistance*1.5;');
    one('controls.minAzimuthAngle=-.157;controls.maxAzimuthAngle=.157;','const side=25*Math.PI/180,near=a=>.157*Math.tanh(a/.157);   /* near: 9도까지는 전과 같이 초점을 옮기고 그 뒤로는 거의 옮기지 않는다 */\ncontrols.minAzimuthAngle=-side;controls.maxAzimuthAngle=side;');
    one('moved:false,time:0,','moved:false,time:0,turn:0,');
    one('  controls.update();\n  const target=controls.target,d=controls.getDistance();',`  let spun=0,eye=null,spot=null;
  if(zoom.turn){   /* 옆으로 돌리기. 확대했을 때는 보고 있던 곳을 가운데 두고 돈다 */
    const at=camera.position.clone().sub(controls.target),now=Math.atan2(at.x,at.z);spun=THREE.MathUtils.clamp(now+zoom.turn,-side,side)-now;zoom.turn=0;
    if(zoom.on){eye=camera.position.clone().add(zoom.offTo);spot=eye.clone().addScaledVector(at.clone().normalize(),-zoom.depth)}
    camera.position.copy(controls.target).add(at.applyAxisAngle(camera.up,spun));
  }
  controls.update();
  const target=controls.target,d=controls.getDistance();`);
    one('target.x-focusX,-.45,.45)','target.x-focusX,-1.5,1.5)');one('target.z-focusZ,-.2,.2)','target.z-focusZ,-.6,1.6)');
    one('const turn=azimuth/controls.maxAzimuthAngle;','const turn=near(azimuth)/.157;');
    one('focusZ=-.84*delta+.76*turn*turn;','focusZ=-(delta>0?.2:.84)*delta+.76*turn*turn;');
    one('focusX=-(4.05-focusZ)*Math.tan(azimuth);','focusX=-(4.05-focusZ)*Math.tan(near(azimuth));');
    one('focusX=-(5.5+.15*(d-10))*Math.sin(azimuth);','focusX=-(5.5+.15*(d-10))*Math.sin(near(azimuth));');
    one('focusZ=-delta*(.57+.037*delta);','focusZ=delta>0?-.2*delta:-delta*(.57+.037*delta);   /* 물러날 때 초점이 앞으로 따라오지 않아 실제로 멀어진다 */');
    one('  camera.position.add(target);\n  applyZoom();','  camera.position.add(target);\n  if(eye&&spun){eye.sub(spot).applyAxisAngle(camera.up,spun).add(spot);zoom.base.copy(camera.position);zoom.offTo.copy(eye).sub(camera.position);keepIn();zoom.off.copy(zoom.offTo)}\n  applyZoom();');
    one('[controls.minDistance,0,controls.maxDistance].map(far','[controls.minDistance,0,15].map(far');
    one('THREE.MathUtils.clamp(c.z,.4,zoom.base.z))','THREE.MathUtils.clamp(c.z,.4,Math.max(zoom.base.z,homeDistance+2)))');   // 끌어 올려 앞줄 아이를 버튼 위로 옮길 수 있다
    one("cv.addEventListener('wheel',e=>{\n",`const dock=document.getElementById('dock');let dockTimer;
document.head.appendChild(document.createElement('style')).textContent='#dock{transition:transform .25s ease,opacity .25s ease}#dock.away{transform:translate(-50%,calc(100% + 40px));opacity:0;pointer-events:none}@media (prefers-reduced-motion:reduce){#dock{transition:none}}';
dock.addEventListener('focusin',()=>dock.classList.remove('away'));   /* 자판으로 고를 때는 바로 돌아온다 */
function stepAside(){dock.classList.add('away');clearTimeout(dockTimer);dockTimer=setTimeout(function back(){if(fingers.size)dockTimer=setTimeout(back,300);else dock.classList.remove('away')},900)}   /* 손을 떼고 0.9초 뒤 돌아온다 */
cv.addEventListener('wheel',e=>{
  stepAside();
  if(!e.ctrlKey&&Math.abs(e.deltaX)>Math.abs(e.deltaY)){e.preventDefault();e.stopImmediatePropagation();zoom.turn+=THREE.MathUtils.clamp(e.deltaX*.0011,-.08,.08);return}   /* 트랙패드를 옆으로 쓸면 돈다 */
`);
    one("  fingers.set(e.pointerId,[e.clientX,e.clientY]);\n  if(fingers.size===2){\n    const [a,b]=[...fingers.values()],",`  if(Math.hypot(e.clientX-(downAt?.[0]??e.clientX),e.clientY-(downAt?.[1]??e.clientY))>6||fingers.size>1)stepAside();
  fingers.set(e.pointerId,[e.clientX,e.clientY]);
  if(fingers.size===2){
    const [a,b]=[...fingers.values()],tilt=Math.atan2(b[1]-a[1],b[0]-a[0]);if(twist!==null)zoom.turn+=Math.atan2(Math.sin(tilt-twist),Math.cos(tilt-twist));twist=tilt;
    const `);
    one("  }else if(zoom.on&&fingers.size===1){\n","  }else if(zoom.on&&(e.buttons&2||e.shiftKey)){zoom.turn-=(e.clientX-was[0])*.004;   /* 확대한 채 오른쪽 버튼이나 Shift로 끌면 돈다 */\n  }else if(zoom.on&&fingers.size===1){\n");
    one('const fingers=new Map();let spread=0;','const fingers=new Map();let spread=0,twist=null;');
    one('fingers.delete(e.pointerId);spread=0}','fingers.delete(e.pointerId);spread=0;twist=null}');
    one('downAt=petting.down(e)?null','downAt=e.button!==2&&petting.down(e)?null');one('fingers.set(e.pointerId,downAt);spread=0}','fingers.set(e.pointerId,downAt);spread=0;twist=null}');
    // 휴대폰에서 25°까지 돌리면 옆으로 한 번 이어 붙인 하늘의 끝이 가로줄로 보인다. 끝이 나오지 않게 계속 잇는다
    one('        vec3 blue=patchColor(sky);\n        float seam=abs(p.x-.5)-.45;','        float seam=abs(p.x-.5)-.45,turns=max(0.,floor(seam/.4));\n        sky.x+=(p.x<.5 ? .4 : -.4)*turns;\n        vec3 blue=patchColor(sky);');
    // 노을과 별을 칠하는 색 그림도 오른쪽 끝에서 늘어난다. 끝에서 거울처럼 되돌려 읽는다
    one('vec2(.75+(source.x-.5)*.25,','vec2(1.-abs(.25-(source.x-.5)*.25),');
    // 옆에 이어 붙인 하늘과 그 위 하늘이 만나는 줄: 위쪽도 옆 하늘의 맨 윗색에서 이어 간다
    one('        return mix(original,blue,smoothstep(1.,1.011,p.y));','        float out_=max(-p.x,p.x-1.);\n        if(out_>0.) original=mix(original,sideStrip(vec2(p.x,1.),out_),smoothstep(0.,.016,out_));\n        return mix(original,blue,smoothstep(1.,1.011,p.y));');
    one('smoothstep(0.,.05,seam));','smoothstep(0.,.05,seam-turns*.4));');
    one('window.__dbg={cats,CUSH};','window.__dbg={cats,CUSH,GIFTS,placeGift,addGuest,renderer,walkTo,focusOn,camera};window.__zoom={zoom,nearest,controls,zoomBy,updateView};');
  }
  if(file==='meadow/art.js'){   // 집 입구 테두리: 작업 폴더의 확정 좌표를 그대로 쓴다
    const rim=fs.readFileSync(path.join(root,'public/meadow/art.js'),'utf8').match(/^const HOUSE_RIM=.*$/m)[0];
    if(!text.includes('const HOUSE_RIM=')){one('export function waterRipple','export '+rim+'\nexport function waterRipple');
      one('x.beginPath();x.ellipse(w*.343,h*.641,w*.181,h*.211,0,0,Math.PI*2);x.fill();','x.beginPath();for(let i=0;i<HOUSE_RIM.length;i+=2)x.lineTo(w*HOUSE_RIM[i],h*HOUSE_RIM[i+1]);x.closePath();x.fill();')}}
  if(file==='meadow/breeds.js'){const E=Object.entries(CATS),K=E.filter(([,c])=>c.swap.startsWith('ksh-')),B=E.filter(([,c])=>!c.swap.startsWith('ksh-'));one("look:`coats/ksh-${String(i + 1).padStart(2, '0')}`","look:("+JSON.stringify(Object.fromEntries(K.map(([look,c])=>[+c.swap.slice(4)-1,look])))+")[i]??`coats/ksh-${String(i + 1).padStart(2, '0')}`");
    if(B.length)one("look:'coats/'+code","look:("+JSON.stringify(Object.fromEntries(B.map(([look,c])=>[c.swap,look])))+")[code]??'coats/'+code")}
  if(file==='meadow/tags.js')one('  const [u,v,r] = sitting ?','  const [u,v,r] = sitting && frame>=40 ? {40:[.88,.2,.14],100:[.12,.2,.14],108:[.84,.2,.18],104:[.16,.2,.18],113:[.5,.2,.24],114:[.76,.36,.15],115:[.24,.36,.15],118:[.7,.32,.17],120:[.84,.2,.18],121:[.16,.2,.18],119:[.3,.32,.17]}[frame] ?? [.5,.2,.36] : sitting ?');
  return text;
}
module.exports={read,build,patch,CATS};
if(require.main===module)(async()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'nyang-')),base='f762bc9';   // 새 아이가 운영에 들어가기 전 코드. 다음 main(5ae95b5)부터는 같은 코드가 이미 있어 두 번 덧대게 된다
  execSync(`git archive ${base} public | tar -x -C "${dir}"`,{cwd:root,shell:'/bin/bash'});
  const files=Object.assign({},...await Promise.all(Object.keys(CATS).map(build))),cats=[],gifts=[];
  const type={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',webp:'image/webp',svg:'image/svg+xml',png:'image/png',json:'application/json'};
  http.createServer(async(q,r)=>{
    const u=new URL(q.url,'http://x'),p=decodeURIComponent(u.pathname),send=(o,c=200)=>{r.writeHead(c,{'Content-Type':type.json,'Cache-Control':'no-store'});r.end(JSON.stringify(o))};
    try{
      if(p.startsWith('/api/')){
        let b='';for await(const x of q){b+=x;if(b.length>1e5)return send({error:'invalid'},413)}
        const d=b&&q.method==='POST'?JSON.parse(b):{};
        if(p==='/api/cats'){if(q.method==='POST'){let c=cats.find(c=>c.requestId===d.requestId);if(!c)cats.push(c={...d,id:randomUUID()});return send({cat:c})}const a=+u.searchParams.get('after')||0;return send({cats:cats.slice(a),cursor:cats.length,more:false})}
        if(p==='/api/gifts')return q.method==='POST'?send({id:d.id,created:true,age:0}):send({gifts});
        if(p==='/api/pets')return send(q.method==='POST'?{created:true}:{pets:[],totals:{}});
        return send({error:'unavailable'},503);
      }
      const f=p==='/'||p.startsWith('/cats/')?'nyangdongsan.html':p.slice(1),ext=f.split('.').pop(),k=f.replace(/^meadow\//,'');
      let body=files[k];
      if(f==='meadow/cat-meadow.js')body=fs.readFileSync(path.join(__dirname,'cat-meadow.js'),'utf8').replace('/*PACKS*/',()=>Object.entries(CATS).map(([k,c])=>`'${k}':'${c.swap}'`).join());
      if(!body){const at=path.normalize(path.join(dir,'public',f));if(!at.startsWith(path.join(dir,'public')+path.sep)||!fs.existsSync(at)||!fs.statSync(at).isFile()){r.writeHead(404);return r.end()}
        body=fs.readFileSync(at);if(ext==='html'||ext==='js')body=patch(f,body.toString())}
      r.writeHead(200,{'Content-Type':type[ext]||'application/octet-stream','Cache-Control':'no-store'});r.end(body);
    }catch(e){console.error(p,e.message);send({error:'unavailable'},500)}
  }).listen(PORT,()=>{
    const ip=Object.values(os.networkInterfaces()).flat().find(i=>i.family==='IPv4'&&!i.internal)?.address;
    console.log(`운영 코드 ${base} + 새 아이 ${Object.values(CATS).map(c=>c.name)} · 그림 ${(Object.entries(files).filter(([k])=>k.startsWith('rig/')).reduce((n,[,b])=>n+b.length,0)/1e6).toFixed(2)}MB\nhttp://localhost:${PORT}\n휴대폰: http://${ip}:${PORT}`)});
})();
