// 새 아이 쓰다듬기 다섯 가지(27번): node scripts/cat-pet.cjs 이름 [--out=폴더] → output/새아이-이름-쓰다듬기-{정면,식빵-오른쪽,식빵-왼쪽,잠-오른쪽,잠-왼쪽}.html 과 다섯 가지 모음
// 확정된 정면 앉기·식빵·잠 그림을 그대로 쓰고 눈과 입꼬리만 움직인다. 새 그림을 생성하지 않는다(docs/04_prd.md#action-27).
// 박자와 입꼬리 크기(반지름 43·높이 12, 머리 높이 450 기준)는 가나 님이 확정한 곤지 정면 쓰다듬기에서 가져왔다. 비스듬한 얼굴의 먼 쪽은 같은 비율로 줄인다.
const fs=require('fs'),path=require('path'),{fixLid,undoLid}=require('./cat-lid.cjs'),GR=require('./cat-rig.cjs').GROUND||0,O=path.join(__dirname,'../output'),name=process.argv[2],OUT=(process.argv.find(a=>a.startsWith('--out='))||'').slice(6)||O;
// 입꼬리 [x, y, 반지름, 올릴 높이, 얼굴 기울기(도)]. 원화 픽셀로 입선의 바깥 끝을 잰 값
const LIPS={
  회색:{정면:[[458,491,43,12,0],[573,491,43,12,0]],식빵:[[1181,483,39,11,0],[1269,482,26,7.5,0]],잠:[[932,684,46,8,8],[1040,719,46,10,8]]},
  검정:{정면:[[454,491,43,12,0],[576,491,43,12,0]],식빵:[[1187,478,39,11,0],[1269,480,26,7.5,0]],잠:[[939,685,46,8,8],[1045,722,46,10,8]]},
  흰색:{정면:[[453,490,43,12,0],[573,490,43,12,0]],식빵:[[1181,479,39,11,0],[1273,469,26,7.5,0]],잠:[[933,675,46,8,8],[1040,716,46,10,8]]},
  크림:{정면:[[450,488,43,12,0],[577,489,43,12,0]],식빵:[[1182,480,39,11,0],[1268,477,26,7.5,0]],잠:[[941,695,46,8,8],[1038,728,46,10,8]]},
  고등어단색:{정면:[[465,506,43,12,0],[565,506,43,12,0]],식빵:[[1190,488,39,11,0],[1277,485,26,7.5,0]],잠:[[971,693,46,8,8],[1053,716,46,10,8]]},
  고등어:{정면:[[463,506,43,12,0],[571,506,43,12,0]],식빵:[[1193,491,39,11,0],[1260,492,26,7.5,0]],잠:[[946,669,46,8,8],[1045,703,46,10,8]]},
  치즈:{정면:[[454,490,43,12,0],[576,490,43,12,0]],식빵:[[1190,484,39,11,0],[1277,484,26,7.5,0]],잠:[[927,673,46,8,8],[1038,717,46,10,8]]},
  치즈와흰색:{정면:[[459,493,43,12,0],[571,493,43,12,0]],식빵:[[1179,479,39,11,0],[1259,481,26,7.5,0]],잠:[[933,668,46,8,8],[1056,702,46,10,8]]},
  턱시도:{정면:[[454,488,43,12,0],[574,488,43,12,0]],식빵:[[1185,496,39,11,0],[1273,482,26,7.5,0]],잠:[[946,667,46,8,8],[1047,699,46,10,8]]},
  젖소:{정면:[[453,513,43,12,0],[585,513,43,12,0]],식빵:[[1189,487,39,11,0],[1265,482,26,7.5,0]],잠:[[943,686,46,8,8],[1057,719,46,10,8]]},
  삼색:{정면:[[455,511,43,12,0],[573,511,43,12,0]],식빵:[[1183,487,39,11,0],[1275,478,26,7.5,0]],잠:[[951,679,46,8,8],[1045,710,46,10,8]]},
  카오스:{정면:[[458,495,43,12,0],[575,495,43,12,0]],식빵:[[1185,477,39,11,0],[1272,475,26,7.5,0]],잠:[[952,700,46,8,8],[1051,726,46,10,8]]},
  노르웨이숲:{정면:[[457,486,43,12,0],[570,488,43,12,0]],식빵:[[1188,482,39,11,0],[1262,481,26,7.5,0]],잠:[[956,665,46,8,8],[1053,692,46,10,8]]},
  랙돌:{정면:[[458,488,43,12,0],[569,488,43,12,0]],식빵:[[1195,482,39,11,0],[1270,482,26,7.5,0]],잠:[[949,659,46,8,8],[1051,686,46,10,8]]},
  터키시앙고라:{정면:[[458,488,43,12,0],[570,488,43,12,0]],식빵:[[1189,481,39,11,0],[1265,480,26,7.5,0]],잠:[[938,673,46,8,8],[1040,712,46,10,8]]},
  스코티시폴드:{정면:[[458,600,43,12,0],[573,600,43,12,0]],식빵:[[1183,482,39,11,0],[1257,480,26,7.5,0]],잠:[[926,683,46,8,8],[1038,726,46,10,8]]},
  러시안블루:{정면:[[453,492,43,12,0],[574,492,43,12,0]],식빵:[[1181,488,39,11,0],[1273,486,26,7.5,0]],잠:[[938,679,46,8,8],[1045,715,46,10,8]]},
  샴:{정면:[[456,498,43,12,0],[578,497,43,12,0]],식빵:[[1175,486,39,11,0],[1268,486,26,7.5,0]],잠:[[927,658,46,8,8],[1040,701,46,10,8]]},
  브리티시:{정면:[[452,485,43,12,0],[575,485,43,12,0]],식빵:[[1175,489,39,11,0],[1272,484,26,7.5,0]],잠:[[939,668,46,8,8],[1053,710,46,10,8]]},
  아메리칸:{정면:[[457,491,43,12,0],[574,491,43,12,0]],식빵:[[1177,489,39,11,0],[1259,488,26,7.5,0]],잠:[[959,681,46,8,8],[1070,710,46,10,8]]},
  뱅갈:{정면:[[458,493,43,12,0],[575,494,43,12,0]],식빵:[[1167,495,39,11,0],[1265,496,26,7.5,0]],잠:[[944,672,46,8,8],[1065,707,46,10,8]]},
  먼치킨:{정면:[[455,493,43,12,0],[573,493,43,12,0]],식빵:[[1195,490,39,11,0],[1276,486,26,7.5,0]],잠:[[938,664,46,8,8],[1063,705,46,10,8]]},
  페르시안:{정면:[[457,470,43,12,0],[571,469,43,12,0]],식빵:[[1183,461,39,11,0],[1258,457,26,7.5,0]],잠:[[938,664,46,8,8],[1043,692,46,10,8]]},
  아비시니안:{정면:[[457,480,43,12,0],[572,480,43,12,0]],식빵:[[1175,492,39,11,0],[1263,495,26,7.5,0]],잠:[[929,675,46,8,8],[1042,714,46,10,8]]},
  젖소왼:{식빵:[[1191,483,39,11,0],[1270,486,26,7.5,0]],잠:[[926,657,46,8,8],[1034,696,46,10,8]]},
  삼색왼:{식빵:[[1193,478,39,11,0],[1280,475,26,7.5,0]],잠:[[960,679,46,8,8],[1061,717,46,10,8]]},
  카오스왼:{식빵:[[1181,483,39,11,0],[1268,484,26,7.5,0]],잠:[[946,663,46,8,8],[1051,703,46,10,8]]}
};
const MAIN=require.main===module,lips=LIPS[name];if(MAIN&&!lips){console.error('입꼬리 자리를 먼저 재서 LIPS에 넣는다: '+name);process.exit(1)}
const n=x=>x.toFixed(3),GLSL=`uniform float smile;
vec2 lip(vec2 p,vec4 k,vec2 a){vec2 d=p-k.xy;float dx=abs(dot(d,a)),dy=dot(d,vec2(-a.y,a.x)),l=smile*k.w*(1.-smoothstep(0.,k.z,dx));
  return vec2(-a.y,a.x)*l*smoothstep(-30.,-l,dy)*(1.-smoothstep(0.,48.,dy));}
vec2 grin(vec2 p){return p`,grin=K=>GLSL+K.map(([x,y,r,h,t])=>`+lip(p,vec4(${n(x)},${n(y)},${n(r)},${n(h)}),vec2(${n(Math.cos(t*Math.PI/180))},${n(Math.sin(t*Math.PI/180))}))`).join('')+';}\n';
module.exports={LIPS,grin};   // 시험용 초원(cat-meadow.cjs)도 같은 자리와 계산을 쓴다
const NAV='<nav><button id="play">잠깐 멈추기</button><button id="slow" aria-pressed="false">천천히 보기</button><button id="reset">처음부터</button></nav>';
const CLOCK=`// 0~0.36초 입꼬리, 0.84초부터 천천히 눈을 감고, 3초에 원래 표정. 4.1초마다 되풀이한다
const TOTAL=4.12,smileAt=s=>s<.36?ss(0,.36,s):s<2.6?1:1-ss(2.6,3,s),shutAt=s=>s<1.84?ss(.8,1.84,s):s<1.96?1:1-ss(1.94,3,s);
let time=0,last=0,run=true,rate=1;const $b=id=>document.getElementById(id),setRun=v=>{run=v;$b('play').textContent=v?'잠깐 멈추기':'이어 보기'};
$b('play').onclick=()=>setRun(!run);$b('slow').onclick=()=>{rate=rate===1?.5:1;$b('slow').setAttribute('aria-pressed',rate===.5);setRun(true)};$b('reset').onclick=()=>{time=0;setRun(true)};
if(location.hash.includes('embed'))document.body.classList.add('embed');
const soft=location.hash.includes('embed')&&document.createElement('canvas');if(soft){const c=document.getElementById('gl');soft.style.cssText=(c.getAttribute('style')||'')+';position:absolute;inset:0';c.style.opacity=0;c.after(soft)}
const shrink=()=>{if(!soft)return;const c=document.getElementById('gl'),w=Math.round(c.clientWidth*Math.min(2,devicePixelRatio)),h=Math.round(w*c.height/c.width);if(soft.width!==w){soft.width=w;soft.height=h}const g=soft.getContext('2d');g.imageSmoothingQuality='high';g.clearRect(0,0,w,h);g.drawImage(c,0,0,w,h)};
const tick=t=>{if(run)time+=Math.max(0,Math.min(.05,(t-last)/1000))*rate;last=t;show(time);shrink();requestAnimationFrame(tick)};
`,CSS='.embed main{padding:0;max-width:none}.embed h1,.embed nav{display:none}.embed #stage{border-radius:0}</style>';
async function edit(f,title,steps){let p=undoLid(fs.readFileSync(path.join(O,f),'utf8'));const rep=(a,b)=>{if(p.split(a).length!==2)throw Error(f+' 화면이 바뀜: '+a.slice(0,60));p=p.replace(a,()=>b)};
  rep('</style>',CSS);rep(p.match(/<title>.*?<\/title>/)[0],`<title>${title}</title>`);rep(p.match(/<h1>.*?<\/h1>/)[0],`<h1>${title}</h1>`);await steps(rep,()=>p,v=>p=v);return p}
