import { createHash, randomUUID } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { styleGuide } from './prompt.js';

export const duration=180000;
export const keyName='nyang-drawing';
// 하루에 새로 그릴 수 있는 횟수. 실패하거나 취소한 것도 센다(비용이 이미 들었을 수 있다). 한국 시간 자정에 새로 센다.
// 값이 없거나 숫자가 아니면 기본값을 쓴다. 0이면 아무도 그리지 못한다.
const limit=(name,usual)=>/^\d+$/.test(process.env[name]??'')?Number(process.env[name]):usual;
export const limits=()=>({day:limit('NYANG_PORTRAIT_DAILY',6),person:limit('NYANG_PORTRAIT_PER_PERSON',3)});
const nine=9*3600000;
export const today=now=>Math.floor((now+nine)/86400000)*86400000-nine;
const nonce=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
export const generated=look=>typeof look==='string' && look.startsWith('generated/') && nonce.test(look.slice(10));
export function localEnabled(request){
  if(process.env.NODE_ENV!=='development' || process.env.NYANG_LOCAL_PORTRAITS!=='1' ||
    process.env.VERCEL || process.env.SUPABASE_URL || !process.env.NYANG_DB)return false;
  const h=request.headers.get('host');
  return /^(127\.0\.0\.1|localhost)(:\d+)?$/.test(h) &&
    !request.headers.has('forwarded') && !request.headers.has('x-vercel-id') &&
    (!request.headers.has('x-forwarded-host') || request.headers.get('x-forwarded-host')===h) &&
    (!request.headers.has('x-forwarded-for') || ['127.0.0.1','::1','::ffff:127.0.0.1'].includes(request.headers.get('x-forwarded-for')));
}
export const ownerOf=token=>nonce.test(token)?createHash('sha256').update(token).digest('hex'):null;
export const browser=request=>ownerOf(request.cookies.get(keyName)?.value);

