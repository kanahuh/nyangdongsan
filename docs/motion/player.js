const {actions,cats,motion,naps}=MeadowMotion
const $=id=>document.getElementById(id)
const icons={
 prev:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',play:'M6 4l13 8-13 8Z',pause:'M6 4h4v16H6z M14 4h4v16h-4z',
 grid:'M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h6v6h-6z',up:'M5 12l7-7 7 7 M12 5v15'
}
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[k]+'"/></svg>'
$('prev').innerHTML=icon('prev');$('next').innerHTML=icon('next')
$('toplist').insertAdjacentHTML('afterbegin',icon('grid'));$('back').insertAdjacentHTML('afterbegin',icon('up'))
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,cast=$('cast')
const route='sit walk pounce peanut churu loaf stretch scratch water groom sleep pair run lounge'.split(' ')
const heights={sit:145,loaf:114,sleep:101,walk:133,pounce:159,groom:143,churu:111,water:120,peanut:128,pair:133,run:132,stretch:140,scratch:144,lounge:97}
const nameByKey=k=>actions.find(s=>s.key===k)
let action=actions[0],playing=!reduce,slow=false,repeat=false,zoom=false,solo=-1,sec=0,last=0,painted=0,raf,vis=[]
const pressed=(b,val)=>$(b).setAttribute('aria-pressed',String(val))
const scrollToId=id=>$(id).scrollIntoView({behavior:reduce?'instant':'smooth',block:'start'})
const sleepButton=(n,i,card)=>'<button class="'+(card?'pillow':'pick')+'" data-nap="'+i+'" data-key="pair" aria-pressed="false">'+(card?'<img src="'+posters.pair[i]+'" alt="">':'')+'<span>'+n.label+'</span></button>'
$('sleepChoices').innerHTML=naps.map((n,i)=>sleepButton(n,i,false)).join('')
const posterThumb=(u,k,i)=>'<button class="cell" data-key="'+k+'" aria-label="'+(k==='pair'?'곤지와 잼잼':cats[i].name)+' '+nameByKey(k).name+' 네 아이 비교 재생"><img alt="" src="'+u+'"><span>'+icon('play')+'</span></button>'
$('gallery').innerHTML='<div class="head row"><div class="counter">14가지</div>'+cats.map((c,i)=>'<div><img alt="" src="'+faces[i]+'">'+c.name+'</div>').join('')+'</div>'+
 actions.map(({key:k,name,desc},i)=>'<div class="row '+k+'" id="row-'+k+'"><button class="label" data-key="'+k+'"><small>'+String(i+1).padStart(2,'0')+'</small><strong>'+name+'</strong><em>'+desc+'</em></button>'+
 (k==='pair'?'<div class="sleepGrid">'+naps.map((n,j)=>sleepButton(n,j,true)).join('')+'</div>':posters[k].map((u,j)=>posterThumb(u,k,j)).join(''))+'</div>').join('')
