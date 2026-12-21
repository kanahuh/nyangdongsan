import { cookie, digest, foreign, reply, shared, supabase, uuid } from '../store.js';

// How many drawings each gift has (public/meadow/art.js).
const variants = {churu:1, house:1, scratch:1, mouse:1, peanut:3, bowl:2};
const residents = new Set(['jam','gon','ses','ral']);

export async function GET(request) {
  // Read at request time, including when the app uses cacheComponents.
  void request.nextUrl.searchParams;
  try {
    if (!shared()) throw new Error('No shared store');
    return reply({gifts: await supabase('rpc/meadow_gifts', {})});
  } catch {
    return reply({error:'unavailable'},503);
  }
}

export async function POST(request) {
  if (foreign(request)) return reply({error:'origin'},403);
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') return reply({error:'json'},415);
  const size = Number(request.headers.get('content-length'));
  if (!size || size > 512) return reply({error:'size'},413);
  const input = await request.json().catch(() => null);
  const {id, owner, kind, variant} = input || {};
  const [, type, target] = /^(guest|resident)-(.+)$/.exec(typeof owner === 'string' ? owner : '') || [];
  if (typeof id !== 'string' || !uuid.test(id) || !Object.hasOwn(variants, kind) ||
      !Number.isInteger(variant) || variant < 0 || variant >= variants[kind] ||
      // Cats brought here can only eat for now. They have no drawings for the rest.
      !(type === 'guest' ? uuid.test(target) && kind === 'churu' : residents.has(target))) return reply({error:'invalid'},400);
  // A visitor has no cookie and gets none. A guardian's only adds a name.
  const token = request.cookies.get(cookie)?.value;
  try {
    if (!shared()) throw new Error('No shared store');
    const saved = await supabase('rpc/give_gift', {
      p_id:id, p_cat:type === 'guest' ? target : null, p_resident:type === 'resident' ? target : null,
      p_kind:kind, p_variant:variant, p_guardian:/^[a-f0-9]{64}$/.test(token) ? digest(token) : null
    });
    if (saved.status === 'missing') return reply({error:'missing'},404);
    if (saved.status !== 'created' && saved.status !== 'existing') throw new Error('Unexpected result');
    const created = saved.status === 'created';
    return reply({id:saved.id, from:saved.from, created}, created ? 201 : 200);
  } catch {
    return reply({error:'unavailable'},503);
  }
}
