// 새 아이와 랄의 공룡 캣타워 도약(12-28 가나 님: 모든 아이가 같은 동작). 만드는 중이며 아직 초원에 연결하지 않았다
// 새 원화 없이 45° 걷기 그림을 몸·머리·다리로 나눠 관절로 접고 편다. 아이마다 치수를 적지 않는다. 관절 자리는 그 아이의 걷기 rig에서 읽는다
// 시각 p는 곤지·잼잼·쎄쎄의 도약 그림과 같다(cat-meadow-tower.cjs의 SPRING): .4 서기, 1.2~1.6 웅크림, 1.7 반쯤 폄, 1.86 공중. 씰룩임과 커지는 동공은 없다
// 좌표는 걷기 rig의 것이다: 머리 높이 100, x는 가까운 앞다리 어깨에서 오른쪽, y는 바닥에서 위
// 뒤에서 앞으로 그리는 순서
const ORDER=['farHind','farFore','hindBack','foreBack','tail','near','hind','fore','head'];
function leapRig(R){
  const K=R.K,G=R.rig.ground||0,X0=R.at.near[0]+34*K,Y0=R.at.near[1]+(6+G)*K,rad=Math.PI/180,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>(x=cl((x-a)/(b-a)),x*x*(3-2*x)),mix=(a,b,t)=>a+(b-a)*t;
  const REST=R.state(0,0,0,0,0).legs,ids=['farHind','farFore','nearHind','nearFore'],len=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),dir=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0]),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),turn=(x,y,a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)];
  const LEN={},ANG={};for(const id of ids){LEN[id]=[0,1,2].map(i=>len(REST[id][i],REST[id][i+1]));ANG[id]=[0,1,2].map(i=>dir(REST[id][i],REST[id][i+1]))}
  const HIP=REST.nearHind[0],SHO=REST.nearFore[0],short=(LEN.nearFore[0]+LEN.nearFore[1])/136;   // short: 다리가 짧은 아이의 몫
  // ---- 자세. c는 낮춘 정도(0 서기, 1 웅크림), f는 공중 자세의 몫(0~1)
  const HALF=.72,DROP=90;
  const phase=p=>p<1.2?{c:ss(.4,1.2,p),f:0}:p<1.6?{c:1,f:0}:p<1.7?{c:mix(1,HALF,ss(1.6,1.7,p)),f:0}:{c:HALF,f:ss(1.7,1.86,p)};
  // 몸: 엉덩이와 어깨의 기울기, 가운데의 이동. 머리: 목에서 떨어진 만큼과 기울기
  const AIR={x:6,y:-30,hip:9,chest:10,hx:14,hy:-26,ha:0,tail:64};
  const body=({c,f})=>{const g={x:-26*c,y:-DROP*short*c,hip:1*c,chest:-2*c,hx:36*c,hy:-48*c,ha:-3*c,tail:72*c},o={};for(const k in g)o[k]=mix(g[k],AIR[k],f);o.c=f?0:c;o.f=f;return o};
  const yref=170,span=SHO[0]-HIP[0];
  function spine(b){const n=24,P=[[0,0]],a=u=>mix(b.hip,b.chest,u*u*(3-2*u))*rad;for(let i=0;i<n;i++){const [dx,dy]=turn(span/n,0,a((i+.5)/n));P.push([P[i][0]+dx,P[i][1]+dy])}
    const m=P[n/2],ox=(HIP[0]+SHO[0])/2+b.x-m[0],oy=yref+b.y-m[1];
    return (x,y)=>{const u=(x-HIP[0])/span,v=cl(u),i=Math.min(n-1,Math.floor(v*n)),t=v*n-i,q=a(v),[dx,dy]=turn(x-HIP[0]-v*span,y-yref,q);return [ox+mix(P[i][0],P[i+1][0],t)+dx,oy+mix(P[i][1],P[i+1][1],t)+dy,q]}}
  function joint(a,c,l1,l2,side){let dx=c[0]-a[0],dy=c[1]-a[1],d=Math.hypot(dx,dy);const k=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-k*k))*side;return [a[0]+dx/d*k-dy/d*h,a[1]+dy/d*k+dx/d*h]}
  // 디딘 다리: 발은 제자리, 발목 마디의 기울기만 정하고 무릎·팔꿈치는 마디 길이로 푼다
  const LOW={Fore:30,Hind:70};
  function planted(id,top,c){const L=LEN[id],kind=id.slice(-4),paw=REST[id][3];let a=ANG[id][2]+LOW[kind]*rad*c,low;
    for(let i=0;i<40;i++){low=[paw[0]-L[2]*Math.cos(a),paw[1]-L[2]*Math.sin(a)];const d=len(top,low);if(d<L[0]+L[1]&&d>Math.abs(L[0]-L[1]))break;a+=(d>=L[0]+L[1]?1:-1)*(kind==='Fore'?-1:1)*rad}
    const side=kind==='Fore'?-1:1,mid=joint(top,low,L[0],L[1],side);return [dir(top,mid),dir(mid,low),dir(low,paw),0]}
  // 공중에서 네 마디의 방향(도). 마지막은 발의 기울기
  const FLY={nearFore:[-60,-2,-26,24],farFore:[-50,6,-18,30],nearHind:[-122,-150,-158,-86],farHind:[-130,-160,-168,-94]};
  const bend=(x,y)=>ss(-92,-4,x)*ss(108,214,y);   // 목과 등이 머리를 따라가는 몫. 자르지 않고 이어서 휜다
  const headAt=(S,b)=>{const neck=[30,196],nk=S(...neck);return (x,y)=>{const [dx,dy]=turn(x-neck[0],y-neck[1],nk[2]*.4+b.ha*rad);return [nk[0]+b.hx+dx,nk[1]+b.hy+dy]}};
  const rootOf=(S,b,id)=>{const [x,y]=REST[id][0],q=S(x,y),w=id==='nearFore'?bend(x,y)*(1-.2*ss(.74,1,b.c)):0,h=headAt(S,b)(x,y);return id==='farFore'?[q[0]-20*(b.f||0),q[1]-12*(b.f||0)]:[mix(q[0],h[0],w),mix(q[1],h[1],w)]};   // 어깨 관절은 휜 몸 위에 있다
  function pose(p,land,rise=!land){const s=phase(p),b=body(s),S=spine(b),legs={},turnOf={};
    for(const id of ids){const top=rootOf(S,b,id);const g=planted(id,s.f?(o=>rootOf(spine(o),o,id))(body({c:s.c,f:0})):top,s.c),q=g.map((a,i)=>a+wrap(FLY[id][i]*rad-a)*(land&&id.endsWith('Hind')?s.f*(1+(1-s.f)*(1-ss(1.74,1.79,p))):s.f)),J=[top.slice(0,2)];
      for(let i=0;i<3;i++)J.push([J[i][0]+LEN[id][i]*Math.cos(q[i]),J[i][1]+LEN[id][i]*Math.sin(q[i])]);const up=land&&p>1.7&&id.endsWith('Hind')?Math.sin(Math.PI*cl((1.79-p)/.09))**.8*36*short:0;
      const sink=rise&&s.f&&id.endsWith('Hind')?Math.max(0,REST[id][3][1]-3-J[3][1])*(1-ss(1.755,1.81,p)):0;if(up||sink){const a=q[2],to=[J[3][0]+up*.5-LEN[id][2]*Math.cos(a),J[3][1]+up+sink-LEN[id][2]*Math.sin(a)],d=len(J[0],to),R=LEN[id][0]+LEN[id][1]-.01;if(d<R){J[1]=joint(J[0],to,LEN[id][0],LEN[id][1],1);J[2]=to;J[3]=[to[0]+LEN[id][2]*Math.cos(a),to[1]+LEN[id][2]*Math.sin(a)];q[0]=dir(J[0],J[1]);q[1]=dir(J[1],J[2])}}
      legs[id]=J;turnOf[id]=[0,1,2].map(i=>wrap(q[i]-ANG[id][i])).concat(q[3])}
    return {b,S,legs,turn:turnOf,...s}}
  // ---- 그림 나누기. 값은 그 층이 보이는 정도(0~1)
  const low=y=>!G||y>=100?y:y<=24?y+G:24+G+(y-24)*(76-G)/76;   // 다리가 짧은 아이의 높이(cat-rig.cjs의 low와 같다)
  const px=(x,y)=>[(x-X0)/K,(Y0-y)/K],RAD={Hind:[44,42,27,27],Fore:[30,34,26,26]},TIGHT={Hind:[37,28,24,27],Fore:[27,22,22,26]};   // TIGHT: 움직일 때. 배와 이어지는 겨드랑이와 사타구니의 털은 몸에 남긴다
  const capsule=(id,x,y,rad=RAD)=>{const J=REST[id],r=rad[id.slice(-4)];let m=-1e9;for(let i=0;i<3;i++){const a=J[i],b=J[i+1],l=(b[0]-a[0])**2+(b[1]-a[1])**2,t=cl(((x-a[0])*(b[0]-a[0])+(y-a[1])*(b[1]-a[1]))/l);m=Math.max(m,mix(r[i],r[i+1],t)-Math.hypot(x-a[0]-t*(b[0]-a[0]),y-a[1]-t*(b[1]-a[1])))}return m};   // 양수면 다리 안쪽
  const CUT=[[-170,112],[-140,104],[-118,96],[-96,98],[-76,108],[-56,114],[-36,108],[-22,99],[0,95],[18,98],[36,104],[90,110]],cut=x=>{let i=0;while(i<CUT.length-2&&x>CUT[i+1][0])i++;const a=CUT[i],b=CUT[i+1];return mix(a[1],b[1],cl((x-a[0])/(b[0]-a[0])))};
  const HEAD=[44.5,240,47,41],headIn=(x,y)=>{const r=Math.hypot((x-HEAD[0])/HEAD[2],(y-HEAD[1])/HEAD[3]);return Math.max(1-ss(.93,1.01,r),x>-12?ss(222,227,y):0)};
  const CHEST=R.leap?.chest,BELLY=R.leap?.belly,SEAT=[[-170,116],[-150,118],[-136,121],[-118,122],...(BELLY||[[-98,122],[-78,120],[-60,117],[-42,114],[-18,109],[6,102],[30,102]]),...(CHEST||[[52,111],[90,112]])],CLEAN=[[-170,116],[-150,118],[-136,121],[-118,123],...(R.leap?.fly||[[-98,124],[-78,130],[-60,136],[-42,138],[-18,129],[6,111],[30,103]]),...(CHEST||[[52,111],[90,112]])],under=(C,x)=>{let i=0;while(i<C.length-2&&x>C[i+1][0])i++;const a=C[i],b=C[i+1],o=C[i-1]||a,e=C[i+2]||b,t=cl((x-a[0])/(b[0]-a[0])),w=b[0]-a[0],m=(b[1]-o[1])/(b[0]-o[0])*w,n=(e[1]-a[1])/(e[0]-a[0])*w;return a[1]+t*m+t*t*(3*(b[1]-a[1])-2*m-n)+t*t*t*(m+n-2*(b[1]-a[1]))};   // 다리를 뗀 몸의 아랫선. SEAT: 디디고 있을 때, CLEAN: 뒷다리를 뒤로 뻗을 때(허벅지가 엉덩이 관절 둘레로 덮는다)
  const along=(x,y)=>{const [a,b]=R.rig.tail,d=len(a,b);return ((x-a[0])*(b[0]-a[0])+(y-a[1])*(b[1]-a[1]))/d};   // 꼬리 밑동에서 꼬리 쪽으로 나간 거리
  const aside=(x,y)=>{const [a,b]=R.rig.tail,d=len(a,b);return ((x-a[0])*(b[1]-a[1])-(y-a[1])*(b[0]-a[0]))/d};
  const legOf=x=>x<-62?'nearHind':'nearFore';
  const far=(id,x,y)=>R.leap?.far?ss(-2,2,capsule(id,x,y,R.leap.far)):1;   // 먼 다리의 윗부분을 이어 붙인 아이는 다리 폭으로 다듬는다
  const MASK={
    near(x,y){const id=legOf(x),leg=ss(-5,0,capsule(id,x,y)),below=1-ss(cut(x)-3,cut(x)+1,y);return (1-below*(leg>=1?1:0))*(headIn(x,y)>=1?0:1)},
    bare:(x,y)=>ss(under(SEAT,x)-1,under(SEAT,x)+3,y),fly:(x,y)=>ss(under(CLEAN,x)-1,under(CLEAN,x)+3,y),
    tail:(x,y)=>{const w=tailAt(x,y);return w?ss(-30,-22,along(x,y))*ss(0,.3,w[0])*(R.leap?.root?1-ss(R.leap.root-2,R.leap.root+1,aside(x,y)-Math.max(0,along(x,y)-R.leap.free)*1.5):1):0},
    hindBack:(x,y)=>x<-40?ss(-5,0,capsule('nearHind',x,y))*(1-ss(192,202,y)):0,foreBack:(x,y)=>x>-60?ss(-5,0,capsule('nearFore',x,y))*(1-ss(132,146,y)):0,
    hind:(x,y)=>x<-40?ss(-5,0,capsule('nearHind',x,y))*(1-ss(118,158,y)):0,
    fore:(x,y)=>x>-60?ss(-5,0,capsule('nearFore',x,y))*(1-ss(112,146,y)):0,
    head:headIn,farHind:(x,y)=>x<-15?1:0,farFore:(x,y)=>x<-15?0:1,farForeTop:(x,y)=>x<-15?0:far('farFore',x,y)*(1-ss(104,142,y))};
  // 허벅지 앞쪽은 무릎까지 매끈한 선으로 자르고, 뒤쪽은 엉덩이 윤곽까지 다 넣는다
  const thigh=(id,x,y,air)=>{const c=capsule(id,x,y,TIGHT);if(id!=='nearHind')return c;const k=REST.nearHind[1];return Math.min(x<k[0]?c+46*ss(66,104,y):c,k[0]+(air?(R.leap?.knee??-5)+56*cl((y-k[1]+12)/88):13+18*ss(k[1]-6,k[1]+36,y))+70*(1-ss(0,.35,(y-REST.nearHind[2][1])/(k[1]-REST.nearHind[2][1])))-x)};   // air: 뒤로 뻗을 때는 무릎에서 배까지 비스듬히 이어 각이 서지 않게 한다
  const soft=(id,x,y,air)=>ss(-3,mix(1,26,ss(low(56),low(92),y)),thigh(id,x,y,air)),slim=(id,x,y,air)=>ss(-3,1,thigh(id,x,y,air)),MOVE={near:MASK.bare,farHind:(x,y)=>x<-15?far('farHind',x,y):0,farFore:(x,y)=>x<-15?0:far('farFore',x,y),hindBack:(x,y,air)=>x<-40?slim('nearHind',x,y,air)*(1-ss(192,202,y)):0,foreBack:(x,y)=>x>-60?slim('nearFore',x,y)*(1-ss(132,146,y)):0,hind:(x,y,air)=>x<-40?soft('nearHind',x,y,air)*(1-ss(82,150,y)):0,fore:(x,y)=>x>-60?soft('nearFore',x,y)*(1-ss(66,128,y)):0};
  const TAIL=R.rig.tail,TW=(R.rig.tailWidth||23);
  const tailAt=(x,y)=>{if(x>(y<240?TW>30?-40:-55:-14)||y<180)return null;let b=[1e9];for(let i=0;i<TAIL.length-1;i++){const a=TAIL[i],c=TAIL[i+1],l=(c[0]-a[0])**2+(c[1]-a[1])**2,t=cl(((x-a[0])*(c[0]-a[0])+(y-a[1])*(c[1]-a[1]))/l),dx=x-a[0]-t*(c[0]-a[0]),dy=y-a[1]-t*(c[1]-a[1]),d=Math.hypot(dx,dy);if(d<b[0])b=[d,i,t,dx,dy]}
    const w=TW>50?1-ss(35,45,b[0]):TW>30?1-ss(26,37,b[0]):1-ss(19,29,b[0]);return w?[w,...b.slice(1)]:null};
  const WIDE=.5,ZONE={Fore:[24,11,11],Hind:[24,20,19]};
  function legPoint(id,P,x,y,knee=1){const J=REST[id],N=P.legs[id],T=P.turn[id],z=ZONE[id.slice(-4)],about=(j,a)=>{const [dx,dy]=turn(x-J[j][0],y-J[j][1],a);return [N[j][0]+dx,N[j][1]+dy]};const up=J[0][1],k=id.endsWith('Fore')?ss(up+30,up-52,y):ss(up+36,up-60,y);let o=about(0,mix(P.S(...J[0])[2],T[0],k));   // 관절 위로 갈수록 몸의 기울기로 돌아온다
    
    for(let j=1;j<=3;j++){const a=ANG[id][j-1],b=j<3?ANG[id][j]:ANG[id][2],vx=Math.cos(a)+Math.cos(b),vy=Math.sin(a)+Math.sin(b),d=Math.hypot(vx,vy),r=z[j-1]+WIDE*Math.abs((x-J[j][0])*vy-(y-J[j][1])*vx)/d,w=ss(-r,r,((x-J[j][0])*vx+(y-J[j][1])*vy)/d);if(!w)continue;const q=about(j,T[j-1]+(T[j]-T[j-1])*w*(j<2?knee:1)),s=about(j,T[j-1]);o=[o[0]+q[0]-s[0],o[1]+q[1]-s[1]]}
    return o}
  // 몸 그림에 남은 어깨와 허벅지가 다리를 따라가는 몫. 이 자리는 다리 층과 같은 식으로 움직여 무늬가 어긋나지 않는다. 배와 가슴 쪽으로는 서서히 풀린다
  const axis=(id,y)=>{const J=REST[id];return y>=J[1][1]?mix(J[1][0],J[0][0],cl((y-J[1][1])/(J[0][1]-J[1][1]))):J[1][0]};
  const LIMB=[['nearFore',-24,20,-72,60],['nearHind',-1e3,5,-1e3,80]];   // 다리 폭 안쪽은 다리와 똑같이, 바깥은 여기 적은 곳까지 서서히 풀린다
  const limbs=(x,y)=>LIMB.map(([id,a,b,c,d])=>{const m=axis(id,y),f=x-m,up=REST[id][0][1];return [ss(up+46,up-22,y)*(f<a?ss(c,a,f):f>b?1-ss(b,d,f):1),m+cl(f,a,b)]});
  // 층과 그물: [이름, 쓰는 그림]. 뒤에서 앞 순서
  const ORDER=[['farHind','far'],['farFore','far'],['hindBack','near'],['foreBack','near'],['tail','near'],['near','near'],['hind','near'],['fore','near'],['head','near']],STEP=10;
  function sheet(name,box){const [bx,by,bw,bh]=box,nx=Math.ceil(bw/STEP),ny=Math.ceil(bh/STEP),v=[],at=[],ix=[];
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const X=Math.min(bx+bw,bx+i*STEP),Y=Math.min(by+bh,by+j*STEP),[x,y]=px(X,Y);at.push({X,Y,x,y,m:MASK[name](x,y),n:(MOVE[name]||MASK[name])(x,y),a:(name==='near'?MASK.fly:MOVE[name]||MASK[name])(x,y,true),e:name==='near'?[y-under(SEAT,x),y-under(CLEAN,x)]:name.startsWith('hind')?[thigh('nearHind',x,y),thigh('nearHind',x,y,true)]:name==='farForeTop'?[x<-15?0:far('farFore',x,y)]:null})}
    for(const o of name==='near'?at:[]){o.bend=bend(o.x,o.y);o.limb=limbs(o.x,o.y);o.base=headIn(o.x,o.y)>=1?0:1;o.nape=headIn(o.x,o.y)>=1&&o.x>-6&&o.y>229?0:1;const l=aside(o.x,o.y),z=-6+1.3*Math.max(0,l-(R.leap?.rump??(TW>50?22:9)),-l-(R.leap?.rim??(TW>50?14:16)));o.stub=o.x<-14&&o.y>240?0:o.x<-60&&(l<24&&l>-40||tailAt(o.x,o.y))?1-ss(z-3,z+1,along(o.x,o.y)):1}   // 머리와 꼬리를 뗀 자리
    const id=new Map(),put=i=>{if(!id.has(i)){id.set(i,v.length);const o=at[i];if(name==='tail')o.tail=tailAt(o.x,o.y);v.push(o)}return id.get(i)};
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+1,c=a+nx+1,d=c+1;if([a,b,c,d].some(q=>at[q].m||at[q].n||at[q].a))ix.push(...[a,b,c,b,d,c].map(put))}
    return {name,v,ix,pos:new Float32Array(v.length*2),mask:new Float32Array(v.length)}}
  // 디딜 때의 윤곽에서 뻗을 때의 윤곽으로: 투명도가 아니라 자르는 선을 옮긴다. 엉덩이 쪽은 허벅지가 돌아간 뒤에 따라간다
  const lag=P=>.7*ss(.3,.7,P.c)*(1-ss(0,.45,P.f));   // 웅크릴 때 몸 그림의 어깨가 앞다리를 덜 따라가는 몫
  function moved(name,o,f,late){if(!o.e)return o.n;
    if(name==='near')return o.x<-62?o.base*ss(66,72,o.y):o.m*ss(82,88,o.y)*ss(-1,3,o.e[0]+44*(1-Math.min(1,late*2.5))+60*(1-ss(-62,-46,o.x)));   // 앞다리를 덜 따라가는 만큼 몸에 남은 윗다리를 배의 선까지 걷는다. 허벅지는 다리와 똑같이 움직이므로 무릎 아래까지 받쳐 둔다
    if(name==='farForeTop'){const L=mix(52,124,ss(0,1,f));return o.e[0]*(1-ss(L-17,L+17,o.y))}   // 가슴 앞으로 나오는 경계를 다리를 따라 올린다. 반투명하게 겹치면 흰 가슴이 회색이 된다
    const d=o.e[0];if(o.x>=-40)return 0;
    return name==='hind'?ss(-3,mix(1,26,ss(low(56),low(92),o.y)),d)*(1-ss(82,150,o.y)):ss(-3,1,d)*(1-ss(192,202,o.y))*(h=>ss(h,h+4,o.y))(mix(107,128,ss(.02,.13,f)))}   // 허벅지 뒤쪽 털은 무릎에서 접지 않아 엉덩이 아래와 접힌 무릎 안쪽을 채운다. 다리가 펴지면 단을 올려 감춘다
  function place(sh,P,tail){const id={hind:'nearHind',fore:'nearFore',hindBack:'nearHind',foreBack:'nearFore',farForeTop:'farFore'}[sh.name]||sh.name,b=P.b,off=Math.max(ss(0,.2,P.c),P.f),late=lag(P),back=sh.name.endsWith('Back')?Math.min(1,off*12):sh.name==='farForeTop'?+(P.f>0):1;let T;   // off: 서 있을 때는 원화 그대로 겹치고, 움직이기 시작하면 다리와 머리를 뗀 몸으로 바꾼다
    if(sh.name==='tail'){   // 꼬리는 밑동에서부터 끝으로 갈수록 더 돌아간다. 마디 길이는 그대로다
      const n=TAIL.length-1,r=tail||TAIL,o=[P.S(...r[0])],A=[];for(let i=0;i<n;i++){const t=i/(n-1),q=o[0][2]+b.tail*rad*(.2+.8*t),[dx,dy]=turn(r[i+1][0]-r[i][0],r[i+1][1]-r[i][1],q);o.push([o[i][0]+dx,o[i][1]+dy]);A.push(wrap(dir(o[i],o[i+1])-dir(TAIL[i],TAIL[i+1])))}
      T={o,node:[o[0][2],...A.slice(1).map((a,i)=>(a+A[i])/2),A.at(-1)]}}
    const onHead=headAt(P.S,b),bodyAt=(x,y)=>{const q=P.S(x,y),w=bend(x,y),h=onHead(x,y);return [mix(q[0],h[0],w),mix(q[1],h[1],w)]};
    sh.v.forEach((o,k)=>{let q;sh.mask[k]=mix(o.m,moved(sh.name,o,P.f,late),sh.name==='farForeTop'||sh.name==='hindBack'?1:off)*back*(sh.name==='near'&&off?o.stub*o.nape:1);
      if(REST[id]){q=legPoint(id,P,o.x,o.y,sh.name==='hindBack'?ss(.2,.48,P.f):1);if(!P.f){const m=Math.min(o.y,REST[id][3][1]-6);if(q[1]<m)q[1]=m-7*(1-Math.exp((q[1]-m)/9))}}   // 디딘 발은 바닥에서 둥글게 눌린다. 한 줄로 자르면 발꿈치가 납작해진다
      else if(id==='head')q=onHead(o.x,o.y);
      else{q=P.S(o.x,o.y);if(o.bend){const h=onHead(o.x,o.y);q=[mix(q[0],h[0],o.bend),mix(q[1],h[1],o.bend)]}if(o.limb&&off)for(const [i,id] of ['nearFore','nearHind'].entries()){const [w,x]=o.limb[i];if(w){const h=legPoint(id,P,x,o.y),e=bodyAt(x,o.y);const k=w*off*(i?1:1-late);q=[q[0]+(h[0]-e[0])*k,q[1]+(h[1]-e[1])*k]}}if(o.tail){const [,i,t,dx,dy]=o.tail,a=mix(T.node[i],T.node[i+1],t),[ex,ey]=turn(dx,dy,a);q=[mix(T.o[i][0],T.o[i+1][0],t)+ex,mix(T.o[i][1],T.o[i+1][1],t)+ey]}}
      sh.pos[k*2]=X0+q[0]*K;sh.pos[k*2+1]=Y0-q[1]*K})}
  leapRig.UP??=(()=>{let a=.4,b=1.2;for(let i=0;i<40;i++){const m=(a+b)/2;ss(.4,1.2,m)<HALF?a=m:b=m}return (a+b)/2})();
  return {pose,sheet,place,ORDER,REST,LEN,ids,K,X0,Y0,G};
}
// 가까운 앞발이 닿는 점: [시각, 앞으로, 위로](칸)
leapRig.fore=(R,U)=>{const L=leapRig(R),q=[];for(let i=0;i<=16;i++){const p=1.7+i*.01,J=L.pose(p).legs.nearFore[3],o=L.REST.nearFore[3];q.push([p,(J[0]+34)*U,(J[1]-o[1])*U])}return q};

