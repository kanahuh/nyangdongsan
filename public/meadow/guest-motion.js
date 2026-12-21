import * as THREE from 'three';
import { guestPose } from './guest-poses.js';
import { beat,bite,feed,lick,neck,rise,scale } from './snack.js';

// The lids meet along a curve. The closed lid has a fine reflected edge
// above a dark lash, particularly important against black fur.
function eyelids(pixels,w,{id,l,r,y,rx,ry}){
  const columns=[];
  const at=(x,row)=>4*(row*w+x);
  for(const x0 of [l,r]){
    const side=x0===l?-1:1;
    const half=rx+1;
    // Colour comes from the rim of this eye. Only fine grain comes from
    // above it, so a white muzzle, dark blaze or pink ear cannot move here.
    function swatch(dx,dy){
      const rgb=[0,0,0];
      for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){
        const j=at(Math.round(x0+dx)+a,y+dy+b);
        for(let k=0;k<3;k++)rgb[k]+=pixels[j+k]/25;
      }
      return rgb;
    }
    const brow=swatch(0,-ry-6),outside=swatch(side*(rx+6),0);
    // The white cheek crosses beneath one eye on the piebald and calico.
    // Follow that diagonal edge instead of dragging the dark brow down.
    const piebald=id==='ksh-10'&&x0===l,calico=id==='ksh-11'&&x0===r;
    const corner=swatch(-side*(rx+2),-ry-1),below=swatch(calico?-9:0,ry+5);
    for(let x=Math.floor(x0-half-4);x<=Math.ceil(x0+half+4);x++){
      const u=(x-x0)/half;
      const curve=Math.max(0,1-u*u);
      const shut=y-1+4*curve;
      const top=y-(ry+2)*Math.sqrt(curve);
      const bottom=y+(ry+1)*Math.sqrt(curve);
      const fade=rise(curve,.03,.65);
      const boundary=piebald?y-5-.56*(x-x0):calico?y+10.8+.72*(x-x0):null;
      const rows=[];
      for(let row=y-ry-7;row<=y+ry+7;row++){
        const radius=Math.hypot(u,(row-y)/(ry+1));
        const mask=1-rise(radius,1.04,1.36);
        if(!mask)continue;
        const i=at(x,row);
        if(pixels[i+3]<245)continue;
        const j=at(x+side*2,row-2*ry-7);
        const v=(row-y)/(ry+1),toSide=rise(u*side,-.05,1.22),toNose=rise(-u*side,.25,1.35);
        const fur=brow.map((value,k)=>{
          const sideTone=value+(outside[k]-value)*toSide+(corner[k]-value)*toNose;
          const cheek=boundary===null?rise(v,.12,1.3):rise(row,boundary-2,boundary+2);
          const colour=sideTone+(below[k]-sideTone)*cheek;
          const p=j+k;
          const detail=(pixels[p]-(pixels[p-8]+pixels[p+8]+pixels[p-8*w]+pixels[p+8*w])*.25)*(boundary!==null?1-.6*cheek:1);
          return Math.min(255,Math.max(0,colour+THREE.MathUtils.clamp(detail,-13,13)*.72));
        });
        rows.push({i,fur,row,mask});
      }
      columns.push({shut,top,bottom,fade,rows});
    }
  }
  return (out,amount)=>{
    for(const {shut,top,bottom,fade,rows} of columns){
      const lid=top+(shut-top)*amount,low=bottom+(shut-bottom)*amount;
      for(const {i,fur,row,mask} of rows){
        const cover=mask*rise(amount,0,.22)*(1-rise(Math.min(row-lid,low-row),0,1));
        const dist=row-lid;
        const lash=fade*rise(amount,0,.24)*(1-rise(Math.abs(dist),.55,1.6));
        const sheen=fade*rise(amount,.27,.83)*(1-rise(Math.abs(dist+1.7),.26,1.78));
        for(let k=0;k<3;k++){
          const hair=pixels[i+k]+cover*(fur[k]-pixels[i+k]);
          const light=hair+sheen*(255-hair)*.205;
          out[i+k]=light+(hair*.15-light)*lash;
        }
      }
    }
  };
}

