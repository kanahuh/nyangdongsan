// 새 아이 눈꺼풀(12-23 가나 님 확정, 회색 쓰다듬기): node scripts/cat-lid.cjs [--undo] 화면.html … → 눈꺼풀 코드만 바꾼다. 그림은 그대로다.
// 윗눈꺼풀은 실제 눈 테두리에서 둥근 모양을 지키며 내려온다. 감은 선의 기울기는 거의 다 감았을 때 생기고, 선은 눈 너비 안에서 가늘게 끝난다.
// 전에는 눈 자리 타원에서 출발했다. 타원은 테두리보다 18px쯤 위라서 눈 위에 선이 하나 더 떴다.
const fs=require('fs'),sharp=require('sharp');
const PAIRS=[
  ['vec4 lid(vec4 k,vec4 z,vec4 E,vec3 L){','vec4 lid(vec4 k,vec4 z,vec4 E,vec3 L,vec3 T,vec2 S){'],
  ['*(1.-smoothstep(.4,1.,dot(o,o)))','*(1.-smoothstep(.4,1.,dot(o,o)))*mix(1.,smoothstep(.72,1.,b),smoothstep(.8,1.,abs(e.x))*(1.-smoothstep(.12,.5,abs(v.y-line)/E.w)))'],
  ['up=mix(E.y-h,line,b),lo=mix(E.y+h,line,b*b);','up=mix(T.x+e.x*T.y+e.x*e.x*T.z,L.x+e.x*L.y*smoothstep(.6,1.,b)+e.x*e.x*L.z,b)-E.w*.8*(1.-q)*b*(1.-b),lo=mix(E.y+h,line,b*b*b);'],
  ['if(b>.995)m=1.;','m*=smoothstep(0.,.08,b);m*=mix(1.,smoothstep(.72,1.,b),smoothstep(1.,1.2,abs(e.x-S.x)/S.y)*(1.-smoothstep(.12,.5,abs(v.y-line)/E.w)));if(b>.995)m=1.;'],
  ['float edge=(1.-smoothstep(1.,4.5,abs(v.y-up+1.5)))*(1.-smoothstep(.85,1.,b))*(1.-smoothstep(.5,.95,q));','float wide=mix(.6,2.1,1.-q),edge=(1.-smoothstep(wide-.6,wide+1.6,abs(v.y-up+1.)))*smoothstep(.02,.14,b)*(1.-smoothstep(.9,1.,b))*(1.-smoothstep(.6,1.,abs(e.x-S.x)/S.y));']];
