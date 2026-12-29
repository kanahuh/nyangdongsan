// Browser-only registrations from the old prototype stay private on that
// device. Reading them must never publish them or consume a public slot.
export function privateGuests() {
  try {
    const entries=JSON.parse(localStorage.getItem('nyang-guests-v1') || '[]');
    return entries.filter(g=>g && typeof g.id==='string' && typeof g.name==='string' &&
      g.name.trim() && g.name.length<=10 && (g.age===null || Number.isInteger(g.age)) &&
      typeof g.date==='string' && (!g.date || /^\d{4}-\d{2}-\d{2}$/.test(g.date)) &&
      typeof g.look==='string' && /^coats\/ksh-(0[1-9]|1[0-2])$/.test(g.look))
      .map(({id,name,age,date,look})=>({id:'private-'+id,name,age,date,look}));
  } catch { return []; }
}

export const previewOnly = location.protocol === 'file:';
let early=previewOnly?null:fetch('/api/cats?after=0',{cache:'no-store',signal:AbortSignal.timeout(10000)}).then(r=>r.ok?r.json():null).catch(()=>null);

// Fallback for browsers without Web Locks. Keep only an expiring timestamp
// for each operation. The existing 'current' key protects photo generation.
export async function claimLocalLock(key) {
  const registering=key==='register';
  // Registration fetch times out at 12s. Allow a crashed tab's lease to expire.
  const ttl=registering?16000:60000;
  const db=await new Promise((resolve,reject)=>{
    const open=indexedDB.open('nyang-generation',1);
    open.onupgradeneeded=()=>open.result.createObjectStore('locks');
    open.onerror=()=>reject(open.error);
    open.onsuccess=()=>resolve(open.result);
  });
  let deadline=0, timer;
  const change=remove=>new Promise((resolve,reject)=>{
    const tx=db.transaction('locks','readwrite');
    const store=tx.objectStore('locks'), read=store.get(key);
    let acquired=false;
    read.onsuccess=()=>{
      const now=Date.now(), prior=read.result;
      if(deadline ? prior!==deadline : prior>now && prior<=now+ttl)return;
      if(remove)store.delete(key);
      else {
        deadline=now+ttl;
        store.put(deadline,key);
        acquired=true;
      }
    };
    tx.oncomplete=()=>resolve(acquired);
    tx.onabort=()=>reject(tx.error);
  });
  try {
    const started=performance.now();
    while(!await change(false)){
      // A photo job tells the other tab to wait. A save queues until the
      // first response sets the HttpOnly cookie, or asks for a retry.
      if(!registering || performance.now()-started>=ttl){db.close();return null;}
      await new Promise(resolve=>setTimeout(resolve,100));
    }
  } catch(error){db.close();throw error;}
  const release=()=>{
    if(!timer)return;
    clearInterval(timer);
    timer=null;
    window.removeEventListener('pagehide',release);
    return change(true).catch(()=>{}).finally(()=>db.close());
  };
  timer=setInterval(()=>change(false).then(ok=>{if(!ok)release();},release),ttl/4);
  // Do not release a POST while its first response may still be in flight.
  if(!registering)window.addEventListener('pagehide',release);
  return release;
}

export async function saveGuest(profile,requestId) {
  if(previewOnly)return {...profile,id:requestId};
  const send=async ()=>{
    const res=await fetch('/api/cats',{
      method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({...profile,requestId}),signal:AbortSignal.timeout(12000)
    });
    const result=await res.json();
    if(!res.ok)throw new Error(result.error);
    return result.cat;
  };
  // A second tab must see the first registration's HttpOnly cookie.
  if(navigator.locks)return navigator.locks.request('nyang-register',send);
  const release=await claimLocalLock('register').catch(()=>null);
  if(!release)throw new Error('unavailable');
  try { return await send(); }
  finally { await release(); }
}

export function watchGuests(add,report,ready) {
  let cursor=0, pending=false, failed=false;
  async function refresh(){
    if(pending || previewOnly || document.hidden)return;
    pending=true;
    try {
      for(;;){
        const first=cursor===0&&early;early=null;
        let page=first&&await first;
        if(!page){
          const response=await fetch('/api/cats?after='+cursor,{cache:'no-store',signal:AbortSignal.timeout(10000)});
          if(!response.ok)throw new Error('unavailable');
          page=await response.json();
        }
        // If a drawing fails, keep the cursor and retry the page. The scene
        // de-duplicates by public id even when a local POST finishes first.
        const results=await Promise.allSettled(page.cats.map(add));
        if(results.some(r=>r.status==='rejected'))throw new Error('drawing');
        cursor=page.cursor;
        if(!page.more)break;
      }
      if(failed)report('초원을 다시 불러왔어요.');
      failed=false;
      ready?.();ready=null;
    } catch {
      if(!failed)report('다른 아이들을 불러오지 못했어요. 잠시 후 다시 시도할게요.');
      failed=true;
    } finally { pending=false; }
  }
  if(!previewOnly){
    document.addEventListener('visibilitychange',refresh);
    window.addEventListener('online',refresh);
    window.addEventListener('focus',refresh);
    document.getElementById('find').addEventListener('click',refresh);
    setInterval(refresh,60000);
    refresh();
  }
}
