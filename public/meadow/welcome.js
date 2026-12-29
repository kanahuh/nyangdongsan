const seenKey = 'nyang-welcome-seen-v1';
const calm = matchMedia('(prefers-reduced-motion:reduce)');
// 받침이 있으면 잼잼이, 없으면 곤지. 한글이 아닌 이름은 그대로 부른다
export const called = name => {
  const last = name.charCodeAt(name.length-1)-0xac00;
  return last >= 0 && last < 11172 && last%28 ? name+'이' : name;
};
// 등록 창과 같은 검사
const unfinished = name => /[ㄱ-ㅎㅏ-ㅣᄀ-ᇿ]/u.test(name);
const fits = name => !!name && name.length <= 10 && !unfinished(name) && !/[\p{Cc}\p{Cf}<>]/u.test(name);

// Shown once, when the meadow is ready. greet: 초원에서 아이를 불러 앉히는 쪽(nyangdongsan.html)
export function bindWelcome({skip,greet}) {
  const byId = id => document.getElementById(id);
  const dialog = byId('welcome'), title = byId('greeting'), why = byId('why'), friend = byId('friend'), together = byId('together');
  const go = dialog.querySelector('.go'), visit = dialog.querySelector('.visit');
  const close = () => dialog.close();
  let next = null;
  const read = () => friend.value.trim().normalize('NFC');
  function say(head,body) {
    for (const faces of dialog.querySelectorAll('.faces')) faces.hidden = true;   // 얼굴은 첫 장면에만
    title.textContent = head;
    why.textContent = body;
    why.hidden = !body;
    title.focus({preventScroll:true});
  }
  function meet() {
    const met = greet.meet({calm:calm.matches,
      changed:name => { title.textContent = called(name)+'가 인사하러 왔어요'; },
      done:ask});
    if (!met) return ask();
    say(called(met)+'가 인사하러 왔어요','살살 쓰다듬어 보세요.');
    // 큰 버튼이 있으면 쓰다듬지 않고 넘어가게 되어 작은 글자로 둔다
    go.hidden = true;
    visit.hidden = false;
    visit.textContent = '다음';
    visit.onclick = ask;
  }
  function ask() {
    greet.leave();
    if (!dialog.open || !friend.hidden) return;
    friend.hidden = visit.hidden = false;
    visit.textContent = '먼저 둘러볼게요';
    visit.onclick = close;
    say('함께 지낸 아이의 이름은 무엇인가요?','');
    go.onclick = bring;
    named();
  }
  function named() {
    const name = read(), ok = fits(name);
    go.hidden = together.hidden = !ok;
    if (!ok) return;
    together.textContent = called(name)+'도 여기서 친구들과 지낼 수 있어요.';
    go.textContent = called(name)+' 데려다 주기';
  }
  function warn() {
    const name = read();
    if (!name || fits(name)) return;
    together.hidden = false;
    together.textContent = unfinished(name) ? '이름을 완성된 글자로 적어 주세요.' : '이름을 다시 확인해 주세요.';
  }
  function bring() {
    if (!fits(read())) return warn();
    byId('bring').dataset.name = read();   // 등록 창이 열리며 이름 칸에 옮긴다. 이 화면 밖으로 나가지 않는다
    next = null;
    dialog.close();
    byId('bring').click();
  }
  friend.oninput = named;
  friend.onchange = warn;
  friend.onkeydown = event => {
    if (event.key !== 'Enter' || event.isComposing) return;
    event.preventDefault();
    if (read()) bring();
  };
  dialog.onclose = () => {
    greet.leave();
    document.body.classList.remove('greeting');
    try { localStorage.setItem(seenKey, '1'); } catch { /* It may greet again next time. */ }
    next?.focus({preventScroll:true});
  };
  dialog.querySelector('.dismiss').onclick = close;
  // 초원을 함께 만질 수 있게 연 창이라 Esc도 직접 받는다. 위에 다른 창이 열려 있으면 그 창이 먼저다
  addEventListener('keydown',event => {
    if (event.key === 'Escape' && dialog.open && !event.isComposing && !document.querySelector('dialog[open]:not(#welcome)')) dialog.close();
  });
  let seen = false;
  try { seen = !!localStorage.getItem(seenKey); } catch { /* Greet. */ }
  if (seen || skip || document.querySelector('dialog[open]')) return;
  next = byId('find');
  go.onclick = meet;
  document.body.classList.add('greeting');
  dialog.show();
  title.focus({preventScroll:true});
  if (!calm.matches) greet.near();
}
