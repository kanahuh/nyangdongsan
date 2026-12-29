import { createHmac } from 'node:crypto';
import { foreign, reply, shared, supabase, uuid } from '../store.js';

// Questions go straight to one mailbox. The words and the reply address are
// never logged or saved: do not print input or errors here.
const control = /[^\P{Cc}\n]/u;                 // every control character except a line break
const address = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]{1,64}@(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,63}$/;

function question(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input) ||
      Object.keys(input).sort().join() !== 'email,message,requestId') return null;
  const {requestId, email} = input;
  if (typeof requestId !== 'string' || !uuid.test(requestId) || typeof input.message !== 'string' ||
      typeof email !== 'string') return null;
  const message = input.message.replace(/\r\n?/g,'\n').trim();
  if (!message || message.length > 1000 || control.test(message.replaceAll('\t',' '))) return null;
  if (email && (email.length > 254 || !address.test(email))) return null;
  return {requestId, message, email};
}

// Vercel sets these headers itself, so a visitor cannot choose them. One home
// usually holds a whole IPv6 /64, so only that half counts.
function sender(request) {
  const ip = (request.headers.get('x-real-ip') || request.headers.get('x-forwarded-for') || '').split(',')[0].trim();
  let place = ip;
  if (ip.includes(':') && !ip.includes('.')) {
    const [head, tail] = ip.toLowerCase().split('::').map(part => part ? part.split(':') : []);
    place = [...head, ...tail ? Array(Math.max(0, 8 - head.length - tail.length)).fill('0') : [], ...tail || []]
      .slice(0,4).map(part => part.replace(/^0+(?=.)/,'')).join(':');
  }
  // A plain hash of an address can be guessed by trying every address. The key stays on this server.
  return createHmac('sha256',process.env.SUPABASE_SECRET_KEY).update('contact-v1:' + place).digest('hex');
}

export async function POST(request) {
  if (foreign(request)) return reply({error:'origin'},403);
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') return reply({error:'json'},415);
  const size = Number(request.headers.get('content-length'));
  if (!size || size > 8192) return reply({error:'size'},413);
  const asked = question(await request.json().catch(() => null));
  if (!asked) return reply({error:'invalid'},400);
  const {RESEND_API_KEY:key, CONTACT_TO:to} = process.env;
  if (!key || !to || !shared() || !process.env.SUPABASE_SECRET_KEY) return reply({error:'unavailable'},503);
  try {
    const {status} = await supabase('rpc/take_contact', {p_id:asked.requestId, p_sender:sender(request)});
    if (status === 'limited' || status === 'full') return reply({error:status},429);
    if (status !== 'created' && status !== 'existing') throw new Error('Unexpected result');
  } catch {
    return reply({error:'unavailable'},503);
  }
  try {
    const sent = await fetch('https://api.resend.com/emails', {
      method:'POST', cache:'no-store', signal:AbortSignal.timeout(10000),
      headers:{
        Authorization:'Bearer ' + key, 'Content-Type':'application/json',
        // Resend sends the same request once, however often it arrives within a day.
        'Idempotency-Key':'contact/' + asked.requestId
      },
      body:JSON.stringify({
        from:'냥동산 <onboarding@resend.dev>', to:[to],
        subject:'[냥동산 문의] ' + [...asked.message.replace(/\s+/g,' ')].slice(0,30).join(''),
        text:asked.message + '\n\n--\n' + (asked.email ? '답장받을 주소: ' + asked.email : '답장받을 주소를 적지 않았어요.'),
        ...(asked.email && {reply_to:asked.email})
      })
    });
    return sent.ok ? reply({sent:true},201) : reply({error:'failed'},502);
  } catch {
    return reply({error:'failed'},502);
  }
}
