import { createHash, randomUUID } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { styleGuide } from './prompt.js';

export const duration=180000;
export const keyName='nyang-drawing';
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
    CREATE UNIQUE INDEX IF NOT EXISTS one_drawing ON drawings(owner) WHERE state IN ('pending','ready');`);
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
    if(db.prepare('SELECT COUNT(*) n FROM drawings').get().n>=6)return {job:null,code:429};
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
// Called inside the SQLite registration transaction. Closing on any error rolls both writes back.
export function publish(db,owner,id){
  return db.prepare("UPDATE drawings SET state='published' WHERE id=? AND owner=? AND state='ready' AND picture IS NOT NULL").run(id,owner).changes;
}

