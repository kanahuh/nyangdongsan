// 네 아이의 쓰다듬기(27)·츄르(18)·숨숨집(25·26): node scripts/cat-four-act.cjs 이름[:동작] … → output/네아이-이름-{쓰다듬기,츄르,숨숨집}-*.html
// 확정된 앉기·식빵·웅크려 자기 화면(네아이-이름-*.html)의 그림을 그대로 쓰고 입꼬리·눈·혀만 움직인다. 새로 그리는 그림은 없다(docs/04_prd.md #action-18 #action-25-26 #action-27).
// 박자와 혀·봉지·집 모양은 확정된 곤지 18·25·26·27번과 새 아이 화면에서 가져온다.
const fs=require('fs'),path=require('path'),sharp=require('sharp'),root=path.join(__dirname,'..'),O=path.join(root,'output');
const clamp=x=>Math.max(0,Math.min(1,x)),soft=(a,b,x)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u)},mix=(a,b,t)=>a+(b-a)*t;
// lips: 입꼬리 [x, y, 반지름, 올릴 높이, 얼굴 기울기(도), 아래로 옅어지는 거리]. 화면에 쓰는 그림의 픽셀로 잰 값. mouth: 두 볼이 만나는 입 가운데. head: 귀 끝~턱
const CATS={
  곤지:{pet:{
    정면:{src:'정면앉기',lips:[[533,486,43,12,0,48],[654,483,43,12,0,48]]},
    '식빵-오른쪽':{src:'오른쪽식빵',lips:[[1225.4,459.5,56.2,14.8,0,65],[1346.5,437.7,37,9.6,0,59]]},
    '식빵-왼쪽':{src:'왼쪽식빵',lips:[[1235.3,451.3,57,15,0,66],[1361.3,426.8,37.5,9.8,0,60]]},
    '잠-오른쪽':{src:'오른쪽자기',lips:[[904,784,46,8,8,24],[1077,808,46,7,8,17]]},
    '잠-왼쪽':{src:'왼쪽자기',lips:[[451,814,46,6,-8,12],[608,787,46,8,-8,22]]}},
   churu:{오른쪽:{src:'오른쪽식빵',mouth:[1297,437],head:525},왼쪽:{src:'왼쪽식빵',mouth:[1311,432],head:533}},
   // at: 확정된 곤지 25·26번의 자리(왼쪽은 집과 함께 뒤집어 잰 값). chin: 귀와 얼굴만 잰다. 그 아래 턱 털과 꼬리는 확정본처럼 테두리 뒤로 들어가 여유를 재지 않는다
   nest:{오른쪽:{src:'오른쪽자기',at:[220,1117],chin:620,still:[[700,825],[620,800],[585,650],[690,610],[745,480],[770,250],[840,232],[960,370],[1160,420],[1370,355],[1405,400],[1340,620],[1370,640],[1385,800],[1290,890],[700,850]]},
    왼쪽:{src:'왼쪽자기',at:[170,1112],chin:580,still:[[790,820],[860,805],[915,660],[790,620],[710,480],[690,300],[620,232],[500,360],[320,430],[110,355],[65,400],[75,640],[100,800],[160,880],[770,850]]}}},
  잼잼:{pet:{
    정면:{src:'정면앉기',lips:[[413,459,43,12,0,48],[543,459,43,12,0,48]]},
    '식빵-오른쪽':{src:'오른쪽식빵',lips:[[1224,559,47,13,0,54],[1346,552,31,8.5,0,48]]},
    '식빵-왼쪽':{src:'왼쪽식빵',lips:[[1212,505,47,13,0,54],[1332,506,31,8.5,0,48]]},
    '잠-오른쪽':{src:'오른쪽자기',lips:[[1012,676,46,9,16,44],[1175,730,46,10,16,34]]},
    '잠-왼쪽':{src:'왼쪽자기',lips:[[411,738,46,10,-16,34],[575,690,46,9,-16,44]]}},
   churu:{오른쪽:{src:'오른쪽식빵',mouth:[1302,549],head:487},왼쪽:{src:'왼쪽식빵',mouth:[1284,500],head:485}},
   // still: 집 안에서는 작게 보여 수염 끝의 흔들림이 떨림으로 보인다. 수염이 닿는 자리까지 얼굴과 함께 멈춘다
   nest:{오른쪽:{src:'오른쪽자기',at:[92,1102],still:[[780,740],[690,690],[690,500],[790,470],[855,380],[880,250],[945,110],[1000,88],[1060,150],[1110,265],[1280,335],[1440,275],[1512,310],[1420,620],[1480,800],[1340,900],[1060,910],[880,800]]},
    왼쪽:{src:'왼쪽자기',at:[92,1096],still:[[760,720],[840,690],[840,510],[740,480],[685,350],[645,180],[595,95],[540,95],[485,150],[440,260],[250,345],[100,305],[28,350],[110,640],[50,800],[140,900],[450,930],[640,800]]}}},
  쎄쎄:{pet:{
    정면:{src:'정면앉기',lips:[[495,401,38,10,0,44],[600,401,38,10,0,44]]},
    '식빵-오른쪽':{src:'오른쪽식빵',lips:[[1188,574,40,11,0,46],[1273,576,23,6.5,0,38]]},
    '식빵-왼쪽':{src:'왼쪽식빵',lips:[[1218,569,40,11,0,46],[1312,571,23,6.5,0,38]]},
    '잠-오른쪽':{src:'오른쪽자기',lips:[[1044,673,40,8,15,42],[1175,709,40,8.5,15,30]]},
    '잠-왼쪽':{src:'왼쪽자기',lips:[[355,712,40,8.5,-14,30],[495,677,40,8,-14,42]]}},
   churu:{오른쪽:{src:'오른쪽식빵',mouth:[1246,567],head:431},왼쪽:{src:'왼쪽식빵',mouth:[1285,558],head:431}},
   nest:{오른쪽:{src:'오른쪽자기',at:[112,1126],still:[[740,690],[760,520],[840,480],[870,400],[890,280],[920,180],[985,88],[1040,95],[1100,200],[1150,310],[1240,340],[1420,225],[1470,270],[1390,560],[1430,680],[1400,780],[1330,880],[1010,900],[860,760]]},
    왼쪽:{src:'왼쪽자기',at:[112,1123],still:[[800,690],[800,540],[700,470],[665,400],[645,280],[610,180],[545,95],[490,100],[430,200],[385,310],[290,355],[120,250],[55,290],[130,560],[110,690],[140,790],[195,880],[520,905],[670,765]]}}},
  // s: 치수표의 볼 폭·눈 사이·귀 사이와, 같은 자세로 확정된 잼잼에 맞춘 배율. 고개를 숙이면 귀 끝~턱은 길게 재져 기준으로 쓰지 않는다
  랄:{pet:{
    정면:{src:'정면앉기',dome:[44,44],lips:[[467,478,34,10,0,42],[549,478,34,10,0,42]]},
    '식빵-오른쪽':{src:'오른쪽식빵',dome:[42,36],lips:[[1146,602,32,9.5,0,42],[1208,600,20,6,0,34]]},
    '식빵-왼쪽':{src:'왼쪽식빵',dome:[42,36],lips:[[1144,604,32,9.5,0,42],[1209,597,20,6,0,34]]},
    '잠-오른쪽':{src:'오른쪽자기',lips:[[1020,694,38,8,20,40],[1118,731,36,8,20,22]]},
    '잠-왼쪽':{src:'왼쪽자기',lips:[[418,726,36,8,-16,28],[518,698,38,8,-16,40]]}},
   churu:{오른쪽:{src:'오른쪽식빵',mouth:[1186,593],head:402,dome:[42,36]},왼쪽:{src:'왼쪽식빵',mouth:[1183,595],head:402,dome:[42,36]}},
   nest:{오른쪽:{src:'오른쪽자기',s:.665,at:[160,1145],chin:640,still:[[700,700],[690,540],[800,470],[870,390],[890,280],[940,180],[1010,105],[1060,112],[1110,220],[1135,330],[1240,385],[1420,300],[1490,340],[1350,610],[1400,780],[1290,885],[1020,900],[850,770]]},
    왼쪽:{src:'왼쪽자기',s:.665,at:[150,1145],chin:640,still:[[814,548],[814,637],[629,747],[467,777],[452,902],[157,880],[131,735],[135,600],[37,379],[42,317],[98,305],[290,379],[408,312],[430,231],[497,152],[553,152],[622,261],[654,408],[706,497]]}}}
};
const n=x=>(+x).toFixed(3),swap=(p,a,b)=>{if(p.split(a).length!==2)throw Error('화면 틀이 달라짐: '+a.slice(0,70));return p.replace(a,()=>b)};
const open=(name,src)=>fs.readFileSync(path.join(O,`네아이-${name}-${src}.html`),'utf8'),fit=p=>JSON.parse(p.match(/FIT=(\{.*?\}),EYES=/)[1]);
// 천천히 감을 때: 윗눈꺼풀이 일자로 눌리면 뚱해 보인다. 둥근 모양을 남기고(감은 선이 아래로 처질수록 더) 아랫눈꺼풀을 같이 올린다. 뜬 눈과 감은 눈은 그대로다
const gentle=p=>{const A='up=mix(at(E.top,x),m,b),lo=mix(at(E.bottom,x),m,b*b),wide=t>0&&t<1?Math.sin(Math.PI*t)**.6:0,';if(!p.includes(A))return p;
  return swap(p,A,'wide=t>0&&t<1?Math.sin(Math.PI*t)**.6:0,lo=mix(at(E.bottom,x),m,1-(1-b)**1.35),up=Math.min(m,Math.max(at(E.top,x),mix(at(E.top,x),m,b)-(E.dome??=.2*(Math.max(...E.bottom.map(q=>q[1]))-Math.min(...E.top.map(q=>q[1])))+1.1*Math.max(0,Math.max(...E.line.map(q=>q[1]))-(E.line[0][1]+E.line.at(-1)[1])/2))*wide*(4*b*(1-b))**.75)),')};