const EYES='${FIT.eyes.map(e=>`k=lid(k,z,vec4(${e.eye.map(f)}),vec3(${e.line.map(f)}));`)',MARK='/*lid*/',NEW=t=>'${FIT.eyes.map((e,i)=>{const t='+MARK+JSON.stringify(t)+MARK+'[i];return `k=lid(k,z,vec4(${e.eye.map(f)}),vec3(${e.line.map(f)}),vec3(${t.slice(0,3).map(f)}),vec2(${t.slice(3).map(f)}));`})';
async function rims(page){const eyes=JSON.parse(page.match(/"eyes":(\[\{.*?\}\])/)[1]),read=async k=>sharp(Buffer.from(page.match(k)[1],'base64')).ensureAlpha().raw().toBuffer({resolveWithObject:true}),[o,c]=await Promise.all([read(/"(?:near|front)":"data:image\/\w+;base64,([^"]+)/),read(/"closed":"data:image\/\w+;base64,([^"]+)/)]),W=o.info.width;
  if(c.info.width!==W)throw Error('뜬 그림과 감은 그림의 크기가 다릅니다');
  // 눈 = 뜬 그림과 감은 그림이 다른 곳. 무늬가 걸치거나 털이 짙어도 찾는다. 뜬 눈은 짙은 테두리나 밝은 홍채라 차이가 크다
  const lum=(d,x,y)=>{let t=0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const k=((y+j)*W+x+i)*4;t+=d[k]*.3+d[k+1]*.6+d[k+2]*.1}return t/9},hue=(d,x,y)=>{const k=(y*W+x)*4;return Math.max(d[k],d[k+1],d[k+2])-Math.min(d[k],d[k+1],d[k+2])};
  const L=(x,y)=>lum(o.data,x,y),diff=(x,y)=>{const l=L(x,y)-lum(c.data,x,y);return Math.max(Math.abs(l),Math.abs(hue(o.data,x,y)-hue(c.data,x,y)))};
  return eyes.map(({eye:[cx,cy,rx,ry]})=>{const In=[],Out=[],edge=(x,y)=>{if(L(x,y+2)<lum(c.data,x,y+2)){const y0=y;while(y<y0+9&&L(x,y+1)<L(x,y))y++;return y-cy}return y-5-cy},hit=(x,y)=>diff(x,y)>34;
    // 눈 가운데에서 위로 이어진 곳까지만 눈으로 센다(눈 위에 떨어진 무늬 제외). 눈동자와 털이 둘 다 짙어 이어지지 않는 아이는 바깥에서 내려오며 찾는다
    for(let u=-.85;u<=.86;u+=.05){const x=Math.round(cx+u*rx),y1=Math.round(cy-ry*.12);let gap=0,last=null;for(let y=y1;y>cy-ry*1.12&&gap<5;y--)if(hit(x,y)){last=y;gap=0}else gap++;if(last!==null&&y1-last>=4)In.push([u,edge(x,last)]);
      for(let y=Math.round(cy-ry*1.12);y<cy+2;y++)if(hit(x,y)&&hit(x,y+2)&&hit(x,y+4)){Out.push([u,edge(x,y)]);break}}
    const at=(k,u)=>k[0]+k[1]*u+k[2]*u*u,solve=Q=>{const A=[[0,0,0,0],[0,0,0,0],[0,0,0,0]];for(const [u,v] of Q){const b=[1,u,u*u];for(let i=0;i<3;i++){for(let j=0;j<3;j++)A[i][j]+=b[i]*b[j];A[i][3]+=b[i]*v}}for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(j!==i){const f=A[j][i]/A[i][i];for(let k=0;k<4;k++)A[j][k]-=f*A[i][k]}return A.map((a,i)=>a[3]/a[i])};
    // 가장 많은 점이 한 곡선에 놓이는 눈 윗선을 고른다(무늬에 걸린 점은 빠진다)
    const pick=P=>{let best=[];for(let i=0;i<P.length;i++)for(let j=i+3;j<P.length;j++)for(let k=j+3;k<P.length;k++){const q=solve([P[i],P[j],P[k]]);if(!(q[2]>10&&q[2]<60&&Math.abs(q[1])<22))continue;const Q=P.filter(p=>Math.abs(at(q,p[0])-p[1])<2.6);if(Q.length>best.length)best=Q}return best};
    let best=pick(In);if(best.length<13)best=pick(Out);
    // 눈 둘레에 밝은 털 테가 있는 아이(아비시니안)는 감을 때 테의 색도 바뀌어 윗선이 눈 자리 위로 벗어난다. 그때는 홍채 위의 짙은 테두리로 다시 찾는다
    if(best.length>=3){const top=Q=>{const k=solve(Q);return k[0]-k[1]*k[1]/4/k[2]},t=top(best);{/* 눈 위 무늬를 테두리로 잡는 아이(쎄쎄)도 있어 늘 짙은 테두리와 견준다 */const Rim=[];for(let u=-.85;u<=.86;u+=.05){const x=Math.round(cx+u*rx);for(let y=Math.round(cy-ry*1.1);y<cy;y++)if(L(x,y)<62&&L(x,y+1)<62&&L(x,y+2)<70){Rim.push([u,y+2-cy]);break}}const q=pick(Rim);if(q.length>=12&&top(q)-t>10)best=q}}
    if(best.length<12)throw Error('눈 윗선 점이 모자랍니다 '+best.length+'/'+In.length+'·'+Out.length);const k=solve(best);
    // 실제 눈 양끝(u). 선은 이 안에서 끝난다
    // 홍채가 보이는 안쪽에서 출발해 끊길 때까지. 가까운 눈은 얼굴 폭에 맞춘 타원의 .9보다 좁게 잡지 않는다
    const side=dir=>{const v=[];for(let j=-8;j<=10;j+=3){let gap=0,last=0;for(let u=.4;u<1.15;u+=1/rx){if(diff(Math.round(cx+dir*u*rx),cy+j)>26){last=u;gap=0}else if(last||u>.75)gap++;if(gap>5)break}if(last)v.push(last)}v.sort((a,b)=>a-b);const m=v.length?v[v.length>>1]:.9;return dir*(rx>36?Math.min(1.02,Math.max(.88,m)):Math.min(.8,m))},l=side(-1),g=side(1);
    return [cy+k[0],k[1],k[2],(l+g)/2,(g-l)/2].map(v=>+v.toFixed(3))})}
// 먼치킨은 먼 쪽 눈이 털 위로 높이 올라와, 다 감아도 눈 테두리가 옅은 회색으로 남았다. 거의 다 감았을 때 감은 그림을 테두리 바깥까지 온전히 쓴다(--full)
const FULL=['smoothstep(.4,1.,dot(o,o))','smoothstep(mix(.4,.8,smoothstep(.85,1.,b)),1.,dot(o,o))'],WIDE=['먼치킨'].includes(process.argv[2]);
const full=p=>p.includes(FULL[1])?p:once(p,...FULL);
const once=(p,a,b)=>{if(p.split(a).length!==2)throw Error('눈꺼풀 코드가 다릅니다: '+a.slice(0,50));return p.replace(a,()=>b)};
async function fixLid(page){if(page.includes(MARK))return WIDE?full(page):page;const t=await rims(page);for(const [a,b] of PAIRS)page=once(page,a,b);page=once(page,EYES,NEW(t));return WIDE?full(page):page}
function undoLid(page){if(!page.includes(MARK))return page;if(page.includes(FULL[1]))page=once(page,FULL[1],FULL[0]);for(const [a,b] of PAIRS)page=once(page,b,a);const i=page.indexOf('${FIT.eyes.map((e,i)=>{const t='+MARK),e='vec2(${t.slice(3).map(f)}));`})',j=page.indexOf(e,i)+e.length;return page.slice(0,i)+EYES+page.slice(j)}
module.exports={fixLid,undoLid,rims,MARK};
if(require.main===module)(async()=>{const undo=process.argv.includes('--undo'),L=process.argv.slice(2).filter(a=>!a.startsWith('--'));let n=0,bad=0;
  await Promise.all([0,1,2,3].map(async()=>{while(L.length){const f=L.shift(),old=fs.readFileSync(f,'utf8');try{const p=undo?undoLid(old):process.argv.includes('--full')?full(await fixLid(old)):await fixLid(old);if(!undo&&undoLid(p)!==undoLid(old))throw Error('되돌린 화면이 처음과 다릅니다');if(p!==old){fs.writeFileSync(f+'.tmp',p);fs.renameSync(f+'.tmp',f);n++}}catch(e){bad++;console.log('실패',f.normalize('NFC').split('/').at(-1),e.message)}}}));
  console.log((undo?'되돌림 ':'바꿈 ')+n+' · 실패 '+bad);if(bad)process.exitCode=1})();
