// 캣타워에 오르기 직전과 내려오기 직전에 몸을 살짝 낮춘다(12-28 가나 님 결정). patch(file,text)
// 새 그림 없이 걷는 그림의 관절을 쓴다: 어깨와 엉덩이를 내리면 무릎과 팔꿈치가 접히고 발은 제자리에 남는다. 그림을 누르거나 늘이지 않는다.
// 얼마나 낮출지(0~1)는 cat-meadow-tower.cjs의 climb이 c.hop.low에 적는다
const DROP=28;   // 가장 낮을 때 내려가는 높이. 귀 끝까지의 키를 300으로 본 값
exports.patch=(file,text)=>{
  let t=text;const one=(a,b)=>{const n=t.split(a).length-1;if(n!==1)throw Error('몸 낮추기 '+file+' '+n+'곳: '+a.slice(0,80));t=t.split(a).join(b)};
  if(/^meadow\/(gon|jam|ses|ral)\/walk[LR](45)?\.js$/.test(file)){   // 네 아이의 옆·45° 걷기
    one("function legAt(F,id,u,up){","let LOW=0;   // 어깨와 엉덩이를 내린 만큼(원화 픽셀)\nfunction legAt(F,id,u,up){");
    one("  const c=(R[2][0]-R[0][0])*(R[1][1]-R[0][1])","  top[1]+=LOW;\n  const c=(R[2][0]-R[0][0])*(R[1][1]-R[0][1])");
    one("function gait(F,phase,amount){","function gait(F,phase,amount){amount*=1-LOW/("+DROP+"*F.k);");   // 낮출수록 네 발을 모두 디딘다
    one("m.v.forEach((o,n)=>{let x=o.x,y=o.y;","m.v.forEach((o,n)=>{let x=o.x,y=o.y+LOW;");
    one("y+=(q[1]-o.y)*w[2]","y+=(q[1]-o.y-LOW)*w[2]");
    one("window.shot=h=>{h=new URLSearchParams(h);","window.shot=h=>{h=new URLSearchParams(h);LOW="+DROP+"*FIT.k*(+h.get('low')||0);");
  }else if(file==='meadow/gon-code.js')one("s={p:c.step/stride,a:amount,t,...ear,blink}","s={p:c.step/stride,a:amount,t,...ear,blink,low:c.hop?.low??0}");
  else if(file==='meadow/cat-meadow.js')one("      for(const m of all)m.visible=false;\n","      if(R.crouch)R.crouch(s,c.hop?.low??0,c.step/cycle(R.rig)+(flip<0?.5:0),amount);\n      for(const m of all)m.visible=false;\n");
  else if(/^meadow\/rig\/[\w-]+\.js$/.test(file)){   // 새 아이의 옆·45° 걷기. 다리 계산이 두 그림에 한 번씩 들어 있다
    const all=(a,b,n)=>{const got=t.split(a).length-1;if(got!==n)throw Error('몸 낮추기 '+file+' '+got+'곳(예상 '+n+'): '+a.slice(0,80));t=t.split(a).join(b)};
    const kinds=t.split("state:(p,a,t,ear,k)=>({legs:").length-1;
    for(const w of ['walk','diag'])t=t.split("state:(p,a,t,ear,k)=>({legs:"+w+"(CAT,p,a),tail:t,ear,blink:k})").join("state:(p,a,t,ear,k)=>({legs:"+w+"(CAT,p,a),tail:t,ear,blink:k}),\n  crouch(s,low,p,a){s.low="+DROP+"*Math.min(1,CAT.hipY/169)*low;if(low)s.legs=sink("+w+"(CAT,p,a*(1-low)),s.low)}");
    all("function pose(m,s){const J=s.legs,D={};","function sink(legs,low){const o={};for(const id in legs){const [top,mid,down,paw]=legs[id],r=REST[id],l=[top,mid,down],L=[0,1].map(i=>Math.hypot(l[i+1][0]-l[i][0],l[i+1][1]-l[i][1])),q=[top[0],top[1]-low],side=Math.sign((r[2][0]-r[0][0])*(r[1][1]-r[0][1])-(r[2][1]-r[0][1])*(r[1][0]-r[0][0]))||1;o[id]=[q,joint(q,down,L[0],L[1],side),down,paw]}return o}\nfunction pose(m,s){const LOW=(s.low||0)*K,J=s.legs,D={};",kinds);
    all("m.v.forEach((o,k)=>{let x=o.x,y=o.y;\n    for(const [id,w] of o.legs)","m.v.forEach((o,k)=>{let x=o.x,y=o.y+LOW;\n    for(const [id,w] of o.legs)",kinds);
    all("x+=(q[0]-o.x)*w[2];y+=(q[1]-o.y)*w[2]}","x+=(q[0]-o.x)*w[2];y+=(q[1]-o.y-LOW)*w[2]}",kinds);
  }
  return t;
};
