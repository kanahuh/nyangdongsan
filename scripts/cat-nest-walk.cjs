// 숨숨집은 앉았다 바뀌지 않고 걸어서 드나든다(12-28 가나 님). 운영 코드 글에 덧붙이는 고침: html(p), art(p)
const sw=(p,a,b)=>{if(p.split(a).length!==2)throw Error('숨숨집 자리 '+(p.split(a).length-1)+'곳: '+a.slice(0,70));return p.replace(a,()=>b)};
exports.art=p=>sw(p,"front.visible=false;mesh.add(front);mesh.userData.front=front;",`front.visible=false;mesh.add(front);mesh.userData.front=front;
      // 드나드는 동안 쓰는 세 겹. 입구 윗벽(top)은 처음부터, 아랫벽(low)은 발이 넘어간 뒤부터 아이 앞을 가린다. 빈 집 안(veil)이 걷히며 자는 얼굴이 보인다
      const layer=(name,geometry,map)=>{const m=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({map,transparent:true,depthTest:false,depthWrite:false,toneMapped:false}));m.visible=false;mesh.add(m);mesh.userData[name]=m};
      const part=(a,b)=>{const g=new THREE.PlaneGeometry(1,b-a).translate(0,(a+b)/2,0),u=g.attributes.uv;for(let i=0;i<4;i++)u.setY(i,a+(b-a)*u.getY(i));return g};
      layer('top',part(.36,1),rim);layer('low',part(0,.36),rim);
      const v=document.createElement('canvas');v.width=w;v.height=h;const q=v.getContext('2d');q.beginPath();for(let i=0;i<HOUSE_RIM.length;i+=2)q.lineTo(w*HOUSE_RIM[i],h*HOUSE_RIM[i+1]);q.closePath();q.clip();q.drawImage(map.image,0,0);
      const empty=new THREE.CanvasTexture(v);empty.colorSpace=THREE.SRGBColorSpace;empty.anisotropy=2;layer('veil',mesh.geometry,empty);`);
