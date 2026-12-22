// The front seat and the approved 64 pictures share the same 748 × 1122
// painting. Only this rectangle changes. Replace every pixel inside it,
// including the eyes underneath the lids, and restore it on the last beat.
const x=288, y=186, width=276, height=198;
let faces;
function faceAt(t) {
  const tick=Math.min(102, Math.floor(t*25));
  // Frames 9, 35 and 63 last 12, 3 and 27 ticks respectively.
  return Math.min(63,tick<21 ? Math.min(9,tick) : tick<49 ? Math.min(35,tick-11) : tick-13);
}
export function drawGonPet(seat, image, time) {
  if(!faces){
    const canvas=document.createElement('canvas');
    canvas.width=image.width;
    canvas.height=image.height;
    const ctx=canvas.getContext('2d');
    ctx.drawImage(image,0,0);
    faces=ctx.getImageData(0,0,canvas.width,canvas.height).data;
  }
  const index=faceAt(time);
  if(index===seat.petFrame)return;
  if(seat.petFrame==null)seat.rig.draw({});
  const start=(Math.floor(index/8)*height*8+index%8)*width*4;
  for(let row=0;row<height;row++){
    const p=start+row*width*8*4;
    seat.rig.pixels.set(faces.subarray(p,p+width*4),((y+row)*748+x)*4);
  }
  seat.petFrame=index;
  seat.page.needsUpdate=true;
}
