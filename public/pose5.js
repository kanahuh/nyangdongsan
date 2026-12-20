/* ===== 냥동산 고양이 v5 — 둥글고 털결 있는 스티커 일러스트 =====
   몸 전체를 하나의 마스크로 합쳐 칠함 → 이음새 없음. 가장자리는 털이 일어난 느낌.
   viewBox 0 0 200 160, 바닥 y≈150, 기본은 오른쪽을 봄 */
(function(){
const NS='http://www.w3.org/2000/svg';
const mix=(h,t,a)=>{const n=parseInt(h.slice(1),16),m=parseInt(t.slice(1),16),f=s=>Math.round(((n>>s)&255)*(1-a)+((m>>s)&255)*a);
  return '#'+[f(16),f(8),f(0)].map(v=>v.toString(16).padStart(2,'0')).join('')};
const lum=h=>{const n=parseInt(h.slice(1),16);return (n>>16)*.3+((n>>8)&255)*.59+(n&255)*.11};
function seeded(str){let h=1779033703^str.length;for(let i=0;i<str.length;i++){h=Math.imul(h^str.charCodeAt(i),3432918353);h=h<<13|h>>>19}
  return()=>{h=Math.imul(h^h>>>16,2246822507);h=Math.imul(h^h>>>13,3266489909);return((h^=h>>>16)>>>0)/4294967296}}

if(!document.getElementById('p5defs')){
  const rr=(a,b)=>a+Math.random()*(b-a);
  const t=(s,fn)=>{const c=document.createElement('canvas');c.width=c.height=s;fn(c.getContext('2d'),s);return c.toDataURL()};
  /* 털결: 짧은 붓질, 밝은 결과 어두운 결 */
  const FUR=t(140,(x,s)=>{x.lineCap='round';for(let i=0;i<1500;i++){const px=Math.random()*s,py=Math.random()*s,a=1.25+rr(-.35,.35),l=rr(3,7),lt=Math.random()<.5;
    x.strokeStyle=lt?`rgba(255,255,255,${rr(.18,.42)})`:`rgba(40,30,50,${rr(.07,.16)})`;x.lineWidth=rr(.7,1.3);x.beginPath();x.moveTo(px,py);x.quadraticCurveTo(px+Math.cos(a)*l*.5+1,py+Math.sin(a)*l*.5,px+Math.cos(a)*l,py+Math.sin(a)*l);x.stroke()}});
  const sv=document.createElementNS(NS,'svg');sv.id='p5defs';sv.setAttribute('width',0);sv.setAttribute('height',0);sv.style.position='absolute';
  sv.innerHTML=`<defs>
    <pattern id="p5fur" patternUnits="userSpaceOnUse" width="46" height="46"><image href="${FUR}" width="46" height="46"/></pattern>
    <filter id="p5fz" x="-8%" y="-8%" width="116%" height="116%">
      <feTurbulence type="fractalNoise" baseFrequency=".6" numOctaves="1" seed="3" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="1.5" xChannelSelector="R" yChannelSelector="G"/></filter>
    <radialGradient id="p5lt" cx=".3" cy=".22" r=".85"><stop offset="0" stop-color="#fff" stop-opacity=".32"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/></radialGradient>
    <linearGradient id="p5sh" x1="0" y1="0" x2="0" y2="1"><stop offset=".5" stop-color="#2a2340" stop-opacity="0"/><stop offset="1" stop-color="#2a2340" stop-opacity=".16"/></linearGradient>
  </defs>`;
  (document.body||document.documentElement).prepend(sv);
}
let UID=0;
function fzFilter(col){const id='p5o'+col.slice(1);
  if(!document.getElementById(id)){const d=document.querySelector('#p5defs defs');
    d.insertAdjacentHTML('beforeend',`<filter id="${id}" x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency=".6" numOctaves="1" seed="3" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="1.5" xChannelSelector="R" yChannelSelector="G" result="d"/>
      <feMorphology in="d" operator="dilate" radius="1.1" result="dil"/>
      <feFlood flood-color="${col}" result="c"/><feComposite in="c" in2="dil" operator="in" result="ring"/>
      <feMerge><feMergeNode in="ring"/><feMergeNode in="d"/></feMerge></filter>`)}
  return id}
const cap=(x1,y1,x2,y2,w)=>{const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy)||1,nx=-dy/L*w/2,ny=dx/L*w/2,r=w/2,f=v=>v.toFixed(1);
  return `<path d="M${f(x1+nx)} ${f(y1+ny)} L${f(x2+nx)} ${f(y2+ny)} A${r} ${r} 0 0 0 ${f(x2-nx)} ${f(y2-ny)} L${f(x1-nx)} ${f(y1-ny)} A${r} ${r} 0 0 0 ${f(x1+nx)} ${f(y1+ny)} Z"/>`};
/* 해부학 다리: 중심선 점들 + 굵기 → 매끈한 하나의 관 */
function smoothOpen(pts){let d='';for(let i=0;i<pts.length-1;i++){const p0=pts[Math.max(0,i-1)],p1=pts[i],p2=pts[i+1],p3=pts[Math.min(pts.length-1,i+2)];
  if(i===0)d+=`M${p1[0].toFixed(1)} ${p1[1].toFixed(1)}`;
  d+=` C${(p1[0]+(p2[0]-p0[0])/6).toFixed(1)} ${(p1[1]+(p2[1]-p0[1])/6).toFixed(1)} ${(p2[0]-(p3[0]-p1[0])/6).toFixed(1)} ${(p2[1]-(p3[1]-p1[1])/6).toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`}return d}
function tubeSides(pts,ws){const L=[],R=[];
  for(let i=0;i<pts.length;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)];let dx=b[0]-a[0],dy=b[1]-a[1];const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;
    L.push([pts[i][0]-dy*ws[i]/2,pts[i][1]+dx*ws[i]/2]);R.push([pts[i][0]+dy*ws[i]/2,pts[i][1]-dx*ws[i]/2])}return {L,R}}
function tube(pts,ws){const {L,R}=tubeSides(pts,ws);const last=pts.length-1,rl=ws[last]/2,r0=ws[0]/2;
  return `<path d="${smoothOpen(L)} A${rl} ${rl} 0 0 0 ${R[last][0].toFixed(1)} ${R[last][1].toFixed(1)} ${smoothOpen(R.slice().reverse()).replace(/^M[^C]*/,'')} A${r0} ${r0} 0 0 0 ${L[0][0].toFixed(1)} ${L[0][1].toFixed(1)} Z"/>`}
