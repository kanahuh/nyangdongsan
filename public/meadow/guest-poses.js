// Measurements on the seated illustrations in coats/, in native pixels.
// Both pigment sampling and motion must use the same eye centres.
export const eyeY=[0,114,117,116,117,119,119,119,119,114,115,114,115];

// Left and right in the picture, eye height, radii, mouth, base of the near ear.
const faces={
  'american-shorthair':[146,204,110,13.5,12,177,144,120,63],
  bengal:[146,197,109,12,11,174,141,119,62],
  'british-shorthair':[139,198,108,13.5,12,172,143,113,62],
  'norwegian-forest':[146,194,114,11,10,171,146,118,68],
  persian:[138,193,148,12,11,167,170,114,101],
  ragdoll:[136,187,139,11.5,11,163,173,113,98],
  'scottish-fold':[127,187,108,14,13,159,141,96,73],
  siamese:[145,199,120,12,11,174,159,116,69],
  'turkish-angora':[145,190,106,10.5,10,170,139,121,62],
  'russian-blue':[156,207,108,12,10,185,140,126,62],
  munchkin:[162,221,189,12,12,193,220,134,148]
};

export function guestPose(look) {
  const code=look.slice('coats/'.length),cy=code.startsWith('ksh-')&&eyeY[Number(code.slice(4))];
  const face=cy?[154,206,cy,13.5,12,184,cy+34,130,62]:faces[code];
  if(!face)return null;
  const [l,r,y,rx,ry,mx,my,ex,ey]=face;
  return {
    id:code,mx,my,
    eyes:[],l,r,y,rx,ry,
    ear:[ex,ey,-1,ex-40,ex+34,Math.max(1,ey-68),ey-22,ey+5,code==='scottish-fold'?.3:.85],
    chest:[mx-9,my+20,my+50,my+62,my+116,my+126,370,75,1],
    tail:[54,96,405,2,-1.4,cy?142:120,13,cy?434:424,[[35,386],[69,378],[102,377],[139,393]]]
  };
}
