import { randomUUID } from 'node:crypto';
import { spawn } from 'node:child_process';
import { closeSync, mkdirSync, openSync, writeFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { after } from 'next/server';
import sharp from 'sharp';
import { reply,foreign,uuid } from '../store.js';
import { browser, keyName, localEnabled, store, start, status, image, finish, cancel, book, booked, land, home } from './jobs.js';
import { generate } from './generator.js';
import { fast, affordable, generateFast } from './fast.js';
import { version } from './prompt.js';

// 시험용 초원(scripts/cat-meadow.cjs)은 같은 Mac의 다른 포트에서 이 창구를 부른다. 로컬 빠른 방식에서만 받는다.
const meadow=req=>fast()&&/^http:\/\/(127\.0\.0\.1|localhost):4310$/.test(req.headers.get('origin')??'');
const allowed=req=>localEnabled(req)&&(meadow(req)||!foreign(req));
const share=handler=>async req=>{
  const res=await handler(req);
  if(meadow(req)){
    res.headers.set('Access-Control-Allow-Origin',req.headers.get('origin'));
    res.headers.set('Access-Control-Allow-Credentials','true');
    res.headers.set('Access-Control-Allow-Methods','GET,POST,DELETE');
    res.headers.set('Vary','Origin');
  }
  return res;
};
const off=()=>reply({enabled:false},404);
const session=(job,code=200)=>reply({enabled:true,version,job},code);

export const GET=share(read), POST=share(create), DELETE=share(remove);
export const OPTIONS=share(req=>meadow(req)&&localEnabled(req)?new Response(null,{status:204}):off());

function read(req){
  if(!allowed(req))return off();
  if(req.nextUrl.searchParams.has('poses'))return progress(req.nextUrl.searchParams.get('poses'));
  if(req.nextUrl.searchParams.has('rig'))return rig(req.nextUrl.searchParams);
  const id=req.nextUrl.searchParams.get('image'), owner=browser(req);
  if(!owner && !id){
    const res=session(null);
    res.cookies.set(keyName,randomUUID(),{httpOnly:true,sameSite:'strict',path:'/api',maxAge:86400*7});
    return res;
  }
  const db=store();
  try{
    if(id){
      const png=uuid.test(id)&&image(db,owner,id);
      if(!png)return off();
      return new Response(png,{headers:{'Content-Type':'image/png','Cache-Control':'private,no-store',
        'X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':fast()?'cross-origin':'same-origin'}});
    }
    return session(status(db,owner));
  }finally{db.close();}
}

// 초원에 보이는 그림의 동작이 든 폴더. 실패한 뒤 다시 시도한 그림은 작업 번호가 달라 폴더도 다르다.
function folder(look){
  if(!fast()||!process.env.NYANG_PORTRAIT_RIGS||!uuid.test(look))return null;
  const db=store();
  try{
    const now=home(db,look);
    return now&&{...now,at:now.version&&join(process.env.NYANG_PORTRAIT_RIGS,now.version)};
  }finally{db.close();}
}
// 동작 묶음(움직임 코드와 그림). rig-loaf.js는 식빵만, rig.js는 걷기까지 든 묶음이다. 없으면 초원에서는 앉은 그림으로 남는다.
async function rig(q){
  const id=q.get('rig'),file=q.get('file')??'rig.js',at=folder(id)?.at;
  if(!at||!/^(rig(-loaf)?\.js|[a-zA-Z]+-[a-z]+\.webp)$/.test(file))return off();
  const body=await readFile(join(at,file)).catch(()=>null);
  if(!body)return off();
  return new Response(body,{headers:{'Content-Type':file.endsWith('.js')?'text/javascript; charset=utf-8':'image/webp',
    'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'cross-origin'}});
}

// 등록한 아이의 걷기·식빵을 뒤에서 만든다. 창을 닫아도 이어진다. 이 Mac의 codex가 그려 추가 비용이 없다.
function pose(db,id,version){
  const {NYANG_PORTRAIT_RIGS:rigs,NYANG_PORTRAIT_POSES:tool}=process.env;
  if(!fast()||!rigs||!tool)return;
  const row=db.prepare('SELECT picture,details FROM drawings WHERE id=?').get(id),look=JSON.parse(row?.details||'null')?.look;
  if(!look?.right_profile)return;
  const dir=join(rigs,version);
  mkdirSync(dir,{recursive:true,mode:0o700});
  writeFileSync(join(dir,'front.png'),row.picture);
  writeFileSync(join(dir,'look.json'),JSON.stringify({look}));
  const log=openSync(join(dir,'log.txt'),'w'),env={...process.env};
  delete env.OPENAI_API_KEY;
  spawn(process.execPath,[tool,join(dir,'front.png'),join(dir,'look.json'),dir],{detached:true,stdio:['ignore',log,log],env}).unref();
  closeSync(log);
}
async function progress(id){
  const kid=folder(id);
  if(!kid)return off();
  const {at,...where}=kid,now=at&&await readFile(join(at,'progress.json'),'utf8').then(JSON.parse).catch(()=>null);
  return reply(now?{...where,state:now.state,step:now.step,done:now.done,total:now.total,loaf:!!now.loaf,learned:now.learned}:where);
}

async function work(job,owner,photos,look){
  const db=store(),controller=new AbortController();
  const check=()=>{
    const current=status(db,owner);
    if(current?.id!==job.id || current.state!=='pending')controller.abort();
  };
  const monitor=setInterval(check,350);
  try{
    check();
    if(controller.signal.aborted)return;
    const result=await (fast()?generateFast:generate)(photos,controller.signal);
    if(controller.signal.aborted)return;
    if(!look)finish(db,job.id,result);
    else if(land(db,job.id,result))pose(db,look,job.id);
  }catch(error){
    if(!controller.signal.aborted){
      finish(db,job.id,null);
      console.warn('Local portrait failed', ['provider','format','auth','arguments','permission','alpha','output','picture','budget'].includes(error.message)?error.message:error.code||'processing');
    }
  }finally{
    photos.length=0;
    clearInterval(monitor);
    status(db,owner,Date.now());
    db.close();
  }
}

// 이름과 날짜. 운영에 열 때는 app/api/cats의 검사와 저장(한 트랜잭션)으로 옮긴다.
function guest(form){
  let p=null;
  try{p=JSON.parse(form.get('profile'));}catch{return null;}
  const {name,age,date}=p??{},requestId=form.get('requestId');
  if(!uuid.test(requestId)||typeof name!=='string'||!name.trim()||name!==name.trim()||name.length>10||
    /[ㄱ-ㅎㅏ-ㅣᄀ-ᇿ\p{Cc}\p{Cf}<>]/u.test(name)||!(age===null||(Number.isInteger(age)&&age>=0&&age<=30))||
    typeof date!=='string'||(date&&!/^\d{4}-\d{2}-\d{2}$/.test(date)))return null;
  return {requestId,name,age,date};
}
// 초원의 아이 목록은 4310이 갖고 있다. 서버끼리 등록해 보호자가 창을 닫아도 남는다.
async function register(origin,profile,id){
  const res=await fetch(origin+'/api/cats',{method:'POST',headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(8000),
    body:JSON.stringify({...profile,look:'generated/'+id,appearance:{version:1,eyes:'original',nose:'original',tone:0,blaze:'original'}})});
  const {cat}=res.ok?await res.json():{};
  return cat?.look?.startsWith('generated/')?cat:null;
}

async function create(req){
  if(!allowed(req))return off();
  const owner=browser(req);
  if(!owner || !req.headers.has('origin'))return reply({error:'session'},403);
  if(fast()&&!affordable())return reply({error:'limit'},429);
  const bytes=Number(req.headers.get('content-length'));
  if(!Number.isSafeInteger(bytes)||bytes<1||bytes>9*1024*1024)return reply({error:'size'},413);
  const form=await req.formData().catch(()=>null);
  const files=form?.getAll('photos');
  if(form?.get('consent')!=='yes'||form.has('look')||
    !files.length||files.length>8)return reply({error:'invalid'},400);
  // 시험용 초원에서는 사진과 함께 등록까지 끝낸다. replace는 그림이 실패한 등록에 다시 시도할 때다.
  const near=meadow(req),again=form.get('replace'),profile=near&&!again?guest(form):null;
  if(near&&(again?!uuid.test(again):!profile))return reply({error:'invalid'},400);
  const photos=[];
  try{
    for(const file of files){
      if(!['image/webp','image/jpeg'].includes(file.type)||file.size>1024*1024)return reply({error:'size'},413);
      const src=sharp(Buffer.from(await file.arrayBuffer()),{limitInputPixels:1280*1280});
      const m=await src.metadata();
      if(!['webp','jpeg'].includes(m.format)||m.pages>1||m.width>1280||m.height>1280||m.exif||m.xmp)return reply({error:'invalid'},400);
      photos.push(await src.webp({quality:95}).toBuffer());
    }
  }catch{return reply({error:'invalid'},400);}
  const db=store();
  try{
    if(again&&near&&!booked(db,owner,again))return off();
    // 이미 완성된 아이는 다시 그리지 않는다(12-28 가나 님). 유료 그림을 부르기 전에 돌려보낸다
    const landed=(look,cat=null)=>reply({error:'landed',look,cat},409);
    if(again&&near&&home(db,again)?.home==='here')return landed(again);
    const {job,code}=start(db,owner);
    if(code!==202)return session(job,code);
    let cat=null,look=near?again||job.id:null;
    if(profile){
      cat=await register(req.headers.get('origin'),profile,job.id).catch(()=>null);
      // 응답을 못 받아 다시 보낸 등록이면 먼저 적힌 자리에 그림을 넣는다
      look=cat?.look.slice(10);
      if(!cat||(look!==job.id&&!booked(db,owner,look))){
        cancel(db,owner,job.id);
        return reply({error:'register'},503);
      }
    }
    if(look&&!book(db,job.id,look)){
      cancel(db,owner,job.id);
      return landed(look,cat);
    }
    after(()=>work(job,owner,photos,look));
    return reply({enabled:true,version,job,look,cat},code);
  }finally{db.close();}
}

function remove(req){
  if(!allowed(req))return off();
  const owner=browser(req),id=req.nextUrl.searchParams.get('id');
  if(!owner||!req.headers.has('origin')||!uuid.test(id))return off();
  const db=store();
  try{
    if(!cancel(db,owner,id))return off();
    return session(null);
  }finally{db.close();}
}

