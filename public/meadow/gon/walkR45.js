// 네아이-곤지-오른쪽45걷기.html에서 옮김(scripts/cat-gon-code.cjs). 손으로 고치지 않는다
export default {files:{"2477450b57":{"url":"2477450b57.webp","size":[1216,1568],"box":[0.25493421052631576,0.5688775510204082,0.6282894736842105,0.38839285714285715]},"2476d5a484":{"url":"2476d5a484.webp","size":[1216,1568],"box":[0.21628289473684212,0.5688775510204082,0.7154605263157895,0.3903061224489796]},"5a9741ecd2":{"url":"5a9741ecd2.webp","size":[1216,1568],"box":[0.23273026315789475,0.6581632653061225,0.31661184210526316,0.10778061224489796]},"93406ba0c5":{"url":"93406ba0c5.webp","size":[1216,1568],"box":[0.26151315789473684,0.6581632653061225,0.2878289473684211,0.10778061224489796]},"82e5572a37":{"url":"82e5572a37.webp","size":[1216,1568],"box":[0.04358552631578947,0.021683673469387755,0.9202302631578947,0.9304846938775511]},"a1c935b01e":{"url":"a1c935b01e.webp","size":[1216,1568],"box":[0.04358552631578947,0.021683673469387755,0.9202302631578947,0.9477040816326531]},"2fef8b94ae":{"url":"2fef8b94ae.webp","size":[1216,1568],"box":[0.4185855263157895,0.610969387755102,0.21463815789473684,0.1485969387755102]},"70ea1d1cb8":{"url":"70ea1d1cb8.webp","size":[1216,1568],"box":[0.4555921052631579,0.4815051020408163,0.32319078947368424,0.48278061224489793]},"c5980418cb":{"url":"c5980418cb.webp","size":[1216,1568],"box":[0.4555921052631579,0.4815051020408163,0.32319078947368424,0.48788265306122447]},"ad74e2c4b9":{"url":"ad74e2c4b9.webp","size":[132,112],"box":[0,0,1,1],"eye":1},"bdec8c7831":{"url":"bdec8c7831.webp","size":[132,112],"box":[0,0,1,1],"eye":1},"af8ef7dbcd":{"url":"af8ef7dbcd.webp","size":[90,106],"box":[0,0,1,1],"eye":1},"c432d07bbe":{"url":"c432d07bbe.webp","size":[90,106],"box":[0,0,1,1],"eye":1}},scale:0.7,top:false,mirror:"",run({document,window,location,Image,requestAnimationFrame,bytes}){
// 네 아이 걷기 계산. 화면과 검사가 같은 함수를 쓴다. 좌표는 원화 픽셀(y는 아래로 커짐).
const ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t,dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const IDS=['farHind','farFore','nearHind','nearFore'],kindOf=id=>id.endsWith('Fore')?'fore':'hind';
function restLeg(F,id){const k=kindOf(id),s=id.startsWith('far')?F.farShift[k]:[0,0];return F.J[k].map(p=>[p[0]+s[0],p[1]+s[1]])}
function bend(a,c,l1,l2,side){const dx=c[0]-a[0],dy=c[1]-a[1],d=Math.hypot(dx,dy),k=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-k*k))*side;return [a[0]+dx/d*k-dy/d*h,a[1]+dy/d*k+dx/d*h]}
// u: 발의 앞뒤(-1~1), up: 들린 정도(0~1). 0,0이면 원화 그대로다.
function legAt(F,id,u,up){const R=restLeg(F,id),k=kindOf(id),fore=k==='fore',L=[0,1,2].map(i=>dist(R[i],R[i+1]));
  const paw=[R[3][0]+u*F.reach,R[3][1]-up*F.lift[k]],base=Math.atan2(R[2][1]-R[3][1],R[2][0]-R[3][0]),turn=(fore?-.12:-.1)*u+(fore?F.w.flex??-.16:.12)*up;   // flex: 발을 들 때 손목이 접히는 각도
  const low=[paw[0]+Math.cos(base+turn)*L[2],paw[1]+Math.sin(base+turn)*L[2]],top=[R[0][0]+(fore?u*F.slide:0),R[0][1]-(fore?(F.w.rise||0)*up:0)],max=Math.max((L[0]+L[1])*.9995,dist(R[0],R[2]));   // 곧게 선 다리는 원화 길이까지 편다
  if(dist(top,low)>max){const dx=low[0]-top[0];top[1]=low[1]-Math.sqrt(max*max-dx*dx)}   // 다리를 늘이지 않고 어깨뼈가 조금 내려온다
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
function drawEye(E,open,lid,b,out){const [x0,y0,x1,y1]=E.box,w=x1-x0,at=(P,x)=>{let i=1;while(i<P.length-1&&x>P[i][0])i++;const a=P[i-1],c=P[i];return a[1]+(c[1]-a[1])*Math.max(0,Math.min(1,(x-a[0])/(c[0]-a[0]||1)))};
  out.set(open);if(b<=0)return out;const lx=E.line[0][0],rx=E.line.at(-1)[0],L=E.top[0][0],R=E.bottom.at(-1)[0];
  for(let x=x0;x<x1;x++){const t=(x-lx)/(rx-lx),m=at(E.line,x),up=mix(at(E.top,x),m,b),lo=mix(at(E.bottom,x),m,b*b),wide=t>0&&t<1?Math.sin(Math.PI*t)**.6:0,rim=mix(4.2,2.3,b)*wide*E.rim;
    const inX=ss(L-1,L+2,x)*(1-ss(R-2,R+1,x)),S=(P,f,u=1)=>Math.hypot(1,(mix(at(P,x+2),at(E.line,x+2),u)-mix(at(P,x-2),at(E.line,x-2),u))/4),su=S(E.top,0,b),sl=S(E.bottom,0,b*b),edge=mix(ss(L-1,L+4,x)*(1-ss(R-6,R+1,x)),1,ss(.75,1,b));
    for(let y=y0;y<y1;y++){const i=((y-y0)*w+x-x0)*4,hole=inX*ss(-.8,.8,(y-up)/su)*(1-ss(-.8,.8,(y-lo)/sl))*(b>.985?0:1);   // 아직 보이는 눈
      const start=ss(0,.12,b),ink=.92*wide**.5*(1-ss(rim*.45,rim+1.2,Math.abs((y-up)/su+rim*.35)))*edge*ss(0,.12,b);
      for(let c=0;c<3;c++){const fur=mix(open[i+c],lid[i+c],start);out[i+c]=Math.round(mix(mix(fur,open[i+c],hole),[30,25,24][c],ink))}}}return out}
function check(F){const bad=[],N=800,step=2*F.reach/F.duty/N;let prev,drop=0;for(let i=0;i<=N;i++){const g=gait(F,i/N,1);for(const id of IDS){const R=restLeg(F,id),J=g[id].J;for(let j=0;j<3;j++)if(Math.abs(dist(J[j],J[j+1])-dist(R[j],R[j+1]))>1e-6)bad.push(id+' 마디 '+j);drop=Math.max(drop,J[0][1]-R[0][1]);
      if(prev&&g[id].up===0&&prev[id].up===0&&Math.abs(prev[id].J[3][0]-J[3][0]-step)>1e-6)bad.push(id+' 미끄러짐');if(J[3][1]>R[3][1]+1e-9)bad.push(id+' 바닥 아래')}prev=g}
  let rest=0;const g=gait(F,.3,0);for(const id of IDS)g[id].J.forEach((p,i)=>rest=Math.max(rest,dist(p,restLeg(F,id)[i])));return {bad:[...new Set(bad)],drop:+drop.toFixed(1),rest:+rest.toFixed(3)}}
if(typeof module!=='undefined')module.exports={ss,restLeg,legAt,gait,tailAt,earAt,blinkAt,drawEye,check,IDS};

const FIT={"W":1216,"H":1568,"k":4.66,"J":{"fore":[[712,757],[716,1111],[755,1405],[779,1498]],"hind":[[270,737],[320,1050],[222,1240],[277,1469]]},"tail":[[235,580],[232,500],[238,400],[258,310],[267,235],[258,160],[215,115],[165,115],[120,145]],"sole":1498,"farShift":{"fore":[120,-11],"hind":[160,-26]},"reach":76.42399999999999,"duty":0.62,"lift":{"fore":65.24000000000001,"hind":55.92},"slide":27.96,"ear":{"back":[650,272],"tip":[705,113],"front":[827,232],"from":775,"to":835},"eye":{"box":[800,330,932,442],"patch":[-128,8],"ring":9,"white":1572,"rim":1,"dark":[120,0],"top":[[819,388],[822,376],[829,365],[840,355],[853,350],[866,349],[880,352],[892,359],[901,369],[907,381],[909.5,395],[909.6,402]],"bottom":[[819,388],[822,402],[830,413],[842,421],[856,426],[870,427],[884,424],[896,418],[905,410],[909.6,402]],"line":[[815,397],[832,411],[852,419],[874,420],[896,416],[918,413]],"edge":[[330,888],[350,894],[360,901],[370,907],[380,911],[390,914],[400,917],[410,919],[414,919],[420,911],[430,898],[442,880]]},"name":"곤지","crease":[[700,550],[800,556],[850,567],[900,583],[940,593],[980,606],[1020,616],[1060,624],[1100,632],[1140,636],[1160,634],[1176,630],[1200,634],[1300,650],[1568,650]],"w":{"down":[-10,40],"bend":[80,80],"rise":56,"flex":-0.1,"farFore":[960,1300],"farHind":[1130,1330],"creaseY":1165,"foreIn":100,"foreY":[850,1240],"chest":[820,960],"chestY":[900,1150],"hindY":[850,1230],"hindX":[80,200],"hindFull":[1180,1240],"paw":[190,135,36],"mid":600,"hindTo":590,"tail":[420,590,90,140,500],"ear":[300,600],"sway":0.4},"eye2":{"box":[984,318,1074,424],"patch":[-268,28],"ring":9,"white":9999,"rim":1,"dark":[120,0],"top":[[1001,375],[1002,362],[1006,350],[1013,340],[1021,335.5],[1029,335.5],[1037,339],[1045,346],[1051,356],[1055,368],[1057,381]],"bottom":[[1001,375],[1003,386],[1008,395],[1016,402],[1026,407],[1036,408],[1045,405],[1052,397],[1056,388],[1057,381]],"line":[[1000,387],[1010,396],[1024,401],[1040,401],[1052,396],[1060,389]],"edgeL":[[318,994],[340,1000],[350,1000.5],[360,999],[370,997],[380,997],[390,999],[400,1003],[405,1006],[410,1018],[415,1040],[420,1055],[424,1062]]}},IMG={"far":"2477450b57","rest":"2476d5a484","belly":"5a9741ecd2","belly0":"93406ba0c5","body":"82e5572a37","body0":"a1c935b01e","fill":"2fef8b94ae","fore":"70ea1d1cb8","fore0":"c5980418cb","open":"ad74e2c4b9","lid":"bdec8c7831","open2":"af8ef7dbcd","lid2":"c432d07bbe"};
const $=id=>document.getElementById(id),{W,H,k:K}=FIT,OX=120,OY=70,CW=W+240,CH=H+150,E=FIT.eye,Z=FIT.w;
const REST=Object.fromEntries(IDS.map(i=>[i,restLeg(FIT,i)])),TP=FIT.tail;
const segD=(P,x,y)=>{let b=[1e9];for(let i=0;i<P.length-1;i++){const a=P[i],c=P[i+1],l=(c[0]-a[0])**2+(c[1]-a[1])**2,t=Math.max(0,Math.min(1,((x-a[0])*(c[0]-a[0])+(y-a[1])*(c[1]-a[1]))/l)),px=a[0]+t*(c[0]-a[0]),py=a[1]+t*(c[1]-a[1]),d=Math.hypot(x-px,y-py);if(d<b[0])b=[d,i,t,x-px,y-py]}return b};
const creaseX=y=>{const P=FIT.crease;let i=1;while(i<P.length-1&&y>P[i][0])i++;const a=P[i-1],b=P[i];return mix(a[1],b[1],Math.max(0,Math.min(1,(y-a[0])/(b[0]-a[0]))))};
function legW(id,x,y,layer){const J=REST[id],w=[];
  for(const j of [1,2]){const a=J[j-1],b=J[j],c=J[j+1],u=dist(a,b),v=dist(b,c),dx=(b[0]-a[0])/u+(c[0]-b[0])/v,dy=(b[1]-a[1])/u+(c[1]-b[1])/v,r=Z.bend[j-1];w.push(ss(-r,r,((x-b[0])*dx+(y-b[1])*dy)/Math.hypot(dx,dy)))}
  if(layer==='far'){w.push(id==='farFore'?ss(...Z.farFore,y):mix(.4,1,ss(...Z.farHind,y)));return w}
  const down=ss(J[0][1]+Z.down[0],J[1][1]+Z.down[1],y);
  if(id==='nearFore')w.push(down*mix(ss(creaseX(Math.min(y,Z.creaseY))-6,creaseX(Math.min(y,Z.creaseY))+Z.foreIn,x),1,ss(...Z.foreY,y))*mix(1-ss(...Z.chest,x),1,ss(...Z.chestY,y)));   // 몸과 이어진 가장자리는 제자리
  else {const a=J[1],b=J[2],bx=y<a[1]?a[0]:mix(a[0],b[0],Math.min(1,(y-a[1])/(b[1]-a[1])));const B=Z.hindBack;w.push((B?mix(ss(B[0],B[1],x-bx),1,ss(B[2],B[3],y)):1)*ss(...Z.hindY,y)*mix(1-ss(...Z.hindX,x-bx),1,ss(...Z.hindFull,y)))};
  return w}
function mesh(kind){const G=12,nx=Math.ceil(W/G),ny=Math.ceil(H/G),v=[],ix=[];
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const x=Math.min(W,i*G),y=Math.min(H,j*G),o={x,y};
    if(kind==='far'){const id=x<Z.mid?'farHind':'farFore';o.leg=[id,legW(id,x,y,'far')]}
    if(kind==='fore')o.leg=['nearFore',legW('nearFore',x,y)];
    if(kind==='body'){if(x<Z.hindTo){const w=legW('nearHind',x,y);if(w[2]>0)o.leg=['nearHind',w]}
      if(x<Z.tail[0]&&y<Z.tail[1]){const b=segD(TP,x,y),w=(1-ss(Z.tail[2],Z.tail[3],b[0]))*(1-ss(Z.tail[4],Z.tail[1],y));if(w>0)o.tail=[w,...b.slice(1)]}
      if(y<Z.ear[0]&&x>Z.ear[1]&&x<FIT.ear.to)o.ear=1-ss(FIT.ear.from,FIT.ear.to,x)}
    v.push(o)}
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+1,c=a+nx+1,d=c+1;ix.push(a,b,c,b,d,c)}
  return {v,ix:new Uint16Array(ix),pos:new Float32Array(v.length*2),uv:new Float32Array(v.flatMap(o=>[o.x,o.y]))}}
