// 새 그림의 부위별 치수가 같은 방향 기준 그림과 맞는지 판정한다.
//   node scripts/check-cat-parts.cjs <부위.json>     하나라도 맞지 않거나 재지 않았으면 실패(1)
// 부위.json: {id, ref:{n, parts}, cuts:[{n, file, parts, hidden:{부위:{why, cut}}}]}
// 가려진 부위는 까닭과, 같은 파일에서 그 부위를 재어 맞은 다른 컷 번호(cut)를 함께 적는다.
// 치수는 초원에 보이는 크기(bw·bh × 배율)로, 기준과 새 그림을 같은 방법으로 잰다. file은 투명 PNG다.
// 치수만 본다. 무늬, 털결, 이음새, 재생은 사람이 따로 봐야 한다.
const fs=require('node:fs'),path=require('node:path');
// 허용 차이. 귀 끝~턱·머리·몸통은 docs/verify.md §3, 나머지는 12월 21일 제안값이다.
const limits={
  '귀 끝~턱':.03,'정수리~턱':.05,'머리 폭':.05,'귀 끝 간격':.05,'몸통 폭':.05,'턱~앞발 바닥':.05,
  '디딘 앞다리 폭':.10,'앞발 폭':.10,'눈 너비':.10,'코 폭':.10,'꼬리 굵기':.10
};
const mayHide=['디딘 앞다리 폭','앞발 폭','눈 너비','코 폭','꼬리 굵기'];
// 12월 21일 현재 기준 자세 9장에서 잰 최댓값(어두움 21, 중간 -6, 밝음 -18)에 여유를 둔 제안값. 넘지 않아도 눈으로 본다.
const rimLimits={'어두운 털':30,'중간 털':10,'밝은 털':0};
// 몸을 낮춘 자세(엎드림·기지개)는 턱~앞발 바닥이 서기·앉기와 다를 수밖에 없다. cut.lowered={why, chin}에 까닭과
// 그 자세의 목표 높이를 적으면 그 값과 비교한다. 대신 어깨~골반과 앞다리 길이를 기준과 함께 재야 한다.
const whenLowered={'어깨~골반':.05,'앞다리 길이':.10};
const ok=v=>typeof v==='number'&&Number.isFinite(v)&&v>0;

function judge(ref,cut,others=[]){
  const wrong=[],missing=[],covered=[];
  const low=cut.lowered?.why?.trim()&&ok(cut.lowered.chin);
  for(const [part,limit] of Object.entries(low?{...limits,...whenLowered}:limits)){
    const a=low&&part==='턱~앞발 바닥'?cut.lowered.chin:ref[part],b=cut.parts?.[part];
    if(ok(a)&&ok(b)){const diff=b/a-1;if(Math.abs(diff)>limit+1e-9)wrong.push({part,ref:a,now:b,diff,limit});}
    else if(ok(a)&&mayHide.includes(part)&&cut.hidden?.[part]?.why?.trim()&&others.some(o=>{
      const v=o.parts?.[part];return o!==cut&&o.n!==cut.n&&o.n===cut.hidden[part].cut&&ok(v)&&Math.abs(v/a-1)<=limit+1e-9;
    }))covered.push(part);
    else missing.push(part);
  }
  const ratio=p=>p['머리 폭']/p['몸통 폭'];
  if([ref,cut.parts??{}].every(p=>ok(p['머리 폭'])&&ok(p['몸통 폭']))){
    const a=ratio(ref),b=ratio(cut.parts),diff=b/a-1;
    if(Math.abs(diff)>.05+1e-9)wrong.push({part:'머리 폭÷몸통 폭',ref:+a.toFixed(3),now:+b.toFixed(3),diff,limit:.05});
  }
  return {n:cut.n,state:wrong.length?'다름':missing.length?'미확인':'맞음',wrong,missing,covered};
}

