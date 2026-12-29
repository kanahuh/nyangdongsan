// Petting (S21·S26). A double tap brings hearts at once and the view stays still.
// A finger then strokes the cat and the cat answers in its own pose. A sleeping cat never wakes. Only strokes count towards the card total.
import {faceOf} from './tags.js';

const totals = new Map(), waiting = new Map(), saving = new Set();
let writeVersion = 0;
const local = location.protocol === 'file:';
const known = /^(resident-[a-z]+|guest-[0-9a-f]{8}-[0-9a-f-]{27})$/;

export async function refreshPets() {
  if (local) return;
  try {
    // A read that overlaps a save could either miss that batch or count it twice.
    // Wait for its result and discard any snapshot taken before a newer write.
    while (saving.size) await Promise.all(saving);
    const version = writeVersion;
    const response = await fetch('/api/pets',{cache:'no-store',signal:AbortSignal.timeout(10000)});
    if (!response.ok) return;
    const {pets} = await response.json();
    if (version !== writeVersion) return;
    for (const {owner,count} of pets) {
      totals.set(owner,Math.max(totals.get(owner) || 0,count + (waiting.get(owner) || 0)));
    }
  } catch { /* Keep what is here. The next card tries again. */ }
}
export const petTotal = cat => totals.get(cat.owner) || 0;
// Strokes are kept together and sent once the hand rests.
function send(owner) {
  const times = Math.min(30,waiting.get(owner) || 0);
  if (!times || local || !known.test(owner)) return;
  waiting.set(owner,waiting.get(owner)-times);
  writeVersion++;
  const request = saveBatch(owner,times);
  saving.add(request);
  request.finally(()=>saving.delete(request));
}
async function saveBatch(owner,times) {
  try {
    const response = await fetch('/api/pets',{
      method:'POST',headers:{'Content-Type':'application/json'},keepalive:true,
      body:JSON.stringify({owner,times}),signal:AbortSignal.timeout(12000)
    });
    if (!response.ok) throw new Error('unavailable');
    // A successful HTTP response may still mean the per-minute limit was reached.
    if (!(await response.json()).created) totals.set(owner,totals.get(owner)-times);
  } catch { waiting.set(owner,(waiting.get(owner) || 0)+times); return; }
  if (waiting.get(owner) > 0) send(owner);
}