/* 발: 앞쪽으로 길쭉, 바닥이 평평한 콩 모양 */
function pawShape(x,y,dir=1,rot=0,s=1){const w=10.5*s,h=6.6*s;
  /* 솜방망이: 동글동글한 한 덩어리, 바닥만 살짝 평평 */
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${dir} 1)"><ellipse cx="${(w*.12).toFixed(2)}" cy="${(-h*.5).toFixed(2)}" rx="${(w*.56).toFixed(2)}" ry="${(h*.62).toFixed(2)}"/></g>`}
function toes(x,y,dir=1,rot=0,s=1){return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${dir} 1)"><path d="M${2.2*s} ${-1.4*s} q.6 -2 .2 -3.6 M${4.6*s} ${-1*s} q.6 -1.8 .2 -3.2"/></g>`}
/* 다리 하나 = 관 + 발 (+양말·발가락·뒷선) */
function LEG(pts,ws,{dir=1,rot=0,far=false,s=1,beans=false,over=false}={}){const e=pts[pts.length-1];
  return {shape:tube(pts,ws)+pawShape(e[0],e[1]+ws[ws.length-1]*.32,dir,rot,s),pts,ws,dir,rot,far,s,beans,over}}
/* 매끈한 몸통: 윤곽점들을 닫힌 캣멀-롬 곡선으로 (원 여러 개 합치기 대신) */
function TORSO(pts){const n=pts.length;let d=`M${pts[0][0]} ${pts[0][1]}`;
  for(let i=0;i<n;i++){const p0=pts[(i-1+n)%n],p1=pts[i],p2=pts[(i+1)%n],p3=pts[(i+2)%n];
    d+=` C${(p1[0]+(p2[0]-p0[0])/6).toFixed(2)} ${(p1[1]+(p2[1]-p0[1])/6).toFixed(2)}, ${(p2[0]-(p3[0]-p1[0])/6).toFixed(2)} ${(p2[1]-(p3[1]-p1[1])/6).toFixed(2)}, ${p2[0]} ${p2[1]}`}
  return `<path d="${d} Z"/>`}
const E=(cx,cy,rx,ry,rot=0)=>`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"${rot?` transform="rotate(${rot} ${cx} ${cy})"`:''}/>`;

/* 머리 (머리 중심 기준 좌표) */
const HEAD=`<ellipse cx="0" cy="0" rx="25" ry="20"/><path d="M-23 -4 Q-24 -22 -15 -26 Q-9 -22 -4 -17 Z"/><path d="M23 -4 Q24 -22 15 -26 Q9 -22 4 -17 Z"/>`;

/* 털 렌더용 머리: 귀가 실루엣에 포함 → 몸과 같은 털로 이어짐. 얼굴 방향만큼 귀도 이동 */
/* 귀 모양 (머리 좌표) — 렌더러와 공유 */
const EARS={
  front:sh=>[[[ 20.5+sh,-9],[ 21.5+sh,-22],[ 17+sh,-33],[ 9+sh,-25],[ 3+sh,-15]],[[-20.5+sh,-9],[-21.5+sh,-22],[-17+sh,-33],[-9+sh,-25],[-3+sh,-15]]],
  side:()=>[[[-15,-11],[-15,-25],[-7,-35],[1,-27],[5,-15]],[[3,-13],[7,-25],[13,-31],[15,-22],[14,-11]]],
};
function HEAD2(off=0,view){
  if(view==='side'){const e=EARS.side().map(p=>`<path d="M${p[0]} Q${p[1]} ${p[2]} Q${p[3]} ${p[4]} Z"/>`).join('');
    return `<ellipse cx="-2" cy="0" rx="22" ry="19"/><ellipse cx="15" cy="7" rx="10.5" ry="8"/>${e}`}
  if(view==='back'||view==='front')off=0;const sh=off*.25,e=sd=>`<path d="M${sd*20.5+sh} -9 Q${sd*21.5+sh} -22 ${sd*17+sh} -33 Q${sd*9+sh} -25 ${sd*3+sh} -15 Z"/>`;
  return `<ellipse cx="0" cy="0" rx="25" ry="20"/>${e(-1)}${e(1)}`}
