// 냥동산 기준판에서 읽은 2차원 길이. 마디별 방향만 바꾼다. 그림 생성이나 보간은 하지 않는다.
const fs=require('node:fs'),path=require('node:path'),{createHash}=require('node:crypto');
const table=require('../docs/cat-measurements.json');
const distance=([x,y],[u,v])=>Math.hypot(x-u,y-v);
const lengths=p=>p.slice(1).map((q,i)=>distance(p[i],q));
const sum=p=>lengths(p).reduce((x,y)=>x+y,0);
const sub=([x,y],[u,v])=>[x-u,y-v];
const add=([x,y],[u,v])=>[x+u,y+v];
const angle=degrees=>degrees*Math.PI/180;
const rotate=([x,y],deg)=>[x*Math.cos(angle(deg))-y*Math.sin(angle(deg)),x*Math.sin(angle(deg))+y*Math.cos(angle(deg))];
const at=(p,origin,deg)=>add(origin,rotate(sub(p,origin),deg));
const point=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite);
function reference(id){
 const c=table[id];
 if(!Object.hasOwn(table,id))throw Error('등록한 아이 코드가 필요합니다.');
 const bytes=fs.readFileSync(path.join(__dirname,'..',c.board));
 if(createHash('sha256').update(bytes).digest('hex')!==c.sha256)throw Error('확정판 변경. 기준점을 다시 대조하세요.');
 return c;
}
function skeleton(id){
 const {front:f,side:s}=reference(id);
 return {
  front:[...f.tips,...f.roots,f.crown,...f.eyes,f.nose,f.mouth,f.chin,...f.cheeks],
  head:[...s.tips,s.eye,s.nose,s.mouth,s.chin],
  trunk:[s.hip,s.shoulder],back:s.back,
  fore:[s.shoulder,s.elbow,s.wrist,s.forePaw],hind:[s.hip,s.knee,s.hock,s.hindPaw],
  tail:s.tail,foreWidth:s.foreWidth,hindWidth:s.hindWidth
 };
}
function metrics(id){
 const {front:f,side:s,H}=reference(id),g=skeleton(id);
 const earTop=Math.min(...f.tips.map(p=>p[1]));
 if(H!==f.chin[1]-earTop)throw Error('기준 높이와 귀·턱 좌표가 다릅니다.');
 const center=f.eyes[0].map((v,i)=>(v+f.eyes[1][i])/2);
 return {H,faceWidth:sum(f.cheeks),earHeight:f.roots.map((p,i)=>p[1]-f.tips[i][1]),
  earSpan:sum(f.tips),eyeSpan:sum(f.eyes),eyesBelowEar:center[1]-earTop,
  nose:sub(f.nose,center),mouth:sub(f.mouth,center),sideNose:sub(s.nose,s.eye),sideMouth:sub(s.mouth,s.eye),
  trunk:sum(g.trunk),back:sum(g.back),fore:lengths(g.fore),foreLength:sum(g.fore),
  hind:lengths(g.hind),hindLength:sum(g.hind),foreWidth:sum(g.foreWidth),hindWidth:sum(g.hindWidth),
  tail:lengths(g.tail),tailLength:sum(g.tail)};
}
// 관절마다 기준 자세에서 더 회전할 각도(도). 몸통이 회전하면 말단도 따라간다.
function pose(id,options={}){
 const g=skeleton(id),pivot=g.trunk[0],turn=options.trunk??0;
 for(const k of Object.keys(options)){
  if(!['head','trunk','fore','hind','tail'].includes(k))throw Error('지원하지 않는 변경 '+k);
  const a=options[k];
  if(['head','trunk'].includes(k)?!Number.isFinite(a):(!Array.isArray(a)||a.length!==g[k].length-1||!a.every(Number.isFinite)))
    throw Error(k+' 관절 각도를 확인하세요.');
 }
 const move=p=>at(p,pivot,turn);
 for(const k of ['head','trunk','back'])g[k]=g[k].map(move);
 g.head=g.head.map(p=>at(p,g.trunk[1],options.head??0));
 for(const k of ['fore','hind','tail']){
  const p=g[k],chain=[move(p[0])];let a=turn;
  for(let i=1;i<p.length;i++){
   a+=options[k]?.[i-1]??0;
   chain.push(add(chain.at(-1),rotate(sub(p[i],p[i-1]),a)));
  }
  if(k!=='tail')g[k+'Width']=g[k+'Width'].map(q=>add(chain.at(-1),rotate(sub(q,p.at(-1)),a)));
  g[k]=chain;
 }
 return g;
}
// 원근 투영 전 설계도만 검사한다. 실측 PNG의 투영 길이를 실제 마디 길이로 간주하지 않는다.
function checkPose(id,points){
 const original=skeleton(id),issues=[];
 for(const [k,p] of Object.entries(original)){
  const q=points?.[k];
  if(!Array.isArray(q)||p.length!==q.length||!q.every(point))throw Error(k+' 기준점 누락 또는 형식 오류');
  for(let j=1;j<p.length;j++)for(let i=['tail','fore','hind'].includes(k)?j-1:0;i<j;i++)
   if(Math.abs(distance(q[i],q[j])-distance(p[i],p[j]))>1e-6)issues.push(k+' '+i+'–'+j);
 }
 for(const [k,i] of [['fore',1],['hind',0]])if(distance(points[k][0],points.trunk[i])>1e-6)issues.push(k+' 연결');
 for(const k of ['back','tail'])for(const i of [0,1])
  if(Math.abs(distance(points[k][0],points.trunk[i])-distance(original[k][0],original.trunk[i]))>1e-6)issues.push(k+' 연결');
 for(const k of ['fore','hind'])for(const i of [0,1])
  if(Math.abs(distance(points[k+'Width'][i],points[k].at(-1))-distance(original[k+'Width'][i],original[k].at(-1)))>1e-6)issues.push(k+' 발 연결');
 for(const [i,q] of points.head.entries())if(Math.abs(distance(q,points.trunk[1])-distance(original.head[i],original.trunk[1]))>1e-6)issues.push('head 연결');
 return issues;
}
module.exports={metrics,reference,pose,checkPose};
if(require.main===module){
 try{
  const [id,mode,file]=process.argv.slice(2),read=()=>JSON.parse(fs.readFileSync(file,'utf8'));
  if(!id||!['--pose','--check',undefined].includes(mode))throw Error('node scripts/cat-pose.cjs jam|gon|ral [--pose 각도.json | --check 설계.json]');
  const result=mode==='--check'?{issues:checkPose(id,read())}:mode==='--pose'?pose(id,read()):metrics(id);
  console.log(JSON.stringify(result,null,2));
  if(result.issues?.length)process.exitCode=1;
 }catch(e){console.error(e.message);process.exitCode=2}
}
