import {petTotal,refreshPets} from './petting.js';
import {photoOf,makePhotos} from './photos.js';
import {bindContact} from './contact.js';

export function bindPark({shown=()=>[],cats,gifts,placeGift,count,comeClose}) {
  const byId = id => document.getElementById(id);
  const panel = byId('card'), face = byId('face'), title = byId('cn'), date = byId('cd');
  const choices = byId('choices'), list = byId('gifts'), give = byId('giftBtn');
  const seek = byId('seek'), seekName = byId('seekName'), seekNone = byId('seekNone');
  let active = null;
  const photos = makePhotos(face);
  const hearts = Object.assign(document.createElement('p'),{id:'petTotal'});
  date.after(hearts);
  const tip = Object.assign(document.createElement('p'),{id:'petTip',textContent:'두 번 누르면 쓰다듬어요'});
  hearts.after(tip);
  function item(label,src,choose,portrait) {
    const button = document.createElement('button'), image = new Image();
    image.alt = '';
    image.onerror = () => { image.style.visibility = 'hidden'; };   // 못 받은 사진은 빈 자리로 둔다
    image.src = portrait || '/meadow/' + src + '.webp';
    button.append(image,document.createTextNode(label));
    button.onclick = choose;
    return button;
  }
  function open() {
    if (!panel.open) panel.showModal();
    panel.scrollTop = choices.scrollTop = 0;
    byId('closeBtn').focus({preventScroll:true});
  }
  function showCat(cat) {
    active = cat;
    count('card_open');
    const {name,age} = cat.def;
    choices.hidden = seek.hidden = true;
    face.hidden = false;
    photos.show(cat);
    title.textContent = name + (age == null ? '' : age===0 ? ' · 아기' : ' · ' + age + '살');
    date.textContent = cat.def.date;
    tip.hidden = false;
    showHearts();
    refreshPets().then(()=>{ if (active === cat) showHearts(); });
    for(const button of list.querySelectorAll('button')){
      button.hidden=button.dataset.kind==='peanut' ? !(cat.code?.ready&&cat.code.nuts) : !!cat.art.still && !cat.art.motion?.accepts(button.dataset.kind);
    }
    list.querySelector('p').hidden=!!cat.art.still;
    give.hidden = !list.querySelector('button:not([hidden])');
    list.hidden = true;
    open();
  }
  function showHearts() {
    const total = petTotal(active);
    hearts.hidden = !total;
    hearts.textContent = '♥\uFE0E ' + total.toLocaleString('ko-KR');
    hearts.setAttribute('aria-label','쓰다듬은 하트 ' + total + '개');
  }
  /* 찾기에서 고르면 목록을 닫고 그 아이에게 다가간 뒤 카드를 연다 */
  function find(cat) { panel.close(); comeClose(cat,()=>showCat(cat)); }
  function chooseCat() {
    active = null;
    photos.clear();
    title.textContent = '아이 찾기';
    date.textContent = '';
    choices.hidden = seek.hidden = false;
    face.hidden = list.hidden = give.hidden = hearts.hidden = tip.hidden = true;
    seekName.value = '';
    listCats();
    open();
  }
  // Spaces and the way a phone composes Hangul must not matter.
  const plain = text => text.normalize('NFC').replace(/\s/g,'').toLowerCase();
  const matching = () => cats.filter(c=>plain(c.def.name).includes(plain(seekName.value)));
  function listCats() {
    const found = matching();
    choices.replaceChildren(...found.map(c=>item(c.def.name, c.def.look, ()=>find(c), photoOf(c))));
    choices.querySelectorAll('img').forEach((image,i) => { image.loading = 'lazy'; image.addEventListener('load',()=>photos.read(photoOf(found[i])),{once:true}); });
    seekNone.textContent = found.length ? '' : '그 이름의 아이는 아직 없어요. 이름을 다시 확인해 주세요.';
  }
  seekName.oninput = () => { listCats(); choices.scrollTop = 0; };
  seekName.onkeydown = e => {
    if (e.key !== 'Enter' || e.isComposing) return;
    e.preventDefault();
    const found = matching();
    if (found.length === 1) find(found[0]);
  };
  // 땅콩은 새로 그린 놀이가 있는 곤지만 받는다. 다른 아이도 그림이 들어오면 연다.
  for(const [kind,[label,,src]] of Object.entries(gifts)) {
    const button=item(label,'gifts/' + src,()=>{
      if (!active) return;
      if(placeGift(kind,active)===false)return;
      panel.close();
    });
    button.dataset.kind=kind;
    list.append(button);
  }
  list.append(Object.assign(document.createElement('p'),{textContent:'선물은 7일 동안 곁에 놓여 있어요. 츄르는 먹으면 사라져요.'}));
  bindContact();
  byId('find').onclick=chooseCat;
  byId('closeBtn').onclick=()=>panel.close();
  give.onclick=()=>{
    give.hidden=true;
    list.hidden=false;
    list.querySelector('button:not([hidden])')?.focus();
  };
  panel.onclose=()=>{active=null;photos.clear();};
  panel.onclick=e=>{
    const b=panel.getBoundingClientRect();
    if(e.target===panel&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))panel.close();
  };
  // 네 아이와 지금 화면에 보이는 아이의 사진부터 조금씩 미리 읽는다. 모든 아이의 것을 받지는 않는다
  function readAhead(){
    for(const cat of cats.filter(c=>c.owner?.startsWith('resident-')))photos.read(photoOf(cat));
    setInterval(()=>{ if(!document.hidden)photos.ahead(shown().map(photoOf)); },1500);
  }
  return {showCat,readAhead,refresh(){ if(panel.open && !seek.hidden)listCats(); }};
}
