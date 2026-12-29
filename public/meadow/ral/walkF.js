// 네아이-랄-정면걷기.html에서 옮김(scripts/cat-gon-code.cjs). 손으로 고치지 않는다
export default {files:{"8ac7b55e7e":{"url":"8ac7b55e7e.webp","size":[238,392],"box":[-0.025210084033613446,-0.015306122448979591,1.050420168067227,1.030612244897959]},"9a2ddd2d99":{"url":"9a2ddd2d99.webp","size":[220,553],"box":[-0.02727272727272727,-0.0108499095840868,1.0545454545454545,1.0216998191681737]},"6015ea8bf8":{"url":"6015ea8bf8.webp","size":[220,553],"box":[-0.02727272727272727,-0.0108499095840868,0.9590909090909091,1.0253164556962024]},"5c3a01c018":{"url":"5c3a01c018.webp","size":[222,554],"box":[-0.02702702702702703,-0.010830324909747292,1.054054054054054,1.0216606498194947]},"a8c720964e":{"url":"a8c720964e.webp","size":[222,554],"box":[0.06306306306306306,-0.010830324909747292,0.963963963963964,1.0252707581227436]},"2a44c36f40":{"url":"2a44c36f40.webp","size":[566,1070],"box":[-0.01060070671378092,-0.005607476635514018,1.0212014134275618,1.011214953271028]},"1ddbdd6ea8":{"url":"1ddbdd6ea8.webp","size":[566,1070],"box":[-0.01060070671378092,-0.005607476635514018,1.0212014134275618,0.9214953271028037]},"1d5b566acb":{"url":"1d5b566acb.webp","size":[264,648],"box":[-0.022727272727272728,-0.009259259259259259,1.0454545454545454,1.0185185185185186]},"7cbae3ea27":{"url":"7cbae3ea27.webp","size":[264,650],"box":[-0.022727272727272728,-0.009230769230769232,1.0454545454545454,1.0184615384615385]},"8d5a9a9ee0":{"url":"8d5a9a9ee0.webp","size":[133,140],"box":[0,0,1,1],"eye":1},"199370756b":{"url":"199370756b.webp","size":[133,140],"box":[0,0,1,1],"eye":1},"6d89807480":{"url":"6d89807480.webp","size":[134,140],"box":[0,0,1,1],"eye":1},"91e2bb07bf":{"url":"91e2bb07bf.webp","size":[134,140],"box":[0,0,1,1],"eye":1}},scale:1,top:false,mirror:"",run({document,window,location,Image,requestAnimationFrame,bytes}){
// 네 아이 걷기 계산. 화면과 검사가 같은 함수를 쓴다. 좌표는 원화 픽셀(y는 아래로 커짐).
const ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t,dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const IDS=['farHind','farFore','nearHind','nearFore'],kindOf=id=>id.endsWith('Fore')?'fore':'hind';
function restLeg(F,id){const k=kindOf(id),s=id.startsWith('far')?F.farShift[k]:[0,0];return F.J[k].map(p=>[p[0]+s[0],p[1]+s[1]])}
function bend(a,c,l1,l2,side){const dx=c[0]-a[0],dy=c[1]-a[1],d=Math.hypot(dx,dy),k=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-k*k))*side;return [a[0]+dx/d*k-dy/d*h,a[1]+dy/d*k+dx/d*h]}
// u: 발의 앞뒤(-1~1), up: 들린 정도(0~1). 0,0이면 원화 그대로다.
function legAt(F,id,u,up){const R=restLeg(F,id),k=kindOf(id),fore=k==='fore',L=[0,1,2].map(i=>dist(R[i],R[i+1]));
  const paw=[R[3][0]+u*F.reach,R[3][1]-up*F.lift[k]],base=Math.atan2(R[2][1]-R[3][1],R[2][0]-R[3][0]),N=F.w.natural,turn=(fore?-(N?N.fore:.12):-(N?N.hind[0]-N.hind[1]*u:.1))*u+(fore?F.w.flex??-.16:N?N.hock:.12)*up;   // flex: 발을 들 때 손목이 접히는 각도. natural: 다리가 겨드랑이 높이에서 돌고 발목 마디도 다리와 같이 기운다
  const low=[paw[0]+Math.cos(base+turn)*L[2],paw[1]+Math.sin(base+turn)*L[2]],top=[R[0][0]+(fore?(N?-N.pivot*u+N.ahead*up:u*F.slide):0),R[0][1]-(fore?(F.w.rise||0)*up:0)],max=Math.max((L[0]+L[1])*.9995,dist(R[0],R[2]));   // 곧게 선 다리는 원화 길이까지 편다
  if(fore&&N?.elbow){   // 팔꿈치 각도를 먼저 정한다: 디딜 때는 원화 각도, 들 때만 부드럽게 굽었다 편다. 어깨 높이는 그 결과로 정해 팔이 갑자기 펴지지 않는다
    const r=dist(R[0],R[2]),f0=Math.acos(Math.max(-1,Math.min(1,(r*r-L[0]*L[0]-L[1]*L[1])/(2*L[0]*L[1])))),f=f0+N.elbow*Math.max(0,up)**.75,d=Math.sqrt(L[0]*L[0]+L[1]*L[1]+2*L[0]*L[1]*Math.cos(f)),dx=low[0]-top[0];top[1]=low[1]-Math.sqrt(d*d-dx*dx)}
  else if(dist(top,low)>max){const dx=low[0]-top[0];top[1]=low[1]-Math.sqrt(max*max-dx*dx)}   // 다리를 늘이지 않고 어깨뼈가 조금 내려온다
  const c=(R[2][0]-R[0][0])*(R[1][1]-R[0][1])-(R[2][1]-R[0][1])*(R[1][0]-R[0][0]);
  return [top,bend(top,low,L[0],L[1],Math.sign(c)),low,paw]}
