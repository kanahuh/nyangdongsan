// 톡톡 안내: 가만히 있는 아이 하나의 몸에 하트 물결을 띄워 두 번 누르면 쓰다듬는다는 것을 알린다(12-24 가나 님).
// 처음 온 브라우저에는 한 번 쓰다듬을 때까지 네 아이에게 돌아가며, 새 아이를 데려다준 브라우저에는 그 아이에게 한 번 더 띄운다.
// 기억은 이 브라우저에만 남는다. 사이트 데이터를 지우면 다시 안내한다.
const doneKey = 'nyang-tap-done-v1', newKey = 'nyang-tap-new-v1';
const showFor = 10.8, restFor = 2.4, patience = 2, most = 8;   // 물결 세 번, 다음 아이까지 쉼, 앉은 아이를 기다리는 시간(초), 한 번 들어와서 띄우는 횟수
const read = key => { try { return localStorage.getItem(key); } catch { return null; } };
const write = (key,value) => { try { if (value == null) localStorage.removeItem(key); else localStorage.setItem(key,value); } catch { /* 다음에 다시 안내할 수 있다. */ } };
const shape = 'M0 17C-6 11-21 2-21-9C-21-17-15-21-10-21C-5-21-2-18 0-14C2-18 5-21 10-21C15-21 21-17 21-9C21 2 6 11 0 17Z';

// place(c): 하트를 놓을 자리 {x,y,tall}. at(x,y): 그 자리를 누르면 골라지는 아이. seat(c): 걷던 아이를 앉힌다.
export function bindTapHint({cats,place,at,seat}) {
  const mark = Object.assign(document.createElement('div'),{id:'tapHint',innerHTML:
    `<svg viewBox="-90 -90 180 180">${'<path class="wave"/>'.repeat(3)}<path class="core"/></svg><span>두 번 눌러 보세요</span>`});
  mark.setAttribute('aria-hidden','true');
  for (const path of mark.querySelectorAll('path')) path.setAttribute('d',shape);
  document.getElementById('c').after(mark);
  let done = !!read(doneKey), mine = read(newKey), cat = null, left = 0, rest = .6, waited = 0, shown = 0, checked = 0, clock = performance.now();
  const seen = new Map();
  let only = null;

  // 앉은 그림을 여는 동안에는 아직 서 있는 모습이 보인다
  const settled = c => { const now = c.code?.shown; return !now || /^(pet)?(sit|loaf)/i.test(now); };
  const still = c => settled(c) && c.state === 'idle' && (c.pose === 'sit' || c.pose === 'loaf') && !c.transition?.length && !(c.groomT > 0) && !c.act && !c.goal && !c.want && !c.hop;
  const inside = p => p && p.x > 36 && p.x < innerWidth-36 && p.y > 96 && p.y < innerHeight-120;
  const reachable = c => { const p = place(c); return inside(p) && at(p.x,p.y) === c; };
  // 다른 아이의 이름표가 하트나 글자를 덮는지
  const covered = c => { const p = place(c), w = 48, up = 26, down = 52; return cats.some(o => { if (o === c || !o.tag || o.tag.style.visibility === 'hidden') return false; const t = o.tag.getBoundingClientRect(); return t.left < p.x+w && t.right > p.x-w && t.top < p.y+down && t.bottom > p.y-up; }); };
  const free = c => (c.state === 'walk' || c.state === 'idle' && c.pose !== 'curl' && !(c.groomT > 0)) && !c.transition?.length && !c.act && !c.goal && !c.want && !c.hop;
  const wanted = () => {
    if (only) return [only];
    if (mine) return cats.filter(c => c.owner === mine);
    const four = cats.filter(c => c.owner.startsWith('resident-'));
    return four.some(c => inside(place(c))) ? four : cats;
  };
  const turn = (a,b) => (seen.get(a) ?? 0)-(seen.get(b) ?? 0) || (a.pose === 'loaf')-(b.pose === 'loaf');

  function hide(wait) { mark.classList.remove('on'); cat = null; rest = wait; waited = 0; }
  function put(p) {
    const size = Math.max(22,Math.min(44,p.tall*.2)), word = Math.max(13,Math.min(19,p.tall*.105));
    mark.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)`;
    mark.style.setProperty('--size',(size/42).toFixed(3));
    mark.style.setProperty('--word',word.toFixed(1)+'px');
  }
  function show(c) {
    put(place(c));
    cat = c; left = showFor; checked = 0; seen.set(c,++shown);
    mark.classList.remove('on'); void mark.offsetWidth;   // 물결을 처음부터
    mark.classList.add('on');
  }
  return {
    // 쓰다듬기가 시작되면 안내는 할 일을 마쳤다
    petted(c) {
      done = true; write(doneKey,'1');
      if (mine && c.owner === mine) { mine = null; write(newKey,null); }
      hide(restFor);
    },
    arrived(c) { mine = c.owner; write(newKey,mine); shown = 0; hide(1.2); },
    greet(c) { if (only === c) return; only = c; hide(c ? .3 : .8); },
    look(busy) {
      // 화면이 느려도 안내는 실제 시간에 맞춘다
      const now = performance.now(), dt = Math.min(1,(now-clock)/1000);
      clock = now;
      if (!cat && !only && (done && !mine || shown >= most)) return;
      if (busy || document.querySelector(only ? 'dialog[open]:not(#welcome)' : 'dialog[open]')) { if (cat) { seen.delete(cat); shown--; hide(.8); } return; }
      if (cat) {
        left -= dt; checked += dt;
        const p = place(cat);
        if (left <= 0 || !still(cat) || !inside(p) || checked > .5 && (checked = 0,at(p.x,p.y) !== cat)) return hide(restFor);
        cat.t = Math.max(cat.t,1.2);   // 물결이 도는 동안은 일어나지 않는다
        return put(p);
      }
      if ((rest -= dt) > 0) return;
      rest = .3; waited += .3;
      const list = wanted(), ready = list.filter(still).filter(reachable).sort(turn);
      const clear = ready.find(c => !covered(c)) ?? (waited >= patience ? ready[0] : null);
      if (clear) return show(clear);
      if (waited < patience) return;
      waited = 0;
      const one = list.filter(free).filter(c => inside(place(c))).sort(turn)[0];
      if (one) seat(one);
    }
  };
}
