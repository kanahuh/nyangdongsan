// 네 아이가 쉬다가 물을 마실 때 옛 그림이 나오던 것(12-29, t76)
// 쉬는 동안 걷기 그림이 메모리에서 비워지면 code.ready가 거짓이 된다. 그때 컵을 놓으면 새 물 마시기 그림이 있어도 옛 그림을 골랐다
// 새 그림을 한 번이라도 열었는지(code.live)로 정한다. 설 자리(sipOf)와 비워 둘 컵 둘레(nearCup)를 함께 바꾼다
// cat-meadow.cjs의 patch와 같은 꼴: patch(file,text)
const edits={'nyangdongsan.html':[
 ["!g.e&&c?.code?.ready&&c.code.sips?","!g.e&&c?.code?.live&&c.code.sips?"],
 ["!e&&(c=>!!(c?.ready&&c.sips))","!e&&(c=>!!(c?.live&&c.sips))"]]};
exports.patch=(file,text)=>{for(const [a,b] of edits[file]||[]){if(text.split(a).length!==2)throw Error('물 마시기 조건을 넣을 자리가 다름 '+file+': '+a);text=text.replace(a,()=>b)}return text};