// ---- 랄: 새 아이의 rig가 없고 확정된 걷기 화면(walkR45·walkL45)이 관절과 그림 층을 갖고 있다. 그 값을 읽어 같은 모양으로 바꾼다
// 털과 이어지는 자리(가슴·배·꼬리 밑동·무릎·먼 다리 폭)만 원화마다 달라 따로 적는다. 자세와 박자는 다른 아이와 같다
const SEAMS={
  R:{chest:[[48,108],[64,122],[78,142],[90,166],[104,190]],rump:3,knee:9,fly:[[-84,117],[-66,104],[-46,94],[-22,90],[6,94],[30,101]],belly:[[-98,116],[-82,106],[-66,92],[-44,87],[-20,89],[6,94],[30,101]],far:{Fore:[23,23,23,30],Hind:[34,28,25,30]}},
  L:{chest:[[48,108],[64,122],[78,142],[90,166],[104,190]],rump:3,rim:6,root:15,free:16,knee:13,fly:[[-84,117],[-66,104],[-46,94],[-22,90],[6,94],[30,101]],belly:[[-98,116],[-82,106],[-66,92],[-44,87],[-20,89],[6,94],[30,101]],far:{Fore:[31,28,23,30],Hind:[27,22,23,30]}}};
function walkRig(F,side){const K=F.k,X=F.J.fore[0][0],u=p=>[(p[0]-X)/K,(F.sole-p[1])/K],leg=(k,s)=>{const J=F.J[k].map(p=>u([p[0]+s[0],p[1]+s[1]]));if(k==='fore'){const a=J[2],b=J[3],g=(a[1]-b[1]-10)/(a[1]-b[1]);J[3]=[a[0]+(b[0]-a[0])*g,a[1]+(b[1]-a[1])*g]}return J};
  const legs={nearFore:leg('fore',[0,0]),nearHind:leg('hind',[0,0]),farFore:leg('fore',F.farShift.fore),farHind:leg('hind',F.farShift.hind)};
  return {leap:SEAMS[side],W:F.W,H:F.H,K,at:{near:[X-34*K,F.sole-6*K]},rig:{tail:F.tail.map(u),ground:0,tailWidth:23,motion:{tail:{degrees:-F.w.sway*180/Math.PI,seconds:2.6,lag:1.3}}},state:()=>({legs})}}
