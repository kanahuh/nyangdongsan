// 시험용 초원: 운영 코드(origin/main) 위에 코드로 걷는 새 아이만 얹어 내 컴퓨터에서 연다. 운영 파일과 데이터는 바꾸지 않는다.
// node scripts/cat-meadow.cjs [포트]   → http://localhost:4310  (같은 와이파이의 휴대폰은 화면에 뜨는 주소)
const fs=require('fs'),os=require('os'),path=require('path'),http=require('http'),{execSync}=require('child_process'),{randomUUID}=require('crypto'),sharp=require('sharp');
const root=path.join(__dirname,'..'),K2=3.2,PORT=+process.argv[2]||4310,ONLY=process.argv[3]?.split(',');   // 뒤에 이름을 붙이면(4311 회색,흰색) 그 아이만 실어 빨리 켠다. 시험할 때만 쓴다
const {LIPS,grin}=require('./cat-pet.cjs');
const SIT_SOLE={};   // 앉은 그림의 발바닥 자리. 시작할 때 잰다
const CATS={'coats/new-munchkin':{name:'먼치킨',swap:'munchkin'},'coats/new-persian':{name:'페르시안',swap:'persian'},'coats/new-norwegian-forest':{name:'노르웨이숲',swap:'norwegian-forest'},'coats/new-ragdoll':{name:'랙돌',swap:'ragdoll'},'coats/new-turkish-angora':{name:'터키시앙고라',swap:'turkish-angora'},'coats/new-scottish-fold':{name:'스코티시폴드',swap:'scottish-fold'},'coats/new-tuxedo':{name:'턱시도',swap:'ksh-09'},'coats/new-mackerel':{name:'고등어',swap:'ksh-06'},'coats/new-cheese':{name:'치즈',swap:'ksh-07'},'coats/new-gray':{name:'회색',swap:'ksh-03'},'coats/new-white':{name:'흰색',swap:'ksh-02'},'coats/new-black':{name:'검정',swap:'ksh-01'},'coats/new-cream':{name:'크림',swap:'ksh-04'},'coats/new-cheese-white':{name:'치즈와흰색',swap:'ksh-08'},'coats/new-tabby':{name:'고등어단색',swap:'ksh-05'},'coats/new-russian-blue':{name:'러시안블루',swap:'russian-blue'},'coats/new-siamese':{name:'샴',swap:'siamese'},'coats/new-british-shorthair':{name:'브리티시',swap:'british-shorthair'},'coats/new-american-shorthair':{name:'아메리칸',swap:'american-shorthair'},'coats/new-bengal':{name:'뱅갈',swap:'bengal'},'coats/new-cow':{name:'젖소',swap:'ksh-10'},'coats/new-calico':{name:'삼색',swap:'ksh-11'},'coats/new-tortie':{name:'카오스',swap:'ksh-12'},'coats/new-abyssinian':{name:'아비시니안',swap:'abyssinian'}};   // 고르기 목록의 어느 아이를 새 아이로 바꾸는지
const VIEWS={side:'걷기',diag:'오른쪽45',turn:'정면뒤'},LEFT={sideL:'걷기-왼쪽',diagL:'왼쪽45'};
// 좌우 무늬가 다른 아이(젖소·삼색·카오스)는 '새아이-이름왼-몸.png'이 있다. 왼쪽으로 걸을 때 그 원화를 뒤집어 쓴다
// 식빵과 웅크려 자기는 그림이 있는 아이만 싣는다. 좌우 무늬가 다른 아이는 양쪽이 다 있어야 싣는다. 잠은 식빵에서 이어지므로 식빵이 있어야 한다
const has=f=>fs.existsSync(path.join(root,'output/새아이-'+f)),views=name=>{const two=has(name+'왼-몸.png'),ready=k=>has(name+`-${k}-오른쪽.html`)&&(!two||has(name+`왼-${{앉기:'앉기45',물마시기:'물'}[k]||k}몸.png`)&&has(name+`-${k}-왼쪽.html`)),seat=ready('앉기'),loaf=ready('식빵'),curl=loaf&&ready('잠'),drink=seat&&ready('물마시기'),scratch=seat&&['오른쪽','왼쪽'].every(d=>has(name+'-스크래쳐-'+d+'.html'));
  return {...VIEWS,...two?LEFT:{},...seat?{seat:'앉기-오른쪽',...two?{seatL:'앉기-왼쪽'}:{}}:{},...loaf?{loaf:'식빵-오른쪽',...two?{loafL:'식빵-왼쪽'}:{}}:{},...curl?{curl:'잠-오른쪽',...two?{curlL:'잠-왼쪽'}:{}}:{},...drink?{drink:'물마시기-오른쪽',...two?{drinkL:'물마시기-왼쪽'}:{}}:{},...scratch?{scratch:'스크래쳐-오른쪽',...two?{scratchL:'스크래쳐-왼쪽'}:{}}:{}}};