function loaf(src,title,K,front){return edit(src,title,async(rep,get,set)=>{
  if(front){const b=k=>'data:image/png;base64,'+fs.readFileSync(path.join(O,`새아이-${name}-${k}.png`)).toString('base64'),t=fs.readFileSync(path.join(O,`새아이-${name}-정면뒤.html`),'utf8'),eyes=t.match(/"eyes":(\[\{.*?\}\])/)[1];
    rep(get().match(/FIT=\{.*?\},IMG=\{.*?\};/)[0],`FIT={"W":1024,"H":1536,"K":4.5,"X0":512,"Y0":1476,"HY":1476,"eyes":${eyes}},IMG=${JSON.stringify({near:b('정면앉기'),closed:b('정면눈감음')})};`);rep('main{max-width:640px','main{max-width:440px');if(GR){const g=(78-GR*4.5/1536*100).toFixed(1);rep('#e6f0dc 0 78%,#c9dcb4 78%',`#e6f0dc 0 ${g}%,#c9dcb4 ${g}%`)}}   // 다리가 짧으면 발이 놓인 높이만큼 잔디도 올린다
  rep(get().match(/<nav>.*?<\/nav>/s)[0],NAV);rep('uniform float b,eye;\n','uniform float b,eye;'+grin(K));
  rep('void main(){vec2 s=v/vec2(${W}.,${H}.);','void main(){vec2 s=grin(v)/vec2(${W}.,${H}.);');rep("gl.uniform1f(U('b'),s.blink);","gl.uniform1f(U('b'),s.blink);gl.uniform1f(U('smile'),s.smile);");
  set(await fixLid(get()));   // 눈꺼풀은 cat-lid.cjs(12-23 확정)
  const p=get(),a=p.indexOf('let time=0,last=0,hold=0'),z=p.lastIndexOf('</script></html>');if(a<0)throw Error('식빵 화면이 바뀜');
  set(p.slice(0,a)+CLOCK+`const show=t=>{const s=t%TOTAL;draw({ear:0,blink:shutAt(s),smile:smileAt(s)})};
Promise.all(Object.keys(IMG).map(load)).then(()=>{const h=new URLSearchParams(location.hash.slice(1));if(h.has('t')){show(+h.get('t'));document.title='ready'}else requestAnimationFrame(t=>{last=t;tick(t)})});
`+p.slice(z))})}
function curl(src,title,K){return edit(src,title,(rep,get)=>{
  rep('</div></main>','</div>'+NAV+'</main>');rep("'precision highp float;varying vec2 v;uniform sampler2D a;void main(){gl_FragColor=texture2D(a,v);}'","`precision highp float;varying vec2 v;uniform sampler2D a;"+grin(K)+"void main(){vec2 z=vec2(${W}.,${H}.);gl_FragColor=texture2D(a,grin(v*z)/z);}`");
  rep('const draw=k=>{','const draw=(k,m)=>{');rep('gl.drawElements(',"gl.uniform1f(gl.getUniformLocation(pr,'smile'),m);gl.drawElements(");
  rep(get().match(/const h=new URLSearchParams[^]*?requestAnimationFrame\(f\)\}\};/)[0],"const h=new URLSearchParams(location.hash.slice(1));if(h.has('t')){draw(+(h.get('b')||0),smileAt(+h.get('t')%TOTAL));document.title='ready'}else requestAnimationFrame(t=>{last=t;tick(t)})};");
  rep('const im=new Image;',CLOCK+'// 숨은 자는 모습 그대로 이어지고 눈은 계속 감고 있다\nconst show=t=>draw(.5-.5*Math.cos(2*Math.PI*t/SEC),smileAt(t%TOTAL));\nconst im=new Image;')})}
