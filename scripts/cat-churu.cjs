// 새 아이 츄르 먹기(18번): node scripts/cat-churu.cjs 이름 → output/새아이-이름-츄르-오른쪽.html, 츄르-왼쪽.html
// 완성된 식빵 화면의 그림을 그대로 쓰고 입 앞에 봉지와 혀만 겹친다. 새 그림을 생성하지 않는다(docs/04_prd.md#action-18).
// 혀 모양·핥는 박자·봉지 크기와 기울기는 가나 님이 확정한 곤지 18번(곤지-28자세/츄르-식빵)에서 가져왔다. 윗입술 선만 아이마다 식빵 원화에서 잰다.
const fs=require('fs'),path=require('path'),sharp=require('sharp'),O=path.join(__dirname,'../output'),name=process.argv[2];
const W=1536,H=1024,U=4,TW=144,TH=120,TX=60,TY=40,SHIFT=130;   // U: 혀 단위 1 = 4px(머리 406px), SHIFT: 봉지가 들어가도록 화면을 오른쪽으로 옮긴 폭
const clamp=x=>Math.max(0,Math.min(1,x)),soft=(a,b,x)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u)},mix=(a,b,t)=>a+(b-a)*t;
const webp=async(d,w,h)=>'data:image/webp;base64,'+(await sharp(d,{raw:{width:w,height:h,channels:4}}).webp({lossless:true}).toBuffer()).toString('base64');
// 입술 선: 가로로 이어진 가장 어두운 줄. 두 볼이 만나는 가장 높은 점이 입의 가운데다
async function mouth(src){
  const d=await sharp(path.join(O,`새아이-${src}-식빵몸.png`)).ensureAlpha().raw().toBuffer(),l=(x,y)=>{const i=(y*W+x)*4;return (d[i]*3+d[i+1]*6+d[i+2])/10},dark=(x,y)=>Math.min(l(x,y-5),l(x,y+5))-l(x,y);
  const ys=[];for(let x=1195;x<=1272;x++){let b=[-9,0];for(let y=466;y<508;y++){const v=(dark(x-1,y)+dark(x,y)+dark(x+1,y))/3-(ys.length?Math.abs(y-ys.at(-1))*2:0);if(v>b[0])b=[v,y]}ys.push(b[1])}
  const s=ys.map((_,i)=>{let t=0,n=0;for(let k=-2;k<=2;k++)if(ys[i+k]!=null){t+=ys[i+k];n++}return t/n});let m=25;for(let i=25;i<=62;i++)if(ys[i]<ys[m])m=i;
  const mx=1195+m,my=ys[m];return {mx,my,lip:X=>{const i=Math.max(0,Math.min(s.length-1,X*U+mx-1195)),k=Math.min(s.length-2,Math.floor(i));return (mix(s[k],s[k+1],i-k)-my)/U}};
}
// 곤지 18번의 혀. f 0은 입을 다문 원화 그대로, 24는 간식에 닿은 순간
const pose=f=>{const u=f/24;if(u<=1)return [u,0];const q=2-u;return [q,Math.sin(Math.PI*(1-q)**.7)]};
function tongue(f,lip){
  const buf=Buffer.alloc(TW*TH*4);if(!f)return buf;
  const [q,curl]=pose(f),endX=1.35,endY=11.3,half=5.625,height=q*(endY-curl*.48),grow=soft(0,.29,q),wet=soft(0,.79,q),opening=soft(0,.15,q),lipW=(half+.95)*Math.sqrt(opening);
  const at=(x,y)=>{
    if(y<-.45||y>height+.08&&y>5||Math.abs(x)>half+endX+2)return null;
    const t=clamp(y/Math.max(.06,height)),c=endX*q*t*(.83+.17*t)-curl*(.59+.86*t)*grow-.25*Math.sin(Math.PI*t),u=x-c,r=clamp((t-.51)/.49),wide=half*(.75+.25*grow)*(.951+.05*Math.sin(4.5*t)-.073*t)*Math.sqrt(Math.max(0,1-r*r));
    const depth=y-lip(x),face=soft(-.1,.34,depth)*opening,fade=soft(0,.32,1-Math.abs(x)/lipW),slit=fade*soft((1.67+.31*wet)*(.55+.45*fade),.24,depth)*(1-.61*(Math.abs(x)/lipW)**2);
    const g=soft(-.115,.105,wide-Math.abs(u))*soft(height+.07,height-.115,y)*soft(.015,.16,q),dark=Math.max(0,slit)*(1-g),a=face*(dark+g);if(a<.001)return null;
    const side=clamp(Math.abs(u)/Math.max(.1,wide)),shade=soft(0,2.82,depth)*(.39+.61*soft(0,3.5,y)),crease=11*Math.exp(-((u+.1)**2)/.145)*soft(.2,.28,t)*soft(.85,.53,t),edge=side**3;
    const tone=-28*edge-19*soft(.65,1,t)-crease+10.5*Math.exp(-((u+1.75)**2)/1.4-((t-.53)**2)/.043)+3.15*Math.sin(16.72*u+4.84*y)*Math.sin(11.5*y-3.03*u),k=g/(dark+g);
    return [mix(86+15*edge,mix(103,227+tone-5*t,shade),k),mix(52+16*edge,mix(60,170+tone-12*t,shade),k),mix(51+14*edge,mix(60,171+tone-10*t,shade),k),a]};
  for(let j=0;j<TH;j++)for(let i=0;i<TW;i++){let a=0,c=[0,0,0];for(let v=0;v<3;v++)for(let u=0;u<3;u++){const z=at((i+(u+.5)/3-TX)/U,(j+(v+.5)/3-TY)/U);if(z){a+=z[3];for(let n=0;n<3;n++)c[n]+=z[n]*z[3]}}
    const A=Math.round(a*255/9);if(A){const k=(j*TW+i)*4;for(let n=0;n<3;n++)buf[k+n]=Math.max(0,Math.min(255,Math.round(c[n]/a)));buf[k+3]=A}}
  return buf;
}
// 봉지는 확정 원본을 돌리고 줄이기만 한다. 왼쪽 화면은 통째로 뒤집혀 보이므로 봉지만 미리 뒤집어 글자가 바로 보이게 한다
async function pack(left){
  const t=await sharp(path.join(__dirname,'../docs/assets/gifts/churu.png')).ensureAlpha().rotate(left?146.4:51.6,{background:'#0000'}).png().toBuffer(),m=await sharp(t).metadata(),k=457/1990;
  let im=sharp(t).resize(Math.round(m.width*k),Math.round(m.height*k),{kernel:'lanczos3'});if(left)im=sharp(await im.png().toBuffer()).flop();
  const {data:d,info}=await im.raw().toBuffer({resolveWithObject:true});let a=[1e9,1e9,0,0];for(let y=0;y<info.height;y++)for(let x=0;x<info.width;x++)if(d[(y*info.width+x)*4+3]>40){a=[Math.min(a[0],x),Math.min(a[1],y),Math.max(a[2],x),Math.max(a[3],y)]}
  const w=a[2]-a[0]+5,h=a[3]-a[1]+5,o=await sharp(d,{raw:info}).extract({left:a[0]-2,top:a[1]-2,width:w,height:h}).raw().toBuffer();return {d:o,w,h};
}
async function build(side){
  const left=side==='왼쪽',src=left&&fs.existsSync(path.join(O,`새아이-${name}왼-식빵몸.png`))?name+'왼':name,{mx,my,lip}=await mouth(src),p=await pack(left),bad=[],T=[];for(let f=0;f<48;f++)T.push(tongue(f,lip));
  // 간식(주황)인지 포장인지: 봉지 입구 쪽 위 모서리에서만 찾는다
  const food=(x,y)=>{const i=(y*p.w+x)*4,[r,g,b,a]=p.d.subarray(i,i+4);return a>127&&x+y<95&&r>b+18&&g>r*.42};
  const hit=(f,X,Y)=>{let touch=0,wrap=0;for(let j=0;j<TH;j++)for(let i=0;i<TW;i++){if(T[f][(j*TW+i)*4+3]<128)continue;const x=mx-TX+i-X,y=my-TY+j-Y;if(x<0||y<0||x>=p.w||y>=p.h||p.d[(y*p.w+x)*4+3]<128)continue;food(x,y)?touch++:wrap++}return [touch,wrap]};
  // 곤지와 같은 자리에서 시작해, 혀끝이 간식에만 닿는 가장 가까운 자리를 찾는다
  let best=null;for(let dy=-14;dy<=14;dy++)for(let dx=-14;dx<=14;dx++){const X=mx+1+dx,Y=my+20+dy,[t,w]=hit(24,X,Y);if(w||t<70||t>190)continue;const c=Math.hypot(dx,dy);if(!best||c<best.c)best={c,X,Y,t}}
  if(!best){bad.push('혀가 간식에만 닿는 자리가 없음');best={X:mx+1,Y:my+20}}
  let wrap=0;for(let f=1;f<48;f++)wrap+=hit(f,best.X,best.Y)[1];if(wrap)bad.push('혀가 포장에 닿음 '+wrap);if(best.X+p.w>W+SHIFT-6||best.Y+p.h>H-6)bad.push('봉지가 화면 밖');
  const strip=Buffer.alloc(TW*8*TH*6*4);T.forEach((t,f)=>{for(let j=0;j<TH;j++)t.copy(strip,((Math.floor(f/8)*TH+j)*TW*8+f%8*TW)*4,j*TW*4,(j+1)*TW*4)});
  let page=fs.readFileSync(path.join(O,`새아이-${name}-식빵-${side}.html`),'utf8');const rep=(a,b)=>{if(page.split(a).length!==2)throw Error('식빵 화면이 바뀜: '+a.slice(0,50));page=page.replace(a,()=>b)};
  rep('OX=0,OY=0,',`OX=-${SHIFT},OY=0,`);rep(page.match(/<nav>.*?<\/nav>/s)[0],'<nav><button id="play">잠깐 멈추기</button><button id="slow" aria-pressed="false">천천히 보기</button><button id="touch">한 입 보기</button><button id="reset">처음부터</button></nav>');
  const a=page.indexOf('let time=0,last=0,hold=0'),z=page.indexOf('</script></html>');if(a<0||z<0)throw Error('식빵 화면이 바뀜');
  page=page.slice(0,a)+`// 0~6초 열 번 핥기, 6초부터 천천히 눈인사, 8.4초에 처음으로. 핥는 동안은 혀만 움직인다
const SNACK=${JSON.stringify({pack:await webp(p.d,p.w,p.h),tongue:await webp(strip,TW*8,TH*6),at:[best.X,best.Y],lip:[mx-TX,my-TY]})},LICKS=[[.23,.34],[.68,.36],[1.5,.33],[1.93,.34],[2.38,.36],[3.28,.36],[3.76,.34],[4.5,.33],[4.93,.35],[5.39,.36]],TOTAL=8.4;
const lickAt=s=>{for(const [a,n] of LICKS){const t=(s-a)/n;if(t<0||t>=1)continue;return t<.43?Math.round(24*ss(0,1,t/.43)):t<.54?24:Math.round(24*(1+ss(0,1,(t-.54)/.46)))%48}return 0};
const winkAt=s=>{const t=s-6;return t<=0?0:t<.372?ss(0,.372,t):t<.757?1:1-ss(.757,1.213,t)};
const pic={},pen=$('top').getContext('2d');let time=0,last=0,run=true,rate=1,shown=-1;
function show(s){const f=lickAt(s);draw({ear:0,blink:winkAt(s)});if(f===shown)return;shown=f;pen.clearRect(0,0,CW,CH);pen.drawImage(pic.pack,SNACK.at[0]+OX,SNACK.at[1]+OY);if(f)pen.drawImage(pic.tongue,f%8*${TW},Math.floor(f/8)*${TH},${TW},${TH},SNACK.lip[0]+OX,SNACK.lip[1]+OY,${TW},${TH})}
const setRun=v=>{run=v;$('play').textContent=v?'잠깐 멈추기':'이어 보기'};
function frame(t){if(run)time=(time+Math.max(0,Math.min(.05,(t-last)/1000))*rate)%TOTAL;last=t;show(time);requestAnimationFrame(frame)}
$('play').onclick=()=>setRun(!run);$('slow').onclick=()=>{rate=rate===1?.5:1;$('slow').setAttribute('aria-pressed',rate===.5);setRun(true)};$('touch').onclick=()=>{setRun(false);time=.4};$('reset').onclick=()=>{time=0;setRun(true)};
const pics=['pack','tongue'].map(k=>new Promise((ok,no)=>{const i=pic[k]=new Image;i.onload=ok;i.onerror=no;i.src=SNACK[k]}));
Promise.all([...Object.keys(IMG).map(load),...pics]).then(()=>{const h=new URLSearchParams(location.hash.slice(1));if(h.has('still')){show(+(h.get('t')||0));document.title='ready'}else requestAnimationFrame(t=>{last=t;frame(t)})});
`+page.slice(z);
  page=page.replace(/(<title>|<h1>)([^<]*?)식빵/g,'$1$2츄르 먹기');
  fs.writeFileSync(path.join(O,`새아이-${name}-츄르-${side}.html`),page);return {side,bad,입:[mx,my],봉지:[best.X,best.Y,p.w,p.h],옮김:+(best.c??0).toFixed(1),닿음:best.t,포장:wrap};
}
(async()=>{for(const r of await Promise.all(['오른쪽','왼쪽'].map(build))){console.log(name,JSON.stringify(r));if(r.bad.length)process.exitCode=1}})().catch(e=>{console.error(e.message);process.exitCode=1});