function gait(F,phase,amount){const at={nearHind:0,nearFore:.25,farHind:.5,farFore:.75},o={},D=F.duty;
  for(const id of IDS){const p=((phase-at[id])%1+1)%1;let u,up=0;if(p<D)u=1-2*p/D;else{const t=(p-D)/(1-D),v=-2*(1-D)/D,a=t*t,b=a*t;u=-(2*b-3*a+1)+(b-2*a+t)*v+(3*a-2*b)+(b-a)*v;up=Math.sin(Math.PI*t)**2}
    o[id]={u:u*amount,up:up*amount,J:legAt(F,id,u*amount,up*amount)}}return o}
// 꼬리: 밑동은 고정, 끝으로 갈수록 크고 늦게 휜다. 마디 길이는 그대로다.
function tailAt(F,time,amount=1){const P=F.tail,n=P.length-1,L=[0];let s=0;for(let i=0;i<n;i++)L.push(s+=dist(P[i],P[i+1]));const o=[[...P[0]]];
  for(let i=0;i<n;i++){const h=L[i+1]/s,a=F.w.sway*h*amount*Math.sin(time*2*Math.PI/2.6-1.3*h),c=Math.cos(a),q=Math.sin(a),x=P[i+1][0]-P[i][0],y=P[i+1][1]-P[i][1];o.push([o[i][0]+x*c-y*q,o[i][1]+x*q+y*c])}return o}
