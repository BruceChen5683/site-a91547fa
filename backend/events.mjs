const visits = new Map();
const pages = new Set(['/', '/about/', '/contact/', '/terms/', '/privacy/', '/cookies/']);
export async function recordEvent(request, env) {
  if (request.method !== 'POST') return new Response(null, {status:405,headers:{Allow:'POST'}});
  const text = await request.text();
  if (text.length > 4096) return new Response(null,{status:413});
  let data;
  try { data = JSON.parse(text); } catch { return new Response(null,{status:400}); }
  if (typeof data?.name !== 'string' || !/^[a-z][a-z0-9_]{1,39}$/.test(data.name) || ['purchase','refund','checkout_started','checkout_completed'].includes(data.name) || !pages.has(data.path)) return new Response(null,{status:400});
  const key = request.headers.get('x-shipsite-qa-visit') || request.headers.get('cf-connecting-ip') || 'local';
  const minute = Math.floor(Date.now()/60000);
  for (const [k,v] of visits) if (v.minute !== minute) visits.delete(k);
  const count = visits.get(key)?.count || 0;
  if (count >= 90) return new Response(null,{status:429});
  visits.set(key,{minute,count:count+1});
  const props = {};
  if (data.name === 'page_view' && data.props?.entrance === true) props.entrance = true;
  for (const [k,v] of Object.entries(data.props || {})) if (['tool','tool_id','attempt_id','method','action','intent','duration_ms','error_code'].includes(k) && (typeof v === 'number' || typeof v === 'string' && /^[a-zA-Z0-9_-]{1,80}$/.test(v))) props[k]=v;
  const id = 'evt_'+crypto.randomUUID().replaceAll('-','').slice(0,16);
  const insert = () => env.DB.prepare("INSERT INTO shipsite_events(id,name,path,props,occurred_at,sid) VALUES(?,?,?,?,?,'')").bind(id,data.name,data.path,JSON.stringify(props),new Date().toISOString()).run();
  try { await insert(); } catch (err) {
    if (!String(err).includes('no such table: shipsite_events')) throw err;
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS shipsite_events (id TEXT PRIMARY KEY, name TEXT NOT NULL, path TEXT NOT NULL, props TEXT NOT NULL, occurred_at TEXT NOT NULL, sid TEXT NOT NULL DEFAULT '')").run();
    await insert();
  }
  return new Response(null,{status:204});
}
