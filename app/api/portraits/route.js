import { randomUUID } from 'node:crypto';
import { after } from 'next/server';
import sharp from 'sharp';
import { reply,foreign,uuid } from '../store.js';
import { browser, keyName, localEnabled, store, start, status, image, finish, cancel } from './jobs.js';
import { generate } from './generator.js';
import { version } from './prompt.js';

const allowed=req=>localEnabled(req)&&!foreign(req);
const off=()=>reply({enabled:false},404);
const session=(job,code=200)=>reply({enabled:true,version,job},code);

export function GET(req){
  if(!allowed(req))return off();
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
        'X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin'}});
    }
    return session(status(db,owner));
  }finally{db.close();}
}

async function work(job,owner,photos){
  const db=store(),controller=new AbortController();
  const check=()=>{
    const current=status(db,owner);
    if(current?.id!==job.id || current.state!=='pending')controller.abort();
  };
  const monitor=setInterval(check,350);
  try{
    check();
    if(controller.signal.aborted)return;
    const result=await generate(photos,controller.signal);
    if(!controller.signal.aborted)finish(db,job.id,result);
  }catch(error){
    if(!controller.signal.aborted){
      finish(db,job.id,null);
      console.warn('Local portrait failed', ['provider','format','auth','arguments','permission','alpha','output','picture'].includes(error.message)?error.message:error.code||'processing');
    }
  }finally{
    photos.length=0;
    clearInterval(monitor);
    status(db,owner,Date.now());
    db.close();
  }
}

export async function POST(req){
  if(!allowed(req))return off();
  const owner=browser(req);
  if(!owner || !req.headers.has('origin'))return reply({error:'session'},403);
  const bytes=Number(req.headers.get('content-length'));
  if(!Number.isSafeInteger(bytes)||bytes<1||bytes>9*1024*1024)return reply({error:'size'},413);
  const form=await req.formData().catch(()=>null);
  const files=form?.getAll('photos');
  if(form?.get('consent')!=='yes'||form.has('look')||
    !files.length||files.length>8)return reply({error:'invalid'},400);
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
    const {job,code}=start(db,owner);
    if(code===202)after(()=>work(job,owner,photos));
    return session(job,code);
  }finally{db.close();}
}

export function DELETE(req){
  if(!allowed(req))return off();
  const owner=browser(req),id=req.nextUrl.searchParams.get('id');
  if(!owner||!req.headers.has('origin')||!uuid.test(id))return off();
  const db=store();
  try{
    if(!cancel(db,owner,id))return off();
    return session(null);
  }finally{db.close();}
}