function earAt(time){const b=(time+3.4)%5.6;return b<.34?Math.sin(Math.PI*b/.34)**2:0}
function blinkAt(time){const b=(time+2.1)%4.3,e=t=>t*t*(3-2*t);return b<.11?e(b/.11):b<.16?1:b<.33?1-e((b-.16)/.17):0}
// 눈: 눈꺼풀이 지나간 자리만 옆 털로 바꾼다. 뜬 눈과 감은 눈을 반투명하게 겹치지 않는다.
function drawEye(E,open,lid,b,out){const [x0,y0,x1,y1]=E.box,w=x1-x0,h=y1-y0,at=(P,x)=>{let i=1;while(i<P.length-1&&x>P[i][0])i++;const a=P[i-1],c=P[i];return a[1]+(c[1]-a[1])*Math.max(0,Math.min(1,(x-a[0])/(c[0]-a[0]||1)))};
  out.set(open);if(b<=0)return out;if(b>=1){out.set(lid);return out}
  // 눈꺼풀이 지나간 자리는 감은 눈 원화의 털을 제자리에 드러낸다. 뜬 눈의 테두리와 눈꼬리는 바깥 윤곽(P만큼 넓힌 눈) 안에서 함께 접힌다. 털은 끌지 않는다
  const L=E.top[0][0],R=E.top.at(-1)[0],PR=E.outer?3:8,PL=8,c0=(L-PL+R+PR)/2,hw=(R-L+PL+PR)/2,V=6,hh=Math.max(...E.bottom.map(v=>v[1]))-Math.min(...E.top.map(v=>v[1])),big=1+2*V/hh,lx=E.line[0][0],rx=E.line.at(-1)[0],q=1-(1-b)**1.35,shut=ss(.94,1,b),n=ss(0,.3,b),thin=1-.72*b,late=ss(.9,1,b),T=E.thick;
  for(let x=x0;x<x1;x++){const xi=(L+R)/2+(x-c0)*(R-L)/2/hw,yc=mix(E.top[0][1],E.top.at(-1)[1],Math.max(0,Math.min(1,(xi-L)/(R-L)))),t=(x-lx)/(rx-lx),wide=t>0&&t<1?Math.sin(Math.PI*t)**.6:0,m=at(E.line,x),top=at(E.top,x),bot=at(E.bottom,x),T2=Math.min(top,yc+(at(E.top,xi)-yc)*big),B2=Math.max(bot,yc+(at(E.bottom,xi)-yc)*big),
      up=Math.min(Math.max(m,top),Math.max(top,mix(top,m,b)-E.dome*wide*(4*b*(1-b))**.75)),lo=Math.max(up,mix(bot,m,q)),U2=up-(top-T2)*thin,D2=lo+(B2-bot)*thin,inn=ss(L-2,L+10,x)*(1-ss(R-10,R+2,x)),F=Math.min(y1-1,B2+24),low=1-ss(.84,1,b),inX=ss(L-1.5+n,L+.5+n,x)*(1-ss(R-.5-n,R+1.5-n,x));
    const px=(S,y,c)=>{const v=Math.max(0,Math.min(h-1.001,y-y0)),j=Math.floor(v),i=(j*w+x-x0)*4+c;return mix(S[i],S[Math.min(i+w*4,S.length-4+c)],v-j)},e=Math.min(5,Math.max(.6,(D2-U2)/4));
    for(let y=y0;y<y1;y++){const i=((y-y0)*w+x-x0)*4,rim=ss(U2-1,U2+e,y)*(1-ss(D2-e,D2+1,y))*(1-late)*ss(.6,3,D2-U2),was=ss(T2-1,T2+5,y)*(1-ss(B2-5,B2+1,y)),near=ss(m-13,m-6,y)*(1-ss(m+9,m+16,y))*(y>m?1-inn:1),k=Math.max(ss(0,.4,b)*(1-near*(1-ss(.84,1,b))),was),hole=inX*ss(-.8,.8,y-up-.6*n)*(1-ss(-.8,.8,y-lo+1.2*n))*(1-shut),
        fy=y<up?T2+(y-U2)*(top-T2)/Math.max(.5,up-U2):y<=lo?top+(y-up)*(bot-top)/Math.max(.5,lo-up):bot+(y-lo)*(B2-bot)/Math.max(.5,D2-lo),sy=y>lo&&y<F?mix(y,m+12+(y-lo)*(F-m-12)/Math.max(1,F-lo),low*Math.max(inn,was)):y,
        ku=(1-ss(T*.55,T,y-up))*(y-up<(lo-up)/2?1:0),kl=(1-ss(T*.35,T*.7,lo-y))*(y-up>=(lo-up)/2?1:0);
      for(let c=0;c<3;c++){const skin=px(lid,sy,c),base=mix(open[i+c],skin,k),eye=mix(mix(open[i+c],px(open,top+y-up,c),ku),px(open,bot+y-lo,c),kl);out[i+c]=Math.round(mix(mix(base,px(open,fy,c),rim),eye,hole))}}}return out}
