// Native sheet pixels, including the padding below the paws. The original
// cell is immutable. Each actor owns one output buffer for the current pose.
export { seatPoses } from './seat-poses.js';

const clamp = v => Math.max(0,Math.min(1,v));
const mix = (a,b,t) => a+(b-a)*t;
function ease(a,b,v) {
  const t=clamp((v-a)/(b-a));
  return t*t*(3-2*t);
}
function curve(points,x,col=1) {
  let i=1;
  while(i<points.length-1 && x>points[i][0])i++;
  const a=points[i-1],b=points[i];
  return mix(a[col],b[col],clamp((x-a[0])/(b[0]-a[0])));
}

// Seconds in a 22.8 s cycle. Each beat has a rise, a hold and a return.
const breaths = [0,3.72,7.63,11.39,15.28,19.08,22.8];
const depth = [1,.94,.89,1,.95,.92];
const earBeats = [[5.28,.105,.012,.187,1],[14.86,.095,.012,.19,.78],[20.92,.11,.012,.185,.61]];
const blinkBeats = [[.82,.157,.108,.278,1],[6.77,.201,.2,.347,1],[12.98,.143,.086,.245,1],[18.47,.214,.216,.379,1]];
function pulse(t,start,up,hold,down,peak) {
  const d=t-start;
  return d<=0||d>=up+hold+down ? 0 : peak*ease(0,up,d)*(1-ease(up+hold,up+hold+down,d));
}
function track(beats,t) {
  for(const beat of beats) {
    const v=pulse(t,...beat);
    if(v)return v;
  }
  return 0;
}
// Two unhurried swishes, then a short rest. Four rounds fill the cycle.
function swish(t) {
  return t<3.9 ? Math.sin(t/1.95*Math.PI*2)*Math.min(1,ease(0,.5,t)+.35) : 0;
}
export function seatedMotion(seconds) {
  const t=((seconds%22.8)+22.8)%22.8;
  let k=0;
  while(k<5 && t>=breaths[k+1])k++;
  return {
    breath:pulse(t,breaths[k],1.48,.12,breaths[k+1]-breaths[k]-1.6,depth[k]),
    tail:swish(t%5.7),ear:track(earBeats,t),blink:track(blinkBeats,t)
  };
}

// Preserve the bridge of the nose where the dark brow meets white fur.
// The two boundary columns are the last unoccluded hair and the parting.
function bridgeGuide(m,src,index) {
  const boundaries=m.edge;
  const top=m.brow[0][0],bottom=m.brow.at(-1)[0];
  const rows=[];
  for(let y=30;y<=100;y++){
    const u=ease(m.edge[0][0],m.end[1],y);
    const v=mix(top,bottom,u),edge=curve(boundaries,y,2);
    rows[y]={fixed:curve(boundaries,y),edge,at:curve(m.brow,v),v,fall:1-ease(...m.end,y)};
  }
  return function sample({x,u,shut},y){
    const r=rows[y],blend=1-ease(...m.fade,x);
    if(!r||!blend)return null;
    const dx=x-r.edge;
    const sx=r.at+Math.min(1.63,dx*.54);
    const x0=Math.floor(sx),y0=Math.floor(r.v);
    const a=index(x0,y0),b=index(x0,y0+1),fx=sx-x0,fy=r.v-y0;
    const hold=1-ease(r.fixed,r.fixed+1,x);
    const cheek=curve(m.cheek,x);
    const settle=ease(cheek-1.4,cheek,y);
    const side=ease(1.9,4.7,dx);
    const fromBelow=ease(shut-.6,shut+.65,y);
    const darkY=u-.6-1.6*ease(shut,m.end[1]+1,y);
    const j=index(x,Math.floor(darkY)),k=index(x,Math.ceil(darkY));
    const dark=src[j+3]>241&&src[k+3]>241&&src[j+1]<103&&src[k+1]<103;
    const rgb=[];
    for(let c=0;c<3;c++){
      const band=mix(mix(src[a+c],src[a+c+4],fx),mix(src[b+c],src[b+c+4],fx),fy);
      rgb.push(dark?mix(band,mix(src[j+c],src[k+c],darkY-Math.floor(darkY)),side):band);
    }
    return {rgb,hold:Math.max(hold,1-r.fall,settle),blend:blend*mix(1-side,1,fromBelow)};
  };
}