const M={far:mesh('far'),belly:mesh('belly'),body:mesh('body'),fill:mesh('belly'),fore:mesh('fore')};
const ang=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0]),wrap=d=>Math.atan2(Math.sin(d),Math.cos(d));
function pose(m,s){const D={};for(const id of IDS){const R=REST[id],J=s.legs[id].J;D[id]=[0,1,2].map(i=>{const t=wrap(ang(J[i],J[i+1])-ang(R[i],R[i+1]));return [Math.cos(t),Math.sin(t),R[i],J[i]]});
    const t=(id.endsWith('Fore')?Z.toe??.16:.16)*s.legs[id].up;D[id].push([Math.cos(t),Math.sin(t),R[3],J[3]])}   // 디딘 발바닥은 평평하게, 들면 발끝이 살짝 처진다
  const T=tailAt(FIT,s.tail,s.tailAmount??1),A=[];for(let i=0;i<T.length-1;i++)A.push(wrap(ang(T[i],T[i+1])-ang(TP[i],TP[i+1])));const node=[0,...A.slice(1).map((a,i)=>(a+A[i])/2),A.at(-1)];
  const e=FIT.ear,eo=[(e.back[0]+e.front[0])/2,(e.back[1]+e.front[1])/2];
  m.v.forEach((o,n)=>{let x=o.x,y=o.y;
    if(o.leg){const [id,w]=o.leg,P=D[id].map(d=>{const u=o.x-d[2][0],v=o.y-d[2][1];return [d[3][0]+u*d[0]-v*d[1],d[3][1]+u*d[1]+v*d[0]]}),sole=REST[id][3][1],f=ss(sole-Z.paw[id.endsWith('Fore')?0:1],sole-Z.paw[2],o.y);
      const q=[0,1].map(i=>mix(mix(mix(P[0][i],P[1][i],w[0]),P[2][i],w[1]),P[3][i],f));x+=(q[0]-o.x)*w[2];y+=(q[1]-o.y)*w[2]}
    if(o.tail){const [w,i,t,dx,dy]=o.tail,a=mix(node[i],node[i+1],t),c=Math.cos(a),q=Math.sin(a);x+=(mix(T[i][0],T[i+1][0],t)+dx*c-dy*q-o.x)*w;y+=(mix(T[i][1],T[i+1][1],t)+dx*q+dy*c-o.y)*w}
    if(o.ear&&s.ear){const h=Math.max(0,Math.min(1.1,(eo[1]-o.y)/(eo[1]-e.tip[1]))),a=-.2*s.ear*h*h,u=o.x-eo[0],v=o.y-eo[1];x+=(eo[0]+u*Math.cos(a)-v*Math.sin(a)-o.x)*o.ear;y+=(eo[1]+u*Math.sin(a)+v*Math.cos(a)-o.y)*o.ear}
    m.pos[n*2]=x;m.pos[n*2+1]=y})}