function check(F){const bad=[],N=800,step=2*F.reach/F.duty/N;let prev,drop=0;for(let i=0;i<=N;i++){const g=gait(F,i/N,1);for(const id of IDS){const R=restLeg(F,id),J=g[id].J;for(let j=0;j<3;j++)if(Math.abs(dist(J[j],J[j+1])-dist(R[j],R[j+1]))>1e-6)bad.push(id+' 마디 '+j);drop=Math.max(drop,J[0][1]-R[0][1]);
      if(prev&&g[id].up===0&&prev[id].up===0&&Math.abs(prev[id].J[3][0]-J[3][0]-step)>1e-6)bad.push(id+' 미끄러짐');if(J[3][1]>R[3][1]+1e-9)bad.push(id+' 바닥 아래')}prev=g}
  let rest=0;const g=gait(F,.3,0);for(const id of IDS)g[id].J.forEach((p,i)=>rest=Math.max(rest,dist(p,restLeg(F,id)[i])));return {bad:[...new Set(bad)],drop:+drop.toFixed(1),rest:+rest.toFixed(3)}}
if(typeof module!=='undefined')module.exports={ss,restLeg,legAt,gait,tailAt,earAt,blinkAt,drawEye,check,IDS};

const FIT={"W":1024,"H":1536,"name":"랄","view":"정면","d":4.44,"sole":1519,"top":880,"tail":[[507,400],[507,260],[505,200],[510,150],[522,110],[545,80],[580,60],[620,57],[650,65]],"ears":[{"a":[296,330],"b":[446,243],"h":148,"turn":-1},{"a":[578,250],"b":[735,330],"h":148,"turn":1}],"spread":1,"duty":0.62,"w":{"sway":0.13}},LAY=[{"k":"tail","box":[436,10,674,402],"a":"8ac7b55e7e","r":null},{"k":"nearHind","box":[243,878,463,1431],"leg":{"id":"nearHind","kind":"hind","side":-1,"seam":0,"solid":1112,"lend":1200,"copy":[-51,-97],"crease":372,"shade":[0.97,0.965,0.96],"from":1356,"root":1000,"wrist":1325},"a":"9a2ddd2d99","r":"6015ea8bf8"},{"k":"farHind","box":[560,878,782,1432],"leg":{"id":"farHind","kind":"hind","side":1,"seam":1,"solid":1112,"lend":1200,"copy":[50,-97],"crease":650,"shade":[0.97,0.965,0.96],"from":1356,"root":1000,"wrist":1325},"a":"5c3a01c018","r":"a8c720964e"},{"k":"body","box":[229,132,795,1202],"a":"2a44c36f40","r":"1ddbdd6ea8"},{"k":"nearFore","box":[252,878,516,1526],"leg":{"id":"nearFore","kind":"fore","side":-1,"outer":0,"inner":0,"root":945,"wrist":1415},"a":"1d5b566acb","r":null},{"k":"farFore","box":[509,878,773,1528],"leg":{"id":"farFore","kind":"fore","side":1,"outer":1,"inner":1,"root":945,"wrist":1415},"a":"7cbae3ea27","r":null}],EYES=[{"box":[374,344,507,484],"patch":[0,800],"ring":9,"rim":0.8,"tint":[94,72,61,1],"top":[[404,424],[405,412],[408,402],[413,394],[421,387],[430,383],[440,382],[450,383.5],[460,388],[468,395],[475,405],[479,416],[481.5,428],[483,440],[483.1,446]],"bottom":[[404,424],[406,432],[410,440],[416,447],[425,453],[435,456.5],[445,457.5],[455,456.5],[465,452.5],[473,448],[483.1,446]],"line":[[401,432.11],[405,437.27],[410,441.33],[417,444.45],[425,446.91],[434,448.62],[444,449.13],[454,448.35],[464,446.92],[473,445.98],[484,446.08]],"open":"8d5a9a9ee0","lid":"199370756b","outer":0,"thick":7,"dome":29.82},{"box":[546,344,680,484],"patch":[-28,800],"ring":9,"rim":0.8,"tint":[226,150,90,0.9],"top":[[570,446],[571,438],[573,425],[577,411],[582,401],[589,392],[598,385.5],[608,382],[618,382.5],[628,386],[637,393],[644,403],[648,413],[649.5,424]],"bottom":[[570,446],[580,449],[590,453.5],[600,456.5],[611,457.5],[622,456],[632,451.5],[641,444],[647,434],[649.5,424]],"line":[[569,449.56],[580,448.52],[590,449.59],[600,450.9],[611,450.91],[621,449.56],[631,446.77],[640,442.82],[647,438.61],[652,434.65]],"open":"6d89807480","lid":"91e2bb07bf","outer":1,"thick":7,"dome":29.82}];
const $=id=>document.getElementById(id),{W,H,d:D,duty}=FIT,OX=120,OY=70,CW=W+240,CH=H+150,TP=FIT.tail,BACK=FIT.view==='뒤';
const segD=(P,x,y)=>{let b=[1e9];for(let i=0;i<P.length-1;i++){const a=P[i],c=P[i+1],l=(c[0]-a[0])**2+(c[1]-a[1])**2,t=Math.max(0,Math.min(1,((x-a[0])*(c[0]-a[0])+(y-a[1])*(c[1]-a[1]))/l)),px=a[0]+t*(c[0]-a[0]),py=a[1]+t*(c[1]-a[1]),d=Math.hypot(x-px,y-py);if(d<b[0])b=[d,i,t,x-px,y-py]}return b};
// 다리 길이에 고르게 나눠 접는다: 양 끝 18%만 부드럽게 이어 한곳에 주름이 몰리지 않는다
const fold=t=>{t=Math.max(0,Math.min(1,t));const e=.18,v=1/(1-e);return t<e?v*t*t/(2*e):t>1-e?1-v*(1-t)*(1-t)/(2*e):v*(t-e/2)};
const AT={nearHind:0,nearFore:.25,farHind:.5,farFore:.75};
// 발: 디딜 때는 땅과 같은 속도로 멀어지고(정면) 들 때 앞으로 온다. y는 원근으로 줄어든 거리다
function foot(g,phase){const p=((phase-AT[g.id])%1+1)%1;let u,up=0;if(p<duty)u=1-2*p/duty;else{const t=(p-duty)/(1-duty),v=-2*(1-duty)/duty,a=t*t,b=a*t;u=-(2*b-3*a+1)+(b-2*a+t)*v+(3*a-2*b)+(b-a)*v;up=Math.sin(Math.PI*t)**2}
  const front=g.kind==='fore';return {u,up,dy:(BACK?-u*7.5:u*7.5)*D-7.5*D-up*(front?(BACK?7:13):(BACK?12:11))*D,dx:g.side*up*(front?1.4:.5)*D*FIT.spread}}
