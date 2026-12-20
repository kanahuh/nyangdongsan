/* ===== 냥동산 고양이 v6 — 잉크 털 뭉치 스타일 =====
   pose5의 자세 실루엣 위에 털을 수만 가닥 그어서 스프라이트 이미지를 만든다(한 번만 생성 후 캐시). */
(function(){
const S=2,W=200*S,H=160*S;
const cache={};
function seeded(str){let h=1779033703^str.length;for(let i=0;i<str.length;i++){h=Math.imul(h^str.charCodeAt(i),3432918353);h=h<<13|h>>>19}
  return()=>{h=Math.imul(h^h>>>16,2246822507);h=Math.imul(h^h>>>13,3266489909);return((h^=h>>>16)>>>0)/4294967296}}
const hex=h=>{const n=parseInt(h.slice(1),16);return[(n>>16)&255,(n>>8)&255,n&255]};
const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const clamp=v=>Math.max(0,Math.min(255,v|0));

/* 털색 정의: base(몸), dark(얼굴·발끝 등 짙은 곳), light(배·가슴), 무늬 */
const LOOKS={
  black:{n:'흑묘',base:'#3a393f',dark:'#141317',light:'#6a686f',eyes:'green'},
  grey:{n:'회색이',base:'#7d7d84',dark:'#3d3d44',light:'#b9b9bf',eyes:'green'},
  point:{n:'포인트(샴)',base:'#e2ded8',dark:'#2c2a2e',light:'#f4f2ee',points:true,eyes:'white'},
  white:{n:'백묘',base:'#efede8',dark:'#b9b7b4',light:'#fbfaf7',eyes:'green'},
  /* 곤지 전용(생김새 고르기 목록에는 넣지 않음): 이마 가운데서 코까지 넓어지는 흰 ㅅ자, 눈 주위 검은 가면, 흰 주둥이·가슴·배·네 다리, 분홍 코, 연두빛 눈 */
  gonji:{n:'곤지',base:'#232227',dark:'#0f0e11',light:'#3a3940',white:'#f6f4ef',eyes:'green',eyeC:'#b5c27e',tux:2,custom:1},
  tuxedo:{n:'턱시도',base:'#2a292e',dark:'#121114',light:'#424047',white:'#f4f2ee',eyes:'green',tux:1},
  cheese:{n:'치즈태비',base:'#e3a05c',dark:'#a85f2a',light:'#f5d2a6',stripe:'#b8692e',white:'#f7efe4',eyes:'green'},
  mackerel:{n:'고등어',base:'#9a9ca3',dark:'#4f5159',light:'#c9cad0',stripe:'#55575f',white:'#f2f1ee',eyes:'green'},
  mackerelBlaze:{n:'고등어(콧등 흰 줄)',base:'#9a9ca3',dark:'#4f5159',light:'#c9cad0',stripe:'#55575f',white:'#f2f1ee',eyes:'green',blaze:1},
  cheeseBlaze:{n:'치즈태비(콧등 흰 줄)',base:'#e3a05c',dark:'#a85f2a',light:'#f5d2a6',stripe:'#b8692e',white:'#f7efe4',eyes:'green',blaze:1},
  calico:{n:'삼색이',base:'#f2efe9',dark:'#c9c4bc',light:'#fbfaf7',patches:['#d98a46','#2f2d33'],eyes:'green'},
  /* 카오스(랄 사진 기준): 검정 바탕에 주황 얼룩, 얼굴 비대칭(고양이 오른쪽 눈만 검은 패치·반대쪽은 주황 줄무늬), 흰 주둥이·턱·작은 턱받이, 네 발 흰 양말, 연두 눈 */
  chaos:{n:'카오스',base:'#2c2522',dark:'#151110',light:'#4a3a30',orange:'#c9823f',orangeD:'#9a5a26',white:'#f6f1ea',eyes:'green',eyeC:'#b7c98c',tort:1,whisk:1},
  cream:{n:'크림',base:'#ecd9bd',dark:'#c4a47e',light:'#f8eedf',eyes:'green'}
};

function loadImg(src){return new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src=src})}

/* S4c 독립 시험. 기존 LOOKS 목록과 저장된 기본 무늬에는 손대지 않는다.
   허용한 특징만 새 객체로 복사한다. 이름·입력 순서·다른 아이의 설정은 그림에 관여하지 않는다. */