if(require.main===module&&ONLY)for(const k in CATS)if(!ONLY.includes(CATS[k].name))delete CATS[k];
// 걷기 그림이 다 갖춰진 아이만 싣는다
for(const [k,c] of Object.entries(CATS))if(Object.values(views(c.name)).some(v=>!fs.existsSync(path.join(root,`output/새아이-${c.name}-${v}.html`)))){console.log('아직 걷기 그림이 없어 뺌: '+c.name);delete CATS[k]}

// 쓰다듬을 때 올라가는 입꼬리: 자리와 계산은 확정된 쓰다듬기 화면(cat-pet.cjs)의 것이다. 45° 앉기는 식빵과 같은 얼굴이라 눈이 옮겨 간 만큼 옮긴다
function lipsOf(name,view){
  const kind=view.replace('L',''),L=view.endsWith('L')&&LIPS[name+'왼']||LIPS[name],own={turn:'정면',loaf:'식빵',seat:'식빵',curl:'잠'}[kind];if(!own||!L)return null;if(kind!=='seat')return L[own];
  const eye=k=>{const t=fs.readFileSync(path.join(root,`output/새아이-${name}-${views(name)[k]}.html`),'utf8');return JSON.parse(t.match(/"eyes":(\[\{.*?\}\])/)[1]).map(e=>e.eye)},a=eye(view.replace('seat','loaf')),b=eye(view),d=[0,1].map(i=>b[0][i]-a[0][i]);
  if([0,1].some(i=>Math.abs(b[1][i]-a[1][i]-d[i])>.5))throw Error(name+' 45° 앉기와 식빵의 얼굴이 다름');
  return L[own].map(([x,y,...r])=>[x+d[0],y+d[1],...r]);
}
const smiling=(frag,name,view)=>{const K=lipsOf(name,view);if(!K)return frag;const at='(v-boxA.xy)/boxA.zw',v='varying vec2 v;';if(frag.split(at).length!==2||frag.split(v).length!==2)throw Error(name+' '+view+' 입꼬리를 넣을 곳이 다름');
  return frag.replace(at,'(grin(v)-boxA.xy)/boxA.zw').replace(v,v+grin(K).replace(/\n/g,' '))};