exports.html=p=>{
p=sw(p,"function startAct(c){\n  const g=c.goal;",`const NEST={mouth:-.58,in:.12,up:.38,veil:.5,pace:.8};
/* 숨숨집 드나들기: 입구 앞 → 입구 → 집 안쪽으로 곧장 걷는다. 옆으로 돌면 머리와 꼬리가 집 밖으로 나온다. out이면 거꾸로 걸어 나온다 */
function nestWalk(c,g,out,then){
  const s=g.m.userData.entryRight?-1:1,at=k=>[g.x+right.x*s*NEST.mouth+right.z*k,g.z+right.z*s*NEST.mouth-right.x*k],gate=at(0),room=at(NEST.in);
  if(!out){c.nestX=c.x;c.nestZ=c.z}
  const path=out?[room,gate,[c.nestX,c.nestZ]]:[[c.x,c.z],gate,room];[c.x,c.z]=path[0];c.transition=[];
  const leg=i=>{const [x1,z1]=path[i];c.state='hop';c.hop={x0:c.x,z0:c.z,x1,z1,u:0,dur:Math.max(.45,Math.hypot(x1-c.x,z1-c.z)/NEST.pace),nest:g,out,room:i===(out?1:2),then:()=>i<2?leg(i+1):then()}};leg(1);
}
/* 입구 윗벽 뒤로 올라간 머리와 꼬리는 그리지 않는다. 꼬리가 길면 지붕 위로 나온다. 화면 높이(cut)로 자르고, 평소에는 아무것도 자르지 않는다 */
function nestCut(c,g,on){
  c.nestCut??={value:1e9};
  c.grp.traverse(o=>{const m=o.material;if(!m?.isShaderMaterial||m.userData.cut)return;m.userData.cut=true;m.uniforms.cut=c.nestCut;m.fragmentShader=m.fragmentShader.replace(/void +main[^{]*{/,'uniform float cut;void main(){if(gl_FragCoord.y>cut)discard;');m.needsUpdate=true});
  if(on){tmpV.set(0,.68,0);g.m.localToWorld(tmpV).project(camera);c.nestCut.value=(tmpV.y+1)/2*renderer.domElement.height}else c.nestCut.value=1e9;
}
function startAct(c){
  const g=c.goal;
  if(g.k==='house'&&g.m.userData.veil&&!c.nested){nestWalk(c,g,false,()=>{c.nested=true;if(GIFTS.includes(g))startAct(c);else{c.nested=false;g.busy=null;c.goal=null;c.x=c.nestX;c.z=c.nestZ;c.state='idle';setPose(c,'sit');c.t=1}});return}`);
p=sw(p,"function endAct(c){const a=c.act,g=a.g;",`function endAct(c){const a=c.act,g=a.g;
  if(g.k==='house'&&c.nested){c.nested=false;c.sayTxt=null;c.jy=0;
    const home=()=>{g.busy=null;c.goal=null;c.state='idle';setPose(c,'sit');c.t=rr(2,5);c.groomT=0};
    c.act=null;if(GIFTS.includes(g)){nestWalk(c,g,true,home);return}
    c.x=c.nestX;c.z=c.nestZ;home();return}`);
p=sw(p,"function changePose(c,previous,pose){","function changePose(c,previous,pose){\n  if(c.nested||c.hop?.nest)return;   /* 집에는 걸어서 드나든다. 앉은 그림을 거치지 않는다 */");
p=sw(p,"if(!clearSegment(blocks,px,pz,h.x1,h.z1)){","if(!h.nest&&!clearSegment(blocks,px,pz,h.x1,h.z1)){");
p=sw(p,"    if(front)front.renderOrder=m.renderOrder+.5;","    if(front)front.renderOrder=m.renderOrder+.5;\n    const nest=c.hop?.nest??(c.nested?c.act?.g:null);if(nest?.m.userData.veil){const u=nest.m.userData;u.top.renderOrder=u.low.renderOrder=m.renderOrder+.5;u.veil.renderOrder=m.renderOrder+.45}");
p=sw(p,"    else if(c.act&&(c.act.g.k!=='bowl'||c.frame===12))","    else if(c.hop?.nest)d=Math.min(d,giftDepth(c.hop.nest)-.01);\n    else if(c.act&&(c.act.g.k!=='bowl'||c.frame===12))");
// 바닥에서 집 안 높이로 오르고, 다 들어간 뒤에만 자는 그림을 켠다
p=sw(p,"    if(c.state==='hunt'||c.state==='act')y+=c.jy||0;","    if(c.state==='hunt'||c.state==='act')y+=c.jy||0;\n    const hn=c.hop?.nest?c.hop:null,deep=hn?hn.out?1-hn.u:hn.u:0;if(hn)y+=NEST.up*(hn.room?1:THREE.MathUtils.smoothstep(deep,.15,.8));");
p=sw(p,"    c.mesh.visible=true;\n",`    c.mesh.visible=true;
    if(c.goal?.k==='house'&&!hn&&!c.nested)nestCut(c,c.goal,false);
    if(hn||c.nested&&c.act){
      const home=hn?hn.nest:c.act.g,{top,low,veil,front}=home.m.userData;
      if(veil){
        const asleep=!hn&&(c.frame===2||c.frame===82)&&!c.transition?.length&&(!c.code?.live||!!c.code.shown?.startsWith('curl')||c.act.t>6);   /* 새 그림이 열릴 때까지 옛 자는 그림을 보이지 않는다 */if(hn)c.nestT=0;else if(asleep)c.nestT=(c.nestT??0)+dt;
        const left=c.act?c.act.dur-c.act.t:9,k=hn?hn.room?THREE.MathUtils.smoothstep(deep,0,.95):0:1-THREE.MathUtils.smoothstep(Math.min(c.nestT,left),0,NEST.veil);
        top.visible=!!hn&&(hn.room||deep>(hn.out?.08:.25));nestCut(c,home,top.visible);low.visible=!!hn&&(hn.room||deep>.84);veil.visible=k>.004;veil.material.opacity=k;front.visible=!hn;
        if(!hn&&!asleep){veil.visible=true;veil.material.opacity=1}
        c.grp.visible=!(hn?k>.97:!asleep);   /* 다 어두워지면 집 뒤로 귀 끝이 비치지 않게 숨긴다 */
        c.nestOn=home;
      }
    }else if(c.nestOn){const u=c.nestOn.m.userData;u.top.visible=u.low.visible=u.veil.visible=u.front.visible=false;nestCut(c,c.nestOn,false);c.nestOn=null;c.grp.visible=true}
`);
p=sw(p,"&&!(g?.k==='house'&&anchored);","&&!(g?.k==='house'&&(anchored||c.nested))&&!(c.hop?.nest&&(c.hop.room||(c.hop.out?1-c.hop.u:c.hop.u)>.5));");
return p};
// 드나들 때 쓸 그림을 걸어가는 동안 미리 연다. 덜 열리면 앞 자세가 남아 뒷모습으로 걸어 나온다
exports.gon=p=>sw(p,"      if(!c.goal&&!a)wanted=[];",`      if(!c.goal&&!a)wanted=[];
      const nestTo=c.hop?.nest??(c.goal?.k==='house'?c.goal:null);if(nestTo){const r=nestTo.m.userData.entryRight;wanted=['walkB',r?'curlL':'curlR','walkF'];for(const k of wanted)get(k,time)}`);
