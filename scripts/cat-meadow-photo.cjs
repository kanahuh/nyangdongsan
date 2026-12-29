// 시험용 초원(4310)의 ‘우리 아이 데려다 주기’에 사진으로 만들기를 잇는다(12-28 가나 님). 그림은 사진 서버가 그린다:
// NYANG_PORTRAIT_CAP=금액 sh scripts/local-portraits.sh --fast  (43377, 화면은 쓰지 않는다. 꺼져 있으면 비슷한 생김새 고르기만 보인다)
// cat-meadow.cjs의 patch와 같은 꼴: patch(file,text)
const API="(location.port==='4310'?`http://${location.hostname}:43377`:'')+'/api/portraits";
// 동작을 배우는 동안 보이는 막대(12-28 가나 님). 시간으로 짐작하지 않고 완성된 그림 장수만큼 찬다
const POSES=`  const poseKey='nyang-portrait-poses',bar=document.createElement('button');
  bar.id='pose-progress';bar.hidden=true;
  bar.innerHTML='<span></span><i role="progressbar" aria-label="동작 배우기"><b></b></i>';
  const poseStyle=document.createElement('style');
  poseStyle.textContent='#arrival .arrived .large{height:min(44dvh,360px)}#pose-progress{position:fixed;bottom:calc(98px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);z-index:8;width:max-content;max-width:92vw;min-height:44px;padding:10px 20px;border-radius:24px;font-size:15px;font-weight:700;background:var(--paper);color:var(--leaf);box-shadow:var(--shade)}#pose-progress i{display:block;height:6px;margin-top:8px;border-radius:3px;background:#dfe8d6;overflow:hidden}#pose-progress b{display:block;height:100%;width:0;border-radius:3px;background:var(--leaf);transition:width .6s}#pose-progress[data-state=ready]{color:var(--ink);background:var(--sun)}#pose-progress:not([data-state=working]) i{display:none}#pose-progress[hidden]{display:none}#portrait-status:not([hidden])~#pose-progress{bottom:calc(154px + env(safe-area-inset-bottom))}';
  document.head.append(poseStyle);document.body.append(bar);
  const page=(type,detail)=>window.dispatchEvent(new CustomEvent('nyang-photo-'+type,{detail}));
  // 새로 배운 동작을 하나씩 약 6초 알린다. told는 이미 알린 수다
  const poseNews={loaf:'식빵 자세를 배웠어요',walk:'걷는 법을 배웠어요',churu:'츄르 먹는 법을 배웠어요'};
  let poseTimer,told=null,held=0;
  function watchPoses(id){try{localStorage.setItem(poseKey,id);}catch{}clearTimeout(poseTimer);told=held=0;showPoses(id,0);}
  async function showPoses(id,missed){
    const now=await request(endpoint+'?poses='+encodeURIComponent(id)).catch(()=>null);
    if(!now?.state){if(missed<5)poseTimer=setTimeout(()=>showPoses(id,missed+1),2000);else bar.hidden=true;return;}
    bar.hidden=false;bar.dataset.state=now.state;
    const line=bar.firstChild,meter=bar.querySelector('i');
    meter.firstChild.style.width=100*now.done/now.total+'%';
    meter.setAttribute('aria-valuemax',now.total);meter.setAttribute('aria-valuenow',now.done);
    const learned=now.learned??(now.state==='ready'?['loaf','walk']:now.loaf?['loaf']:[]);told??=learned.length;
    const news=now.state!=='failed'&&told<learned.length?poseNews[learned[told]]:null;if(news&&++held===3){told++;held=0}
    const end=next=>()=>{try{localStorage.removeItem(poseKey);}catch{}bar.hidden=true;next?.();};
    if(news||now.state==='working'){line.textContent=(news||now.step||'동작을 배우고 있어요')+' '+now.done+'/'+now.total;bar.onclick=null;poseTimer=setTimeout(()=>showPoses(id,0),2000);}
    else if(now.state==='ready'&&learned.includes('walk')){line.textContent=learned.includes('churu')?'이제 걷고 츄르도 먹을 수 있어요. 보러 가기':'이제 걸을 수 있어요. 보러 가기';bar.onclick=end(()=>page('show',{look:id}));}
    else{line.textContent=now.loaf||learned.length?'걷는 모습을 완성하지 못했어요':'동작을 완성하지 못했어요';bar.onclick=end();}
  }
  try{const id=localStorage.getItem(poseKey);if(id)showPoses(id,0);}catch{}
  // 등록을 먼저 끝낸 아이(12-28 가나 님): 도착하면 보호자에게 큰 그림을 보인다.
  // 완성된 그림은 다시 만들지 않는다. 그릴 때마다 비용이 들기 때문이다(12-28 가나 님). 서버도 거절한다
  const mineKey='nyang-portrait-mine';
  const mine=()=>{try{return JSON.parse(localStorage.getItem(mineKey));}catch{return null;}};
  const keep=value=>{try{if(value)localStorage.setItem(mineKey,JSON.stringify(value));else localStorage.removeItem(mineKey);}catch{}};
  // want는 기다리는 그림의 번호다
  const settled=kid=>!!kid?.here;
  let landed=null;
  function arrive({look,version}){
    const kid=mine();
    if(kid?.look!==look||(kid.want&&kid.want!==version))return;
    if(job?.id===version)job=null;
    if(kid.here!==version){keep({...kid,here:version});watchPoses(look);}
    if(landed)notify=null;   // 기다리는 창은 아래에서 도착 카드로 바뀐다
    set(job);
    if(landed)landed();
    else if(!document.querySelector('dialog[open]'))document.getElementById('bring').click();
  }
  window.addEventListener('nyang-photo-arrived',e=>arrive(e.detail));
`;
const swaps={
  'meadow/local-portrait.js':[
    ["const endpoint='/api/portraits';","const endpoint="+API+"';"],
    ["{cache:'no-store',signal:","{cache:'no-store',credentials:'include',signal:"],
    ["<p role=\"status\">접수될 때까지 잠시 기다려 주세요.</p>","<p role=\"status\">등록될 때까지 잠시 기다려 주세요.<br>지금 창을 닫으면 사진을 다시 보내야 할 수 있어요.</p>"],
    // 버튼 한 번으로 등록까지 끝낸다. 시간은 실제로 잰 67·72초다. 창이나 브라우저를 닫아도 서버가 그려서 초원에 내보낸다
    ["show('아이의 모습을 그리고 있어요',`","show('등록했어요',`"],
    ["이 창을 닫아도 계속 그려요.<br>다시 오시면 초원에서 그림을 확인할 수 있어요.","약 1분 뒤 초원에 도착해요.<br>창을 닫아도 괜찮아요."],
    ["      find('.portrait-cancel').onclick=()=>again(introduce);","      find('.portrait-cancel').onclick=()=>again(()=>{keep(null);introduce();});"],
    // 완성된 뒤 초원에 아이가 놓일 때까지(몇 초) 창을 그대로 두고, 놓이면 도착 카드로 바꾼다
    ["        if(!job || currentId!==job.id){dialog.close();return;}","        if(!job && mine()){page('watch',{look:mine().look});return;}\n        if(!job || currentId!==job.id){dialog.close();return;}"],
    ["      notify=check;\n      dialog.addEventListener('close',()=>{if(notify===check)notify=null;},{once:true});","      notify=check;landed=()=>{if(open()&&wrap.isConnected&&!dialog.inert)arrived();};\n      dialog.addEventListener('close',()=>{landed=null;if(notify===check)notify=null;},{once:true});"],
    ["    function resume(){\n      if(!job)return false;",`    // 큰 그림은 도착한 뒤에 보여 준다
    function arrived(){
      const kid=mine();
      notify=null;landed=null;redo=null;
      Object.assign(profile,kid.profile);
      show('아이가 도착했어요',\`
        <figure class="public-card arrived">
          <div class="portraits"><img class="large" alt="앉은 모습"></div>
          <figcaption class="who"><b></b></figcaption>
        </figure>
        <div class="portrait-actions">\${alert}
          <p class="hint">사진에 보이지 않는 부분의 무늬는 추정해 그렸어요.</p>
          <button class="next">우리 아이 맞아요</button>
        </div>\`);
      find('.who b').textContent=kid.profile.name;
      find('.large').src=endpoint+'?image='+encodeURIComponent(kid.look)+'&v='+encodeURIComponent(kid.here);
      find('.next').onclick=()=>{keep(null);set(job);dialog.close();page('show',{look:kid.look});};
    }
    // 그림이 실패한 등록에만 다시 시도한다
    function retry(kid){
      Object.assign(profile,kid.profile);
      redo=kid;reset();introduce();
    }
    function resume(){
      if(!job&&mine()){if(settled(mine()))arrived();else waiting();return true;}
      if(!job)return false;`],
    ["let currentId=job?.id, clickedAt=draft?.clickedAt;","let currentId=job?.id, clickedAt=draft?.clickedAt, redo=null;"],
    ["'사진을 바꿔 다시 시도하거나 비슷한 생김새를 선택할 수 있어요.'}","mine()?'등록은 그대로 있어요. 사진을 바꿔 다시 시도하거나 비슷한 생김새를 선택할 수 있어요.':'사진을 바꿔 다시 시도하거나 비슷한 생김새를 선택할 수 있어요.'}"],
    ["find('.portrait-retry').onclick=()=>again(introduce);","find('.portrait-retry').onclick=()=>{const kid=mine();again(kid?()=>retry(kid):introduce);};"],
    ["find('.portrait-manual').onclick=()=>again(browse);","find('.portrait-manual').onclick=()=>again(()=>{keep(null);browse();});"],
    ["      const tip='얼굴과 무늬가 잘 보이는 사진으로 골라 주세요.';",`      if(redo){
        find('#arrival-title').textContent='다시 시도하기';
        find('.manual').hidden=true;
        for(const e of dialog.querySelectorAll('.pair,.day,label[for="arrived"]'))e.style.display='none';
      }
      if(photos.length)find('.next').textContent=redo?'다시 시도하기':'우리 아이 데려다 주기';
      find('.last-note')?.remove();
      if(photos.length&&!redo)find('.next').insertAdjacentHTML('beforebegin','<p class="hint last-note" style="text-align:center;margin:16px 0 -8px">등록하면 수정은 어려워요.</p>');
      const tip=redo?'앞서 보낸 사진은 지웠어요. 얼굴과 무늬가 잘 보이는 사진으로 골라 주세요.':'얼굴과 무늬가 잘 보이는 사진으로 골라 주세요.';`],
    // 오래 걸린다는 느낌을 덜려고 먼저 만나는 시간을 앞에 둔다(12-28 가나 님)
    ["      note.textContent='사진을 보고","      note.style.whiteSpace='pre-line';\n      note.textContent=(redo?'이름과 등록은 그대로예요. ':'')+'사진을 보고"],
    ["      data.set('consent','yes');","      data.set('consent','yes');\n      if(redo)data.set('replace',redo.look);\n      else{data.set('requestId',requestId);data.set('profile',JSON.stringify({name:profile.name,age:profile.age===''?null:Number(profile.age),date:profile.date||''}));}"],
    // 이미 도착한 아이면 서버가 다시 그리지 않고 돌려보낸다. 도착 카드로 이어 간다
    ["  if(response.status===409 && data.job)","  if(response.status===409 && data.error==='landed')return data;\n  if(response.status===409 && data.job)"],
    ["        if(!result?.job)throw Error('missing job');",`        if(result?.error==='landed'){
          keep({look:result.look,want:null,profile:{name:profile.name,age:profile.age,date:profile.date}});
          if(!redo)registered();
          redo=null;currentId=null;store(null);set(null);
          page('watch',{look:result.look,entry:result.cat});
          return;
        }
        if(!result?.job)throw Error('missing job');`],
    ["        currentId=result.job.id;\n        save();",`        currentId=result.job.id;
        if(result.look){
          keep({...redo,want:result.job.id,look:result.look,profile:{name:profile.name,age:profile.age,date:profile.date}});
          if(!redo)registered();
          page('watch',{look:result.look,entry:result.cat});
        }
        redo=null;
        save();`],
    ["reset}){\n    let currentId","reset,registered}){\n    let currentId"],
    ["    badge.hidden=!job;","    if(job?.state==='failed'&&mine()?.want===job.id)keep({...mine(),want:null});\n    if(!job&&settled(mine())){badge.dataset.state='ready';badge.textContent='도착한 아이 보기';}\n    badge.hidden=!job&&!settled(mine());"],
    ["      await refresh();\n        if(!job)store(null);","      await refresh();\n        if(!job)store(null);\n        if(!job&&redo){if(open())failure(error.message==='limit');return;}"],
    ["  set(initial.job);",POSES+"  set(initial.job);\n  // 화면을 다시 연 때: 창을 닫은 사이 도착했으면 바로 보여 준다\n  if(mine())page('watch',{look:mine().look});"]],
  'meadow/portrait.js':[
    ["  image.src = url;","  if(url.startsWith('http'))image.crossOrigin='use-credentials';\n  image.src = url;"],
    ["const src='/api/portraits?image='","const src="+API+"?image='"]],
  // 동작 묶음은 사진 서버에 있다. 식빵 묶음(rig-loaf.js)만 있으면 식빵으로 쉬고, 걷기까지 든 묶음이 오면 걷는다
  'meadow/cat-meadow.js':[
    ["export async function loadRig(look,renderer){\n  if(!packs[look])return null;",`const photoHome=`+API+`',rigAt=url=>/^https?:/.test(url)?url:'/meadow/'+url;
async function photoRig(look){
  const now=await fetch(photoHome+'?poses='+look.slice(10),{cache:'no-store'}).then(r=>r.ok?r.json():null).catch(()=>null),done=!!now?.state&&now.state!=='working',stage=now?.state==='ready'?'rig':now?.loaf?'rig-loaf':null,learn=now?.learned?.length??(stage==='rig'?2:1);
  return stage&&{done,key:look+now.version+stage+learn,at:photoHome+'?rig='+look.slice(10)+'&v='+now.version+'&n='+learn+'&file=',stage};
}
export async function loadRig(look,renderer){
  const photo=look.startsWith('generated/')?await photoRig(look):null;
  if(!packs[look]&&!photo)return null;
  if(photo)look=photo.key;`],
    ["(await import('/meadow/rig/'+packs[look]+'.js')).default,maps={};","(await import(photo?photo.at+photo.stage+'.js':'/meadow/rig/'+packs[look]+'.js')).default,maps={};\n    if(photo)for(const {layers} of Object.values(pack))for(const l of Object.values(layers))if(!l.url.startsWith('http'))l.url=photo.at+l.url;\n    if(photo)for(const {snack,sip} of Object.values(pack))for(const l of [snack?.pack,snack?.tongue,sip?.tongue])if(l&&!l.url.startsWith('http'))l.url=photo.at+l.url;"],
    ["['near','closed','fore'].map(n=>maps[k+n]??=picture('/meadow/'+L[n].url)))","['near','closed','fore'].map(n=>maps[k+n]??=picture(rigAt(L[n].url))))"],   // 스크래쳐(12-29)
    ["['near','closed'].map(n=>maps[k+n]??=picture('/meadow/'+L[n].url)));maps[k+'near']=a;","['near','closed'].map(n=>maps[k+n]??=picture(rigAt(L[n].url))));maps[k+'near']=a;"],
    ["maps[kind+k]=await picture('/meadow/'+l.url)})));","maps[kind+k]=await picture(rigAt(l.url))})));"],
    ["await(maps[url]??=picture('/meadow/'+url));","await(maps[url]??=picture(rigAt(url)));"],
    ["    return {pack,maps,hits:{}};","    const home=!!photo&&!pack.side;if(home)for(const k in pack)if(!['loaf','seat','curl'].includes(k))delete pack[k];   // 물 마시기처럼 걸어가야 하는 동작은 걷지 못하면 쓰지 않는다\n    const only=home&&['loaf','seat','curl'].find(k=>pack[k]);if(only)for(const k of ['side','diag','turn']){pack[k]=pack[only];for(const n of ['near','closed'])maps[k+n]=maps[only+n]}   // 걷기가 없는 동안 나머지 방향은 쓰지 않는다\n    return {pack,maps,home,hits:{}};"],
    ["  const rig=makeRig(await cache.get(look),renderer);","  const rig=makeRig(await cache.get(look),renderer);\n  if(rig.rest)rig.done=photo.done;   // 다 만들었는데 걷기가 끝내 없는 아이"],
    // 걷기가 없는 아이(rig.rest): 서는 그림이 없으므로 일어서지 않고, 눈을 감은 순간에 앉기·식빵·잠을 바로 바꾼다
    ["  const {pack,maps}=shared,kinds={},","  const {pack,maps,home}=shared,kinds={},"],
    ["    loaf:!!kinds.loaf,curl:!!kinds.curl,","    loaf:!!kinds.loaf,curl:!!kinds.curl,rest:!!home,seat:!!kinds.seat,"],
    ["      me=c;\n","      me=c;if(home){c.state='idle';if(!['sit','loaf','curl'].includes(c.pose)||c.pose==='sit'&&!kinds.seat)c.pose='loaf';aside=!!kinds.seat&&(c.pose==='sit'||!kinds.loaf)}\n"],
    ["const next=now===goal?now:","const next=now===goal?now:home?(now==='curl'||goal==='curl'&&now!=='loaf'?'loaf':goal):"],
    ["if(c.state==='idle'){c.pose=snack.done?'sit':'loaf';","if(c.state==='idle'){c.pose=snack.done&&!(home&&!kinds.seat)?'sit':'loaf';if(home)aside=c.pose==='sit';"]],
  'meadow/arrival.js':[
    ["src:'/api/portraits?image='","src:"+API+"?image='"],
    ["      dialog,find,show,photos,profile,requestId,introduce,browse,","      dialog,find,show,photos,profile,requestId,introduce,browse,registered:()=>track('adopt_done'),"],
    ["const photoLimit = 8;","const photoLimit = 5;"],["사진 1~8장","사진 1~5장"],["8장 선택 완료","5장 선택 완료"],["'8장까지 담았어요.","'5장까지 담았어요."]],
  'nyangdongsan.html':[
    ["function pick(c,first){\n","function pick(c,first){\n  if(c.art.rig?.rest){const R=c.art.rig,nap=c.nap;c.nap=0;c.state='idle';   /* 사진 아이: 걷기를 배우는 동안 식빵으로 쉰다. 걷기가 끝내 없으면 제자리에서 완성된 자세만 한다 */\n    if(R.done&&nap&&!first&&c.pose==='loaf'&&R.curl){setPose(c,'curl');c.t=nap;return}\n    const list=R.done?prof().poses.filter(p=>p==='curl'?R.curl&&c.pose!=='curl':p==='loaf'?R.loaf:p==='sit'&&R.seat):[],to=list[(RND()*list.length)|0]||(R.loaf?'loaf':'sit');\n    if(to==='curl')doze(c,rr(14,24),rr(4,7));else{setPose(c,to);c.t=!R.done||!R.seat&&!R.curl?60:to==='loaf'?rr(9,16):rr(6,12)}return}\n"],
    // 움직이지 못하는 아이 밑으로 방석이 나타나지 않게, 자리를 고를 때와 같은 기준으로 본다
    ["if(k.wait&&!cats.some(c=>Math.hypot(c.x-k.x,(c.z-k.z)*1.4)<k.r+.9))","if(k.wait&&!cats.some(c=>Math.hypot(c.x-k.x,(c.z-k.z)*1.4)<k.r+.9||c.art.rig?.rest&&cover(seen(c.x,c.z,...BODY),bedBox(k))>.12))"],
    // 걷지 못하는 아이에게는 비켜 달라고 하지 않는다. 지나가는 아이가 돌아간다
    ["if(o===c||o.art.still&&!o.art.rig||","if(o===c||o.art.still&&(!o.art.rig||o.art.rig.rest)||"],
    ["watchGuests(entry=>addGuest(entry),","watchGuests(entry=>photoGuest(entry),"],
    ["const sharedGifts=bindSharedGifts({",`/* 사진으로 만드는 아이(12-28 가나 님): 등록만 된 동안은 기다렸다가 그림이 되면 놓고, 배운 동작부터 갈아입힌다 */
const photoKids=window.__photoKids=new Map(),photoAsk=look=>fetch(`+API+`?poses='+look.slice(10),{cache:'no-store',signal:AbortSignal.timeout(8000)}).then(r=>r.ok?r.json():null).catch(()=>null);
const photoTell=(type,detail)=>window.dispatchEvent(new CustomEvent('nyang-photo-'+type,{detail}));
const rigStage=rig=>!rig?0:!rig.rest?3:rig.done?2:1,photoStage=c=>rigStage(c.art.rig);   /* 1 배우는 중, 2 다 만들었는데 걷기가 없음, 3 걷기까지 */
const photoCalm=c=>c.state==='idle'&&c.onCush==null&&c.cush==null&&!c.act&&!c.goal&&!c.want&&!c.hop&&!(c.petted>0);
function wearRig(c,rig){
  if(c.art.rig)c.grp.remove(...c.art.rig.meshes);
  Object.assign(c.art,{rig,motion:rig?rig.motion:null});
  c.frame=c.drawn=null;c.view=undefined;if(c.transition)c.transition.length=0;
  setPose(c,rig?'loaf':'sit');c.t=rig&&!rig.rest?rr(3,6):60;
}
async function photoGuest(entry){
  if(!entry.look.startsWith('generated/'))return addGuest(entry);
  if(photoKids.has(entry.look))return;
  const kid={entry,look:'generated/'+entry.look.slice(10),told:null,tries:0};photoKids.set(kid.look,kid);
  return photoStep(kid);
}
async function photoStep(kid){
  clearTimeout(kid.timer);if(kid.busy)return;kid.busy=true;let wait=0;
  try{
    const {look,entry}=kid,now=await photoAsk(look);
    if(!now)wait=15000;
    else if(now.home!=='here')wait=now.home==='drawing'?2500:30000;
    else{
      if(!kid.cat)kid.cat=await addGuest(entry);
      if(!kid.told){kid.told=now.version;photoTell('arrived',{look:look.slice(10),version:now.version})}
      const stage=now.state==='ready'?now.learned?.includes('walk')??true?3:2:now.loaf?now.state==='working'?1:2:0;   /* 다 만들었는데 learned에 없는 자세는 끝내 없다 */
      if(stage>photoStage(kid.cat)&&photoCalm(kid.cat)){
        const worn=await loadRig(look,renderer);
        if(worn&&photoCalm(kid.cat)&&rigStage(worn)>photoStage(kid.cat))wearRig(kid.cat,worn);
      }
      wait=stage>photoStage(kid.cat)?1500:now.state==='working'?2500:!now.state&&kid.tries++<8?3000:0;   /* 도착한 직후에는 동작 만들기가 아직 시작 전일 수 있다 */
    }
  }catch(error){console.warn('사진 아이',error);wait=10000}
  finally{kid.busy=false}
  if(kid.again){kid.again=false;wait=200}
  if(wait)kid.timer=setTimeout(()=>photoStep(kid),wait);
}
window.addEventListener('nyang-photo-watch',({detail:{look,entry}})=>{
  const kid=photoKids.get('generated/'+look);
  if(!kid){if(entry)photoGuest(entry).catch(()=>{});return}
  if(kid.told)photoTell('arrived',{look,version:kid.told});
  if(kid.busy)kid.again=true;else photoStep(kid);
});
window.addEventListener('nyang-photo-show',({detail:{look}})=>{const c=photoKids.get('generated/'+look)?.cat;if(c){focusOn(c);tapHint.arrived(c)}});
const sharedGifts=bindSharedGifts({`]]
};
exports.patch=(file,text)=>{
  // 이 파일은 4310이 켤 때 떠 둔 옛 운영 코드 대신 지금 원본을 쓴다. 완성된 그림을 다시 그리는 버튼을 원본에서 뺐다(12-28 가나 님)
  if(file==='meadow/local-portrait.js')text=require('fs').readFileSync(require('path').join(__dirname,'../public',file),'utf8');
  for(const [a,b] of swaps[file]||[]){if(text.split(a).length!==2)throw Error(file+' 고칠 자리가 한 곳이 아님: '+a.slice(0,40));text=text.replace(a,()=>b)}
  return text;
};
