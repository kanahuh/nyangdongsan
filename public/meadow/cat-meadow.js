// 초원에서 코드로 걷는 새 아이. 그림과 관절 계산은 cat-meadow.cjs가 확인받은 시험 화면에서 꺼내 준다.
import * as THREE from 'three';
import {HOUSE_RIM} from '/meadow/art.js';
const packs={'coats/new-munchkin':'munchkin','coats/new-persian':'persian','coats/new-norwegian-forest':'norwegian-forest','coats/new-ragdoll':'ragdoll','coats/new-turkish-angora':'turkish-angora','coats/new-scottish-fold':'scottish-fold','coats/new-tuxedo':'ksh-09','coats/new-mackerel':'ksh-06','coats/new-cheese':'ksh-07','coats/new-gray':'ksh-03','coats/new-white':'ksh-02','coats/new-black':'ksh-01','coats/new-cream':'ksh-04','coats/new-cheese-white':'ksh-08','coats/new-tabby':'ksh-05','coats/new-russian-blue':'russian-blue','coats/new-siamese':'siamese','coats/new-british-shorthair':'british-shorthair','coats/new-american-shorthair':'american-shorthair','coats/new-bengal':'bengal','coats/new-cow':'ksh-10','coats/new-calico':'ksh-11','coats/new-tortie':'ksh-12','coats/new-abyssinian':'abyssinian'},cache=new Map(),loader=new THREE.TextureLoader();
// 그림은 화면을 멈추지 않게 뒤에서 풀어 둔다. 지원하지 않는 브라우저는 전처럼 읽는다
async function picture(url){
  let t;
  try{const r=await fetch(url);if(!r.ok)throw Error(url);t=new THREE.Texture(await createImageBitmap(await r.blob(),{premultiplyAlpha:'premultiply',colorSpaceConversion:'none'}));t.needsUpdate=true}
  catch{t=await loader.loadAsync(url);t.premultiplyAlpha=true}
  t.flipY=false;t.anisotropy=2;return t;
}
// 그래픽 장치에는 한 장면에 한 장씩 올린다. 먼저 보일 정면과 앉은 그림이 앞선다
const queue=[];let feeding=false;
function feed(renderer,list){
  queue.push(...list);if(feeding)return;feeding=true;
  const next=()=>{const t=queue.shift();if(!t){feeding=false;return}if(typeof t==='function')t();else renderer.initTexture(t);requestAnimationFrame(next)};requestAnimationFrame(next);
}
const TRAY_TIME=5.4;              // 스크래쳐 한 바퀴(초). 확인받은 24종 화면이 모두 같다
const U=1.93/300;                 // 머리 높이 100 = 초원의 앉은키 1.93을 300으로 나눈 크기
const cycle=r=>2*r.reach/r.duty*U; // 한 걸음 주기에 나아가는 거리. 디딘 발이 미끄러지지 않는다
const tall=(view,R)=>VIEW[view][5]-(['turn','side','diag'].includes(VIEW[view][0])?R.rig?.ground||0:0);   // 다리가 짧은 아이는 그만큼 낮다
// 방향 번호: 112 앞, 108·104 오른쪽·왼쪽 45°, 40·100 오른쪽·왼쪽 90°, 116 뒤
const VIEW={112:['turn','front',['tail','hind','front'],1,130,316],116:['turn','back',['back','tail'],1,140,316],
  108:['diag','near',['far','near'],1,270,312],104:['diag','near',['far','near'],-1,270,312],
  113:['turn','sit',['sit'],1,215,304],   // 정면 앉기
  114:['loaf','near',['near'],1,300,190],115:['loaf','near',['near'],-1,300,190],   // 오른쪽·왼쪽 식빵
  118:['curl','near',['near'],1,250,140],119:['curl','near',['near'],-1,250,140],   // 오른쪽·왼쪽 웅크려 자기
  120:['seat','near',['near'],1,270,312],121:['seat','near',['near'],-1,270,312],   // 오른쪽·왼쪽 45° 앉기
  122:['drink','near',['near'],1,340,262],123:['drink','near',['near'],-1,340,262],   // 오른쪽·왼쪽 물 마시기
  124:['scratch','near',['fore','near'],1,400,326],125:['scratch','near',['fore','near'],-1,400,326],   // 오른쪽·왼쪽 스크래쳐
  40:['side','near',['far','belly','near'],1,350,302],100:['side','near',['far','belly','near'],-1,350,302]};
