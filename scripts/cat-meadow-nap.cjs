// 12-28 가나 님 승인(시험용 초원만, 운영 배포는 승인 전): 앉거나 걷다가 바로 웅크리지 않는다. 식빵으로 몇 초 쉬다가 눈을 감고 웅크려 잔다. 새 그림 없음
// 네 아이와 새 아이, 풀밭과 구름 방석에 모두 적용한다. 숨숨집은 그대로다. cat-meadow-bed.cjs를 얹은 뒤에 얹는다
const html=t=>{const one=(a,b)=>{const n=t.split(a).length-1;if(n!==1)throw Error('웅크리기 '+n+'곳: '+a.slice(0,90));t=t.replace(a,()=>b)};
one("function pick(c,first){",`/* 식빵으로 엎드려 졸다가 잠든다. nap은 이어서 웅크려 잘 시간 */
function doze(c,nap,loaf){if(c.art.rig&&!c.art.rig.loaf){setPose(c,'curl');c.t=nap;return}setPose(c,'loaf');c.nap=nap;c.t=loaf}
function pick(c,first){
  const nap=c.nap;c.nap=0;
  if(nap&&!first&&c.state==='idle'&&c.pose==='loaf'&&(c.onCush!=null||!crowded(c)||willDo(c))){setPose(c,'curl');c.t=nap;return}`);
one("setPose(c,rest);c.t=rest==='curl'?rr(14,24):rest==='loaf'?rr(9,16):rr(6,12);return}","if(rest==='curl')doze(c,rr(14,24),rr(4,7));else{setPose(c,rest);c.t=rest==='loaf'?rr(9,16):rr(6,12)}return}");
one("c.t=c.pose==='curl'?rr(30,60):rr(5,11)*P.rest*(1.6-c.mood*.6);","if(c.pose==='curl'&&!stay)doze(c,rr(30,60),rr(4,7));else c.t=rr(5,11)*P.rest*(1.6-c.mood*.6);");
one("c.cush=null;c.state='idle';c.t=rr(30,60);c.dir=c.slot?-1:1;setPose(c,'curl')})}","c.cush=null;c.state='idle';c.dir=c.slot?-1:1;doze(c,rr(30,60),rr(3,5))})}");
// 네 아이: 식빵에서 웅크릴 때 눈을 두 번 감던 것을 한 번으로. 이미 있는 .28초 동안 천천히 감고, 그 앞에 .21초를 덧붙이지 않는다(12-28)
one("c.poseHold=c.frame;c.transition=[[c.frame,.21],...(c.transition||[])];","c.poseHold=c.frame;const lie=n=>n===1||n===80;   /* 왼쪽 식빵은 80번이다 */\n    if(pose==='loaf'&&c.pose==='curl'&&lie(c.frame)&&lie(c.transition?.[0]?.[0]))c.transition=[[c.frame,c.transition[0][1]],...c.transition.slice(1)];else c.transition=[[c.frame,.21],...(c.transition||[])];");
return t};
module.exports={patch:(file,text)=>file==='nyangdongsan.html'?html(text):text};
