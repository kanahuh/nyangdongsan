// 운영에 아직 없지만 가나 님이 확정한 동작을 시험용 초원 4310에 모은다(12-24 가나 님 결정: 볼 때는 4310 하나만 연다). cat-meadow.cjs가 부른다.
// 곤지 쥐돌이 사냥과 새 식빵·쓰다듬기 식빵·츄르(t7f), 그림과 바꾼 줄은 output/시험초원-4310-얹을동작.tgz에 있다.
// 랄의 확정 동작 25개와 놀이 뒤 쉬는 시간(t7m)은 output/시험초원-랄과쉬기-1224에 있다. 바꾼 줄은 다른 덧댐이 끝난 글자에 맞춘 것이라 ral( )로 맨 나중에 넣는다.
// 운영에 들어간 동작은 여기와 보관 파일에서 뺀다. 운영 코드가 바뀌어 맞지 않으면 켜지지 않고 멈춘다.
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process'),pack=path.join(__dirname,'../output/시험초원-4310-얹을동작.tgz');
function lay(pub){execFileSync('tar',['-xzf',pack,'-C',pub]);execFileSync('patch',['-p1','-F0','--no-backup-if-mismatch','-i','1224.patch'],{cwd:pub,stdio:['ignore','pipe','inherit']});
  fs.rmSync(path.join(pub,'meadow/ral'),{recursive:true,force:true});fs.cpSync(path.join(RAL,'public'),pub,{recursive:true})}
const RAL=path.join(__dirname,'../output/시험초원-랄과쉬기-1224'),hunks={};
for(const part of fs.readFileSync(path.join(RAL,'ral-rest.patch'),'utf8').split(/^diff .*\n/m).filter(p=>p.includes('\n@@ '))){const name=part.match(/^\+\+\+ b\/public\/(\S+)/m)[1];
  hunks[name]=part.split(/^@@ .*\n/m).slice(1).map(h=>{const l=h.replace(/\n$/,'').split('\n').filter(l=>!l.startsWith('\\'));return [l.filter(l=>l[0]!=='+'),l.filter(l=>l[0]!=='-')].map(a=>a.map(l=>l.slice(1)).join('\n'))})}
