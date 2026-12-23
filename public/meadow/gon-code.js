// 곤지: 확정된 동작 화면의 관절 코드로 초원에서 움직인다. 화면의 그림과 계산은 gon/에 있고(scripts/cat-gon-code.cjs) 여기서는
// 초원의 상태를 화면의 시각으로 바꾸고, 그린 그림을 초원의 크기와 발 자리에 놓는다. 사냥은 아직 옛 그림을 쓴다.
import * as THREE from 'three';
import {makeStage} from './cat-code.js';
import {sheets} from './frames.js';

// k: 화면 1px의 초원 길이. 머리 크기가 모든 자세에서 같도록 쟀다. x: 그림 테두리의 가운데, y: 바닥.
// box: 화면 속 테두리[왼쪽,오른쪽,아래], face: 화면에서 얼굴 자리[왼쪽,위,오른쪽,아래]의 비율(이름표와 하트)
const at=(k,box,x,y,face)=>({k,box,x,y,face});
const R=.00138,L=.00167,F=.0014325,standR=.00139,standL=.00167;
const loafR=at(.00181,[83,1073,750],-.014,-.062,[.57,.11,.89,.53]),loafL=at(.001877,[113,1099,759],.036,-.064,[.13,.11,.42,.53]);
const curlR=at(.0010955,[187,1456,1084],-.006,-.001,[.46,.27,.88,.8]),curlL=at(.0011,[129,1526,1086],0,-.001,[.07,.27,.5,.8]);
const sitR=at(R,[86,1116,1481],-.015,-.004,[.51,.04,.91,.34]),sitL=at(L,[90,997,1229],.013,-.011,[.11,.03,.5,.34]),sitF=at(F,[87,1049,1517],-.005,-.002,[.35,.1,.77,.38]);
const poses={
  walkR:at(.00125,[120,1794,1644],.004,0,[.63,.07,.92,.38]),walkL:at(.00126,[187,1931,1717],.018,0,[.08,.1,.32,.38]),
  walkR45:at(standR,[166,1253,1569],-.009,-.002,[.52,.1,.86,.38]),walkL45:at(standL,[220,1213,1390],.015,-.002,[.18,.15,.48,.42]),
  walkF:at(.00145,[270,1000,1513],.003,0,[.37,.1,.74,.38]),walkB:at(.0013,[236,969,1661],.001,0,[.28,.06,.74,.36]),
  sitR,sitL,sitF,washR:sitR,washL:sitL,washF:sitF,loafR,loafL,petLoafR:loafR,petLoafL:loafL,curlR,curlL,petCurlR:curlR,petCurlL:curlL,
  // 봉지만큼 판이 넓다. 몸은 엎드린 자리 그대로다
  churuR:{...loafR,face:[.52,.11,.81,.5]},churuL:{...loafL,box:[239,1225,759],face:[.22,.1,.48,.5]},
  // 기지개와 스크래쳐의 몸은 45° 서기 원화를 .8477배, .967배로 옮긴 것이다. 앞발을 딛고 선 자리에서 이어진다
  stretchR:at(standR/.8477,[149,1017,1396],.034,-.002,[.34,.15,.6,.42]),stretchL:at(standL/.967,[554,1489,1333],-.007,-.002,[.33,.13,.6,.4]),
  scratchR:at(standR/.8477,null,0,0,[.55,.22,.79,.46]),scratchL:at(standL/.967,null,0,0,[.27,.27,.47,.5]),
  drinkR:at(.56/423.98,null,0,0,[.61,.19,.88,.63]),drinkL:at(.56/424.85,null,0,0,[.12,.19,.43,.62])
};
const low={stretchR:[.5,.57,.76,.84],stretchL:[.2,.57,.46,.84]};
// 발이 닿는 점[화면 x,y]과 스크래쳐 판에서 그 점이 놓인 자리[판 가운데에서 오른쪽으로, 윗줄에서 아래로] (판 원화 1774×887)
const tray={R:[[971,1261],[41,423]],L:[[913,1253],[-7,415]]};
// 컵 가운데와 바닥의 화면 자리. 컵은 초원에 놓인 것을 쓴다
const mug={R:[1334.4,1057.2],L:[377.4,1058.3]};
export const sipSide={R:.88,L:.76};          // 컵에서 이만큼 떨어져 선다
const licks=[[1.75,.42],[2.24,.42],[2.72,.4],[3.2,.42],[4.02,.42],[4.5,.4],[4.98,.42],[5.47,.44]];
export const codeTimes={wash:8.6,scratch:5.4,sip:9.2};
const petTime=4.12,stride=.474,roomMB=120;
export const gonPace=.6;                      // 보폭이 짧은 아이의 걷는 속도