// 원래 화면의 되풀이와 단추를 이 동작의 것으로 바꾼다
function loop(p,title,nav,code,css=''){const a=p.indexOf('let time=0,run=true,last=0,once={}'),z=p.indexOf('(async()=>{for(const k in IMG)');if(a<0||z<a)throw Error('화면 틀이 달라짐: 되풀이');p=gentle(p);const z0=p.indexOf('(async()=>{for(const k in IMG)'),a0=p.indexOf('let time=0,run=true,last=0,once={}');
  p=p.slice(0,a0)+code+p.slice(z0);p=swap(p,p.match(/<nav>.*?<\/nav>/s)[0],nav);p=p.replace(/<title>[^<]*<\/title>/,`<title>${title}</title>`).replace(/<h1>[^<]*<\/h1>/,`<h1>${title}</h1>`).replace(/const NAME="[^"]*"/,()=>`const NAME=${JSON.stringify(title)}`);
  p=swap(p,"window.shot=h=>{h=new URLSearchParams(h);draw({still:h.has('still'),t:+(h.get('t')||0),ear:+(h.get('ear')||0),earSide:+(h.get('es')||0),blink:+(h.get('blink')||0)})};document.title='ready';\n  if(location.hash.length>1)","window.shot=h=>show(+(new URLSearchParams(h).get('t')||0));document.title='ready';\n  if(location.hash.includes('t='))");
  return swap(p,'</style>',css+'.embed main{padding:0;max-width:none!important}.embed h1,.embed nav{display:none}.embed #stage{border-radius:0}</style>')}
