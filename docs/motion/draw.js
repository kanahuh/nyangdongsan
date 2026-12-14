/* Original painted cels, measured from the ground. x increases to the right. */
const MeadowMotion=(()=>{
const {sin,cos,PI,max,min,abs}=Math,tau=PI*2
const clamp=v=>min(1,max(0,v)),at=(v,a,b)=>{let x=clamp((v-a)/(b-a));return x*x*(3-2*x)}
const cats=['잼잼','곤지','랄','쎄쎄'].map((name,i)=>({name,height:[130,142,130,128][i]}))
// Ordered participant IDs in this local four-cat preview. The names are presentation only.
const naps=[[1,0],[3,1,0],[0,2],[2,3],[1,3],[0,3]].map((ids,index)=>({
 ids,frame:[44,69,70,71,72,73][index],label:ids.map(i=>cats[i].name).join(' · ')
}))
const actions=[
 ['sit','앉기','새를 따라 고개를 갸웃',4.4,.18],
 ['loaf','식빵','두 앞발을 쏙, 턱은 살짝 들고',4,.24],
 ['sleep','웅크려 자기','꼬리로 코끝까지 포근하게',5.2,.25],
 ['walk','걷기','꼬리를 세우고 사뿐사뿐',4.8,.42],
 ['pounce','씰룩, 폴짝','동그란 눈으로 겨냥하고 폴짝',3.6,.31],
 ['groom','그루밍','발을 핥고 볼에서 귀까지 쓱',4.2,.29],
 ['churu','츄르 먹기','한 입 핥고 입맛을 쩝쩝',4,.27],
 ['water','물 마시기','혀끝이 닿을 때마다 작은 물결',3.8,.31],
 ['peanut','땅콩 놀이','두 번 툭, 데굴데굴, 안고 타다닥',8.4,.747],
 ['pair','같이 자기','구름 베개에서 볼을 맞대고',25.2,.07],
 ['run','우다다','감자동산 밖으로 힘껏 달리기',3.2,.51],
 ['stretch','기지개','가슴을 낮추고 앞발은 쭈욱',4,.44],
 ['scratch','스크래쳐 긁기','앞발을 번갈아 벅벅',3.6,.102],
 ['lounge','쭉 뻗어 눕기','햇살 아래 길게 누워 쉬기',5,.29]
].map(([key,name,desc,seconds,poster])=>({key,name,desc,seconds,poster}))
// All links are complete painted frames. No uniform or non-uniform deformation is used during playback.
function motion(i,k,t){
 const T=t*actions.find(a=>a.key===k).seconds,phase=t*tau,b=sin(phase+i*.44),step=sin(phase*2)
 const choose=(ids,rounds=1)=>ids[Math.floor(t*rounds*ids.length)%ids.length]
 let frame=0,x=0,y=0,tilt=0,fx='',dilated=false,nap=-1,prop=null,stepName=''
 switch(k){
 case 'sit':
  frame=t>.29+i*.018&&t<.78?16:0
  // Jamjam's two frontal cels share the same body and shift only at the neck.
  if(i===0)x=frame===16?1:0
  else tilt=-1.1*b
  fx='bird';break
 case 'loaf':
  frame=t>.37&&t<.94?17:1;tilt=.54*b;break
 case 'sleep':
  frame=t>.47&&t<.92?34:2;tilt=.26*b;fx='purr';break
 case 'walk':
  frame=choose([40,41,42,43],5);x=-52+104*t+(frame===40?-9:0);y=-1.2*abs(sin(phase*5));tilt=.32*sin(phase*5);break
 case 'pounce':{
  fx='butterfly'
  if(T<1.6){
   const s=sin(T*PI*5)
   // Keep the nose in place as the tail lifts and the haunches shift.
   frame=36+[0,1,2,1,0,1,3,2][Math.min(7,Math.floor(T/.2))]
   x=-36+[0,11,3,13][frame-36]+s*.35;tilt=s*.32;dilated=true
  }else if(T<2.3){
   const a=clamp((T-1.6)/.7)
   frame=a<.22?23:a<.8?8:10
   x=-36+80*a;y=-48*4*a*(1-a);tilt=-8+15*a
  }else if(T<2.9){
   frame=9;x=45;tilt=1.5*sin((T-2.3)/.6*PI)
  }else{frame=27;x=44;tilt=-1.25*sin(phase)}
  break
 }
 case 'groom':{
  const z=T%2.1
  // The same paw goes from mouth to cheek to the brow, rests at the ear, then washes downward.
  const n=z<.36?0:z<.57?1:z<.77?2:z<1.09?3:z<1.31?2:z<1.60?1:0
  frame=45+n
  x=[[0,0,0,0],[0,1,1,1.56],[0,.3,2,2.4],[0,2.4,3.2,3.9]][i][n]
  stepName=z<.36||z>=1.6?'앞발에 침을 묻혀요':z<.77?'볼에서 눈가로 살살':z<1.09?'귀까지 올렸다가':'볼을 따라 쓱 내려요'
  break
 }
 case 'water':
  frame=t>.53&&t<.79?32:12;fx=frame===12?'water':'';break
 case 'churu':
  frame=t>.42&&t<.72?33:13;fx='yum';tilt=.67*sin(phase*4);break
 case 'peanut':
  // Only one toy exists. Distance controls rotation, and each roll loses speed.
  if(T<3.46){
   const roll=(t0,dur)=>1-(1-clamp((T-t0)/dur))**2
   const r=roll(.51,.65),s=roll(1.88,1.18),dist=26*r+62*s
   const angle=dist/16-.04
   const radius=10+9*abs(sin(angle-.23))
   const bounce=(p,h)=>h*(1-p)*abs(sin(p*PI*2))
   const start=[39,44,38,37][i]
   prop={kind:'peanut',x:start+dist,y:-radius-bounce(r,4)-bounce(s,8),angle,w:48,h:27}
   const tap=dt=>dt<-.17?57:dt<0?58:dt<.16?59:dt<.28?58:57
   frame=T<1.28?tap(T-.51):T<2.28?tap(T-1.88):T<3.06?[40,41,42,43][Math.floor((T-2.28)*10)%4]:60
   x=-57+26*at(T,.97,1.67)+62*at(T,2.21,3.12)
   if(T>=3.06){x+=9*at(T,3.06,3.32);prop.angle=(1-at(T,3.19,3.44))*angle+tau*at(T,3.19,3.44);prop.y=-10-9*abs(sin(prop.angle-.23))}
   stepName=T<.51?'앞발을 살짝 들어요':T<1.88?'툭, 땅콩이 데굴데굴':T<2.29?'한 번 더 멀리 툭!':T<3.06?'얼른 쫓아가서':'두 발로 꼭 잡아요'
  }else if(T<5.26){
   const walk=clamp((T-3.86)/1.08)
   // Gonji settles directly into the white-legged embrace. His unused fetch pose has a stray spot.
   const hug=i===1?53:64
   frame=T<3.86?61:T<4.97?62+Math.floor(walk*5)%2:hug
   x=55+14*walk-16*at(T,4.9,5.26)
   y=-2*abs(sin(walk*3*PI))
   stepName=T<3.86?'입으로 살짝 물어요':T<4.97?'땅콩을 물고 총총':'가슴에 꼭 안아요'
  }else{
   const z=T-5.26
   const kicking=z>.27&&z<2.75&&!(z>1.32&&z<1.75)
   frame=kicking?[53,54,55,56][Math.floor((z<1.75?z-.27:z-1.75)/.115)%4]:53
   x=53;fx=kicking?'joy':''
   stepName=kicking?'뒷발을 번갈아 타다닥!':'두 앞발로 꼭 안고 쉬어요'
  }
  break
 case 'pair':
  nap=Math.min(5,Math.floor(t*6+1e-9));frame=naps[nap].frame
  fx='purr';stepName=naps[nap].label+'  ·  '+(nap+1)+' / 6';break
 case 'run':
  frame=choose([24,25,10,8],6);x=-48+101*t;y=-9*max(0,-sin(phase*6));tilt=1.8*sin(phase*6);fx='sand';break
 case 'stretch':
  frame=t<.155||t>.89?27:t<.31||t>.79?9:11;tilt=step*.65;break
 case 'scratch':{
  // Alternate forepaws every 0.3 s. Each stroke uses the painted toes as-is.
  const z=(t*12)%1,far=(Math.floor(t*12)%2)===0
  frame=far?(z<.59?49:50):(z<.59?65:52)
  stepName='앞발을 번갈아 벅벅 긁어요'
  break
 }
 case 'lounge':frame=t>.33&&t<.89?26:18;tilt=.47*b;break
 }
 return {frame,x,y,tilt,fx,dilated,nap,prop,stepName}
}
return {cats,actions,naps,motion}
})()
if(typeof module!=='undefined')module.exports=MeadowMotion