function cat(spec,L,id){
  const B=L.base,dark=lum(B)<100,line=mix(B,'#1d1726',dark?.2:.32),edge=dark?mix(B,'#000000',.35):mix(B,'#5a4636',lum(B)>220?.2:.3);
  const H=spec.head,mid=`k5${id}_${UID++}`,r=seeded(id+L.n);
  const headG=`<g transform="translate(${H.x} ${H.y}) rotate(${H.rot||0}) scale(${H.s||1})">${HEAD}</g>`;
  const legs=spec.legs||[];
  const legShapes=legs.map(l=>l.shape).join('');
  const tail=spec.tail?`<path d="${spec.tail}" fill="none" stroke="#fff" stroke-width="${spec.tw||10}" stroke-linecap="round"/>`:'';
  const W=v=>v.replace(/\/>/g,' fill="#fff"/>');
  /* 무늬 */
  let pat='';
  const sp=spec.spine||[];
  if(L.stripe&&sp.length){
    for(let i=0;i<sp.length-1;i++){const [x1,y1]=sp[i],[x2,y2]=sp[i+1];const n=3;
      for(let k=0;k<n;k++){const t=(k+.5)/n,x=x1+(x2-x1)*t,y=y1+(y2-y1)*t,dx=x2-x1,dy=y2-y1,l=Math.hypot(dx,dy)||1;
        let nx=-dy/l,ny=dx/l;if(ny<0){nx=-nx;ny=-ny}
        const len=(spec.sr||22)*(.6+r()*.5),w=4.6+r()*2,c=(r()-.5)*8;
        pat+=`<path d="M${(x-dx/l*w/2-nx*6).toFixed(1)} ${(y-dy/l*w/2-ny*6).toFixed(1)} Q${(x+nx*len*.5+c).toFixed(1)} ${(y+ny*len*.5).toFixed(1)} ${(x+nx*len).toFixed(1)} ${(y+ny*len).toFixed(1)} Q${(x+nx*len*.5+c+dx/l*w).toFixed(1)} ${(y+ny*len*.5+dy/l*w).toFixed(1)} ${(x+dx/l*w/2-nx*6).toFixed(1)} ${(y+dy/l*w/2-ny*6).toFixed(1)} Z" fill="${L.stripe}" opacity=".9"/>`}}
    if(spec.tail)pat+=`<path d="${spec.tail}" fill="none" stroke="${L.stripe}" stroke-width="${(spec.tw||10)+2}" stroke-dasharray="4 7" opacity=".9"/>`}
  if(L.spots&&sp.length){L.spots.forEach((c,i)=>{const p=sp[Math.min(sp.length-1,Math.floor((i+.25)*sp.length/L.spots.length))],R0=(spec.sr||22);
    for(let k=0;k<3;k++)pat+=`<ellipse cx="${(p[0]+(r()-.5)*R0*.9).toFixed(1)}" cy="${(p[1]+(r()-.2)*R0*.5).toFixed(1)}" rx="${(R0*(.45+r()*.3)).toFixed(1)}" ry="${(R0*(.35+r()*.25)).toFixed(1)}" transform="rotate(${((r()-.5)*50).toFixed(0)} ${p[0]} ${p[1]})" fill="${c}"/>`});
    if(spec.tail)pat+=`<path d="${spec.tail}" fill="none" stroke="${L.spots[0]}" stroke-width="${(spec.tw||10)+2}" pathLength="100" stroke-dasharray="0 45 55"/>`}
  if(L.white){if(spec.chest)pat+=`<ellipse cx="${spec.chest[0]}" cy="${spec.chest[1]}" rx="${spec.chest[2]}" ry="${spec.chest[3]}" transform="rotate(${spec.chest[4]||0} ${spec.chest[0]} ${spec.chest[1]})" fill="${L.white}"/>`;
    legs.forEach(l=>{const n=l.pts.length,a=l.pts[n-2],b=l.pts[n-1],t=.15,m=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
      const e=l.pts[n-1];pat+=(tube([m,b],[l.ws[n-2]*.9+2,l.ws[n-1]+2])+pawShape(e[0],e[1]+l.ws[n-1]*.32,l.dir,l.rot,l.s*1.08)).replace(/\/>/g,` fill="${L.white}"/>`)});
    if(L.tailTip&&spec.tail)pat+=`<path d="${spec.tail}" fill="none" stroke="${L.white}" stroke-width="${(spec.tw||10)+2}" stroke-linecap="round" pathLength="100" stroke-dasharray="0 82 18"/>`}
  if(L.point){legs.forEach(l=>pat+=l.shape.replace(/\/>/g,` fill="${L.point}" opacity=".85"/>`));
    if(spec.tail)pat+=`<path d="${spec.tail}" fill="none" stroke="${L.point}" stroke-width="${(spec.tw||10)+2}" stroke-linecap="round"/>`}
  legs.filter(l=>l.far).forEach(l=>pat+=l.shape.replace(/\/>/g,` fill="#1d1530" opacity="${dark?.22:.1}"/>`));
  /* 머리 무늬 */
  let hp='';
  if(L.stripe)hp+=`<g fill="${L.stripe}"><path d="M-6 -19 Q-5 -13 -3 -9 Q-2 -13 -3 -19Z"/><path d="M-1 -20 Q0 -14 1 -10 Q2 -14 1 -20Z"/><path d="M4 -19 Q4 -13 5 -9 Q6 -13 7 -19Z"/>
    <path d="M-26 -2 Q-20 -1 -16 1 Q-20 2 -26 3Z"/><path d="M26 -2 Q20 -1 16 1 Q20 2 26 3Z"/></g>`;
  if(L.spots)hp+=`<path d="M-30 -32 L2 -32 L2 -14 C-4 -10, -10 -4, -14 2 C-20 2, -26 -2, -30 -4 Z" fill="${L.spots[1]||L.spots[0]}"/><path d="M8 -32 L30 -32 L30 -2 C24 -6, 18 -10, 10 -14 Z" fill="${L.spots[0]}"/>`;
  if(L.white)hp+=`<ellipse cx="${(H.off||0)}" cy="9" rx="13" ry="10" fill="${L.white}"/>`+(L.blaze?`<path d="M${(H.off||0)-3} -20 Q${H.off||0} -6 ${H.off||0} 2 Q${H.off||0} -6 ${(H.off||0)+3} -20Z" fill="${L.white}"/>`:'');
  if(L.point)hp+=`<ellipse cx="${H.off||0}" cy="5" rx="16" ry="13" fill="${L.point}" opacity=".9"/><path d="M-23 -4 Q-24 -22 -15 -26 Q-9 -22 -4 -17 Z M23 -4 Q24 -22 15 -26 Q9 -22 4 -17 Z" fill="${L.point}"/>`;
  /* 얼굴 */
  const o=H.off||0,ink=dark?'#f4efe6':'#2a2430',lineW=dark?'rgba(245,240,232,.85)':'rgba(60,50,64,.6)';
  const ex=[-9+o,9+o],ey=1;
  const eyes=H.face==='shut'?`<g stroke="${ink}" stroke-width="1.8" fill="none" stroke-linecap="round"><path d="M${ex[0]-3.6} ${ey} q3.6 3 7.2 0"/><path d="M${ex[1]-3.6} ${ey} q3.6 3 7.2 0"/></g>`
    :H.face==='happy'?`<g stroke="${ink}" stroke-width="1.8" fill="none" stroke-linecap="round"><path d="M${ex[0]-3.6} ${ey+1.4} q3.6 -3.6 7.2 0"/><path d="M${ex[1]-3.6} ${ey+1.4} q3.6 -3.6 7.2 0"/></g>`
    :`<g class="eyes"><ellipse cx="${ex[0]}" cy="${ey}" rx="2.6" ry="2.9" fill="${dark&&!L.white?'#f3d36a':'#2a2430'}"/><ellipse cx="${ex[1]}" cy="${ey}" rx="2.6" ry="2.9" fill="${dark&&!L.white?'#f3d36a':'#2a2430'}"/>
       ${dark&&!L.white?`<ellipse cx="${ex[0]}" cy="${ey}" rx=".9" ry="2.2" fill="#1a1520"/><ellipse cx="${ex[1]}" cy="${ey}" rx=".9" ry="2.2" fill="#1a1520"/>`:''}
       <circle cx="${ex[0]+.9}" cy="${ey-1}" r=".8" fill="#fff"/><circle cx="${ex[1]+.9}" cy="${ey-1}" r=".8" fill="#fff"/></g>`;
  const face=`${eyes}<path d="M${o-2.1} 6 L${o+2.1} 6 L${o} 8.2 Z" fill="#f08ea4" stroke="#f08ea4" stroke-width="1" stroke-linejoin="round"/>
    <path d="M${o} 8.2 q-1.6 2.4 -3.6 1.2 M${o} 8.2 q1.6 2.4 3.6 1.2" stroke="${ink}" stroke-width="1.1" fill="none" stroke-linecap="round"/>
    <ellipse cx="${ex[0]-3}" cy="${ey+6}" rx="3" ry="1.8" fill="#ff9fb4" opacity=".45"/><ellipse cx="${ex[1]+3}" cy="${ey+6}" rx="3" ry="1.8" fill="#ff9fb4" opacity=".45"/>
    <g stroke="${lineW}" stroke-width=".8" stroke-linecap="round" fill="none"><path d="M${ex[0]-7} 6 q-8 -3 -15 -3 M${ex[0]-7} 8 q-8 0 -15 2 M${ex[1]+7} 6 q8 -3 15 -3 M${ex[1]+7} 8 q8 0 15 2"/></g>
    <path d="M-18 -8 Q-18 -19 -14 -21 Q-10 -17 -8 -14 Z" fill="#f6a6b8" opacity="${L.point?0:.85}"/><path d="M18 -8 Q18 -19 14 -21 Q10 -17 8 -14 Z" fill="#f6a6b8" opacity="${L.point?0:.85}"/>`;

  return `<g class="${spec.cls||''}">
   <ellipse cx="${spec.sh?.[0]||100}" cy="${spec.sh?.[2]||151}" rx="${spec.sh?.[1]||52}" ry="5" fill="rgba(40,70,40,.2)"/>
   <mask id="${mid}" maskUnits="userSpaceOnUse" x="-30" y="-30" width="260" height="220">${W(spec.shapes.join(''))}${W(legShapes)}${tail}${W(headG)}</mask>
   <g filter="url(#${fzFilter(edge)})"><g mask="url(#${mid})">
     <rect x="-30" y="-30" width="260" height="220" fill="${B}"/>
     ${pat}
     <g transform="translate(${H.x} ${H.y}) rotate(${H.rot||0}) scale(${H.s||1})">${hp}</g>
     <rect x="-30" y="-30" width="260" height="220" fill="url(#p5fur)" opacity="${dark?.55:.9}"/>
     <rect x="-30" y="-30" width="260" height="220" fill="url(#p5sh)"/>
     <rect x="-30" y="-30" width="260" height="220" fill="url(#p5lt)"/>
   </g></g>
   <g stroke="${line}" stroke-width="1.5" stroke-linecap="round" fill="none" opacity=".75">${spec.lines||''}
     ${legs.filter(l=>!l.far&&!l.noEdge).map(l=>{const {L:Ls,R:Rs}=tubeSides(l.pts,l.ws);const side=l.edge==='L'?Ls:Rs;const k=side.slice(1);return k.length>1?`<path d="${smoothOpen(k)}"/>`:''}).join('')}
     ${legs.filter(l=>!l.beans).map(l=>{const e=l.pts[l.pts.length-1];return toes(e[0],e[1]+l.ws[l.ws.length-1]*.32,l.dir,l.rot,l.s)}).join('')}</g>
   ${legs.filter(l=>l.beans).map(l=>{const e=l.pts[l.pts.length-1];return `<g transform="translate(${e[0]} ${e[1]}) rotate(${l.rot})" fill="#f4a3b5"><ellipse cx="0" cy="1" rx="3" ry="2.3"/><circle cx="-3.4" cy="-2.4" r="1.2"/><circle cx="0" cy="-3.6" r="1.2"/><circle cx="3.4" cy="-2.4" r="1.2"/></g>`}).join('')}
   <g transform="translate(${H.x} ${H.y}) rotate(${H.rot||0}) scale(${H.s||1})">${face}</g>
  </g>`;
}

