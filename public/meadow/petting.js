// Petting (S21·S26). The cat keeps its pose, so a sleeping one never wakes.
// Everyone sees one line for today and nobody sees a count (Q12).
const saved = new Map(), sent = new Map();
const local = location.protocol === 'file:';

export async function refreshPets() {
  if (local) return;
  try {
    const response = await fetch('/api/pets',{cache:'no-store',signal:AbortSignal.timeout(10000)});
    if (!response.ok) return;
    const now = Date.now();
    for (const {owner,age} of (await response.json()).pets) {
      saved.set(owner,Math.max(saved.get(owner) || 0,now-age*1000));
    }
  } catch { /* Keep what is here. The next card tries again. */ }
}
export function pettedToday(cat,now=Date.now()) {
  const {name} = cat.def, code = name.charCodeAt(name.length-1) - 0xac00;
  const closed = code >= 0 && code < 11172 && code % 28;
  return saved.get(cat.owner) >= new Date(now).setHours(0,0,0,0)
    ? [`쓰다듬어 주니 ${name}${closed ? '이' : '가'} 골골했어요`] : [];
}
// The screen answers every touch. The server hears at most one a minute.
export async function petCat(cat) {
  const {owner} = cat, now = Date.now();
  if (local) { saved.set(owner,now); return; }
  if (now - (sent.get(owner) || 0) < 60000) return;
  // A cat kept only on this device has no public record.
  if (!/^(resident-[a-z]+|guest-[0-9a-f]{8}-[0-9a-f-]{27})$/.test(owner)) return;
  sent.set(owner,now);
  try {
    const response = await fetch('/api/pets',{
      method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({owner}),signal:AbortSignal.timeout(12000)
    });
    if (!response.ok) throw new Error('unavailable');
    saved.set(owner,Date.now());
  } catch { sent.delete(owner); }
}
