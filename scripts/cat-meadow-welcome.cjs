// 처음 온 분께 보이는 인사(12-28 밤 가나 님 승인): 어서 오세요 → 아이가 인사하러 옴(쓰다듬기) → 함께 지낸 아이의 이름
// 창은 화면 아래에 작게 두고 초원을 덮지 않는다. 이름은 등록 창에만 채우고 서버나 집계로 보내지 않는다
// cat-meadow.cjs의 patch에서 맨 바깥에 얹는다: patch(file,text)
const HTML=`<dialog id="welcome" aria-labelledby="greeting" aria-describedby="why">
  <div class="top"><span class="faces" aria-hidden="true"><i></i><i></i></span><h2 id="greeting" tabindex="-1">어서 오세요.<br>여기는 냥동산이에요</h2><span class="faces" aria-hidden="true"><i></i><i></i></span></div>
  <p id="why">고양이별로 떠난 아이들이 아프지 않고,<br>뛰놀고 낮잠도 자며 지내요.</p>
  <input id="friend" maxlength="10" placeholder="예: 나비" autocomplete="off" enterkeyhint="done" aria-labelledby="greeting" aria-describedby="together" hidden>
  <p id="together" role="status" hidden></p>
  <button class="go">아이들 만나 보기</button>
  <button class="visit" hidden>먼저 둘러볼게요</button>
  <button class="dismiss" aria-label="닫기">×</button>
</dialog>`;
// 제목 양옆의 웃는 얼굴(12-29 가나 님): 왼쪽 랄·쎄쎄, 오른쪽 곤지·잼잼. 확정된 기지개 화면의 다 뻗은 순간에서 머리만 잘랐다
// 시험용 초원은 새 그림 파일을 내보내지 못해 글로 넣는다. 운영에 옮길 때는 /meadow/welcome-faces.webp 주소로 바꾼다
const FACES='data:image/webp;base64,'+require('fs').readFileSync(require('path').join(__dirname,'../public/meadow/welcome-faces.webp')).toString('base64');
const CSS=`dialog#welcome{position:fixed;inset:auto 0 max(16px,calc(env(safe-area-inset-bottom) + 10px));z-index:9;margin:0 auto;width:min(380px,calc(100vw - 32px));max-height:min(46dvh,320px);padding:18px 18px 14px}
#welcome [hidden]{display:none}
#welcome h2{margin:0 38px;font-size:clamp(20px,5.6vw,23px)}
#welcome .top:has(.faces:not([hidden])){display:flex;align-items:center;justify-content:center;gap:clamp(5px,2vw,9px);margin-top:36px}
#welcome .top:has(.faces:not([hidden])) h2{margin:0;font-size:clamp(17px,5.1vw,23px);white-space:nowrap}
#welcome .faces{display:flex;flex:none}
#welcome .faces i{position:relative;box-sizing:border-box;width:clamp(35px,11.6vw,50px);aspect-ratio:1;border:2px solid var(--paper);border-radius:50%;background:url(${FACES}) 0 0/400% 100%}
#welcome .faces i+i{margin-left:-6px;background-position-x:33.333%}
#welcome .faces:first-child i:first-child{z-index:1}
#welcome h2+.faces i{background-position-x:66.667%}
#welcome h2+.faces i+i{background-position-x:100%}
#welcome p{text-wrap:balance;margin:7px 0 12px;font-size:15.5px;line-height:1.5}
#welcome .go{width:100%;min-height:48px;padding:0 12px;border-radius:32px;background:var(--sun);font-size:17px;font-weight:700}
#welcome .visit{width:auto;min-height:44px;margin-top:3px;padding:0 12px;border-radius:0;background:none;color:#5e492e;font-size:15px;font-weight:700;text-decoration:underline;text-underline-offset:4px}
#welcome #friend{display:block;box-sizing:border-box;width:100%;min-height:48px;margin:12px 0 0;padding:0 14px;border:1.5px solid #cbbf9f;border-radius:14px;background:#fff;color:var(--ink);font:inherit;font-size:16px}
#welcome #friend:focus-visible{outline:3px solid #266a96;outline-offset:2px}
#welcome #friend[hidden]{display:none}
#welcome #together{margin:9px 0 10px}
body.greeting #dock{visibility:hidden}`;
const MODULE=`const seenKey = 'nyang-welcome-seen-v1';
const calm = matchMedia('(prefers-reduced-motion:reduce)');
// 받침이 있으면 잼잼이, 없으면 곤지. 한글이 아닌 이름은 그대로 부른다
export const called = name => {
  const last = name.charCodeAt(name.length-1)-0xac00;
  return last >= 0 && last < 11172 && last%28 ? name+'이' : name;
};
// 등록 창과 같은 검사
const unfinished = name => /[ㄱ-ㅎㅏ-ㅣᄀ-ᇿ]/u.test(name);
const fits = name => !!name && name.length <= 10 && !unfinished(name) && !/[\\p{Cc}\\p{Cf}<>]/u.test(name);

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
  // 시험용 초원에서만: 주소 끝에 #첫인사를 붙이면 처음 온 것처럼 다시 보인다
  const again = /^(localhost|127[.]0[.]0[.]1)$/.test(location.hostname) && /^#(첫인사|%EC%B2%AB%EC%9D%B8%EC%82%AC)$/i.test(location.hash);
  if (!again && (seen || skip) || document.querySelector('dialog[open]')) return;
  next = byId('find');
  go.onclick = meet;
  document.body.classList.add('greeting');
  dialog.show();
  title.focus({preventScroll:true});
  if (!calm.matches) greet.near();
}
`;
// 초원 쪽: 잼잼을 앞자리 가까이 불러 두었다가, 두 번째 장면에서 앞으로 걸어와 앉힌다
const GREET=`/* 첫 인사(12-28 가나 님): 잼잼이 앞으로 걸어와 앉는다. 4초 안에 못 오면 가까이 앉은 아이가 대신한다 */
const greet=(()=>{
  let c=null,spot=null,until=0,told=null,met=false,petted=false,again=0,since=0,quiet=0;
  const at=new THREE.Vector3(),px=(x,y,z)=>{at.set(x,y,z).project(camera);return [(at.x+1)/2*innerWidth,(1-at.y)/2*innerHeight]};
  const free=o=>o.mesh.visible&&(o.state==='idle'||o.state==='walk')&&o.onCush==null&&!o.transition?.length&&!o.act&&!o.goal&&!o.want&&!o.hop;
  /* 창에 가리지 않고 몸이 다 보이는 자리 */
  const shown=(x,z)=>{const top=document.getElementById('welcome').getBoundingClientRect().top,foot=px(x,0,z),head=px(x,1.95,z),half=Math.abs(px(x+.82,0,z)[0]-foot[0]);
    return foot[1]<top-14&&head[1]>100&&foot[0]-half>8&&foot[0]+half<innerWidth-8};
  const alone=(o,x,z,r=1.5)=>cats.every(k=>k===o||Math.hypot((k.state==='walk'?k.tx:k.x)-x,(k.state==='walk'?k.tz:k.z)-z)>r);
  function place(o){   /* 화면 앞쪽 가운데부터 빈자리를 찾는다 */
    const blocks=obstacles(o,GIFTS,CUSH),mid=controls.target.x;
    for(let z=6;z>-4;z-=.3)for(const side of [0,.6,-.6,1.2,-1.2,1.8,-1.8]){const x=mid+side;
      if(shown(x,z)&&inView(x,z)&&clearSegment(blocks,x,z,x,z)&&alone(o,x,z)&&hidden(x,z)<.05)return [x,z]}
    return null;
  }
  function send(o,to){again=performance.now()+700;if(o.cush!=null)releaseBed(o);o.yawn=null;o.groomT=0;o.nap=0;walkTo(o,...to)}
  function sit(o){if(o.cush!=null)releaseBed(o);o.yawn=null;o.via=null;o.groomT=0;o.state='idle';setPose(o,'sit');o.t=8}
  const steps=(o,to)=>{const p=route(o.x,o.z,...to,o),way=[[o.x,o.z],...p.via?[p.via]:[],...p.turns??[],to];
    return p.cost>=6?Infinity:way.slice(1).reduce((n,q,i)=>n+Math.hypot(q[0]-way[i][0],q[1]-way[i][1]),0)/(o.art.rig?.speed??(o.code?.ready?gonPace:1.12))+.8};
  /* 지금 가장 앞에 보이는 아이. 네 아이가 먼저다 */
  function close(skip){
    const four=o=>o.owner.startsWith('resident-');
    return cats.filter(o=>o!==skip&&free(o)&&o.pose!=='curl'&&shown(o.x,o.z)&&(p=>p&&catAt(p.x,p.y)===o)(hintSpot(o)))
      .sort((a,b)=>four(b)-four(a)||b.z-a.z)[0]??null;
  }
  function settle(o){c=o;spot=null;sit(o);tapHint.greet(o)}
  return {
    /* 첫 장면을 읽는 동안: 앞자리에서 두 걸음쯤 뒤에 앉아 기다린다. 그래야 다음 장면에서 걸어오는 모습이 보인다 */
    near(){const jam=cats[0],go=()=>{
      if(met||c)return;if(!free(jam))return void setTimeout(go,300);
      const to=place(jam);if(!to)return void setTimeout(go,800);
      c=jam;const far=Math.hypot(jam.x-to[0],jam.z-to[1]);if(far>=1.2&&steps(jam,to)<=2.6&&shown(jam.x,jam.z))return sit(jam);
      spot=[[0,-1.7],[.8,-1.5],[-.8,-1.5]].map(([dx,dz])=>[to[0]+dx,to[1]+dz]).find(p=>inView(...p)&&alone(jam,...p,1.2)&&clearSegment(obstacles(jam,GIFTS,CUSH),...p,...p))??to;send(jam,spot)};go()},
    /* 인사할 아이의 이름을 돌려준다. 올 아이가 없으면 null */
    meet({calm,changed,done}){
      const jam=cats[0];met=true;told=done;petted=false;
      if(!calm&&free(jam)){const to=place(jam);if(to&&steps(jam,to)<=4){c=jam;spot=to;until=performance.now()+4000;send(jam,to);this.changed=changed;return jam.def.name}}
      const o=close();if(!o){c=spot=null;return null}
      settle(o);return o.def.name;
    },
    leave(){if(c?.state==='idle')c.t=Math.max(c.t,2);c=spot=told=null;met=true;tapHint.greet(null)},
    petted(o){if(met&&o===c&&told){if(!petted)since=performance.now();petted=true;quiet=0;if(spot){spot=null;tapHint.greet(o)}}},
    /* 인사하는 아이는 한 번만 닿아도 쓰다듬는다. 카드는 열지 않는다 */
    touch(e){if(!told||!c||e.button===2||catAt(e.clientX,e.clientY)!==c)return false;if(!petting.down(e))petting.begin(c,e);return true},
    look(){
      if(!c)return;
      if(spot){
        if(c.state==='walk'&&Math.hypot(c.x-spot[0],c.z-spot[1])<.2||c.state==='idle'&&Math.hypot(c.x-spot[0],c.z-spot[1])<.6){if(met)settle(c);else{spot=null;sit(c)}}
        else if(met&&performance.now()>until){   /* 늦으면 가까이 있는 아이로 바꾼다. 없으면 그 자리에 앉힌다 */
          const near=close(),o=!near||shown(c.x,c.z)&&c.z>near.z-2?c:near;if(o!==c)this.changed?.(o.def.name);settle(o)}
        else if(performance.now()>again&&free(c)&&(c.state==='idle'||Math.hypot(c.tx-spot[0],c.tz-spot[1])>1.2||c.cush!=null))send(c,spot);   /* 걷는 그림을 기다리다 다른 곳으로 가면 다시 부른다 */
        return;
      }
      if(c.state==='idle'){c.t=Math.max(c.t,2.5);if((c.pose==='curl'||c.pose==='loaf')&&!petted&&!(c.petted>0))setPose(c,'sit')}
      if(!petted)return;
      /* 눈을 감았다 뜨는 한 번(3.4초)은 언제 눌러도 다 보이게 하고, 하트까지 사라진 뒤 잠깐 쉬고 이름을 묻는다 */
      const now=performance.now();
      if(now-since<3500)c.petted=Math.max(c.petted||0,.1);
      if(c.petted>0||c.petFront!=null||document.querySelector('.heart'))quiet=0;
      else if(!quiet)quiet=now;
      else if(now-quiet>500){const next=told;petted=false;next?.()}
    }
  };
})();
`;
const edits={
'nyangdongsan.html':[
 ["const park=bindPark({",GREET+"const park=bindPark({"],
 ["onBegin:c=>tapHint.petted(c),","onBegin:c=>{tapHint.petted(c);greet.petted(c)},"],
 ["  if(window.__ok)tapHint.look(","  if(window.__ok)greet.look();\n  if(window.__ok)tapHint.look("],
 ["cv.addEventListener('pointerdown',e=>{\n  if(tap){","cv.addEventListener('pointerdown',e=>{\n  if(greet.touch(e)){forgetTap();downAt=null;return}\n  if(tap){"],
 ["bindWelcome({skip:saved.length>0||!!asked});","bindWelcome({skip:saved.length>0||!!asked,greet});"],
 ['<link rel="stylesheet" href="/meadow/arrival.css">','<link rel="stylesheet" href="/meadow/arrival.css">\n<style>'+CSS+'</style>']],
'meadow/arrival.js':[
 ["    const profile = {name:'', age:'', date:'',...draft?.profile};","    const profile = {name:document.getElementById('bring').dataset.name||'', age:'', date:'',...draft?.profile};   // 첫 인사에서 적은 이름\n    delete document.getElementById('bring').dataset.name;"]],
// 인사하는 동안에는 그 아이에게만 톡톡 안내를 띄운다
'meadow/tap-hint.js':[
 // '톡톡'이 무슨 뜻인지 모를 수 있다(12-28 밤 가나 님). 휴대폰과 PC에서 모두 통하는 말로 쓴다
 ["<span>톡톡 해보세요</span>","<span>두 번 눌러 보세요</span>"],
 ["  const seen = new Map();","  const seen = new Map();\n  let only = null;"],
 ["  const wanted = () => {","  const wanted = () => {\n    if (only) return [only];"],
 ["(done && !mine || shown >= most)","!only && (done && !mine || shown >= most)"],
 ["document.querySelector('dialog[open]')","document.querySelector(only ? 'dialog[open]:not(#welcome)' : 'dialog[open]')"],
 ["    look(busy) {","    greet(c) { if (only === c) return; only = c; hide(c ? .3 : .8); },\n    look(busy) {"]]};
exports.patch=(file,text)=>{
  const one=(a,b)=>{const n=text.split(a).length-1;if(n!==1)throw Error(file+' '+n+'곳(한 곳이어야 함): '+a.slice(0,80));text=text.replace(a,()=>b)};
  if(file==='meadow/welcome.js')return MODULE;
  for(const [a,b] of edits[file]??[])one(a,b);
  if(file==='nyangdongsan.html'){const a=text.indexOf('<dialog id="welcome"'),b=text.indexOf('</dialog>',a);if(a<0||b<0)throw Error('첫 인사 창을 찾지 못함');text=text.slice(0,a)+HTML+text.slice(b+9)}
  return text;
};