for(const k of ['gl','top']){$(k).width=CW;$(k).height=CH}
document.querySelector('main').style.maxWidth=`max(300px,min(900px,calc((100vh - 170px)*${(CW/CH).toFixed(4)})))`;   // 발과 버튼까지 한 화면에
const gl=$('gl').getContext('webgl',{premultipliedAlpha:true,antialias:true,preserveDrawingBuffer:true});
const sh=(t,c)=>{const s=gl.createShader(t);gl.shaderSource(s,c);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s},pr=gl.createProgram();
gl.attachShader(pr,sh(gl.VERTEX_SHADER,`attribute vec2 p,q;varying vec2 v;void main(){v=q/vec2(${W}.,${H}.);vec2 c=(p+vec2(${OX}.,${OY}.))/vec2(${CW}.,${CH}.)*2.-1.;gl_Position=vec4(c.x,-c.y,0,1);}`));
gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,`precision highp float;varying vec2 v;uniform sampler2D a,c;uniform float m,o;void main(){gl_FragColor=mix(texture2D(a,v),texture2D(c,v),m)*o;}`));
gl.linkProgram(pr);gl.useProgram(pr);const U=n=>gl.getUniformLocation(pr,n),uv={},vb=gl.createBuffer(),ib=gl.createBuffer(),tex={},pic={};
gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.uniform1i(U('a'),0);gl.uniform1i(U('c'),1);
for(const k in M){uv[k]=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,uv[k]);gl.bufferData(gl.ARRAY_BUFFER,M[k].uv,gl.STATIC_DRAW)}
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,M.body.ix,gl.STATIC_DRAW);
const eyeW=E.box[2]-E.box[0],eyeH=E.box[3]-E.box[1];
const load=k=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>{if(/^(open|lid)/.test(k)){const [eyeW,eyeH]=k.endsWith('2')?[E2.box[2]-E2.box[0],E2.box[3]-E2.box[1]]:[E.box[2]-E.box[0],E.box[3]-E.box[1]];const c=document.createElement('canvas');c.width=eyeW;c.height=eyeH;const g=c.getContext('2d');g.drawImage(i.raw,0,0);pic[k]=g.getImageData(0,0,eyeW,eyeH).data;return ok()}
  const t=tex[k]=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i);for(const [a,b] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,b);ok()};i.onerror=no;i.src=IMG[k]});