// Precompute each eyelid column. Pick the darkest local upper-rim pixel
// once, then follow the grain of the brow and cheek as the eye closes.
function eyelids({eyes,limits,bridge,density=1},src,index) {
  const guide=bridge && bridgeGuide(bridge,src,index);
  const cols=[];
  for(const [eye,{bounds,line,trace}] of eyes.entries()) {
    const [a,b,left,right,bottom]=line;
    for(let x=bounds[0]+1;x<bounds[3];x++) {
      const t=clamp((x-a)/(b-a));
      const shut=mix(left,right,t)+4*t*(1-t)*(bottom-(left+right)/2);
      const sx=Math.round(mix(a+2*density,b-2*density,t));
      const rim=Math.round(curve(trace,sx,3));
      let ink,lum=Infinity;
      for(let y=rim-Math.round(density);y<=rim+Math.round(2*density);y++) {
        const i=index(sx,y),value=src[i]*.38+src[i+1]+src[i+2]*.15;
        if(value<lum){lum=value;ink=i;}
      }
      const u=curve(trace,x),l=curve(trace,x,2);
      const stop=Math.min(l+9*density,limits?curve(limits,x):Infinity);
      const col={x,t,shut,ink,bounds,dir:eye?1:-1,u,l,edge:curve(trace,x,3),stop};
      if(guide && eye===1) {
        col.fur=[];
        for(let y=Math.floor(u-12)+1;y<stop;y++)col.fur[y]=guide(col,y);
      }
      cols.push(col);
    }
  }
  return cols;
}

