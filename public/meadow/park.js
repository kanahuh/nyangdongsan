import {petCat,pettedToday,refreshPets} from './petting.js';

export function bindPark({cats,gifts,placeGift,count,today}) {
  const byId = id => document.getElementById(id);
  const panel = byId('card'), face = byId('face'), title = byId('cn'), date = byId('cd');
  const choices = byId('choices'), list = byId('gifts'), give = byId('giftBtn'), record = byId('today');
  const seek = byId('seek'), seekName = byId('seekName'), seekNone = byId('seekNone');
  let active = null, purring;
  const pet = Object.assign(document.createElement('button'),{id:'petBtn',textContent:'쓰다듬기'});
  const purr = Object.assign(document.createElement('p'),{id:'petPurr'});
  purr.setAttribute('role','status');
  give.before(pet);
  face.after(purr);
  function item(label,src,choose,portrait) {
    const button = document.createElement('button'), image = new Image();
    image.alt = '';
    image.src = portrait || '/meadow/' + src + '.webp';
    button.append(image,document.createTextNode(label));
    button.onclick = choose;
    return button;
  }
  function open() {
    if (!panel.open) panel.showModal();
    panel.scrollTop = 0;
    byId('closeBtn').focus({preventScroll:true});
  }
  function showCat(cat) {
    active = cat;
    count('card_open');
    const {name,look,age} = cat.def;
    choices.hidden = seek.hidden = true;
    face.hidden = false;
    face.src = cat.def.portrait || '/meadow/' + look + '.webp';
    title.textContent = name + (age == null ? '' : age===0 ? ' · 아기' : ' · ' + age + '살');
    date.textContent = cat.def.date;
    clearTimeout(purring);
    purr.textContent = '';
    pet.hidden = false;
    showToday();
    refreshPets().then(()=>{ if (active === cat && !purr.textContent) showToday(); });
    for(const button of list.querySelectorAll('button')){
      button.hidden=!!cat.art.still && !cat.art.motion?.accepts(button.dataset.kind);
    }
    list.querySelector('p').hidden=!!cat.art.still;
    give.hidden = !list.querySelector('button:not([hidden])');
    list.hidden = true;
    open();
  }
  function showToday() {
    const lines = [...pettedToday(active),...today(active)];
    record.replaceChildren(...lines.map(line=>Object.assign(document.createElement('li'),{textContent:line})));
    record.hidden = !lines.length;
  }
  pet.onclick = () => {
    const cat = active;
    const heart = Object.assign(document.createElement('span'),{className:'heart',textContent:'♥\uFE0E'});
    heart.setAttribute('aria-hidden','true');
    heart.style.setProperty('--x',Math.round(Math.random()*76-38)+'px');
    heart.onanimationend = () => heart.remove();
    panel.append(heart);
    purr.textContent = '골골골골';
    clearTimeout(purring);
    // A new line moves the buttons, so it waits until the petting stops.
    purring = setTimeout(()=>{ purr.textContent = ''; if (active === cat) showToday(); },2600);
    petCat(cat).then(()=>{ if (active === cat && !purr.textContent) showToday(); });
  };
  function chooseCat() {
    active = null;
    title.textContent = '아이 찾기';
    date.textContent = '';
    choices.hidden = seek.hidden = false;
    face.hidden = list.hidden = give.hidden = record.hidden = pet.hidden = true;
    purr.textContent = '';
    seekName.value = '';
    listCats();
    open();
  }
  // Spaces and the way a phone composes Hangul must not matter.
  const plain = text => text.normalize('NFC').replace(/\s/g,'').toLowerCase();
  const matching = () => cats.filter(c=>plain(c.def.name).includes(plain(seekName.value)));
  function listCats() {
    const found = matching();
    choices.replaceChildren(...found.map(c=>item(c.def.name, c.def.look, ()=>showCat(c), c.def.portrait)));
    seekNone.textContent = found.length ? '' : '그 이름의 아이는 아직 없어요. 이름을 다시 확인해 주세요.';
  }
  seekName.oninput = listCats;
  seekName.onkeydown = e => {
    if (e.key !== 'Enter' || e.isComposing) return;
    e.preventDefault();
    const found = matching();
    if (found.length === 1) showCat(found[0]);
  };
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
  byId('find').onclick=chooseCat;
  byId('closeBtn').onclick=()=>panel.close();
  give.onclick=()=>{
    give.hidden=pet.hidden=true;
    list.hidden=false;
    list.querySelector('button:not([hidden])')?.focus();
  };
  panel.onclose=()=>{active=null;};
  panel.onclick=e=>{
    const b=panel.getBoundingClientRect();
    if(e.target===panel&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))panel.close();
  };
  return {showCat,refresh(){ if(panel.open && !seek.hidden)listCats(); }};
}
