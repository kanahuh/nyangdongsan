// 새 아이의 눈 자리와 감은 선을 그림에서 잰다(12-28 가나 님 지적: 쓰다듬을 때 선이 잔상처럼 남음)
//   node scripts/cat-eye-fold.cjs <rig.js> <새 rig.js>   사진으로 만든 아이의 묶음(그림은 rig.js 옆에서 읽는다). 원본은 바꾸지 않는다
//   require('./cat-eye-fold.cjs').add(묶음 글, 주소=>그림)  묶음에 eyes를 넣은 글을 준다. 점수가 낮은 눈은 null(원래대로 그림)
const sharp=require('sharp');
const KINDS=/^(turn|loaf|seat|diag)L?$/,LOW=12.5;
const cut=(im,[bx,by],x0,y0,w,h)=>{const o=new Uint8ClampedArray(w*h*4);for(let y=0;y<h;y++){const Y=y+y0-by;if(Y<0||Y>=im.h)continue;for(let x=0;x<w;x++){const X=x+x0-bx;if(X<0||X>=im.w)continue;const i=(y*w+x)*4,j=(Y*im.w+X)*4;for(let c=0;c<4;c++)o[i+c]=im.d[j+c]}}return o};
const fit=(pts,basis)=>{const n=basis(0).length;let P=pts,x;for(let it=0;it<4;it++){const A=Array.from({length:n},()=>new Float64Array(n+1));for(const [e,y] of P){const b=basis(e);for(let i=0;i<n;i++){for(let j=0;j<n;j++)A[i][j]+=b[i]*b[j];A[i][n]+=b[i]*y}}
  for(let i=0;i<n;i++)A[i][i]+=1e-6;for(let i=0;i<n;i++){let p=i;for(let r=i+1;r<n;r++)if(Math.abs(A[r][i])>Math.abs(A[p][i]))p=r;[A[i],A[p]]=[A[p],A[i]];for(let r=0;r<n;r++)if(r!==i){const f=A[r][i]/A[i][i];for(let c=i;c<=n;c++)A[r][c]-=f*A[i][c]}}
  x=A.map((r,i)=>r[n]/r[i]);const er=pts.map(([e,y])=>Math.abs(y-basis(e).reduce((s,b,i)=>s+b*x[i],0))),lim=Math.max(1.5,[...er].sort((a,b)=>a-b)[er.length>>1]*3);P=pts.filter((_,i)=>er[i]<lim)}return x};