export function store(){
  const file=process.env.NYANG_DB;
  mkdirSync(path.dirname(file),{recursive:true,mode:0o700});
  const db=new DatabaseSync(file);
  db.exec(`PRAGMA busy_timeout=3000;
    CREATE TABLE IF NOT EXISTS drawings(
      id TEXT PRIMARY KEY, owner TEXT NOT NULL, state TEXT NOT NULL, startedAt INTEGER NOT NULL,
      finishedAt INTEGER, base TEXT NOT NULL, picture BLOB, details TEXT
    );
    CREATE UNIQUE INDEX IF NOT EXISTS one_drawing ON drawings(owner) WHERE state IN ('pending','ready');
    CREATE TABLE IF NOT EXISTS arrivals(job TEXT PRIMARY KEY, look TEXT NOT NULL, landedAt INTEGER);`);
  return db;
}
export function status(db,owner,now=Date.now()){
  if(!owner)return null;
  db.prepare("UPDATE drawings SET state='failed',finishedAt=? WHERE owner=? AND state='pending' AND startedAt<=?").run(now,owner,now-duration);
  return db.prepare('SELECT id,state,startedAt,finishedAt FROM drawings WHERE owner=? ORDER BY rowid DESC LIMIT 1').get(owner)??null;
}
export function start(db,owner,now=Date.now()){
  db.exec('BEGIN IMMEDIATE');
  try{
    const prior=status(db,owner,now);
    if(prior && ['pending','ready'].includes(prior.state))return {job:prior,code:409};
    const {day,person}=limits(),used=db.prepare('SELECT COUNT(*) n,COALESCE(SUM(owner=?),0) mine FROM drawings WHERE startedAt>=?').get(owner,today(now));
    if(used.n>=day||used.mine>=person)return {job:null,code:429};
    const job={id:randomUUID(),state:'pending',startedAt:now,finishedAt:null};
    db.prepare('INSERT INTO drawings(id,owner,state,startedAt,base) VALUES (?,?,?,?,?)').run(job.id,owner,job.state,now,styleGuide);
    return {job,code:202};
  }finally{db.exec('COMMIT');}
}
export function finish(db,id,result,now=Date.now()){
  return db.prepare(`UPDATE drawings SET state=?,finishedAt=?,picture=?,details=?
    WHERE id=? AND state='pending' AND startedAt>?`).run(result?'ready':'failed',now,
    result?.picture??null,JSON.stringify(result?.details??null),id,now-duration).changes;
}
export function cancel(db,owner,id){
  return db.prepare(`UPDATE drawings SET state='cancelled',picture=NULL,details=NULL,finishedAt=?
    WHERE id=? AND owner=? AND state IN ('pending','ready','failed')`).run(Date.now(),id,owner).changes;
}
export function image(db,owner,id){
  return db.prepare(`SELECT picture FROM drawings WHERE id=? AND
    (state='published' OR (state='ready' AND owner=?))`).get(id,owner)?.picture;
}
// 등록을 먼저 끝낸 아이(12-28 가나 님). look은 초원 목록에 적힌 그림 번호이고 바뀌지 않는다.
// job은 그 자리에 들어갈 그림을 그리는 작업이다. 처음 만들 때는 둘이 같고, 실패한 뒤 다시 시도하면 job만 새로 생긴다.
// 그림이 이미 완성된 자리는 받지 않는다. 그릴 때마다 비용이 들기 때문이다(12-28 가나 님).
export function book(db,job,look){
  return db.prepare("INSERT INTO arrivals(job,look) SELECT ?,? WHERE NOT EXISTS (SELECT 1 FROM drawings WHERE id=? AND state='published')").run(job,look,look).changes;
}
export function booked(db,owner,look){
  return !!owner && !!db.prepare('SELECT 1 FROM drawings d JOIN arrivals a ON a.job=d.id WHERE d.id=? AND a.look=d.id AND d.owner=?').get(look,owner);
}
// 그림이 완성되면 보호자가 창을 닫았어도 서버가 초원에 내보낸다.
export function land(db,job,result,now=Date.now()){
  db.exec('BEGIN IMMEDIATE');
  let done=false;
  try{
    const look=db.prepare('SELECT look FROM arrivals WHERE job=?').get(job)?.look;
    if(!look || !finish(db,job,result,now))return null;
    if(look!==job){
      const {picture,details}=db.prepare('SELECT picture,details FROM drawings WHERE id=?').get(job);
      db.prepare("UPDATE drawings SET state='published',picture=?,details=?,finishedAt=? WHERE id=?").run(picture,details,now,look);
      db.prepare("UPDATE drawings SET state='cancelled',picture=NULL,details=NULL WHERE id=?").run(job);
    }else db.prepare("UPDATE drawings SET state='published' WHERE id=?").run(job);
    db.prepare('UPDATE arrivals SET landedAt=? WHERE job=?').run(now,job);
    done=true;
    return look;
  }finally{db.exec(done?'COMMIT':'ROLLBACK');}
}
// 누구나 볼 수 있는 상태. 사진, 이름, 보호자 정보는 없다. version은 지금 보이는 그림을 그린 작업이다.
export function home(db,look,now=Date.now()){
  const landed=db.prepare('SELECT job FROM arrivals WHERE look=? AND landedAt IS NOT NULL ORDER BY landedAt DESC,rowid DESC LIMIT 1').get(look)?.job;
  const row=db.prepare('SELECT state FROM drawings WHERE id=?').get(look);
  if(row?.state==='published')return {home:'here',version:landed??look};
  const last=db.prepare('SELECT d.state,d.startedAt FROM arrivals a JOIN drawings d ON d.id=a.job WHERE a.look=? ORDER BY a.rowid DESC LIMIT 1').get(look);
  return last?{home:last.state==='pending'&&now-last.startedAt<duration?'drawing':'failed'}:null;
}
// Called inside the SQLite registration transaction. Closing on any error rolls both writes back.
export function publish(db,owner,id){
  return db.prepare("UPDATE drawings SET state='published' WHERE id=? AND owner=? AND state='ready' AND picture IS NOT NULL").run(id,owner).changes;
}

