// 어떤 그림이 기준과 같다고 확인됐는지 한 장씩 적는 장부.
//   node scripts/art-ledger.cjs                                    현황을 보고, 통과하지 않은 그림이 있으면 실패(1)로 끝난다
//   node scripts/art-ledger.cjs --pass jam 45,46 --by t6y --proof <근거 파일> --parts <부위.json> --seen 얼굴,무늬,털,치수,이음새,재생
//   node scripts/art-ledger.cjs --fail gon 73,74 --why "든 앞팔에 검은 띠"
//   node scripts/art-ledger.cjs --gate                             새로 넣거나 바꾼 그림이 해상도 미달이면 실패(1). 이미 있던 미달은 남은 장수만 알린다(12-21 가나 님)
//   합성 원본과 새 아이는 --measure <실측.json>도 필요하다. [{id, n, headPx, refHead}], 귀 끝~턱의 저장 픽셀과 기준 높이.
//   소품 동작의 합성 원본은 컷 번호 대신 scratch·bowl·churu·nut, 새 아이 첫 모습은 아이 자리에 coats, 컷 자리에 파일 이름을 쓴다.
// 저장 크기가 화면의 3.2배보다 작으면 통과로 적히지 않는다. 번호가 있는 컷은 부위별 치수(scripts/check-cat-parts.cjs)도 모두 맞아야 한다.
// 통과는 여섯 가지를 모두 본 경우에만 적힌다. 그림, 표시 크기와 발선·색 보정, 기준 그림, 근거·치수 파일, 치수를 잰 그림, 재생 코드, 그 자세의 눈·귀·꼬리 좌표 중 하나라도 바뀌거나 없어지면 그 컷은 '미확인'으로 돌아간다.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const sharp=require('sharp');
const {check:checkParts,samePicture}=require('./check-cat-parts.cjs');
const root=path.join(__dirname,'..'),file=path.join(root,'docs/art-ledger.json');
const names={jam:'잼잼',gon:'곤지',ses:'쎄쎄',ral:'랄'},groups={...names,coats:'새 아이'};
const digest=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex').slice(0,16);
const isFile=f=>fs.existsSync(f)&&fs.statSync(f).isFile();
// 재생 결과를 바꾸는 코드. 바뀌면 재생을 다시 봐야 한다.
const playback=id=>crypto.createHash('sha256').update(['public/nyangdongsan.html',...['art','seated','gift-acts',...(id==='coats'?['guest-motion','guest-poses','portrait']:[])].map(n=>`public/meadow/${n}.js`)].map(f=>isFile(path.join(root,f))?digest(path.join(root,f)):'없음').join()).digest('hex').slice(0,16);
// 시트를 묶을 때 쓴 원본의 지문. 기록이 없거나 칸 자리가 다르면 null이다.
const packs=path.join(root,'output/12-17-검수/22-그루밍-엎드림/식빵/묶음기록.json');
const packed=c=>{
  const cell=isFile(packs)&&c.image?JSON.parse(fs.readFileSync(packs,'utf8'))[digest(c.image)]?.cells[c.n]:null;
  return cell&&cell.box.join()===c.box.join()?cell.source:null;
};
const heads={jam:96,gon:100,ses:94,ral:88};
const listMin=106*3;   // 카드 얼굴 높이(park.css #face) × 휴대폰 3배 화면. 목록이나 카드의 그림을 키우면 함께 바꾼다
const checks=['얼굴','무늬','털','치수','이음새','재생'];
const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
const motions={
  '앉기':[0,16,70,71,72],'걷기':[...range(40,43),105,109,113,...range(120,167)],'엎드려 쉬기':[1,17,80,81],
  '말고 자기':[2,82],'그루밍':[...range(45,48),...range(73,76),...range(83,86)],'기지개':[11,27],
  '사냥·쥐돌이':[8,9,10,23,...range(36,39)],'물':[12],'츄르':[13,33],'스크래쳐':[49,50,52,65],'땅콩':[...range(53,64)]
};
const motionOf=n=>Object.keys(motions).find(k=>motions[k].includes(n))??'그 밖';
const args=process.argv.slice(2),option=k=>{const i=args.indexOf('--'+k);return i<0?null:args[i+1]};

const base=id=>digest(path.join(root,`docs/assets/기준그림-${names[id]??'네아이'}.png`));