function leapRig(R,FIT,VIEW){   // FIT: 그 아이의 털색에만 필요한 값. 없으면 치즈태비와 같은 계산이다
  const K=R.K,G=R.rig.ground||0,X0=R.at.near[0]+34*K,Y0=R.at.near[1]+(6+G)*K,rad=Math.PI/180,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>(x=cl((x-a)/(b-a)),x*x*(3-2*x)),mix=(a,b,t)=>a+(b-a)*t;
  const SHORT=R.state(0,0,0,0,0).legs,REST=FIT?.art||SHORT,ids=['farHind','farFore','nearHind','nearFore'],len=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),dir=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0]),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),turn=(x,y,a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)];
  const LEN={},ANG={},TILT={},SQZ={};for(const id of ids){LEN[id]=[0,1,2].map(i=>len(SHORT[id][i],SHORT[id][i+1]));ANG[id]=[0,1,2].map(i=>dir(REST[id][i],REST[id][i+1]));TILT[id]=dir(SHORT[id][2],SHORT[id][3]);if(FIT?.art)SQZ[id]=[0,1,2].map(i=>LEN[id][i]/len(REST[id][i],REST[id][i+1])).concat(1)}   // art: 원화의 다리는 보통 길이이고 화면에서 줄여 보이는 아이(스코티시폴드)의 원화 관절. SQZ: 마디마다 줄이는 몫, 걷기와 같다
  const HIP=REST.nearHind[0],SHO=REST.nearFore[0],short=(LEN.nearFore[0]+LEN.nearFore[1])/136;   // short: 다리가 짧은 아이의 몫
  // ---- 자세. c는 낮춘 정도(0 서기, 1 웅크림), f는 공중 자세의 몫(0~1)
  const HALF=.72,DROP=90;
  const phase=p=>p<1.2?{c:ss(.4,1.2,p),f:0}:p<1.6?{c:1,f:0}:p<1.7?{c:mix(1,HALF,ss(1.6,1.7,p)),f:0}:{c:HALF,f:ss(1.7,1.86,p)};
  // 몸: 엉덩이와 어깨의 기울기, 가운데의 이동. 머리: 목에서 떨어진 만큼과 기울기
  const AIR={x:6,y:-30,hip:9,chest:10,hx:14,hy:-26,ha:0,tail:64};
  const body=({c,f})=>{const g={x:-26*c,y:-(FIT?.drop??DROP*short)*c,hip:1*c,chest:-2*c,hx:36*c,hy:-48*c,ha:-3*c,tail:72*c},o={};for(const k in g)o[k]=mix(g[k],AIR[k],f);o.c=f?0:c;o.f=f;return o};
  const yref=170,span=SHO[0]-HIP[0];
  function spine(b){const n=24,P=[[0,0]],a=u=>mix(b.hip,b.chest,u*u*(3-2*u))*rad;for(let i=0;i<n;i++){const [dx,dy]=turn(span/n,0,a((i+.5)/n));P.push([P[i][0]+dx,P[i][1]+dy])}
    const m=P[n/2],ox=(HIP[0]+SHO[0])/2+b.x-m[0],oy=yref+b.y-m[1];
    return (x,y)=>{const u=(x-HIP[0])/span,v=cl(u),i=Math.min(n-1,Math.floor(v*n)),t=v*n-i,q=a(v),[dx,dy]=turn(x-HIP[0]-v*span,y-yref,q);return [ox+mix(P[i][0],P[i+1][0],t)+dx,oy+mix(P[i][1],P[i+1][1],t)+dy,q]}}
  function joint(a,c,l1,l2,side){let dx=c[0]-a[0],dy=c[1]-a[1],d=Math.hypot(dx,dy);const k=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-k*k))*side;return [a[0]+dx/d*k-dy/d*h,a[1]+dy/d*k+dx/d*h]}
  // 디딘 다리: 발은 제자리, 발목 마디의 기울기만 정하고 무릎·팔꿈치는 마디 길이로 푼다
  const LOW={Fore:30,Hind:70};
  function planted(id,top,c){const L=LEN[id],kind=id.slice(-4),paw=SHORT[id][3];let a=TILT[id]+LOW[kind]*rad*c,low;
    for(let i=0;i<40;i++){low=[paw[0]-L[2]*Math.cos(a),paw[1]-L[2]*Math.sin(a)];const d=len(top,low);if(d<L[0]+L[1]&&d>Math.abs(L[0]-L[1]))break;a+=(d>=L[0]+L[1]?1:-1)*(kind==='Fore'?-1:1)*rad}
    const side=kind==='Fore'?-1:1,mid=joint(top,low,L[0],L[1],side);return [dir(top,mid),dir(mid,low),dir(low,paw),0]}
  // 공중에서 네 마디의 방향(도). 마지막은 발의 기울기
  const FLY={nearFore:[-60,-2,-26,24],farFore:[-50,6,-18,30],nearHind:[-122,-150,-158,-86],farHind:FIT?.farFly||[-130,-160,-168,-94]};
  const bend=(x,y)=>ss(-92,-4,x)*ss(108,214,y);   // 목과 등이 머리를 따라가는 몫. 자르지 않고 이어서 휜다
  const headAt=(S,b)=>{const neck=[30,196],nk=S(...neck),q=nk[2]*.4+b.ha*rad,co=Math.cos(q),si=Math.sin(q);return (x,y)=>{const u=x-neck[0],v=y-neck[1];return [nk[0]+b.hx+(u*co-v*si),nk[1]+b.hy+(u*si+v*co)]}};
  const rootOf=(S,b,id)=>{const [x,y]=SHORT[id][0],q=S(x,y),w=id==='nearFore'?bend(x,y)*(1-.2*ss(.74,1,b.c)):0,h=headAt(S,b)(x,y);return id==='farFore'?[q[0]-20*(b.f||0),q[1]-12*(b.f||0)]:[mix(q[0],h[0],w),mix(q[1],h[1],w)]};   // 어깨 관절은 휜 몸 위에 있다
  function pose(p,land,rise=!land,drop=false){const s=phase(p),b=body(s),S=spine(b),legs={},turnOf={};
    for(const id of ids){const top=rootOf(S,b,id);const g=planted(id,s.f?(o=>rootOf(spine(o),o,id))(body({c:s.c,f:0})):top,s.c),q=g.map((a,i)=>a+wrap(FLY[id][i]*rad-a)*(land&&id.endsWith('Hind')?s.f*(1+(1-s.f)*(1-ss(1.74,1.79,p))):s.f)),J=[top.slice(0,2)];
      for(let i=0;i<3;i++)J.push([J[i][0]+LEN[id][i]*Math.cos(q[i]),J[i][1]+LEN[id][i]*Math.sin(q[i])]);const up=land&&p>1.7&&id.endsWith('Hind')?Math.sin(Math.PI*cl((1.79-p)/.09))**.8*36*short:0;
      const hold=rise&&s.f&&id.endsWith('Hind')?1-ss(1.775,1.86,p):0;if(up||hold){const a=q[2],o=SHORT[id][3],foot=[mix(J[3][0]+up*.5,o[0],hold*.1),mix(J[3][1]+up,o[1]+(drop?0:22*s.f),hold)],to=[foot[0]-LEN[id][2]*Math.cos(a),foot[1]-LEN[id][2]*Math.sin(a)],d=len(J[0],to),R=LEN[id][0]+LEN[id][1]-.01;   // hold: 바닥을 미는 동안 뒷발의 높이를 바닥에 맞춘다. 22*s.f는 몸이 기울며 내려가는 몫이다. 앞뒤 자리까지 붙잡으면 엉덩이가 뒤로 불룩 남는다(12-29 t7f)
        if(d<R||hold){if(d>=R){const k=R/d;to[0]=J[0][0]+(to[0]-J[0][0])*k;to[1]=J[0][1]+(to[1]-J[0][1])*k}J[1]=joint(J[0],to,LEN[id][0],LEN[id][1],1);J[2]=to;J[3]=[to[0]+LEN[id][2]*Math.cos(a),to[1]+LEN[id][2]*Math.sin(a)];q[0]=dir(J[0],J[1]);q[1]=dir(J[1],J[2])}}
      legs[id]=J;turnOf[id]=[0,1,2].map(i=>wrap(q[i]-ANG[id][i])).concat(q[3])}
    return {b,S,legs,turn:turnOf,...s}}
  // ---- 그림 나누기. 값은 그 층이 보이는 정도(0~1)
  const low=y=>!G||FIT?.art||y>=100?y:y<=24?y+G:24+G+(y-24)*(76-G)/76;   // 다리가 짧은 아이의 높이(cat-rig.cjs의 low와 같다)
  const px=(x,y)=>[(x-X0)/K,(Y0-y)/K],RAD={Hind:[44,42,27,27],Fore:[30,34,26,26]},TIGHT=FIT?.leg||{Hind:[37,28,24,27],Fore:[27,22,22,26]};   // TIGHT: 움직일 때. 배와 이어지는 겨드랑이와 사타구니의 털은 몸에 남긴다
  const capsule=(id,x,y,rad=RAD)=>{const J=REST[id],r=rad[id.slice(-4)];let m=-1e9;for(let i=0;i<3;i++){const a=J[i],b=J[i+1],l=(b[0]-a[0])**2+(b[1]-a[1])**2,t=cl(((x-a[0])*(b[0]-a[0])+(y-a[1])*(b[1]-a[1]))/l);m=Math.max(m,mix(r[i],r[i+1],t)-Math.hypot(x-a[0]-t*(b[0]-a[0]),y-a[1]-t*(b[1]-a[1])))}return m};   // 양수면 다리 안쪽
  const CUT=[[-170,112],[-140,104],[-118,96],[-96,98],[-76,108],[-56,114],[-36,108],[-22,99],[0,95],[18,98],[36,104],[90,110]],cut=x=>{let i=0;while(i<CUT.length-2&&x>CUT[i+1][0])i++;const a=CUT[i],b=CUT[i+1];return mix(a[1],b[1],cl((x-a[0])/(b[0]-a[0])))};
  const HEAD=[44.5,240,47,41],headIn=(x,y)=>{const r=Math.hypot((x-HEAD[0])/HEAD[2],(y-HEAD[1])/HEAD[3]);return Math.max(1-ss(.93,1.01,r),x>-12?ss(222,227,y):0)};
  const under1=(x,y)=>headIn(x,y)>=1&&!(!R.leap&&y<226&&x<68&&Math.hypot((x-HEAD[0])/HEAD[2],(y-HEAD[1])/HEAD[3])>.8);   // 머리 밑에서 몸을 지우는 자리. 볼 아래 목에서는 몸의 털을 머리 밑으로 조금 더 남긴다. 두 그림이 같은 칸에서 함께 옅어지면 뒤가 점선으로 비친다
  const CHEST=R.leap?.chest||FIT?.chest,BELLY=R.leap?.belly||FIT?.belly,SEAT=[[-170,116],[-150,118],[-136,121],[-118,122],...(BELLY||[[-98,122],[-78,120],[-60,117],[-42,114],[-18,109],[6,102],[30,102]]),...(CHEST||[[52,111],[90,112]])],CLEAN=[[-170,116],[-150,118],[-136,121],[-118,123],...(R.leap?.fly||FIT?.fly||[[-98,124],[-78,130],[-60,136],[-42,138],[-18,129],[6,111],[30,103]]),...(CHEST||[[52,111],[90,112]])],under=(C,x)=>{let i=0;while(i<C.length-2&&x>C[i+1][0])i++;const a=C[i],b=C[i+1],o=C[i-1]||a,e=C[i+2]||b,t=cl((x-a[0])/(b[0]-a[0])),w=b[0]-a[0],m=(b[1]-o[1])/(b[0]-o[0])*w,n=(e[1]-a[1])/(e[0]-a[0])*w;return a[1]+t*m+t*t*(3*(b[1]-a[1])-2*m-n)+t*t*t*(m+n-2*(b[1]-a[1]))};   // 다리를 뗀 몸의 아랫선. SEAT: 디디고 있을 때, CLEAN: 뒷다리를 뒤로 뻗을 때(허벅지가 엉덩이 관절 둘레로 덮는다)
  const along=(x,y)=>{const [a,b]=R.rig.tail,d=len(a,b);return ((x-a[0])*(b[0]-a[0])+(y-a[1])*(b[1]-a[1]))/d};   // 꼬리 밑동에서 꼬리 쪽으로 나간 거리
  const aside=(x,y)=>{const [a,b]=R.rig.tail,d=len(a,b);return ((x-a[0])*(b[1]-a[1])-(y-a[1])*(b[0]-a[0]))/d};
  const legOf=x=>x<-62?'nearHind':'nearFore';
  const far=(id,x,y)=>R.leap?.far?ss(-2,2,capsule(id,x,y,R.leap.far)):1;   // 먼 다리의 윗부분을 이어 붙인 아이는 다리 폭으로 다듬는다
  const MASK={
    near(x,y){const id=legOf(x),leg=ss(-5,0,capsule(id,x,y)),below=1-ss(cut(x)-3,cut(x)+1,y);return (1-below*(leg>=1?1:0))*(under1(x,y)?0:1)},
    bare:(x,y)=>ss(under(SEAT,x)-1,under(SEAT,x)+3,y),fly:(x,y)=>ss(under(CLEAN,x)-1,under(CLEAN,x)+3,y),
    tail:(x,y)=>{const w=tailAt(x,y);return w?ss(-30,-22,along(x,y))*ss(0,.3,w[0])*(R.leap?.root||FIT?.root&&y<240?1-ss((R.leap?.root??FIT.root)-2,(R.leap?.root??FIT.root)+1,aside(x,y)-Math.max(0,along(x,y)-(R.leap?.free??FIT.free))*1.5):1):0},
    hindBack:(x,y)=>x<-40?ss(-5,0,capsule('nearHind',x,y))*(1-ss(192,202,y)):0,foreBack:(x,y)=>x>-60?ss(-5,0,capsule('nearFore',x,y))*(1-ss(132,146,y)):0,
    hind:(x,y)=>x<-40?ss(-5,0,capsule('nearHind',x,y))*(1-ss(118,158,y)):0,
    fore:(x,y)=>x>-60?ss(-5,0,capsule('nearFore',x,y))*(1-ss(112,146,y)):0,
    head:headIn,farHind:(x,y)=>x<-15?1:0,farFore:(x,y)=>x<-15?0:1,farForeTop:(x,y)=>x<-15?0:far('farFore',x,y)*(1-ss(104,142,y))};
  // 허벅지 앞쪽은 무릎까지 매끈한 선으로 자르고, 뒤쪽은 엉덩이 윤곽까지 다 넣는다
  const thigh=(id,x,y,air)=>{const c=capsule(id,x,y,TIGHT);if(id!=='nearHind')return c;const k=REST.nearHind[1];if(R.leap?.thigh)return Math.min(x<k[0]?c+46*ss(66,104,y):1e3,under(R.leap.thigh,y)-x);return Math.min(x<k[0]?c+Math.max(46*ss(low(66),low(104),y),(FIT?.hock||0)*ss(low(36),low(56),y)):c,k[0]+(air?(R.leap?.knee??-5)+56*cl((y-k[1]+12)/88):13+18*ss(k[1]-6,k[1]+36,y))+70*(1-ss(0,.35,(y-REST.nearHind[2][1])/(k[1]-REST.nearHind[2][1])))-x)};   // air: 뒤로 뻗을 때는 무릎에서 배까지 비스듬히 이어 각이 서지 않게 한다
  const soft=(id,x,y,air)=>ss(-3,mix(1,R.leap?.soft??FIT?.soft??26,ss(low(56),low(92),y)),thigh(id,x,y,air)),slim=(id,x,y,air)=>ss(-3,1,thigh(id,x,y,air)),MOVE={near:MASK.bare,farHind:(x,y)=>x<-15?far('farHind',x,y):0,farFore:(x,y)=>x<-15?0:far('farFore',x,y)*(R.leap?.thigh?1-ss(138,146,y):1),hindBack:(x,y,air)=>x<-40?slim('nearHind',x,y,air)*(1-ss(192,202,y)):0,foreBack:(x,y)=>x>-60?slim('nearFore',x,y)*(1-ss(132,146,y))*(FIT?.tuft?1-(1-ss(FIT.tuft[0],FIT.tuft[1],x))*ss(94,99,y)*(1-ss(116,122,y)):1):0,hind:(x,y,air)=>x<-40?soft('nearHind',x,y,air)*(1-ss(R.leap?.elbow?120:82,150,y)):0,fore:(x,y)=>x>-60?soft('nearFore',x,y)*(1-ss(66,128,y))*(R.leap?.elbow?ss(-1,2,x-under(R.leap.elbow,y)):1):0};
  const TAIL=R.rig.tail,TW=(R.rig.tailWidth||23);
  const tailAt=(x,y)=>{if(x>(y<240?TW>30?-40:-55:-14)||y<180)return null;let b=[1e9];for(let i=0;i<TAIL.length-1;i++){const a=TAIL[i],c=TAIL[i+1],l=(c[0]-a[0])**2+(c[1]-a[1])**2,t=cl(((x-a[0])*(c[0]-a[0])+(y-a[1])*(c[1]-a[1]))/l),dx=x-a[0]-t*(c[0]-a[0]),dy=y-a[1]-t*(c[1]-a[1]),d=Math.hypot(dx,dy);if(d<b[0])b=[d,i,t,dx,dy]}
    const w=TW>50?1-ss(35,45,b[0]):TW>30?1-ss(26,37,b[0]):1-ss(19,29,b[0]);return w?[w,...b.slice(1)]:null};
  const WIDE=.5,ZONE={Fore:[24,11,11],Hind:[24,20,19]};
  // 점마다 바뀌지 않는 값(관절에서의 거리와 몫)은 처음 한 번만, 관절 각도의 cos·sin은 자세마다 한 번만 센다. 매 장면 약 3만 점을 옮긴다
  const PART={};for(const id of ids){const z=ZONE[id.slice(-4)];PART[id]=[1,2,3].map(j=>{const a=ANG[id][j-1],b=j<3?ANG[id][j]:ANG[id][2],vx=Math.cos(a)+Math.cos(b),vy=Math.sin(a)+Math.sin(b);return {vx,vy,d:Math.hypot(vx,vy),z:z[j-1]}})}
  const legPre=(id,x,y)=>{const J=REST[id],up=J[0][1];return {x,y,k:id.endsWith('Fore')?ss(up+30,up-52,y):ss(up+36,up-60,y),w:PART[id].map(({vx,vy,d,z},i)=>{const X=x-J[i+1][0],Y=y-J[i+1][1],r=z+WIDE*Math.abs(X*vy-Y*vx)/d;return ss(-r,r,(X*vx+Y*vy)/d)})}};
  const legPose=(P,id)=>(P.cache??={})[id]??=(()=>{const T=P.turn[id];return {T,N:P.legs[id],top:P.S(...REST[id][0])[2],c:T.map(Math.cos),s:T.map(Math.sin)}})();
  // 마디 방향으로만 줄인 뒤 돌린다. 관절 위로 갈수록 줄이지 않는다
  function shortPoint(id,P,v,knee){const J=REST[id],{N,T,top}=legPose(P,id),{x,y,k,w}=v,z=SQZ[id],M=(j,a,q)=>{const g=ANG[id][Math.min(j,2)],c=Math.cos(g),s=Math.sin(g),X=x-J[j][0],Y=y-J[j][1];return (u,v)=>{const l=(X*c+Y*s)*q,n=-X*s+Y*c,f=g+a;return [l*Math.cos(f)-n*Math.sin(f),l*Math.sin(f)+n*Math.cos(f)]}};
    const put=(j,m)=>{const a=j?mix(T[j-1],T[j],m):mix(top,T[0],k),h=j?mix(z[j-1],z[j],m):mix(1,z[0],k);return M(j,a,h)()},was=j=>{const g=ANG[id][j-1],c=Math.cos(g),s=Math.sin(g),X=x-J[j][0],Y=y-J[j][1],l=(X*c+Y*s)*z[j-1],n=-X*s+Y*c,f=g+T[j-1];return [l*Math.cos(f)-n*Math.sin(f),l*Math.sin(f)+n*Math.cos(f)]};
    let [ox,oy]=put(0);ox+=N[0][0];oy+=N[0][1];for(let j=1;j<=3;j++){const m=w[j-1]*(j<2?knee:1);if(!m)continue;const g=ANG[id][j-1],a=mix(T[j-1],T[j],m),b=was(j),e=(()=>{const t=ANG[id][Math.min(j,2)],X=x-J[j][0],Y=y-J[j][1],r=(g,q,T)=>{const c=Math.cos(g),s=Math.sin(g),l=(X*c+Y*s)*q,n=-X*s+Y*c,f=g+T;return [l*Math.cos(f)-n*Math.sin(f),l*Math.sin(f)+n*Math.cos(f)]},p=r(g,z[j-1],a),q=r(t,z[j],a);return [mix(p[0],q[0],m),mix(p[1],q[1],m)]})();ox+=e[0]-b[0];oy+=e[1]-b[1]}
    return [ox,oy]}
  // 줄인 다리의 서기: 걷기 화면이 세운 점 자리와 같게 센다. 도약의 첫·끝 장면을 여기에 맞춘다
  const standAt=(far,x,y)=>{let X=x,Y=y;for(const id of far?[x<-15?'farHind':'farFore']:['nearHind','nearFore']){const J=REST[id],Q=SHORT[id],z=SQZ[id],w=[1,2].map(j=>{const a=ANG[id][j-1],b=ANG[id][j],dx=Math.cos(a)+Math.cos(b),dy=Math.sin(a)+Math.sin(b);return ss(-17,17,((x-J[j][0])*dx+(y-J[j][1])*dy)/Math.hypot(dx,dy))});
      let e=1e9;for(let i=0;i<3;i++){const a=J[i],b=J[i+1],t=cl(((x-a[0])*(b[0]-a[0])+(y-a[1])*(b[1]-a[1]))/((b[0]-a[0])**2+(b[1]-a[1])**2));e=Math.min(e,Math.hypot(x-a[0]-t*(b[0]-a[0]),y-a[1]-t*(b[1]-a[1])))}
      const hind=id==='nearHind',front=!hind&&x>J[0][0],down=ss(-J[0][1]-(front?15:10/K),-J[1][1]+20/K,-y),W=id==='farFore'?ss(-146,-72,-y):id==='farHind'?1:down*(1-(hind?ss(20,75,e):front?ss(15,42.5,e):ss(15.5,75,e)));if(!W)continue;
      const P=[0,1,2].map(i=>{const g=ANG[id][i],h=dir(Q[i],Q[i+1]),u=x-J[i][0],v=y-J[i][1],l=(u*Math.cos(g)+v*Math.sin(g))*z[i],n=-u*Math.sin(g)+v*Math.cos(g);return [Q[i][0]+l*Math.cos(h)-n*Math.sin(h),Q[i][1]+l*Math.sin(h)+n*Math.cos(h)]}).concat([[x+Q[3][0]-J[3][0],y+Q[3][1]-J[3][1]]]),o=J[3][1]-10.5,b=ss(-40-o,-12-o,-y),q=[0,1].map(i=>mix(mix(mix(P[0][i],P[1][i],w[0]),P[2][i],w[1]),P[3][i],b));X+=(q[0]-x)*W;Y+=(q[1]-y)*W}return [X,Y]};
  function legPoint(id,P,v,knee=1){if(SQZ[id])return shortPoint(id,P,v,knee);const J=REST[id],{N,T,top,c,s}=legPose(P,id),{x,y,k,w}=v;let X=x-J[0][0],Y=y-J[0][1],co,si;if(k===1){co=c[0];si=s[0]}else{const a=mix(top,T[0],k);co=Math.cos(a);si=Math.sin(a)}   // 관절 위로 갈수록 몸의 기울기로 돌아온다
    let ox=N[0][0]+(X*co-Y*si),oy=N[0][1]+(X*si+Y*co);
    for(let j=1;j<=3;j++){const m=w[j-1];if(!m)continue;const f=m*(j<2?knee:1);X=x-J[j][0];Y=y-J[j][1];if(f===1){co=c[j];si=s[j]}else{const a=T[j-1]+(T[j]-T[j-1])*f;co=Math.cos(a);si=Math.sin(a)}
      ox+=X*(co-c[j-1])-Y*(si-s[j-1]);oy+=X*(si-s[j-1])+Y*(co-c[j-1])}
    return [ox,oy]}
  // 몸 그림에 남은 어깨와 허벅지가 다리를 따라가는 몫. 이 자리는 다리 층과 같은 식으로 움직여 무늬가 어긋나지 않는다. 배와 가슴 쪽으로는 서서히 풀린다
  // calm: 무늬 끝이 다리를 따라가 각지는 아이만. 몸 안쪽 타원에서 다리를 따라가는 몫을 덜어 낸다. 윤곽에 닿기 전에 0이 된다. {diag|diagL:[[0 앞다리|1 뒷다리, x, y, 가로, 세로, 몫, 온전히 잡는 안쪽 비율]]}
  const CALM=FIT?.calm?.[VIEW],calm=(x,y)=>[0,1].map(i=>CALM.reduce((a,[k,cx,cy,rx,ry,m,n=.3])=>k===i?Math.max(a,m*(1-ss(n,1,Math.hypot((x-cx)/rx,(y-cy)/ry)))):a,0));
  const axis=(id,y)=>{const J=REST[id];return y>=J[1][1]?mix(J[1][0],J[0][0],cl((y-J[1][1])/(J[0][1]-J[1][1]))):J[1][0]};
  const LIMB=[['nearFore',-24,20,-72,60],['nearHind',-1e3,5,-1e3,80]];   // 다리 폭 안쪽은 다리와 똑같이, 바깥은 여기 적은 곳까지 서서히 풀린다
  const limbs=(x,y)=>LIMB.map(([id,a,b,c,d])=>{const m=axis(id,y),f=x-m,up=REST[id][0][1];return [ss(up+46,up-22,y)*(f<a?ss(c,a,f):f>b?1-ss(b,d,f):1),m+cl(f,a,b)]});
  // 층과 그물: [이름, 쓰는 그림]. 뒤에서 앞 순서
  const ORDER=[['farHind','far'],['farFore','far'],['hindBack','near'],['foreBack','near'],['tail','near'],['near','near'],['hind','near'],['fore','near'],['head','near']],STEP=10;
  const SPLIT=R.leap?.split??-62;   // 허벅지와 배가 나뉘는 자리
  // 어깨 선: 원화의 배 그늘과 밝은 앞다리가 뻗을 때 한 줄로 갈려 보인다. 선 둘레에서만 털 밝기에 배율을 곱해 잇는다. tone: [높이, 선 자리, 거리 TONE마다 배율(%)]
  const TONE=FIT?.toneAt||[-40,-28,-18,-10,-5,-2,1,4,8,14,22,32],shade=(x,y)=>{const T=FIT.tone,j=Math.max(0,Math.min(T.length-2,Math.floor((T[0][0]-y)/8))),u=cl((T[j][0]-y)/8),at=FIT.lean?mix(T[j][1],T[j+1][1],u):0,row=r=>{const t=x-(FIT.lean?at:r[1]);if(t<=TONE[0]||t>=TONE.at(-1))return 0;let i=0;while(t>TONE[i+1])i++;return mix(r[i+2],r[i+3],(t-TONE[i])/(TONE[i+1]-TONE[i]))/100-1};return mix(row(T[j]),row(T[j+1]),u)*(1-ss(T[0][0],T[0][0]+8,y))*ss(T.at(-1)[0]-20,T.at(-1)[0]-4,y)};
  function sheet(name,box){const [bx,by,bw,bh]=box,nx=Math.ceil(bw/STEP),ny=Math.ceil(bh/STEP),v=[],at=[],ix=[];
    const dot=(i,j)=>{const X=Math.min(bx+bw,bx+i*STEP),Y=Math.min(by+bh,by+j*STEP),[x,y]=px(X,Y);at.push({X,Y,x,y,m:MASK[name](x,y),n:(MOVE[name]||MASK[name])(x,y),a:(name==='near'?MASK.fly:MOVE[name]||MASK[name])(x,y,true),e:name==='near'?[y-under(SEAT,x),y-under(CLEAN,x)]:name.startsWith('hind')?[thigh('nearHind',x,y),thigh('nearHind',x,y,true)]:name==='farForeTop'?[x<-15?0:far('farFore',x,y)]:null});return at.length-1};
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)dot(i,j);
    // fine: 배와 앞다리가 만나는 비스듬한 경계만 격자를 N배 촘촘히 한다. 성기면 한 칸 만에 잘려 톱니가 된다. 이웃 칸은 같은 점을 부채꼴로 나눠 써서 틈이 없다
    const N=4,fine=name==='near'&&FIT?.fine,inF=(i,j)=>{if(!fine||i<0||j<0||i>=nx||j>=ny)return false;const p=at[j*(nx+1)+i],q=at[(j+1)*(nx+1)+i+1];return p.x>=fine[0]&&q.x<=fine[1]&&q.y>=fine[2]&&p.y<=fine[3]},sub=new Map(),fp=(i,j,u,w)=>{const I=i*N+u,J=j*N+w;if(I%N===0&&J%N===0)return J/N*(nx+1)+I/N;const k=J*(nx+1)*N+I;if(!sub.has(k))sub.set(k,dot(I/N,J/N));return sub.get(k)};
    if(fine)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)if(inF(i,j))for(let w=0;w<=N;w++)for(let u=0;u<=N;u++){const k=fp(i,j,u,w),q=j*(nx+1)+i,[A,B,C,D]=[q,q+1,q+nx+1,q+nx+2].map(z=>at[z].m),e=u/N,g=w/N;if(k>=(nx+1)*(ny+1)&&at[k].air===undefined){at[k].air=at[k].m;at[k].m=e+g<=1?A+(B-A)*e+(C-A)*g:D+(C-D)*(1-e)+(B-D)*(1-g)}}   // 서 있을 때는 성긴 격자와 똑같이 보이게 그 값을 이어 쓴다
    for(const o of name==='near'?at:[]){o.bend=bend(o.x,o.y);o.front=ss(5,15,o.x-axis('nearFore',o.y));o.limb=limbs(o.x,o.y);o.base=under1(o.x,o.y)?0:1;o.nape=under1(o.x,o.y)&&o.x>-6&&o.y>229||R.leap?.collar&&o.x<2&&o.x>-40&&o.y>R.leap.collar?0:1;const l=aside(o.x,o.y),z=(R.leap?.elbow?1:-6)+1.3*Math.max(0,l-(R.leap?.rump??FIT?.rump??(TW>50?22:9)),-l-(R.leap?.rim??FIT?.rim2??(TW>50?14:16)));o.stub=o.x<-14&&o.y>240?0:o.x<-60&&(l<(R.leap?.elbow?44:24)&&l>-40||tailAt(o.x,o.y))?1-ss(z-3,z+1,along(o.x,o.y)):1;if(R.leap?.elbow&&o.x<-50&&l>0&&tailAt(o.x,o.y)&&along(o.x,o.y)>21)o.stub=0}   // 머리와 꼬리를 뗀 자리
    const id=new Map(),put=i=>{if(!id.has(i)){id.set(i,v.length);const o=at[i];if(name==='tail')o.tail=tailAt(o.x,o.y);v.push(o)}return id.get(i)};
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+1,c=a+nx+1,d=c+1;
      if(fine){if(inF(i,j)){for(let w=0;w<N;w++)for(let u=0;u<N;u++){const p=fp(i,j,u,w),q=fp(i,j,u+1,w),r=fp(i,j,u,w+1),t=fp(i,j,u+1,w+1);if([p,q,r,t].some(q=>at[q].m||at[q].n||at[q].a))ix.push(...[p,q,r,q,t,r].map(put))}continue}
        const M=[1,2,3],up=inF(i,j-1),rt=inF(i+1,j),dn=inF(i,j+1),lf=inF(i-1,j);if(up||rt||dn||lf){const e=up?M.map(u=>fp(i,j,u,0)):lf?M.map(w=>fp(i,j,0,N-w)):rt?M.map(w=>fp(i,j,N,w)):M.map(u=>fp(i,j,N-u,N)),h=up?[c,a,...e,b]:lf?[b,c,...e,a]:rt?[c,b,...e,d]:[b,d,...e,c];if([a,b,c,d].some(q=>at[q].m||at[q].n||at[q].a)){ix.push(...(up||lf?[b,d,c]:[a,b,c]).map(put));for(let z=1;z<h.length-1;z++)ix.push(...[h[0],h[z],h[z+1]].map(put))}continue}}
      if([a,b,c,d].some(q=>at[q].m||at[q].n||at[q].a||(R.leap||FIT?.full)&&name==='near'&&at[q].x<SPLIT&&at[q].y>low(60)))ix.push(...[a,b,c,b,d,c].map(put))}
    const lit=FIT?.tone&&['near','fore','foreBack'].includes(name)?v.map(o=>shade(o.x,o.y)):null;
    return {name,v,ix,pos:new Float32Array(v.length*2),mask:new Float32Array(v.length),lit,tone:FIT?.tone&&new Float32Array(v.length).fill(1)}}
  // 디딜 때의 윤곽에서 뻗을 때의 윤곽으로: 투명도가 아니라 자르는 선을 옮긴다. 엉덩이 쪽은 허벅지가 돌아간 뒤에 따라간다
  const lag=P=>.7*ss(.3,.7,P.c)*(1-ss(0,.45,P.f));   // 웅크릴 때 몸 그림의 어깨가 앞다리를 덜 따라가는 몫
  const rimIn=o=>{const m=axis('nearHind',o.y);return ss(FIT.rim[0],FIT.rim[1],o.x-m)};   // 허벅지 축에서 뒤로 나간 털 테두리
  function moved(name,o,f,late,c){if(!o.e)return o.n;
    if(name==='near')return o.x<SPLIT?o.base*ss(low(66),low(72),o.y):(R.leap?.elbow&&o.x<20?mix(o.m,o.base,ss(0,.3,f)):o.air??o.m)*ss(FIT?.hem??82,(FIT?.hem??82)+6,o.y)*ss(-1,3,o.e[0]+44*(1-Math.min(1,late*2.5))+60*(1-ss(-62,-46,o.x)))*(R.leap||FIT?.fly?mix(1,ss(-1,3,o.e[1]),ss(0,.3,f)):1);   // 앞다리를 덜 따라가는 만큼 몸에 남은 윗다리를 배의 선까지 걷는다. 허벅지는 다리와 똑같이 움직이므로 무릎 아래까지 받쳐 둔다
    if(name==='farForeTop'){const L=mix(52,124,ss(0,1,f));return o.e[0]*(1-ss(L-17,L+17,o.y))}   // 가슴 앞으로 나오는 경계를 다리를 따라 올린다. 반투명하게 겹치면 흰 가슴이 회색이 된다
    const d=o.e[0];if(o.x>=-40)return 0;
    return name==='hind'?ss(-3,mix(1,R.leap?.soft??FIT?.soft??26,ss(low(56),low(92),o.y)),d)*(1-ss(R.leap?.elbow?120:82,150,o.y)):ss(-3,1,d)*(1-ss(192,202,o.y))*(h=>ss(h,h+4,o.y))((FIT?.fill?-FIT.fill[0]*(q=>ss(FIT.fill[1],FIT.fill[2],q)*(1-ss(FIT.fill[3],FIT.fill[4],q)))(o.x-axis('nearHind',o.y))*ss(.3,.36,f)*(1-ss(.5,.56,f)):0)+mix(R.leap?.thigh?mix(150,107,ss(.3,.7,f)):FIT?.crook?mix(107,FIT.crook[0],ss(.35,.6,c)):107,FIT?.crook?.[1]??128,ss(.02,.13,f)*(R.leap?.thigh?ss(.3,.7,f):1)))}   // 허벅지 뒤쪽 털은 무릎에서 접지 않아 엉덩이 아래와 접힌 무릎 안쪽을 채운다. 다리가 펴지면 단을 올려 감춘다. fill: 몸의 테두리가 덜 돌아온 사이에는 안쪽 단만 조금 내려 배경이 비치지 않게 한다
  function place(sh,P,tail){const id={hind:'nearHind',fore:'nearFore',hindBack:'nearHind',foreBack:'nearFore',farForeTop:'farFore'}[sh.name]||sh.name,b=P.b,off=Math.max(ss(0,.2,P.c),P.f),late=lag(P),back=sh.name.endsWith('Back')?Math.min(1,off*12):sh.name==='farForeTop'?+(P.f>0):1;let T;   // off: 서 있을 때는 원화 그대로 겹치고, 움직이기 시작하면 다리와 머리를 뗀 몸으로 바꾼다
    if(sh.name==='tail'){   // 꼬리는 밑동에서부터 끝으로 갈수록 더 돌아간다. 마디 길이는 그대로다
      const n=TAIL.length-1,r=tail||TAIL,o=[P.S(...r[0])],A=[];for(let i=0;i<n;i++){const t=i/(n-1),q=o[0][2]+b.tail*rad*(.2+.8*t),[dx,dy]=turn(r[i+1][0]-r[i][0],r[i+1][1]-r[i][1],q);o.push([o[i][0]+dx,o[i][1]+dy]);A.push(wrap(dir(o[i],o[i+1])-dir(TAIL[i],TAIL[i+1])))}
      T={o,node:[o[0][2],...A.slice(1).map((a,i)=>(a+A[i])/2),A.at(-1)]}}
    if(FIT?.art&&!sh.gap&&sh.name!=='tail'){sh.gap=1;place(sh,pose(0,0),tail);sh.gap=sh.v.map((o,i)=>{if(o.tail||o.x<-55&&o.y>202)return null;const q=standAt(sh.name.startsWith('far'),o.x,o.y);return [q[0]-(sh.pos[i*2]-X0)/K,q[1]-(Y0-sh.pos[i*2+1])/K]})}
    const free=1-ss(0,1,Math.max(P.c/.6,P.f));
    const knee=sh.name==='hindBack'?ss(.2,.48,P.f):1,onHead=headAt(P.S,b),bodyAt=(x,y)=>{const q=P.S(x,y),w=bend(x,y),h=onHead(x,y);return [mix(q[0],h[0],w),mix(q[1],h[1],w)]};
    if(sh.lit){const e=ss(0,.5,P.f);sh.lit.forEach((g,k)=>{sh.tone[k]=1+g*e})}
    sh.v.forEach((o,k)=>{let q;if(R.leap?.elbow&&sh.name==='farFore'){o.far??=capsule('farFore',o.x,o.y,R.leap.far);sh.mask[k]=o.x<-15?0:ss(-2,2,o.far+50*(1-off))*mix(1,1-ss(138,146,o.y),off)}else sh.mask[k]=(FIT?.rim&&sh.name==='near'&&o.x<-62&&off?mix(1,mix(1,rimIn(o),ss(FIT.rim[4],FIT.rim[5],o.y)*(1-ss(FIT.rim[2],FIT.rim[3],o.y))),Math.min(1,off*4)*(1-ss(.3,.5,P.f))):1)*mix(o.m,moved(sh.name,o,P.f,late,P.c),sh.name==='farForeTop'||sh.name==='hindBack'?1:off)*back*(sh.name==='near'&&off?o.stub*o.nape*(1-(R.leap?.elbow?o.front*(1-ss(-1,3,o.e[0]+50*(1-Math.min(1,off*3)))):Math.min(1,off*12)*o.front*(1-ss(-1,3,o.e[0])))):1);
      if(REST[id]){q=legPoint(id,P,o.pre??=legPre(id,o.x,o.y),knee);if(!P.f){const m=Math.min(FIT?.art?o.y+SHORT[id][3][1]-REST[id][3][1]:o.y,SHORT[id][3][1]-6);if(q[1]<m)q[1]=m-7*(1-Math.exp((q[1]-m)/9))}}   // 디딘 발은 바닥에서 둥글게 눌린다. 한 줄로 자르면 발꿈치가 납작해진다
      else if(id==='head')q=onHead(o.x,o.y);
      else{q=P.S(o.x,o.y);if(o.bend){const h=onHead(o.x,o.y);q=[mix(q[0],h[0],o.bend),mix(q[1],h[1],o.bend)]}if(o.limb&&off)for(const [i,id] of ['nearFore','nearHind'].entries()){const [w,x]=o.limb[i];if(w){const h=legPoint(id,P,(o.lp??=[])[i]??=legPre(id,x,o.y)),e=bodyAt(x,o.y);const k=w*off*(i?1:1-late);q=[q[0]+(h[0]-e[0])*k,q[1]+(h[1]-e[1])*k];if(FIT?.press&&i&&!P.f){const m=Math.min(o.y,SHORT[id][3][1]-6);if(q[1]<m)q[1]+=(m-7*(1-Math.exp((q[1]-m)/9))-q[1])*w}}}if(o.tail){const [,i,t,dx,dy]=o.tail,a=mix(T.node[i],T.node[i+1],t),[ex,ey]=turn(dx,dy,a);q=[mix(T.o[i][0],T.o[i+1][0],t)+ex,mix(T.o[i][1],T.o[i+1][1],t)+ey]}}
      if(CALM&&P.f&&!sh.name.startsWith('far')&&sh.name!=='head'&&sh.name!=='tail'){const g=o.calm??=calm(o.x,o.y);if(g[0]||g[1]){o.hold??=limbs(o.x,o.y);for(const [i,id] of ['nearFore','nearHind'].entries()){const [w,x]=o.hold[i];if(!g[i]||!w)continue;const h=legPoint(id,P,(o.hp??=[])[i]??=legPre(id,x,o.y)),e=bodyAt(x,o.y),k=g[i]*w*ss(0,.5,P.f)*(i?1:1-late);q=[q[0]-(h[0]-e[0])*k,q[1]-(h[1]-e[1])*k]}}}
      if(FIT?.art){const far=sh.name.startsWith('far'),e=sh.gap===1?0:1-P.f;q=[q[0]-10*e*ss(0,72,o.x)*(1-ss(166,208,o.y))*(far?ss(20,125,o.y):ss(88,142,o.y)),q[1]+(far?0:9*e*ss(8,26,o.x)*(1-ss(104,146,o.y))*ss(55,85,o.y))];const g=free&&sh.gap?.[k];if(g)q=[q[0]+g[0]*free,q[1]+g[1]*free]}   // 걷기와 같은 가슴 다듬기
      sh.pos[k*2]=X0+q[0]*K;sh.pos[k*2+1]=Y0-q[1]*K})}
  leapRig.UP??=(()=>{let a=.4,b=1.2;for(let i=0;i<40;i++){const m=(a+b)/2;ss(.4,1.2,m)<HALF?a=m:b=m}return (a+b)/2})();
  return {pose,sheet,place,ORDER,REST:SHORT,LEN,ids,K,X0,Y0,G};
}
leapRig.fore=(R,U)=>{const L=leapRig(R),q=[];for(let i=0;i<=16;i++){const p=1.7+i*.01,J=L.pose(p).legs.nearFore[3],o=L.REST.nearFore[3];q.push([p,(J[0]+34)*U,(J[1]-o[1])*U])}return q};
function tailAt(r,time){
  const m=r.motion.tail,P=r.tail,n=P.length-1,L=[0];let sum=0;
  for(let i=0;i<n;i++)L.push(sum+=Math.hypot(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]));
  const out=[[...P[0]]];
  for(let i=0;i<n;i++){const h=L[i+1]/sum,a=m.degrees*Math.PI/180*h*Math.sin(time*2*Math.PI/m.seconds-m.lag*h),c=Math.cos(a),s=Math.sin(a),x=P[i+1][0]-P[i][0],y=P[i+1][1]-P[i][1];
    out.push([out[i][0]+x*c-y*s,out[i][1]+x*s+y*c])}
  return out;
}
const LEAPFIT={"coats/new-mackerel":{"fine":[-45,-10,90,116],"full":1,"fly":[[-98,104],[-78,109],[-62,110.5],[-48,110],[-42,110],[-36,109],[-29,105],[-22,100.5],[0,96.5],[30,96.5]],"rim":[-44,-24,176,190,116,130]},"coats/new-tabby":{"fine":[-45,-10,90,116],"full":1,"hock":34,"rim":[-44,-24,176,190,116,130]},"coats/new-gray":{"fine":[-45,-10,90,116],"full":1,"tone":[[200,-33,100,100,99,100,100,100,99,97,97,98,99,100],[192,-34,100,100,100,102,100,98,96,97,97,98,99,100],[184,-34,100,102,103,103,100,98,96,97,98,100,100,100],[176,-34,100,102,102,101,102,101,98,99,99,101,102,100],[168,-33,100,102,103,102,101,100,100,100,100,101,102,100],[160,-33,100,102,103,102,103,101,101,99,98,97,97,100],[152,-33,100,101,104,104,104,104,100,98,97,97,99,100],[144,-33,100,102,103,107,107,106,100,96,95,96,98,100],[136,-33,100,103,104,108,110,110,97,93,93,95,98,100],[128,-33,100,102,106,110,113,112,94,89,91,95,99,100],[120,-33,100,104,107,111,116,115,90,88,92,96,100,100],[112,-33,100,101,102,105,107,108,86,91,96,100,102,100]],"fly":[[-98,104],[-78,109],[-62,110.5],[-48,110],[-42,110],[-36,109],[-29,105],[-22,100.5],[0,96.5],[30,96.5]],"hock":34,"fill":[14,-46,-38,-24,-18],"rim":[-44,-24,176,190,104,116]},"coats/new-white":{"full":1,"fine":[-45,-10,90,116],"fly":[[-98,104],[-78,109],[-62,110.5],[-48,110],[-42,110],[-36,109],[-29,105],[-22,100.5],[0,96.5],[30,96.5]],"hock":34,"rim":[-44,-24,176,190,116,130]},"coats/new-cow":{"fine":[-45,-10,90,116],"fill":[14,-46,-38,-24,-18],"crook":[130,136],"full":1,"fly":[[-98,104],[-78,109],[-62,110.5],[-48,110],[-42,110],[-36,109],[-29,105],[-22,100.5],[0,96.5],[30,96.5]],"hock":34,"rim":[-44,-24,176,190,116,130],"calm":{"diagL":[[1,-70,180,70,62,1,0.72]]}},"coats/new-calico":{"fine":[-45,-10,90,116],"fill":[14,-46,-38,-24,-18],"crook":[130,136],"full":1,"fly":[[-98,104],[-78,109],[-62,110.5],[-48,110],[-42,110],[-36,109],[-29,105],[-22,100.5],[0,96.5],[30,96.5]],"hock":34,"rim":[-44,-24,176,190,116,130],"calm":{"diagL":[[0,-38,170,56,50,0.7,0.7]]}},"coats/new-russian-blue":{"fine":[-45,-10,88,152],"full":1,"tone":[[200,-22,100,98,98,98,98,97,97,97,97,97,98,98,97,98,97,98,97,97,97,100],[192,-22,100,100,98,98,97,98,98,98,97,97,97,98,98,98,97,97,97,97,98,100],[184,-22,100,99,98,98,101,98,97,98,97,97,97,96,97,97,96,96,96,96,97,100],[176,-22,100,100,98,99,99,100,99,99,100,100,99,99,98,97,97,97,97,96,97,100],[168,-22,100,102,101,101,101,103,102,102,101,102,101,102,102,101,103,100,97,100,101,100],[160,-22,100,101,100,101,101,101,101,101,100,100,99,99,99,99,99,100,100,98,98,100],[152,-22,100,101,101,103,104,103,102,101,100,100,100,101,100,99,99,97,98,98,98,100],[144,-23,100,100,101,101,102,103,103,105,103,102,101,97,96,94,94,94,93,94,95,100],[136,-23.5,100,101,101,103,104,105,107,107,106,101,98,92,90,89,87,86,89,91,95,100],[128,-25.75,100,102,103,106,107,108,110,112,113,108,94,87,85,82,83,84,88,92,96,100],[120,-29,100,100,103,107,111,113,117,114,117,111,96,83,78,77,78,81,87,92,97,100],[112,-31.5,100,100,102,106,111,116,119,121,122,111,94,81,77,76,79,84,90,95,100,100],[104,-33,100,86,86,89,94,95,98,100,100,99,83,74,71,73,77,82,90,95,100,100],[96,-31.5,100,85,85,85,85,85,85,85,85,85,86,87,88,91,93,96,99,100,100,100],[88,-30.75,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100]],"fly":[[-98,104],[-78,109],[-62,110.5],[-48,110],[-42,110],[-36,109],[-29,105],[-22,100.5],[0,96.5],[30,96.5]],"hock":34,"rim":[-44,-24,176,190,116,130],"toneAt":[-40,-28,-18,-12,-8,-5,-3.5,-2.5,-1.5,-0.75,0,0.75,1.5,2.5,3.5,5,8,12,18,32],"lean":1}};
const LEAPT=["leap-farHind","leap-farFore","leap-hindBack","leap-foreBack","leap-tail","leap-near","leap-hind","leap-fore","leap-head"];
const LAYERS=['under','far','tail','belly','near','hind','front','back','back-tail','sit','seat','wash','wash-shade','wash-arm','loaf','nest-floor','curl','nest-edge','drink','scuff','scratch-fore','scratch','stretch-tail','stretch-arm','stretch','pack','tongue',...LEAPT],ease=x=>x*x*(3-2*x);
const RING=[112,108,40,116,100,104];   // 돌아설 때 거치는 순서