const CLOCK=`let time=0,last=0,run=true,rate=1;const setRun=v=>{run=v;$('play').textContent=v?'잠깐 멈추기':'이어 보기'};
$('play').onclick=()=>setRun(!run);$('slow').onclick=()=>{rate=rate===1?.5:1;$('slow').setAttribute('aria-pressed',rate===.5);setRun(true)};$('reset').onclick=()=>{time=0;setRun(true)};
if(location.hash.includes('embed'))document.body.classList.add('embed');
function frame(t){if(run)time+=Math.max(0,Math.min(.05,(t-last)/1000))*rate;last=t;show(time);requestAnimationFrame(frame)}
`,NAV='<nav><button id="play">잠깐 멈추기</button><button id="slow" aria-pressed="false">천천히 보기</button><button id="reset">처음부터</button></nav>';
const FRAG='precision highp float;varying vec2 v;uniform sampler2D a;void main(){gl_FragColor=texture2D(a,v);}';
function pet(name,key){const c=CATS[name].pet[key];let p=open(name,c.src);const F=fit(p);
  // dome: 천천히 감을 때 윗눈꺼풀에 남길 둥근 높이(px). 있으면 눈 테두리가 눈꺼풀과 함께 움직이는 눈을 쓴다(cat-eye-rim.cjs)
  const grin=c.lips.map(([x,y,r,h,t,f])=>`+lip(p,vec4(${n(x)},${n(y)},${n(r)},${n(h)}),vec2(${n(Math.cos(t*Math.PI/180))},${n(Math.sin(t*Math.PI/180))}),${n(f)})`).join('');
  p=swap(p,FRAG,`precision highp float;varying vec2 v;uniform sampler2D a;uniform float smile;
vec2 lip(vec2 p,vec4 k,vec2 a,float f){vec2 d=p-k.xy;float dx=abs(dot(d,a)),dy=dot(d,vec2(-a.y,a.x)),l=smile*k.w*(1.-smoothstep(0.,k.z,dx));return vec2(-a.y,a.x)*l*smoothstep(-30.,-l,dy)*(1.-smoothstep(0.,f,dy));}
void main(){vec2 z=vec2(\${W}.,\${H}.),p=v*z;gl_FragColor=texture2D(a,(p${grin})/z);}`);
  p=swap(p,'  pose(s);',"  gl.uniform1f(gl.getUniformLocation(pr,'smile'),s.smile);pose(s);");
  p=loop(p,`${name} 쓰다듬기 · ${{정면:'정면 앉기','식빵-오른쪽':'식빵 오른쪽','식빵-왼쪽':'식빵 왼쪽','잠-오른쪽':'자는 모습 오른쪽','잠-왼쪽':'자는 모습 왼쪽'}[key]}`,NAV,
`// 0~0.36초 입꼬리, 0.84초부터 천천히 눈을 감고, 3초에 원래 표정. 4.1초마다 되풀이한다. 자는 아이는 눈을 감은 채 숨만 이어 쉰다
const TOTAL=4.12,smileAt=s=>s<.36?ss(0,.36,s):s<2.6?1:1-ss(2.6,3,s),shutAt=s=>s<1.84?ss(.8,1.84,s):s<1.96?1:1-ss(1.94,3,s);
const show=t=>{const s=t%TOTAL;draw({still:!CU,t,ear:0,blink:EYES.length?shutAt(s):0,smile:smileAt(s)})};
`+CLOCK);
  return c.dome?require('./cat-eye-rim.cjs').rimEye(p,c.dome):p}
