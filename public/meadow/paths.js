// Ground footprints include clearance for the paws. They stay in meadow
// coordinates when the camera turns. Only the occupied low props are solid.
export function obstacles(cat,gifts,beds) {
  const blocks=[];
  for(const g of gifts){
    if(g.k==='churu')continue; // held in the paws, never on the ground
    let rx,rz;
    if(g.k==='house'){
      rx=(g.owner==='resident-gon'?1.85:1.65)+.54;
      rz=1.24;
    }else if(g.k==='scratch'){
      if(!g.busy || g.busy===cat)continue;
      rx=1.68;rz=1.14;
    }else{
      rx=rz=g.k==='bowl'?(g.near&&(!cat||g.busy===cat)?.68:.9):.95;
    }
    blocks.push({x:g.x,z:g.z,rx,rz,object:g});
  }
  for(const bed of beds){
    if(bed.tower){if(!(cat&&bed.slots[0]===cat&&(cat.onCush!=null||cat.state==='hop')))blocks.push({x:bed.x,z:bed.z,rx:2.4,rz:1.24,object:bed});continue}
    if(!bed.off && bed.slots.some(c=>c && c!==cat))
      blocks.push({x:bed.x,z:bed.z,rx:bed.r+.52,rz:bed.r/1.4+.38,object:bed});
  }
  return blocks;
}

export function clearSegment(blocks,x,z,tx,tz) {
  // Find the closest point on the entire step, including both ends. If a
  // prop appeared around a cat, allow only steps leading out of its footprint.
  for(const b of blocks){
    const px=(x-b.x)/b.rx,pz=(z-b.z)/b.rz;
    const dx=(tx-x)/b.rx,dz=(tz-z)/b.rz;
    const dot=px*dx+pz*dz;
    if(dot>=0 && (dx||dz))continue;
    const t=dot<0?Math.min(1,-dot/(dx*dx+dz*dz)):0;
    if((px+t*dx)**2+(pz+t*dz)**2<1-1e-8)return false;
  }
  return true;
}

// Link visible points around the obstacles, then take the shortest safe
// chain. Null means wait. An empty array means the direct path is clear.
export function detour(blocks,x,z,tx,tz,inside) {
  if(!clearSegment(blocks,tx,tz,tx,tz))return null;
  if(clearSegment(blocks,x,z,tx,tz))return [];
  const points=[[x,z],[tx,tz]];
  for(const b of blocks){
    // Leave margin between adjacent vertices so the chord clears the wall.
    for(let i=0;i<16;i++){
      const angle=i*Math.PI/8;
      const u=b.x+(b.rx*1.04+.08)*Math.cos(angle);
      const v=b.z+(b.rz*1.04+.08)*Math.sin(angle);
      if(inside(u,v)&&clearSegment(blocks,u,v,u,v))points.push([u,v]);
    }
  }
  const distance=points.map(()=>Infinity),previous=[],visited=[];
  distance[0]=0;
  while(true){
    let a=-1,cost=Infinity;
    for(let i=0;i<points.length;i++){
      if(!visited[i]&&distance[i]<cost){a=i;cost=distance[i];}
    }
    if(a<0)return null;
    if(a===1){
      const via=[];
      for(let i=previous[1];i;i=previous[i])via.unshift(points[i]);
      return via;
    }
    visited[a]=true;
    const [u,v]=points[a];
    for(let i=1;i<points.length;i++){
      if(visited[i])continue;
      const [p,q]=points[i],next=cost+Math.hypot(p-u,q-v);
      if(next<distance[i]&&clearSegment(blocks,u,v,p,q)){
        distance[i]=next;
        previous[i]=a;
      }
    }
  }
}

// Both low surfaces have a flat top and a short ramp outside the rim.
// A crossing cat keeps its full height until its trailing paws clear the edge.
export function stepHeight(x,z,object) {
  const tray=object.k==='scratch';
  const wide=Math.max(2.32,object.m?.scale.x||0),radius=tray?wide/2:object.r;
  const depth=tray?.65:object.r/1.4;
  const high=tray?wide*45/256:object.top;
  const d=Math.hypot((x-object.x)/radius,(z-object.z)/depth);
  const t=Math.max(0,Math.min(1,(1.58-d)/.58));
  return high*t*t*(3-2*t);
}

// Sample the space beside the recipient first. The first cup is exactly
// where a cat already standing on the grass can drink without a single step.
// If the close rings are occupied, search the rest of the meadow as well.
export function* giftPositions(kind,cat,right) {
  const start={bowl:1.04,mouse:1.32,toy:1.32,scratch:1.65,house:1.8,peanut:1.12}[kind];
  if(kind==='churu'){
    yield [cat.x+right.x*.65,cat.z+right.z*.65];
    return;
  }
  for(let ring=0;ring<18;ring++){
    const r=start+(ring<=6?ring*.25:1.5+(ring-6)*.94);
    const n=ring<7?24:36;
    for(let i=0;i<n;i++){
      const a=(i+(ring%2)*.5)*Math.PI*2/n;
      const dx=Math.cos(a)*r,dz=Math.sin(a)*r;
      yield [cat.x+dx*right.x-dz*right.z,cat.z+dx*right.z+dz*right.x];
    }
  }
}
