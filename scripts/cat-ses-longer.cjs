// 쎄쎄 몸길이: 확정 화면의 그림 데이터는 한 글자도 바꾸지 않고, 그 그림을 붙인 격자에서 등·배 구간만 가로로 늘린다.
// node scripts/cat-ses-longer.cjs <저장 폴더> [화면이름] : 늘리기 전 화면(output/지난자료/2026-12-28-쎄쎄-몸길이-늘리기전)을 읽는다. 이미 늘린 output/ 화면을 다시 읽으면 두 번 늘어난다.
// cat-walk-four.cjs 등으로 쎄쎄 걷기·사냥·기지개·스크래쳐·땅콩쫓기를 다시 만들면 이 명령도 다시 실행한다
const fs=require('fs'),O=require('path').join(__dirname,'../output/지난자료/2026-12-28-쎄쎄-몸길이-늘리기전/'),TO=process.argv[2],only=process.argv[3];if(!TO)throw Error('저장 폴더를 적는다');
// 늘리는 구간 [뒤,앞]: top 등 위(꼬리와 머리 사이), mid 몸통, low 배 아래(뒷다리와 앞다리 사이). yt·yb는 세 구간이 이어지는 높이. 원화 px
const B45={R:{n:38,top:[488,729],mid:[426,697],low:[605,693],yt:[554,638],yb:[1013,1076]},L:{n:39,top:[466,742],mid:[423,727],low:[660,726],yt:[534,618],yb:[1013,1076]}};
const B90={n:72,top:[524,938],mid:[494,923],low:[560,900],yt:[375,467],yb:[873,927]};
// 사냥 화면 칸: 서기(s)와 웅크림(c)
const HU={R:{s:[759,985,700,955,869,951,406,485],sy:[838,897],c:[678,1031,678,1031,678,835,406,485],cy:[1035,1172]},L:{s:[700,960,660,945,884,944,406,485],sy:[838,897],c:[688,1020,688,1020,688,855,406,485],cy:[1035,1172]}};
const JS=`/* 몸길이(12-28 가나 님): 등과 배만 가로로 늘린다. 0은 엉덩이·뒷다리·꼬리, 1은 머리·앞다리. 두 끝은 그림 그대로다 */
const soft=(a,b,x)=>{const u=Math.max(0,Math.min(1,(x-a)/(b-a)));return .55*u+.45*u*u*(3-2*u)},bandAt=(G,x,y,far)=>{const s=(a,b,v)=>{v=Math.max(0,Math.min(1,(v-a)/(b-a)));return v*v*(3-2*v)},p=far?0:s(...G.yt,y),q=far?1:s(...G.yb,y),e=i=>{const v=G.top[i]+(G.mid[i]-G.top[i])*p;return v+(G.low[i]-v)*q};return soft(e(0),e(1),x)};
`;
const GLSL='float soft(float a,float b,float x){float u=clamp((x-a)/(b-a),0.,1.);return .55*u+.45*u*u*(3.-2.*u);}';
const edit=(f,fn)=>{if(only&&!f.includes(only))return;let t=fs.readFileSync(O+f,'utf8');const src=[...t.matchAll(/data:image\/[^"]+/g)].length,one=(a,b,n=1)=>{const k=t.split(a).length-1;if(k!==n)throw Error(f+' '+k+'곳: '+a.slice(0,80));t=t.split(a).join(b)};fn(one,()=>t);if([...t.matchAll(/data:image\/[^"]+/g)].length!==src)throw Error('그림 수');fs.writeFileSync(require('path').join(TO,f),t);console.log(f,t.length)};
const WALK=(one,G,fwd)=>{one('const FIT={"W"',JS+'const GROW='+JSON.stringify(G)+';\nconst FIT={"W"');
  one('m.pos[n*2]=x;',`m.pos[n*2]=x+GROW.n*(bandAt(GROW,o.x,o.y,m===M.far)${fwd?'':'-1'});`);
  one("P=s.legs[id].J.map(p=>[p[0]+OX,p[1]+OY])",`P=s.legs[id].J.map(p=>[p[0]+OX${fwd?"+(id.endsWith('Fore')?GROW.n:0)":"-(id.endsWith('Hind')?GROW.n:0)"},p[1]+OY])`)};