const M=LAY.map(l=>{const G=12,[x0,y0,x1,y1]=l.box,gx=Math.floor(x0/G),gy=Math.floor(y0/G),nx=Math.ceil(x1/G)-gx,ny=Math.ceil(y1/G)-gy,v=[],ix=[];
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const x=Math.max(x0,Math.min(x1,(gx+i)*G)),y=Math.max(y0,Math.min(y1,(gy+j)*G)),o={x,y};
    if(l.leg){o.w=fold((y-l.leg.root)/(l.leg.wrist-l.leg.root));o.wx=ss(l.leg.root,l.leg.wrist,y);if(l.leg.tuck)o.tuck=l.leg.tuck[0]*ss(l.leg.tuck[1],l.leg.tuck[2],y)}
    if(l.k==='tail')o.tail=segD(TP,x,y);
    if(l.k==='body')(FIT.ears||[]).forEach((e,n)=>{const [ax,ay]=e.a,[bx,by]=e.b,L=Math.hypot(bx-ax,by-ay),h=((x-ax)*(by-ay)-(y-ay)*(bx-ax))/L,t=((x-ax)*(bx-ax)+(y-ay)*(by-ay))/L/L;if(h>0&&t>-.5&&t<1.5)o.ear=[n,Math.min(1.1,h/e.h)]});
    o.hip=ss(FIT.top-430,FIT.top-60,y)*(1-ss(FIT.top+20,FIT.sole-150,y));v.push(o)}
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+1,c=a+nx+1,d=c+1;ix.push(a,b,c,b,d,c)}
  return {l,v,ix:new Uint16Array(ix),pos:new Float32Array(v.length*2),uv:new Float32Array(v.flatMap(o=>[(o.x-x0)/(x1-x0),(o.y-y0)/(y1-y0)]))}});
