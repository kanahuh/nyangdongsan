import { foreign, recipient, reply, shared, supabase } from '../store.js';

export async function GET(request) {
  // Read at request time, including when the app uses cacheComponents.
  void request.nextUrl.searchParams;
  try {
    if (!shared()) throw new Error('No shared store');
    return reply({pets: await supabase('rpc/meadow_pets', {})});
  } catch {
    return reply({error:'unavailable'},503);
  }
}

export async function POST(request) {
  if (foreign(request)) return reply({error:'origin'},403);
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') return reply({error:'json'},415);
  const size = Number(request.headers.get('content-length'));
  if (!size || size > 256) return reply({error:'size'},413);
  const input = await request.json().catch(() => null);
  const cat = recipient(input?.owner);
  const times = input?.times;
  if (!cat || !Number.isInteger(times) || times < 1 || times > 30) return reply({error:'invalid'},400);
  try {
    if (!shared()) throw new Error('No shared store');
    const {status} = await supabase('rpc/pet_cat', {...cat, p_times:times});
    if (status === 'missing') return reply({error:'missing'},404);
    if (status !== 'created' && status !== 'limited') throw new Error('Unexpected result');
    return reply({created:status === 'created'}, status === 'created' ? 201 : 200);
  } catch {
    return reply({error:'unavailable'},503);
  }
}
