import * as THREE from 'three';

// Gonji #22, 2026-12-23. Each side has its own coat, tail, eyes and feet.
// The gift mesh remains in place. Only the cat and contact shadows are here.
const W=1332, H=1104;
const left={file:'l',view:104,head:443,arms:[66,744,600,300],eyes:[276,384,324,168]};
const right={file:'r',view:108,head:446,arms:[660,720,600,324],eyes:[756,384,324,168]};
export const gonScratchDuration=3.049;

// The clock starts after the standing transition. Use elapsed time so a missed
// draw never shifts a blink, or leaves the forepaws out during the pause.
const starts=[
  0,270,304,338,372,406, // rest, reach
  440,472,504,536,568,600,632,664,696,728,760,792,824,856, // two long strokes
  888,920,952,984,1016,1048,1080,1112,1144,1176,1208,1240,1272,1304,
  1336,1365,1394,1423,1452,1481,1510,1539,1568,1597,1626,1655,1684,1713,1742,1771,
  1800,1829,1858,1887,1916,1945,1974,2003,2032,2061,2090,2119,2148,2177,2206,2235,
  2264,2298,2332,2366,2400,2434, // paws together
  2532,2552,2572,2592,2612,2632,2740,2767,2794,2821,2848,2875 // close and reopen
];
export function gonScratchFrame(t) {
  const ms=t*1000+1e-6;
  return Math.max(0,starts.findLastIndex(start=>start<=ms));
}

async function image(file) {
  const img=new Image();
  img.src='/meadow/gon-scratch-'+file+'.webp';
  await img.decode();
  return img;
}

// Fetch only the side of the approach. Leave the normal arrival check in
// charge if either image fails, rather than playing a different drawing.
export function prepareGonScratch(c) {
  const art=c.art, side=[100,104].includes(c.scratchView??c.view)?left:right;
  if(art.scratch?.view===side.view)return;
  art.scratch=null;
  const load=Promise.all([image(side.file),image(side.file+'-paws')]).then(([body,paws])=>{
    if(art.scratchRequest===load)art.scratch={...side,body,paws};
  });
  art.scratchRequest=load;
  const pending=Promise.allSettled([load,art.pending]).then(()=>{
    if(art.pending===pending)art.pending=null;
    if(art.scratchRequest===load)art.scratchRequest=null;
  });
  art.pending=pending;
}

function makePage(sheet) {
  const canvas=document.createElement('canvas');
  canvas.width=W;canvas.height=H;
  const pen=canvas.getContext('2d');
  pen.drawImage(sheet.body,0,0,W,H,0,0,W,H);
  const texture=new THREE.CanvasTexture(canvas);
  texture.premultiplyAlpha=true;
  return {view:sheet.view,pen,texture,frame:0,paws:-1,lids:-1};
}

function update(page,sheet,f) {
  if(page.frame===f)return;
  // Frames 50–65 repeat the same fast pair. Both arms reset before the blink.
  const paws=f===0||f>=71 ? -1 : f<50 ? f-1 : f-17;
  const lids=f<72||f>82 ? -1 : 5-Math.abs(f-77);
  const replace=([x,y,w,h],img,sx,sy)=>{
    page.pen.clearRect(x,y,w,h);
    page.pen.drawImage(img,sx,sy,w,h,x,y,w,h);
  };
  if(paws!==page.paws){
    const [x,y,w,h]=sheet.arms;
    if(paws<0)replace(sheet.arms,sheet.body,x,y);
    else replace(sheet.arms,sheet.paws,paws%6*w,Math.floor(paws/6)*h);
    page.paws=paws;
  }
  if(lids!==page.lids){
    const [x,y,w,h]=sheet.eyes;
    if(lids<0)replace(sheet.eyes,sheet.body,x,y);
    else replace(sheet.eyes,sheet.body,lids%3*w,H+Math.floor(lids/3)*h);
    page.lids=lids;
  }
  page.frame=f;
  page.texture.needsUpdate=true;
}

export function drawGonScratch(c) {
  if(c.art.id!=='gon')return false;
  const {act,art,mesh}=c, sheet=art.scratch;
  if(act?.g.k!=='scratch'){
    // The next interaction may use the opposite side. Release both large
    // sheets on departure, and the canvas once a new drawing has taken over.
    if(c.goal?.k!=='scratch')art.scratch=null;
    if(c.scratchPage && mesh.material.uniforms.page.value!==c.scratchPage.texture){
      c.scratchPage.texture.dispose();
      c.scratchPage=null;
    }
    return false;
  }
  if(!sheet?.paws || c.transition?.length)return false;
  if(c.scratchPage && c.scratchPage.view!==sheet.view){
    c.scratchPage.texture.dispose();
    c.scratchPage=null;
  }
  const page=c.scratchPage??=makePage(sheet);
  update(page,sheet,gonScratchFrame(act.t));
  c.seatedStart=null;c.restMoving=false;c.restFacing=null;c.tongue.visible=false;
  c.frame=49;c.composite=false;
  const u=mesh.material.uniforms;
  u.page.value=page.texture;
  u.rect.value.set(0,0,W,H);u.pixels.value.set(W,H);
  for(const name of ['dark','ginger','cream'])u[name].value.set(0,0,0);
  u.blink.value=u.turn.value=u.sway.value.x=u.swish.value=0;
  u.lap.value=-1;u.useWalkRig.value=false;
  // The native 1774×887 tray starts on source row 914. Keep row 410 of its
  // surface planted as the whole cat scales to the same head as a 45° stand.
  const scale=100/(155.4578516885812*sheet.head*.75);
  const width=act.g.m.scale.x;
  const contact=width*((887*(1-26/128)-410)/1774-45/256);
  mesh.scale.set(W*scale,H*scale,1);
  // The left pose reaches farther. Centre the span of all four paws on
  // the same surface so the tip of the contact shadow clears the rim.
  mesh.position.set(sheet.view===104?.06:0,contact-(H-(914+410)*.75)*scale,0);
  return true;
}