export function createGuestMotion(look,canvas){
  const pose=guestPose(look);
  const {width:w,height:h}=canvas;
  if(!pose||w!==280||h!==(look.startsWith('coats/ksh-')?436:442))return null;
  let rig,blink,page,move,base,start,offerAt,readyAt,lastUpdate=-1;
  let gaze=0;
  const motion={
    watch(c,butterflies,right,dt){
      let target=0,nearest=4;
      for(const b of butterflies){
        if(!b.close)continue;
        const dx=b.x-c.x,dz=b.z-c.z,distance=Math.hypot(dx,dz);
        if(distance>=nearest)continue;
        nearest=distance;
        target=THREE.MathUtils.clamp((dx*right.x+dz*right.z)/2,-1,1)*(1-rise(distance,3,4));
      }
      gaze+=(target-gaze)*(1-Math.exp(-dt*4));
    },
    packet:null,purr:false,
    accepts(kind){return kind==='churu'&&!motion.packet;},
    offer(c,kind,giftArt){
      if(!motion.accepts(kind))return false;
      const packet=giftArt(kind,0);
      packet.material.depthTest=packet.material.depthWrite=false;
      c.grp.add(packet);
      motion.packet=packet;
      offerAt=readyAt=null;
      return true;
    },
    draw(c,time,seatedMotion,seatedRig){
      const {mesh,tongue}=c,u=mesh.material.uniforms;
      if(!rig){
        const pixels=canvas.getContext('2d').getImageData(0,0,w,h).data;
        base=h;
        // Locate a solid front paw row, ignoring transparent bottom padding.
        while(base>1&&!pixels.subarray(4*((base-1)*w+130),4*((base-1)*w+230))
          .some((v,i)=>i%4===3&&v>100))base--;
        rig=seatedRig(pixels,w,h,pose);
        blink=eyelids(pixels,w,pose);
        page=new THREE.DataTexture(rig.pixels,w,h);
        page.flipY=true;
        page.generateMipmaps=true;
        page.minFilter=c.art.still.minFilter;
        page.anisotropy=c.art.still.anisotropy;
        u.page.value=page;
        u.rect.value.set(0,0,w,h);
        u.pixels.value.set(w,h);
        mesh.scale.set(w*scale,h*scale,1);
        mesh.position.set(0,(base-h)*scale,0);
        const [root,end,row,shift,deg,edge,feather,stop,line]=pose.tail;
        u.swishRoot.value.set(root,end,row,shift);
        u.swishEdge.value.set(edge,feather,stop,deg*Math.PI/180);
        u.swishX.value.fromArray(line.map(p=>p[0]));
        u.swishY.value.fromArray(line.map(p=>p[1]));
        move=neck(mesh,w,h,pose);
        start=time;
        c.frame=0;
      }
      let meal=-1;
      const packet=motion.packet;
      if(packet){
        offerAt??=time;
        if(packet.userData.ready)readyAt??=time;
        if(readyAt!=null)meal=time-readyAt;
        if(packet.userData.ready===false||readyAt==null&&time-offerAt>10||meal>=6){
          packet.removeFromParent();
          packet.geometry.dispose();
          packet.material.dispose(); // the image is shared by all packets
          motion.packet=null;
        }
      }

      const elapsed=time-start,phase=elapsed+c.index*2.37;
      const idle=seatedMotion(phase),t=phase%18;
      const eating=bite(meal);
      const attention=beat(t,1,1.75,3.1,3.9)-beat(t,9,9.55,10.4,11.15);
      const sniff=beat(t,5,5.4,6.1,6.6);
      const weight=rise(elapsed,0,.5)*(1-beat(meal,0,.65,5.15,6));
      const follow=beat(t,12.2,12.9,15.8,16.5)*gaze;
      const roll=(.135*attention+.15*follow)*weight+eating.roll;
      const dip=weight*sniff*(9+2*Math.sin(17*t))+eating.dip;
      const [mx,my]=move(roll,dip);
      const x=(mx-w/2)*scale,y=(base-my)*scale;
      if(motion.packet&&meal>=0)feed(packet,x,y,meal);
      motion.purr=eating.purr;
      lick(tongue,eating,x,y);

      // Share the residents' breathing, ear and tail tracks. Breath and tail move
      // in the shader: redrawing every guest's tail here took a third of a phone's
      // time with thirty cats. Only an ear or a blink still uploads the page.
      const [cx,a,b,d,e,f,g,spread]=pose.chest;
      u.breath.value.set(idle.breath,1,cx,spread);
      u.chest.value.set(a,b,d,e);
      u.belly.value.set(f,g);
      idle.breath=0;
      u.swish.value=idle.tail*1.9;   // the reach tail() gives in seated.js
      idle.tail=0;
      idle.blink=Math.max(idle.blink*weight,c.petLid||0,eating.lids);
      if(time-lastUpdate>=1/30-1e-6||lastUpdate<0){
        if(rig.draw(idle)){
          if(idle.blink)blink(rig.pixels,idle.blink);
          page.needsUpdate=true;
        }
        lastUpdate=time;
      }
      return c.frame;
    }
  };
  return motion;
}