const side=(pack,view)=>VIEW[view][3]<0&&pack[VIEW[view][0]+'L']?VIEW[view][0]+'L':VIEW[view][0];   // 왼쪽 원화가 따로 있는 아이

export const shownLook=look=>Object.keys(packs).find(k=>'coats/'+packs[k]===look)??look;   // 예전 모습의 이름을 같은 무늬의 새 모습으로
export async function loadRig(look,renderer){
  if(!packs[look])return null;
  if(!cache.has(look))cache.set(look,(async()=>{
    const pack=(await import('/meadow/rig/'+packs[look]+'.js')).default,maps={};
    await Promise.all(Object.entries(pack).filter(([kind])=>!/^(drink|scratch|stretch|groom)/.test(kind)).flatMap(([kind,{layers}])=>Object.entries(layers).map(async([k,l])=>{
      maps[kind+k]=await picture('/meadow/'+l.url)})));
    if(renderer)feed(renderer,Object.entries(maps).sort(([a],[b])=>b.startsWith('turn')-a.startsWith('turn')).map(([,t])=>t));
    return {pack,maps,hits:{}};
  })().catch(e=>{cache.delete(look);throw e}));
  const rig=makeRig(await cache.get(look),renderer);
  if(renderer){const g=new THREE.Group();g.add(...rig.meshes);await renderer.compileAsync(g,new THREE.Camera(),new THREE.Scene()).catch(()=>{});g.remove(...rig.meshes)}   // 그리는 코드도 나타나기 전에 준비한다
  return rig;
}
// 누른 자리에 털이 있는지 볼 작은 그림. 화면에는 나오지 않으므로 누를 때 한 번만 만든다.
function hitMap(shared,view,R){return shared.hits[view]??={userData:{},get image(){const image=drawHit(shared,view,R);Object.defineProperty(this,'image',{value:image});return image}}}
function drawHit({pack,maps},view,R){
  const [,at,order,flip,w]=VIEW[view],h=tall(view,R),kind=side(pack,view),c=document.createElement('canvas'),g=c.getContext('2d'),[cx,base]=R.at[at];c.width=w;c.height=h;
  if(flip<0){g.translate(w,0);g.scale(-1,1)}
  for(const k of order){if(k==='belly'||k==='tail')continue;const l=pack[kind].layers[k],[x,y,bw,bh]=l.box,off=kind==='turn'?[cx-R.CX,R.floor-(k==='sit'?pack.turn.sitSole:R.soles[k])]:[0,0];
    g.drawImage(maps[kind+k].image,(x+off[0]-cx)/R.K+w/2,(y+off[1]-base)/R.K+h,bw/R.K,bh/R.K)}
  return c;
}
// 집 안의 그늘: 아이 밑 바닥과 입구 안쪽 테두리. 확인받은 숨숨집 화면의 색과 자리다
const shades={};
// 스크래쳐 위의 발밑 그늘. 확정 화면과 같은 색과 번짐이다
function scuffShade(){return shades.scuff??=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(74,44,22,1)');r.addColorStop(.45,'rgba(74,44,22,.62)');r.addColorStop(1,'rgba(74,44,22,0)');g.fillStyle=r;g.fillRect(0,0,128,128);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t})()}
function nestShade(k,floor){
  if(shades[k])return shades[k];
  const c=document.createElement('canvas'),w=c.width=1152,h=c.height=1053,g=c.getContext('2d'),path=()=>{g.beginPath();for(let i=0;i<HOUSE_RIM.length;i+=2)g.lineTo(w*HOUSE_RIM[i],h*HOUSE_RIM[i+1]);g.closePath()};
  path();g.clip();
  if(k==='nest-floor'){const [x,y,a,b]=floor;g.translate(w*(x+a/2),h*(y+b/2));g.scale(w*a/2,h*b/2);const r=g.createRadialGradient(0,0,0,0,0,1);r.addColorStop(.45,'#5a3a22a6');r.addColorStop(1,'#5a3a2200');g.fillStyle=r;g.fillRect(-1,-1,2,2)}
  else{path();g.filter='blur(4.5px)';g.strokeStyle='#3a241680';g.lineWidth=13;g.stroke()}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return shades[k]=t;
}
// 기지개 자료: 같은 아이끼리는 한 번만 받는다
function reachWork(shared){return shared.reach??=(async()=>{
  const {pack}=shared,P=pack.stretch,R=P.make(),{D,nX,nY}=R,maps={},n=D.nx*D.ny*2;
  const get=async()=>{const r=await fetch('/meadow/'+P.uv);if(!r.ok)throw Error(P.uv);return new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())};
  const [bytes]=await Promise.all([get(),...Object.entries(P.layers).map(async([k,l])=>{const t=maps[k]=await picture('/meadow/'+l.url);if(!l.box){t.generateMipmaps=false;t.minFilter=THREE.LinearFilter}})]);
  const at=new Map(R.USED.map((u,i)=>[u,i])),made=new Map(),grid=new Float32Array(nX*nY*2),ix=[];
  // 촘촘한 그물은 필요한 장면이 올 때 편다. 앞뒤 몇 장만 남긴다
  const sheet=(g,s,q)=>{const key=(g*(D.step+1)+s)*2+q;if(made.has(key))return made.get(key);const i=at.get(key);if(i==null)throw Error('기지개 그물이 없음 '+[g,s,q]);
    const src=new Int16Array(n),o=i*n*2;for(let j=0;j<n;j++)src[j]=(bytes[o+j]|bytes[o+n+j]<<8)+(j%(D.nx*2)<2?0:src[j-2]);
    const out=R.fine(src,0,new Int16Array(nX*nY*2));made.set(key,out);if(made.size>8)made.delete(made.keys().next().value);return out};
  for(let y=0;y<nY;y++)for(let x=0;x<nX;x++){grid[(y*nX+x)*2]=x*D.dx/2;grid[(y*nX+x)*2+1]=y*D.dy/2}
  for(let j=0;j<nY-1;j++)for(let i=0;i<nX-1;i++){const a=j*nX+i,b=a+nX;ix.push(a,a+1,b,a+1,b+1,b)}
  return {R,maps,grid,ix,sheet};
})().catch(e=>{shared.reach=null;throw e})}
function makeRig(shared,renderer){
  const {pack,maps}=shared,kinds={},all=[],tint={value:null};
  let view=null,now='stand',wink=0,held=0,shut=false,lieView=108,aside=false,turnAt=0,amount=0,rested=0,step=0,last=null,offset=0,proxy,petAt=null,petEye=0,smile=0;
  const vertexShader='attribute vec2 p,q;uniform mat4 modelViewMatrix,projectionMatrix;uniform vec4 fit;varying vec2 v;void main(){v=q;gl_Position=projectionMatrix*modelViewMatrix*vec4((p.x-fit.x)*fit.z*fit.w,(fit.y-p.y)*fit.z,0.,1.);}';
  const addKind=kind=>{
    const R=kinds[kind]={...pack[kind].make(),mesh:{}},closed=pack[kind].layers.closed;
    for(const [k,l] of Object.entries(pack[kind].layers)){
      if(k==='closed')continue;
      const m=R.M[k],to=new Map(),ix=l.ix.map(i=>{if(!to.has(i))to.set(i,to.size);return to.get(i)}),old=[...to.keys()];
      m.v=old.map(i=>m.v[i]);m.pos=new Float32Array(old.length*2);
      const g=new THREE.BufferGeometry(),pos=new THREE.BufferAttribute(m.pos,2);pos.setUsage(THREE.DynamicDrawUsage);
      g.setAttribute('p',pos);g.setAttribute('q',new THREE.BufferAttribute(new Float32Array(m.v.flatMap(o=>[o.x,o.y])),2));g.setIndex(ix);
      const mat=new THREE.RawShaderMaterial({vertexShader,fragmentShader:pack[kind].eyes&&foldLid(R.frag,pack[kind].eyes)||R.frag,transparent:true,depthTest:false,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true,toneMapped:false,
        blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneMinusSrcAlphaFactor,
        uniforms:{a:{value:maps[kind+k]},c:{value:maps[kind+'closed']},boxA:{value:new THREE.Vector4(...l.box)},boxC:{value:new THREE.Vector4(...closed?.box??[0,0,1,1])},tint,smile:{value:0},fade:{value:1},fit:{value:new THREE.Vector4()},
          b:{value:0},eye:{value:k==='sit'?2:k==='near'||k==='front'?1:0},gap:{value:k==='hind'?1:0},root:{value:k==='tail'?R.root:0}}});
      const mesh=R.mesh[k]=new THREE.Mesh(g,mat);mesh.name=kind.startsWith('seat')?'seat':kind.startsWith('loaf')?'loaf':kind.startsWith('curl')?'curl':kind.startsWith('drink')?'drink':kind.startsWith('scratch')?k==='fore'?'scratch-fore':'scratch':k;mesh.frustumCulled=false;mesh.visible=false;all.push(mesh);
      // 가슴 털이 먼 앞다리로 이어지는 아이(스코티시폴드): 몸을 먼 다리 뒤에 한 번 깔고, 앞에는 가슴 밑 가장자리를 흐리게 해서 얹는다. 확인받은 화면과 같은 겹침이다
      const joins=R.frag.includes('uniform float b,eye,cut;');if(joins)mat.uniforms.cut={value:k==='near'?2:0};   // 0도 넣어야 먼 다리에 앞서 그린 몸의 값이 남지 않는다
      if(joins&&k==='near'){const low=mat.clone();low.uniforms={...mat.uniforms,cut:{value:1}};
        const u=R.under=new THREE.Mesh(g,low);u.name='under';u.frustumCulled=false;u.visible=false;all.push(u)}
    }
  };
  for(const kind in pack)if(!/^(scratch|stretch|groom)/.test(kind))addKind(kind);   // 스크래쳐는 계산 준비가 길어(약 60ms) 처음 받을 때 한다
  const HW=575.194*U,HH=HW*2106/2304,shade=pack.curl?.nest?['nest-floor','nest-edge'].map(k=>{
    const m=new THREE.Mesh(new THREE.PlaneGeometry(HW,HH),new THREE.MeshBasicMaterial({map:nestShade(k,pack.curl.nest.floor),transparent:true,depthTest:false,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true,toneMapped:false}));
    m.name=k;m.position.y=HH*(.5-61/1199);m.frustumCulled=false;m.visible=false;all.push(m);return m}):[];
  // 츄르: 있던 자리에서 엎드려 받아먹는다. 봉지와 혀 그림은 츄르를 받을 때 처음 싣는다
  let snack=null;const bits={};
  const bit=async(kind,k)=>{
    const {url,box:[x,y,w,h]}=(pack[kind].snack||pack[kind].sip)[k],t=await(maps[url]??=picture('/meadow/'+url));
    const g=new THREE.BufferGeometry(),at=[[0,0],[1,0],[0,1],[1,1]];g.setAttribute('p',new THREE.BufferAttribute(new Float32Array(at.flatMap(([a,b])=>[x+a*w,y+b*h])),2));g.setAttribute('q',new THREE.BufferAttribute(new Float32Array(at.flat()),2));g.setIndex([0,1,2,1,3,2]);
    const m=new THREE.Mesh(g,new THREE.RawShaderMaterial({vertexShader,fragmentShader:'precision highp float;varying vec2 v;uniform sampler2D a;uniform vec4 cell;uniform vec3 tint;void main(){vec4 k=texture2D(a,cell.xy+v*cell.zw,-.6);gl_FragColor=vec4(k.rgb*mix(vec3(1.),tint,.22),k.a);}',transparent:true,depthTest:false,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true,toneMapped:false,
      blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneMinusSrcAlphaFactor,uniforms:{a:{value:t},tint,cell:{value:new THREE.Vector4(0,0,1,1)},fit:{value:new THREE.Vector4()}}}));
    m.name=k;m.frustumCulled=false;m.visible=false;all.push(m);return m;
  };
  const nest=!!pack.curl?.nest&&(!pack.curlL||!!pack.curlL.nest);
  // 물 마시기: 그림은 컵을 처음 받을 때 싣는다. 몸은 놓인 컵에 맞춰 그려 혀끝이 늘 물에 닿는다
  let mug=null,cupSide=1,sipT=0,sipState=0;const sipKinds=['drink','drinkL'].filter(k=>pack[k]);
  const loadSip=c=>{if(sipState)return;sipState=1;
    Promise.all(sipKinds.map(async k=>{const L=pack[k].layers,[a,z]=await Promise.all(['near','closed'].map(n=>maps[k+n]??=picture('/meadow/'+L[n].url)));maps[k+'near']=a;maps[k+'closed']=z;
      const u=kinds[k].mesh.near.material.uniforms;u.a.value=a;u.c.value=z;const t=bits[k]=await bit(k,'tongue');c.grp.add(t)})).then(()=>{sipState=2},()=>{sipState=3})};
  // 스크래쳐: 그림은 판을 받을 때 싣는다. 놓인 판에 몸을 맞춰 그리므로 발이 늘 확정 화면과 같은 곳을 딛는다
  const trayKinds=['scratch','scratchL'].filter(k=>pack[k]),scuffs=[];let trayState=0,traySide=1,trayOn=null,trayT=0;
  const loadTray=c=>{if(trayState)return;trayState=1;
    Promise.all(trayKinds.map(async k=>{const L=pack[k].layers,[near,shut,fore]=await Promise.all(['near','closed','fore'].map(n=>maps[k+n]??=picture('/meadow/'+L[n].url)));maps[k+'near']=near;maps[k+'closed']=shut;maps[k+'fore']=fore;addKind(k);c.grp.add(kinds[k].mesh.near,kinds[k].mesh.fore)})).then(()=>{
      for(let i=0;i<5;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.MeshBasicMaterial({map:scuffShade(),transparent:true,depthTest:false,depthWrite:false,toneMapped:false}));m.name='scuff';m.frustumCulled=false;m.visible=false;all.push(m);scuffs.push(m);c.grp.add(m)}trayState=2},()=>{trayState=3})};
  // 기지개: 확정 화면의 그물과 꼬리 띠를 그대로 움직인다. 그림은 처음 켤 때 싣고, 끝나면 그래픽 장치에서 내린다
  let reach=null,reachState=0,limb=null,limbDone=false,limbWait=0;const REACH=2.4,SETTLE=.4;   // 끝난 뒤 .4초 동안 꼬리와 귀가 다시 살랑이기 시작한다
  const loadReach=c=>{if(reachState)return;reachState=1;reachWork(shared).then(async v=>{
      const S=v.R,geo=(p,ix,dyn)=>{const g=new THREE.BufferGeometry(),a=new THREE.BufferAttribute(p,2),b=new THREE.BufferAttribute(new Float32Array(p.length),2);b.setUsage(THREE.DynamicDrawUsage);if(dyn)a.setUsage(THREE.DynamicDrawUsage);g.setAttribute('p',a);g.setAttribute('q',b);g.setIndex(ix);return g};
      const make=(name,g)=>{const m=new THREE.Mesh(g,new THREE.RawShaderMaterial({vertexShader:fine4(S.frag)[0](vertexShader),fragmentShader:fine4(S.frag)[1],glslVersion:fine4(S.frag)[2]??null,transparent:true,depthTest:false,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true,toneMapped:false,
        blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneMinusSrcAlphaFactor,
        uniforms:{a:{value:null},c:{value:v.maps.shut},dd:{value:v.maps.dd},df:{value:v.maps.df},boxA:{value:new THREE.Vector4()},boxC:{value:new THREE.Vector4(...pack.stretch.layers.shut.box)},e:{value:S.D.eye.map(e=>new THREE.Vector4(...e))},o:{value:1},kf:{value:0},tint,fade:{value:1},fit:{value:new THREE.Vector4()}}}));
        m.name=name;m.frustumCulled=false;return m};
      const ix=[];for(let i=0;i<=S.NT;i++)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);
      reach={...v,tail:make('stretch-tail',geo(new Float32Array((S.NT+2)*4),ix,true)),arm:make('stretch-arm',geo(v.grid,v.ix)),body:make('stretch',geo(v.grid,v.ix))};
      const own=[reach.tail,reach.arm,reach.body];if(renderer){const g=new THREE.Group();g.add(...own);await renderer.compileAsync(g,new THREE.Camera(),new THREE.Scene()).catch(()=>{});g.remove(...own)}   // 그리는 코드도 미리 준비한다
      for(const m of own)m.visible=false;all.push(...own);c.grp.add(...own);reachState=2},()=>{reachState=3})};
  const feedReach=()=>{reachState=4;const list=Object.values(reach.maps);if(renderer)feed(renderer,[...list,()=>{reachState=5}]);else reachState=5};
  const dropReach=()=>{for(const t of Object.values(reach.maps))t.dispose();reachState=2};
  // 확정 화면의 draw와 같은 순서: 꼬리, 먼 앞다리, 몸. 가슴 낮추기 앞부분은 먼 앞다리도 몸과 같은 그물로 움직인다. 두 그림이 바뀌는 순간은 한 번에 넘긴다
  function drawReach(z,flip,stand){
    const {R:S,maps:M,sheet}=reach,{D}=S,i=Math.min(2,Math.floor(z)),k=z-i,n=Math.min(D.step-1,Math.floor(k*D.step)),q=k>=D.win[i][1]?1:0,m=k*D.step-n,fit=[S.S*stand[0],S.S*(stand[1]-S.TOP),U/S.K,flip],L=pack.stretch.layers;
    const wear=(mesh,map,box,o,kf)=>{const u=mesh.material.uniforms;u.a.value=map;u.boxA.value.set(...box);u.o.value=o;u.kf.value=kf;u.fit.value.set(...fit);mesh.visible=true};
    const t=reach.tail,w=D.tw[i].map((v,j)=>v*(1-k)+D.tw[i+1][j]*k);t.geometry.attributes.p.array.set(S.strip(S.tail(i,k),w));t.geometry.attributes.p.needsUpdate=true;
    if(reach.skinOn!==i+q){reach.skinOn=i+q;t.geometry.attributes.q.array.set(S.skin(i+q));t.geometry.attributes.q.needsUpdate=true}
    if(i+q)wear(t,M['t'+(i+q)],L['t'+(i+q)].box,1,0);else{const [x,y,a,b]=pack.diag.layers.near.box;wear(t,maps.diagnear,[x*S.S,(y-S.TOP)*S.S,a*S.S,b*S.S],1,0)}
    for(const [g,arm] of i===2?[[3,1],[2,0]]:i+q===2?[[1,1],[1,0]]:[[i,0]]){const mesh=arm?reach.arm:reach.body,key=(arm?'arm':'b')+(i+q),a=sheet(g,n,q),b=sheet(g,n+1,q),to=mesh.geometry.attributes.q;for(let j=0;j<a.length;j++)to.array[j]=(a[j]+(b[j]-a[j])*m)/8;to.needsUpdate=true;
      wear(mesh,M[key],L[key].box,i+q===1?1-S.ss(.98,1.3,z):1,i+q===1?1-S.ss(.14,.95,z):0)}
  }
  // 세수: 앉은 자리에서 눈을 감은 순간 확정 화면의 몸·그늘·팔로 바꾼다. 보는 방향의 그림만 처음 세수할 때 받고, 끝나면 그래픽 장치에서 내린다
  const baths={};let bath=null,bathCalm=0,bathWait=0;
  const loadBath=(c,key)=>{const b=baths[key]={state:1};
    ((shared.bath??={})[key]??=(async()=>{const P=(await import('/meadow/'+pack.groom[key])).default,maps={P,users:0};await Promise.all(Object.entries(P.layers).map(async([k,l])=>{maps[k]=await picture('/meadow/'+l.url)}));return maps})().catch(e=>{delete shared.bath[key];throw e})).then(async maps=>{
      const {P}=maps,B=P.make(),L=P.layers,own=[],blend={transparent:true,depthTest:false,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true,toneMapped:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneMinusSrcAlphaFactor};
      const attr=n=>{const a=new THREE.BufferAttribute(new Float32Array(n*2),2);a.setUsage(THREE.DynamicDrawUsage);return a};
      const layer=(name,k,from)=>{const to=new Map(),[bx,by,bw,bh]=L[k].box,near=i=>{const {x,y}=B.V[i];return x>bx-15&&x<bx+bw+15&&y>by-15&&y<by+bh+15},ix=Array.from(B.ix).filter((_,i,all)=>{const j=i-i%3;return near(all[j])&&near(all[j+1])&&near(all[j+2])}).map(i=>{if(!to.has(i))to.set(i,to.size);return to.get(i)}),old=[...to.keys()],g=new THREE.BufferGeometry(),p=attr(old.length),r=k==='shade'?attr(old.length):null;
        g.setAttribute('p',p);g.setAttribute('q',new THREE.BufferAttribute(new Float32Array(old.flatMap(i=>[B.V[i].x,B.V[i].y])),2));if(r)g.setAttribute('r',r);g.setIndex(ix);
        const m=new THREE.Mesh(g,new THREE.RawShaderMaterial({...blend,vertexShader:r?vertexShader.replace('attribute vec2 p,q;','attribute vec2 p,q,r;varying vec2 w;').replace('v=q;','v=q;w=r;'):vertexShader,
          fragmentShader:'precision highp float;varying vec2 v;uniform sampler2D a;uniform vec4 boxA;uniform vec3 tint;'+(r?'varying vec2 w;uniform sampler2D c;uniform vec4 boxC;':'')+'void main(){vec4 k=texture2D(a,(v-boxA.xy)/boxA.zw,-.6);'+(r?'k*=texture2D(c,(w-boxC.xy)/boxC.zw,-.6).a;':'')+'gl_FragColor=vec4(k.rgb*mix(vec3(1.),tint,.22),k.a);}',
          uniforms:{a:{value:maps[k]},c:{value:maps.base},boxA:{value:new THREE.Vector4(...L[k].box)},boxC:{value:new THREE.Vector4(...L.base.box)},tint,fit:{value:new THREE.Vector4()}}}));
        m.name=name;m.userData.put=()=>{const s=(a,f)=>{for(let j=0;j<old.length;j++){a.array[j*2]=f[old[j]*2];a.array[j*2+1]=f[old[j]*2+1]}a.needsUpdate=true};s(p,from);if(r)s(r,B.PS)};own.push(m);return m};
      layer('wash','base',B.PB);layer('wash-shade','shade',B.PA);layer('wash-arm','arm',B.PA);
      const g=new THREE.BufferGeometry();g.setAttribute('p',attr(4));g.setAttribute('q',new THREE.BufferAttribute(new Float32Array([0,0,1,0,0,1,1,1]),2));g.setIndex([0,1,2,1,3,2]);
      const lick=new THREE.Mesh(g,new THREE.RawShaderMaterial({...blend,vertexShader,fragmentShader:'precision highp float;varying vec2 v;uniform sampler2D a;uniform vec4 cell;uniform vec3 tint;void main(){vec4 k=texture2D(a,cell.xy+v*cell.zw,-.6);gl_FragColor=vec4(k.rgb*mix(vec3(1.),tint,.22),k.a);}',uniforms:{a:{value:maps.tongue},tint,cell:{value:new THREE.Vector4()},fit:{value:new THREE.Vector4()}}}));lick.name='tongue';own.push(lick);
      if(renderer){const g=new THREE.Group();g.add(...own);await renderer.compileAsync(g,new THREE.Camera(),new THREE.Scene()).catch(()=>{});g.remove(...own)}
      for(const m of own){m.frustumCulled=false;m.visible=false}all.push(...own);c.grp.add(...own);Object.assign(b,{B,own,lick,maps,state:2})}).catch(()=>{b.state=3})};
  const feedBath=b=>{b.state=4;b.maps.users++;const list=['base','shade','arm','tongue'].map(k=>b.maps[k]);if(renderer)feed(renderer,[...list,()=>{b.state=5}]);else b.state=5};
  const dropBath=b=>{if(b.state<4)return;b.state=2;if(--b.maps.users===0)for(const k of ['base','shade','arm','tongue'])b.maps[k].dispose()};
  function drawBath(b,s,fit){
    const {B,own,lick}=b,{lick:t,tip}=B.wash(s),[x,y]=B.GR.lip,[w,h]=B.GR.cell;
    for(const m of own){m.material.uniforms.fit.value.set(...fit);m.visible=true;m.userData.put?.()}
    lick.visible=t>0;if(t){const f=Math.min(23,Math.floor(t*24)),a=lick.geometry.attributes.p;[[0,0],[1,0],[0,1],[1,1]].forEach(([i,j],n)=>a.setXY(n,...tip(x+i*w,y+j*h)));a.needsUpdate=true;lick.material.uniforms.cell.value.set(f%8/8,Math.floor(f/8)/3,1/8,1/3)}
  }
  let me=null;const busy=()=>!!(snack||me?.want||me?.goal||me?.act);   // 선물은 한 번에 하나씩 받는다
  const motion=pack.loaf?.snack?{packet:null,purr:false,watch(){},accepts:k=>(k==='churu'||k==='house'&&nest||k==='bowl'&&sipKinds.length||k==='scratch'&&trayKinds.length)&&!busy(),
    offer(c,k){
      if(k!=='churu'||!motion.accepts(k))return false;
      const mine=snack={t:0,wait:0,on:false,ready:false},kindsOf=['loaf','loafL'].filter(k=>pack[k]?.snack);
      Promise.all(kindsOf.map(async k=>{if(!bits[k]){const v={pack:await bit(k,'pack'),tongue:await bit(k,'tongue')};c.grp.add(v.pack,v.tongue);bits[k]=v}})).then(()=>{mine.ready=true},()=>{if(snack===mine)snack=null});
      return true;
    }}:null;
  const m0=({v,pos},a)=>{for(let i=0;i<v.length;i++){pos[i*2]+=(v[i].x-pos[i*2])*a;pos[i*2+1]+=(v[i].y-pos[i*2+1])*a}};   // 살랑이던 꼬리와 귀를 원화 자리로 모은다
  const N0=box=>pack[side(pack,box)].sip,spot=new THREE.Vector3();
  function atCup(c,N,S,flip){c.grp.updateWorldMatrix(true,false);c.grp.worldToLocal(spot.copy(mug.g.m.position));const k=U/N.K;return [S.cup[cupSide<0?1:0]-spot.x*flip/k,S.bottom+spot.y/k]}
  const leaps={},leapKind=left=>left&&pack.diagL?'diagL':'diag';let still=false,awake=false,lift=false;
  const leapOf=(kind,c)=>leaps[kind]??=(()=>{const R=kinds[kind],L=leapRig(R,LEAPFIT[c.art.id],kind),layers=pack[kind].layers,mats={};
    const mat=k=>{const o=R.mesh[k].material,m=o.clone(),f=o.fragmentShader,e=/gl_FragColor=([^;]+);(?=\s*\}\s*$)/;if(!e.test(f))throw Error('공통 도약: 털 그리는 코드의 형식이 다름');
      m.vertexShader=o.vertexShader.replace('varying vec2 v;','attribute float w;varying float vw;varying vec2 v;').replace('v=q;','v=q;vw=w;');m.fragmentShader=f.replace('varying vec2 v;','varying float vw;varying vec2 v;').replace(e,'gl_FragColor=($1)*vw;');m.uniforms={...o.uniforms,b:{value:0},fit:{value:new THREE.Vector4()}};if(m.uniforms.cut)m.uniforms.cut={value:0};
      if(LEAPFIT[c.art.id]?.tone){m.vertexShader=m.vertexShader.replace('attribute float w;','attribute float w,lit;varying float vl;').replace('vw=w;','vw=w;vl=lit;');m.fragmentShader=m.fragmentShader.replace('varying float vw;','varying float vw,vl;').replace(/gl_FragColor=(\([^;]+\)\*vw);/,'gl_FragColor=$1*vec4(vec3(vl),1.);')}return m};
    const list=L.ORDER.map(([name,k])=>{const s=L.sheet(name,layers[k].box),g=new THREE.BufferGeometry(),dyn=(a,n)=>{const b=new THREE.BufferAttribute(a,n);b.setUsage(THREE.DynamicDrawUsage);return b};g.setAttribute('p',dyn(s.pos,2));g.setAttribute('q',new THREE.BufferAttribute(new Float32Array(s.v.flatMap(o=>[o.X,o.Y])),2));g.setAttribute('w',dyn(s.mask,1));if(s.tone)g.setAttribute('lit',dyn(s.tone,1));g.setIndex(s.ix);
      const m=new THREE.Mesh(g,mats[k]??=mat(k));m.name='leap-'+name;m.frustumCulled=false;m.visible=false;all.push(m);c.grp.add(m);return [s,m]});
    let rise=true;return {L,mats,draw(p,s,flip,land,ty,drop){if(p<1.65)rise=true;else if(p>1.85)rise=false;const P=L.pose(p,land,rise&&!land,drop),tail=tailAt(R.rig,s.tail);for(const [q,m] of list){L.place(q,P,tail);m.geometry.attributes.p.needsUpdate=m.geometry.attributes.w.needsUpdate=true;if(q.lit)m.geometry.attributes.lit.needsUpdate=true;m.visible=true}for(const k in mats){mats[k].uniforms.b.value=s.blink;mats[k].uniforms.fit.value.set(R.at.near[0],R.at.near[1]+ty*R.K,U/R.K,flip)}}}})();
  // 캣타워가 묻는 것: 그쪽을 보고 다 섰는지, 앞발이 닿는 점(칸), 서기에서 반쯤 편 자세와 같은 시각
  const leap={ready:(side,c)=>now==='stand'&&!shut&&wink===0&&!!leapOf(leapKind(side==='L'),c),standing:side=>still&&view===(side==='L'?104:108),fore:side=>leapRig.fore(kinds[leapKind(side==='L')],U),get up(){return leapRig.UP}};
  const rig={
    leap,
    groom:!!pack.groom,get washing(){return !!bath},
    stretch:!!pack.stretch&&'DecompressionStream' in window,face:null,
    motion,meshes:all,
    speed:kinds.side.rig.ground?.6:.75,nest,   // 보폭이 짧은 아이는 조금 천천히, 발은 더 자주 옮긴다
    loaf:!!kinds.loaf,curl:!!kinds.curl,
    order(n){for(const m of all)if(m.visible)m.renderOrder=n+(mug?.front&&m.name==='tongue'?1.3:.02*(1+LAYERS.indexOf(m.name)))},   // 턱 털이 긴 아이는 컵이 몸보다 앞, 혀는 컵보다 앞
    sip:sipKinds.length?pack.drink.sip.total:0,scratch:trayKinds.length?TRAY_TIME:0,get mug(){return now==='drink'?mug:null},
    ripple(g,t){   // 혀가 닿을 때마다 번지는 물결. 자리와 박자는 확인받은 화면과 같다
      const w=g.m.userData.wave,L=pack.drink.sip.licks.filter(([a,n])=>t>a+n*.43).at(-1),q=L?(t-L[0]-L[1]*.43)/.95:1;w.visible=q<1;if(q>=1)return;
      w.position.x=541.5/1254-.5;w.material.opacity=.85*(1-q)**1.4;w.scale.setScalar((5+57*(1-(1-q)**1.6))/353.5);w.renderOrder=g.m.renderOrder+.05},
    draw(c,time,color){
      me=c;
      if(!proxy){   // 원래 그림판은 누르기와 이름표 자리에만 쓰고 보이지 않는다
        c.grp.add(...all);tint.value=color;offset=c.index*2.37;step=c.step;last=time;c.view??=112;
        c.mesh.material=proxy=new THREE.MeshBasicMaterial();proxy.visible=false;
      }
      const dt=Math.min(.05,time-last),first=view==null,house=c.state==='act'&&c.act?.g.k==='house'?c.act.g:null,cup=sipKinds.length&&c.state==='act'&&c.act?.g.k==='bowl'?c.act.g:null,tray=trayKinds.length&&c.state==='act'&&c.act?.g.k==='scratch'?c.act.g:null,inside=!!house&&!c.transition?.length;last=time;
      // 쓰다듬기: 확정된 화면의 박자(cat-pet.cjs). 입꼬리가 먼저 오르고 0.8초 뒤 천천히 눈을 감는다. 손이 멎으면 눈부터 뜨고 원래 표정으로 돌아온다
      const petted=c.petted||0,fond=petted>0&&now!=='stand'&&now!=='drink'&&!snack;petAt=fond?petAt==null?0:petAt+dt:null;
      smile=Math.max(0,Math.min(1,smile+(fond?dt/.36:-dt/.4)));
      petEye=Math.max(0,Math.min(1,petEye+(fond&&petAt>=.8&&petted>.66?dt/1.04:-dt/1.06)));const petLid=ease(petEye);
      const yoga=rig.stretch&&c.state==='idle'&&c.pose==='stretch'&&!snack;if(!yoga){limbDone=false;limbWait=0}
      if(rig.stretch&&(yoga||c.state==='idle'&&(c.pose==='curl'||c.pose==='loaf')&&c.t<5&&!snack))loadReach(c);
      const reaching=yoga&&!limbDone||!!limb;
      if(now==='nest'&&!house){now='stand';wink=1;held=0;shut=.03}   // 집에서 나온 자리에서 눈을 뜬다

      if([c.want,c.goal,c.act?.g].some(g=>g?.k==='bowl')&&sipKinds.length)loadSip(c);
      if([c.want,c.goal,c.act?.g].some(g=>g?.k==='scratch')&&trayKinds.length)loadTray(c);
      if(tray){if(trayOn!==tray){const r=c.act;trayOn=tray;traySide=(tray.x-c.x)*r.rx+(tray.z-c.z)*r.rz<0?-1:1}lieView=traySide<0?104:108;trayT=now==='stand'&&trayState===2&&!c.transition?.length?Math.min(c.act.t,rig.scratch):0}else trayOn=null;
      if(cup){
        if(mug?.g!==cup){const r=c.act;cupSide=(cup.x-c.x)*r.rx+(cup.z-c.z)*r.rz<0?-1:1;mug={g:cup,front:pack.drink.sip.front}}
        lieView=cupSide<0?104:108;sipT=now==='drink'&&!c.transition?.length?Math.min(c.act.t,pack.drink.sip.total):0;c.sayTxt=sipT>1.6&&sipT<6.2?'할짝할짝':null;
      }
      if(snack){
        if(c.state==='walk'){snack.wait+=dt;if(snack.wait>(rig.hid?.()?7:2.5)||rig.room?.()){c.state='idle';c.via=null;c.turns=[]}}   // 쉬는 아이를 가리지 않는 곳까지만 더 간다
        if(c.state==='idle'){c.pose=snack.done?'sit':'loaf';c.t=Math.max(c.t,snack.done?3:1)}
      }
      const rest=!!kinds.loaf&&c.state==='idle'&&(c.pose==='loaf'||c.pose==='curl');
      // 옆이나 45°로 걷다 멈추면 그쪽을 보고 앉고, 앞이나 뒤로 걷다 멈추면 정면으로 앉는다
      if(c.state!=='idle')aside=!!kinds.seat&&[108,40,104,100].includes(view);
      const goes=c.state!=='idle'&&!house&&!cup&&!tray,canSit=!!kinds.turn.placeSit,goal=goes||tray||reaching?'stand':house?'nest':cup?sipState===2?'drink':'stand':rest?c.pose==='curl'&&kinds.curl?'curl':'loaf':aside?'seat':canSit?'sit':'stand',lie=!goes&&!house&&(rest||aside||!!cup||!!tray)||reaching;
      if(!lie&&now==='stand')lieView=[104,100].includes(view)||view==null&&c.dir<0?104:108;   // 걷던 쪽을 보고 눕는다
      const want=limb?limb.view:house?house.m.userData.entryRight?104:108:lie?lieView:!goes&&canSit?112:VIEW[c.view]?c.view:112;
      // 걷기를 마치면 돌아서서 앉고, 걷기 전에는 먼저 일어난다. 일어나는 동안 자리는 그대로다.
      if(!goes&&(canSit||lie||house)||limb)c.view=want;
      rested=!goes&&view===want&&amount===0?rested+dt:0;
      if(first)now=goal==='nest'?'stand':goal;
      // 자세는 눈을 감은 순간에 그림을 통째로 바꾼다. 몸을 늘이거나 두 그림을 겹치지 않는다(12-23 가나 님)
      // 웅크려 자기는 엎드린 자세를 거친다. 졸려서 눈을 감고 잠시 있다가 몸을 말고, 깰 때는 몸을 편 뒤 눈을 뜬다
      const next=now===goal?now:now==='curl'||goal==='curl'&&now==='stand'?'loaf':now==='stand'||now==='loaf'&&goal==='curl'||now==='drink'&&goal==='seat'?goal:'stand';
      const sleepy=now==='curl'||next==='curl'&&now==='loaf',serve=snack?.ready&&!snack.on&&next==='loaf',ready=!limb&&(serve&&now==='loaf'||next!==now&&(now!=='stand'||rested>.25));   // 봉지도 눈을 감은 순간에 나타난다
      if(ready&&!shut){wink=Math.min(1,wink+dt/(now==='curl'?.01:sleepy?.45:.11));held=wink===1?held+dt:0;if(wink===1&&held>=(next==='curl'?.5:.03)){shut=now==='curl'?.35:.03;now=next;held=rested=0;if(serve)snack.on=true;else if(snack?.done&&now!=='loaf'){snack=null;motion.purr=false}}}
      else if(shut){held+=dt;if(held>=shut){shut=false;held=0}}
      else{held=0;wink=Math.max(0,wink-dt/(now==='loaf'?.35:.17))}
      // 여섯 초 핥고 눈인사를 한 뒤 일어나 앉는다. 핥는 동안은 혀만 움직인다
      const treat=snack?.on&&now==='loaf'?pack[side(pack,lieView===104?115:114)].snack:null;
      if(treat&&!snack.done){if(!shut&&wink===0)snack.t+=dt;c.sayTxt=snack.t<6?'냠냠 할짝':null;motion.purr=snack.t>=6;if(snack.t>=treat.total)snack.done=true}
      if(limb||goes&&now!=='stand'||house&&now!=='nest'||cup&&now!=='drink'&&sipState<3||tray&&trayState<3&&(now!=='stand'||view!==want||trayState<2))c.transition=[[0,.1]];else if(c.transition)c.transition.length=0;
      if(view==null)view=want;
      else if(view!==want&&time>turnAt&&now==='stand'){const a=RING.indexOf(view),d=(RING.indexOf(want)-a+6)%6;view=RING[(a+(d<=3?1:5))%6];turnAt=time+.09}
      // 일어서서 눈을 뜨고 그림이 다 실리면 켠다. 한번 켜면 끝까지 켜고, 그동안 받은 선물에는 끝난 뒤에 간다
      if(yoga&&!limbDone&&!limb){c.t=Math.max(c.t,.5);if(reachState===2)feedReach();
        if(now==='stand'&&view===want&&!shut&&wink===0&&amount===0){if(reachState===5)limb={t:0,view};else if((limbWait+=dt)>4||reachState===3){limbDone=true;c.t=0}}}
      else if(limb){limb.t+=dt;if(yoga)c.t=Math.max(c.t,.5);if(limb.t>=REACH+SETTLE){limb=null;limbDone=true;dropReach();if(yoga)c.t=0}}
      // 앉은 자세로 눈을 뜨고 있고 그림이 다 실리면 세수를 시작한다. 도중에 부르면 눈을 감은 채 앉은 그림으로 돌아와 다음 동작으로 간다
      const soap=!!pack.groom&&c.state==='idle'&&c.groomT>0&&/^(sit|groom)/.test(c.pose)&&!snack&&(goal==='sit'||goal==='seat');
      if(bath&&(!soap||bath.goal!==goal)){const y=bath.B.shutAt(bath.s);if(c.groomT>0||!soap&&bath.s<bath.B.TOTAL-.1)wink=Math.max(wink,.5-Math.sin(Math.asin(1-2*y)/3));dropBath(bath.b);bath=null}
      if(soap&&!bath){const key=goal==='sit'?'F':lieView===104&&pack.groom.L?'L':'R',b=baths[key];
        if(!b)loadBath(c,key);else if(b.state===2)feedBath(b);
        if(b?.state===5&&now===goal&&view===want&&!shut&&wink===0&&petEye===0)bath={b,B:b.B,goal,s:0};
        else if(b?.state===3||(bathWait+=dt)>12){c.groomT=0;c.pose='sit'}}   // 그림을 받지 못하면 그냥 앉아 쉰다
      if(bath||!soap)bathWait=0;
      if(bath)bath.s=Math.max(0,bath.B.TOTAL-c.groomT);
      const washing=!!bath&&bath.s>=bath.B.IN&&bath.s<bath.B.OUT;
      bathCalm=Math.max(0,Math.min(1,bathCalm+(bath&&bath.s<bath.B.OUT+.3?dt:-dt)/.9));   // 숨과 꼬리를 원화 자리에 모은 뒤 그림을 바꾼다
      const calm=!limb?0:limb.t<REACH?ease(Math.min(1,limb.t/.4)):1-ease((limb.t-REACH)/SETTLE),far=limb&&limb.t<REACH?Math.max(0,Math.min(3,reach.R.at(limb.t))):0;rig.face=null;
      const moving=c.step-step>1e-5;step=c.step;amount=Math.max(0,Math.min(1,amount+(moving?dt:-dt)/.35));
      const [,at,order,flip]=VIEW[view],R=kinds[side(pack,view)],t=time+offset;
      const s=R.state(c.step/cycle(R.rig)+(flip<0?.5:0),amount,t,R.earTurn(R.rig,t)*(1-ease(bathCalm))+(bath?bath.B.ear(bath.s):0),Math.max(bath?bath.B.shutAt(bath.s):0,tray&&trayState===2?kinds.scratch.scratch.blink(trayT):0,R.blinkAt(R.rig,t),petLid,ease(wink)));
      if(R.crouch)R.crouch(s,c.hop?.low??0,c.step/cycle(R.rig)+(flip<0?.5:0),amount);
      still=amount===0&&now==='stand'&&!shut&&wink===0;const jump=c.hop?.leap;if(!(s.blink>.02))awake=!!jump;if(awake)s.blink=0;   // 뛰는 동안에는 깜빡임을 쉰다. 이미 감던 눈은 마저 뜨고, 내려서면 다음 깜빡임부터 잇는다
      for(const m of all)m.visible=false;
      // 집 안 자리는 다음 장면에 잡힌다. 그때까지는 눈을 감고 입구에 서 있다
      const show=tray&&trayState===2&&kinds.scratch.scratch.low(trayT)?'scratch':now==='nest'&&!inside?'stand':now,left=view===104?1:0,box=show==='nest'?118+left:{sit:113,seat:120+left,loaf:114+left,curl:118+left,drink:cupSide<0?123:122,scratch:124+left}[show]??view;
      // 45° 앉기는 앞발이 서 있던 자리에 그대로 놓이게 21만큼 뒤로, 6만큼 아래로 맞춘다
      const back=show==='seat'?21:0,low=show==='seat'?6:0;
      // 판에 맞춘 자리(머리 높이 100 기준). 올라선 자리와 조금 달라 처음과 끝 0.3초에 나눠 옮긴다
      if(c.hop)lift=!!c.hop.rig;else if(show!=='stand')lift=false;let tx=0,ty=lift&&show==='stand'?(c.perched||0)*14:0;if(tray&&trayState===2){const S=kinds[left&&kinds.scratchL?'scratchL':'scratch'].scratch,on=ease(Math.min(1,trayT/.3))*(1-ease(Math.max(0,Math.min(1,(trayT-rig.scratch+.35)/.3))));
        c.grp.updateWorldMatrix(true,false);c.grp.worldToLocal(spot.copy(tray.m.position));tx=(spot.x*traySide/U-S.board[0])*on;ty=(spot.y/U-S.board[1])*on;
        const s2=S.moved(trayT,t,s.ear);S.shades(trayT,s2).forEach(([x,y,w,h,k],i)=>{const m=scuffs[i];m.visible=true;m.position.set((x+tx)*U*traySide,(y+ty)*U,0);m.scale.set(w*U,h*U,1);m.material.opacity=k*(show==='scratch'?1:on)});
        if(show==='scratch'){const N=kinds[side(pack,box)],[x,y]=N.at.near;for(const k of ['fore','near']){const m=N.mesh[k],u=m.material.uniforms;N.place(k,'near',s2);m.geometry.attributes.p.needsUpdate=true;m.visible=true;u.b.value=k==='near'?s2.blink:0;u.fit.value.set(x-tx*N.K,y+ty*N.K,U/N.K,traySide)}}}
      if(show==='scratch'||far>0);
      else if(washing){const N=kinds[side(pack,box)],[x,y]=N.at.near||[];drawBath(bath.b,bath.s,show==='sit'?[R.CX,R.at.sit[1]-R.floor+pack.turn.sitSole,U/R.K,1]:[x+back*N.K,y-low*N.K,U/N.K,flip])}
      else if(show==='sit'){const m=R.mesh.sit,u=m.material.uniforms;R.placeSit(s,1);if(bathCalm){const {v,pos}=R.M.sit,k=ease(bathCalm),dx=R.at.sit[0]-R.CX,dy=R.floor-pack.turn.sitSole;for(let i=0;i<v.length;i++){pos[i*2]+=(v[i].x+dx-pos[i*2])*k;pos[i*2+1]+=(v[i].y+dy-pos[i*2+1])*k}}m.geometry.attributes.p.needsUpdate=true;m.visible=true;u.b.value=s.k;u.smile.value=ease(smile);u.fit.value.set(R.at.sit[0],R.at.sit[1],U/R.K,1)}
      else if(show==='stand'&&jump)leapOf(side(pack,view),c).draw(jump.t,s,flip,jump.land,ty,!c.hop.up);
      else if(show==='stand')for(const k of order){const m=R.mesh[k],u=m.material.uniforms;R.place(k,at,s);if(calm)m0(R.M[k],calm);m.geometry.attributes.p.needsUpdate=true;m.visible=true;
        u.b.value=(s.blink??s.k)*(1-calm);u.fit.value.set(R.at[at][0]-tx*R.K,R.at[at][1]+ty*R.K,U/R.K,flip);if(k==='near'&&R.under)R.under.visible=true;m.name=k==='tail'&&at==='back'?'back-tail':k}
      else{const N=kinds[side(pack,box)],m=N.mesh.near,u=m.material.uniforms,ns=N.state(0,0,t,treat?0:s.ear,treat?Math.max(ease(wink),petLid,treat.winkAt(Math.min(snack.t,treat.total))):show==='drink'?Math.max(ease(wink),N0(box).winkAt(sipT)):s.blink??s.k),[x,y]=show==='nest'?pack[side(pack,box)].nest.at:show==='drink'?atCup(c,N,N0(box),flip):N.at.near;if(show==='drink')ns.nod=N0(box).nodAt(sipT);N.place('near','near',ns);m.geometry.attributes.p.needsUpdate=true;m.visible=true;
        if(u.b)u.b.value=ns.blink;u.smile.value=treat?0:ease(smile);u.fit.value.set(x+back*N.K,y-low*N.K,U/N.K,flip);
        if(show==='drink'){const S=N0(box),lick=S.lickAt(sipT),m=bits[side(pack,box)];m.visible=lick>0;
          if(lick){const [bx,by,bw,bh]=S.tongue.box,[px,py]=N.pivot,q=Math.cos(ns.nod),r=Math.sin(ns.nod),a=m.geometry.attributes.p;[[0,0],[1,0],[0,1],[1,1]].forEach(([i,j],n)=>{const u=bx+i*bw-px,v=by+j*bh-py;a.setXY(n,px+u*q-v*r,py+u*r+v*q)});a.needsUpdate=true;
            m.material.uniforms.fit.value.set(x,y,U/N.K,flip);m.material.uniforms.cell.value.set(lick%8/8,Math.floor(lick/8)/6,1/8,1/6)}}
        if(treat){const b=bits[side(pack,box)],lick=treat.lickAt(snack.t);for(const m of [b.pack,b.tongue])m.material.uniforms.fit.value.set(x,y,U/N.K,flip);b.pack.visible=true;b.tongue.visible=lick>0;b.tongue.material.uniforms.cell.value.set(lick%8/8,Math.floor(lick/8)/6,1/8,1/6)}}
      c.tongue.visible=c.composite=false;
      if(show==='nest'){const k=side(pack,box),N=kinds[k],[x,y]=N.at.near,[nx,ny]=pack[k].nest.at,[, , , ,w,h]=VIEW[box],q=U/N.K;
        house.m.userData.front.visible=true;for(const m of shade){m.visible=true;m.scale.x=flip}if(c.frame!==2&&c.frame!==82){proxy.map=hitMap(shared,box,N)}c.mesh.scale.set(w*U,h*U,1);c.mesh.position.set((x-nx)*q*flip,(ny-y)*q,.025);return c.frame=flip<0?82:2}
      if(c.frame!==box){const N=kinds[side(pack,box)],w=VIEW[box][4],h=tall(box,N);proxy.map=hitMap(shared,box,N);c.mesh.scale.set(w*U,h*U,1);c.frame=box}c.mesh.position.set((tx-back)*U*flip,ty*U,0);
      if(limb||c.stretched){   // 누르는 자리와 그림자를 뻗은 몸만큼 넓히고, 이름표를 귀 끝에 붙인다
        const w=VIEW[box][4],h=tall(box,R);c.stretched=!!limb;c.mesh.scale.x=w*U;
        if(limb){const S=reach.R,i=Math.min(2,Math.floor(far)),g=f=>S.pc([0,1,2,3].map(f),i,far-i),P=S.D.pt,[nx,ny]=[S.S*R.at.near[0],S.S*(R.at.near[1]-S.TOP)],x0=nx-w/2*S.K,x1=nx+w/2*S.K+g(j=>j?S.RIGHT[j]-S.RIGHT[1]:0)+(far>1?S.RIGHT[1]-(nx+w/2*S.K):far*(S.RIGHT[1]-(nx+w/2*S.K)));
          const X=v=>flip<0?1-(v-x0)/(x1-x0):(v-x0)/(x1-x0),Y=v=>1-(ny-v)/(h*S.K),a=X(g(j=>P.eNo[j][0])),b=X(g(j=>P.eFo[j][0])),e=g(j=>P.ear?P.ear[j][1]:Math.min(P.eNo[j][1],P.eNi[j][1],P.eFi[j][1],P.eFo[j][1]));
          c.mesh.scale.x=(x1-x0)/S.K*U;c.mesh.position.x=((x0+x1)/2-nx)/S.K*U*flip;rig.face=[Math.min(a,b),Y(e),Math.max(a,b),Y(g(j=>P.nose[j][1])+70)]}}
      if(far>0)drawReach(far,flip,R.at.near);
      return box;
    }
  };
  return rig;
}

