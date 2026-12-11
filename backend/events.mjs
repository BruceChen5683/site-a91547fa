const routes = new Set(['/', '/about/', '/contact/', '/privacy/', '/terms/', '/cookies/']);
const status = code => new Response(null, {status: code});
export async function events(req, env) {
  if (req.method !== 'POST') return status(405);
  if (req.headers.has('origin') && req.headers.get('origin') !== new URL(req.url).origin) return status(403);
  if (Number(req.headers.get('content-length')) > 4096) return status(413);
  const raw = await req.text();
  if (raw.length > 4096) return status(413);
  let data; try { data = JSON.parse(raw); } catch { return status(400); }
  const {name, path, props} = data ?? {};
  if (typeof name !== 'string' || !/^[a-z][a-z0-9_]{1,39}$/.test(name) || typeof path !== 'string') return status(400);
  const page = path.replace(/\/?$/, '/');
  if (!routes.has(page)) return status(400);
  const safe = {};
  if (props?.entrance === true) safe.entrance = true;
  if (props?.probe === 1) safe.probe = 1;
  for (const k of ['referrer','utm_source']) if (typeof props?.[k] === 'string' && /^[a-z0-9.-]{1,80}$/i.test(props[k])) safe[k] = props[k];
  const minute = Math.floor(Date.now()/60000);
  const source = req.headers.get('x-shipsite-qa-visit') || req.headers.get('cf-connecting-ip') || 'local';
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${minute}:${source}`));
  const key = Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2,'0')).join('');
  const db = env.DB;
  const id = 'evt_' + crypto.randomUUID().replaceAll('-','').slice(-16);
  const [,stored] = await db.batch([
    db.prepare('INSERT INTO event_limits VALUES (?,?,1) ON CONFLICT(source) DO UPDATE SET count=count+1').bind(key,minute),
    db.prepare("INSERT INTO shipsite_events (id,name,path,props,occurred_at,sid) SELECT ?,?,?,?,?,'' WHERE (SELECT count FROM event_limits WHERE source=?)<=120").bind(id,name,page,JSON.stringify(safe),new Date().toISOString(),key)
  ]);
  return status(stored.meta.changes ? 204 : 429);
}
export function expireEvents(db) {
  return db.batch([db.prepare("DELETE FROM shipsite_events WHERE occurred_at < strftime('%Y-%m-%dT%H:%M:%fZ','now','-90 days')"), db.prepare('DELETE FROM event_limits WHERE minute < unixepoch()/60')]);
}