function measure(near,boxA,closed,boxC,E,Lin,min=[.6,.7]){
  const [cx,cy,rx,ry]=E,x0=Math.round(cx-rx*1.7),y0=Math.round(cy-ry*1.7),w=Math.round(rx*3.4),h=Math.round(ry*3.4),A=cut(near,boxA,x0,y0,w,h),C=cut(closed,boxC,x0,y0,w,h),d=new Float32Array(w*h),off=[0,0,0];let n=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const r=((x+x0-cx)/rx)**2+((y+y0-cy)/ry)**2,i=(y*w+x)*4;if(r>1.9&&r<2.7&&A[i+3]>250&&C[i+3]>250){n++;for(let c=0;c<3;c++)off[c]+=A[i+c]-C[i+c]}}
  if(n)for(let c=0;c<3;c++)off[c]/=n;
  for(let i=0;i<w*h;i++)d[i]=C[i*4+3]<200||A[i*4+3]<200?0:Math.max(...[0,1,2].map(c=>Math.abs(A[i*4+c]-C[i*4+c]-off[c])));
  // 밝은 홍채와 어두운 테두리의 경계에 기울어진 타원을 맞춘다
  const Y=new Float32Array(w*h);for(let i=0;i<w*h;i++)Y[i]=A[i*4+3]<128?255:(A[i*4]*.35+A[i*4+1]*.5+A[i*4+2]*.15);
  const G=(x,y)=>{x-=x0;y-=y0;if(x<0||y<0||x>=w-1||y>=h-1)return 255;const X=x|0,Z=y|0,f=x-X,q=y-Z,i=Z*w+X;return (Y[i]*(1-f)+Y[i+1]*f)*(1-q)+(Y[i+w]*(1-f)+Y[i+w+1]*f)*q};
  const N=48,dir=Array.from({length:N},(_,i)=>[Math.cos(i*2*Math.PI/N),Math.sin(i*2*Math.PI/N)]);
  const score=([X,Z,a,b,t])=>{const co=Math.cos(t),si=Math.sin(t);let s=0;for(const [p,q] of dir){const at=k=>{const u=p*(a+k),v=q*(b+k);return G(X+u*co-v*si,Z+u*si+v*co)},g=Math.max(at(-2.5),at(-4),at(-6))-Math.min(at(.5),at(2),at(3.5)),u=p*(a-3.5),v2=q*(b-3.5),ix=Math.round(X+u*co-v2*si)-x0,iy=Math.round(Z+u*si+v2*co)-y0,df=ix<0||iy<0||ix>=w||iy>=h?0:d[iy*w+ix];s+=df<22?-25:Math.max(-25,Math.min(20,g))+.05*Math.min(60,g)}s-=N*(.22*Math.max(0,Math.hypot(X-cx,Z-cy)-4));return s/N};
  const fits=Q=>!(Q[2]<rx*min[0]||Q[2]>rx*1.25||Q[3]<ry*min[1]||Q[3]>ry*1.25||Math.abs(Q[4])>.4||Math.abs(Q[0]-cx)>rx*.4||Math.abs(Q[1]-cy)>ry*.55),climb=(P,v,steps)=>{for(const st of steps){let go=true,n=0;while(go&&n++<40){go=false;for(let i=0;i<5;i++)for(const sg of [-1,1]){const Q=[...P];Q[i]+=sg*st*(i===4?.03:1);if(!fits(Q))continue;const u=score(Q);if(u>v+1e-4){v=u;P=Q;go=true}}}}return {v,P}};
  const seeds=[];for(let dx=-10;dx<=10;dx+=5)for(let dy=-12;dy<=24;dy+=4)for(const kx of [.7,.78,.86,.94,1.02])for(const ky of [.76,.84,.92,1]){const P=[cx+dx,cy+dy,rx*kx,ry*ky,0];if(fits(P))seeds.push({v:score(P),P})}
  seeds.sort((p,q)=>q.v-p.v);let best=null;for(const s of seeds.filter((s,i)=>i<24||i%6===0&&i<360)){const r=climb(s.P,s.v,[4,2,1,.5,.25]);if(!best||r.v>best.v)best=r}
  const [X,Z,ea,eb,t]=best.P,co=Math.cos(t),si=Math.sin(t),a=Math.sqrt(ea*ea*co*co+eb*eb*si*si),c=X,l=Math.max(0,Math.floor(c-a-x0)),r=Math.min(w-1,Math.ceil(c+a-x0));
  // 기울어진 타원의 윗선·아랫선: Z + tilt*e ∓ hh*sqrt(1-e²)
  const hh=ea*eb/a,tilt=(ea*ea-eb*eb)*si*co/a,up=[Z,tilt,-hh,0,0],lo=[Z,tilt,hh,0,0],tall=best.v;
  // 감은 선: 가운데에서 시작해 양쪽 끝까지 가장 어두운 골을 따라간다
  const lum=(x,y)=>{const f=Math.floor(y-y0),q=y-y0-f,g=j=>{const i=(Math.max(0,Math.min(h-1,j))*w+x)*4;return C[i]+C[i+1]+C[i+2]};return g(f)*(1-q)+g(f+1)*q},val=(x,y)=>lum(x,y)-.5*(lum(x,y-6)+lum(x,y+6)),x1=Math.round(cx-x0),L0=x=>{const e=(x+x0-cx)/rx;return Lin[0]+e*Lin[1]+e*e*Lin[2]};
  let y1=L0(x1),bv=1e9;for(let k=-14;k<=14;k++){const v=val(x1,L0(x1)+k)+Math.abs(k);if(v<bv){bv=v;y1=L0(x1)+k}}
  const P=[],ends=[];for(const sg of [-1,1]){let y=y1,sl=0,weak=0,x=x1;for(;x>1&&x<w-2&&Math.abs(x+x0-c)<a*1.75;x+=sg){let b=1e9,at=y;for(let k=-2;k<=2;k+=.5){const v=val(x,y+sl+k)+Math.abs(k)*3;if(v<b){b=v;at=y+sl+k}}weak=b>bv*.3?weak+1:0;if(weak>4)break;sl=.85*sl+.15*(at-y);y=at;P.push([(x+x0-c)/a,y])}P.splice(P.length-Math.max(0,weak-1));ends.push((x-sg*weak+x0-c)/a)}
  const line=ends[1]-ends[0]>2.3?fit(P,e=>[1,e,e*e,e*e*e]):[...fit(P,e=>[1,e,e*e]),0];
  return {c,a,Z,hh,tilt,line,ends,v:best.v}}