$('lineup').innerHTML=actions.map(a=>'<button id="tab-'+a.key+'" data-key="'+a.key+'">'+a.name+'</button>').join('')
function layout(){
 const pair=action.key==='pair',single=solo!==-1||pair
 cast.classList.toggle('single',single)
 const w=cast.clientWidth,h=cast.clientHeight,mobile=innerWidth<=700,cols=single?1:mobile?2:4
 const rowH=mobile&&!single?(h-55)/2:h
 // The foreground seated cat in the landscape reference is ~17% of the visible height.
 const target=innerHeight*.17/130,base=single&&!pair?maxUnit():Math.min(target,maxUnit()*.94)
 function maxUnit(){return Math.min((rowH*.87-(mobile&&!single?31:84))/155,w*.945/cols/(pair?334:267))}
 const unit=zoom?maxUnit():base
 cast.style.setProperty('--unit',Math.max(.23,unit)+'px')
 cast.style.setProperty('--above',heights[action.key])
 pressed('real',!zoom);pressed('large',zoom)
}
function mount(){
 const k=action.key,pair=k==='pair'
 $('all').hidden=solo===-1||pair
 $('sleepChoices').hidden=!pair
 document.querySelector('.zoom').style.visibility=solo>=0&&!pair?'hidden':'visible'
 vis=pair?[0]:solo===-1?[0,1,2,3]:[solo]
 cast.innerHTML=vis.map(i=>{
  const n=pair?'곤지 · 잼잼':cats[i].name
  return '<button class="player" data-index="'+i+'" aria-label="'+n+(pair?' 붙어 자기 크기 변경':solo===-1?' 크게 보기':' 네 아이로 돌아가기')+'"><span class="catArt"><canvas width="720" height="396" aria-hidden="true"></canvas></span><span class="badge">'+n+'</span></button>'
 }).join('')
 layout();paint()
}
function paint(){
 const t=Math.min(.99999,sec/action.seconds)
 const pose=motion(0,action.key,t)
 if(pose.nap>=0){
  const n=naps[pose.nap].label,el=cast.firstElementChild
  if(el.dataset.nap!==String(pose.nap)){
   el.dataset.nap=String(pose.nap);el.lastElementChild.textContent=n
   el.setAttribute('aria-label',n+' 같이 자기 크기 변경')
   document.querySelectorAll('button[data-nap]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.nap)===pose.nap)))
  }
 }
 if(pose.stepName&&$('note').textContent!==pose.stepName)$('note').textContent=pose.stepName
 vis.forEach((c,j)=>paintCat(cast.children[j].querySelector('canvas'),c,action.key,t))
 $('clock').textContent=sec.toFixed(1)+'초'
 $('seek').value=Math.round(t*1000)
 if(action.key==='pounce'){
  const desc=sec<1.6?'씰룩씰룩 · 눈동자가 동그랗게 커져요':sec<2.3?'폴짝 · 다시 눈동자 둘레가 보여요':sec<2.9?'앞발부터 사뿐히 착지':'나비를 따라 고개를 들어요'
  if($('note').textContent!==desc)$('note').textContent=desc
 }
}
function play(on){
 playing=on
 const b=$('play')
 b.innerHTML=icon(on?'pause':'play');b.setAttribute('aria-label',on?'일시 정지':'재생');b.title=b.getAttribute('aria-label')
 last=performance.now();cancelAnimationFrame(raf)
 if(on&&!document.hidden)raf=requestAnimationFrame(tick)
}
function tick(ms){
 if(!playing||document.hidden)return
 sec+=Math.max(0,ms-last)/1000*(slow?.5:1);last=ms
 if(sec>=action.seconds){
  if(!repeat){let j=route.indexOf(action.key)
   let n=route[(j+1)%route.length]
   if(n==='pair'&&solo>=0)n='run'
   choose(n,false);return
  }
  sec%=action.seconds
 }
 if(ms-painted>=1000/24){painted=ms;paint()}
 raf=requestAnimationFrame(tick)
}
function mode(fixed){repeat=fixed;pressed('loop',fixed);pressed('routine',!fixed)}
function choose(k,fixed=true,start=true,nap=0){
 action=nameByKey(k);sec=k==='pair'?nap*action.seconds/naps.length:0;mode(fixed)
 if(k!=='pair')document.querySelectorAll('button[data-nap]').forEach(b=>b.setAttribute('aria-pressed','false'))
 if(k==='pair')solo=-1
 $('title').textContent=action.name;$('note').textContent=action.desc;$('end').textContent=action.seconds.toFixed(1)+'초'
 for(let a of actions){pressed('tab-'+a.key,a.key===k);$('row-'+a.key).toggleAttribute('data-current',a.key===k)}
 const b=$('tab-'+k),line=$('lineup')
 if(b.offsetLeft-line.scrollLeft+b.offsetWidth>line.clientWidth||b.offsetLeft<line.scrollLeft)
  line.scrollLeft=b.offsetLeft-line.clientWidth*.45
 mount();play(start)
}
function change(inc){choose(actions[(actions.indexOf(action)+inc+actions.length)%actions.length].key)}
$('play').onclick=()=>play(!playing)
$('next').onclick=()=>change(1);$('prev').onclick=()=>change(-1)
$('slow').onclick=()=>{slow=!slow;pressed('slow',slow)}
$('loop').onclick=()=>{mode(true);play(true)}
$('routine').onclick=()=>{mode(false);play(true)}
$('seek').oninput=e=>{play(false);sec=Number(e.target.value)/1000*action.seconds;paint()}
$('real').onclick=()=>{zoom=false;layout()}
$('large').onclick=()=>{zoom=true;layout()}
$('all').onclick=()=>{solo=-1;mount()}
$('toplist').onclick=()=>scrollToId('sheet')
$('back').onclick=()=>scrollToId('screen')
$('gallery').onclick=e=>{
 const b=e.target.closest('button[data-key]');if(!b)return
 solo=-1;choose(b.dataset.key,true,true,Number(b.dataset.nap||0));scrollToId('screen')
}
$('sleepChoices').onclick=e=>{
 const b=e.target.closest('[data-nap]');if(!b)return
 sec=action.seconds*Number(b.dataset.nap)/naps.length;paint()
}
$('lineup').onclick=e=>{let b=e.target.closest('[data-key]');if(b)choose(b.dataset.key)}
cast.onclick=e=>{
 const b=e.target.closest('.player');if(!b)return
 if(action.key==='pair'){zoom=!zoom;layout();return}
 solo=solo===-1?Number(b.dataset.index):-1;mount()
}
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.target.matches('input'))return
 if(e.key==='Escape'&&solo!==-1){solo=-1;mount()}
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();change(e.key==='ArrowRight'?1:-1)}
 if(e.code==='Space'&&!e.target.matches('button')){e.preventDefault();play(!playing)}
})
document.addEventListener('visibilitychange',()=>play(playing))
addEventListener('resize',layout)
choose('sit',false,playing)
loaded.then(paint)