// 곤지 18번의 혀(cat-churu.cjs와 같은 식). U: 혀 단위 1의 픽셀, f 0은 다문 입, 24는 간식에 닿은 순간
function tongue(f,lip,U,TW,TH,TX,TY){const buf=Buffer.alloc(TW*TH*4);if(!f)return buf;
  const v0=f/24,q=v0<=1?v0:2-v0,curl=v0<=1?0:Math.sin(Math.PI*(1-q)**.7),endX=1.35,endY=11.3,half=5.625,height=q*(endY-curl*.48),grow=soft(0,.29,q),wet=soft(0,.79,q),opening=soft(0,.15,q),lipW=(half+.95)*Math.sqrt(opening);
  const at=(x,y)=>{if(y<-.45||y>height+.08&&y>5||Math.abs(x)>half+endX+2)return null;
    const t=clamp(y/Math.max(.06,height)),c=endX*q*t*(.83+.17*t)-curl*(.59+.86*t)*grow-.25*Math.sin(Math.PI*t),u=x-c,r=clamp((t-.51)/.49),wide=half*(.75+.25*grow)*(.951+.05*Math.sin(4.5*t)-.073*t)*Math.sqrt(Math.max(0,1-r*r));
    const depth=y-lip(x),face=soft(-.1,.34,depth)*opening,fade=soft(0,.32,1-Math.abs(x)/lipW),slit=fade*soft((1.67+.31*wet)*(.55+.45*fade),.24,depth)*(1-.61*(Math.abs(x)/lipW)**2);
    const g=soft(-.115,.105,wide-Math.abs(u))*soft(height+.07,height-.115,y)*soft(.015,.16,q),dark=Math.max(0,slit)*(1-g),a=face*(dark+g);if(a<.001)return null;
    const side=clamp(Math.abs(u)/Math.max(.1,wide)),shade=soft(0,2.82,depth)*(.39+.61*soft(0,3.5,y)),crease=11*Math.exp(-((u+.1)**2)/.145)*soft(.2,.28,t)*soft(.85,.53,t),edge=side**3;
    const tone=-28*edge-19*soft(.65,1,t)-crease+10.5*Math.exp(-((u+1.75)**2)/1.4-((t-.53)**2)/.043)+3.15*Math.sin(16.72*u+4.84*y)*Math.sin(11.5*y-3.03*u),k=g/(dark+g);
    return [mix(86+15*edge,mix(103,227+tone-5*t,shade),k),mix(52+16*edge,mix(60,170+tone-12*t,shade),k),mix(51+14*edge,mix(60,171+tone-10*t,shade),k),a]};
  for(let j=0;j<TH;j++)for(let i=0;i<TW;i++){let a=0,c=[0,0,0];for(let v=0;v<3;v++)for(let u=0;u<3;u++){const z=at((i+(u+.5)/3-TX)/U,(j+(v+.5)/3-TY)/U);if(z){a+=z[3];for(let m=0;m<3;m++)c[m]+=z[m]*z[3]}}
    const A=Math.round(a*255/9);if(A){const k=(j*TW+i)*4;for(let m=0;m<3;m++)buf[k+m]=Math.max(0,Math.min(255,Math.round(c[m]/a)));buf[k+3]=A}}
  return buf}