/* ================= 자세 ================= */
const P={
sit:{sh:[96,50],cls:'br',
  shapes:[E(94,114,36,35),E(82,128,36,21),E(114,100,23,28),E(74,144,22,8)],
  legs:[LEG([[110,104],[109,126],[110,142]],[17,12,10]),LEG([[124,104],[125,126],[126,142]],[16,12,10]),LEG([[70,140],[84,144]],[12,10],{noEdge:1})],
  tail:'M60 140 C44 151, 72 156, 100 152',tw:10,
  head:{x:124,y:70,off:4},spine:[[64,116],[80,92],[100,82],[118,80]],sr:26,chest:[118,104,13,22]},
sitF:{sh:[100,40],cls:'br',
  shapes:[TORSO([[86,66],[114,66],[123,84],[127,104],[135,122],[136,140],[130,150],[100,152],[70,150],[64,140],[65,122],[73,104],[77,84]]),E(77,133,15,17),E(123,133,15,17)],
  legs:[LEG([[92,94],[91,124],[91,145]],[15,12,10.5],{dir:-1}),LEG([[108,94],[109,124],[109,145]],[15,12,10.5])],
  creases:[[[80,112],[74,128],[80,144]],[[120,112],[126,128],[120,144]]],
  tail:'M134 144 C152 150, 140 158, 116 156',tw:10,
  head:{x:100,y:50,off:0,view:'front'},spine:[[100,70],[100,98],[100,128]],sr:30,chest:[100,98,15,26],view:'front'},
sit90:{sh:[96,50],cls:'br',
  shapes:[E(94,114,36,35),E(82,128,36,21),E(114,100,23,28),E(74,144,22,8)],
  legs:[LEG([[112,104],[113,126],[115,142]],[16,12,10],{far:1}),LEG([[122,104],[124,126],[126,142]],[16,12,10]),LEG([[70,140],[84,144]],[12,10],{noEdge:1})],
  tail:'M60 140 C44 151, 72 156, 100 152',tw:10,
  head:{x:126,y:74,s:.84,view:'side'},spine:[[64,116],[80,92],[100,82],[118,80]],sr:26,chest:[118,104,13,22],view:'side'},
sitB:{sh:[100,40],cls:'br',
  shapes:[TORSO([[85,52],[115,52],[119,66],[120,82],[125,100],[132,116],[134,130],[132,146],[120,152],[100,153],[80,152],[68,146],[66,130],[68,116],[75,100],[80,82],[81,66]]),E(78,136,19,17),E(122,136,19,17)],
  legs:[],
  tail:'M96 149 C76 157, 50 157, 32 147',tw:11,
  head:{x:100,y:44,off:0,s:.86,view:'back'},spine:[[100,58],[100,96],[100,140]],sr:34,view:'back'},
walk90A:{sh:[100,40],cls:'sw',
  shapes:[TORSO([[46,90],[70,84],[96,85],[122,84],[142,81],[155,88],[158,104],[152,117],[132,122],[108,122],[84,123],[62,122],[46,114],[40,101]])],
  legs:[LEG([[130,112],[127,131.0],[123,146]],[15,10.5,9],{far:1}),LEG([[78,112],[84,129.3],[80,138.7],[86,146]],[21,11,9.5,8.5],{far:1}),
        LEG([[141,110],[147,130.0],[153,146]],[16,11,9.5]),LEG([[64,112],[59,129.3],[52,138.7],[48,146]],[23,12,10,9])],
  tail:'M44 98 C22 110, 14 76, 24 48',tw:10,
  head:{x:163,y:83,s:.72,view:'side'},spine:[[44,98],[70,90],[100,90],[130,88],[148,92]],sr:22,chest:[146,108,10,12],view:'side'},
walk90B:{sh:[100,40],cls:'sw',
  shapes:[TORSO([[46,90],[70,84],[96,85],[122,84],[142,81],[155,88],[158,104],[152,117],[132,122],[108,122],[84,123],[62,122],[46,114],[40,101]])],
  legs:[LEG([[132,112],[138,131.0],[143,146]],[15,10.5,9],{far:1}),LEG([[66,112],[62,129.3],[55,138.7],[51,146]],[21,11,9.5,8.5],{far:1}),
        LEG([[140,110],[137,130.0],[133,146]],[16,11,9.5]),LEG([[78,112],[83,129.3],[79,138.7],[85,146]],[23,12,10,9])],
  tail:'M44 98 C22 110, 14 76, 24 48',tw:10,
  head:{x:167,y:80,s:.86,view:'side'},spine:[[44,98],[70,90],[100,90],[130,88],[148,92]],sr:22,chest:[146,108,10,12],view:'side'},
stand34:{sh:[100,40],cls:'br',
  shapes:[TORSO([[54,70],[72,64],[98,68],[122,73],[144,77],[155,89],[153,105],[141,113],[120,111],[98,114],[80,120],[62,118],[52,102],[50,84]]),E(72,92,22,27)],
  legs:[LEG([[128,106],[126,128],[124,146]],[17,11,9],{dir:-1,far:1}),LEG([[86,108],[86,130],[87,146]],[14,11,9.5],{dir:-1,far:1}),
        LEG([[141,104],[145,127],[142,148]],[21,12,10],{dir:-1}),LEG([[66,106],[64,130],[63,148]],[16,12,10.5],{dir:-1})],
  tail:'M150 84 C164 70, 167 46, 158 28',tw:9,
  head:{x:62,y:56,off:-6,s:.74},spine:[[150,86],[126,76],[100,72],[78,70]],sr:31,chest:[70,92,14,22]},
loaf:{sh:[100,58],cls:'br',
  shapes:[E(98,124,50,27),'<rect x="48" y="122" width="100" height="27" rx="13"/>',E(132,138,16,10)],
  legs:[LEG([[136,140],[142,145]],[11,9],{noEdge:1}),LEG([[124,142],[128,146]],[11,9],{noEdge:1,far:1})],
  tail:'M52 140 C44 154, 92 156, 122 150',tw:10,
  head:{x:140,y:100,off:3.5,face:'shut'},spine:[[54,124],[76,102],[104,98],[128,104]],sr:24,chest:[138,128,15,12]},
curl:{sh:[98,54],cls:'br',
  shapes:[E(96,124,46,26)],
  legs:[LEG([[110,136],[120,140]],[11,9],{noEdge:1})],
  tail:'M54 128 C48 154, 112 156, 134 142',tw:11,
  head:{x:128,y:118,rot:12,s:.95,off:1.5,face:'shut'},spine:[[52,128],[70,102],[96,98],[116,104]],sr:24,chest:[124,136,7,5]},
belly:{sh:[104,60],
  shapes:[E(104,114,48,30,-18)],
  legs:[LEG([[88,100],[82,86],[88,77]],[14,11,9],{rot:-150,beans:1,noEdge:1}),LEG([[102,96],[100,82],[107,74]],[14,11,9],{rot:-160,beans:1,noEdge:1}),
        LEG([[140,100],[150,86],[160,79]],[18,13,10],{rot:-140,beans:1,noEdge:1}),LEG([[148,116],[163,110],[176,104]],[18,13,10],{rot:-110,beans:1,noEdge:1})],
  tail:'M146 120 C162 130, 174 142, 190 140',tw:9,
  head:{x:58,y:126,rot:-16,off:0,face:'happy'},spine:[[150,126],[130,138],[104,142],[78,140]],sr:20,chest:[104,110,30,17,-18]},
walkA:{sh:[100,52],cls:'fA',
  shapes:[TORSO([[66,84],[86,80],[106,79],[126,78],[142,83],[150,97],[147,113],[134,124],[112,127],[92,128],[76,126],[62,118],[56,100]])],
  legs:[LEG([[122,108],[118,126],[114,143]],[16,11,9],{far:1}),LEG([[74,104],[78,122],[70,136],[74,143]],[26,14,9,8],{far:1}),
        LEG([[132,106],[138,125],[142,143]],[17,12,9.5]),LEG([[64,104],[68,122],[56,136],[58,143]],[28,15,9.5,8.5])],
  tail:'M62 92 C44 86, 40 64, 52 48',tw:10,
  head:{x:148,y:82,off:9,eyes:'small'},spine:[[62,98],[82,82],[104,80],[126,84]],sr:24,chest:[134,108,12,15]},
walkB:{sh:[100,52],cls:'fB',
  shapes:[TORSO([[66,85],[86,81],[106,80],[126,79],[142,84],[150,98],[147,114],[134,125],[112,128],[92,129],[76,127],[62,119],[56,101]])],
  legs:[LEG([[122,109],[128,127],[132,144]],[16,11,9],{far:1}),LEG([[74,105],[76,123],[64,137],[64,144]],[26,14,9,8],{far:1}),
        LEG([[132,107],[128,126],[122,144]],[17,12,9.5]),LEG([[64,105],[72,123],[68,137],[74,144]],[28,15,9.5,8.5])],
  tail:'M62 93 C44 88, 42 66, 54 50',tw:10,
  head:{x:148,y:83,off:9,eyes:'small'},spine:[[62,99],[82,83],[104,81],[126,85]],sr:24,chest:[134,109,12,15]},
leap:{sh:[100,40],cls:'lp',
  shapes:[TORSO([[52,88],[72,79],[98,74],[124,72],[142,76],[148,88],[140,100],[118,106],[94,110],[72,114],[54,110],[46,99]])],
  legs:[LEG([[124,98],[146,106],[162,110]],[15,11,9],{rot:-80,far:1}),LEG([[76,104],[58,116],[42,120]],[17,12,9],{rot:80,dir:-1,far:1}),
        LEG([[130,92],[152,96],[170,98]],[16,11,9],{rot:-84}),LEG([[70,98],[50,102],[30,102]],[18,12,9],{rot:84,dir:-1})],
  tail:'M58 90 C40 78, 36 58, 46 42',tw:10,
  head:{x:146,y:76,off:8,eyes:'small'},spine:[[56,94],[80,80],[106,78],[128,80]],sr:20,chest:[132,94,12,10]},
reach:{sh:[100,34],cls:'sw',
  shapes:[E(100,108,25,34,8),E(96,134,26,14),E(84,146,15,6),E(112,146,15,6)],
  legs:[LEG([[110,96],[124,74],[136,52]],[15,11,9.5],{rot:-150,beans:1,noEdge:1}),LEG([[90,98],[78,76],[66,54]],[15,11,9.5],{rot:150,beans:1,noEdge:1}),
        LEG([[88,138],[86,144]],[12,10],{noEdge:1}),LEG([[110,138],[112,144]],[12,10],{noEdge:1})],
  tail:'M84 132 C64 130, 56 112, 62 96',tw:10,
  head:{x:96,y:72,rot:10,off:1,face:'happy'},spine:[[90,134],[90,110],[92,90]],sr:22,chest:[104,106,12,20,8]},
lie:{sh:[100,70],cls:'br',
  shapes:[TORSO([[50,124],[72,113],[100,109],[128,110],[150,116],[162,128],[156,142],[130,147],[100,148],[70,148],[50,144],[44,134]])],
  legs:[LEG([[136,140],[156,145],[172,146]],[14,11,9],{rot:-80,far:1}),LEG([[68,140],[48,145],[32,146]],[16,12,9],{rot:80,dir:-1,far:1}),
        LEG([[144,136],[164,139],[180,140]],[15,11,9],{rot:-84}),LEG([[62,134],[42,136],[24,136]],[17,12,9],{rot:84,dir:-1})],
  tail:'M50 124 C32 116, 22 120, 12 110',tw:9,
  head:{x:152,y:116,off:6,face:'shut'},spine:[[52,124],[80,110],[110,110],[136,114]],sr:18,chest:[146,136,12,9]},
/* 사냥 자세: 가슴·머리를 땅에 붙이고 낮게 웅크림. 엉덩이는 살짝 들림. B는 엉덩이를 씰룩(옆·위로) */
crouchA:{sh:[106,52],cls:'sw',
  shapes:[TORSO([[66,92],[86,90],[108,97],[126,106],[142,113],[150,124],[146,135],[130,141],[108,141],[90,140],[74,138],[60,128],[58,106]]),E(76,122,19,20)],
  legs:[LEG([[126,128],[136,139],[146,144]],[14,11,9],{far:1}),LEG([[82,128],[90,140],[96,145]],[16,11,9],{far:1}),
        LEG([[136,126],[147,138],[157,144]],[15,11,9.5]),LEG([[70,128],[78,140],[84,145]],[18,12,9.5])],
  creases:[[[62,112],[60,126],[70,138]]],
  tail:'M60 104 C44 112, 30 120, 14 120',tw:10,
  head:{x:158,y:114,off:9,eyes:'big',pupil:1.55},spine:[[60,104],[84,95],[106,100],[128,109]],sr:22,chest:[146,128,10,10]},
crouchB:{sh:[106,52],cls:'sw',
  shapes:[TORSO([[63,86],[84,86],[107,95],[126,106],[142,113],[150,124],[146,135],[130,141],[108,141],[89,140],[72,137],[57,125],[55,101]]),E(73,118,19,21)],
  legs:[LEG([[126,128],[136,139],[146,144]],[14,11,9],{far:1}),LEG([[80,126],[89,140],[96,145]],[16,11,9],{far:1}),
        LEG([[136,126],[147,138],[157,144]],[15,11,9.5]),LEG([[68,126],[77,140],[84,145]],[18,12,9.5])],
  creases:[[[59,108],[57,122],[68,136]]],
  tail:'M57 99 C42 104, 28 108, 14 102',tw:10,
  head:{x:158,y:114,off:9,eyes:'big',pupil:1.55},spine:[[57,99],[82,91],[106,99],[128,109]],sr:22,chest:[146,128,10,10]},
/* 그루밍 A: 앞발을 입에 대고 핥아 침 묻히기 (혀) */
groomA:{sh:[96,50],cls:'br',
  shapes:[E(94,114,36,35),E(82,128,36,21),E(112,102,24,29),E(74,144,22,8),E(128,112,10,10)],
  legs:[LEG([[112,106],[111,126],[112,142]],[17,12,10]),LEG([[70,140],[84,144]],[12,10],{noEdge:1}),
        LEG([[130,116],[137,102],[139,88]],[14,12,10.5],{rot:-104,over:1})],
  tail:'M60 140 C44 151, 72 156, 100 152',tw:10,
  head:{x:128,y:76,rot:24,off:4,face:'shut',tongue:1},spine:[[64,116],[80,92],[100,82],[118,80]],sr:26,chest:[118,106,13,22]},
/* 그루밍 B: 침 묻힌 앞발로 얼굴 세수 */
groomB:{sh:[96,50],cls:'br',
  shapes:[E(94,114,36,35),E(82,128,36,21),E(112,102,24,29),E(74,144,22,8),E(128,112,10,10)],
  legs:[LEG([[112,106],[111,126],[112,142]],[17,12,10]),LEG([[70,140],[84,144]],[12,10],{noEdge:1}),
        LEG([[130,116],[139,96],[141,77]],[14,12,10.5],{rot:-128,over:1})],
  tail:'M60 140 C44 151, 72 156, 100 152',tw:10,
  head:{x:129,y:78,rot:34,off:4,face:'shut'},spine:[[64,116],[80,92],[100,82],[118,80]],sr:26,chest:[118,106,13,22]}
};
const LOOKS={
  cheese:{n:'치즈태비',base:'#f2a24a',stripe:'#d97a2c',white:'#fdf6ec'},
  white:{n:'백묘',base:'#fbf8f2'},
  mackerel:{n:'고등어',base:'#a3a8b2',stripe:'#686e7b',white:'#fbf8f2'},
  brown:{n:'갈색 태비',base:'#b98a5c',stripe:'#7b5532'},
  calico:{n:'삼색이',base:'#fbf8f2',spots:['#e8914a','#2d2a32']},
  tuxedo:{n:'턱시도',base:'#2d2b33',white:'#fbf8f2',blaze:true},
  black:{n:'흑묘',base:'#2d2b33'},
  grey:{n:'회색이',base:'#9ea4ae'},
  siamese:{n:'샴',base:'#efe3d0',point:'#6b4a3b'}
};
/* S4c 시험용. 아이마다 길이는 고정한다. 관절의 각도와 가려지는 부위만 자세별로 정한다.
   좌표는 기존 200×160 단위. 정면에서는 깊이(z)를 제외한 x,y만 실루엣에 투영한다. */