const E2=FIT.eye2,W2=E2.box[2]-E2.box[0],H2=E2.box[3]-E2.box[1],eyeOut2=new Uint8Array(W2*H2*4);let bones=false,shut=0;const eyeOut=new Uint8Array(eyeW*eyeH*4);
function draw(s){gl.viewport(0,0,CW,CH);gl.clear(gl.COLOR_BUFFER_BIT);gl.activeTexture(gl.TEXTURE0);
  if(s.blink!==shut){shut=s.blink;drawEye(E,pic.open,pic.lid,shut,eyeOut);drawEye(E2,pic.open2,pic.lid2,shut,eyeOut2);for(const t of [tex.body,tex.body0])if(t){gl.bindTexture(gl.TEXTURE_2D,t);gl.texSubImage2D(gl.TEXTURE_2D,0,E.box[0],E.box[1],eyeW,eyeH,gl.RGBA,gl.UNSIGNED_BYTE,eyeOut);gl.texSubImage2D(gl.TEXTURE_2D,0,E2.box[0],E2.box[1],W2,H2,gl.RGBA,gl.UNSIGNED_BYTE,eyeOut2)}}
  for(const k of ['far','belly','body','fill','fore']){const m=M[k];pose(m,s);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,k==='far'?tex.rest:tex[k+'0']||tex[k]);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex[k]);gl.uniform1f(U('m'),k==='far'||tex[k+'0']?1-Math.min(1,s.amount*1.6):0);gl.uniform1f(U('o'),k==='fill'?Math.min(1,s.amount*1.6):1);
    for(const [n,b,d] of [['q',uv[k]],['p',vb,m.pos]]){const l=gl.getAttribLocation(pr,n);gl.bindBuffer(gl.ARRAY_BUFFER,b);if(d)gl.bufferData(gl.ARRAY_BUFFER,d,gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0)}
    gl.drawElements(gl.TRIANGLES,m.ix.length,gl.UNSIGNED_SHORT,0)}
  const g=$('top').getContext('2d');g.clearRect(0,0,CW,CH);g.fillStyle='#86a56d';for(let x=-(s.ground%230);x<CW;x+=230)g.fillRect(x,OY+FIT.sole+5,74,6);   // 땅의 눈금: 디딘 발과 같은 속도로 지나간다
  if(!bones)return;g.lineWidth=6;for(const id of IDS){g.strokeStyle=g.fillStyle=id.startsWith('far')?'#7a3fd0':'#e02a00';const P=s.legs[id].J.map(p=>[p[0]+OX,p[1]+OY]);g.beginPath();P.forEach((p,i)=>g[i?'lineTo':'moveTo'](...p));g.stroke();for(const p of P){g.beginPath();g.arc(...p,11,0,7);g.fill()}}}
