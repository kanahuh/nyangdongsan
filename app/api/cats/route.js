import { randomUUID } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { cookie, digest, foreign, reply, shared, supabase, uuid } from '../store.js';
import { availableLooks } from '../../../public/meadow/breeds.js';

// A single persistent Node host for local reviews. Never use per-instance
// storage on Vercel or silently replace a failed public store with local data.
function openStore() {
  const file = process.env.NYANG_DB ||
    (process.env.NODE_ENV === 'development' ? '.local/nyang.sqlite' : '');
  if (!file || process.env.VERCEL) throw new Error('No shared store');
  mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(file);
  try {
    db.exec('PRAGMA busy_timeout=3000;' +
      'CREATE TABLE IF NOT EXISTS cats (' +
      'id TEXT PRIMARY KEY, submission TEXT UNIQUE NOT NULL, guardian TEXT NOT NULL, profile TEXT NOT NULL);' +
      'CREATE INDEX IF NOT EXISTS cats_by_guardian ON cats(guardian);');
    return db;
  } catch (error) {
    db.close();
    throw error;
  }
}

const exact = (value, keys) => value && typeof value === 'object' &&
  !Array.isArray(value) && Object.keys(value).length === keys.length &&
  keys.every(k => Object.hasOwn(value, k));

function publicProfile(input) {
  if (!exact(input, ['requestId','name','age','date','look','appearance'])) return null;
  const {requestId, name, age, date, look, appearance:a} = input;
  if (typeof requestId !== 'string' || !uuid.test(requestId) ||
      typeof name !== 'string' || !name.trim() || name !== name.trim() ||
      name.length > 10 || /[ㄱ-ㅎㅏ-ㅣᄀ-ᇿ\p{Cc}\p{Cf}<>]/u.test(name) ||
      !(age === null || (Number.isInteger(age) && age >= 0 && age <= 30)) ||
      !availableLooks.has(look) ||
      typeof date !== 'string') return null;
  if (date) {
    const today = new Date(Date.now() + 9 * 3600000).toISOString().slice(0,10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < '1980-01-01' || date > today ||
        !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0,10) !== date) return null;
  }
  if (!exact(a, ['version','eyes','nose','tone','blaze']) || a.version !== 1 ||
      !['original','green','gold','blue'].includes(a.eyes) ||
      !['original','pink','dark'].includes(a.nose) ||
      !Number.isInteger(a.tone) || a.tone < -20 || a.tone > 20 ||
      !['original','fine','wide','left','right'].includes(a.blaze) ||
      (a.blaze !== 'original' && look !== 'coats/ksh-09') ||
      (!look.startsWith('coats/ksh-') && (a.eyes!=='original'||a.nose!=='original'||a.tone!==0))) return null;
  return {name, age, date, look, appearance:{
    version:1, eyes:a.eyes, nose:a.nose, tone:a.tone, blaze:a.blaze
  }};
}

export async function GET(request) {
  // Read at request time, including when the app uses cacheComponents.
  const after = request.nextUrl.searchParams.get('after') || '0';
  if (!/^\d{1,15}$/.test(after)) return reply({error:'invalid'},400);
  // Which of these this browser brought. The guardian itself is never sent.
  const token = request.cookies.get(cookie)?.value;
  const me = /^[a-f0-9]{64}$/.test(token) ? digest(token) : null;
  const mine = rows => rows.filter(r => me && r.guardian === me).map(r => r.id);
  let db;
  try {
    if (shared()) {
      const rows = await supabase('cats?select=seq,guardian,id,name,age,arrived_on,look,appearance' +
        '&hidden=is.false&seq=gt.' + after + '&order=seq.asc&limit=100');
      return reply({
        cats: rows.map(({id,name,age,arrived_on,look,appearance}) =>
          ({id,name,age,date:arrived_on ?? '',look,appearance})),
        mine: mine(rows),
        cursor: rows.at(-1)?.seq ?? Number(after), more: rows.length === 100
      });
    }
    db = openStore();
    const rows = db.prepare('SELECT rowid AS seq, id, guardian, profile FROM cats WHERE rowid > ? ORDER BY rowid LIMIT 100').all(Number(after));
    return reply({
      cats: rows.map(({id,profile}) => ({id,...JSON.parse(profile)})),
      mine: mine(rows),
      cursor: rows.at(-1)?.seq ?? Number(after), more: rows.length === 100
    });
  } catch {
    return reply({error:'unavailable'},503);
  } finally { db?.close(); }
}

