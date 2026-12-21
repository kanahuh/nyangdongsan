import { createHash } from 'node:crypto';
import { NextResponse } from 'next/server';

export const cookie = 'nyang-guardian';
export const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
export const digest = value => createHash('sha256').update(value).digest('hex');
export const reply = (body, status = 200) => NextResponse.json(body, {
  status, headers: { 'Cache-Control': 'private, no-store' }
});

// Only this site's own pages may write.
export const foreign = request => request.headers.get('sec-fetch-site') === 'cross-site' ||
  (request.headers.has('origin') && request.headers.get('origin') !==
    request.nextUrl.protocol + '//' + request.headers.get('host'));

// The public meadow lives in Supabase (supabase/migrations). The secret key
// stays on this server. Once a URL is set, a failure is an error: it never
// falls back to the local file.
export const shared = () => Boolean(process.env.SUPABASE_URL);
export async function supabase(route, body) {
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!key) throw new Error('No Supabase key');
  const response = await fetch(process.env.SUPABASE_URL.replace(/\/$/, '') + '/rest/v1/' + route, {
    method: body ? 'POST' : 'GET', cache: 'no-store', signal: AbortSignal.timeout(8000),
    headers: {
      apikey: key, 'Content-Type': 'application/json',
      // Only legacy JWT keys also go in Authorization.
      ...(key.startsWith('eyJ') && {Authorization: 'Bearer ' + key})
    },
    body: body && JSON.stringify(body)
  });
  if (!response.ok) throw new Error('Supabase ' + response.status);
  return response.json();
}

// 'resident-jam' is one of the first four. 'guest-<id>' is a cat brought here.
const residents = new Set(['jam','gon','ses','ral']);
export function recipient(owner) {
  const [, type, target] = /^(guest|resident)-(.+)$/.exec(typeof owner === 'string' ? owner : '') || [];
  if (type === 'guest' && uuid.test(target)) return {p_cat:target, p_resident:null};
  if (type === 'resident' && residents.has(target)) return {p_cat:null, p_resident:target};
  return null;
}