function ral(f,t){for(const [a,b] of hunks[f]??[]){if(t.split(a).length!==2)throw Error('랄 '+f+' '+(t.split(a).length-1)+'곳: '+a.slice(0,200));t=t.replace(a,()=>b)}return t}
function patch(f,t){const one=(a,b)=>{if(t.split(a).length!==2)throw Error(f+' '+(t.split(a).length-1)+'곳: '+a);t=t.replace(a,()=>b)};
  if(f==='nyangdongsan.html'){
    one('window.__dbg={cats,CUSH,','window.__dbg={cats,CUSH,removeGift,approachGift,giftSpot,nutPath,releaseBed,stretchSpot,wakeStretch,roomToStretch,');
    // 주소 끝에 #기지개를 붙이면 랄이 좌우로 번갈아 걸어가 기지개를 켠다(시험용)
    one('</body>',`<script type="module">if(decodeURIComponent(location.hash)==='#기지개'){let side=-1,wait=0;setInterval(()=>{const d=window.__dbg,c=d?.cats.find(c=>c.art.id==='ral');if(!c||c.act||c.goal||c.hop||c.yawn||c.pose==='stretch'||!['idle','walk'].includes(c.state)||c.transition?.length||c.onCush!=null&&(c.t=0,1)||Date.now()<wait)return;
  if(!c.code?.ready)return;
  if(c.pose==='curl'||c.pose==='loaf'){if(d.roomToStretch(c,c.x,c.z)){c.restSide=side<0?105:109;c.view=side<0?104:108;d.wakeStretch(c);side=-side;wait=Date.now()+4000;return}}
  const spot=d.stretchSpot(c,c.x,c.z);if(spot){c.yawn=spot;c.restSide=side<0?105:109;d.walkTo(c,...spot);side=-side;wait=Date.now()+2500;return}},400)}</script></body>`);
    // 곤지의 쥐돌이 사냥. 좌우를 번갈아 보여 주는 #쥐돌이는 시험용이다
    one('  return sides.find(s=>nutRoom(x,z,s,c,blocks,self))','  if(window.__side&&isMouse(self.k))sides.splice(0,2,sides.find(s=>s.endsWith(window.__side)));   // 시험용: 좌우 번갈아\n  return sides.find(s=>nutRoom(x,z,s,c,blocks,self))');
    one('</body>',`<script type="module">if(decodeURIComponent(location.hash)==='#쥐돌이'){let free=0,hi=false;setInterval(()=>{const d=window.__dbg,c=d?.cats.find(c=>c.art.id==='gon');if(!hi&&document.querySelector('#welcome[open]')){hi=true;document.querySelector('#welcome .visit').click()}if(!window.__ok||!c?.code?.ready||document.querySelector('dialog[open]'))return;
  if(c.act||c.goal||c.want||c.hop){free=0;return}if(++free<6)return;free=0;const last=window.__last;window.__side=last?.endsWith('R')?'L':'R';const old=d.GIFTS.find(g=>g.owner===c.owner&&g.k==='mouse');if(d.placeGift('mouse',c)!==false){window.__last=window.__side;if(old)d.removeGift(old)}},400)}</script></body>`);
    // 노는 아이 앞을 다른 아이가 가리지 않게(t7f, output/곤지-놀이앞-비키기-수정.cjs)
    // 1. 달려가는 길의 가운데도 보여야 할 곳에 넣는다
    one("return [[seen(ex,ez,...p.body),ez],...at?[[seen(...at,.85,1.7),at[1]]]:[]]};",
"const n=at?Math.max(1,Math.ceil(Math.hypot(ex-at[0],ez-at[1])/1.2)):0;   // 달려갈 길도 1.2마다 본다\n  return [[seen(ex,ez,...p.body),ez],...Array.from({length:n},(_,i)=>{const x=at[0]+(ex-at[0])*i/n,z=at[1]+(ez-at[1])*i/n;return [seen(x,z,.85,1.7),z]})]};");
    // 2. 다가갈 때부터, 붐비는 아이도, 놀이가 끝날 때까지 기다린다. 이미 가리고 있으면 지나 나온다
    one("if(!c.goal&&cats.some(o=>o!==c&&o.act?.nut)){","const shows=c.goal?[]:cats.filter(o=>o!==c&&nutPlay(o));if(shows.length){");
    one("if(at(0)<=.15&&at(.3)>.15&&!crowded(c)){if(c.cush!=null)releaseBed(c);c.via=null;c.state='idle';setPose(c,'sit');c.t=rr(2,4);continue}}",
"if(at(0)<=.15&&at(.3)>.15){if(c.cush!=null)releaseBed(c);c.via=null;c.state='idle';setPose(c,'sit');c.t=Math.max(...shows.map(o=>o.act?o.act.dur-o.act.t:1.5),0)+rr(.4,1.4);continue}}");
    // 3. 도착했을 때 누가 앞을 지나고 있으면 지나갈 때까지 최대 4초 기다렸다 달린다
    one("if(!c.via && c.goal && d<.05){startAct(c)}","if(!c.via && c.goal && d<.05){if(chaser(c.goal.k,c)&&(c.showWait=(c.showWait||0)+dt)<4&&nutCovered(c))continue;c.showWait=0;startAct(c)}");
    one("/* 이 자리에 머물면 놀고 있는 곤지를 가리는 정도 */","const nutCovered=c=>{const s=nutPlay(c);return !!s&&cats.some(o=>o!==c&&o.onCush==null&&nutHide(s,seen(o.x,o.z,...(o.state==='walk'?WALK:BODY)),o.z)>.2)};\n/* 이 자리에 머물면 놀고 있는 곤지를 가리는 정도 */");
    // 4. 톡톡 안내는 안내받는 아이를 일어나지 못하게 붙잡는다. 놀이 동안에는 쉬어서 앞에 앉은 아이가 비킬 수 있게 한다
    one("tapHint.look(cats.some(c=>c.petted>0))","tapHint.look(cats.some(c=>c.petted>0||nutPlay(c)))");
  }
  return t}
module.exports={lay,patch,ral};