function fine4(f){
  if(!f.includes('(P-boxA.xy)'))return [v=>v,f];
  const sw=(a,b)=>{if(f.split(a).length!==2)throw Error('기지개 톱니 '+a);f=f.replace(a,()=>b)};
  sw('void main(){','vec2 Gx,Gy;vec4 pick(vec2 v){');
  const S=f.match(/vec2 S=vec2\([^)]*\)/)[0];
  sw('if(o<.999){','return g;}void main(){'+S+',q=step(vec2(0),v)*step(v,S),X=dFdx(v),Y=dFdy(v);vec4 g;if(kf>0.){Gx=X*.33;Gy=Y*.33;g=(pick(v+X*.125+Y*.375)+pick(v-X*.125-Y*.375)+pick(v+X*.375-Y*.125)+pick(v-X*.375+Y*.125))*.25;}else{Gx=X*.66;Gy=Y*.66;g=pick(v);}if(o<.999){');
  f=f.replace(/texture2D\(a,(\((?:V|P)-boxA\.xy\)\/boxA\.zw),-\.6\)/g,'textureGrad(a,$1,Gx/boxA.zw,Gy/boxA.zw)').replace(/texture2D/g,'texture').replace(/varying/g,'in').replace(/gl_FragColor/g,'outC').replace('precision highp float;','precision highp float;out vec4 outC;');
  return [v=>v.replace(/attribute/g,'in').replace(/varying/g,'out'),f,'300 es'];
}
// 쓰다듬거나 깜빡일 때 새 아이의 눈꺼풀(12-28 가나 님: 감기는 동안 선이 잔상처럼 남지 않게). cat-meadow.js가 불러 쓴다
// frag: 원래 셰이더, sets: 묶음의 eyes([앉은 그림, 선 그림] 또는 [한 벌]). 눈 하나는 [가운데x,y,반너비,반높이,기울기, 감은 선 네 수, 감은 선 양 끝, (감은 그림을 옮길 x,y)]이고 null이면 원래대로 그린다
// 뜬 눈(0)과 다 감은 눈(1)의 그림은 원래와 같다
const LID=/k=lid\(k,z,vec4\(([^)]*)\),vec3\(([^)]*)\),vec3\(([^)]*)\),vec2\(([^)]*)\)\);/g;
const FOLD=`
vec4 O(vec2 p){return texture2D(a,(AT(p)-boxA.xy)/boxA.zw,-.6);}
vec4 fur(vec2 p,vec4 k){vec4 z=texture2D(c,(p-slip-boxC.xy)/boxC.zw,-.6);return mix(k,z*k.a/max(z.a,.01),smoothstep(.6,.95,z.a));}
// 눈꺼풀: 뜬 눈의 테두리가 원화 픽셀 그대로 눈꺼풀을 따라 접힌다. 지나간 자리는 감은 그림의 털이고, 감은 선은 다 감을 때만 나온다
vec4 fold(vec4 k,vec4 z,vec4 done,float w1,vec4 E,float tilt,vec4 L,vec2 S,float side){float x=v.x,y=v.y,e=(x-E.x)/E.z,u=E.w/45.,P=E.z*.3,V=10.*u,s=sqrt(max(0.,1.-e*e)),e2=e*E.z/(E.z+P),s2=sqrt(max(0.,1.-e2*e2)),
  el=clamp(e,S.x-.1,S.y+.1),m=L.x+el*(L.y+el*(L.z+el*L.w)),ed=clamp(e,-1.,1.),yc=E.y+tilt*ed,top=yc-E.w*s,bot=yc+E.w*s,T=yc-(E.w+V)*s2,B=yc+(E.w+V)*s2,
  M=mix(yc,m,b),lens=s*pow(max(s,.001),b*.9),up=M-E.w*lens*(1.-b),lo=M+E.w*lens*pow(1.-b,.8),thin=mix(1.,.42,b),slim=smoothstep(0.,.45,b),U=up-mix(top-T,min(top-T,V*mix(.35,.8,s)),slim)*thin,D=lo+mix(B-bot,min(B-bot,V*mix(.35,.8,s)),slim)*thin,mid=(up+lo)*.5,
  yu=y<up?T+(y-U)*(top-T)/max(.4,up-U):top+y-up,yl=y>lo?bot+(y-lo)*(B-bot)/max(.4,D-lo):bot+y-lo;
  float wd=u*(1.+.7*smoothstep(1.,1.35,abs(e)));
  vec4 ru=O(vec2(x,yu)),rl=O(vec2(x,yl)),above=fur(vec2(x,m-11.*wd),k),below=fur(vec2(x,m+11.*wd),k);
  float in1=1.-smoothstep(.94,1.04,abs(e2)),was=smoothstep(T-5.*u,T,y)*(1.-smoothstep(B,B+5.*u,y))*in1,
    band=smoothstep(m-10.*wd,m-5.*wd,y)*(1.-smoothstep(m+5.*wd,m+10.*wd,y))*smoothstep(S.x-.5,S.x-.3,e)*(1.-smoothstep(S.y+.3,S.y+.5,e)),half2=smoothstep(mid-.7,mid+.7,y);
  float ramp=smoothstep(0.,.45,b);
  // 뜬 그림과 감은 그림의 털빛 차이를 눈 둘레에서 재서, 처음에는 뜬 그림 쪽 색으로 맞춘다
  vec4 gap1=vec4(0.),gap2=vec4(0.);for(int i=-2;i<=2;i++){float X=x+float(i)*3.*u;vec2 p1=vec2(X,T-3.*u),p2=vec2(X,B+3.*u);gap1+=O(p1)-fur(p1,k);gap2+=O(p2)-fur(p2,k);}
  vec4 tone=vec4(clamp(mix(gap1,gap2,smoothstep(T,B,y)).rgb*.2,-.16,.05)*(1.-ramp)*was,0.);
  // 눈꼬리에서 이어지는 원래 줄무늬는 감는 동안에도 그 자리에 있다
  vec4 stripe=vec4((k-mix(O(vec2(x,m-11.*wd)),O(vec2(x,m+11.*wd)),smoothstep(m-10.*wd,m+10.*wd,y))).rgb,0.);stripe=vec4(min(stripe.rgb,vec3(0.))*smoothstep(1.28,1.5,e*side),0.);
  vec4 skin=mix(z,mix(above,below,smoothstep(m-10.*wd,m+10.*wd,y))+stripe,band)+tone,base=mix(k,skin,max(was,w1*ramp)),rim=mix(ru,rl,half2);
  float g=min(4.*u,max(.8,(up-U)*.8)),on=smoothstep(U-1.5,U+g,y)*(1.-smoothstep(D-g,D+1.5,y))*in1*(1.-smoothstep(1.,1.1,abs(e))*slim),t=2.6*u;
  vec4 eye=mix(mix(k,ru,(1.-smoothstep(t*.4,t,y-up))*(1.-half2)),rl,(1.-smoothstep(t*.4,t,lo-y))*half2);
  float hole=smoothstep(-1.5,1.5,y-up)*(1.-smoothstep(-1.5,1.5,y-lo))*step(abs(e),1.);
  return mix(mix(mix(base,rim,on),eye,hole),done,smoothstep(.86,1.,b));}
`;
function foldLid(frag,sets){
  const n=v=>(+v).toFixed(3);
  const old=[...frag.matchAll(LID)];if(!old.length)return null;const i=frag.indexOf('void main(){'),at=frag.includes('vec2 grin(')?'grin':'';let f=frag.slice(0,i)+FOLD.replace('AT(p)',at+'(p)')+frag.slice(i);
  const call=(o,j)=>M=>`{slip=vec2(${[M[11]||0,M[12]||0].map(n)});${M[12]?'z=fur(v,k);':''}vec4 E0=vec4(${o[1]});vec2 far=abs(v-slip-E0.xy)/E0.zw;if(far.x<2.4&&far.y<2.2){vec4 done=lid1(k,z,vec4(${o[1]}));k=fold(k,z,done,w1(vec4(${o[1]})),vec4(${M.slice(0,4).map(n)}),${n(M[4])},vec4(${M.slice(5,9).map(n)}),vec2(${M.slice(9,11).map(n)}),${j?'1.':'-1.'});}}`;   // 눈에서 먼 곳은 계산하지 않는다
  const [,drop,out]=/o=e\/vec2\(([^;]*)\);float skin=smoothstep\(0\.,\.5,b\)\*\(1\.-(smoothstep\(.*?,1\.,dot\(o,o\)\))\)/.exec(frag);   // 다 감은 그림의 바깥 번짐은 원래 그대로
  f=f.replace('\nvec4 O(',()=>`\nvec2 slip;\nfloat w1(vec4 E){vec2 e=(v-slip-E.xy)/E.zw,o=e/vec2(${drop});return mix(1.,1.-${out},smoothstep(.88,1.12,dot(e,e)));}\nvec4 lid1(vec4 k,vec4 z,vec4 E){return mix(k,z,w1(E));}\nvec4 O(`);
  const body=s=>old.map((o,j)=>s[j]?call(o,j)(s[j]):o[0]).join('');
  const first=f.indexOf(old[0][0]),last=f.indexOf(old.at(-1)[0])+old.at(-1)[0].length;
  return f.slice(0,first)+(sets.length>1?`if(eye>1.5){${body(sets[0])}}else{${body(sets[1])}}`:body(sets[0]))+f.slice(last)}