// 좌우 윤곽의 반투명 화소가 바로 안쪽 털보다 얼마나 밝은가. 배경이 남으면 크게 나온다.
// 검은 털과 흰 털이 서로 상쇄하지 않게 안쪽 털의 밝기별로 나눈다.
function rim(d,w,h){
  const light=i=>.3*d[i]+.59*d[i+1]+.11*d[i+2],step=Math.max(2,Math.round(w/50));
  const sums=Object.fromEntries(Object.keys(rimLimits).map(k=>[k,[0,0]]));
  for(let y=Math.round(h*.05);y<h*.95;y++)for(const dir of [1,-1]){
    let x=dir>0?0:w-1;while(x>=0&&x<w&&d[(y*w+x)*4+3]<250)x+=dir;
    const q=x+dir*step;if(q<0||q>=w||d[(y*w+q)*4+3]<250)continue;
    const inside=light((y*w+q)*4),s=sums[inside<90?'어두운 털':inside<200?'중간 털':'밝은 털'];
    for(let k=x-dir;k>=0&&k<w&&d[(y*w+k)*4+3]>20;k-=dir){s[0]+=light((y*w+k)*4)-inside;s[1]++;}
  }
  // 눈선처럼 좁은 곳은 털이 아니다. 전체 표본의 10%가 안 되는 밝기 구간은 판정하지 않는다.
  const all=Object.values(sums).reduce((n,s)=>n+s[1],0);
  return Object.fromEntries(Object.entries(sums).filter(([,s])=>s[1]>30&&s[1]>=all*.1).map(([k,s])=>[k,Math.round(s[0]/s[1])]));
}

// 잰 그림(png)이 제품 시트의 그 칸과 같은 그림인가. 압축 차이만 허용한다.
async function samePicture(png,cell,w,h){
  const sharp=require('sharp');
  const {data,info}=await sharp(png).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  if(info.width!==w||info.height!==h)return false;
  let sum=0,count=0;
  for(let i=0;i<data.length;i+=4){
    if(!data[i+3]&&!cell[i+3])continue;
    count++;for(let k=0;k<3;k++)sum+=Math.abs(data[i+k]*data[i+3]-cell[i+k]*cell[i+3])/255;
    sum+=Math.abs(data[i+3]-cell[i+3]);
  }
  return count>0&&sum/count/4<=6;
}

async function check(file){
  const sharp=require('sharp');
  const data=JSON.parse(fs.readFileSync(file,'utf8'));
  if(!data.ref?.parts||!Array.isArray(data.cuts)||!data.cuts.length)throw Error('기준과 컷이 필요합니다: '+file);
  const rows=[];
  for(const cut of data.cuts){
    const row={id:data.id,...judge(data.ref.parts,cut,data.cuts)};
    const png=cut.file&&path.resolve(path.dirname(file),cut.file);
    if(png&&fs.existsSync(png)){
      row.png=png;
      const {data:px,info}=await sharp(png).ensureAlpha().raw().toBuffer({resolveWithObject:true});
      row.rim=rim(px,info.width,info.height);
      for(const [fur,now] of Object.entries(row.rim))if(now>rimLimits[fur]){row.wrong.push({part:'밝은 테두리('+fur+')',now,limit:rimLimits[fur]});row.state='다름';}
    }else{row.missing.push('그림 파일');if(row.state==='맞음')row.state='미확인';}
    rows.push(row);
  }
  return rows;
}

module.exports={judge,rim,check,samePicture,limits};
if(require.main===module)check(process.argv[2]).then(rows=>{
  for(const r of rows){
    console.log(`${r.id} #${r.n} ${r.state} · 테두리 ${r.rim?Object.entries(r.rim).map(e=>e.join(' ')).join(', '):'미확인'}`);
    for(const w of r.wrong)console.log('  다름 '+(w.ref?`${w.part} ${w.ref} → ${w.now} (${(w.diff*100).toFixed(1)}%, 허용 ±${w.limit*100}%)`:`${w.part} ${w.now} (허용 ${w.limit} 이하)`));
    if(r.missing.length)console.log('  미확인 '+r.missing.join(', '));
    if(r.covered.length)console.log('  가려짐 '+r.covered.join(', '));
  }
  process.exitCode=rows.every(r=>r.state==='맞음')?0:1;
}).catch(e=>{console.error(e.message);process.exitCode=2});