const profileCache=new Map();
function profileSpec(pose,{coat,body:b,fur:f},direction){
  const num=(n,lo,hi)=>{
    if(!Number.isFinite(n)||n<lo||n>hi)throw RangeError('체형·무늬 값이 시험 범위를 벗어났습니다');
    return n;
  };
  const color=c=>{
    if(typeof c!=='string'||!/^#[0-9a-f]{6}$/i.test(c))throw Error('색은 #RRGGBB 형식입니다');
    return c.toLowerCase();
  };
  const side=s=>{
    if(s!=='left'&&s!=='right')throw Error('몸 기준 좌우를 지정해 주세요');
    return s;
  };
  if(coat!=='tuxedo'||!['sit','walkA','walkB','curl'].includes(pose))throw Error('지원하지 않는 무늬 또는 자세');
  if(pose==='sit'&&direction!=='front')throw Error('앉기는 정면만 지원합니다');
  const dir=pose==='sit'?1:side(direction)==='right'?1:-1;
  const limb=v=>[num(v[0],19,26),num(v[1],19,26),num(v[2],5,11)];
  const body={head:num(b.head,.8,1.06),back:num(b.back,58,76),depth:num(b.depth,20,28),
    fore:limb(b.fore),hind:limb(b.hind),tail:num(b.tail,58,78),tailWidth:num(b.tailWidth,7,10)};
  const {blaze:z,sleeves:s,heel:h}=f;
  const fur={base:color(f.base),white:color(f.white),eyes:color(f.eyes),
    blaze:{offset:num(z.offset,-6,6),width:num(z.width,1,5),start:num(z.start,-17,-8),muzzle:num(z.muzzle,12,21)},
    brows:num(f.brows,0,1),bib:num(f.bib,10,18),sleeves:{left:num(s.left,0,.75),right:num(s.right,0,.75)},sock:num(f.sock,.1,.8),
    heel:h===null?null:{side:side(h.side),width:num(h.width,.1,.45)}};
  const look={...LOOKS[coat],base:fur.base,white:fur.white,eyeC:fur.eyes,whisk:true};
  return {body,fur,dir,look};
}
async function renderProfile(pose,profile,direction=pose==='sit'?'front':'right'){
  const spec=profileSpec(pose,profile,direction);
  const key=JSON.stringify(['profile1',pose,direction,spec,window.__eyeMode||'']);
  if(profileCache.has(key))return profileCache.get(key);
  const data=await render(pose,'tuxedo',false,'full',spec);
  if(profileCache.size>=24)profileCache.delete(profileCache.keys().next().value);
  profileCache.set(key,data);
  return data;
}

async function render(pose,lookKey,long=false,part='full',profile=null){
  const key=pose+'|'+lookKey+(long?'|L':'')+'|'+part+'|'+(window.__eyeMode||'')+'|v42';if(!profile&&cache[key])return cache[key];
  // 부분 수정 시 다른 부위의 털결은 그대로 둔다.
  const L=profile?profile.look:LOOKS[lookKey],G=NyangPose5.geom(pose,profile?.body,profile?.dir);
  const R=seeded(profile?key+'|'+profile.dir:key);
  /* 앞발을 얼굴 앞으로 든 자세: 몸(올린 발 제외)과 올린 발을 따로 그린 뒤, 발을 위에 얹음 → 얼굴과 발이 섞이지 않음 */
  if(G.hasOver&&(part==='full'||part==='body')){
    const [bi,oi]=await Promise.all([render(pose,lookKey,long,part==='full'?'base':'basebody'),render(pose,lookKey,long,'over')].map(p=>p.then(loadImg)));
    const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.drawImage(bi,0,0);
    const C0=hex(L.base),dk=(C0[0]+C0[1]+C0[2])/3<110;
    const t=document.createElement('canvas');t.width=W;t.height=H;const tx=t.getContext('2d');
    let arm=oi;if(dk){   /* 어두운 털: 앞에 든 발이 얼굴과 섞이지 않게 살짝 밝게 + 진한 그늘 */
      const a2=document.createElement('canvas');a2.width=W;a2.height=H;const ax=a2.getContext('2d');ax.drawImage(oi,0,0);ax.globalCompositeOperation='source-atop';
      const lg=ax.createLinearGradient(0,0,W*.25,-H*.25);ax.fillStyle='rgba(255,255,255,.13)';ax.fillRect(0,0,W,H);arm=a2}
    tx.filter=`drop-shadow(0 0 ${(dk?1.6:1.1)*S}px rgba(${dk?'0,0,0,1':'70,50,40,.5'}))`;tx.drawImage(arm,0,0);if(dk)tx.drawImage(arm,0,0);tx.filter='none';
    /* 팔꿈치 쪽은 그림자까지 함께 서서히 투명 → 몸과 이음새 없이 이어짐 */
    {const r0=G.legs.find(l=>l.over).pts[0],g=tx.createRadialGradient(r0[0]*S,r0[1]*S,3*S,r0[0]*S,r0[1]*S,10*S);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,1)');
     tx.globalCompositeOperation='destination-in';tx.fillStyle=g;tx.fillRect(0,0,W,H)}
    x.drawImage(t,0,0);
    if(G.head.tongue){const Hd=G.head,hs=(Hd.s||1)*S,o2=Hd.off||0;x.save();x.translate(Hd.x*S,Hd.y*S);x.rotate((Hd.rot||0)*Math.PI/180);x.scale(hs,hs);
      x.translate(o2*1.1+2.2,11.6);x.rotate(-.5);x.beginPath();x.moveTo(-2.4,-.6);x.quadraticCurveTo(-2.6,2.6,0,3);x.quadraticCurveTo(2.8,2.8,2.6,-.6);x.closePath();
      x.fillStyle='#e8798f';x.fill();x.beginPath();x.moveTo(0,-.2);x.lineTo(0,1.8);x.strokeStyle='rgba(160,60,80,.5)';x.lineWidth=.45;x.stroke();x.restore()}
    const url=c.toDataURL('image/webp',.92);cache[key]=url;return url}
  const OVER=part==='over',LG=G.hasOver?G.legs.filter(l=>OVER?l.over:!l.over):G.legs;
  /* 1) 실루엣 마스크 */
  const img=await loadImg('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(part.startsWith('flick:')?G.svgFlick(+part.slice(6)):part==='tail'?G.svgTail:OVER?G.svgOver:(part==='body'||part==='basebody')?G.svgBody:G.svg));
  const m=document.createElement('canvas');m.width=W;m.height=H;const mx=m.getContext('2d');mx.drawImage(img,0,0,W,H);
  const md=mx.getImageData(0,0,W,H).data;
  const b=document.createElement('canvas');b.width=W;b.height=H;const bx=b.getContext('2d');bx.filter=`blur(${7*S}px)`;bx.drawImage(m,0,0);
  const bd=bx.getImageData(0,0,W,H).data;
  const A=(x,y)=>{x=x|0;y=y|0;return x<0||y<0||x>=W||y>=H?0:md[(y*W+x)*4+3]/255};
  const Bl=(x,y)=>{x=x|0;y=y|0;return x<0||y<0||x>=W||y>=H?0:bd[(y*W+x)*4+3]/255};
  /* 꼬리 위의 점들 */
  let tailPts=[];
  const tailD=part.startsWith('flick:')?G.flickD(+part.slice(6)):part==='tail'?(G.tailL||G.tail):G.tail;
  if(tailD){const ns='http://www.w3.org/2000/svg',sv=document.createElementNS(ns,'svg'),pa=document.createElementNS(ns,'path');pa.setAttribute('d',tailD);sv.appendChild(pa);
    sv.style.position='absolute';sv.style.width=0;sv.style.height=0;document.body.appendChild(sv);const len=pa.getTotalLength();
    for(let i=0;i<=20;i++){const p=pa.getPointAtLength(len*i/20);tailPts.push([p.x*S,p.y*S,i/20])}sv.remove()}
  const hx=G.head.x*S,hy=G.head.y*S,hr=24*S*(G.head.s||1);
  const ends=LG.map(l=>l.pts[l.pts.length-1]).map(([x,y])=>[x*S,y*S]);
  const hrot=(G.head.rot||0)*Math.PI/180,hs=(G.head.s||1)*S;
  const esh=(G.head.off||0)*.35;
  const earT=[[-16.5+esh,-30],[16.5+esh,-30]].map(([ex,ey])=>[hx+(ex*Math.cos(hrot)-ey*Math.sin(hrot))*hs,hy+(ex*Math.sin(hrot)+ey*Math.cos(hrot))*hs]);
  const nearEar=(x,y)=>Math.min(...earT.map(([ex,ey])=>Math.hypot(x-ex,y-ey)))/(11*S);
  const hco=Math.cos(hrot),hsi=Math.sin(hrot);
  const VIEW=G.view||'q';
  const earPts=VIEW==='side'?NyangPose5.EARS.side():NyangPose5.EARS.front(VIEW==='front'||VIEW==='back'?0:esh);
  const earMk=(inner,blur)=>{const cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');
    c.translate(hx,hy);c.rotate(hrot);c.scale(hs,hs);c.translate(esh,0);if(blur)c.filter=`blur(${blur}px)`;c.fillStyle='#fff';
    if(VIEW!=='front'&&VIEW!=='q')c.translate(-esh,0);
    if(inner&&VIEW==='back')return c.getImageData(0,0,W,H).data;   /* 뒤에서는 귀 안쪽이 안 보임 */
    earPts.forEach((p,i)=>{if(inner&&VIEW==='side'&&i===1)return;
      const cx=(p[0][0]+p[2][0]+p[4][0])/3,cy=(p[0][1]+p[2][1]+p[4][1])/3,k=inner?(VIEW==='side'?.5:.62):1;
      const q=p.map(([x,y])=>[cx+(x-cx)*k+(inner&&VIEW==='side'?2:0),cy+(y-cy)*k+(inner?2:0)]);
      c.beginPath();c.moveTo(...q[0]);c.quadraticCurveTo(...q[1],...q[2]);c.quadraticCurveTo(...q[3],...q[4]);c.closePath();c.fill()});
    return c.getImageData(0,0,W,H).data};
  const emD=earMk(false,0),ipD=earMk(true,1.6*S/hs);
  const EM=(x,y)=>{x=x|0;y=y|0;return x<0||y<0||x>=W||y>=H?0:emD[(y*W+x)*4+3]/255};
  const IPm=(x,y)=>{x=x|0;y=y|0;return x<0||y<0||x>=W||y>=H?0:ipD[(y*W+x)*4+3]/255};
  const hloc=(x,y)=>{const dx=x-hx,dy=y-hy;return [(dx*hco+dy*hsi)/hs,(-dx*hsi+dy*hco)/hs]};
  const segD=(px,py,x1,y1,x2,y2)=>{const dx=x2-x1,dy=y2-y1,l2=dx*dx+dy*dy||1;let u=((px-x1)*dx+(py-y1)*dy)/l2;u=Math.max(0,Math.min(1,u));return Math.hypot(px-x1-dx*u,py-y1-dy*u)};
  const polyD=(px,py,pts)=>{let d=1e9;for(let i=0;i<pts.length-1;i++)d=Math.min(d,segD(px,py,...pts[i],...pts[i+1]));return pts.length===1?Math.hypot(px-pts[0][0],py-pts[0][1]):d};
  /* 앞다리/뒷다리 구분: 가슴에 가까운 쪽이 앞다리 */
  const chestP=G.chest?[G.chest[0],G.chest[1]]:[G.head.x,G.head.y+20],rearP=(G.spine&&G.spine[0])||[cx/S,cy/S];
  const legInfo=LG.map(l=>{const p0=l.pts[0];return {pts:l.pts,dir:l.dir,rot:l.rot,ws:l.ws,front:Math.hypot(p0[0]-chestP[0],p0[1]-chestP[1])<Math.hypot(p0[0]-rearP[0],p0[1]-rearP[1])}});
  /* 턱시도 흰 무늬 (사진 기준): 이마-코 흰 줄, 주둥이·턱, 넓은 가슴, 앞다리 전체, 뒷발 */
  /* 턱시도 점: 왼쪽 뒷다리 아래쪽 뒤편에 검은 점 하나 (보는 방향 따라 가까운/먼 다리) */
  const tuxSpot=(()=>{if(profile||!L.tux||L.tux===2||VIEW==='back')return null;const rr=legInfo.filter(l=>!l.front&&l.pts.length>1);if(!rr.length)return null;
    let leg;if(VIEW==='front'){leg=rr.reduce((a,b)=>a.pts[0][0]>b.pts[0][0]?a:b)}
    else{const dir=(legInfo.find(l=>l.front)||rr[0]).dir||1;const want=dir<0;   /* 오른쪽을 보면 왼쪽=가까운 다리, 왼쪽을 보면 먼 다리 */
      const c=rr.filter(l=>!!(LG.find(g=>g.pts===l.pts)||{}).far===want);leg=c.length?c[0]:rr[0]}
    const P=leg.pts,f=VIEW==='front'?.5:.72,i=Math.min(P.length-2,Math.floor((P.length-1)*f)),u=(P.length-1)*f-i;
    const mx=P[i][0]+(P[i+1][0]-P[i][0])*u,my=P[i][1]+(P[i+1][1]-P[i][1])*u;
    const wd=((leg.ws||[12])[Math.min(i+1,(leg.ws||[12]).length-1)])*.5;const back=VIEW==='front'?1:-((legInfo.find(l=>l.front)||leg).dir||1);
    return [mx+back*wd*.5,my,2.5]})();
  // 한쪽 뒤꿈치 뒤 가장자리만 칠한다. 반대쪽에서 본 안쪽과 접힌 뒷발에는 그리지 않는다.
  const marked=profile&&LG.find(l=>!l.fore&&!l.far&&l.side===profile.fur.heel?.side);
  const heel=marked&&marked.pts[2];
  function profileWhite(x,y){
    const {fur,dir,body}=profile,px=x/S,py=y/S,[lx,ly]=hloc(x,y);
    const soft=d=>1-ss(-.8,.8,d);
    const f=fur.blaze,o=G.head.off||0;
    const headD=Math.hypot(lx/25,ly/20);
    if(headD<1.02){
      // 이마의 축을 콧등까지 이어 눈높이에서 좌우가 자연스럽게 좁아지게 한다.
      const t=ss(f.start,6,ly),center=o*(.72+.28*t)+f.offset*(1-t);
      const half=f.width*(.4+.75*t)+Math.max(0,ly-1)*.65;
      const stripe=soft(Math.abs(lx-center)-half)*ss(f.start-1,f.start+1,ly);
      const muzzle=soft(10*(Math.hypot((lx-o)/f.muzzle,(ly-12)/8.1)-1));
      const eye=Math.hypot((Math.abs(lx-o)-(9-1.62*Math.abs(o)/9))/5,(ly-1)/4);
      return Math.max(stripe,muzzle)*ss(.85,1.18,eye);
    }
    // 꼬리가 앞발을 가릴 때 다리 무늬를 덮는다.
    for(const [tx,ty] of tailPts)if((x-tx)**2+(y-ty)**2<((G.tw/2+.5)*S)**2)return 0;
    const ch=G.chest;
    const chestY=ch[1]+body.depth*.67;
    let white=soft(segD(px,py,G.head.x+o*.65,G.head.y+10,ch[0],chestY)-fur.bib);
    if(VIEW==='front'){
      // 어깨 무늬는 가슴 옆선과 이어진다. 위팔의 검은색을 흰 가슴 안에 고립시키지 않는다.
      for(const leg of LG){
        const side=leg.side==='left'?1:-1;
        const [ax,ay]=leg.pts[0];
        if(fur.sleeves[leg.side]>0){
          const shoulder=segD(px,py,ax,ay,ax+side*11,ay-13);
          white*=ss(6.3,8,shoulder);
        }
      }
    }
    if(VIEW==='front'){
      white=Math.max(white,soft(Math.hypot((Math.abs(px-100)-body.depth)*.77,py-142)-5.8));
    }else if(LG.length){
      white=Math.max(white,soft(12*(Math.hypot((px-96)/(body.back*.48),(py-ch[1]-body.depth*.95)/(body.depth*.46))-1)));
    }
    // 가까운 다리가 겹친 먼 다리와 가슴을 덮는다. 마디 위 비율로 양말 경계를 지정한다.
    for(const leg of LG){
      const [a,,,d]=leg.pts;
      const distance=polyD(px,py,leg.pts),width=leg.fore?7.4:6.6;
      const paw=soft(Math.hypot(px-d[0]-leg.dir*1.4,py-d[1])-6);
      let cover=Math.max(paw,soft(distance-width));
      if(leg.far)cover*=ss(ch[1]+body.depth*.75,ch[1]+body.depth*.96,py);
      if(!cover)continue;
      const cut=leg.fore?fur.sleeves[leg.side]:fur.sock;
      // 어깨를 감싸는 경계와 양말 끝은 다리 중심을 따라 휜다.
      const top=a[1]+(d[1]-a[1])*cut+1.5-.09*distance**2+.45*Math.sin(px*1.2);
      const sock=cut===0?1:Math.max(paw,ss(top-1.7,top+1.7,py));
      const base=leg.far?Math.max(white,sock):sock;
      white+=(base-white)*cover;
    }
    if(heel){
      const w=marked.ws[2],out=(heel[0]-px)*dir,dy=py-heel[1];
      const breadth=w*fur.heel.width;
      const edge=w*.5-breadth+.3*Math.sin(dy*2)+.26*dy;
      const patch=soft(Math.max(edge-out,out-w*.54,Math.abs(dy)-w*.31));
      white*=1-patch;
    }
    return white;
  }
  function tuxW(x,y){const w0=tuxW0(x,y);if(!tuxSpot||w0<=0)return w0;const d=Math.hypot(x/S-tuxSpot[0],y/S-tuxSpot[1]);return w0*ss(tuxSpot[2]-.8,tuxSpot[2]+.6,d)}
  function tuxW0(x,y){const px=x/S,py=y/S,o=G.head.off||0;const [lx,ly]=hloc(x,y);let w=0;
    const edge=(d)=>1-ss(-1.2,1.2,d);            /* d<0 안쪽 → 1, 경계 또렷하게 */
    if(VIEW==='back'){legInfo.forEach(l=>{const e=l.pts[l.pts.length-1];w=Math.max(w,edge(Math.hypot(px-e[0]-(l.dir||1)*2,py-e[1]-1.5)-6))});return w}
    if(VIEW==='side'){
      w=Math.max(w,edge(Math.max(9-lx,-ly-1)));                                   /* 주둥이·볼 아래 */
      w=Math.max(w,edge(Math.max(17-lx-(ly+12)*.25,-ly-13)));                     /* 콧등 흰 줄(옆에서 보면 얼굴 앞선) */
      if(ly>6&&ly<20)w=Math.max(w,edge((Math.hypot((lx+2)/22,ly/19)-1.02)*22)*edge(-2-lx));
      if(G.chest){const ch=G.chest,chin=[G.head.x+4,G.head.y+14];w=Math.max(w,edge(segD(px,py,chin[0],chin[1],ch[0],ch[1]+ch[3]*.5)-Math.max(ch[2],ch[3]*.55)*1.05))}
      legInfo.forEach(l=>{if(l.front||L.tux===2)w=Math.max(w,edge(polyD(px,py,l.pts)-6.5));else{const q=l.pts.slice(-2),r=((l.ws||[10]).slice(-1)[0])*.5+1;w=Math.max(w,edge(polyD(px,py,q)-r))}
        const e=l.pts[l.pts.length-1];w=Math.max(w,edge(Math.hypot(px-e[0]-(l.dir||1)*2.6,py-e[1]-1)-6.5))});
      if(sp.length>1){const [t,d]=spineParam(x,y);const i=Math.min(sp.length-2,Math.floor(t)),u=t-i;const sy=sp[i][1]+(sp[i+1][1]-sp[i][1])*u;if(y>sy&&Math.hypot((lx+2)/22,ly/19)>1.15)w=Math.max(w,edge((G.sr||18)*S*(L.tux===2?1.22:1.05)-d))}
      if(w>0&&tailPts.length){let td=1e9;tailPts.forEach(([tx,ty])=>{td=Math.min(td,Math.hypot(x-tx,y-ty))});w*=ss(((G.tw||10)*.5+.5)*S,((G.tw||10)*.5+3)*S,td)}
      return w}
    if(L.tux===2){   /* 곤지: 이마 가운데에서 시작해 눈 사이로 넓어지는 ㅅ자 → 코 아래 얼굴 전체 흰색, 눈 둘레·눈 밑은 검은 가면 */
      const cx0=lx-o*.9;
      /* 이마 흰 띠: 정수리는 검정, 눈썹 위에서 둥글고 뭉툭하게 시작해 거의 같은 폭으로 내려오다 눈 높이에서 눈 안쪽 끝까지, 눈 아래에서 양 볼로 퍼짐 */
      if(ly>-11.5&&ly<10){const half=ly<-9?2.8*Math.sqrt(Math.max(0,1-((ly+9)/2.5)**2)):2.8+(ly+9)*.16+Math.max(0,ly)*.55;w=Math.max(w,edge(Math.abs(cx0)-half))}
      w=Math.max(w,edge((Math.hypot((lx-o)/21,(ly-11)/8.2)-1)*10));
      const ef=1-Math.min(1,Math.abs(o)/9)*.18,mask=Math.min(...[-1,1].map(sd=>Math.hypot((lx-(sd*10.4*ef+o))/5.8,(ly-1.2)/4.4)));   /* 눈 둘레·눈 밑 검은 가면 */
      if(mask<1)w*=ss(.8,1,mask)}
    else{
    if(ly>-12&&ly<8){const half=.8+(ly+12)*.17;w=Math.max(w,edge(Math.abs(lx-o*.9)-half))}      /* 이마→코 흰 줄 */
    w=Math.max(w,edge((Math.hypot((lx-o)/13.5,(ly-11.2)/7.4)-1)*10));}                          /* 주둥이·볼 아래 */
    if(ly>8&&ly<19)w=Math.max(w,edge(Math.max(Math.abs(lx-o*.6)-(16-(ly-8)*.2),(Math.hypot(lx/25,ly/20)-1.02)*25)));                            /* 턱 아래 */
    if(G.chest){const ch=G.chest,chin=[G.head.x+o*.8,G.head.y+16*(G.head.s||1)];
      w=Math.max(w,edge(segD(px,py,chin[0],chin[1],ch[0],ch[1]+ch[3]*.5)-Math.max(ch[2],ch[3]*.55)*1.05));}
    legInfo.forEach(l=>{const e=l.pts[l.pts.length-1];{const wl=(l.ws||[10]).slice(-1)[0],r=(l.rot||0)*Math.PI/180,lx=2.6*(l.dir||1),ly=-2.8;
      const pc=[e[0]+lx*Math.cos(r)-ly*Math.sin(r),e[1]+wl*.32+lx*Math.sin(r)+ly*Math.cos(r)];
      w=Math.max(w,edge(Math.hypot(px-pc[0],py-pc[1])-(l.front?7:6.4)))}
      if(l.front||L.tux===2)w=Math.max(w,edge(polyD(px,py,l.pts)-(l.front?7.5:6.8)));else{const q=l.pts.slice(1),r=((l.ws||[12,10]).slice(1).reduce((a,b)=>a+b,0)/Math.max(1,(l.ws||[1,1]).length-1))*.5+1;w=Math.max(w,edge(polyD(px,py,q)-r))}
      });
    /* 배: 등선에서 멀리 아래쪽은 흰색 */
    if(VIEW==='q'&&sp.length>1){const [t,d]=spineParam(x,y);const i=Math.min(sp.length-2,Math.floor(t)),u=t-i;
      const sy=sp[i][1]+(sp[i+1][1]-sp[i][1])*u;if(y>sy&&Math.hypot(lx/25,ly/20)>1.15)w=Math.max(w,edge((G.sr||22)*S*(L.tux===2?1.3:1.12)-d))}
    /* 꼬리는 항상 검정 */
    if(w>0&&tailPts.length){let td=1e9;tailPts.forEach(([tx,ty])=>{td=Math.min(td,Math.hypot(x-tx,y-ty))});
      w*=ss(((G.tw||10)*.5+.5)*S,((G.tw||10)*.5+3)*S,td)}
    return w}
  /* 몸 무게중심 */
  let cx=0,cy=0,n=0;for(let y=0;y<H;y+=4)for(let x=0;x<W;x+=4)if(A(x,y)>.5){cx+=x;cy+=y;n++}cx/=n||1;cy/=n||1;
  const C={base:hex(L.base),dark:hex(L.dark),light:hex(L.light)};
  const sp=G.spine.map(([x,y])=>[x*S,y*S]);
  const spineParam=(x,y)=>{let best=1e9,t=0;for(let i=0;i<sp.length-1;i++){const [x1,y1]=sp[i],[x2,y2]=sp[i+1];const dx=x2-x1,dy=y2-y1,l2=dx*dx+dy*dy||1;
    let u=((x-x1)*dx+(y-y1)*dy)/l2;u=Math.max(0,Math.min(1,u));const px=x1+dx*u,py=y1+dy*u,d=(x-px)**2+(y-py)**2;if(d<best){best=d;t=(i+u)}}return [t,Math.sqrt(best)]};
  const vh=(i,j)=>{let h=(Math.imul(i,374761393)+Math.imul(j,668265263))|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
  const vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),fx=x-i,fy=y-j,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),a=vh(i,j),b=vh(i+1,j),c2=vh(i,j+1),d=vh(i+1,j+1);return a+(b-a)*u+(c2-a)*v+(a-b-c2+d)*u*v};
  const vfbm=(x,y)=>(vn(x,y)+vn(x*2.1+5,y*2.1+1)*.5+vn(x*4.3+9,y*4.3+3)*.25)/1.75;
  const noise=(x,y,f)=>Math.sin(x*f+1.3)*Math.cos(y*f*1.3+.7)+Math.sin((x+y)*f*.7+2.1)*.6;

  const ss=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)};
  const isDarkCoat=(C.base[0]+C.base[1]+C.base[2])/3<150;
  function tone(x,y){
    let c=C.base.slice();
    const depth=Bl(x,y);
    c=lerp(lerp(C.dark,C.base,.35),lerp(C.base,C.light,.55),ss(.3,.97,depth));
    if(isDarkCoat&&!L.white&&!L.tort){const dh0=Math.hypot(x-hx,y-hy)/hr;c=lerp(c,C.dark,Math.max(0,.55-dh0*.45))}
    /* 위쪽 밝게, 아래쪽 어둡게 */
    const v=(y-cy)/(H*.3);c=lerp(c,v<0?C.light:C.dark,Math.min(.2,Math.abs(v)*.2));
    const dh=Math.hypot(x-hx,y-hy)/hr;
    if(L.points){/* 얼굴·귀·발·꼬리가 짙은 포인트 */
      let w=Math.max(0,1-dh*.95);
      ends.forEach(([ex,ey])=>{w=Math.max(w,1-Math.hypot(x-ex,y-ey)/(16*S))});
      tailPts.forEach(([tx,ty,t])=>{w=Math.max(w,(1-Math.hypot(x-tx,y-ty)/(9*S))*(.4+t*.6))});
      c=lerp(c,C.dark,Math.min(1,w*1.25))}
    if(L.stripe){const [t,d]=spineParam(x,y);const band=Math.sin(t*9.5)*.5+.5;
      const hf=ss(1.05,1.45,dh);if(band>.62&&d<30*S&&hf>0)c=lerp(c,hex(L.stripe),.75*(1-d/(32*S))*hf);
      tailPts.forEach(([tx,ty,tt])=>{if(Math.hypot(x-tx,y-ty)<7*S&&Math.sin(tt*22)>.3)c=lerp(c,hex(L.stripe),.7*hf)})}
    if(L.patches){const nv=noise(x/S,y/S,.06);
      if(nv>.75)c=lerp(c,hex(L.patches[0]),.95);else if(nv<-.8)c=lerp(c,hex(L.patches[1]),.95)}
    if(L.tort){const OR=hex(L.orange),ORD=hex(L.orangeD);
      /* 몸: 둥글둥글 불규칙한 주황 얼룩 + 얼룩 안 붓결(털 방향 줄) + 검은 부분의 작은 주황 털 점. 꼬리는 거의 검정 */
      const px=x/S,py=y/S,f=vfbm(px*.055+3.1,py*.055+7.7),st=vn(px*.5+11,py*.13+5),fl=vn(px*.35+40,py*.35);
      let ow=ss(.46,.57,f)*(.75+.25*st)+ss(.74,.88,fl)*.4*(1-ss(.46,.57,f));
      if(part.startsWith('tail'))ow*=.2;else if(tailPts.length){let td=1e9;tailPts.forEach(([tx,ty])=>{td=Math.min(td,Math.hypot(x-tx,y-ty))});ow*=.2+.8*ss(((G.tw||10)*.5)*S,((G.tw||10)*.5+4)*S,td)}
      if(ow>0)c=lerp(c,lerp(ORD,OR,st),Math.min(.95,ow));
      if(!part.startsWith('tail')&&!OVER&&VIEW!=='back'){const [lx,ly]=hloc(x,y),o=G.head.off||0;
        if(VIEW==='side'){const inH=Math.hypot((lx+2)/22,ly/19);
          if(inH<1.08){const k=ss(-8,0,lx+(vn(ly*.4,3)-.5)*4)*(1-ss(.95,1.08,inH));let oc=lerp(ORD,OR,.4+.5*vn(lx*.5,ly*.3));
            if(ly<-4&&Math.sin(lx*.9+1)>.55)oc=lerp(oc,C.dark,.4);c=lerp(c,oc,k*.95)}}
        else{const inH=Math.hypot((lx-o)/25,ly/20);
          if(inH<1.1){const dx=lx-o,edgeN=(vn(ly*.35+2,dx*.1)-.5)*3.2,out=1-ss(.95,1.1,inH);
            /* 얼굴 가운데를 경계로: 보는 사람 왼쪽(고양이 오른쪽 눈 쪽) = 검정, 오른쪽 = 주황 + 이마 줄무늬 */
            /* 주황은 얼굴 안쪽만: 정수리·귀 쪽 가장자리는 검정으로 남겨 귀와 이어지지 않게 */
            const orW=ss(-3.2,-.6,dx+edgeN)*(1-ss(-12.5,-15.5,ly+edgeN*.6))*(1-ss(.8,.94,inH))*(1-.75*(1-ss(.7,1,Math.hypot((dx-14.5)/5.5,(ly+8)/5))));
            let oc=lerp(ORD,OR,.45+.45*vn(dx*.45+5,ly*.35));
            if(ly<-3&&Math.sin(dx*1.05+.8)>.5)oc=lerp(oc,C.dark,.42*ss(-3,-10,ly));
            c=lerp(c,lerp(C.dark,c,.25),(1-orW)*out*.85);c=lerp(c,oc,orW*out)}}}}
    if(part.startsWith('tail')){}
    else if(L.tort){let w=0;
      if(!OVER&&VIEW!=='back'){const [lx,ly]=hloc(x,y),o=G.head.off||0;
        if(VIEW==='side'){w=Math.max(w,1-ss(.75,1.05,Math.hypot((lx-21)/6.5,(ly-7)/5.2)));w=Math.max(w,1-ss(.75,1.05,Math.hypot((lx-15)/6,(ly-13)/3.2)))}
        else{w=Math.max(w,1-ss(.75,1.05,Math.hypot((lx-o+.6)/6.6,(ly-8.4)/4.6)));                    /* 코 둘레·주둥이 */
          w=Math.max(w,1-ss(.7,1.05,Math.hypot((lx-o+2.2)/1.9,(ly-2.6)/4.6)));                          /* 검은 패치 옆 콧등 흰 줄 */
          w=Math.max(w,1-ss(.75,1.05,Math.hypot((lx-o)/5.2,(ly-13.2)/3)))}                              /* 턱 */
        if(G.chest){const ch=G.chest,hs=G.head.s||1,chin=VIEW==='side'?[G.head.x+4,G.head.y+14]:[G.head.x+o*.8,G.head.y+16*hs],px=x/S,py=y/S;   /* 목·가슴 앞 흰 털(가장자리는 들쭉날쭉) */
          const d=segD(px,py,chin[0],chin[1],ch[0],ch[1]+ch[3]*.05)-Math.max(ch[2],ch[3]*.55)*.42+(vn(px*.28+2,py*.28+9)-.5)*3;w=Math.max(w,1-ss(-1.2,1.2,d))}
        if(VIEW==='q'&&sp.length>1){const [t,d]=spineParam(x,y);const i=Math.min(sp.length-2,Math.floor(t)),u=t-i;const sy=sp[i][1]+(sp[i+1][1]-sp[i][1])*u;   /* 배 아래쪽 흰 털 조금 */
          if(y>sy&&Math.hypot(lx/25,ly/20)>1.15)w=Math.max(w,1-ss(-1.2*S,1.2*S,(G.sr||22)*S*1.22+(vn(x/S*.3,y/S*.3)-.5)*5*S-d))*.9}
        if(w>0&&tailPts.length){let td=1e9;tailPts.forEach(([tx,ty])=>{td=Math.min(td,Math.hypot(x-tx,y-ty))});w*=ss(((G.tw||10)*.5+.5)*S,((G.tw||10)*.5+3)*S,td)}
        if(w>0)LG.forEach(l=>{if(l.pts.length>1){const q=l.pts.slice(1),r=((l.ws||[10]).slice(-1)[0])*.5+.5;w*=ss(r-1,r+1.5,polyD(x/S,y/S,q))}})}   /* 다리는 흰색 빼고(양말만) */
      LG.forEach(l=>{const e=l.pts[l.pts.length-1],wl=(l.ws||[10]).slice(-1)[0],r=(l.rot||0)*Math.PI/180,lx=1.3*(l.dir||1),ly=-3.6;     /* 네 발 흰 양말 */
        const pcx=e[0]+lx*Math.cos(r)-ly*Math.sin(r),pcy=e[1]+wl*.32+lx*Math.sin(r)+ly*Math.cos(r);
        w=Math.max(w,1-ss(5.6,7,Math.hypot(x/S-pcx,y/S-pcy)))});
      if(w>0)c=lerp(c,hex(L.white),Math.min(1,w*1.4))}
    else if(L.tux){const w=profile?profileWhite(x,y):tuxW(x,y);if(w>0)c=lerp(c,hex(L.white),w)}
    else if(L.white){const ch=G.chest;let w=0;
      if(ch&&!OVER){const dx=(x/S-ch[0])/ch[2],dy=(y/S-ch[1])/ch[3];w=Math.max(w,1-Math.hypot(dx,dy))}
      if(VIEW==='side'){const [lx,ly]=hloc(x,y);w=Math.max(w,1-Math.hypot((lx-15)/11,(ly-9)/8))}
      else if(VIEW!=='back'&&!OVER){const mdx=(x-hx-(G.head.off||0)*S)/(13*S),mdy=(y-hy-9*S)/(10*S);w=Math.max(w,1-Math.hypot(mdx,mdy))}
      LG.forEach(l=>{const e=l.pts[l.pts.length-1],wl=(l.ws||[10]).slice(-1)[0],r=(l.rot||0)*Math.PI/180,lx=1.3*(l.dir||1),ly=-3.3;
        const pcx=e[0]+lx*Math.cos(r)-ly*Math.sin(r),pcy=e[1]+wl*.32+lx*Math.sin(r)+ly*Math.cos(r);
        w=Math.max(w,1-ss(5.2,7.2,Math.hypot(x/S-pcx,y/S-pcy)))});
      if(w>0)c=lerp(c,hex(L.white),Math.min(1,w*1.5))}
    /* 귀 끝·발 끝 살짝 짙게 */
    if(!L.points){ends.forEach(([ex,ey])=>{const w=1-Math.hypot(x-ex,y-ey)/(10*S);if(w>0&&!L.white)c=lerp(c,C.dark,w*.25)})}
    /* 귀: 머리 밖으로 나온 부분만 서서히 귀 색으로 (경계선 없음) */
    if(!part.startsWith('tail')&&!OVER){const em=EM(x,y);if(em>0){const [lx,ly]=hloc(x,y);const out=(VIEW==='side'?ss(.86,1.04,Math.min(Math.hypot((lx+2)/22,ly/19),Math.hypot((lx-15)/10.5,(ly-7)/8))):ss(.86,1.04,Math.hypot((lx-esh*.3)/25,ly/20)))*em;
      if(out>0){const t=Math.max(0,Math.min(1,(-ly-10)/23));const eb=(L.tux||L.tort)?hex(L.base):c;let ec=L.points?lerp(eb,C.dark,.85):lerp(eb,C.dark,t*.3);
        const pw=IPm(x,y);if(pw>0)ec=(!isDarkCoat||L.white)&&!L.tux&&!L.tort?lerp(ec,[232,168,178],pw*.55):lerp(ec,[96,80,86],pw*.4);
        c=lerp(c,ec,out)}}}
    return c}

  /* 2) 결과 캔버스 */
  const o=document.createElement('canvas');o.width=W;o.height=H;const ox=o.getContext('2d');
  /* 바탕(부드러운 속털) */
  const tmp=document.createElement('canvas');tmp.width=W;tmp.height=H;const tx=tmp.getContext('2d');
  tx.filter=`blur(${(long?2:.7)*S}px)`;tx.drawImage(m,0,0);tx.filter='none';tx.globalCompositeOperation='source-in';
  const id=tx.getImageData(0,0,W,H),dd=id.data;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4;if(dd[i+3]){const c=tone(x,y);dd[i]=c[0];dd[i+1]=c[1];dd[i+2]=c[2];dd[i+3]=dd[i+3]*(long?.92:1)}}
  tx.putImageData(id,0,0);
  {const lightCoat=(C.base[0]+C.base[1]+C.base[2])/3>170;
   ox.filter=`drop-shadow(0 0 ${(lightCoat?.9:.6)*S}px rgba(70,60,55,${lightCoat?.55:.25}))`;ox.drawImage(tmp,0,0);ox.filter='none'}
  /* 털 가닥 */
  ox.lineCap='round';
  const N=Math.round(n*16*(long?3.2:2.4));
  for(let k=0;k<N;k++){
    const x=R()*W,y=R()*H;const a=A(x,y),bl=Bl(x,y);if(a<.5&&bl<.25)continue;
    let gx=Bl(x+3,y)-Bl(x-3,y),gy=Bl(x,y+3)-Bl(x,y-3);const gl=Math.hypot(gx,gy);
    let dx=x-cx,dy=y-cy+H*.05;const dl=Math.hypot(dx,dy)||1;dx/=dl;dy/=dl;
    let ux,uy;if(gl>.004){ux=-gx/gl;uy=-gy/gl;const e=Math.min(1,gl*14);ux=ux*e+dx*(1-e);uy=uy*e+dy*(1-e)}else{ux=dx;uy=dy}
    if(!long){ux=ux*.35+.25;uy=uy*.35+.75}else uy+=.35;const ul=Math.hypot(ux,uy);ux/=ul;uy/=ul;
    const ang=(R()-.5)*.36,ca=Math.cos(ang),sa=Math.sin(ang),vx=ux*ca-uy*sa,vy=ux*sa+uy*ca;
    const edge=a<.9||bl<.8;const ne=nearEar(x,y);
    let len=long?(edge?3+R()*4:2.4+R()*3.4)*S*.75:(edge?1.1+R()*1.4:1.4+R()*2.2)*S*.75;if(ne<1)len*=.35+ne*.5;
    if(!long){if(a<.5)continue;if(A(x+vx*len,y+vy*len)<.5){if(R()<.75)continue;len*=.35}}
    let c=tone(Math.min(W-1,x),Math.min(H-1,y));const j=(R()-.5)*26;c=[clamp(c[0]+j),clamp(c[1]+j),clamp(c[2]+j)];
    ox.strokeStyle=`rgba(${c[0]},${c[1]},${c[2]},${long?(edge?.5:.62):.45})`;ox.lineWidth=(.35+R()*(long?.45:.35))*S;
    ox.beginPath();ox.moveTo(x,y);ox.quadraticCurveTo(x+vx*len*.5+vy*len*.12,y+vy*len*.5-vx*len*.12,x+vx*len,y+vy*len);ox.stroke()}
  /* 2.3) 몸 접힌 곳(허벅지 경계 등) 옅은 그늘 */
  if((G.creases||[]).length){ox.save();ox.filter=`blur(${1.3*S}px)`;ox.lineCap='round';
    G.creases.forEach(c=>{ox.beginPath();ox.moveTo(c[0][0]*S,c[0][1]*S);ox.quadraticCurveTo(c[1][0]*S,c[1][1]*S,c[2][0]*S,c[2][1]*S);
      ox.strokeStyle=isDarkCoat?'rgba(0,0,0,.55)':'rgba(90,50,20,.28)';ox.lineWidth=2.2*S;ox.stroke();
      ox.beginPath();ox.moveTo(c[0][0]*S+(c[1][0]<c[0][0]?-2.2:2.2)*S,c[0][1]*S);ox.quadraticCurveTo(c[1][0]*S+(c[1][0]<c[0][0]?-2.6:2.6)*S,c[1][1]*S,c[2][0]*S,c[2][1]*S);
      ox.strokeStyle=isDarkCoat?'rgba(255,255,255,.07)':'rgba(255,240,220,.22)';ox.lineWidth=1.6*S;ox.stroke()});
    ox.restore()}
  if(!part.startsWith('tail')){
  if(profile){
    // 앞쪽 꼬리와 접힌 다리의 경계, 먼 발의 그늘도 해당 관절을 따라간다.
    ox.save();ox.globalCompositeOperation='source-atop';ox.lineCap='round';ox.lineJoin='round';
    const shade=(points,width,colour,blur)=>{
      ox.beginPath();points.forEach(([x,y],i)=>i?ox.lineTo(x*S,y*S):ox.moveTo(x*S,y*S));
      ox.strokeStyle=colour;ox.lineWidth=width*S;ox.filter='blur('+blur*S+'px)';ox.stroke();
    };
    for(const l of LG.filter(l=>l.far)){
      shade(l.pts.slice(1),8,'rgba(89,66,48,.19)',1.4);
    }
    if(pose==='curl'||pose==='sit'){
      const tail=tailPts.map(([x,y])=>[x/S,y/S]);
      shade(tail.map(([x,y])=>[x,y-G.tw*.48]),2,'rgba(15,9,12,.48)',1.4);
      shade(tail.map(([x,y])=>[x,y-G.tw*.26]),2,'rgba(255,219,174,.14)',1.3);
    }
    ox.restore();
  }
  /* 2.4) 발: 솜방망이 볼륨 + 앞쪽 아래에 아주 옅은 발가락 주름 두 줄 */
  LG.filter(l=>l.beans).forEach(l=>{const e=l.pts[l.pts.length-1],sc=(l.s||1);
    const tc=tone(Math.min(W-1,(e[0]*S)|0),Math.min(H-1,(e[1]*S)|0)),dark=(tc[0]+tc[1]+tc[2])/3<110;
    const pad=dark?'#7a5c63':'#f2a3b3',hi=dark?'rgba(255,220,230,.25)':'rgba(255,240,244,.75)';
    ox.save();ox.translate(e[0]*S,e[1]*S);ox.rotate((l.rot||0)*Math.PI/180);ox.scale(sc*S,sc*S);
    const blob=(x,y,rx,ry)=>{ox.beginPath();ox.ellipse(x,y,rx,ry,0,0,7);ox.fillStyle=pad;ox.fill();
      ox.beginPath();ox.ellipse(x-rx*.25,y-ry*.3,rx*.35,ry*.28,0,0,7);ox.fillStyle=hi;ox.fill()};
    /* 큰 젤리: 둥근 세모 */
    ox.beginPath();ox.moveTo(-3.1,1.9);ox.quadraticCurveTo(-3.4,-.6,0,-.9);ox.quadraticCurveTo(3.4,-.6,3.1,1.9);ox.quadraticCurveTo(0,3.4,-3.1,1.9);ox.closePath();
    ox.fillStyle=pad;ox.fill();ox.beginPath();ox.ellipse(-1,0,1.1,.6,0,0,7);ox.fillStyle=hi;ox.fill();
    blob(-3.7,-2.3,1.1,1.25);blob(-1.3,-3.8,1.1,1.3);blob(1.3,-3.8,1.1,1.3);blob(3.7,-2.3,1.1,1.25);
    ox.restore()});
  LG.forEach(l=>{if(l.beans)return;const e=l.pts[l.pts.length-1],ws=l.ws||[10],wl=ws[ws.length-1],sc=(l.s||1);
    const px=e[0]*S,py=(e[1]+wl*.32)*S;const tc=tone(Math.min(W-1,px|0),Math.min(H-1,Math.max(0,(py-2*S)|0)));
    const lightPaw=(tc[0]+tc[1]+tc[2])/3>150;
    ox.save();ox.translate(px,py);ox.rotate((l.rot||0)*Math.PI/180);ox.scale((l.dir||1)*sc*S,sc*S);
    const g=ox.createRadialGradient(.6,-4.6,.2,1.2,-3.3,5.8);
    g.addColorStop(0,lightPaw?'rgba(255,255,255,.55)':`rgba(${Math.min(255,tc[0]+36)},${Math.min(255,tc[1]+36)},${Math.min(255,tc[2]+40)},.35)`);
    g.addColorStop(.7,'rgba(255,255,255,0)');g.addColorStop(1,lightPaw?'rgba(120,108,112,.18)':'rgba(0,0,0,.2)');
    ox.fillStyle=g;ox.beginPath();ox.ellipse(1.26,-3.3,5.9,4.1,0,0,7);ox.fill();
    ox.filter=`blur(${.45*S}px)`;
    [3.1,4.9].forEach((x,i)=>{ox.beginPath();ox.moveTo(x,-.2);ox.quadraticCurveTo(x+.25,-1.1,x+.05+i*.25,-2.0);
      ox.strokeStyle=lightPaw?'rgba(125,112,116,.17)':'rgba(0,0,0,.28)';ox.lineWidth=.45;ox.lineCap='round';ox.stroke()});
    ox.filter='none';ox.restore()});
  /* 3) 눈 */
  if(!OVER){
  const Hd=G.head,o2=(Hd.off||0),sc=(Hd.s||1)*S;
  ox.save();ox.translate(Hd.x*S,Hd.y*S);ox.rotate((Hd.rot||0)*Math.PI/180);ox.scale(sc,sc);
  /* 콧등 흰 줄: 이마에서 코까지 가는 흰 선 하나 */
  if(L.blaze&&VIEW!=='back'){ox.save();ox.lineCap='round';ox.lineJoin='round';
    const pts=VIEW==='side'?[[13,-13],[17.5,-6],[21.5,-.5],[23.6,2.6]]:[[o2*.55,-15],[o2*.78,-7],[o2*.98,-.5],[o2*1.08,4.2]];
    const path=()=>{ox.beginPath();ox.moveTo(...pts[0]);ox.bezierCurveTo(...pts[1],...pts[2],...pts[3])};
    const gr=a=>{const g=ox.createLinearGradient(pts[0][0],pts[0][1],pts[3][0],pts[3][1]);g.addColorStop(0,'rgba(246,245,242,0)');g.addColorStop(.3,`rgba(246,245,242,${a*.8})`);g.addColorStop(.85,`rgba(246,245,242,${a})`);g.addColorStop(1,`rgba(246,245,242,${a*.5})`);return g};
    [[5,.25],[3.2,.55],[1.9,.95]].forEach(([w,a])=>{path();ox.lineWidth=w;ox.strokeStyle=gr(a);ox.stroke()});
    ox.restore()}
  /* 수염: 길고 하얀 수염 (L.whisk 있는 생김새만). 바탕과 섞이지 않게 아주 옅은 그림자 위에 흰 선 */
  const whisk=(lines)=>{ox.save();ox.lineCap='round';lines.forEach(([x0,y0,cx,cy,x1,y1])=>{ox.beginPath();ox.moveTo(x0,y0);ox.quadraticCurveTo(cx,cy,x1,y1);
    ox.strokeStyle='rgba(40,30,30,.22)';ox.lineWidth=.75;ox.stroke();ox.strokeStyle='rgba(255,255,255,.95)';ox.lineWidth=.45;ox.stroke()});ox.restore()};
  if(VIEW==='side'){   /* 옆모습: 눈 하나(앞쪽으로 갸름), 코는 주둥이 끝 */
    if(Hd.face==='shut'){ox.strokeStyle=isDarkCoat?'rgba(245,242,236,.9)':'rgba(40,36,42,.85)';ox.lineWidth=1.5;ox.lineCap='round';ox.beginPath();ox.moveTo(5,0);ox.quadraticCurveTo(8.5,2.2,12,0);ox.stroke()}
    else{const ex=9.5,ey=-.5;ox.save();ox.translate(ex,ey);ox.rotate(-.12);
      ox.beginPath();ox.moveTo(-2.4,0);ox.quadraticCurveTo(0,-3.6,2.8,-.2);ox.quadraticCurveTo(0,3.4,-2.4,0);ox.closePath();ox.fillStyle=L.eyes==='green'?(L.eyeC||'#9fa860'):'#2b272d';ox.fill();
      ox.strokeStyle='rgba(20,20,18,.7)';ox.lineWidth=.55;ox.stroke();
      ox.beginPath();ox.ellipse(.6,0,.9,2.5,0,0,7);ox.fillStyle='#121112';ox.fill();
      ox.beginPath();ox.arc(1.4,-1.1,.55,0,7);ox.fillStyle='rgba(255,255,255,.9)';ox.fill();ox.restore()}
    ox.beginPath();ox.moveTo(24.6,3.6);ox.quadraticCurveTo(26.4,4.4,25.8,6.2);ox.quadraticCurveTo(24.6,7.4,23,6.4);ox.quadraticCurveTo(22.6,4.4,24.6,3.6);ox.closePath();
    ox.fillStyle=isDarkCoat&&!L.white?'#c98a96':'#eb9aa8';ox.fill();
    if(L.whisk)whisk([[21,7.6,28,4.6,35,5.2],[21,8.4,28.5,7.6,35.5,9.4],[20.6,9.2,27,10.6,33,13.6]]);
    ox.beginPath();ox.moveTo(24.2,7.2);ox.lineTo(23.8,9);ox.quadraticCurveTo(22.4,11.4,19,11.3);ox.strokeStyle=isDarkCoat&&!L.white?'rgba(215,205,210,.6)':'rgba(78,58,62,.62)';ox.lineWidth=.75;ox.lineCap='round';ox.stroke();
    ox.restore();
  } else if(VIEW==='back'){ox.restore()}
  else {
  const yaw=Math.min(1,Math.abs(o2)/9),ysd=Math.sign(o2)||1;
  [[-9*(1-yaw*.18)+o2,1],[9*(1-yaw*.18)+o2,1]].forEach(([ex,ey],i)=>{
    const far=(i===0?-1:1)!==ysd&&yaw>0;const em=window.__eyeMode||Hd.eyes||'';
    const sq=em==='big'?false:em==='small'?yaw>0:far;   /* small: 두 눈 다 좁게 / big: 두 눈 다 크게 */
    ox.save();if(sq){ox.translate(ex,ey);ox.scale(1-yaw*.32,1);ox.translate(-ex,-ey)}
    const _r=(()=>{
    if(Hd.face==='shut'||Hd.face==='happy'){
      const gx=Hd.x*S+(ex*Math.cos((Hd.rot||0)*Math.PI/180)-ey*Math.sin((Hd.rot||0)*Math.PI/180))*sc,gy=Hd.y*S+(ex*Math.sin((Hd.rot||0)*Math.PI/180)+ey*Math.cos((Hd.rot||0)*Math.PI/180))*sc;
      let lumE=0;{const px0=Math.max(0,Math.min(W-5,(gx|0)-2)),py0=Math.max(0,Math.min(H-5,(gy|0)-2));const dd=ox.getImageData(px0,py0,5,5).data;
        let t=0,c=0;for(let q=0;q<dd.length;q+=4){if(dd[q+3]>100){t+=(dd[q]+dd[q+1]+dd[q+2])/3;c++}}lumE=c?t/c:200}
      ox.strokeStyle=lumE<110?'rgba(245,242,236,.9)':'rgba(40,36,42,.85)';ox.lineWidth=1.6;ox.lineCap='round';
      ox.beginPath();Hd.face==='shut'?(ox.moveTo(ex-3.6,ey),ox.quadraticCurveTo(ex,ey+2.6,ex+3.6,ey)):(ox.moveTo(ex-3.6,ey+1.2),ox.quadraticCurveTo(ex,ey-2.4,ex+3.6,ey+1.2));ox.stroke();return}
    if(L.eyes==='green'){ox.beginPath();ox.ellipse(ex,ey,4.3,3.4,0,0,7);ox.fillStyle=L.eyeC||'#9fa860';ox.fill();
      ox.beginPath();ox.ellipse(ex,ey,4.3,3.4,0,0,7);ox.strokeStyle='rgba(20,20,18,.7)';ox.lineWidth=.6;ox.stroke();
      const pk=Hd.pupil||1;ox.beginPath();ox.ellipse(ex+.3,ey+.1,Math.min(3.7,2.1*pk),Math.min(3.2,2.9*pk),0,0,7);ox.fillStyle='#121112';ox.fill();   /* pupil: 사냥할 땐 동공이 커짐 */
      ox.beginPath();ox.arc(ex+1.3,ey-1,.7,0,7);ox.fillStyle='rgba(255,255,255,.9)';ox.fill();return}
    ox.beginPath();ox.ellipse(ex,ey,4.2,3.1,0,0,7);ox.fillStyle=L.eyes==='white'?'#f6f3ec':'#2b272d';ox.fill();
    {const pk=Hd.pupil||1;ox.beginPath();ox.ellipse(ex+.5,ey+.2,Math.min(3.4,1.25*(pk>1?pk*1.3:1)),Math.min(2.9,2.3*pk),0,0,7);ox.fillStyle=L.eyes==='white'?'#1a181c':'#0f0e10';ox.fill()}
    ox.beginPath();ox.arc(ex+1.2,ey-.7,.55,0,7);ox.fillStyle='rgba(255,255,255,.9)';ox.fill()})();ox.restore()});
  /* 코: 둥근 역삼각형 분홍 코 */
  {const nx=o2*1.1,ny=6.8;ox.save();ox.translate(nx,ny);ox.scale(1.3,1.3);ox.translate(-nx,-ny);ox.beginPath();ox.moveTo(nx-2.3,ny-1.1);ox.quadraticCurveTo(nx,ny-1.9,nx+2.3,ny-1.1);
   ox.quadraticCurveTo(nx+1.4,ny+1.4,nx,ny+1.9);ox.quadraticCurveTo(nx-1.4,ny+1.4,nx-2.3,ny-1.1);ox.closePath();
   ox.fillStyle=isDarkCoat&&!L.white?'#c98a96':'#eb9aa8';ox.fill();
   ox.beginPath();ox.ellipse(nx-.6,ny-.6,.7,.4,0,0,7);ox.fillStyle='rgba(255,255,255,.55)';ox.fill();ox.restore();
   /* 입: 코 아래 짧은 세로선이 양쪽으로 갈라지는 人 모양 */
   const mc=isDarkCoat&&!L.white?'rgba(215,205,210,.6)':'rgba(78,58,62,.62)',my=ny+2.6;
   ox.strokeStyle=mc;ox.lineWidth=.75;ox.lineCap='round';ox.lineJoin='round';
   ox.beginPath();ox.moveTo(nx,my-.2);ox.lineTo(nx,my+1.6);ox.stroke();
   if(profile?.fur.brows){
     ox.save();ox.globalAlpha=profile.fur.brows;
     for(const d of [-1,1]){
       const x=d*(9-yaw*1.4)+o2;
       whisk([[x,-5,x+d*1.2,-9,x+d*4,-10],[x+d,-4.8,x+d*3,-8,x+d*5,-8.5]]);
     }
     ox.restore();
   }
   if(L.whisk){const W=[];[-1,1].forEach(d=>{const bx=nx+d*3.6;W.push([bx,my-.6,bx+d*8,my-3.4,bx+d*17,my-3],[bx,my+.3,bx+d*8.5,my-.4,bx+d*18,my+1.2],[bx-d*.2,my+1.2,bx+d*7.5,my+2.6,bx+d*15.5,my+5.4])});whisk(W)}
   ox.beginPath();ox.moveTo(nx-3.2,my+2.1);ox.quadraticCurveTo(nx-1.3,my+3.2,nx,my+1.6);ox.quadraticCurveTo(nx+1.3,my+3.2,nx+3.2,my+2.1);ox.stroke()}
  ox.restore();
  }
  }}
  const url=o.toDataURL('image/webp',.92);
  if(!profile)cache[key]=url;
  return url}

window.NyangFur={/* render(pose,look,long,part) — part: full|body|tail */LOOKS,tailBase:p=>NyangPose5.geom(p).tailBase,tailLow:p=>NyangPose5.geom(p).tailLow,POSES:['sit','loaf','curl','walkA','walkB','leap','lie'],render,
  renderProfile,
  profileGeometry(pose,input,dir=pose==='sit'?'front':'right'){
    const spec=profileSpec(pose,input,dir);
    return NyangPose5.geom(pose,spec.body,spec.dir);
  },
  geom:p=>NyangPose5.geom(p)};
})();
