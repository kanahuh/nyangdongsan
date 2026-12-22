import {claimLocalLock} from './guests.js';

const endpoint='/api/portraits';
const key='nyang-portrait-draft-v1';
const request=async (url=endpoint,options={})=>{
  const response=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(15000),...options});
  if(response.status===404 && !options.method)return null;
  if(response.status===204 && options.method==='DELETE')return null;
  const data=await response.json();
  if(response.status===409 && data.job)return {...data,duplicate:true};
  if(!response.ok)throw Error(response.status===429?'limit':'portrait');
  return data;
};

// Only the form values needed on return survive this page. The job is
// accessible with a separate HttpOnly cookie, never with these values alone.
function readDraft(){
  try{return JSON.parse(localStorage.getItem(key));}catch{return null;}
}
function writeDraft(draft){
  try{
    if(draft)localStorage.setItem(key,JSON.stringify(draft));
    else localStorage.removeItem(key);
  }catch{ /* The user may have to type the name again on return. */ }
}

export async function localPortrait(){
  // Serialize the first cookie-setting GET across fresh tabs.
  let initial;
  if(navigator.locks){
    initial=await navigator.locks.request('nyang-portrait-session',()=>request());
  }else{
    const release=await claimLocalLock('register');
    if(!release)return null;
    try{initial=await request();}finally{await release();}
  }
  if(!initial?.enabled)return null;

  const link=document.createElement('link');
  link.rel='stylesheet';
  link.href=new URL('./local-portrait.css',import.meta.url);
  document.head.append(link);
  const badge=document.createElement('button');
  badge.id='portrait-status';
  badge.setAttribute('aria-live','polite');
  badge.onclick=()=>document.getElementById('bring').click();
  document.body.append(badge);

  let job, draft=readDraft(), timer, revision=0, notify=null;
  function store(value){
    draft=value;
    writeDraft(value);
  }
  function set(next){
    ++revision;
    clearTimeout(timer);
    job=next && !['published','cancelled'].includes(next.state)?next:null;
    if(job){
      const saved=readDraft()||draft;
      draft=saved?.id && saved.id!==job.id?null:saved;
      badge.dataset.state=job.state;
      badge.textContent=job.state==='pending'?'그림을 그리고 있어요'
        :job.state==='ready'?'완성된 그림 보기':'그림 다시 준비하기';
      if(job.state==='pending')timer=setTimeout(refresh,1200);
    }else if(draft && (draft.id || Date.now()-draft.clickedAt>180000))store(null);
    badge.hidden=!job;
    notify?.();
  }
  async function refresh(){
    const current=++revision;
    try{
      const data=await request();
      if(current===revision)set(data?.job);
    }catch{
      if(current!==revision)return;
      if(job?.state==='pending' && Date.now()-job.startedAt>=180000)set({...job,state:'failed'});
      else if(job?.state==='pending')timer=setTimeout(refresh,2500);
    }
  }
  set(initial.job);
  window.addEventListener('storage',e=>{if(e.key===key)refresh();});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
  window.addEventListener('pageshow',e=>{if(e.persisted)refresh();});

  function attach({dialog,find,show,photos,profile,requestId,introduce,browse,ready,reset}){
    let currentId=job?.id, clickedAt=draft?.clickedAt, replacing=null;
    const releasePhotos=()=>photos.splice(0).forEach(url=>URL.revokeObjectURL(url));
    const open=()=>dialog.isConnected && dialog.open;
    const save=()=>store({id:currentId,clickedAt,profile,requestId});
    const again=async next=>{
      const action=find('.portrait-actions');
      if(!action || dialog.inert)return;
      dialog.inert=true;
      try{
        if(currentId)await request(endpoint+'?id='+encodeURIComponent(currentId),{method:'DELETE'});
        currentId=null;
        replacing=null;
        notify=null;
        store(null);
        set(null);
        reset();
        dialog.inert=false;
        if(open())next();
      }catch{
        dialog.inert=false;
        action.querySelector('[role=alert]').textContent='취소하지 못했어요. 연결을 확인하고 다시 눌러 주세요.';
        notify?.();
      }
    };
    const alert='<p role="alert"></p>';
    function failure(limit=false){
      show('그림을 완성하지 못했어요',`
        <p>${limit?'이 기기의 그림 생성 시험 횟수를 모두 썼어요.':'사진을 바꿔 다시 시도하거나 비슷한 생김새를 선택할 수 있어요.'}</p>
        <div class="portrait-actions">${alert}
          <button class="next portrait-retry" ${limit?'hidden':''}>다시 시도하기</button>
          <button class="portrait-manual">비슷한 생김새 선택하기</button>
        </div>`);
      find('.portrait-retry').onclick=()=>again(introduce);
      find('.portrait-manual').onclick=()=>again(browse);
    }
    function waiting(){
      show('아이의 모습을 그리고 있어요',`
        <div class="portrait-wait">
          <p role="status">이 창을 닫아도 계속 그려요.<br>다시 오시면 초원에서 그림을 확인할 수 있어요.</p>
          <div class="portrait-actions">${alert}
            <button class="next">초원 둘러보기</button>
            <button class="portrait-cancel">그리기 취소</button>
          </div>
        </div>`);
      find('.next').onclick=()=>dialog.close();
      find('.portrait-cancel').onclick=()=>again(introduce);
      const wrap=find('.portrait-wait');
      const check=()=>{
        if(!open() || !wrap.isConnected || dialog.inert)return;
        if(!job || currentId!==job.id){dialog.close();return;}
        if(job.state==='pending')return;
        notify=null;
        if(job.state==='ready')ready(job.id);
        else failure();
      };
      notify=check;
      dialog.addEventListener('close',()=>{if(notify===check)notify=null;},{once:true});
      check();
    }
    function resume(){
      if(!job)return false;
      currentId=job.id;
      clickedAt=draft?.clickedAt||job.startedAt;
      if(job.state==='pending')waiting();
      else if(job.state==='ready')ready(job.id);
      else failure();
      return true;
    }
    function form(generated){
      const note=find('#photo-note');
      if(generated){
        note.hidden=true;
        find('.appearance-options').hidden=true;
        find('#photo-label span').textContent='그린 모습';
        return;
      }
      if(replacing){
        find('#arrival-title').textContent=replacing.mode==='change'?'사진 바꾸기':'다시 만들기';
        find('.manual').hidden=true;
        const back=find('.back');
        back.hidden=false;
        back.onclick=()=>{
          // A partly typed name or date in the replacement form is not a
          // confirmed change to the card we are returning to.
          Object.assign(profile,replacing.previous);
          replacing=null;
          releasePhotos();
          ready(currentId);
        };
      }
      const tip=replacing?.mode==='remake'?'앞서 보낸 사진은 지웠어요. 같은 사진을 다시 골라 주세요.'
        :'두 눈이 보이는 사진을 먼저 골라 주세요.';
      note.textContent=tip+' 위치 정보를 뺀 사진을 GPT로 보내요. 사진은 초원에 공개되지 않아요.';
      find('.portrait-permission')?.remove();
      if(photos.length)note.insertAdjacentHTML('afterend',`
        <label class="portrait-permission">
          <input type="checkbox" id="portrait-consent" aria-describedby="photo-note">
          그림을 위해 GPT로 사진을 보내는 데 동의해요.
        </label>`);
    }
    async function send(){
      if(!open())return;
      // Another tab may have started its own job while these fields were
      // being edited. Never attach our form values to that tab's picture.
      if(!replacing && (job || readDraft()?.id)){
        await refresh();
        if(job){dialog.close();return;}
      }
      show('사진을 보내고 있어요','<p role="status">접수될 때까지 잠시 기다려 주세요.</p>');
      const data=new FormData();
      data.set('consent','yes');
      try{
        const converted=await Promise.all(photos.map(async url=>(await fetch(url)).blob()));
        for(const photo of converted){
          data.append('photos',photo,photo.type==='image/jpeg'?'photo.jpg':'photo.webp');
        }
        // Keep the previous private drawing until the guardian actually
        // chooses a photo and consents to the next generation.
        if(replacing){
          await request(endpoint+'?id='+encodeURIComponent(currentId),{method:'DELETE'});
          currentId=null;
          replacing=null;
          store(null);
          set(null);
        }
        // Stash the private draft before sending in case the tab closes
        // between the server's acknowledgement and our first poll.
        if(!readDraft())save();
        const result=await request(endpoint,{method:'POST',body:data});
        if(!result?.job)throw Error('missing job');
        if(result.duplicate){
          set(result.job);
          dialog.close();
          return;
        }
        currentId=result.job.id;
        save();
        set(result.job);
      }catch(error){
        await refresh();
        if(!job)store(null);
        if(error.message==='limit'){
          if(open())failure(true);
          return;
        }
      }finally{
        releasePhotos();
      }
      if(open()&&!resume())failure();
    }
    async function generate(release,start){
      clickedAt=start;
      try{
        if(find('#portrait-consent')?.checked)await send();
      }finally{
        release();
      }
    }
    function card(){
      save();
      find('.public-card').insertAdjacentHTML('afterend',`
        <div class="portrait-actions">${alert}
          <p class="hint">사진에 보이지 않는 부분의 무늬는 추정해 그렸어요.</p>
          <button class="portrait-remake">다시 만들기</button>
          <button class="portrait-change">사진 바꾸기</button>
        </div>`);
      function change(mode){
        replacing={mode,previous:{...profile}};
        reset();
        introduce();
        if(mode==='change')find('#files').click();
      }
      find('.portrait-remake').onclick=()=>change('remake');
      find('.portrait-change').onclick=()=>change('change');
    }
    function painted(){
      requestAnimationFrame(()=>requestAnimationFrame(()=>{
        if(open()&&find('.public-card:not([hidden])'))dialog.dataset.generationMs=Date.now()-clickedAt;
      }));
    }
    return {resume,form,generate,card,painted,failure,published:()=>{store(null);set(null);}};
  }
  return {attach,get draft(){return job?draft:null;}};
}
