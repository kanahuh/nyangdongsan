import { foreign, recipient, reply, shared, supabase, uuid } from '../store.js';

// How many drawings each gift has (public/meadow/art.js).
const variants = {churu:1, house:1, scratch:1, mouse:1, peanut:3, bowl:2};
// Cats brought here have drawings for these. The card offers the same four.
const guestKinds = new Set(['churu','house','scratch','bowl']);

export async function GET(request) {
  // Read at request time, including when the app uses cacheComponents.
  void request.nextUrl.searchParams;
  try {
    if (!shared()) throw new Error('No shared store');
    const gifts = await supabase('rpc/meadow_gifts', {});
    return reply({gifts: gifts.map(({id,owner,kind,variant,age}) => ({id,owner,kind,variant,age}))});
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
  const cat = recipient(owner);
  if (typeof id !== 'string' || !uuid.test(id) || !Object.hasOwn(variants, kind) ||
      !Number.isInteger(variant) || variant < 0 || variant >= variants[kind] ||
      !cat || cat.p_cat && !guestKinds.has(kind)) return reply({error:'invalid'},400);
  try {
    if (!shared()) throw new Error('No shared store');
    const saved = await supabase('rpc/give_gift', {
      // Q3: nobody sees who gave a gift, so the giver's name is never saved.
      p_id:id, ...cat, p_kind:kind, p_variant:variant, p_guardian:null
    });
    if (saved.status === 'missing') return reply({error:'missing'},404);
    if (saved.status !== 'created' && saved.status !== 'existing') throw new Error('Unexpected result');
    const created = saved.status === 'created';
    return reply({id:saved.id, created}, created ? 201 : 200);
  } catch {
    return reply({error:'unavailable'},503);
  }
}