// frames의 여덟째 칸. [시트 x,y,폭,높이, 셀 x,y] 두 조각을 1:1로 붙인 뒤 셀 전체를 반전한다.
// 셀에 빈 여백이 있으므로 시트에서 셀 크기만큼 한 번에 잘라 비교할 수 없다.
function splitCell(key,frame,{data,info}){
  const [x,y,w,h,bw,bh,,split]=frame;
  const bad=why=>{throw Error(key+' 분할 그림 오류: '+why)};
  if(x!==0||y!==0||![w,h].every(v=>Number.isInteger(v)&&v>0&&v<=4096)||
     ![bw,bh].every(v=>Number.isFinite(v)&&v>0))bad('셀 크기');
  if(frame.length!==8||!Array.isArray(split?.parts)||split.parts.length!==2||
     Object.keys(split).some(k=>k!=='parts'&&k!=='flip')||
     (split.flip!==undefined&&typeof split.flip!=='boolean'))bad('두 조각과 반전 정보 필요');
  const cell=Buffer.alloc(w*h*4);
  const alpha=(x,y)=>data[(y*info.width+x)*4+3];
  for(const part of split.parts){
    if(!Array.isArray(part)||part.length!==6||!part.every(Number.isInteger))bad('조각은 1:1 좌표 여섯 개만 허용');
    const [sx,sy,pw,ph,dx,dy]=part;
    if(Math.min(sx,sy,dx,dy)<0||pw<=0||ph<=0||sx+pw>info.width||sy+ph>info.height||dx+pw>w||dy+ph>h)bad('시트 또는 셀을 벗어남');
    // 묶을 때 조각 둘레에 둔 투명 여백까지 본다. 한쪽 다리만 짧게 잘라도 셀 전체의 배율은 같기 때문이다.
    for(let i=sx;i<sx+pw;i++){
      if((sy&&alpha(i,sy-1))||(sy+ph<info.height&&alpha(i,sy+ph)))bad('조각 위아래 잘림');
    }
    let visible=false;
    for(let row=0;row<ph;row++){
      if((sx&&alpha(sx-1,sy+row))||(sx+pw<info.width&&alpha(sx+pw,sy+row)))bad('조각 양옆 잘림');
      const from=((sy+row)*info.width+sx)*4;
      data.copy(cell,((dy+row)*w+dx)*4,from,from+pw*4);
      if(!visible)for(let i=from+3;i<from+pw*4;i+=4)if(data[i]){visible=true;break}
    }
    if(!visible)bad('빈 조각');
  }
  const [top,bottom]=split.parts;
  if(top[5]+top[3]!==bottom[5])bad('조각 경계가 맞지 않음');
  const seam=bottom[5]*w*4;
  let joined=false;
  for(let i=seam+3;i<seam+4*w;i+=4)if(cell[i]&&cell[i-4*w]){joined=true;break}
  if(!joined)bad('두 조각이 닿지 않음');
  if(split.flip){
    const pixels=new Uint32Array(cell.buffer,cell.byteOffset,w*h);
    for(let i=0;i<pixels.length;i+=w)pixels.subarray(i,i+w).reverse();
  }
  return cell;
}