let time=0,phase=0,amount=0,run=false,last=0,once={};
const state=()=>({legs:gait(FIT,phase,amount),amount,tail:time,ear:Math.max(earAt(time),once.ear!=null&&time-once.ear<.34?Math.sin(Math.PI*(time-once.ear)/.34)**2:0),
  blink:Math.max(blinkAt(time),once.blink!=null&&time-once.blink<.4?blinkAt(time-once.blink+2.2):0),ground:phase*2*FIT.reach/FIT.duty});
function frame(t){const d=Math.max(0,Math.min(.05,(t-last)/1000))*($('slow').getAttribute('aria-pressed')==='true'?.35:1);last=t;time+=d;amount=Math.max(0,Math.min(1,amount+(run?d:-d)/.45));if(amount>0)phase+=d/1.15*amount;draw(state());requestAnimationFrame(frame)}
const press=(id,f)=>$(id).onclick=()=>{const on=$(id).getAttribute('aria-pressed')!=='true';$(id).setAttribute('aria-pressed',on);f(on)};
press('play',v=>{run=v;$('play').textContent=v?'멈추기':'걷기'});press('slow',()=>{});press('bones',v=>bones=v);$('blink').onclick=()=>once.blink=time;$('ear').onclick=()=>once.ear=time;
Promise.all(Object.keys(IMG).map(load)).then(()=>{const h=new URLSearchParams(location.hash.slice(1));
  window.shot=h=>{h=new URLSearchParams(h);bones=h.has('b');const a=+(h.get('a')??1);draw({legs:gait(FIT,+h.get('p'),a),amount:a,tail:+(h.get('t')||0),tailAmount:+(h.get('ta')??1),ear:+(h.get('ear')||0),blink:+(h.get('blink')||0),ground:0})};document.title='ready';
  if(h.has('p'))shot(location.hash.slice(1));else{$('play').click();requestAnimationFrame(t=>{last=t;frame(t)})}});

}};