const strides=['walkR','walkL','walkL45','walkR45','walkF','walkB'],stands={100:'walkR',101:'walkL',105:'walkL45',109:'walkR45',113:'walkF',117:'walkB'};
const still={0:'sitR',16:'sitR',72:'sitR',70:'sitL',71:'sitF',1:'loafR',17:'loafR',80:'loafL',81:'loafL',2:'curlR',82:'curlL'};
function keyOf(n){
  if(n>=120&&n<168)return strides[(n-120)>>3];
  if(n>=45&&n<=48)return 'washR';if(n>=73&&n<=76)return 'washL';if(n>=83&&n<=86)return 'washF';
  if(n>=87&&n<=91)return 'stretchR';if(n>=92&&n<=96)return 'stretchL';
  return stands[n]??still[n];
}
const smooth=THREE.MathUtils.smoothstep;
const earAt=t=>{const b=(t+3.4)%5.6;return b<.34?Math.sin(Math.PI*b/.34)**2:0},earSide=t=>Math.floor((t+3.4)/5.6)%2;
const blinkAt=t=>{const b=(t+2.1)%4.3,e=v=>v*v*(3-2*v);return b<.11?e(b/.11):b<.16?1:b<.33?1-e((b-.16)/.17):0};

let stage=null,turn=Promise.resolve();
const all=new Set();                          // 열어 둔 자세 전부. 오래 안 쓴 것부터 치운다
export function useRenderer(renderer){
  try{stage=makeStage(renderer)}catch{stage=null}
  renderer.domElement.addEventListener('webglcontextlost',()=>{for(const p of all)p.gone();all.clear();stage=null});
  renderer.domElement.addEventListener('webglcontextrestored',()=>{try{stage=makeStage(renderer)}catch{stage=null}});
}
const material=()=>new THREE.ShaderMaterial({
  transparent:true,side:THREE.DoubleSide,forceSinglePass:true,toneMapped:false,depthTest:false,depthWrite:false,
  blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
  uniforms:{page:{value:null},rect:{value:new THREE.Vector4()},tint:{value:null},flip:{value:0},breath:{value:new THREE.Vector4()}},
  vertexShader:'uniform float flip;varying vec2 v;void main(){v=vec2(mix(uv.x,1.-uv.x,flip),uv.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform sampler2D page;uniform vec3 tint;varying vec2 v;void main(){vec4 s=texture2D(page,v,-.5);gl_FragColor=vec4(s.rgb*mix(vec3(1.),tint,.22),s.a);}'
});