const ang=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0]),wrap=d=>Math.atan2(Math.sin(d),Math.cos(d));
function pose(m,s){const g=m.l.leg,f=g&&foot(g,s.phase),A=s.amount,hip=Math.sin(2*Math.PI*(s.phase-.06))*.7*D*A;let T,node;
  if(m.l.k==='tail'){T=tailAt(FIT,s.tail,s.tailAmount??1);const a=[];for(let i=0;i<T.length-1;i++)a.push(wrap(ang(T[i],T[i+1])-ang(TP[i],TP[i+1])));node=[0,...a.slice(1).map((v,i)=>(v+a[i])/2),a.at(-1)]}
  m.v.forEach((o,n)=>{let x=o.x,y=o.y;
    if(g){x+=(f.dx*o.wx+0)*A+(o.tuck||0)*(1-Math.min(1,A*1.6));y+=f.dy*o.w*A}
    if(o.tail){const [,i,t,dx,dy]=o.tail,a=mix(node[i],node[i+1],t),c=Math.cos(a),q=Math.sin(a);x=mix(T[i][0],T[i+1][0],t)+dx*c-dy*q+(BACK?hip:hip*.6);y=mix(T[i][1],T[i+1][1],t)+dx*q+dy*c}
    if(o.ear&&s.ear&&(s.earSide??0)===o.ear[0]){const e=FIT.ears[o.ear[0]],h=o.ear[1],a=e.turn*.13*s.ear*h*h,cx=(e.a[0]+e.b[0])/2,cy=(e.a[1]+e.b[1])/2,u=x-cx,v=y-cy;x=cx+u*Math.cos(a)-v*Math.sin(a);y=cy+u*Math.sin(a)+v*Math.cos(a)}
    m.pos[n*2]=x+o.hip*hip;m.pos[n*2+1]=y})}