export async function POST(request) {
  if (foreign(request)) return reply({error:'origin'},403);
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') return reply({error:'json'},415);
  const size = Number(request.headers.get('content-length'));
  if (!size || size > 2048) return reply({error:'size'},413);
  const input = await request.json().catch(() => null);
  const profile = publicProfile(input);
  if (!profile) return reply({error:'invalid'},400);
  const submission = digest(input.requestId);
  const encoded = JSON.stringify(profile);
  // Only the original private submission nonce can recover a first response
  // lost in transit. Neither the nonce nor the cookie is in the public list.
  const firstToken = id => digest('guardian-v1:' + id + ':' + input.requestId);
  const accepted = (id, created, token) => {
    const response = reply({cat:{id,...profile},created},created ? 201 : 200);
    if (token) response.cookies.set(cookie, token, {
      httpOnly:true, secure:request.nextUrl.protocol === 'https:', sameSite:'lax', path:'/api', maxAge:31536000
    });
    return response;
  };
  const token = request.cookies.get(cookie)?.value;
  let db;
  try {
    if (shared()) {
      const known = /^[a-f0-9]{64}$/.test(token) &&
        (await supabase('cats?select=id&limit=1&guardian=eq.' + digest(token))).length > 0;
      const id = randomUUID();
      const secret = known ? token : firstToken(id);
      // Duplicate check, the limit of twenty and the insert run in one transaction.
      const saved = await supabase('rpc/register_cat', {
        p_id:id, p_submission:submission, p_guardian:digest(secret), p_name:profile.name,
        p_age:profile.age, p_arrived_on:profile.date || null, p_look:profile.look, p_appearance:profile.appearance
      });
      if (saved.status === 'created') return accepted(saved.id,true,known ? null : secret);
      if (saved.status === 'existing') {
        const recovery = firstToken(saved.id);
        return accepted(saved.id,false,!known && digest(recovery)===saved.guardian ? recovery : null);
      }
      if (saved.status === 'conflict' || saved.status === 'limit') return reply({error:saved.status},409);
      throw new Error('Unexpected result');
    }
    db = openStore();
    db.exec('BEGIN IMMEDIATE');
    const known = /^[a-f0-9]{64}$/.test(token) && db.prepare('SELECT 1 FROM cats WHERE guardian = ?').get(digest(token));
    const previous = db.prepare('SELECT id, profile, guardian FROM cats WHERE submission = ?').get(submission);
    if (previous) {
      if (previous.profile !== encoded) return reply({error:'conflict'},409);
      const recovery = firstToken(previous.id);
      return accepted(previous.id,false,!known && digest(recovery)===previous.guardian ? recovery : null);
    }
    const id = randomUUID();
    const secret = known ? token : firstToken(id);
    const guardian = digest(secret);
    // Q5: twenty per browser. Count inside the same transaction as insertion.
    if (db.prepare('SELECT COUNT(*) AS n FROM cats WHERE guardian = ?').get(guardian).n >= 20) {
      return reply({error:'limit'},409);
    }
    db.prepare('INSERT INTO cats (id,submission,guardian,profile) VALUES (?,?,?,?)').run(id,submission,guardian,encoded);
    db.exec('COMMIT');
    return accepted(id,true,known ? null : secret);
  } catch {
    return reply({error:'unavailable'},503);
  } finally {
    // Closing also rolls back a rejected or interrupted transaction.
    db?.close();
  }
}