export function seatedRig(src,w,h,pose) {
  const out=new Uint8ClampedArray(src.length);
  const index=(x,y)=>4*(y*w+x);
  const lids=eyelids(pose,src,index);
  // Pose coordinates are native. Scale only the original screen-space distances.
  const d=pose.density || 1;
  const ses=pose.id==='ses',jam=pose.tail==='jam',dy=h-303;

  // Bilinear sampling in premultiplied space keeps the fine silhouette
  // transparent. Only the moving pieces write into this frame.
  function sample(x,y,u,v,weight=1,plane=src) {
    if(weight<=0||u<0||v<0||u>=w-1||v>=h-1)return;
    const l=Math.floor(u),t=Math.floor(v),a=u-l,b=v-t;
    const i=index(x,y),k=index(l,t),m=k+4*w;
    // Most fur is opaque and most of the cell is empty. Skip the blending there.
    if(weight===1){
      const sum=plane[k+3]+plane[k+7]+plane[m+3]+plane[m+7];
      if(sum===0){if(out[i+3])out.fill(0,i,i+4);return;}
      if(sum===1020){
        const p=(1-a)*(1-b),q=a*(1-b),r=(1-a)*b,z=a*b;
        for(let c=0;c<3;c++)out[i+c]=plane[k+c]*p+plane[k+4+c]*q+plane[m+c]*r+plane[m+4+c]*z;
        out[i+3]=255;return;
      }
    }
    const n=(1-a)*(1-b)*plane[k+3],e=a*(1-b)*plane[k+7],s=(1-a)*b*plane[m+3],z=a*b*plane[m+7];
    const o=out[i+3]*(1-weight),alpha=weight*(n+e+s+z)+o;
    if(alpha<.5){out.fill(0,i,i+4);return;}
    for(let c=0;c<3;c++)out[i+c]=((plane[k+c]*n+plane[k+4+c]*e+plane[m+c]*s+plane[m+4+c]*z)*weight+out[i+c]*o)/alpha;
    out[i+3]=alpha;
  }
  function ear(t) {
    const [ex,ey,side,outer,inner,top,fade,base,amp]=pose.ear;
    const angle=side*8.6*amp*t*Math.PI/180;
    for(let y=top;y<base;y++)for(let x=Math.min(outer,inner);x<=Math.max(outer,inner);x++){
      const m=(1-ease(fade,base,y))*(1-ease(inner+15*d*side,inner,x));
      if(m<=0)continue;
      const c=Math.cos(angle*m),s=Math.sin(angle*m),dx=x-ex,dy=y-ey;
      sample(x,y,ex+c*dx+s*dy,ey-s*dx+c*dy);
    }
  }
  const hold=pose.protect;
  const center=pose.chest[0],spread=pose.chest[7];
  const chestColumns=Array.from({length:w},(_,x)=>({
    patch:jam?ease(78,94,x)*(1-ease(138,149,x)):0,
    fixed:hold?ease(hold[0]-12,hold[0],x)*(1-ease(hold[1],hold[1]+12,x)):0,
    flank:ease(spread,spread+14*d,Math.abs(x-center))
  }));
  function breath(t){
    const [cx,y0,y1,y2,y3,y4,y5,,q]=pose.chest;
    t*=q;
    for(let y=y0+1;y<y5;y++){
      const chest=ease(y0,y1,y)*(1-ease(y2,y3,y));
      const belly=ease(y2+7*d,y3,y)*(1-ease(y4,y5,y));
      const protect=hold?ease(hold[2]-22,hold[2],y):0;
      const chestMask=jam?ease(130+dy,151+dy,y):0;
      for(let x=1;x<w-1;x++){
        const dx=x-cx;
        const col=chestColumns[x],patch=col.patch*chestMask,fixed=col.fixed*protect;
        const a=t*chest*(1-patch)*(1-fixed),b=t*belly*col.flank*(1-fixed);
        if(a+b<.00001)continue;
        const u=cx+Math.max(-68*d,Math.min(68*d,dx))*(1/(1+.017*a)-1)+dx-Math.sign(dx)*.91*d*b;
        sample(x,y,u,y+1.03*d*a+.21*d*b);
      }
    }
  }
  // Isolate Jamjam’s dark tail from the white paws above it.
  const tip=jam?new Uint8ClampedArray(src):null;
  if(jam)for(let y=271+dy;y<=287+dy;y++)for(let x=38;x<118;x++){
    const i=index(x,y);
    if(y<284+dy||src[i+1]>107)tip[i+3]=0;
  }
  function jamTail(t){
    const angle=-1.7*t*Math.PI/180,c=Math.cos(angle),s=Math.sin(angle);
    for(let y=284+dy;y<h;y++)for(let x=44;x<104;x++){
      const i=index(x,y);
      if(y<287+dy&&src[i+3]&&src[i+1]>107)continue;
      const dx=x-94+5.7*t,v=y-292-dy;
      sample(x,y,94+c*dx+s*v,292+dy-s*dx+c*v,1-ease(74,104,x),tip);
      if(y<288+dy&&out[i+3]<255&&src[i+3]===255){
        const blend=out[i+3]/255;
        for(let k=0;k<3;k++)out[i+k]=out[i+k]*blend+src[i+k]*(1-blend);
        out[i+3]=255;
      }
    }
  }
  // Feather the root, the contact curve and the paw-facing edge separately.
  // Limit lift at the bottommost silhouette to keep the existing ground line.
  const sideTip=pose.id==='jam'&&!jam?new Uint8ClampedArray(src):null;
  if(sideTip)for(let y=280;y<=294;y++)for(let x=0;x<w;x++){
    const i=index(x,y);
    if(y<288||src[i+1]>122)sideTip[i+3]=0;
    else if(src[i+1]>107){
      // A one-pixel boundary can contain a blend of white paw and tail.
      // For the moving layer only, carry the adjacent dark strip up.
      const below=i+4*w;
      if(src[below+1]<=107)sideTip.set(src.subarray(below,below+3),i);
      else sideTip[i+3]=0;
    }
  }
  function tail(t){
    // The widest swing each drawing allows before the tip meets its cell or a paw.
    t*=pose.id==='jam' ? (t>0?1.3:1) : 1.9;
    if(jam)return jamTail(t);
    const [root,end,cy,shift,deg,edge,r,stop,points]=pose.tail;
    const angle=deg*t*Math.PI/180,c=Math.cos(angle),s=Math.sin(angle);
    // Gonji's tail rests against a white hind paw. Keep the contact edge fixed.
    const fadeFrom=pose.id==='gon'?stop-20:stop-5*d;
    const fadeTo=pose.id==='gon'?stop-6:stop;
    for(let x=Math.min(root,edge)+1;x<Math.max(root,edge);x++){
      const start=curve(points,x);
      const k=ease(root,end,x)*ease(edge,edge+Math.sign(root-edge)*r,x);
      for(let y=Math.ceil(start);y<stop;y++){
        const i=index(x,y);
        if(sideTip&&y<=294&&src[i+3]&&src[i+1]>107)continue;
        const m=k*(sideTip?1:ease(start,start+6*d,y))*(1-ease(fadeFrom,fadeTo,y));
        if(m<=0)continue;
        const dx=x-root-shift*t,dy=y-cy;
        const u=mix(x,root+c*dx+s*dy,m),v=mix(y,cy-s*dx+c*dy,sideTip?m*(.2+.8*ease(290,297,y)):m);
        sample(x,y,u,v,1,sideTip||src);
        if(sideTip&&y<=295&&out[i+3]<src[i+3]){
          const b=out[i+3]/src[i+3];
          for(let j=0;j<3;j++)out[i+j]=out[i+j]*b+src[i+j]*(1-b);
          out[i+3]=src[i+3];
        }
      }
    }
  }
  function blink(amount) {
    for(const {x,t,shut,ink,bounds,dir,u,l,edge,stop,fur:guide} of lids){
      const [x0,x1,x2,x3]=bounds;
      const high=mix(edge,shut,amount),low=mix(l-1.65*d,shut,amount);
      const start=u-12*d,cheek=Math.min(l,stop-.35*d),center=4*t*(1-t);
      for(let y=Math.floor(start)+1;y<stop;y++){
        const i=index(x,y),k=.11*(shut-y)*dir;
        const weight=ease(x0,x1,x+k)*ease(x3,x2,x+k);
        if(!weight)continue;
        const upper=ease(high+.6*d,high-.6*d,y),lower=ease(low-.6*d,low+.6*d,y);
        const grow=clamp((y-start)/(high-start)),lift=clamp((stop-y)/(stop-low));
        const rise=grow*(1+(1-grow)*(-.18*grow-.48));
        let sx=x-dir*((ses?1.95:1.3)*d*Math.sin(Math.PI*grow)*amount*center);
        const sy=upper>=lower?y-(shut-u-(ses ? .42:.76)*d)*amount*rise:y+(cheek-shut)*amount*lift;
        if(pose.limits) {
          if(src[i+3]<200)continue;
          // On the far side of a turning face, stay inside the brow.
          if(upper>=lower)for(let n=0;n<8*d;n++){
            const at=index(Math.floor(sx),Math.floor(sy));
            if(Math.min(src[at+3],src[at+7],src[at+w*4+3],src[at+w*4+7])>=241)break;
            sx-=dir;
          }
        }
        const j=index(Math.floor(sx),Math.floor(sy)),f=sx-Math.floor(sx),g=sy-Math.floor(sy);
        const line=ease(0,.14,amount)*ease(0,.14,t)*ease(1,.86,t)*(1-ease(.18,1.07,Math.abs(y-high)/d));
        for(let c=0;c<3;c++){
          const fur=mix(mix(src[j+c],src[j+4+c],f),mix(src[j+4*w+c],src[j+4*w+4+c],f),g);
          const skin=Math.min(1,upper+lower),lock=guide?.[y];
          let base=mix(src[i+c],fur,skin);
          if(lock){
            const graft=mix(src[i+c],lock.rgb[c],(1-lock.hold)*skin*ease(0,.14,amount));
            base=mix(base,graft,lock.blend);
          }
          out[i+c]=mix(src[i+c],mix(base,src[ink+c],line*(ses ? .88:.86)),weight);
        }
      }
    }
  }
  let resting=false;
  return {
    pixels:new Uint8Array(out.buffer),
    // Returns false when nothing moved, so the caller can skip the upload.
    draw(state) {
      const still=!state.tail&&!state.ear&&!state.breath&&!state.blink;
      if(still&&resting)return false;
      resting=still;
      out.set(src);
      if(state.tail)tail(state.tail);
      if(state.ear)ear(state.ear);
      if(state.breath)breath(state.breath);
      if(state.blink)blink(state.blink);
      return true;
    }
  };
}
