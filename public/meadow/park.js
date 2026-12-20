export function bindPark({cats,gifts,placeGift,count}) {
  const byId = id => document.getElementById(id);
  const panel = byId('card'), face = byId('face'), title = byId('cn'), date = byId('cd');
  const choices = byId('choices'), list = byId('gifts'), give = byId('giftBtn');
  let active = null;
  function item(label,src,choose) {
    const button = document.createElement('button'), image = new Image();
    image.alt = '';
    image.src = '/meadow/' + src + '.webp';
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
    choices.hidden = true;
    face.hidden = false;
    face.src = '/meadow/' + look + '.webp';
    title.textContent = name + (age == null ? '' : age===0 ? ' · 아기' : ' · ' + age + '살');
    date.textContent = cat.def.date;
    give.hidden = false;
    list.hidden = true;
    open();
  }
  function chooseCat() {
    active = null;
    title.textContent = '아이 찾기';
    date.textContent = '';
    choices.hidden = false;
    face.hidden = list.hidden = give.hidden = true;
    choices.replaceChildren(...cats.map(c=>item(c.def.name, c.def.look, ()=>showCat(c))));
    open();
  }
  for(const [kind,[label,,src]] of Object.entries(gifts)) {
    list.append(item(label,'gifts/' + src,()=>{
      if (!active) return;
      placeGift(kind,active);
      count('gift_place',{gift:kind});
      panel.close();
    }));
  }
  byId('find').onclick=chooseCat;
  byId('closeBtn').onclick=()=>panel.close();
  give.onclick=()=>{
    give.hidden=true;
    list.hidden=false;
    list.firstElementChild.focus();
  };
  panel.onclose=()=>{active=null;};
  panel.onclick=e=>{
    const b=panel.getBoundingClientRect();
    if(e.target===panel&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))panel.close();
  };
  return showCat;
}