async function cells(){
  const {sheets}=await import('data:text/javascript,'+encodeURIComponent(fs.readFileSync(path.join(root,'public/meadow/frames.js'),'utf8')));
  const {seatPoses}=await import('data:text/javascript,'+encodeURIComponent(fs.readFileSync(path.join(root,'public/meadow/seat-poses.js'),'utf8')));
  const poseOf=(id,n)=>seatPoses[id+n]?crypto.createHash('sha256').update(JSON.stringify(seatPoses[id+n])).digest('hex').slice(0,16):null;
  const all=[];
  // 화면에 그리는 배율은 art.js의 actorScale과 같게 읽는다.
  const art=fs.readFileSync(path.join(root,'public/meadow/art.js'),'utf8');
  const proportions=new Function('return '+art.match(/const proportions = (\{[\s\S]*?\n\});/)[1])();
  const actor=(id,n)=>{
    if(n>=100||(n>=40&&n<=43)||n===12)return 1;
    if(n>=70&&n<=72)n=0;
    else if((n>=73&&n<=76)||(n>=83&&n<=86))n=45;
    else if(n>=80&&n<=82&&id!=='jam')n=[1,17,2][n-80];
    return proportions[id][n]??1;
  };
  for(const [key,sheet] of Object.entries(sheets)){
    const id=key.split('-')[0];if(!names[id])continue;
    const image=path.join(root,'public/meadow',key+'.webp');if(!fs.existsSync(image)){
      for(const n of Object.keys(sheet.frames))all.push({key:`${key}#${n}`,id,n:+n,motion:motionOf(+n),sha:null,density:0});
      continue;
    }
    const raw=await sharp(image).ensureAlpha().raw().toBuffer({resolveWithObject:true});
    const {data,info}=raw;
    const hasParts=Object.values(sheet.frames).some(frame=>frame.length>7);
    for(const [n,frame] of Object.entries(sheet.frames)){
      const [x,y,w,h,bw,bh,delta,split]=frame;
      const scale=actor(id,+n),params=[w,h,bw,bh,scale,sheet.eyes?.[n]??null,sheet.footInsets?.[n]??null,delta??null];
      const divided=frame.length>7;
      if(hasParts&&!divided&&x===0&&y===0)throw Error(key+'#'+n+' 조각 좌표 누락');
      if(divided)params.push(split);
      const shape=JSON.stringify(params),hash=crypto.createHash('sha256').update(shape);
      if(divided){
        if(info.width!==sheet.width||info.height!==sheet.height)throw Error(key+' 시트 크기가 다릅니다.');
        hash.update(splitCell(key+'#'+n,frame,raw));
      }else{
        for(let r=0;r<h;r++)hash.update(data.subarray(((y+r)*info.width+x)*4,((y+r)*info.width+x+w)*4));
      }
      // 두 조각 모두 시트 1px = 셀 1px이다. 저장 밀도는 두 조각에 공통인 가로·세로 중 낮은 값이다.
      const density=1/(Math.max(bw/w,bh/h)*scale*.0131*155.4578516885812);
      all.push({key:`${key}#${n}`,id,n:+n,image,shape,pose:poseOf(id,n),box:[x,y,w,h],splitFrame:divided?frame:null,motion:motionOf(+n),sha:hash.digest('hex').slice(0,16),density});
    }
  }
  const whole=(id,n,motion,f)=>all.push({key:`${id}-${n}`,id,n,motion,image:f,sha:isFile(f)?digest(f):null,density:null});
  for(const id of Object.keys(names))for(const [n,motion] of [['scratch','스크래쳐'],['bowl','물'],['churu','츄르'],['nut','땅콩']])
    whole(id,n,motion+' 합성 원본',path.join(root,`public/meadow/${id}-${n}.webp`));
  const coats=path.join(root,'public/meadow/coats');
  for(const f of fs.readdirSync(coats).filter(f=>f.endsWith('.webp')))whole('coats',f.slice(0,-5),'새 아이 첫 모습',path.join(coats,f));
  // 초원용 큰 그림(rig)이 따로 있는 아이의 첫 모습은 목록과 카드에만 쓴다. 화면에서 가장 크게 쓰는 크기로 검사한다(12-23 가나 님, docs/verify.md#list-picture).
  const walker=path.join(root,'public/meadow/cat-meadow.js'),rigs=isFile(walker)?fs.readFileSync(walker,'utf8'):'';
  for(const c of all.filter(c=>c.id==='coats'&&c.sha)){
    const rig=rigs.match(new RegExp(`'coats/${c.n}':'([\\w-]+)'`))?.[1];
    if(rig&&isFile(path.join(root,`public/meadow/rig/${rig}.js`)))c.list=(await sharp(c.image).metadata()).height;
  }
  return all;
}