// 먼 다리는 몸에 가려졌던 윗부분이 그림에 없다. 다리 폭이 다 차는 줄을 찾아 같은 다리의 털을 위로 접어 잇는다. 새 그림이 아니다. a: RGBA 배열
function foldLeg(a,w,h,up){for(const [x0,x1] of [[0,w>>1],[w>>1,w]]){const n=[];for(let y=0;y<h;y++){let c=0;for(let x=x0;x<x1;x++)c+=a[(y*w+x)*4+3]>240;n.push(c)}
    let y=0;while(n[y]<8)y++;while(y<h/2&&n[y]<.985*Math.max(...n.slice(y,y+20)))y++;y+=6;
    for(let j=1;j<=up&&y-j>=0;j++)for(let x=x0;x<x1;x++)for(let c=0;c<4;c++)a[((y-j)*w+x)*4+c]=y+j<h?a[((y+j)*w+x)*4+c]:0;for(let j=0;j<y-up;j++)for(let x=x0;x<x1;x++)a[(j*w+x)*4+3]=0}
  return a}
Object.assign(exports,{leapRig,ORDER,SEAMS,walkRig,foldLeg});

// ---- 초원에 얹기. patch(file,text). cat-meadow-tower.cjs(와 잼잼 도약) 다음에 부른다
exports.patch=(file,text)=>{const one=(a,b)=>{const n=text.split(a).length-1;if(n!==1)throw Error('공통 도약 '+file+' '+n+'곳: '+a.slice(0,90));text=text.replace(a,()=>b)};
  if(file==='meadow/cat-meadow.js'){
    one("const LAYERS=['under'",leapRig+"\nleapRig.fore="+leapRig.fore+";\n"+require('./cat-rig.cjs').tailAt+"\nconst LEAPT="+JSON.stringify(ORDER.map(k=>'leap-'+k))+";\nconst LAYERS=[...LEAPT,'under'");
    one("  const rig={\n","  const leaps={},leapKind=left=>left&&pack.diagL?'diagL':'diag';let still=false,awake=false;\n  const leapOf=(kind,c)=>leaps[kind]??=(()=>{const R=kinds[kind],L=leapRig(R),layers=pack[kind].layers,mats={};\n"
     +"    const mat=k=>{const o=R.mesh[k].material,m=o.clone(),f=o.fragmentShader,e=/gl_FragColor=([^;]+);(?=\\s*\\}\\s*$)/;if(!e.test(f))throw Error('공통 도약: 털 그리는 코드의 형식이 다름');\n"
     +"      m.vertexShader=o.vertexShader.replace('varying vec2 v;','attribute float w;varying float vw;varying vec2 v;').replace('v=q;','v=q;vw=w;');m.fragmentShader=f.replace('varying vec2 v;','varying float vw;varying vec2 v;').replace(e,'gl_FragColor=($1)*vw;');m.uniforms={...o.uniforms,b:{value:0},fit:{value:new THREE.Vector4()}};if(m.uniforms.cut)m.uniforms.cut={value:0};return m};\n"
     +"    const list=L.ORDER.map(([name,k])=>{const s=L.sheet(name,layers[k].box),g=new THREE.BufferGeometry(),dyn=(a,n)=>{const b=new THREE.BufferAttribute(a,n);b.setUsage(THREE.DynamicDrawUsage);return b};g.setAttribute('p',dyn(s.pos,2));g.setAttribute('q',new THREE.BufferAttribute(new Float32Array(s.v.flatMap(o=>[o.X,o.Y])),2));g.setAttribute('w',dyn(s.mask,1));g.setIndex(s.ix);\n"
     +"      const m=new THREE.Mesh(g,mats[k]??=mat(k));m.name='leap-'+name;m.frustumCulled=false;m.visible=false;all.push(m);c.grp.add(m);return [s,m]});\n"
     +"    let rise=true;return {L,mats,draw(p,s,flip,land,ty){if(p<1.65)rise=true;else if(p>1.85)rise=false;const P=L.pose(p,land,rise&&!land),tail=tailAt(R.rig,s.tail);for(const [q,m] of list){L.place(q,P,tail);m.geometry.attributes.p.needsUpdate=m.geometry.attributes.w.needsUpdate=true;m.visible=true}for(const k in mats){mats[k].uniforms.b.value=s.blink;mats[k].uniforms.fit.value.set(R.at.near[0],R.at.near[1]+ty*R.K,U/R.K,flip)}}}})();\n"
     +"  // 캣타워가 묻는 것: 그쪽을 보고 다 섰는지, 앞발이 닿는 점(칸), 서기에서 반쯤 편 자세와 같은 시각\n"
     +"  const leap={ready:(side,c)=>now==='stand'&&!shut&&wink===0&&!!leapOf(leapKind(side==='L'),c),standing:side=>still&&view===(side==='L'?104:108),fore:side=>leapRig.fore(kinds[leapKind(side==='L')],U),get up(){return leapRig.UP}};\n"
     +"  const rig={\n    leap,\n");
    one("      for(const m of all)m.visible=false;\n","      still=amount===0&&now==='stand'&&!shut&&wink===0;const jump=c.hop?.leap;if(!(s.blink>.02))awake=!!jump;if(awake)s.blink=0;   // 뛰는 동안에는 깜빡임을 쉰다. 이미 감던 눈은 마저 뜨고, 내려서면 다음 깜빡임부터 잇는다\n      for(const m of all)m.visible=false;\n");
    one("let tx=0,ty=0;","let tx=0,ty=show==='stand'?(c.perched||0)*14:0;");   // 걷기 그림은 앞발이 기준선보다 6 아래에 있어 공룡 위에서는 앞 테두리에 가린다. 그만큼 올려 세운다
    one("else if(show==='stand')for(const k of order){","else if(show==='stand'&&jump)leapOf(side(pack,view),c).draw(jump.t,s,flip,jump.land,ty);\n      else if(show==='stand')for(const k of order){");
  }
  if(file==='nyangdongsan.html'){
    one("function spring(c,dt){\n","/* 새 아이·사진 아이는 걷기 그림의 관절로 뛴다(cat-meadow-leap.cjs). 아이 이름을 적지 않으므로 새로 들어온 아이도 같은 길로 온다 */\nconst rigLeaps=new WeakMap(),leapsOf=c=>LEAPS[c.art.id]??(c.art.rig?.leap&&(rigLeaps.get(c.art.rig)??(o=>(rigLeaps.set(c.art.rig,o),o))({fore:{R:c.art.rig.leap.fore('R'),L:c.art.rig.leap.fore('L')},up:c.art.rig.leap.up})));\nfunction spring(c,dt){\n  const rig=c.art.rig?.leap;\n");
    one("const ready=c.code.leapReady(side);","const ready=rig?rig.ready(side,c):c.code.leapReady(side);");
    one("c.view===open&&c.code.shown==='walk'+side+'45'&&ready)h.s=0;else if(h.t>2.5&&","c.view===open&&(rig?rig.standing(side):c.code.shown==='walk'+side+'45')&&ready)h.s=0;else if(!rig&&h.t>2.5&&");
    one("h.look+=dt;const loaf=c.code.has('loaf'+side);","h.look+=dt;if(rig){if(h.look>LOOK){c.hop=null;h.then()}return}const loaf=c.code.has('loaf'+side);");
    one("h.back=c.code.has('scratch'+side)","h.back=!rig&&c.code.has('scratch'+side)");
    one("p=mid<0?1.6999-.022*(s<S.sink?ease(s/S.sink):1-ease((s-S.sink)/S.back)):LEAPS[c.art.id].up-(LEAPS[c.art.id].up-.4)*ease(mid/S.rise)","const top=leapsOf(c).up;p=mid<0?1.6999-.022*(s<S.sink?ease(s/S.sink):1-ease((s-S.sink)/S.back)):top-(top-.4)*ease(mid/S.rise)");
    one("c.wink={u:0};c.view=c.nextView=open}","c.wink=rig?null:{u:0};c.view=c.nextView=open}");
    one("if(!c.hop.old&&c.code?.leapReady&&LEAPS[c.art.id])return spring(c,dt);","if(!c.hop.old&&(c.art.rig?.leap||c.code?.leapReady&&LEAPS[c.art.id]))return spring(c,dt);");
    one("fore=LEAPS[c.art.id].fore,","fore=leapsOf(c).fore,");
  }
  return text};