// 확인받은 시험 화면에서 그림과 움직임 코드를 꺼낸다. 관절·꼬리·눈 계산은 여기서 고치지 않는다.
function read(name,view){
  const kind=view.replace('L',''),s=fs.readFileSync(path.join(root,`output/새아이-${name}-${views(name)[view]}.html`),'utf8'),all=s.slice(s.indexOf('<script>')+8);
  if(kind==='curl')return readCurl(name,view,all);
  if(kind==='scratch')return scratch.readScratch(name,all);
  const img=JSON.parse(all.match(/IMG=(\{"[^}]*\})/)[1]),sit=kind==='turn'&&path.join(root,`output/새아이-${name}-정면앉기.png`),SIT=sit&&fs.existsSync(sit);
  if(SIT)img.sit='x,'+fs.readFileSync(sit).toString('base64');
  const cut=(a,b)=>{const i=all.indexOf(a),j=all.indexOf(b,i);if(i<0||j<0)throw Error(name+' '+kind+': '+a);return all.slice(i+a.length,j)};
  const swap=(t,a,b)=>{if(t.split(a).length!==2)throw Error(kind+' 한 곳이 아님: '+a);return t.replace(a,()=>b)};
  let head=all.slice(0,all.search(/for\(const k of \['(gl|cup)',/)).replace(/IMG=\{"[^}]*\}/,'IMG=null');
  head=swap(head,'const G=14','const G=20');
  let frag=cut('gl.FRAGMENT_SHADER,','));\ngl.linkProgram');
  frag=swap(frag,'precision highp float;','precision highp float;uniform vec4 boxA,boxC;uniform vec3 tint;uniform float fade;');
  frag=swap(frag,'vec2 s=v/vec2(${W}.,${H}.);','vec2 s=(v-boxA.xy)/boxA.zw,z2=(v-boxC.xy)/boxC.zw;');
  frag=swap(frag,'texture2D(a,s)','texture2D(a,s,-.6)');frag=swap(frag,'texture2D(c,s)','texture2D(c,z2,-.6)');
  frag=swap(frag,'gl_FragColor=k;','gl_FragColor=vec4(k.rgb*mix(vec3(1.),tint,.22),k.a)*fade;');   // 초원의 시간대 색: 다른 아이와 같은 몫
  frag=smiling(frag,name,view);
  if(kind==='turn'&&frag.includes('if(eye>.5)k*='))frag=swap(frag,'if(eye>.5)k*=','if(eye>.5&&eye<1.5)k*=');   // 앞발 사이 빈틈은 선 그림에만 둔다. 앉은 그림(eye 2)은 다리 사이에 털이 있다
  // 마시는 그림의 눈 자리는 앉은 그림의 좌표라 숙인 자리로 옮긴다. 몸은 앞발이 앉았을 때와 같은 곳에 놓이는 자리(720)를 기준으로 싣는다
  const give=kind==='drink'?`eyes:FIT.eyes.map(e=>({...e,eye:[...lean(e.eye[0],e.eye[1]),e.eye[2],e.eye[3]]})),place:(k,v,s)=>pose(M[k],s),frag:FRAG,root:0,at:{near:[720,${sipOf(s,view).floor}]},rig:CAT,earTurn,blinkAt,pivot:DR.pivot,state:(p,a,t,ear,k)=>({ear,blink:k})`
    :kind==='loaf'||kind==='seat'?`eyes:FIT.eyes,place:(k,v,s)=>pose(M[k],s),frag:FRAG,root:0,at:{near:[X0-34*K,Y0]},drop:(HY-Y0)/K,rig:CAT,earTurn,blinkAt,state:(p,a,t,ear,k)=>({ear,blink:k})`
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
  frag:'${smiling('precision highp float;varying vec2 v;uniform sampler2D a;uniform vec4 boxA;uniform vec3 tint;uniform float fade;void main(){vec4 k=texture2D(a,(v-boxA.xy)/boxA.zw,-.6);gl_FragColor=vec4(k.rgb*mix(vec3(1.),tint,.22),k.a)*fade;}',name,view)}'};`};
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
// 물 마시기: 확인받은 화면의 컵 자리·혀·박자를 읽는다. 컵은 초원에 놓인 것을 쓰고, 몸을 그 컵에 맞춘다
const sipOf=(s,view)=>{const D=JSON.parse(s.match(/const DRINK=(\{.*?\}),LICKS/)[1]),k=D.size/1254;
  return {D,floor:+(D.at[1]+1141*k).toFixed(2),bottom:D.at[1]+D.size,cup:[1,-1].map(d=>+(D.touch+d*(627-541.5)*k).toFixed(2))}};   // cup: 오른쪽·왼쪽을 볼 때 컵 그림의 가운데
async function sip(name,kind,file,files){
  const s=fs.readFileSync(path.join(root,`output/새아이-${name}-${views(name)[kind]}.html`),'utf8'),{D,bottom,cup}=sipOf(s),q=K2/+s.match(/"K":([\d.]+)/)[1],[w,h]=D.cell,url=`rig/${file}-${kind}-tongue.webp`;
  const a=s.indexOf('LICKS=[['),b=s.indexOf('const pic={}'),calc=s.slice(a,b).trim().replace(/;\s*$/,'').replace(/;\s*const /g,',').replace(',TOTAL=9.2,mix=',',TOTAL=9.2,mix=');if(a<0||b<0||!calc.includes('nodAt'))throw Error(name+' 물 마시기 화면의 형식이 다름');
  const tw=Math.round(w*q),th=Math.round(h*q);files[url]=await sharp(Buffer.from(D.tongue.split(',')[1],'base64')).resize(tw*8,th*6,{fit:'fill'}).webp({quality:90,alphaQuality:95}).toBuffer();
  return `{tongue:{url:'${url}',box:${JSON.stringify([...D.lip,w,h])}},cup:${JSON.stringify(cup)},bottom:${bottom.toFixed(2)},front:${s.indexOf('<canvas id="gl"')<s.indexOf('<canvas id="cup"')},...(()=>{const ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},DRINK=${JSON.stringify({up:D.up,down:D.down})},${calc};return {lickAt,nodAt,winkAt,licks:LICKS,total:TOTAL}})()}`;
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
    if(kind.startsWith('loaf')){const b=Buffer.from(img.near.split(',')[1],'base64');img.near='data:image/png;base64,'+(await require('./cat-loaf-nape.cjs').fix(b,name).catch(e=>{if(!look.startsWith('generated/'))throw e;console.warn('목덜미를 그대로 둠:',e.message);return sharp(b).png().toBuffer()})).toString('base64')}   // 귀 뒤와 목이 네모나게 잘린 것(12-28)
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
    out.kinds[kind]={code,layers,nest:kind.startsWith('curl')?nestAt(name,kind):null,snack:kind.startsWith('loaf')?await snack(name,kind,CATS[look].swap,files):null,sip:kind.startsWith('drink')?await sip(name,kind,CATS[look].swap,files):null};
  }
  // 고르기 화면과 카드의 그림: 같은 아이의 정면 앉기(없으면 서기)
  const f=await sharp(SIT?sit:path.join(root,`output/새아이-${name}-정면몸.png`)).trim().resize(272,SIT?404:430,{fit:'inside'}).toBuffer({resolveWithObject:true});
  const L=Math.floor((280-f.info.width)/2),T=442-4-f.info.height;
  files[look+'.webp']=await sharp(f.data).extend({left:L,right:280-L-f.info.width,top:T,bottom:4,background:'#0000'}).webp({quality:92}).toBuffer();
  files['rig/'+CATS[look].swap+'.js']=Buffer.from(`export default {${Object.entries(out.kinds).map(([k,v])=>`${k}:{sitSole:${SIT_SOLE[name]||0},layers:${JSON.stringify(v.layers)},${v.nest?`nest:${JSON.stringify(v.nest)},`:''}${v.snack?`snack:${v.snack},`:''}${v.sip?`sip:${v.sip},`:''}make(){${v.code}}}`).concat(await stretch.build(name,CATS[look].swap,K2,files)||[],await groom.build(name,CATS[look].swap,K2,files)||[]).join(',\n')}};`);
  return files;
}
// 최신 운영 코드에 아직 없는 것만 덧댄다: 시험용 창구(__dbg·__zoom).
// 새 아이 코드·둘러보기·베개·간격·팝업·물 마시기는 12-23에, 곤지의 땅콩 놀이와 가림·멈춤 수정은 12-24에 운영에 들어갔다
function patch(file,text,beds=true){
  const one=(a,b)=>{if(text.split(a).length!==2)throw Error(file+' 한 곳이 아님: '+a);text=text.replace(a,()=>b)};
  // 4310의 임시 서버는 선물을 저장하지 않는다. 목록을 다시 받을 때 놓아둔 선물이 지워지지 않게 이 화면이 기억한다(운영에는 넣지 않는다. 운영은 서버가 저장한다)
  if(file==='meadow/shared-gifts.js')one('g.at > now-15000 && !list.some','!list.some');
  if(file==='nyangdongsan.html')one('window.__dbg={cats,CUSH};','window.__dbg={cats,CUSH,GIFTS,placeGift,addGuest,renderer,walkTo,focusOn,camera,petting,setPose,obstacles,resters,clearSegment,detour,walkable,standingPoint};window.__zoom={behindBed,crowded,clouds,BIRDS,FLOWERS,skyPlane,skyWidth,zoom,nearest,controls,zoomBy,updateView};');
  text=hunt.patch(file,acts.patch(file,stall.patch(file,text)));text=load.patch(file,groom.patch(file,stretch.patch(file,scratch.patch(file,nap.patch(file,beds?bed(file,text):text),CATS),CATS),CATS));text=photo.patch(file,crouch.patch(file,hold.patch(file,text)));text=ready.patch(file,ralsip.patch(file,gonpet.patch(file,beds?tower.patch(file,text):text)));if(beds)text=ralhunt.patch(file,jamhunt.climb(file,jamhunt.patch(file,text)));text=ralnut.patch(file,fold.patch(file,longer.patch(file,text)));text=leap.patch(file,text);const walk={'nyangdongsan.html':nest.html,'meadow/art.js':nest.art,'meadow/gon-code.js':nest.gon}[file];return jamkick.patch(file,rignut.patch(file,welcome.patch(file,sky.patch(file,cup.patch(file,room.patch(file,queue.patch(file,awake.patch(file,first.patch(file,walk?walk(text):text)))))))));   // jamkick: 잼잼 땅콩 뒷발차기(t76, 12-29 가나 님 승인). ralhunt: 랄 쥐돌이 사냥과 공룡 오르내리기(t7h, 12-29 가나 님 확정). rignut: 사진 아이 땅콩 치고 쫓기(t7n, 12-29 t7m 통과). ralnut: 랄 땅콩 치고 쫓기(t7h, 12-29 가나 님 확정). sky: 올려다본 하늘의 세로줄(운영과 같은 고침, 12-29). cup: 쉬다가 물을 마실 때 네 아이가 옛 그림으로 나오던 것(t76, 12-29 t7m 통과). leap: 치즈태비가 오른쪽 공룡에 오르는 도약(t7g, 12-29 t7f·t7m 통과). room: 안 보이는 자세의 그리는 판을 비워 휴대폰 메모리를 줄임(t7h, 12-29 t7m 통과). queue: 옛 그림을 한꺼번에 받느라 새 자세가 밀려 오래 서 있던 것(t76, 12-29).   // awake: 다음 그림이 늦으면 눈을 감은 채 멈추던 것(t76, 12-29).   // first: 처음 열 때 네 아이가 옛 그림으로 나오던 것(t7h, 12-28). 맨 나중에 얹는다. jamhunt: 잼잼 쥐돌이 사냥(t76, 12-28). longer: 쎄쎄 몸길이와 랄 스크래쳐 오른쪽(t76, 12-28 가나 님 확정). fold: 새 아이와 사진 아이의 눈이 감길 때 남던 선(t7h, 12-28 가나 님 지적). ralsip: 랄 물 마시기 오른쪽(t76, 12-28 가나 님 확정). gonpet: 곤지 정면 쓰다듬기를 코드로(t76, 12-28 가나 님 확정). nest: 숨숨집에 걸어서 드나들기(t7m, 12-28 가나 님). ready: 랄 걷기의 옛 그림과 카드 사진(t7h, 12-28). acts: 확정했지만 아직 운영에 없는 동작. hunt: 쎄쎄 쥐돌이 사냥. scratch: 새 아이 스크래쳐. stretch: 새 아이 기지개. nap: 식빵으로 졸다가 웅크려 자기(t7m, 12-28 가나 님이 시험용 초원에 승인). load: 로딩 단축. stall: 곤지가 돌아설 때 초원이 멈추던 것(t7h, 12-28). hold: 새 그림이 늦어도 옛 웅크린 그림으로 넘기지 않음(t7m, 12-28). tower: 기본 소품 캣타워(t76, 12-28). crouch: 타워에 뛰기 직전 몸 낮추기(t76, 12-28). 방석 위에 얹히므로 ?bed=0이면 함께 빠진다
}
const jamkick=require('./cat-meadow-jamkick.cjs'),rignut=require('./cat-meadow-rignut.cjs'),ralnut=require('./cat-meadow-ralnut.cjs'),ralhunt=require('./cat-meadow-ralhunt.cjs'),welcome=require('./cat-meadow-welcome.cjs'),sky=require('./cat-meadow-sky.cjs'),awake=require('./cat-meadow-awake.cjs'),queue=require('./cat-meadow-queue.cjs'),room=require('./cat-meadow-room.cjs'),cup=require('./cat-meadow-cup.cjs'),leap=require('./cat-meadow-leap.cjs'),acts=require('./cat-meadow-acts.cjs'),hunt=require('./cat-meadow-hunt.cjs'),bed=require('./cat-meadow-bed.cjs'),nap=require('./cat-meadow-nap.cjs'),stall=require('../output/초원멈춤-수정제안.cjs'),load=require('../output/로딩단축-patch.cjs'),scratch=require('./cat-meadow-scratch.cjs'),stretch=require('./cat-meadow-stretch.cjs'),groom=require('./cat-meadow-groom.cjs'),tower=require('./cat-meadow-tower.cjs'),hold=require('./cat-meadow-hold.cjs'),crouch=require('./cat-meadow-crouch.cjs'),photo=require('./cat-meadow-photo.cjs'),gonpet=require('./cat-meadow-gonpet.cjs'),ralsip=require('./cat-meadow-ralsip.cjs'),jamhunt=require('./cat-meadow-jamhunt.cjs'),longer=require('./cat-meadow-longer.cjs'),fold=require('./cat-meadow-fold.cjs'),first=require('./cat-meadow-first.cjs'),nest=require('./cat-nest-walk.cjs'),ready=require('./cat-meadow-ready.cjs');   // photo: 사진으로 우리 아이 만들기(12-28)   // load: 로딩 단축 세 가지(t7h, 12-24 가나 님이 시험용 초원에 승인).   // bed: 구름 방석, 12-28 가나 님 확정(배포 전)
module.exports={read,build,patch,CATS};
if(require.main===module)(async()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'nyang-')),base='83b1e4c';   // 12-25 운영 코드(곤지·잼잼·쎄쎄·랄의 확정 동작, 쉬는 시간, 톡톡 안내까지 들어 있다). 운영이 바뀌면 이 값을 올리고 patch에서 이미 들어간 것을 뺀다
  // 끝날 때 이 서버가 만든 복사본 하나만 지운다(하나에 약 60MB)
  process.on('exit',()=>fs.rmSync(dir,{recursive:true,force:true}));for(const k of ['SIGINT','SIGTERM','SIGHUP'])process.on(k,()=>process.exit(0));
  execSync(`git archive ${base} public | tar -x -C "${dir}"`,{cwd:root,shell:'/bin/bash'});acts.lay(path.join(dir,'public'));await hunt.lay(path.join(dir,'public'));gonpet.lay(path.join(dir,'public'));
  fs.cpSync(path.join(root,'output/랄-이마줄-초원그림-1228'),path.join(dir,'public/meadow/ral'),{recursive:true});   // 랄 자는 얼굴: 이마의 짙은 갈색 줄을 뺀 그림(12-28 가나 님 확정, 배포 전)
  {const d=path.join(dir,'public/meadow/ral'),lid=require('./cat-ral-lid-line.cjs');let n=0;for(const f of fs.readdirSync(d))if(f.endsWith('.js')){const at=path.join(d,f),t=fs.readFileSync(at,'utf8'),u=lid(t);if(u!==t){fs.writeFileSync(at,u);n++}}if(n!==18)throw Error('랄 눈꺼풀을 고친 파일이 18개여야 함: '+n)}   // 감는 도중 눈 위에 둥근 선이 남던 것(t7m, 12-28 가나 님)
  ralsip.lay(path.join(dir,'public'));jamhunt.lay(path.join(dir,'public'));longer.lay(path.join(dir,'public'));await ralnut.lay(path.join(dir,'public'));await ralhunt.lay(path.join(dir,'public'));await jamkick.lay(path.join(dir,'public'));
  const files=Object.assign({},...await Promise.all(Object.keys(CATS).map(build))),cats=[],gifts=[];
  const type={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',webp:'image/webp',svg:'image/svg+xml',png:'image/png',json:'application/json'};
  // 켤 때 그림을 모두 만드느라 CPU를 2분 넘게 쓴다. 덧댄 초원 코드(patch)만 고쳤으면 다시 켜지 않고 새로고침하면 된다
  let made=fs.statSync(__filename).mtimeMs,now=patch;
  const fresh=()=>{const at=fs.statSync(__filename).mtimeMs;if(at!==made){for(const k in require.cache)if(path.basename(k).startsWith('cat-meadow'))delete require.cache[k];now=require(__filename).patch;made=at}return now};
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
      let body=files[k]??ready.image(k)??(load.images[k]&&fs.readFileSync(load.images[k]))??await tower.image(k);   // 주소 끝에 ?bed=0을 붙이면 구름 방석 시험을 뺀 초원이 열린다
      if(f==='meadow/cat-meadow.js')body=fs.readFileSync(path.join(__dirname,'cat-meadow.js'),'utf8').replace('/*PACKS*/',()=>Object.entries(CATS).map(([k,c])=>`'${k}':'${c.swap}'`).join());
      if(body&&ext==='js')body=fresh()(f,body.toString(),u.searchParams.get('bed')!=='0');   // 새 아이 코드에도 덧댄다
      if(!body){const at=path.normalize(path.join(dir,'public',f));if(!at.startsWith(path.join(dir,'public')+path.sep)||!fs.existsSync(at)||!fs.statSync(at).isFile()){r.writeHead(404);return r.end()}
        body=fs.readFileSync(at);if(ext==='html'||ext==='js'||ext==='css')body=fresh()(f,body.toString(),u.searchParams.get('bed')!=='0')}
      r.writeHead(200,{'Content-Type':type[ext]||'application/octet-stream','Cache-Control':'no-store'});r.end(body);
    }catch(e){console.error(p,e.message);send({error:'unavailable'},500)}
  }).listen(PORT,()=>{
    const ip=Object.values(os.networkInterfaces()).flat().find(i=>i.family==='IPv4'&&!i.internal)?.address;
    console.log(`운영 코드 ${base} + 새 아이 ${Object.values(CATS).map(c=>c.name)} · 그림 ${(Object.entries(files).filter(([k])=>k.startsWith('rig/')).reduce((n,[,b])=>n+b.length,0)/1e6).toFixed(2)}MB\nhttp://localhost:${PORT}\n휴대폰: http://${ip}:${PORT}`)});
})();