(async()=>{
  const ledger=fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):{};
  const every=await cells(),order=['hunt','walk2','walk','play','seat','loaf','rest','daily'];
  // 같은 번호가 여러 시트에 있으면 drawCat이 고르는 한 칸만 화면에 나온다. 나머지는 대기 그림이라 판정에서 뺀다.
  const rank=c=>order.indexOf(c.key.split('#')[0].split('-')[1]);
  const all=every.filter(c=>c.density===null||!every.some(o=>o.density!==null&&o.id===c.id&&o.n===c.n&&rank(o)<rank(c)));
  const mode=args.includes('--pass')?'pass':args.includes('--fail')?'fail':null;
  if(mode){
    const i=args.indexOf('--'+mode),id=args[i+1],list=(args[i+2]??'').split(',').filter(Boolean).map(n=>/^\d+$/.test(n)?+n:n);
    const targets=all.filter(c=>c.id===id&&list.includes(c.n));
    if(!groups[id]||!list.length||list.some(n=>!targets.some(c=>c.n===n)))throw Error('아이나 컷 번호가 없습니다: '+id+' '+list);
    if(targets.some(c=>!c.sha))throw Error('그림 파일이 없습니다: '+targets.filter(c=>!c.sha).map(c=>c.key).join(', '));
    let note;
    if(mode==='pass'){
      const proof=option('proof'),by=option('by'),seen=(option('seen')??'').split(',');
      const left=checks.filter(k=>!seen.includes(k));
      if(left.length)throw Error('아직 보지 않은 것: '+left.join(', ')+'. 통과로 적지 않았습니다.');
      if(!by||!proof||!isFile(path.join(root,proof)))throw Error('확인한 담당(--by)과 실제로 있는 근거 파일(--proof)이 필요합니다.');
      const low=targets.filter(c=>c.density!==null&&c.density<3.2);
      if(low.length)throw Error('저장 크기가 3.2배보다 작음: '+low.map(c=>`${c.key} ${c.density.toFixed(3)}배`).join(', ')+'. 통과로 적지 않았습니다.');
      note={state:'통과',by,proof,proofSha:digest(path.join(root,proof)),playback:playback(id)};
      const composed=targets.filter(c=>c.density===null);
      if(composed.length){
        const measure=option('measure');
        if(!measure||!isFile(path.join(root,measure)))throw Error('합성 원본과 새 아이는 저장 크기 실측 파일(--measure)이 필요합니다. 통과로 적지 않았습니다.');
        const rows=JSON.parse(fs.readFileSync(path.join(root,measure),'utf8'));
        for(const c of composed){
          const m=rows.find(r=>r.id===c.id&&r.n===c.n),ref=heads[c.id]??m?.refHead,{height}=await sharp(c.image).metadata();
          if(!(m?.headPx>0&&ref>0&&m.headPx<=height&&m.headPx/ref>=3.2))throw Error('귀 끝~턱 저장 크기가 3.2배보다 작거나 그림과 맞지 않음: '+c.key+'. 통과로 적지 않았습니다.');
        }
        Object.assign(note,{measure,measureSha:digest(path.join(root,measure))});
      }
      if(targets.some(c=>c.density!==null)){
        const parts=option('parts');
        if(!parts||!isFile(path.join(root,parts)))throw Error('부위별 치수 파일(--parts)이 필요합니다. 통과로 적지 않았습니다.');
        const rows=await checkParts(path.join(root,parts));
        const bad=[...new Set(targets.filter(c=>c.density!==null).map(c=>c.n))].filter(n=>!rows.some(r=>r.id===id&&r.n===n&&r.state==='맞음'));
        if(bad.length)throw Error('부위별 치수가 맞지 않거나 재지 않음: '+id+' '+bad.join(', ')+'. 통과로 적지 않았습니다.');
        for(const c of targets.filter(c=>c.density!==null)){
          const [x,y,w,h]=c.box;
          const cell=c.splitFrame
            ? splitCell(c.key,c.splitFrame,await sharp(c.image).ensureAlpha().raw().toBuffer({resolveWithObject:true}))
            : await sharp(c.image).extract({left:x,top:y,width:w,height:h}).ensureAlpha().raw().toBuffer();
          const png=rows.find(r=>r.id===id&&r.n===c.n).png;
          (note.measured??={})[c.key]={file:path.relative(root,png),sha:digest(png),shape:c.shape,pose:c.pose};
          if(/-(loaf|seat)#/.test(c.key)&&!packed(c))throw Error('시트를 묶은 기록이 없음: '+c.key+'. 제품반영.cjs로 다시 묶어 주세요. 통과로 적지 않았습니다.');
          if(packed(c)&&packed(c)!==digest(png))throw Error('치수를 잰 그림이 시트를 묶은 원본과 다름: '+c.key+'. 통과로 적지 않았습니다.');
          if(!await samePicture(png,cell,w,h))throw Error('치수를 잰 그림과 제품에 들어간 그림이 다름: '+c.key+'. 통과로 적지 않았습니다.');
        }
        Object.assign(note,{parts,partsSha:digest(path.join(root,parts))});
      }
    }else{
      if(!option('why'))throw Error('무엇이 다른지(--why) 적어 주세요.');
      note={state:'다름',why:option('why')};
    }
    const {measured,...common}=note;
    for(const c of targets)ledger[c.key]={...common,...(measured?.[c.key]?{measured:measured[c.key]}:{}),sha:c.sha,base:base(c.id),on:new Date().toLocaleDateString('sv-SE')};
    fs.writeFileSync(file,JSON.stringify(Object.fromEntries(Object.entries(ledger).sort()),null,1)+'\n');
  }
  // 시트를 다시 묶으면 압축 때문에 픽셀이 조금 달라진다. 비슷한 정도로는 고친 그림을 가려낼 수 없으므로, 묶은 기록에서 이 시트의 이 칸이 잰 원본으로 만들어졌을 때만 잇는다.
  const repacked=new Set();
  for(const c of all){
    const l=ledger[c.key],m=l?.measured;
    if(l?.state!=='통과'||!c.sha||l.sha===c.sha||!m?.shape||m.shape!==c.shape)continue;
    const png=path.join(root,m.file);if(!isFile(png)||digest(png)!==m.sha)continue;
    if(packed(c)===m.sha)repacked.add(c.key);
  }
  const bases=Object.fromEntries(Object.keys(groups).map(id=>[id,base(id)]));
  const code=Object.fromEntries(Object.keys(groups).map(id=>[id,playback(id)]));
  const state=c=>{
    if(c.list)return c.list>=listMin?'통과':'다름';
    const l=ledger[c.key];
    if(!l||!c.sha||(l.sha!==c.sha&&!repacked.has(c.key))||l.base!==bases[c.id])return '미확인';
    if(l.state!=='통과')return l.state;
    const kept=(f,sha)=>!!f&&isFile(path.join(root,f))&&digest(path.join(root,f))===sha;
    if(l.playback!==code[c.id])return '미확인';
    if((l.measured?.pose??null)!==(c.pose??null))return '미확인';
    if(c.density===null?!kept(l.measure,l.measureSha):!kept(l.measured?.file,l.measured?.sha))return '미확인';
    const proof=path.join(root,l.proof),parts=l.parts&&path.join(root,l.parts);
    if(c.density!==null&&!(parts&&isFile(parts)&&digest(parts)===l.partsSha))return '미확인';
    return isFile(proof)&&digest(proof)===l.proofSha&&(c.density===null||c.density>=3.2)?'통과':'미확인';
  };
  // 이미 있던 미달은 지문을 적어 두고, 그 밖의 미달은 제품에 들어오지 못하게 한다. 목록은 처음 한 번만 만들고 늘리지 않는다.
  if(args.includes('--gate')){
    const missing=all.filter(c=>!c.sha);
    if(missing.length)throw Error('그림 파일이 없습니다: '+missing.map(c=>c.key).join(', '));
    const short=all.filter(c=>c.sha&&(c.density===null?state(c)!=='통과':c.density<3.2));
    if(!ledger._known){ledger._known=Object.fromEntries(short.map(c=>[c.key,c.sha]));fs.writeFileSync(file,JSON.stringify(Object.fromEntries(Object.entries(ledger).sort()),null,1)+'\n')}
    const fresh=short.filter(c=>ledger._known[c.key]!==c.sha);
    console.log(`해상도 미달로 남은 그림 ${short.filter(c=>c.density!==null).length}장 · 실측이 없는 합성 원본·새 아이 ${short.filter(c=>c.density===null).length}장`);
    if(fresh.length)console.error('새로 넣거나 바꾼 그림이 기준에 못 미칩니다. 제품에 넣지 마세요: '+fresh.map(c=>`${c.key} ${c.list?'높이 '+c.list+'px(목록 그림 기준 '+listMin+'px)':c.density===null?'실측·통과 기록 없음':c.density.toFixed(3)+'배(기준 3.2배)'}`).join(', '));
    process.exitCode=fresh.length?1:0;return;
  }
  const rows=[...new Set([...Object.keys(motions),'그 밖',...all.map(c=>c.motion)])].map(m=>{
    const row={동작:m};
    for(const [id,name] of Object.entries(groups)){
      const own=all.filter(c=>c.id===id&&c.motion===m);if(!own.length)continue;
      const count=k=>own.filter(c=>state(c)===k).length;
      row[name]=`통과 ${count('통과')} · 다름 ${count('다름')} · 미확인 ${count('미확인')}`;
    }
    return row;
  }).filter(r=>Object.keys(r).length>1);
  console.table(rows);
  const open=all.filter(c=>state(c)!=='통과'),soft=all.filter(c=>c.density!==null&&c.density<3.2);
  const wrong=open.filter(c=>state(c)==='다름').length;
  console.log(`전체 ${all.length}장 · 통과 ${all.length-open.length} · 다름 ${wrong} · 미확인 ${open.length-wrong} · 저장 크기 3.2배 미만 ${soft.length} · 화면에 안 나오는 대기 그림 ${every.length-all.length}`);
  process.exitCode=open.length||!all.length?1:0;
})().catch(e=>{console.error(e.message);process.exitCode=2});
