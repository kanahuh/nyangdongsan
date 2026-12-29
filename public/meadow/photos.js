// 카드와 아이 찾기에 쓰는 사진. 한 번 읽은 사진은 다시 쓰고, 오래 안 쓴 것부터 놓는다
const own = new Set(['jam','gon','ses','ral']);
export const photoOf = ({def}) => def.portrait || '/meadow/' + (own.has(def.look) ? 'face-' : '') + def.look + '.webp';
export function makePhotos(face, {room=40, makeImage=()=>new Image()}={}) {
  const kept = new Map();
  let turn = 0;
  // 사진 하나를 끝까지 읽는다. 못 읽으면 잊어서 다음에 다시 시도한다
  function read(src) {
    let photo = kept.get(src);
    if (photo) kept.delete(src);
    else {
      const image = makeImage();
      image.src = src;
      photo = {image,done:false};
      photo.task = image.decode().then(()=>{ photo.done = true; },error=>{ if (kept.get(src) === photo) kept.delete(src); throw error; });
      photo.task.catch(()=>{});
    }
    kept.set(src,photo);
    for (const key of kept.keys()) { if (kept.size <= room) break; kept.delete(key); }
    return photo.task;
  }
  function clear() { turn++; face.style.visibility = 'hidden'; }
  // 앞 사진은 바로 감추고, 지금 고른 아이의 사진이 다 읽혔을 때만 보인다. 늦게 온 앞 사진은 버린다
  async function show(cat) {
    clear();
    const mine = turn, src = photoOf(cat);
    try {
      await read(src);
      if (mine !== turn) return;
      face.src = src;
      await face.decode();
      if (mine === turn) face.style.visibility = '';
    } catch { /* 빈 자리와 이름만 둔다 */ }
  }
  // 한 번에 두 장씩만, 자리가 남을 때만 미리 읽는다
  function ahead(list) {
    if ([...kept.values()].some(p=>!p.done)) return;
    for (const src of list.filter(src=>!kept.has(src)).slice(0,Math.min(2,room-kept.size))) read(src).catch(()=>{});
  }
  return {show,read:src=>read(src).catch(()=>{}),ahead,clear,get size() { return kept.size; }};
}