function jointChain(start,end,lengths,tipShift,bend){
  const [a,b,c]=lengths;
  const joint=[end[0]-tipShift,end[1]-Math.sqrt(c*c-tipShift*tipShift)];
  const dx=joint[0]-start[0],dy=joint[1]-start[1],d=Math.hypot(dx,dy);
  if(!d||d>a+b||d<Math.abs(a-b))throw Error('마디 길이 범위를 벗어난 발 위치');
  const u=(a*a-b*b+d*d)/(2*d),v=bend*Math.sqrt(Math.max(0,a*a-u*u));
  return [start,[start[0]+(dx*u+dy*v)/d,start[1]+(dy*u-dx*v)/d],joint,end];
}

// 제어점 간 직선거리가 아닌 곡선 길이로 각 꼬리를 맞춘다.
function fittedTail(origin,controls,length){
  let prev=[0,0],arc=0;
  for(let i=1;i<=256;i++){
    const t=i/256,u=1-t;
    const p=[0,1].map(j=>3*u*u*t*controls[0][j]+3*u*t*t*controls[1][j]+t*t*t*controls[2][j]);
    arc+=Math.hypot(p[0]-prev[0],p[1]-prev[1]);
    prev=p;
  }
  return [origin,...controls.map(p=>p.map((x,j)=>origin[j]+x*length/arc))];
}