const strokeLength = 90, restAfter = 3;
export function bindPetting({canvas,controls,project,sit,setPose,onBegin}) {
  const calm = matchMedia('(prefers-reduced-motion:reduce)');
  let cat = null, finger = null, clock = 0, box = null, idle = 0, resting;

  // Staggered pairs float beside the face. Each stays where it appeared.
  const hearts = [[0,-1,0,0],[.1,1,4,10],[.22,-1,24,22],[.34,1,29,-5],[.46,-1,3,-22]];
  let elapsed = 0;
  const burst = [];
  function flourish(dt) {
    elapsed += dt;
    if (burst.length === hearts.length) return;
    const [x0,y0,x1,y1] = box;
    const face = faceOf(cat,x0,y0,x1-x0,y1-y0);
    const cx = (face[0]+face[2])/2, cy = Math.max(102,(face[1]+face[3])/2);
    const spread = Math.max(72,(face[2]-face[0])/2+32);
    for (const [i,[delay,side,dx,dy]] of hearts.entries()) {
      if (!calm.matches && elapsed < delay) break;
      if (burst[i]) continue;
      const mark = burst[i] = heart(cx,cy), x = cx+side*(spread+dx);
      mark.style.left = Math.min(innerWidth-24,Math.max(24,x))+'px';
      mark.style.top = cy-40-dy+'px';
    }
  }
  // `e` is the touch that began it, already counted as the first stroke.
  function begin(target,e) {
    end();
    cat = target;
    onBegin?.(cat);
    box = null;
    elapsed = 0;
    // Space should stroke the cat once petting has begun.
    canvas.tabIndex = -1;
    canvas.focus({preventScroll:true});
    cat.petTime = 0;
    if (e) { finger = {id:e.pointerId,x:e.clientX,y:e.clientY,way:0}; controls.enabled = false; }
    // The first stroke answers the double tap, so it is clear what a finger does.
    stroke();
  }
  function end() {
    if (!cat) return;
    clearTimeout(resting);
    send(cat.owner);
    for (const mark of burst.splice(0)) mark.remove();
    if (cat.state === 'idle') cat.t = Math.max(cat.t,4);
    cat = finger = null;
    controls.enabled = true;
  }
  function stroke(x,y) {
    const {owner} = cat;
    idle = 0;
    totals.set(owner,petTotal(cat)+1);
    waiting.set(owner,(waiting.get(owner) || 0)+1);
    cat.petted = 2.6;
    if(cat.art?.id==='gon' && cat.petFront==null && !cat.code?.live)cat.petRequested=true;
    if (x == null && box) [x,y] = [(box[0]+box[2])/2,box[1]+(box[3]-box[1])*.35];
    if (x != null) heart(x+Math.random()*36-18,y);
    clearTimeout(resting);
    resting = setTimeout(()=>send(owner),1500);
  }
  function heart(x,y) {
    const mark = Object.assign(document.createElement('span'),{className:'heart',textContent:'♥\uFE0E'});
    mark.setAttribute('aria-hidden','true');
    mark.style.left = x + 'px';
    mark.style.top = y-40 + 'px';
    mark.onanimationend = mark.onanimationcancel = () => mark.remove();
    document.body.append(mark);
    return mark;
  }
  function release() { finger = null; controls.enabled = true; }
  const on = e => box && e.clientX > box[0]-24 && e.clientX < box[2]+24 && e.clientY > box[1]-24 && e.clientY < box[3]+24;
  canvas.addEventListener('pointermove',e => {
    if (!cat || finger?.id !== e.pointerId) return;
    if (on(e)) finger.way += Math.hypot(e.clientX-finger.x,e.clientY-finger.y);
    finger.x = e.clientX; finger.y = e.clientY;
    if (finger.way < strokeLength) return;
    finger.way = 0;
    stroke(e.clientX,e.clientY);
  });
  canvas.addEventListener('pointerup',e => { if (finger?.id === e.pointerId) release(); });
  canvas.addEventListener('pointercancel',release);
  // The camera must not turn under a stroking finger. Decide before OrbitControls sees the touch.
  canvas.addEventListener('pointerdown',e => { if (cat) controls.enabled = !finger && !on(e); },true);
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
    // True when this finger may stroke. A tap without a stroke still opens the card.
    down(e) {
      if (!cat) return false;
      if (finger) return true;
      if (!on(e)) { end(); return false; }
      finger = {id:e.pointerId,x:e.clientX,y:e.clientY,way:0};
      return true;
    },
    // Before the cat moves. Eating, playing and jumping are finished first.
    settle(c,dt) {
      const held = c === cat;
      c.petted = Math.max(0,(c.petted || 0)-dt);
      let lid = 0;
      if(c.art.id==='gon'){
        const front=c.state==='idle' && c.pose==='sit' && c.frame===71 && !c.transition?.length && !c.goal && !c.want && !(c.groomT>0);
        if(!front)c.petFront=null;
        if(!c.petted)c.petRequested=false;
        if(front && c.petRequested && c.art.petImage){
          c.petRequested=false;
          c.petFront=0;
        }else if(c.petFront!=null){
          c.petFront+=dt;
          if(c.petFront>=4.12)c.petFront=null;
        }
        if(c.petFront!=null)c.t=Math.max(c.t,4.12-c.petFront+.2);
      }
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
          if (c.pose === 'sit' && c.petTime > 5 && c.petFront==null && !c.petKeep) { setPose(c,'loaf'); c.petTime = 0; }
          else if (c.pose === 'loaf' && c.petTime > 7) { setPose(c,'curl'); c.petTime = 0; }
        }
      }
      const eased = (c.petLid || 0)+(lid-(c.petLid || 0))*Math.min(1,dt*7);
      c.petLid = eased < .01 ? 0 : eased;
    },
    // Follow the cat on screen. Petting ends by itself once the hand rests.
    look(dt) {
      if (!cat) return;
      box = project(cat);
      flourish(dt);
      if (!finger && (idle += dt) > restAfter) end();
    }
  };
}
