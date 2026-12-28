// 12-28 가나 님 지적: 랄이 웅크릴 때 예전 그림이 보인다. 새 그림이 1.5초 넘게 늦으면 옛 그림으로 넘어가던 것을,
// 쉬는 자세(앉기·식빵·웅크리기)에서는 새 그림이 올 때까지 방금 보이던 새 그림을 그대로 잇는다. 네 아이 모두에 해당한다.
// 새 그림을 끝내 못 열었을 때(failed)만 옛 그림을 쓴다. cat-meadow.cjs의 patch와 같은 꼴: patch(file,text)
// 이어 그릴 쉬는 그림이 없으면(서 있다가 바로 웅크릴 때) 앞 그림을 멈춰 두고 기다린다. 받기가 20초 넘게 걸리면 옛 그림을 쓴다
const swaps=[
["const q=going&&time-held<2&&!p?.failed&&drawnKey.startsWith('walk')?open.get(drawnKey):null;",
 "const rest=/^(sit|loaf|curl)[FRL]$/,still=!going&&!kind&&rest.test(key)&&p&&!p.failed&&time-held<20,was=still?[drawnKey,'loaf'+key.at(-1)].find(k=>rest.test(k)&&open.get(k)?.ready):!p?.failed&&going&&time-held<2&&drawnKey.startsWith('walk')?drawnKey:null,q=was?open.get(was):null;"],
["if(!q?.ready)return !p||p.failed||c.drawn==null||going||time-held>1.5?false:null;\n        p=q;key=drawnKey;",
 "if(!q?.ready)return !p||p.failed||c.drawn==null||going||time-held>1.5&&!still?false:null;\n        p=q;key=was;"]];
exports.patch=(file,text)=>{
  if(file!=='meadow/gon-code.js')return text;
  for(const [a,b] of swaps){if(text.split(a).length!==2)throw Error('고칠 자리가 한 곳이 아님: '+a.slice(0,40));text=text.replace(a,()=>b)}
  return text;
};
