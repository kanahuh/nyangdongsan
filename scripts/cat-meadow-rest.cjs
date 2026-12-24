// 시험용 초원에서 잼잼·랄·쎄쎄가 웅크려 잘 때(#2·#82)와 잼잼·랄이 숨숨집 안에서 확정된 새 그림으로 숨 쉬게 한다. cat-meadow.cjs가 부른다.
// 그림·숨쉬기 자리는 cat-four-pose.cjs, 집 안의 자리와 배율은 cat-four-act.cjs의 값을 그대로 쓴다. 운영 파일은 바꾸지 않는다.
const path=require('path'),sharp=require('sharp'),root=path.join(__dirname,'..'),pose=require('./cat-four-pose.cjs').CATS,nest=require('./cat-four-act.cjs').CATS;
// LIE: 풀밭과 베개 위의 배율. 치수표의 얼굴 폭(잼잼 89·랄 86)이 깨어 있을 때와 비슷해지는 값이다(화면에서 재어 잼잼 약 -4%, 랄 약 -1%). 곤지는 ed54f9a부터 확정 코드로 자므로 뺐다
const WHO={jam:'잼잼',ral:'랄',ses:'쎄쎄'},LIE={jam:.6,ral:.63,ses:.65},HOUSE={w:2304,h:2106,s:1049/1536},NX=128,NY=88,ss=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
// 확인용 화면(cat-four-pose.html)의 curlW와 같은 식: 얼굴·귀·수염은 0, 등으로 갈수록 1
function weight(C,x,y){const P=C.still;let hit=false,d=1e9;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],l=(b[0]-a[0])**2+(b[1]-a[1])**2,t=Math.max(0,Math.min(1,((x-a[0])*(b[0]-a[0])+(y-a[1])*(b[1]-a[1]))/l));d=Math.min(d,Math.hypot(x-a[0]-t*(b[0]-a[0]),y-a[1]-t*(b[1]-a[1])));if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])hit=!hit}
  return hit?0:ss(0,190,d)*ss(0,1,(C.floor-y)/(C.floor-C.top))}
async function build(){const files={},naps={};
  await Promise.all(Object.entries(WHO).flatMap(([id,name])=>[['R','오른쪽',id==='jam'?82:2],['L','왼쪽',id==='jam'?2:82]].map(async([k,side,frame])=>{
    const c=pose[id+'Curl'+k],n=nest[name]?.nest?.[side],s=n?n.s||HOUSE.s:LIE[id],C=c.curl,{data:d,info:{width:W,height:H}}=await sharp(path.join(root,c.file)).ensureAlpha().raw().toBuffer({resolveWithObject:true});
    let b=[W,H,0,0];for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(d[(y*W+x)*4+3]>90)b=[Math.min(b[0],x),Math.min(b[1],y),Math.max(b[2],x),Math.max(b[3],y)];
    // 숨을 들이쉴 때 등이 잘리지 않게 위쪽에 여유를 둔다
    const sole=b[3],m=16,at=[b[0]-m,b[1]-m],cw=b[2]-b[0]+2*m,ch=b[3]-b[1]+2*m,w=Math.round(cw*s),h=Math.round(ch*s),still=n?.still??C.still;
    const pad=await sharp(d,{raw:{width:W,height:H,channels:4}}).extend({left:m,right:m,top:m,bottom:m,background:'#0000'}).png().toBuffer();
    files[`rest/${id}-${frame}.webp`]=await sharp(await sharp(pad).extract({left:b[0],top:b[1],width:cw,height:ch}).png().toBuffer()).resize(w,h,{kernel:'lanczos3',fit:'fill'}).webp({quality:93,alphaQuality:100}).toBuffer();
    const map=Buffer.alloc(NX*NY);for(let j=0;j<NY;j++)for(let i=0;i<NX;i++)map[j*NX+i]=Math.round(255*weight({...C,still},at[0]+(i+.5)/NX*cw,at[1]+(j+.5)/NY*ch));
    const X=n&&n.at[0]+(side==='왼쪽'?W-at[0]-cw:at[0])*s+w/2;   // 왼쪽 화면은 집과 함께 뒤집어 잰 자리다
    (naps[id]??={})[frame]={w,h,lie:LIE[id]/s,rise:1.6*C.d*s,foot:(at[1]+ch-1-sole)*s,...n?{x:side==='왼쪽'?HOUSE.w-X:X,y:n.at[1]+(at[1]+ch)*s}:{},map:map.toString('base64')};
  })));
  files['rest/rest.js']=Buffer.from('export default '+JSON.stringify(naps));return files}
