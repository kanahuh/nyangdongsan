// Gifts live on the server so every visitor sees the same ones (S14·S17·S22).
// Where a gift lies is this device's own choice; what it is and when it came is shared.
const minute = 60000, eating = 3*minute, week = 7*24*60*minute;
const names = {churu:'츄르', house:'숨숨집', scratch:'스크래쳐', mouse:'쥐돌이', peanut:'땅콩 캣잎', bowl:'전용 물그릇'};

function newId() {
  if (crypto.randomUUID) return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6]&15)|64; b[8] = (b[8]&63)|128;
  return Array.from(b,(v,i)=>([4,6,8,10].includes(i)?'-':'')+v.toString(16).padStart(2,'0')).join('');
}
// 받침이 있으면 앞의 조사, 없으면 뒤의 조사
const josa = (word,closed,open) => {
  const code = word.charCodeAt(word.length-1) - 0xac00;
  return word + (code >= 0 && code < 11172 && code % 28 ? closed : open);
};
export const alive = (gift,now=Date.now()) => now - gift.at < (gift.kind === 'churu' ? eating : week);

// 오늘 있었던 일만, 선물 종류마다 한 줄. 횟수는 쓰지 않는다(Q12).
export function todayLines(name,gifts,now=Date.now()) {
  const midnight = new Date(now).setHours(0,0,0,0), seen = new Set(), who = josa(name,'이','가');
  return gifts.filter(g => g.at >= midnight && names[g.kind] && (g.kind !== 'churu' || !alive(g,now)))
    .sort((a,b) => b.at - a.at)
    .filter(g => !seen.has(g.kind) && seen.add(g.kind))
    .map(g => {
      const thing = josa(names[g.kind],'을','를'), from = g.from ? g.from + '에게 ' : '';
      return g.kind === 'churu' ? `${who} ${from || '선물로 '}받은 ${thing} 먹었어요`
        : `${who} ${from}${thing} 선물로 받았어요`;
    });
}

// place(gift,cat): 바닥에 놓기 · remove(g): 치우기 · visit(cat,g): 다가가기
// offer(cat,gift): 바닥 선물을 쓰지 못하는 새 아이가 앉아서 받기. 받았으면 true
export function bindSharedGifts({cats,placed,max,place,remove,visit,offer,note,count,previewOnly}) {
  const finished = new Set();
  let gifts = [], loaded = false, pending = false;
  const catOf = owner => cats.find(c => c.owner === owner);
  const ofGuest = gift => gift.owner.startsWith('guest-');

  function apply() {
    if (!loaded) return;
    const now = Date.now();
    const live = gifts.filter(g => alive(g,now) && !finished.has(g.id) && catOf(g.owner));
    const shown = live.filter(g => !ofGuest(g)).slice(0,max);
    const ids = new Set(shown.map(g => g.id));
    // A gift still being saved, or in use right now, stays until the next look.
    for (const g of [...placed]) if (!g.saving && !g.busy && !ids.has(g.id)) remove(g);
    for (const gift of shown.reverse()) if (!placed.some(g => g.id === gift.id)) place(gift,catOf(gift.owner));
    for (const gift of live) if (ofGuest(gift) && offer(catOf(gift.owner),gift)) finished.add(gift.id);
  }
  async function refresh() {
    if (pending || previewOnly || document.hidden) return;
    pending = true;
    try {
      const response = await fetch('/api/gifts',{cache:'no-store',signal:AbortSignal.timeout(10000)});
      if (!response.ok) throw new Error('unavailable');
      const now = Date.now();
      const list = (await response.json()).gifts.map(({age,...g}) => ({...g,at:now-age*1000}));
      // This answer may have left the server before a gift given just now.
      const fresh = gifts.filter(g => g.at > now-15000 && !list.some(o => o.id === g.id));
      gifts = [...fresh,...list];
      loaded = true;
      apply();
    } catch { /* Keep what is here. The next look tries again. */ }
    finally { pending = false; }
  }
  // g is the gift on the ground. A new cat that eats sitting down has none.
  async function give(kind,cat,variant=0,g=null) {
    const gift = {id:newId(),owner:cat.owner,kind,variant,from:null,at:Date.now()};
    if (g) Object.assign(g,{id:gift.id,at:gift.at,saving:true});
    else finished.add(gift.id);
    if (previewOnly) { gifts.unshift(gift); if (g) g.saving = false; return; }
    try {
      const response = await fetch('/api/gifts',{
        method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({id:gift.id,owner:gift.owner,kind,variant}),signal:AbortSignal.timeout(12000)
      });
      if (!response.ok) throw new Error('unavailable');
      const saved = await response.json();
      const done = !g || !placed.includes(g);
      if (done) finished.add(saved.id);
      // Tapped twice within ten seconds: the server kept the first one only.
      if (g && !done && !placed.some(o => o !== g && o.id === saved.id)) g.id = saved.id;
      if (saved.created) {
        gifts.unshift({...gift,id:saved.id,from:saved.from});
        count('gift_place',{gift:kind});
      }
      if (g) g.saving = false;
    } catch {
      note('선물을 저장하지 못했어요. 지금은 이 화면에서만 보여요.');
    }
  }
  if (!previewOnly) {
    document.addEventListener('visibilitychange',refresh);
    window.addEventListener('online',refresh);
    window.addEventListener('focus',refresh);
    setInterval(refresh,minute);
    // 다른 사람이 둔 츄르는 3분 안에 먹는다. 쉬던 아이는 바로, 자거나 걷던 아이는 1분 뒤에 간다.
    setInterval(() => {
      for (const g of placed) if (g.k === 'churu' && !g.busy && !g.saving) {
        const cat = catOf(g.owner);
        if (!cat || cat.want) continue;
        const idle = cat.state === 'idle';
        if (idle && cat.onCush == null || (idle || cat.state === 'walk') && Date.now()-g.at > minute) visit(cat,g);
      }
    },4000);
  }
  return {
    give, refresh, apply,
    finish: g => { if (g.k === 'churu' && g.id) finished.add(g.id); },
    today: cat => todayLines(cat.def.name,gifts.filter(g => g.owner === cat.owner))
  };
}