const f=k=>`새아이-${name}-${k}.html`,save=(k,h)=>fs.writeFileSync(path.join(OUT,f('쓰다듬기-'+k)),h);
if(MAIN)(async()=>{
save('정면',await loaf(f('식빵-오른쪽'),'새 아이 쓰다듬기 · 정면 앉기',lips.정면,true));
for(const d of ['오른쪽','왼쪽']){const two=d==='왼쪽'&&LIPS[name+'왼']||lips;save('식빵-'+d,await loaf(f('식빵-'+d),'새 아이 쓰다듬기 · 식빵 '+d,two.식빵));save('잠-'+d,await curl(f('잠-'+d),'새 아이 쓰다듬기 · 자는 모습 '+d,two.잠))}
const card=(k,t,c='')=>`<a class="${c}" href="${encodeURI(f('쓰다듬기-'+k))}"><iframe title="${t}" tabindex="-1" src="${encodeURI(f('쓰다듬기-'+k))}#embed"></iframe><span>${t}</span></a>`;
fs.writeFileSync(path.join(OUT,f('쓰다듬기-모음')),`<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>새 아이 쓰다듬기 다섯 가지</title><style>body{margin:0;padding:24px;background:#f7f5ee;color:#3d3a33;font:16px/1.6 system-ui,sans-serif}h1{font-size:20px;margin:0 0 4px}p{margin:0 0 16px}main{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr) minmax(0,1.15fr);gap:16px;max-width:1240px}a{color:inherit;text-decoration:none;text-align:center}iframe{display:block;width:100%;aspect-ratio:3/2;border:0;border-radius:12px;pointer-events:none}.front{grid-row:span 2}.front iframe{aspect-ratio:2/3}@media(max-width:700px){body{padding:16px}main{grid-template-columns:minmax(0,1fr)}}</style><h1>새 아이 쓰다듬기 다섯 가지</h1><p>그림을 누르면 크게 보며 멈추거나 천천히 볼 수 있어요.</p><main>${card('정면','정면 앉기','front')}${card('식빵-왼쪽','식빵 왼쪽')}${card('식빵-오른쪽','식빵 오른쪽')}${card('잠-왼쪽','자는 모습 왼쪽')}${card('잠-오른쪽','자는 모습 오른쪽')}</main></html>`);
console.log(name,'쓰다듬기 다섯 가지 저장');
})();
