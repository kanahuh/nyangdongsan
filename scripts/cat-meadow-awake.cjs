// 12-28 t7m 요청(t76): 다음 자세 그림이 늦으면 네 아이가 눈을 반쯤 감은 채 멈춰 있었다(4Mbps에서 최대 37초)
// 기다리는 동안 앞 그림을 계속 그려 눈을 뜨고 평소처럼 깜빡인다. 그림이 준비되면 눈을 감고, 다 감은 순간에 바꾼 뒤 다시 뜬다
// 기다리는 동안 c.frame은 앞 자세 그대로 둔다. 그래야 기지개와 세수의 시간이 먼저 흘러가지 않는다. 그림이 제때 오면 전과 똑같이 그린다
// 새 아이(cat-meadow.js)는 그림을 다 받은 뒤에 자세를 바꾸므로 해당하지 않는다. cat-meadow.cjs의 patch와 같은 꼴이고 맨 나중에 얹는다
const edits=[
 ["petAt=null,petKey=null,drawnAt=-1,","petAt=null,petKey=null,late=false,eyeNow=0,drawnAt=-1,"],
 ["      let p=urgent(get(key,time),0,time);ahead(key,time);sweep(time);\n",
`      const eyed=/^(walk|sit|loaf)[FBRL]/,calmly=!s0&&!going&&!shell&&!c.hop&&!c.wink,before=()=>calmly&&eyed.test(drawnKey)&&open.get(drawnKey)?.ready?open.get(drawnKey):null;let stayed=false;
      const again=()=>{key=drawnKey;stayed=true;s={t,ear:earAt(t),es:earSide(t),blink:eyeNow,...key.startsWith('walk')?{p:c.step/stride,a:amount,low:0}:{}}};   // 앞 그림을 그 자리에서 이어 그린다
      let p=urgent(get(key,time),0,time);ahead(key,time);sweep(time);
      if(!calmly)late=false;
      else if(late&&p?.ready){
        const q=key!==drawnKey&&before();if(q&&eyeNow<1)eyeNow=Math.min(1,eyeNow+dt/.11);
        if(q&&eyeNow<1){again();p=q;p.used=time}else late=false;
      }
`],
 ["        if(!q?.ready)return !p||p.failed||lost.has(key)?false:null;   // 받는 중에는 앞 그림을 둔다. 옛 그림으로 넘기지 않는다\n        p=q;key=was;p.used=time;\n      }else held=null;\n",
`        const wait=p&&!p.failed&&!lost.has(key)?before():null;
        if(wait&&(!q?.ready||was===drawnKey)){const rests=!!q?.ready;late=true;eyeNow=Math.max(blinkAt(t),eyeNow-dt/.17);again();stayed=!rests;p=wait;p.used=time}
        else{
        if(!q?.ready)return !p||p.failed||lost.has(key)?false:null;   // 받는 중에는 앞 그림을 둔다. 옛 그림으로 넘기지 않는다
        p=q;key=was;p.used=time;}
      }else held=null;
      if(!late&&calmly&&s.blink!=null){eyeNow=key===drawnKey||eyeNow>s.blink?Math.max(s.blink,eyeNow-dt/.17):s.blink;s.blink=eyeNow}   // 바꾼 뒤에는 감은 눈에서 이어 뜬다
`],
 ["c.seatedStart=null;c.frame=frame;","c.seatedStart=null;if(!stayed)c.frame=frame;"],
 ["      if(!key){\n        frame=frameFor(c,time);","      const s0=!!s;\n      if(!key){\n        frame=frameFor(c,time);"]];
exports.patch=(file,text)=>{
  if(file!=='meadow/gon-code.js')return text;
  for(const [a,b] of edits){const n=text.split(a).length-1;if(n!==1)throw Error('눈 뜨고 기다리기 '+n+'곳(한 곳이어야 함): '+a.trim().slice(0,70));text=text.replace(a,()=>b)}
  return text;
};
