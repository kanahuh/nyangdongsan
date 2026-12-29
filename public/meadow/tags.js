// 이름표가 다른 아이의 얼굴과 이름을 가리지 않게 옆이나 한 줄 위로 비킨다. 그래도 가리면 날개를 접는다.
// 얼굴 자리 [왼쪽에서, 위에서, 너비의 절반]. 그림 폭과 높이에 대한 비율이고 자세 번호로 찾는다.
const spot = (value,...frames) => frames.map(n => [n,value]);
const range = (a,b) => Array.from({length:b-a+1},(_,i) => a+i);
const left = [.27,.18,.2], right = [.73,.18,.2], leftWalk = [.17,.24,.17], rightWalk = [.83,.24,.17];
const faces = Object.fromEntries([
  ...spot(right,0,16,72,45,46,47,48),...spot(left,70,73,74,75,76),...spot([.58,.18,.2],71,83,84,85,86),
  ...spot([.75,.33,.2],1,17,18,26),...spot([.24,.33,.2],80,81),...spot([.74,.52,.24],2,34),...spot([.27,.52,.24],82),
  ...spot(leftWalk,105,...range(128,143)),...spot(rightWalk,40,41,42,43,109,...range(120,127),...range(144,151)),
  ...spot([.5,.2,.36],113,...range(152,167)),
  ...spot([.68,.5,.2],13),...spot([.58,.4,.13],12),...spot([.71,.47,.13],49)   // 츄르(든 앞발까지), 물, 스크래쳐
]);
// 앉은 정면이 기본인 두 아이와, 누운 방향이 반대인 잼잼.
const own = {
  gon:Object.fromEntries([...spot([.61,.33,.16],13),...spot(leftWalk,101),...spot(rightWalk,100),
    ...spot([.5,.2,.36],117),...spot([.69,.37,.19],87,88,89),...spot([.75,.67,.21],90,91),
    ...spot([.31,.37,.19],92,93,94),...spot([.25,.67,.21],95,96)]),
  ral:Object.fromEntries(spot([.44,.18,.2],0,16)),
  jam:Object.fromEntries([...spot([.45,.18,.24],0,16,45,46,47,48),...spot(right,83,84,85,86),
    ...spot([.17,.33,.18],1,17),...spot([.82,.33,.18],80,81),...spot([.24,.55,.24],2),...spot([.72,.55,.24],82),
    // 꼬리를 곧게 세우고 걸어서 머리가 그림의 30% 아래에 있다
    ...spot([.2,.44,.2],105,...range(128,143)),...spot([.8,.44,.2],109,...range(120,127),...range(144,151)),...spot([.5,.44,.4],113,...range(152,167))])
};
const area = (a,b) => Math.max(0,Math.min(a[2],b[2])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[3],b[3])-Math.max(a[1],b[1]));

// 코드로 움직이는 아이는 그린 화면에서 잰 얼굴 자리를 함께 준다
export const faceOf=(c,x,y,w,h)=>{const f=c.art.rig?.face??c.drawn?.face;return f?[x+f[0]*w,y+f[1]*h,x+f[2]*w,y+f[3]*h]:faceBox(c.art.id,c.frame,!!c.art.still,x,y,w,h);};
export function faceBox(id,frame,sitting,x,y,w,h) {
  const [u,v,r] = sitting && frame>=40 ? {40:[.88,.2,.14],100:[.12,.2,.14],108:[.84,.2,.18],104:[.16,.2,.18],113:[.5,.2,.24],114:[.76,.36,.15],115:[.24,.36,.15],118:[.7,.32,.17],120:[.84,.2,.18],121:[.16,.2,.18],119:[.3,.32,.17]}[frame] ?? [.5,.2,.36] : sitting ? [.5,.24,.24] : own[id]?.[frame] ?? faces[frame] ?? [.75,.25,.18];
  return [x+(u-r)*w,y+Math.max(0,v-.17)*h,x+(u+r)*w,y+(v+.15)*h];
}

// tags: {x,y: 비키기 전 이름표의 아래 가운데(자기 얼굴 위), k: 배율, full·slim: 날개를 편 폭과 접은 폭, h, face, word: 위에 뜬 ‘골골골골’의 글자 크기}
// 결과의 dx·dy는 화면 픽셀, fold는 날개를 접을지, quiet는 비켜도 얼굴이나 이름에 걸리는 글자를 잠시 숨길지.
// 앞서 고른 자리(was)를 조금 더 좋게 봐서 왔다 갔다 하지 않는다.
export function placeTags(tags,width=globalThis.innerWidth ?? Infinity) {
  const put = (t,to) => {
    const x = t.x+to.dx, y = t.y+to.dy, name = t.slim*t.k/2, half = to.fold ? name : t.full*t.k/2, top = y-t.h*t.k;
    return {name:[x-name,top,x+name,y],all:[x-half,top,x+half,y],word:[x-t.word*2.1,y-34*t.k-t.word*1.4,x+t.word*2.1,y-34*t.k]};
  };
  const share = (a,b) => area(a,b)/Math.max(1,Math.min((a[2]-a[0])*(a[3]-a[1]),(b[2]-b[0])*(b[3]-b[1])));
  const still = {dx:0,dy:0,fold:false,quiet:false};
  const spots = tags.map(t => t.was ?? still), boxes = tags.map((t,i) => put(t,spots[i]));
  const near = tags.map((t,i) => tags.map((_,j) => j).filter(j => j!==i && Math.abs(tags[j].x-t.x)<260 && Math.abs(tags[j].y-t.y)<200));
  // 서로 비키면 자리가 달라지므로 세 번 돌아가며 고른다.
  for (let round=0;round<3;round++) tags.forEach((t,i) => {
    const reach = t.slim*t.k*.6, name = t.slim*t.k/2;
    // 화면 끝에 있는 아이의 이름은 어디로 비키든 화면 안에 둔다. 몸이 이미 화면 밖이면 따라가지 않는다.
    const inside = t.x>0 && t.x<width, low = inside ? name+4-t.x : -Infinity, high = inside ? width-name-4-t.x : Infinity;
    let best = null;
    for (const dy of [0,-t.h*t.k]) for (const fold of [false,true]) for (let step=-5;step<=5;step++) {
      const dx = Math.max(low,Math.min(high,step/5*reach));
      const to = {dx,dy,fold,quiet:false}, box = put(t,to);
      let cost = Math.abs(step)*.016+(fold ? .1 : 0)+(dy ? .12 : 0);
      if (t.was) cost += Math.abs(t.was.dx-dx)/reach*.03+(t.was.fold!==fold ? .05 : 0)+(t.was.dy===0===(dy===0) ? 0 : .08);
      for (const j of near[i]) {
        const face = tags[j].face, other = boxes[j];
        if (t.word && (share(box.word,face)>.1 || share(box.word,other.name)>.1)) to.quiet = true;
        cost += share(box.all,face)*3+share(box.name,other.name)*2+share(box.all,other.all)*.2;
        if (tags[j].word) cost += share(box.name,other.word)*.4;
        if (t.word) cost += share(box.word,other.name)*.4+(share(box.word,face)>.1 ? .3 : 0);
      }
      if (!best || cost<best.cost) best = {to,box,cost};
    }
    spots[i] = best.to;boxes[i] = best.box;
  });
  return spots;
}
