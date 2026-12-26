const TYPES = {'gaming-logo':'Gaming logo (₹50–₹60)','brand-logo':'Brand logo (₹100–₹120)','thumbnail':'Gaming thumbnail (₹90–₹120)','banner':'Gaming banner (₹100)','beginner':'Beginner course (₹50)','advanced':'Advanced course (₹120)','expert':'Expert course (₹200)'};
const reply = (status, ok) => new Response(JSON.stringify({ ok }), { status, headers: { 'content-type': 'application/json' } });

export default async (req) => {
  if (req.method !== 'POST') return reply(405, false);
  const hook = process.env.DISCORD_WEBHOOK;
  if (!hook) return reply(500, false);
  let d;
  try { d = await req.json(); } catch { return reply(400, false); }
  const clean = (v, n) => String(v || '').trim().slice(0, n);
  const name = clean(d.name, 60), phone = clean(d.phone, 16), email = clean(d.email, 80);
  const extra = clean(d.extra, 100), details = clean(d.details, 900);
  if (d.website || !TYPES[d.type] || !name || !details || !/^(\+91)?[6-9]\d{9}$/.test(phone)) return reply(400, false);
  const fields = [['Name', name], ['Mobile', phone], ['Gmail', email || 'Not given'], ['Extra', extra || '-'], ['Details', details]]
    .map(([k, v]) => ({ name: k, value: v }));
  const res = await fetch(hook, { method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ allowed_mentions: { parse: [] }, embeds: [{ title: 'New order: ' + TYPES[d.type], color: 0xc9d1e0, fields, timestamp: new Date().toISOString() }] }) });
  return res.ok ? reply(200, true) : reply(502, false);
};
export const config = { path: '/api/order' };
