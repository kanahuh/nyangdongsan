// 랄 땅콩 치고 쫓기(21번, 12-29 가나 님 확정): node scripts/cat-ral-peanut.cjs 오른쪽|왼쪽 [저장.html] → output/네아이-랄-땅콩쫓기-<방향>.html
// 새 그림 없이 확정 스크래쳐(22)의 낮춘 몸과 팔, 45° 걷기를 그대로 읽어 잇는다. 박자와 자세는 잼잼(output/네아이-잼잼-새얼굴-제작/땅콩쫓기/peanut.cjs)과 같다. 두 화면을 다시 만들면 이것도 다시 만든다
// 웃는 눈은 랄의 확정된 감은 눈을 위로 볼록하게 휜 것이다. 카메라는 말린 꼬리가 화면 밖으로 나가지 않게 따라간다
const fs=require('fs'),path=require('path'),sharp=require('sharp'),A=require('./cat-four-act.cjs'),side=process.argv[2]||'오른쪽',root=path.join(__dirname,'..'),out=n=>path.join(root,'output',n),FLIP=side==='왼쪽';
const cut=(t,a,b)=>{const i=t.indexOf(a),j=t.indexOf(b,i);if(i<0||j<0)throw Error('자리 없음: '+(i<0?a:b));return t.slice(i,j)},put=(t,a,b)=>{if(t.split(a).length!==2)throw Error('한 번만 있어야 함: '+a.slice(0,50));return t.replace(a,()=>b)};
(async()=>{
// 1. 걷기: 화면 밖 캔버스에 그린다
let W=fs.readFileSync(out(`네아이-랄-${side}45걷기.html`),'utf8');W=W.slice(W.indexOf('<script>')+8,W.indexOf('</script>'));
W=put(W,'const $=id=>document.getElementById(id),','const EL={},$=id=>EL[id]??=(id=="gl"||id=="top")?document.createElement("canvas"):{setAttribute(){},getAttribute(){return "false"},click(){}},');
W=put(W,cut(W,"document.querySelector('main').style.maxWidth",'\n'),'');W=W.slice(0,W.lastIndexOf('Promise.all(Object.keys(IMG)'))+'return Promise.all(Object.keys(IMG).map(load)).then(()=>({draw,FIT,REST,OX,OY,canvas:$("gl"),gait}));';W=W.replace("if(typeof module!=='undefined')",'if(false)');
// 2. 스크래쳐: 자료, 눈, 팔 계산, 그리기
const Q=fs.readFileSync(out(`네아이-랄-스크래쳐-${side}.html`),'utf8'),D=JSON.parse(cut(Q,'const D=',',IMG=').slice(8)),IMG=cut(Q,',IMG=',',BOARD=').slice(5);
const U=3.95,CAT=[735,1745];Object.assign(D,{SCALE:U/D.K,CAT});   // U: 화면에서 1칸의 px(곤지와 같음)
const BASE=cut(Q,'const sat=','document.documentElement'),BODY=cut(Q,'const armAt=','const tailAt=')+cut(Q,'function mesh(kind)','const PX=');const BEND=put(BODY,'(g==="near"?D.bend:.09)*L','(q.cap??.17)*L'),GL=cut(Q,'const sh=(t,c)','function shade');
const nut=path.join(root,'docs/assets/gifts/catnip-peanut.png'),{data,info}=await sharp(nut).ensureAlpha().raw().toBuffer({resolveWithObject:true}),P=[];
for(let y=0;y<info.height;y+=4){let a=-1,b=-1;for(let x=0;x<info.width;x++)if(data[(y*info.width+x)*4+3]>128){if(a<0)a=x;b=x}if(a>=0)P.push([a-info.width/2,y-info.height/2],[b-info.width/2,y-info.height/2])}
const NUT='data:image/webp;base64,'+(await sharp(nut).resize(768).webp({quality:94}).toBuffer()).toString('base64'),css=A.open('곤지','오른쪽45앉기').match(/<style>(.*?)<\/style>/s)[1],title=`랄 땅콩 치고 쫓기 · ${side}`;
const html=`<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title>
<style>${css}main{max-width:min(1100px,calc((100vh - 170px)*1.372))!important}.embed main{padding:0;max-width:none!important}.embed h1,.embed nav{display:none}.embed #stage{border-radius:0}</style>
<main><h1>${title}</h1><div id="stage"><canvas id="view"></canvas></div>
${A.NAV}</main>
<script>
const $=i=>document.getElementById(i);
function walker(){${W}}
const D=${JSON.stringify(D)},IMG=${IMG},NUT=${JSON.stringify(NUT)},HULL=${JSON.stringify(FLIP?P.map(([x,y])=>[-x,y]):P)},FLIP=${FLIP};
const {W,H,K,X0,GY}=D,U=${U},CW=1760,CH=1800,PI2=Math.PI*2;
${BASE}
const key=(t,T)=>{let i=0;while(i<T.length-2&&t>T[i+1][0])i++;const [a,p]=T[i],[b,q]=T[i+1];return p+(q-p)*ss(a,b,t)};
// ── 박자(초) ── 곤지와 같은 순서: 톡, 조금 세게 톡, 쫓아가 두 앞발로 잡기
const DOWN=.38,HIT1=1.3,HIT2=2.2,UP=2.62,GO=2.7,STOP=4.95,CATCH=STOP+.46,PUSH=6.9,BACK=7.4,TOTAL=8.1,CYCLE=.36,low=t=>(t>=DOWN&&t<UP)||(t>=STOP&&t<BACK);
const wink=(t,c)=>ss(c-.18,c-.04,t)*(1-ss(c+.06,c+.22,t)),lid=t=>Math.max(wink(t,DOWN),wink(t,UP),wink(t,STOP),ss(5.9,6.06,t)*(1-ss(6.5,6.68,t)),wink(t,BACK));
const amountAt=t=>Math.min(sat((t-GO)/.28),sat((STOP-t)/.3)),phase=[0],moved=[0];let WK,X=0;   // 디딘 발이 밀어낸 만큼만 나아간다
function table(){const F=WK.FIT,k=2*F.reach/F.duty*D.SCALE*W/F.W;for(let i=1;i<=TOTAL*240;i++){const a=amountAt((i-.5)/240);phase.push(phase[i-1]+(a>0?1/240/CYCLE:0));moved.push(moved[i-1]+(a>0?a*k/240/CYCLE:0))}X=moved.at(-1)}
const read=(T,t)=>{const i=Math.min(T.length-2,Math.floor(t*240));return T[i]+(T[i+1]-T[i])*(t*240-i)};
// 앞발(칸, y는 위): 들어 뒤로 뺐다가 앞으로 톡 친다. 잡을 때는 두 발을 들었다가 가까운 발은 땅콩 앞쪽, 먼 발은 땅콩 위에 내린다
const FX=-7,FH=9,T1=14,T2=24,PAW={near:{x:[[0,0],[.8,0],[1.1,-9],[HIT1,T1],[1.44,T1-3],[1.66,0],[1.72,0],[1.99,-10],[HIT2,T2],[2.32,T2-3],[2.52,0],[STOP,6],[STOP+.14,8],[CATCH,0],[5.7,0],[6.3,-5],[6.75,-5],[PUSH+.16,2],[7.3,0],[TOTAL,0]],
  y:[[0,0],[.8,0],[1.08,13],[HIT1,11],[1.44,12],[1.66,0],[1.72,0],[1.97,16],[HIT2,13],[2.34,11],[2.5,0],[STOP,24],[STOP+.14,26],[CATCH,2],[PUSH,2],[PUSH+.16,6],[7.3,0],[TOTAL,0]]},
 far:{x:[[0,-20],[HIT2,-17],[2.5,-18],[STOP,6],[STOP+.2,8],[CATCH+.08,FX],[5.7,FX],[6.3,FX-5],[6.75,FX-5],[PUSH+.1,FX],[7.3,-6],[TOTAL,-6]],y:[[0,0],[STOP-.01,0],[STOP,22],[STOP+.2,26],[CATCH+.08,FH],[PUSH-.05,FH],[PUSH+.1,FH+6],[7.34,0],[TOTAL,0]]}};
const lunge=t=>key(t,[[0,0],[1.1,-6],[HIT1,4],[1.5,3],[1.72,0],[1.99,-7],[HIT2,11],[2.34,9],[2.56,0],[TOTAL,0]]);   // 칠 때 가슴과 머리를 내민다
const paw=(g,t)=>{const x=key(t,PAW[g].x),y=key(t,PAW[g].y);return {x,y,cap:g==='far'&&t<STOP?.115:.185,up:Math.min(1,y/24),r:-Math.min(.16,y*.007)}};
// 꼬리: 확정 걷기와 같은 휘기. 걷기와 바뀌는 순간에는 원화 자리로 돌아온다
const tailAt=t=>{const E=ss(0,.5,t)*(1-ss(2.3,GO,t))+ss(STOP,STOP+.6,t)*(1-ss(7.5,TOTAL,t)),o=[[...TP[0]]];for(let i=0;i<TP.length-1;i++){const h=TL[i+1],a=D.sway*h*E*Math.sin(t*PI2/1.6-1.3*h),c=Math.cos(a),q=Math.sin(a),x=TP[i+1][0]-TP[i][0],y=TP[i+1][1]-TP[i][1];o.push([o[i][0]+x*c-y*q,o[i][1]+x*q+y*c])}return o};
${BEND}
const gc=document.createElement('canvas');gc.width=CW;gc.height=CH;const gl=gc.getContext('webgl',{premultipliedAlpha:true,antialias:true,preserveDrawingBuffer:true});
${GL}
// ── 땅콩 ── 가볍게 치면 조금 밀려 흔들리고, 세게 치면 데굴데굴 굴러간다. 자리는 어깨(X0)에서 앞으로 잰 px
const SC=.54*155.4578516885812*U/${info.width},REACH=(D.near[2][0]+D.long/K)*U,HIT=REACH+(9+T1)*U,ROLL=(T2-T1)*U,HALF=${Math.max(...P.map(q=>Math.abs(q[0])))}*SC,REST=HIT+HALF,GRAB=REACH+25*U,roll=(t,a,d,p=2)=>1-(1-sat((t-a)/d))**p;
function nut(t){const a=roll(t,HIT1,.62),b=roll(t,HIT2,2.6,1.75),far=X+GRAB-REST-ROLL,held=t>CATCH?(t<PUSH+.16?key(t,PAW.near.x)*U:2*U*(1-ss(PUSH+.16,7.7,t))):0,x=REST+ROLL*a+far*b+held+(REST-GRAB)*roll(t,PUSH+.12,.75);
  const spin=PI2*2*roll(t,HIT2,2.05,1.6),wob=(t0,d,k,n)=>t>t0?k*Math.sin(sat((t-t0)/d)*PI2*n)*(1-sat((t-t0)/d)):0,r=spin+wob(HIT1,.8,.2,1.5)-wob(4.2,.7,.13,1)+wob(CATCH,.4,.07,1)+wob(PUSH+.12,.85,.14,1.5);
  const c=Math.cos(r),s=Math.sin(r);let bottom=-1e9;for(const [px,py] of HULL)bottom=Math.max(bottom,px*s+py*c);
  const hop=(k,h)=>{const u=(t-HIT2-k)/.26;return u>0&&u<1?4*u*(1-u)*h:0},lift=hop(0,46)+hop(.27,22);return {x,y:-bottom*SC-lift,r,lift}}
const VW=2580,VH=1880,FLOOR=1752,GY0=340,cv=$('view');cv.width=VW;cv.height=VH;const pen=cv.getContext('2d');document.documentElement.style.setProperty('--r',VW/VH);let toy;
function shade(x,y,w,h,k){pen.save();pen.translate(x,y);pen.scale(w,h);const g=pen.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'rgba(52,74,38,'+k+')');g.addColorStop(.45,'rgba(52,74,38,'+k*.62+')');g.addColorStop(1,'rgba(52,74,38,0)');pen.fillStyle=g;pen.beginPath();pen.arc(0,0,1,0,7);pen.fill();pen.restore()}
const TUFT=[[.04,1405,1],[.13,1118,.6],[.24,1240,.75],[.33,1436,1.1],[.47,1096,.55],[.55,1385,.95],[.66,1200,.7],[.78,1428,1.05],[.86,1130,.62],[.94,1290,.8]];
function grass(cam){pen.lineCap='round';for(let j=-3;j<5;j++)for(const [u,y0,k] of TUFT){const y=y0+GY0,x=(u+j)*X-cam;if(x<-60||x>VW+60)continue;pen.strokeStyle='#a9cc9c';pen.lineWidth=7*k;for(const [a,h] of [[-.5,30],[0,42],[.5,28]]){pen.beginPath();pen.moveTo(x+a*18*k,y+90);pen.quadraticCurveTo(x+a*22*k,y+90-h*.6*k,x+a*46*k,y+90-h*k);pen.stroke()}}}
const toyDraw=(p,cam)=>{pen.save();pen.translate(p.x-cam,FLOOR+p.y);pen.rotate(p.r);if(FLIP)pen.scale(-1,1);const w=${info.width}*SC,h=${info.height}*SC;pen.drawImage(toy,-w/2,-h/2,w,h);pen.restore()};
const camAt=t=>{const c=-950+X*key(t,[[0,0],[2.1,0],[3.0,.36],[4.0,.78],[5.3,1],[TOTAL,1]]),m=read(moved,Math.max(0,Math.min(TOTAL-.01,t)))-740,k=70,d=c-m;return c-k*Math.log(1+Math.exp(d/k))};
const clear=()=>{gl.viewport(0,0,CW,CH);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT)};
// 잡고 흐뭇해하는 동안(5.9~6.68초)만 웃는 눈(∩). 자세가 바뀔 때의 깜빡임은 서기·걷기와 같은 눈
let SMILE;const smile=t=>t>5.7&&t<6.9,grin=()=>D.eyes.map(e=>{const a=e.line[0],z=e.line.at(-1),w=z[0]-a[0],[x0,y0]=e.box,W=e.w,H=e.h,src=e.low.l,l=new Uint8ClampedArray(src);
  const at=x=>{let i=1;while(i<e.line.length-1&&x>e.line[i][0])i++;const p=e.line[i-1],c=e.line[i];return p[1]+(c[1]-p[1])*sat((x-p[0])/(c[0]-p[0]||1))},arch=x=>{const u=sat((x-a[0])/w);return mix(a[1],z[1],u)-w*.15*Math.sin(Math.PI*u)**.9};
  for(let x=0;x<W;x++){const X=x+x0+.5,g=arch(X),s=at(X)-g,G=g-y0;if(X<=a[0]||X>=z[0])continue;const up=Math.min(52,G-2),dn=Math.min(52,H-2-G);
    for(let y=0;y<H;y++){const d=y+.5-G,k=d<0?1-ss(6,up,-d):1-ss(6,dn,d);if(k<=0)continue;const v=Math.max(0,Math.min(H-1.001,y+s*k)),n=Math.floor(v),f=v-n;for(let c=0;c<4;c++)l[(y*W+x)*4+c]=src[(n*W+x)*4+c]*(1-f)+src[((n+1)*W+x)*4+c]*f}}
  return {...e,out:new Uint8Array(W*H*4),line:e.line.map(q=>[q[0],arch(q[0])]),low:{...e.low,l}}});
const eyesNow=(k,b,t)=>{const keep=D.eyes;if(smile(t))D.eyes=SMILE??=grin();eyes(k,b);D.eyes=keep};
const show=t=>{t=((t%TOTAL)+TOTAL)%TOTAL;const cam=camAt(t),p=nut(t),x0=read(moved,t)-cam,run=t>=GO&&t<STOP,b=lid(t),S=D.SCALE,Q=S*W/WK.FIT.W,at=q=>x0+(q-X0)*S,fy=q=>FLOOR+(q-GY)*S,foot=(q,dx=0,up=0)=>shade(at(q.x)+dx*U+4,fy(q.y)-4,96,20,.55*(1-.65*up)),stamp=()=>pen.drawImage(gc,x0-D.CAT[0],FLOOR-D.CAT[1]);
  pen.setTransform(1,0,0,1,0,0);pen.clearRect(0,0,VW,VH);if(FLIP)pen.setTransform(-1,0,0,1,VW,0);grass(cam);shade(p.x-cam,FLOOR-2,150*(1-p.lift/160),24,.5*(1-p.lift/120));
  if(run){const a=amountAt(t),F=WK.FIT,legs=WK.gait(F,read(phase,t),a);shade(x0-45*U,FLOOR-20,390,50,.24);
    for(const id in legs){const J=legs[id].J[3],R=D.soles.stand[['nearFore','farFore','nearHind','farHind'].indexOf(id)];shade(at(R.x+(J[0]-WK.REST[id][3][0])*Q/S)+4,fy(R.y)-4,96,20,.55*(1-.65*Math.min(1,legs[id].up)))}
    WK.draw({legs,amount:sat(Math.min(t-GO,STOP-t)/.06),tail:t-GO,tailAmount:Math.min(1,a),ear:0,blink:b,ground:0});const c=WK.canvas;pen.drawImage(c,at(0)-WK.OX*Q,fy(0)-WK.OY*Q,c.width*Q,c.height*Q);toyDraw(p,cam);return}
  if(!low(t)){D.soles.stand.forEach(q=>foot(q));shade(x0-45*U,FLOOR-20,390,50,.24);clear();eyes('stand',b);layer('stand',{t,ear:0});stamp();toyDraw(p,cam);return}
  const n=paw('near',t),f=paw('far',t),hold=t>=STOP,br=Math.sin(PI2*(t-6)/1.6)*.5*ss(5.6,5.9,t)*(1-ss(6.7,6.9,t)),back=Math.max(0,-n.x)/20,dip=ss(DOWN,.8,t)*(1-ss(2.36,UP,t))+ss(STOP,CATCH,t)*(1-ss(7,BACK,t)),rise=hold?1-ss(STOP,STOP+.4,t)+ss(BACK-.23,BACK,t):1-ss(DOWN,.78,t)+ss(UP-.23,UP,t),s={t,lift:rise,arms:{near:armMove('near',n),far:armMove('far',f)}};
  s.chest=[lunge(t)-back*2.4-(hold?0:rise*3)+(hold?-3*(1-ss(STOP,CATCH,t)):0),-back*1+(hold?0:rise*5)+(hold?4*(1-ss(STOP,CATCH,t)):0)+br];s.nod=[lunge(t)-back*1.6,-back*.8-dip*1.5+br,-dip*.075-(hold?ss(5.7,6.2,t)*(1-ss(6.7,7,t))*.03:0)];
  shade(x0+D.long/2*S-20*U,FLOOR-20,430,50,.24);D.soles.low.forEach((q,i)=>{const v=[n,f][i]||{x:0,up:0};foot(q,v.x,v.up)});eyesNow('low',b,t);clear();layer('tail',s);stamp();clear();
  if(hold){toyDraw(p,cam);layer('fore',s)}   // 잡을 때는 두 앞발이 모두 땅콩 위
  else{layer('fore',s);stamp();clear();toyDraw(p,cam)}   // 칠 때 먼 앞발은 땅콩 뒤
  layer('near',s);stamp()};
${A.CLOCK}
(async()=>{toy=await image(NUT);for(const k in IMG)await load(k);
  if(false){const c=document.createElement('canvas'),g=c.getContext('2d'),w=26,h=30;c.width=w;c.height=h;const im=await image(IMG.near);g.drawImage(im,1136,1234,w,h,0,0,w,h);const o=g.getImageData(0,0,w,h),q=o.data.slice();   // 턱 밑에 떨어져 보이던 작은 검은 점을 바로 왼쪽 흰 털로 덮는다
    for(let y=0;y<h;y++)for(let x=11;x<w;x++){const X=1136+x,Y=1234+y,k=ss(1145,1148,X)*(1-ss(1154,1157,X))*ss(1237,1240,Y)*(1-ss(1256,1261,Y));for(let c=0;c<3;c++)o.data[(y*w+x)*4+c]=mix(q[(y*w+x)*4+c],q[(y*w+x-10)*4+c],k)}
    gl.bindTexture(gl.TEXTURE_2D,tex.near);gl.texSubImage2D(gl.TEXTURE_2D,0,1136,1234,gl.RGBA,gl.UNSIGNED_BYTE,o)}for(const e of D.eyes){e.out=new Uint8Array(e.w*e.h*4);for(const k of ['stand','low'])for(const [a,z] of [['open','o'],['lid','l']]){const c=document.createElement('canvas');c.width=e.w;c.height=e.h;const g=c.getContext('2d');g.drawImage(await image(e[k][a]),0,0);e[k][z]=g.getImageData(0,0,e.w,e.h).data}}
  WK=await walker();table();window.probe=t=>({X,cat:read(moved,t),nut:nut(t),low:low(t),cam:camAt(t)});window.shot=h=>show(typeof h==='number'?h:+(new URLSearchParams(h).get('t')||0));document.title='ready';if(location.hash.includes('t=')){shot(location.hash.slice(1));return}document.title=${JSON.stringify(title)};requestAnimationFrame(t=>{last=t;frame(t)})})();
</script></html>`;
new Function(html.slice(html.indexOf('<script>')+8,html.lastIndexOf('</script>')));   // 깨진 화면은 저장하지 않는다
const o=process.argv[3]||out(`네아이-랄-땅콩쫓기-${side}.html`);fs.writeFileSync(o,html);console.log(path.basename(o),(html.length/1e6).toFixed(1)+'MB')})().catch(e=>{console.error(e);process.exitCode=1});
