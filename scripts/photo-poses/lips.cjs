// 사진 아이의 입꼬리 자리. 식빵과 잠은 틀의 얼굴을 그대로 쓰므로 틀에서 잰 값이고, 정면은 사진마다 입이 달라 입선을 따라가며 잰다
const sharp=require('sharp');
const FIXED={식빵:[[1172,470,39,11,0],[1260,462,26,7.5,0]],잠:[[936,668,46,8,8],[1038,707,46,10,8]]};
// 코 아래에서 양옆으로 가장 짙은 가로선을 한 줄로 잇고, 선이 옅어져 끝나는 곳을 입꼬리로 본다
async function front(file){
  const X=512,A=14,B=96,Y0=470,Y1=550,l=X-B-4,t=Y0-14,w=2*B+8,h=Y1-Y0+28;
  const d=await sharp(file).flatten({background:'#cfdccb'}).extract({left:l,top:t,width:w,height:h}).greyscale().blur(1.4).raw().toBuffer({resolveWithObject:true}).then(o=>({b:o.data,c:o.info.channels}));
  const at=(x,y)=>d.b[((y-t)*w+x-l)*d.c],R=(x,y)=>Math.min(at(x,y-8),at(x,y+8))-at(x,y),n=Y1-Y0;
  const trace=s=>{const C=[],P=[];for(let i=A;i<=B;i++){const r=[],p=[];for(let j=0;j<n;j++){let b=C.length?-1e9:0,q=j;if(C.length)for(let e=-1;e<=1;e++){const v=C.at(-1)[j+e];if(v!==undefined&&v-.6*Math.abs(e)>b){b=v-.6*Math.abs(e);q=j+e}}r.push(b+Math.max(-3,R(X+s*i,Y0+j)));p.push(q)}C.push(r);P.push(p)}
    let j=C.at(-1).indexOf(Math.max(...C.at(-1)));const y=[];for(let i=B-A;i>=0;i--){y[i]=Y0+j;j=P[i][j]}
    const v=y.map((q,i)=>R(X+s*(i+A),q)),m=v.map((_,i)=>{const a=v.slice(Math.max(0,i-3),i+4);return a.reduce((p,c)=>p+c,0)/a.length}),top=[...m].sort((a,b)=>b-a)[8];
    let e=20;while(e<m.length-1&&m[e+1]>top*.3)e++;return {x:X+s*(e+A),y:y[e],top:+top.toFixed(1),e}};
  const L=trace(-1),Q=trace(1),bad=[];
  if(Math.min(L.top,Q.top)<4)bad.push('입선이 옅음');if(Math.abs(L.y-Q.y)>9)bad.push('좌우 높이가 다름');if(Math.abs(L.x+Q.x-2*X)>24)bad.push('좌우 폭이 다름');for(const o of [L,Q])if(Math.abs(o.x-X)<44||Math.abs(o.x-X)>88)bad.push('입꼬리 자리가 벗어남');
  return {lips:[L,Q].map(o=>[o.x,o.y,43,12,0]),bad,top:[L.top,Q.top]}}
module.exports={FIXED,front};
