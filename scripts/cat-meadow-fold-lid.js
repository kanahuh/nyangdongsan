// 쓰다듬거나 깜빡일 때 새 아이의 눈꺼풀(12-28 가나 님: 감기는 동안 선이 잔상처럼 남지 않게). cat-meadow.js가 불러 쓴다
// frag: 원래 셰이더, sets: 묶음의 eyes([앉은 그림, 선 그림] 또는 [한 벌]). 눈 하나는 [가운데x,y,반너비,반높이,기울기, 감은 선 네 수, 감은 선 양 끝, (감은 그림을 옮길 x,y)]이고 null이면 원래대로 그린다
// 뜬 눈(0)과 다 감은 눈(1)의 그림은 원래와 같다
const LID=/k=lid\(k,z,vec4\(([^)]*)\),vec3\(([^)]*)\),vec3\(([^)]*)\),vec2\(([^)]*)\)\);/g;
const FOLD=`
vec4 O(vec2 p){return texture2D(a,(AT(p)-boxA.xy)/boxA.zw,-.6);}
vec4 fur(vec2 p,vec4 k){vec4 z=texture2D(c,(p-slip-boxC.xy)/boxC.zw,-.6);return mix(k,z*k.a/max(z.a,.01),smoothstep(.6,.95,z.a));}
// 눈꺼풀: 뜬 눈의 테두리가 원화 픽셀 그대로 눈꺼풀을 따라 접힌다. 지나간 자리는 감은 그림의 털이고, 감은 선은 다 감을 때만 나온다
vec4 fold(vec4 k,vec4 z,vec4 done,float w1,vec4 E,float tilt,vec4 L,vec2 S,float side){float x=v.x,y=v.y,e=(x-E.x)/E.z,u=E.w/45.,P=E.z*.3,V=10.*u,s=sqrt(max(0.,1.-e*e)),e2=e*E.z/(E.z+P),s2=sqrt(max(0.,1.-e2*e2)),
  el=clamp(e,S.x-.1,S.y+.1),m=L.x+el*(L.y+el*(L.z+el*L.w)),ed=clamp(e,-1.,1.),yc=E.y+tilt*ed,top=yc-E.w*s,bot=yc+E.w*s,T=yc-(E.w+V)*s2,B=yc+(E.w+V)*s2,
  M=mix(yc,m,b),lens=s*pow(max(s,.001),b*.9),up=M-E.w*lens*(1.-b),lo=M+E.w*lens*pow(1.-b,.8),thin=mix(1.,.42,b),slim=smoothstep(0.,.45,b),U=up-mix(top-T,min(top-T,V*mix(.35,.8,s)),slim)*thin,D=lo+mix(B-bot,min(B-bot,V*mix(.35,.8,s)),slim)*thin,mid=(up+lo)*.5,
  yu=y<up?T+(y-U)*(top-T)/max(.4,up-U):top+y-up,yl=y>lo?bot+(y-lo)*(B-bot)/max(.4,D-lo):bot+y-lo;
  float wd=u*(1.+.7*smoothstep(1.,1.35,abs(e)));
  vec4 ru=O(vec2(x,yu)),rl=O(vec2(x,yl)),above=fur(vec2(x,m-11.*wd),k),below=fur(vec2(x,m+11.*wd),k);
  float in1=1.-smoothstep(.94,1.04,abs(e2)),was=smoothstep(T-5.*u,T,y)*(1.-smoothstep(B,B+5.*u,y))*in1,
    band=smoothstep(m-10.*wd,m-5.*wd,y)*(1.-smoothstep(m+5.*wd,m+10.*wd,y))*smoothstep(S.x-.5,S.x-.3,e)*(1.-smoothstep(S.y+.3,S.y+.5,e)),half2=smoothstep(mid-.7,mid+.7,y);
  float ramp=smoothstep(0.,.45,b);
  // 뜬 그림과 감은 그림의 털빛 차이를 눈 둘레에서 재서, 처음에는 뜬 그림 쪽 색으로 맞춘다
  vec4 gap1=vec4(0.),gap2=vec4(0.);for(int i=-2;i<=2;i++){float X=x+float(i)*3.*u;vec2 p1=vec2(X,T-3.*u),p2=vec2(X,B+3.*u);gap1+=O(p1)-fur(p1,k);gap2+=O(p2)-fur(p2,k);}
  vec4 tone=vec4(clamp(mix(gap1,gap2,smoothstep(T,B,y)).rgb*.2,-.16,.05)*(1.-ramp)*was,0.);
  // 눈꼬리에서 이어지는 원래 줄무늬는 감는 동안에도 그 자리에 있다
  vec4 stripe=vec4((k-mix(O(vec2(x,m-11.*wd)),O(vec2(x,m+11.*wd)),smoothstep(m-10.*wd,m+10.*wd,y))).rgb,0.);stripe=vec4(min(stripe.rgb,vec3(0.))*smoothstep(1.28,1.5,e*side),0.);
  vec4 skin=mix(z,mix(above,below,smoothstep(m-10.*wd,m+10.*wd,y))+stripe,band)+tone,base=mix(k,skin,max(was,w1*ramp)),rim=mix(ru,rl,half2);
  float g=min(4.*u,max(.8,(up-U)*.8)),on=smoothstep(U-1.5,U+g,y)*(1.-smoothstep(D-g,D+1.5,y))*in1*(1.-smoothstep(1.,1.1,abs(e))*slim),t=2.6*u;
  vec4 eye=mix(mix(k,ru,(1.-smoothstep(t*.4,t,y-up))*(1.-half2)),rl,(1.-smoothstep(t*.4,t,lo-y))*half2);
  float hole=smoothstep(-1.5,1.5,y-up)*(1.-smoothstep(-1.5,1.5,y-lo))*step(abs(e),1.);
  return mix(mix(mix(base,rim,on),eye,hole),done,smoothstep(.86,1.,b));}
`;
function foldLid(frag,sets){
  const n=v=>(+v).toFixed(3);
  const old=[...frag.matchAll(LID)];if(!old.length)return null;const i=frag.indexOf('void main(){'),at=frag.includes('vec2 grin(')?'grin':'';let f=frag.slice(0,i)+FOLD.replace('AT(p)',at+'(p)')+frag.slice(i);
  const call=(o,j)=>M=>`{slip=vec2(${[M[11]||0,M[12]||0].map(n)});${M[12]?'z=fur(v,k);':''}vec4 E0=vec4(${o[1]});vec2 far=abs(v-slip-E0.xy)/E0.zw;if(far.x<2.4&&far.y<2.2){vec4 done=lid1(k,z,vec4(${o[1]}));k=fold(k,z,done,w1(vec4(${o[1]})),vec4(${M.slice(0,4).map(n)}),${n(M[4])},vec4(${M.slice(5,9).map(n)}),vec2(${M.slice(9,11).map(n)}),${j?'1.':'-1.'});}}`;   // 눈에서 먼 곳은 계산하지 않는다
  const [,drop,out]=/o=e\/vec2\(([^;]*)\);float skin=smoothstep\(0\.,\.5,b\)\*\(1\.-(smoothstep\(.*?,1\.,dot\(o,o\)\))\)/.exec(frag);   // 다 감은 그림의 바깥 번짐은 원래 그대로
  f=f.replace('\nvec4 O(',()=>`\nvec2 slip;\nfloat w1(vec4 E){vec2 e=(v-slip-E.xy)/E.zw,o=e/vec2(${drop});return mix(1.,1.-${out},smoothstep(.88,1.12,dot(e,e)));}\nvec4 lid1(vec4 k,vec4 z,vec4 E){return mix(k,z,w1(E));}\nvec4 O(`);
  const body=s=>old.map((o,j)=>s[j]?call(o,j)(s[j]):o[0]).join('');
  const first=f.indexOf(old[0][0]),last=f.indexOf(old.at(-1)[0])+old.at(-1)[0].length;
  return f.slice(0,first)+(sets.length>1?`if(eye>1.5){${body(sets[0])}}else{${body(sets[1])}}`:body(sets[0]))+f.slice(last)}
export {foldLid};