const LID=/k=lid\(k,z,vec4\(([^)]*)\),vec3\(([^)]*)\),vec3\(([^)]*)\),vec2\(([^)]*)\)\);/g,r3=v=>+v.toFixed(3);
// 앉은 그림의 얼굴이 선 그림과 다른 높이에 있는 아이(스코티시폴드): 두 그림의 눈 둘레를 겹쳐 내려간 만큼을 찾는다
const slip=(sit,sb,front,fb,es)=>{const [a,b]=es.map(e=>e[0]),x0=Math.round(a[0]-a[2]*1.5),w=Math.round(b[0]+b[2]*1.5)-x0,y0=Math.round(a[1]-a[3]*1.2),h=Math.round(a[3]*3.4),F=cut(front,fb,x0,y0,w,h),guess=Math.round(sb[1]-fb[1]);let best={v:1e9};
  for(const [sx,sy,st] of [[8,24,4],[4,4,1]]){const o=best.d??[0,guess];for(let dx=-sx;dx<=sx;dx+=st)for(let dy=-sy;dy<=sy;dy+=st){const S=cut(sit,sb,x0+o[0]+dx,y0+o[1]+dy,w,h);let v=0,n=0;for(let i=0;i<F.length;i+=52){const j=i-i%4;if(F[j+3]>250){n++;v+=S[j+3]<250?90:Math.abs(F[j]-S[j])+Math.abs(F[j+1]-S[j+1])+Math.abs(F[j+2]-S[j+2])}}v/=n;if(v<best.v)best={v,d:[o[0]+dx,o[1]+dy]}}}return best.d};
exports.add=async(text,image)=>{
  const pack=new Function(text.replace('export default','return'))(),report={};
  const load=async({url,box:[x,y,w,h]})=>{const {data:d,info}=await sharp(await image(url)).resize(w,h,{fit:'fill'}).ensureAlpha().raw().toBuffer({resolveWithObject:true});return {d,w:info.width,h:info.height}};
  for(const kind in pack){if(!KINDS.test(kind))continue;const P=pack[kind],L=P.layers,es=[...P.make().frag.matchAll(LID)].map(m=>[m[1],m[2]].map(s=>s.split(',').map(Number)));if(!es.length||!L.closed)continue;
    const shut=await load(L.closed),sets=[];
    for(const k of L.sit?['sit','front']:['near']){if(!L[k])continue;const im=await load(L[k]);let D=null,box=L.closed.box;const front=k==='sit'&&L.front&&Math.abs(L.sit.box[1]-L.front.box[1])>30?await load(L.front):null;if(front){D=slip(im,L.sit.box,front,L.front.box,es);box=[box[0]+D[0],box[1]+D[1]];report['내려감-'+kind]=D}sets.push(es.map(([E,line])=>{if(D){E=[E[0]+D[0],E[1]+D[1],E[2],E[3]];line=[line[0]+D[1],line[1],line[2]]}let m=measure(im,L[k].box,shut,box,E,line);if(m.v<LOW)m=measure(im,L[k].box,shut,box,E,line,[.5,.6]);(report[kind+'-'+k]??=[]).push(+m.v.toFixed(1));return m.v<LOW?null:[m.c,m.Z,m.a,m.hh,m.tilt,...m.line,...m.ends,...D??[]].map(r3)}))}
    const at=new RegExp('([{,\\n])'+kind+':\\{sitSole:');if(text.split(at).length!==3)throw Error('묶음에서 자리를 못 찾음: '+kind);
    text=text.replace(at,(_,a)=>`${a}${kind}:{eyes:${JSON.stringify(sets)},sitSole:`)}
  return {text,report}};
if(require.main===module)(async()=>{const fs=require('fs'),path=require('path'),[,,from,to]=process.argv;if(!from||!to||path.resolve(from)===path.resolve(to))throw Error('원본과 다른 저장 파일이 필요함');
  const {text,report}=await exports.add(fs.readFileSync(from,'utf8'),u=>fs.readFileSync(path.join(path.dirname(from),path.basename(u))));fs.writeFileSync(to,text);console.log(JSON.stringify(report))})().catch(e=>{console.error(e.message);process.exitCode=1});
