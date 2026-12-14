// Local browser test harness. Run after build.cjs and open the printed file.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const src=fs.readFileSync(path.resolve(__dirname,'../../../output/nyangdongsan/nyangdongsan-motion.html'),'utf8')
// Check the complete scratch cycle, including the transition between paws.
const strict=require('node:assert/strict')
strict.doesNotMatch(src,/발톱|손톱|\bclaws?\b/i)
const {motion,actions,naps,cats}=require('./draw.js')
const art=JSON.parse(src.split('const paintData=')[1].split(', props=')[0])
strict.ok(src.includes(fs.readFileSync(path.resolve(__dirname,'draw.js'),'utf8').trim()),'다시 빌드하세요')
strict.deepEqual(naps.map(n=>n.ids),[[1,0],[3,1,0],[0,2],[2,3],[1,3],[0,3]])
strict.deepEqual(naps.map((_,i)=>motion(0,'pair',i/6).frame),[44,69,70,71,72,73])
const compact=values=>values.filter((v,i)=>!i||v!==values[i-1])
for(const {key,seconds} of actions)for(const i of key==='pair'?[0]:cats.keys()){
 const poses=Array.from({length:600},(_,j)=>motion(i,key,j/600))
 for(const [j,p] of poses.entries()){
  const c=art[i][p.frame]
  strict.ok(c?.src?.startsWith('data:image/webp;base64,'),[key,i,j].join(' '))
  const r=Math.abs(Math.sin(p.tilt*Math.PI/180))
  strict.ok(Math.abs(p.x)+c.w/2+c.h*r<=180&&c.h-p.y+c.w/2*r<=174,[key,i,j,'경계'].join(' '))
  strict.equal(p.dilated,key==='pounce'&&seconds*j/600<1.6)
 }
 if(key==='scratch'){
  strict.deepEqual(compact(poses.map(p=>p.frame)),Array(6).fill([49,50,65,52]).flat())
  strict.ok(poses.every(p=>p.prop===null&&p.x===0&&p.y===0),'앞발 교대 중 받침 고정과 덧그림 없음')
 }
 if(key==='groom'){
  strict.deepEqual(compact(poses.map(p=>p.frame)),[45,46,47,48,47,46,45,46,47,48,47,46,45])
 }
 if(key==='peanut'){
  const toy=t=>motion(i,key,t/seconds).prop
  strict.ok(toy(3.08).x-toy(1.3).x>toy(1.3).x-toy(.51).x&&toy(1.3).angle>toy(.51).angle)
  strict.deepEqual(compact(poses.map(p=>p.fx)).filter(Boolean),['joy','joy'])
  for(const t of [5.6,7.1])strict.deepEqual(new Set(poses.filter((_,n)=>n/600*seconds>=t&&n/600*seconds<t+.55).map(p=>p.frame)),new Set([53,54,55,56]))
  if(i===1)strict.ok(!poses.some(p=>p.frame===64),'곤지의 뒷다리는 흰색')
 }
}
const tests=`
;(async()=>{
 let errors=[],checks=0
 const assert=(v,m)=>{checks++;if(!v)errors.push(m)}
 const click=id=>$(id).click()
 const rect=el=>el.getBoundingClientRect()
 try{
  play(false)
  await loaded;await Promise.all(Array.from(document.images,x=>x.decode()))
  assert(document.querySelectorAll('#gallery .cell,#gallery .pillow').length===58,'이미지')
  assert(document.documentElement.scrollWidth<=innerWidth,'가로 넘침')
  const steps=['sit','walk','pounce','run','loaf','groom','peanut','water','churu','stretch','scratch','lounge','sleep','pair']
  for(const k of steps){
   click('tab-'+k);play(false);assert(action.key===k&&repeat,'재생 '+k)
   assert(cast.querySelectorAll('.catArt>canvas').length===(k==='pair'?1:4),'고양이 수 '+k)
   const kids=Array.from(cast.children),area=rect(cast)
   let pass=true
   for(const el of kids){
    const n=rect(el.lastElementChild),q=rect(el.firstElementChild),root=rect(el)
    if(n.top<area.top||n.left<area.left||n.right>area.right||q.bottom>area.bottom+4)pass=false
   }
   assert(pass,'이름표 '+k)
  }
  function go(t){$('seek').value=Math.round(t*1000);$('seek').dispatchEvent(new Event('input'))}
  const sleeping=['곤지 · 잼잼','쎄쎄 · 곤지 · 잼잼','잼잼 · 랄','랄 · 쎄쎄','곤지 · 쎄쎄','잼잼 · 쎄쎄']
  const picked=[]
  for(let [n,name] of sleeping.entries()){
    document.querySelector('#sleepChoices [data-nap="'+n+'"]').click()
    assert(cast.querySelector('.badge').textContent===name,'조합 버튼 '+n)
    go((n+.55)/6)
    assert(cast.querySelector('.badge').textContent===name,'교대 '+n)
    picked.push(cast.querySelector('canvas').dataset.cel)
  }
  assert(new Set(picked).size===6,'잠자리 원화 6개')
  document.querySelector('#gallery [data-nap="1"]').click();play(false)
  assert(cast.querySelector('.badge').textContent===sleeping[1],'셋이 자기')
  click('tab-scratch')
  for(const [t,frame] of [[.028,49],[.074,50],[.112,65],[.16,52]]){
   go(t);assert(Array.from(cast.querySelectorAll('canvas')).every(c=>c.dataset.cel===String(frame)&&c.dataset.detail===''),'앞발 교대 '+t)
  }
  click('tab-peanut');go(.26)
  assert(cast.querySelector('canvas').dataset.detail==='peanut','구르기')
  go(.69);assert(cast.querySelector('canvas').dataset.detail==='','안고 차기')
  click('tab-pounce');$('seek').value=300;$('seek').dispatchEvent(new Event('input'))
  assert(!playing&&$('note').textContent.includes('동그랗게'),'씰룩')
  $('seek').value=560;$('seek').dispatchEvent(new Event('input'))
  assert(!playing&&$('note').textContent.includes('폴짝'),'도약')
  cast.firstElementChild.click();assert(cast.children.length===1,'단독')
  click('all');assert(cast.children.length===4,'함께')
  click('slow');assert(slow,'느리게')
  const size=rect(cast.firstElementChild.firstElementChild).width
  click('large');assert(rect(cast.firstElementChild.firstElementChild).width>size,'확대')
  click('real');click('prev');assert(action.key==='walk','이전');click('next');assert(action.key==='pounce','다음')
  $('row-groom').querySelector('.cell').click();assert(repeat&&action.key==='groom','표 재생')
  click('routine');assert(!repeat&&playing,'이어서')
  const old=sec;const screenshot=()=>cast.querySelector('canvas').toDataURL();const start=screenshot();for(let i=0;i<60&&screenshot()===start;i++)await new Promise(r=>setTimeout(r,75));assert(sec!==old&&screenshot()!==start,'움직임 '+sec+' / '+document.visibilityState)
  play(false)
 }catch(e){errors.push(e.message)}
 parent.postMessage({msg:innerWidth+'×'+innerHeight+' · '+checks+' checks · '+(errors.length?errors.join(', '):'PASS')},'*')
})()
`
let run=src.replace('</body>',()=>'<script>'+tests+'</script></body>')
let all='<html lang="ko"><meta charset="utf-8"><title>네 아이의 하루 검수</title><body><h2 id="out">동작 확인</h2><iframe width="1440" height="900"></iframe><iframe width="390" height="844"></iframe><iframe width="340" height="640"></iframe><script>addEventListener("message",e=>{if(e.data?.msg)document.querySelector("#out").textContent+=" / "+e.data.msg});document.querySelectorAll("iframe").forEach(f=>f.srcdoc='+JSON.stringify(run).replace(/</g,'\\u003c')+');</script></body></html>'
const file=path.resolve(fs.mkdtempSync(path.join(os.tmpdir(),'nyang-dance-')),'qa.html')
fs.writeFileSync(file,all)
// Validate the compressed frames that the browser will actually display.
async function checkMarkings(){
 const sharp=require('sharp'),{heel,soles}=require('./markings.cjs')
 const decode=(i,j)=>sharp(Buffer.from(art[i][j].src.split(',')[1],'base64')).ensureAlpha().raw().toBuffer({resolveWithObject:true})
 for(const j of [0,16,45,46,47,48,49,50,65,52]){
  const {data,info:{width:w,height:h}}=await decode(0,j)
  const sample=(x,y)=>data[(Math.round(h*y)*w+Math.round(w*x))*4]
  if(j<49){
   strict.ok(sample(.32,.69)>180&&sample(.58,.69)<128&&sample(.52,.86)>178,'잼잼 왼팔 무늬 '+j)
   // The outer toes are white on the ground, a little behind the supporting foot.
   const gap=x=>{
    let y=h-1
    while(y&&data[(y*w+Math.round(w*x))*4+3]<150)y--
    return h-y
   }
   for(const x of [.23,.68]){
    strict.ok(sample(x,.935)>188&&gap(x)>h*.024&&gap(x)<h*.042,'두 뒷발 '+j)
   }
   strict.ok(gap(.5)<h*.015,'딛는 앞발 '+j)
   if(j>=45)strict.ok(gap(.31)>gap(.23)+3&&gap(.62)>gap(.68)+2,'뒷발 윤곽 '+j)
  }else{
   strict.ok(sample(.52,.589)>180&&sample(.108,.69)<125,'흰 오른어깨와 뒤꿈치 '+j)
   strict.ok(sample(.79,.4)>181&&sample(.712,.5)<135&&sample(.82,.5)>170,'잼잼 가르마 '+j)
   for(const x of [.67,.847]){
    const p=(Math.round(h*.28)*w+Math.round(w*x))*4
    strict.ok(data[p]>133&&data[p]-data[p+2]>18,'잼잼 귓속 '+j)
   }
  }
 }
 const earTips=require('./peanut-ears.cjs').tips
 const used=new Set(Array.from({length:600},(_,i)=>motion(0,'peanut',i/600).frame))
 strict.deepEqual(new Set(Object.keys(earTips).map(Number)),used)
 for(const j of used){
  const {data,info:{width}}=await decode(0,j)
  const [x1,y1,x2,y2]=earTips[j]
  for(const [x,y] of [[x1,y1],[x2,y2]]){
   const p=4*(width*Math.round(y+(x2-x1)*.32)+Math.round(x-(y2-y1)*.32))
   strict.ok(data[p]>126&&data[p]-data[p+2]>18,'땅콩 놀이 중 귓속 '+j)
  }
 }
 for(const j of [18,26]){
  const {data,info:{width}}=await decode(0,j)
  const [x,y]=j===18?[95,93]:[81,88]
  strict.ok(data[(width*y+x)*4]>158,'뻗은 다리의 예전 점 '+j)
 }
 for(const [j,[cx,cy,w]] of Object.entries(require('./ssesse.cjs').smile)){
  const {data,info:{width}}=await decode(3,j)
  let dark=0
  for(let x=cx-3;x<=cx+3;x++)for(let y=cy-2;y<=cy+2;y++){
   const p=(y*width+x)*4
   if(data[p+3]>200&&data[p+1]<150)dark++
  }
  strict.ok(dark>0,'쎄쎄 미소 중심 '+j)
 }
 for(const [j,[x,y,,,ox,oy]] of Object.entries(heel)){
  const {data,info:{width}}=await decode(0,j)
  const idx=(x,y)=>(y*width+x)*4
  strict.ok(data[idx(x,y)]<120&&data[idx(x,y)+3]>160,'잼잼 뒤꿈치 '+j)
  if(ox&&ox-x>=8)strict.ok(data[idx(ox,oy)]>185,'잼잼 옆면 '+j)
 }
 for(const [i,poses] of Object.entries(soles))for(const [j,centers] of Object.entries(poses)){
  const {data,info:{width}}=await decode(i,j)
  for(const [x,y] of centers){
   let brown=0,pink=0
   for(let a=x-8;a<x+8;a++)for(let b=y-8;b<y+8;b++){
    const p=(b*width+a)*4,r=data[p]
    if(r-data[p+1]>25){if(r<175)brown++;if(r>=185)pink++}
   }
   strict.ok(brown>6&&pink>6,'팥젤리 '+i+' '+j)
  }
 }
}
checkMarkings().then(()=>console.log(file)).catch(e=>{console.error(e);process.exitCode=1})
