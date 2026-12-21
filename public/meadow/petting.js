// Petting (S21·S26). The meadow leans in, a finger strokes the cat and the cat
// answers in its own pose. A sleeping cat never wakes. One heart is one stroke.
const saved = new Map(), totals = new Map(), waiting = new Map();
const local = location.protocol === 'file:';
const known = /^(resident-[a-z]+|guest-[0-9a-f]{8}-[0-9a-f-]{27})$/;

export async function refreshPets() {
  if (local) return;
  try {
    const response = await fetch('/api/pets',{cache:'no-store',signal:AbortSignal.timeout(10000)});
    if (!response.ok) return;
    const now = Date.now();
    for (const {owner,age,count} of (await response.json()).pets) {
      saved.set(owner,Math.max(saved.get(owner) || 0,now-age*1000));
      totals.set(owner,count + (waiting.get(owner) || 0));
    }
  } catch { /* Keep what is here. The next card tries again. */ }
}
export const petTotal = cat => totals.get(cat.owner) || 0;
export function pettedToday(cat,now=Date.now()) {
  const {name} = cat.def, code = name.charCodeAt(name.length-1) - 0xac00;
  const closed = code >= 0 && code < 11172 && code % 28;
  return saved.get(cat.owner) >= new Date(now).setHours(0,0,0,0)
    ? [`쓰다듬어 주니 ${name}${closed ? '이' : '가'} 골골했어요`] : [];
}
// Strokes are kept together and sent once the hand rests.
async function send(owner) {
  const times = Math.min(30,waiting.get(owner) || 0);
  if (!times || local || !known.test(owner)) return;
  waiting.set(owner,waiting.get(owner)-times);
  try {
    const response = await fetch('/api/pets',{
      method:'POST',headers:{'Content-Type':'application/json'},keepalive:true,
      body:JSON.stringify({owner,times}),signal:AbortSignal.timeout(12000)
    });
    if (!response.ok) throw new Error('unavailable');
  } catch { waiting.set(owner,(waiting.get(owner) || 0)+times); return; }
  if (waiting.get(owner) > 0) send(owner);
}

const strokeLength = 90, closeness = 1.65;
export function bindPetting({canvas,camera,controls,project,sit,setPose}) {
  const calm = matchMedia('(prefers-reduced-motion:reduce)');
  let cat = null, zoom = 1, at = null, finger = null, clock = 0, box = null, resting;

  function begin(target) {
    end();
    cat = target;
    cat.petTime = 0;
    controls.enabled = false;
    // The first stroke answers the button, so it is clear what a finger does.
    stroke();
  }
  function end() {
    if (!cat) return;
    clearTimeout(resting);
    send(cat.owner);
    if (cat.state === 'idle') cat.t = Math.max(cat.t,4);
    cat = finger = null;
    controls.enabled = true;
  }
  function stroke(x,y) {
    const {owner} = cat;
    totals.set(owner,petTotal(cat)+1);
    waiting.set(owner,(waiting.get(owner) || 0)+1);
    saved.set(owner,Date.now());
    cat.petted = 2.6;
    if (x == null && box) [x,y] = [(box[0]+box[2])/2,box[1]+(box[3]-box[1])*.35];
    if (x != null) heart(x,y);
    clearTimeout(resting);
    resting = setTimeout(()=>send(owner),1500);
  }
  function heart(x,y) {
    const mark = Object.assign(document.createElement('span'),{className:'heart',textContent:'♥\uFE0E'});
    mark.setAttribute('aria-hidden','true');
    mark.style.left = x + Math.random()*36-18 + 'px';
    mark.style.top = y-26 + 'px';
    mark.onanimationend = () => mark.remove();
    document.body.append(mark);
  }
  const on = e => box && e.clientX > box[0]-24 && e.clientX < box[2]+24 && e.clientY > box[1]-24 && e.clientY < box[3]+24;
  canvas.addEventListener('pointermove',e => {
    if (!cat || finger?.id !== e.pointerId) return;
    if (on(e)) finger.way += Math.hypot(e.clientX-finger.x,e.clientY-finger.y);
    finger.x = e.clientX; finger.y = e.clientY;
    if (finger.way < strokeLength) return;
    finger.way = 0; finger.done = true;
    stroke(e.clientX,e.clientY);
  });
  canvas.addEventListener('pointerup',e => {
    if (cat && finger?.id === e.pointerId && !finger.done) stroke(e.clientX,e.clientY);
    finger = null;
  });
  canvas.addEventListener('pointercancel',()=>{ finger = null; });
  document.addEventListener('pointerdown',e => { if (cat && e.target !== canvas) end(); },true);
  addEventListener('keydown',e => {
    if (!cat) return;
    if (e.key === 'Escape') end();
    else if (e.key === ' ' || e.key === 'Enter') {
      if (e.target !== document.body && e.target !== canvas) return;
      e.preventDefault(); stroke();
    }
  });
  addEventListener('pagehide',()=>{ for (const owner of waiting.keys()) send(owner); });

  return {
    begin,
    // True when petting takes this touch, so it does not open a card.
    down(e) {
      if (!cat) return false;
      if (finger) return true;
      if (on(e)) finger = {id:e.pointerId,x:e.clientX,y:e.clientY,way:0,done:false};
      else end();
      return true;
    },
    // Before the cat moves. Eating, playing and jumping are finished first.
    settle(c,dt) {
      const held = c === cat;
      c.petted = Math.max(0,(c.petted || 0)-dt);
      let lid = 0;
      if (held && c.state === 'walk' && !c.goal && !c.want) sit(c);
      if (held && c.state === 'idle') c.t = Math.max(c.t,2.5);
      if (c.petted && c.state === 'idle' && !c.transition?.length) {
        if (c.art.still || c.pose === 'loaf') lid = 1;
        else if (c.pose === 'sit' && !(c.groomT > 0)) {
          // A slow blink: close, rest, open.
          clock += dt;
          lid = Math.min(1,Math.max(0,1.35-Math.abs(clock%3.4-1.7)*1.5));
        }
        if (held && !c.art.still && !(c.groomT > 0)) {
          c.petTime = (c.petTime || 0)+dt;
          if (c.pose === 'sit' && c.petTime > 5) { setPose(c,'loaf'); c.petTime = 0; }
          else if (c.pose === 'loaf' && c.petTime > 7) { setPose(c,'curl'); c.petTime = 0; }
        }
      }
      const eased = (c.petLid || 0)+(lid-(c.petLid || 0))*Math.min(1,dt*7);
      c.petLid = eased < .01 ? 0 : eased;
    },
    // Lean in by drawing a smaller window of the same view. The camera itself,
    // which the cats use to keep out of each other's way, does not move.
    look(dt) {
      const width = innerWidth, height = innerHeight;
      const goal = cat ? closeness : 1;
      zoom += (goal-zoom)*(calm.matches ? 1 : 1-Math.exp(-dt*5));
      if (Math.abs(goal-zoom) < .002) zoom = goal;
      if (cat) {
        const [x0,y0,x1,y1] = project(cat), to = [(x0+x1)/2/width,(y0+y1)/2/height];
        at = at && zoom > 1.01 ? at.map((v,i)=>v+(to[i]-v)*Math.min(1,dt*6)) : to;
      }
      if (zoom === 1) { box = null; at = cat ? at : null; return false; }
      const w = width/zoom, h = height/zoom;
      const left = Math.min(width-w,Math.max(0,at[0]*width-w/2)), top = Math.min(height-h,Math.max(0,at[1]*height-h/2));
      camera.setViewOffset(width,height,left,top,w,h);
      box = cat && project(cat);
      return true;
    }
  };
}