edit('네아이-쎄쎄-오른쪽45걷기.html',o=>WALK(o,B45.R));edit('네아이-쎄쎄-왼쪽45걷기.html',o=>WALK(o,B45.L));
edit('네아이-쎄쎄-걷기.html',o=>WALK(o,B90));edit('네아이-쎄쎄-왼쪽걷기.html',o=>WALK(o,B90));
for(const [s,k] of [['R','오른쪽'],['L','왼쪽']]){
  // 스크래쳐·땅콩쫓기: 낮춘 몸은 뒷발을 기준으로 이미 앞으로 길다. 서기도 뒷발을 두고 앞으로 늘려 이어지게 한다
  const STAND=one=>{one("m.pos[2*k]=X;","m.pos[2*k]=X+(m===M.stand?GROW.n*bandAt(GROW,o.X,o.Y):0);");one("const TP=D.tail,TL=","D.soles.stand.forEach((q,i)=>{if(i<2)q.x+=GROW.n});   // 앞발 그림자\nconst TP=D.tail,TL=")};
  edit(`네아이-쎄쎄-스크래쳐-${k}.html`,one=>{one('const D={"long"',JS+'const GROW='+JSON.stringify(B45[s])+';\nconst D={"long"');STAND(one)});
  edit(`네아이-쎄쎄-땅콩쫓기-${k}.html`,one=>{WALK(one,B45[s],true);one('const D={"long"',JS+'const GROW='+JSON.stringify(B45[s])+';\nconst D={"long"');STAND(one)});
  // 기지개
  const [KX,CX,KY,CY]=s==='R'?[.919,26,.907,-54]:[.894,-7,.885,-20],X=v=>v.map(x=>Math.round(KX*x+CX)),Y=v=>v.map(y=>Math.round(KY*y+CY)),b=B45[s];
  edit(`네아이-쎄쎄-기지개-${k}.html`,one=>{
    one("'attribute vec2 p,a0,a1,b0,b1;uniform float m;varying vec2 u,v;void main(){","'attribute vec2 p,a0,a1,b0,b1;uniform float m,lz;varying vec2 u,v;"+GLSL+"void main(){float yt=smoothstep("+Y(b.yt).join('.,')+".,p.y),yb=smoothstep("+Y(b.yb).join('.,')+".,p.y);vec2 e=mix(mix(mix(vec2("+X(b.top).join('.,')+".),vec2("+X(b.mid).join('.,')+".),yt),vec2("+X(b.low).join('.,')+".),yb),mix(vec2(420.,800.),vec2(570.,820.),yb),lz);float lx=p.x+"+(b.n*KX).toFixed(1)+"*soft(e.x,e.y,p.x);");
    s==='R'?one('gl_Position=vec4(p.x/','gl_Position=vec4(lx/'):one('gl_Position=vec4(1.-p.x/','gl_Position=vec4(1.-lx/');one('smoothstep(1000.,1080.,',`smoothstep(${Math.round(1000+b.n*KX)}.,${Math.round(1080+b.n*KX)}.,`);one("const z=at(t);gl.viewport","const z=at(t);gl.uniform1f(U('lz'),ss(0,1,z));gl.viewport")});
  // 사냥·씰룩임
  const h=HU[s],V=a=>'vec4('+a.map(x=>x.toFixed(1)).join(',')+')',W2=a=>'vec2('+a.map(x=>x.toFixed(1)).join(',')+')';
  // lg: x 등이 뒤로 가는 양, y 뒷발이 가는 양, z 웅크린 정도, w 1이면 꼬리(통째로)
  const FN='uniform vec4 lg;'+GLSL+`float longer(vec2 r){vec4 E=mix(${V(h.s.slice(0,4))},${V(h.c.slice(0,4))},lg.z);vec2 L=mix(${W2(h.s.slice(4,6))},${W2(h.c.slice(4,6))},lg.z),Y=mix(${W2(h.sy)},${W2(h.cy)},lg.z);vec2 e=mix(mix(E.xy,E.zw,smoothstep(406.,485.,r.y)),L,smoothstep(Y.x,Y.y,r.y));return mix(mix(lg.x,lg.y,smoothstep(1050.,1190.,r.y))*(soft(e.x,e.y,r.x)-1.),-lg.x,lg.w);}\n`;
  const LJS=`// 몸길이(12-28 가나 님): 등과 배만 가로로 늘린다. 머리·앞다리는 제자리, 뒷발은 디딘 동안 한자리(35), 등은 서기 35 → 낮추는 중간 약 20 → 웅크림 55
const LF=35,back=k=>LF-16*Math.sin(Math.PI*cl(k/.95))**2+20*ss(.6,1,k);\n`;
  for(const kind of ['사냥','씰룩임'])edit(`네아이-쎄쎄-쥐돌이-${kind}-${k}.html`,one=>{
    one('void main(){vec2 r=mix(p,q,m)*k',FN+'void main(){vec2 r=mix(p,q,m)*k');
    one('float w=(1.-smoothstep(560.,940.,r.x))','float lx=head>.5?0.:longer(r);float w=(1.-smoothstep(560.,940.,r.x))');one('r+=vec2(s,-.28*s);','r+=vec2(s+lx,-.28*s);');
    one('const HZ=3.2',LJS+'const HZ=3.2');
    one("gl.uniform1f(U('o'),1);","gl.uniform1f(U('o'),1);gl.uniform4f(U('lg'),back(k),LF,k,1);");one("gl.uniform1f(U('o'),0);gl.uniform1f(U('m'),z-s);","gl.uniform1f(U('o'),0);gl.uniform4f(U('lg'),back(k),LF,k,0);gl.uniform1f(U('m'),z-s);");
    if(kind==='씰룩임')one('r.x/1560.','(r.x+48.)/1560.');   // 꼬리 끝이 화면에 잘리지 않게 자리만 옮긴다
    // 뛸 때: 뒷발이 땅을 미는 동안은 그 자리, 떨어지면서 지금 도약 그림으로 돌아간다
    if(kind==='사냥')one("gl.uniform1f(U('d'),pupil(t));for(const n of","gl.uniform4f(U('lg'),back(.5)*(1-ss(PUSH,AIR,t)),LF*(1-ss(TOFF,AIR,t)),.5,0);gl.uniform1f(U('d'),pupil(t));for(const n of")});
}