$('gl').width=CW;$('gl').height=CH;document.querySelector('main').style.maxWidth=`max(300px,min(900px,calc((100vh - 170px)*${(CW/CH).toFixed(4)})))`;
const gl=$('gl').getContext('webgl',{premultipliedAlpha:true,antialias:true,preserveDrawingBuffer:true});
const sh=(t,c)=>{const s=gl.createShader(t);gl.shaderSource(s,c);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s},pr=gl.createProgram();
gl.attachShader(pr,sh(gl.VERTEX_SHADER,`attribute vec2 p,q;varying vec2 v;void main(){v=q;vec2 c=(p+vec2(${OX}.,${OY}.))/vec2(${CW}.,${CH}.)*2.-1.;gl_Position=vec4(c.x,-c.y,0,1);}`));
gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,`precision highp float;varying vec2 v;uniform sampler2D a,c;uniform float m;void main(){gl_FragColor=mix(texture2D(a,v),texture2D(c,v),m);}`));
gl.linkProgram(pr);gl.useProgram(pr);const U=n=>gl.getUniformLocation(pr,n),P=gl.getAttribLocation(pr,'p'),Q=gl.getAttribLocation(pr,'q');gl.enableVertexAttribArray(P);gl.enableVertexAttribArray(Q);gl.uniform1i(U('a'),0);gl.uniform1i(U('c'),1);const UM=U('m');
gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
for(const m of M){m.vb=gl.createBuffer();m.ub=gl.createBuffer();m.ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,m.ub);gl.bufferData(gl.ARRAY_BUFFER,m.uv,gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,m.ix,gl.STATIC_DRAW)}
const img=u=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src=u}),tex=i=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i);for(const [a,b] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,b);return t};
const px=(i,w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.drawImage(i.raw,0,0);return g.getImageData(0,0,w,h).data};
let shut=0;const BODY=M.find(m=>m.l.k==='body');
function draw(s){gl.viewport(0,0,CW,CH);gl.clear(gl.COLOR_BUFFER_BIT);gl.activeTexture(gl.TEXTURE0);
  if(s.blink!==shut){shut=s.blink;for(const e of EYES){drawEye(e,e.o,e.c,shut,e.out);for(const t of [BODY.t,BODY.t0])if(t){gl.bindTexture(gl.TEXTURE_2D,t);gl.texSubImage2D(gl.TEXTURE_2D,0,e.box[0]-BODY.l.box[0],e.box[1]-BODY.l.box[1],e.w,e.h,gl.RGBA,gl.UNSIGNED_BYTE,e.out)}}}
  for(const m of M){pose(m,s);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,m.t0||m.t);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,m.t);gl.uniform1f(UM,m.t0?1-Math.min(1,s.amount*2.5):0);
    gl.bindBuffer(gl.ARRAY_BUFFER,m.ub);gl.vertexAttribPointer(Q,2,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,m.vb);gl.bufferData(gl.ARRAY_BUFFER,m.pos,gl.DYNAMIC_DRAW);gl.vertexAttribPointer(P,2,gl.FLOAT,false,0,0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.ib);gl.drawElements(gl.TRIANGLES,m.ix.length,gl.UNSIGNED_SHORT,0)}}
let time=0,phase=0,amount=0,run=false,last=0,once={},side=0;
function frame(t){const d=Math.max(0,Math.min(.05,(t-last)/1000))*($('slow').getAttribute('aria-pressed')==='true'?.35:1);last=t;time+=d;amount=Math.max(0,Math.min(1,amount+(run?d:-d)/.45));if(amount>0)phase+=d/1.15*amount;
  const tap=once.ear!=null&&time-once.ear<.34,auto=earAt(time);draw({phase,amount,tail:time,ear:tap?Math.sin(Math.PI*(time-once.ear)/.34)**2:auto,earSide:tap?side:Math.floor((time+3.4)/5.6)%2,blink:Math.max(blinkAt(time),once.blink!=null&&time-once.blink<.4?blinkAt(time-once.blink+2.2):0)});requestAnimationFrame(frame)}
const press=(id,f)=>$(id).onclick=()=>{const on=$(id).getAttribute('aria-pressed')!=='true';$(id).setAttribute('aria-pressed',on);f(on)};
press('play',v=>{run=v;$('play').textContent=v?'멈추기':'걷기'});press('slow',()=>{});$('blink').onclick=()=>once.blink=time;$('ear').onclick=()=>{once.ear=time;side^=1};if(!EYES.length)$('blink').remove();
(async()=>{for(const m of M){m.t=tex(await img(m.l.a));if(m.l.r)m.t0=tex(await img(m.l.r))}
  for(const e of EYES){e.w=e.box[2]-e.box[0];e.h=e.box[3]-e.box[1];e.o=px(await img(e.open),e.w,e.h);e.c=px(await img(e.lid),e.w,e.h);e.out=new Uint8Array(e.w*e.h*4)}
  window.shot=h=>{h=new URLSearchParams(h);draw({phase:+(h.get('p')||0),amount:+(h.get('a')??1),tail:+(h.get('t')||0),tailAmount:+(h.get('ta')??1),ear:+(h.get('ear')||0),earSide:+(h.get('es')||0),blink:+(h.get('blink')||0)})};document.title='ready';
  if(location.hash.includes('p='))shot(location.hash.slice(1));else{$('play').click();requestAnimationFrame(t=>{last=t;frame(t)})}})();

}};