function profilePose(pose,b,dir){
  const front=pose==='sit',curl=pose==='curl',phase=pose==='walkA'?1:-1;
  const project=([x,y])=>[dir<0?200-x:x,y];
  const sum=xs=>xs.reduce((a,v)=>a+v,0);
  const r=b.depth,floor=143,legs=[],bones={},shapes=[],creases=[];
  let hip,shoulder,head,curve,spine3;
  function addLimb(side,kind,points,widths,far,visible=true){
    bones[side+kind]=points.map(p=>[...project(p),p[2]||0]);
    if(!visible)return;
    const pts=points.map(project),pawDir=front?(side==='left'?1:-1):dir;
    const leg=LEG(pts,widths.map(w=>w*Math.sqrt(r/23)),{dir:pawDir,far,s:Math.sqrt(r/23)});
    legs.push({...leg,side,fore:kind==='Fore'});
  }
  if(front){
    const y=floor-sum(b.fore)+1;
    hip=[100,122];shoulder=[100,y];
    spine3=[[...hip,Math.sqrt(b.back**2-(122-y)**2)],[...shoulder,0]];
    head={x:100,y:y-36,s:b.head,view:'front'};
    const w=r*1.34;
    shapes.push(TORSO([[80,y-26],[120,y-26],[100+r,y],[100+w,118],[100+w,139],
      [100+w*.7,146],[100-w*.7,146],[100-w,139],[100-w,118],[100-r,y]]));
    for(const sign of [-1,1]){
      const side=sign===1?'left':'right',x=100+sign*r*.4,hx=100+sign*r;
      shapes.push(E(hx,127,r*.64,19));
      creases.push([[hx,111],[hx+sign*6,128],[hx,139]]);
      // 엎어 접은 뒷다리는 깊이 방향으로 굽는다. 뒷발 앞부분만 노출된다.
      const folded=jointChain([0,122],[0,142],b.hind,2,1);
      const z=spine3[0][2];
      addLimb(side,'Hind',folded.map(([p,q])=>[hx,q,z-p]),[],true,false);
      shapes.push(E(hx,141,7,5));
      addLimb(side,'Fore',jointChain([x,y],[x+sign*1.5,floor],b.fore,0,sign),[16,13,10,10],false);
    }
    curve=fittedTail([100+w,131],[[15,24],[-16,19],[-53,18]],b.tail);
  }else if(curl){
    hip=[100-b.back*.42,123];shoulder=[100+b.back*.42,123];
    const rise=Math.sqrt((b.back/2)**2-(b.back*.42)**2);
    spine3=[[...hip,0],[100,123-rise,0],[...shoulder,0]];
    head={x:100+dir*b.back*.35,y:118,rot:dir*12,off:dir*2,s:b.head,face:'shut'};
    shapes.push(E(100,123,b.back*.42+r*.83,r+2));
    for(const side of ['right','left']){
      // 웅크린 발은 몸 안에 접는다. 흰 양말이나 점이 몸 위로 새지 않도록 마스크에서도 제외.
      addLimb(side,'Hind',jointChain(hip,[hip[0]+16,137],b.hind,2,1),[],false,false);
      addLimb(side,'Fore',jointChain(shoulder,[shoulder[0]-13,138],b.fore,-2,-1),[],false,false);
    }
    creases.push([[hip[0]-3,108],[hip[0]+22,106],[hip[0]+20,136]].map(project));
    curve=fittedTail([hip[0]-r*.7,122],[[0,33],[43,34],[72,24]],b.tail);
  }else{
    // 보행 두 위상에서 접지점이 바뀐다. 골반~어깨 길이는 일정하다.
    const y=floor-sum(b.fore)+4+(phase<0?1:0),hy=floor-sum(b.hind)+10+(phase<0?1:0);
    const half=Math.sqrt(b.back*b.back-(y-hy)**2)/2;
    hip=[96-half,hy];shoulder=[96+half,y];
    spine3=[[...hip,0],[...shoulder,0]];
    const [x]=hip,[s]=shoulder;
    head={x:project([s+16,y])[0],y:y-20,s:b.head,off:dir*7,eyes:'small'};
    const outline=[[x-11,hy-10],[x,hy-r*.85],[96,y-r],[s+3,y-r*.95],[s+17,y-9],
      [s+16,y+9],[s+4,y+r*.89],[96,y+r],[x+1,hy+r*.91],[x-12,hy+9]];
    shapes.push(TORSO(outline.map(project)));
    for(const far of [true,false]){
      const side=(dir===1)!==far?'right':'left',step=phase*(far?-1:1);
      const footY=floor-(far?3:0);
      addLimb(side,'Hind',jointChain(hip,[x-10*step,footY],b.hind,2,1),[26,16,10,9],far);
      addLimb(side,'Fore',jointChain(shoulder,[s+11*step,footY],b.fore,2,-1),[17,13,10,10],far);
    }
    curve=fittedTail([x-7,hy-7],[[-22,-7],[-24,-35],[-10+phase*2,-52]],b.tail);
  }
  const tailPoints=curve.map(project);
  const spine=spine3.map(project);
  const chest=[...project(shoulder),r*.55,r];
  return {shapes,legs,head,creases,spine,sr:r,chest,view:front?'front':'q',
    sh:P[pose].sh,cls:P[pose].cls,tw:b.tailWidth,
    tail:'M'+tailPoints[0].join(' ')+' C'+tailPoints.slice(1).flat().join(' '),
    skeleton:{limbs:bones,spine:spine3.map(p=>[...project(p),p[2]]),tail:tailPoints}};
}

