import * as THREE from 'three';

// Eating a churu while seated. New arrivals and the four residents share it.
// World units for one pixel of a new arrival's drawing. k below is how many
// pixels of a denser or coarser drawing cover the same length.
export const scale=1.93/410;
export const rise=(t,a,b)=>THREE.MathUtils.smoothstep(t,a,b);
export const beat=(t,a,b,c,d)=>rise(t,a,b)*(1-rise(t,c,d));

// The head turns as one piece around the neck. Keep the same native texels,
// ease into the shoulders and leave every vertex below the chest untouched.
// Use the actual mesh so clicks and the mouth follow the drawing together.
export function neck(mesh,w,h,{mx,my},k=1){
  const p=mesh.geometry.attributes.position, joints=[];
  const px=mx-12*k,py=my+30*k;
  for(let i=0;i<p.count;i++){
    const x=(p.getX(i)+.5)*w,y=(1-p.getY(i))*h;
    const weight=1-rise(y,my+32*k,my+116*k);
    if(weight)joints.push({i,x,y,weight});
  }
  p.setUsage(THREE.DynamicDrawUsage);
  let lastRoll,lastDip;
  return (roll,dip)=>{
    const cos=Math.cos(roll),sin=Math.sin(roll);
    if(lastRoll!==roll||lastDip!==dip){
      for(const {i,x,y,weight} of joints){
        const dx=(x-px)*(cos-1)-(y-py)*sin;
        const dy=(x-px)*sin+(y-py)*(cos-1)+dip;
        p.setXY(i,(x+weight*dx)/w-.5,1-(y+weight*dy)/h);
      }
      p.needsUpdate=true;
      lastRoll=roll;lastDip=dip;
    }
    return [px+(mx-px)*cos-(my-py)*sin,py+(mx-px)*sin+(my-py)*cos+dip];
  };
}

// Give a seated cat a treat at its mouth. This is a short, hand-fed snack,
// never a floor item that could attract a different cat or survive a reload.
export function feed(packet,x,y,t){
  const near=beat(t,0,.85,4.95,5.75);
  packet.visible=near>0;
  const a=-.99-(1-near)*.27;
  packet.rotation.z=a;
  // Exposed tip of gifts/churu.webp in the packet's bottom-centred plane.
  const dx=(15/256-.5)*packet.scale.x,dy=(1-56/85)*packet.scale.y;
  packet.position.set(x+.22*(1-near)-dx*Math.cos(a)+dy*Math.sin(a),
    y-.078-.26*(1-near)-dx*Math.sin(a)-dy*Math.cos(a),.03);
  packet.material.opacity=near;
}

// Nine licks in six seconds, with a purr at the end.
export function bite(meal){
  const t=meal-1,cycle=t%.42;
  const reach=t>=0&&t<3.78?beat(cycle,.01,.145,.215,.38):0;
  return {
    reach,cycle,
    roll:.045*beat(meal,.22,.8,4.88,5.48),
    dip:beat(meal,.18,.92,4.88,5.65)*(12+2*reach),
    lids:Math.max(beat(meal,1.45,1.72,2.06,2.45),beat(meal,3.94,4.26,4.92,5.42)),
    purr:meal>3.95&&meal<5.86
  };
}
export function lick(tongue,{reach,cycle},x,y){
  tongue.visible=reach>.04;
  if(!tongue.visible)return;
  tongue.position.set(x,y,.045);
  tongue.scale.set(.083*rise(reach,0,.4),.091*reach,1);
  tongue.material.uniforms.curl.value=rise(cycle,.17,.37);
}

export const snacking=c=>c.act?.g.k==='churu'&&!c.transition?.length;
export function drawSnack(c,key,lip,w,h,giftArt){
  const {mesh}=c,unit=mesh.scale.y/h,k=scale/unit;
  if(c.snack?.key!==key){
    straighten(c);
    c.snack={key,move:neck(mesh,w,h,{mx:lip[0],my:lip[1]},k)};
  }
  c.act.seated=true;
  const eating=bite(c.act.t);
  const [mx,my]=c.snack.move(eating.roll,eating.dip*k);
  const x=(mx-w/2)*mesh.scale.x/w+mesh.position.x,y=(h-my)*unit+mesh.position.y;
  if(c.act.t<5.75){
    if(!c.packet){
      c.packet=giftArt('churu',0);
      c.packet.material.depthTest=c.packet.material.depthWrite=false;
      c.grp.add(c.packet);
    }
    feed(c.packet,x,y,c.act.t);
  }else drop(c);
  lick(c.tongue,eating,x,y);
}
function drop(c){
  if(!c.packet)return;
  c.packet.removeFromParent();
  c.packet.geometry.dispose();
  c.packet.material.dispose();   // the image is shared by all packets
  c.packet=null;
}
// Another drawing must start from a flat, unbent sheet of paper.
export function straighten(c){
  if(!c.snack)return;
  c.snack.move(0,0);
  drop(c);
}
