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

export async function saveGuest(profile,requestId) {
  if(previewOnly)return {...profile,id:requestId};
  const send=async ()=>{
    const res=await fetch('/api/cats',{
      method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({...profile,requestId}),signal:AbortSignal.timeout(12000)
    });
    const result=await res.json();
    if(!res.ok)throw new Error(result.error);
    return {...result.cat,mine:true};
  };
  // A second tab must see the first registration's HttpOnly cookie.
  return navigator.locks ? navigator.locks.request('nyang-register',send) : send();
}

export function watchGuests(add,report,ready) {
  let cursor=0, pending=false, failed=false;
  async function refresh(){
    if(pending || previewOnly || document.hidden)return;
    pending=true;
    try {
      for(;;){
        const response=await fetch('/api/cats?after='+cursor,{cache:'no-store',signal:AbortSignal.timeout(10000)});
        if(!response.ok)throw new Error('unavailable');
        const page=await response.json();
        // If a drawing fails, keep the cursor and retry the page. The scene
        // de-duplicates by public id even when a local POST finishes first.
        const results=await Promise.allSettled(page.cats.map(c=>add({...c,mine:!!page.mine?.includes(c.id)})));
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