function geom(name,body,dir=1){
  const sp=body?profilePose(name,body,dir):P[name];
  const allLegs=sp.legs||[],legs=allLegs.filter(l=>!l.over),overLegs=allLegs.filter(l=>l.over);   /* over: 얼굴 앞으로 올린 앞발은 따로 그려 위에 얹음 */
  const headG=`<g transform="translate(${sp.head.x} ${sp.head.y}) rotate(${sp.head.rot||0}) scale(${sp.head.s||1})">${HEAD2(sp.head.off||0,sp.head.view)}</g>`;
  const W=v=>v.replace(/\/>/g,' fill="#fff"/>');
  const tailL=sp.tail?(()=>{const n=sp.tail.match(/-?[\d.]+/g).map(Number);const x0=n[0],y0=n[1],k=1.18;
      const q=n.map((v,i)=>i<2?v:(i%2?y0+(v-y0)*k:x0+(v-x0)*k));return `M${q[0]} ${q[1]} C${q[2]} ${q[3]}, ${q[4]} ${q[5]}, ${q[6]} ${q[7]}`})():null;
  /* 꼬리 끝 까딱: 뒤쪽 절반만 휘게, 몸 바깥쪽으로(땅 밑으로는 안 감) */
  const bcx=(sp.spine||[[100,100]]).reduce((t,p)=>t+p[0],0)/(sp.spine||[1]).length,bcy=(sp.spine||[[100,100]]).reduce((t,p)=>t+p[1],0)/(sp.spine||[1]).length;
  const flickD=a=>{const n=tailL.match(/-?[\d.]+/g).map(Number);const [x0,y0,c1x,c1y,c2x,c2y,x3,y3]=n;
    const rot=(px,py,ang)=>{const r=ang*Math.PI/180,dx=px-c1x,dy=py-c1y;return [c1x+dx*Math.cos(r)-dy*Math.sin(r),c1y+dx*Math.sin(r)+dy*Math.cos(r)]};
    const score=g=>{const t=rot(x3,y3,g);return Math.hypot(t[0]-bcx,t[1]-bcy)-Math.max(0,t[1]-y3-1)*4-Math.max(0,34-Math.hypot(t[0]-sp.head.x,t[1]-sp.head.y))*3};
    const g=(score(10)>=score(-10)?1:-1)*a;const q2=rot(c2x,c2y,g*.5),q3=rot(x3,y3,g);
    return `M${x0} ${y0} C${c1x} ${c1y}, ${q2[0].toFixed(2)} ${q2[1].toFixed(2)}, ${q3[0].toFixed(2)} ${q3[1].toFixed(2)}`};
  const tailSvg=tailL?`<path d="${tailL}" fill="none" stroke="#fff" stroke-width="${(sp.tw||10)+2}" stroke-linecap="round"/>`:'';
  const open_=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 160" width="200" height="160">`;
  const bodyInner=`${W(sp.shapes.join(''))}${W(legs.map(l=>l.shape).join(''))}${W(headG)}`;
  const svgBody=open_+bodyInner+'</svg>',svgTail=open_+tailSvg+'</svg>';
  const svgFlick=a=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 160" width="200" height="160">${W(sp.shapes.join(''))}${W(legs.map(l=>l.shape).join(''))}<path d="${flickD(a)}" fill="none" stroke="#fff" stroke-width="${(sp.tw||10)+2}" stroke-linecap="round"/>${W(headG)}</svg>`;
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 160" width="200" height="160">${W(sp.shapes.join(''))}${W(legs.map(l=>l.shape).join(''))}${sp.tail?`<path d="${sp.tail}" fill="none" stroke="#fff" stroke-width="${(sp.tw||10)+2}" stroke-linecap="round"/>`:''}${W(headG)}</svg>`;
  const svgOver=overLegs.length?open_+W(overLegs.map(l=>l.shape).join(''))+'</svg>':null;
  return {...(body?{skeleton:sp.skeleton}:{}),svg,svgBody,svgOver,hasOver:!!overLegs.length,svgTail,svgFlick,flickD:a=>tailL?flickD(a):null,tailLow:tailL?(()=>{const n=tailL.match(/-?[\d.]+/g).map(Number);return n[7]>n[1]-6})():false,tailL,tailBase:tailL?tailL.match(/-?[\d.]+/g).slice(0,2).map(Number):null,head:sp.head,legEnds:allLegs.map(l=>l.pts[l.pts.length-1]),sr:sp.sr||22,legs:allLegs.map(l=>({...(body?{side:l.side,fore:l.fore}:{}),pts:l.pts,far:!!l.far,ws:l.ws,dir:l.dir,rot:l.rot,s:l.s,beans:!!l.beans,over:!!l.over})),view:sp.view||'q',creases:sp.creases||[],tail:sp.tail,tw:sp.tw||10,spine:sp.spine||[],chest:sp.chest,sh:sp.sh,cls:sp.cls}}
window.NyangPose5={EARS,LOOKS,POSES:Object.keys(P),geom,
  render(pose,look,id){const L=typeof look==='string'?LOOKS[look]:look;id=(id||pose).replace(/\W/g,'');
    if(pose==='walk')return `<svg class="p5 p5-walk" viewBox="0 0 200 160" width="100%" overflow="visible">${cat(P.walkA,L,id+'a')}${cat(P.walkB,L,id+'b')}</svg>`;
    return `<svg class="p5 p5-${pose}" viewBox="0 0 200 160" width="100%" overflow="visible">${cat(P[pose],L,id)}</svg>`}};
})();