export function giveCode(c){
  const open=new Map(),old=c.mesh.material,own=material();own.uniforms.tint.value=old.uniforms.tint.value;
  let amount=0,last=null,held=null,petAt=null,petKey=null,drawnAt=-1,drawnKey='',wanted=[];
  // 한 번에 하나씩 연다. 그래야 여러 자세를 준비하느라 화면이 멈추지 않는다
  function get(key,time){
    let p=open.get(key);
    if(!p&&stage){
      const from=stage;p={used:time,ready:null,failed:false};p.gone=()=>{open.delete(key);drawnKey='';for(const k of ['scratch','churu','bowl'])if(c.art[k]?.code)c.art[k]=null};open.set(key,p);all.add(p);
      p.task=turn=turn.then(async()=>{const made=await from.open('/meadow/gon/'+key+'.js');if(from!==stage||open.get(key)!==p){if(from===stage)made.close();return}p.ready=made})
        .catch(()=>{p.failed=true;setTimeout(()=>{if(open.get(key)===p){open.delete(key);all.delete(p)}},15000)});
    }
    if(p)p.used=time;return p;
  }
  function sweep(time){
    let sum=0;for(const p of all)sum+=p.ready?.bytes??0;
    for(const [key,p] of [...open].sort((a,b)=>a[1].used-b[1].used)){if(sum<=roomMB*1e6)break;if(!p.ready||key===drawnKey||wanted.includes(key)||time-p.used<3)continue;sum-=p.ready.bytes;p.ready.close();open.delete(key);all.delete(p)}
  }
  // 곧 할 자세를 미리 연다
  function ahead(key,time){
    const side=/L(45)?$/.test(key)?'L':'R',next=key.startsWith('walk')?['walkF','walkL45','walkR45',key==='walkL45'?'walkL':'walkR','sit'+(key==='walkF'||key==='walkB'?'F':side)]
      :key.startsWith('sit')||key.startsWith('wash')?['wash'+key.at(-1),'loaf'+(key.endsWith('F')?c.restSide===105?'L':'R':side),'walkF','walk'+(key.endsWith('F')?'R':side)+'45']
      :/^(pet)?loaf/i.test(key)?['petLoaf'+side,'curl'+side,'stretch'+side,'walk'+side+'45']:/curl/i.test(key)?['petCurl'+side,'loaf'+side,'stretch'+side]:['sit'+side,'loaf'+side,'walk'+side+'45'];
    for(const k of c.transition??[])if(keyOf(k[0]))next.unshift(keyOf(k[0]));
    for(const k of next)if(all.size<40&&!open.has(k)&&[...open.values()].every(p=>p.ready||p.failed)){get(k,time);break}else if(open.has(k)&&c.transition?.length)get(k,time);
  }
  const sideOf=()=>c.scratchView===104||c.scratchView===100||c.scratchView==null&&(c.view===100||c.view===104)?'L':'R';
  const code={
    get ready(){return !!stage&&strides.some(k=>open.get(k)?.ready)},
    // 선물은 그 동작을 다 연 뒤에 시작한다. 못 열면 false를 돌려주고 옛 그림을 쓴다
    prepare(kind,time,fallback){
      if(!stage)return false;
      const keys=kind==='scratch'?['scratch'+sideOf()]:kind==='churu'?['churuL','churuR']:kind==='bowl'?['drink'+(c.sipLeft?'L':'R')]:null;
      if(!keys||c.act)return false;
      wanted=keys;               // 선물까지 걸어가는 동안 치우지 않는다
      const list=keys.map(k=>get(k,time)),name=kind;
      if(kind==='scratch')c.art.scratch={view:keys[0].endsWith('L')?104:108};else c.art[name]??={code:true};
      if(list.every(p=>p?.ready))return true;
      const pending=Promise.allSettled([...list.map(p=>p.task),c.art.pending]).then(()=>{if(c.art.pending===pending)c.art.pending=null;if(list.some(p=>p.failed)){c.art[name]=null;fallback()}});
      c.art.pending=pending;return true;
    },
    has:key=>!!open.get(key)?.ready,
    // true: 그렸다. null: 앞 그림을 그대로 둔다. false: 옛 그림으로 그린다
    draw(time,frameFor,lids){
      if(!stage)return false;
      const a=c.act,kind=a?.g.k,turning=!!c.transition?.length,t=time+c.index*2.37,dt=Math.min(.05,time-(last??time));last=time;
      let key,s,frame,shell=null;
      if(!turning&&kind==='churu'&&a.snack){key=a.snack===80?'churuL':'churuR';s={t:Math.min(a.t,8.39)};frame=13}
      else if(!turning&&kind==='scratch'){key=c.art.scratch?.view===104?'scratchL':'scratchR';s={t:Math.min(a.t,codeTimes.scratch-.001)};frame=49}
      else if(!turning&&kind==='bowl'){if(!a.sip)return false;key='drink'+a.sip;s={t:Math.min(a.t,codeTimes.sip-.001)};frame=12}
      if(!c.goal&&!a)wanted=[];
      if(kind!=='scratch'&&c.goal?.k!=='scratch')c.art.scratch=null;
      if(!key){
        frame=frameFor(c,time);key=keyOf(frame);
        if(c.petFront!=null||!key||kind&&kind!=='house'&&!turning&&a.t>0&&kind!=='churu'&&kind!=='scratch'&&kind!=='bowl'&&!still[frame])return false;
        if(kind==='house'&&!turning&&key.startsWith('curl'))shell=a.g.m;
      }
      const lid=lids(frame),going=frame>=120;
      amount=Math.max(0,Math.min(1,amount+(going?dt:-dt)/.35));
      if(!s){
        const ear={ear:earAt(t),es:earSide(t)},blink=Math.max(blinkAt(t),lid,key.startsWith('sit')?c.petLid||0:0);
        if(key.startsWith('walk'))s={p:c.step/stride,a:amount,t,...ear,blink};
        else if(key.startsWith('wash')){const n=codeTimes.wash;s={t:(n-c.groomT%n)%n}}
        else if(key.startsWith('stretch'))s={t:Math.min(2.399,Math.max(0,2.4-c.t))};
        else if(shell)s={t:time,ear:0,blink:0};
        else{
          // 엎드렸거나 자는 아이를 쓰다듬으면 확정된 쓰다듬기 한 번을 끝까지 한다
          const lie=/^(loaf|curl)/.test(key);
          if(petAt!=null&&petKey===key&&c.state==='idle'&&!turning){petAt+=dt;if(petAt>=petTime)petAt=c.petted>0?0:null}
          else petAt=lie&&c.petted>0&&c.state==='idle'&&!turning&&!blinkAt(t)?0:null;
          petKey=key;
          if(petAt!=null){const name='pet'+key[0].toUpperCase()+key.slice(1);if(get(name,time)?.ready){key=name;s={t:petAt};c.t=Math.max(c.t,petTime-petAt+.2)}else petAt=null}
          s??={t,...ear,blink:key.startsWith('loaf')&&c.pose==='curl'&&turning?Math.max(blink,smooth(.28-c.transition[0][1],.02,.22)):blink};
        }
      }
      const p=get(key,time);ahead(key,time);sweep(time);
      if(!p?.ready){
        // 여는 동안에는 앞 그림을 잠깐 둔다. 걷는 아이는 미끄러져 보이므로 옛 걸음으로 잇는다
        held??=time;return !p||p.failed||c.drawn==null||going||time-held>1.5?false:null;
      }
      held=null;
      const P=poses[key],m=p.ready,w=m.width*P.k,h=m.height*P.k;
      // 쉬는 그림은 1초에 서른 번이면 충분하다. 걷기와 놀이는 매번 그린다
      if(key!==drawnKey||going||amount>0||a||time-drawnAt>=1/31){m.shot(s);drawnAt=time;drawnKey=key}
      let x,y;
      if(kind==='bowl'&&frame===12){const [mx,my]=mug[a.sip];x=-(mx-m.width/2)*P.k;y=-a.g.m.scale.y*23/256-(m.height-my)*P.k}
      else if(frame===49){const [[fx,fy],[tx,ty]]=tray[key.at(-1)],big=a.g.m.scale.x;x=tx*big/1774-(fx-m.width/2)*P.k;y=big*((887*(1-26/128)-ty)/1774-45/256)-(m.height-fy)*P.k}
      else{
        const [l,r,b]=P.box;x=P.x-((l+r)/2-m.width/2)*P.k;y=P.y-(m.height-b)*P.k;
        if(shell){   // 집 안 자리는 확정된 구도(2304×2106)의 가운데와 바닥이다
          const left=frame===82,sheet=sheets['gon-seat'],[,,,ch,,bh]=sheet.frames[frame],foot=(sheet.footInsets?.[frame]??3)*bh*.0131*.817/ch;
          x+=((left?1612:744.5)/2304-.5)*Math.abs(shell.scale.x);y+=(1-(left?1815:1816)/2106-61/1199)*shell.scale.y+foot;
        }
      }
      const mesh=c.mesh,u=own.uniforms;
      mesh.material=own;u.page.value=m.map;u.flip.value=m.mirrored?1:0;
      mesh.scale.set(w,h,1);mesh.position.set(x,y,shell?.025:0);
      let face=P.face;if(low[key]){const q=smooth(s.t,.3,1.07)*(1-smooth(s.t,1.75,2.3));face=face.map((v,i)=>v+(low[key][i]-v)*q)}
      const [l,r]=P.box??[m.width*.15,m.width*.85];
      c.drawn={face,wide:(r-l)*P.k,shift:x+((l+r)/2-m.width/2)*P.k,hit:uv=>m.read(m.mirrored?1-uv.x:uv.x,uv.y)>100};
      c.tongue.visible=false;c.composite=frame===13;c.seatedStart=null;c.frame=frame;
      return true;
    },
    // 옛 그림으로 돌아갈 때
    leave(){if(c.mesh.material===own)c.mesh.material=old},
    keep(){c.mesh.material=own}
  };
  return code;
}
// 혀가 닿을 때마다 컵에 번지는 물결. 박자는 확정 화면과 같다
export function codeRipple(g,t){
  const wave=g.m.userData.wave,hit=licks.filter(([a,n])=>t>a+n*.43).at(-1),q=hit?(t-hit[0]-hit[1]*.43)/.95:1;
  wave.visible=q<1;if(q>=1)return;
  wave.position.x=541.5/1254-.5;wave.material.opacity=.85*(1-q)**1.4;wave.scale.setScalar((5+57*(1-(1-q)**1.6))/353.5);
}