const webp=async(d,w,h)=>'data:image/webp;base64,'+(await sharp(d,{raw:{width:w,height:h,channels:4}}).webp({lossless:true}).toBuffer()).toString('base64');
async function pack(flip,K){const t=await sharp(path.join(root,'docs/assets/gifts/churu.png')).ensureAlpha().rotate(flip?146.4:51.6,{background:'#0000'}).png().toBuffer(),m=await sharp(t).metadata(),k=457/1990*K;
  let im=sharp(t).resize(Math.round(m.width*k),Math.round(m.height*k),{kernel:'lanczos3'});if(flip)im=sharp(await im.png().toBuffer()).flop();
  const {data:d,info}=await im.raw().toBuffer({resolveWithObject:true});let a=[1e9,1e9,0,0];for(let y=0;y<info.height;y++)for(let x=0;x<info.width;x++)if(d[(y*info.width+x)*4+3]>40)a=[Math.min(a[0],x),Math.min(a[1],y),Math.max(a[2],x),Math.max(a[3],y)];
  const w=a[2]-a[0]+5,h=a[3]-a[1]+5;return {d:await sharp(d,{raw:info}).extract({left:a[0]-2,top:a[1]-2,width:w,height:h}).raw().toBuffer(),w,h}}
async function churu(name,side){const c=CATS[name].churu[side];let p=open(name,c.src);const F=fit(p),{W,H}=F,K=c.head/406,U=4*K,TW=Math.round(144*K),TH=Math.round(120*K),TX=Math.round(60*K),TY=Math.round(40*K),bad=[];
  // 윗입술 선은 그 아이의 원화에서 잰다: 가로로 이어진 가장 어두운 줄
  const d=await sharp(Buffer.from(p.match(/"body":"data:image\/webp;base64,([^"]+)"/)[1],'base64')).ensureAlpha().raw().toBuffer(),l=(x,y)=>{const i=(y*W+x)*4;return (d[i]*3+d[i+1]*6+d[i+2])/10},g=Math.round(5*K),dark=(x,y)=>Math.min(l(x,y-g),l(x,y+g))-l(x,y),[cx,cy]=c.mouth,x0=cx-50,ys=[];
  for(let x=x0;x<=cx+34;x++){let b=[-99,cy];for(let y=cy-4;y<cy+26;y++){const v=(dark(x-1,y)+dark(x,y)+dark(x+1,y))/3-(ys.length?Math.abs(y-ys.at(-1))*2:0);if(v>b[0])b=[v,y]}ys.push(b[1])}
  const s=ys.map((_,i)=>{let t=0,m=0;for(let k=-2;k<=2;k++)if(ys[i+k]!=null){t+=ys[i+k];m++}return t/m});let m=38;for(let i=38;i<=62;i++)if(ys[i]<ys[m])m=i;const mx=x0+m,my=ys[m],lip=X=>{const i=Math.max(0,Math.min(s.length-1,X*U+m)),k=Math.min(s.length-2,Math.floor(i));return (mix(s[k],s[k+1],i-k)-my)/U};
  const q=await pack(!!F.flip,K),T=[];for(let f=0;f<48;f++)T.push(tongue(f,lip,U,TW,TH,TX,TY));
  const food=(x,y)=>{const i=(y*q.w+x)*4,[r,gr,b,a]=q.d.subarray(i,i+4);return a>127&&x+y<95*K&&r>b+18&&gr>r*.42};
  const hit=(f,X,Y)=>{let touch=0,wrap=0;for(let j=0;j<TH;j++)for(let i=0;i<TW;i++){if(T[f][(j*TW+i)*4+3]<128)continue;const x=mx-TX+i-X,y=my-TY+j-Y;if(x<0||y<0||x>=q.w||y>=q.h||q.d[(y*q.w+x)*4+3]<128)continue;food(x,y)?touch++:wrap++}return [touch/K/K,wrap]};
  let best=null;for(let dy=-16;dy<=16;dy++)for(let dx=-16;dx<=16;dx++){const X=mx+1+dx,Y=my+Math.round(20*K)+dy,[t,w]=hit(24,X,Y);if(w||t<70||t>190)continue;const v=Math.hypot(dx,dy);if(!best||v<best.v)best={v,X,Y,t}}
  if(!best){bad.push('혀가 간식에만 닿는 자리가 없음');best={X:mx+1,Y:my+20}}let wrap=0;for(let f=1;f<48;f++)wrap+=hit(f,best.X,best.Y)[1];if(wrap)bad.push('혀가 포장에 닿음 '+wrap);
  const EXT=Math.max(0,best.X+q.w+36-W-60);if(best.Y+q.h>H+30)bad.push('봉지가 화면 밖');
  const strip=Buffer.alloc(TW*8*TH*6*4);T.forEach((t,f)=>{for(let j=0;j<TH;j++)t.copy(strip,((Math.floor(f/8)*TH+j)*TW*8+f%8*TW)*4,j*TW*4,(j+1)*TW*4)});
  {const m=p.match(/CW=(?:FR\?Math\.round\(FR\[0\]\):)?W\+120,/);if(!m)throw Error('화면 틀이 달라짐: 폭');p=swap(p,m[0],`CW=W+${120+EXT},`)}if(p.includes('OX=FR?'))p=swap(p,'OX=FR?Math.round((CW-W)/2):60','OX=60');p=swap(p,'<canvas id="gl"></canvas>','<canvas id="gl"></canvas><canvas id="top"></canvas>');
  p=swap(p,"$('gl').width=CW;","$('top').width=CW;$('top').height=CH;$('gl').width=CW;");
  p=loop(p,`${name} 츄르 먹기 · ${side}`,NAV.replace('<button id="reset"','<button id="touch">한 입 보기</button><button id="reset"'),
`// 0~6초 열 번 핥기, 6초부터 천천히 눈인사, 8.4초에 처음으로. 핥는 동안은 혀만 움직인다
const SNACK=${JSON.stringify({pack:await webp(q.d,q.w,q.h),tongue:await webp(strip,TW*8,TH*6),at:[best.X,best.Y],lip:[mx-TX,my-TY],cell:[TW,TH]})},LICKS=[[.23,.34],[.68,.36],[1.5,.33],[1.93,.34],[2.38,.36],[3.28,.36],[3.76,.34],[4.5,.33],[4.93,.35],[5.39,.36]],TOTAL=8.4;
const lickAt=s=>{for(const [a,n] of LICKS){const t=(s-a)/n;if(t<0||t>=1)continue;return t<.43?Math.round(24*ss(0,1,t/.43)):t<.54?24:Math.round(24*(1+ss(0,1,(t-.54)/.46)))%48}return 0};
const winkAt=s=>{const t=s-6;return t<=0?0:t<.372?ss(0,.372,t):t<.757?1:1-ss(.757,1.213,t)};
const pic={},pen=$('top').getContext('2d');let shown=-1;
const show=t=>{const s=t%TOTAL,f=lickAt(s),[w,h]=SNACK.cell;draw({still:true,t:0,ear:0,blink:winkAt(s)});if(f===shown)return;shown=f;pen.clearRect(0,0,CW,CH);pen.drawImage(pic.pack,SNACK.at[0]+OX,SNACK.at[1]+OY);if(f)pen.drawImage(pic.tongue,f%8*w,Math.floor(f/8)*h,w,h,SNACK.lip[0]+OX,SNACK.lip[1]+OY,w,h)};
`+CLOCK+`$('touch').onclick=()=>{setRun(false);time=.4};
`,`#stage{position:relative}#top{position:absolute;inset:0;height:100%${F.flip?';transform:scaleX(-1)':''}}`);
  p=swap(p,'(async()=>{for(const k in IMG)',"(async()=>{for(const k of ['pack','tongue'])pic[k]=await img(SNACK[k]);for(const k in IMG)");
  if(c.dome)p=require('./cat-eye-rim.cjs').rimEye(p,c.dome);
  return {p,note:{bad,입:[mx,my],봉지:[best.X,best.Y,q.w,q.h],옮김:+(best.v??0).toFixed(1),닿음:best.t&&Math.round(best.t),포장:wrap}}}
// 집·입구 테두리는 확정된 새 아이 숨숨집 화면에서, 배율(원화 1px = 집 0.683px)은 확정된 곤지 25·26번에서 가져온다
const HOUSE={w:2304,h:2106,k:4.0056,s:1049/1536};
async function nest(name,side){const c=CATS[name].nest[side],ref=fs.readFileSync(path.join(O,'새아이-회색-숨숨집-오른쪽.html'),'utf8'),house=ref.match(/<img alt="숨숨집" src="([^"]+)"/)[1],RIM=ref.match(/<path d="M([^"]+)Z"/)[1].split('L').map(q=>q.split(' ').map(Number)),left=side==='왼쪽';
  let p=open(name,c.src);const F=fit(p),{W,H}=F,s=c.s||HOUSE.s,[X,Y]=c.at,bad=[],pct=(v,t)=>(v/t*100).toFixed(4)+'%',CW=W+120,CH=H+110;
  // 집 좌표에서 아이의 자리. 왼쪽은 집과 함께 뒤집히므로 그림만 다시 뒤집어 원화 방향을 지킨다
  const {data:d}=await sharp(Buffer.from(p.match(/"body":"data:image\/webp;base64,([^"]+)"/)[1],'base64')).ensureAlpha().raw().toBuffer({resolveWithObject:true}),on=(x,y)=>d[(y*W+(left?W-1-x:x))*4+3]>200;
  const dist=(x,y)=>{let e=1e9,inside=false;for(let i=0,j=RIM.length-1;i<RIM.length;j=i++){const a=RIM[i],b=RIM[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])inside=!inside;e=Math.min(e,Math.hypot(x-a[0],y-a[1]))}return inside?e:-e};
  let gap=1e9,hip=1e9,foot=0;for(let y=0;y<H;y+=4)for(let x=0;x<W;x+=4)if(on(x,y)){hip=Math.min(hip,X+x*s);foot=Math.max(foot,Y+y*s);if(x>1000&&y<(c.chin??H))gap=Math.min(gap,dist(X+x*s,Y+y*s))}
  if(gap<20)bad.push('머리나 앞발이 테두리에 가까움');if(hip>390)bad.push('엉덩이가 입구 안에서 끊김');
  const css=`#stage{background:linear-gradient(#e6f0dc 0 72%,#c9dcb4 72%)}#nest{position:relative;width:92%;margin:0 auto;padding:4% 0 6%;${left?'transform:scaleX(-1)':''}}#nest:before{content:"";position:absolute;left:0;right:0;bottom:7.5%;height:12%;background:radial-gradient(closest-side,#4b5e39b0 40%,#5c704600)}#house{position:relative;aspect-ratio:${HOUSE.w}/${HOUSE.h}}#house>img{position:absolute;inset:0;width:100%;height:100%}#hole{position:absolute;inset:0;clip-path:polygon(${RIM.map(q=>pct(q[0],HOUSE.w)+' '+pct(q[1],HOUSE.h)).join()})}#hole:before{content:"";position:absolute;left:${pct(X-60,HOUSE.w)};width:${pct(1180,HOUSE.w)};top:${pct(foot-44,HOUSE.h)};height:${pct(84,HOUSE.h)};background:radial-gradient(closest-side,#5a3a22a6 45%,#5a3a2200)}#hole canvas{position:absolute;left:${pct(X-60*s,HOUSE.w)};top:${pct(Y-70*s,HOUSE.h)};width:${pct(CW*s,HOUSE.w)};height:${pct(CH*s,HOUSE.h)};${left?'transform:scaleX(-1)':''}}#hole svg{position:absolute;inset:0;width:100%;height:100%}`;
  p=swap(p,'<canvas id="gl"></canvas>',`<div id="nest"><div id="house"><img alt="숨숨집" src="${house}"><div id="hole"><canvas id="gl"></canvas><svg viewBox="0 0 ${HOUSE.w} ${HOUSE.h}" aria-hidden="true"><path d="M${RIM.map(q=>q.join(' ')).join('L')}Z" fill="none" stroke="#3a2416" stroke-opacity=".5" stroke-width="26" style="filter:blur(9px)"/></svg></div></div></div>`);
  p=swap(p,'*${(CW/CH).toFixed(4)}',`*${(HOUSE.w/HOUSE.h).toFixed(4)}`);
  p=loop(p,`${name} 숨숨집에서 자기 · 머리 ${side}`,NAV,`// 가는 수염은 한 번에 크게 줄이면 점선처럼 끊긴다. 보이는 크기의 두 배까지 절반씩 줄인 그림을 만들어 그 그림을 움직인다
let sized=0;const art=new Image;
const fit=()=>{const w=Math.round($('gl').clientWidth*Math.max(2,devicePixelRatio)),q=Math.min(1,w/CW);if(!w||w===sized)return;sized=w;$('gl').width=Math.round(CW*q);$('gl').height=Math.round(CH*q);
  const tw=Math.round(W*q),th=Math.round(H*q);let s=art,x=W,y=H;for(;;){const nx=Math.max(tw,Math.ceil(x/2)),ny=Math.max(th,Math.ceil(y/2)),c=document.createElement('canvas');c.width=nx;c.height=ny;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';g.drawImage(s,0,0,nx,ny);s=c;x=nx;y=ny;if(nx===tw&&ny===th)break}
  gl.bindTexture(gl.TEXTURE_2D,TEX.body);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,s)};
const show=t=>{fit();draw({t,ear:0,blink:0})};
`+CLOCK,css);
  p=p.replace(/"still":\[\[.*?\]\]/,()=>'"still":'+JSON.stringify(c.still));p=swap(p,'gl.viewport(0,0,CW,CH)','gl.viewport(0,0,gl.canvas.width,gl.canvas.height)');p=swap(p,'(async()=>{for(const k in IMG)','(async()=>{art.src=IMG.body;await art.decode();for(const k in IMG)');
  return {p,note:{bad,여유:+gap.toFixed(1),엉덩이:Math.round(hip),바닥:Math.round(foot)}}}
module.exports={CATS,open,fit,swap,loop,tongue,CLOCK,NAV};
if(require.main===module)(async()=>{for(const a of process.argv.slice(2)){const [name,only]=a.split(':'),c=CATS[name],save=(f,h,note='')=>{fs.writeFileSync(path.join(O,`네아이-${name}-${f}.html`),h);console.log(name,f,note&&JSON.stringify(note));if(note?.bad?.length)process.exitCode=1};
  if(c.pet&&(!only||only==='쓰다듬기'))for(const k in c.pet)save('쓰다듬기-'+k,pet(name,k));
  if(c.churu&&(!only||only==='츄르'))for(const k in c.churu){const {p,note}=await churu(name,k);save('츄르-'+k,p,note)}
  if(c.nest&&(!only||only==='숨숨집'))for(const k in c.nest){const {p,note}=await nest(name,k);save('숨숨집-'+k,p,note)}}})().catch(e=>{console.error(e);process.exitCode=1});
