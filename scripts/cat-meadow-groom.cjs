// 새 아이 세수(그루밍): 확인받은 화면 셋(새아이-이름-그루밍-정면·오른쪽·왼쪽.html)에서 그림과 움직임 계산을 꺼낸다(12-29 가나 님이 시험용 초원에 승인)
// 앉은 몸은 이미 실린 정면 앉기·45° 앉기와 같은 그림이라 다시 싣지 않는다. 눈을 감은 몸, 팔, 팔 그늘, 혀만 싣는다
// 왼쪽 화면이 오른쪽을 뒤집기만 한 것이면 따로 싣지 않는다
const fs=require('fs'),path=require('path'),crypto=require('crypto'),sharp=require('sharp'),DIRS={F:'정면',R:'오른쪽',L:'왼쪽'};
const at=(name,d)=>path.join(__dirname,`../output/새아이-${name}-그루밍-${d}.html`),ready=name=>Object.values(DIRS).every(d=>fs.existsSync(at(name,d)));
const md=b=>crypto.createHash('md5').update(b).digest('hex').slice(0,8);
function readGroom(name,d){
  const t=fs.readFileSync(at(name,d),'utf8'),bad=w=>{throw Error(name+' '+d+' 세수 화면의 형식이 다름: '+w)};
  const cut=(a,b)=>{const i=t.indexOf(a),j=t.indexOf(b,i);if(i<0||j<0||t.indexOf(a,i+1)>=0)bad(a);return t.slice(i,j)};
  const swap=(s,a,b)=>{if(s.split(a).length!==2)bad(a);return s.replace(a,()=>b)};
  const {W,H,K,X0,Y0,HY}=JSON.parse(cut('FIT={',',IMG={').slice(4)),{tongue,...GR}=JSON.parse(cut('const GR={',';Object.assign(IMG,').slice(9)),IMG=JSON.parse(cut(';Object.assign(IMG,',');\n').slice(19));
  if(!t.includes('OX=0,OY=0,CW=W,CH=H;'))bad('화면 크기');
  // 스코티시폴드는 화면이 그릴 때 다리를 줄인다. 같은 식을 점의 자리에 쓴다
  const low=t.match(/float yy=([^;]+);/)?.[1].replace(/p\.y/g,'y')||'y';if(/[^\dy.<?:+*()-]/.test(low))bad('다리 줄임');
  const calc=[cut('const ss=(a,b,x)',"\n// 귀만 움직이는 그물"),cut('const M=(()=>','\nfunction pose('),swap(cut('const TOTAL=','\nconst at=(n,b,d)'),",tongue=new Image,pen=$('top').getContext('2d');tongue.src=GR.tongue;",';'),cut('const shutAt=','\nconst show=')].join('\n');
  const move=cut('function wash(s){','\n  gl.viewport(0,0,CW,CH);gl.clear(gl.COLOR_BUFFER_BIT);gl.activeTexture(gl.TEXTURE0);at(').slice('function wash(s){'.length);
  if(/document|gl\.|\$\(/.test(calc+move))bad('계산에 화면 코드가 섞임');
  // 그늘은 몸 위에만 진다. 확정 화면은 화면의 투명도로 가렸지만 초원에는 배경이 있으므로, 같은 자리에 있는 몸의 투명도를 직접 읽는다(PS)
  const code=`const W=${W},H=${H},K=${K},X0=${X0},Y0=${Y0},HY=${HY},GR=${JSON.stringify(GR)};${calc}
const low=y=>${low},PB=new Float32Array(V.length*2),PA=new Float32Array(V.length*2),PS=new Float32Array(V.length*2),bow=y=>1-ss(GR.head[1]-60,GR.head[1]+90,y);
const [BB,AB]=/*BOX*/[[0,0,W,H],[0,0,W,H]],inBox=(o,[x,y,w,h])=>o.x>x-30&&o.x<x+w+30&&o.y>y-30&&o.y<y+h+30,ON=[],AR=V.map(o=>inBox(o,AB));   // 머리와 팔처럼 움직이는 점만 매번 계산한다
V.forEach((o,n)=>{PB[n*2]=o.x;PB[n*2+1]=low(o.y);if(HW[n]>0&&inBox(o,BB)||AR[n])ON.push(n)});
function wash(s){${swap(swap(move,'V.forEach((o,n)=>{','ON.forEach(n=>{const o=V[n];'),';let z=turn(',';if(!AR[n])return;let z=turn(')}
  for(const n of ON){PB[n*2+1]=low(PB[n*2+1]);if(!AR[n])continue;const x=PA[n*2],y=PA[n*2+1];let q=[x,y];if(h&&y<GR.head[1]+130)for(let i=0;i<3;i++)q=turn(x,y,GR.head,-h*R*bow(q[1]));PS[n*2]=q[0];PS[n*2+1]=q[1];PA[n*2+1]=low(y)}
  return {lick:t,tip:(x,y)=>{const q=turn(x,y,GR.head,h*R);return [q[0],low(q[1])]}}}
return {W,H,K,V,ix:M.near.ix,PB,PA,PS,GR,TOTAL,IN,OUT,shutAt,wash,ear:s=>GR.twitch&&s>7.9&&s<8.24?Math.sin(Math.PI*(s-7.9)/.34)**2:0};`;
  return {code,img:IMG,tongue,GR,K,key:md(code+JSON.stringify(IMG)+tongue)};
}
const swapBox=(code,{base,shade,arm})=>{const [a,b]=[shade.box,arm.box],x=Math.min(a[0],b[0]),y=Math.min(a[1],b[1]),box=[x,y,Math.max(a[0]+a[2],b[0]+b[2])-x,Math.max(a[1]+a[3],b[1]+b[3])-y];if(code.split('/*BOX*/[[0,0,W,H],[0,0,W,H]]').length!==2)throw Error('세수 계산 범위');return code.replace('/*BOX*/[[0,0,W,H],[0,0,W,H]]',()=>JSON.stringify([base.box,box]))};
async function build(name,swap,K2,files){
  if(!ready(name))return '';
  const right=readGroom(name,DIRS.R),out=[];
  for(const k in DIRS){
    const g=k==='R'?right:readGroom(name,DIRS[k]);if(k==='L'&&g.key===right.key)continue;
    const R=new Function(g.code)(),layers={},q=K2/g.K;if(R.TOTAL!==8.6)throw Error(name+' 세수 시간이 다름');
    for(const n of ['base','shade','arm']){
      const src=sharp(Buffer.from(g.img[n].split(',')[1],'base64')).ensureAlpha(),{data,info:{width:w,height:h}}=await src.clone().raw().toBuffer({resolveWithObject:true});if(w!==R.W||h!==R.H)throw Error(name+' 세수 그림 크기가 다름');
      let x0=w,y0=h,x1=0,y1=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(data[(y*w+x)*4+3]>2){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
      x0=Math.max(0,x0-8);y0=Math.max(0,y0-8);x1=Math.min(w,x1+9);y1=Math.min(h,y1+9);
      const url=`rig/${swap}-groom${k}-${n}.webp`;
      files[url]=await src.extract({left:x0,top:y0,width:x1-x0,height:y1-y0}).resize(Math.round((x1-x0)*q),Math.round((y1-y0)*q),{fit:'fill',kernel:'lanczos3'}).webp({quality:90,alphaQuality:95}).toBuffer();
      layers[n]={url,box:[x0,y0,x1-x0,y1-y0]};
    }
    const [tw,th]=g.GR.cell,b=Buffer.from(g.tongue.split(',')[1],'base64'),m=await sharp(b).metadata(),url=`rig/${swap}-groom${k}-tongue.webp`;if(m.width!==tw*8||m.height!==th*3)throw Error(name+' 세수 혀 그림의 칸이 다름 '+[m.width,m.height]);
    files[url]=await sharp(b).resize(Math.round(tw*q)*8,Math.round(th*q)*3,{fit:'fill'}).webp({quality:90,alphaQuality:95}).toBuffer();layers.tongue={url};
    const js=`rig/${swap}-groom${k}.js`;files[js]=Buffer.from(`export default {layers:${JSON.stringify(layers)},make(){${swapBox(g.code,layers)}}};`);out.push(`${k}:'${js}'`);   // 첫 화면이 무거워지지 않게 계산도 세수할 때 받는다
  }
  return `groom:{${out}}`;
}
function patch(file,text,cats={}){
  if(file!=='nyangdongsan.html')return text;
  const one=(a,b)=>{if(text.split(a).length!==2)throw Error('세수 '+(text.split(a).length-1)+'곳: '+a);text=text.replace(a,()=>b)};
  // 세수 한 번은 네 아이와 같은 8.6초다. 그림을 받고 앉은 자세가 되기 전에는 시계를 멈춰 둔다
  one('c.groomT=c.code?.ready?codeTimes.wash:','c.groomT=c.code?.ready||c.art.rig?.groom?codeTimes.wash:');
  one("if((c.art.id==='gon' && c.art.seat || c.code?.live) && !(","if(c.art.rig?.groom?!c.art.rig.washing:(c.art.id==='gon' && c.art.seat || c.code?.live) && !(");
  // 주소 끝에 #세수-회색처럼 이름을 붙이면 그 아이가 정면·오른쪽·왼쪽으로 앉아 되풀이해 세수한다. 시험용이고 저장하지 않는다
  const looks=JSON.stringify(Object.fromEntries(Object.entries(cats).filter(([,c])=>ready(c.name)).map(([k,c])=>[c.name,k])));
  one('</body>',`<script type="module">const [what,who]=decodeURIComponent(location.hash).split('-');if(what==='#세수'&&who){const look=(${looks})[who];let c=null,busy=false,free=0,turn=0,moved=true;setInterval(async()=>{const d=window.__dbg;if(!window.__ok||!d||!look||busy)return;document.querySelector('#welcome[open] .dismiss')?.click();if(document.querySelector('dialog[open]'))return;
  if(!c){busy=true;try{c=await d.addGuest({id:'groom-test',name:who,age:3,look})}finally{busy=false}return}
  if(c.act||c.goal||c.want||c.hop||c.yawn||c.groomT>0||c.state!=='idle'||c.onCush!=null){free=0;return}c.t=Math.max(c.t,3);if(++free<4)return;free=0;
  if(moved){moved=false;d.setPose(c,'sit');c.groomT=8.6;c.t=13;return}
  const q=d.camera.quaternion,rx=1-2*(q.y*q.y+q.z*q.z),rz=2*(q.x*q.z-q.w*q.y),[a,b]=[[1,0],[-1,0],[0,1]][turn%3];turn++;moved=true;
  for(const r of [1.6,1.2,.8]){const x=c.x+(a*rx-b*rz)*r,z=c.z+(a*rz+b*rx)*r;if(d.walkable(x,z)&&d.clearSegment(d.obstacles(c,d.GIFTS,d.CUSH),c.x,c.z,x,z)){d.walkTo(c,x,z);return}}},400)}</script></body>`);
  return text;
}
module.exports={build,patch,ready,readGroom};
