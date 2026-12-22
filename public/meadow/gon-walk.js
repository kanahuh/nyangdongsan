// The six approved drawings face different directions. Keep their own source
// coordinates, including the two independent profiles. The two factors in
// each transform are the same rational resize used for both atlas pieces.
const directions = {
  120: { foot:992, origin:[856,1576], scale:62/99, tail:[504,24,61], bounds:[-32,510],
    ears:[[1344,102,48,248,-15]] },
  128: { foot:1029, origin:[904,1649], scale:49/79, tail:[564,52,62], bounds:[1304,1894],
    ears:[[380,111,106,326,14]] },
  136: { foot:1164, origin:[559,1321], scale:97/117, tail:[549,126,48], bounds:[705,1150],
    ears:[[211,64,166,306,-10],[422,78,169,315,10]] },
  144: { foot:1083, origin:[616,1498], scale:57/83, tail:[534,64,52], bounds:[-25,460],
    ears:[[715,87,112,306,-12],[991,86,106,279,12]] },
  152: { foot:1072, origin:[525,1445], scale:67/94, tail:[296,70,16], bounds:[30,360],
    ears:[[405,96,102,279,-10],[742,97,101,280,10]] },
  160: { foot:1050, origin:[482,1593], scale:42/65, tail:[660,55,28], bounds:[355,864],
    ears:[[302,94,112,264,-11],[657,54,148,262,8]] }
};
const standing = {100:120,101:128,105:136,109:144,113:152,117:160};

export function gonWalkMotion(c,time,frame,w,h) {
  const u=c.mesh.material.uniforms;
  const start=frame>=120 ? frame&~7 : standing[frame], rig=directions[start];
  u.useWalkRig.value=!!rig&&!c.act;
  if (!u.useWalkRig.value) return false;
  const {scale,origin,tail,bounds,ears}=rig;
  const foot=rig.foot;
  u.gaitCell.value.set(w,h,-start);
  u.gaitTail.value.set(...tail,time*4.4);
  u.tailSide.value.fromArray(bounds);
  u.tailBand.value.set(w/2-origin[0]*scale,foot-origin[1]*scale,scale,0);
  u.flick.value=0;
  for(let i=0;i<ears.length;i++){
    const beat=(time+4.3-i*2.45)%5.6;
    if(beat<.32){
      u.ear.value.fromArray(ears[i]);
      u.flick.value=ears[i][4]*Math.sin(Math.PI*beat/.32)**2;
      break;
    }
  }
  return true;
}

// Convert a vertex into source pixels, displace only within the original
// strips, then convert that displacement back to the packed cell's scale.
// Negative gaitCell.z selects a Gonji row without mirroring any drawing.
export const gonWalkVertex = `
  float gonStrip(vec2 span,float x,float edge,float amount){
    float margin=min((span.y-span.x)/3.,max(edge,abs(amount)*1.22+2.));
    return amount*clamp(min(x-span.x,span.y-x)/margin,0.,1.);
  }
  vec2 gonWalkRig(vec2 p){
    vec2 source=(p-tailBand.xy)/tailBand.z;
    float h=clamp((gaitTail.x-source.y)/(gaitTail.x-gaitTail.y),0.,1.);
    float dx=gaitTail.z*h*h*(3.-h)*.5*sin(gaitTail.w-1.3*h);
    vec2 span=tailSide;
    bool back=gaitCell.z==-160.;
    if(back){
      // Behind the head, the free strip narrows toward the rump.
      span=vec2(396.-56.*ease(95.,455.,source.y),862.-215.*ease(185.,330.,source.y));
      dx*=.73;
    }
    if(gaitCell.z==-152.)dx*=1.-ease(120.,350.,source.y);
    dx=gonStrip(span,source.x,back?70.:80.,dx);
    if(flick!=0.&&abs(source.x-ear.x)<ear.y){
      float k=clamp((ear.w-source.y)/(ear.w-ear.z),0.,1.);
      // The active ear lies in front of the tail where their edges meet.
      if(k>0.)dx=gonStrip(vec2(ear.x-ear.y,ear.x+ear.y),source.x,38.,flick*k*k);
    }
    return p+vec2(dx*tailBand.z,0.);
  }
`;