function patch(file,text){const one=(a,b)=>{if(text.split(a).length!==2)throw Error(file+' 한 곳이 아님: '+a);text=text.replace(a,()=>b)};
  if(file==='meadow/art.js'){
    text=`import naps from './rest/rest.js';\n`+text;
    one('      uniform float swish; ','      uniform float nap;uniform sampler2D napMap;   // how far the back rises, and where\n      uniform float swish; ');
    one('        if(swish!=0.)p=swing(p);','        if(nap>0.)p.y+=nap*texture2D(napMap,local).r;\n        if(swish!=0.)p=swing(p);');
    one('      swish:{value:0},','      nap:{value:0},napMap:{value:null},swish:{value:0},');
    // 0819200부터 잼잼·쎄쎄는 운영 코드가 고른다. 랄만 덧댄다. 그 전 기준이면 셋 다 덧댄다
    const live="  if(kind==='house' && (c.art.id==='gon' || c.code?.live))return !!a.g.m.userData.entryRight!==(c.art.id==='jam') ? 82 : 2;";
    if(text.includes(live))one(live,live+"\n  if(kind==='house' && c.art.id==='ral' && naps.ral?.[2].x!=null)return a.g.m.userData.entryRight ? 82 : 2;");
    else one("  if(kind==='house' && c.art.id==='gon')return a.g.m.userData.entryRight ? 82 : 2;","  if(kind==='house' && c.art.id==='gon')return a.g.m.userData.entryRight ? 82 : 2;\n  if(kind==='house' && naps[c.art.id]?.[2].x!=null)return a.g.m.userData.entryRight===(c.art.id==='jam') ? 2 : 82;   // 잼잼만 #2가 왼쪽을 본다");
    one('function drawSheets(c, time) {',`const HOUSE_PX=3.7/2304,NAP=3.8;let napFrom=null;
function loadNaps(time){   // 첫 화면이 뜬 뒤 미리 받아 둔다. 자는 도중에 그림이 바뀌지 않는다
  napFrom??=time;if(napFrom===Infinity||time-napFrom<1.5)return;napFrom=Infinity;
  for(const id in naps)for(const f in naps[id]){const n=naps[id][f];load('rest/'+id+'-'+f).then(map=>{map.premultiplyAlpha=true;map.needsUpdate=true;
    const bytes=Uint8Array.from(atob(n.map),c=>c.charCodeAt(0));n.weight=new THREE.DataTexture(bytes,${NX},${NY},THREE.RedFormat);n.weight.unpackAlignment=1;n.weight.magFilter=n.weight.minFilter=THREE.LinearFilter;n.weight.needsUpdate=true;n.page=map}).catch(()=>{})}
}
function drawNap(c,time,frame,house){const n=naps[c.art.id]?.[frame];if(!n?.page||house&&n.x==null)return;
  const u=c.mesh.material.uniforms,shell=house?c.act.g.m.scale:null,k=HOUSE_PX*(house?1:n.lie);
  u.page.value=n.page;u.rect.value.set(0,0,n.w,n.h);u.pixels.value.set(n.w,n.h);u.mirrored.value=false;
  for(const tone of ['dark','ginger','cream'])u[tone].value.set(0,0,0);
  u.napMap.value=n.weight;u.nap.value=n.rise*(.5-.5*Math.cos(2*Math.PI*(time+c.index*.9)/NAP));
  c.mesh.scale.set(n.w*k,n.h*k,1);
  if(shell)c.mesh.position.set((n.x/2304-.5)*Math.abs(shell.x),(1-n.y/2106-61/1199)*shell.y,.025);
  else c.mesh.position.set(0,-n.foot*k,0);
}
function drawSheets(c, time) {
  loadNaps(time);c.mesh.material.uniforms.nap.value=0;`);
    one('  mesh.position.set(dx,dy,house?.025:0);','  mesh.position.set(dx,dy,house?.025:0);\n  drawNap(c,time,frame,house);');
  }
  if(file==='nyangdongsan.html'){const live='const nests=owner=>/^resident-(gon|jam|ses)$/.test(owner)||';
    if(text.includes(live)){if(nest[WHO.ral]?.nest)one(live,live+"owner==='resident-ral'||")}
    else one("const nests=owner=>owner==='resident-gon'||","const nests=owner=>owner==='resident-gon'||["+Object.keys(WHO).filter(k=>nest[WHO[k]]?.nest).map(k=>`'resident-${k}'`)+"].includes(owner)||");}
  return text}
module.exports={build,patch};
