// 새 아이 스크래쳐: 확인받은 화면(cat-scratch-page.cjs)에서 움직임 계산을 꺼내고, 초원에는 판의 자리와 크기만 맞춘다(12-24 확정 화면, 가나 님이 초원에 연결하기로 함)
// 서 있는 몸과 먼 다리는 45° 걷기의 그림과 픽셀까지 같아 다시 싣지 않는다. 낮춘 몸, 눈 감은 얼굴, 두 앞발 사이 그림만 싣는다
const BOARD=1774/4.06*1.93/300;   // 확정 화면에서 아이에 대한 판의 너비. 다른 아이의 판은 2.32
function readScratch(name,all){
  const a=all.indexOf('const D='),i=all.indexOf(',IMG={',a),b=all.indexOf('\nconst {W,H,K,X0,Y0,T}=D',i),c=all.indexOf("\nconst cv=$('cv')",b);if([a,i,b,c].some(n=>n<0))throw Error(name+' 스크래쳐 화면의 형식이 다름');
  const swap=(t,a,b)=>{if(t.split(a).length!==2)throw Error(name+' 스크래쳐 한 곳이 아님: '+a);return t.replace(a,()=>b)},cut=(a,b)=>{const i=all.indexOf(a),j=all.indexOf(b,i);if(i<0||j<0)throw Error(name+' 스크래쳐: '+a);return all.slice(i+a.length,j)};
  const img=JSON.parse(all.slice(i+5,all.indexOf('}',i)+1)),D=JSON.parse(all.slice(a+8,i));for(const k of ['stand','far'])delete D.cells[k];
  let calc=swap(all.slice(b,c),"document.documentElement.style.setProperty('--r',CW/CH);",'');calc=swap(calc,'$=i=>document.getElementById(i),','');calc=swap(calc,",stand:mesh('stand'),far:mesh('far')};",'};');if(calc.includes('document'))throw Error(name+' 스크래쳐 화면의 형식이 다름');
  let frag=cut('gl.FRAGMENT_SHADER,','));\ngl.linkProgram').replace(/\bv\b/g,'w').replace(/\buv\b/g,'v');   // 초원은 그림 좌표를 v로 넘긴다
  for(const [x,y] of [['precision highp float;','precision highp float;uniform vec4 boxA,boxC;uniform vec3 tint;uniform float fade;'],['uniform vec2 at;',''],['w=v-at;','w=v-vec2(${AT.map(n2)});'],['vec2 s=v/vec2(${W}.,${H}.);','vec2 s=(v-boxA.xy)/boxA.zw,z2=(v-boxC.xy)/boxC.zw;'],['texture2D(a,s)','texture2D(a,s,-.6)'],['texture2D(c,s)','texture2D(c,z2,-.6)'],['gl_FragColor=k;','gl_FragColor=vec4(k.rgb*mix(vec3(1.),tint,.22),k.a)*fade;']])frag=swap(frag,x,y);
  const move=cut('else{const n=paw(','shade(0,6');
  return {img:{near:img.near,closed:img.shut,fore:img.fore},code:`${all.slice(0,a)}const D=${JSON.stringify(D)};${calc}
const n2=n=>n.toFixed(3),AT=[0,1].map(i=>D.eyes[0].at[i]+D.hd[i]),RAW=M,BASE=Y0-(6+(D.GR||0))*K,FRAG=${frag};
const moved=(t,tail,ear)=>{const s={tail,ear},fast=ss(2.2,2.6,t)*(1-ss(3.6,4,t));const n=paw(${move}return {...s,n,f,blink:blink(t)}};
const OUT=Object.fromEntries(['near','fore'].map(k=>[k,{v:RAW[k].v.map(o=>({x:o.X,y:o.Y,o})),ix:Array.from(RAW[k].ix),pos:RAW[k].pos}]));
return {W,H,K,M:OUT,
  eyes:D.eyes.map(e=>({eye:[e.E[0]+AT[0],e.E[1]+AT[1],e.E[2],e.E[3]]})),place:(k,v,s)=>{const m=OUT[k];m.src??=m.v.map(q=>q.o);place({v:m.src,pos:m.pos},s)},frag:FRAG,root:0,at:{near:[X0-34*K,BASE]},rig:null,earTurn:()=>0,blinkAt:()=>0,state:()=>({}),
  scratch:{total:TOTAL,low,blink,moved,board:[(D.board[0]+${1774/2}-X0+34*K)/K,(BASE-D.board[1]-${887})/K],
    shades:(t,s)=>{const g=(D.GR||0)+6,p=([x,y,w,h,k])=>[x+34,y-g,w/K,h/K,k];return (low(t)?[[0,g,470,52,.22],...D.soles.hind.map(([x,y])=>[x,y+.6,100,22,.62]),...[['near',s.n],['far',s.f]].map(([q,m])=>[REST_[q][2][0]+m.x+1,REST_[q][2][1]-9,100,22,.62*(1-.6*m.up)])]:[...D.soles.stand.map(([x,y])=>[x,y+.6,100,22,.62]),[-40,g,430,52,.22]]).map(p)}}};`};
}
function patch(file,text,cats={}){
  const one=(a,b)=>{if(text.split(a).length!==2)throw Error('스크래쳐 '+(text.split(a).length-1)+'곳: '+a);text=text.replace(a,()=>b)};
  // 넓힌 판은 올라서는 높이와 너비도 그만큼 넓다
  if(file==='meadow/paths.js'){one('const radius=tray?1.16:object.r;','const wide=Math.max(2.32,object.m?.scale.x||0),radius=tray?wide/2:object.r;');one('tray?2.32*45/256:','tray?wide*45/256:');return text}
  if(file!=='nyangdongsan.html')return text;
  one("k==='bowl'&&c.art.rig?.sip)){","k==='bowl'&&c.art.rig?.sip||k==='scratch'&&c.art.rig?.scratch)){");
  one("?codeTimes.scratch:c.art.id==='gon'?gonScratchDuration:5;","?codeTimes.scratch:c.art.id==='gon'?gonScratchDuration:c.art.rig?.scratch||5;");
  one("else if(g.k==='scratch'&&!(","else if(g.k==='scratch'&&!c.art.rig?.scratch&&!(");
  one("g?.k==='bowl'&&!c.art.rig||g?.k==='scratch');","g?.k==='bowl'&&!c.art.rig||g?.k==='scratch'&&!c.art.rig);");
  // 판의 가운데가 아니라 확정 화면처럼 앞발 쪽이 넓게 남는 자리에 선다. 다가온 쪽을 보고 긁는다
  one("peanut:1.02,scratch:0,","peanut:1.02,scratch:c?.art.rig?.scratch?((g.x-c.x)*right.x+(g.z-c.z)*right.z<0?-.36:.36):0,");
  one("const giftSize=(k,owner)=>{const width=","const rigTray=owner=>!!cats.find(o=>o.owner===owner)?.art.rig?.scratch;\nconst giftSize=(k,owner)=>{const width=k==='scratch'&&rigTray(owner)?"+BOARD.toFixed(3)+":");
  one("    if(g.k==='bowl'&&!g.fit&&!g.e","    if(g.k==='scratch'&&!g.fit&&g.m.userData.ready&&rigTray(g.owner)){g.fit=true;g.m.scale.multiplyScalar("+(BOARD/2.32).toFixed(4)+")}   /* 확정 화면에서 아이와 판의 크기 비율 */\n    if(g.k==='bowl'&&!g.fit&&!g.e");
  // 주소 끝에 #스크래쳐-먼치킨처럼 이름을 붙이면 그 아이가 나와 되풀이해 긁는다(이름이 없으면 치즈). 시험용이고 저장하지 않는다
  const looks=JSON.stringify(Object.fromEntries(Object.entries(cats).map(([k,c])=>[c.name,k])));
  one('</body>',`<script type="module">const [what,who='치즈']=decodeURIComponent(location.hash).split('-');if(what==='#스크래쳐'){const look=(${looks})[who];let c=null,free=0,busy=false;setInterval(async()=>{const d=window.__dbg;if(!window.__ok||!d||!look||busy)return;document.querySelector('#welcome[open] .visit')?.click();if(document.querySelector('dialog[open]'))return;
  if(!c){busy=true;try{c=await d.addGuest({id:'scratch-test',name:who,age:3,look})}finally{busy=false}return}
  if(c.act||c.goal||c.want||c.hop){free=0;return}if(++free<7)return;free=0;const old=d.GIFTS.find(g=>g.owner===c.owner&&g.k==='scratch');if(old)d.removeGift(old);d.placeGift('scratch',c)},400)}</script></body>`);
  return text;
}
module.exports={readScratch,patch};
